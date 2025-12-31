import React from 'react';

interface ChatListItemProps {
  id: string;
  type: 'agent' | 'group';
  name: string;
  avatar?: string;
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
      return <span className="text-[#00A884]">typing...</span>;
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

  return (
    <button
      onClick={onClick}
      className={`
        w-full flex items-center gap-3 px-3 py-3 transition-colors text-left
        ${isActive ? 'bg-[#2A3942]' : 'hover:bg-[#202C33]'}
      `}
    >
      {/* Avatar */}
      <div className="relative flex-shrink-0">
        {avatar ? (
          <img
            src={avatar}
            alt={name}
            className="w-[50px] h-[50px] rounded-full object-cover"
          />
        ) : (
          <div className={`
            w-[50px] h-[50px] rounded-full flex items-center justify-center text-lg font-medium
            ${type === 'group' ? 'bg-[#00A884] text-white' : 'bg-[#6B7C85] text-white'}
          `}>
            {type === 'group' ? <GroupIcon /> : getInitials(name)}
          </div>
        )}
        {/* Online indicator */}
        {isOnline && (
          <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-[#25D366] rounded-full border-2 border-[#111B21]" />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 border-b border-[#222D34] py-1">
        <div className="flex items-center justify-between mb-0.5">
          {/* Name */}
          <h3 className="text-[#E9EDEF] font-medium text-[17px] truncate pr-2">
            {name}
          </h3>
          {/* Timestamp */}
          <span className={`
            text-xs flex-shrink-0
            ${unreadCount > 0 ? 'text-[#00A884]' : 'text-[#8696A0]'}
          `}>
            {lastMessage?.timestamp || ''}
          </span>
        </div>

        <div className="flex items-center justify-between">
          {/* Message Preview */}
          <p className="text-[#8696A0] text-sm truncate pr-2 flex items-center">
            {getMessagePreview()}
          </p>

          {/* Badges */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {isMuted && <MuteIcon />}
            {isPinned && <PinIcon />}
            {unreadCount > 0 && (
              <span className="min-w-[20px] h-5 bg-[#00A884] text-[#111B21] text-xs font-bold rounded-full flex items-center justify-center px-1.5">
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
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 12.75C13.63 12.75 15.07 13.14 16.24 13.65C17.32 14.13 18 15.21 18 16.38V17C18 17.55 17.55 18 17 18H7C6.45 18 6 17.55 6 17V16.39C6 15.21 6.68 14.13 7.76 13.66C8.93 13.14 10.37 12.75 12 12.75ZM4 13C5.1 13 6 12.1 6 11C6 9.9 5.1 9 4 9C2.9 9 2 9.9 2 11C2 12.1 2.9 13 4 13ZM5.13 14.1C4.76 14.04 4.39 14 4 14C3.01 14 2.07 14.21 1.22 14.58C0.48 14.9 0 15.62 0 16.43V17C0 17.55 0.45 18 1 18H4.5V16.39C4.5 15.56 4.73 14.78 5.13 14.1ZM20 13C21.1 13 22 12.1 22 11C22 9.9 21.1 9 20 9C18.9 9 18 9.9 18 11C18 12.1 18.9 13 20 13ZM24 16.43C24 15.62 23.52 14.9 22.78 14.58C21.93 14.21 20.99 14 20 14C19.61 14 19.24 14.04 18.87 14.1C19.27 14.78 19.5 15.56 19.5 16.39V18H23C23.55 18 24 17.55 24 17V16.43ZM12 6C13.66 6 15 7.34 15 9C15 10.66 13.66 12 12 12C10.34 12 9 10.66 9 9C9 7.34 10.34 6 12 6Z" />
  </svg>
);

const MuteIcon = () => (
  <svg className="w-4 h-4 text-[#8696A0]" viewBox="0 0 24 24" fill="none">
    <path
      d="M16.5 12C16.5 14.21 14.71 16 12.5 16V18L8.5 14H4.5V10H8.5L12.5 6V8C14.71 8 16.5 9.79 16.5 12Z"
      stroke="currentColor"
      strokeWidth="1.5"
    />
    <path d="M3 21L21 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const PinIcon = () => (
  <svg className="w-4 h-4 text-[#8696A0]" viewBox="0 0 24 24" fill="currentColor">
    <path d="M16 12V4H17V2H7V4H8V12L6 14V16H11.2V22H12.8V16H18V14L16 12Z" />
  </svg>
);

const PhotoIcon = () => (
  <svg className="w-4 h-4 text-[#8696A0]" viewBox="0 0 24 24" fill="currentColor">
    <path d="M21 19V5C21 3.9 20.1 3 19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19ZM8.5 13.5L11 16.51L14.5 12L19 18H5L8.5 13.5Z" />
  </svg>
);

const VideoIcon = () => (
  <svg className="w-4 h-4 text-[#8696A0]" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17 10.5V7C17 6.45 16.55 6 16 6H4C3.45 6 3 6.45 3 7V17C3 17.55 3.45 18 4 18H16C16.55 18 17 17.55 17 17V13.5L21 17.5V6.5L17 10.5Z" />
  </svg>
);

const VoiceIcon = () => (
  <svg className="w-4 h-4 text-[#8696A0]" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 14C13.66 14 14.99 12.66 14.99 11L15 5C15 3.34 13.66 2 12 2C10.34 2 9 3.34 9 5V11C9 12.66 10.34 14 12 14ZM17.3 11C17.3 14 14.76 16.1 12 16.1C9.24 16.1 6.7 14 6.7 11H5C5 14.41 7.72 17.23 11 17.72V21H13V17.72C16.28 17.23 19 14.41 19 11H17.3Z" />
  </svg>
);

const DocumentIcon = () => (
  <svg className="w-4 h-4 text-[#8696A0]" viewBox="0 0 24 24" fill="currentColor">
    <path d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V8L14 2ZM16 18H8V16H16V18ZM16 14H8V12H16V14ZM13 9V3.5L18.5 9H13Z" />
  </svg>
);
