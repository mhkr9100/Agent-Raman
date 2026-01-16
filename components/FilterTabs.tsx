import React from 'react';
import { themeClasses } from '../constants/theme';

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
    <div className={`px-2 py-1.5 ${themeClasses.bgPrimary}`}>
      <div className="flex gap-1.5 overflow-x-auto scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onFilterChange(tab.id)}
            className={`
              flex-shrink-0 px-2.5 py-1 rounded-md text-xs font-medium transition-all
              ${activeFilter === tab.id
                ? `${themeClasses.activeBg} ${themeClasses.accentPrimary} border border-blue-500/30`
                : `bg-transparent border ${themeClasses.borderDefault} ${themeClasses.textSecondary} ${themeClasses.hoverBg} hover:${themeClasses.textPrimary} hover:border-gray-700`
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
