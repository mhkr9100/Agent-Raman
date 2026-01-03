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
  unassignedAgents?: Agent[]; // Agents not in any group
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
  typingAgentId,
  unassignedAgents
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [showMenu, setShowMenu] = useState(false);
  const [teamExpanded, setTeamExpanded] = useState(true);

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
    const individualAgents = unassignedAgents || agents.filter(a => !groups.some(g => g.agents.some(ga => ga.id === a.id)));
    return {
      chats: individualAgents.length,
      groups: groups.length
    };
  }, [agents, groups, unassignedAgents]);

  // Sort individual (unassigned) agents
  const sortedIndividualAgents = useMemo(() => {
    const individualAgents = unassignedAgents || agents.filter(a => !groups.some(g => g.agents.some(ga => ga.id === a.id)));
    let items = individualAgents.map(a => ({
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
  }, [agents, groups, unassignedAgents, searchQuery, chatHistory]);

  // Sort groups with their agents
  const sortedGroupsWithAgents = useMemo(() => {
    let groupItems = groups.map(g => {
      // Sort agents within the group by latest chat
      const sortedAgents = [...g.agents].sort((a, b) => {
        const lastMsgA = getLastMessage(a.id);
        const lastMsgB = getLastMessage(b.id);
        return (lastMsgB?.timestamp || 0) - (lastMsgA?.timestamp || 0);
      });

      return {
        group: g,
        agents: sortedAgents,
        lastMsg: getLastMessage(g.id),
        // Also consider latest agent activity for group sorting
        latestActivity: Math.max(
          getLastMessage(g.id)?.timestamp || 0,
          ...sortedAgents.map(a => getLastMessage(a.id)?.timestamp || 0)
        )
      };
    });

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      groupItems = groupItems.filter(({ group, agents }) =>
        group.name.toLowerCase().includes(query) ||
        agents.some(a => a.name.toLowerCase().includes(query))
      );
    }

    return groupItems.sort((a, b) => b.latestActivity - a.latestActivity);
  }, [groups, searchQuery, chatHistory]);

  // Legacy sorted items for compatibility with filters
  const sortedItems = useMemo(() => {
    if (activeFilter === 'chats') {
      return sortedIndividualAgents;
    }
    if (activeFilter === 'groups') {
      return sortedGroupsWithAgents.map(g => ({
        type: 'group' as const,
        item: g.group,
        lastMsg: g.lastMsg,
        isOnline: false
      }));
    }
    return []; // 'all' filter handled separately in render
  }, [activeFilter, sortedIndividualAgents, sortedGroupsWithAgents]);

  return (
    <div className="h-full flex flex-col bg-[#0D1117]">
      {/* Header */}
      <div className="h-11 px-3 flex items-center justify-between bg-[#161B22] flex-shrink-0 border-b border-[#30363D]">
        <h1 className="text-[#F0F6FC] text-sm font-semibold">Chats</h1>
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-1.5 rounded-lg hover:bg-[#30363D] transition-all duration-200 active:scale-95"
            title="More options"
          >
            <MoreIcon />
          </button>

          {showMenu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
              <div className="absolute right-0 top-full mt-1 w-56 bg-[#21262D] rounded-lg shadow-xl z-50 py-2 border border-[#30363D] animate-in fade-in slide-in-from-top-2 duration-150">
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
        {activeFilter === 'all' ? (
          <>
            {/* Individual Agents Section */}
            {sortedIndividualAgents.map(({ type, item, lastMsg, isOnline }) => (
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
            ))}

            {/* Team Dropdown Section */}
            {sortedGroupsWithAgents.length > 0 && (
              <div className="border-t border-[#30363D]">
                <button
                  onClick={() => setTeamExpanded(!teamExpanded)}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-[#161B22] transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#58A6FF] to-[#7C3AED] flex items-center justify-center">
                      <TeamIcon />
                    </div>
                    <span className="text-sm font-semibold text-[#F0F6FC]">Teams</span>
                    <span className="text-xs text-[#8B949E] bg-[#21262D] px-2 py-0.5 rounded-full">
                      {sortedGroupsWithAgents.length}
                    </span>
                  </div>
                  <svg
                    className={`w-4 h-4 text-[#8B949E] transition-transform duration-200 ${teamExpanded ? 'rotate-180' : ''}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {teamExpanded && (
                  <div className="bg-[#0D1117]">
                    {sortedGroupsWithAgents.map(({ group, agents, lastMsg }) => (
                      <div key={group.id}>
                        {/* Group Header */}
                        <div
                          onClick={() => onSelect(group.id)}
                          className={`px-4 py-2 flex items-center gap-3 cursor-pointer transition-colors border-l-2 ${
                            activeId === group.id
                              ? 'bg-[#161B22] border-[#58A6FF]'
                              : 'hover:bg-[#161B22] border-transparent'
                          }`}
                        >
                          <div className="w-7 h-7 rounded-lg bg-[#21262D] flex items-center justify-center">
                            <svg className="w-4 h-4 text-[#8B949E]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-[#F0F6FC] truncate">{group.name}</p>
                            <p className="text-xs text-[#8B949E] truncate">
                              {agents.length} agent{agents.length !== 1 ? 's' : ''}
                            </p>
                          </div>
                          {lastMsg && (
                            <span className="text-[10px] text-[#8B949E]">
                              {formatTime(lastMsg.timestamp)}
                            </span>
                          )}
                        </div>

                        {/* Agents in Group */}
                        {agents.map(agent => {
                          const agentLastMsg = getLastMessage(agent.id);
                          return (
                            <div
                              key={agent.id}
                              onClick={() => onSelect(agent.id)}
                              className={`pl-10 pr-4 py-2 flex items-center gap-3 cursor-pointer transition-colors border-l-2 ${
                                activeId === agent.id
                                  ? 'bg-[#161B22] border-[#58A6FF]'
                                  : 'hover:bg-[#161B22] border-transparent'
                              }`}
                            >
                              <span className="text-lg">{agent.icon}</span>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm text-[#F0F6FC] truncate">{agent.name}</p>
                                {agentLastMsg && (
                                  <p className="text-xs text-[#8B949E] truncate">{agentLastMsg.text}</p>
                                )}
                              </div>
                              {agentLastMsg && (
                                <span className="text-[10px] text-[#8B949E]">
                                  {formatTime(agentLastMsg.timestamp)}
                                </span>
                              )}
                              {typingAgentId === agent.id && (
                                <span className="text-xs text-[#58A6FF]">typing...</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Empty State */}
            {sortedIndividualAgents.length === 0 && sortedGroupsWithAgents.length === 0 && (
              <EmptyState
                searchQuery={searchQuery}
                activeFilter={activeFilter}
                onNewChat={onNewChat}
              />
            )}
          </>
        ) : sortedItems.length === 0 ? (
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

const MoreIcon = () => (
  <svg className="w-5 h-5 text-[#8B949E]" viewBox="0 0 20 20" fill="currentColor">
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

const TeamIcon = () => (
  <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0zM12 7a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
);
