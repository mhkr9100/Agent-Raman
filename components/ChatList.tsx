import React, { useState, useMemo } from 'react';
import { Agent, Group, Message } from '../types';
import { SearchBar } from './SearchBar';
import { FilterTabs, FilterType } from './FilterTabs';
import { ChatListItem } from './ChatListItem';

interface ChatListProps {
  agents: Agent[];
  groups: Group[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNewChat: () => void;
  onNewGroup?: () => void;
  chatHistory: Record<string, Message[]>;
  onOpenModels: () => void;
  typingAgentId?: string | null;
}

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

export const ChatList: React.FC<ChatListProps> = ({
  agents,
  groups,
  activeId,
  onSelect,
  onNewChat,
  onNewGroup,
  chatHistory,
  onOpenModels,
  typingAgentId
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [showMenu, setShowMenu] = useState(false);

  const getLastMessage = (id: string): { text: string; timestamp: number; sender?: string } | null => {
    const messages = chatHistory[id];
    if (!messages || messages.length === 0) return null;
    const last = messages[messages.length - 1];
    const text = typeof last.content === 'string' ? last.content : last.content.text || '';
    return {
      text: text.slice(0, 50) + (text.length > 50 ? '...' : ''),
      timestamp: last.timestamp,
      sender: last.role === 'user' ? 'You' : last.agent?.name
    };
  };

  // Calculate filter counts
  const filterCounts = useMemo(() => {
    const allItems = [
      ...agents.map(a => ({ id: a.id, type: 'agent' as const })),
      ...groups.map(g => ({ id: g.id, type: 'group' as const }))
    ];

    return {
      unread: 0, // TODO: Implement unread tracking
      favorites: 0, // TODO: Implement favorites
      groups: groups.length
    };
  }, [agents, groups]);

  // Sort and filter items
  const sortedItems = useMemo(() => {
    let items = [
      ...agents.map(a => ({
        type: 'agent' as const,
        item: a,
        lastMsg: getLastMessage(a.id),
        isOnline: true // AI agents are always online
      })),
      ...groups.map(g => ({
        type: 'group' as const,
        item: g,
        lastMsg: getLastMessage(g.id),
        isOnline: false
      }))
    ];

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      items = items.filter(({ item }) =>
        item.name.toLowerCase().includes(query)
      );
    }

    // Apply tab filter
    switch (activeFilter) {
      case 'groups':
        items = items.filter(({ type }) => type === 'group');
        break;
      // TODO: Implement unread and favorites filters
    }

    // Sort by last message timestamp (newest first)
    return items.sort((a, b) => {
      const timeA = a.lastMsg?.timestamp || 0;
      const timeB = b.lastMsg?.timestamp || 0;
      return timeB - timeA;
    });
  }, [agents, groups, searchQuery, activeFilter, chatHistory]);

  return (
    <div className="h-full flex flex-col bg-[#111B21]">
      {/* Header */}
      <div className="h-14 px-4 flex items-center justify-between bg-[#202C33] flex-shrink-0">
        <h1 className="text-[#E9EDEF] text-xl font-bold">Raman AI</h1>
        <div className="flex items-center gap-1">
          <button
            onClick={onOpenModels}
            className="p-2.5 rounded-full hover:bg-[#374248] transition-colors"
            title="Browse AI Models"
          >
            <svg className="w-5 h-5 text-[#AEBAC1]" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
          <button
            onClick={onNewChat}
            className="p-2.5 rounded-full hover:bg-[#374248] transition-colors"
            title="New AI Agent"
          >
            <svg className="w-5 h-5 text-[#AEBAC1]" viewBox="0 0 24 24" fill="none">
              <path d="M21 15V19C21 20.1 20.1 21 19 21H15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M21 9V5C21 3.9 20.1 3 19 3H15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M3 15V19C3 20.1 3.9 21 5 21H9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M3 9V5C3 3.9 3.9 3 5 3H9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M12 8V16M8 12H16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2.5 rounded-full hover:bg-[#374248] transition-colors"
              title="More options"
            >
              <svg className="w-5 h-5 text-[#AEBAC1]" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="12" cy="5" r="2" />
                <circle cx="12" cy="12" r="2" />
                <circle cx="12" cy="19" r="2" />
              </svg>
            </button>

            {/* Dropdown Menu */}
            {showMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                <div className="absolute right-0 top-full mt-1 w-56 bg-[#233138] rounded-lg shadow-xl z-50 py-2 border border-[#3B4A54]">
                  <MenuItem icon={<GroupAddIcon />} onClick={() => { onNewGroup?.(); setShowMenu(false); }}>
                    New group
                  </MenuItem>
                  <MenuItem icon={<StarIcon />} onClick={() => setShowMenu(false)}>
                    Starred messages
                  </MenuItem>
                  <MenuItem icon={<ArchiveIcon />} onClick={() => setShowMenu(false)}>
                    Archived
                  </MenuItem>
                  <div className="border-t border-[#3B4A54] my-1" />
                  <MenuItem icon={<SettingsIcon />} onClick={() => setShowMenu(false)}>
                    Settings
                  </MenuItem>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <SearchBar
        value={searchQuery}
        onChange={setSearchQuery}
        placeholder="Ask Prism or Search"
      />

      {/* Filter Tabs */}
      <FilterTabs
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        counts={filterCounts}
      />

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto">
        {sortedItems.length === 0 ? (
          <EmptyState
            searchQuery={searchQuery}
            activeFilter={activeFilter}
            onNewChat={onNewChat}
          />
        ) : (
          sortedItems.map(({ type, item, lastMsg, isOnline }) => (
            <ChatListItem
              key={item.id}
              id={item.id}
              type={type}
              name={item.name}
              lastMessage={lastMsg ? {
                text: lastMsg.text,
                sender: lastMsg.sender,
                timestamp: formatTime(lastMsg.timestamp),
                type: 'text'
              } : undefined}
              unreadCount={0}
              isMuted={false}
              isPinned={false}
              isOnline={isOnline}
              isActive={activeId === item.id}
              isTyping={typingAgentId === item.id}
              onClick={() => onSelect(item.id)}
            />
          ))
        )}
      </div>
    </div>
  );
};

// Menu Item Component
const MenuItem: React.FC<{
  icon: React.ReactNode;
  children: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
}> = ({ icon, children, onClick, danger }) => (
  <button
    onClick={onClick}
    className={`w-full px-4 py-2.5 flex items-center gap-3 hover:bg-[#3B4A54] transition-colors text-left
      ${danger ? 'text-[#EA0038]' : 'text-[#E9EDEF]'}
    `}
  >
    <span className="w-5 h-5 flex items-center justify-center text-[#8696A0]">{icon}</span>
    <span className="text-sm">{children}</span>
  </button>
);

// Empty State Component
const EmptyState: React.FC<{
  searchQuery: string;
  activeFilter: FilterType;
  onNewChat: () => void;
}> = ({ searchQuery, activeFilter, onNewChat }) => {
  if (searchQuery) {
    return (
      <div className="flex flex-col items-center justify-center h-64 px-8 text-center">
        <svg className="w-12 h-12 text-[#8696A0] mb-4" viewBox="0 0 24 24" fill="none">
          <path d="M21 21L16.65 16.65M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <p className="text-[#8696A0] text-sm">No results found for "{searchQuery}"</p>
      </div>
    );
  }

  if (activeFilter === 'groups') {
    return (
      <div className="flex flex-col items-center justify-center h-64 px-8 text-center">
        <div className="w-16 h-16 rounded-full bg-[#202C33] flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-[#8696A0]" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 12.75c1.63 0 3.07.39 4.24.9 1.08.48 1.76 1.56 1.76 2.73V18H6v-1.61c0-1.18.68-2.26 1.76-2.73 1.17-.52 2.61-.91 4.24-.91zM12 6c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3z" />
          </svg>
        </div>
        <h3 className="text-[#E9EDEF] font-medium mb-2">No groups yet</h3>
        <p className="text-[#8696A0] text-sm">Create a group to chat with multiple AI agents</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-64 px-8 text-center">
      <div className="w-16 h-16 rounded-full bg-[#202C33] flex items-center justify-center mb-4">
        <svg className="w-8 h-8 text-[#8696A0]" viewBox="0 0 24 24" fill="none">
          <path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <h3 className="text-[#E9EDEF] font-medium mb-2">No chats yet</h3>
      <p className="text-[#8696A0] text-sm mb-4">Create an AI agent to start chatting</p>
      <button
        onClick={onNewChat}
        className="bg-[#00A884] text-white px-6 py-2 rounded-full text-sm font-medium hover:bg-[#00A884]/90 transition-colors"
      >
        New AI Agent
      </button>
    </div>
  );
};

// Menu Icons
const GroupAddIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 12.75c1.63 0 3.07.39 4.24.9 1.08.48 1.76 1.56 1.76 2.73V18H6v-1.61c0-1.18.68-2.26 1.76-2.73 1.17-.52 2.61-.91 4.24-.91zM12 6c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zM22 9V7H20V9H18V11H20V13H22V11H24V9H22Z" />
  </svg>
);

const StarIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
    <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

const ArchiveIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
    <path d="M21 8V21H3V8M10 12H14M1 3H23V8H1V3Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const SettingsIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" />
    <path d="M12 1V3M12 21V23M23 12H21M3 12H1M20.07 3.93L18.66 5.34M5.34 18.66L3.93 20.07M20.07 20.07L18.66 18.66M5.34 5.34L3.93 3.93" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);
