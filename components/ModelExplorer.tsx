import React, { useState, useMemo } from 'react';
import { AIModelProfile } from '../types';

type CategoryFilter = 'all' | 'local' | 'flagship' | 'balanced' | 'efficient';
type ProviderFilter = 'all' | 'local' | 'anthropic' | 'meta' | 'mistral' | 'amazon' | 'ai21';
type CapabilityFilter = 'all' | 'vision' | 'coding' | 'math' | 'logic' | 'creative' | 'analysis' | 'conversation';

interface ModelExplorerProps {
  models: AIModelProfile[];
  onSelectModel: (model: AIModelProfile) => void;
}

const CAPABILITY_ICONS: Record<string, { icon: string; color: string; label: string }> = {
  vision: { icon: '👁️', color: '#EC4899', label: 'Vision' },
  coding: { icon: '💻', color: '#10B981', label: 'Coding' },
  math: { icon: '🔢', color: '#F59E0B', label: 'Math' },
  logic: { icon: '🧠', color: '#8B5CF6', label: 'Logic' },
  creative: { icon: '🎨', color: '#F43F5E', label: 'Creative' },
  analysis: { icon: '📊', color: '#06B6D4', label: 'Analysis' },
  conversation: { icon: '💬', color: '#3B82F6', label: 'Chat' }
};

const PROVIDER_COLORS: Record<string, string> = {
  local: '#10B981',
  anthropic: '#8B5CF6',
  meta: '#0668E1',
  mistral: '#FF7000',
  amazon: '#FF9900',
  ai21: '#6366F1'
};

export const ModelExplorer: React.FC<ModelExplorerProps> = ({ models, onSelectModel }) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [providerFilter, setProviderFilter] = useState<ProviderFilter>('all');
  const [capabilityFilter, setCapabilityFilter] = useState<CapabilityFilter>('all');

  const filtered = useMemo(() => {
    return models.filter(m => {
      const matchesSearch = m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
      const matchesCategory = categoryFilter === 'all' || m.tags.includes(categoryFilter);
      const matchesProvider = providerFilter === 'all' || m.provider === providerFilter;
      const matchesCapability = capabilityFilter === 'all' ||
        (capabilityFilter === 'vision' && m.isVision) ||
        m.tags.includes(capabilityFilter);
      return matchesSearch && matchesCategory && matchesProvider && matchesCapability;
    });
  }, [models, search, categoryFilter, providerFilter, capabilityFilter]);

  const categories: { id: CategoryFilter; label: string; icon: string }[] = [
    { id: 'all', label: 'All Models', icon: '✨' },
    { id: 'local', label: 'Local', icon: '🏠' },
    { id: 'flagship', label: 'Flagship', icon: '👑' },
    { id: 'balanced', label: 'Balanced', icon: '⚖️' },
    { id: 'efficient', label: 'Efficient', icon: '⚡' }
  ];

  const capabilities: { id: CapabilityFilter; label: string; icon: string; color: string }[] = [
    { id: 'all', label: 'All', icon: '🌈', color: '#8B949E' },
    { id: 'vision', label: 'Vision', icon: '👁️', color: '#EC4899' },
    { id: 'coding', label: 'Coding', icon: '💻', color: '#10B981' },
    { id: 'math', label: 'Math', icon: '🔢', color: '#F59E0B' },
    { id: 'logic', label: 'Logic', icon: '🧠', color: '#8B5CF6' },
    { id: 'creative', label: 'Creative', icon: '🎨', color: '#F43F5E' },
    { id: 'analysis', label: 'Analysis', icon: '📊', color: '#06B6D4' }
  ];

  const providers: { id: ProviderFilter; label: string; color: string }[] = [
    { id: 'all', label: 'All', color: '#8B949E' },
    { id: 'local', label: 'Local', color: '#10B981' },
    { id: 'anthropic', label: 'Anthropic', color: '#8B5CF6' },
    { id: 'meta', label: 'Meta', color: '#0668E1' },
    { id: 'mistral', label: 'Mistral', color: '#FF7000' },
    { id: 'amazon', label: 'Amazon', color: '#FF9900' },
    { id: 'ai21', label: 'AI21', color: '#6366F1' }
  ];

  return (
    <div className="h-full flex flex-col bg-[#0D1117]">
      {/* Header with Spectrum Branding */}
      <div className="flex-shrink-0 mb-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#58A6FF] via-[#A855F7] to-[#EC4899] flex items-center justify-center">
            <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none">
              <path d="M6 18L12 6L18 18H6Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
              <path d="M2 12H6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M18 9L22 6" stroke="#58A6FF" strokeWidth="2" strokeLinecap="round" />
              <path d="M18 12H22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M18 15L22 18" stroke="#EC4899" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[#F0F6FC]">Spectrum</h2>
            <p className="text-xs text-[#8B949E]">AI Model Library</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-5">
          <input
            type="text"
            placeholder="Search models by name, provider, or capability..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full p-4 pl-12 rounded-xl border outline-none transition-all bg-[#161B22] border-[#30363D] focus:border-[#58A6FF] text-[#F0F6FC] placeholder-[#8B949E]"
          />
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8B949E]" viewBox="0 0 20 20" fill="none">
            <path d="M17 17L13 13M15 9C15 12.3137 12.3137 15 9 15C5.68629 15 3 12.3137 3 9C3 5.68629 5.68629 3 9 3C12.3137 3 15 5.68629 15 9Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                categoryFilter === cat.id
                  ? 'bg-gradient-to-r from-[#58A6FF] to-[#7C3AED] text-white shadow-lg shadow-[#58A6FF]/25'
                  : 'bg-[#21262D] text-[#8B949E] hover:bg-[#30363D] hover:text-[#F0F6FC]'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        {/* Capability Filter Pills */}
        <div className="mb-4">
          <p className="text-xs text-[#8B949E] mb-2 uppercase tracking-wider">Capabilities</p>
          <div className="flex gap-2 flex-wrap">
            {capabilities.map(cap => (
              <button
                key={cap.id}
                onClick={() => setCapabilityFilter(cap.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  capabilityFilter === cap.id
                    ? 'text-white shadow-md'
                    : 'bg-[#161B22] text-[#8B949E] hover:bg-[#21262D] hover:text-[#F0F6FC] border border-[#30363D]'
                }`}
                style={capabilityFilter === cap.id ? { backgroundColor: cap.color } : {}}
              >
                <span>{cap.icon}</span>
                <span>{cap.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Provider Filter */}
        <div className="mb-4">
          <p className="text-xs text-[#8B949E] mb-2 uppercase tracking-wider">Providers</p>
          <div className="flex gap-2 flex-wrap">
            {providers.map(provider => (
              <button
                key={provider.id}
                onClick={() => setProviderFilter(provider.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  providerFilter === provider.id
                    ? 'bg-[#21262D] text-[#F0F6FC] ring-2'
                    : 'bg-[#161B22] text-[#8B949E] hover:bg-[#21262D] hover:text-[#F0F6FC]'
                }`}
                style={providerFilter === provider.id ? { ringColor: provider.color } : {}}
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: provider.color }} />
                {provider.label}
              </button>
            ))}
          </div>
        </div>

        {/* Results count */}
        <div className="flex items-center justify-between">
          <p className="text-[#8B949E] text-sm">{filtered.length} models available</p>
          {(categoryFilter !== 'all' || providerFilter !== 'all' || capabilityFilter !== 'all') && (
            <button
              onClick={() => {
                setCategoryFilter('all');
                setProviderFilter('all');
                setCapabilityFilter('all');
              }}
              className="text-xs text-[#58A6FF] hover:text-[#79B8FF] transition-colors"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Model Grid - Scrollable */}
      <div className="flex-1 overflow-y-auto min-h-0 pr-2" style={{ maxHeight: 'calc(100vh - 480px)' }}>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 pb-4">
          {filtered.map(model => (
            <div
              key={model.id}
              onClick={() => onSelectModel(model)}
              className="group relative p-5 rounded-2xl border transition-all cursor-pointer bg-[#161B22] border-[#30363D] hover:border-[#58A6FF] hover:bg-[#1C2128] hover:shadow-lg hover:shadow-[#58A6FF]/10"
            >
              {/* Provider accent */}
              <div
                className="absolute top-0 left-0 w-1 h-full rounded-l-2xl transition-all group-hover:w-1.5"
                style={{ backgroundColor: PROVIDER_COLORS[model.provider] || '#8B949E' }}
              />

              {/* Header */}
              <div className="flex justify-between items-start mb-3 pl-3">
                <div>
                  <h3 className="font-semibold text-[#F0F6FC] group-hover:text-white transition-colors">{model.name}</h3>
                  <p className="text-xs text-[#8B949E] capitalize">{model.provider}</p>
                </div>
                {model.isVision && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#EC4899]/20 text-[#EC4899] border border-[#EC4899]/30">
                    👁️ Vision
                  </span>
                )}
              </div>

              {/* Description */}
              <p className="text-sm text-[#8B949E] mb-4 pl-3 line-clamp-2">{model.description}</p>

              {/* Capabilities */}
              <div className="flex flex-wrap gap-1.5 mb-4 pl-3">
                {(model.capabilities || []).slice(0, 4).map((cap: string) => {
                  const capInfo = CAPABILITY_ICONS[cap];
                  if (!capInfo) return null;
                  return (
                    <span
                      key={cap}
                      className="px-2 py-0.5 rounded-md text-[10px] font-medium flex items-center gap-1"
                      style={{
                        backgroundColor: `${capInfo.color}15`,
                        color: capInfo.color,
                        border: `1px solid ${capInfo.color}30`
                      }}
                    >
                      {capInfo.icon} {capInfo.label}
                    </span>
                  );
                })}
              </div>

              {/* Stats */}
              <div className="flex items-center justify-between pl-3 pt-3 border-t border-[#21262D]">
                <div className="flex items-center gap-3">
                  <div className="text-xs">
                    <span className="text-[#8B949E]">Context: </span>
                    <span className="text-[#F0F6FC] font-medium">{model.contextLength}</span>
                  </div>
                </div>
                <button className="text-xs text-[#58A6FF] opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                  Select model
                  <svg className="w-3 h-3" viewBox="0 0 12 12" fill="none">
                    <path d="M4 2L8 6L4 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <div className="w-16 h-16 rounded-full bg-[#21262D] flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-[#8B949E]" viewBox="0 0 24 24" fill="none">
                <path d="M21 21L16.5 16.5M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
            <h3 className="text-[#F0F6FC] font-medium mb-2">No models found</h3>
            <p className="text-[#8B949E] text-sm max-w-xs">
              Try adjusting your filters or search query to find the right model.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
