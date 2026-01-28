import React from 'react';
import { Agent, Group } from '../types';
import { themeClasses } from '../constants/theme';

interface ChatHeaderProps {
  agent: Agent | null;
  group: Group | null;
  onBack?: () => void;
  onViewInfo: () => void;
  onArchive?: () => void;
  isProcessing?: boolean;
}

// Rhombus icon for agents (diamond shape)
const RhombusIcon = () => (
  <div className="w-10 h-10 flex items-center justify-center">
    <svg className="w-7 h-7 text-cyan-400" viewBox="0 0 24 24" fill="none">
      <path d="M12 2L22 12L12 22L2 12L12 2Z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.1" />
    </svg>
  </div>
);

// Group icon - multiple interlocking rhombuses
const AudiGroupIcon = () => (
  <div className="w-10 h-10 flex items-center justify-center">
    <svg className="w-9 h-9 text-fuchsia-400" viewBox="0 0 24 24" fill="none">
      <path d="M12 4L16 8L12 12L8 8L12 4Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.1" transform="translate(0, -2)" />
      <path d="M12 4L16 8L12 12L8 8L12 4Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.1" transform="translate(4, 4)" />
      <path d="M12 4L16 8L12 12L8 8L12 4Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.1" transform="translate(-4, 4)" />
      <path d="M12 4L16 8L12 12L8 8L12 4Z" stroke="currentColor" strokeWidth="1.2" fill="currentColor" fillOpacity="0.1" transform="translate(0, 10)" />
    </svg>
  </div>
);

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  agent,
  group,
  onBack,
  onViewInfo,
  onArchive,
  isProcessing = false
}) => {
  const name = agent?.name || group?.name || 'Chat';
  const isGroup = !!group;
  const subtitle = isGroup
    ? `${group.agents.length} participants`
    : isProcessing
      ? 'typing...'
      : agent?.model || 'online';

  return (
    <header className={`h-[60px] px-4 flex items-center gap-3 ${themeClasses.bgSecondary} border-b ${themeClasses.borderDefault}`}>
      {/* Back button (mobile) */}
      {onBack && (
        <button
          onClick={onBack}
          className={`p-2 -ml-2 rounded-full ${themeClasses.hoverBgLight} transition-colors lg:hidden`}
        >
          <svg className={`w-5 h-5 ${themeClasses.textSecondary}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      )}

      {/* Rhombus Icon instead of Avatar */}
      <div className="flex-shrink-0">
        {isGroup ? <AudiGroupIcon /> : <RhombusIcon />}
      </div>

      {/* Name and Status */}
      <button
        onClick={onViewInfo}
        className="flex-1 text-left min-w-0 hover:opacity-80 transition-opacity"
      >
        <h2 className={`${themeClasses.textPrimary} font-medium truncate`}>{name}</h2>
        <p className={`text-sm truncate ${isProcessing ? themeClasses.accentPrimary : themeClasses.textSecondary}`}>
          {subtitle}
        </p>
      </button>

      {/* Action Buttons */}
      <div className="flex items-center gap-1">
        {/* Archive Interval */}
        {onArchive && (
          <button
            onClick={onArchive}
            className={`p-2 rounded-full ${themeClasses.hoverBgLight} transition-colors`}
            title="Archive Chat Interval"
          >
            <svg className={`w-5 h-5 ${themeClasses.textSecondary}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
            </svg>
          </button>
        )}
        {/* Info */}
        <button
          onClick={onViewInfo}
          className={`p-2 rounded-full ${themeClasses.hoverBgLight} transition-colors`}
          title="View info"
        >
          <svg className={`w-5 h-5 ${themeClasses.textSecondary}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </button>
      </div>
    </header>
  );
};

export default ChatHeader;
