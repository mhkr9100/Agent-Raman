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

// API Health status
export interface ApiHealthStatus {
  isOnline: boolean;
  lastChecked: Date | null;
  error: string | null;
  mode: 'cloud' | 'local' | 'offline';
}

let cachedHealthStatus: ApiHealthStatus = {
  isOnline: false,
  lastChecked: null,
  error: null,
  mode: API_ENDPOINT ? 'cloud' : 'local'
};

/**
 * Check API health - verifies if the Bedrock API is reachable
 */
export async function checkApiHealth(): Promise<ApiHealthStatus> {
  // If no API endpoint, we're in local-only mode
  if (!API_ENDPOINT) {
    // Check if Ollama is available for local models
    try {
      const ollamaResponse = await fetch('http://localhost:11434/api/tags', {
        method: 'GET',
        signal: AbortSignal.timeout(3000)
      });

      cachedHealthStatus = {
        isOnline: ollamaResponse.ok,
        lastChecked: new Date(),
        error: ollamaResponse.ok ? null : 'Ollama not responding',
        mode: 'local'
      };
    } catch {
      cachedHealthStatus = {
        isOnline: false,
        lastChecked: new Date(),
        error: 'Ollama not running. Start Ollama for local models.',
        mode: 'offline'
      };
    }
    return cachedHealthStatus;
  }

  // Check cloud API health
  try {
    const headers: HeadersInit = { 'Content-Type': 'application/json' };

    // Try to get auth token
    try {
      const { fetchAuthSession } = await import('aws-amplify/auth');
      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    } catch {
      // Continue without auth - might still work for health check
    }

    // Simple ping to the API
    const response = await fetch(API_ENDPOINT, {
      method: 'OPTIONS',
      headers,
      signal: AbortSignal.timeout(5000)
    });

    cachedHealthStatus = {
      isOnline: response.ok || response.status === 405, // OPTIONS might return 405 but API is reachable
      lastChecked: new Date(),
      error: null,
      mode: 'cloud'
    };
  } catch (error) {
    cachedHealthStatus = {
      isOnline: false,
      lastChecked: new Date(),
      error: error instanceof Error ? error.message : 'API unreachable',
      mode: 'offline'
    };
  }

  return cachedHealthStatus;
}

/**
 * Get cached health status
 */
export function getCachedHealthStatus(): ApiHealthStatus {
  return cachedHealthStatus;
}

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

export interface ImageGenerationRequest {
  prompt: string;
  model: string;
  negativePrompt?: string;
  width?: number;
  height?: number;
  numberOfImages?: number;
}

export interface ImageGenerationResponse {
  success: boolean;
  images?: string[]; // Base64 encoded images
  error?: string;
}

// Image generation model IDs
const IMAGE_MODEL_IDS = [
  'amazon.nova-canvas-v1:0',
  'stability.stable-diffusion-xl-v1',
  'stability.sd3-large-v1:0',
  'stability.stable-image-core-v1:0',
  'stability.stable-image-ultra-v1:0'
];

/**
 * Check if a model is an image generation model
 */
export function isImageGenerationModel(modelId: string): boolean {
  return IMAGE_MODEL_IDS.some(id => modelId.includes(id) || id.includes(modelId));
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

/**
 * Generates images using Bedrock image generation models
 */
export async function generateImage(request: ImageGenerationRequest): Promise<ImageGenerationResponse> {
  const {
    prompt,
    model,
    negativePrompt = '',
    width = 1024,
    height = 1024,
    numberOfImages = 1
  } = request;

  // Check if Bedrock is configured
  if (!API_ENDPOINT) {
    return {
      success: false,
      error: 'Image generation requires cloud configuration. VITE_BEDROCK_API_ENDPOINT not set.'
    };
  }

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
      console.warn('Image generation executing without cloud identity.');
    }

    // Use a separate endpoint for image generation
    const imageEndpoint = API_ENDPOINT.replace('/invoke', '/generate-image');

    const response = await fetch(imageEndpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        prompt,
        model,
        negativePrompt,
        width,
        height,
        numberOfImages,
        // Model-specific params
        taskType: 'TEXT_IMAGE', // For Nova Canvas
        imageGenerationConfig: {
          numberOfImages,
          width,
          height,
          quality: 'standard'
        }
      })
    });

    if (response.status === 401) {
      return {
        success: false,
        error: 'Authentication required for image generation. Please sign in.'
      };
    }

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Image Generation Error [${response.status}]: ${errorText}`);
    }

    const rawData = await response.json();

    // Handle Lambda response format
    let data;
    if (rawData.body && typeof rawData.body === 'string') {
      try {
        data = JSON.parse(rawData.body);
      } catch {
        data = { success: false, error: 'Image generation response malformed.' };
      }
    } else {
      data = rawData.body || rawData;
    }

    if (data.success === false) {
      return {
        success: false,
        error: data.error || 'Image generation failed.'
      };
    }

    return {
      success: true,
      images: data.images || []
    };

  } catch (error) {
    console.error('Image Generation Exception:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Image generation failed.'
    };
  }
}
