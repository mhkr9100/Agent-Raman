// services/bedrockService.ts - AI Model Service (Local + Cloud)
import { fetchAuthSession } from 'aws-amplify/auth';
import { isLocalModel, invokeLocalModel } from './localModelService';

// Get API endpoint from environment - returns empty string if not configured
const getApiEndpoint = (): string => {
  const endpoint = (import.meta as any).env?.VITE_BEDROCK_API_ENDPOINT;
  if (!endpoint) {
    console.log('Running in local-only mode (no VITE_BEDROCK_API_ENDPOINT)');
    return '';
  }
  return endpoint;
};

const API_ENDPOINT = getApiEndpoint();

// Check if we're in local-only mode
export const isLocalOnlyMode = (): boolean => !API_ENDPOINT;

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
 * Invokes an AI model - routes to local or cloud based on model ID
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

  // Route local models to local service
  if (isLocalModel(model)) {
    return invokeLocalModel({
      prompt,
      model,
      systemPrompt,
      maxTokens,
      temperature
    });
  }

  // Check if Bedrock is configured
  if (!API_ENDPOINT) {
    return {
      success: false,
      error: 'Cloud models require VITE_BEDROCK_API_ENDPOINT. Use a local model or configure Bedrock.'
    };
  }

  try {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    // Get Amplify JWT Token from Auth Session (optional in local mode)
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
