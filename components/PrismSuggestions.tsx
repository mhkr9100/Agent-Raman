import React from 'react';
import { PrismSuggestionsResult } from '../services/prismParser';
import { BEDROCK_MODELS } from '../constants';

interface PrismSuggestionsProps {
  suggestions: PrismSuggestionsResult;
  onHireAgent: (modelId: string, role: string, jd: string) => void;
  onHireTeam: (team: any) => void;
  theme?: 'light' | 'dark';
}

export const PrismSuggestions: React.FC<PrismSuggestionsProps> = ({ 
  suggestions, 
  onHireAgent, 
  onHireTeam,
  theme = 'light' 
}) => {
  if (suggestions.agents.length === 0 && suggestions.teams.length === 0) {
    return null;
  }

  const containerClass = theme === 'dark' 
    ? 'bg-purple-900/10 border-purple-500/30 text-white' 
    : 'bg-purple-50 border-purple-200 text-black';
  
  const cardClass = theme === 'dark'
    ? 'bg-white/5 border-white/10'
    : 'bg-white border-black/5 shadow-sm';

  const titleClass = theme === 'dark' ? 'text-purple-300' : 'text-purple-900';

  return (
    <div className={`rounded-2xl border p-6 my-6 space-y-6 ${containerClass} animate-in fade-in slide-in-from-bottom-4 duration-500`}>
      <div className="flex items-center gap-3 border-b border-purple-500/20 pb-4">
        <span className="text-3xl">💎</span>
        <div>
          <h3 className={`font-black uppercase tracking-tighter text-sm ${titleClass}`}>
            Prism Recommendations
          </h3>
          <p className="text-[10px] uppercase font-black tracking-widest opacity-40">HR Management Protocol</p>
        </div>
      </div>

      <div className="space-y-4">
        {suggestions.agents.map((agent, idx) => (
          <div key={`agent-${idx}`} className={`rounded-xl border p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 ${cardClass}`}>
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-tight">{agent.role}</span>
                <span className="text-[9px] font-mono opacity-40 border border-current px-1 rounded">AGENT</span>
              </div>
              <p className="text-xs opacity-70 leading-relaxed italic">"{agent.jd}"</p>
              <div className="flex items-center gap-2 pt-1">
                 <span className="text-lg leading-none">{BEDROCK_MODELS[agent.modelId]?.icon || '🤖'}</span>
                 <span className="text-[10px] font-black uppercase tracking-widest opacity-40">
                   {BEDROCK_MODELS[agent.modelId]?.name || agent.modelId}
                 </span>
              </div>
            </div>
            <button
              onClick={() => onHireAgent(agent.modelId, agent.role, agent.jd)}
              className="bg-black text-white dark:bg-white dark:text-black font-black uppercase tracking-widest text-[10px] py-2 px-6 rounded-lg shadow-lg hover:scale-105 transition-all active:scale-95"
            >
              Hire Agent
            </button>
          </div>
        ))}

        {suggestions.teams.map((team, idx) => (
          <div key={`team-${idx}`} className={`rounded-xl border p-4 flex flex-col md:flex-row md:items-start justify-between gap-4 ${cardClass}`}>
            <div className="flex-1 space-y-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black uppercase tracking-tight">{team.name}</span>
                  <span className="text-[9px] font-mono opacity-40 border border-current px-1 rounded">TEAM</span>
                </div>
                <p className="text-xs opacity-70 leading-relaxed italic">"{team.description}"</p>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {team.agents.map((a: any, i: number) => (
                  <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-black/5 dark:bg-white/5 border border-black/5">
                    <span className="text-lg leading-none">{BEDROCK_MODELS[a.modelId]?.icon || '🤖'}</span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-black uppercase tracking-tight truncate">{a.role}</p>
                      <p className="text-[9px] opacity-40 truncate">{BEDROCK_MODELS[a.modelId]?.name || a.modelId}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <button
              onClick={() => onHireTeam(team)}
              className="bg-purple-600 text-white font-black uppercase tracking-widest text-[10px] py-2 px-6 rounded-lg shadow-lg hover:bg-purple-700 transition-all active:scale-95 whitespace-nowrap"
            >
              Hire Team
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
