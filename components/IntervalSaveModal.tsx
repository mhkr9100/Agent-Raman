import React, { useState } from 'react';
import { XMarkIcon } from './icons/XMarkIcon';
import { ChatInterval } from '../types';

interface IntervalSaveModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (interval: Omit<ChatInterval, 'id' | 'createdAt'>) => void;
  chatId: string;
  messageCount: number;
}

export const IntervalSaveModal: React.FC<IntervalSaveModalProps> = ({
  isOpen,
  onClose,
  onSave,
  chatId,
  messageCount,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [archived, setArchived] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!name.trim()) return;

    onSave({
      chatId,
      name: name.trim(),
      description: description.trim() || undefined,
      messageCount,
      archived,
    });

    setName('');
    setDescription('');
    setArchived(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black/80 z-[110] flex items-center justify-center p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#0a0a0a] border border-white/10 rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center">
              <svg className="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <h3 className="text-white font-semibold">Save Interval</h3>
              <p className="text-white/50 text-xs">{messageCount} messages</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <XMarkIcon className="w-5 h-5 text-white/60" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-4">
          <div>
            <label className="block text-white/70 text-sm mb-2">Interval Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Morning Session, Project Brainstorm..."
              className="w-full px-4 py-3 bg-black border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-white/70 text-sm mb-2">Description (Optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add notes about this conversation segment..."
              rows={3}
              className="w-full px-4 py-3 bg-black border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/30 transition-all resize-none"
            />
          </div>

          <label className="flex items-center gap-3 cursor-pointer group">
            <div className="relative">
              <input
                type="checkbox"
                checked={archived}
                onChange={(e) => setArchived(e.target.checked)}
                className="sr-only"
              />
              <div className={`w-5 h-5 rounded border-2 transition-all ${
                archived
                  ? 'bg-cyan-500 border-cyan-500'
                  : 'border-white/30 group-hover:border-white/50'
              }`}>
                {archived && (
                  <svg className="w-full h-full text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
            </div>
            <span className="text-white/70 text-sm group-hover:text-white/90 transition-colors">
              Archive this interval
            </span>
          </label>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-4 border-t border-white/10 bg-white/5 rounded-b-2xl">
          <button
            onClick={onClose}
            className="px-4 py-2 text-white/60 hover:text-white text-sm font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!name.trim()}
            className={`px-6 py-2 rounded-xl font-medium text-sm transition-all ${
              name.trim()
                ? 'bg-gradient-to-r from-cyan-500 to-cyan-600 text-black hover:from-cyan-400 hover:to-cyan-500 shadow-lg shadow-cyan-500/25'
                : 'bg-white/10 text-white/30 cursor-not-allowed'
            }`}
          >
            Save Interval
          </button>
        </div>
      </div>
    </div>
  );
};
