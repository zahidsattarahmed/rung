import type { Suit, Rank, PlayerPosition, Team } from './types';

export const SUITS: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'];
export const RANKS: Rank[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];

export const TURN_ORDER: PlayerPosition[] = ['bottom', 'left', 'top', 'right'];

export const PLAYER_NAMES: Record<PlayerPosition, string> = {
  bottom: 'Zahid',
  left: 'Zeeshan',
  top: 'Waris',
  right: 'Abdullah',
};

export const SUIT_SYMBOLS: Record<Suit, string> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
};

export const SUIT_COLORS: Record<Suit, string> = {
  spades: 'text-gray-900',
  hearts: 'text-red-600',
  diamonds: 'text-red-600',
  clubs: 'text-gray-900',
};

export const TEAM_FOR_PLAYER: Record<PlayerPosition, Team> = {
  bottom: 'team1',
  top: 'team1',
  left: 'team2',
  right: 'team2',
};

export const TEAM_NAMES: Record<Team, string> = {
  team1: 'Zahid & Waris',
  team2: 'Zeeshan & Abdullah',
};

export const RANK_VALUES: Record<Rank, number> = {
  '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10,
  'J': 11, 'Q': 12, 'K': 13, 'A': 14,
};
