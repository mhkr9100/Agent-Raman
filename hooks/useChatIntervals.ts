import { useState, useEffect } from 'react';
import { ChatInterval, Message } from '../types';
import { dbService, STORES_ENUM } from '../services/db';

export const useChatIntervals = (activeChatId: string | null) => {
    const [intervals, setIntervals] = useState<ChatInterval[]>([]);
    const [loading, setLoading] = useState(false);

    // Load intervals for specific chat ID
    useEffect(() => {
        if (!activeChatId) {
            setIntervals([]);
            return;
        }

        const loadIntervals = async () => {
            try {
                setLoading(true);
                const allIntervals = await dbService.getAll<ChatInterval>(STORES_ENUM.INTERVALS);
                const relevant = allIntervals
                    .filter(i => i.targetId === activeChatId)
                    .sort((a, b) => b.createdAt - a.createdAt);
                setIntervals(relevant);
            } catch (err) {
                console.error('Failed to load intervals', err);
            } finally {
                setLoading(false);
            }
        };
        loadIntervals();
    }, [activeChatId]);

    const saveInterval = async (name: string, messages: Message[]) => {
        if (!activeChatId || messages.length === 0) return;

        const newInterval: ChatInterval = {
            id: crypto.randomUUID(),
            targetId: activeChatId,
            name,
            messages: [...messages], // Clone
            createdAt: Date.now()
        };

        await dbService.put(STORES_ENUM.INTERVALS, newInterval);
        setIntervals(prev => [newInterval, ...prev]);
        return newInterval;
    };

    const deleteInterval = async (id: string) => {
        await dbService.delete(STORES_ENUM.INTERVALS, id);
        setIntervals(prev => prev.filter(i => i.id !== id));
    };

    return {
        intervals,
        loading,
        saveInterval,
        deleteInterval
    };
};
