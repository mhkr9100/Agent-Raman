import { AIModelProfile, GenerationConfig, Provider } from './types';

export interface ModelInfo {
  id: string;
  name: string;
  provider: Provider;
  description: string;
  category: 'flagship' | 'balanced' | 'efficient' | 'specialized' | 'vision' | 'local';
  icon: string;
  color: string;
  maxTokens: number;
  contextWindow?: number;
  inputCostPer1K?: number;
  outputCostPer1K?: number;
  supportsVision?: boolean;
  capabilities?: ('coding' | 'math' | 'logic' | 'creative' | 'analysis' | 'conversation')[];
  isLocal?: boolean;
}

// ============================================
// LOCAL MODELS - Ollama Compatible
// Run locally with: ollama pull <model-name>
// ============================================

export const LOCAL_MODELS: Record<string, ModelInfo> = {
  // ==========================================
  // QWEN MODELS - Great for coding and general tasks
  // ==========================================
  'local.qwen2.5:7b': {
    id: 'local.qwen2.5:7b',
    name: 'Qwen 2.5 7B',
    provider: 'local',
    description: 'Alibaba Qwen 2.5 - excellent for coding and reasoning tasks.',
    category: 'local',
    icon: '🔮',
    color: '#7C3AED',
    maxTokens: 4096,
    contextWindow: 32768,
    capabilities: ['coding', 'math', 'logic', 'conversation'],
    isLocal: true
  },
  'local.qwen2.5:3b': {
    id: 'local.qwen2.5:3b',
    name: 'Qwen 2.5 3B',
    provider: 'local',
    description: 'Lightweight Qwen - fast responses for everyday tasks.',
    category: 'local',
    icon: '⚡',
    color: '#8B5CF6',
    maxTokens: 4096,
    contextWindow: 32768,
    capabilities: ['coding', 'conversation'],
    isLocal: true
  },
  'local.qwen2.5-coder:7b': {
    id: 'local.qwen2.5-coder:7b',
    name: 'Qwen 2.5 Coder 7B',
    provider: 'local',
    description: 'Specialized coding model - great for code generation and debugging.',
    category: 'local',
    icon: '💻',
    color: '#6366F1',
    maxTokens: 4096,
    contextWindow: 32768,
    capabilities: ['coding', 'logic'],
    isLocal: true
  },

  // ==========================================
  // LLAMA MODELS - Meta's open source models
  // ==========================================
  'local.llama3.2:3b': {
    id: 'local.llama3.2:3b',
    name: 'Llama 3.2 3B',
    provider: 'local',
    description: 'Compact Llama 3.2 - efficient and capable for most tasks.',
    category: 'local',
    icon: '🦙',
    color: '#0668E1',
    maxTokens: 4096,
    contextWindow: 128000,
    capabilities: ['conversation', 'analysis'],
    isLocal: true
  },
  'local.llama3.2:1b': {
    id: 'local.llama3.2:1b',
    name: 'Llama 3.2 1B',
    provider: 'local',
    description: 'Ultra-lightweight Llama - fastest responses for simple tasks.',
    category: 'local',
    icon: '🐏',
    color: '#60A5FA',
    maxTokens: 4096,
    contextWindow: 128000,
    capabilities: ['conversation'],
    isLocal: true
  },
  'local.llama3.1:8b': {
    id: 'local.llama3.1:8b',
    name: 'Llama 3.1 8B',
    provider: 'local',
    description: 'Balanced Llama 3.1 - good for general-purpose use.',
    category: 'local',
    icon: '🦙',
    color: '#3B82F6',
    maxTokens: 4096,
    contextWindow: 128000,
    capabilities: ['coding', 'conversation', 'analysis'],
    isLocal: true
  },

  // ==========================================
  // GEMMA MODELS - Google's open models
  // ==========================================
  'local.gemma2:9b': {
    id: 'local.gemma2:9b',
    name: 'Gemma 2 9B',
    provider: 'local',
    description: 'Google Gemma 2 - strong reasoning and instruction following.',
    category: 'local',
    icon: '💎',
    color: '#4285F4',
    maxTokens: 4096,
    contextWindow: 8192,
    capabilities: ['logic', 'conversation', 'analysis'],
    isLocal: true
  },
  'local.gemma2:2b': {
    id: 'local.gemma2:2b',
    name: 'Gemma 2 2B',
    provider: 'local',
    description: 'Lightweight Gemma - quick responses with good quality.',
    category: 'local',
    icon: '✨',
    color: '#34A853',
    maxTokens: 4096,
    contextWindow: 8192,
    capabilities: ['conversation'],
    isLocal: true
  },

  // ==========================================
  // OTHER LOCAL MODELS
  // ==========================================
  'local.mistral:7b': {
    id: 'local.mistral:7b',
    name: 'Mistral 7B',
    provider: 'local',
    description: 'Mistral AI local model - efficient and capable.',
    category: 'local',
    icon: '🌊',
    color: '#FF7000',
    maxTokens: 4096,
    contextWindow: 32768,
    capabilities: ['coding', 'logic', 'conversation'],
    isLocal: true
  },
  'local.codellama:7b': {
    id: 'local.codellama:7b',
    name: 'Code Llama 7B',
    provider: 'local',
    description: 'Meta Code Llama - specialized for code generation.',
    category: 'local',
    icon: '🦙',
    color: '#1D4ED8',
    maxTokens: 4096,
    contextWindow: 16384,
    capabilities: ['coding'],
    isLocal: true
  },
  'local.deepseek-coder:6.7b': {
    id: 'local.deepseek-coder:6.7b',
    name: 'DeepSeek Coder 6.7B',
    provider: 'local',
    description: 'DeepSeek specialized coding model.',
    category: 'local',
    icon: '🔍',
    color: '#10B981',
    maxTokens: 4096,
    contextWindow: 16384,
    capabilities: ['coding', 'logic'],
    isLocal: true
  },
};

// ============================================
// AWS BEDROCK MODELS - us-east-1 / us-west-2
// These regions have the most comprehensive model availability
// ============================================

export const BEDROCK_MODELS: Record<string, ModelInfo> = {
  // ==========================================
  // ANTHROPIC CLAUDE MODELS - All working in us-east-1/us-east-2
  // ==========================================
  'us.anthropic.claude-sonnet-4-20250514-v1:0': {
    id: 'us.anthropic.claude-sonnet-4-20250514-v1:0',
    name: 'Claude Sonnet 4',
    provider: 'anthropic',
    description: 'Latest Claude 4 Sonnet - exceptional reasoning and coding capabilities.',
    category: 'flagship',
    icon: '🎭',
    color: '#8B5CF6',
    maxTokens: 8192,
    contextWindow: 200000,
    supportsVision: true,
    capabilities: ['coding', 'math', 'logic', 'analysis', 'creative']
  },
  'us.anthropic.claude-3-5-sonnet-20241022-v2:0': {
    id: 'us.anthropic.claude-3-5-sonnet-20241022-v2:0',
    name: 'Claude 3.5 Sonnet v2',
    provider: 'anthropic',
    description: 'Enhanced Claude 3.5 with improved reasoning and tool use.',
    category: 'flagship',
    icon: '🎭',
    color: '#8B5CF6',
    maxTokens: 8192,
    contextWindow: 200000,
    supportsVision: true,
    capabilities: ['coding', 'math', 'logic', 'analysis', 'creative']
  },
  'us.anthropic.claude-3-5-sonnet-20240620-v1:0': {
    id: 'us.anthropic.claude-3-5-sonnet-20240620-v1:0',
    name: 'Claude 3.5 Sonnet',
    provider: 'anthropic',
    description: 'Intelligent Claude model. Excels at complex reasoning and coding.',
    category: 'flagship',
    icon: '🎭',
    color: '#8B5CF6',
    maxTokens: 8192,
    contextWindow: 200000,
    supportsVision: true,
    capabilities: ['coding', 'math', 'logic', 'analysis']
  },
  'us.anthropic.claude-3-5-haiku-20241022-v1:0': {
    id: 'us.anthropic.claude-3-5-haiku-20241022-v1:0',
    name: 'Claude 3.5 Haiku',
    provider: 'anthropic',
    description: 'Fast and efficient Claude 3.5 - great for quick tasks.',
    category: 'efficient',
    icon: '⚡',
    color: '#A78BFA',
    maxTokens: 8192,
    contextWindow: 200000,
    supportsVision: true,
    capabilities: ['coding', 'conversation', 'analysis']
  },
  'us.anthropic.claude-3-opus-20240229-v1:0': {
    id: 'us.anthropic.claude-3-opus-20240229-v1:0',
    name: 'Claude 3 Opus',
    provider: 'anthropic',
    description: 'Most powerful Claude 3 model for complex analysis and research.',
    category: 'flagship',
    icon: '👑',
    color: '#7C3AED',
    maxTokens: 4096,
    contextWindow: 200000,
    supportsVision: true,
    capabilities: ['coding', 'math', 'logic', 'analysis', 'creative']
  },
  'us.anthropic.claude-3-sonnet-20240229-v1:0': {
    id: 'us.anthropic.claude-3-sonnet-20240229-v1:0',
    name: 'Claude 3 Sonnet',
    provider: 'anthropic',
    description: 'Balanced performance Claude 3 for everyday tasks.',
    category: 'balanced',
    icon: '🎵',
    color: '#9333EA',
    maxTokens: 4096,
    contextWindow: 200000,
    supportsVision: true,
    capabilities: ['coding', 'logic', 'conversation', 'creative']
  },
  'us.anthropic.claude-3-haiku-20240307-v1:0': {
    id: 'us.anthropic.claude-3-haiku-20240307-v1:0',
    name: 'Claude 3 Haiku',
    provider: 'anthropic',
    description: 'Fastest Claude 3 model - instant responses for simple tasks.',
    category: 'efficient',
    icon: '⚡',
    color: '#A78BFA',
    maxTokens: 4096,
    contextWindow: 200000,
    supportsVision: true,
    capabilities: ['conversation', 'analysis']
  },

  // ==========================================
  // META LLAMA MODELS - Working in us-east-1
  // ==========================================
  'us.meta.llama3-2-90b-instruct-v1:0': {
    id: 'us.meta.llama3-2-90b-instruct-v1:0',
    name: 'Llama 3.2 90B Vision',
    provider: 'meta',
    description: 'Largest Llama 3.2 with vision capabilities.',
    category: 'flagship',
    icon: '🦙',
    color: '#0668E1',
    maxTokens: 4096,
    contextWindow: 128000,
    supportsVision: true,
    capabilities: ['coding', 'math', 'logic', 'analysis']
  },
  'us.meta.llama3-2-11b-instruct-v1:0': {
    id: 'us.meta.llama3-2-11b-instruct-v1:0',
    name: 'Llama 3.2 11B Vision',
    provider: 'meta',
    description: 'Efficient Llama 3.2 with vision support.',
    category: 'balanced',
    icon: '🦙',
    color: '#0668E1',
    maxTokens: 4096,
    contextWindow: 128000,
    supportsVision: true,
    capabilities: ['conversation', 'analysis']
  },
  'us.meta.llama3-2-3b-instruct-v1:0': {
    id: 'us.meta.llama3-2-3b-instruct-v1:0',
    name: 'Llama 3.2 3B',
    provider: 'meta',
    description: 'Ultra-efficient Llama for edge and fast inference.',
    category: 'efficient',
    icon: '🐏',
    color: '#60A5FA',
    maxTokens: 4096,
    contextWindow: 128000,
    capabilities: ['conversation']
  },
  'us.meta.llama3-2-1b-instruct-v1:0': {
    id: 'us.meta.llama3-2-1b-instruct-v1:0',
    name: 'Llama 3.2 1B',
    provider: 'meta',
    description: 'Smallest Llama - fastest responses, great for simple tasks.',
    category: 'efficient',
    icon: '🐑',
    color: '#93C5FD',
    maxTokens: 4096,
    contextWindow: 128000,
    capabilities: ['conversation']
  },
  'us.meta.llama3-1-405b-instruct-v1:0': {
    id: 'us.meta.llama3-1-405b-instruct-v1:0',
    name: 'Llama 3.1 405B',
    provider: 'meta',
    description: 'Massive 405B parameter model - rivals GPT-4 class.',
    category: 'flagship',
    icon: '🦣',
    color: '#1D4ED8',
    maxTokens: 4096,
    contextWindow: 128000,
    capabilities: ['coding', 'math', 'logic', 'analysis', 'creative']
  },
  'us.meta.llama3-1-70b-instruct-v1:0': {
    id: 'us.meta.llama3-1-70b-instruct-v1:0',
    name: 'Llama 3.1 70B',
    provider: 'meta',
    description: 'Large-scale Llama with strong reasoning capabilities.',
    category: 'flagship',
    icon: '🦙',
    color: '#3B82F6',
    maxTokens: 4096,
    contextWindow: 128000,
    capabilities: ['coding', 'math', 'logic', 'analysis']
  },
  'us.meta.llama3-1-8b-instruct-v1:0': {
    id: 'us.meta.llama3-1-8b-instruct-v1:0',
    name: 'Llama 3.1 8B',
    provider: 'meta',
    description: 'Efficient Llama 3.1 for quick responses.',
    category: 'efficient',
    icon: '🐏',
    color: '#60A5FA',
    maxTokens: 4096,
    contextWindow: 128000,
    capabilities: ['conversation', 'coding']
  },

  // ==========================================
  // MISTRAL MODELS - Working models only
  // ==========================================
  'mistral.mistral-large-2407-v1:0': {
    id: 'mistral.mistral-large-2407-v1:0',
    name: 'Mistral Large 2',
    provider: 'mistral',
    description: 'Flagship Mistral model with 128K context and function calling.',
    category: 'flagship',
    icon: '🌊',
    color: '#FF7000',
    maxTokens: 8192,
    contextWindow: 128000,
    capabilities: ['coding', 'math', 'logic', 'analysis']
  },
  'mistral.mistral-small-2402-v1:0': {
    id: 'mistral.mistral-small-2402-v1:0',
    name: 'Mistral Small',
    provider: 'mistral',
    description: 'Cost-effective Mistral for everyday tasks.',
    category: 'balanced',
    icon: '💨',
    color: '#FF9500',
    maxTokens: 8192,
    contextWindow: 32000,
    capabilities: ['conversation', 'coding']
  },

  // ==========================================
  // AMAZON TITAN MODELS
  // ==========================================
  'amazon.titan-text-premier-v1:0': {
    id: 'amazon.titan-text-premier-v1:0',
    name: 'Titan Text Premier',
    provider: 'amazon',
    description: 'Amazon flagship text model with advanced capabilities.',
    category: 'flagship',
    icon: '🏛️',
    color: '#FF9900',
    maxTokens: 4096,
    contextWindow: 32000,
    capabilities: ['analysis', 'conversation', 'creative']
  },
  'amazon.titan-text-express-v1': {
    id: 'amazon.titan-text-express-v1',
    name: 'Titan Text Express',
    provider: 'amazon',
    description: 'Fast Amazon Titan for general text tasks.',
    category: 'balanced',
    icon: '🚀',
    color: '#FF9900',
    maxTokens: 4096,
    contextWindow: 8000,
    capabilities: ['conversation', 'creative']
  },
  'amazon.titan-text-lite-v1': {
    id: 'amazon.titan-text-lite-v1',
    name: 'Titan Text Lite',
    provider: 'amazon',
    description: 'Lightweight Titan for simple tasks and low latency.',
    category: 'efficient',
    icon: '💫',
    color: '#FFB84D',
    maxTokens: 4096,
    contextWindow: 4000,
    capabilities: ['conversation']
  },

  // ==========================================
  // COHERE MODELS - Working models only
  // ==========================================
  'cohere.command-r-plus-v1:0': {
    id: 'cohere.command-r-plus-v1:0',
    name: 'Command R+',
    provider: 'amazon',
    description: 'Cohere flagship for enterprise RAG and complex reasoning.',
    category: 'flagship',
    icon: '🎯',
    color: '#39594D',
    maxTokens: 4096,
    contextWindow: 128000,
    capabilities: ['analysis', 'logic', 'conversation']
  },
  'cohere.command-r-v1:0': {
    id: 'cohere.command-r-v1:0',
    name: 'Command R',
    provider: 'amazon',
    description: 'Balanced Cohere model optimized for RAG applications.',
    category: 'balanced',
    icon: '📍',
    color: '#4A6F5E',
    maxTokens: 4096,
    contextWindow: 128000,
    capabilities: ['analysis', 'conversation']
  },

};

// Combine all models
export const ALL_MODELS: Record<string, ModelInfo> = {
  ...LOCAL_MODELS,
  ...BEDROCK_MODELS
};

// Helper to convert ModelInfo to AIModelProfile
const modelInfoToProfile = (m: ModelInfo): AIModelProfile => ({
  id: m.id,
  name: m.name,
  provider: m.provider,
  modelId: m.id,
  icon: m.icon,
  description: m.description,
  tags: [m.category, m.provider, ...(m.supportsVision ? ['vision'] : []), ...(m.capabilities || []), ...(m.isLocal ? ['local'] : [])],
  capabilities: m.capabilities || [],
  stats: {
    contextWindow: m.contextWindow || 128000,
    promptPrice: m.inputCostPer1K || 0,
    completionPrice: m.outputCostPer1K || 0,
    throughput: 100
  },
  isVision: m.supportsVision,
  isLocal: m.isLocal,
  version: m.isLocal ? 'Local' : 'Bedrock',
  pricing: m.isLocal ? 'Free (Local)' : 'On-demand',
  tagline: m.description,
  contextLength: m.contextWindow ? `${Math.round(m.contextWindow / 1000)}K` : '128K',
  logicRating: m.category === 'flagship' ? 5 : m.category === 'balanced' ? 4 : m.category === 'local' ? 4 : 3,
  summary: m.description,
  bestFor: m.isLocal
    ? ['Local development', 'Privacy-focused', 'No internet required']
    : m.category === 'flagship'
    ? ['Complex reasoning', 'Code generation', 'Research']
    : m.category === 'balanced'
    ? ['General tasks', 'Conversations', 'Writing']
    : ['Quick responses', 'Simple tasks', 'High volume'],
  cons: m.isLocal ? ['Requires Ollama running locally'] : ['Requires Bedrock access']
});

// Build MODEL_LIBRARY from all models (local first for better discoverability)
export const LOCAL_MODEL_LIBRARY: AIModelProfile[] = Object.values(LOCAL_MODELS).map(modelInfoToProfile);
export const BEDROCK_MODEL_LIBRARY: AIModelProfile[] = Object.values(BEDROCK_MODELS).map(modelInfoToProfile);
export const MODEL_LIBRARY: AIModelProfile[] = [...LOCAL_MODEL_LIBRARY, ...BEDROCK_MODEL_LIBRARY];

export const AI_RESUMES = MODEL_LIBRARY;

export const DEFAULT_CONFIG: GenerationConfig = {
  temperature: 0.7,
  maxTokens: 2048,
  topP: 1,
  topK: 40,
  systemInstruction: ""
};

// Check if running in local-only mode (no Bedrock config)
const isLocalOnlyMode = (): boolean => {
  const bedrockEndpoint = (import.meta as any).env?.VITE_BEDROCK_API_ENDPOINT;
  return !bedrockEndpoint;
};

// Default to local model if in local mode, otherwise Claude 3.5 Haiku
export const DEFAULT_MODEL_ID = isLocalOnlyMode()
  ? 'local.qwen2.5:7b'
  : 'us.anthropic.claude-3-5-haiku-20241022-v1:0';

export const AGENTS = {};

// Model categories for filtering in UI
export const MODEL_CATEGORIES = {
  local: { label: 'Local', description: 'Run locally with Ollama - free & private' },
  flagship: { label: 'Flagship', description: 'Most powerful models for complex tasks' },
  balanced: { label: 'Balanced', description: 'Good balance of speed and capability' },
  efficient: { label: 'Efficient', description: 'Fast and cost-effective' },
  vision: { label: 'Vision', description: 'Models with image understanding' }
};

// Provider info for UI
export const PROVIDERS = {
  local: { name: 'Local (Ollama)', color: '#10B981', description: 'Run on your machine' },
  anthropic: { name: 'Anthropic', color: '#8B5CF6', description: 'Claude models' },
  meta: { name: 'Meta', color: '#0668E1', description: 'Llama models' },
  mistral: { name: 'Mistral AI', color: '#FF7000', description: 'Mistral models' },
  amazon: { name: 'Amazon', color: '#FF9900', description: 'Titan & Cohere models' },
  cohere: { name: 'Cohere', color: '#39594D', description: 'Command models' }
};

/**
 * Get friendly display name for a model ID
 * Returns user-friendly name like "Claude 3.5 Sonnet" instead of raw model ID
 */
export const getModelDisplayName = (modelId: string): string => {
  const model = ALL_MODELS[modelId];
  if (model) return model.name;

  // Fallback: try to extract a friendly name from the model ID
  if (modelId.includes('claude')) {
    if (modelId.includes('sonnet-4')) return 'Claude Sonnet 4';
    if (modelId.includes('3-5-sonnet')) return 'Claude 3.5 Sonnet';
    if (modelId.includes('3-5-haiku')) return 'Claude 3.5 Haiku';
    if (modelId.includes('opus')) return 'Claude 3 Opus';
    if (modelId.includes('3-sonnet')) return 'Claude 3 Sonnet';
    if (modelId.includes('3-haiku')) return 'Claude 3 Haiku';
    return 'Claude';
  }
  if (modelId.includes('llama')) {
    if (modelId.includes('3-2-90b')) return 'Llama 3.2 90B';
    if (modelId.includes('3-2-11b')) return 'Llama 3.2 11B';
    if (modelId.includes('3-2-3b') || modelId.includes('3.2:3b')) return 'Llama 3.2 3B';
    if (modelId.includes('3-2-1b') || modelId.includes('3.2:1b')) return 'Llama 3.2 1B';
    if (modelId.includes('3-1-405b')) return 'Llama 3.1 405B';
    if (modelId.includes('3-1-70b')) return 'Llama 3.1 70B';
    if (modelId.includes('3-1-8b') || modelId.includes('3.1:8b')) return 'Llama 3.1 8B';
    return 'Llama';
  }
  if (modelId.includes('mistral')) {
    if (modelId.includes('large')) return 'Mistral Large';
    if (modelId.includes('small')) return 'Mistral Small';
    if (modelId.includes('7b')) return 'Mistral 7B';
    return 'Mistral';
  }
  if (modelId.includes('titan')) {
    if (modelId.includes('premier')) return 'Titan Premier';
    if (modelId.includes('express')) return 'Titan Express';
    if (modelId.includes('lite')) return 'Titan Lite';
    return 'Titan';
  }
  if (modelId.includes('command-r-plus')) return 'Command R+';
  if (modelId.includes('command-r')) return 'Command R';
  if (modelId.includes('qwen')) {
    if (modelId.includes('coder')) return 'Qwen 2.5 Coder';
    if (modelId.includes('7b')) return 'Qwen 2.5 7B';
    if (modelId.includes('3b')) return 'Qwen 2.5 3B';
    return 'Qwen';
  }
  if (modelId.includes('gemma')) {
    if (modelId.includes('9b')) return 'Gemma 2 9B';
    if (modelId.includes('2b')) return 'Gemma 2 2B';
    return 'Gemma';
  }
  if (modelId.includes('deepseek')) return 'DeepSeek Coder';
  if (modelId.includes('codellama')) return 'Code Llama';

  // Last resort: return the model ID as-is
  return modelId;
};

/**
 * Get provider display name from model ID
 */
export const getProviderDisplayName = (modelId: string, provider?: string): string => {
  if (provider && PROVIDERS[provider as keyof typeof PROVIDERS]) {
    return PROVIDERS[provider as keyof typeof PROVIDERS].name;
  }

  if (modelId.includes('anthropic') || modelId.includes('claude')) return 'Anthropic';
  if (modelId.includes('meta') || modelId.includes('llama')) return 'Meta';
  if (modelId.includes('mistral')) return 'Mistral AI';
  if (modelId.includes('amazon') || modelId.includes('titan')) return 'Amazon';
  if (modelId.includes('cohere') || modelId.includes('command')) return 'Cohere';
  if (modelId.startsWith('local.')) return 'Local (Ollama)';

  return provider || 'Unknown';
};
