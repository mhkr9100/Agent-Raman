import React, { useState, useRef, useEffect } from 'react';

interface MessageInputProps {
  onSend: (message: string) => void;
  isLoading?: boolean;
  disabled?: boolean;
  placeholder?: string;
}

export const MessageInput: React.FC<MessageInputProps> = ({
  onSend,
  isLoading = false,
  disabled = false,
  placeholder = 'Type a message'
}) => {
  const [message, setMessage] = useState('');
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const hasText = message.trim().length > 0;

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  }, [message]);

  const handleSubmit = () => {
    if (hasText && !isLoading && !disabled) {
      onSend(message.trim());
      setMessage('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const commonEmojis = ['😀', '😂', '😊', '🥰', '😎', '🤔', '👍', '👋', '🙏', '❤️', '🔥', '🎉'];

  return (
    <div className="bg-[#202C33] px-4 py-2 border-t border-[#2A3942]">
      <div className="flex items-end gap-2">
        {/* Attachment Button */}
        <div className="relative">
          <button
            onClick={() => setShowAttachMenu(!showAttachMenu)}
            className="p-2.5 rounded-full hover:bg-[#374248] transition-colors text-[#8696A0] hover:text-[#E9EDEF]"
            title="Attach"
          >
            <PlusIcon />
          </button>

          {/* Attachment Menu */}
          {showAttachMenu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowAttachMenu(false)} />
              <div className="absolute bottom-full left-0 mb-2 bg-[#233138] rounded-xl shadow-xl z-50 py-3 border border-[#3B4A54] w-[200px]">
                <AttachMenuItem icon={<DocumentIcon />} color="#7F66FF" onClick={() => setShowAttachMenu(false)}>
                  Document
                </AttachMenuItem>
                <AttachMenuItem icon={<PhotoIcon />} color="#007BFC" onClick={() => setShowAttachMenu(false)}>
                  Photos & Videos
                </AttachMenuItem>
                <AttachMenuItem icon={<CameraIcon />} color="#FF2E74" onClick={() => setShowAttachMenu(false)}>
                  Camera
                </AttachMenuItem>
                <AttachMenuItem icon={<ContactIcon />} color="#009DE2" onClick={() => setShowAttachMenu(false)}>
                  Contact
                </AttachMenuItem>
                <AttachMenuItem icon={<PollIcon />} color="#FFBC38" onClick={() => setShowAttachMenu(false)}>
                  Poll
                </AttachMenuItem>
              </div>
            </>
          )}
        </div>

        {/* Emoji Button */}
        <div className="relative">
          <button
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="p-2.5 rounded-full hover:bg-[#374248] transition-colors text-[#8696A0] hover:text-[#E9EDEF]"
            title="Emoji"
          >
            <EmojiIcon />
          </button>

          {/* Simple Emoji Picker */}
          {showEmojiPicker && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowEmojiPicker(false)} />
              <div className="absolute bottom-full left-0 mb-2 bg-[#233138] rounded-xl shadow-xl z-50 p-3 border border-[#3B4A54]">
                <div className="grid grid-cols-6 gap-1">
                  {commonEmojis.map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => {
                        setMessage(prev => prev + emoji);
                        setShowEmojiPicker(false);
                        textareaRef.current?.focus();
                      }}
                      className="w-9 h-9 flex items-center justify-center text-xl hover:bg-[#3B4A54] rounded transition-colors"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Input Field */}
        <div className="flex-1 bg-[#2A3942] rounded-lg px-4 py-2 flex items-center">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled || isLoading}
            rows={1}
            className="flex-1 bg-transparent text-[#E9EDEF] text-[15px] placeholder-[#8696A0] outline-none resize-none max-h-[150px] leading-5"
          />
        </div>

        {/* Send / Voice Button */}
        <button
          onClick={hasText ? handleSubmit : undefined}
          disabled={isLoading || disabled}
          className={`
            p-2.5 rounded-full transition-all
            ${hasText
              ? 'bg-[#00A884] text-white hover:bg-[#00A884]/90'
              : 'text-[#8696A0] hover:bg-[#374248] hover:text-[#E9EDEF]'
            }
            disabled:opacity-50 disabled:cursor-not-allowed
          `}
          title={hasText ? 'Send message' : 'Voice message'}
        >
          {isLoading ? (
            <LoadingIcon />
          ) : hasText ? (
            <SendIcon />
          ) : (
            <MicIcon />
          )}
        </button>
      </div>
    </div>
  );
};

// Attachment Menu Item
const AttachMenuItem: React.FC<{
  icon: React.ReactNode;
  color: string;
  children: React.ReactNode;
  onClick: () => void;
}> = ({ icon, color, children, onClick }) => (
  <button
    onClick={onClick}
    className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-[#3B4A54] transition-colors text-left"
  >
    <span
      className="w-10 h-10 rounded-full flex items-center justify-center"
      style={{ backgroundColor: color }}
    >
      {icon}
    </span>
    <span className="text-[#E9EDEF] text-sm">{children}</span>
  </button>
);

// Icons
const PlusIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
    <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const EmojiIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="8" cy="10" r="1.5" fill="currentColor" />
    <circle cx="16" cy="10" r="1.5" fill="currentColor" />
    <path d="M8 15C9 16.5 11 17 12 17C13 17 15 16.5 16 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const SendIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
    <path d="M2.01 21L23 12L2.01 3L2 10L17 12L2 14L2.01 21Z" />
  </svg>
);

const MicIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
    <rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" strokeWidth="1.5" />
    <path d="M5 11C5 14.866 8.13401 18 12 18C15.866 18 19 14.866 19 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="12" y1="18" x2="12" y2="22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="8" y1="22" x2="16" y2="22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const LoadingIcon = () => (
  <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeOpacity="0.25" />
    <path
      d="M12 2C6.47715 2 2 6.47715 2 12C2 14.5261 2.89543 16.8359 4.40294 18.6034"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const DocumentIcon = () => (
  <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
    <path d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V8L14 2ZM16 18H8V16H16V18ZM16 14H8V12H16V14ZM13 9V3.5L18.5 9H13Z" />
  </svg>
);

const PhotoIcon = () => (
  <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
    <path d="M21 19V5C21 3.9 20.1 3 19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19ZM8.5 13.5L11 16.51L14.5 12L19 18H5L8.5 13.5Z" />
  </svg>
);

const CameraIcon = () => (
  <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
    <circle cx="12" cy="12" r="3.2" />
    <path d="M9 2L7.17 4H4C2.9 4 2 4.9 2 6V18C2 19.1 2.9 20 4 20H20C21.1 20 22 19.1 22 18V6C22 4.9 21.1 4 20 4H16.83L15 2H9ZM12 17C9.24 17 7 14.76 7 12C7 9.24 9.24 7 12 7C14.76 7 17 9.24 17 12C17 14.76 14.76 17 12 17Z" />
  </svg>
);

const ContactIcon = () => (
  <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 12C14.21 12 16 10.21 16 8C16 5.79 14.21 4 12 4C9.79 4 8 5.79 8 8C8 10.21 9.79 12 12 12ZM12 14C9.33 14 4 15.34 4 18V20H20V18C20 15.34 14.67 14 12 14Z" />
  </svg>
);

const PollIcon = () => (
  <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
    <path d="M19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3ZM9 17H7V10H9V17ZM13 17H11V7H13V17ZM17 17H15V13H17V17Z" />
  </svg>
);
