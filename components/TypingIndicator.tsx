import React from 'react';

interface TypingIndicatorProps {
  agentName: string;
}

export const TypingIndicator: React.FC<TypingIndicatorProps> = ({ agentName }) => {
  return (
    <div className="flex items-end gap-2 animate-in fade-in duration-300 mb-4">
      {/* Message bubble with cyan typing dots */}
      <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl rounded-bl-sm px-4 py-3 max-w-[80px]">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce opacity-70" style={{ animationDelay: '150ms' }} />
          <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce opacity-40" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  );
};
