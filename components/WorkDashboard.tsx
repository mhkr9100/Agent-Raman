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
        <div className={`h-full flex flex-col ${themeClasses.bgPrimary} overflow-y-auto px-6 py-10`}>
            <div className="max-w-6xl mx-auto w-full">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                    <div>
                        <h1 className="text-4xl font-light text-white mb-2 tracking-tight">Mission Control</h1>
                        <p className="text-slate-500 font-light text-lg">Orchestrate and monitor autonomous agent operations</p>
                    </div>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="px-8 py-3.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-medium hover:bg-cyan-500/20 transition-all shadow-lg shadow-cyan-500/5 flex items-center gap-2 group"
                    >
                        <PlusIcon />
                        <span>Deploy New Mission</span>
                    </button>
                </div>

                {/* Status Navigation */}
                <div className="flex items-center gap-1 mb-8 p-1 bg-black/40 rounded-2xl border border-white/5 w-fit">
                    {(['all', 'pending', 'completed'] as const).map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-6 py-2 rounded-xl text-sm font-medium transition-all ${filter === f ? 'bg-white/10 text-white shadow-xl' : 'text-slate-500 hover:text-slate-300'}`}
                        >
                            {f.charAt(0).toUpperCase() + f.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Missions Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filteredTasks.map(task => (
                        <div key={task.id} className={`group/card relative glass-panel p-6 rounded-3xl border border-white/5 transition-all duration-500 hover:border-cyan-500/20 hover:shadow-[0_0_40px_rgba(34,211,238,0.05)] ${task.status === 'processing' ? 'ring-1 ring-cyan-500/30' : ''}`}>
                            {/* Card Header */}
                            <div className="flex items-start justify-between mb-6">
                                <div className="flex items-center gap-4">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 ${task.status === 'processing' ? 'bg-cyan-500/20 text-cyan-400 animate-pulse ring-4 ring-cyan-500/5' : 'bg-slate-500/10 text-slate-500 group-hover/card:bg-slate-500/20 group-hover/card:text-slate-300'}`}>
                                        <StatusIcon status={task.status as any} />
                                    </div>
                                    <div>
                                        <h3 className="text-white font-medium group-hover/card:text-cyan-400 transition-colors uppercase tracking-wider text-xs mb-1">{getAgentName(task.agentId)}</h3>
                                        <div className="flex items-center gap-2">
                                            <span className={`w-1.5 h-1.5 rounded-full ${task.status === 'processing' ? 'bg-cyan-400 anim-ping' : (task.status === 'done' ? 'bg-green-400' : 'bg-slate-600')}`} />
                                            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">{task.status}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-[10px] font-mono text-slate-600 bg-black/20 px-2 py-1 rounded-md">
                                    {new Date(task.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                            </div>

                            {/* Description */}
                            <div className="mb-6">
                                <p className="text-slate-300 text-sm leading-relaxed line-clamp-3 min-h-[60px] font-light italic">
                                    "{task.description}"
                                </p>
                            </div>

                            {/* Footer Actions */}
                            <div className="flex items-center justify-between pt-5 border-t border-white/5">
                                {task.status === 'done' ? (
                                    <button
                                        onClick={() => setExpandedTask(expandedTask === task.id ? null : task.id)}
                                        className="px-4 py-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 text-xs font-medium hover:bg-cyan-500/20 transition-all"
                                    >
                                        {expandedTask === task.id ? 'Close Logs' : 'View Outcome'}
                                    </button>
                                ) : (
                                    <div className="flex items-center gap-2 text-slate-600 text-[10px] uppercase font-bold">
                                        {task.status === 'scheduled' ? (
                                            <> <div className="w-1 h-1 rounded-full bg-slate-600" /> Standby </>
                                        ) : (
                                            <> <div className="w-1 h-1 rounded-full bg-cyan-400 animate-pulse" /> Operating </>
                                        )}
                                    </div>
                                )}

                                {(task.status === 'scheduled' || task.status === 'done' || task.status === 'failed') && (
                                    <button
                                        onClick={() => onCancelTask(task.id)}
                                        className="p-2 rounded-xl text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover/card:opacity-100"
                                        title="Terminate Mission"
                                    >
                                        <DeleteIcon />
                                    </button>
                                )}
                            </div>

                            {/* Expanded Result */}
                            {expandedTask === task.id && task.result && (
                                <div className="mt-4 animate-in fade-in slide-in-from-top-4 duration-300">
                                    <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-4">
                                        <pre className="text-xs text-slate-400 font-mono whitespace-pre-wrap max-h-52 overflow-y-auto custom-scrollbar leading-relaxed">
                                            {task.result}
                                        </pre>
                                        {onInjectResult && (
                                            <button
                                                onClick={() => { onInjectResult(task.result!); }}
                                                className="w-full py-2.5 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 border border-cyan-500/20"
                                            >
                                                Deploy to Core Chat
                                            </button>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {tasks.length === 0 && (
                    <div className="text-center py-32 glass-panel rounded-[40px] border-dashed border-white/10">
                        <div className="w-16 h-16 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-6 text-slate-700">
                            <StatusIcon status="scheduled" />
                        </div>
                        <h3 className="text-white font-medium mb-1">No Active Missions</h3>
                        <p className="text-slate-500 text-sm font-light">Deploy your first autonomous agent mission to begin operations.</p>
                    </div>
                )}
            </div>

            {/* Create Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-300 px-4">
                    <div className="w-full max-w-lg bg-[#0A0A0A] border border-white/10 p-8 rounded-[32px] shadow-2xl animate-in zoom-in-95 duration-300 relative">
                        <button
                            onClick={() => setShowCreateModal(false)}
                            className="absolute top-6 right-6 p-2 rounded-xl hover:bg-white/5 text-slate-500 transition-colors"
                        >
                            <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none"><path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                        </button>
                        <h2 className="text-2xl font-light text-white mb-2">Initialize Mission</h2>
                        <p className="text-slate-500 text-sm mb-8 font-light">Configure the parameters for your autonomous operational unit.</p>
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

// Icons & Components
const StatusIcon: React.FC<{ status: 'scheduled' | 'processing' | 'done' | 'failed' }> = ({ status }) => {
    switch (status) {
        case 'processing': return <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
        case 'done': return <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M5 13l4 4L19 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
        case 'failed': return <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
        default: return <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M5 12h14m-14 0l4 4m-4-4l4-4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="rotate-180 origin-center" /></svg>;
    }
};

const PlusIcon = () => (<svg className="w-4 h-4" viewBox="0 0 20 20" fill="none"><path d="M10 4V16M4 10H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>);
const DeleteIcon = () => (<svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>);
