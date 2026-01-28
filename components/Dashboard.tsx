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
        <div className={`h-full flex flex-col ${themeClasses.bgPrimary} overflow-y-auto px-8 py-12`}>
            <div className="max-w-5xl mx-auto w-full">
                {/* Hero Section */}
                <div className="mb-12 animate-[fadeIn_0.5s_ease-out]">
                    <h1 className="text-4xl font-light text-white mb-2">
                        {greeting()}, <span className="bg-gradient-to-r from-cyan-400 to-indigo-400 bg-clip-text text-transparent font-medium">{userName || 'User'}</span>
                    </h1>
                    <p className="text-gray-400 text-lg font-light">
                        Your intelligence studio is ready. What shall we build today?
                    </p>
                </div>

                {/* Quick Actions Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    <button
                        onClick={onCreateAgent}
                        className="group p-6 rounded-2xl bg-[#0F0F0F] border border-white/5 hover:border-cyan-500/30 transition-all hover:bg-[#141414] text-left relative overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                            <svg className="w-16 h-16 text-cyan-400" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-cyan-500/10 flex items-center justify-center mb-4 text-cyan-400">
                            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                        </div>
                        <h3 className="text-white font-medium text-lg mb-1">New Agent</h3>
                        <p className="text-gray-500 text-sm">Deploy a new custom AI model</p>
                    </button>

                    <button
                        onClick={onExploreModels}
                        className="group p-6 rounded-2xl bg-[#0F0F0F] border border-white/5 hover:border-indigo-500/30 transition-all hover:bg-[#141414] text-left relative overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                            <svg className="w-16 h-16 text-indigo-400" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                            </svg>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-indigo-500/10 flex items-center justify-center mb-4 text-indigo-400">
                            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                            </svg>
                        </div>
                        <h3 className="text-white font-medium text-lg mb-1">Explore Models</h3>
                        <p className="text-gray-500 text-sm">Browse the model library</p>
                    </button>

                    <button
                        className="group p-6 rounded-2xl bg-[#0F0F0F] border border-white/5 hover:border-fuchsia-500/30 transition-all hover:bg-[#141414] text-left relative overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                            <svg className="w-16 h-16 text-fuchsia-400" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 002 2h2a2 2 0 002-2z" />
                            </svg>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-fuchsia-500/10 flex items-center justify-center mb-4 text-fuchsia-400">
                            <SpectralPrismLogoCompact size={24} />
                        </div>
                        <h3 className="text-white font-medium text-lg mb-1">System Status</h3>
                        <p className="text-gray-500 text-sm">All systems operational</p>
                    </button>
                </div>

                {/* Recent Activity */}
                <div>
                    <h2 className="text-sm font-semibold tracking-wider text-gray-500 uppercase mb-6">Recent Activity</h2>
                    <div className="space-y-3">
                        {[...recentGroups, ...recentAgents].slice(0, 5).map((item) => (
                            <button
                                key={item.id}
                                onClick={() => 'agents' in item ? onSelectGroup(item.id) : onSelectAgent(item.id)}
                                className="w-full flex items-center gap-4 p-4 rounded-xl bg-[#0A0A0A] border border-white/5 hover:bg-[#111] hover:border-white/10 transition-all group"
                            >
                                <div className="w-10 h-10 rounded-full bg-[#1A1A1A] flex items-center justify-center text-lg">
                                    {'icon' in item ? item.icon || '🤖' : '👥'}
                                </div>
                                <div className="flex-1 text-left">
                                    <h4 className="text-white font-medium group-hover:text-cyan-400 transition-colors">{item.name}</h4>
                                    <p className="text-gray-500 text-xs">
                                        {'model' in item ? item.model : `${item.agents?.length || 0} agents`}
                                    </p>
                                </div>
                                <div className="text-gray-600">
                                    <svg className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                    </svg>
                                </div>
                            </button>
                        ))}

                        {recentAgents.length === 0 && recentGroups.length === 0 && (
                            <div className="text-center py-12 border border-dashed border-white/10 rounded-xl">
                                <p className="text-gray-500">No recent activity found</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
