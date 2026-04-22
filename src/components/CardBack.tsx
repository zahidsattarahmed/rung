interface CardBackProps {
  small?: boolean;
}

export function CardBack({ small }: CardBackProps) {
  return (
    <div
      className={`
        ${small ? 'w-8 h-12 sm:w-10 sm:h-14' : 'w-10 h-14 sm:w-14 sm:h-20 md:w-16 md:h-24'}
        rounded-md sm:rounded-lg shadow-md border border-gray-300
        bg-blue-800 flex items-center justify-center shrink-0
        bg-[repeating-linear-gradient(45deg,transparent,transparent_4px,rgba(255,255,255,0.05)_4px,rgba(255,255,255,0.05)_8px)]
      `}
    >
      <div className="w-3/4 h-3/4 border border-blue-400/30 rounded" />
    </div>
  );
}
