import React from 'react';

export type FilterType = 'all' | 'chats' | 'groups';

interface FilterTabsProps {
  activeFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  counts?: {
    chats: number;
    groups: number;
  };
}

export const FilterTabs: React.FC<FilterTabsProps> = ({
  activeFilter,
  onFilterChange,
  counts = { chats: 0, groups: 0 }
}) => {
  const tabs: { id: FilterType; label: string; count?: number }[] = [
    { id: 'all', label: 'All' },
    { id: 'chats', label: 'Chats', count: counts.chats },
    { id: 'groups', label: 'Groups', count: counts.groups },
  ];

  return (
    <div className="px-2 py-1.5 bg-[#0D1117]">
      <div className="flex gap-1.5 overflow-x-auto scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onFilterChange(tab.id)}
            className={`
              flex-shrink-0 px-2.5 py-1 rounded-md text-xs font-medium transition-all
              ${activeFilter === tab.id
                ? 'bg-[#58A6FF]/15 text-[#58A6FF] border border-[#58A6FF]/30'
                : 'bg-transparent border border-[#30363D] text-[#8B949E] hover:bg-[#21262D] hover:text-[#F0F6FC] hover:border-[#484F58]'
              }
            `}
          >
            {tab.label}
            {tab.count !== undefined && tab.count > 0 && activeFilter !== tab.id && (
              <span className="ml-1 text-[10px] opacity-70">
                {tab.count > 99 ? '99+' : tab.count}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};
