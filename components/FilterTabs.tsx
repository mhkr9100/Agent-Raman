import React from 'react';

export type FilterType = 'all' | 'unread' | 'favorites' | 'groups';

interface FilterTabsProps {
  activeFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  counts?: {
    unread: number;
    favorites: number;
    groups: number;
  };
}

export const FilterTabs: React.FC<FilterTabsProps> = ({
  activeFilter,
  onFilterChange,
  counts = { unread: 0, favorites: 0, groups: 0 }
}) => {
  const tabs: { id: FilterType; label: string; count?: number }[] = [
    { id: 'all', label: 'All' },
    { id: 'unread', label: 'Unread', count: counts.unread },
    { id: 'favorites', label: 'Favorites', count: counts.favorites },
    { id: 'groups', label: 'Groups', count: counts.groups },
  ];

  return (
    <div className="px-3 py-2">
      <div className="flex gap-2 overflow-x-auto scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onFilterChange(tab.id)}
            className={`
              flex-shrink-0 px-3 py-1.5 rounded-full text-sm font-medium transition-all
              ${activeFilter === tab.id
                ? 'bg-[#00A884] text-[#111B21]'
                : 'bg-transparent border border-[#3B4A54] text-[#8696A0] hover:bg-[#202C33] hover:text-[#E9EDEF]'
              }
            `}
          >
            {tab.label}
            {tab.count !== undefined && tab.count > 0 && activeFilter !== tab.id && (
              <span className="ml-1.5 text-xs">
                {tab.count > 99 ? '99+' : tab.count}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};
