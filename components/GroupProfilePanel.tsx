import React, { useState } from 'react';
import { Group, Agent } from '../types';
import { getProviderColor } from '../constants/theme';

interface GroupProfilePanelProps {
  group: Group;
  onClose: () => void;
  onSave?: (group: Group) => void;
  onEditAgent?: (agent: Agent) => void;
  onRemoveAgent?: (agentId: string) => void;
  creditsUsed?: number;
}

export const GroupProfilePanel: React.FC<GroupProfilePanelProps> = ({
  group,
  onClose,
  onEditAgent,
  onRemoveAgent,
  creditsUsed = 0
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

  return (
    <div className="h-full flex flex-col bg-[#0D1117]">
      {/* Header */}
      <div className="h-14 px-4 flex items-center gap-4 bg-[#161B22] flex-shrink-0 border-b border-[#30363D]">
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-[#30363D] transition-all duration-200 active:scale-95"
        >
          <svg className="w-5 h-5 text-[#8B949E]" viewBox="0 0 20 20" fill="none">
            <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
        <h2 className="text-[#F0F6FC] text-lg font-medium">Group Info</h2>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Avatar & Name Section */}
        <div className="flex flex-col items-center py-8 bg-[#0D1117]">
          <div className="w-[160px] h-[160px] rounded-full bg-gradient-to-br from-[#58A6FF] to-[#7C3AED] flex items-center justify-center text-white text-5xl font-medium mb-4 transition-transform duration-300 hover:scale-105">
            <GroupAvatarIcon />
          </div>
          <h3 className="text-[#F0F6FC] text-2xl font-semibold mb-2">{group.name}</h3>
          <div className="flex items-center gap-3 text-sm">
            <div className="flex items-center gap-1.5 text-[#8B949E]">
              <CreditIcon />
              <span>{creditsUsed.toLocaleString()} credits used</span>
            </div>
          </div>
        </div>

        {/* Description Section */}
        {group.description && (
          <Section title="Description">
            <div className="px-4 py-3">
              <p className="text-[#F0F6FC] text-sm whitespace-pre-wrap">
                {group.description}
              </p>
            </div>
          </Section>
        )}

        {/* Team Members Section */}
        <Section title={`Team Members (${group.agents.length})`}>
          <div className="py-2">
            {group.agents.map((agent) => (
              <div
                key={agent.id}
                className="px-4 py-3 flex items-center gap-3 hover:bg-[#161B22] transition-colors duration-200 cursor-pointer group"
                onClick={() => onEditAgent?.(agent)}
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-medium transition-transform duration-200 group-hover:scale-105"
                  style={{ backgroundColor: getProviderColor(agent.provider) }}
                >
                  {getInitials(agent.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[#F0F6FC] text-sm font-medium truncate">{agent.name}</p>
                  <p className="text-[#8B949E] text-xs truncate capitalize">
                    {agent.role} • {agent.model.split('/').pop()}
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveAgent?.(agent.id);
                  }}
                  className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-[#30363D] transition-all duration-200"
                >
                  <svg className="w-4 h-4 text-[#8B949E]" viewBox="0 0 16 16" fill="none">
                    <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </Section>

        {/* Notifications Toggle */}
        <Section>
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="w-full px-4 py-3 flex items-center justify-between hover:bg-[#161B22] transition-colors duration-200"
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
          <ActionButton onClick={() => {}} icon={<AddMemberIcon />}>
            Add members
          </ActionButton>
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
          <ActionButton onClick={() => setShowDeleteConfirm(true)} icon={<ExitIcon />} danger>
            Leave group
          </ActionButton>
        </Section>

        {/* Bottom Padding */}
        <div className="h-8" />
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-[#161B22] rounded-xl max-w-sm w-full p-6 border border-[#30363D] animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-[#F0F6FC] text-lg font-medium mb-2">Leave "{group.name}"?</h3>
            <p className="text-[#8B949E] text-sm mb-6">
              You will no longer receive messages from this group. You can rejoin later if needed.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2.5 rounded-lg bg-[#21262D] text-[#F0F6FC] hover:bg-[#30363D] transition-all duration-200 active:scale-[0.98]"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2.5 rounded-lg bg-[#F85149] text-white hover:bg-[#F85149]/90 transition-all duration-200 active:scale-[0.98]"
              >
                Leave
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

// Action Button
const ActionButton: React.FC<{
  children: React.ReactNode;
  icon: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
}> = ({ children, icon, onClick, danger }) => (
  <button
    onClick={onClick}
    className={`w-full px-4 py-3 flex items-center gap-4 hover:bg-[#161B22] transition-all duration-200 active:scale-[0.99]
      ${danger ? 'text-[#F85149]' : 'text-[#F0F6FC]'}
    `}
  >
    <span className={danger ? 'text-[#F85149]' : 'text-[#8B949E]'}>{icon}</span>
    <span>{children}</span>
  </button>
);

// Icons
const GroupAvatarIcon = () => (
  <svg className="w-20 h-20" viewBox="0 0 80 80" fill="none">
    <circle cx="30" cy="28" r="10" stroke="currentColor" strokeWidth="3" />
    <circle cx="50" cy="28" r="10" stroke="currentColor" strokeWidth="3" />
    <path d="M15 58C15 48.059 23.059 40 33 40H47C56.941 40 65 48.059 65 58" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

const CreditIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
    <path d="M8 4V8L10.5 10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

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

const AddMemberIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
    <circle cx="8" cy="6" r="3" stroke="currentColor" strokeWidth="1.5" />
    <path d="M3 16C3 13.2386 5.23858 11 8 11C10.7614 11 13 13.2386 13 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M15 8V14M12 11H18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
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

const ExitIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
    <path d="M12 4H16C17.1046 4 18 4.89543 18 6V14C18 15.1046 17.1046 16 16 16H12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M8 10H2M2 10L5 7M2 10L5 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default GroupProfilePanel;
