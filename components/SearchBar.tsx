import React, { useState, useRef } from 'react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onAskAI?: (query: string) => void;
  placeholder?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  onAskAI,
  placeholder = 'Search chats...'
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && value.trim()) {
      if (value.startsWith('/') || value.toLowerCase().startsWith('ask ')) {
        e.preventDefault();
        onAskAI?.(value);
      }
    }
  };

  const handleClear = () => {
    onChange('');
    inputRef.current?.focus();
  };

  return (
    <div className="px-3 py-2 bg-[#0D1117]">
      <div
        className={`
          flex items-center gap-3 bg-[#21262D] rounded-lg px-3 h-[38px] transition-all border
          ${isFocused ? 'border-[#58A6FF]' : 'border-[#30363D]'}
        `}
      >
        {/* Search Icon */}
        <div className="flex-shrink-0">
          {isFocused ? (
            <button
              onClick={() => {
                setIsFocused(false);
                inputRef.current?.blur();
              }}
              className="text-[#58A6FF] hover:text-[#58A6FF]/80 transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
                <path
                  d="M15 10H5M5 10L10 15M5 10L10 5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          ) : (
            <svg className="w-4 h-4 text-[#8B949E]" viewBox="0 0 20 20" fill="none">
              <path
                d="M17 17L13 13M15 9C15 12.3137 12.3137 15 9 15C5.68629 15 3 12.3137 3 9C3 5.68629 5.68629 3 9 3C12.3137 3 15 5.68629 15 9Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          )}
        </div>

        {/* Input */}
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => !value && setIsFocused(false)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="flex-1 bg-transparent text-[#F0F6FC] text-sm placeholder-[#8B949E] outline-none"
        />

        {/* Clear Button */}
        {value && (
          <button
            onClick={handleClear}
            className="flex-shrink-0 text-[#8B949E] hover:text-[#F0F6FC] transition-colors"
          >
            <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
              <path
                d="M12 4L4 12M4 4L12 12"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};
