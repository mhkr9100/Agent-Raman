
// Add React to the imports to resolve namespace errors on lines 15 and 34
import React, { useState, useEffect } from 'react';
import { AIModelProfile, Theme } from '../types';
import { MODEL_LIBRARY, DEFAULT_MODEL_ID } from '../constants';
import { XMarkIcon } from './icons/XMarkIcon';
import { SearchableDropdown } from './SearchableDropdown';

interface AgentConfigModalProps {
  initialProfile?: AIModelProfile;
  onClose: () => void;
  onHire: (data: { name: string, model: string, provider: string, systemInstruction: string }) => void;
  theme: Theme;
}

export const AgentConfigModal: React.FC<AgentConfigModalProps> = ({ initialProfile, onClose, onHire, theme }) => {
  const [selectedModelId, setSelectedModelId] = useState(initialProfile?.modelId || DEFAULT_MODEL_ID);
  const [name, setName] = useState(initialProfile?.name || 'New Agent');
  const [systemInstruction, setSystemInstruction] = useState('');

  const currentProfile = MODEL_LIBRARY.find(m => m.modelId === selectedModelId) || MODEL_LIBRARY[0];

  useEffect(() => {
    if (initialProfile) {
        setSelectedModelId(initialProfile.modelId);
        setName(initialProfile.name);
    } else {
        setSelectedModelId(DEFAULT_MODEL_ID);
        // Find the actual name for the default model
        const def = MODEL_LIBRARY.find(m => m.modelId === DEFAULT_MODEL_ID);
        if (def) setName(def.name);
    }
  }, [initialProfile]);

  const handleHire = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
        onHire({
            name,
            model: currentProfile.modelId,
            provider: currentProfile.provider,
            systemInstruction
        });
    }
  };

  const bgClass = theme === 'dark' ? 'bg-[#0a0a0a]' : 'bg-white';
  const inputBg = theme === 'dark' ? 'bg-[#080808] border-white/10 text-white placeholder-gray-500 focus:border-cyan-400/50' : 'bg-slate-50 border-black/10 text-black';
  const buttonClass = theme === 'dark' ? 'bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-500 text-black hover:opacity-90' : 'bg-black text-white hover:bg-black/90';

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
              rows={6}
              className={`w-full p-3 rounded-xl border outline-none focus:ring-1 focus:ring-inherit resize-none font-mono text-xs ${inputBg}`}
              placeholder="Define this agent's personality, goals, and constraints..."
            />
          </div>
        </form>

        <div className="p-6 border-t border-inherit bg-inherit">
          <button 
            onClick={handleHire}
            className={`w-full font-bold py-3 rounded-xl transition shadow-lg border-0 ${buttonClass}`}
          >
            Deploy Agent
          </button>
        </div>
      </div>
    </div>
  );
};
