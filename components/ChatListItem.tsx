import React from 'react';
import { getProviderColor, themeClasses } from '../constants/theme';

interface ChatListItemProps {
  id: string;
  type: 'agent' | 'group';
  name: string;
  avatar?: string;
  provider?: string;
  lastMessage?: {
    text: string;
    sender?: string;
    timestamp: string;
    type: 'text' | 'photo' | 'video' | 'voice' | 'document';
  };
  unreadCount: number;
  isMuted: boolean;
  isPinned: boolean;
  isOnline?: boolean;
  isActive: boolean;
  isTyping?: boolean;
  onClick: () => void;
}

export const ChatListItem: React.FC<ChatListItemProps> = ({
  type,
  name,
  avatar,
  provider,
  lastMessage,
  unreadCount,
  isMuted,
  isPinned,
  isOnline,
  isActive,
  isTyping,
  onClick
}) => {
  const getMessagePreview = () => {
    if (isTyping) {
      return <span className={themeClasses.accentPrimary}>typing...</span>;
    }
    if (!lastMessage) return 'No messages yet';

    let prefix = '';
    let icon = null;

    if (lastMessage.sender) {
      prefix = `${lastMessage.sender}: `;
    }

    switch (lastMessage.type) {
      case 'photo':
        icon = <PhotoIcon />;
        break;
      case 'video':
        icon = <VideoIcon />;
        break;
      case 'voice':
        icon = <VoiceIcon />;
        break;
      case 'document':
        icon = <DocumentIcon />;
        break;
    }

    return (
      <>
        {prefix}
        {icon && <span className="inline-flex items-center mr-1">{icon}</span>}
        {lastMessage.text}
      </>
    );
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const avatarColor = provider ? getProviderColor(provider) : (type === 'group' ? '#7C3AED' : '#58A6FF');

  return (
    <button
      onClick={onClick}
      className={`
        w-full flex items-center gap-3 px-3 py-3 transition-colors text-left
        ${isActive ? themeClasses.bgSurface : themeClasses.hoverBg}
      `}
    >
      {/* Avatar */}
      <div className="relative flex-shrink-0">
        {avatar ? (
          <img
            src={avatar}
            alt={name}
            className="w-[48px] h-[48px] rounded-full object-cover"
          />
        ) : (
          <div
            className="w-[48px] h-[48px] rounded-full flex items-center justify-center text-white font-medium"
            style={{ backgroundColor: avatarColor }}
          >
            {type === 'group' ? <GroupIcon /> : getInitials(name)}
          </div>
        )}
        {/* Online indicator */}
        {isOnline && (
          <div className={`absolute bottom-0 right-0 w-3 h-3 ${themeClasses.bgAccentSuccess} rounded-full border-2 ${themeClasses.bgPrimary}`} />
        )}
      </div>

      {/* Content */}
      <div className={`flex-1 min-w-0 border-b ${themeClasses.borderSubtle} py-1`}>
        <div className="flex items-center justify-between mb-0.5">
          {/* Name */}
          <h3 className={`${themeClasses.textPrimary} font-medium text-[15px] truncate pr-2`}>
            {name}
          </h3>
          {/* Timestamp */}
          <span className={`
            text-xs flex-shrink-0
            ${unreadCount > 0 ? themeClasses.accentPrimary : themeClasses.textSecondary}
          `}>
            {lastMessage?.timestamp || ''}
          </span>
        </div>

        <div className="flex items-center justify-between">
          {/* Message Preview */}
          <p className={`${themeClasses.textSecondary} text-sm truncate pr-2 flex items-center`}>
            {getMessagePreview()}
          </p>

          {/* Badges */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {isMuted && <MuteIcon />}
            {isPinned && <PinIcon />}
            {unreadCount > 0 && (
              <span className={`min-w-[20px] h-5 ${themeClasses.bgAccentPrimary} ${themeClasses.textInverse} text-xs font-bold rounded-full flex items-center justify-center px-1.5`}>
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  );
};

// Icons
const GroupIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
    <circle cx="9" cy="7" r="3" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="15" cy="7" r="3" stroke="currentColor" strokeWidth="1.5" />
    <path d="M4 18C4 15.2386 6.23858 13 9 13H15C17.7614 13 20 15.2386 20 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const MuteIcon = () => (
  <svg className={`w-4 h-4 ${themeClasses.textSecondary}`} viewBox="0 0 20 20" fill="none">
    <path d="M14 8.5C14 10.5 12.5 12 10.5 12V14L7 10.5H4V7.5H7L10.5 4V6C12.5 6 14 7.5 14 8.5Z" stroke="currentColor" strokeWidth="1.5" />
    <path d="M3 17L17 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const PinIcon = () => (
  <svg className={`w-4 h-4 ${themeClasses.textSecondary}`} viewBox="0 0 20 20" fill="none">
    <path d="M10 2V11M10 11L7 8M10 11L13 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M5 14H15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M10 14V18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const PhotoIcon = () => (
  <svg className={`w-4 h-4 ${themeClasses.textSecondary}`} viewBox="0 0 20 20" fill="none">
    <rect x="2" y="3" width="16" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="7" cy="8" r="2" stroke="currentColor" strokeWidth="1.5" />
    <path d="M2 14L6 10L9 13L13 9L18 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const VideoIcon = () => (
  <svg className={`w-4 h-4 ${themeClasses.textSecondary}`} viewBox="0 0 20 20" fill="none">
    <rect x="2" y="4" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <path d="M14 8L18 5V15L14 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const VoiceIcon = () => (
  <svg className={`w-4 h-4 ${themeClasses.textSecondary}`} viewBox="0 0 20 20" fill="none">
    <rect x="7" y="2" width="6" height="10" rx="3" stroke="currentColor" strokeWidth="1.5" />
    <path d="M4 9C4 12.3137 6.68629 15 10 15C13.3137 15 16 12.3137 16 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M10 15V18M7 18H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const DocumentIcon = () => (
  <svg className={`w-4 h-4 ${themeClasses.textSecondary}`} viewBox="0 0 20 20" fill="none">
    <path d="M4 4C4 2.89543 4.89543 2 6 2H11L16 7V16C16 17.1046 15.1046 18 14 18H6C4.89543 18 4 17.1046 4 16V4Z" stroke="currentColor" strokeWidth="1.5" />
    <path d="M11 2V7H16" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M7 11H13M7 14H10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);
