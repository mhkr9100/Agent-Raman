import { useState, useEffect, useRef, useCallback } from 'react';
import { Task, Agent } from '../types';
import { dbService, STORES_ENUM } from '../services/db';
import { invokeBedrockModel } from '../services/bedrockService';
import { invokeLocalModelStream, isLocalModel } from '../services/localModelService';
import { DEFAULT_CONFIG } from '../constants';

// Polling interval for background tasks (ms)
const POLLING_INTERVAL = 2000;

export const useTasks = (agents: Agent[], currentUserId?: string) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  // Ref to access current state inside interval closure
  const stateRef = useRef({ agents, currentUserId, tasks });
  stateRef.current = { agents, currentUserId, tasks };

  // Load initial tasks
  useEffect(() => {
    const loadTasks = async () => {
      try {
        const loadedTasks = await dbService.getAll<Task>(STORES_ENUM.TASKS);
        setTasks(loadedTasks.sort((a, b) => b.createdAt - a.createdAt));
      } catch (err) {
        console.error('Failed to load tasks', err);
      } finally {
        setLoading(false);
      }
    };
    loadTasks();
  }, []);

  // Create a new task
  const createTask = async (agentId: string, description: string, scheduledTime: number, primaryObjective?: string, recurring?: boolean) => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      agentId,
      description,
      primaryObjective,
      status: 'scheduled',
      scheduledTime,
      createdAt: Date.now(),
      recurring
    };

    await dbService.put(STORES_ENUM.TASKS, newTask);
    setTasks(prev => [newTask, ...prev]);
    return newTask;
  };

  // Delete/Cancel a task
  const deleteTask = async (taskId: string) => {
    await dbService.delete(STORES_ENUM.TASKS, taskId);
    setTasks(prev => prev.filter(t => t.id !== taskId));
  };

  // Execute a task (The Silent Execution)
  const processTask = async (task: Task) => {
    const { agents, currentUserId } = stateRef.current;

    // update status to processing
    const processingTask = { ...task, status: 'processing' as const, startTime: Date.now() };
    await dbService.put(STORES_ENUM.TASKS, processingTask);
    setTasks(prev => prev.map(t => t.id === task.id ? processingTask : t));

    try {
      const agent = agents.find(a => a.id === task.agentId);
      if (!agent) throw new Error('Agent not found');

      // Construct Prompt
      const systemPrompt = `You are ${agent.name}. Your role is: ${agent.role}.
      Authorized Mission: ${task.description}
      
      Execute this mission efficiently and return a detailed report.
      If the mission time has passed, treat it as a past event log.
      Do not ask for clarification, assuming you have full autonomy.`;

      let result = '';

      if (isLocalModel(agent.model)) {
        // Local Execution
        const stream = invokeLocalModelStream({
          prompt: "Execute mission.",
          model: agent.model,
          systemPrompt: systemPrompt,
          temperature: 0.7,
        });

        for await (const chunk of stream) {
          result += chunk;
        }
      } else {
        // Cloud Execution (Bedrock)
        const response = await invokeBedrockModel({
          prompt: "Execute mission.",
          model: agent.model,
          systemPrompt: systemPrompt,
          temperature: 0.7,
          userId: currentUserId
        });

        if (!response.success) throw new Error(response.error);
        result = response.response;
      }

      // Complete Task
      const completedTask: Task = {
        ...processingTask,
        status: 'done',
        result,
        completedTime: Date.now()
      };

      await dbService.put(STORES_ENUM.TASKS, completedTask);
      setTasks(prev => prev.map(t => t.id === task.id ? completedTask : t));

    } catch (error: any) {
      console.error(`Task execution failed: ${error.message}`);
      const failedTask: Task = {
        ...processingTask,
        status: 'failed',
        result: `Mission Failed: ${error.message}`,
        completedTime: Date.now()
      };
      await dbService.put(STORES_ENUM.TASKS, failedTask);
      setTasks(prev => prev.map(t => t.id === task.id ? failedTask : t));
    }
  };

  // High-Precision Scheduler (The Heartbeat)
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const { tasks } = stateRef.current;

      // Find one task that is scheduled and due
      const taskToRun = tasks.find(t => t.status === 'scheduled' && t.scheduledTime <= now);

      if (taskToRun) {
        processTask(taskToRun);
      }
    }, POLLING_INTERVAL);

    return () => clearInterval(interval);
  }, []);

  return {
    tasks,
    loading,
    createTask,
    deleteTask
  };
};
