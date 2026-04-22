import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import type { GameState, PlayerPosition, GameAction } from '../src/game/types.ts';
import { gameReducer, getInitialState } from '../src/game/engine.ts';
import { TURN_ORDER } from '../src/game/constants.ts';
import { filterStateForPlayer } from './filterState.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface GameRoom {
  gameId: string;
  state: GameState;
  claimed: Map<PlayerPosition, string>; // position → socket.id
  disconnectTimers: Map<PlayerPosition, ReturnType<typeof setTimeout>>;
  trickTimer: ReturnType<typeof setTimeout> | null;
}

const rooms = new Map<string, GameRoom>();

function getOrCreateRoom(gameId: string): GameRoom {
  let room = rooms.get(gameId);
  if (!room) {
    room = {
      gameId,
      state: getInitialState(),
      claimed: new Map(),
      disconnectTimers: new Map(),
      trickTimer: null,
    };
    rooms.set(gameId, room);
  }
  return room;
}

function getLobbyState(room: GameRoom) {
  const claimed = {} as Record<PlayerPosition, boolean>;
  for (const pos of TURN_ORDER) {
    claimed[pos] = room.claimed.has(pos);
  }
  return { gameId: room.gameId, claimed };
}

function broadcastState(io: Server, room: GameRoom) {
  for (const [pos, socketId] of room.claimed.entries()) {
    const filtered = filterStateForPlayer(room.state, pos);
    io.to(socketId).emit('game-state', filtered);
  }
}

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: '*' },
});

// Serve static files in production
const distPath = join(__dirname, '..', 'dist');
app.use(express.static(distPath));
app.get('/{*path}', (_req, res) => {
  res.sendFile(join(distPath, 'index.html'));
});

io.on('connection', (socket) => {
  let currentGameId: string | null = null;
  let currentPosition: PlayerPosition | null = null;

  socket.on('join-game', (data: { gameId: string }) => {
    const { gameId } = data;
    currentGameId = gameId;
    const room = getOrCreateRoom(gameId);
    socket.join(gameId);
    socket.emit('lobby-state', getLobbyState(room));

    // If game is in progress and this socket has a claimed position, send state
    if (room.state.phase !== 'idle') {
      for (const [pos, sid] of room.claimed.entries()) {
        if (sid === socket.id) {
          currentPosition = pos;
          const filtered = filterStateForPlayer(room.state, pos);
          socket.emit('game-state', filtered);
          break;
        }
      }
    }
  });

  socket.on('claim-player', (data: { position: PlayerPosition }) => {
    if (!currentGameId) return;
    const room = getOrCreateRoom(currentGameId);
    const { position } = data;

    // Check if already claimed by someone else
    if (room.claimed.has(position) && room.claimed.get(position) !== socket.id) {
      socket.emit('error', { message: `${position} is already taken` });
      return;
    }

    // Clear any disconnect timer for this position
    const timer = room.disconnectTimers.get(position);
    if (timer) {
      clearTimeout(timer);
      room.disconnectTimers.delete(position);
    }

    // Unclaim any previous position this socket had
    for (const [pos, sid] of room.claimed.entries()) {
      if (sid === socket.id && pos !== position) {
        room.claimed.delete(pos);
      }
    }

    room.claimed.set(position, socket.id);
    currentPosition = position;

    io.to(currentGameId).emit('lobby-state', getLobbyState(room));

    // If game is in progress, send state to the newly claimed player
    if (room.state.phase !== 'idle') {
      const filtered = filterStateForPlayer(room.state, position);
      socket.emit('game-state', filtered);
    }
  });

  socket.on('game-action', (action: GameAction) => {
    if (!currentGameId || !currentPosition) return;
    const room = rooms.get(currentGameId);
    if (!room) return;

    // Validate the action
    if (action.type === 'DEAL') {
      // Only allow deal if all 4 positions claimed
      if (room.claimed.size < 4) {
        socket.emit('error', { message: 'All 4 players must join first' });
        return;
      }
    }

    if (action.type === 'PLAY_CARD') {
      // Validate this socket owns the player position in the action
      if (action.player !== currentPosition) {
        socket.emit('error', { message: 'Not your turn' });
        return;
      }
    }

    const newState = gameReducer(room.state, action);
    if (newState === room.state) return; // No state change = invalid action

    room.state = newState;
    broadcastState(io, room);

    // Server-side trick evaluation timer
    if (newState.phase === 'trickComplete') {
      if (room.trickTimer) clearTimeout(room.trickTimer);
      room.trickTimer = setTimeout(() => {
        room.trickTimer = null;
        const evaluated = gameReducer(room.state, { type: 'EVALUATE_TRICK' });
        if (evaluated !== room.state) {
          room.state = evaluated;
          broadcastState(io, room);
        }
      }, 1200);
    }
  });

  socket.on('chat-message', (data: { text: string }) => {
    if (!currentGameId || !currentPosition) return;
    const room = rooms.get(currentGameId);
    if (!room) return;
    const playerName = room.state.players[currentPosition].name;
    io.to(currentGameId).emit('chat-message', {
      sender: playerName,
      text: data.text,
      timestamp: Date.now(),
    });
  });

  socket.on('disconnect', () => {
    if (!currentGameId || !currentPosition) return;
    const room = rooms.get(currentGameId);
    if (!room) return;

    // Grace period: keep position claimed for 10 seconds
    const timer = setTimeout(() => {
      room.claimed.delete(currentPosition!);
      room.disconnectTimers.delete(currentPosition!);
      io.to(currentGameId!).emit('lobby-state', getLobbyState(room));
    }, 10000);

    room.disconnectTimers.set(currentPosition, timer);
  });
});

// Cleanup stale rooms every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [gameId, room] of rooms.entries()) {
    if (room.claimed.size === 0) {
      rooms.delete(gameId);
    }
  }
  // Suppress unused variable warning
  void now;
}, 5 * 60 * 1000);

const PORT = parseInt(process.env.PORT || '3001', 10);
httpServer.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
