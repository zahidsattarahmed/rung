import { createContext, useContext, type ReactNode } from 'react';
import type { ClientGameState } from '../game/types';
import { useSocket } from './SocketContext';

interface GameContextValue {
  state: ClientGameState;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const { gameState } = useSocket();

  if (!gameState) return null;

  return (
    <GameContext.Provider value={{ state: gameState }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
