
import React, { useState, useMemo } from 'react';
import { AI_RESUMES } from '../constants';
import { AIModelProfile } from '../types';
import { XMarkIcon } from './icons/XMarkIcon';

interface AIResumeStackProps {
    onClose: () => void;
    onHire: (profile: AIModelProfile) => void;
}

export const AIResumeStack: React.FC<AIResumeStackProps> = ({ onClose, onHire }) => {
    const [expandedProfile, setExpandedProfile] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState('All');

    const filters = ['All', 'Reasoning', 'Coding', 'Vision', 'Fast', 'Local', 'Free'];

    const filteredModels = useMemo(() => {
        return AI_RESUMES.filter(model => {
            const matchesSearch = model.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                  model.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
            const matchesFilter = activeFilter === 'All' || 
                                  model.tags.some(t => t.includes(activeFilter)) ||
                                  (activeFilter === 'Reasoning' && model.logicRating >= 4);
            return matchesSearch && matchesFilter;
        });
    }, [searchQuery, activeFilter]);

    return (
        <div className="fixed inset-0 bg-black/90 z-[70] flex items-center justify-center p-4">
            <div className="bg-black w-full max-w-6xl h-[90vh] rounded-2xl shadow-2xl border border-white/20 flex flex-col overflow-hidden relative">
                {/* Header */}
                <div className="p-6 border-b border-white/10 bg-[#050505] space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold text-white tracking-tight">Spectrum</h2>
                            <p className="text-slate-400 text-sm mt-1">Model Aggregator & Intelligence Workbench</p>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition text-slate-400 hover:text-white">
                            <XMarkIcon />
                        </button>
                    </div>

                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1 relative">
                            <input 
                                type="text" 
                                placeholder="Search models or tags..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-[#111] border border-white/10 rounded-xl py-2.5 px-10 text-sm text-white focus:border-orange-500 outline-none"
                            />
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50">🔍</span>
                        </div>
                        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
                            {filters.map(f => (
                                <button 
                                    key={f}
                                    onClick={() => setActiveFilter(f)}
                                    className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap border transition-all ${activeFilter === f ? 'bg-orange-600 border-orange-600 text-white' : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'}`}
                                >
                                    {f}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 bg-black custom-scrollbar">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredModels.map((profile, index) => (
                            <ResumeCard 
                                key={profile.id} 
                                profile={profile} 
                                isExpanded={expandedProfile === profile.id}
                                onToggle={() => setExpandedProfile(expandedProfile === profile.id ? null : profile.id)}
                                onAdd={() => onHire(profile)}
                            />
                        ))}
                    </div>
                    {filteredModels.length === 0 && (
                        <div className="flex flex-col items-center justify-center h-64 text-slate-500">
                            <span className="text-4xl mb-4">👻</span>
                            <p>No models match your current spectrum.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const ResumeCard: React.FC<{ profile: AIModelProfile, isExpanded: boolean, onToggle: () => void, onAdd: () => void }> = ({ profile, isExpanded, onToggle, onAdd }) => {
    return (
        <div className={`bg-[#0a0a0a] border border-white/10 hover:border-white/30 rounded-xl transition-all duration-300 flex flex-col relative group`}>
            {/* COMPACT CARD VIEW */}
            <div className="p-5 flex flex-col h-full">
                <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                        <span className="text-3xl">{profile.icon}</span>
                        <div>
                            <h4 className="font-bold text-white text-base leading-tight">{profile.name}</h4>
                            <span className="text-[10px] text-orange-600 font-mono font-bold uppercase">{profile.version.split(' ')[0]}</span>
                        </div>
                    </div>
                    <div className="bg-green-900/30 text-green-400 text-[9px] font-bold px-1.5 py-0.5 rounded border border-green-500/20">
                        {profile.pricing}
                    </div>
                </div>
                
                <p className="text-xs text-slate-400 line-clamp-2 mb-4 h-8 italic">"{profile.tagline}"</p>

                <div className="grid grid-cols-2 gap-2 mb-6">
                    <div className="bg-white/5 p-2 rounded-lg border border-white/5">
                        <span className="text-[9px] text-slate-500 uppercase font-bold block">Context</span>
                        <span className="text-[11px] text-slate-200 font-mono">{profile.contextLength}</span>
                    </div>
                    <div className="bg-white/5 p-2 rounded-lg border border-white/5">
                        <span className="text-[9px] text-slate-500 uppercase font-bold block">Logic</span>
                        <div className="flex gap-0.5 mt-1">
                            {[1, 2, 3, 4, 5].map(v => (
                                <div key={v} className={`h-1 flex-1 rounded-full ${v <= profile.logicRating ? 'bg-blue-500' : 'bg-white/10'}`} />
                            ))}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2 mt-auto">
                    <button 
                        onClick={(e) => { e.stopPropagation(); onAdd(); }}
                        className="flex-1 bg-orange-600 hover:bg-orange-700 text-white py-2 px-3 rounded-lg text-xs font-bold transition shadow-lg"
                    >
                        Use Brain
                    </button>
                    <button 
                        onClick={onToggle} 
                        className="p-2 text-slate-400 hover:text-white bg-black hover:bg-white/5 border border-white/10 rounded-lg transition"
                    >
                         <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 12.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 18.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z" /></svg>
                    </button>
                </div>
            </div>

            {/* EXPANDED OVERLAY */}
            {isExpanded && (
                <div className="absolute inset-0 bg-[#050505] border border-white/30 shadow-2xl rounded-xl z-50 p-6 flex flex-col animate-in fade-in zoom-in-95">
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                            <span className="text-2xl">{profile.icon}</span>
                            <div>
                                <h4 className="font-bold text-white">{profile.name}</h4>
                                <p className="text-[10px] text-blue-400 font-mono">{profile.modelId}</p>
                            </div>
                        </div>
                        <button onClick={onToggle} className="text-slate-500 hover:text-white"><XMarkIcon /></button>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-4 text-xs custom-scrollbar pr-2">
                        <div>
                            <span className="block text-slate-500 font-bold uppercase text-[9px] mb-1">Capabilities</span>
                            <div className="flex flex-wrap gap-1">
                                {profile.tags.map(t => <span key={t} className="bg-white/5 px-2 py-0.5 rounded text-[9px] text-slate-300">{t}</span>)}
                            </div>
                        </div>

                        <div>
                            <span className="block text-slate-500 font-bold uppercase text-[9px] mb-1">Architecture Note</span>
                            <p className="text-slate-300 leading-relaxed bg-[#111] p-2 rounded border border-white/5">{profile.summary}</p>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <span className="block text-green-500 font-bold uppercase text-[9px] mb-1">Best For</span>
                                <ul className="text-slate-400 space-y-1">
                                    {profile.bestFor.map(b => <li key={b} className="flex gap-2"><span>•</span> {b}</li>)}
                                </ul>
                            </div>
                            <div>
                                <span className="block text-red-500 font-bold uppercase text-[9px] mb-1">Avoid When</span>
                                <ul className="text-slate-400 space-y-1">
                                    {profile.cons.map(c => <li key={c} className="flex gap-2"><span>•</span> {c}</li>)}
                                </ul>
                            </div>
                        </div>
                    </div>
                    
                    <button 
                        onClick={(e) => { e.stopPropagation(); onAdd(); }}
                        className="mt-4 w-full bg-white text-black hover:bg-slate-200 py-2 rounded-lg text-xs font-bold transition"
                    >
                        Confirm Selection
                    </button>
                </div>
            )}
        </div>
    );
};
