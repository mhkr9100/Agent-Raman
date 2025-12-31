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
    return {
      unread: 0,
      favorites: 0,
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
        isOnline: true
      })),
      ...groups.map(g => ({
        type: 'group' as const,
        item: g,
        lastMsg: getLastMessage(g.id),
        isOnline: false
      }))
    ];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      items = items.filter(({ item }) =>
        item.name.toLowerCase().includes(query)
      );
    }

    switch (activeFilter) {
      case 'groups':
        items = items.filter(({ type }) => type === 'group');
        break;
    }

    return items.sort((a, b) => {
      const timeA = a.lastMsg?.timestamp || 0;
      const timeB = b.lastMsg?.timestamp || 0;
      return timeB - timeA;
    });
  }, [agents, groups, searchQuery, activeFilter, chatHistory]);

  return (
    <div className="h-full flex flex-col bg-[#0D1117]">
      {/* Header */}
      <div className="h-14 px-4 flex items-center justify-between bg-[#161B22] flex-shrink-0 border-b border-[#30363D]">
        <h1 className="text-[#F0F6FC] text-xl font-semibold">Chats</h1>
        <div className="flex items-center gap-1">
          <button
            onClick={onOpenModels}
            className="p-2.5 rounded-lg hover:bg-[#30363D] transition-colors"
            title="Browse AI Models"
          >
            <ModelsIcon />
          </button>
          <button
            onClick={onNewChat}
            className="p-2.5 rounded-lg hover:bg-[#30363D] transition-colors"
            title="New AI Agent"
          >
            <NewAgentIcon />
          </button>
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2.5 rounded-lg hover:bg-[#30363D] transition-colors"
              title="More options"
            >
              <MoreIcon />
            </button>

            {showMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                <div className="absolute right-0 top-full mt-1 w-56 bg-[#21262D] rounded-lg shadow-xl z-50 py-2 border border-[#30363D]">
                  <MenuItem icon={<GroupAddIcon />} onClick={() => { onNewGroup?.(); setShowMenu(false); }}>
                    New group
                  </MenuItem>
                  <MenuItem icon={<BookmarkIcon />} onClick={() => setShowMenu(false)}>
                    Saved messages
                  </MenuItem>
                  <MenuItem icon={<ArchiveIcon />} onClick={() => setShowMenu(false)}>
                    Archived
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
        placeholder="Search chats..."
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
    className={`w-full px-4 py-2.5 flex items-center gap-3 hover:bg-[#30363D] transition-colors text-left
      ${danger ? 'text-[#F85149]' : 'text-[#F0F6FC]'}
    `}
  >
    <span className="w-5 h-5 flex items-center justify-center text-[#8B949E]">{icon}</span>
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
        <SearchEmptyIcon />
        <p className="text-[#8B949E] text-sm mt-4">No results found for "{searchQuery}"</p>
      </div>
    );
  }

  if (activeFilter === 'groups') {
    return (
      <div className="flex flex-col items-center justify-center h-64 px-8 text-center">
        <div className="w-16 h-16 rounded-full bg-[#21262D] flex items-center justify-center mb-4">
          <GroupEmptyIcon />
        </div>
        <h3 className="text-[#F0F6FC] font-medium mb-2">No groups yet</h3>
        <p className="text-[#8B949E] text-sm">Create a group to chat with multiple AI agents</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-64 px-8 text-center">
      <div className="w-16 h-16 rounded-full bg-[#21262D] flex items-center justify-center mb-4">
        <ChatEmptyIcon />
      </div>
      <h3 className="text-[#F0F6FC] font-medium mb-2">No chats yet</h3>
      <p className="text-[#8B949E] text-sm mb-4">Create an AI agent to start chatting</p>
      <button
        onClick={onNewChat}
        className="bg-gradient-to-r from-[#58A6FF] to-[#7C3AED] text-white px-6 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
      >
        New AI Agent
      </button>
    </div>
  );
};

// ==================== ICONS (Custom Raman AI Design) ====================

const ModelsIcon = () => (
  <svg className="w-5 h-5 text-[#8B949E]" viewBox="0 0 20 20" fill="none">
    <circle cx="10" cy="4" r="2" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="4" cy="10" r="2" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="16" cy="10" r="2" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="10" cy="16" r="2" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="10" cy="10" r="2" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.2" />
    <path d="M10 6V8M10 12V14M8 10H6M12 10H14" stroke="currentColor" strokeWidth="1" />
  </svg>
);

const NewAgentIcon = () => (
  <svg className="w-5 h-5 text-[#8B949E]" viewBox="0 0 20 20" fill="none">
    <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" />
    <path d="M10 6V14M6 10H14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const MoreIcon = () => (
  <svg className="w-5 h-5 text-[#8B949E]" viewBox="0 0 20 20" fill="currentColor">
    <circle cx="10" cy="4" r="1.5" />
    <circle cx="10" cy="10" r="1.5" />
    <circle cx="10" cy="16" r="1.5" />
  </svg>
);

const GroupAddIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
    <circle cx="7" cy="6" r="3" stroke="currentColor" strokeWidth="1.5" />
    <path d="M2 16C2 13.2386 4.23858 11 7 11C9.76142 11 12 13.2386 12 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M14 8V14M11 11H17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const BookmarkIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
    <path d="M5 3C5 2.44772 5.44772 2 6 2H14C14.5523 2 15 2.44772 15 3V17L10 14L5 17V3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

const ArchiveIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
    <rect x="2" y="3" width="16" height="4" rx="1" stroke="currentColor" strokeWidth="1.5" />
    <path d="M4 7V15C4 16.1046 4.89543 17 6 17H14C15.1046 17 16 16.1046 16 15V7" stroke="currentColor" strokeWidth="1.5" />
    <path d="M8 11H12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const SearchEmptyIcon = () => (
  <svg className="w-12 h-12 text-[#8B949E]" viewBox="0 0 24 24" fill="none">
    <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.5" />
    <path d="M16 16L20 20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M8 11H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const GroupEmptyIcon = () => (
  <svg className="w-8 h-8 text-[#8B949E]" viewBox="0 0 24 24" fill="none">
    <circle cx="9" cy="7" r="3" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="15" cy="7" r="3" stroke="currentColor" strokeWidth="1.5" />
    <path d="M4 18C4 15.2386 6.23858 13 9 13H15C17.7614 13 20 15.2386 20 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const ChatEmptyIcon = () => (
  <svg className="w-8 h-8 text-[#8B949E]" viewBox="0 0 24 24" fill="none">
    <path d="M4 6C4 4.89543 4.89543 4 6 4H18C19.1046 4 20 4.89543 20 6V14C20 15.1046 19.1046 16 18 16H8L4 20V6Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <circle cx="8" cy="10" r="1" fill="currentColor" />
    <circle cx="12" cy="10" r="1" fill="currentColor" />
    <circle cx="16" cy="10" r="1" fill="currentColor" />
  </svg>
);
