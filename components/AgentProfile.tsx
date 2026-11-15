import React, { useState, useEffect } from 'react';
import { Agent, Group, ChatInterval } from '../types';
import { themeClasses } from '../constants/theme';
import { getModelDisplayName, getProviderDisplayName } from '../constants';
import { AllToolsDisplay } from './PowerBadge';
import { useChatIntervals } from '../hooks/useChatIntervals';
import { useScatter } from '../hooks/useScatter';

interface AgentProfileProps {
  agent: Agent;
  onClose: () => void;
  onDelete?: () => void;
  onUpdateSystemPrompt?: (agentId: string, systemPrompt: string) => void;
  onUpdateName?: (agentId: string, name: string) => void;
  onEdit?: (agent: Agent) => void;
  onEditWithPrism?: (agent: Agent) => void;
  onRestoreInterval?: (interval: ChatInterval) => void;
  onSaveAgent?: (agent: Agent) => void;
  messageCount?: number;
  creditsUsed?: number;
  groups?: Group[];
  totalTokensUsed?: number;
}

// Icons
const RhombusIcon = () => (
  <div className="w-8 h-8 flex items-center justify-center">
    <svg className="w-6 h-6 text-cyan-400" viewBox="0 0 24 24" fill="none">
      <path d="M12 2L22 12L12 22L2 12L12 2Z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.1" />
    </svg>
  </div>
);

const ModelIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
);

const ClockIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const TaskIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
  </svg>
);

const DeleteIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

export const AgentProfile: React.FC<AgentProfileProps> = ({
  agent,
  onClose,
  onDelete,
  onUpdateSystemPrompt,
  onUpdateName,
  onEdit,
  onRestoreInterval,
  messageCount = 0,
  creditsUsed = 0,
  groups = [],
  onEditWithPrism,
  onSaveAgent,
  totalTokensUsed = 0
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'work'>('profile');
  const [workSubTab, setWorkSubTab] = useState<'intervals' | 'tasks'>('intervals');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showEditPrismConfirm, setShowEditPrismConfirm] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [agentName, setAgentName] = useState(agent.name);
  const [isEditing, setIsEditing] = useState(false);
  const [editedRole, setEditedRole] = useState(agent.role || '');
  const [editedSystemPrompt, setEditedSystemPrompt] = useState(agent.systemInstruction || agent.jobDescription || '');

  const { intervals, loading: intervalsLoading, deleteInterval } = useChatIntervals(agent.id);
  const { setChatHistory } = useScatter();

  useEffect(() => {
    setAgentName(agent.name);
  }, [agent.name]);

  const handleRestore = (interval: ChatInterval) => {
    if (onRestoreInterval) {
      onRestoreInterval(interval);
    } else {
      setChatHistory(prev => ({
        ...prev,
        [agent.id]: [...interval.messages]
      }));
    }
    onClose();
  };

  const handleSaveName = () => {
    if (agentName.trim() && agentName !== agent.name) {
      onUpdateName?.(agent.id, agentName.trim());
    }
    setIsEditingName(false);
  };

  return (
    <div className={`h-full flex flex-col ${themeClasses.bgPrimary} border-l border-white/5 shadow-2xl overflow-hidden`}>
      {/* Header */}
      <div className="px-5 py-5 flex items-center justify-between flex-shrink-0 border-b border-white/5">
        <div className="flex items-center gap-3">
          <RhombusIcon />
          <h2 className="text-lg font-medium text-white">Agent Details</h2>
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-all text-gray-400 hover:text-white"
        >
          <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
            <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {/* Main Tab Switcher: Profile / Work */}
      <div className="px-5 py-4">
        <div className="flex p-1 bg-black/40 rounded-xl border border-white/5">
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${activeTab === 'profile' ? 'bg-white/10 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
          >
            Profile
          </button>
          <button
            onClick={() => setActiveTab('work')}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${activeTab === 'work' ? 'bg-white/10 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
          >
            Work
          </button>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-5 hidden-scrollbar">
        {activeTab === 'profile' ? (
          /* ===== PROFILE TAB ===== */
          <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {/* Name */}
            <div className="glass-panel p-4 rounded-2xl">
              <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-2 block">Name</label>
              {isEditingName ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={agentName}
                    onChange={(e) => setAgentName(e.target.value)}
                    className="flex-1 bg-black/40 text-white text-lg rounded-lg px-3 py-2 border border-white/10 focus:border-cyan-500 focus:outline-none"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveName();
                      if (e.key === 'Escape') { setAgentName(agent.name); setIsEditingName(false); }
                    }}
                  />
                  <button onClick={handleSaveName} className="px-4 py-2 bg-cyan-500/20 text-cyan-400 rounded-lg text-sm font-medium hover:bg-cyan-500/30 transition-all">Save</button>
                </div>
              ) : (
                <button onClick={() => setIsEditingName(true)} className="w-full text-left group">
                  <span className="text-white text-lg font-medium group-hover:text-cyan-400 transition-colors">{agent.name}</span>
                </button>
              )}
            </div>


            {/* Description (Read-Only Summary) */}
            <div className="glass-panel p-4 rounded-2xl">
              <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-2 block">Description</label>
              <p className="text-gray-300 text-sm leading-relaxed">
                {agent.role || 'No description provided.'}
              </p>
            </div>

            {/* System Prompt (Read-Only View) */}
            <div className="glass-panel p-4 rounded-2xl">
              <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-2 block">System Prompt</label>
              <div className="bg-black/40 rounded-lg p-3 border border-white/5 max-h-48 overflow-y-auto hidden-scrollbar">
                <pre className="text-gray-400 text-xs whitespace-pre-wrap font-mono">
                  {agent.systemInstruction || agent.jobDescription || 'No system prompt defined.'}
                </pre>
              </div>
            </div>

            {/* Model */}
            <div className="glass-panel p-4 rounded-2xl">
              <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-2 block">Model</label>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/10 flex items-center justify-center text-cyan-400">
                  <ModelIcon />
                </div>
                <div>
                  <p className="text-white font-medium">{getModelDisplayName(agent.model)}</p>
                  <p className="text-gray-500 text-xs">{getProviderDisplayName(agent.model, agent.provider)}</p>
                </div>
              </div>
            </div>

            {/* Tools */}
            <div className="glass-panel p-4 rounded-2xl">
              <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-2 block">Tools</label>
              {agent.tools && agent.tools.length > 0 ? (
                <AllToolsDisplay tools={agent.tools} />
              ) : (
                <p className="text-gray-500 text-sm">No tools assigned</p>
              )}
            </div>

            {/* Token Usage */}
            <div className="glass-panel p-4 rounded-2xl">
              <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-2 block">Token Usage</label>
              <div className="flex items-center gap-2">
                <span className="text-2xl">📊</span>
                <span className="text-white text-lg font-medium">{totalTokensUsed.toLocaleString()}</span>
                <span className="text-gray-400 text-sm">tokens used</span>
              </div>
            </div>

            {/* Edit Agent */}
            <div className="glass-panel p-4 rounded-2xl border border-indigo-500/20">
              <div className="flex items-center justify-between mb-2">
                <label className="text-[10px] text-gray-500 uppercase tracking-widest">Edit Agent</label>
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                  {isEditing ? 'Cancel' : 'Edit'}
                </button>
              </div>

              {isEditing ? (
                <div className="space-y-3">
                  {/* Editable Role */}
                  <div>
                    <label className="text-[9px] text-gray-500 uppercase mb-1 block">Role</label>
                    <input
                      type="text"
                      value={editedRole}
                      onChange={(e) => setEditedRole(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500/50"
                      placeholder="Agent role..."
                    />
                  </div>

                  {/* Editable System Prompt */}
                  <div>
                    <label className="text-[9px] text-gray-500 uppercase mb-1 block">System Prompt</label>
                    <textarea
                      value={editedSystemPrompt}
                      onChange={(e) => setEditedSystemPrompt(e.target.value)}
                      rows={12}
                      className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500/50 resize-none font-mono"
                      placeholder="Enter detailed system instructions..."
                    />
                  </div>

                  {/* Save Button */}
                  <button
                    onClick={() => {
                      if (onSaveAgent) {
                        onSaveAgent({
                          ...agent,
                          role: editedRole,
                          // Save to both fields for compatibility
                          jobDescription: editedSystemPrompt,
                          systemInstruction: editedSystemPrompt
                        });
                      }
                      if (onUpdateName && agentName !== agent.name) {
                        onUpdateName(agent.id, agentName);
                      }
                      setIsEditing(false);
                    }}
                    className="w-full py-2 bg-indigo-500/20 text-indigo-400 rounded-lg text-sm font-medium hover:bg-indigo-500/30 transition-all"
                  >
                    Save Changes
                  </button>

                  {/* Edit with Prism - Secondary */}
                  {onEditWithPrism && (
                    <button
                      onClick={() => setShowEditPrismConfirm(true)}
                      className="w-full py-2 bg-cyan-500/10 text-cyan-400 rounded-lg text-sm font-medium hover:bg-cyan-500/20 transition-all flex items-center justify-center gap-2"
                    >
                      <span className="text-lg">🔮</span>
                      Edit with Prism AI
                    </button>
                  )}
                </div>
              ) : (
                <p className="text-gray-400 text-sm">Click Edit to modify agent settings, or use Prism for AI-assisted changes.</p>
              )}
            </div>

            {/* Danger Zone */}
            {!agent.isSystem && onDelete && (
              <div className="glass-panel p-4 rounded-2xl border border-red-500/20">
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="w-full flex items-center justify-center gap-2 text-red-400 hover:text-red-300 text-sm font-medium py-2 transition-colors"
                >
                  <DeleteIcon />
                  Delete Agent
                </button>
              </div>
            )}

            <div className="h-8" />
          </div>
        ) : (
          /* ===== WORK TAB ===== */
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {/* Work Sub-tabs: Intervals / Tasks */}
            <div className="flex gap-2">
              <button
                onClick={() => setWorkSubTab('intervals')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${workSubTab === 'intervals' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' : 'bg-white/5 text-gray-500 hover:text-gray-300 border border-transparent'}`}
              >
                Chat Intervals
              </button>
              <button
                onClick={() => setWorkSubTab('tasks')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${workSubTab === 'tasks' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' : 'bg-white/5 text-gray-500 hover:text-gray-300 border border-transparent'}`}
              >
                Tasks
              </button>
            </div>

            {workSubTab === 'intervals' ? (
              /* Chat Intervals */
              <div className="space-y-3">
                {intervalsLoading ? (
                  <div className="py-16 flex flex-col items-center justify-center opacity-40">
                    <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mb-4" />
                    <p className="text-sm">Loading intervals...</p>
                  </div>
                ) : intervals.length === 0 ? (
                  <div className="py-16 flex flex-col items-center justify-center text-center glass-panel rounded-2xl border-dashed">
                    <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mb-4 text-gray-600">
                      <ClockIcon />
                    </div>
                    <p className="text-gray-400 text-sm">No intervals archived yet</p>
                    <p className="text-gray-600 text-xs mt-1">Use the (+) button in chat to save a snapshot</p>
                  </div>
                ) : (
                  intervals.map(interval => (
                    <div
                      key={interval.id}
                      className="group/interval p-4 glass-panel rounded-2xl border border-white/5 hover:border-cyan-500/30 transition-all"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-white font-medium text-sm group-hover/interval:text-cyan-400 transition-colors">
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
                  ))
                )}
              </div>
            ) : (
              /* Tasks */
              <div className="py-16 flex flex-col items-center justify-center text-center glass-panel rounded-2xl border-dashed">
                <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mb-4 text-gray-600">
                  <TaskIcon />
                </div>
                <p className="text-gray-400 text-sm">No tasks assigned yet</p>
                <p className="text-gray-600 text-xs mt-1">Use the Task button in chat to create one</p>
              </div>
            )}

            <div className="h-8" />
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-150">
          <div className="glass-panel p-6 rounded-2xl max-w-sm w-full mx-4 animate-in zoom-in-95 duration-150">
            <h3 className="text-white font-semibold text-lg mb-2">Delete Agent?</h3>
            <p className="text-gray-400 text-sm mb-6">
              This will permanently delete <span className="text-white">{agent.name}</span> and all associated data.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2.5 bg-white/5 text-white rounded-xl text-sm font-medium hover:bg-white/10 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={() => { onDelete?.(); setShowDeleteConfirm(false); }}
                className="flex-1 py-2.5 bg-red-500/20 text-red-400 rounded-xl text-sm font-medium hover:bg-red-500/30 transition-all"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit with Prism Confirmation Modal */}
      {showEditPrismConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in duration-150">
          <div className="glass-panel p-6 rounded-2xl max-w-sm w-full mx-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center">
                <span className="text-xl">🔮</span>
              </div>
              <h3 className="text-white font-semibold text-lg">Edit with Prism?</h3>
            </div>
            <p className="text-gray-400 text-sm mb-6">
              You'll be redirected to Prism to suggest changes for <span className="text-cyan-400">{agent.name}</span>.
              Tell Prism what you'd like to improve: model, tools, instructions, or behavior.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowEditPrismConfirm(false)}
                className="flex-1 py-2.5 bg-white/5 text-white rounded-xl text-sm font-medium hover:bg-white/10 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onEditWithPrism?.(agent);
                  setShowEditPrismConfirm(false);
                }}
                className="flex-1 py-2.5 bg-cyan-500/20 text-cyan-400 rounded-xl text-sm font-medium hover:bg-cyan-500/30 transition-all"
              >
                Continue to Prism
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};



export default AgentProfile;
