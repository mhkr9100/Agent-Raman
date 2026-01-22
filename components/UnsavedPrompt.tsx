import React from 'react';

interface UnsavedPromptProps {
  isOpen: boolean;
  messageCount: number;
  onSave: () => void;
  onDiscard: () => void;
  onCancel: () => void;
}

export const UnsavedPrompt: React.FC<UnsavedPromptProps> = ({
  isOpen,
  messageCount,
  onSave,
  onDiscard,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/80 z-[120] flex items-center justify-center p-4 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-sm bg-[#0a0a0a] border border-white/10 rounded-2xl shadow-2xl animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Icon */}
        <div className="pt-6 pb-2 flex justify-center">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/20 flex items-center justify-center">
            <svg className="w-7 h-7 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 pb-4 text-center">
          <h3 className="text-white font-semibold text-lg mb-2">Unsaved Conversation</h3>
          <p className="text-white/60 text-sm">
            You have <span className="text-cyan-400 font-medium">{messageCount}</span> unsaved messages.
            Would you like to save this interval before leaving?
          </p>
        </div>

        {/* Actions */}
        <div className="p-4 border-t border-white/10 bg-white/5 rounded-b-2xl space-y-2">
          <button
            onClick={onSave}
            className="w-full px-4 py-3 bg-gradient-to-r from-cyan-500 to-cyan-600 text-black font-medium rounded-xl hover:from-cyan-400 hover:to-cyan-500 transition-all shadow-lg shadow-cyan-500/25"
          >
            Save Interval
          </button>
          <div className="flex gap-2">
            <button
              onClick={onDiscard}
              className="flex-1 px-4 py-2.5 text-red-400 hover:bg-red-500/10 font-medium rounded-xl transition-colors text-sm"
            >
              Discard
            </button>
            <button
              onClick={onCancel}
              className="flex-1 px-4 py-2.5 text-white/60 hover:text-white hover:bg-white/10 font-medium rounded-xl transition-colors text-sm"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
