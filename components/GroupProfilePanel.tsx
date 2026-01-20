import React, { useState } from 'react';
import { Group, Agent } from '../types';
import { getProviderColor } from '../constants/theme';

interface GroupProfilePanelProps {
  group: Group;
  onClose: () => void;
  onSave?: (group: Group) => void;
  onEditAgent?: (agent: Agent) => void;
  onRemoveAgent?: (agentId: string) => void;
  onDeleteGroup?: (groupId: string) => void;
  onArchiveGroup?: (groupId: string) => void;
  creditsUsed?: number;
}

export const GroupProfilePanel: React.FC<GroupProfilePanelProps> = ({
  group,
  onClose,
  onEditAgent,
  onRemoveAgent,
  onDeleteGroup,
  onArchiveGroup,
  creditsUsed = 0
}) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="h-full flex flex-col bg-black">
      {/* Header */}
      <div className="h-14 px-4 flex items-center gap-4 bg-[#050505] flex-shrink-0 border-b border-white/10">
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-white/5 transition-all duration-200 active:scale-95"
        >
          <svg className="w-5 h-5 text-gray-400" viewBox="0 0 20 20" fill="none">
            <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
        <h2 className="text-white text-lg font-medium">Group Info</h2>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Avatar & Name Section */}
        <div className="flex flex-col items-center py-8 bg-black">
          <div className="w-[160px] h-[160px] rounded-full bg-gradient-to-br from-cyan-400 via-indigo-400 to-fuchsia-500 flex items-center justify-center text-white text-5xl font-medium mb-4 transition-transform duration-300 hover:scale-105 shadow-[0_0_40px_rgba(34,211,238,0.3)]">
            <GroupAvatarIcon />
          </div>
          <h3 className="text-white text-2xl font-semibold mb-2">{group.name}</h3>
          <div className="flex items-center gap-3 text-sm">
            <div className="flex items-center gap-1.5 text-gray-400">
              <CreditIcon />
              <span>{creditsUsed.toLocaleString()} credits used</span>
            </div>
          </div>
        </div>

        {/* Description Section */}
        {group.description && (
          <Section title="Description">
            <div className="px-4 py-3">
              <p className="text-white text-sm whitespace-pre-wrap">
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
                className="px-4 py-3 flex items-center gap-3 hover:bg-[#111111] transition-colors duration-200 cursor-pointer group"
                onClick={() => onEditAgent?.(agent)}
              >
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-medium transition-transform duration-200 group-hover:scale-105"
                  style={{ backgroundColor: getProviderColor(agent.provider) }}
                >
                  {getInitials(agent.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{agent.name}</p>
                  <p className="text-gray-500 text-xs truncate capitalize">
                    {agent.role} • {agent.model.split('/').pop()}
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveAgent?.(agent.id);
                  }}
                  className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-white/10 transition-all duration-200"
                >
                  <svg className="w-4 h-4 text-gray-400" viewBox="0 0 16 16" fill="none">
                    <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </Section>

        {/* Actions - Hide delete for system groups */}
        {!group.isSystem ? (
          <Section>
            <ActionButton onClick={() => onArchiveGroup?.(group.id)} icon={<ArchiveIcon />}>
              Archive group
            </ActionButton>
            <ActionButton onClick={() => setShowDeleteConfirm(true)} icon={<ExitIcon />} danger>
              Delete group
            </ActionButton>
          </Section>
        ) : (
          <Section>
            <div className="px-4 py-3">
              <div className="flex items-center gap-2 text-cyan-400">
                <SystemBadgeIcon />
                <span className="text-sm font-medium">System Group</span>
              </div>
              <p className="text-gray-500 text-xs mt-1">
                This is a predefined system group and cannot be deleted.
              </p>
            </div>
          </Section>
        )}

        {/* Bottom Padding */}
        <div className="h-8" />
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-[#0a0a0a] border border-white/10 rounded-xl max-w-sm w-full p-6 animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-white text-lg font-medium mb-2">Delete "{group.name}"?</h3>
            <p className="text-gray-400 text-sm mb-6">
              This will permanently delete the group and all its data. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2.5 rounded-lg bg-[#111111] text-white border border-white/10 hover:bg-white/10 transition-all duration-200 active:scale-[0.98]"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onDeleteGroup?.(group.id);
                  setShowDeleteConfirm(false);
                  onClose();
                }}
                className="flex-1 py-2.5 rounded-lg bg-red-500 text-white hover:bg-red-500/90 transition-all duration-200 active:scale-[0.98]"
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
  <div className="border-t border-white/5">
    {title && (
      <div className="px-4 py-3">
        <h4 className="text-cyan-400 text-sm font-medium">{title}</h4>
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
    className={`w-full px-4 py-3 flex items-center gap-4 hover:bg-[#111111] transition-all duration-200 active:scale-[0.99]
      ${danger ? 'text-red-500' : 'text-white'}
    `}
  >
    <span className={danger ? 'text-red-500' : 'text-gray-400'}>{icon}</span>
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

const ExitIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
    <path d="M4 4H16V6H4V4Z" fill="currentColor" />
    <path d="M5 6V16H15V6" stroke="currentColor" strokeWidth="1.5" />
    <path d="M8 9V13M12 9V13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const ArchiveIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
    <rect x="2" y="3" width="16" height="4" rx="1" stroke="currentColor" strokeWidth="1.5" />
    <path d="M4 7V15C4 16.1046 4.89543 17 6 17H14C15.1046 17 16 16.1046 16 15V7" stroke="currentColor" strokeWidth="1.5" />
    <path d="M8 11H12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const SystemBadgeIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
    <path
      d="M10 2L3 6V10C3 14.4183 6.13401 18 10 18C13.866 18 17 14.4183 17 10V6L10 2Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M7 10L9 12L13 8"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default GroupProfilePanel;
