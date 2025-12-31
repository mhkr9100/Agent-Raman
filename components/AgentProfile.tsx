import React, { useState } from 'react';
import { Agent } from '../types';

interface AgentProfileProps {
  agent: Agent;
  onClose: () => void;
  onEdit?: (agent: Agent) => void;
  onDelete?: () => void;
  messageCount?: number;
}

export const AgentProfile: React.FC<AgentProfileProps> = ({
  agent,
  onClose,
  onEdit,
  onDelete,
  messageCount = 0
}) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getProviderColor = (provider: string) => {
    const colors: Record<string, string> = {
      'anthropic': '#D97706',
      'amazon': '#F59E0B',
      'meta': '#3B82F6',
      'mistral': '#8B5CF6',
      'ai21': '#10B981',
      'cohere': '#EF4444',
    };
    return colors[provider.toLowerCase()] || '#00A884';
  };

  return (
    <div className="h-full flex flex-col bg-[#111B21]">
      {/* Header */}
      <div className="h-14 px-4 flex items-center gap-4 bg-[#202C33] flex-shrink-0">
        <button
          onClick={onClose}
          className="p-1 rounded-full hover:bg-[#374248] transition-colors"
        >
          <svg className="w-6 h-6 text-[#AEBAC1]" viewBox="0 0 24 24" fill="none">
            <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
        <h2 className="text-[#E9EDEF] text-lg font-medium">Agent info</h2>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Avatar & Name Section */}
        <div className="flex flex-col items-center py-8 bg-[#111B21]">
          <div
            className="w-[200px] h-[200px] rounded-full flex items-center justify-center text-white text-5xl font-medium mb-4"
            style={{ backgroundColor: getProviderColor(agent.provider) }}
          >
            {getInitials(agent.name)}
          </div>
          <h3 className="text-[#E9EDEF] text-2xl font-medium mb-1">{agent.name}</h3>
          <p className="text-[#8696A0] text-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#25D366]" />
            AI Agent - Always Online
          </p>
        </div>

        {/* Model Info Section */}
        <Section title="Model">
          <div className="px-4 py-3">
            <p className="text-[#E9EDEF] text-sm mb-1">{agent.model}</p>
            <p className="text-[#8696A0] text-xs capitalize">{agent.provider}</p>
          </div>
        </Section>

        {/* About/System Prompt Section */}
        <Section title="System Prompt">
          <div className="px-4 py-3">
            <p className="text-[#E9EDEF] text-sm whitespace-pre-wrap">
              {agent.config.systemInstruction || 'No system prompt configured.'}
            </p>
          </div>
        </Section>

        {/* Configuration Section */}
        <Section title="Configuration">
          <ConfigItem label="Temperature" value={agent.config.temperature?.toString() || '0.7'} />
          <ConfigItem label="Max Tokens" value={agent.config.maxTokens?.toString() || '2048'} />
          {agent.config.topP && <ConfigItem label="Top P" value={agent.config.topP.toString()} />}
          {agent.config.topK && <ConfigItem label="Top K" value={agent.config.topK.toString()} />}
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
            className="w-full px-4 py-3 flex items-center justify-between hover:bg-[#202C33] transition-colors"
          >
            <div className="flex items-center gap-4">
              <span className="text-[#8696A0]">
                <BellIcon muted={isMuted} />
              </span>
              <span className="text-[#E9EDEF]">
                {isMuted ? 'Unmute notifications' : 'Mute notifications'}
              </span>
            </div>
            <div className={`w-10 h-6 rounded-full transition-colors relative ${isMuted ? 'bg-[#3B4A54]' : 'bg-[#00A884]'}`}>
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
          <ActionButton onClick={() => {}} icon={<StarIcon />}>
            Starred messages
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
          <div className="bg-[#3B4A54] rounded-lg max-w-sm w-full p-6">
            <h3 className="text-[#E9EDEF] text-lg font-medium mb-2">Delete "{agent.name}"?</h3>
            <p className="text-[#8696A0] text-sm mb-6">
              This will permanently delete this AI agent and all its chat history. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2.5 rounded-lg bg-[#202C33] text-[#E9EDEF] hover:bg-[#2A3942] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onDelete?.();
                  setShowDeleteConfirm(false);
                }}
                className="flex-1 py-2.5 rounded-lg bg-[#EA0038] text-white hover:bg-[#EA0038]/90 transition-colors"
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
  <div className="border-t-8 border-[#0B141A]">
    {title && (
      <div className="px-4 py-3">
        <h4 className="text-[#00A884] text-sm font-medium">{title}</h4>
      </div>
    )}
    {children}
  </div>
);

// Config Item
const ConfigItem: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="px-4 py-2 flex justify-between">
    <span className="text-[#8696A0] text-sm">{label}</span>
    <span className="text-[#E9EDEF] text-sm">{value}</span>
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
    className={`w-full px-4 py-3 flex items-center gap-4 hover:bg-[#202C33] transition-colors
      ${danger ? 'text-[#EA0038]' : 'text-[#E9EDEF]'}
    `}
  >
    <span className={danger ? 'text-[#EA0038]' : 'text-[#8696A0]'}>{icon}</span>
    <span>{children}</span>
  </button>
);

// Icons
const BellIcon: React.FC<{ muted?: boolean }> = ({ muted }) => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
    <path
      d="M18 8A6 6 0 106 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M13.73 21C13.5542 21.3031 13.3019 21.5547 12.9982 21.7295C12.6946 21.9044 12.3504 21.9965 12 21.9965C11.6496 21.9965 11.3054 21.9044 11.0018 21.7295C10.6982 21.5547 10.4458 21.3031 10.27 21"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    {muted && (
      <path d="M3 3L21 21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    )}
  </svg>
);

const EditIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
    <path
      d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path
      d="M18.5 2.50001C18.8978 2.10219 19.4374 1.87869 20 1.87869C20.5626 1.87869 21.1022 2.10219 21.5 2.50001C21.8978 2.89784 22.1213 3.43739 22.1213 4.00001C22.1213 4.56262 21.8978 5.10218 21.5 5.50001L12 15L8 16L9 12L18.5 2.50001Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const StarIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
    <path
      d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
);

const SearchIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
    <path
      d="M21 21L16.65 16.65M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

const ClearIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
    <path
      d="M19 7L18.1327 19.1425C18.0579 20.1891 17.187 21 16.1378 21H7.86224C6.81296 21 5.94208 20.1891 5.86732 19.1425L5 7"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path d="M10 11V17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M14 11V17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path
      d="M3 7H21M16 7L15.133 4.6C14.8561 3.93174 14.1689 3.5 13.4 3.5H10.6C9.83115 3.5 9.14395 3.93174 8.86701 4.6L8 7"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

const DeleteIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
    <path
      d="M19 7L18.1327 19.1425C18.0579 20.1891 17.187 21 16.1378 21H7.86224C6.81296 21 5.94208 20.1891 5.86732 19.1425L5 7"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path d="M10 11V17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M14 11V17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path
      d="M3 7H21M16 7L15.133 4.6C14.8561 3.93174 14.1689 3.5 13.4 3.5H10.6C9.83115 3.5 9.14395 3.93174 8.86701 4.6L8 7"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);
