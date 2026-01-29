import React, { useState } from 'react';
import { themeClasses } from '../constants/theme';

interface IntervalSaveModalProps {
  onSave: (name: string, clearChat: boolean) => void;
  onCancel: () => void;
  isOpen: boolean;
}

export const IntervalSaveModal: React.FC<IntervalSaveModalProps> = ({ onSave, onCancel, isOpen }) => {
  const [name, setName] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-[#0A0A0A] border border-white/10 p-8 rounded-[32px] shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mb-6">
          <svg className="w-6 h-6 text-cyan-400" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <h3 className="text-xl font-medium text-white mb-2">Save Chat Interval</h3>
        <p className="text-sm text-gray-500 mb-6 leading-relaxed">
          Archive the current conversation context as a snapshot. You can choose to clear the canvas or continue.
        </p>

        <div className="space-y-4">
          <div>
            <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-2 block">Interval Label</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Market Research Phase 1"
              className="w-full p-4 rounded-xl bg-black/40 border border-white/5 text-white outline-none focus:border-cyan-500/50 transition-all"
              autoFocus
            />
          </div>

          <div className="flex flex-col gap-3 pt-4">
            <button
              onClick={() => { if (name) onSave(name, true); }}
              disabled={!name}
              className="w-full py-4 rounded-xl bg-cyan-500 text-black text-sm font-bold hover:bg-cyan-400 transition-all shadow-lg shadow-cyan-500/20 disabled:opacity-50"
            >
              Save & Start New Interval
            </button>

            <button
              onClick={() => { if (name) onSave(name, false); }}
              disabled={!name}
              className="w-full py-4 rounded-xl bg-white/5 text-white text-sm font-medium hover:bg-white/10 border border-white/5 transition-all disabled:opacity-50"
            >
              Save & Continue Chat
            </button>

            <button onClick={onCancel} className="w-full py-2 text-xs text-gray-500 hover:text-white transition-colors">
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
