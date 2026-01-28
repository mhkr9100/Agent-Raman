import React from 'react';
import { Agent, Group } from '../types';
import { getProviderColor, themeClasses } from '../constants/theme';

interface ChatHeaderProps {
  agent: Agent | null;
  group: Group | null;
  onBack?: () => void;
  onViewInfo: () => void;
  onArchive?: () => void;
  isProcessing?: boolean;
}

const getInitials = (name: string) => {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
};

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

  // Get avatar color based on provider or fallback - spectral gradient
  const getAvatarStyle = () => {
    if (agent?.provider) {
      return { backgroundColor: getProviderColor(agent.provider) };
    }
    return { background: 'linear-gradient(135deg, #22D3EE 0%, #818CF8 50%, #D946EF 100%)' };
  };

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

      {/* Avatar */}
      <button
        onClick={onViewInfo}
        className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 hover:opacity-90 transition-opacity"
        style={getAvatarStyle()}
      >
        {isGroup ? (
          <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 12.75c1.63 0 3.07.39 4.24.9 1.08.48 1.76 1.56 1.76 2.73V18H6v-1.61c0-1.18.68-2.26 1.76-2.73 1.17-.52 2.61-.91 4.24-.91zM4 13c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm1.13 1.1c-.37-.06-.74-.1-1.13-.1-.99 0-1.93.21-2.78.58A2.01 2.01 0 000 16.43V18h4.5v-1.61c0-.83.23-1.61.63-2.29zM20 13c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm4 3.43c0-.81-.48-1.53-1.22-1.85A6.95 6.95 0 0020 14c-.39 0-.76.04-1.13.1.4.68.63 1.46.63 2.29V18H24v-1.57zM12 6c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3z" />
          </svg>
        ) : (
          <span className="text-white font-semibold text-sm">{getInitials(name)}</span>
        )}
      </button>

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
