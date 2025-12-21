import React from 'react';
import { Agent, Theme } from '../types';
import { XMarkIcon } from './icons/XMarkIcon';

interface ControlPanelProps {
  agent: Agent;
  onUpdateAgent: (updated: Agent) => void;
  onClose: () => void;
  theme: Theme;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({ agent, onUpdateAgent, onClose, theme }) => {
  const handleChangeConfig = (key: keyof Agent['config'], value: any) => {
    onUpdateAgent({
      ...agent,
      config: { ...agent.config, [key]: value }
    });
  };

  const handleChangeName = (newName: string) => {
    onUpdateAgent({
      ...agent,
      name: newName
    });
  };

  const labelClass = `block text-[10px] font-bold uppercase tracking-widest mb-2 ${theme === 'dark' ? 'text-white/40' : 'text-black/40'}`;
  const inputBg = theme === 'dark' ? 'bg-white/5 border-white/10 text-white' : 'bg-slate-50 border-black/10 text-black';
  const buttonClass = theme === 'dark' ? 'bg-white text-black hover:bg-slate-200' : 'bg-black text-white hover:bg-black/90';

  return (
    <div className={`w-80 flex flex-col border-l transition-colors h-full ${theme === 'dark' ? 'bg-black border-white/10' : 'bg-white border-black/5'}`}>
      <div className="p-4 flex items-center justify-between border-b border-inherit">
        <h3 className="font-bold text-sm">Agent Settings</h3>
        <button onClick={onClose} className="opacity-50 hover:opacity-100 transition">
          <XMarkIcon />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
        {/* Agent Name */}
        <div>
          <label className={labelClass}>Agent Name</label>
          <input 
            type="text"
            value={agent.name}
            onChange={(e) => handleChangeName(e.target.value)}
            className={`w-full p-3 rounded-lg border text-xs focus:ring-1 focus:ring-inherit outline-none ${inputBg}`}
          />
        </div>

        {/* Active Brain Info */}
        <div>
          <label className={labelClass}>Active Brain</label>
          <div className={`p-3 rounded-lg border flex flex-col ${inputBg}`}>
            <p className="text-[10px] opacity-50 uppercase tracking-widest">{agent.provider}</p>
            <p className="text-xs font-bold truncate">{agent.model}</p>
          </div>
        </div>

        {/* System Prompt */}
        <div>
          <label className={labelClass}>System Instructions</label>
          <textarea 
            value={agent.config.systemInstruction}
            onChange={(e) => handleChangeConfig('systemInstruction', e.target.value)}
            className={`w-full p-3 rounded-lg border text-xs focus:ring-1 focus:ring-inherit outline-none resize-none h-48 font-mono leading-relaxed ${inputBg}`}
          />
        </div>

        {/* Sliders */}
        <div className="space-y-6">
          <div>
            <div className="flex justify-between mb-2">
              <label className={labelClass}>Temperature</label>
              <span className="text-xs font-mono opacity-50">{agent.config.temperature}</span>
            </div>
            <input 
              type="range" min="0" max="2" step="0.05"
              value={agent.config.temperature}
              onChange={(e) => handleChangeConfig('temperature', parseFloat(e.target.value))}
              className={`w-full h-1.5 rounded-lg appearance-none cursor-pointer ${theme === 'dark' ? 'bg-white/20 accent-white' : 'bg-black/10 accent-black'}`}
            />
          </div>

          <div>
            <div className="flex justify-between mb-2">
              <label className={labelClass}>Max Response Tokens</label>
              <span className="text-xs font-mono opacity-50">{agent.config.maxTokens}</span>
            </div>
            <input 
              type="range" min="1" max="16384" step="256"
              value={agent.config.maxTokens}
              onChange={(e) => handleChangeConfig('maxTokens', parseInt(e.target.value))}
              className={`w-full h-1.5 rounded-lg appearance-none cursor-pointer ${theme === 'dark' ? 'bg-white/20 accent-white' : 'bg-black/10 accent-black'}`}
            />
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-inherit">
        <button onClick={onClose} className={`w-full py-3 font-bold rounded-lg text-xs transition shadow-lg border-0 ${buttonClass}`}>
          Save Settings
        </button>
      </div>
    </div>
  );
};