import React, { useState } from 'react';
import { GlobalTask, TaskStatus, Agent, Group } from '../types';
import { TaskItem } from './TaskItem';
import { TaskModal } from './TaskModal';

interface TasksPanelProps {
  tasks: GlobalTask[];
  agents: Agent[];
  groups: Group[];
  onAddTask: (task: Omit<GlobalTask, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => void;
  onUpdateTask: (taskId: string, updates: Partial<GlobalTask>) => void;
  onDeleteTask: (taskId: string) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
}

type FilterTab = 'all' | 'pending' | 'completed';

export const TasksPanel: React.FC<TasksPanelProps> = ({
  tasks,
  agents,
  groups,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onStatusChange,
}) => {
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState<GlobalTask | null>(null);
  const [activeTab, setActiveTab] = useState<FilterTab>('all');

  const filteredTasks = tasks.filter((task) => {
    if (activeTab === 'pending') return task.status === 'pending' || task.status === 'in_progress';
    if (activeTab === 'completed') return task.status === 'completed' || task.status === 'cancelled';
    return true;
  });

  const handleEdit = (task: GlobalTask) => {
    setEditingTask(task);
    setShowModal(true);
  };

  const handleSave = (taskData: Omit<GlobalTask, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => {
    if (editingTask) {
      onUpdateTask(editingTask.id, taskData);
    } else {
      onAddTask(taskData);
    }
    setEditingTask(null);
    setShowModal(false);
  };

  const pendingCount = tasks.filter(t => t.status === 'pending' || t.status === 'in_progress').length;
  const completedCount = tasks.filter(t => t.status === 'completed' || t.status === 'cancelled').length;

  return (
    <div className="h-full flex flex-col bg-black">
      {/* Header */}
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-white font-semibold text-lg">Tasks</h2>
            <p className="text-white/50 text-xs">Scheduled agent directives</p>
          </div>
          <button
            onClick={() => { setEditingTask(null); setShowModal(true); }}
            className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-cyan-600 text-black font-medium text-sm rounded-xl hover:from-cyan-400 hover:to-cyan-500 transition-all shadow-lg shadow-cyan-500/25"
          >
            + New Task
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-white/5 rounded-xl p-1">
          {([
            { id: 'all', label: 'All', count: tasks.length },
            { id: 'pending', label: 'Pending', count: pendingCount },
            { id: 'completed', label: 'Done', count: completedCount },
          ] as { id: FilterTab; label: string; count: number }[]).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-cyan-500/20 text-cyan-400'
                  : 'text-white/50 hover:text-white hover:bg-white/5'
              }`}
            >
              {tab.label}
              <span className={`ml-1.5 px-1.5 py-0.5 rounded-md text-[10px] ${
                activeTab === tab.id ? 'bg-cyan-500/30' : 'bg-white/10'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Task List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-white/20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <p className="text-white/40 text-sm mb-2">
              {activeTab === 'all' ? 'No tasks yet' : activeTab === 'pending' ? 'No pending tasks' : 'No completed tasks'}
            </p>
            <p className="text-white/20 text-xs">
              {activeTab === 'all' && 'Create a task to schedule agent directives'}
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              agents={agents}
              groups={groups}
              onEdit={handleEdit}
              onDelete={onDeleteTask}
              onStatusChange={onStatusChange}
            />
          ))
        )}
      </div>

      {/* Modal */}
      <TaskModal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditingTask(null); }}
        onSave={handleSave}
        task={editingTask}
        agents={agents}
        groups={groups}
      />
    </div>
  );
};
