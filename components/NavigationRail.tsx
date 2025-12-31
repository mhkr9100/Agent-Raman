import React, { useState } from 'react';
import { THEME } from '../constants/theme';

interface NavigationRailProps {
  activeTab: 'chats' | 'models' | 'media' | 'settings';
  onTabChange: (tab: 'chats' | 'models' | 'media' | 'settings') => void;
  unreadCount: number;
  userAvatar?: string;
  userName?: string;
  onProfileClick: () => void;
  onLogout: () => void;
  onNewAgent: () => void;
  onNewGroup: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const NavigationRail: React.FC<NavigationRailProps> = ({
  activeTab,
  onTabChange,
  unreadCount,
  userAvatar,
  userName,
  onProfileClick,
  onLogout,
  onNewAgent,
  onNewGroup,
  isCollapsed = false,
  onToggleCollapse
}) => {
  const [showCreateMenu, setShowCreateMenu] = useState(false);

  return (
    <div
      className={`h-full flex flex-col bg-[#161B22] border-r border-[#30363D] transition-all duration-300 ${
        isCollapsed ? 'w-16' : 'w-56'
      }`}
    >
      {/* Header with Brand */}
      <div className="h-14 px-3 flex items-center justify-between border-b border-[#30363D]">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <RamanLogo />
            <span className="text-[#F0F6FC] font-semibold text-lg">Raman</span>
          </div>
        )}
        {isCollapsed && (
          <div className="mx-auto">
            <RamanLogo />
          </div>
        )}
        {onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className="p-1.5 rounded-lg hover:bg-[#30363D] transition-colors text-[#8B949E] hover:text-[#F0F6FC]"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <CollapseIcon collapsed={isCollapsed} />
          </button>
        )}
      </div>

      {/* Create New Section */}
      <div className="px-3 py-3 border-b border-[#30363D]">
        <div className="relative">
          <button
            onClick={() => setShowCreateMenu(!showCreateMenu)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg bg-gradient-to-r from-[#58A6FF] to-[#7C3AED] text-white font-medium transition-all hover:opacity-90 ${
              isCollapsed ? 'justify-center' : ''
            }`}
          >
            <PlusCircleIcon />
            {!isCollapsed && <span>Create New</span>}
          </button>

          {/* Create Menu Dropdown */}
          {showCreateMenu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowCreateMenu(false)} />
              <div className={`absolute z-50 mt-2 bg-[#21262D] rounded-lg border border-[#30363D] shadow-xl py-1 ${
                isCollapsed ? 'left-full ml-2 top-0' : 'left-0 right-0'
              }`} style={{ minWidth: '180px' }}>
                <button
                  onClick={() => { onNewAgent(); setShowCreateMenu(false); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-[#F0F6FC] hover:bg-[#30363D] transition-colors"
                >
                  <AgentIcon className="w-5 h-5 text-[#58A6FF]" />
                  <span className="text-sm">New AI Agent</span>
                </button>
                <button
                  onClick={() => { onNewGroup(); setShowCreateMenu(false); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-[#F0F6FC] hover:bg-[#30363D] transition-colors"
                >
                  <GroupIcon className="w-5 h-5 text-[#7C3AED]" />
                  <span className="text-sm">New Group</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
        <NavItem
          icon={<ConversationIcon />}
          label="Chats"
          isActive={activeTab === 'chats'}
          badge={unreadCount}
          collapsed={isCollapsed}
          onClick={() => onTabChange('chats')}
        />
        <NavItem
          icon={<ModelsIcon />}
          label="AI Models"
          isActive={activeTab === 'models'}
          collapsed={isCollapsed}
          onClick={() => onTabChange('models')}
        />
      </nav>

      {/* Bottom Section */}
      <div className="px-2 py-3 border-t border-[#30363D] space-y-1">
        <NavItem
          icon={<MediaIcon />}
          label="Media"
          isActive={activeTab === 'media'}
          collapsed={isCollapsed}
          onClick={() => onTabChange('media')}
        />
        <NavItem
          icon={<SettingsGearIcon />}
          label="Settings"
          isActive={activeTab === 'settings'}
          collapsed={isCollapsed}
          onClick={() => onTabChange('settings')}
        />

        {/* User Profile */}
        <div className="pt-2 border-t border-[#30363D] mt-2">
          <button
            onClick={onProfileClick}
            className={`w-full flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-[#30363D] transition-colors ${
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
              <div className="flex-1 text-left overflow-hidden">
                <p className="text-[#F0F6FC] text-sm font-medium truncate">{userName || 'User'}</p>
                <p className="text-[#8B949E] text-xs truncate">View profile</p>
              </div>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

// Navigation Item Component
interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  badge?: number;
  collapsed: boolean;
  onClick: () => void;
}

const NavItem: React.FC<NavItemProps> = ({ icon, label, isActive, badge, collapsed, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
      collapsed ? 'justify-center' : ''
    } ${
      isActive
        ? 'bg-[#58A6FF]/15 text-[#58A6FF]'
        : 'text-[#8B949E] hover:bg-[#30363D] hover:text-[#F0F6FC]'
    }`}
    title={collapsed ? label : undefined}
  >
    <span className="relative">
      {icon}
      {badge !== undefined && badge > 0 && (
        <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 bg-[#F85149] text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </span>
    {!collapsed && <span className="text-sm font-medium">{label}</span>}
  </button>
);

// ==================== CUSTOM ICONS (Unique Raman AI Design) ====================

const RamanLogo: React.FC = () => (
  <svg className="w-8 h-8" viewBox="0 0 32 32" fill="none">
    <defs>
      <linearGradient id="raman-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#58A6FF" />
        <stop offset="100%" stopColor="#7C3AED" />
      </linearGradient>
    </defs>
    {/* Abstract R shape with AI nodes */}
    <circle cx="16" cy="16" r="14" stroke="url(#raman-gradient)" strokeWidth="2" fill="none" />
    <path
      d="M12 22V10H17C19.2091 10 21 11.7909 21 14C21 15.8638 19.7252 17.4299 18 17.874L21 22"
      stroke="url(#raman-gradient)"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <circle cx="22" cy="8" r="2" fill="#58A6FF" />
    <circle cx="8" cy="24" r="2" fill="#7C3AED" />
  </svg>
);

const CollapseIcon: React.FC<{ collapsed: boolean }> = ({ collapsed }) => (
  <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
    <path
      d={collapsed
        ? "M7 4L13 10L7 16"  // Arrow right (expand)
        : "M13 4L7 10L13 16"  // Arrow left (collapse)
      }
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const PlusCircleIcon: React.FC = () => (
  <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
    <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5" />
    <path d="M10 6V14M6 10H14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const AgentIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className || "w-6 h-6"} viewBox="0 0 24 24" fill="none">
    {/* Stylized AI brain/head icon */}
    <path
      d="M12 2C8 2 5 5 5 9V12C5 14 6 16 8 17V20C8 21 9 22 10 22H14C15 22 16 21 16 20V17C18 16 19 14 19 12V9C19 5 16 2 12 2Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="9" cy="10" r="1.5" fill="currentColor" />
    <circle cx="15" cy="10" r="1.5" fill="currentColor" />
    <path d="M10 14H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    {/* Neural connection dots */}
    <circle cx="4" cy="9" r="1" fill="currentColor" opacity="0.5" />
    <circle cx="20" cy="9" r="1" fill="currentColor" opacity="0.5" />
  </svg>
);

const GroupIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className || "w-6 h-6"} viewBox="0 0 24 24" fill="none">
    {/* Multiple connected nodes representing a group */}
    <circle cx="12" cy="6" r="3" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="6" cy="16" r="3" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="18" cy="16" r="3" stroke="currentColor" strokeWidth="1.5" />
    {/* Connection lines */}
    <path d="M12 9V11M12 11L7 14M12 11L17 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M9 16H15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const ConversationIcon: React.FC = () => (
  <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
    {/* Modern chat bubble design - distinct from WhatsApp */}
    <path
      d="M3 4C3 2.89543 3.89543 2 5 2H15C16.1046 2 17 2.89543 17 4V11C17 12.1046 16.1046 13 15 13H7L3 17V4Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    {/* AI indicator - three dots that represent thinking */}
    <circle cx="7" cy="7.5" r="1" fill="currentColor" />
    <circle cx="10" cy="7.5" r="1" fill="currentColor" />
    <circle cx="13" cy="7.5" r="1" fill="currentColor" />
  </svg>
);

const ModelsIcon: React.FC = () => (
  <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
    {/* Neural network / interconnected nodes */}
    <circle cx="10" cy="4" r="2" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="4" cy="10" r="2" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="16" cy="10" r="2" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="10" cy="16" r="2" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.2" />
    {/* Connections */}
    <path d="M10 6V7.5M10 12.5V14M8 10H6M12 10H14" stroke="currentColor" strokeWidth="1.5" />
    <path d="M8.5 8.5L7 7M11.5 8.5L13 7M8.5 11.5L7 13M11.5 11.5L13 13" stroke="currentColor" strokeWidth="1" strokeOpacity="0.6" />
  </svg>
);

const MediaIcon: React.FC = () => (
  <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
    {/* Gallery view with image/mountain icon */}
    <rect x="2" y="2" width="16" height="16" rx="2" stroke="currentColor" strokeWidth="1.5" />
    {/* Mountain/landscape abstraction */}
    <path
      d="M2 13L6 8L9 11L12 7L18 13"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Sun element */}
    <circle cx="14" cy="6" r="2" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

const SettingsGearIcon: React.FC = () => (
  <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
    {/* Modern cog design */}
    <circle cx="10" cy="10" r="3" stroke="currentColor" strokeWidth="1.5" />
    <path
      d="M10 2V4M10 16V18M18 10H16M4 10H2M15.66 4.34L14.24 5.76M5.76 14.24L4.34 15.66M15.66 15.66L14.24 14.24M5.76 5.76L4.34 4.34"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

export default NavigationRail;
