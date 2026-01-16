import React from 'react';
import { Message, MessageContent } from '../types';
import { getProviderColor, themeClasses } from '../constants/theme';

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
            <pre key={idx} className={`${themeClasses.bgPrimary} rounded-lg p-3 overflow-x-auto text-sm border ${themeClasses.borderDefault}`}>
              <code className={themeClasses.textPrimary}>{part}</code>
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
              const codeProcessed = boldProcessed.replace(/`([^`]+)`/g, `<code class="${themeClasses.bgPrimary} px-1.5 py-0.5 rounded text-sm border ${themeClasses.borderDefault}">$1</code>`);
              // Bullet points
              const isBullet = line.trim().startsWith('- ') || line.trim().startsWith('* ');

              return (
                <div
                  key={lineIdx}
                  className={`leading-relaxed ${isBullet ? 'pl-4 relative' : ''}`}
                >
                  {isBullet && (
                    <span className={`absolute left-0 ${themeClasses.textSecondary}`}>•</span>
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

  // Get agent color for group chats
  const getAgentColor = () => {
    if (message.agent?.provider) {
      return getProviderColor(message.agent.provider);
    }
    return '#58A6FF';
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-2`}>
      <div
        className={`relative max-w-[85%] lg:max-w-[65%] px-4 py-2.5 rounded-2xl ${
          isUser
            ? `${themeClasses.buttonPrimary} rounded-br-md`
            : `${themeClasses.bgSurface} border ${themeClasses.borderDefault} rounded-bl-md`
        }`}
      >
        {/* Agent name for group chats */}
        {!isUser && showAgentName && message.agent && (
          <div
            className="text-sm font-medium mb-1"
            style={{ color: getAgentColor() }}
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
          <div className={`text-sm leading-relaxed ${isUser ? 'text-white' : themeClasses.textPrimary}`}>
            <SimpleMarkdown text={content.text} />
          </div>
        )}

        {/* Timestamp */}
        <div className="flex items-center justify-end mt-1.5 gap-1">
          <span className={`text-[10px] ${isUser ? 'text-white/70' : themeClasses.textSecondary}`}>
            {formatTime(message.timestamp)}
          </span>
          {isUser && (
            <svg className="w-4 h-4 text-white/70" viewBox="0 0 16 16" fill="none">
              <path d="M3 8L6 11L13 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
};
