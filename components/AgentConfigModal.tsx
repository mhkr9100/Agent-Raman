import React, { useState, useEffect } from 'react';
import { AIModelProfile, Theme, AgentTool } from '../types';
import { MODEL_LIBRARY, DEFAULT_MODEL_ID } from '../constants';
import { XMarkIcon } from './icons/XMarkIcon';
import { SearchableDropdown } from './SearchableDropdown';
import { getAvailableTools, createAgentToolConfig } from '../prism/capabilities';

interface AgentConfigModalProps {
  initialProfile?: AIModelProfile;
  onClose: () => void;
  onHire: (data: { name: string, model: string, provider: string, systemInstruction: string, tools: AgentTool[] }) => void;
  theme: Theme;
}

export const AgentConfigModal: React.FC<AgentConfigModalProps> = ({ initialProfile, onClose, onHire, theme }) => {
  const [selectedModelId, setSelectedModelId] = useState(initialProfile?.modelId || DEFAULT_MODEL_ID);
  const [name, setName] = useState(initialProfile?.name || 'New Agent');
  const [systemInstruction, setSystemInstruction] = useState('');
  const [selectedToolIds, setSelectedToolIds] = useState<string[]>([]);

  const availableTools = getAvailableTools();
  const currentProfile = MODEL_LIBRARY.find(m => m.modelId === selectedModelId) || MODEL_LIBRARY[0];

  useEffect(() => {
    if (initialProfile) {
      setSelectedModelId(initialProfile.modelId);
      setName(initialProfile.name);
    } else {
      setSelectedModelId(DEFAULT_MODEL_ID);
      const def = MODEL_LIBRARY.find(m => m.modelId === DEFAULT_MODEL_ID);
      if (def) setName(def.name);
    }
  }, [initialProfile]);

  const isValid = name.trim().length > 0 &&
    selectedModelId.length > 0 &&
    systemInstruction.trim().length > 10 &&
    selectedToolIds.length > 0;

  const handleHire = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValid) {
      const toolConfigs = selectedToolIds
        .map(id => createAgentToolConfig(id))
        .filter((t): t is AgentTool => t !== null);

      onHire({
        name,
        model: currentProfile.modelId,
        provider: currentProfile.provider,
        systemInstruction,
        tools: toolConfigs
      });
    }
  };

  const bgClass = theme === 'dark' ? 'bg-[#0a0a0a]' : 'bg-white';
  const inputBg = theme === 'dark' ? 'bg-[#080808] border-white/10 text-white placeholder-gray-500 focus:border-cyan-400/50' : 'bg-slate-50 border-black/10 text-black';
  const buttonClass = theme === 'dark' ? 'bg-cyan-400 text-black hover:bg-cyan-300' : 'bg-black text-white hover:bg-black/90';

  return (
    <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className={`${bgClass} w-full max-w-md rounded-2xl shadow-2xl border ${theme === 'dark' ? 'border-white/10' : 'border-black/5'} overflow-hidden flex flex-col max-h-[90vh]`}>
        <div className="flex items-center justify-between p-6 border-b border-inherit">
          <h2 className="text-xl font-bold">Configure Agent</h2>
          <button onClick={onClose} className="opacity-50 hover:opacity-100 transition">
            <XMarkIcon />
          </button>
        </div>

        <form onSubmit={handleHire} className="p-6 space-y-6 overflow-y-auto custom-scrollbar">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 opacity-50">Agent Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              className={`w-full p-3 rounded-xl border outline-none focus:ring-1 focus:ring-inherit ${inputBg}`}
              placeholder="e.g. Analysis Specialist"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 opacity-50">Active Brain (Spectrum)</label>
            <SearchableDropdown
              options={MODEL_LIBRARY}
              selectedId={selectedModelId}
              onSelect={(id) => {
                setSelectedModelId(id);
                const profile = MODEL_LIBRARY.find(m => m.modelId === id);
                if (profile) setName(profile.name);
              }}
              theme={theme}
            />
            <p className="text-[10px] mt-2 opacity-40 uppercase font-mono">{currentProfile.provider}</p>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 opacity-50">System Instructions (Persona)</label>
            <textarea
              value={systemInstruction}
              onChange={e => setSystemInstruction(e.target.value)}
              rows={4}
              className={`w-full p-3 rounded-xl border outline-none focus:ring-1 focus:ring-inherit resize-none font-mono text-xs ${inputBg}`}
              placeholder="Define this agent's personality, goals, and constraints..."
              required
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest mb-2 opacity-50">Equip Tools (Action Powers)</label>
            <SearchableDropdown
              options={availableTools}
              multiSelect
              selectedIds={selectedToolIds}
              onToggleId={(id) => {
                setSelectedToolIds(prev =>
                  prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
                );
              }}
              theme={theme}
              placeholder="Select tools..."
            />
            <div className="mt-2 flex flex-wrap gap-1">
              {selectedToolIds.map(id => {
                const tool = availableTools.find(t => t.id === id);
                return (
                  <span key={id} className="px-2 py-0.5 rounded-lg bg-cyan-500/10 text-cyan-400 text-[9px] border border-cyan-500/20">
                    {tool?.name}
                  </span>
                );
              })}
            </div>
          </div>
        </form>

        <div className="p-6 border-t border-inherit bg-inherit">
          <button
            onClick={handleHire}
            disabled={!isValid}
            className={`w-full font-bold py-3 rounded-xl transition shadow-lg border-0 ${buttonClass} ${!isValid ? 'opacity-30 cursor-not-allowed grayscale' : ''}`}
          >
            Deploy Agent
          </button>
        </div>
      </div>
    </div>
  );
};
