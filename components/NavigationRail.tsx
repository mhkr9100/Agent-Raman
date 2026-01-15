import React, { useState } from 'react';
import { SyncStatusIndicator } from './SyncStatusIndicator';

type NavTab = 'prism' | 'chats' | 'models' | 'media' | 'settings';

interface NavigationRailProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  unreadCount: number;
  userAvatar?: string;
  userName?: string;
  onProfileClick: () => void;
  onLogout: () => void;
  onNewAgent: () => void;
  onNewGroup: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  onFeedbackClick?: () => void;
}

export const NavigationRail: React.FC<NavigationRailProps> = ({
  activeTab,
  onTabChange,
  unreadCount,
  userAvatar,
  userName,
  onProfileClick,
  onNewAgent,
  onNewGroup,
  isCollapsed = false,
  onToggleCollapse,
  onFeedbackClick
}) => {
  const [showCreateMenu, setShowCreateMenu] = useState(false);

  return (
    <div
      className={`h-full flex flex-col bg-[#161B22] border-r border-[#30363D] transition-all duration-300 ease-out ${
        isCollapsed ? 'w-14' : 'w-44'
      }`}
    >
      {/* Header with Brand */}
      <div className="h-11 px-2 flex items-center justify-between border-b border-[#30363D]">
        {!isCollapsed && (
          <div className="flex items-center gap-2 animate-in fade-in duration-200">
            <RamanAILogo />
            <span className="text-[#F0F6FC] font-semibold text-sm tracking-tight">Raman AI</span>
          </div>
        )}
        {isCollapsed && (
          <div className="mx-auto">
            <RamanAILogo />
          </div>
        )}
        {onToggleCollapse && !isCollapsed && (
          <button
            onClick={onToggleCollapse}
            className="p-1 rounded hover:bg-[#30363D] transition-all duration-200 text-[#8B949E] hover:text-[#F0F6FC]"
            title="Collapse"
          >
            <CollapseIcon collapsed={isCollapsed} />
          </button>
        )}
      </div>

      {/* Create New Section */}
      <div className="px-2 py-2 border-b border-[#30363D]">
        <div className="relative">
          <button
            onClick={() => setShowCreateMenu(!showCreateMenu)}
            className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg bg-[#F0F6FC] text-[#0D1117] font-medium text-xs transition-all duration-200 hover:bg-[#F0F6FC]/90 active:scale-[0.98] ${
              isCollapsed ? 'justify-center' : ''
            }`}
          >
            <PlusCircleIcon />
            {!isCollapsed && <span>Create New</span>}
          </button>

          {showCreateMenu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowCreateMenu(false)} />
              <div
                className={`absolute z-50 mt-1 bg-[#21262D] rounded-lg border border-[#30363D] shadow-xl py-1 animate-in fade-in slide-in-from-top-2 duration-200 ${
                  isCollapsed ? 'left-full ml-2 top-0' : 'left-0 right-0'
                }`}
                style={{ minWidth: '140px' }}
              >
                <button
                  onClick={() => { onNewAgent(); setShowCreateMenu(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-[#F0F6FC] hover:bg-[#30363D] transition-colors duration-150"
                >
                  <AgentIcon className="w-4 h-4 text-[#F0F6FC]" />
                  <span className="text-xs">New AI Agent</span>
                </button>
                <button
                  onClick={() => { onNewGroup(); setShowCreateMenu(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-[#F0F6FC] hover:bg-[#30363D] transition-colors duration-150"
                >
                  <GroupIcon className="w-4 h-4 text-[#8B949E]" />
                  <span className="text-xs">New Group</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 py-2 px-1.5 space-y-0.5 overflow-y-auto">
        <NavItem
          icon={<PrismIcon />}
          label="Prism"
          isActive={activeTab === 'prism'}
          collapsed={isCollapsed}
          onClick={() => onTabChange('prism')}
          gradient
        />
        <NavItem
          icon={<ConversationIcon />}
          label="Chats"
          isActive={activeTab === 'chats'}
          badge={unreadCount}
          collapsed={isCollapsed}
          onClick={() => onTabChange('chats')}
        />
        <NavItem
          icon={<SpectrumIcon />}
          label="Spectrum"
          isActive={activeTab === 'models'}
          collapsed={isCollapsed}
          onClick={() => onTabChange('models')}
        />
      </nav>

      {/* Bottom Section */}
      <div className="px-1.5 py-2 border-t border-[#30363D] space-y-0.5">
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
        <NavItem
          icon={<FeedbackIcon />}
          label="Feedback"
          isActive={false}
          collapsed={isCollapsed}
          onClick={() => onFeedbackClick?.()}
        />

        {/* Sync Status */}
        <div className="px-0.5 py-0.5">
          <SyncStatusIndicator showDetails={!isCollapsed} className={isCollapsed ? 'justify-center' : ''} />
        </div>

        {/* User Profile */}
        <div className="pt-1 border-t border-[#30363D] mt-1">
          <button
            onClick={onProfileClick}
            className={`w-full flex items-center gap-2 px-1.5 py-1.5 rounded-lg hover:bg-[#30363D] transition-all duration-200 active:scale-[0.98] ${
              isCollapsed ? 'justify-center' : ''
            }`}
          >
            {userAvatar ? (
              <img
                src={userAvatar}
                alt={userName}
                className="w-6 h-6 rounded-full object-cover ring-1 ring-[#30363D]"
              />
            ) : (
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#58A6FF] to-[#7C3AED] flex items-center justify-center text-white text-[10px] font-medium">
                {userName?.charAt(0).toUpperCase() || 'U'}
              </div>
            )}
            {!isCollapsed && (
              <p className="text-[#F0F6FC] text-xs font-medium truncate flex-1 text-left">{userName || 'User'}</p>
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
  gradient?: boolean;
}

const NavItem: React.FC<NavItemProps> = ({ icon, label, isActive, badge, collapsed, onClick, gradient }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg transition-all duration-200 active:scale-[0.98] ${
      collapsed ? 'justify-center' : ''
    } ${
      isActive
        ? gradient
          ? 'bg-gradient-to-r from-[#58A6FF]/20 to-[#7C3AED]/20 text-[#F0F6FC] border border-[#58A6FF]/30'
          : 'bg-[#F0F6FC]/10 text-[#F0F6FC]'
        : 'text-[#8B949E] hover:bg-[#30363D] hover:text-[#F0F6FC]'
    }`}
    title={collapsed ? label : undefined}
  >
    <span className="relative">
      {icon}
      {badge !== undefined && badge > 0 && (
        <span className="absolute -top-1 -right-1 min-w-[12px] h-3 bg-[#F85149] text-white text-[8px] font-bold rounded-full flex items-center justify-center px-0.5">
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </span>
    {!collapsed && <span className="text-xs font-medium">{label}</span>}
  </button>
);

// ==================== ICONS ====================

const RamanAILogo: React.FC = () => (
  <svg className="w-6 h-6" viewBox="0 0 32 32" fill="none">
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

const PlusCircleIcon: React.FC = () => (
  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
    <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5" />
    <path d="M10 6V14M6 10H14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const AgentIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className || "w-4 h-4"} viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.5" />
    <path d="M4 20C4 16.6863 7.58172 14 12 14C16.4183 14 20 16.6863 20 20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const GroupIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className || "w-4 h-4"} viewBox="0 0 24 24" fill="none">
    <circle cx="9" cy="7" r="3" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="15" cy="7" r="3" stroke="currentColor" strokeWidth="1.5" />
    <path d="M3 18C3 15.2386 5.68629 13 9 13C10.6569 13 12.1569 13.5 13.3 14.3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M21 18C21 15.2386 18.3137 13 15 13C14.3 13 13.6 13.1 13 13.3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

// Prism Icon - Light refracting through a prism
const PrismIcon: React.FC = () => (
  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
    <path d="M4 16L10 4L16 16H4Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M1 10H5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M13 8L18 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M14 10H19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M13 12L18 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const ConversationIcon: React.FC = () => (
  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
    <path d="M3 4C3 2.89543 3.89543 2 5 2H15C16.1046 2 17 2.89543 17 4V11C17 12.1046 16.1046 13 15 13H7L3 17V4Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <circle cx="7" cy="7.5" r="1" fill="currentColor" />
    <circle cx="10" cy="7.5" r="1" fill="currentColor" />
    <circle cx="13" cy="7.5" r="1" fill="currentColor" />
  </svg>
);

// Spectrum Icon - Rainbow/spectrum effect
const SpectrumIcon: React.FC = () => (
  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
    <path d="M3 14C3 9.02944 7.02944 5 12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M5 14C5 10.134 8.13401 7 12 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M7 14C7 11.2386 9.23858 9 12 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M9 14C9 12.3431 10.3431 11 12 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <circle cx="12" cy="14" r="2" fill="currentColor" />
  </svg>
);

const MediaIcon: React.FC = () => (
  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
    <rect x="2" y="2" width="16" height="16" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <path d="M2 13L6 8L9 11L12 7L18 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="14" cy="6" r="2" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

const SettingsGearIcon: React.FC = () => (
  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
    <circle cx="10" cy="10" r="3" stroke="currentColor" strokeWidth="1.5" />
    <path d="M10 2V4M10 16V18M18 10H16M4 10H2M15.66 4.34L14.24 5.76M5.76 14.24L4.34 15.66M15.66 15.66L14.24 14.24M5.76 5.76L4.34 4.34" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const FeedbackIcon: React.FC = () => (
  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
    <path d="M3 3H17V13H7L3 17V3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M7 7H13M7 10H11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export default NavigationRail;
