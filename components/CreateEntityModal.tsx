
import React, { useState, useEffect } from 'react';
import { Agent, Group } from '../types';
import { XMarkIcon } from './icons/XMarkIcon';
import { AI_RESUMES } from '../constants';
// Fix: Removed invalid import of generateSingleAgentResponse and AGENTS as they are not exported
import { PlusIcon } from './icons/PlusIcon';
import { LoadingSpinner } from './LoadingSpinner';

interface CreateEntityModalProps {
  isOpen: boolean;
  type: 'employee' | 'rouge' | 'project';
  employees: Agent[];
  onClose: () => void;
  onCreateEmployee: (data: any) => void;
  onCreateGroup: (data: any) => void;
  initialValues?: { profileId?: string, role?: string, jd?: string };
  currentGroupCount?: number;
}

export const CreateEntityModal: React.FC<CreateEntityModalProps> = ({ 
    isOpen, 
    type, 
    onClose, 
    onCreateEmployee, 
    onCreateGroup, 
    initialValues, 
    employees,
    currentGroupCount = 0 
}) => {
    const [name, setName] = useState(''); 
    const [role, setRole] = useState(initialValues?.role || ''); 
    const [jd, setJd] = useState(initialValues?.jd || ''); 
    const [selectedProfileId, setSelectedProfileId] = useState(initialValues?.profileId || AI_RESUMES[0].id);
    const [temperature, setTemperature] = useState(0.7);
    const [maxTokens, setMaxTokens] = useState(2048);
    
    const [isGeneratingJd, setIsGeneratingJd] = useState(false);
    
    useEffect(() => {
        if (initialValues) {
            if (initialValues.role) setRole(initialValues.role);
            if (initialValues.jd) setJd(initialValues.jd);
            if (initialValues.profileId) setSelectedProfileId(initialValues.profileId);
        }
    }, [initialValues]);

    if (!isOpen) return null;

    const handleSaveEmployee = () => {
        const profile = AI_RESUMES.find(p => p.id === selectedProfileId) || AI_RESUMES[0];
        onCreateEmployee({
            name: name.trim() || profile.name, 
            role,
            jobDescription: jd,
            icon: profile.icon, 
            provider: profile.provider,
            model: profile.modelId,
            apiKey: profile.defaultApiKey,
            temperature,
            maxTokens,
            isDeletable: true
        });
        onClose();
    };

    const isEmpValid = role && jd;

    return (
        <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4">
            <div className="bg-black w-full max-w-2xl rounded-2xl shadow-2xl border border-white/20 flex flex-col overflow-hidden max-h-[90vh]">
                <div className="flex items-center justify-between p-6 border-b border-white/10 bg-[#050505]">
                    <h2 className="text-xl font-bold text-white">Configure Intelligence</h2>
                    <button onClick={onClose} className="hover:text-blue-400 transition"><XMarkIcon /></button>
                </div>
                
                <div className="p-6 space-y-6 overflow-y-auto custom-scrollbar">
                    {/* Basic Info */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Display Name</label>
                            <input 
                                type="text" 
                                value={name} 
                                onChange={e => setName(e.target.value)} 
                                className="w-full bg-[#111] rounded-lg p-3 text-white border border-white/20 focus:border-orange-500 outline-none" 
                                placeholder="e.g. Einstein" 
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Expertise Role</label>
                            <input 
                                type="text" 
                                value={role} 
                                onChange={e => setRole(e.target.value)} 
                                className="w-full bg-[#111] rounded-lg p-3 text-white border border-white/20 focus:border-orange-500 outline-none" 
                                placeholder="e.g. Physics Professor" 
                            />
                        </div>
                    </div>

                    {/* Brain Selection */}
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Underlying Model (Brain)</label>
                        <select 
                            value={selectedProfileId} 
                            onChange={e => setSelectedProfileId(e.target.value)} 
                            className="w-full bg-[#111] rounded-lg p-3 text-white border border-white/20 focus:border-orange-500 outline-none"
                        >
                            {AI_RESUMES.map(p => (
                                <option key={p.id} value={p.id}>{p.icon} {p.name}</option> 
                            ))}
                        </select>
                    </div>

                    {/* Generation Settings */}
                    <div className="bg-white/5 p-4 rounded-xl border border-white/10 space-y-6">
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Generation Config</h3>
                        
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="text-sm text-slate-200">Temperature</label>
                                <span className="text-xs font-mono text-orange-500">{temperature}</span>
                            </div>
                            <input 
                                type="range" 
                                min="0" 
                                max="2" 
                                step="0.1" 
                                value={temperature} 
                                onChange={e => setTemperature(parseFloat(e.target.value))}
                                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
                            />
                            <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                                <span>Precise (0)</span>
                                <span>Balanced</span>
                                <span>Creative (2)</span>
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="text-sm text-slate-200">Max Output Tokens</label>
                                <span className="text-xs font-mono text-orange-500">{maxTokens}</span>
                            </div>
                            <input 
                                type="range" 
                                min="256" 
                                max="8192" 
                                step="256" 
                                value={maxTokens} 
                                onChange={e => setMaxTokens(parseInt(e.target.value))}
                                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
                            />
                        </div>
                    </div>

                    {/* System Prompt */}
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">System Instructions</label>
                        <textarea 
                            value={jd} 
                            onChange={e => setJd(e.target.value)} 
                            rows={6} 
                            className="w-full bg-[#111] rounded-lg p-3 text-white border border-white/20 focus:border-orange-500 outline-none font-mono text-xs leading-relaxed" 
                            placeholder="Describe the specialized personality and mission of this agent..." 
                        />
                    </div>
                </div>

                <div className="p-6 border-t border-white/10 bg-[#050505] flex justify-end">
                    <button 
                        onClick={handleSaveEmployee} 
                        disabled={!isEmpValid}
                        className="bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 px-8 rounded-xl disabled:opacity-50 transition-all shadow-lg"
                    >
                        Deploy Agent
                    </button>
                </div>
            </div>
        </div>
    );
};
