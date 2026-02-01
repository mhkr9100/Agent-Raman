import React, { useState } from 'react';
import { Agent, Task, ChatInterval } from '../types';
import { themeClasses } from '../constants/theme';
import { TaskForm } from './TaskForm';
import { useChatIntervals } from '../hooks/useChatIntervals';

interface MemoryDashboardProps {
    tasks: Task[];
    agents: Agent[];
    onCreateTask: (agentId: string, description: string, time: number) => void;
    onCancelTask: (id: string) => void;
    onInjectResult?: (text: string) => void;
    onRestoreInterval?: (interval: ChatInterval) => void;
}

export const MemoryDashboard: React.FC<MemoryDashboardProps> = ({
    tasks, agents, onCreateTask, onCancelTask, onInjectResult, onRestoreInterval
}) => {
    const [activeTab, setActiveTab] = useState<'tasks' | 'media' | 'preferences' | 'intervals'>('tasks');
    const { intervals, loading: intervalsLoading, deleteInterval } = useChatIntervals(null);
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
        <div className={`h-full flex flex-col ${themeClasses.bgPrimary} overflow-hidden`}>
            {/* Unified Header */}
            <header className="h-20 px-8 flex items-center justify-between bg-[#161B22]/50 backdrop-blur-xl border-b border-white/5 flex-shrink-0">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 border border-cyan-500/20 shadow-[0_0_20px_rgba(34,211,238,0.1)]">
                        <MemoryIcon />
                    </div>
                    <div>
                        <h1 className="text-2xl font-light text-white tracking-tight">Memory</h1>
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Neural Storage & Context</p>
                    </div>
                </div>

                <div className="flex gap-1 bg-black/40 p-1.5 rounded-2xl border border-white/5">
                    <TabButton active={activeTab === 'tasks'} onClick={() => setActiveTab('tasks')} label="Operations" icon={<TasksIcon />} />
                    <TabButton active={activeTab === 'media'} onClick={() => setActiveTab('media')} label="Assets" icon={<MediaIcon className="w-4 h-4" />} />
                    <TabButton active={activeTab === 'intervals'} onClick={() => setActiveTab('intervals')} label="Snapshots" icon={<ClockIcon />} />
                    <TabButton active={activeTab === 'preferences'} onClick={() => setActiveTab('preferences')} label="Preferences" icon={<UserIcon />} />
                </div>
            </header>

            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                <div className="max-w-6xl mx-auto w-full">
                    {activeTab === 'tasks' && (
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                            {/* Missions Section Header */}
                            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                                <div>
                                    <h2 className="text-3xl font-light text-white mb-2 tracking-tight">Mission Control</h2>
                                    <p className="text-slate-500 font-light text-base">Orchestrate and monitor autonomous agent operations</p>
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
                    )}

                    {activeTab === 'media' && (
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 py-12 text-center">
                            <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-6 text-slate-700">
                                <MediaIcon className="w-10 h-10" />
                            </div>
                            <h2 className="text-2xl font-light text-white mb-2 tracking-tight">Media Vault</h2>
                            <p className="text-slate-500 font-light text-base max-w-md mx-auto">Access all generated images, uploaded documents, and visual assets across your workspace.</p>
                            <div className="mt-12 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                                {/* Placeholder for media items */}
                                {[1, 2, 3, 4, 5, 6].map(i => (
                                    <div key={i} className="aspect-square bg-white/5 rounded-2xl border border-white/5 animate-pulse" />
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'intervals' && (
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                                <div>
                                    <h2 className="text-3xl font-light text-white mb-2 tracking-tight">Conversation Vault</h2>
                                    <p className="text-slate-500 font-light text-base">Browse and restore context snapshots across your workspace</p>
                                </div>
                            </div>

                            {intervalsLoading ? (
                                <div className="py-32 flex flex-col items-center justify-center opacity-40">
                                    <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mb-6" />
                                    <p className="text-lg">Accessing neural archives...</p>
                                </div>
                            ) : intervals.length === 0 ? (
                                <div className="text-center py-32 glass-panel rounded-[40px] border-dashed border-white/10">
                                    <div className="w-16 h-16 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-6 text-slate-700">
                                        <ClockIcon />
                                    </div>
                                    <h3 className="text-white font-medium mb-1">No Snapshots Found</h3>
                                    <p className="text-slate-500 text-sm font-light">Archive conversations from the chat interface to see them here.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {intervals.map(interval => (
                                        <div key={interval.id} className="group/interval glass-panel p-6 rounded-3xl border border-white/5 hover:border-cyan-500/30 transition-all duration-300">
                                            <div className="flex items-start justify-between mb-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 border border-cyan-500/10">
                                                        <ClockIcon />
                                                    </div>
                                                    <div>
                                                        <h4 className="text-white font-medium group-hover/interval:text-cyan-400 transition-colors">{interval.name}</h4>
                                                        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">{getAgentName(interval.targetId)}</p>
                                                    </div>
                                                </div>
                                                <span className="text-[10px] font-mono text-slate-600 bg-black/20 px-2 py-1 rounded-md">
                                                    {new Date(interval.createdAt).toLocaleDateString()}
                                                </span>
                                            </div>

                                            <p className="text-slate-400 text-xs mb-6 line-clamp-2 italic">
                                                {interval.messages.length} messages archived in this context snapshot.
                                            </p>

                                            <div className="flex items-center gap-3 pt-4 border-t border-white/5">
                                                <button
                                                    onClick={() => onRestoreInterval?.(interval)}
                                                    className="flex-1 py-2.5 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 text-xs font-bold rounded-xl transition-all border border-cyan-500/20"
                                                >
                                                    Restore Context
                                                </button>
                                                <button
                                                    onClick={() => deleteInterval(interval.id)}
                                                    className="p-2.5 rounded-xl bg-white/5 text-slate-500 hover:text-red-400 hover:bg-red-400/10 transition-all border border-transparent hover:border-red-400/20"
                                                >
                                                    <DeleteIcon />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                    {activeTab === 'preferences' && (
                        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="max-w-3xl">
                                <h2 className="text-3xl font-light text-white mb-2 tracking-tight">User Intelligence Profile</h2>
                                <p className="text-slate-500 font-light text-base mb-10">Prism synthesizes your interactions to build a personalized preference model.</p>

                                <div className="space-y-6">
                                    <PreferenceCard
                                        title="Core Persona"
                                        description="Synthesized understanding of your communication style and role."
                                        data="Professional, efficient, focused on high-level orchestration. Prefers concise technical updates."
                                    />
                                    <PreferenceCard
                                        title="Technical Preferences"
                                        description="Preferred stacks, languages, and technical constraints."
                                        data="React, TypeScript, AWS Architecture. Priority on clean code and system performance."
                                    />
                                    <PreferenceCard
                                        title="System Knowledge (MindMap)"
                                        description="Relationships between projects and agents."
                                        type="mindmap"
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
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

const TabButton: React.FC<{ active: boolean; onClick: () => void; label: string; icon: React.ReactNode }> = ({ active, onClick, label, icon }) => (
    <button
        onClick={onClick}
        className={`flex items-center gap-2.5 px-6 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${active ? 'bg-white/10 text-white shadow-lg border border-white/5' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'}`}
    >
        {icon}
        <span>{label}</span>
    </button>
);

const PreferenceCard: React.FC<{ title: string; description: string; data?: string; type?: 'text' | 'mindmap' }> = ({ title, description, data, type = 'text' }) => (
    <div className="p-6 rounded-3xl bg-white/5 border border-white/5 hover:border-cyan-500/10 transition-colors group">
        <h3 className="text-white font-medium mb-1 group-hover:text-cyan-400 transition-colors">{title}</h3>
        <p className="text-slate-500 text-xs mb-4">{description}</p>

        {type === 'text' ? (
            <div className="p-4 rounded-2xl bg-black/40 border border-white/5">
                <p className="text-slate-300 text-sm leading-relaxed font-light italic">"{data}"</p>
            </div>
        ) : (
            <div className="aspect-video rounded-2xl bg-black/40 border border-white/5 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-400 mx-auto mb-3 animate-pulse">
                        <MindMapIcon />
                    </div>
                    <p className="text-[10px] text-slate-600 uppercase tracking-widest font-bold">Neural Graph Generating...</p>
                </div>
            </div>
        )}
    </div>
);

// Icons
const MemoryIcon = () => (
    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path d="M12 2L2 7L12 12L22 7L12 2Z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M2 17L12 22L22 17" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M2 12L12 17L22 12" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const ClockIcon = () => (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path d="M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const TasksIcon = () => (<svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>);
const MediaIcon = ({ className }: { className?: string }) => (<svg className={className || "w-4 h-4"} viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="3" y="3" width="18" height="18" rx="2" ry="2" strokeWidth="1.5" /><circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" /><polyline points="21 15 16 10 5 21" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>);
const UserIcon = () => (<svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /><circle cx="12" cy="7" r="4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>);
const MindMapIcon = () => (
    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <circle cx="12" cy="12" r="3" strokeWidth="1.5" />
        <circle cx="12" cy="4" r="2" strokeWidth="1.5" />
        <circle cx="20" cy="12" r="2" strokeWidth="1.5" />
        <circle cx="12" cy="20" r="2" strokeWidth="1.5" />
        <circle cx="4" cy="12" r="2" strokeWidth="1.5" />
        <path d="M12 7V9" strokeWidth="1.5" />
        <path d="M12 15V17" strokeWidth="1.5" />
        <path d="M15 12H17" strokeWidth="1.5" />
        <path d="M7 12H9" strokeWidth="1.5" />
    </svg>
);

const PlusIcon = () => (<svg className="w-4 h-4" viewBox="0 0 20 20" fill="none"><path d="M10 4V16M4 10H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>);
const DeleteIcon = () => (<svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>);

const StatusIcon: React.FC<{ status: 'scheduled' | 'processing' | 'done' | 'failed' }> = ({ status }) => {
    switch (status) {
        case 'processing': return <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
        case 'done': return <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M5 13l4 4L19 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
        case 'failed': return <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
        default: return <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M5 12h14m-14 0l4 4m-4-4l4-4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="rotate-180 origin-center" /></svg>;
    }
};
