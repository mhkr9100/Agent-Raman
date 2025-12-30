
import React from 'react';
import { Group, Agent, Theme } from '../types';
import { XMarkIcon } from './icons/XMarkIcon';

interface GroupProfileModalProps {
  group: Group;
  onClose: () => void;
  onSave: (group: Group) => void;
  onEditAgent: (agent: Agent) => void;
  theme: Theme;
}

export const GroupProfileModal: React.FC<GroupProfileModalProps> = ({ group, onClose, onSave, onEditAgent, theme }) => {
    const bgClass = theme === 'dark' ? 'bg-[#0a0a0a]' : 'bg-white';
    const itemBg = theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-black/5';

    return (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4">
            <div className={`${bgClass} rounded-2xl shadow-2xl w-full max-w-lg border border-inherit flex flex-col max-h-[90vh] overflow-hidden`}>
                <div className="flex items-center justify-between p-6 border-b border-inherit">
                    <h2 className="text-xl font-bold">Group Profile</h2>
                    <button onClick={onClose} className="p-1 rounded-full text-slate-500 hover:text-slate-900 transition">
                        <XMarkIcon />
                    </button>
                </div>
                
                <div className="p-6 space-y-8 overflow-y-auto custom-scrollbar">
                    <div>
                        <h3 className="text-[10px] font-bold uppercase tracking-widest mb-4 opacity-50">Group Identity</h3>
                        <div className="space-y-1">
                            <p className="font-bold text-lg">{group.name}</p>
                            <p className="text-sm opacity-60 leading-relaxed">{group.description || "A collaborative multi-agent workspace."}</p>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-[10px] font-bold uppercase tracking-widest mb-4 opacity-50">Team Members ({group.agents.length})</h3>
                        <div className="space-y-4">
                            {group.agents.map((agent) => (
                                <div 
                                    key={agent.id} 
                                    className={`p-4 rounded-xl border flex flex-col transition-all ${itemBg}`}
                                >
                                    <div className="flex items-center justify-between mb-3">
                                        <div>
                                            <p className="font-bold text-sm">{agent.name}</p>
                                            <p className="text-[10px] font-mono opacity-50 uppercase">{agent.model}</p>
                                        </div>
                                        <button 
                                            onClick={() => onEditAgent(agent)}
                                            className="text-[10px] font-bold uppercase tracking-widest text-blue-500 hover:text-blue-400"
                                        >
                                            Edit Persona
                                        </button>
                                    </div>
                                    <div className="bg-black/20 p-3 rounded-lg text-xs leading-relaxed font-mono opacity-70 max-h-24 overflow-y-auto">
                                        <p className="italic text-[10px] mb-1 opacity-50 uppercase">Persona / System Instruction:</p>
                                        {agent.config.systemInstruction || "Standard operational protocol."}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="p-6 bg-inherit border-t border-inherit flex justify-end">
                    <button onClick={onClose} className="bg-slate-200 hover:bg-slate-300 text-slate-900 font-bold py-2 px-6 rounded-lg transition border-0">
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};
