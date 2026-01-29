import React, { useState, useRef, useEffect } from 'react';
import { Agent, Group, GlobalTask } from '../types';
import { themeClasses } from '../constants/theme';
import AttachmentMenu from './AttachmentMenu';

interface MessageInputProps {
  onSend: (message: string) => void;
  onAddTask?: () => void;
  onArchive?: () => void;
  onCreateTask?: (task: Omit<GlobalTask, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => void;
  isLoading?: boolean;
  disabled?: boolean;
  placeholder?: string;
  mentionCandidates?: Agent[];
  agents?: Agent[];
  groups?: Group[];
  currentAgent?: Agent | null;
  currentGroup?: Group | null;
}

export const MessageInput: React.FC<MessageInputProps> = ({
  onSend,
  onAddTask,
  onArchive,
  onCreateTask,
  isLoading = false,
  disabled = false,
  placeholder = 'Type a message',
  mentionCandidates = [],
  agents = [],
  groups = [],
  currentAgent = null,
  currentGroup = null
}) => {
  const [message, setMessage] = useState('');
  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const [showMentions, setShowMentions] = useState(false);
  const [mentionFilter, setMentionFilter] = useState('');
  const [mentionIndex, setMentionIndex] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
        setShowPlusMenu(false);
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

  const handleAttachFile = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Handle file attachment logic here
      console.log('File selected:', file.name);
    }
  };

  const handleCreateTask = (task: Omit<GlobalTask, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => {
    if (onCreateTask) {
      onCreateTask(task);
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
          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileChange}
            className="hidden"
            accept="image/*,application/pdf,.doc,.docx,.txt"
          />

          {/* Action Menu Button */}
          <div className="flex items-center gap-1.5 mb-1 relative" ref={menuRef}>
            <button
              onClick={() => setShowPlusMenu(!showPlusMenu)}
              className={`p-2 rounded-xl ${themeClasses.hoverBgLight} transition-all duration-200 active-scale ${showPlusMenu ? 'text-cyan-400 bg-white/5' : themeClasses.textSecondary} hover:text-cyan-400`}
              title="Add action"
            >
              <PlusIcon className={`transition-transform duration-300 ${showPlusMenu ? 'rotate-45' : 'rotate-0'}`} />
            </button>

            {showPlusMenu && (
              <div className={`absolute bottom-full left-0 mb-3 ${themeClasses.bgTertiary} rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] z-50 py-2 border ${themeClasses.borderDefault} w-[220px] animate-in fade-in slide-in-from-bottom-4 duration-200 overflow-hidden`}>
                <div className="px-4 py-2 text-[10px] text-gray-500 uppercase tracking-widest font-bold">Actions</div>

                <PlusMenuItem
                  icon={<PaperclipIcon />}
                  label="Attach"
                  description="Images, files, docs"
                  onClick={() => {
                    handleAttachFile();
                    setShowPlusMenu(false);
                  }}
                />

                {onAddTask && (
                  <PlusMenuItem
                    icon={<TaskActionIcon />}
                    label="Task"
                    description="Deploy mission unit"
                    onClick={() => { onAddTask(); setShowPlusMenu(false); }}
                  />
                )}

                {onArchive && (
                  <PlusMenuItem
                    icon={<HistoryIcon />}
                    label="Chat Interval"
                    description="Archive context snapshot"
                    onClick={() => { onArchive(); setShowPlusMenu(false); }}
                  />
                )}
              </div>
            )}
          </div>

          <div className={`flex-1 ${themeClasses.bgSurface} rounded-xl px-4 py-2.5 flex items-center border ${themeClasses.borderDefault} focus-within:border-cyan-500/50 focus-within:ring-1 focus-within:ring-cyan-500/10 transition-all`}>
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
              ? `bg-cyan-500 text-black hover:bg-cyan-400 shadow-lg shadow-cyan-500/20`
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

const PlusMenuItem: React.FC<{
  icon: React.ReactNode;
  label: string;
  description: string;
  onClick: () => void;
}> = ({ icon, label, description, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full px-4 py-3 flex items-center gap-3 ${themeClasses.hoverBg} transition-all text-left group`}
  >
    <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center text-gray-400 group-hover:text-cyan-400 group-hover:bg-cyan-500/10 border border-white/5 transition-all">
      {icon}
    </div>
    <div>
      <div className={`${themeClasses.textPrimary} text-sm font-medium`}>{label}</div>
      <div className="text-[10px] text-gray-500">{description}</div>
    </div>
  </button>
);

const PlusIcon = ({ className = '' }) => (
  <svg className={`w-5 h-5 ${className}`} viewBox="0 0 24 24" fill="none">
    <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
<path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg >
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

const PaperclipIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const TaskActionIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const HistoryIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path d="M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default MessageInput;
