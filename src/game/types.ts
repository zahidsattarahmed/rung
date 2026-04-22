export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';
export type Rank = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A';

export interface Card {
  suit: Suit;
  rank: Rank;
  id: string;
}

export type PlayerPosition = 'bottom' | 'left' | 'top' | 'right';
export type Team = 'team1' | 'team2';

export interface Player {
  position: PlayerPosition;
  name: string;
  hand: Card[];
  team: Team;
}

export interface TrickSlot {
  card: Card;
  playedBy: PlayerPosition;
}

export interface CompletedTrick {
  slots: TrickSlot[];
  senior: PlayerPosition;
  seniorCard: Card;
  turnNumber: number;
  ledSuit: Suit;
}

export interface GameState {
  players: Record<PlayerPosition, Player>;
  currentTrick: TrickSlot[];
  currentPlayer: PlayerPosition;
  phase: 'idle' | 'playing' | 'trickComplete' | 'gameOver';
  trump: Suit | null;
  rungDeclared: boolean;
  trickCount: number;
  pool: CompletedTrick[];
  completedTricks: CompletedTrick[];
  consecutiveSeniorTeam: Team | null;
  consecutiveSeniorCount: number;
  teamScores: Record<Team, number>;
  lastClaimMessage: string | null;
}

export type GameAction =
  | { type: 'DEAL' }
  | { type: 'PLAY_CARD'; player: PlayerPosition; cardId: string }
  | { type: 'EVALUATE_TRICK' }
  | { type: 'NEW_GAME' };

// --- Multiplayer types ---

export interface HiddenHand {
  count: number;
}

export interface ClientPlayer {
  position: PlayerPosition;
  name: string;
  hand: Card[] | HiddenHand;
  team: Team;
}

export interface ClientGameState {
  players: Record<PlayerPosition, ClientPlayer>;
  currentTrick: TrickSlot[];
  currentPlayer: PlayerPosition;
  phase: 'idle' | 'playing' | 'trickComplete' | 'gameOver';
  trump: Suit | null;
  rungDeclared: boolean;
  trickCount: number;
  pool: CompletedTrick[];
  completedTricks: CompletedTrick[];
  consecutiveSeniorTeam: Team | null;
  consecutiveSeniorCount: number;
  teamScores: Record<Team, number>;
  lastClaimMessage: string | null;
  myPosition: PlayerPosition;
}

export interface LobbyState {
  gameId: string;
  claimed: Record<PlayerPosition, boolean>;
}
