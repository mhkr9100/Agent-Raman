import React, { useState, useMemo, useRef, useEffect } from 'react';
import { AIModelProfile } from '../types';
import { themeClasses } from '../constants/theme';

type ProviderFilter = 'all' | 'local' | 'anthropic' | 'meta' | 'mistral' | 'amazon';
type TaskFilter = 'all' | 'text' | 'vision' | 'coding' | 'analysis';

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
  amazon: '#FF9900'
};

const PROVIDERS: { id: ProviderFilter; label: string; color: string }[] = [
  { id: 'all', label: 'All Providers', color: '#8B949E' },
  { id: 'local', label: 'Local (Ollama)', color: '#10B981' },
  { id: 'anthropic', label: 'Anthropic', color: '#8B5CF6' },
  { id: 'meta', label: 'Meta', color: '#0668E1' },
  { id: 'mistral', label: 'Mistral', color: '#FF7000' },
  { id: 'amazon', label: 'Amazon', color: '#FF9900' }
];

const TASKS: { id: TaskFilter; label: string; icon: string }[] = [
  { id: 'all', label: 'All Tasks', icon: '✨' },
  { id: 'text', label: 'Text Generation', icon: '📝' },
  { id: 'vision', label: 'Vision', icon: '👁️' },
  { id: 'coding', label: 'Coding', icon: '💻' },
  { id: 'analysis', label: 'Analysis', icon: '📊' }
];

// Dropdown component
const Dropdown: React.FC<{
  value: string;
  options: { id: string; label: string; color?: string; icon?: string }[];
  onChange: (value: string) => void;
  label: string;
}> = ({ value, options, onChange, label }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find(o => o.id === value);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <label className={`text-[10px] ${themeClasses.textSecondary} uppercase tracking-wider mb-1 block`}>{label}</label>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg ${themeClasses.bgSurface} border ${themeClasses.borderDefault} hover:border-blue-500 transition-colors text-sm`}
      >
        <div className="flex items-center gap-2">
          {selectedOption?.color && (
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: selectedOption.color }} />
          )}
          {selectedOption?.icon && <span>{selectedOption.icon}</span>}
          <span className={themeClasses.textPrimary}>{selectedOption?.label}</span>
        </div>
        <svg className={`w-4 h-4 ${themeClasses.textSecondary} transition-transform ${isOpen ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="none">
          <path d="M5 8L10 13L15 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {isOpen && (
        <div className={`absolute top-full left-0 right-0 mt-1 ${themeClasses.bgSurface} border ${themeClasses.borderDefault} rounded-lg shadow-xl z-50 py-1 animate-in fade-in slide-in-from-top-2 duration-150`}>
          {options.map(option => (
            <button
              key={option.id}
              onClick={() => {
                onChange(option.id);
                setIsOpen(false);
              }}
              className={`w-full flex items-center gap-2 px-3 py-2 text-left text-sm transition-colors ${
                value === option.id
                  ? `${themeClasses.activeBg} ${themeClasses.accentPrimary}`
                  : `${themeClasses.textPrimary} ${themeClasses.hoverBgLight}`
              }`}
            >
              {option.color && (
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: option.color }} />
              )}
              {option.icon && <span>{option.icon}</span>}
              <span>{option.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const ModelExplorer: React.FC<ModelExplorerProps> = ({ models, onSelectModel }) => {
  const [search, setSearch] = useState('');
  const [providerFilter, setProviderFilter] = useState<ProviderFilter>('all');
  const [taskFilter, setTaskFilter] = useState<TaskFilter>('all');

  const filtered = useMemo(() => {
    return models.filter(m => {
      const matchesSearch = m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
      const matchesProvider = providerFilter === 'all' || m.provider === providerFilter;

      let matchesTask = true;
      if (taskFilter === 'vision') {
        matchesTask = m.isVision === true;
      } else if (taskFilter === 'coding') {
        matchesTask = m.tags.includes('coding') || m.capabilities?.includes('coding');
      } else if (taskFilter === 'analysis') {
        matchesTask = m.tags.includes('analysis') || m.capabilities?.includes('analysis');
      } else if (taskFilter === 'text') {
        matchesTask = !m.isVision; // Text-only models
      }

      return matchesSearch && matchesProvider && matchesTask;
    });
  }, [models, search, providerFilter, taskFilter]);

  const clearFilters = () => {
    setSearch('');
    setProviderFilter('all');
    setTaskFilter('all');
  };

  const hasActiveFilters = search || providerFilter !== 'all' || taskFilter !== 'all';

  return (
    <div className={`h-full flex flex-col ${themeClasses.bgPrimary}`}>
      {/* Static Filter Section */}
      <div className={`flex-shrink-0 pb-4 border-b ${themeClasses.borderDefault}`}>
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className={`w-10 h-10 rounded-xl ${themeClasses.buttonPrimary} flex items-center justify-center`}>
            <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none">
              <path d="M6 18L12 6L18 18H6Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
              <path d="M2 12H6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M18 9L22 6" stroke="#58A6FF" strokeWidth="2" strokeLinecap="round" />
              <path d="M18 12H22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M18 15L22 18" stroke="#EC4899" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <h2 className={`text-xl font-bold ${themeClasses.textPrimary}`}>Spectrum</h2>
            <p className={`text-xs ${themeClasses.textSecondary}`}>AI Model Library</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <input
            type="text"
            placeholder="Search models..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`w-full p-3 pl-10 rounded-lg border outline-none transition-all ${themeClasses.bgSecondary} ${themeClasses.borderDefault} focus:border-blue-500 ${themeClasses.textPrimary} placeholder-gray-500 text-sm`}
          />
          <svg className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${themeClasses.textSecondary}`} viewBox="0 0 20 20" fill="none">
            <path d="M17 17L13 13M15 9C15 12.3137 12.3137 15 9 15C5.68629 15 3 12.3137 3 9C3 5.68629 5.68629 3 9 3C12.3137 3 15 5.68629 15 9Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>

        {/* Dropdowns Row */}
        <div className="grid grid-cols-2 gap-3 mb-3">
          <Dropdown
            label="Provider"
            value={providerFilter}
            options={PROVIDERS}
            onChange={(v) => setProviderFilter(v as ProviderFilter)}
          />
          <Dropdown
            label="Task"
            value={taskFilter}
            options={TASKS}
            onChange={(v) => setTaskFilter(v as TaskFilter)}
          />
        </div>

        {/* Results count & clear */}
        <div className="flex items-center justify-between">
          <p className={`${themeClasses.textSecondary} text-xs`}>{filtered.length} models available</p>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className={`text-xs ${themeClasses.accentPrimary} hover:text-blue-400 transition-colors`}
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Model Grid */}
      <div className="flex-1 overflow-y-auto pt-4 pr-1">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 pb-4">
          {filtered.map(model => (
            <div
              key={model.id}
              onClick={() => onSelectModel(model)}
              className={`group relative p-4 rounded-xl border transition-all cursor-pointer ${themeClasses.bgSecondary} ${themeClasses.borderDefault} hover:border-blue-500 ${themeClasses.hoverBg} hover:shadow-lg hover:shadow-blue-500/10`}
            >
              {/* Provider accent */}
              <div
                className="absolute top-0 left-0 w-1 h-full rounded-l-xl transition-all group-hover:w-1.5"
                style={{ backgroundColor: PROVIDER_COLORS[model.provider] || '#8B949E' }}
              />

              {/* Header */}
              <div className="flex justify-between items-start mb-2 pl-3">
                <div>
                  <h3 className={`font-semibold ${themeClasses.textPrimary} text-sm group-hover:text-white transition-colors`}>{model.name}</h3>
                  <p className={`text-[10px] ${themeClasses.textSecondary} capitalize`}>{model.provider}</p>
                </div>
                {model.isVision && (
                  <span className="px-1.5 py-0.5 rounded-full text-[9px] font-medium bg-pink-500/20 text-pink-400 border border-pink-500/30">
                    Vision
                  </span>
                )}
                {model.isLocal && (
                  <span className="px-1.5 py-0.5 rounded-full text-[9px] font-medium bg-green-500/20 text-green-400 border border-green-500/30">
                    Local
                  </span>
                )}
              </div>

              {/* Description */}
              <p className={`text-xs ${themeClasses.textSecondary} mb-3 pl-3 line-clamp-2`}>{model.description}</p>

              {/* Capabilities */}
              <div className="flex flex-wrap gap-1 mb-3 pl-3">
                {(model.capabilities || []).slice(0, 3).map((cap: string) => {
                  const capInfo = CAPABILITY_ICONS[cap];
                  if (!capInfo) return null;
                  return (
                    <span
                      key={cap}
                      className="px-1.5 py-0.5 rounded text-[9px] font-medium flex items-center gap-0.5"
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
              <div className={`flex items-center justify-between pl-3 pt-2 border-t ${themeClasses.borderSubtle}`}>
                <div className="text-[10px]">
                  <span className={themeClasses.textSecondary}>Context: </span>
                  <span className={`${themeClasses.textPrimary} font-medium`}>{model.contextLength}</span>
                </div>
                <button className={`text-[10px] ${themeClasses.accentPrimary} opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1`}>
                  Select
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
          <div className="flex flex-col items-center justify-center h-48 text-center">
            <div className={`${themeClasses.bgSurface} w-12 h-12 rounded-full flex items-center justify-center mb-3`}>
              <svg className={`w-6 h-6 ${themeClasses.textSecondary}`} viewBox="0 0 24 24" fill="none">
                <path d="M21 21L16.5 16.5M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
            <h3 className={`${themeClasses.textPrimary} font-medium text-sm mb-1`}>No models found</h3>
            <p className={`${themeClasses.textSecondary} text-xs max-w-xs`}>
              Try adjusting your filters or search query.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
