import type { Card, PlayerPosition, Player } from './types';
import { SUITS, RANKS, TURN_ORDER, PLAYER_NAMES, TEAM_FOR_PLAYER } from './constants';

export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ suit, rank, id: `${suit}-${rank}` });
    }
  }
  return deck;
}

export function shuffleDeck(deck: Card[]): Card[] {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function dealHands(deck: Card[]): Record<PlayerPosition, Player> {
  const players = {} as Record<PlayerPosition, Player>;
  TURN_ORDER.forEach((position, index) => {
    players[position] = {
      position,
      name: PLAYER_NAMES[position],
      hand: sortHand(deck.slice(index * 13, (index + 1) * 13)),
      team: TEAM_FOR_PLAYER[position],
    };
  });
  return players;
}

function sortHand(cards: Card[]): Card[] {
  const suitOrder = { spades: 0, hearts: 1, diamonds: 2, clubs: 3 };
  const rankOrder = { '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10, 'J': 11, 'Q': 12, 'K': 13, 'A': 14 };
  return [...cards].sort((a, b) => {
    if (suitOrder[a.suit] !== suitOrder[b.suit]) return suitOrder[a.suit] - suitOrder[b.suit];
    return rankOrder[a.rank] - rankOrder[b.rank];
  });
}
