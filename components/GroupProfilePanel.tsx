import React, { useState, useEffect, useMemo } from 'react';
import { Group, Agent, ChatInterval } from '../types';
import { getProviderColor } from '../constants/theme';
import { getModelDisplayName, getProviderDisplayName } from '../constants';
import { AllToolsDisplay } from './PowerBadge';
import { themeClasses } from '../constants/theme';
import { useChatIntervals } from '../hooks/useChatIntervals';
import { useScatter } from '../hooks/useScatter';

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
  const [activeTab, setActiveTab] = useState<'profile' | 'work'>('profile');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const { intervals, loading: intervalsLoading, deleteInterval } = useChatIntervals(group.id);
  const { setChatHistory } = useScatter();

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleRestore = (interval: ChatInterval) => {
    setChatHistory(prev => ({
      ...prev,
      [group.id]: [...interval.messages]
    }));
    onClose();
  };

  // Aggregate all unique tools from all agents in the group
  const allTools = useMemo(() => {
    const toolsMap = new Map();
    group.agents.forEach(agent => {
      agent.tools?.forEach(tool => {
        if (!toolsMap.has(tool.id)) {
          toolsMap.set(tool.id, tool);
        }
      });
    });
    return Array.from(toolsMap.values());
  }, [group.agents]);

  // Aggregate all unique models used in the group
  const allModels = useMemo(() => {
    const models = new Set(group.agents.map(a => a.model));
    return Array.from(models);
  }, [group.agents]);

  return (
    <div className={`h-full flex flex-col ${themeClasses.bgPrimary} border-l border-white/5 shadow-2xl overflow-hidden`}>
      {/* Header */}
      <div className="px-5 py-5 flex items-center justify-between flex-shrink-0 border-b border-white/5">
        <div className="flex items-center gap-3">
          <AudiGroupIcon />
          <h2 className="text-lg font-medium text-white">Group Details</h2>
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
            {/* Avatar & Name Section */}
            <div className="flex flex-col items-center py-6">
              <div className="w-24 h-24 rounded-3xl bg-slate-500/10 border border-slate-500/20 flex items-center justify-center text-slate-400 mb-4 transition-transform duration-300 hover:scale-105 shadow-[0_0_30px_rgba(100,116,139,0.1)]">
                <AudiGroupIcon />
              </div>
              <h3 className="text-white text-xl font-semibold mb-1">{group.name}</h3>
              <p className="text-[10px] uppercase tracking-widest text-gray-500">{group.agents.length} Active Agents</p>
            </div>

            {/* Description Section */}
            {group.description && (
              <div className="glass-panel p-4 rounded-2xl">
                <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-2 block">Description</label>
                <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
                  {group.description}
                </p>
              </div>
            )}

            {/* Team Members Section */}
            <div className="glass-panel p-4 rounded-2xl">
              <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-3 block">Team Members</label>
              <div className="space-y-3">
                {group.agents.map((agent) => (
                  <div
                    key={agent.id}
                    className="flex items-center gap-3 hover:bg-white/5 p-2 rounded-xl transition-colors duration-200 cursor-pointer group/member"
                    onClick={() => onEditAgent?.(agent)}
                  >
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-slate-500/10 border border-slate-500/20 text-slate-400 text-xs font-bold transition-transform duration-200 group-hover/member:scale-105">
                      {getInitials(agent.name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium truncate group-hover/member:text-cyan-400 transition-colors">{agent.name}</p>
                      <p className="text-gray-500 text-[10px] truncate capitalize">
                        {agent.role}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveAgent?.(agent.id);
                      }}
                      className="p-1.5 rounded-lg opacity-0 group-hover/member:opacity-100 hover:bg-white/10 transition-all duration-200"
                    >
                      <DeleteIcon className="w-3.5 h-3.5 text-gray-500 hover:text-red-400" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Combined Models Section */}
            <div className="glass-panel p-4 rounded-2xl">
              <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-2 block">Group Intel</label>
              <div className="flex flex-wrap gap-2">
                {allModels.map(modelId => (
                  <div key={modelId} className="px-2 py-1 rounded-lg bg-white/5 border border-white/5 text-[10px] text-gray-400">
                    <span className="text-white font-medium">{getModelDisplayName(modelId)}</span>
                    <span className="mx-1 opacity-30">|</span>
                    <span className="opacity-70">{getProviderDisplayName(modelId)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Combined Tools Section */}
            <div className="glass-panel p-4 rounded-2xl">
              <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-2 block">Capabilities</label>
              {allTools.length > 0 ? (
                <AllToolsDisplay tools={allTools} />
              ) : (
                <p className="text-gray-500 text-xs italic">No tools active</p>
              )}
            </div>

            {/* Actions for regular groups */}
            {!group.isSystem && (
              <div className="pt-4 pb-8 space-y-3">
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="w-full py-3 rounded-xl bg-red-500/10 text-red-400 text-sm font-medium hover:bg-red-500/20 border border-red-500/20 transition-all flex items-center justify-center gap-2"
                >
                  <DeleteIcon className="w-4 h-4" /> Delete Group
                </button>
              </div>
            )}
          </div>
        ) : (
          /* ===== WORK TAB ===== */
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-2 block">Group Chat Intervals</label>

            {intervalsLoading ? (
              <div className="py-16 flex flex-col items-center justify-center opacity-40">
                <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mb-4" />
                <p className="text-sm">Scanning snapshots...</p>
              </div>
            ) : intervals.length === 0 ? (
              <div className="py-16 flex flex-col items-center justify-center text-center glass-panel rounded-2xl border-dashed">
                <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mb-4 text-gray-600">
                  <ClockIcon />
                </div>
                <p className="text-gray-400 text-sm">No snapshots archived</p>
                <p className="text-gray-600 text-xs mt-1">Use the (+) menu during group chats</p>
              </div>
            ) : (
              <div className="space-y-3">
                {intervals.map(interval => (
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
                          <DeleteIcon className="w-3.5 h-3.5" />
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
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[150] p-4 backdrop-blur-sm">
          <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl max-w-sm w-full p-8 animate-in fade-in zoom-in-95 duration-200 shadow-2xl">
            <h3 className="text-white text-xl font-medium mb-2">Confirm Termination?</h3>
            <p className="text-gray-500 text-sm mb-8 leading-relaxed">
              Permanent deletion of <span className="text-white font-bold">{group.name}</span> will purge all group configuration. This cannot be reversed.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-3 rounded-xl bg-[#111] text-white border border-white/5 hover:bg-white/10 transition-all"
              >
                Abort
              </button>
              <button
                onClick={() => {
                  onDeleteGroup?.(group.id);
                  setShowDeleteConfirm(false);
                  onClose();
                }}
                className="flex-1 py-3 rounded-xl bg-red-500 text-black font-bold hover:bg-red-400 transition-all shadow-lg shadow-red-500/20"
              >
                Delete Group
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Icons
const AudiGroupIcon = () => (
  <svg className="w-10 h-10 text-cyan-400" viewBox="0 0 24 24" fill="none">
    <path d="M12 4L16 8L12 12L8 8L12 4Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.1" transform="translate(0, -2)" />
    <path d="M12 4L16 8L12 12L8 8L12 4Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.1" transform="translate(4, 4)" />
    <path d="M12 4L16 8L12 12L8 8L12 4Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.1" transform="translate(-4, 4)" />
    <path d="M12 4L16 8L12 12L8 8L12 4Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.1" transform="translate(0, 10)" />
  </svg>
);

const ClockIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const DeleteIcon = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

export default GroupProfilePanel;
