
import React, { useState, useRef, useEffect } from 'react';
import { PaperClipIcon } from './icons/PaperClipIcon';
import { XMarkIcon } from './icons/XMarkIcon';
import { LoadingSpinner } from './LoadingSpinner';
import { Agent, Group, GlobalTask } from '../types';
import AttachmentMenu from './AttachmentMenu';

interface InputBarProps {
  // Support both prop patterns for compatibility
  onSubmit?: (prompt: string, file?: { data: string, mimeType: string } | null) => void;
  onSend?: (prompt: string) => void;
  onCreateTask?: (task: Omit<GlobalTask, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => void;
  isLoading?: boolean;
  disabled?: boolean;
  mentionCandidates?: Agent[];
  placeholder?: string;
  agents?: Agent[];
  groups?: Group[];
  currentAgent?: Agent | null;
  currentGroup?: Group | null;
}

export const InputBar: React.FC<InputBarProps> = ({
  onSubmit,
  onSend,
  onCreateTask,
  isLoading = false,
  disabled = false,
  mentionCandidates = [],
  placeholder = "Type a message...",
  agents = [],
  groups = [],
  currentAgent = null,
  currentGroup = null
}) => {
  // Support both prop patterns
  const loading = isLoading || disabled;

  const [prompt, setPrompt] = useState('');
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [fileData, setFileData] = useState<{ data: string; mimeType: string } | null>(null);
  const [showAttachMenu, setShowAttachMenu] = useState(false);

  const [showMentions, setShowMentions] = useState(false);
  const [mentionFilter, setMentionFilter] = useState('');
  const [selectedMentionIndex, setSelectedMentionIndex] = useState(0);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const attachButtonRef = useRef<HTMLButtonElement>(null);

  const filteredCandidates = mentionCandidates.filter(c =>
    c.name.toLowerCase().includes(mentionFilter.toLowerCase())
  );

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (prompt.trim() || fileData) {
      // Call whichever handler is provided
      if (onSend) {
        onSend(prompt);
      } else if (onSubmit) {
        onSubmit(prompt, fileData);
      }
      setPrompt('');
      setFileData(null);
      setFilePreview(null);
      if(fileInputRef.current) fileInputRef.current.value = '';
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
      setShowMentions(false);
    }
  };

  const handleAttachFile = () => {
    fileInputRef.current?.click();
  };

  const handleCreateTask = (task: Omit<GlobalTask, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => {
    if (onCreateTask) {
      onCreateTask(task);
    }
  };

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
    }
  }, [prompt]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (showMentions && filteredCandidates.length > 0) {
        if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedMentionIndex(prev => (prev > 0 ? prev - 1 : filteredCandidates.length - 1));
            return;
        }
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedMentionIndex(prev => (prev < filteredCandidates.length - 1 ? prev + 1 : 0));
            return;
        }
        if (e.key === 'Enter' || e.key === 'Tab') {
            e.preventDefault();
            selectMention(filteredCandidates[selectedMentionIndex]);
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

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const newVal = e.target.value;
      setPrompt(newVal);

      const cursor = e.target.selectionStart;
      const textUpToCursor = newVal.slice(0, cursor);
      const lastAt = textUpToCursor.lastIndexOf('@');

      if (lastAt !== -1) {
          const query = textUpToCursor.slice(lastAt + 1);
          if (!query.includes('\n')) {
              setMentionFilter(query);
              setShowMentions(true);
              setSelectedMentionIndex(0);
          } else {
              setShowMentions(false);
          }
      } else {
          setShowMentions(false);
      }
  };

  const selectMention = (agent: Agent) => {
      if (!textareaRef.current) return;
      const cursor = textareaRef.current.selectionStart;
      const textUpToCursor = prompt.slice(0, cursor);
      const lastAt = textUpToCursor.lastIndexOf('@');
      const beforeAt = prompt.slice(0, lastAt);
      const afterCursor = prompt.slice(cursor);
      const newText = `${beforeAt}@${agent.name} ${afterCursor}`;
      setPrompt(newText);
      setShowMentions(false);
      setTimeout(() => {
          if (textareaRef.current) {
              textareaRef.current.focus();
              const newCursorPos = lastAt + 1 + agent.name.length + 1;
              textareaRef.current.setSelectionRange(newCursorPos, newCursorPos);
          }
      }, 0);
  };

  return (
    <div className="w-full p-3 bg-transparent relative">
      <div className="mx-auto relative">

        {showMentions && filteredCandidates.length > 0 && (
            <div className="absolute bottom-full left-0 mb-2 w-64 bg-[#0a0a0a] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50">
                <div className="p-2 text-xs text-gray-400 border-b border-white/5 font-medium bg-[#050505]">
                    Mention Agent
                </div>
                <ul className="max-h-48 overflow-y-auto">
                    {filteredCandidates.map((agent, idx) => (
                        <li
                            key={agent.id}
                            onClick={() => selectMention(agent)}
                            className={`flex items-center gap-2 p-2 cursor-pointer transition ${idx === selectedMentionIndex ? 'bg-cyan-400/10 text-cyan-400' : 'hover:bg-[#111111] text-white'}`}
                        >
                            <span className="text-lg">{agent.icon}</span>
                            <div className="flex flex-col">
                                <span className="text-sm font-medium">{agent.name}</span>
                                <span className="text-[10px] text-gray-500">{agent.role}</span>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        )}

        {filePreview && (
            <div className='relative w-16 h-16 rounded-lg overflow-hidden border border-white/10 mb-2 ml-1'>
                <img src={filePreview} alt="attachment preview" className='w-full h-full object-cover' />
                <button
                    onClick={() => { setFilePreview(null); setFileData(null); }}
                    className='absolute top-0.5 right-0.5 bg-black/80 rounded-full p-0.5 text-white hover:bg-black'
                >
                    <XMarkIcon />
                </button>
            </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="w-full flex items-center gap-2 bg-[#0a0a0a] p-3 rounded-2xl border border-white/10 focus-within:border-cyan-400/50 focus-within:shadow-[0_0_20px_rgba(34,211,238,0.15)] transition-all duration-300"
        >
            <input
                type="file"
                ref={fileInputRef}
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                            setFilePreview(reader.result as string);
                            setFileData({ data: reader.result as string, mimeType: file.type });
                        };
                        reader.readAsDataURL(file);
                    }
                }}
                accept="image/*,application/pdf,.doc,.docx,.txt"
                className="hidden"
            />

            <div className="relative">
                <button
                    ref={attachButtonRef}
                    type="button"
                    onClick={() => setShowAttachMenu(!showAttachMenu)}
                    className="p-2 text-gray-500 hover:text-white hover:bg-white/5 rounded-lg transition-colors flex-shrink-0 self-end"
                    disabled={loading}
                >
                    <PlusIcon />
                </button>

                <AttachmentMenu
                    isOpen={showAttachMenu}
                    onClose={() => setShowAttachMenu(false)}
                    onAttachFile={handleAttachFile}
                    onCreateTask={handleCreateTask}
                    agents={agents}
                    groups={groups}
                    currentAgent={currentAgent}
                    currentGroup={currentGroup}
                />
            </div>

            <textarea
                ref={textareaRef}
                value={prompt}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                className="flex-1 bg-transparent text-sm text-white placeholder-gray-500 focus:outline-none max-h-[120px] overflow-y-auto py-2 resize-none"
                rows={1}
                disabled={loading}
            />

            <button
                type="submit"
                disabled={loading || (!prompt.trim() && !fileData)}
                className={`p-2 rounded-xl transition-all duration-200 flex-shrink-0 self-end ${
                    (prompt.trim() || fileData) && !loading
                    ? 'bg-cyan-400 text-black hover:bg-cyan-300 shadow-lg'
                    : 'bg-transparent text-gray-600 cursor-not-allowed'
                }`}
            >
                {loading ? (
                  <LoadingSpinner width={24} height={12} />
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                    <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
                  </svg>
                )}
            </button>
        </form>
      </div>
    </div>
  );
};

const PlusIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
    <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
