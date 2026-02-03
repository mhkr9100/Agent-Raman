import React from 'react';
import { Theme } from '../types';
import { XMarkIcon } from './icons/XMarkIcon';

interface PrismProfilePanelProps {
    onClose: () => void;
    theme: Theme;
}

export const PrismProfilePanel: React.FC<PrismProfilePanelProps> = ({ onClose, theme }) => {
    const bgClass = theme === 'dark' ? 'bg-[#0D1117] border-l border-[#30363D]' : 'bg-white border-l border-gray-200';
    const textClass = theme === 'dark' ? 'text-white' : 'text-gray-900';
    const subTextClass = theme === 'dark' ? 'text-gray-400' : 'text-gray-500';

    return (
        <div className={`w-80 h-full flex flex-col ${bgClass} ${textClass} shadow-xl z-20`}>
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-inherit">
                <h2 className="font-semibold">Prism Details</h2>
                <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-lg transition">
                    <XMarkIcon />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Identity */}
                <div className="flex flex-col items-center text-center">
                    <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-[#58A6FF] to-[#7C3AED] flex items-center justify-center mb-4 shadow-lg shadow-cyan-900/20 relative group">
                        <div className="absolute inset-0 bg-white/20 rounded-2xl opacity-0 group-hover:opacity-100 transition duration-500"></div>
                        <BasePrismLogo size={48} />
                    </div>
                    <h1 className="text-xl font-bold">Prism</h1>
                    <p className={`text-sm ${subTextClass} mt-1`}>The Refractive Orchestrator</p>
                    <div className="flex gap-2 mt-3">
                        <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 text-xs border border-cyan-500/20">System Core</span>
                        <span className="px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 text-xs border border-purple-500/20">Omni-Model</span>
                    </div>
                </div>

                {/* Configuration */}
                <div className="space-y-4">
                    <div>
                        <label className={`text-[10px] font-bold uppercase tracking-widest ${subTextClass}`}>Model Architecture</label>
                        <p className="text-sm font-mono mt-1">META LLAMA 3.2 90B (INT4)</p>
                    </div>

                    <div>
                        <label className={`text-[10px] font-bold uppercase tracking-widest ${subTextClass}`}>Role</label>
                        <p className="text-sm mt-1">Central Workspace Orchestrator & Agent Fabricator</p>
                    </div>

                    <div>
                        <label className={`text-[10px] font-bold uppercase tracking-widest ${subTextClass}`}>System Directive</label>
                        <div className={`mt-2 p-3 rounded-xl text-xs font-mono leading-relaxed ${theme === 'dark' ? 'bg-[#161B22]' : 'bg-gray-100'}`}>
                            Refract raw user intent into specialized units of intelligence through the RTRI framework.
                        </div>
                    </div>
                </div>

                {/* Capabilities */}
                <div>
                    <label className={`text-[10px] font-bold uppercase tracking-widest ${subTextClass} mb-3 block`}>Core Capabilities</label>
                    <div className="grid grid-cols-2 gap-2">
                        <CapTag label="Orchestration" color="cyan" />
                        <CapTag label="Agent Fabricator" color="purple" />
                        <CapTag label="Intent Analysis" color="blue" />
                        <CapTag label="Task Routing" color="green" />
                        <CapTag label="System Control" color="orange" />
                        <CapTag label="Memory Mgmt" color="pink" />
                    </div>
                </div>
            </div>
        </div>
    );
};

const CapTag = ({ label, color }: { label: string, color: string }) => {
    const colors: Record<string, string> = {
        cyan: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
        purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
        blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
        green: 'bg-green-500/10 text-green-400 border-green-500/20',
        orange: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
        pink: 'bg-pink-500/10 text-pink-400 border-pink-500/20',
    };
    return (
        <div className={`px-3 py-1.5 rounded-lg text-xs border flex items-center justify-center text-center ${colors[color] || colors.cyan}`}>
            {label}
        </div>
    );
};

const BasePrismLogo: React.FC<{ size?: number }> = ({ size = 20 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path d="M5 19L12 5L19 19H5Z" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M7 17L12 8L17 17H7Z" fill="#FFFFFF" opacity="0.3" />
    </svg>
);
