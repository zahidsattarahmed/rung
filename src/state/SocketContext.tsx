import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { io, type Socket } from 'socket.io-client';
import type { PlayerPosition, LobbyState, ClientGameState } from '../game/types';

interface SocketContextValue {
  socket: Socket | null;
  myPosition: PlayerPosition | null;
  gameId: string;
  lobbyState: LobbyState | null;
  gameState: ClientGameState | null;
  connected: boolean;
  claimPlayer: (position: PlayerPosition) => void;
}

const SocketContext = createContext<SocketContextValue | null>(null);

function getOrCreateGameId(): string {
  const path = window.location.pathname.slice(1);
  if (path && path.length > 0) return path;
  // Default room so all visitors join the same game
  return 'default';
}

export function SocketProvider({ children }: { children: ReactNode }) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [myPosition, setMyPosition] = useState<PlayerPosition | null>(null);
  const [lobbyState, setLobbyState] = useState<LobbyState | null>(null);
  const [gameState, setGameState] = useState<ClientGameState | null>(null);
  const [connected, setConnected] = useState(false);
  const [gameId] = useState(getOrCreateGameId);

  useEffect(() => {
    const s = io({ transports: ['websocket', 'polling'] });

    s.on('connect', () => {
      setConnected(true);
      s.emit('join-game', { gameId });
    });

    s.on('disconnect', () => setConnected(false));
    s.on('lobby-state', (data: LobbyState) => setLobbyState(data));
    s.on('game-state', (data: ClientGameState) => {
      setGameState(data);
      setMyPosition(data.myPosition);
    });

    setSocket(s);

    return () => {
      s.disconnect();
    };
  }, [gameId]);

  const claimPlayer = (position: PlayerPosition) => {
    if (socket) {
      socket.emit('claim-player', { position });
      setMyPosition(position);
    }
  };

  return (
    <SocketContext.Provider value={{ socket, myPosition, gameId, lobbyState, gameState, connected, claimPlayer }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket(): SocketContextValue {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocket must be used within SocketProvider');
  return ctx;
}
