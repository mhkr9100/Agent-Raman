import React, { useState, useRef, useEffect } from 'react';
import { AIModelProfile, Theme } from '../types';

interface SearchableDropdownProps {
  options: AIModelProfile[];
  selectedId: string;
  onSelect: (id: string) => void;
  theme: Theme;
  placeholder?: string;
  multiSelect?: boolean;
  selectedIds?: string[];
  onToggleId?: (id: string) => void;
}

export const SearchableDropdown: React.FC<SearchableDropdownProps> = ({ 
  options, 
  selectedId, 
  onSelect, 
  theme, 
  placeholder = "Select model...",
  multiSelect = false,
  selectedIds = [],
  onToggleId
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);

  const filtered = options.filter(o => 
    o.name.toLowerCase().includes(search.toLowerCase()) || 
    o.provider.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const inputBg = theme === 'dark' ? 'bg-black border-white/10 text-white' : 'bg-white border-black/10 text-black';
  const dropdownBg = theme === 'dark' ? 'bg-black border-white/20 shadow-2xl' : 'bg-white border-black/10 shadow-xl';

  const currentSelectionText = multiSelect 
    ? (selectedIds.length > 0 ? `${selectedIds.length} models selected` : placeholder)
    : (options.find(o => o.modelId === selectedId)?.name || placeholder);

  return (
    <div className="relative" ref={wrapperRef}>
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${inputBg}`}
      >
        <span className={currentSelectionText === placeholder ? "opacity-40" : "font-medium"}>{currentSelectionText}</span>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={`w-5 h-5 transition-transform ${isOpen ? 'rotate-180' : ''}`}>
          <path fillRule="evenodd" d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
        </svg>
      </div>

      {isOpen && (
        <div className={`absolute z-[110] w-full mt-2 rounded-xl border overflow-hidden animate-in fade-in slide-in-from-top-2 ${dropdownBg}`}>
          <div className="p-2 border-b border-inherit">
            <input 
              type="text"
              autoFocus
              placeholder="Filter by name or provider..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent p-2 text-sm outline-none"
            />
          </div>
          <div className="max-h-60 overflow-y-auto custom-scrollbar">
            {filtered.length > 0 ? (
              filtered.map(option => {
                const isSelected = multiSelect ? selectedIds.includes(option.modelId) : option.modelId === selectedId;
                return (
                  <div 
                    key={option.modelId}
                    onClick={() => {
                      if (multiSelect) {
                        onToggleId?.(option.modelId);
                      } else {
                        onSelect(option.modelId);
                        setIsOpen(false);
                      }
                    }}
                    className={`p-3 text-sm cursor-pointer transition flex items-center justify-between ${isSelected ? (theme === 'dark' ? 'bg-white/10 text-white' : 'bg-black/5 text-black') : 'hover:bg-black/5'}`}
                  >
                    <div className="flex flex-col">
                      <span className="font-bold">{option.name}</span>
                      <span className="text-[10px] opacity-40 uppercase">{option.provider}</span>
                    </div>
                    {isSelected && <span className="font-bold">✓</span>}
                  </div>
                );
              })
            ) : (
              <div className="p-4 text-center text-xs opacity-40 italic">No matches found</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};