import React, { useState, useRef, useEffect } from 'react';
import { Agent, Group, Message } from '../types';
import { ChatHeader } from './ChatHeader';
import { ChatBubble } from './ChatBubble';
import { TypingIndicator } from './TypingIndicator';
import { ChatBackground } from './ChatBackground';
import { MessageInput } from './MessageInput';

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
  const [showMentions, setShowMentions] = useState(false);
  const [mentionFilter, setMentionFilter] = useState('');
  const [mentionIndex, setMentionIndex] = useState(0);
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isGroup = !!group;
  const groupAgents = group?.agents || [];
  const name = agent?.name || group?.name || 'Chat';

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing]);

  const filteredMentions = groupAgents.filter(a =>
    a.name.toLowerCase().includes(mentionFilter.toLowerCase())
  );

  const handleSend = (message: string) => {
    // Check for mentions in groups
    if (isGroup) {
      const cursorPosition = textareaRef.current?.selectionStart || message.length;
      const textBeforeCursor = message.substring(0, cursorPosition);
      const lastAtSymbol = textBeforeCursor.lastIndexOf('@');

      if (lastAtSymbol !== -1 && showMentions) {
        setShowMentions(false);
      }
    }

    onSendMessage(message);
    setInput('');
    setShowMentions(false);
  };

  const handleInputChange = (value: string) => {
    setInput(value);

    if (isGroup) {
      const lastAtSymbol = value.lastIndexOf('@');
      if (lastAtSymbol !== -1) {
        const filter = value.substring(lastAtSymbol + 1);
        if (!filter.includes(' ')) {
          setMentionFilter(filter);
          setShowMentions(true);
          setMentionIndex(0);
          return;
        }
      }
    }
    setShowMentions(false);
  };

  const insertMention = (mentionAgent: Agent) => {
    const lastAtSymbol = input.lastIndexOf('@');
    const newInput = input.substring(0, lastAtSymbol) + '@' + mentionAgent.name + ' ';
    setInput(newInput);
    setShowMentions(false);
  };

  const messageGroups = groupMessagesByDate(messages);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0D1117]">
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
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#58A6FF]/20 to-[#7C3AED]/20 border border-[#30363D] flex items-center justify-center mb-6">
                <svg className="w-12 h-12 text-[#58A6FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <h3 className="text-[#F0F6FC] text-xl font-light mb-2">
                Start chatting with {name}
              </h3>
              <p className="text-[#8B949E] text-sm max-w-sm">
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
                <span className="bg-[#161B22] text-[#8B949E] text-xs px-3 py-1.5 rounded-lg border border-[#30363D]">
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

      {/* Mention Dropdown */}
      {showMentions && filteredMentions.length > 0 && (
        <div className="absolute bottom-24 left-4 lg:left-20 w-64 bg-[#161B22] rounded-lg border border-[#30363D] shadow-xl overflow-hidden z-50">
          <div className="px-3 py-2 text-xs text-[#8B949E] border-b border-[#30363D]">
            Mention an agent
          </div>
          <div className="max-h-48 overflow-y-auto">
            {filteredMentions.map((a, i) => (
              <button
                key={a.id}
                onClick={() => insertMention(a)}
                className={`w-full px-3 py-2 text-left transition-colors ${
                  i === mentionIndex
                    ? 'bg-[#21262D]'
                    : 'hover:bg-[#21262D]'
                }`}
              >
                <div className="text-[#F0F6FC] font-medium">{a.name}</div>
                <div className="text-xs text-[#8B949E]">{a.model}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Message Input */}
      <MessageInput
        onSend={handleSend}
        isLoading={isProcessing}
        placeholder={isGroup ? 'Type a message... (@ to mention)' : 'Type a message'}
      />
    </div>
  );
};
