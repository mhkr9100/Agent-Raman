import { useState, useEffect, useCallback } from 'react';
import { GlobalTask, TaskStatus } from '../types';
import { dbService, STORES_ENUM } from '../services/db';

export const useGlobalTasks = (userId?: string) => {
  const [tasks, setTasks] = useState<GlobalTask[]>([]);
  const [loading, setLoading] = useState(true);

  // Load tasks from database
  const loadTasks = useCallback(async () => {
    if (!userId) {
      setTasks([]);
      setLoading(false);
      return;
    }

    try {
      const allTasks = await dbService.getAll<GlobalTask>(STORES_ENUM.GLOBAL_TASKS);
      const userTasks = allTasks.filter(task => task.userId === userId);
      setTasks(userTasks.sort((a, b) => b.createdAt - a.createdAt));
    } catch (error) {
      console.error('Failed to load global tasks:', error);
      setTasks([]);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  // Create a new task
  const createTask = useCallback(async (taskData: Omit<GlobalTask, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => {
    if (!userId) return;

    const now = Date.now();
    const newTask: GlobalTask = {
      ...taskData,
      id: crypto.randomUUID(),
      userId,
      createdAt: now,
      updatedAt: now
    };

    try {
      await dbService.put(STORES_ENUM.GLOBAL_TASKS, newTask);
      setTasks(prev => [newTask, ...prev]);
      return newTask;
    } catch (error) {
      console.error('Failed to create task:', error);
      throw error;
    }
  }, [userId]);

  // Update a task
  const updateTask = useCallback(async (taskId: string, updates: Partial<GlobalTask>) => {
    try {
      const existingTask = tasks.find(t => t.id === taskId);
      if (!existingTask) return;

      const updatedTask: GlobalTask = {
        ...existingTask,
        ...updates,
        updatedAt: Date.now()
      };

      await dbService.put(STORES_ENUM.GLOBAL_TASKS, updatedTask);
      setTasks(prev => prev.map(t => t.id === taskId ? updatedTask : t));
      return updatedTask;
    } catch (error) {
      console.error('Failed to update task:', error);
      throw error;
    }
  }, [tasks]);

  // Delete a task
  const deleteTask = useCallback(async (taskId: string) => {
    try {
      await dbService.delete(STORES_ENUM.GLOBAL_TASKS, taskId);
      setTasks(prev => prev.filter(t => t.id !== taskId));
    } catch (error) {
      console.error('Failed to delete task:', error);
      throw error;
    }
  }, []);

  // Update task status
  const updateTaskStatus = useCallback(async (taskId: string, status: TaskStatus) => {
    const updates: Partial<GlobalTask> = { status };
    
    if (status === 'completed') {
      updates.completedAt = Date.now();
    }

    return updateTask(taskId, updates);
  }, [updateTask]);

  // Get tasks by status
  const getTasksByStatus = useCallback((status: TaskStatus) => {
    return tasks.filter(task => task.status === status);
  }, [tasks]);

  // Get overdue tasks
  const getOverdueTasks = useCallback(() => {
    const now = Date.now();
    return tasks.filter(task => 
      task.status === 'pending' && 
      task.dueDate && 
      task.dueDate < now
    );
  }, [tasks]);

  return {
    tasks,
    loading,
    createTask,
    updateTask,
    deleteTask,
    updateTaskStatus,
    getTasksByStatus,
    getOverdueTasks,
    refreshTasks: loadTasks
  };
};