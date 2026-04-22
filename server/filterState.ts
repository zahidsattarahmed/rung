import type { GameState, PlayerPosition, ClientGameState, ClientPlayer } from '../src/game/types.ts';
import { TURN_ORDER } from '../src/game/constants.ts';

export function filterStateForPlayer(
  state: GameState,
  myPosition: PlayerPosition
): ClientGameState {
  const players = {} as Record<PlayerPosition, ClientPlayer>;

  for (const pos of TURN_ORDER) {
    const player = state.players[pos];
    if (pos === myPosition) {
      players[pos] = {
        position: player.position,
        name: player.name,
        hand: player.hand,
        team: player.team,
      };
    } else {
      players[pos] = {
        position: player.position,
        name: player.name,
        hand: { count: player.hand.length },
        team: player.team,
      };
    }
  }

  return {
    players,
    currentTrick: state.currentTrick,
    currentPlayer: state.currentPlayer,
    phase: state.phase,
    trump: state.trump,
    rungDeclared: state.rungDeclared,
    trickCount: state.trickCount,
    pool: state.pool,
    completedTricks: state.completedTricks,
    consecutiveSeniorTeam: state.consecutiveSeniorTeam,
    consecutiveSeniorCount: state.consecutiveSeniorCount,
    teamScores: state.teamScores,
    lastClaimMessage: state.lastClaimMessage,
    myPosition,
  };
}
