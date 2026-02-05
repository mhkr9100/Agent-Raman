// services/planningService.ts - Autonomous Task Planning Module
// The "Planning" pillar of the agentic architecture

import { Agent } from '../types';
import { invokeGemini } from './geminiAgentService';

// ============================================
// TASK & PLAN TYPES
// ============================================

export interface AgentTask {
    id: string;
    description: string;
    status: 'pending' | 'running' | 'completed' | 'failed';
    result?: string;
    error?: string;
    createdAt: number;
    startedAt?: number;
    completedAt?: number;
    assignedAgentId?: string;
}

export interface AgentPlan {
    id: string;
    goal: string;
    tasks: AgentTask[];
    currentTaskIndex: number;
    status: 'planning' | 'executing' | 'completed' | 'failed';
    createdAt: number;
    completedAt?: number;
    suggestedAgents?: SuggestedAgent[];
}

export interface SuggestedAgent {
    name: string;
    role: string;
    jobDescription: string;
    tools: string[];
    icon: string;
    taskIds: string[];
}

// ============================================
// GOAL DECOMPOSITION
// ============================================

const PLANNING_PROMPT = `You are a task planning expert. Break down the user's goal into specific, actionable steps.

User Goal: {{GOAL}}

Rules:
1. Create 3-7 specific, actionable tasks
2. Each task should be completable by a single agent
3. Order tasks logically (dependencies first)
4. Be specific - avoid vague tasks

Output as JSON array of task descriptions:
["task 1 description", "task 2 description", ...]`;

export async function decomposeGoal(goal: string): Promise<AgentPlan> {
    const prompt = PLANNING_PROMPT.replace('{{GOAL}}', goal);

    const response = await invokeGemini(prompt, {
        temperature: 0.3,
        maxOutputTokens: 1024
    }, true); // Use Prism key for planning

    if (!response.success) {
        // Return a simple single-task plan on error
        return createSimplePlan(goal);
    }

    try {
        // Extract JSON from response
        const jsonMatch = response.response.match(/\[[\s\S]*?\]/);
        if (!jsonMatch) {
            return createSimplePlan(goal);
        }

        const tasks: string[] = JSON.parse(jsonMatch[0]);

        return {
            id: crypto.randomUUID(),
            goal,
            tasks: tasks.map((desc, i) => ({
                id: `task-${i + 1}`,
                description: desc,
                status: 'pending',
                createdAt: Date.now()
            })),
            currentTaskIndex: 0,
            status: 'planning',
            createdAt: Date.now()
        };

    } catch (error) {
        console.error('Failed to parse plan:', error);
        return createSimplePlan(goal);
    }
}

function createSimplePlan(goal: string): AgentPlan {
    return {
        id: crypto.randomUUID(),
        goal,
        tasks: [{
            id: 'task-1',
            description: goal,
            status: 'pending',
            createdAt: Date.now()
        }],
        currentTaskIndex: 0,
        status: 'planning',
        createdAt: Date.now()
    };
}

// ============================================
// AGENT SUGGESTION FOR PLAN
// ============================================

const AGENT_SUGGESTION_PROMPT = `You are Prism, the Scatter AI orchestrator. Based on the user's goal and the task breakdown, suggest specialized agents to complete the work.

Goal: {{GOAL}}

Tasks:
{{TASKS}}

For each task, suggest what type of agent would be best. Then provide a list of unique agents needed.

Output as JSON:
{
  "agents": [
    {
      "name": "Agent Name",
      "role": "Brief role title",
      "jobDescription": "Detailed instructions for this agent",
      "tools": ["web_search", "calculator", "url_fetch", "code_execution"],
      "icon": "🔍",
      "taskIds": ["task-1", "task-2"]
    }
  ]
}`;

export async function suggestAgentsForPlan(plan: AgentPlan): Promise<SuggestedAgent[]> {
    const tasksText = plan.tasks
        .map((t, i) => `${i + 1}. [${t.id}] ${t.description}`)
        .join('\n');

    const prompt = AGENT_SUGGESTION_PROMPT
        .replace('{{GOAL}}', plan.goal)
        .replace('{{TASKS}}', tasksText);

    const response = await invokeGemini(prompt, {
        temperature: 0.5,
        maxOutputTokens: 2048
    }, true);

    if (!response.success) {
        return [createDefaultAgent(plan)];
    }

    try {
        const jsonMatch = response.response.match(/\{[\s\S]*"agents"[\s\S]*\}/);
        if (!jsonMatch) {
            return [createDefaultAgent(plan)];
        }

        const data = JSON.parse(jsonMatch[0]);
        return data.agents || [createDefaultAgent(plan)];

    } catch (error) {
        console.error('Failed to parse agent suggestions:', error);
        return [createDefaultAgent(plan)];
    }
}

function createDefaultAgent(plan: AgentPlan): SuggestedAgent {
    return {
        name: 'Research Assistant',
        role: 'General Research Agent',
        jobDescription: `Complete the following goal: ${plan.goal}`,
        tools: ['web_search', 'url_fetch', 'calculator'],
        icon: '🔬',
        taskIds: plan.tasks.map(t => t.id)
    };
}

// ============================================
// PLAN EXECUTION
// ============================================

export interface PlanExecutionCallbacks {
    onTaskStart?: (task: AgentTask) => void;
    onTaskComplete?: (task: AgentTask) => void;
    onTaskFail?: (task: AgentTask, error: string) => void;
    onPlanComplete?: (plan: AgentPlan) => void;
}

export function updateTaskStatus(
    plan: AgentPlan,
    taskId: string,
    status: AgentTask['status'],
    result?: string,
    error?: string
): AgentPlan {
    return {
        ...plan,
        tasks: plan.tasks.map(t =>
            t.id === taskId
                ? {
                    ...t,
                    status,
                    result,
                    error,
                    startedAt: status === 'running' ? Date.now() : t.startedAt,
                    completedAt: ['completed', 'failed'].includes(status) ? Date.now() : t.completedAt
                }
                : t
        )
    };
}

export function getNextPendingTask(plan: AgentPlan): AgentTask | undefined {
    return plan.tasks.find(t => t.status === 'pending');
}

export function isPlanComplete(plan: AgentPlan): boolean {
    return plan.tasks.every(t => t.status === 'completed' || t.status === 'failed');
}

export function getPlanProgress(plan: AgentPlan): { completed: number; total: number; percentage: number } {
    const completed = plan.tasks.filter(t => t.status === 'completed').length;
    const total = plan.tasks.length;
    return {
        completed,
        total,
        percentage: Math.round((completed / total) * 100)
    };
}

// ============================================
// QUICK PLANNING (for simple goals)
// ============================================

export async function quickPlan(goal: string): Promise<{
    plan: AgentPlan;
    agents: SuggestedAgent[];
}> {
    const plan = await decomposeGoal(goal);
    const agents = await suggestAgentsForPlan(plan);

    // Assign agents to tasks
    plan.suggestedAgents = agents;

    return { plan, agents };
}
