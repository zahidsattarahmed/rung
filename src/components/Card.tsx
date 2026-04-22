import type { Card as CardType } from '../game/types';
import { SUIT_SYMBOLS, SUIT_COLORS } from '../game/constants';

interface CardProps {
  card: CardType;
  onClick?: () => void;
  disabled?: boolean;
  small?: boolean;
}

export function Card({ card, onClick, disabled, small }: CardProps) {
  const symbol = SUIT_SYMBOLS[card.suit];
  const colorClass = SUIT_COLORS[card.suit];

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        ${small ? 'w-8 h-12 text-[8px] sm:w-10 sm:h-14 sm:text-[9px]' : 'w-10 h-14 text-[9px] sm:w-14 sm:h-20 sm:text-xs md:w-16 md:h-24 md:text-sm'}
        ${colorClass}
        bg-white rounded-md sm:rounded-lg shadow-md border border-gray-200
        flex flex-col justify-between p-0.5 sm:p-1 select-none
        transition-all duration-150 relative shrink-0
        ${disabled ? 'opacity-50 cursor-default' : 'cursor-pointer hover:-translate-y-1 sm:hover:-translate-y-2 hover:shadow-lg active:translate-y-0'}
      `}
    >
      <div className="text-left leading-none font-bold">
        <div>{card.rank}</div>
        <div className={`${small ? 'text-[7px]' : 'text-[8px] sm:text-xs'}`}>{symbol}</div>
      </div>
      <div className={`${small ? 'text-sm sm:text-base' : 'text-base sm:text-xl md:text-2xl'} absolute inset-0 flex items-center justify-center font-bold`}>
        {symbol}
      </div>
      <div className="text-right leading-none font-bold self-end rotate-180">
        <div>{card.rank}</div>
        <div className={`${small ? 'text-[7px]' : 'text-[8px] sm:text-xs'}`}>{symbol}</div>
      </div>
    </button>
  );
}
