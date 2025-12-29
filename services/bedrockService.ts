// services/bedrockService.ts - AWS Bedrock API Bridge

// Fix: Use type assertion on import.meta to access Vite environment variables without TS errors
const API_ENDPOINT = (import.meta as any).env?.VITE_BEDROCK_API_ENDPOINT || 'https://ndvoxvf87j.execute-api.us-east-2.amazonaws.com/prod/invoke';

export interface BedrockRequest {
  prompt: string;
  model: string;
  systemPrompt?: string;
  maxTokens?: number;
  temperature?: number;
  userId?: string;
  sessionId?: string;
}

export interface BedrockResponse {
  success: boolean;
  response?: string;
  model?: string;
  error?: string;
}

/**
 * Generates a unique session ID for tracking conversation flows
 */
export function generateSessionId(): string {
  return typeof crypto.randomUUID === 'function' 
    ? crypto.randomUUID() 
    : Date.now().toString(36) + Math.random().toString(36).substring(2);
}

/**
 * Invokes the AWS Lambda function via API Gateway bridge
 */
export async function invokeBedrockModel(request: BedrockRequest): Promise<BedrockResponse> {
  const { 
    prompt, 
    model, 
    systemPrompt, 
    maxTokens = 2048, 
    temperature = 0.7,
    userId,
    sessionId
  } = request;

  try {
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt,
        model,
        systemPrompt,
        maxTokens,
        temperature,
        userId,
        sessionId
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`AWS API Gateway Error [${response.status}]: ${errorText}`);
    }

    const rawData = await response.json();
    
    // Handle Lambda response format where body is a JSON string
    let data;
    if (rawData.body && typeof rawData.body === 'string') {
      // Lambda proxy response format - parse the body string
      try {
        data = JSON.parse(rawData.body);
      } catch (e) {
        console.error("Failed to parse Lambda body string:", e);
        data = { success: false, error: "Malformed response body from server" };
      }
    } else if (rawData.body && typeof rawData.body === 'object') {
      // Body is already an object
      data = rawData.body;
    } else {
      // Direct response format
      data = rawData;
    }

    if (data.success === false) {
      return {
        success: false,
        error: data.error || 'Unknown error from AWS Lambda'
      };
    }

    return {
      success: true,
      response: data.response || data.text || "",
      model: data.model || model
    };

  } catch (error) {
    console.error('Bedrock API Bridge Error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to reach AWS Bedrock Infrastructure'
    };
  }
}

export default {
  invokeBedrockModel,
  generateSessionId
};