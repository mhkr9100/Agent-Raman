import { useState, useCallback, useEffect } from 'react';
import { GlobalTask, TaskStatus } from '../types';

const STORAGE_KEY = 'scatter-ai-tasks';

export const useTasks = () => {
  const [tasks, setTasks] = useState<GlobalTask[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load tasks from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setTasks(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Persist tasks to localStorage
  const persistTasks = useCallback((newTasks: GlobalTask[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newTasks));
    } catch (error) {
      console.error('Failed to persist tasks:', error);
    }
  }, []);

  const addTask = useCallback((task: Omit<GlobalTask, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => {
    const newTask: GlobalTask = {
      ...task,
      id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: 'current-user', // Will be replaced with actual user ID
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    setTasks((prev) => {
      const updated = [newTask, ...prev];
      persistTasks(updated);
      return updated;
    });

    return newTask;
  }, [persistTasks]);

  const updateTask = useCallback((taskId: string, updates: Partial<GlobalTask>) => {
    setTasks((prev) => {
      const updated = prev.map((task) =>
        task.id === taskId
          ? { ...task, ...updates, updatedAt: Date.now() }
          : task
      );
      persistTasks(updated);
      return updated;
    });
  }, [persistTasks]);

  const deleteTask = useCallback((taskId: string) => {
    setTasks((prev) => {
      const updated = prev.filter((task) => task.id !== taskId);
      persistTasks(updated);
      return updated;
    });
  }, [persistTasks]);

  const updateTaskStatus = useCallback((taskId: string, status: TaskStatus) => {
    setTasks((prev) => {
      const updated = prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              status,
              updatedAt: Date.now(),
              completedAt: status === 'completed' ? Date.now() : task.completedAt,
            }
          : task
      );
      persistTasks(updated);
      return updated;
    });
  }, [persistTasks]);

  const getTasksByAgent = useCallback((agentId: string) => {
    return tasks.filter((task) => task.agentId === agentId);
  }, [tasks]);

  const getTasksByGroup = useCallback((groupId: string) => {
    return tasks.filter((task) => task.groupId === groupId);
  }, [tasks]);

  const getPendingTasks = useCallback(() => {
    return tasks.filter((task) => task.status === 'pending' || task.status === 'in_progress');
  }, [tasks]);

  const getOverdueTasks = useCallback(() => {
    const now = Date.now();
    return tasks.filter(
      (task) =>
        task.dueDate &&
        task.dueDate < now &&
        task.status !== 'completed' &&
        task.status !== 'cancelled'
    );
  }, [tasks]);

  return {
    tasks,
    isLoading,
    addTask,
    updateTask,
    deleteTask,
    updateTaskStatus,
    getTasksByAgent,
    getTasksByGroup,
    getPendingTasks,
    getOverdueTasks,
  };
};
