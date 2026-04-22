import { PlayerHand } from './PlayerHand';
import { CenterPile } from './CenterPile';
import { GameControls } from './GameControls';
import { Chat } from './Chat';
import { useGame } from '../state/GameContext';
import { getScreenLayout } from '../game/rotation';

export function GameBoard() {
  const { state } = useGame();
  const layout = getScreenLayout(state.myPosition);

  return (
    <div className="w-screen h-screen bg-emerald-800 relative flex items-center justify-center overflow-hidden">
      <GameControls />

      {/* Top player */}
      <div className="absolute top-2 left-1/2 -translate-x-1/2">
        <PlayerHand logicalPosition={layout.top} isMe={layout.top === state.myPosition} />
      </div>

      {/* Left player */}
      <div className="absolute left-2 top-1/2 -translate-y-1/2">
        <PlayerHand logicalPosition={layout.left} isMe={layout.left === state.myPosition} />
      </div>

      {/* Center */}
      <CenterPile />

      {/* Right player */}
      <div className="absolute right-2 top-1/2 -translate-y-1/2">
        <PlayerHand logicalPosition={layout.right} isMe={layout.right === state.myPosition} />
      </div>

      {/* Bottom player (always me) */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
        <PlayerHand logicalPosition={layout.bottom} isMe={layout.bottom === state.myPosition} />
      </div>

      <Chat />
    </div>
  );
}
