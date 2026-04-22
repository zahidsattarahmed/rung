import { useState, useEffect, useRef } from 'react';
import { useSocket } from '../state/SocketContext';

interface ChatMessage {
  sender: string;
  text: string;
  timestamp: number;
}

export function Chat() {
  const { socket } = useSocket();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!socket) return;
    const handler = (msg: ChatMessage) => {
      setMessages((prev) => [...prev, msg]);
      if (!isOpen) setUnread((u) => u + 1);
    };
    socket.on('chat-message', handler);
    return () => { socket.off('chat-message', handler); };
  }, [socket, isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = () => {
    const text = input.trim();
    if (!text || !socket) return;
    socket.emit('chat-message', { text });
    setInput('');
  };

  return (
    <div className="absolute bottom-16 sm:bottom-4 right-2 sm:right-4 z-50">
      {isOpen ? (
        <div className="w-64 sm:w-72 bg-black/70 rounded-lg border border-white/10 flex flex-col" style={{ maxHeight: '300px' }}>
          <div className="flex items-center justify-between px-3 py-1.5 border-b border-white/10">
            <span className="text-white/80 text-xs font-semibold">Chat</span>
            <button onClick={() => { setIsOpen(false); setUnread(0); }} className="text-white/40 hover:text-white text-xs cursor-pointer">
              ✕
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1 min-h-[120px] max-h-[200px]">
            {messages.length === 0 && (
              <div className="text-white/20 text-xs text-center">No messages yet</div>
            )}
            {messages.map((msg, i) => (
              <div key={i} className="text-xs">
                <span className="text-yellow-300/80 font-semibold">{msg.sender}: </span>
                <span className="text-white/80">{msg.text}</span>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <form
            onSubmit={(e) => { e.preventDefault(); send(); }}
            className="flex border-t border-white/10"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 bg-transparent text-white text-xs px-3 py-2 outline-none placeholder:text-white/20"
            />
            <button
              type="submit"
              className="px-3 py-2 text-yellow-400 text-xs font-semibold hover:text-yellow-300 cursor-pointer"
            >
              Send
            </button>
          </form>
        </div>
      ) : (
        <button
          onClick={() => { setIsOpen(true); setUnread(0); }}
          className="bg-black/50 hover:bg-black/70 text-white/80 rounded-full px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors relative"
        >
          💬 Chat
          {unread > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] rounded-full w-4 h-4 flex items-center justify-center">
              {unread}
            </span>
          )}
        </button>
      )}
    </div>
  );
}
