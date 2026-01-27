/**
 * IntervalManager - Orchestra v3.5 Chat Intervals (Context Snapshots)
 *
 * Features:
 * - Save current conversation state as a "Restore Point"
 * - Archive intervals to clear context window
 * - Restore from saved intervals
 * - Unsaved sequence detection
 */

import React, { useState } from 'react';
import { ChatInterval, Message } from '../types';

interface IntervalManagerProps {
  intervals: ChatInterval[];
  currentChatId: string;
  currentMessages: Message[];
  hasUnsavedChanges: boolean;
  onSaveInterval: (name: string, description?: string) => void;
  onRestoreInterval: (intervalId: string) => void;
  onArchiveInterval: (intervalId: string) => void;
  onDeleteInterval: (intervalId: string) => void;
}

export const IntervalManager: React.FC<IntervalManagerProps> = ({
  intervals,
  currentChatId,
  currentMessages,
  hasUnsavedChanges,
  onSaveInterval,
  onRestoreInterval,
  onArchiveInterval,
  onDeleteInterval
}) => {
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [intervalName, setIntervalName] = useState('');
  const [intervalDescription, setIntervalDescription] = useState('');

  // Filter intervals for current chat
  const chatIntervals = intervals.filter(i => i.chatId === currentChatId);
  const activeIntervals = chatIntervals.filter(i => !i.archived);
  const archivedIntervals = chatIntervals.filter(i => i.archived);

  const handleSave = () => {
    if (intervalName.trim()) {
      onSaveInterval(intervalName.trim(), intervalDescription.trim() || undefined);
      setIntervalName('');
      setIntervalDescription('');
      setShowSaveModal(false);
    }
  };

  return (
    <div className="bg-[#0a0a0a] border border-white/10 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-cyan-400" viewBox="0 0 20 20" fill="none">
            <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5" />
            <path d="M10 5V10L13 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <span className="text-white text-sm font-medium">Chat Intervals</span>
        </div>
        <button
          onClick={() => setShowSaveModal(true)}
          disabled={currentMessages.length === 0}
          className="px-3 py-1.5 bg-cyan-400/10 text-cyan-400 text-xs font-medium rounded-lg hover:bg-cyan-400/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="none">
            <path d="M5 5V15H15V8L12 5H5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M7 5V8H11V5" stroke="currentColor" strokeWidth="1.5" />
            <path d="M7 12H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          Save State
        </button>
      </div>

      {/* Unsaved Changes Warning */}
      {hasUnsavedChanges && (
        <div className="mx-3 mt-3 p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg flex items-start gap-2">
          <svg className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" viewBox="0 0 20 20" fill="none">
            <path d="M10 2L2 18H18L10 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M10 8V12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <circle cx="10" cy="15" r="1" fill="currentColor" />
          </svg>
          <div>
            <p className="text-amber-400 text-xs font-medium">Unsaved Sequence Detected</p>
            <p className="text-amber-400/70 text-[10px] mt-0.5">
              {currentMessages.length} messages not saved. Save state to create a restore point.
            </p>
          </div>
        </div>
      )}

      {/* Active Intervals */}
      <div className="p-3">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-gray-500 text-[10px] uppercase tracking-wider">Restore Points</span>
          <span className="text-gray-600 text-[10px]">({activeIntervals.length})</span>
        </div>

        {activeIntervals.length > 0 ? (
          <div className="space-y-2">
            {activeIntervals.map(interval => (
              <IntervalCard
                key={interval.id}
                interval={interval}
                onRestore={() => onRestoreInterval(interval.id)}
                onArchive={() => onArchiveInterval(interval.id)}
                onDelete={() => onDeleteInterval(interval.id)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-gray-600 text-xs">
            No saved intervals yet
          </div>
        )}
      </div>

      {/* Archived Intervals */}
      {archivedIntervals.length > 0 && (
        <div className="p-3 border-t border-white/5">
          <details className="group">
            <summary className="flex items-center gap-2 cursor-pointer list-none">
              <svg className="w-3 h-3 text-gray-500 transition-transform group-open:rotate-90" viewBox="0 0 20 20" fill="none">
                <path d="M7 5L13 10L7 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="text-gray-500 text-[10px] uppercase tracking-wider">Archived</span>
              <span className="text-gray-600 text-[10px]">({archivedIntervals.length})</span>
            </summary>
            <div className="mt-2 space-y-2">
              {archivedIntervals.map(interval => (
                <IntervalCard
                  key={interval.id}
                  interval={interval}
                  onRestore={() => onRestoreInterval(interval.id)}
                  onDelete={() => onDeleteInterval(interval.id)}
                  isArchived
                />
              ))}
            </div>
          </details>
        </div>
      )}

      {/* Save Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#0a0a0a] border border-white/10 rounded-xl w-full max-w-md overflow-hidden">
            <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
              <h3 className="text-white font-medium">Save Interval</h3>
              <button
                onClick={() => setShowSaveModal(false)}
                className="text-gray-500 hover:text-white transition-colors"
              >
                <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
                  <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <div className="p-4 space-y-4">
              <div>
                <label className="block text-gray-400 text-xs mb-1.5">Interval Name</label>
                <input
                  type="text"
                  value={intervalName}
                  onChange={e => setIntervalName(e.target.value)}
                  placeholder="e.g., Research Phase Complete"
                  className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder:text-gray-600 focus:border-cyan-400/50 focus:outline-none"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-gray-400 text-xs mb-1.5">Description (optional)</label>
                <textarea
                  value={intervalDescription}
                  onChange={e => setIntervalDescription(e.target.value)}
                  placeholder="Notes about this checkpoint..."
                  rows={3}
                  className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-white text-sm placeholder:text-gray-600 focus:border-cyan-400/50 focus:outline-none resize-none"
                />
              </div>

              <div className="bg-white/[0.02] rounded-lg p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">Messages to save:</span>
                  <span className="text-cyan-400 font-medium">{currentMessages.length}</span>
                </div>
              </div>
            </div>

            <div className="px-4 py-3 border-t border-white/5 flex items-center justify-end gap-2">
              <button
                onClick={() => setShowSaveModal(false)}
                className="px-4 py-2 text-gray-400 hover:text-white text-sm transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={!intervalName.trim()}
                className="px-4 py-2 bg-gradient-to-r from-cyan-400 to-indigo-500 text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Save State
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Individual Interval Card
 */
const IntervalCard: React.FC<{
  interval: ChatInterval;
  onRestore: () => void;
  onArchive?: () => void;
  onDelete: () => void;
  isArchived?: boolean;
}> = ({ interval, onRestore, onArchive, onDelete, isArchived }) => {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div className={`relative p-3 rounded-lg border transition-all ${
      isArchived
        ? 'bg-white/[0.02] border-white/5'
        : 'bg-cyan-400/5 border-cyan-400/20 hover:border-cyan-400/40'
    }`}>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <h4 className={`text-sm font-medium truncate ${isArchived ? 'text-gray-400' : 'text-white'}`}>
            {interval.name}
          </h4>
          {interval.description && (
            <p className="text-gray-500 text-xs mt-0.5 line-clamp-1">{interval.description}</p>
          )}
          <div className="flex items-center gap-3 mt-1.5">
            <span className="text-gray-600 text-[10px]">
              {interval.messageCount} messages
            </span>
            <span className="text-gray-600 text-[10px]">
              {new Date(interval.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={onRestore}
            className="p-1.5 text-cyan-400 hover:bg-cyan-400/10 rounded transition-colors"
            title="Restore this interval"
          >
            <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
              <path d="M3 10C3 6.13401 6.13401 3 10 3C12.3923 3 14.4922 4.23053 15.6985 6.08281" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M17 10C17 13.866 13.866 17 10 17C7.60768 17 5.50784 15.7695 4.30151 13.9172" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M12 6L16 6L16 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M8 14L4 14L4 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1.5 text-gray-500 hover:text-white hover:bg-white/10 rounded transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none">
                <circle cx="10" cy="5" r="1.5" fill="currentColor" />
                <circle cx="10" cy="10" r="1.5" fill="currentColor" />
                <circle cx="10" cy="15" r="1.5" fill="currentColor" />
              </svg>
            </button>

            {showMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                <div className="absolute right-0 top-full mt-1 bg-[#111] border border-white/10 rounded-lg py-1 min-w-[120px] z-20 shadow-xl">
                  {!isArchived && onArchive && (
                    <button
                      onClick={() => { onArchive(); setShowMenu(false); }}
                      className="w-full px-3 py-1.5 text-left text-gray-400 hover:text-white hover:bg-white/5 text-xs flex items-center gap-2"
                    >
                      <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="none">
                        <path d="M3 5H17L16 17H4L3 5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                        <path d="M2 5H18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        <path d="M8 8V14M12 8V14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                      Archive
                    </button>
                  )}
                  <button
                    onClick={() => { onDelete(); setShowMenu(false); }}
                    className="w-full px-3 py-1.5 text-left text-red-400 hover:text-red-300 hover:bg-red-500/10 text-xs flex items-center gap-2"
                  >
                    <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="none">
                      <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    Delete
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default IntervalManager;
