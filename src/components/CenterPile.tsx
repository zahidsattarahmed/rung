import { useGame } from '../state/GameContext';
import { Card } from './Card';
import { PLAYER_NAMES } from '../game/constants';
import { rotatePosition } from '../game/rotation';
import type { PlayerPosition } from '../game/types';

const SLIDE_ANIMATIONS: Record<PlayerPosition, string> = {
  bottom: 'animate-[slideFromBottom_0.3s_ease-out]',
  top: 'animate-[slideFromTop_0.3s_ease-out]',
  left: 'animate-[slideFromLeft_0.3s_ease-out]',
  right: 'animate-[slideFromRight_0.3s_ease-out]',
};

export function CenterPile() {
  const { state } = useGame();

  const lastTrick = state.completedTricks.length > 0
    ? state.completedTricks[state.completedTricks.length - 1]
    : null;

  const poolCount = state.pool.length;
  const hiddenPoolCount = lastTrick ? Math.max(0, poolCount - 1) : poolCount;

  return (
    <div className="flex flex-col items-center gap-1 sm:gap-2">
      {hiddenPoolCount > 0 && (
        <div className="text-white/40 text-[10px] sm:text-xs blur-[1px]">
          {hiddenPoolCount} pooled trick{hiddenPoolCount > 1 ? 's' : ''}
        </div>
      )}

      <div className="flex gap-3 sm:gap-6 items-start">
        {lastTrick && state.currentTrick.length === 0 && state.phase === 'playing' && (
          <div className="flex flex-col items-center gap-0.5 opacity-50">
            <span className="text-[8px] sm:text-[10px] text-white/40">Won by {PLAYER_NAMES[lastTrick.senior]}</span>
            <div className="grid grid-cols-2 gap-0.5 sm:gap-1">
              {lastTrick.slots.map((slot) => (
                <div key={slot.card.id}>
                  <Card card={slot.card} disabled small />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-col items-center gap-0.5">
          {state.currentTrick.length > 0 && (
            <span className="text-[8px] sm:text-[10px] text-white/60">Current trick</span>
          )}
          <div className="grid grid-cols-2 gap-1 sm:gap-2 min-w-[80px] sm:min-w-[140px] min-h-[60px] sm:min-h-[100px] place-items-center">
            {state.currentTrick.map((slot) => {
              const screenPos = rotatePosition(slot.playedBy, state.myPosition);
              const slideAnim = SLIDE_ANIMATIONS[screenPos];
              return (
                <div key={slot.card.id} className={`flex flex-col items-center gap-0.5 ${slideAnim}`}>
                  <span className="text-[8px] sm:text-[10px] text-white/60">{PLAYER_NAMES[slot.playedBy]}</span>
                  <Card card={slot.card} disabled small />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {state.lastClaimMessage && (
        <div className="text-yellow-300 font-bold text-xs sm:text-sm animate-[fadeIn_0.3s_ease-out]">
          {state.lastClaimMessage}
        </div>
      )}
    </div>
  );
}
