import { useSocket } from '../state/SocketContext';
import { TURN_ORDER, PLAYER_NAMES, TEAM_FOR_PLAYER } from '../game/constants';

export function Lobby() {
  const { lobbyState, myPosition, claimPlayer, connected } = useSocket();

  if (!connected) {
    return (
      <div className="w-screen h-screen bg-emerald-800 flex items-center justify-center">
        <div className="text-white/60 text-lg">Connecting...</div>
      </div>
    );
  }

  const allClaimed = lobbyState && TURN_ORDER.every((pos) => lobbyState.claimed[pos]);

  return (
    <div className="w-screen h-screen bg-emerald-800 flex flex-col items-center justify-center gap-4 sm:gap-8 px-4">
      <div className="text-white text-2xl sm:text-3xl font-bold">Rung</div>

      <div className="text-white/50 text-xs sm:text-sm text-center">
        Share this link: <span className="text-white/80 font-mono select-all break-all">{window.location.href}</span>
      </div>

      <div className="text-white/60 text-sm sm:text-lg">Choose your player</div>

      <div className="grid grid-cols-2 gap-2 sm:gap-4 w-full max-w-sm">
        {TURN_ORDER.map((pos) => {
          const claimed = lobbyState?.claimed[pos];
          const isMe = myPosition === pos;
          const team = TEAM_FOR_PLAYER[pos];
          const teamColor = team === 'team1' ? 'border-blue-400' : 'border-orange-400';
          const teamBg = team === 'team1' ? 'bg-blue-500/20' : 'bg-orange-500/20';

          return (
            <button
              key={pos}
              onClick={() => claimPlayer(pos)}
              disabled={claimed && !isMe}
              className={`
                px-4 py-3 sm:px-8 sm:py-4 rounded-xl border-2 text-base sm:text-lg font-bold transition-all
                ${isMe
                  ? `${teamBg} ${teamColor} text-white ring-2 ring-yellow-400`
                  : claimed
                    ? 'border-gray-600 bg-gray-800/50 text-gray-500 cursor-not-allowed'
                    : `${teamBg} ${teamColor} text-white hover:scale-105 cursor-pointer`
                }
              `}
            >
              <div>{PLAYER_NAMES[pos]}</div>
              {claimed && !isMe && <div className="text-[10px] sm:text-xs mt-1 text-gray-500">Taken</div>}
              {isMe && <div className="text-[10px] sm:text-xs mt-1 text-yellow-300">You</div>}
            </button>
          );
        })}
      </div>

      {myPosition && allClaimed && <WaitingOrDeal />}

      {myPosition && !allClaimed && (
        <div className="text-white/40 text-xs sm:text-sm">Waiting for other players to join...</div>
      )}
    </div>
  );
}

function WaitingOrDeal() {
  const { socket, myPosition } = useSocket();
  const isHost = myPosition === 'bottom';

  if (!isHost) {
    return <div className="text-white/40 text-xs sm:text-sm">Waiting for Zahid to deal...</div>;
  }

  return (
    <button
      onClick={() => socket?.emit('game-action', { type: 'DEAL' })}
      className="px-5 py-2.5 sm:px-6 sm:py-3 bg-yellow-500 hover:bg-yellow-400 text-gray-900 font-bold rounded-lg shadow transition-colors cursor-pointer text-base sm:text-lg"
    >
      Deal Cards
    </button>
  );
}
