import React, { useState, useEffect } from 'react';
import { Agent, Group, ChatInterval } from '../types';
import { getProviderColor, themeClasses } from '../constants/theme';
import { getModelDisplayName, getProviderDisplayName } from '../constants';
import { AllToolsDisplay, PowerBadges } from './PowerBadge';
import { useChatIntervals } from '../hooks/useChatIntervals';
import { useScatter } from '../hooks/useScatter';

interface AgentProfileProps {
  agent: Agent;
  onClose: () => void;
  onDelete?: () => void;
  onUpdateSystemPrompt?: (agentId: string, systemPrompt: string) => void;
  onUpdateName?: (agentId: string, name: string) => void;
  onEdit?: (agent: Agent) => void;
  messageCount?: number;
  creditsUsed?: number;
  groups?: Group[]; // All groups to find which ones this agent belongs to
}

export const AgentProfile: React.FC<AgentProfileProps> = ({
  agent,
  onClose,
  onDelete,
  onUpdateSystemPrompt,
  onUpdateName,
  onEdit,
  messageCount = 0,
  creditsUsed = 0,
  groups = []
}) => {
  const [activeTab, setActiveTab] = useState<'info' | 'history'>('info');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState(agent.config.systemInstruction || '');
  const [isEditingPrompt, setIsEditingPrompt] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [agentName, setAgentName] = useState(agent.name);

  const { intervals, loading: intervalsLoading, deleteInterval } = useChatIntervals(agent.id);
  const { setChatHistory } = useScatter();

  useEffect(() => {
    setSystemPrompt(agent.config.systemInstruction || '');
  }, [agent.config.systemInstruction]);

  useEffect(() => {
    setAgentName(agent.name);
  }, [agent.name]);

  const handleRestore = (interval: ChatInterval) => {
    setChatHistory(prev => ({
      ...prev,
      [agent.id]: [...interval.messages]
    }));
    onClose();
  };

  const handleSaveName = () => {
    if (agentName.trim() && agentName !== agent.name) {
      onUpdateName?.(agent.id, agentName.trim());
    }
    setIsEditingName(false);
  };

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
    <div className={`h-full flex flex-col ${themeClasses.bgPrimary} border-l border-white/5 shadow-2xl overflow-hidden`}>
      {/* Header */}
      <div className={`px-5 py-6 flex items-center justify-between flex-shrink-0`}>
        <h2 className={`text-xl font-light text-white tracking-tight`}>Agent <span className="text-cyan-400 font-medium">Profile</span></h2>
        <button
          onClick={onClose}
          className={`p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-all text-gray-400 hover:text-white`}
        >
          <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
            <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {/* Tab Switcher - Studio Style */}
      <div className="px-5 mb-6">
        <div className="flex p-1 bg-black/40 rounded-xl border border-white/5">
          <button
            onClick={() => setActiveTab('info')}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${activeTab === 'info' ? 'bg-white/10 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
          >
            Info
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${activeTab === 'history' ? 'bg-white/10 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
          >
            History
          </button>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-5 hidden-scrollbar">
        {activeTab === 'info' ? (
          <>
            {/* Avatar & Name Section */}
            <div className={`flex flex-col items-center py-6 mb-8 glass-panel rounded-3xl relative overflow-hidden group/avatar`}>
              <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 to-transparent opacity-0 group-hover/avatar:opacity-100 transition-opacity" />
              <div
                className="w-[160px] h-[160px] rounded-full flex items-center justify-center text-white text-5xl font-medium mb-4 transition-transform duration-300 hover:scale-105"
                style={{ backgroundColor: getProviderColor(agent.provider) }}
              >
                {getInitials(agentName)}
              </div>
              {isEditingName ? (
                <div className="flex flex-col items-center gap-2 w-full max-w-[280px]">
                  <input
                    type="text"
                    value={agentName}
                    onChange={(e) => setAgentName(e.target.value)}
                    className={`w-full text-center text-2xl font-semibold ${themeClasses.bgSecondary} ${themeClasses.textPrimary} border ${themeClasses.borderDefault} rounded-lg px-3 py-2 focus:border-blue-500 focus:outline-none`}
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveName();
                      if (e.key === 'Escape') {
                        setAgentName(agent.name);
                        setIsEditingName(false);
                      }
                    }}
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleSaveName}
                      className={`px-4 py-1.5 ${themeClasses.bgAccentPrimary} text-white rounded-lg text-sm font-medium hover:bg-blue-500/90 transition-all`}
                    >
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setAgentName(agent.name);
                        setIsEditingName(false);
                      }}
                      className={`px-4 py-1.5 ${themeClasses.bgSurface} ${themeClasses.textPrimary} rounded-lg text-sm font-medium ${themeClasses.hoverBgLight} transition-all`}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setIsEditingName(true)}
                  className="group flex items-center gap-2 mb-2"
                >
                  <h3 className={`${themeClasses.textPrimary} text-2xl font-semibold group-hover:${themeClasses.accentPrimary} transition-colors`}>
                    {agent.name}
                  </h3>
                  <EditPencilIcon className={`w-4 h-4 ${themeClasses.textSecondary} opacity-0 group-hover:opacity-100 transition-opacity`} />
                </button>
              )}
              <div className="flex items-center gap-3 text-sm">
                <div className={`flex items-center gap-1.5 ${themeClasses.textSecondary}`}>
                  <CreditIcon />
                  <span>{creditsUsed.toLocaleString()} credits used</span>
                </div>
              </div>
            </div>

            {/* Model Info Section */}
            <Section title="Model">
              <div className="px-4 py-3">
                <p className={`${themeClasses.textPrimary} text-sm mb-1`}>{getModelDisplayName(agent.model)}</p>
                <p className={`${themeClasses.textSecondary} text-xs`}>{getProviderDisplayName(agent.model, agent.provider)}</p>
              </div>
            </Section>

            {/* Tools Section - Display agent's tools */}
            <Section title="Tools">
              <div className="px-4 py-3">
                {agent.tools && agent.tools.length > 0 ? (
                  <AllToolsDisplay tools={agent.tools} />
                ) : (
                  <div className="flex flex-col items-center py-4 text-center">
                    <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-3">
                      <ToolIcon />
                    </div>
                    <p className={`${themeClasses.textSecondary} text-sm`}>No tools assigned</p>
                    <p className={`${themeClasses.textSecondary} text-xs mt-1`}>
                      Ask Prism to create an agent with tools
                    </p>
                  </div>
                )}
              </div>
            </Section>

            {/* Teams Section - Show groups this agent belongs to */}
            {(() => {
              const agentGroups = groups.filter(g => g.agents.some(a => a.id === agent.id));
              if (agentGroups.length === 0) return null;
              return (
                <Section title="Teams">
                  <div className="px-4 py-3 space-y-2">
                    {agentGroups.map(group => (
                      <div
                        key={group.id}
                        className={`flex items-center gap-3 p-2 rounded-lg ${themeClasses.bgSecondary} border ${themeClasses.borderDefault}`}
                      >
                        <div className={`w-8 h-8 rounded-lg ${themeClasses.buttonPrimary} flex items-center justify-center flex-shrink-0`}>
                          <TeamIcon />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`${themeClasses.textPrimary} text-sm font-medium truncate`}>{group.name}</p>
                          <p className={`${themeClasses.textSecondary} text-xs`}>
                            {group.agents.length} member{group.agents.length !== 1 ? 's' : ''}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </Section>
              );
            })()}

            {/* Bottom Padding */}
            <div className="h-8" />
          </>
        ) : (
          /* History View (Intervals) */
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="mb-4">
              <h3 className="text-white font-medium mb-1">Intervals</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Restore previous context snapshots to travel back in time.
              </p>
            </div>

            {intervalsLoading ? (
              <div className="py-20 flex flex-col items-center justify-center opacity-40">
                <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mb-4" />
                <p className="text-sm">Recalling timelines...</p>
              </div>
            ) : intervals.length === 0 ? (
              <div className="py-20 flex flex-col items-center justify-center text-center glass-panel rounded-2xl border-dashed">
                <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mb-4 text-gray-600">
                  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-gray-400 text-sm">No intervals archived yet</p>
                <p className="text-gray-600 text-xs mt-1">Use the Archive tool in chat to save context.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {intervals.map(interval => (
                  <div
                    key={interval.id}
                    className="group/interval p-4 glass-panel rounded-2xl border border-white/5 hover:border-cyan-500/30 transition-all"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-white font-medium text-sm group-hover/interval:text-cyan-400 transition-colors uppercase tracking-tight">
                        {interval.name}
                      </h4>
                      <span className="text-[10px] text-gray-600 font-mono">
                        {new Date(interval.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] text-gray-500">
                        {interval.messages?.length || 0} messages
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => deleteInterval(interval.id)}
                          className="p-1.5 rounded-lg bg-red-500/5 hover:bg-red-500/20 text-red-400/50 hover:text-red-400 transition-all opacity-0 group-hover/interval:opacity-100"
                          title="Delete snapshot"
                        >
                          <DeleteIcon />
                        </button>
                        <button
                          onClick={() => handleRestore(interval)}
                          className="px-3 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 text-xs font-medium transition-all"
                        >
                          Restore
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="h-8" />
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className={`${themeClasses.bgSecondary} rounded-xl max-w-sm w-full p-6 border ${themeClasses.borderDefault}`}>
            <h3 className={`${themeClasses.textPrimary} text-lg font-medium mb-2`}>Delete "{agent.name}"?</h3>
            <p className={`${themeClasses.textSecondary} text-sm mb-6`}>
              This will permanently delete this AI agent and all its chat history. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className={`flex-1 py-2.5 rounded-lg ${themeClasses.bgSurface} ${themeClasses.textPrimary} ${themeClasses.hoverBgLight} transition-colors`}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onDelete?.();
                  setShowDeleteConfirm(false);
                }}
                className={`flex-1 py-2.5 rounded-lg ${themeClasses.bgAccentDanger} text-white hover:bg-red-500/90 transition-colors`}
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
  <div className={`border-t ${themeClasses.borderSubtle}`}>
    {title && (
      <div className="px-4 py-3">
        <h4 className={`${themeClasses.accentPrimary} text-sm font-medium`}>{title}</h4>
      </div>
    )}
    {children}
  </div>
);

// Config Item
const ConfigItem: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="px-4 py-2 flex justify-between">
    <span className={`${themeClasses.textSecondary} text-sm`}>{label}</span>
    <span className={`${themeClasses.textPrimary} text-sm`}>{value}</span>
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
    className={`w-full px-4 py-3 flex items-center gap-4 ${themeClasses.hoverBg} transition-colors
      ${danger ? themeClasses.accentDanger : themeClasses.textPrimary}
    `}
  >
    <span className={danger ? themeClasses.accentDanger : themeClasses.textSecondary}>{icon}</span>
    <span>{children}</span>
  </button>
);

// Icons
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

const TeamIcon = () => (
  <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
  </svg>
);

const EditPencilIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 20 20" fill="none">
    <path
      d="M14.5 2.5L17.5 5.5L6.5 16.5H3.5V13.5L14.5 2.5Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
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

const ToolIcon = () => (
  <svg className="w-6 h-6 text-white/40" viewBox="0 0 24 24" fill="none">
    <path
      d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
