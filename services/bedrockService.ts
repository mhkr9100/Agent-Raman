// services/bedrockService.ts - AWS Bedrock API Bridge
import { fetchAuthSession } from 'aws-amplify/auth';

// Get API endpoint from environment - no hardcoded fallback for security
const getApiEndpoint = (): string => {
  const endpoint = (import.meta as any).env?.VITE_BEDROCK_API_ENDPOINT;
  if (!endpoint) {
    console.error('Missing VITE_BEDROCK_API_ENDPOINT environment variable');
    if ((import.meta as any).env?.DEV) {
      throw new Error('VITE_BEDROCK_API_ENDPOINT is required');
    }
    return '';
  }
  return endpoint;
};

const API_ENDPOINT = getApiEndpoint();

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
    
    // Get Amplify JWT Token from Auth Session
    try {
      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    } catch (authErr) {
      console.warn('Inference bridge executing without cloud identity.');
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
      return { 
        success: false, 
        error: 'Cloud Identity verification failed. Please sign in to proceed.', 
        isUnauthorized: true 
      };
    }

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Inference Bridge Error [${response.status}]: ${errorText}`);
    }

    const rawData = await response.json();
    
    // Handle Lambda response format
    let data;
    if (rawData.body && typeof rawData.body === 'string') {
      try {
        data = JSON.parse(rawData.body);
      } catch (e) {
        data = { success: false, error: "Cloud response malformed." };
      }
    } else {
      data = rawData.body || rawData;
    }

    if (data.success === false) {
      return {
        success: false,
        error: data.error || 'The model encountered an internal spectral error.'
      };
    }

    return {
      success: true,
      response: data.response || data.text || "",
      model: data.model || model
    };

  } catch (error) {
    console.error('Inference Bridge Exception:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Infrastructure connection failed.'
    };
  }
}
