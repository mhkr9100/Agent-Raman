import React, { useState } from 'react';
import { themeClasses } from '../constants/theme';

interface IntervalSaveModalProps {
  onSave: (name: string) => void;
  onCancel: () => void;
  isOpen: boolean;
}

export const IntervalSaveModal: React.FC<IntervalSaveModalProps> = ({ onSave, onCancel, isOpen }) => {
  const [name, setName] = useState('');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-[#0A0A0A] border border-white/10 p-6 rounded-2xl shadow-2xl animate-in fade-in zoom-in-95">
        <h3 className="text-lg font-medium text-white mb-2">Archive Chat Interval</h3>
        <p className="text-sm text-gray-400 mb-4">
          Save the current context as a snapshot. The active chat window will be cleared for a fresh start.
        </p>

        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Interval Name (e.g. Market Research V1)"
          className="w-full p-3 rounded-xl bg-[#0F0F0F] border border-white/10 text-white outline-none focus:border-cyan-500/50 mb-6"
          autoFocus
        />

        <div className="flex justify-end gap-3">
          <button onClick={onCancel} className="px-4 py-2 rounded-lg text-gray-400 hover:text-white transition">
            Cancel
          </button>
          <button
            onClick={() => { if (name) onSave(name); }}
            disabled={!name}
            className="px-4 py-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 hover:bg-cyan-500/20 transition font-medium disabled:opacity-50"
          >
            Archive & Clear
          </button>
        </div>
      </div>
    </div>
  );
};
