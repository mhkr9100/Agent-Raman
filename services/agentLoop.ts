// services/agentLoop.ts - ReAct Agent Reasoning Loop
// The "Brain" pillar of the agentic architecture

import { Agent } from '../types';
import { TOOL_REGISTRY, ToolDefinition, ToolResult, buildToolDescriptions, executeTool } from './toolRegistry';
import { invokeGeminiWithReAct } from './geminiAgentService';

// ============================================
// AGENT THREAD - State Management (Pillar 4)
// ============================================

export interface ThreadStep {
    type: 'thought' | 'action' | 'observation' | 'final';
    content: string;
    timestamp: number;
    toolName?: string;
    toolArgs?: Record<string, any>;
    toolResult?: ToolResult;
}

export interface AgentThread {
    id: string;
    agentId: string;
    goal: string;
    steps: ThreadStep[];
    workingMemory: Record<string, any>;
    createdAt: number;
    lastActiveAt: number;
    status: 'running' | 'completed' | 'failed';
}

export interface AgentLoopResult {
    success: boolean;
    finalAnswer?: string;
    thread: AgentThread;
    error?: string;
}

// ============================================
// REACT PROMPT BUILDER
// ============================================

export function buildReActPrompt(
    agent: Agent,
    goal: string,
    thread: AgentThread,
    tools: ToolDefinition[]
): string {
    const toolDescriptions = buildToolDescriptions(tools);
    const historyFormatted = formatThreadHistory(thread);

    return `You are ${agent.name}, a specialized AI agent.
${agent.jobDescription || agent.role || ''}

## Your Goal
${goal}

## Available Tools
${toolDescriptions}

## Response Format
Think step by step. You MUST use this EXACT format for each step:

THOUGHT: [Your reasoning about what to do next]
ACTION: [tool_name]
ACTION_INPUT: {"param": "value"}

After using a tool, you will receive an OBSERVATION with the result.

When you have enough information to answer the goal, respond with:
THOUGHT: I have gathered enough information to answer.
FINAL_ANSWER: [Your complete answer to the user's goal]

## Important Rules
1. Use tools to gather real information - don't make up facts
2. If a tool fails, try a different approach
3. Always think before acting
4. Provide a FINAL_ANSWER when you have the complete answer

${historyFormatted ? `## Conversation So Far\n${historyFormatted}` : ''}

Now, proceed with your next step:`;
}

function formatThreadHistory(thread: AgentThread): string {
    if (thread.steps.length === 0) return '';

    return thread.steps.map(step => {
        switch (step.type) {
            case 'thought':
                return `THOUGHT: ${step.content}`;
            case 'action':
                return `ACTION: ${step.toolName}\nACTION_INPUT: ${JSON.stringify(step.toolArgs)}`;
            case 'observation':
                return `OBSERVATION: ${step.content}`;
            case 'final':
                return `FINAL_ANSWER: ${step.content}`;
            default:
                return step.content;
        }
    }).join('\n\n');
}

// ============================================
// RESPONSE PARSER
// ============================================

interface ParsedResponse {
    thought?: string;
    action?: string;
    actionInput?: Record<string, any>;
    finalAnswer?: string;
}

export function parseReActResponse(response: string): ParsedResponse {
    const result: ParsedResponse = {};

    // Extract THOUGHT
    const thoughtMatch = response.match(/THOUGHT:\s*(.+?)(?=ACTION:|FINAL_ANSWER:|$)/is);
    if (thoughtMatch) {
        result.thought = thoughtMatch[1].trim();
    }

    // Extract FINAL_ANSWER
    const finalMatch = response.match(/FINAL_ANSWER:\s*(.+)/is);
    if (finalMatch) {
        result.finalAnswer = finalMatch[1].trim();
        return result;
    }

    // Extract ACTION
    const actionMatch = response.match(/ACTION:\s*(\w+)/i);
    if (actionMatch) {
        result.action = actionMatch[1].trim();
    }

    // Extract ACTION_INPUT
    const inputMatch = response.match(/ACTION_INPUT:\s*(\{[\s\S]*?\})/i);
    if (inputMatch) {
        try {
            result.actionInput = JSON.parse(inputMatch[1]);
        } catch {
            // Try to extract simple key-value
            const simpleMatch = inputMatch[1].match(/"(\w+)":\s*"([^"]+)"/);
            if (simpleMatch) {
                result.actionInput = { [simpleMatch[1]]: simpleMatch[2] };
            }
        }
    }

    return result;
}

// ============================================
// MAIN AGENT LOOP
// ============================================

export async function runAgentLoop(
    agent: Agent,
    goal: string,
    options: {
        maxSteps?: number;
        onStep?: (step: ThreadStep) => void;
        onThinking?: (thought: string) => void;
    } = {}
): Promise<AgentLoopResult> {
    const { maxSteps = 10, onStep, onThinking } = options;

    // Initialize thread (Pillar 4: State)
    const thread: AgentThread = {
        id: crypto.randomUUID(),
        agentId: agent.id,
        goal,
        steps: [],
        workingMemory: {},
        createdAt: Date.now(),
        lastActiveAt: Date.now(),
        status: 'running'
    };

    // Get tools for this agent
    const agentToolNames = agent.tools?.map(t => t.name || t.id) || [];
    const tools = agentToolNames
        .map(name => TOOL_REGISTRY[name])
        .filter(Boolean);

    // If no specific tools, give basic ones
    if (tools.length === 0) {
        tools.push(TOOL_REGISTRY['web_search'], TOOL_REGISTRY['calculator']);
    }

    // Main ReAct loop
    for (let step = 0; step < maxSteps; step++) {
        try {
            // Build prompt with current context
            const prompt = buildReActPrompt(agent, goal, thread, tools);

            // Call LLM (Pillar 1: Brain)
            const response = await invokeGeminiWithReAct(prompt, agent);

            // Parse response
            const parsed = parseReActResponse(response);

            // Record thought
            if (parsed.thought) {
                const thoughtStep: ThreadStep = {
                    type: 'thought',
                    content: parsed.thought,
                    timestamp: Date.now()
                };
                thread.steps.push(thoughtStep);
                onStep?.(thoughtStep);
                onThinking?.(parsed.thought);
            }

            // Check for final answer
            if (parsed.finalAnswer) {
                const finalStep: ThreadStep = {
                    type: 'final',
                    content: parsed.finalAnswer,
                    timestamp: Date.now()
                };
                thread.steps.push(finalStep);
                onStep?.(finalStep);

                thread.status = 'completed';
                thread.lastActiveAt = Date.now();

                return {
                    success: true,
                    finalAnswer: parsed.finalAnswer,
                    thread
                };
            }

            // Execute tool if requested (Pillar 3: Body)
            if (parsed.action && parsed.actionInput) {
                const actionStep: ThreadStep = {
                    type: 'action',
                    content: `${parsed.action}(${JSON.stringify(parsed.actionInput)})`,
                    timestamp: Date.now(),
                    toolName: parsed.action,
                    toolArgs: parsed.actionInput
                };
                thread.steps.push(actionStep);
                onStep?.(actionStep);

                // Execute the tool
                const toolResult = await executeTool(parsed.action, parsed.actionInput);

                // Record observation
                const observationStep: ThreadStep = {
                    type: 'observation',
                    content: toolResult.success ? toolResult.output : `Error: ${toolResult.error}`,
                    timestamp: Date.now(),
                    toolResult
                };
                thread.steps.push(observationStep);
                onStep?.(observationStep);
            }

            thread.lastActiveAt = Date.now();

        } catch (error) {
            console.error('Agent loop error:', error);
            thread.status = 'failed';
            return {
                success: false,
                thread,
                error: error instanceof Error ? error.message : 'Agent loop failed'
            };
        }
    }

    // Max steps exceeded
    thread.status = 'failed';
    return {
        success: false,
        thread,
        error: 'Maximum steps exceeded without finding an answer'
    };
}

// ============================================
// SIMPLE SINGLE-SHOT AGENT (for quick tasks)
// ============================================

export async function runSimpleAgent(
    agent: Agent,
    goal: string,
    tools: string[] = ['web_search']
): Promise<string> {
    const result = await runAgentLoop(agent, goal, { maxSteps: 5 });
    return result.finalAnswer || result.error || 'No response';
}
