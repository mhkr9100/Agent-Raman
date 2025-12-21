import React, { useState } from 'react';
import { MODEL_LIBRARY } from '../constants';
import { SearchableDropdown } from './SearchableDropdown';
import { Theme } from '../types';

interface GroupFormProps {
  onSubmit: (groupData: { name: string, modelIds: string[], description?: string }) => void;
  theme: Theme;
}

export const GroupForm: React.FC<GroupFormProps> = ({ onSubmit, theme }) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [selectedModels, setSelectedModels] = useState<Set<string>>(new Set());

    const handleToggleModel = (modelId: string) => {
        const newSelection = new Set(selectedModels);
        if (newSelection.has(modelId)) {
            newSelection.delete(modelId);
        } else {
            newSelection.add(modelId);
        }
        setSelectedModels(newSelection);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim() && selectedModels.size > 0) {
            onSubmit({ 
                name, 
                modelIds: Array.from(selectedModels),
                description 
            });
        }
    };
    
    const isFormValid = name.trim() && selectedModels.size > 0;
    const inputBg = theme === 'dark' ? 'bg-white/5 border-white/10 text-white' : 'bg-slate-50 border-black/10 text-black';
    const buttonClass = theme === 'dark' ? 'bg-white text-black hover:bg-slate-200' : 'bg-black text-white hover:bg-black/90';

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-xs font-bold uppercase opacity-50 mb-2">Group Name</label>
                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Marketing Squad"
                    className={`w-full p-3 rounded-xl border outline-none focus:border-inherit ${inputBg}`}
                />
            </div>
            <div>
                <label className="block text-xs font-bold uppercase opacity-50 mb-2">Description</label>
                <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={2}
                    placeholder="Brief description of this group..."
                    className={`w-full p-3 rounded-xl border outline-none focus:border-inherit resize-none text-sm ${inputBg}`}
                />
            </div>
            <div>
                 <label className="block text-xs font-bold uppercase opacity-50 mb-2">Select Models to Include</label>
                 <SearchableDropdown 
                    options={MODEL_LIBRARY}
                    selectedId=""
                    onSelect={() => {}}
                    theme={theme}
                    multiSelect={true}
                    selectedIds={Array.from(selectedModels)}
                    onToggleId={handleToggleModel}
                    placeholder="Choose agents..."
                 />
                 <div className="flex flex-wrap gap-1 mt-3">
                    {Array.from(selectedModels).map(mid => {
                        const m = MODEL_LIBRARY.find(mod => mod.modelId === mid);
                        return (
                            <span key={mid} className={`text-[10px] font-bold px-2 py-1 rounded-lg border ${
                                theme === 'dark' ? 'bg-white/10 text-white border-white/20' : 'bg-black/5 text-black border-black/10'
                            }`}>
                                {m?.name}
                            </span>
                        );
                    })}
                 </div>
            </div>
            <button
                type="submit"
                disabled={!isFormValid}
                className={`w-full font-bold py-3 px-4 rounded-xl transition disabled:opacity-30 border-0 shadow-lg mt-4 ${buttonClass}`}
            >
                Initialize Group
            </button>
        </form>
    );
};