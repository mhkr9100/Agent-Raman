import React, { useState, useMemo } from 'react';
import { Agent, Group, Message } from '../types';
import { SearchBar } from './SearchBar';
import { FilterTabs, FilterType } from './FilterTabs';
import { ChatListItem } from './ChatListItem';
import { themeClasses } from '../constants/theme';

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
      chats: agents.length,
      groups: groups.length
    };
  }, [agents, groups]);

  // Sort agents by latest chat
  const sortedAgents = useMemo(() => {
    let items = agents.map(a => ({
      type: 'agent' as const,
      item: a,
      lastMsg: getLastMessage(a.id),
      isOnline: true
    }));

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      items = items.filter(({ item }) => item.name.toLowerCase().includes(query));
    }

    return items.sort((a, b) => {
      const timeA = a.lastMsg?.timestamp || 0;
      const timeB = b.lastMsg?.timestamp || 0;
      return timeB - timeA;
    });
  }, [agents, searchQuery, chatHistory]);

  // Sort groups by latest activity
  const sortedGroups = useMemo(() => {
    let items = groups.map(g => ({
      type: 'group' as const,
      item: g,
      lastMsg: getLastMessage(g.id),
      isOnline: false
    }));

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      items = items.filter(({ item }) => item.name.toLowerCase().includes(query));
    }

    return items.sort((a, b) => {
      const timeA = a.lastMsg?.timestamp || a.item.lastActivity || 0;
      const timeB = b.lastMsg?.timestamp || b.item.lastActivity || 0;
      return timeB - timeA;
    });
  }, [groups, searchQuery, chatHistory]);

  // Combine all items (agents + groups) sorted by recent activity
  const allItemsSorted = useMemo(() => {
    const agentItems = sortedAgents.map(a => ({ ...a, sortTime: a.lastMsg?.timestamp || 0 }));
    const groupItems = sortedGroups.map(g => ({ ...g, sortTime: g.lastMsg?.timestamp || g.item.lastActivity || 0 }));

    return [...agentItems, ...groupItems].sort((a, b) => b.sortTime - a.sortTime);
  }, [sortedAgents, sortedGroups]);

  // Filter items based on active filter
  const getFilteredItems = () => {
    if (activeFilter === 'chats') return sortedAgents;
    if (activeFilter === 'groups') return sortedGroups;
    return allItemsSorted;
  };

  return (
    <div className={`h-full flex flex-col ${themeClasses.bgPrimary}`}>
      {/* Header */}
      <div className={`h-14 px-4 flex items-center justify-between ${themeClasses.bgSecondary} flex-shrink-0 border-b ${themeClasses.borderDefault}`}>
        <div className="flex items-center gap-2">
          <h1 className={`${themeClasses.textPrimary} text-base font-semibold`}>Chats</h1>
          <span className={`px-2 py-0.5 bg-blue-500/15 text-blue-400 text-xs font-medium rounded-full`}>
            {agents.length + groups.length}
          </span>
        </div>
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className={`p-2 rounded-lg ${themeClasses.hoverBgLight} transition-all duration-200 active-scale`}
            title="More options"
          >
            <MoreIcon />
          </button>

          {showMenu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
              <div className={`absolute right-0 top-full mt-2 w-56 ${themeClasses.bgTertiary} rounded-xl shadow-2xl z-50 py-2 border ${themeClasses.borderDefault} animate-scale-in`}>
                <MenuItem icon={<BookmarkIcon />} onClick={() => { setShowMenu(false); }}>
                  <div>
                    <span className="text-sm font-medium text-white block">Saved messages</span>
                    <span className={`text-xs ${themeClasses.textSecondary}`}>Quick access</span>
                  </div>
                </MenuItem>
                <MenuItem icon={<ArchiveIcon />} onClick={() => { setShowMenu(false); }}>
                  <div>
                    <span className="text-sm font-medium text-white block">Archived</span>
                    <span className={`text-xs ${themeClasses.textSecondary}`}>Hidden chats</span>
                  </div>
                </MenuItem>
              </div>
            </>
          )}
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
        {getFilteredItems().length === 0 ? (
          <EmptyState
            searchQuery={searchQuery}
            activeFilter={activeFilter}
            onNewChat={onNewChat}
            onNewGroup={onNewGroup}
          />
        ) : (
          <div className="py-2 px-2 space-y-1">
            {getFilteredItems().map(({ type, item, lastMsg, isOnline }) => (
              <ChatListItem
                key={item.id}
                id={item.id}
                type={type}
                name={item.name}
                avatar={type === 'agent' ? (item as Agent).icon : undefined}
                provider={type === 'agent' ? (item as Agent).provider : undefined}
                memberCount={type === 'group' ? (item as Group).agents?.length || 0 : undefined}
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
            ))}
          </div>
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
    className={`w-full px-4 py-3 flex items-center gap-3 ${themeClasses.hoverBg} transition-colors text-left ${
      danger ? themeClasses.accentDanger : themeClasses.textPrimary
    }`}
  >
    <span className={`w-10 h-10 flex items-center justify-center rounded-lg ${themeClasses.bgSurface} ${themeClasses.textSecondary}`}>
      {icon}
    </span>
    {children}
  </button>
);

// Empty State Component
const EmptyState: React.FC<{
  searchQuery: string;
  activeFilter: FilterType;
  onNewChat: () => void;
  onNewGroup?: () => void;
}> = ({ searchQuery, activeFilter, onNewChat, onNewGroup }) => {
  if (searchQuery) {
    return (
      <div className="flex flex-col items-center justify-center h-64 px-8 text-center animate-fade-in">
        <div className={`w-16 h-16 rounded-2xl ${themeClasses.bgSurface} flex items-center justify-center mb-4 animate-float`}>
          <SearchEmptyIcon />
        </div>
        <p className={`${themeClasses.textSecondary} text-sm`}>No results found for "{searchQuery}"</p>
      </div>
    );
  }

  if (activeFilter === 'groups') {
    return (
      <div className="flex flex-col items-center justify-center h-64 px-8 text-center animate-fade-in">
        <div className={`w-16 h-16 rounded-2xl ${themeClasses.bgSurface} flex items-center justify-center mb-4 animate-float`}>
          <GroupEmptyIcon />
        </div>
        <h3 className={`${themeClasses.textPrimary} font-medium mb-2`}>No groups yet</h3>
        <p className={`${themeClasses.textSecondary} text-sm mb-4`}>Create a group to organize your chats</p>
        {onNewGroup && (
          <button
            onClick={onNewGroup}
            className={`${themeClasses.buttonPrimary} text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-all hover-lift shadow-lg shadow-blue-500/20`}
          >
            New Group
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-64 px-8 text-center animate-fade-in">
      <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 border ${themeClasses.borderDefault} flex items-center justify-center mb-4 animate-float`}>
        <ChatEmptyIcon />
      </div>
      <h3 className={`${themeClasses.textPrimary} font-medium mb-2`}>No chats yet</h3>
      <p className={`${themeClasses.textSecondary} text-sm mb-4`}>Create an AI agent to start chatting</p>
      <button
        onClick={onNewChat}
        className={`${themeClasses.buttonPrimary} text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-all hover-lift shadow-lg shadow-blue-500/20`}
      >
        New AI Agent
      </button>
    </div>
  );
};

// ==================== ICONS ====================

const MoreIcon = () => (
  <svg className={`w-5 h-5 ${themeClasses.textSecondary}`} viewBox="0 0 20 20" fill="currentColor">
    <circle cx="10" cy="4" r="1.5" />
    <circle cx="10" cy="10" r="1.5" />
    <circle cx="10" cy="16" r="1.5" />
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
  <svg className={`w-10 h-10 ${themeClasses.textSecondary}`} viewBox="0 0 24 24" fill="none">
    <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.5" />
    <path d="M16 16L20 20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M8 11H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const GroupEmptyIcon = () => (
  <svg className={`w-8 h-8 ${themeClasses.textSecondary}`} viewBox="0 0 24 24" fill="none">
    <circle cx="9" cy="7" r="3" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="15" cy="7" r="3" stroke="currentColor" strokeWidth="1.5" />
    <path d="M4 18C4 15.2386 6.23858 13 9 13H15C17.7614 13 20 15.2386 20 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const ChatEmptyIcon = () => (
  <svg className={`w-8 h-8 ${themeClasses.accentPrimary}`} viewBox="0 0 24 24" fill="none">
    <path d="M4 6C4 4.89543 4.89543 4 6 4H18C19.1046 4 20 4.89543 20 6V14C20 15.1046 19.1046 16 18 16H8L4 20V6Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <circle cx="8" cy="10" r="1" fill="currentColor" />
    <circle cx="12" cy="10" r="1" fill="currentColor" />
    <circle cx="16" cy="10" r="1" fill="currentColor" />
  </svg>
);

export default ChatList;
