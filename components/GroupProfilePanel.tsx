import React, { useState } from 'react';
import { Group, Agent } from '../types';
import { getProviderColor } from '../constants/theme';
import { RhombusIcon, GroupRhombusIcon } from './icons/SpectralIcons';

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
  const [activeTab, setActiveTab] = useState<'info' | 'history'>('info');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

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
      <div className="flex-1 overflow-y-auto px-5 hidden-scrollbar">
        <div className="space-y-8 py-6">
          {/* PROFILE SECTION */}
          <section className="glass-panel p-6 rounded-3xl border border-white/5 relative overflow-hidden group/profile">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover/profile:opacity-20 transition-opacity">
              <GroupRhombusIcon className="w-12 h-12" color="#22D3EE" />
            </div>

            <div className="mb-6">
              <h3 className="text-[10px] text-cyan-400 font-mono tracking-widest uppercase mb-4">Collective Identity</h3>
              <h3 className="text-2xl font-medium text-white group-hover/profile:text-cyan-400 transition-colors">{group.name}</h3>
              <p className="text-gray-500 text-sm mt-1 line-clamp-2">{group.description}</p>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="text-[9px] text-gray-500 font-mono uppercase tracking-tighter mb-1">Team Resonance</h4>
                <div className="flex flex-wrap gap-2">
                  {group.agents.map(agent => (
                    <div key={agent.id} className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/5 border border-white/5">
                      <RhombusIcon className="w-3 h-3" color="#94A3B8" />
                      <span className="text-[10px] text-gray-300">{agent.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-[9px] text-gray-500 font-mono uppercase tracking-tighter mb-1">Combined Toolkit</h4>
                <div className="flex flex-wrap gap-2">
                  {Array.from(new Set(group.agents.flatMap(a => a.tools || []).map(t => t.name))).map(toolName => (
                    <span key={toolName} className="px-2 py-1 rounded-lg bg-indigo-500/5 text-indigo-400 text-[10px] border border-indigo-500/10">
                      {toolName}
                    </span>
                  ))}
                  {group.agents.flatMap(a => a.tools || []).length === 0 && (
                    <span className="text-xs text-gray-600 italic">No collective tools active</span>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* WORK SECTION */}
          <section className="space-y-6">
            <div className="flex items-center justify-between px-2">
              <h3 className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">Collaborative Streams</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveTab('history')}
                  className={`px-3 py-1 rounded-full text-[10px] font-medium transition-all ${activeTab === 'history' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/20' : 'bg-white/5 text-gray-500 hover:text-gray-300 border border-transparent'}`}
                >
                  History
                </button>
                <button
                  onClick={() => setActiveTab('info')}
                  className={`px-3 py-1 rounded-full text-[10px] font-medium transition-all ${activeTab === 'info' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/20' : 'bg-white/5 text-gray-500 hover:text-gray-300 border border-transparent'}`}
                >
                  Tasks
                </button>
              </div>
            </div>

            <div className="p-8 text-center glass-panel rounded-2xl border-dashed border-white/5 opacity-50">
              <p className="text-gray-500 text-[11px]">
                {activeTab === 'history' ? 'No collaborative history snapshots' : 'No team background tasks'}
              </p>
            </div>
          </section>

          {/* Actions */}
          {!group.isSystem && (
            <div className="pt-4 border-t border-white/5">
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="w-full py-3 rounded-2xl bg-red-500/5 hover:bg-red-500/10 text-red-500/50 hover:text-red-500 transition-all text-xs font-medium border border-red-500/5 hover:border-red-500/20"
              >
                Disband Group
              </button>
            </div>
          )}
        </div>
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
