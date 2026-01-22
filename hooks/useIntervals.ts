import { useState, useCallback, useEffect } from 'react';
import { ChatInterval } from '../types';

const STORAGE_KEY = 'scatter-ai-intervals';

export const useIntervals = () => {
  const [intervals, setIntervals] = useState<ChatInterval[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load intervals from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setIntervals(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load intervals:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Persist intervals to localStorage
  const persistIntervals = useCallback((newIntervals: ChatInterval[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newIntervals));
    } catch (error) {
      console.error('Failed to persist intervals:', error);
    }
  }, []);

  const saveInterval = useCallback((interval: Omit<ChatInterval, 'id' | 'createdAt'>) => {
    const newInterval: ChatInterval = {
      ...interval,
      id: `interval-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: Date.now(),
    };

    setIntervals((prev) => {
      const updated = [newInterval, ...prev];
      persistIntervals(updated);
      return updated;
    });

    return newInterval;
  }, [persistIntervals]);

  const deleteInterval = useCallback((intervalId: string) => {
    setIntervals((prev) => {
      const updated = prev.filter((interval) => interval.id !== intervalId);
      persistIntervals(updated);
      return updated;
    });
  }, [persistIntervals]);

  const updateInterval = useCallback((intervalId: string, updates: Partial<ChatInterval>) => {
    setIntervals((prev) => {
      const updated = prev.map((interval) =>
        interval.id === intervalId ? { ...interval, ...updates } : interval
      );
      persistIntervals(updated);
      return updated;
    });
  }, [persistIntervals]);

  const archiveInterval = useCallback((intervalId: string) => {
    updateInterval(intervalId, { archived: true });
  }, [updateInterval]);

  const unarchiveInterval = useCallback((intervalId: string) => {
    updateInterval(intervalId, { archived: false });
  }, [updateInterval]);

  const getIntervalsByChat = useCallback((chatId: string) => {
    return intervals.filter((interval) => interval.chatId === chatId);
  }, [intervals]);

  const getArchivedIntervals = useCallback(() => {
    return intervals.filter((interval) => interval.archived);
  }, [intervals]);

  const getActiveIntervals = useCallback(() => {
    return intervals.filter((interval) => !interval.archived);
  }, [intervals]);

  return {
    intervals,
    isLoading,
    saveInterval,
    deleteInterval,
    updateInterval,
    archiveInterval,
    unarchiveInterval,
    getIntervalsByChat,
    getArchivedIntervals,
    getActiveIntervals,
  };
};
