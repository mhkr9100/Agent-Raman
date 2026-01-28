import React, { useState, useMemo } from 'react';
import { Group, Agent } from '../types';
import { getProviderColor } from '../constants/theme';
import { getModelDisplayName, getProviderDisplayName } from '../constants';
import { AllToolsDisplay } from './PowerBadge';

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
        <h2 className="text-white text-lg font-medium">Group Details</h2>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto hidden-scrollbar">
        {/* Avatar & Name Section */}
        <div className="flex flex-col items-center py-8 bg-black">
          <div className="w-[120px] h-[120px] rounded-3xl bg-slate-500/10 border border-slate-500/20 flex items-center justify-center text-slate-400 mb-6 transition-transform duration-300 hover:scale-105 shadow-[0_0_30px_rgba(100,116,139,0.1)]">
            <AudiGroupIcon />
          </div>
          <h3 className="text-white text-2xl font-semibold mb-2">{group.name}</h3>
          <div className="flex items-center gap-3 text-sm">
            <div className="flex items-center gap-1.5 text-gray-400">
              <span className="text-xs uppercase tracking-widest">{group.agents.length} Agents</span>
            </div>
          </div>
        </div>

        {/* Description Section */}
        {group.description && (
          <Section title="Description">
            <div className="px-5 py-3">
              <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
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
                className="px-5 py-3 flex items-center gap-3 hover:bg-white/5 transition-colors duration-200 cursor-pointer group"
                onClick={() => onEditAgent?.(agent)}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-xs font-bold transition-transform duration-200 group-hover:scale-105"
                  style={{ backgroundColor: `${getProviderColor(agent.provider)}20`, border: `1px solid ${getProviderColor(agent.provider)}40`, color: getProviderColor(agent.provider) }}
                >
                  {getInitials(agent.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate group-hover:text-cyan-400 transition-colors">{agent.name}</p>
                  <p className="text-gray-500 text-[11px] truncate capitalize">
                    {agent.role} • {getModelDisplayName(agent.model)}
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveAgent?.(agent.id);
                  }}
                  className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-white/10 transition-all duration-200"
                >
                  <svg className="w-4 h-4 text-gray-500 hover:text-red-400" viewBox="0 0 16 16" fill="none">
                    <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </Section>

        {/* Combined Models Section */}
        <Section title="Models in Group">
          <div className="px-5 py-3 flex flex-wrap gap-2">
            {allModels.map(modelId => (
              <div key={modelId} className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/5 text-[11px] text-gray-400">
                <span className="text-white font-medium">{getModelDisplayName(modelId)}</span>
                <span className="mx-1 opacity-30">|</span>
                <span className="opacity-70">{getProviderDisplayName(modelId)}</span>
              </div>
            ))}
          </div>
        </Section>

        {/* Combined Tools Section */}
        <Section title="Tools in Group">
          <div className="px-5 py-3">
            {allTools.length > 0 ? (
              <AllToolsDisplay tools={allTools} />
            ) : (
              <p className="text-gray-500 text-xs italic">No tools associated with this group.</p>
            )}
          </div>
        </Section>

        {/* Actions - Hide delete for system groups */}
        {!group.isSystem ? (
          <div className="px-5 py-8 space-y-3">
            <button
              onClick={() => onArchiveGroup?.(group.id)}
              className="w-full py-3 rounded-xl bg-white/5 text-gray-400 text-sm font-medium hover:bg-white/10 transition-all flex items-center justify-center gap-2"
            >
              <ArchiveIcon /> Archive Group
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="w-full py-3 rounded-xl bg-red-500/10 text-red-400 text-sm font-medium hover:bg-red-500/20 border border-red-500/20 transition-all flex items-center justify-center gap-2"
            >
              <ExitIcon /> Delete Group
            </button>
          </div>
        ) : (
          <Section>
            <div className="px-5 py-4">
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
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl max-w-sm w-full p-6 animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-white text-lg font-medium mb-2">Delete "{group.name}"?</h3>
            <p className="text-gray-400 text-sm mb-6">
              This will permanently delete the group. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2.5 rounded-xl bg-[#111111] text-white border border-white/10 hover:bg-white/10 transition-all duration-200"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onDeleteGroup?.(group.id);
                  setShowDeleteConfirm(false);
                  onClose();
                }}
                className="flex-1 py-2.5 rounded-xl bg-red-500 text-white hover:bg-red-600 transition-all duration-200"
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
  <div className="py-4 border-b border-white/5">
    {title && (
      <div className="px-5 mb-1">
        <h4 className="text-[10px] text-gray-500 uppercase tracking-widest">{title}</h4>
      </div>
    )}
    {children}
  </div>
);

// Icons
const AudiGroupIcon = () => (
  <svg className="w-16 h-16" viewBox="0 0 24 24" fill="none">
    <path d="M12 4L16 8L12 12L8 8L12 4Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.1" transform="translate(0, -2)" />
    <path d="M12 4L16 8L12 12L8 8L12 4Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.1" transform="translate(4, 4)" />
    <path d="M12 4L16 8L12 12L8 8L12 4Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.1" transform="translate(-4, 4)" />
    <path d="M12 4L16 8L12 12L8 8L12 4Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.1" transform="translate(0, 10)" />
  </svg>
);

const ExitIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
    <path d="M3 5h14M8 5v10M12 5v10M5 5v11a2 2 0 002 2h6a2 2 0 002-2V5M7 3h6a1 1 0 011 1v1H6V4a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ArchiveIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
    <rect x="3" y="4" width="14" height="4" rx="1" stroke="currentColor" strokeWidth="1.5" />
    <path d="M4 8v8a2 2 0 002 2h8a2 2 0 002-2V8M8 12h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const SystemBadgeIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
    <path d="M10 2l7 3v5c0 4.418-3.134 8-7 8s-7-3.582-7-8V5l7-3z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default GroupProfilePanel;
