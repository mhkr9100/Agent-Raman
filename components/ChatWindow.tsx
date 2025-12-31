import React, { useState, useRef, useEffect } from 'react';
import { Agent, Group, Message } from '../types';
import { ChatHeader } from './ChatHeader';
import { ChatBubble } from './ChatBubble';
import { TypingIndicator } from './TypingIndicator';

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
  const [input, setInput] = useState('');
  const [showMentions, setShowMentions] = useState(false);
  const [mentionFilter, setMentionFilter] = useState('');
  const [mentionIndex, setMentionIndex] = useState(0);
  const endRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isGroup = !!group;
  const groupAgents = group?.agents || [];

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing]);

  const filteredMentions = groupAgents.filter(a =>
    a.name.toLowerCase().includes(mentionFilter.toLowerCase())
  );

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (input.trim()) {
      onSendMessage(input);
      setInput('');
      setShowMentions(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setInput(value);

    const cursorPosition = e.target.selectionStart;
    const textBeforeCursor = value.substring(0, cursorPosition);
    const lastAtSymbol = textBeforeCursor.lastIndexOf('@');

    if (lastAtSymbol !== -1 && isGroup) {
      const filter = textBeforeCursor.substring(lastAtSymbol + 1);
      if (!filter.includes(' ')) {
        setMentionFilter(filter);
        setShowMentions(true);
        setMentionIndex(0);
        return;
      }
    }
    setShowMentions(false);
  };

  const insertMention = (mentionAgent: Agent) => {
    const cursorPosition = textareaRef.current?.selectionStart || 0;
    const textBeforeCursor = input.substring(0, cursorPosition);
    const lastAtSymbol = textBeforeCursor.lastIndexOf('@');
    const textAfterCursor = input.substring(cursorPosition);

    const newInput = input.substring(0, lastAtSymbol) + '@' + mentionAgent.name + ' ' + textAfterCursor;
    setInput(newInput);
    setShowMentions(false);

    setTimeout(() => {
      textareaRef.current?.focus();
      const newPos = lastAtSymbol + mentionAgent.name.length + 2;
      textareaRef.current?.setSelectionRange(newPos, newPos);
    }, 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (showMentions && filteredMentions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setMentionIndex(prev => (prev + 1) % filteredMentions.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setMentionIndex(prev => (prev - 1 + filteredMentions.length) % filteredMentions.length);
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        insertMention(filteredMentions[mentionIndex]);
      } else if (e.key === 'Escape') {
        setShowMentions(false);
      }
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const name = agent?.name || group?.name || 'Chat';

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0B141A]">
      {/* Header */}
      <ChatHeader
        agent={agent}
        group={group}
        onBack={onBack}
        onViewInfo={onViewInfo}
        isProcessing={isProcessing}
      />

      {/* Messages Area */}
      <div
        className="flex-1 overflow-y-auto px-4 py-2 lg:px-16"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.02'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          backgroundColor: '#0B141A'
        }}
      >
        {/* Date separator */}
        {messages.length > 0 && (
          <div className="flex justify-center my-4">
            <span className="bg-[#182229] text-[#8696A0] text-xs px-3 py-1 rounded-lg shadow">
              Today
            </span>
          </div>
        )}

        {messages.length === 0 && !isProcessing && (
          <div className="h-full flex flex-col items-center justify-center text-center px-8">
            <div className="w-24 h-24 rounded-full bg-[#202C33] flex items-center justify-center mb-6">
              <svg className="w-12 h-12 text-[#00A884]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h3 className="text-[#E9EDEF] text-xl font-light mb-2">
              Start chatting with {name}
            </h3>
            <p className="text-[#8696A0] text-sm max-w-sm">
              Send a message to begin your conversation with this AI agent.
            </p>
          </div>
        )}

        {/* Messages */}
        {messages.map((msg) => (
          <ChatBubble
            key={msg.id}
            message={msg}
            showAgentName={isGroup}
          />
        ))}

        {/* Typing Indicator */}
        {isProcessing && (
          <TypingIndicator agentName={typingAgent?.name || name} />
        )}

        <div ref={endRef} />
      </div>

      {/* Mention Dropdown */}
      {showMentions && filteredMentions.length > 0 && (
        <div className="absolute bottom-20 left-4 lg:left-20 w-64 bg-[#202C33] rounded-lg border border-[#222D34] shadow-xl overflow-hidden z-50">
          <div className="px-3 py-2 text-xs text-[#8696A0] border-b border-[#222D34]">
            Mention an agent
          </div>
          <div className="max-h-48 overflow-y-auto">
            {filteredMentions.map((a, i) => (
              <div
                key={a.id}
                onClick={() => insertMention(a)}
                className={`px-3 py-2 cursor-pointer transition-colors ${
                  i === mentionIndex
                    ? 'bg-[#2A3942]'
                    : 'hover:bg-[#2A3942]'
                }`}
              >
                <div className="text-[#E9EDEF] font-medium">{a.name}</div>
                <div className="text-xs text-[#8696A0]">{a.model}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="px-4 py-3 bg-[#202C33]">
        <form onSubmit={handleSubmit} className="flex items-end gap-2">
          {/* Emoji Button */}
          <button
            type="button"
            className="p-2 rounded-full hover:bg-[#374248] transition-colors flex-shrink-0"
          >
            <svg className="w-6 h-6 text-[#8696A0]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>

          {/* Attach Button */}
          <button
            type="button"
            className="p-2 rounded-full hover:bg-[#374248] transition-colors flex-shrink-0"
          >
            <svg className="w-6 h-6 text-[#8696A0]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
            </svg>
          </button>

          {/* Input Field */}
          <div className="flex-1 bg-[#2A3942] rounded-lg px-4 py-2">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder={isGroup ? 'Type a message... (@ to mention)' : 'Type a message'}
              className="w-full bg-transparent text-[#E9EDEF] text-sm placeholder-[#8696A0] outline-none resize-none max-h-32"
              rows={1}
              style={{
                minHeight: '24px',
                height: 'auto'
              }}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = 'auto';
                target.style.height = Math.min(target.scrollHeight, 128) + 'px';
              }}
            />
          </div>

          {/* Send/Mic Button */}
          <button
            type="submit"
            disabled={!input.trim()}
            className={`p-2 rounded-full transition-colors flex-shrink-0 ${
              input.trim()
                ? 'bg-[#00A884] hover:bg-[#00A884]/90'
                : 'hover:bg-[#374248]'
            }`}
          >
            {input.trim() ? (
              <svg className="w-6 h-6 text-[#E9EDEF]" viewBox="0 0 24 24" fill="currentColor">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
              </svg>
            ) : (
              <svg className="w-6 h-6 text-[#8696A0]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
