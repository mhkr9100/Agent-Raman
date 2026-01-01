import React from 'react';
import { Message, MessageContent, Agent } from '../types';

interface ChatBubbleProps {
  message: Message;
  showAgentName?: boolean;
}

const formatTime = (timestamp: number) => {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
};

const getAgentColor = (name: string) => {
  const colors = [
    '#25D366', '#00A884', '#53BDEB', '#FF6B6B',
    '#9B59B6', '#F39C12', '#1ABC9C', '#E74C3C'
  ];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
};

const SimpleMarkdown: React.FC<{ text: string }> = ({ text }) => {
  // Handle code blocks
  const codeBlockRegex = /```(\w+)?\n?([\s\S]*?)```/g;
  const parts = text.split(codeBlockRegex);

  return (
    <div className="space-y-2">
      {parts.map((part, idx) => {
        // Skip language identifiers
        if (idx % 3 === 1) return null;
        // Handle code content
        if (idx % 3 === 2) {
          return (
            <pre key={idx} className="bg-[#0B141A] rounded-lg p-3 overflow-x-auto text-sm">
              <code className="text-[#E9EDEF]">{part}</code>
            </pre>
          );
        }
        // Handle regular text
        if (!part.trim()) return null;

        const lines = part.split('\n');
        return (
          <div key={idx}>
            {lines.map((line, lineIdx) => {
              if (!line.trim()) return <div key={lineIdx} className="h-2" />;

              // Bold text
              const boldProcessed = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
              // Inline code
              const codeProcessed = boldProcessed.replace(/`([^`]+)`/g, '<code class="bg-[#0B141A] px-1 rounded text-sm">$1</code>');
              // Bullet points
              const isBullet = line.trim().startsWith('- ') || line.trim().startsWith('* ');

              return (
                <div
                  key={lineIdx}
                  className={`leading-relaxed ${isBullet ? 'pl-4 relative' : ''}`}
                >
                  {isBullet && (
                    <span className="absolute left-0 text-[#8696A0]">•</span>
                  )}
                  <span dangerouslySetInnerHTML={{
                    __html: isBullet ? codeProcessed.replace(/^[-*]\s/, '') : codeProcessed
                  }} />
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

export const ChatBubble: React.FC<ChatBubbleProps> = ({ message, showAgentName = false }) => {
  const isUser = message.role === 'user' || message.type === 'user';
  const content = typeof message.content === 'string'
    ? { type: 'text' as const, text: message.content }
    : message.content as MessageContent;

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-1`}>
      <div
        className={`relative max-w-[85%] lg:max-w-[65%] px-3 py-2 rounded-lg ${
          isUser
            ? 'bg-[#005C4B] rounded-tr-none'
            : 'bg-[#202C33] rounded-tl-none'
        }`}
      >
        {/* Bubble tail */}
        <div
          className={`absolute top-0 w-3 h-3 ${
            isUser
              ? 'right-0 translate-x-1/2 -translate-y-0'
              : 'left-0 -translate-x-1/2 -translate-y-0'
          }`}
        >
          <svg
            viewBox="0 0 8 13"
            className={`w-full h-full ${isUser ? 'text-[#005C4B]' : 'text-[#202C33]'}`}
            style={{ transform: isUser ? 'scaleX(-1)' : 'none' }}
          >
            <path fill="currentColor" d="M5.188 0H0v11.193l6.467-8.625C7.526 1.156 6.958 0 5.188 0z" />
          </svg>
        </div>

        {/* Agent name for group chats */}
        {!isUser && showAgentName && message.agent && (
          <div
            className="text-sm font-medium mb-1"
            style={{ color: getAgentColor(message.agent.name) }}
          >
            {message.agent.name}
          </div>
        )}

        {/* Image content */}
        {content.type === 'image' && content.imageUrl && (
          <img
            src={content.imageUrl}
            alt="Attached"
            className="rounded-lg mb-2 max-w-full"
          />
        )}

        {/* Text content */}
        {content.text && (
          <div className="text-[#E9EDEF] text-sm leading-relaxed">
            <SimpleMarkdown text={content.text} />
          </div>
        )}

        {/* Timestamp */}
        <div className="flex items-center justify-end mt-1">
          <span className="text-[10px] text-[#8696A0]">
            {formatTime(message.timestamp)}
          </span>
        </div>
      </div>
    </div>
  );
};
