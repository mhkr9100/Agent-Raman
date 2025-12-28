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
  // ANTHROPIC CLAUDE
  'us.anthropic.claude-3-5-sonnet-20240620-v1:0': {
    id: 'us.anthropic.claude-3-5-sonnet-20240620-v1:0',
    name: 'Claude 3.5 Sonnet',
    provider: 'anthropic',
    description: 'Most intelligent Claude model. Excels at complex reasoning and coding.',
    category: 'flagship',
    icon: '🎭',
    color: '#8B5CF6',
    maxTokens: 4096
  },
  'us.anthropic.claude-3-sonnet-20240229-v1:0': {
    id: 'us.anthropic.claude-3-sonnet-20240229-v1:0',
    name: 'Claude 3 Sonnet',
    provider: 'anthropic',
    description: 'Balanced performance between intelligence and speed.',
    category: 'balanced',
    icon: '🟣',
    color: '#8B5CF6',
    maxTokens: 4096
  },
  'us.anthropic.claude-3-haiku-20240307-v1:0': {
    id: 'us.anthropic.claude-3-haiku-20240307-v1:0',
    name: 'Claude 3 Haiku',
    provider: 'anthropic',
    description: 'Fastest Claude model. Great for quick tasks.',
    category: 'efficient',
    icon: '⚡',
    color: '#A78BFA',
    maxTokens: 4096
  },
  // AI21 LABS
  'ai21.j2-ultra-v1': {
    id: 'ai21.j2-ultra-v1',
    name: 'Jurassic-2 Ultra',
    provider: 'ai21',
    description: 'Most powerful Jurassic model for complex text generation.',
    category: 'flagship',
    icon: '🦖',
    color: '#10B981',
    maxTokens: 8192
  },
  'ai21.jamba-instruct-v1:0': {
    id: 'ai21.jamba-instruct-v1:0',
    name: 'Jamba Instruct',
    provider: 'ai21',
    description: 'Massive 256K context window for long documents.',
    category: 'specialized',
    icon: '🦕',
    color: '#6EE7B7',
    maxTokens: 4096
  },
  // AMAZON TITAN
  'amazon.titan-text-premier-v1:0': {
    id: 'amazon.titan-text-premier-v1:0',
    name: 'Titan Text Premier',
    provider: 'amazon',
    description: 'Most capable Titan model for advanced generation.',
    category: 'flagship',
    icon: '⚔️',
    color: '#F59E0B',
    maxTokens: 3072
  },
  'amazon.titan-text-express-v1': {
    id: 'amazon.titan-text-express-v1',
    name: 'Titan Text Express',
    provider: 'amazon',
    description: 'Fast and cost-effective for general tasks.',
    category: 'balanced',
    icon: '🟠',
    color: '#FBBF24',
    maxTokens: 8192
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
  },
  // MISTRAL
  'us.mistral.mistral-large-2402-v1:0': {
    id: 'us.mistral.mistral-large-2402-v1:0',
    name: 'Mistral Large',
    provider: 'mistral',
    description: 'Most capable Mistral model with multilingual support.',
    category: 'flagship',
    icon: '🌪️',
    color: '#EC4899',
    maxTokens: 8192
  },
  'us.mistral.mixtral-8x7b-instruct-v0:1': {
    id: 'us.mistral.mixtral-8x7b-instruct-v0:1',
    name: 'Mixtral 8x7B',
    provider: 'mistral',
    description: 'High-quality mixture-of-experts model.',
    category: 'balanced',
    icon: '🌀',
    color: '#F472B6',
    maxTokens: 4096
  },
  // COHERE
  'us.cohere.command-r-plus-v1:0': {
    id: 'us.cohere.command-r-plus-v1:0',
    name: 'Command R+',
    provider: 'amazon',
    description: 'Advanced model optimized for RAG and enterprise.',
    category: 'flagship',
    icon: '📋',
    color: '#6366F1',
    maxTokens: 4096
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
    contextWindow: m.id.includes('jamba') ? 256000 : 128000,
    promptPrice: 0, // Costs are handled by Lambda
    completionPrice: 0,
    throughput: 100
  },
  version: 'Bedrock',
  pricing: 'Enterprise',
  tagline: m.description,
  contextLength: m.id.includes('jamba') ? '256K' : '128K',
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

export const DEFAULT_MODEL_ID = 'us.anthropic.claude-3-haiku-20240307-v1:0';
export const AGENTS = {};
