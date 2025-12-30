
import React from 'react';
import { Group, Agent, Theme } from '../types';
import { XMarkIcon } from './icons/XMarkIcon';

interface GroupProfilePanelProps {
  group: Group;
  onClose: () => void;
  onSave: (group: Group) => void;
  onEditAgent: (agent: Agent) => void;
  theme: Theme;
}

// Fixed: Added missing props onSave and onEditAgent to destructuring
export const GroupProfilePanel: React.FC<GroupProfilePanelProps> = ({ group, onClose, onSave, onEditAgent, theme }) => {
  const panelBg = theme === 'dark' ? 'bg-black border-white/10' : 'bg-white border-black/5';
  const labelClass = `block text-[10px] font-bold uppercase tracking-widest mb-4 opacity-50 ${theme === 'dark' ? 'text-white' : 'text-black'}`;
  const itemBg = theme === 'dark' ? 'bg-white/5 border-white/10' : 'bg-[#EDE8D0]/20 border-black/5';
  const buttonClass = theme === 'dark' ? 'bg-white text-black hover:bg-slate-200' : 'bg-black text-white hover:bg-black/90';

  return (
    <div className={`w-80 flex flex-col border-l transition-all h-full ${panelBg}`}>
      <div className="p-4 flex items-center justify-between border-b border-inherit">
        <h3 className="font-bold text-sm">Group Profile</h3>
        <button onClick={onClose} className="opacity-50 hover:opacity-100 transition">
          <XMarkIcon />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
        <div>
          <label className={labelClass}>Group Identity</label>
          <div className="space-y-1">
            <p className="font-bold text-lg">{group.name}</p>
            <p className="text-xs opacity-60 leading-relaxed italic">{group.description || "No description provided."}</p>
          </div>
        </div>

        <div>
          <label className={labelClass}>Team Members ({group.agents.length})</label>
          <div className="space-y-4">
            {group.agents.map((agent) => (
              <div 
                key={agent.id} 
                className={`p-4 rounded-xl border flex flex-col transition-all group/item ${itemBg}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="min-w-0">
                    <p className="font-bold text-xs truncate">{agent.name}</p>
                    <p className="text-[9px] font-mono opacity-50 uppercase truncate">
                      {agent.role} • {agent.model.split('/').pop()}
                    </p>
                  </div>
                  <button 
                      onClick={() => onEditAgent(agent)}
                      className="text-[10px] font-bold uppercase tracking-widest text-blue-500 hover:text-blue-400 opacity-0 group-hover/item:opacity-100 transition"
                  >
                      Edit
                  </button>
                </div>
                <div className={`p-2 rounded-lg text-[10px] leading-relaxed font-mono opacity-70 max-h-24 overflow-y-auto ${theme === 'dark' ? 'bg-black/40' : 'bg-white/40'}`}>
                  <span className="text-[8px] uppercase font-bold opacity-30 block mb-1">System Instructions</span>
                  {agent.config.systemInstruction || "Standard operational protocol."}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-inherit">
        <button onClick={onClose} className={`w-full py-3 font-bold rounded-lg text-xs transition shadow-lg border-0 ${buttonClass}`}>
          Close
        </button>
      </div>
    </div>
  );
};
