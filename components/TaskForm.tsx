import React, { useState } from 'react';
import { Agent } from '../types';
import { themeClasses } from '../constants/theme';

interface TaskFormProps {
    agents: Agent[];
    onSubmit: (agentId: string, description: string, time: number) => void;
    onCancel: () => void;
}

export const TaskForm: React.FC<TaskFormProps> = ({ agents, onSubmit, onCancel }) => {
    const [selectedAgent, setSelectedAgent] = useState<string>(agents[0]?.id || '');
    const [description, setDescription] = useState('');
    const [isScheduled, setIsScheduled] = useState(false);
    const [localTime, setLocalTime] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!description || !selectedAgent) return;

        // Calculate timestamp
        let scheduledTime = Date.now();
        if (isScheduled && localTime) {
            const date = new Date(localTime);
            scheduledTime = date.getTime();
        } // else execute immediately (which means scheduledTime = now)

        onSubmit(selectedAgent, description, scheduledTime);
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
                <label className="block text-sm text-gray-400 mb-1">Select Agent</label>
                <select
                    value={selectedAgent}
                    onChange={e => setSelectedAgent(e.target.value)}
                    className={`w-full p-2.5 rounded-xl bg-[#0F0F0F] border border-white/10 text-white outline-none focus:border-cyan-500/50`}
                >
                    {agents.map(a => <option key={a.id} value={a.id}>{a.name} ({a.role})</option>)}
                </select>
            </div>

            <div>
                <label className="block text-sm text-gray-400 mb-1">Mission Directive</label>
                <textarea
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="e.g., Audit our competitor's pricing page and summarize changes."
                    rows={4}
                    className={`w-full p-3 rounded-xl bg-[#0F0F0F] border border-white/10 text-white outline-none focus:border-cyan-500/50 resize-none`}
                    required
                />
            </div>

            <div className="flex items-center gap-3">
                <input
                    type="checkbox"
                    id="schedule"
                    checked={isScheduled}
                    onChange={e => setIsScheduled(e.target.checked)}
                    className="w-4 h-4 rounded border-white/20 bg-transparent text-cyan-500 focus:ring-offset-0 focus:ring-0"
                />
                <label htmlFor="schedule" className="text-sm text-white">Schedule for later</label>
            </div>

            {isScheduled && (
                <div className="animate-in fade-in slide-in-from-top-2">
                    <input
                        type="datetime-local"
                        value={localTime}
                        onChange={e => setLocalTime(e.target.value)}
                        className="w-full p-2.5 rounded-xl bg-[#0F0F0F] border border-white/10 text-white outline-none"
                        required={isScheduled}
                    />
                </div>
            )}

            <div className="flex justify-end gap-3 mt-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition">
                    Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 hover:bg-cyan-500/20 transition font-medium">
                    Deploy Mission
                </button>
            </div>
        </form>
    );
};
