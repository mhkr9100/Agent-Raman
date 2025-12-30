
import React, { useState } from 'react';
import { UserProfile, Theme } from '../types';
import { XMarkIcon } from './icons/XMarkIcon';

interface UserProfileModalProps {
    user: UserProfile;
    isOpen: boolean;
    onClose: () => void;
    onSave: (user: UserProfile) => void;
    onLogout?: () => void;
    theme: Theme;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({ user, isOpen, onClose, onSave, onLogout, theme }) => {
    const [name, setName] = useState(user.name);
    const [email, setEmail] = useState(user.email);
    const [avatar, setAvatar] = useState(user.avatar || '');

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ ...user, name, email, avatar });
        onClose();
    };

    const handleSelectKey = async () => {
        // @ts-ignore
        if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
            // @ts-ignore
            await window.aistudio.openSelectKey();
            alert("Key selection updated. The app will now use your selected project key for Google models.");
        } else {
            alert("API Key selection is only available in the AI Studio environment.");
        }
    };

    const bgClass = theme === 'dark' ? 'bg-[#0a0a0a]' : 'bg-white';
    const borderClass = theme === 'dark' ? 'border-white/10' : 'border-black/10';
    const textClass = theme === 'dark' ? 'text-white' : 'text-slate-900';
    const inputClass = theme === 'dark' ? 'bg-white/5 border-white/10 text-white focus:border-blue-500' : 'bg-slate-50 border-black/10 text-slate-900 focus:border-orange-500';

    return (
        <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4">
            <div className={`${bgClass} w-full max-w-md rounded-2xl shadow-2xl border ${borderClass} overflow-hidden`}>
                <div className={`flex items-center justify-between p-6 border-b ${theme === 'dark' ? 'bg-white/5' : 'bg-slate-50'}`}>
                    <h2 className={`text-xl font-bold ${textClass}`}>Account Settings</h2>
                    <button onClick={onClose} className="p-2 hover:bg-black/10 rounded-full transition text-slate-400 hover:text-white">
                        <XMarkIcon />
                    </button>
                </div>
                
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div className="flex flex-col items-center mb-6">
                        <div className={`w-24 h-24 rounded-full flex items-center justify-center text-4xl mb-4 relative overflow-hidden ring-4 ${theme === 'dark' ? 'bg-slate-800 ring-slate-800' : 'bg-slate-200 ring-slate-100'}`}>
                             {avatar ? (
                                <img src={avatar} alt="Profile" className="w-full h-full object-cover" />
                             ) : (
                                <span className="text-slate-500">👤</span>
                             )}
                        </div>
                        <input 
                            type="text" 
                            placeholder="Avatar URL (Optional)" 
                            value={avatar}
                            onChange={(e) => setAvatar(e.target.value)}
                            className={`text-xs border rounded px-2 py-1 w-full max-w-[200px] text-center focus:outline-none ${inputClass}`}
                        />
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Display Name</label>
                            <input 
                                type="text" 
                                value={name} 
                                onChange={(e) => setName(e.target.value)} 
                                className={`w-full border rounded-lg p-3 focus:outline-none transition-colors ${inputClass}`}
                                required
                            />
                        </div>
                        
                        <div className="pt-2">
                            <label className={`block text-sm font-medium mb-2 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>Google AI Permissions</label>
                            <button 
                                type="button"
                                onClick={handleSelectKey}
                                className={`w-full flex items-center justify-center gap-2 px-4 py-2 border text-sm font-bold rounded-lg transition-all group ${theme === 'dark' ? 'bg-white/5 border-white/20 text-slate-200 hover:border-blue-500' : 'bg-slate-900 border-black/10 text-white hover:bg-black'}`}
                            >
                                🔑 <span>Manage Google API Key</span>
                            </button>
                            <p className="text-[10px] text-slate-500 mt-2 italic leading-tight text-center">
                                Use this to select a Paid Google Cloud Project key if you encounter 403 Permission errors with high-end models.
                            </p>
                        </div>
                    </div>

                    <div className="pt-4 flex justify-end gap-3 border-t mt-2">
                        <button 
                            type="button" 
                            onClick={onClose}
                            className={`px-4 py-2 text-sm font-medium transition ${theme === 'dark' ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`}
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit"
                            className={`px-6 py-2 rounded-lg font-bold shadow-lg transition ${theme === 'dark' ? 'bg-blue-600 hover:bg-blue-500 text-white' : 'bg-orange-600 hover:bg-orange-700 text-white'}`}
                        >
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
