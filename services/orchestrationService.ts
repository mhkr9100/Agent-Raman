import { Agent, Message } from '../types';
import { invokeBedrockModel } from './bedrockService';
import { PRISM_MODEL_ID } from '../prism/prismConfig';

export interface RefractionResult {
    agentId: string;
    tasks: string[];
    responseMode: 'CHAT' | 'SOLUTION' | 'TASK' | 'VOID';
    weight: number;
}

/**
 * Prism's Refractive Orchestrator logic.
 * Analyzes user prompt and activates specialists in a group.
 */
export async function dispatchGroupTask(
    userPrompt: string,
    groupAgents: Agent[],
    userId?: string
): Promise<RefractionResult[]> {
    const expertisePool = groupAgents.map(a => `${a.name} (${a.id}): ${a.role}`).join('\n');

    const system = `You are Prism, the Refractive Orchestrator of Scatter AI.
Your task is to analyze the user requirement and refract it into specialized units of intelligence.

Expertise Pool:
${expertisePool}

Rules:
1. Assign sub-tasks to the most relevant specialists.
2. Choose a responseMode: 
   - CHAT: Conversational response.
   - SOLUTION: Technical or deep analytical response.
   - TASK: A specific operation or mission component.
   - VOID: No action needed from this agent.
3. Assign a relevance weight (0.0 to 1.0).

Return a JSON array of refraction objects.`;

    const response = await invokeBedrockModel({
        prompt: userPrompt,
        model: PRISM_MODEL_ID,
        systemPrompt: system,
        userId: userId,
        temperature: 0.2, // Low temperature for consistent JSON output
    });

    if (!response.success) {
        throw new Error(`Prism refraction failed: ${response.error}`);
    }

    try {
        // Find JSON in the response if it's wrapped in markdown code blocks
        const jsonMatch = response.response.match(/\[[\s\S]*\]/);
        const jsonStr = jsonMatch ? jsonMatch[0] : response.response;
        return JSON.parse(jsonStr);
    } catch (err) {
        console.error('Failed to parse Prism refraction JSON:', err, response.response);
        return [];
    }
}
