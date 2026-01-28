import React, { useState } from 'react';
import { Agent, Task } from '../types';
import { themeClasses } from '../constants/theme';
import { TaskForm } from './TaskForm';

interface WorkDashboardProps {
    tasks: Task[];
    agents: Agent[];
    onCreateTask: (agentId: string, description: string, time: number) => void;
    onCancelTask: (id: string) => void;
    onInjectResult?: (text: string) => void; // For putting result into chat
}

export const WorkDashboard: React.FC<WorkDashboardProps> = ({
    tasks, agents, onCreateTask, onCancelTask, onInjectResult
}) => {
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
    const [expandedTask, setExpandedTask] = useState<string | null>(null);

    const filteredTasks = tasks.filter(t => {
        if (filter === 'pending') return t.status === 'scheduled' || t.status === 'processing';
        if (filter === 'completed') return t.status === 'done' || t.status === 'failed';
        return true;
    });

    const getAgentName = (id: string) => agents.find(a => a.id === id)?.name || 'Unknown Agent';

    return (
        <div className={`h-full flex flex-col ${themeClasses.bgPrimary} overflow-y-auto px-6 py-8`}>
            <div className="max-w-6xl mx-auto w-full">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-light text-white mb-1">Work Dashboard</h1>
                        <p className="text-gray-400 font-light">Orchestrate autonomous agent missions</p>
                    </div>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="px-6 py-3 rounded-xl bg-cyan-500 text-black font-medium hover:bg-cyan-400 transition-colors shadow-lg shadow-cyan-500/20"
                    >
                        + New Mission
                    </button>
                </div>

                {/* Filters */}
                <div className="flex gap-2 mb-6 border-b border-white/5 pb-4">
                    {(['all', 'pending', 'completed'] as const).map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === f ? 'bg-white/10 text-white' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
                        >
                            {f.charAt(0).toUpperCase() + f.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {filteredTasks.map(task => (
                        <div key={task.id} className={`p-5 rounded-2xl border ${themeClasses.bgSecondary} transition-all duration-300 ${task.status === 'processing' ? 'border-cyan-500/50 shadow-[0_0_20px_rgba(34,211,238,0.1)]' : 'border-white/5 hover:border-white/10'}`}>
                            {/* Card Header */}
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${task.status === 'processing' ? 'bg-cyan-500/20 text-cyan-400 animate-pulse' : 'bg-white/5 text-gray-400'}`}>
                                        {task.status === 'processing' ? '⚙️' : (task.status === 'done' ? '✅' : (task.status === 'failed' ? '❌' : '⏳'))}
                                    </div>
                                    <div>
                                        <div className="text-white font-medium text-sm">{getAgentName(task.agentId)}</div>
                                        <div className="text-[10px] text-gray-500 uppercase tracking-wide font-medium mt-0.5">{task.status}</div>
                                    </div>
                                </div>
                                <div className="text-xs text-gray-500">
                                    {new Date(task.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                            </div>

                            {/* Description */}
                            <p className="text-gray-300 text-sm mb-4 line-clamp-2 min-h-[40px]">{task.description}</p>

                            {/* Footer Actions */}
                            <div className="flex items-center justify-between pt-4 border-t border-white/5">
                                {task.status === 'done' ? (
                                    <button
                                        onClick={() => setExpandedTask(expandedTask === task.id ? null : task.id)}
                                        className="text-cyan-400 text-xs hover:underline"
                                    >
                                        {expandedTask === task.id ? 'Hide Result' : 'View Result'}
                                    </button>
                                ) : (
                                    <span className="text-gray-600 text-xs">
                                        {task.status === 'scheduled' ? 'Waiting...' : 'Synthesizing...'}
                                    </span>
                                )}

                                {(task.status === 'scheduled' || task.status === 'done' || task.status === 'failed') && (
                                    <button
                                        onClick={() => onCancelTask(task.id)}
                                        className="text-gray-500 hover:text-red-400 transition-colors"
                                        title="Delete Task"
                                    >
                                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                    </button>
                                )}
                            </div>

                            {/* Expanded Result */}
                            {expandedTask === task.id && task.result && (
                                <div className="mt-4 p-3 rounded-xl bg-black/40 border border-white/5 animate-in fade-in slide-in-from-top-2">
                                    <div className="text-xs text-gray-300 font-mono whitespace-pre-wrap max-h-60 overflow-y-auto custom-scrollbar">
                                        {task.result}
                                    </div>
                                    {onInjectResult && (
                                        <button
                                            onClick={() => { onInjectResult(task.result!); }}
                                            className="mt-3 w-full py-2 bg-white/5 hover:bg-white/10 text-cyan-400 text-xs rounded-lg transition-colors flex items-center justify-center gap-2"
                                        >
                                            Inject to Chat
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {tasks.length === 0 && (
                    <div className="text-center py-20">
                        <p className="text-gray-500 font-light">No active missions running.</p>
                    </div>
                )}
            </div>

            {/* Create Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="w-full max-w-lg bg-[#0A0A0A] border border-white/10 p-6 rounded-2xl shadow-2xl animate-in fade-in zoom-in-95">
                        <h2 className="text-xl font-light text-white mb-6">Deploy New Mission</h2>
                        <TaskForm
                            agents={agents}
                            onCancel={() => setShowCreateModal(false)}
                            onSubmit={(agentId, desc, time) => {
                                onCreateTask(agentId, desc, time);
                                setShowCreateModal(false);
                            }}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};
