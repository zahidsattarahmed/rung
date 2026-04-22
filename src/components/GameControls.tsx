import { useGame } from '../state/GameContext';
import { useGameActions } from '../state/useGameActions';
import { SUIT_SYMBOLS, SUIT_COLORS, TEAM_NAMES } from '../game/constants';

export function GameControls() {
  const { state } = useGame();
  const { deal, newGame } = useGameActions();

  const winner = state.phase === 'gameOver'
    ? (state.teamScores.team1 >= state.teamScores.team2 ? 'team1' as const : 'team2' as const)
    : null;

  const isHost = state.myPosition === 'bottom';

  return (
    <div className="absolute top-2 left-2 right-2 sm:top-4 sm:left-4 sm:right-4 flex justify-between items-start z-50">
      <div className="flex flex-col gap-1 sm:gap-2">
        {state.phase === 'gameOver' && (
          <div className="flex flex-col gap-1 sm:gap-2">
            <span className="text-white font-bold text-sm sm:text-lg">
              {winner && `${TEAM_NAMES[winner]} wins!`}
            </span>
            {isHost && (
              <button
                onClick={() => { newGame(); setTimeout(deal, 100); }}
                className="px-3 py-1.5 sm:px-4 sm:py-2 bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-bold rounded-lg shadow transition-colors cursor-pointer text-sm"
              >
                New Game
              </button>
            )}
            {!isHost && (
              <span className="text-white/40 text-xs sm:text-sm">Waiting for Zahid...</span>
            )}
          </div>
        )}
        {state.phase !== 'idle' && state.phase !== 'gameOver' && (
          <div className="text-white/60 text-xs sm:text-sm">
            Turn {Math.min(state.trickCount + 1, 13)} / 13
          </div>
        )}
      </div>

      {state.phase !== 'idle' && (
        <div className="flex flex-col items-end gap-1 sm:gap-2">
          {state.rungDeclared && state.trump && (
            <div className="bg-black/40 rounded-lg px-2 py-1 sm:px-3 sm:py-1.5 flex items-center gap-1 sm:gap-2">
              <span className="text-white/60 text-[10px] sm:text-xs font-semibold">RUNG</span>
              <span className={`text-lg sm:text-2xl ${SUIT_COLORS[state.trump]}`}>
                {SUIT_SYMBOLS[state.trump]}
              </span>
            </div>
          )}

          <div className="bg-black/30 rounded-lg px-2 py-1 sm:px-3 sm:py-2 text-[10px] sm:text-xs space-y-0.5 sm:space-y-1">
            <div className="flex items-center gap-1 sm:gap-2">
              <span className="text-blue-300 font-semibold">{TEAM_NAMES.team1}</span>
              <span className="text-white font-bold">{state.teamScores.team1}</span>
            </div>
            <div className="flex items-center gap-1 sm:gap-2">
              <span className="text-orange-300 font-semibold">{TEAM_NAMES.team2}</span>
              <span className="text-white font-bold">{state.teamScores.team2}</span>
            </div>
          </div>

          {state.consecutiveSeniorCount > 0 && state.consecutiveSeniorTeam && (
            <div className="text-white/40 text-[8px] sm:text-[10px]">
              {TEAM_NAMES[state.consecutiveSeniorTeam]} streak: {state.consecutiveSeniorCount}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
