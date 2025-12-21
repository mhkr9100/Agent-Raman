import React from 'react';
import { Theme } from '../types';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  theme?: Theme;
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  confirmText = "Confirm Delete",
  theme = 'light'
}) => {
  if (!isOpen) return null;

  const bgClass = theme === 'dark' ? 'bg-black border-white/20' : 'bg-white border-black/10';
  const textClass = theme === 'dark' ? 'text-white' : 'text-black';
  const subTextClass = theme === 'dark' ? 'text-white/60' : 'text-black/60';
  const footerBg = theme === 'dark' ? 'bg-white/5' : 'bg-[#EDE8D0]/30';
  const confirmBtnClass = theme === 'dark' ? 'bg-white text-black hover:bg-slate-200' : 'bg-black text-white hover:bg-black/90';

  return (
    <div className="fixed inset-0 bg-black/70 z-[110] flex items-center justify-center p-4 backdrop-blur-sm" aria-modal="true" role="dialog">
      <div className={`w-full max-w-sm rounded-2xl shadow-2xl border ${bgClass}`}>
        <div className="p-6">
          <h3 className={`text-lg font-bold mb-2 ${textClass}`}>{title}</h3>
          <p className={`text-sm leading-relaxed ${subTextClass}`}>{message}</p>
        </div>
        <div className={`flex items-center justify-end p-4 rounded-b-2xl space-x-3 border-t border-inherit ${footerBg}`}>
          <button 
            onClick={onClose} 
            className={`px-4 py-2 text-sm font-bold rounded-lg transition-all opacity-50 hover:opacity-100 ${textClass}`}
          >
            Cancel
          </button>
          <button 
            onClick={onConfirm} 
            className={`font-bold py-2 px-4 rounded-lg transition-all shadow-md ${confirmBtnClass}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};