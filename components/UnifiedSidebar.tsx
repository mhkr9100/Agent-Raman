import React, { useState, useMemo } from 'react';
import { Agent, Group, Message } from '../types';
import { themeClasses, getProviderColor } from '../constants/theme';

type NavSection = 'prism' | 'spectrum' | 'chats';
type FilterType = 'all' | 'chats' | 'groups';

interface UnifiedSidebarProps {
  // Navigation
  activeSection: NavSection;
  onSectionChange: (section: NavSection) => void;

  // Chat data
  agents: Agent[];
  groups: Group[];
  activeId: string | null;
  onSelect: (id: string) => void;
  chatHistory: Record<string, Message[]>;
  typingAgentId?: string | null;

  // Actions
  onNewAgent: () => void;
  onNewGroup: () => void;
  onOpenMedia: () => void;
  onFeedbackClick: () => void;

  // User
  userName?: string;
  userAvatar?: string;
  onProfileClick: () => void;
  onSettingsClick: () => void;
  onLogout: () => void;

  // Collapse state
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const UnifiedSidebar: React.FC<UnifiedSidebarProps> = ({
  activeSection,
  onSectionChange,
  agents,
  groups,
  activeId,
  onSelect,
  chatHistory,
  typingAgentId,
  onNewAgent,
  onNewGroup,
  onOpenMedia,
  onFeedbackClick,
  userName,
  userAvatar,
  onProfileClick,
  onSettingsClick,
  onLogout,
  isCollapsed,
  onToggleCollapse
}) => {
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [chatsExpanded, setChatsExpanded] = useState(true);

  // Format timestamp for last message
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

  // Get last message for a chat
  const getLastMessage = (id: string): { text: string; timestamp: number; sender?: string } | null => {
    const messages = chatHistory[id];
    if (!messages || messages.length === 0) return null;
    const last = messages[messages.length - 1];
    const text = typeof last.content === 'string' ? last.content : last.content.text || '';
    return {
      text: text.slice(0, 40) + (text.length > 40 ? '...' : ''),
      timestamp: last.timestamp,
      sender: last.role === 'user' ? 'You' : last.agent?.name
    };
  };

  // Sort and filter items
  const sortedItems = useMemo(() => {
    const agentItems = agents.map(a => ({
      type: 'agent' as const,
      item: a,
      lastMsg: getLastMessage(a.id),
      sortTime: getLastMessage(a.id)?.timestamp || 0
    }));

    const groupItems = groups.map(g => ({
      type: 'group' as const,
      item: g,
      lastMsg: getLastMessage(g.id),
      sortTime: getLastMessage(g.id)?.timestamp || g.lastActivity || 0
    }));

    let items = [...agentItems, ...groupItems];

    // Apply filter
    if (activeFilter === 'chats') {
      items = items.filter(i => i.type === 'agent');
    } else if (activeFilter === 'groups') {
      items = items.filter(i => i.type === 'group');
    }

    // Apply search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      items = items.filter(i => i.item.name.toLowerCase().includes(query));
    }

    return items.sort((a, b) => b.sortTime - a.sortTime);
  }, [agents, groups, chatHistory, activeFilter, searchQuery]);

  const filterCounts = {
    chats: agents.length,
    groups: groups.length
  };

  return (
    <div
      className={`h-full flex flex-col bg-[#161B22] border-r border-[#30363D] transition-all duration-300 ease-out ${
        isCollapsed ? 'w-16' : 'w-72'
      }`}
    >
      {/* Header - Logo & Brand */}
      <div className="h-14 px-3 flex items-center justify-between border-b border-[#30363D] flex-shrink-0">
        <div className={`flex items-center gap-2 ${isCollapsed ? 'justify-center w-full' : ''}`}>
          <div className="flex-shrink-0">
            <RamanAILogo />
          </div>
          {!isCollapsed && (
            <span className="text-[#F0F6FC] font-bold text-base tracking-tight">Raman AI</span>
          )}
        </div>
        {!isCollapsed && (
          <button
            onClick={onToggleCollapse}
            className="p-1.5 rounded-lg hover:bg-[#30363D] transition-colors text-[#8B949E] hover:text-[#F0F6FC]"
            title="Collapse sidebar"
          >
            <CollapseIcon collapsed={false} />
          </button>
        )}
      </div>

      {/* Create New Button */}
      <div className="px-2 py-3 border-b border-[#30363D] flex-shrink-0">
        <div className="relative">
          <button
            onClick={() => setShowCreateMenu(!showCreateMenu)}
            className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-gradient-to-r from-[#58A6FF] to-[#7C3AED] text-white font-semibold text-sm transition-all duration-200 hover:opacity-90 active:scale-[0.98] shadow-lg ${
              isCollapsed ? 'justify-center' : ''
            }`}
          >
            <PlusIcon />
            {!isCollapsed && <span>Create New</span>}
          </button>

          {showCreateMenu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowCreateMenu(false)} />
              <div
                className={`absolute z-50 mt-2 bg-[#21262D] rounded-xl border border-[#30363D] shadow-2xl py-2 animate-in fade-in slide-in-from-top-2 duration-200 ${
                  isCollapsed ? 'left-full ml-2 top-0' : 'left-0 right-0'
                }`}
                style={{ minWidth: '160px' }}
              >
                <button
                  onClick={() => { onNewAgent(); setShowCreateMenu(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-[#F0F6FC] hover:bg-[#30363D] transition-colors"
                >
                  <AgentIcon />
                  <span className="text-sm font-medium">New AI Agent</span>
                </button>
                <button
                  onClick={() => { onNewGroup(); setShowCreateMenu(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-[#F0F6FC] hover:bg-[#30363D] transition-colors"
                >
                  <GroupIcon />
                  <span className="text-sm font-medium">New Group</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="px-2 py-2 space-y-1 flex-shrink-0">
        <NavItem
          icon={<PrismIcon />}
          label="Prism"
          isActive={activeSection === 'prism'}
          collapsed={isCollapsed}
          onClick={() => onSectionChange('prism')}
          gradient
        />
        <NavItem
          icon={<SpectrumIcon />}
          label="Spectrum"
          isActive={activeSection === 'spectrum'}
          collapsed={isCollapsed}
          onClick={() => onSectionChange('spectrum')}
        />
      </nav>

      {/* Chats Section - Expandable */}
      <div className="flex-1 flex flex-col min-h-0 border-t border-[#30363D]">
        {/* Chats Header */}
        <button
          onClick={() => {
            if (!isCollapsed) {
              setChatsExpanded(!chatsExpanded);
            }
            onSectionChange('chats');
          }}
          className={`w-full flex items-center gap-2 px-3 py-2.5 transition-all ${
            activeSection === 'chats' ? 'bg-[#21262D]' : 'hover:bg-[#21262D]'
          } ${isCollapsed ? 'justify-center' : ''}`}
        >
          <ConversationIcon active={activeSection === 'chats'} />
          {!isCollapsed && (
            <>
              <span className={`text-sm font-medium flex-1 text-left ${activeSection === 'chats' ? 'text-[#F0F6FC]' : 'text-[#8B949E]'}`}>
                Chats
              </span>
              <span className="px-1.5 py-0.5 bg-[#58A6FF]/20 text-[#58A6FF] text-xs font-medium rounded">
                {agents.length + groups.length}
              </span>
              <ChevronIcon expanded={chatsExpanded} />
            </>
          )}
        </button>

        {/* Chat List - Only show when expanded and not collapsed */}
        {!isCollapsed && chatsExpanded && (
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            {/* Search */}
            <div className="px-2 py-2">
              <div className="relative">
                <SearchIcon />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-[#21262D] border border-[#30363D] rounded-lg text-sm text-[#F0F6FC] placeholder-[#6E7681] focus:border-[#58A6FF] focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="px-2 pb-2 flex gap-1">
              {(['all', 'chats', 'groups'] as FilterType[]).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`px-2 py-1 rounded-md text-xs font-medium transition-all ${
                    activeFilter === filter
                      ? 'bg-[#58A6FF]/20 text-[#58A6FF] border border-[#58A6FF]/30'
                      : 'text-[#8B949E] hover:text-[#F0F6FC] hover:bg-[#21262D]'
                  }`}
                >
                  {filter.charAt(0).toUpperCase() + filter.slice(1)}
                  {filter !== 'all' && (
                    <span className="ml-1 opacity-70">
                      {filter === 'chats' ? filterCounts.chats : filterCounts.groups}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Chat Items */}
            <div className="flex-1 overflow-y-auto px-2 space-y-0.5">
              {sortedItems.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-[#6E7681] text-sm">No chats yet</p>
                </div>
              ) : (
                sortedItems.map(({ type, item, lastMsg }) => (
                  <ChatItem
                    key={item.id}
                    name={item.name}
                    type={type}
                    avatar={type === 'agent' ? (item as Agent).icon : undefined}
                    provider={type === 'agent' ? (item as Agent).provider : undefined}
                    memberCount={type === 'group' ? (item as Group).agents?.length : undefined}
                    lastMessage={lastMsg ? lastMsg.text : 'No messages yet'}
                    timestamp={lastMsg ? formatTime(lastMsg.timestamp) : ''}
                    isActive={activeId === item.id}
                    isTyping={typingAgentId === item.id}
                    onClick={() => onSelect(item.id)}
                  />
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Section */}
      <div className="border-t border-[#30363D] px-2 py-2 space-y-1 flex-shrink-0">
        <NavItem
          icon={<MediaIcon />}
          label="Media"
          isActive={false}
          collapsed={isCollapsed}
          onClick={onOpenMedia}
        />
        <NavItem
          icon={<FeedbackIcon />}
          label="Feedback"
          isActive={false}
          collapsed={isCollapsed}
          onClick={onFeedbackClick}
        />

        {/* User Profile */}
        <div className="relative pt-1 border-t border-[#30363D] mt-1">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className={`w-full flex items-center gap-2 px-2 py-2 rounded-lg hover:bg-[#30363D] transition-all ${
              isCollapsed ? 'justify-center' : ''
            }`}
          >
            {userAvatar ? (
              <img
                src={userAvatar}
                alt={userName}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-[#30363D]"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#58A6FF] to-[#7C3AED] flex items-center justify-center text-white text-sm font-medium">
                {userName?.charAt(0).toUpperCase() || 'U'}
              </div>
            )}
            {!isCollapsed && (
              <span className="text-[#F0F6FC] text-sm font-medium truncate flex-1 text-left">
                {userName || 'User'}
              </span>
            )}
          </button>

          {showUserMenu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
              <div
                className={`absolute z-50 bg-[#21262D] rounded-xl border border-[#30363D] shadow-2xl py-2 animate-in fade-in slide-in-from-bottom-2 duration-200 ${
                  isCollapsed ? 'left-full ml-2 bottom-0' : 'left-0 right-0 bottom-full mb-2'
                }`}
                style={{ minWidth: '160px' }}
              >
                <button
                  onClick={() => { onSettingsClick(); setShowUserMenu(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-[#F0F6FC] hover:bg-[#30363D] transition-colors"
                >
                  <SettingsIcon />
                  <span className="text-sm font-medium">Settings</span>
                </button>
                <div className="border-t border-[#30363D] my-1" />
                <button
                  onClick={() => { onLogout(); setShowUserMenu(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-[#F85149] hover:bg-[#F85149]/10 transition-colors"
                >
                  <LogoutIcon />
                  <span className="text-sm font-medium">Log Out</span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* Collapse Toggle (when collapsed) */}
        {isCollapsed && (
          <button
            onClick={onToggleCollapse}
            className="w-full p-2 flex items-center justify-center text-[#8B949E] hover:text-[#F0F6FC] hover:bg-[#30363D] rounded-lg transition-colors"
            title="Expand sidebar"
          >
            <CollapseIcon collapsed={true} />
          </button>
        )}
      </div>
    </div>
  );
};

// Navigation Item Component
interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  collapsed: boolean;
  onClick: () => void;
  gradient?: boolean;
  badge?: number;
}

const NavItem: React.FC<NavItemProps> = ({ icon, label, isActive, collapsed, onClick, gradient, badge }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 ${
      collapsed ? 'justify-center' : ''
    } ${
      isActive
        ? gradient
          ? 'bg-gradient-to-r from-[#58A6FF]/20 to-[#7C3AED]/20 text-[#F0F6FC] border border-[#58A6FF]/30'
          : 'bg-[#21262D] text-[#F0F6FC]'
        : 'text-[#8B949E] hover:bg-[#21262D] hover:text-[#F0F6FC]'
    }`}
    title={collapsed ? label : undefined}
  >
    <span className="relative">
      {icon}
      {badge !== undefined && badge > 0 && (
        <span className="absolute -top-1 -right-1 min-w-[14px] h-3.5 bg-[#F85149] text-white text-[9px] font-bold rounded-full flex items-center justify-center px-1">
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </span>
    {!collapsed && <span className="text-sm font-medium">{label}</span>}
  </button>
);

// Chat Item Component
interface ChatItemProps {
  name: string;
  type: 'agent' | 'group';
  avatar?: string;
  provider?: string;
  memberCount?: number;
  lastMessage: string;
  timestamp: string;
  isActive: boolean;
  isTyping?: boolean;
  onClick: () => void;
}

const ChatItem: React.FC<ChatItemProps> = ({
  name,
  type,
  avatar,
  provider,
  memberCount,
  lastMessage,
  timestamp,
  isActive,
  isTyping,
  onClick
}) => {
  const avatarColor = provider ? getProviderColor(provider) : (type === 'group' ? '#7C3AED' : '#58A6FF');

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-2 py-2 rounded-lg transition-all ${
        isActive ? 'bg-[#21262D]' : 'hover:bg-[#21262D]/50'
      }`}
    >
      {/* Avatar */}
      <div className="relative flex-shrink-0">
        {avatar ? (
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-lg">
            {avatar}
          </div>
        ) : (
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-semibold"
            style={{ backgroundColor: avatarColor }}
          >
            {type === 'group' ? (
              <SmallGroupIcon />
            ) : (
              name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
            )}
          </div>
        )}
        {type === 'agent' && (
          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-[#3FB950] rounded-full border-2 border-[#161B22]" />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 text-left">
        <div className="flex items-center justify-between">
          <h4 className="text-[#F0F6FC] text-sm font-medium truncate">{name}</h4>
          {timestamp && (
            <span className="text-[#6E7681] text-[10px] ml-2 flex-shrink-0">{timestamp}</span>
          )}
        </div>
        <p className="text-[#8B949E] text-xs truncate">
          {isTyping ? (
            <span className="text-[#58A6FF]">typing...</span>
          ) : (
            lastMessage
          )}
        </p>
      </div>
    </button>
  );
};

// ==================== ICONS ====================

const RamanAILogo: React.FC = () => (
  <svg className="w-7 h-7" viewBox="0 0 32 32" fill="none">
    <path d="M6 24L16 6L26 24H6Z" stroke="#F0F6FC" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <path d="M1 16H10" stroke="#F0F6FC" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M20 14L29 8" stroke="#F0F6FC" strokeWidth="2" strokeLinecap="round" />
    <path d="M21 16H29" stroke="#F0F6FC" strokeWidth="2" strokeLinecap="round" />
    <path d="M20 18L29 24" stroke="#F0F6FC" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const CollapseIcon: React.FC<{ collapsed: boolean }> = ({ collapsed }) => (
  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
    <path d={collapsed ? "M7 4L13 10L7 16" : "M13 4L7 10L13 16"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PlusIcon: React.FC = () => (
  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
    <path d="M10 4V16M4 10H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const AgentIcon: React.FC = () => (
  <svg className="w-4 h-4 text-[#58A6FF]" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.5" />
    <path d="M4 20C4 16.6863 7.58172 14 12 14C16.4183 14 20 16.6863 20 20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const GroupIcon: React.FC = () => (
  <svg className="w-4 h-4 text-[#7C3AED]" viewBox="0 0 24 24" fill="none">
    <circle cx="9" cy="7" r="3" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="15" cy="7" r="3" stroke="currentColor" strokeWidth="1.5" />
    <path d="M3 18C3 15.2386 5.68629 13 9 13C10.6569 13 12.1569 13.5 13.3 14.3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M21 18C21 15.2386 18.3137 13 15 13C14.3 13 13.6 13.1 13 13.3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const SmallGroupIcon: React.FC = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
    <circle cx="9" cy="7" r="3" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="15" cy="7" r="3" stroke="currentColor" strokeWidth="1.5" />
    <path d="M4 18C4 15.2386 6.23858 13 9 13H15C17.7614 13 20 15.2386 20 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const PrismIcon: React.FC = () => (
  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
    <path d="M4 16L10 4L16 16H4Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M1 10H5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M13 8L18 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M14 10H19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M13 12L18 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const SpectrumIcon: React.FC = () => (
  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
    <path d="M3 14C3 9.02944 7.02944 5 12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M5 14C5 10.134 8.13401 7 12 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M7 14C7 11.2386 9.23858 9 12 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M9 14C9 12.3431 10.3431 11 12 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <circle cx="12" cy="14" r="2" fill="currentColor" />
  </svg>
);

const ConversationIcon: React.FC<{ active?: boolean }> = ({ active }) => (
  <svg className={`w-4 h-4 ${active ? 'text-[#F0F6FC]' : 'text-[#8B949E]'}`} viewBox="0 0 20 20" fill="none">
    <path d="M3 4C3 2.89543 3.89543 2 5 2H15C16.1046 2 17 2.89543 17 4V11C17 12.1046 16.1046 13 15 13H7L3 17V4Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <circle cx="7" cy="7.5" r="1" fill="currentColor" />
    <circle cx="10" cy="7.5" r="1" fill="currentColor" />
    <circle cx="13" cy="7.5" r="1" fill="currentColor" />
  </svg>
);

const ChevronIcon: React.FC<{ expanded: boolean }> = ({ expanded }) => (
  <svg className={`w-3 h-3 text-[#6E7681] transition-transform ${expanded ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="none">
    <path d="M5 8L10 13L15 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const SearchIcon: React.FC = () => (
  <svg className="w-4 h-4 text-[#6E7681] absolute left-2.5 top-1/2 -translate-y-1/2" viewBox="0 0 20 20" fill="none">
    <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.5" />
    <path d="M14 14L18 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const MediaIcon: React.FC = () => (
  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
    <rect x="2" y="2" width="16" height="16" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <path d="M2 13L6 8L9 11L12 7L18 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="14" cy="6" r="2" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

const FeedbackIcon: React.FC = () => (
  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
    <path d="M3 3H17V13H7L3 17V3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M7 7H13M7 10H11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const SettingsIcon: React.FC = () => (
  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
    <circle cx="10" cy="10" r="3" stroke="currentColor" strokeWidth="1.5" />
    <path d="M10 2V4M10 16V18M18 10H16M4 10H2M15.66 4.34L14.24 5.76M5.76 14.24L4.34 15.66M15.66 15.66L14.24 14.24M5.76 5.76L4.34 4.34" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const LogoutIcon: React.FC = () => (
  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
    <path d="M7 3H4C3.44772 3 3 3.44772 3 4V16C3 16.5523 3.44772 17 4 17H7M13 14L17 10M17 10L13 6M17 10H7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default UnifiedSidebar;
