import React, { useState } from 'react';
import { Agent, Theme } from '../types';

interface GroupFormProps {
  onSubmit: (groupData: { name: string; agentIds: string[]; description?: string }) => void;
  theme: Theme;
  availableAgents: Agent[]; // Agents not in any group
}

export const GroupForm: React.FC<GroupFormProps> = ({ onSubmit, theme, availableAgents }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedAgentIds, setSelectedAgentIds] = useState<Set<string>>(new Set());

  const handleToggleAgent = (agentId: string) => {
    const newSelection = new Set(selectedAgentIds);
    if (newSelection.has(agentId)) {
      newSelection.delete(agentId);
    } else {
      newSelection.add(agentId);
    }
    setSelectedAgentIds(newSelection);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && selectedAgentIds.size > 0) {
      onSubmit({
        name,
        agentIds: Array.from(selectedAgentIds),
        description
      });
    }
  };

  const isFormValid = name.trim() && selectedAgentIds.size > 0;
  const inputBg = theme === 'dark' ? 'bg-[#21262D] border-[#30363D] text-[#F0F6FC]' : 'bg-slate-50 border-black/10 text-black';
  const buttonClass = theme === 'dark' ? 'bg-gradient-to-r from-[#58A6FF] to-[#7C3AED] text-white hover:opacity-90' : 'bg-black text-white hover:bg-black/90';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className={`block text-xs font-bold uppercase mb-2 ${theme === 'dark' ? 'text-[#8B949E]' : 'opacity-50'}`}>
          Group Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Marketing Squad"
          className={`w-full p-3 rounded-xl border outline-none focus:ring-2 focus:ring-[#58A6FF] ${inputBg}`}
        />
      </div>
      <div>
        <label className={`block text-xs font-bold uppercase mb-2 ${theme === 'dark' ? 'text-[#8B949E]' : 'opacity-50'}`}>
          Description
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          placeholder="Brief description of this group..."
          className={`w-full p-3 rounded-xl border outline-none focus:ring-2 focus:ring-[#58A6FF] resize-none text-sm ${inputBg}`}
        />
      </div>
      <div>
        <label className={`block text-xs font-bold uppercase mb-2 ${theme === 'dark' ? 'text-[#8B949E]' : 'opacity-50'}`}>
          Select Agents to Include
        </label>

        {availableAgents.length === 0 ? (
          <div className={`p-4 rounded-xl border border-dashed ${theme === 'dark' ? 'border-[#30363D] text-[#8B949E]' : 'border-black/10 text-black/50'}`}>
            <p className="text-sm text-center">
              No available agents. Create agents first before making a group.
            </p>
          </div>
        ) : (
          <div className={`rounded-xl border max-h-60 overflow-y-auto ${theme === 'dark' ? 'border-[#30363D] bg-[#0D1117]' : 'border-black/10 bg-white'}`}>
            {availableAgents.map(agent => {
              const isSelected = selectedAgentIds.has(agent.id);
              return (
                <button
                  key={agent.id}
                  type="button"
                  onClick={() => handleToggleAgent(agent.id)}
                  className={`w-full flex items-center gap-3 p-3 transition-colors border-b last:border-b-0 ${
                    theme === 'dark' ? 'border-[#30363D] hover:bg-[#161B22]' : 'border-black/5 hover:bg-slate-50'
                  } ${isSelected ? (theme === 'dark' ? 'bg-[#58A6FF]/10' : 'bg-blue-50') : ''}`}
                >
                  <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                    isSelected
                      ? 'bg-[#58A6FF] border-[#58A6FF]'
                      : theme === 'dark' ? 'border-[#30363D]' : 'border-black/20'
                  }`}>
                    {isSelected && (
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <span className="text-xl">{agent.icon}</span>
                  <div className="flex-1 text-left">
                    <p className={`text-sm font-medium ${theme === 'dark' ? 'text-[#F0F6FC]' : 'text-black'}`}>
                      {agent.name}
                    </p>
                    <p className={`text-xs ${theme === 'dark' ? 'text-[#8B949E]' : 'text-black/50'}`}>
                      {agent.role}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Selected agents display */}
        {selectedAgentIds.size > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {Array.from(selectedAgentIds).map(agentId => {
              const agent = availableAgents.find(a => a.id === agentId);
              return agent ? (
                <span key={agentId} className={`text-[10px] font-bold px-2 py-1 rounded-lg border flex items-center gap-1 ${
                  theme === 'dark' ? 'bg-[#58A6FF]/10 text-[#58A6FF] border-[#58A6FF]/30' : 'bg-blue-50 text-blue-600 border-blue-200'
                }`}>
                  <span>{agent.icon}</span>
                  {agent.name}
                  <button
                    type="button"
                    onClick={() => handleToggleAgent(agentId)}
                    className="ml-1 hover:opacity-70"
                  >
                    ×
                  </button>
                </span>
              ) : null;
            })}
          </div>
        )}
      </div>
      <button
        type="submit"
        disabled={!isFormValid}
        className={`w-full font-bold py-3 px-4 rounded-xl transition disabled:opacity-30 border-0 shadow-lg mt-4 ${buttonClass}`}
      >
        Create Group ({selectedAgentIds.size} agent{selectedAgentIds.size !== 1 ? 's' : ''})
      </button>
    </form>
  );
};
