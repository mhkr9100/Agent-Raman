import React, { useState, useMemo } from 'react';
import { Agent, Group, Message } from '../types';
import { ProviderLogo, GroupLogos } from './ProviderLogos';
import { SpectralPrismLogoCompact } from './icons/SpectralPrismLogo';
import { useApiHealth } from '../hooks/useApiHealth';
import { SYSTEM_AGENT_IDS } from '../constants';

type NavSection = 'prism' | 'spectrum' | 'chats' | 'tasks';
type FilterType = 'all' | 'chats' | 'groups';

interface UnifiedSidebarProps {
  activeSection: NavSection;
  onSectionChange: (section: NavSection) => void;
  agents: Agent[];
  groups: Group[];
  activeId: string | null;
  onSelect: (id: string) => void;
  chatHistory: Record<string, Message[]>;
  typingAgentId?: string | null;
  onNewAgent: () => void;
  onNewGroup: () => void;
  onOpenMedia: () => void;
  onFeedbackClick: () => void;
  userName?: string;
  userAvatar?: string;
  onProfileClick: () => void;
  onSettingsClick: () => void;
  onLogout: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  taskCount?: number;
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
  onSettingsClick,
  onLogout,
  isCollapsed,
  onToggleCollapse,
  taskCount = 0
}) => {
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [chatsExpanded, setChatsExpanded] = useState(true);

  // API health status for real online indicators
  const { isOnline: apiOnline, mode: apiMode, error: apiError } = useApiHealth({ checkInterval: 30000 });

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 0) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (days === 1) return 'Yesterday';
    if (days < 7) return date.toLocaleDateString([], { weekday: 'short' });
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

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

  const sortedItems = useMemo(() => {
    // Filter out Prism from chat list - it has its own dedicated nav item
    const filteredAgents = agents.filter(a => a.id !== SYSTEM_AGENT_IDS.PRISM);
    const agentItems = filteredAgents.map(a => ({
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
    if (activeFilter === 'chats') items = items.filter(i => i.type === 'agent');
    else if (activeFilter === 'groups') items = items.filter(i => i.type === 'group');
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      items = items.filter(i => i.item.name.toLowerCase().includes(query));
    }
    return items.sort((a, b) => b.sortTime - a.sortTime);
  }, [agents, groups, chatHistory, activeFilter, searchQuery]);

  // Exclude Prism from chat counts since it has its own nav
  const chatAgentsCount = agents.filter(a => a.id !== SYSTEM_AGENT_IDS.PRISM).length;
  const filterCounts = { chats: chatAgentsCount, groups: groups.length };

  return (
    <div className={`h-full flex flex-col bg-[#050505] border-r border-white/10 transition-all duration-300 ${isCollapsed ? 'w-14' : 'w-72'}`}>
      {/* Header - Logo */}
      <div className="h-12 px-3 flex items-center gap-2 flex-shrink-0 border-b border-white/5">
        <div className={`flex items-center gap-2 ${isCollapsed ? 'justify-center w-full' : ''}`}>
          <SpectralPrismLogoCompact size={24} />
          {!isCollapsed && <span className="text-white font-semibold text-sm tracking-tight">Scatter AI</span>}
        </div>
      </div>

      {/* Create Button */}
      <div className="px-2 py-2 flex-shrink-0">
        <div className="relative">
          <button
            onClick={() => setShowCreateMenu(!showCreateMenu)}
            className={`w-full flex items-center gap-1.5 px-3 py-2 rounded-lg bg-cyan-400 text-black font-medium text-xs transition-all hover:bg-cyan-300 active:scale-[0.98] ${isCollapsed ? 'justify-center' : ''}`}
          >
            <PlusIcon />
            {!isCollapsed && <span>Create</span>}
          </button>
          {showCreateMenu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowCreateMenu(false)} />
              <div className={`absolute z-50 mt-1 bg-[#0a0a0a] border border-white/10 rounded-lg shadow-xl py-1 ${isCollapsed ? 'left-full ml-1 top-0' : 'left-0 right-0'}`} style={{ minWidth: '140px' }}>
                <button onClick={() => { onNewAgent(); setShowCreateMenu(false); }} className="w-full flex items-center gap-2 px-3 py-2 text-white hover:bg-white/5 text-xs">
                  <AgentIcon /><span>New Agent</span>
                </button>
                <button onClick={() => { onNewGroup(); setShowCreateMenu(false); }} className="w-full flex items-center gap-2 px-3 py-2 text-white hover:bg-white/5 text-xs">
                  <GroupIcon /><span>New Group</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Nav Items */}
      <nav className="px-2 py-1 space-y-0.5 flex-shrink-0">
        <NavItem icon={<PrismIcon />} label="Prism" isActive={activeSection === 'prism'} collapsed={isCollapsed} onClick={() => onSectionChange('prism')} />
        <NavItem icon={<SpectrumIcon />} label="Spectrum" isActive={activeSection === 'spectrum'} collapsed={isCollapsed} onClick={() => onSectionChange('spectrum')} />
        <NavItemWithBadge
          icon={<TasksIcon />}
          label="Tasks"
          isActive={activeSection === 'tasks'}
          collapsed={isCollapsed}
          onClick={() => onSectionChange('tasks')}
          badge={taskCount > 0 ? taskCount : undefined}
        />
      </nav>

      {/* Chats Section */}
      <div className="flex-1 flex flex-col min-h-0">
        <button
          onClick={() => { if (!isCollapsed) setChatsExpanded(!chatsExpanded); onSectionChange('chats'); }}
          className={`w-full flex items-center gap-1.5 px-3 py-2 transition-all ${activeSection === 'chats' ? 'bg-white/5' : 'hover:bg-white/5'} ${isCollapsed ? 'justify-center' : ''}`}
        >
          <ConversationIcon active={activeSection === 'chats'} />
          {!isCollapsed && (
            <>
              <span className={`text-xs font-medium flex-1 text-left ${activeSection === 'chats' ? 'text-white' : 'text-gray-400'}`}>Chats</span>
              <span className="px-1.5 py-0.5 bg-cyan-400/20 text-cyan-400 text-[10px] font-medium rounded">{chatAgentsCount + groups.length}</span>
              <ChevronIcon expanded={chatsExpanded} />
            </>
          )}
        </button>

        {!isCollapsed && chatsExpanded && (
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            {/* Search */}
            <div className="px-2 py-1.5">
              <div className="relative">
                <SearchIcon />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-[#080808] border border-white/10 rounded-lg text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400/50"
                />
              </div>
            </div>

            {/* Filters */}
            <div className="px-2 pb-1.5 flex gap-1">
              {(['all', 'chats', 'groups'] as FilterType[]).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`px-2 py-1 rounded-md text-[10px] font-medium transition-all ${
                    activeFilter === filter ? 'bg-cyan-400/20 text-cyan-400' : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {filter.charAt(0).toUpperCase() + filter.slice(1)}
                  {filter !== 'all' && <span className="ml-1 opacity-70">{filter === 'chats' ? filterCounts.chats : filterCounts.groups}</span>}
                </button>
              ))}
            </div>

            {/* Chat List */}
            <div className="flex-1 overflow-y-auto px-2 space-y-0.5">
              {sortedItems.length === 0 ? (
                <div className="py-8 text-center"><p className="text-gray-500 text-xs">No chats yet</p></div>
              ) : (
                sortedItems.map(({ type, item, lastMsg }) => (
                  <ChatItem
                    key={item.id}
                    name={item.name}
                    type={type}
                    provider={type === 'agent' ? (item as Agent).provider : undefined}
                    groupProviders={type === 'group' ? (item as Group).agents.map(a => a.provider) : undefined}
                    lastMessage={lastMsg ? lastMsg.text : 'No messages yet'}
                    timestamp={lastMsg ? formatTime(lastMsg.timestamp) : ''}
                    isActive={activeId === item.id}
                    isTyping={typingAgentId === item.id}
                    onClick={() => onSelect(item.id)}
                    isOnline={apiOnline}
                    apiMode={apiMode}
                    apiError={apiError}
                  />
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Section */}
      <div className="px-2 py-2 space-y-0.5 flex-shrink-0 border-t border-white/5">
        <NavItem icon={<MediaIcon />} label="Media" isActive={false} collapsed={isCollapsed} onClick={onOpenMedia} />
        <NavItem icon={<FeedbackIcon />} label="Feedback" isActive={false} collapsed={isCollapsed} onClick={onFeedbackClick} />

        {/* User */}
        <div className="relative pt-1">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white/5 transition-all ${isCollapsed ? 'justify-center' : ''}`}
          >
            {userAvatar ? (
              <img src={userAvatar} alt={userName} className="w-7 h-7 rounded-full object-cover" />
            ) : (
              <div className="w-7 h-7 rounded-full bg-cyan-400 flex items-center justify-center text-black text-[10px] font-bold">
                {userName?.charAt(0).toUpperCase() || 'U'}
              </div>
            )}
            {!isCollapsed && <span className="text-white text-xs font-medium truncate flex-1 text-left">{userName || 'User'}</span>}
          </button>

          {showUserMenu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
              <div className={`absolute z-50 bg-[#0a0a0a] border border-white/10 rounded-lg shadow-xl py-1 ${isCollapsed ? 'left-full ml-1 bottom-0' : 'left-0 right-0 bottom-full mb-1'}`} style={{ minWidth: '140px' }}>
                <button onClick={() => { onSettingsClick(); setShowUserMenu(false); }} className="w-full flex items-center gap-2 px-3 py-2 text-white hover:bg-white/5 text-xs">
                  <SettingsIcon /><span>Settings</span>
                </button>
                <button onClick={() => { onLogout(); setShowUserMenu(false); }} className="w-full flex items-center gap-2 px-3 py-2 text-red-500 hover:bg-red-500/10 text-xs">
                  <LogoutIcon /><span>Log Out</span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* Collapse Toggle */}
        <button
          onClick={onToggleCollapse}
          className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors ${isCollapsed ? 'justify-center' : ''}`}
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <CollapseIcon collapsed={isCollapsed} />
          {!isCollapsed && <span className="text-xs">Collapse</span>}
        </button>
      </div>
    </div>
  );
};

// Nav Item - Deep Void styled
const NavItem: React.FC<{ icon: React.ReactNode; label: string; isActive: boolean; collapsed: boolean; onClick: () => void }> = ({ icon, label, isActive, collapsed, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${collapsed ? 'justify-center' : ''} ${
      isActive ? 'bg-white/5 text-white' : 'text-gray-400 hover:bg-white/5 hover:text-white'
    }`}
    title={collapsed ? label : undefined}
  >
    {icon}
    {!collapsed && <span className="text-xs font-medium">{label}</span>}
  </button>
);

// Nav Item with Badge - For Tasks
const NavItemWithBadge: React.FC<{ icon: React.ReactNode; label: string; isActive: boolean; collapsed: boolean; onClick: () => void; badge?: number }> = ({ icon, label, isActive, collapsed, onClick, badge }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${collapsed ? 'justify-center' : ''} ${
      isActive ? 'bg-white/5 text-white' : 'text-gray-400 hover:bg-white/5 hover:text-white'
    }`}
    title={collapsed ? label : undefined}
  >
    {icon}
    {!collapsed && (
      <>
        <span className="text-xs font-medium flex-1 text-left">{label}</span>
        {badge !== undefined && badge > 0 && (
          <span className="px-1.5 py-0.5 bg-cyan-400/20 text-cyan-400 text-[10px] font-medium rounded">
            {badge}
          </span>
        )}
      </>
    )}
    {collapsed && badge !== undefined && badge > 0 && (
      <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-cyan-400 rounded-full" />
    )}
  </button>
);

// Chat Item - Deep Void styled with real status indicator
const ChatItem: React.FC<{
  name: string; type: 'agent' | 'group'; provider?: string; groupProviders?: string[];
  lastMessage: string; timestamp: string; isActive: boolean; isTyping?: boolean; onClick: () => void;
  isOnline?: boolean; apiMode?: 'cloud' | 'local' | 'offline'; apiError?: string | null;
}> = ({ name, type, provider, groupProviders, lastMessage, timestamp, isActive, isTyping, onClick, isOnline, apiMode, apiError }) => {
  // Determine status color based on actual API health
  const getStatusIndicator = () => {
    if (!isOnline) {
      // Offline - red dot
      return (
        <div
          className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-[#050505]"
          title={apiError || 'API Offline'}
        />
      );
    }
    if (apiMode === 'local') {
      // Local mode - yellow dot
      return (
        <div
          className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-yellow-500 rounded-full border-2 border-[#050505]"
          title="Local Mode (Ollama)"
        />
      );
    }
    // Online cloud mode - green dot
    return (
      <div
        className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-[#050505]"
        title="Online"
      />
    );
  };

  return (
    <button onClick={onClick} className={`w-full flex items-center gap-2 px-2 py-2 rounded-lg transition-all ${isActive ? 'bg-white/5 border border-cyan-400/20' : 'hover:bg-white/5 border border-transparent'}`}>
      <div className="relative flex-shrink-0">
        {type === 'group' && groupProviders ? (
          <GroupLogos providers={groupProviders} size={32} />
        ) : (
          <ProviderLogo provider={provider || 'local'} size={32} className="rounded-full" />
        )}
        {type === 'agent' && getStatusIndicator()}
      </div>
      <div className="flex-1 min-w-0 text-left">
        <div className="flex items-center justify-between">
          <h4 className="text-white text-xs font-medium truncate">{name}</h4>
          {timestamp && <span className="text-gray-500 text-[9px] ml-1 flex-shrink-0">{timestamp}</span>}
        </div>
        <p className="text-gray-400 text-[10px] truncate">{isTyping ? <span className="text-cyan-400">typing...</span> : lastMessage}</p>
      </div>
    </button>
  );
};

// Icons - Spectral themed
const CollapseIcon: React.FC<{ collapsed: boolean }> = ({ collapsed }) => (
  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
    <path d={collapsed ? "M7 4L13 10L7 16" : "M13 4L7 10L13 16"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PlusIcon = () => (<svg className="w-4 h-4" viewBox="0 0 20 20" fill="none"><path d="M10 4V16M4 10H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>);
const AgentIcon = () => (<svg className="w-4 h-4 text-cyan-400" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.5" /><path d="M4 20C4 16.6863 7.58172 14 12 14C16.4183 14 20 16.6863 20 20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>);
const GroupIcon = () => (<svg className="w-4 h-4 text-cyan-400" viewBox="0 0 24 24" fill="none"><circle cx="9" cy="7" r="3" stroke="currentColor" strokeWidth="1.5" /><circle cx="15" cy="7" r="3" stroke="currentColor" strokeWidth="1.5" /><path d="M3 18C3 15.2386 5.68629 13 9 13C10.6569 13 12.1569 13.5 13.3 14.3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><path d="M21 18C21 15.2386 18.3137 13 15 13C14.3 13 13.6 13.1 13 13.3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>);
const PrismIcon = () => (<svg className="w-4 h-4" viewBox="0 0 20 20" fill="none"><path d="M4 16L10 4L16 16H4Z" stroke="#22D3EE" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /><path d="M6 14L10 7L14 14H6Z" fill="#22D3EE" opacity="0.15" /></svg>);
const SpectrumIcon = () => (<svg className="w-4 h-4" viewBox="0 0 20 20" fill="none"><path d="M3 14C3 9.02944 7.02944 5 12 5" stroke="#22D3EE" strokeWidth="2" strokeLinecap="round" /><path d="M5 14C5 10.134 8.13401 7 12 7" stroke="#22D3EE" strokeWidth="2" strokeLinecap="round" opacity="0.7" /><path d="M7 14C7 11.2386 9.23858 9 12 9" stroke="#22D3EE" strokeWidth="2" strokeLinecap="round" opacity="0.4" /><circle cx="12" cy="14" r="2" fill="#22D3EE" /></svg>);
const TasksIcon = () => (<svg className="w-4 h-4" viewBox="0 0 20 20" fill="none"><rect x="3" y="3" width="14" height="14" rx="2" stroke="#22D3EE" strokeWidth="1.5" /><path d="M6 8L8 10L14 6" stroke="#22D3EE" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /><path d="M6 13H14" stroke="#22D3EE" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" /></svg>);
const ConversationIcon: React.FC<{ active?: boolean }> = ({ active }) => (<svg className={`w-4 h-4 ${active ? 'text-white' : 'text-gray-400'}`} viewBox="0 0 20 20" fill="none"><path d="M3 4C3 2.89543 3.89543 2 5 2H15C16.1046 2 17 2.89543 17 4V11C17 12.1046 16.1046 13 15 13H7L3 17V4Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /><circle cx="7" cy="7.5" r="1" fill="currentColor" /><circle cx="10" cy="7.5" r="1" fill="currentColor" /><circle cx="13" cy="7.5" r="1" fill="currentColor" /></svg>);
const ChevronIcon: React.FC<{ expanded: boolean }> = ({ expanded }) => (<svg className={`w-3 h-3 text-gray-500 transition-transform ${expanded ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="none"><path d="M5 8L10 13L15 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>);
const SearchIcon = () => (<svg className="w-4 h-4 text-gray-500 absolute left-2.5 top-1/2 -translate-y-1/2" viewBox="0 0 20 20" fill="none"><circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.5" /><path d="M14 14L18 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>);
const MediaIcon = () => (<svg className="w-4 h-4" viewBox="0 0 20 20" fill="none"><rect x="2" y="2" width="16" height="16" rx="2" stroke="currentColor" strokeWidth="1.5" /><path d="M2 13L6 8L9 11L12 7L18 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /><circle cx="14" cy="6" r="2" stroke="currentColor" strokeWidth="1.5" /></svg>);
const FeedbackIcon = () => (<svg className="w-4 h-4" viewBox="0 0 20 20" fill="none"><path d="M3 3H17V13H7L3 17V3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /><path d="M7 7H13M7 10H11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>);
const SettingsIcon = () => (<svg className="w-4 h-4" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="3" stroke="currentColor" strokeWidth="1.5" /><path d="M10 2V4M10 16V18M18 10H16M4 10H2M15.66 4.34L14.24 5.76M5.76 14.24L4.34 15.66M15.66 15.66L14.24 14.24M5.76 5.76L4.34 4.34" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>);
const LogoutIcon = () => (<svg className="w-4 h-4" viewBox="0 0 20 20" fill="none"><path d="M7 3H4C3.44772 3 3 3.44772 3 4V16C3 16.5523 3.44772 17 4 17H7M13 14L17 10M17 10L13 6M17 10H7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>);

export default UnifiedSidebar;
