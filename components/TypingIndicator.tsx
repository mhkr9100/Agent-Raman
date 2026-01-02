import React from 'react';

interface TypingIndicatorProps {
  agentName: string;
}

export const TypingIndicator: React.FC<TypingIndicatorProps> = ({ agentName }) => {
  return (
    <div className="flex items-end gap-2 animate-in fade-in duration-300 mb-2">
      {/* Message bubble with typing dots */}
      <div className="bg-[#21262D] border border-[#30363D] rounded-2xl rounded-bl-md px-4 py-3 max-w-[80px]">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 bg-[#58A6FF] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-2 h-2 bg-[#7C3AED] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-2 h-2 bg-[#58A6FF] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  );
};
