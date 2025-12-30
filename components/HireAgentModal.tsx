
import React, { useState } from 'react';
import { Agent } from '../types';
import { XMarkIcon } from './icons/XMarkIcon';
// Add missing import for DEFAULT_CONFIG
import { DEFAULT_CONFIG } from '../constants';

interface HireAgentModalProps {
    onClose: () => void;
    // Update signature to omit userId and createdAt as they are handled by the hiring logic
    onHire: (agent: Omit<Agent, 'id' | 'type' | 'userId' | 'createdAt'>) => void;
}

// The Stack defined by the User
const AI_PROVIDERS = [
    { 
        id: 'openrouter', 
        name: 'Claude 3.5 Sonnet', 
        model: 'anthropic/claude-3.5-sonnet', 
        icon: '🎭', 
        desc: 'Best for creative writing & code. (Key Provided)',
        defaultKey: 'REMOVED_KEY'
    },
    { 
        id: 'deepseek', 
        name: 'DeepSeek R1', 
        model: 'deepseek/deepseek-r1', 
        icon: '🐳', 
        desc: 'Top-tier reasoning model. (Key Provided)',
        defaultKey: 'REMOVED_KEY'
    },
    { 
        id: 'qwen-2.5-coder', 
        name: 'Qwen 2.5 Coder', 
        model: 'qwen/qwen-2.5-coder-32b-instruct', 
        icon: '👾', 
        desc: 'Specialized coding model. (Key Provided)',
        defaultKey: 'REMOVED_KEY'
    },
    { 
        id: 'groq', 
        name: 'Llama 3.1 70B', 
        model: 'llama-3.3-70b-versatile', 
        icon: '🦙', 
        desc: 'Extremely fast reasoning. (Key Provided)',
        defaultKey: 'REMOVED_KEY'
    },
    { 
        id: 'google', 
        name: 'Gemini 3 Pro', 
        model: 'gemini-3-pro-preview', 
        icon: '🧠', 
        desc: 'Deep reasoning & complex tasks. (Env Key)',
        defaultKey: ''
    },
    { 
        id: 'google', 
        name: 'Gemini 3 Flash', 
        model: 'gemini-3-flash-preview', 
        icon: '✨', 
        desc: 'Fast, high context window. (Env Key)',
        defaultKey: ''
    },
    { 
        id: 'google-image', 
        name: 'Gemini Image', 
        model: 'gemini-2.5-flash-image', 
        icon: '🎨', 
        desc: 'High fidelity image generation. (Env Key)',
        defaultKey: ''
    },
    { 
        id: 'openrouter', 
        name: 'Mistral Large', 
        model: 'mistralai/mistral-large', 
        icon: '🌪️', 
        desc: 'Concise European logic. (Key Provided)',
        defaultKey: 'REMOVED_KEY'
    },
];

export const HireAgentModal: React.FC<HireAgentModalProps> = ({ onClose, onHire }) => {
    const [step, setStep] = useState<'select' | 'configure'>('select');
    const [selectedProvider, setSelectedProvider] = useState<typeof AI_PROVIDERS[0] | null>(null);
    
    const [role, setRole] = useState('');
    const [jobDescription, setJobDescription] = useState('');
    const [apiKey, setApiKey] = useState('');

    const handleSelect = (provider: typeof AI_PROVIDERS[0]) => {
        setSelectedProvider(provider);
        setApiKey(provider.defaultKey);
        setStep('configure');
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (role && jobDescription && selectedProvider) {
            let providerType = selectedProvider.id;
            if (providerType === 'google-image') providerType = 'google';
            if (providerType === 'deepseek' || providerType === 'qwen-2.5-coder') providerType = 'openrouter';

            onHire({
                name: role, // Name matches Role
                role,
                jobDescription,
                icon: selectedProvider.icon,
                provider: providerType as any,
                model: selectedProvider.model,
                apiKey: apiKey, 
                isDeletable: true,
                // Include default config as it is required by Agent interface
                config: DEFAULT_CONFIG
            });
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4">
            <div className="bg-[#202123] w-full max-w-4xl h-[85vh] rounded-2xl shadow-2xl border border-gray-700 flex flex-col overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-700 bg-[#2a2b32]">
                    <div>
                        <h2 className="text-2xl font-bold text-white">Manual Hire</h2>
                        <p className="text-gray-400 text-sm mt-1">Configure a custom agent from the available providers.</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-700 rounded-full transition">
                        <XMarkIcon />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 bg-[#343541]">
                    {step === 'select' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {AI_PROVIDERS.map((provider, idx) => (
                                <button 
                                    key={idx}
                                    onClick={() => handleSelect(provider)}
                                    className="bg-[#202123] border border-gray-700 hover:border-indigo-500 hover:bg-gray-700/20 rounded-xl p-5 flex flex-col text-left transition shadow-lg group"
                                >
                                    <div className="flex items-center gap-3 mb-3">
                                        <div className="text-3xl bg-gray-800 w-12 h-12 flex items-center justify-center rounded-lg group-hover:scale-110 transition-transform">{provider.icon}</div>
                                        <div>
                                            <h3 className="font-bold text-white">{provider.name}</h3>
                                            <p className="text-xs text-indigo-300 truncate w-32">{provider.model}</p>
                                        </div>
                                    </div>
                                    <p className="text-sm text-gray-400 mt-auto">{provider.desc}</p>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="max-w-2xl mx-auto">
                            <button onClick={() => setStep('select')} className="text-indigo-400 hover:text-indigo-300 text-sm mb-4 flex items-center gap-1">
                                ← Back to Providers
                            </button>
                            <div className="bg-[#202123] p-8 rounded-xl border border-gray-700 shadow-xl">
                                <div className="flex items-center gap-4 mb-6 border-b border-gray-700 pb-6">
                                    <div className="text-4xl">{selectedProvider?.icon}</div>
                                    <div>
                                        <h3 className="text-xl font-bold text-white">Hire {selectedProvider?.name}</h3>
                                        <p className="text-sm text-gray-400">Configure Role & Responsibilities</p>
                                    </div>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-5">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-1">Role (Title)</label>
                                        <input 
                                            type="text" 
                                            value={role} 
                                            onChange={e => setRole(e.target.value)} 
                                            className="w-full bg-gray-700 rounded-lg border border-gray-600 p-3 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent" 
                                            placeholder="e.g. Senior Copywriter" 
                                            required 
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-1">
                                            Job Description (Paste from HR)
                                        </label>
                                        <textarea 
                                            value={jobDescription} 
                                            onChange={e => setJobDescription(e.target.value)} 
                                            rows={6} 
                                            className="w-full bg-gray-700 rounded-lg border border-gray-600 p-3 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent" 
                                            placeholder="e.g. You are an expert copywriter..." 
                                            required 
                                        />
                                    </div>

                                    <div className="pt-4 border-t border-gray-700">
                                        <label className="block text-sm font-medium text-gray-300 mb-1">API Key</label>
                                        <input 
                                            type="password" 
                                            value={apiKey} 
                                            onChange={e => setApiKey(e.target.value)} 
                                            className="w-full bg-gray-700 rounded-lg border border-gray-600 p-3 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono text-sm" 
                                            placeholder="API Key" 
                                        />
                                        <p className="text-xs text-gray-500 mt-1">We've pre-filled the system key if available. Change only if using your own.</p>
                                    </div>

                                    <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-lg transition mt-4">
                                        Hire Agent
                                    </button>
                                </form>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
