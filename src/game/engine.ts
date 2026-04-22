import type { GameState, GameAction, PlayerPosition, TrickSlot, Suit, CompletedTrick, Team } from './types';
import { TURN_ORDER, PLAYER_NAMES, TEAM_FOR_PLAYER, RANK_VALUES, TEAM_NAMES } from './constants';
import { createDeck, shuffleDeck, dealHands } from './deck';

function getInitialState(): GameState {
  const players = {} as Record<PlayerPosition, GameState['players'][PlayerPosition]>;
  for (const pos of TURN_ORDER) {
    players[pos] = {
      position: pos,
      name: PLAYER_NAMES[pos],
      hand: [],
      team: TEAM_FOR_PLAYER[pos],
    };
  }
  return {
    players,
    currentTrick: [],
    currentPlayer: 'bottom',
    phase: 'idle',
    trump: null,
    rungDeclared: false,
    trickCount: 0,
    pool: [],
    completedTricks: [],
    consecutiveSeniorTeam: null,
    consecutiveSeniorCount: 0,
    teamScores: { team1: 0, team2: 0 },
    lastClaimMessage: null,
  };
}

function nextPlayer(current: PlayerPosition): PlayerPosition {
  const idx = TURN_ORDER.indexOf(current);
  return TURN_ORDER[(idx + 1) % 4];
}

function determineSenior(trick: TrickSlot[], trump: Suit | null): TrickSlot {
  const ledSuit = trick[0].card.suit;

  // If trump is declared, check for trump plays
  if (trump) {
    const trumpPlays = trick.filter((s) => s.card.suit === trump);
    if (trumpPlays.length > 0) {
      return trumpPlays.reduce((best, s) =>
        RANK_VALUES[s.card.rank] > RANK_VALUES[best.card.rank] ? s : best
      );
    }
  }

  // Otherwise, highest card of led suit
  const suitFollowers = trick.filter((s) => s.card.suit === ledSuit);
  return suitFollowers.reduce((best, s) =>
    RANK_VALUES[s.card.rank] > RANK_VALUES[best.card.rank] ? s : best
  );
}

export function isCardPlayable(
  cardSuit: Suit,
  hand: { suit: Suit }[],
  currentTrick: TrickSlot[],
  _trump: Suit | null
): boolean {
  // First card of trick: anything goes
  if (currentTrick.length === 0) return true;

  const ledSuit = currentTrick[0].card.suit;
  const hasLedSuit = hand.some((c) => c.suit === ledSuit);

  if (hasLedSuit) {
    // Must follow suit
    return cardSuit === ledSuit;
  }

  // Don't have led suit — can play anything (including trump)
  // Rung play restriction is naturally satisfied: you can only play trump
  // if you don't have the led suit, which is already the case here
  return true;
}

function isHighestRemainingRungCard(
  card: { suit: Suit; rank: string },
  trump: Suit,
  completedTricks: CompletedTrick[]
): boolean {
  // Collect all rung cards that have been played in previous tricks (not this one)
  const playedRungRanks = new Set<string>();
  // Use all tricks except the last one (which is the current trick being evaluated)
  for (let i = 0; i < completedTricks.length - 1; i++) {
    for (const slot of completedTricks[i].slots) {
      if (slot.card.suit === trump) {
        playedRungRanks.add(slot.card.rank);
      }
    }
  }

  // Find the highest rung rank that hasn't been played yet
  // Walk down from A, K, Q, ... and find the first unplayed one
  const ranksDescending = ['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2'];
  for (const rank of ranksDescending) {
    if (!playedRungRanks.has(rank)) {
      return card.rank === rank;
    }
  }
  return false;
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'DEAL': {
      const deck = shuffleDeck(createDeck());
      const players = dealHands(deck);
      return {
        ...getInitialState(),
        players,
        currentPlayer: 'bottom',
        phase: 'playing',
      };
    }

    case 'PLAY_CARD': {
      if (state.phase !== 'playing') return state;
      if (action.player !== state.currentPlayer) return state;

      const player = state.players[action.player];
      const cardIndex = player.hand.findIndex((c) => c.id === action.cardId);
      if (cardIndex === -1) return state;

      const card = player.hand[cardIndex];

      // Validate suit following
      if (!isCardPlayable(card.suit, player.hand, state.currentTrick, state.trump)) {
        return state;
      }

      const newHand = [...player.hand];
      newHand.splice(cardIndex, 1);

      const newPlayers = {
        ...state.players,
        [action.player]: { ...player, hand: newHand },
      };

      const newTrick = [...state.currentTrick, { card, playedBy: action.player }];
      const trickComplete = newTrick.length === 4;

      // Check for rung declaration: player can't follow suit and plays a different suit
      let newTrump = state.trump;
      let newRungDeclared = state.rungDeclared;
      if (!state.rungDeclared && state.currentTrick.length > 0 && state.trickCount > 0) {
        const ledSuit = state.currentTrick[0].card.suit;
        const hadLedSuit = player.hand.some((c) => c.suit === ledSuit);
        if (!hadLedSuit && card.suit !== ledSuit) {
          newTrump = card.suit;
          newRungDeclared = true;
        }
      }

      return {
        ...state,
        players: newPlayers,
        currentTrick: newTrick,
        currentPlayer: trickComplete ? state.currentPlayer : nextPlayer(state.currentPlayer),
        phase: trickComplete ? 'trickComplete' : 'playing',
        trump: newTrump,
        rungDeclared: newRungDeclared,
      };
    }

    case 'EVALUATE_TRICK': {
      if (state.phase !== 'trickComplete') return state;

      const seniorSlot = determineSenior(state.currentTrick, state.trump);
      const turnNumber = state.trickCount + 1;
      const ledSuit = state.currentTrick[0].card.suit;

      const completedTrick: CompletedTrick = {
        slots: state.currentTrick,
        senior: seniorSlot.playedBy,
        seniorCard: seniorSlot.card,
        turnNumber,
        ledSuit,
      };

      const newPool = [...state.pool, completedTrick];
      const newCompletedTricks = [...state.completedTricks, completedTrick];

      const seniorTeam = TEAM_FOR_PLAYER[seniorSlot.playedBy];

      // Update consecutive senior tracking
      let newConsecutiveTeam: Team | null = seniorTeam;
      let newConsecutiveCount =
        state.consecutiveSeniorTeam === seniorTeam
          ? state.consecutiveSeniorCount + 1
          : 1;

      // Check claim conditions
      let claimed = false;
      let claimMessage: string | null = null;
      const newScores = { ...state.teamScores };
      const isLastTurn = turnNumber === 13;
      const isSecondLastTurn = turnNumber === 12;
      const seniorCardIsAce = seniorSlot.card.rank === 'A';

      // Check if senior card is the highest remaining rung card
      const seniorIsHighestRung = state.trump && seniorSlot.card.suit === state.trump
        && isHighestRemainingRungCard(seniorSlot.card, state.trump, newCompletedTricks);

      // Check if senior player still holds a higher rung card in their hand
      // (they played a rung card but are sandbagging a bigger one)
      const seniorPlayerHand = state.players[seniorSlot.playedBy].hand;
      // Note: the played card is already removed from hand during PLAY_CARD
      const seniorHoldsHigherRung = state.trump
        && seniorSlot.card.suit === state.trump
        && seniorPlayerHand.some(
          (c) => c.suit === state.trump && RANK_VALUES[c.rank] > RANK_VALUES[seniorSlot.card.rank]
        );

      const cannotClaim = seniorCardIsAce || seniorIsHighestRung || seniorHoldsHigherRung;

      if (isLastTurn) {
        // Last turn: winner claims ALL remaining pooled turns
        newScores[seniorTeam] += newPool.length;
        claimed = true;
        claimMessage = `${TEAM_NAMES[seniorTeam]} claims all ${newPool.length} remaining turns!`;
      } else if (
        !isSecondLastTurn &&
        turnNumber >= 5 &&
        state.rungDeclared &&
        newConsecutiveCount >= 2 &&
        !cannotClaim
      ) {
        // Normal claim: 2+ consecutive, after turn 5, rung declared, not Ace/highest rung, not turn 12
        newScores[seniorTeam] += newPool.length;
        claimed = true;
        claimMessage = `${TEAM_NAMES[seniorTeam]} claims ${newPool.length} turns!`;
      }

      const finalPool = claimed ? [] : newPool;

      if (claimed) {
        newConsecutiveTeam = null;
        newConsecutiveCount = 0;
      }

      return {
        ...state,
        pool: finalPool,
        completedTricks: newCompletedTricks,
        currentTrick: [],
        currentPlayer: seniorSlot.playedBy,
        phase: isLastTurn ? 'gameOver' : 'playing',
        trickCount: turnNumber,
        consecutiveSeniorTeam: newConsecutiveTeam,
        consecutiveSeniorCount: newConsecutiveCount,
        teamScores: newScores,
        lastClaimMessage: claimMessage,
      };
    }

    case 'NEW_GAME': {
      return getInitialState();
    }

    default:
      return state;
  }
}

export { getInitialState };
