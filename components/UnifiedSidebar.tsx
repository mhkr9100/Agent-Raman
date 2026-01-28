import React, { useState, useMemo } from 'react';
import { Agent, Group, Message } from '../types';
import { SpectralPrismLogoCompact } from './icons/SpectralPrismLogo';
import { useApiHealth } from '../hooks/useApiHealth';

type NavSection = 'dashboard' | 'prism' | 'spectrum' | 'chats' | 'tasks';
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
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // API health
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
      sender: last.type === 'user' ? 'You' : last.agent?.name
    };
  };

  const sortedItems = useMemo(() => {
    const filteredAgents = agents;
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

  // Determine if the drawer should be open
  const isDrawerOpen = activeSection === 'chats';

  return (
    <div className="h-full flex flex-row">
      {/* 1. Navigation Rail (Fixed Left) */}
      <div className="w-[72px] h-[calc(100%-16px)] m-2 glass-panel rounded-2xl flex flex-col items-center py-4 z-20 transition-all duration-300">
        {/* Logo / Home */}
        <button
          onClick={() => onSectionChange('dashboard')}
          className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all mb-4 ${activeSection === 'dashboard' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/20' : 'text-gray-400 hover:bg-white/5'}`}
          title="Dashboard"
        >
          <SpectralPrismLogoCompact size={28} />
        </button>

        <div className="w-8 h-[1px] bg-white/10 mb-4" />

        {/* Top Nav Items */}
        <div className="flex-1 flex flex-col gap-3 w-full px-2">
          <RailItem
            icon={<PrismIcon />}
            label="Prism"
            active={activeSection === 'prism'}
            onClick={() => onSectionChange('prism')}
          />
          <RailItem
            icon={<SpectrumIcon />}
            label="Explore"
            active={activeSection === 'spectrum'}
            onClick={() => onSectionChange('spectrum')}
          />
          <RailItem
            icon={<ConversationIcon active={activeSection === 'chats'} />}
            label="Chats"
            active={activeSection === 'chats'}
            onClick={() => onSectionChange('chats')}
          />
          <RailItem
            icon={<TasksIcon />}
            label="Tasks"
            active={activeSection === 'tasks'}
            badge={taskCount}
            onClick={() => onSectionChange('tasks')}
          />
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-col gap-3 w-full px-2 mb-2">
          <RailItem
            icon={<FeedbackIcon />}
            label="Feedback"
            onClick={onFeedbackClick}
          />
          <RailItem
            icon={<MediaIcon />}
            label="Media"
            onClick={onOpenMedia}
          />

          <div className="w-8 h-[1px] bg-white/10 mx-auto my-1" />

          <button
            onClick={onSettingsClick}
            className="w-full aspect-square rounded-xl flex items-center justify-center transition-all hover:bg-white/5 relative group"
          >
            {userAvatar ? (
              <img src={userAvatar} className="w-8 h-8 rounded-lg object-cover" />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-slate-500/20 text-slate-400 flex items-center justify-center text-xs font-bold border border-white/10">
                {userName?.charAt(0).toUpperCase() || 'U'}
              </div>
            )}
          </button>
        </div>
      </div>

      {/* 2. Sliding Drawer (Chats List) */}
      <div className={`
         transition-all duration-300 ease-in-out overflow-hidden
         ${isDrawerOpen ? 'w-[280px] opacity-100 ml-0' : 'w-0 opacity-0 -ml-2'}
      `}>
        <div className="h-[calc(100%-16px)] m-2 ml-0 glass-panel rounded-2xl flex flex-col w-[280px]">
          {/* Drawer Header */}
          <div className="p-4 border-b border-white/5 flex items-center justify-between">
            <h2 className="text-white font-medium">Messages</h2>
            <button
              onClick={() => setShowCreateMenu(!showCreateMenu)}
              className="p-1.5 rounded-lg hover:bg-white/5 text-cyan-400 transition-colors"
            >
              <PlusIcon />
            </button>
          </div>

          {/* Create Menu Popover */}
          {showCreateMenu && (
            <div className="absolute left-[360px] top-16 z-50 w-48 bg-[#0F0F0F] border border-white/10 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-100">
              <div className="p-1">
                <button onClick={() => { onNewAgent(); setShowCreateMenu(false); }} className="w-full flex items-center gap-3 px-3 py-2.5 text-white hover:bg-white/5 rounded-lg text-sm text-left">
                  <AgentIcon />
                  <div>
                    <div className="font-medium">New Agent</div>
                    <div className="text-[10px] text-gray-500">Custom AI Assistant</div>
                  </div>
                </button>
                <button onClick={() => { onNewGroup(); setShowCreateMenu(false); }} className="w-full flex items-center gap-3 px-3 py-2.5 text-white hover:bg-white/5 rounded-lg text-sm text-left">
                  <GroupIcon />
                  <div>
                    <div className="font-medium">New Group</div>
                    <div className="text-[10px] text-gray-500">Team Collaboration</div>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* Search & Filter */}
          <div className="p-3 space-y-3">
            <div className="relative">
              <SearchIcon />
              <input
                type="text"
                placeholder="Search chats..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-[#050505] border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/30 transition-all"
              />
            </div>
            <div className="flex gap-1 bg-[#050505] p-1 rounded-lg border border-white/5">
              {(['all', 'chats', 'groups'] as FilterType[]).map(f => (
                <button
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className={`flex-1 py-1 text-[10px] font-medium rounded-md transition-all ${activeFilter === f ? 'bg-white/10 text-white' : 'text-gray-500 hover:text-gray-300'}`}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto px-2 pb-2 space-y-1">
            {sortedItems.length === 0 ? (
              <div className="py-12 text-center">
                <div className="flex justify-center mb-3 opacity-20"><ConversationIcon /></div>
                <p className="text-gray-500 text-xs">No conversations yet</p>
              </div>
            ) : (
              sortedItems.map(({ type, item, lastMsg }) => (
                <ChatItem
                  key={item.id}
                  name={item.name}
                  type={type}
                  lastMessage={lastMsg ? lastMsg.text : 'Start a conversation'}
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
      </div>
    </div>
  );
};

// Rail Item Component
const RailItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  badge?: number;
  onClick?: () => void
}> = ({ icon, label, active, badge, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full aspect-square rounded-xl flex items-center justify-center transition-all relative group ${active ? 'bg-white/10 text-white shadow-lg shadow-white/5' : 'text-gray-400 hover:bg-white/5 hover:text-white'
      }`}
    title={label}
  >
    {icon}
    {badge !== undefined && badge > 0 && (
      <span className="absolute -top-1 -right-1 w-4 h-4 bg-cyan-500 text-black text-[9px] font-bold rounded-full flex items-center justify-center border-2 border-[#0A0A0A]">
        {badge}
      </span>
    )}
  </button>
);

const ChatItem: React.FC<{
  name: string; type: 'agent' | 'group';
  lastMessage: string; timestamp: string; isActive: boolean; isTyping?: boolean; onClick: () => void;
  isOnline?: boolean; apiMode?: 'cloud' | 'local' | 'offline'; apiError?: string | null;
}> = ({ name, type, lastMessage, timestamp, isActive, isTyping, onClick, isOnline, apiMode, apiError }) => {
  const getStatusIndicator = () => {
    if (!isOnline) return <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-[#050505]" title={apiError || 'Offline'} />;
    if (apiMode === 'local') return <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-yellow-500 rounded-full border-2 border-[#050505]" title="Local" />;
    return <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-[#050505]" title="Online" />;
  };

  return (
    <button onClick={onClick} className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all group ${isActive ? 'bg-white/5 border border-white/5 shadow-sm' : 'hover:bg-white/5 border border-transparent'}`}>
      <div className="relative flex-shrink-0">
        {type === 'group' ? (
          <AudiGroupIcon />
        ) : (
          <RhombusIcon />
        )}
        {type === 'agent' && getStatusIndicator()}
      </div>
      <div className="flex-1 min-w-0 text-left">
        <div className="flex items-center justify-between mb-0.5">
          <h4 className={`text-sm font-medium truncate ${isActive ? 'text-white' : 'text-gray-300 group-hover:text-white'}`}>{name}</h4>
          {timestamp && <span className="text-gray-600 text-[10px] flex-shrink-0">{timestamp}</span>}
        </div>
        <p className="text-gray-500 text-[11px] truncate leading-tight">
          {isTyping ? <span className="text-cyan-400">typing...</span> : lastMessage}
        </p>
      </div>
    </button>
  );
};

// Simplified Icons
const PlusIcon = () => (<svg className="w-5 h-5" viewBox="0 0 20 20" fill="none"><path d="M10 4V16M4 10H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>);
const AgentIcon = () => (<svg className="w-5 h-5 text-slate-400" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.5" /><path d="M4 20C4 16.6863 7.58172 14 12 14C16.4183 14 20 16.6863 20 20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>);
const GroupIcon = () => (<svg className="w-5 h-5 text-slate-400" viewBox="0 0 24 24" fill="none"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M23 21v-2a4 4 0 00-3-3.87" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><path d="M16 3.13a4 4 0 010 7.75" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>);
const PrismIcon = () => (<svg className="w-6 h-6" viewBox="0 0 24 24" fill="none"><path d="M12 2L2 22H22L12 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /><path d="M12 6L16 14H8L12 6Z" fill="currentColor" fillOpacity="0.2" /></svg>);
const SpectrumIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
    <rect x="3" y="3" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <rect x="13" y="3" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <rect x="3" y="13" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <rect x="13" y="13" width="8" height="8" rx="2" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);
const TasksIcon = () => (<svg className="w-6 h-6" viewBox="0 0 24 24" fill="none"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>);
const ConversationIcon: React.FC<{ active?: boolean }> = ({ active }) => (<svg className={`w-6 h-6`} viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>);
const SearchIcon = () => (<svg className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="11" cy="11" r="8" strokeWidth="1.5" /><path d="M21 21l-4.35-4.35" strokeWidth="1.5" strokeLinecap="round" /></svg>);
const MediaIcon = () => (<svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="3" width="18" height="18" rx="2" ry="2" strokeWidth="1.5" /><circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" /><polyline points="21 15 16 10 5 21" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>);

// Rhombus icon for agents (diamond shape)
const RhombusIcon = () => (
  <div className="w-9 h-9 flex items-center justify-center">
    <svg className="w-7 h-7 text-cyan-400" viewBox="0 0 24 24" fill="none">
      <path d="M12 2L22 12L12 22L2 12L12 2Z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.1" />
    </svg>
  </div>
);

// Audi-style interlocking circles with rhombus pattern for groups
const AudiGroupIcon = () => (
  <div className="w-9 h-9 flex items-center justify-center">
    <svg className="w-9 h-9 text-slate-400" viewBox="0 0 24 24" fill="none">
      {/* Four rhombuses arranged in a circle, slightly interlocking */}
      <path d="M12 4L16 8L12 12L8 8L12 4Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.1" transform="translate(0, -2)" />
      <path d="M12 4L16 8L12 12L8 8L12 4Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.1" transform="translate(4, 4)" />
      <path d="M12 4L16 8L12 12L8 8L12 4Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.1" transform="translate(-4, 4)" />
      <path d="M12 4L16 8L12 12L8 8L12 4Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.1" transform="translate(0, 10)" />
    </svg>
  </div>
);

const FeedbackIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default UnifiedSidebar;
