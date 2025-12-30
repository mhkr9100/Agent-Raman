// services/claudeService.ts - Direct Claude API Integration
import Anthropic from '@anthropic-ai/sdk';

// Get API key from environment or use the one exported in terminal
const getApiKey = (): string => {
  // Check Vite env first, then fallback to process.env for SSR/Node contexts
  const envKey = (import.meta as any).env?.VITE_ANTHROPIC_API_KEY;
  if (envKey) return envKey;
  
  // For browser context, we'll need to pass the key from the agent config
  return '';
};

export interface ClaudeRequest {
  prompt: string;
  systemPrompt?: string;
  maxTokens?: number;
  temperature?: number;
  apiKey?: string; // Allow passing API key per-request for agent-specific keys
}

export interface ClaudeResponse {
  success: boolean;
  response?: string;
  model?: string;
  error?: string;
}

/**
 * Invokes Claude API directly using the Anthropic SDK
 */
export async function invokeClaudeModel(request: ClaudeRequest): Promise<ClaudeResponse> {
  const { 
    prompt, 
    systemPrompt = '', 
    maxTokens = 2048, 
    temperature = 0.7,
    apiKey
  } = request;

  const key = apiKey || getApiKey();
  
  if (!key) {
    return { 
      success: false, 
      error: 'Claude API key not configured. Set VITE_ANTHROPIC_API_KEY or provide key in agent settings.' 
    };
  }

  try {
    const client = new Anthropic({ 
      apiKey: key,
      dangerouslyAllowBrowser: true // Required for browser-side usage
    });

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: maxTokens,
      system: systemPrompt || undefined,
      messages: [
        { role: 'user', content: prompt }
      ]
    });

    // Extract text from response
    const textContent = message.content.find(block => block.type === 'text');
    const responseText = textContent && 'text' in textContent ? textContent.text : '';

    return {
      success: true,
      response: responseText,
      model: message.model
    };

  } catch (error) {
    console.error('Claude API Error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to reach Claude API'
    };
  }
}

// Available Claude models
export const CLAUDE_MODELS = {
  'claude-sonnet-4-20250514': {
    id: 'claude-sonnet-4-20250514',
    name: 'Claude Sonnet 4',
    description: 'Latest Claude model. Excellent balance of intelligence and speed.',
    maxTokens: 8192
  },
  'claude-3-5-sonnet-20241022': {
    id: 'claude-3-5-sonnet-20241022',
    name: 'Claude 3.5 Sonnet',
    description: 'Previous generation. Great for complex reasoning.',
    maxTokens: 8192
  },
  'claude-3-haiku-20240307': {
    id: 'claude-3-haiku-20240307',
    name: 'Claude 3 Haiku',
    description: 'Fastest Claude model. Great for quick tasks.',
    maxTokens: 4096
  }
};
