import React, { useState, useMemo, useRef, useEffect } from 'react';
import { AIModelProfile } from '../types';
import { themeClasses } from '../constants/theme';
import { PREDEFINED_AGENTS, SYSTEM_AGENT_IDS } from '../constants';
import { getCachedHealthStatus } from '../services/bedrockService';
import { isLocalModel } from '../services/localModelService';

interface ModelExplorerProps {
  models: AIModelProfile[];
  onSelectModel: (model: AIModelProfile) => void;
}

// Mock Tools data
const SYSTEM_TOOLS = [
  { id: 'web_search', name: 'Web Search', icon: '🔍', description: 'Real-time information retrieval from the web.', color: '#22D3EE' },
  { id: 'image_gen', name: 'Image Studio', icon: '🎨', description: 'Create high-fidelity visuals from text prompts.', color: '#94A3B8' },
  { id: 'vision', name: 'Vision Engine', icon: '👁️', description: 'Understand and analyze visual content.', color: '#22D3EE' },
  { id: 'tasks', name: 'Directive Engine', icon: '⚡', description: 'Autonomous background task execution.', color: '#94A3B8' },
];

const SpecialAgentCard: React.FC<{ agent: any }> = ({ agent }) => (
  <div className="glass-panel p-5 rounded-3xl border border-white/5 hover:border-cyan-500/30 transition-all group cursor-pointer relative overflow-hidden">
    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity transform group-hover:scale-110 duration-500">
      <span className="text-6xl">{agent.icon}</span>
    </div>
    <div className="flex items-start gap-4 mb-4">
      <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-2xl shadow-inner">
        {agent.icon}
      </div>
      <div>
        <h3 className="text-white font-medium text-lg leading-tight">{agent.name}</h3>
        <p className="text-[10px] text-cyan-400 font-mono tracking-widest uppercase">{agent.role}</p>
      </div>
    </div>
    <p className="text-xs text-slate-400 leading-relaxed mb-4 line-clamp-2">{agent.jobDescription}</p>
    <div className="flex items-center gap-2">
      <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 text-[9px] text-cyan-400 font-mono border border-cyan-500/20">SYSTEM CORE</span>
    </div>
  </div>
);

const ToolCard: React.FC<{ tool: any }> = ({ tool }) => (
  <div className="glass-panel p-4 rounded-2xl border border-white/5 hover:border-indigo-500/30 transition-all group cursor-pointer flex items-center gap-4">
    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl transition-transform group-hover:scale-110" style={{ backgroundColor: `${tool.color}15`, color: tool.color }}>
      {tool.icon}
    </div>
    <div>
      <h3 className="text-white font-medium text-sm">{tool.name}</h3>
      <p className="text-[10px] text-slate-500 line-clamp-1">{tool.description}</p>
    </div>
  </div>
);

const AIModelCard: React.FC<{ model: AIModelProfile; onSelect: () => void }> = ({ model, onSelect }) => {
  const health = getCachedHealthStatus();
  const isLocal = isLocalModel(model.id);
  const isOnline = !isLocal && health.isOnline;

  return (
    <div
      onClick={onSelect}
      className="group relative p-4 rounded-2xl border transition-all cursor-pointer glass-panel border-white/5 hover:border-white/20 hover:shadow-2xl hover:shadow-cyan-500/5"
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-3">
          <span className="text-xl opacity-80 group-hover:opacity-100 transition-opacity">{model.icon}</span>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-medium text-white text-sm group-hover:text-cyan-400 transition-colors uppercase tracking-tight">{model.name}</h3>
              {isOnline && (
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]" />
                  <span className="text-[7px] text-green-500 font-bold tracking-tighter uppercase">Online</span>
                </div>
              )}
            </div>
            <p className="text-[9px] text-slate-500 font-mono tracking-widest uppercase">
              {isLocal ? 'LOCAL OLLAMA' : 'AWS BEDROCK CLOUD'}
            </p>
          </div>
        </div>
        <span className="px-2 py-0.5 rounded-full text-[9px] font-mono bg-white/5 text-gray-400 border border-white/5">
          {model.contextLength}
        </span>
      </div>
      <p className="text-[11px] text-slate-400 mb-4 h-8 line-clamp-2 leading-relaxed">{model.description}</p>
      <div className="flex flex-wrap gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
        {model.capabilities.slice(0, 3).map(cap => (
          <span key={cap} className="px-1.5 py-0.5 rounded-md bg-white/5 text-[9px] text-gray-400 font-mono border border-white/5">
            {cap.toUpperCase()}
          </span>
        ))}
      </div>
    </div>
  );
};

export const ModelExplorer: React.FC<ModelExplorerProps> = ({ models, onSelectModel }) => {
  const [activeSection, setActiveSection] = useState<'agents' | 'tools' | 'models'>('agents');

  return (
    <div className={`h-full flex flex-col ${themeClasses.bgPrimary} overflow-hidden`}>
      {/* Spectrum Header */}
      <div className="px-8 pt-10 pb-6 flex-shrink-0">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-light text-white mb-1">
              Spectral <span className="font-medium text-cyan-400">Spectrum</span>
            </h2>
            <p className="text-gray-500 text-sm font-light tracking-wide uppercase">Domain Capability Registry</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500/20 to-indigo-500/20 flex items-center justify-center text-cyan-400 border border-cyan-500/20 shadow-2xl shadow-cyan-500/10">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
            </svg>
          </div>
        </div>

        {/* Section Navigation */}
        <div className="flex gap-8 border-b border-white/5 pb-2">
          {[
            { id: 'agents', label: 'Special Agents', count: Object.keys(PREDEFINED_AGENTS).length },
            { id: 'tools', label: 'System Tools', count: SYSTEM_TOOLS.length },
            { id: 'models', label: 'AI Model Brains', count: models.length },
          ].map(section => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id as any)}
              className={`pb-3 text-sm font-medium transition-all relative ${activeSection === section.id ? 'text-white' : 'text-gray-500 hover:text-gray-300'
                }`}
            >
              <div className="flex items-center gap-2">
                <span>{section.label}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${activeSection === section.id ? 'bg-cyan-500/20 text-cyan-400' : 'bg-white/5 text-gray-600'
                  }`}>
                  {section.count}
                </span>
              </div>
              {activeSection === section.id && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-400/60 rounded-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto px-8 pb-12 hidden-scrollbar">
        {activeSection === 'agents' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {Object.values(PREDEFINED_AGENTS).map((agent: any) => (
              <SpecialAgentCard key={agent.id} agent={agent} />
            ))}
          </div>
        )}

        {activeSection === 'tools' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {SYSTEM_TOOLS.map(tool => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        )}

        {activeSection === 'models' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {models.map(model => (
              <AIModelCard key={model.id} model={model} onSelect={() => onSelectModel(model)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
