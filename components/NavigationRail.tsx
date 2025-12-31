import React from 'react';

interface NavigationRailProps {
  activeTab: 'chats' | 'status' | 'channels' | 'communities' | 'settings';
  onTabChange: (tab: 'chats' | 'status' | 'channels' | 'communities' | 'settings') => void;
  unreadCount: number;
  userAvatar?: string;
  userName?: string;
  onProfileClick: () => void;
  onLogout: () => void;
}

export const NavigationRail: React.FC<NavigationRailProps> = ({
  activeTab,
  onTabChange,
  unreadCount,
  userAvatar,
  userName,
  onProfileClick,
  onLogout
}) => {
  const navItems = [
    { id: 'chats' as const, icon: ChatIcon, label: 'Chats', showBadge: true },
    { id: 'status' as const, icon: StatusIcon, label: 'Status', beta: true },
    { id: 'channels' as const, icon: ChannelsIcon, label: 'Channels', beta: true },
    { id: 'communities' as const, icon: CommunitiesIcon, label: 'Communities' },
  ];

  return (
    <div className="w-16 bg-[#1F2C34] flex flex-col items-center py-3 border-r border-[#222D34]">
      {/* Top Navigation Items */}
      <div className="flex flex-col items-center gap-1">
        {navItems.map((item) => (
          <NavButton
            key={item.id}
            isActive={activeTab === item.id}
            onClick={() => onTabChange(item.id)}
            badge={item.showBadge ? unreadCount : undefined}
            beta={item.beta}
            label={item.label}
          >
            <item.icon isActive={activeTab === item.id} />
          </NavButton>
        ))}
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Bottom Items */}
      <div className="flex flex-col items-center gap-1">
        <NavButton
          isActive={false}
          onClick={() => {}}
          label="Starred"
        >
          <StarIcon />
        </NavButton>

        <NavButton
          isActive={activeTab === 'settings'}
          onClick={() => onTabChange('settings')}
          label="Settings"
        >
          <SettingsIcon isActive={activeTab === 'settings'} />
        </NavButton>

        {/* User Avatar */}
        <button
          onClick={onProfileClick}
          className="mt-2 relative group"
          title={userName || 'Profile'}
        >
          {userAvatar ? (
            <img
              src={userAvatar}
              alt={userName}
              className="w-10 h-10 rounded-full object-cover border-2 border-transparent group-hover:border-[#00A884] transition-all"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-[#2A3942] flex items-center justify-center text-[#AEBAC1] group-hover:bg-[#00A884] group-hover:text-white transition-all">
              <UserIcon />
            </div>
          )}
          <div className="absolute bottom-0 right-0 w-3 h-3 bg-[#25D366] rounded-full border-2 border-[#1F2C34]" />
        </button>
      </div>
    </div>
  );
};

// Nav Button Component
interface NavButtonProps {
  children: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
  badge?: number;
  beta?: boolean;
  label: string;
}

const NavButton: React.FC<NavButtonProps> = ({ children, isActive, onClick, badge, beta, label }) => (
  <button
    onClick={onClick}
    className={`
      relative w-12 h-12 rounded-xl flex items-center justify-center transition-all
      ${isActive
        ? 'bg-[#00A884]/20 text-[#00A884]'
        : 'text-[#AEBAC1] hover:bg-[#2A3942] hover:text-[#E9EDEF]'
      }
    `}
    title={label}
  >
    {/* Active indicator */}
    {isActive && (
      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[#00A884] rounded-r-full" />
    )}

    {children}

    {/* Unread badge */}
    {badge !== undefined && badge > 0 && (
      <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] bg-[#00A884] text-[#111B21] text-[10px] font-bold rounded-full flex items-center justify-center px-1">
        {badge > 99 ? '99+' : badge}
      </span>
    )}

    {/* Beta label */}
    {beta && (
      <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[8px] text-[#00A884] font-medium">
        BETA
      </span>
    )}
  </button>
);

// Icons
const ChatIcon: React.FC<{ isActive?: boolean }> = ({ isActive }) => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
    <path
      d="M19.005 3.175H4.674C3.642 3.175 3 3.789 3 4.821V21.02L6.544 17.477H19.005C20.037 17.477 21 16.863 21 15.831V4.821C21 3.789 20.037 3.175 19.005 3.175Z"
      fill={isActive ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.5"
    />
  </svg>
);

const StatusIcon: React.FC<{ isActive?: boolean }> = ({ isActive }) => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
    <circle
      cx="12"
      cy="12"
      r="9"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeDasharray={isActive ? "0" : "4 2"}
      fill={isActive ? 'currentColor' : 'none'}
    />
    {!isActive && <circle cx="12" cy="12" r="4" fill="currentColor" />}
  </svg>
);

const ChannelsIcon: React.FC<{ isActive?: boolean }> = ({ isActive }) => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
    <path
      d="M12 3L20 7.5V16.5L12 21L4 16.5V7.5L12 3Z"
      fill={isActive ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path d="M12 12L12 21" stroke={isActive ? '#1F2C34' : 'currentColor'} strokeWidth="1.5" />
    <path d="M12 12L20 7.5" stroke={isActive ? '#1F2C34' : 'currentColor'} strokeWidth="1.5" />
    <path d="M12 12L4 7.5" stroke={isActive ? '#1F2C34' : 'currentColor'} strokeWidth="1.5" />
  </svg>
);

const CommunitiesIcon: React.FC<{ isActive?: boolean }> = ({ isActive }) => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
    <circle cx="9" cy="7" r="3" fill={isActive ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" />
    <circle cx="15" cy="7" r="3" fill={isActive ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" />
    <path
      d="M3 18C3 15.2386 5.23858 13 8 13H10C12.7614 13 15 15.2386 15 18V19H3V18Z"
      fill={isActive ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.5"
    />
    <path
      d="M15 13H16C18.7614 13 21 15.2386 21 18V19H15"
      stroke="currentColor"
      strokeWidth="1.5"
      fill={isActive ? 'currentColor' : 'none'}
    />
  </svg>
);

const StarIcon: React.FC = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
    <path
      d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
);

const SettingsIcon: React.FC<{ isActive?: boolean }> = ({ isActive }) => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5" fill={isActive ? 'currentColor' : 'none'} />
    <path
      d="M12 1V3M12 21V23M23 12H21M3 12H1M20.07 3.93L18.66 5.34M5.34 18.66L3.93 20.07M20.07 20.07L18.66 18.66M5.34 5.34L3.93 3.93"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

const UserIcon: React.FC = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.5" />
    <path
      d="M4 20C4 16.6863 6.68629 14 10 14H14C17.3137 14 20 16.6863 20 20V21H4V20Z"
      stroke="currentColor"
      strokeWidth="1.5"
    />
  </svg>
);
