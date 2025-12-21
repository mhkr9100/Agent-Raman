import React, { useState } from 'react';
import { AIModelProfile, Theme } from '../types';

interface ModelExplorerProps {
  models: AIModelProfile[];
  onSelectModel: (model: AIModelProfile) => void;
  theme: Theme;
}

export const ModelExplorer: React.FC<ModelExplorerProps> = ({ models, onSelectModel, theme }) => {
  const [search, setSearch] = useState('');
  
  const filtered = models.filter(m => 
    m.name.toLowerCase().includes(search.toLowerCase()) || 
    m.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="flex-1 flex flex-col p-6 overflow-hidden">
      <div className="mb-8 max-w-2xl">
        <h2 className="text-2xl font-bold mb-4 uppercase tracking-tighter">Spectrum</h2>
        <div className="relative">
          <input 
            type="text"
            placeholder="Search models..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full p-4 rounded-xl border outline-none transition-all ${
              theme === 'dark' ? 'bg-white/5 border-white/10 focus:border-white' : 'bg-slate-50 border-black/10 focus:border-black'
            }`}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filtered.map(model => (
            <div 
              key={model.id}
              onClick={() => onSelectModel(model)}
              className={`p-6 rounded-2xl border transition-all cursor-pointer group ${
                theme === 'dark' ? 'bg-white/5 border-white/5 hover:border-white' : 'bg-white border-black/5 hover:border-black shadow-sm'
              }`}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-4">
                  <div>
                    <h3 className="font-bold text-lg">{model.name}</h3>
                    <p className="text-xs font-mono opacity-50 uppercase tracking-widest">{model.provider}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold opacity-60">${model.stats.promptPrice} <span className="opacity-50 font-normal text-[10px]">/ 1M</span></div>
                  <div className="text-[10px] opacity-50">{model.stats.contextWindow.toLocaleString()} context</div>
                </div>
              </div>

              <p className="text-sm opacity-70 mb-6 line-clamp-2 h-10">{model.description}</p>

              <div className="flex flex-wrap gap-2">
                {model.tags.map(tag => (
                  <span key={tag} className={`text-[10px] px-2 py-1 rounded-full font-bold uppercase ${theme === 'dark' ? 'bg-white/10 text-white/60' : 'bg-black/5 text-black/60'}`}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};