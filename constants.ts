import { AIModelProfile, GenerationConfig, Provider } from './types';

export interface ModelInfo {
  id: string;
  name: string;
  provider: Provider;
  description: string;
  category: 'flagship' | 'balanced' | 'efficient' | 'specialized';
  icon: string;
  color: string;
  maxTokens: number;
  inputCostPer1K?: number;
  outputCostPer1K?: number;
}

export const BEDROCK_MODELS: Record<string, ModelInfo> = {
  // CLAUDE DIRECT API (Recommended)
  'claude-sonnet-4-20250514': {
    id: 'claude-sonnet-4-20250514',
    name: 'Claude Sonnet 4',
    provider: 'anthropic',
    description: 'Latest Claude model. Best for complex reasoning and coding.',
    category: 'flagship',
    icon: '🧠',
    color: '#D97706',
    maxTokens: 8192
  },
  'claude-3-5-sonnet-20241022': {
    id: 'claude-3-5-sonnet-20241022',
    name: 'Claude 3.5 Sonnet',
    provider: 'anthropic',
    description: 'Excellent balance of intelligence and speed.',
    category: 'flagship',
    icon: '🎭',
    color: '#8B5CF6',
    maxTokens: 8192
  },
  'claude-3-haiku-20240307': {
    id: 'claude-3-haiku-20240307',
    name: 'Claude 3 Haiku',
    provider: 'anthropic',
    description: 'Fastest Claude model. Great for quick tasks.',
    category: 'efficient',
    icon: '⚡',
    color: '#A78BFA',
    maxTokens: 4096
  },
  // AWS BEDROCK MODELS
  'us.anthropic.claude-3-5-sonnet-20240620-v1:0': {
    id: 'us.anthropic.claude-3-5-sonnet-20240620-v1:0',
    name: 'Claude 3.5 Sonnet (Bedrock)',
    provider: 'anthropic',
    description: 'Claude via AWS Bedrock infrastructure.',
    category: 'flagship',
    icon: '☁️',
    color: '#8B5CF6',
    maxTokens: 4096
  },
  'us.anthropic.claude-3-haiku-20240307-v1:0': {
    id: 'us.anthropic.claude-3-haiku-20240307-v1:0',
    name: 'Claude 3 Haiku (Bedrock)',
    provider: 'anthropic',
    description: 'Fast Claude via AWS Bedrock.',
    category: 'efficient',
    icon: '☁️',
    color: '#A78BFA',
    maxTokens: 4096
  },
  // META LLAMA
  'us.meta.llama3-1-70b-instruct-v1:0': {
    id: 'us.meta.llama3-1-70b-instruct-v1:0',
    name: 'Llama 3.1 70B',
    provider: 'meta',
    description: 'Large-scale Llama model with strong reasoning.',
    category: 'flagship',
    icon: '🦙',
    color: '#3B82F6',
    maxTokens: 2048
  },
  'us.meta.llama3-1-8b-instruct-v1:0': {
    id: 'us.meta.llama3-1-8b-instruct-v1:0',
    name: 'Llama 3.1 8B',
    provider: 'meta',
    description: 'Efficient Llama model, great for quick responses.',
    category: 'efficient',
    icon: '🐏',
    color: '#60A5FA',
    maxTokens: 2048
  }
};

export const MODEL_LIBRARY: AIModelProfile[] = Object.values(BEDROCK_MODELS).map(m => ({
  id: m.id,
  name: m.name,
  provider: m.provider,
  modelId: m.id,
  icon: m.icon,
  description: m.description,
  tags: [m.category, m.provider],
  stats: {
    contextWindow: 128000,
    promptPrice: 0, // Costs are handled by Lambda
    completionPrice: 0,
    throughput: 100
  },
  version: 'Bedrock',
  pricing: 'Enterprise',
  tagline: m.description,
  contextLength: '128K',
  logicRating: m.category === 'flagship' ? 5 : 3,
  summary: m.description,
  bestFor: ['Bedrock Inference', 'AWS Infrastructure'],
  cons: ['External API Dependency']
}));

export const AI_RESUMES = MODEL_LIBRARY;

export const DEFAULT_CONFIG: GenerationConfig = {
  temperature: 0.7,
  maxTokens: 2048,
  topP: 1,
  topK: 40,
  systemInstruction: ""
};

export const DEFAULT_MODEL_ID = 'claude-sonnet-4-20250514';
export const AGENTS = {};
