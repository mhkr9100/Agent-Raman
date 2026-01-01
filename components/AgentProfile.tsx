import React, { useState, useEffect } from 'react';
import { Agent } from '../types';
import { getProviderColor } from '../constants/theme';

interface AgentProfileProps {
  agent: Agent;
  onClose: () => void;
  onEdit?: (agent: Agent) => void;
  onDelete?: () => void;
  onUpdateSystemPrompt?: (agentId: string, systemPrompt: string) => void;
  messageCount?: number;
  creditsUsed?: number;
}

export const AgentProfile: React.FC<AgentProfileProps> = ({
  agent,
  onClose,
  onEdit,
  onDelete,
  onUpdateSystemPrompt,
  messageCount = 0,
  creditsUsed = 0
}) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState(agent.config.systemInstruction || '');
  const [isEditingPrompt, setIsEditingPrompt] = useState(false);

  useEffect(() => {
    setSystemPrompt(agent.config.systemInstruction || '');
  }, [agent.config.systemInstruction]);

  const handleSavePrompt = () => {
    onUpdateSystemPrompt?.(agent.id, systemPrompt);
    setIsEditingPrompt(false);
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
    <div className="h-full flex flex-col bg-[#0D1117]">
      {/* Header */}
      <div className="h-14 px-4 flex items-center gap-4 bg-[#161B22] flex-shrink-0 border-b border-[#30363D]">
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-[#30363D] transition-colors"
        >
          <svg className="w-5 h-5 text-[#8B949E]" viewBox="0 0 20 20" fill="none">
            <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
        <h2 className="text-[#F0F6FC] text-lg font-medium">Agent Info</h2>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Avatar & Name Section */}
        <div className="flex flex-col items-center py-8 bg-[#0D1117]">
          <div
            className="w-[160px] h-[160px] rounded-full flex items-center justify-center text-white text-5xl font-medium mb-4 transition-transform duration-300 hover:scale-105"
            style={{ backgroundColor: getProviderColor(agent.provider) }}
          >
            {getInitials(agent.name)}
          </div>
          <h3 className="text-[#F0F6FC] text-2xl font-semibold mb-2">{agent.name}</h3>
          <div className="flex items-center gap-3 text-sm">
            <div className="flex items-center gap-1.5 text-[#8B949E]">
              <CreditIcon />
              <span>{creditsUsed.toLocaleString()} credits used</span>
            </div>
          </div>
        </div>

        {/* Model Info Section */}
        <Section title="Model">
          <div className="px-4 py-3">
            <p className="text-[#F0F6FC] text-sm mb-1">{agent.model}</p>
            <p className="text-[#8B949E] text-xs capitalize">{agent.provider}</p>
          </div>
        </Section>

        {/* System Prompt Section - Editable */}
        <Section title="System Prompt">
          <div className="px-4 py-3">
            {isEditingPrompt ? (
              <div className="space-y-3">
                <textarea
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                  className="w-full h-32 bg-[#0D1117] text-[#F0F6FC] text-sm rounded-lg p-3 border border-[#30363D] focus:border-[#58A6FF] focus:outline-none resize-none transition-colors duration-200"
                  placeholder="Enter system instructions for this agent..."
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleSavePrompt}
                    className="flex-1 py-2 bg-[#58A6FF] text-white rounded-lg text-sm font-medium hover:bg-[#58A6FF]/90 transition-all duration-200 active:scale-[0.98]"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setSystemPrompt(agent.config.systemInstruction || '');
                      setIsEditingPrompt(false);
                    }}
                    className="flex-1 py-2 bg-[#21262D] text-[#F0F6FC] rounded-lg text-sm font-medium hover:bg-[#30363D] transition-all duration-200 active:scale-[0.98]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => setIsEditingPrompt(true)}
                className="cursor-pointer group"
              >
                <p className="text-[#F0F6FC] text-sm whitespace-pre-wrap group-hover:text-[#58A6FF] transition-colors duration-200">
                  {agent.config.systemInstruction || 'Click to add system instructions...'}
                </p>
                <p className="text-[#8B949E] text-xs mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  Click to edit
                </p>
              </div>
            )}
          </div>
        </Section>

        {/* Stats Section */}
        <Section title="Statistics">
          <ConfigItem label="Messages Exchanged" value={messageCount.toString()} />
          <ConfigItem
            label="Created"
            value={new Date(agent.createdAt).toLocaleDateString([], {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          />
        </Section>

        {/* Notifications Toggle */}
        <Section>
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="w-full px-4 py-3 flex items-center justify-between hover:bg-[#161B22] transition-colors"
          >
            <div className="flex items-center gap-4">
              <span className="text-[#8B949E]">
                <BellIcon muted={isMuted} />
              </span>
              <span className="text-[#F0F6FC]">
                {isMuted ? 'Unmute notifications' : 'Mute notifications'}
              </span>
            </div>
            <div className={`w-10 h-6 rounded-full transition-colors relative ${isMuted ? 'bg-[#30363D]' : 'bg-[#58A6FF]'}`}>
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${isMuted ? 'left-1' : 'left-5'}`} />
            </div>
          </button>
        </Section>

        {/* Actions */}
        <Section>
          {onEdit && (
            <ActionButton onClick={() => onEdit(agent)} icon={<EditIcon />}>
              Edit agent
            </ActionButton>
          )}
          <ActionButton onClick={() => {}} icon={<BookmarkIcon />}>
            Saved messages
          </ActionButton>
          <ActionButton onClick={() => {}} icon={<SearchIcon />}>
            Search in chat
          </ActionButton>
        </Section>

        {/* Danger Zone */}
        <Section>
          <ActionButton onClick={() => {}} icon={<ClearIcon />} danger>
            Clear chat
          </ActionButton>
          {onDelete && (
            <ActionButton onClick={() => setShowDeleteConfirm(true)} icon={<DeleteIcon />} danger>
              Delete agent
            </ActionButton>
          )}
        </Section>

        {/* Bottom Padding */}
        <div className="h-8" />
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-[#161B22] rounded-xl max-w-sm w-full p-6 border border-[#30363D]">
            <h3 className="text-[#F0F6FC] text-lg font-medium mb-2">Delete "{agent.name}"?</h3>
            <p className="text-[#8B949E] text-sm mb-6">
              This will permanently delete this AI agent and all its chat history. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2.5 rounded-lg bg-[#21262D] text-[#F0F6FC] hover:bg-[#30363D] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onDelete?.();
                  setShowDeleteConfirm(false);
                }}
                className="flex-1 py-2.5 rounded-lg bg-[#F85149] text-white hover:bg-[#F85149]/90 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Section Component
const Section: React.FC<{ title?: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="border-t border-[#21262D]">
    {title && (
      <div className="px-4 py-3">
        <h4 className="text-[#58A6FF] text-sm font-medium">{title}</h4>
      </div>
    )}
    {children}
  </div>
);

// Config Item
const ConfigItem: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="px-4 py-2 flex justify-between">
    <span className="text-[#8B949E] text-sm">{label}</span>
    <span className="text-[#F0F6FC] text-sm">{value}</span>
  </div>
);

// Action Button
const ActionButton: React.FC<{
  children: React.ReactNode;
  icon: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
}> = ({ children, icon, onClick, danger }) => (
  <button
    onClick={onClick}
    className={`w-full px-4 py-3 flex items-center gap-4 hover:bg-[#161B22] transition-colors
      ${danger ? 'text-[#F85149]' : 'text-[#F0F6FC]'}
    `}
  >
    <span className={danger ? 'text-[#F85149]' : 'text-[#8B949E]'}>{icon}</span>
    <span>{children}</span>
  </button>
);

// Icons
const BellIcon: React.FC<{ muted?: boolean }> = ({ muted }) => (
  <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
    <path
      d="M15 7A5 5 0 105 7C5 12 3 14 3 14H17C17 14 15 12 15 7Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M11.5 17C11.3 17.3 10.9 17.5 10.5 17.5C10.1 17.5 9.7 17.3 9.5 17"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    {muted && (
      <path d="M3 3L17 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    )}
  </svg>
);

const EditIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
    <path
      d="M14.5 2.5L17.5 5.5M15.5 1.5L10.5 6.5L9 11L13.5 9.5L18.5 4.5C18.5 4.5 19 2 15.5 1.5Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9 3H4C2.89543 3 2 3.89543 2 5V16C2 17.1046 2.89543 18 4 18H15C16.1046 18 17 17.1046 17 16V11"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

const BookmarkIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
    <path d="M5 3C5 2.44772 5.44772 2 6 2H14C14.5523 2 15 2.44772 15 3V17L10 14L5 17V3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

const SearchIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
    <path
      d="M17 17L13 13M15 9C15 12.3137 12.3137 15 9 15C5.68629 15 3 12.3137 3 9C3 5.68629 5.68629 3 9 3C12.3137 3 15 5.68629 15 9Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

const ClearIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
    <path
      d="M16 6L15 16C15 17.1 14.1 18 13 18H7C5.9 18 5 17.1 5 16L4 6"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path d="M8 9V15M12 9V15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path
      d="M3 6H17M13 6L12 3H8L7 6"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const DeleteIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
    <path
      d="M16 6L15 16C15 17.1 14.1 18 13 18H7C5.9 18 5 17.1 5 16L4 6"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path d="M8 9V15M12 9V15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path
      d="M3 6H17M13 6L12 3H8L7 6"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const CreditIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
    <path d="M8 4V8L10.5 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
