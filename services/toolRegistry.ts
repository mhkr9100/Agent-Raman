// services/toolRegistry.ts - Central registry of executable tools
// Part of the "Body" pillar of the agentic architecture

export interface ToolDefinition {
    name: string;
    description: string;
    parameters: Record<string, { type: string; description: string; required?: boolean }>;
    execute: (args: Record<string, any>) => Promise<ToolResult>;
}

export interface ToolResult {
    success: boolean;
    output: string;
    error?: string;
    data?: any;
}

// Import tool implementations
import { webSearch } from './tools/webSearch';
import { urlFetch } from './tools/urlFetch';
import { calculator } from './tools/calculator';
import { executeJavaScript } from './tools/codeExecution';

/**
 * Central registry of all executable tools available to agents.
 * Each tool has a name, description, parameters schema, and execute function.
 */
export const TOOL_REGISTRY: Record<string, ToolDefinition> = {
    web_search: {
        name: 'web_search',
        description: 'Search the web using DuckDuckGo to find information, news, and data.',
        parameters: {
            query: { type: 'string', description: 'The search query', required: true }
        },
        execute: async (args) => webSearch(args.query)
    },

    url_fetch: {
        name: 'url_fetch',
        description: 'Fetch and extract text content from a URL.',
        parameters: {
            url: { type: 'string', description: 'The URL to fetch', required: true }
        },
        execute: async (args) => urlFetch(args.url)
    },

    calculator: {
        name: 'calculator',
        description: 'Evaluate a mathematical expression and return the result.',
        parameters: {
            expression: { type: 'string', description: 'Math expression to evaluate (e.g., "2^10 + 500")', required: true }
        },
        execute: async (args) => calculator(args.expression)
    },

    code_execution: {
        name: 'code_execution',
        description: 'Execute JavaScript code in a sandboxed environment and return the result.',
        parameters: {
            code: { type: 'string', description: 'JavaScript code to execute', required: true }
        },
        execute: async (args) => executeJavaScript(args.code)
    },

    news_search: {
        name: 'news_search',
        description: 'Search for recent news articles on a topic.',
        parameters: {
            topic: { type: 'string', description: 'News topic to search for', required: true }
        },
        execute: async (args) => webSearch(`${args.topic} news latest`)
    }
};

/**
 * Get all tools available for an agent based on their assigned tool names
 */
export function getAgentTools(toolNames: string[]): ToolDefinition[] {
    return toolNames
        .map(name => TOOL_REGISTRY[name])
        .filter(Boolean);
}

/**
 * Build a formatted tool description for the LLM prompt
 */
export function buildToolDescriptions(tools: ToolDefinition[]): string {
    return tools.map(tool => {
        const params = Object.entries(tool.parameters)
            .map(([name, def]) => `  - ${name} (${def.type}${def.required ? ', required' : ''}): ${def.description}`)
            .join('\n');
        return `### ${tool.name}\n${tool.description}\nParameters:\n${params}`;
    }).join('\n\n');
}

/**
 * Execute a tool by name with the given arguments
 */
export async function executeTool(toolName: string, args: Record<string, any>): Promise<ToolResult> {
    const tool = TOOL_REGISTRY[toolName];
    if (!tool) {
        return { success: false, output: '', error: `Unknown tool: ${toolName}` };
    }

    try {
        return await tool.execute(args);
    } catch (error) {
        return {
            success: false,
            output: '',
            error: error instanceof Error ? error.message : 'Tool execution failed'
        };
    }
}
