// services/bedrockService.ts - AWS Bedrock API Service
// Calls your Lambda function through API Gateway

// Get API endpoint from environment variable (set in Amplify Console)
const API_ENDPOINT = import.meta.env.VITE_BEDROCK_API_ENDPOINT || 
                     process.env.REACT_APP_BEDROCK_API_ENDPOINT ||
                     'YOUR_API_GATEWAY_URL_HERE/invoke'; // Fallback - replace with your actual URL

export interface BedrockRequest {
  prompt: string;
  modelId: string;
  systemPrompt?: string;
  maxTokens?: number;
  temperature?: number;
}

export interface BedrockResponse {
  success: boolean;
  response?: string;
  model?: string;
  error?: string;
}

/**
 * Main function to invoke a Bedrock model through Lambda
 */
export async function invokeBedrockModel(request: BedrockRequest): Promise<BedrockResponse> {
  const { prompt, modelId, systemPrompt, maxTokens = 2048, temperature = 0.7 } = request;

  try {
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: prompt,
        model: modelId,
        systemPrompt: systemPrompt,
        maxTokens: maxTokens,
        temperature: temperature
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP ${response.status}: ${errorText}`);
    }

    const data = await response.json();

    if (data.success) {
      return {
        success: true,
        response: data.response,
        model: data.model
      };
    } else {
      return {
        success: false,
        error: data.error || 'Unknown error from API'
      };
    }

  } catch (error) {
    console.error('Bedrock API Error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to call Bedrock API'
    };
  }
}

/**
 * Convenience function for chat-style interactions
 * Formats the prompt with conversation history
 */
export async function chat(
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  modelId: string,
  systemPrompt?: string
): Promise<BedrockResponse> {
  
  // Format messages into a single prompt
  // Different models may need different formatting
  let formattedPrompt = '';
  
  if (modelId.includes('claude') || modelId.includes('anthropic')) {
    // Claude handles messages natively, but we're going through Lambda
    // So we format as a conversation
    formattedPrompt = messages
      .map(m => `${m.role === 'user' ? 'Human' : 'Assistant'}: ${m.content}`)
      .join('\n\n');
    formattedPrompt += '\n\nAssistant:';
  } else {
    // Generic format for other models
    formattedPrompt = messages
      .map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
      .join('\n');
  }

  return invokeBedrockModel({
    prompt: formattedPrompt,
    modelId: modelId,
    systemPrompt: systemPrompt
  });
}

/**
 * Simple single-turn prompt
 */
export async function complete(
  prompt: string,
  modelId: string,
  options?: {
    systemPrompt?: string;
    maxTokens?: number;
    temperature?: number;
  }
): Promise<string> {
  const result = await invokeBedrockModel({
    prompt,
    modelId,
    ...options
  });

  if (result.success && result.response) {
    return result.response;
  } else {
    throw new Error(result.error || 'Failed to get completion');
  }
}

/**
 * Health check - tests if the API is reachable
 */
export async function healthCheck(): Promise<boolean> {
  try {
    const result = await invokeBedrockModel({
      prompt: 'Say "OK" and nothing else.',
      modelId: 'anthropic.claude-3-haiku-20240307-v1:0'
    });
    return result.success;
  } catch {
    return false;
  }
}

// Export default for easy importing
export default {
  invokeBedrockModel,
  chat,
  complete,
  healthCheck
};