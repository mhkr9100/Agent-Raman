import React, { useState } from 'react';
import { Agent, Group, Message } from '../types';

interface ChatListProps {
  agents: Agent[];
  groups: Group[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNewChat: () => void;
  chatHistory: Record<string, Message[]>;
  onOpenModels: () => void;
}

const getInitials = (name: string) => {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
};

const getAvatarColor = (name: string) => {
  const colors = [
    'bg-[#25D366]', 'bg-[#00A884]', 'bg-[#53BDEB]',
    'bg-[#FF6B6B]', 'bg-[#9B59B6]', 'bg-[#F39C12]',
    'bg-[#1ABC9C]', 'bg-[#E74C3C]'
  ];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
};

const formatTime = (timestamp: number) => {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } else if (days === 1) {
    return 'Yesterday';
  } else if (days < 7) {
    return date.toLocaleDateString([], { weekday: 'short' });
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
};

const ChatListItem: React.FC<{
  id: string;
  name: string;
  subtitle: string;
  lastMessage?: string;
  timestamp?: number;
  isActive: boolean;
  isGroup?: boolean;
  onClick: () => void;
}> = ({ id, name, subtitle, lastMessage, timestamp, isActive, isGroup, onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors ${
        isActive ? 'bg-[#2A3942]' : 'hover:bg-[#202C33]'
      }`}
    >
      {/* Avatar */}
      <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${getAvatarColor(name)}`}>
        {isGroup ? (
          <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 12.75c1.63 0 3.07.39 4.24.9 1.08.48 1.76 1.56 1.76 2.73V18H6v-1.61c0-1.18.68-2.26 1.76-2.73 1.17-.52 2.61-.91 4.24-.91zM4 13c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm1.13 1.1c-.37-.06-.74-.1-1.13-.1-.99 0-1.93.21-2.78.58A2.01 2.01 0 000 16.43V18h4.5v-1.61c0-.83.23-1.61.63-2.29zM20 13c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm4 3.43c0-.81-.48-1.53-1.22-1.85A6.95 6.95 0 0020 14c-.39 0-.76.04-1.13.1.4.68.63 1.46.63 2.29V18H24v-1.57zM12 6c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3z"/>
          </svg>
        ) : (
          <span className="text-white font-semibold text-sm">{getInitials(name)}</span>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 border-b border-[#222D34] py-1">
        <div className="flex items-center justify-between">
          <h3 className="text-[#E9EDEF] font-medium truncate">{name}</h3>
          {timestamp && (
            <span className="text-[#8696A0] text-xs flex-shrink-0 ml-2">
              {formatTime(timestamp)}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 mt-0.5">
          <p className="text-[#8696A0] text-sm truncate">
            {lastMessage || subtitle}
          </p>
        </div>
      </div>
    </div>
  );
};

export const ChatList: React.FC<ChatListProps> = ({
  agents,
  groups,
  activeId,
  onSelect,
  onNewChat,
  chatHistory,
  onOpenModels
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const getLastMessage = (id: string): { text: string; timestamp: number } | null => {
    const messages = chatHistory[id];
    if (!messages || messages.length === 0) return null;
    const last = messages[messages.length - 1];
    const text = typeof last.content === 'string' ? last.content : last.content.text || '';
    return { text: text.slice(0, 50) + (text.length > 50 ? '...' : ''), timestamp: last.timestamp };
  };

  const filteredAgents = agents.filter(a =>
    a.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredGroups = groups.filter(g =>
    g.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Sort by last message timestamp
  const sortedItems = [
    ...filteredAgents.map(a => ({ type: 'agent' as const, item: a, lastMsg: getLastMessage(a.id) })),
    ...filteredGroups.map(g => ({ type: 'group' as const, item: g, lastMsg: getLastMessage(g.id) }))
  ].sort((a, b) => {
    const timeA = a.lastMsg?.timestamp || 0;
    const timeB = b.lastMsg?.timestamp || 0;
    return timeB - timeA;
  });

  return (
    <div className="h-full flex flex-col bg-[#111B21]">
      {/* Header */}
      <div className="h-14 px-4 flex items-center justify-between bg-[#202C33]">
        <h1 className="text-[#E9EDEF] text-xl font-semibold">Chats</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenModels}
            className="p-2 rounded-full hover:bg-[#374248] transition-colors"
            title="Browse Models"
          >
            <svg className="w-5 h-5 text-[#AEBAC1]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </button>
          <button
            onClick={onNewChat}
            className="p-2 rounded-full hover:bg-[#374248] transition-colors"
            title="New Chat"
          >
            <svg className="w-5 h-5 text-[#AEBAC1]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="px-3 py-2 bg-[#111B21]">
        <div className="flex items-center gap-3 bg-[#202C33] rounded-lg px-4 py-2">
          <svg className="w-5 h-5 text-[#8696A0]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search or start new chat"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent text-[#E9EDEF] text-sm placeholder-[#8696A0] outline-none"
          />
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto">
        {sortedItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-8">
            <div className="w-16 h-16 rounded-full bg-[#202C33] flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-[#8696A0]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h3 className="text-[#E9EDEF] font-medium mb-2">No chats yet</h3>
            <p className="text-[#8696A0] text-sm mb-4">Create an AI agent to start chatting</p>
            <button
              onClick={onNewChat}
              className="bg-[#00A884] text-white px-6 py-2 rounded-full text-sm font-medium hover:bg-[#00A884]/90 transition-colors"
            >
              New Chat
            </button>
          </div>
        ) : (
          sortedItems.map(({ type, item, lastMsg }) => (
            <ChatListItem
              key={item.id}
              id={item.id}
              name={item.name}
              subtitle={type === 'agent' ? (item as Agent).model : `${(item as Group).agents.length} participants`}
              lastMessage={lastMsg?.text}
              timestamp={lastMsg?.timestamp}
              isActive={activeId === item.id}
              isGroup={type === 'group'}
              onClick={() => onSelect(item.id)}
            />
          ))
        )}
      </div>
    </div>
  );
};
