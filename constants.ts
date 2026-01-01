import { AIModelProfile, GenerationConfig, Provider } from './types';

export interface ModelInfo {
  id: string;
  name: string;
  provider: Provider;
  description: string;
  category: 'flagship' | 'balanced' | 'efficient' | 'specialized' | 'vision';
  icon: string;
  color: string;
  maxTokens: number;
  contextWindow?: number;
  inputCostPer1K?: number;
  outputCostPer1K?: number;
  supportsVision?: boolean;
}

// ============================================
// AWS BEDROCK MODELS - us-east-1 / us-west-2
// These regions have the most comprehensive model availability
// ============================================

export const BEDROCK_MODELS: Record<string, ModelInfo> = {
  // ==========================================
  // ANTHROPIC CLAUDE MODELS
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
    supportsVision: true
  },
  'us.anthropic.claude-3-5-sonnet-20241022-v2:0': {
    id: 'us.anthropic.claude-3-5-sonnet-20241022-v2:0',
    name: 'Claude 3.5 Sonnet v2',
    provider: 'anthropic',
    description: 'Enhanced Claude 3.5 Sonnet with improved reasoning and tool use.',
    category: 'flagship',
    icon: '🎭',
    color: '#8B5CF6',
    maxTokens: 8192,
    contextWindow: 200000,
    supportsVision: true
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
    supportsVision: true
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
    supportsVision: true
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
    supportsVision: true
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
    supportsVision: true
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
    supportsVision: true
  },

  // ==========================================
  // META LLAMA MODELS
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
    supportsVision: true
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
    supportsVision: true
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
    contextWindow: 128000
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
    contextWindow: 128000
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
    contextWindow: 128000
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
    contextWindow: 128000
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
    contextWindow: 128000
  },

  // ==========================================
  // MISTRAL MODELS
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
    contextWindow: 128000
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
    contextWindow: 32000
  },
  'mistral.mixtral-8x7b-instruct-v0:1': {
    id: 'mistral.mixtral-8x7b-instruct-v0:1',
    name: 'Mixtral 8x7B',
    provider: 'mistral',
    description: 'Mixture of experts model - efficient and powerful.',
    category: 'balanced',
    icon: '🔀',
    color: '#FFB800',
    maxTokens: 4096,
    contextWindow: 32000
  },
  'mistral.mistral-7b-instruct-v0:2': {
    id: 'mistral.mistral-7b-instruct-v0:2',
    name: 'Mistral 7B',
    provider: 'mistral',
    description: 'Compact and fast Mistral model.',
    category: 'efficient',
    icon: '⚡',
    color: '#FFCC00',
    maxTokens: 4096,
    contextWindow: 32000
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
    contextWindow: 32000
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
    contextWindow: 8000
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
    contextWindow: 4000
  },

  // ==========================================
  // COHERE MODELS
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
    contextWindow: 128000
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
    contextWindow: 128000
  },
  'cohere.command-light-text-v14': {
    id: 'cohere.command-light-text-v14',
    name: 'Command Light',
    provider: 'amazon',
    description: 'Fast Cohere model for quick text generation.',
    category: 'efficient',
    icon: '💡',
    color: '#5B8070',
    maxTokens: 4096,
    contextWindow: 4000
  },

  // ==========================================
  // AI21 LABS MODELS
  // ==========================================
  'ai21.jamba-1-5-large-v1:0': {
    id: 'ai21.jamba-1-5-large-v1:0',
    name: 'Jamba 1.5 Large',
    provider: 'ai21',
    description: 'AI21 flagship with 256K context window.',
    category: 'flagship',
    icon: '🧬',
    color: '#6366F1',
    maxTokens: 4096,
    contextWindow: 256000
  },
  'ai21.jamba-1-5-mini-v1:0': {
    id: 'ai21.jamba-1-5-mini-v1:0',
    name: 'Jamba 1.5 Mini',
    provider: 'ai21',
    description: 'Efficient Jamba model with great context handling.',
    category: 'balanced',
    icon: '🔬',
    color: '#818CF8',
    maxTokens: 4096,
    contextWindow: 256000
  },
  'ai21.j2-ultra-v1': {
    id: 'ai21.j2-ultra-v1',
    name: 'Jurassic-2 Ultra',
    provider: 'ai21',
    description: 'Powerful J2 model for complex text generation.',
    category: 'flagship',
    icon: '🦖',
    color: '#4F46E5',
    maxTokens: 8192,
    contextWindow: 8192
  },
  'ai21.j2-mid-v1': {
    id: 'ai21.j2-mid-v1',
    name: 'Jurassic-2 Mid',
    provider: 'ai21',
    description: 'Balanced J2 for everyday tasks.',
    category: 'balanced',
    icon: '🦕',
    color: '#6366F1',
    maxTokens: 8192,
    contextWindow: 8192
  }
};

// Build MODEL_LIBRARY from BEDROCK_MODELS
export const MODEL_LIBRARY: AIModelProfile[] = Object.values(BEDROCK_MODELS).map(m => ({
  id: m.id,
  name: m.name,
  provider: m.provider,
  modelId: m.id,
  icon: m.icon,
  description: m.description,
  tags: [m.category, m.provider, ...(m.supportsVision ? ['vision'] : [])],
  stats: {
    contextWindow: m.contextWindow || 128000,
    promptPrice: m.inputCostPer1K || 0,
    completionPrice: m.outputCostPer1K || 0,
    throughput: 100
  },
  isVision: m.supportsVision,
  version: 'Bedrock',
  pricing: 'On-demand',
  tagline: m.description,
  contextLength: m.contextWindow ? `${Math.round(m.contextWindow / 1000)}K` : '128K',
  logicRating: m.category === 'flagship' ? 5 : m.category === 'balanced' ? 4 : 3,
  summary: m.description,
  bestFor: m.category === 'flagship'
    ? ['Complex reasoning', 'Code generation', 'Research']
    : m.category === 'balanced'
    ? ['General tasks', 'Conversations', 'Writing']
    : ['Quick responses', 'Simple tasks', 'High volume'],
  cons: ['Requires Bedrock access']
}));

export const AI_RESUMES = MODEL_LIBRARY;

export const DEFAULT_CONFIG: GenerationConfig = {
  temperature: 0.7,
  maxTokens: 2048,
  topP: 1,
  topK: 40,
  systemInstruction: ""
};

// Default to Claude 3.5 Haiku for fast responses
export const DEFAULT_MODEL_ID = 'us.anthropic.claude-3-5-haiku-20241022-v1:0';

export const AGENTS = {};

// Model categories for filtering in UI
export const MODEL_CATEGORIES = {
  flagship: { label: 'Flagship', description: 'Most powerful models for complex tasks' },
  balanced: { label: 'Balanced', description: 'Good balance of speed and capability' },
  efficient: { label: 'Efficient', description: 'Fast and cost-effective' },
  vision: { label: 'Vision', description: 'Models with image understanding' }
};

// Provider info for UI
export const PROVIDERS = {
  anthropic: { name: 'Anthropic', color: '#8B5CF6', description: 'Claude models' },
  meta: { name: 'Meta', color: '#0668E1', description: 'Llama models' },
  mistral: { name: 'Mistral AI', color: '#FF7000', description: 'Mistral models' },
  amazon: { name: 'Amazon', color: '#FF9900', description: 'Titan & Cohere models' },
  ai21: { name: 'AI21 Labs', color: '#6366F1', description: 'Jamba & Jurassic models' }
};
