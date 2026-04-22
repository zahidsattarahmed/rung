import type { PlayerPosition, Card as CardType } from '../game/types';
import { useGame } from '../state/GameContext';
import { useGameActions } from '../state/useGameActions';
import { isCardPlayable } from '../game/engine';
import { TEAM_FOR_PLAYER } from '../game/constants';
import { rotatePosition } from '../game/rotation';
import { Card } from './Card';
import { CardBack } from './CardBack';

interface PlayerHandProps {
  logicalPosition: PlayerPosition;
  isMe: boolean;
}

export function PlayerHand({ logicalPosition, isMe }: PlayerHandProps) {
  const { state } = useGame();
  const { playCard } = useGameActions();

  const player = state.players[logicalPosition];
  const isCurrentPlayer = state.currentPlayer === logicalPosition && state.phase === 'playing';
  const screenPosition = rotatePosition(logicalPosition, state.myPosition);
  const isSide = screenPosition === 'left' || screenPosition === 'right';
  const teamColor = TEAM_FOR_PLAYER[logicalPosition] === 'team1' ? 'text-blue-300' : 'text-orange-300';

  const hand = player.hand;
  const isHidden = !Array.isArray(hand);
  const cards = isHidden ? null : (hand as CardType[]);
  const cardCount = isHidden ? (hand as { count: number }).count : (hand as CardType[]).length;

  const rotation = screenPosition === 'left' ? 'rotate-90' : screenPosition === 'right' ? '-rotate-90' : '';

  return (
    <div className={`flex ${isSide ? 'flex-row' : 'flex-col'} items-center gap-0.5`}>
      <div className={`text-[10px] sm:text-xs font-semibold ${isCurrentPlayer ? 'text-yellow-300' : teamColor}`}>
        {player.name} {isCurrentPlayer && '⬤'} {isMe && '(You)'}
      </div>
      <div className={`relative ${isMe && !isCurrentPlayer && state.phase === 'playing' ? 'opacity-40' : ''}`}>
        <div className={`flex ${isSide ? 'flex-col' : 'flex-row'} items-center`}>
          {isHidden
            ? Array.from({ length: cardCount }).map((_, i) => (
                <div
                  key={i}
                  className={rotation}
                  style={{
                    zIndex: i,
                    marginTop: isSide && i > 0 ? '-0.75rem' : undefined,
                    marginLeft: !isSide && i > 0 ? '-0.75rem' : undefined,
                  }}
                >
                  <CardBack small={isSide} />
                </div>
              ))
            : cards!.map((card, i) => {
                const canPlay =
                  isMe &&
                  isCurrentPlayer &&
                  isCardPlayable(card.suit, cards!, state.currentTrick, state.trump);
                return (
                  <div
                    key={card.id}
                    className={rotation}
                    style={{
                      zIndex: i,
                      marginTop: isSide && i > 0 ? '-0.75rem' : undefined,
                      marginLeft: !isSide && i > 0 ? '-0.75rem' : undefined,
                    }}
                  >
                    <Card
                      card={card}
                      onClick={canPlay ? () => playCard(logicalPosition, card.id) : undefined}
                      small={isSide}
                    />
                  </div>
                );
              })}
        </div>
      </div>
    </div>
  );
}
