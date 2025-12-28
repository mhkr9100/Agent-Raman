// constants.ts - AWS Bedrock Model Spectrum

export interface ModelInfo {
  id: string;
  name: string;
  provider: string;
  description: string;
  category: 'flagship' | 'balanced' | 'efficient' | 'specialized';
  icon: string;
  color: string;
  maxTokens: number;
  inputCostPer1K?: number;
  outputCostPer1K?: number;
}

export const BEDROCK_MODELS: Record<string, ModelInfo> = {
  // ═══════════════════════════════════════════════════════════
  // ANTHROPIC CLAUDE MODELS
  // ═══════════════════════════════════════════════════════════
  'anthropic.claude-3-5-sonnet-20240620-v1:0': {
    id: 'anthropic.claude-3-5-sonnet-20240620-v1:0',
    name: 'Claude 3.5 Sonnet',
    provider: 'Anthropic',
    description: 'Most intelligent Claude model. Excels at complex reasoning, coding, and analysis.',
    category: 'flagship',
    icon: '🟣',
    color: '#8B5CF6',
    maxTokens: 4096,
    inputCostPer1K: 0.003,
    outputCostPer1K: 0.015
  },
  'anthropic.claude-3-sonnet-20240229-v1:0': {
    id: 'anthropic.claude-3-sonnet-20240229-v1:0',
    name: 'Claude 3 Sonnet',
    provider: 'Anthropic',
    description: 'Balanced performance between intelligence and speed.',
    category: 'balanced',
    icon: '🟣',
    color: '#8B5CF6',
    maxTokens: 4096,
    inputCostPer1K: 0.003,
    outputCostPer1K: 0.015
  },
  'anthropic.claude-3-haiku-20240307-v1:0': {
    id: 'anthropic.claude-3-haiku-20240307-v1:0',
    name: 'Claude 3 Haiku',
    provider: 'Anthropic',
    description: 'Fastest Claude model. Great for quick tasks and high-volume use.',
    category: 'efficient',
    icon: '🟣',
    color: '#A78BFA',
    maxTokens: 4096,
    inputCostPer1K: 0.00025,
    outputCostPer1K: 0.00125
  },

  // ═══════════════════════════════════════════════════════════
  // AI21 LABS JURASSIC MODELS
  // ═══════════════════════════════════════════════════════════
  'ai21.j2-ultra-v1': {
    id: 'ai21.j2-ultra-v1',
    name: 'Jurassic-2 Ultra',
    provider: 'AI21 Labs',
    description: 'Most powerful Jurassic model. Excellent for complex text generation.',
    category: 'flagship',
    icon: '🦕',
    color: '#10B981',
    maxTokens: 8192,
    inputCostPer1K: 0.0188,
    outputCostPer1K: 0.0188
  },
  'ai21.j2-mid-v1': {
    id: 'ai21.j2-mid-v1',
    name: 'Jurassic-2 Mid',
    provider: 'AI21 Labs',
    description: 'Balanced Jurassic model for general-purpose text generation.',
    category: 'balanced',
    icon: '🦕',
    color: '#34D399',
    maxTokens: 8192,
    inputCostPer1K: 0.0125,
    outputCostPer1K: 0.0125
  },
  'ai21.jamba-instruct-v1:0': {
    id: 'ai21.jamba-instruct-v1:0',
    name: 'Jamba Instruct',
    provider: 'AI21 Labs',
    description: 'Instruction-tuned model with massive 256K context window.',
    category: 'specialized',
    icon: '🦕',
    color: '#6EE7B7',
    maxTokens: 4096,
    inputCostPer1K: 0.0005,
    outputCostPer1K: 0.0007
  },

  // ═══════════════════════════════════════════════════════════
  // AMAZON TITAN MODELS
  // ═══════════════════════════════════════════════════════════
  'amazon.titan-text-premier-v1:0': {
    id: 'amazon.titan-text-premier-v1:0',
    name: 'Titan Text Premier',
    provider: 'Amazon',
    description: 'Most capable Titan model for advanced text generation.',
    category: 'flagship',
    icon: '🟠',
    color: '#F59E0B',
    maxTokens: 3072,
    inputCostPer1K: 0.0005,
    outputCostPer1K: 0.0015
  },
  'amazon.titan-text-express-v1': {
    id: 'amazon.titan-text-express-v1',
    name: 'Titan Text G1 Express',
    provider: 'Amazon',
    description: 'Fast and cost-effective for general text tasks.',
    category: 'balanced',
    icon: '🟠',
    color: '#FBBF24',
    maxTokens: 8192,
    inputCostPer1K: 0.0002,
    outputCostPer1K: 0.0006
  },
  'amazon.titan-text-lite-v1': {
    id: 'amazon.titan-text-lite-v1',
    name: 'Titan Text G1 Lite',
    provider: 'Amazon',
    description: 'Lightweight model for simple, high-volume tasks.',
    category: 'efficient',
    icon: '🟠',
    color: '#FCD34D',
    maxTokens: 4096,
    inputCostPer1K: 0.00015,
    outputCostPer1K: 0.0002
  },

  // ═══════════════════════════════════════════════════════════
  // META LLAMA MODELS
  // ═══════════════════════════════════════════════════════════
  'meta.llama3-1-70b-instruct-v1:0': {
    id: 'meta.llama3-1-70b-instruct-v1:0',
    name: 'Llama 3.1 70B Instruct',
    provider: 'Meta',
    description: 'Large-scale Llama model with strong reasoning capabilities.',
    category: 'flagship',
    icon: '🦙',
    color: '#3B82F6',
    maxTokens: 2048,
    inputCostPer1K: 0.00265,
    outputCostPer1K: 0.0035
  },
  'meta.llama3-1-8b-instruct-v1:0': {
    id: 'meta.llama3-1-8b-instruct-v1:0',
    name: 'Llama 3.1 8B Instruct',
    provider: 'Meta',
    description: 'Efficient Llama model, great for quick responses.',
    category: 'efficient',
    icon: '🦙',
    color: '#60A5FA',
    maxTokens: 2048,
    inputCostPer1K: 0.0003,
    outputCostPer1K: 0.0006
  },
  'meta.llama3-2-11b-instruct-v1:0': {
    id: 'meta.llama3-2-11b-instruct-v1:0',
    name: 'Llama 3.2 11B Vision',
    provider: 'Meta',
    description: 'Multimodal Llama with vision capabilities.',
    category: 'specialized',
    icon: '🦙',
    color: '#93C5FD',
    maxTokens: 2048,
    inputCostPer1K: 0.00035,
    outputCostPer1K: 0.0004
  },

  // ═══════════════════════════════════════════════════════════
  // MISTRAL AI MODELS
  // ═══════════════════════════════════════════════════════════
  'mistral.mistral-large-2402-v1:0': {
    id: 'mistral.mistral-large-2402-v1:0',
    name: 'Mistral Large',
    provider: 'Mistral AI',
    description: 'Most capable Mistral model with strong multilingual support.',
    category: 'flagship',
    icon: '🌀',
    color: '#EC4899',
    maxTokens: 8192,
    inputCostPer1K: 0.004,
    outputCostPer1K: 0.012
  },
  'mistral.mixtral-8x7b-instruct-v0:1': {
    id: 'mistral.mixtral-8x7b-instruct-v0:1',
    name: 'Mixtral 8x7B',
    provider: 'Mistral AI',
    description: 'Mixture-of-experts model. Fast with high quality.',
    category: 'balanced',
    icon: '🌀',
    color: '#F472B6',
    maxTokens: 4096,
    inputCostPer1K: 0.00045,
    outputCostPer1K: 0.0007
  },
  'mistral.mistral-7b-instruct-v0:2': {
    id: 'mistral.mistral-7b-instruct-v0:2',
    name: 'Mistral 7B Instruct',
    provider: 'Mistral AI',
    description: 'Compact yet powerful instruction-following model.',
    category: 'efficient',
    icon: '🌀',
    color: '#F9A8D4',
    maxTokens: 8192,
    inputCostPer1K: 0.00015,
    outputCostPer1K: 0.0002
  },

  // ═══════════════════════════════════════════════════════════
  // COHERE MODELS
  // ═══════════════════════════════════════════════════════════
  'cohere.command-r-plus-v1:0': {
    id: 'cohere.command-r-plus-v1:0',
    name: 'Command R+',
    provider: 'Cohere',
    description: 'Advanced model optimized for RAG and enterprise use.',
    category: 'flagship',
    icon: '🔷',
    color: '#6366F1',
    maxTokens: 4096,
    inputCostPer1K: 0.003,
    outputCostPer1K: 0.015
  },
  'cohere.command-r-v1:0': {
    id: 'cohere.command-r-v1:0',
    name: 'Command R',
    provider: 'Cohere',
    description: 'Balanced model for conversational AI and text generation.',
    category: 'balanced',
    icon: '🔷',
    color: '#818CF8',
    maxTokens: 4096,
    inputCostPer1K: 0.0005,
    outputCostPer1K: 0.0015
  }
};

// Helper function to get model by ID
export function getModelById(modelId: string): ModelInfo | undefined {
  return BEDROCK_MODELS[modelId];
}

// Helper function to get all models as array
export function getAllModels(): ModelInfo[] {
  return Object.values(BEDROCK_MODELS);
}

// Helper function to get models by provider
export function getModelsByProvider(provider: string): ModelInfo[] {
  return Object.values(BEDROCK_MODELS).filter(m => m.provider === provider);
}

// Helper function to get models by category
export function getModelsByCategory(category: ModelInfo['category']): ModelInfo[] {
  return Object.values(BEDROCK_MODELS).filter(m => m.category === category);
}

// List of all providers
export const PROVIDERS = ['Anthropic', 'AI21 Labs', 'Amazon', 'Meta', 'Mistral AI', 'Cohere'] as const;

// Default model for new agents
export const DEFAULT_MODEL_ID = 'anthropic.claude-3-haiku-20240307-v1:0';