
// services/bedrockService.ts - AWS Bedrock API Bridge
import { fetchAuthSession } from 'aws-amplify/auth';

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
  isUnauthorized?: boolean;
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
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    
    // Attempt to get Amplify JWT Token
    try {
      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    } catch (authErr) {
      console.warn('Inference running without cloud identity context.');
    }

    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers,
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

    if (response.status === 401) {
      return { success: false, error: 'Authorization required. Please sign in to access cloud inference.', isUnauthorized: true };
    }

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Cloud Infrastructure Error [${response.status}]: ${errorText}`);
    }

    const rawData = await response.json();
    
    // Handle Lambda response format where body is a JSON string
    let data;
    if (rawData.body && typeof rawData.body === 'string') {
      try {
        data = JSON.parse(rawData.body);
      } catch (e) {
        data = { success: false, error: "Malformed response body" };
      }
    } else {
      data = rawData.body || rawData;
    }

    if (data.success === false) {
      return {
        success: false,
        error: data.error || 'The model encountered an internal refraction error.'
      };
    }

    return {
      success: true,
      response: data.response || data.text || "",
      model: data.model || model
    };

  } catch (error) {
    console.error('Inference Bridge Error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to reach Spectral Infrastructure'
    };
  }
}
