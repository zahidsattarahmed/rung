import { SocketProvider, useSocket } from './state/SocketContext';
import { GameProvider } from './state/GameContext';
import { GameBoard } from './components/GameBoard';
import { Lobby } from './components/Lobby';

function AppContent() {
  const { gameState, myPosition } = useSocket();

  // Show game board if we have game state (game has started) and we have a position
  if (gameState && myPosition && gameState.phase !== 'idle') {
    return (
      <GameProvider>
        <GameBoard />
      </GameProvider>
    );
  }

  // Show lobby otherwise
  return <Lobby />;
}

function App() {
  return (
    <SocketProvider>
      <AppContent />
    </SocketProvider>
  );
}

export default App;
