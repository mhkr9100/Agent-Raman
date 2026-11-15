// services/localModelService.ts - Local AI Model Service (Ollama Compatible)
// Connects to locally running models via Ollama API

// Get local endpoint from environment (default: Ollama's default port)
const getLocalEndpoint = (): string => {
  return (import.meta as any).env?.VITE_LOCAL_AI_ENDPOINT || 'http://localhost:11434';
};

export interface LocalModelRequest {
  prompt: string;
  model: string;
  systemPrompt?: string;
  maxTokens?: number;
  temperature?: number;
  stream?: boolean;
}

export type StreamCallback = (chunk: string) => void;

export interface LocalModelResponse {
  success: boolean;
  response?: string;
  model?: string;
  error?: string;
  inputTokens?: number;
  outputTokens?: number;
}

// Map our model IDs to Ollama model names
const MODEL_MAPPING: Record<string, string> = {
  // Local models
  'local.qwen2.5:7b': 'qwen2.5:7b',
  'local.qwen2.5:3b': 'qwen2.5:3b',
  'local.qwen2.5-coder:7b': 'qwen2.5-coder:7b',
  'local.llama3.2:3b': 'llama3.2:3b',
  'local.llama3.2:1b': 'llama3.2:1b',
  'local.llama3.1:8b': 'llama3.2:1b', // Fallback to 1B if 8B not found
  'local.gemma2:9b': 'gemma2:9b',
  'local.gemma2:2b': 'gemma2:2b',
  'local.mistral:7b': 'mistral:7b',
  'local.codellama:7b': 'codellama:7b',
  'local.deepseek-coder:6.7b': 'deepseek-coder:6.7b',
  'local.qwen2:0.5b': 'qwen2:0.5b',
  'local.llava:7b': 'llava:7b',
};

/**
 * Check if a model ID is a local model
 */
export function isLocalModel(modelId: string): boolean {
  return modelId.startsWith('local.');
}

/**
 * Get the Ollama model name from our model ID
 */
export function getOllamaModelName(modelId: string): string {
  return MODEL_MAPPING[modelId] || modelId.replace('local.', '');
}

/**
 * Check if local Ollama server is available
 */
export async function checkLocalServerHealth(): Promise<boolean> {
  try {
    const endpoint = getLocalEndpoint();
    const response = await fetch(`${endpoint}/api/tags`, {
      method: 'GET',
      signal: AbortSignal.timeout(3000) // 3 second timeout
    });
    return response.ok;
  } catch {
    return false;
  }
}

/**
 * Get list of available models from Ollama
 */
export async function getAvailableLocalModels(): Promise<string[]> {
  try {
    const endpoint = getLocalEndpoint();
    const response = await fetch(`${endpoint}/api/tags`);
    if (!response.ok) return [];

    const data = await response.json();
    return data.models?.map((m: any) => m.name) || [];
  } catch {
    return [];
  }
}

/**
 * Invoke a local model via Ollama API
 */
export async function invokeLocalModel(request: LocalModelRequest): Promise<LocalModelResponse> {
  const {
    prompt,
    model,
    systemPrompt,
    maxTokens = 2048,
    temperature = 0.7,
  } = request;

  const endpoint = getLocalEndpoint();
  const ollamaModel = getOllamaModelName(model);

  try {
    // Use the Ollama chat API for better compatibility
    const response = await fetch(`${endpoint}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: ollamaModel,
        messages: [
          ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
          { role: 'user', content: prompt }
        ],
        stream: false,
        options: {
          temperature,
          num_predict: maxTokens,
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();

      // Check if model is not found
      if (response.status === 404 || errorText.includes('model') && errorText.includes('not found')) {
        return {
          success: false,
          error: `Model "${ollamaModel}" not found. Run: ollama pull ${ollamaModel}`
        };
      }

      throw new Error(`Local AI Error [${response.status}]: ${errorText}`);
    }

    const data = await response.json();

    return {
      success: true,
      response: data.message?.content || data.response || '',
      model: ollamaModel,
      inputTokens: data.prompt_eval_count || 0,
      outputTokens: data.eval_count || 0,
    };

  } catch (error) {
    console.error('Local Model Error:', error);

    // Check for connection errors
    if (error instanceof TypeError && error.message.includes('fetch')) {
      return {
        success: false,
        error: 'Cannot connect to local AI server. Make sure Ollama is running (ollama serve).'
      };
    }

    return {
      success: false,
      error: error instanceof Error ? error.message : 'Local model invocation failed.'
    };
  }
}

/**
 * Invoke a local model with streaming support via Ollama API
 */
export async function* invokeLocalModelStream(request: LocalModelRequest): AsyncGenerator<string, void, unknown> {
  const {
    prompt,
    model,
    systemPrompt,
    maxTokens = 2048,
    temperature = 0.7,
  } = request;

  const endpoint = getLocalEndpoint();
  const ollamaModel = getOllamaModelName(model);

  try {
    const response = await fetch(`${endpoint}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: ollamaModel,
        messages: [
          ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
          { role: 'user', content: prompt }
        ],
        stream: true, // Enable streaming
        options: {
          temperature,
          num_predict: maxTokens,
        }
      })
    });

    if (!response.ok || !response.body) {
      throw new Error(`Local AI Stream Error: ${response.statusText}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n').filter(line => line.trim() !== '');

      for (const line of lines) {
        try {
          const json = JSON.parse(line);
          const content = json.message?.content || '';
          if (content) {
            yield content;
          }
          if (json.done) {
            return;
          }
        } catch (e) {
          // Ignore parse errors for partial chunks
        }
      }
    }
  } catch (error) {
    console.error('Stream Error:', error);
    yield ` [Error: ${error instanceof Error ? error.message : 'Unknown error'}]`;
  }
}

/**
 * Generate completion using Ollama generate API (alternative to chat)
 */
export async function generateLocalCompletion(request: LocalModelRequest): Promise<LocalModelResponse> {
  const {
    prompt,
    model,
    systemPrompt,
    maxTokens = 2048,
    temperature = 0.7,
  } = request;

  const endpoint = getLocalEndpoint();
  const ollamaModel = getOllamaModelName(model);

  try {
    const fullPrompt = systemPrompt
      ? `${systemPrompt}\n\nUser: ${prompt}\n\nAssistant:`
      : prompt;

    const response = await fetch(`${endpoint}/api/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: ollamaModel,
        prompt: fullPrompt,
        stream: false,
        options: {
          temperature,
          num_predict: maxTokens,
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Local AI Error [${response.status}]: ${errorText}`);
    }

    const data = await response.json();

    return {
      success: true,
      response: data.response || '',
      model: ollamaModel
    };

  } catch (error) {
    console.error('Local Generate Error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Local generation failed.'
    };
  }
}
