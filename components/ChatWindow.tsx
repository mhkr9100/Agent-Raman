import React, { useRef, useEffect } from 'react';
import { Agent, Group, Message } from '../types';
import { ChatHeader } from './ChatHeader';
import { ChatBubble } from './ChatBubble';
import { TypingIndicator } from './TypingIndicator';
import { ChatBackground } from './ChatBackground';
import { MessageInput } from './MessageInput';
import { themeClasses } from '../constants/theme';

interface ChatWindowProps {
  agent: Agent | null;
  group: Group | null;
  messages: Message[];
  onSendMessage: (text: string) => void;
  onViewInfo: () => void;
  onBack?: () => void;
  isProcessing?: boolean;
  typingAgent?: Agent | null;
}

// Group messages by date
const groupMessagesByDate = (messages: Message[]) => {
  const groups: { date: string; messages: Message[] }[] = [];
  let currentDate = '';

  messages.forEach((msg) => {
    const msgDate = new Date(msg.timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    let dateLabel: string;
    if (msgDate.toDateString() === today.toDateString()) {
      dateLabel = 'Today';
    } else if (msgDate.toDateString() === yesterday.toDateString()) {
      dateLabel = 'Yesterday';
    } else {
      dateLabel = msgDate.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
    }

    if (dateLabel !== currentDate) {
      currentDate = dateLabel;
      groups.push({ date: dateLabel, messages: [msg] });
    } else {
      groups[groups.length - 1].messages.push(msg);
    }
  });

  return groups;
};

export const ChatWindow: React.FC<ChatWindowProps> = ({
  agent,
  group,
  messages,
  onSendMessage,
  onViewInfo,
  onBack,
  isProcessing = false,
  typingAgent = null
}) => {
  const endRef = useRef<HTMLDivElement>(null);

  const isGroup = !!group;
  const groupAgents = group?.agents || [];
  const name = agent?.name || group?.name || 'Chat';

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing]);

  const handleSend = (message: string) => {
    onSendMessage(message);
  };

  const messageGroups = groupMessagesByDate(messages);

  return (
    <div className={`flex-1 flex flex-col h-full ${themeClasses.bgPrimary}`}>
      {/* Header */}
      <ChatHeader
        agent={agent}
        group={group}
        onBack={onBack}
        onViewInfo={onViewInfo}
        isProcessing={isProcessing}
      />

      {/* Messages Area with Background */}
      <ChatBackground>
        <div className="h-full overflow-y-auto px-4 py-2 lg:px-16">
          {/* Empty State */}
          {messages.length === 0 && !isProcessing && (
            <div className="h-full flex flex-col items-center justify-center text-center px-8">
              <div className={`w-24 h-24 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 border ${themeClasses.borderDefault} flex items-center justify-center mb-6`}>
                <svg className={`w-12 h-12 ${themeClasses.accentPrimary}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <h3 className={`${themeClasses.textPrimary} text-xl font-light mb-2`}>
                Start chatting with {name}
              </h3>
              <p className={`${themeClasses.textSecondary} text-sm max-w-sm`}>
                {isGroup
                  ? 'Send a message and mention @agents to get responses from specific AI models.'
                  : 'Send a message to begin your conversation with this AI agent.'
                }
              </p>
            </div>
          )}

          {/* Messages grouped by date */}
          {messageGroups.map((group, groupIndex) => (
            <div key={groupIndex}>
              {/* Date Separator */}
              <div className="flex justify-center my-4">
                <span className={`${themeClasses.bgSecondary} ${themeClasses.textSecondary} text-xs px-3 py-1.5 rounded-lg border ${themeClasses.borderDefault}`}>
                  {group.date}
                </span>
              </div>

              {/* Messages */}
              {group.messages.map((msg) => (
                <ChatBubble
                  key={msg.id}
                  message={msg}
                  showAgentName={isGroup}
                />
              ))}
            </div>
          ))}

          {/* Typing Indicator */}
          {isProcessing && (
            <TypingIndicator agentName={typingAgent?.name || name} />
          )}

          <div ref={endRef} className="h-4" />
        </div>
      </ChatBackground>

      {/* Message Input */}
      <MessageInput
        onSend={handleSend}
        isLoading={isProcessing}
        placeholder={isGroup ? 'Type a message... (@ to mention)' : 'Type a message'}
        mentionCandidates={groupAgents}
      />
    </div>
  );
};
