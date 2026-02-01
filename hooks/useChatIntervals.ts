import { useState, useEffect, useCallback } from 'react';
import { ChatInterval, Message } from '../types';
import { dbService, STORES_ENUM } from '../services/db';

export const useChatIntervals = (activeChatId: string | null) => {
    const [intervals, setIntervals] = useState<ChatInterval[]>([]);
    const [loading, setLoading] = useState(false);

    const loadIntervals = useCallback(async () => {
        try {
            setLoading(true);
            const allIntervals = await dbService.getAll<ChatInterval>(STORES_ENUM.INTERVALS);

            // Filter by activeChatId if provided, otherwise return all (for global dashboard)
            const filtered = activeChatId
                ? allIntervals.filter(i => i.targetId === activeChatId)
                : allIntervals;

            setIntervals(filtered.sort((a, b) => b.createdAt - a.createdAt));
        } catch (err) {
            console.error('Failed to load intervals', err);
        } finally {
            setLoading(false);
        }
    }, [activeChatId]);

    // Initial load
    useEffect(() => {
        loadIntervals();
    }, [loadIntervals]);

    const saveInterval = async (name: string, messages: Message[]) => {
        if (!activeChatId || messages.length === 0) return;

        const newInterval: ChatInterval = {
            id: crypto.randomUUID(),
            targetId: activeChatId,
            name,
            messages: [...messages],
            createdAt: Date.now()
        };

        await dbService.put(STORES_ENUM.INTERVALS, newInterval);
        await loadIntervals();
        return newInterval;
    };

    const deleteInterval = async (id: string) => {
        await dbService.delete(STORES_ENUM.INTERVALS, id);
        await loadIntervals();
    };

    return {
        intervals,
        loading,
        loadIntervals,
        saveInterval,
        deleteInterval
    };
};
