import React from 'react';
import { themeClasses } from '../constants/theme';
import { Agent, Group } from '../types';
import { SpectralPrismLogoCompact } from './icons/SpectralPrismLogo';

interface DashboardProps {
    userName?: string;
    recentAgents: Agent[];
    recentGroups: Group[];
    onSelectAgent: (id: string) => void;
    onSelectGroup: (id: string) => void;
    onCreateAgent: () => void;
    onExploreModels: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
    userName,
    recentAgents,
    recentGroups,
    onSelectAgent,
    onSelectGroup,
    onCreateAgent,
    onExploreModels
}) => {
    const greeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good Morning';
        if (hour < 18) return 'Good Afternoon';
        return 'Good Evening';
    };

    return (
        <div className={`h-full flex flex-col ${themeClasses.bgPrimary} overflow-y-auto px-8 py-16`}>
            <div className="max-w-5xl mx-auto w-full">
                {/* Hero Section */}
                <div className="mb-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <h1 className="text-5xl font-light text-white mb-4 tracking-tight">
                        {greeting()}, <span className="bg-gradient-to-r from-cyan-400 to-slate-400 bg-clip-text text-transparent font-medium">{userName || 'User'}</span>
                    </h1>
                    <p className="text-slate-500 text-xl font-light leading-relaxed max-w-2xl">
                        Welcome to your unified intelligence terminal. Orchestrate your team of autonomous agents or explore the latest cognitive architectures.
                    </p>
                </div>

                {/* Quick Actions Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
                    <QuickActionCard
                        onClick={onCreateAgent}
                        icon={<NewAgentIcon />}
                        title="Deploy Agent"
                        description="Harness a new custom operational intelligence unit."
                        color="cyan"
                    />
                    <QuickActionCard
                        onClick={onExploreModels}
                        icon={<ExploreIcon />}
                        title="Model Library"
                        description="Browse and configure state-of-the-art AI models."
                        color="slate"
                    />
                    <QuickActionCard
                        onClick={() => { }}
                        icon={<StatusBadgeIcon />}
                        title="Neural Pulse"
                        description="All systems operational and ready for deployment."
                        color="slate"
                        logo={<SpectralPrismLogoCompact size={24} />}
                    />
                </div>

                {/* Activity Feed */}
                <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-[10px] font-bold tracking-[0.2em] text-slate-600 uppercase">Recent Operations</h2>
                        <div className="h-px flex-1 bg-white/5 ml-6" />
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                        {[...recentGroups, ...recentAgents].slice(0, 4).map((item) => (
                            <button
                                key={item.id}
                                onClick={() => 'agents' in item ? onSelectGroup(item.id) : onSelectAgent(item.id)}
                                className="w-full flex items-center gap-5 p-5 rounded-2xl glass-panel border border-white/5 hover:border-cyan-500/20 hover:bg-white/[0.02] transition-all duration-300 group"
                            >
                                <div className="w-12 h-12 rounded-xl bg-slate-500/10 flex items-center justify-center text-xl text-slate-400 group-hover:text-cyan-400 transition-colors">
                                    {'icon' in item ? item.icon || '🤖' : <AudiGroupIconSmall />}
                                </div>
                                <div className="flex-1 text-left">
                                    <h4 className="text-white font-medium mb-1 group-hover:text-cyan-400 transition-colors">{item.name}</h4>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">
                                            {'model' in item ? 'Agent' : 'Project Group'}
                                        </span>
                                        <span className="w-1 h-1 rounded-full bg-slate-800" />
                                        <span className="text-xs text-slate-600 font-light truncate">
                                            {'model' in item ? item.model : `${item.agents?.length || 0} active units`}
                                        </span>
                                    </div>
                                </div>
                                <div className="text-slate-600 transform group-hover:translate-x-1 transition-transform">
                                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7l5 5-5 5" />
                                    </svg>
                                </div>
                            </button>
                        ))}

                        {recentAgents.length === 0 && recentGroups.length === 0 && (
                            <div className="text-center py-20 glass-panel rounded-3xl border border-dashed border-white/5">
                                <p className="text-slate-600 font-light italic">No operational history detected.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

// Components
const QuickActionCard: React.FC<{
    onClick: () => void;
    icon: React.ReactNode;
    title: string;
    description: string;
    color: 'cyan' | 'slate';
    logo?: React.ReactNode;
}> = ({ onClick, icon, title, description, color, logo }) => (
    <button
        onClick={onClick}
        className="group relative p-8 rounded-[32px] glass-panel border border-white/5 hover:border-white/20 transition-all duration-500 hover:shadow-2xl text-left overflow-hidden flex flex-col h-full"
    >
        <div className={`absolute -top-12 -right-12 w-48 h-48 rounded-full blur-3xl opacity-0 group-hover:opacity-10 transition-opacity duration-1000 ${color === 'cyan' ? 'bg-cyan-500' : 'bg-slate-400'}`} />

        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-10 transition-all duration-500 ${color === 'cyan' ? 'bg-cyan-500/10 text-cyan-400 group-hover:bg-cyan-500/20' : 'bg-slate-500/10 text-slate-400 group-hover:bg-slate-500/20'}`}>
            {logo || icon}
        </div>

        <div className="mt-auto">
            <h3 className="text-white font-medium text-xl mb-2 group-hover:text-cyan-400 transition-colors">{title}</h3>
            <p className="text-slate-500 text-sm font-light leading-relaxed">{description}</p>
        </div>
    </button>
);

// Icons
const NewAgentIcon = () => (<svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 4v16m8-8H4" strokeWidth={1.5} strokeLinecap="round" /></svg>);
const ExploreIcon = () => (<svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" strokeWidth={1.5} strokeLinecap="round" /></svg>);
const StatusBadgeIcon = () => (<svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 002 2h2a2 2 0 002-2z" strokeWidth={1.5} strokeLinecap="round" /></svg>);
const AudiGroupIconSmall = () => (
    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
        <path d="M12 4L16 8L12 12L8 8L12 4Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.1" transform="translate(0, -2)" />
        <path d="M12 4L16 8L12 12L8 8L12 4Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.1" transform="translate(4, 4)" />
        <path d="M12 4L16 8L12 12L8 8L12 4Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.1" transform="translate(-4, 4)" />
        <path d="M12 4L16 8L12 12L8 8L12 4Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.1" transform="translate(0, 10)" />
    </svg>
);
