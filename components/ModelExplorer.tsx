import React, { useState, useMemo } from 'react';
import { AIModelProfile, Theme } from '../types';

type CategoryFilter = 'all' | 'flagship' | 'balanced' | 'efficient';
type ProviderFilter = 'all' | 'anthropic' | 'meta' | 'mistral' | 'amazon' | 'ai21';

interface ModelExplorerProps {
  models: AIModelProfile[];
  onSelectModel: (model: AIModelProfile) => void;
  theme: Theme;
}

export const ModelExplorer: React.FC<ModelExplorerProps> = ({ models, onSelectModel, theme }) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [providerFilter, setProviderFilter] = useState<ProviderFilter>('all');

  const filtered = useMemo(() => {
    return models.filter(m => {
      const matchesSearch = m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
      const matchesCategory = categoryFilter === 'all' || m.tags.includes(categoryFilter);
      const matchesProvider = providerFilter === 'all' || m.provider === providerFilter;
      return matchesSearch && matchesCategory && matchesProvider;
    });
  }, [models, search, categoryFilter, providerFilter]);

  const categories: { id: CategoryFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'flagship', label: 'Flagship' },
    { id: 'balanced', label: 'Balanced' },
    { id: 'efficient', label: 'Efficient' }
  ];

  const providers: { id: ProviderFilter; label: string; color: string }[] = [
    { id: 'all', label: 'All Providers', color: '#8B949E' },
    { id: 'anthropic', label: 'Anthropic', color: '#8B5CF6' },
    { id: 'meta', label: 'Meta', color: '#0668E1' },
    { id: 'mistral', label: 'Mistral', color: '#FF7000' },
    { id: 'amazon', label: 'Amazon', color: '#FF9900' },
    { id: 'ai21', label: 'AI21', color: '#6366F1' }
  ];

  return (
    <div className="h-full flex flex-col">
      {/* Search and Filters */}
      <div className="flex-shrink-0 mb-6">
        <h2 className="text-2xl font-bold mb-4 uppercase tracking-tighter text-[#F0F6FC]">Spectrum</h2>

        {/* Search */}
        <div className="relative mb-4">
          <input
            type="text"
            placeholder="Search models..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full p-4 rounded-xl border outline-none transition-all bg-[#161B22] border-[#30363D] focus:border-[#58A6FF] text-[#F0F6FC] placeholder-[#8B949E]"
          />
          <svg className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8B949E]" viewBox="0 0 20 20" fill="none">
            <path d="M17 17L13 13M15 9C15 12.3137 12.3137 15 9 15C5.68629 15 3 12.3137 3 9C3 5.68629 5.68629 3 9 3C12.3137 3 15 5.68629 15 9Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>

        {/* Category Filters */}
        <div className="flex gap-2 mb-3 flex-wrap">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                categoryFilter === cat.id
                  ? 'bg-[#58A6FF] text-white'
                  : 'bg-[#21262D] text-[#8B949E] hover:bg-[#30363D] hover:text-[#F0F6FC]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Provider Filters */}
        <div className="flex gap-2 flex-wrap">
          {providers.map(provider => (
            <button
              key={provider.id}
              onClick={() => setProviderFilter(provider.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                providerFilter === provider.id
                  ? 'bg-[#21262D] text-[#F0F6FC] ring-1 ring-[#58A6FF]'
                  : 'bg-[#161B22] text-[#8B949E] hover:bg-[#21262D] hover:text-[#F0F6FC]'
              }`}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: provider.color }} />
              {provider.label}
            </button>
          ))}
        </div>

        {/* Results count */}
        <p className="text-[#8B949E] text-sm mt-3">{filtered.length} models found</p>
      </div>

      {/* Model Grid - Scrollable */}
      <div className="flex-1 overflow-y-auto min-h-0" style={{ maxHeight: 'calc(100vh - 380px)' }}>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filtered.map(model => (
            <div
              key={model.id}
              onClick={() => onSelectModel(model)}
              className="p-6 rounded-2xl border transition-all cursor-pointer group bg-[#161B22] border-[#30363D] hover:border-[#58A6FF] hover:bg-[#21262D]"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-4">
                  <div>
                    <h3 className="font-bold text-lg text-[#F0F6FC]">{model.name}</h3>
                    <p className="text-xs font-mono text-[#8B949E] uppercase tracking-widest">{model.provider}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-[#8B949E]">${model.stats.promptPrice} <span className="opacity-50 font-normal text-[10px]">/ 1M</span></div>
                  <div className="text-[10px] text-[#8B949E]">{model.stats.contextWindow.toLocaleString()} context</div>
                </div>
              </div>

              <p className="text-sm text-[#8B949E] mb-6 line-clamp-2 h-10">{model.description}</p>

              <div className="flex flex-wrap gap-2">
                {model.tags.map(tag => (
                  <span key={tag} className="text-[10px] px-2 py-1 rounded-full font-bold uppercase bg-[#21262D] text-[#8B949E]">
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