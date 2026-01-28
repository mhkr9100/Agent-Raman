import React, { useState, useRef, useEffect } from 'react';
import { Agent } from '../types';
import { themeClasses } from '../constants/theme';

interface MessageInputProps {
  onSend: (message: string) => void;
  onAddTask?: () => void;
  onArchive?: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  placeholder?: string;
  mentionCandidates?: Agent[];
}

export const MessageInput: React.FC<MessageInputProps> = ({
  onSend,
  onAddTask,
  onArchive,
  isLoading = false,
  disabled = false,
  placeholder = 'Type a message',
  mentionCandidates = []
}) => {
  const [message, setMessage] = useState('');
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showMentions, setShowMentions] = useState(false);
  const [mentionFilter, setMentionFilter] = useState('');
  const [mentionIndex, setMentionIndex] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const filteredMentions = mentionCandidates.filter(a =>
    a.name.toLowerCase().includes(mentionFilter.toLowerCase())
  );

  const hasText = message.trim().length > 0;

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  }, [message]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowAttachMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = () => {
    if (hasText && !isLoading && !disabled) {
      onSend(message.trim());
      setMessage('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setMessage(value);

    if (mentionCandidates.length > 0) {
      const cursorPos = e.target.selectionStart;
      const textBeforeCursor = value.substring(0, cursorPos);
      const lastAtSymbol = textBeforeCursor.lastIndexOf('@');

      if (lastAtSymbol !== -1) {
        const filter = textBeforeCursor.substring(lastAtSymbol + 1);
        if (!filter.includes(' ') && !filter.includes('\n')) {
          setMentionFilter(filter);
          setShowMentions(true);
          setMentionIndex(0);
          return;
        }
      }
    }
    setShowMentions(false);
  };

  const insertMention = (agent: Agent) => {
    const cursorPos = textareaRef.current?.selectionStart || message.length;
    const textBeforeCursor = message.substring(0, cursorPos);
    const lastAtSymbol = textBeforeCursor.lastIndexOf('@');
    const textAfterCursor = message.substring(cursorPos);

    const newMessage = message.substring(0, lastAtSymbol) + '@' + agent.name + ' ' + textAfterCursor;
    setMessage(newMessage);
    setShowMentions(false);

    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        const newPos = lastAtSymbol + agent.name.length + 2;
        textareaRef.current.setSelectionRange(newPos, newPos);
      }
    }, 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (showMentions && filteredMentions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setMentionIndex(prev => (prev + 1) % filteredMentions.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setMentionIndex(prev => (prev - 1 + filteredMentions.length) % filteredMentions.length);
        return;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        insertMention(filteredMentions[mentionIndex]);
        return;
      }
      if (e.key === 'Escape') {
        setShowMentions(false);
        return;
      }
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="absolute bottom-6 left-0 right-0 max-w-3xl mx-auto px-4 z-20">
      <div className={`studio-input px-2 py-2 relative shadow-2xl`}>
        {showMentions && filteredMentions.length > 0 && (
          <div className={`absolute bottom-full left-4 mb-2 w-64 ${themeClasses.bgTertiary} rounded-xl border ${themeClasses.borderDefault} shadow-2xl overflow-hidden z-50 animate-scale-in`}>
            <div className={`px-3 py-2 text-xs ${themeClasses.textSecondary} border-b ${themeClasses.borderDefault} ${themeClasses.bgSecondary}`}>
              Mention an agent
            </div>
            <div className="max-h-48 overflow-y-auto">
              {filteredMentions.map((agent, i) => (
                <button
                  key={agent.id}
                  onClick={() => insertMention(agent)}
                  className={`w-full px-3 py-2.5 text-left transition-colors flex items-center gap-3 ${i === mentionIndex
                    ? `${themeClasses.activeBg} ${themeClasses.accentPrimary}`
                    : `${themeClasses.hoverBg} ${themeClasses.textPrimary}`
                    }`}
                >
                  <span className="text-lg">{agent.icon || '🤖'}</span>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">{agent.name}</span>
                    <span className={`text-[10px] ${themeClasses.textSecondary}`}>{agent.model}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-end gap-2">
          {/* Action Buttons */}
          <div className="flex items-center gap-1.5 mb-1">
            {onAddTask && (
              <button
                onClick={onAddTask}
                className={`p-2 rounded-xl ${themeClasses.hoverBgLight} transition-all duration-200 active-scale ${themeClasses.textSecondary} hover:text-amber-400`}
                title="Create Task"
              >
                <TaskActionIcon />
              </button>
            )}

            <button
              onClick={onArchive || (() => setShowAttachMenu(!showAttachMenu))}
              className={`p-2 rounded-xl ${themeClasses.hoverBgLight} transition-all duration-200 active-scale ${themeClasses.textSecondary} hover:text-cyan-400`}
              title={onArchive ? "Save Interval (+)" : "Attach"}
            >
              <PlusIcon />
            </button>

            {!onArchive && showAttachMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowAttachMenu(false)} />
                <div className={`absolute bottom-full left-0 mb-2 ${themeClasses.bgTertiary} rounded-xl shadow-2xl z-50 py-2 border ${themeClasses.borderDefault} w-[180px] animate-scale-in`}>
                  <AttachMenuItem icon={<DocumentIcon />} color="#58A6FF" onClick={() => setShowAttachMenu(false)}>
                    Document
                  </AttachMenuItem>
                  <AttachMenuItem icon={<PhotoIcon />} color="#7C3AED" onClick={() => setShowAttachMenu(false)}>
                    Photos
                  </AttachMenuItem>
                </div>
              </>
            )}
          </div>

          <div className={`flex-1 ${themeClasses.bgSurface} rounded-xl px-4 py-2.5 flex items-center border ${themeClasses.borderDefault} focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500/30 transition-all`}>
            <textarea
              ref={textareaRef}
              value={message}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              disabled={disabled || isLoading}
              rows={1}
              className={`flex-1 bg-transparent ${themeClasses.textPrimary} text-[15px] placeholder-gray-500 outline-none resize-none max-h-[150px] leading-5`}
            />
          </div>

          <button
            onClick={hasText ? handleSubmit : undefined}
            disabled={isLoading || disabled}
            className={`p-2.5 rounded-xl transition-all duration-200 active-scale ${hasText
              ? `${themeClasses.buttonPrimary} text-white hover:opacity-90 shadow-lg shadow-blue-500/25`
              : `${themeClasses.textSecondary} ${themeClasses.hoverBgLight} hover:${themeClasses.textPrimary}`
              }
          disabled:opacity-50 disabled:cursor-not-allowed`}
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
    </div>
  );
};

const AttachMenuItem: React.FC<{
  icon: React.ReactNode;
  color: string;
  children: React.ReactNode;
  onClick: () => void;
}> = ({ icon, color, children, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full px-4 py-2.5 flex items-center gap-3 ${themeClasses.hoverBg} transition-colors text-left`}
  >
    <span
      className="w-10 h-10 rounded-xl flex items-center justify-center"
      style={{ backgroundColor: color }}
    >
      {icon}
    </span>
    <span className={`${themeClasses.textPrimary} text-sm`}>{children}</span>
  </button>
);

const PlusIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
    <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const SendIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M2.01 21L23 12L2.01 3L2 10L17 12L2 14L2.01 21Z" />
  </svg>
);

const MicIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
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

const TaskActionIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default MessageInput;
