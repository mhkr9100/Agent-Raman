import React, { useState, useEffect } from 'react';
import { Agent } from '../types';
import { themeClasses } from '../constants/theme';

interface TaskFormProps {
    agents: Agent[];
    onSubmit: (agentId: string, objective: string, scheduledTime: number, recurring: boolean) => void;
    onCancel: () => void;
    initialAgentId?: string;
}

export const TaskForm: React.FC<TaskFormProps> = ({ agents, onSubmit, onCancel, initialAgentId }) => {
    // Set default date and time
    const now = new Date();
    const defaultDate = now.toISOString().split('T')[0];
    const defaultTime = now.toTimeString().split(' ')[0].substring(0, 5);

    const [selectedAgent, setSelectedAgent] = useState<string>(initialAgentId || agents[0]?.id || '');
    const [objective, setObjective] = useState('');
    const [date, setDate] = useState(defaultDate);
    const [time, setTime] = useState(defaultTime);
    const [isRecurring, setIsRecurring] = useState(false);

    useEffect(() => {
        if (initialAgentId) {
            setSelectedAgent(initialAgentId);
        }
    }, [initialAgentId]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!objective || !selectedAgent) return;

        // Combine date and time into a single timestamp
        const combinedDateTime = new Date(`${date}T${time}`);
        const scheduledTime = combinedDateTime.getTime();

        onSubmit(selectedAgent, objective, scheduledTime, isRecurring);
    };

    return (
        <div className="animate-in fade-in zoom-in-95 duration-200">
            <h2 className="text-xl font-medium text-white mb-6 flex items-center gap-2">
                <MissionIcon /> Mission Configuration
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Primary Objective */}
                <div>
                    <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-2 block">Primary Objective</label>
                    <textarea
                        value={objective}
                        onChange={e => setObjective(e.target.value)}
                        placeholder="Define the mission directive for the agent..."
                        rows={3}
                        className="w-full p-4 rounded-xl bg-black/40 border border-white/5 text-white outline-none focus:border-cyan-500/50 resize-none transition-all"
                        required
                    />
                </div>

                {/* Scheduling Area */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-2 block">Date</label>
                        <input
                            type="date"
                            value={date}
                            onChange={e => setDate(e.target.value)}
                            className="w-full p-3 rounded-xl bg-black/40 border border-white/5 text-white outline-none focus:border-cyan-500/50 transition-all text-sm"
                            required
                        />
                    </div>
                    <div>
                        <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-2 block">Time</label>
                        <input
                            type="time"
                            value={time}
                            onChange={e => setTime(e.target.value)}
                            className="w-full p-3 rounded-xl bg-black/40 border border-white/5 text-white outline-none focus:border-cyan-500/50 transition-all text-sm"
                            required
                        />
                    </div>
                </div>

                {/* Agent Selection */}
                <div>
                    <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-2 block">Assigned Agent</label>
                    <select
                        value={selectedAgent}
                        onChange={e => setSelectedAgent(e.target.value)}
                        className="w-full p-3 rounded-xl bg-black/40 border border-white/5 text-white outline-none focus:border-cyan-500/50 transition-all text-sm appearance-none cursor-pointer"
                    >
                        {agents.map(a => (
                            <option key={a.id} value={a.id} className="bg-[#111]">
                                {a.name} ({a.role})
                            </option>
                        ))}
                    </select>
                </div>

                {/* Recurrence Toggle */}
                <div className="flex items-center justify-between p-4 rounded-xl bg-cyan-500/5 border border-cyan-500/10">
                    <div className="flex items-center gap-3">
                        <RecurringIcon />
                        <div>
                            <p className="text-sm text-white font-medium">Recurring Mission</p>
                            <p className="text-[10px] text-gray-500">Repeat this directive automatically</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setIsRecurring(!isRecurring)}
                        className={`w-12 h-6 rounded-full p-1 transition-all duration-300 ${isRecurring ? 'bg-cyan-500' : 'bg-gray-700'}`}
                    >
                        <div className={`w-4 h-4 rounded-full bg-white transition-all transform ${isRecurring ? 'translate-x-6' : 'translate-x-0'}`} />
                    </button>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4 border-t border-white/5">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="flex-1 py-3 rounded-xl bg-white/5 text-gray-400 text-sm font-medium hover:bg-white/10 transition-all"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="flex-1 py-3 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/20 text-sm font-semibold hover:bg-cyan-500/30 transition-all shadow-lg shadow-cyan-500/10"
                    >
                        Deploy Mission
                    </button>
                </div>
            </form>
        </div>
    );
};

// Icons
const MissionIcon = () => (
    <svg className="w-5 h-5 text-cyan-400" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const RecurringIcon = () => (
    <svg className="w-5 h-5 text-cyan-400" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);
