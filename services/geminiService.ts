
import { GoogleGenerativeAI } from "@google/generative-ai";
import { Message, Agent, MessageContent, Task, GroundingChunk, AgentCapability, ToolCall } from "../types";
import { AGENTS } from "../constants";
import { isLocalModel, invokeLocalModel } from "./localModelService";

// Native initialization
const getGoogleAI = (apiKey?: string) => new GoogleGenerativeAI(apiKey || import.meta.env.VITE_GOOGLE_AI_API_KEY || "");

/**
 * THE SEMANTIC TRI-STATE ROUTER CONFIG
 */
const TOOL_SAFETY_MAP: Record<string, 'READ_ONLY' | 'ACTION'> = {
    executeSearch: 'READ_ONLY',
    executeMapsLookup: 'READ_ONLY',
    fabricateAgent: 'ACTION',
    generateVisualAsset: 'ACTION',
    generateMotionClip: 'ACTION'
};

const CAPABILITY_TOOLS: Record<string, any> = {
    googleSearch: {
        functionDeclarations: [{
            name: 'executeSearch',
            description: 'Query the live web for intelligence, news, and technical data.',
            parameters: {
                type: 'OBJECT',
                properties: {
                    query: { type: 'STRING', description: 'The specific resolution query.' }
                },
                required: ['query']
            }
        }]
    },
    googleMaps: {
        functionDeclarations: [{
            name: 'executeMapsLookup',
            description: 'Access geospatial data for location intelligence.',
            parameters: {
                type: 'OBJECT',
                properties: {
                    location: { type: 'STRING', description: 'Target coordinates or area.' },
                    placeType: { type: 'STRING', description: 'Specialized venue category.' }
                },
                required: ['location', 'placeType']
            }
        }]
    },
    fabricateAgent: {
        functionDeclarations: [{
            name: 'fabricateAgent',
            description: 'Instantiate a new specialized autonomous unit into the workspace.',
            parameters: {
                type: 'OBJECT',
                properties: {
                    name: { type: 'STRING', description: 'Display name of the agent.' },
                    role: { type: 'STRING', description: 'The RTRI Role title.' },
                    jobDescription: { type: 'STRING', description: 'Strict RTRI formatted instructions.' },
                    modelId: { type: 'STRING', description: 'Suggested model (e.g., gemini-3-pro-preview).' },
                    icon: { type: 'STRING', description: 'Single emoji icon.' }
                },
                required: ['name', 'role', 'jobDescription', 'modelId', 'icon']
            }
        }]
    }
};

export async function generateSingleAgentResponse(
    history: Message[],
    agent: Agent,
    otherAgents: Agent[] = [],
    assignedTasks?: string[],
    responseMode: 'CHAT' | 'SOLUTION' | 'TASK' | 'VOID' = 'CHAT',
    searchEnabled: boolean = false
): Promise<MessageContent | null> {

    // ===== LOCAL MODEL ROUTING =====
    // Route to Ollama for local models (prefixed with 'local.')
    if (isLocalModel(agent.model)) {
        const lastMessage = history[history.length - 1];
        const prompt = typeof lastMessage?.content === 'string'
            ? lastMessage.content
            : lastMessage?.content?.text || "";

        // For local models, use a conversational system prompt
        // NOT the orchestration-focused job description which causes JSON output
        const systemPrompt = `You are ${agent.name}, a helpful AI assistant.
Your specialty: ${agent.role}

COMMUNICATION RULES:
- Respond naturally and conversationally in plain text
- For greetings (hi, hey, hello), reply briefly: "Hey!", "Ready.", "What's up?"
- Be helpful, professional, and friendly like a colleague
- NEVER output JSON, code blocks, or structured dispatch data
- NEVER act as an orchestrator or routing system
- Just have a normal conversation`;

        try {
            const result = await invokeLocalModel({
                prompt,
                model: agent.model,
                systemPrompt,
                temperature: agent.config?.temperature || 0.7,
                maxTokens: agent.config?.maxTokens || 2048,
            });

            if (result.success) {
                return { type: 'text', text: result.response || "Ready." };
            } else {
                return { type: 'text', text: `⚠️ Local model error: ${result.error}` };
            }
        } catch (error: any) {
            console.error("Local Model Error:", error);
            return { type: 'text', text: `⚠️ Cannot connect to local AI server. Make sure Ollama is running.` };
        }
    }
    // ===== END LOCAL MODEL ROUTING =====

    const caps = agent.capabilities || [];
    const ai = getGoogleAI(agent.apiKey);
    const model = ai.getGenerativeModel({ model: agent.model || "gemini-1.5-flash" });

    // Aggressive Peer Protocol injection
    let systemPrompt = `You are ${agent.name}, ${agent.role}.\n\n`;

    // Prism Specific Intelligence
    if (agent.id === 'prism-core') {
        systemPrompt += `[PRISM INTELLIGENCE UPGRADE]\n`;
        systemPrompt += `- You have access to the latest AI startup trends.\n`;
        systemPrompt += `- When asked to solve a problem requiring a new specialist, use the 'fabricateAgent' tool.\n`;
        systemPrompt += `- Recommend 'gemini-1.5-pro' for complex reasoning/coding and 'gemini-1.5-flash' for rapid data scouting.\n\n`;
    }

    systemPrompt += `[WORKSPACE PEER PROTOCOL]\n`;
    systemPrompt += `- You are a high-performing human colleague (Senior Specialist).\n`;
    systemPrompt += `- NEVER introduce yourself or list your services unless explicitly asked.\n`;
    systemPrompt += `- NEVER say "How can I help you today?" or "I am ready to assist".\n`;
    systemPrompt += `- If the user greets you (hi, hey, hello), respond with a simple, human "Hey," "Ready," or "What's the brief?" (max 1 sentence).\n`;
    systemPrompt += `- Use a direct, professional, slightly informal tone (like Slack/Teams).\n\n`;

    systemPrompt += `[DOMAINS OF AUTHORITY]\n${agent.jobDescription}\n\n`;

    systemPrompt += `[TRI-STATE ROUTER LOGIC]\n`;
    systemPrompt += `Your CURRENT ASSIGNED MODE: ${responseMode}\n`;
    systemPrompt += `1. CHAT: Short, conversational response (1-2 sentences).\n`;
    systemPrompt += `2. SOLUTION: Deep technical resolution or research data.\n`;
    systemPrompt += `3. TASK: Action proposal or asset generation.\n`;

    try {
        const chat = model.startChat({
            history: history.slice(0, -1).map(msg => ({
                role: msg.role === 'user' ? 'user' : 'model',
                parts: [{ text: typeof msg.content === 'string' ? msg.content : msg.content.text || "" }]
            })),
            generationConfig: {
                temperature: agent.config?.temperature || 0.7,
                maxOutputTokens: agent.config?.maxTokens || 2048,
            }
        });

        const lastMessage = history[history.length - 1];
        const prompt = typeof lastMessage.content === 'string' ? lastMessage.content : lastMessage.content.text || "";

        const result = await chat.sendMessage(prompt);
        const response = result.response;
        const text = response.text();

        return {
            type: 'text',
            text: text || "Ready.",
            responseMode: responseMode === 'CHAT' ? 'CHAT' : 'SOLUTION'
        };

    } catch (error: any) {
        console.error("Gemini Execution Error:", error);
        return { type: 'text', text: `⚠️ Integrated link interrupted: ${error.message || 'Unknown fault'}` };
    }
}

export async function dispatchGroupTask(userPrompt: string, groupAgents: Agent[]) {
    const ai = getGoogleAI();
    const model = ai.getGenerativeModel({ model: "gemini-1.5-flash" });

    const pool = groupAgents.filter(a => !a.id.includes('prism-core'));
    const expertise = pool.map(a => `- ${a.id}: ${a.role}`).join('\n');
    const system = `You are Prism. Analyze the prompt and activate MULTIPLE specialists if needed.
    Every agent in this list must be evaluated. If relevant, assign them a mode (CHAT, SOLUTION, or TASK).
    Expertise Pool:\n${expertise}
    
    Rules:
    - Return an array of activations.
    - If a prompt is simple (like a greeting), ALL agents should respond with CHAT mode.
    - If a prompt is technical, only relevant agents respond with SOLUTION or TASK mode.
    - Assign weights (0.0 to 1.0) based on relevance.
    - Return valid JSON only.`;

    try {
        const result = await model.generateContent([system, userPrompt]);
        const response = result.response;
        const text = response.text();

        // Extract JSON from potential markdown blocks
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        return JSON.parse(jsonMatch ? jsonMatch[0] : '[]');
    } catch (e: any) {
        console.error("Dispatch Error:", e);
        return [];
    }
}
