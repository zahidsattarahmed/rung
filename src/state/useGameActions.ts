import { useCallback } from 'react';
import type { PlayerPosition } from '../game/types';
import { useSocket } from './SocketContext';

export function useGameActions() {
  const { socket } = useSocket();

  const deal = useCallback(() => {
    socket?.emit('game-action', { type: 'DEAL' });
  }, [socket]);

  const playCard = useCallback(
    (player: PlayerPosition, cardId: string) => {
      socket?.emit('game-action', { type: 'PLAY_CARD', player, cardId });
    },
    [socket]
  );

  const newGame = useCallback(() => {
    socket?.emit('game-action', { type: 'NEW_GAME' });
  }, [socket]);

  return { deal, playCard, newGame };
}
