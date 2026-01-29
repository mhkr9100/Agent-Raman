import React, { useState, useRef, useEffect } from 'react';
import { Agent, Group, GlobalTask, TaskPriority, TaskRecurrence } from '../types';
import { themeClasses } from '../constants/theme';
import { XMarkIcon } from './icons/XMarkIcon';

interface AttachmentMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onAttachFile: () => void;
  onCreateTask: (task: Omit<GlobalTask, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => void;
  agents: Agent[];
  groups: Group[];
  currentAgent?: Agent | null;
  currentGroup?: Group | null;
}

interface TaskFormData {
  title: string;
  description: string;
  agentId?: string;
  groupId?: string;
  priority: TaskPriority;
  dueDate: string;
  dueTime: string;
  recurrence: TaskRecurrence;
}

export const AttachmentMenu: React.FC<AttachmentMenuProps> = ({
  isOpen,
  onClose,
  onAttachFile,
  onCreateTask,
  agents,
  groups,
  currentAgent,
  currentGroup
}) => {
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskForm, setTaskForm] = useState<TaskFormData>({
    title: '',
    description: '',
    agentId: currentAgent?.id || '',
    groupId: currentGroup?.id || '',
    priority: 'medium',
    dueDate: new Date().toISOString().split('T')[0],
    dueTime: new Date().toTimeString().slice(0, 5),
    recurrence: 'none'
  });

  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  useEffect(() => {
    // Reset form when menu opens
    if (isOpen && !showTaskForm) {
      setTaskForm({
        title: '',
        description: '',
        agentId: currentAgent?.id || '',
        groupId: currentGroup?.id || '',
        priority: 'medium',
        dueDate: new Date().toISOString().split('T')[0],
        dueTime: new Date().toTimeString().slice(0, 5),
        recurrence: 'none'
      });
    }
  }, [isOpen, showTaskForm, currentAgent, currentGroup]);

  if (!isOpen) return null;

  const handleTaskSubmit = () => {
    if (!taskForm.title.trim()) return;

    const dueDateTime = taskForm.dueDate && taskForm.dueTime 
      ? new Date(`${taskForm.dueDate}T${taskForm.dueTime}`).getTime()
      : undefined;

    onCreateTask({
      title: taskForm.title.trim(),
      description: taskForm.description.trim() || undefined,
      agentId: taskForm.agentId || undefined,
      groupId: taskForm.groupId || undefined,
      priority: taskForm.priority,
      status: 'pending',
      dueDate: dueDateTime,
      recurrence: taskForm.recurrence,
      tags: undefined
    });

    setShowTaskForm(false);
    onClose();
  };

  const handleAgentChange = (agentId: string) => {
    setTaskForm(prev => ({
      ...prev,
      agentId: agentId || undefined,
      groupId: agentId ? undefined : prev.groupId
    }));
  };

  const handleGroupChange = (groupId: string) => {
    setTaskForm(prev => ({
      ...prev,
      groupId: groupId || undefined,
      agentId: groupId ? undefined : prev.agentId
    }));
  };

  if (showTaskForm) {
    return (
      <div className="fixed inset-0 bg-black/80 z-[110] flex items-center justify-center p-4 backdrop-blur-sm">
        <div
          ref={menuRef}
          className="w-full max-w-md bg-[#0a0a0a] border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
                <svg className="w-5 h-5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <div>
                <h3 className="text-white font-semibold">Create Task</h3>
                <p className="text-white/50 text-xs">Schedule a directive for an agent</p>
              </div>
            </div>
            <button
              onClick={() => setShowTaskForm(false)}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors"
            >
              <XMarkIcon className="w-5 h-5 text-white/60" />
            </button>
          </div>

          {/* Form */}
          <div className="p-4 space-y-4 max-h-[70vh] overflow-y-auto">
            {/* Primary Objective */}
            <div>
              <label className="block text-white/70 text-sm mb-2">Primary Objective *</label>
              <input
                type="text"
                value={taskForm.title}
                onChange={(e) => setTaskForm(prev => ({ ...prev, title: e.target.value }))}
                placeholder="What should the agent accomplish?"
                className="w-full px-4 py-3 bg-black border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all"
                autoFocus
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-white/70 text-sm mb-2">Description</label>
              <textarea
                value={taskForm.description}
                onChange={(e) => setTaskForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Additional context or instructions..."
                rows={3}
                className="w-full px-4 py-3 bg-black border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all resize-none"
              />
            </div>

            {/* Date and Time */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-white/70 text-sm mb-2">Date</label>
                <input
                  type="date"
                  value={taskForm.dueDate}
                  onChange={(e) => setTaskForm(prev => ({ ...prev, dueDate: e.target.value }))}
                  className="w-full px-4 py-3 bg-black border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all"
                />
              </div>
              <div>
                <label className="block text-white/70 text-sm mb-2">Time</label>
                <input
                  type="time"
                  value={taskForm.dueTime}
                  onChange={(e) => setTaskForm(prev => ({ ...prev, dueTime: e.target.value }))}
                  className="w-full px-4 py-3 bg-black border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all"
                />
              </div>
            </div>

            {/* Agent Selection */}
            <div>
              <label className="block text-white/70 text-sm mb-2">Select Agent</label>
              {currentGroup ? (
                <div className="space-y-2">
                  <select
                    value={taskForm.groupId || ''}
                    onChange={(e) => handleGroupChange(e.target.value)}
                    className="w-full px-4 py-3 bg-black border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all appearance-none cursor-pointer"
                  >
                    <option value={currentGroup.id}>{currentGroup.name} (Group)</option>
                  </select>
                  <p className="text-xs text-white/40">Or select individual agent:</p>
                  <select
                    value={taskForm.agentId || ''}
                    onChange={(e) => handleAgentChange(e.target.value)}
                    className="w-full px-4 py-3 bg-black border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all appearance-none cursor-pointer"
                  >
                    <option value="">Select from group agents</option>
                    {currentGroup.agents.map((agent) => (
                      <option key={agent.id} value={agent.id}>
                        {agent.icon} {agent.name}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <select
                  value={taskForm.agentId || ''}
                  onChange={(e) => handleAgentChange(e.target.value)}
                  className="w-full px-4 py-3 bg-black border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all appearance-none cursor-pointer"
                >
                  <option value={currentAgent?.id || ''}>{currentAgent?.icon} {currentAgent?.name} (Current)</option>
                  {agents.filter(a => a.id !== currentAgent?.id).map((agent) => (
                    <option key={agent.id} value={agent.id}>
                      {agent.icon} {agent.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Recurring */}
            <div>
              <label className="block text-white/70 text-sm mb-2">Recurring</label>
              <select
                value={taskForm.recurrence}
                onChange={(e) => setTaskForm(prev => ({ ...prev, recurrence: e.target.value as TaskRecurrence }))}
                className="w-full px-4 py-3 bg-black border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all appearance-none cursor-pointer"
              >
                <option value="none">One-time</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 p-4 border-t border-white/10 bg-white/5">
            <button
              onClick={() => setShowTaskForm(false)}
              className="px-4 py-2 text-white/60 hover:text-white text-sm font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleTaskSubmit}
              disabled={!taskForm.title.trim()}
              className={`px-6 py-2 rounded-xl font-medium text-sm transition-all ${
                taskForm.title.trim()
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-black hover:from-amber-400 hover:to-amber-500 shadow-lg shadow-amber-500/25'
                  : 'bg-white/10 text-white/30 cursor-not-allowed'
              }`}
            >
              Create Task
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div
        ref={menuRef}
        className={`absolute bottom-full left-0 mb-2 ${themeClasses.bgTertiary} rounded-xl shadow-2xl z-50 py-2 border ${themeClasses.borderDefault} w-[200px] animate-scale-in`}
      >
        <AttachMenuItem
          icon={<DocumentIcon />}
          color="#58A6FF"
          onClick={() => {
            onAttachFile();
            onClose();
          }}
        >
          Attach
        </AttachMenuItem>
        
        <AttachMenuItem
          icon={<TaskIcon />}
          color="#F59E0B"
          onClick={() => setShowTaskForm(true)}
        >
          Task
        </AttachMenuItem>
        
        <AttachMenuItem
          icon={<IntervalIcon />}
          color="#10B981"
          onClick={() => {
            // Handle Chat Interval - this could open another modal or trigger save
            console.log('Chat Interval clicked');
            onClose();
          }}
        >
          Chat Interval
        </AttachMenuItem>
      </div>
    </>
  );
};

const AttachMenuItem: React.FC<{
  icon: React.ReactNode;
  color: string;
  children: React.ReactNode;
  onClick: () => void;
}> = ({ icon, color, children, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full px-4 py-2.5 flex items-center gap-3 ${themeClasses.hoverBg} transition-colors text-left`}
  >
    <span
      className="w-10 h-10 rounded-xl flex items-center justify-center"
      style={{ backgroundColor: color + '33' }}
    >
      <span style={{ color }}>{icon}</span>
    </span>
    <span className={`${themeClasses.textPrimary} text-sm font-medium`}>{children}</span>
  </button>
);

const DocumentIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
    <path d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V8L14 2ZM16 18H8V16H16V18ZM16 14H8V12H16V14ZM13 9V3.5L18.5 9H13Z" />
  </svg>
);

const TaskIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IntervalIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
    <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default AttachmentMenu;