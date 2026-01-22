import React, { useState } from 'react';
import { EllipsisVerticalIcon } from './icons/EllipsisVerticalIcon';
import { GlobalTask, TaskStatus, Agent, Group } from '../types';

interface TaskItemProps {
  task: GlobalTask;
  agents: Agent[];
  groups: Group[];
  onEdit: (task: GlobalTask) => void;
  onDelete: (taskId: string) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
}

const PRIORITY_STYLES = {
  low: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  medium: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
  high: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  urgent: 'bg-red-500/20 text-red-400 border-red-500/30',
};

const STATUS_STYLES = {
  pending: 'bg-white/10 text-white/60',
  in_progress: 'bg-cyan-500/20 text-cyan-400',
  completed: 'bg-emerald-500/20 text-emerald-400',
  cancelled: 'bg-white/5 text-white/40 line-through',
};

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  agents,
  groups,
  onEdit,
  onDelete,
  onStatusChange,
}) => {
  const [showMenu, setShowMenu] = useState(false);

  const assignedAgent = task.agentId ? agents.find(a => a.id === task.agentId) : null;
  const assignedGroup = task.groupId ? groups.find(g => g.id === task.groupId) : null;

  const formatDate = (timestamp?: number) => {
    if (!timestamp) return null;
    const date = new Date(timestamp);
    const now = new Date();
    const diffDays = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { text: 'Overdue', isOverdue: true };
    if (diffDays === 0) return { text: 'Today', isOverdue: false };
    if (diffDays === 1) return { text: 'Tomorrow', isOverdue: false };
    if (diffDays < 7) return { text: `${diffDays} days`, isOverdue: false };
    return { text: date.toLocaleDateString(), isOverdue: false };
  };

  const dueInfo = formatDate(task.dueDate);
  const isCompleted = task.status === 'completed' || task.status === 'cancelled';

  const handleStatusToggle = () => {
    if (task.status === 'completed') {
      onStatusChange(task.id, 'pending');
    } else if (task.status === 'pending') {
      onStatusChange(task.id, 'in_progress');
    } else if (task.status === 'in_progress') {
      onStatusChange(task.id, 'completed');
    }
  };

  return (
    <div
      className={`group relative p-3 rounded-xl border transition-all ${
        isCompleted
          ? 'bg-white/5 border-white/5 opacity-60'
          : 'bg-[#0a0a0a] border-white/10 hover:border-white/20'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <button
          onClick={handleStatusToggle}
          className={`mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all ${
            isCompleted
              ? 'bg-cyan-500 border-cyan-500'
              : task.status === 'in_progress'
              ? 'border-cyan-400 bg-cyan-500/20'
              : 'border-white/30 hover:border-cyan-400'
          }`}
        >
          {task.status === 'completed' && (
            <svg className="w-3 h-3 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          )}
          {task.status === 'in_progress' && (
            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          )}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className={`font-medium text-sm ${isCompleted ? 'text-white/40 line-through' : 'text-white'}`}>
              {task.title}
            </h4>

            {/* Menu */}
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-1 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-white/10 transition-all"
              >
                <EllipsisVerticalIcon className="w-4 h-4 text-white/60" />
              </button>

              {showMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                  <div className="absolute right-0 top-full mt-1 w-36 bg-[#111] border border-white/10 rounded-xl shadow-xl z-20 py-1 overflow-hidden">
                    <button
                      onClick={() => { onEdit(task); setShowMenu(false); }}
                      className="w-full px-3 py-2 text-left text-sm text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => { onStatusChange(task.id, task.status === 'cancelled' ? 'pending' : 'cancelled'); setShowMenu(false); }}
                      className="w-full px-3 py-2 text-left text-sm text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      {task.status === 'cancelled' ? 'Restore' : 'Cancel'}
                    </button>
                    <button
                      onClick={() => { onDelete(task.id); setShowMenu(false); }}
                      className="w-full px-3 py-2 text-left text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {task.description && (
            <p className={`text-xs mt-1 line-clamp-2 ${isCompleted ? 'text-white/30' : 'text-white/50'}`}>
              {task.description}
            </p>
          )}

          {/* Meta info */}
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            {/* Priority */}
            <span className={`px-2 py-0.5 rounded-md text-xs font-medium border ${PRIORITY_STYLES[task.priority]}`}>
              {task.priority}
            </span>

            {/* Status */}
            <span className={`px-2 py-0.5 rounded-md text-xs ${STATUS_STYLES[task.status]}`}>
              {task.status.replace('_', ' ')}
            </span>

            {/* Due date */}
            {dueInfo && (
              <span className={`px-2 py-0.5 rounded-md text-xs ${
                dueInfo.isOverdue ? 'bg-red-500/20 text-red-400' : 'bg-white/10 text-white/60'
              }`}>
                {dueInfo.text}
              </span>
            )}

            {/* Recurrence */}
            {task.recurrence !== 'none' && (
              <span className="px-2 py-0.5 rounded-md text-xs bg-indigo-500/20 text-indigo-400 flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                {task.recurrence}
              </span>
            )}
          </div>

          {/* Assignment */}
          {(assignedAgent || assignedGroup) && (
            <div className="flex items-center gap-1.5 mt-2 text-xs text-white/50">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              {assignedAgent ? (
                <span>{assignedAgent.icon} {assignedAgent.name}</span>
              ) : assignedGroup ? (
                <span>{assignedGroup.name}</span>
              ) : null}
            </div>
          )}

          {/* Tags */}
          {task.tags && task.tags.length > 0 && (
            <div className="flex items-center gap-1 mt-2 flex-wrap">
              {task.tags.map((tag, idx) => (
                <span key={idx} className="px-1.5 py-0.5 rounded text-xs bg-white/5 text-white/40">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
