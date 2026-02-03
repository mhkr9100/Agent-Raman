import React from 'react';
import { Message, MessageContent } from '../types';
import { getProviderColor } from '../constants/theme';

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
            <pre key={idx} className="bg-black rounded-lg p-3 overflow-x-auto text-sm border border-white/10">
              <code className="text-white font-mono">{part}</code>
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
              const codeProcessed = boldProcessed.replace(/`([^`]+)`/g, '<code class="bg-black/50 px-1.5 py-0.5 rounded text-sm border border-white/10 font-mono">$1</code>');
              // Bullet points
              const isBullet = line.trim().startsWith('- ') || line.trim().startsWith('* ');

              return (
                <div
                  key={lineIdx}
                  className={`leading-relaxed ${isBullet ? 'pl-4 relative' : ''}`}
                >
                  {isBullet && (
                    <span className="absolute left-0 text-gray-400">•</span>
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

  // Get agent color for group chats - use spectral colors
  const getAgentColor = () => {
    if (message.agent?.provider) {
      return getProviderColor(message.agent.provider);
    }
    return '#22D3EE'; // Default to spectral cyan
  };

  // Spectral Studio bubble styles
  const userBubbleStyle = "bg-gradient-to-br from-[#06B6D4]/20 to-[#4F46E5]/20 border border-white/10 rounded-2xl rounded-br-sm backdrop-blur-md shadow-lg shadow-cyan-950/20";
  const agentBubbleStyle = "bg-[#0A0A0A]/60 border border-white/5 rounded-2xl rounded-bl-sm backdrop-blur-md shadow-xl";

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-6 group`}>
      <div className={`relative max-w-[85%] lg:max-w-[70%] transform transition-all duration-300 hover:scale-[1.01]`}>
        {/* Agent name for group chats - Mono font */}
        {!isUser && showAgentName && message.agent && (
          <div
            className="text-[10px] font-semibold mb-1.5 px-2 font-mono tracking-wider uppercase opacity-60 flex items-center gap-1.5"
            style={{ color: getAgentColor() }}
          >
            <span className="w-1 h-1 rounded-full animate-pulse" style={{ backgroundColor: getAgentColor() }} />
            {message.agent.name}
          </div>
        )}

        {/* Message bubble wrapper */}
        <div className={`px-5 py-4 ${isUser ? userBubbleStyle : agentBubbleStyle}`}>
          {/* Image content */}
          {content.type === 'image' && content.imageUrl && (
            <div className="relative group/image mb-3 overflow-hidden rounded-xl border border-white/10 shadow-2xl">
              <img
                src={content.imageUrl}
                alt="Generated"
                className="max-w-full transition-transform duration-500 group-hover/image:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover/image:opacity-100 transition-opacity flex items-end p-3">
                <span className="text-[10px] text-white/70 font-mono tracking-tighter">SPECTRAL GENERATION</span>
              </div>
            </div>
          )}

          {/* Text content */}
          {content.type === 'video' && content.videoUrl && (
            <div className="mb-3 overflow-hidden rounded-xl border border-white/10 shadow-2xl">
              <video src={content.videoUrl} controls className="max-w-full" />
            </div>
          )}

          {content.type === 'audio' && content.audioUrl && (
            <div className="mb-3">
              <audio src={content.audioUrl} controls className="w-full h-8" />
            </div>
          )}

          {/* Text content */}
          {content.text && (
            <div className="text-[15px] leading-relaxed text-slate-200">
              <SimpleMarkdown text={content.text} />
            </div>
          )}

          {/* Grounding Chunks */}
          {content.groundingChunks && content.groundingChunks.length > 0 && (
            <div className="mt-4 pt-3 border-t border-white/5 flex flex-wrap gap-2">
              {content.groundingChunks.map((chunk, idx) => (
                <a
                  key={idx}
                  href={chunk.web?.uri || chunk.maps?.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[9px] font-mono tracking-tighter bg-white/5 px-2 py-1 rounded hover:bg-white/10 transition-colors flex items-center gap-1.5"
                >
                  <span className="w-1 h-1 rounded-full bg-cyan-400" />
                  {chunk.web?.title || chunk.maps?.title || 'Source'}
                </a>
              ))}
            </div>
          )}

          {/* Tool Calls / Directives */}
          {content.toolCall && (
            <div className={`mt-4 p-4 rounded-xl border-2 ${content.isExecuting ? 'border-amber-500/50 bg-amber-500/5 animate-pulse' : 'border-indigo-500/50 bg-indigo-500/5'} backdrop-blur-sm`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[9px] font-mono font-bold tracking-[0.2em] text-cyan-400 uppercase">Autonomous Directive</span>
                {content.isExecuting && <span className="text-[8px] font-mono animate-pulse text-amber-400">EXECUTING...</span>}
              </div>
              <div className="text-sm font-bold text-white mb-1">{content.toolCall.name}</div>
              <div className="text-[10px] font-mono text-slate-400 truncate max-w-full opacity-60">
                {JSON.stringify(content.toolCall.args)}
              </div>
            </div>
          )}
        </div>

        {/* Timestamp & Meta */}
        <div className={`flex items-center gap-2.5 mt-2 px-2 transition-opacity duration-300 ${isUser ? 'justify-end' : 'justify-start'}`}>
          <span className="text-[9px] font-mono tracking-widest text-slate-500/80 uppercase">
            {formatTime(message.timestamp)}
          </span>
          {/* Token Usage Display */}
          {message.stats?.inputTokens !== undefined && message.stats?.outputTokens !== undefined && (
            <span className="text-[8px] font-mono text-cyan-400/60 bg-cyan-400/10 px-1.5 py-0.5 rounded border border-cyan-400/20">
              🪙 {message.stats.inputTokens} in / {message.stats.outputTokens} out
            </span>
          )}
          {content.responseMode && (
            <span className="text-[9px] font-mono tracking-widest text-cyan-400/50 uppercase border border-cyan-400/20 px-1.5 py-0.5 rounded">
              {content.responseMode}
            </span>
          )}
          {isUser && (
            <div className="flex items-center">
              <svg className="w-3 h-3 text-cyan-400/50" viewBox="0 0 16 16" fill="none">
                <path d="M3 8L6 11L13 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
