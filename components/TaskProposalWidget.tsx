/**
 * TaskProposalWidget - Orchestra v3.5 Task Mode Approval UI
 *
 * IDE-style widget that shows when an agent wants to use an ACTION tool.
 * Displays the exact arguments and waits for user approval.
 */

import React from 'react';
import { TaskProposal, ToolType } from '../types';

interface TaskProposalWidgetProps {
  proposal: TaskProposal;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

// Tool type to icon/color mapping
const TOOL_STYLES: Record<ToolType, { icon: string; color: string; label: string }> = {
  web_search: { icon: '🔍', color: '#22D3EE', label: 'Web Search' },
  url_fetch: { icon: '🌐', color: '#818CF8', label: 'URL Fetch' },
  code_execution: { icon: '💻', color: '#F97316', label: 'Code Execution' },
  vision: { icon: '👁️', color: '#8B5CF6', label: 'Vision Analysis' },
  calculator: { icon: '🧮', color: '#10B981', label: 'Calculator' },
  json_parser: { icon: '📋', color: '#6366F1', label: 'JSON Parser' },
  weather: { icon: '🌤️', color: '#0EA5E9', label: 'Weather' },
  news: { icon: '📰', color: '#EC4899', label: 'News' },
  image_generation: { icon: '🎨', color: '#D946EF', label: 'Image Generation' },
  file_read: { icon: '📁', color: '#14B8A6', label: 'File Read' },
  api_call: { icon: '🔗', color: '#F59E0B', label: 'API Call' }
};

export const TaskProposalWidget: React.FC<TaskProposalWidgetProps> = ({
  proposal,
  onApprove,
  onReject
}) => {
  const toolStyle = TOOL_STYLES[proposal.toolType] || { icon: '⚡', color: '#22D3EE', label: 'Action' };

  const renderArguments = () => {
    return Object.entries(proposal.arguments).map(([key, value]) => (
      <div key={key} className="flex items-start gap-2 py-1.5 border-b border-white/5 last:border-0">
        <span className="text-cyan-400 font-mono text-xs min-w-[100px]">{key}:</span>
        <span className="text-gray-300 text-xs font-mono break-all">
          {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
        </span>
      </div>
    ));
  };

  return (
    <div className="bg-[#0a0a0a] border border-red-500/30 rounded-xl overflow-hidden">
      {/* Header - Red state indicator */}
      <div className="bg-red-500/10 border-b border-red-500/20 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          <span className="text-red-400 text-xs font-medium uppercase tracking-wider">
            Task Proposal • Awaiting Approval
          </span>
        </div>
        <span className="text-gray-500 text-xs font-mono">
          {new Date(proposal.createdAt).toLocaleTimeString()}
        </span>
      </div>

      {/* Agent Info */}
      <div className="px-4 py-3 border-b border-white/5">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{toolStyle.icon}</span>
          <div>
            <p className="text-white text-sm font-medium">
              {proposal.agentName} requests permission
            </p>
            <p className="text-gray-400 text-xs">
              I have formulated a strategic plan.
            </p>
          </div>
        </div>
      </div>

      {/* Tool Info */}
      <div className="px-4 py-3 bg-white/[0.02] border-b border-white/5">
        <div className="flex items-center gap-2 mb-2">
          <div
            className="px-2 py-1 rounded text-xs font-medium"
            style={{ backgroundColor: `${toolStyle.color}20`, color: toolStyle.color }}
          >
            {toolStyle.label}
          </div>
          <span className="text-gray-500 text-xs">→</span>
          <span className="text-gray-300 text-xs">{proposal.toolName}</span>
        </div>
        <p className="text-gray-400 text-sm">{proposal.description}</p>
      </div>

      {/* Arguments - IDE style */}
      <div className="px-4 py-3">
        <div className="flex items-center gap-2 mb-2">
          <svg className="w-3.5 h-3.5 text-gray-500" viewBox="0 0 20 20" fill="none">
            <path d="M3 5L7 9L3 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M10 17H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="text-gray-500 text-xs font-medium uppercase tracking-wider">
            Execution Arguments
          </span>
        </div>
        <div className="bg-black/30 rounded-lg p-3 font-mono">
          {renderArguments()}
        </div>
      </div>

      {/* Actions */}
      <div className="px-4 py-3 bg-white/[0.02] border-t border-white/5 flex items-center justify-end gap-2">
        <button
          onClick={() => onReject(proposal.id)}
          className="px-4 py-2 text-gray-400 hover:text-white text-sm font-medium transition-colors"
        >
          Reject
        </button>
        <button
          onClick={() => onApprove(proposal.id)}
          className="px-4 py-2 bg-gradient-to-r from-cyan-400 to-indigo-500 text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity flex items-center gap-2"
        >
          <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
            <path d="M10 2L10 18M10 18L16 12M10 18L4 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" transform="rotate(180 10 10)" />
          </svg>
          Initiate Execution
        </button>
      </div>
    </div>
  );
};

/**
 * Compact version for the sidebar/notification area
 */
export const TaskProposalBadge: React.FC<{
  count: number;
  onClick: () => void;
}> = ({ count, onClick }) => {
  if (count === 0) return null;

  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 px-3 py-2 bg-red-500/10 border border-red-500/30 rounded-lg hover:bg-red-500/20 transition-colors"
    >
      <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
      <span className="text-red-400 text-xs font-medium">
        {count} Task{count !== 1 ? 's' : ''} Pending
      </span>
    </button>
  );
};

export default TaskProposalWidget;
