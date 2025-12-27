import { AIModelProfile, GenerationConfig } from './types';

export const MODEL_LIBRARY: AIModelProfile[] = [
  {
    id: 'gemini-3-flash',
    name: 'Gemini 3.0 Flash',
    provider: 'google',
    modelId: 'gemini-3-flash-preview',
    icon: '✨',
    description: 'Fast, multimodal, and cost-efficient for high-volume tasks.',
    tags: ['Fast', 'Vision', 'Multimodal'],
    isVision: true,
    stats: {
      contextWindow: 1048576,
      promptPrice: 0.075,
      completionPrice: 0.30,
      throughput: 120
    },
    version: '3.0 Flash',
    pricing: 'Efficiency',
    tagline: 'Speed is the new frontier.',
    contextLength: '1M',
    logicRating: 4,
    summary: 'A fast and efficient model for most tasks.',
    bestFor: ['Summarization', 'Data extraction'],
    cons: ['Deep reasoning']
  },
  {
    id: 'gemini-3-pro',
    name: 'Gemini 3.0 Pro',
    provider: 'google',
    modelId: 'gemini-3-pro-preview',
    icon: '🧠',
    description: 'Complex reasoning and high-fidelity output for engineering tasks.',
    tags: ['Reasoning', 'Complex', 'Vision'],
    isVision: true,
    stats: {
      contextWindow: 2097152,
      promptPrice: 1.25,
      completionPrice: 5.00,
      throughput: 45
    },
    version: '3.0 Pro',
    pricing: 'Premium',
    tagline: 'Deep logic for deep problems.',
    contextLength: '2M',
    logicRating: 5,
    summary: 'The ultimate reasoning engine.',
    bestFor: ['Coding', 'Scientific research'],
    cons: ['Latency sensitive apps']
  },
  {
    id: 'claude-3-5-sonnet',
    name: 'Claude 3.5 Sonnet',
    provider: 'anthropic',
    modelId: 'anthropic/claude-3.5-sonnet',
    icon: '🎭',
    description: 'Industry-leading intelligence with human-like nuance.',
    tags: ['Writing', 'Reasoning', 'Vision'],
    isVision: true,
    stats: {
      contextWindow: 200000,
      promptPrice: 3.00,
      completionPrice: 15.00,
      throughput: 80
    },
    version: '3.5',
    pricing: 'Balanced',
    tagline: 'Intelligence with a human touch.',
    contextLength: '200K',
    logicRating: 5,
    summary: 'Excellence in coding, writing, and logical nuance.',
    bestFor: ['Creative writing', 'Advanced coding'],
    cons: ['High cost']
  },
  {
    id: 'amazon-titan-premier',
    name: 'Titan Text G1 - Premier',
    provider: 'amazon',
    modelId: 'amazon.titan-text-premier-v1',
    icon: '⚔️',
    description: 'Enterprise-grade LLM optimized for performance and accuracy.',
    tags: ['Enterprise', 'RAG', 'Reliable'],
    stats: {
      contextWindow: 32768,
      promptPrice: 0.80,
      completionPrice: 1.60,
      throughput: 60
    },
    version: 'G1',
    pricing: 'Enterprise',
    tagline: 'Strength in numbers.',
    contextLength: '32K',
    logicRating: 4,
    summary: 'Built for enterprise robustness and reliability.',
    bestFor: ['RAG workflows', 'Internal tools'],
    cons: ['Smaller context window']
  },
  {
    id: 'ai21-jurassic-2-ultra',
    name: 'Jurassic-2 Ultra',
    provider: 'ai21',
    modelId: 'ai21.j2-ultra-v1',
    icon: '🦖',
    description: 'Powerful model designed for complex language processing.',
    tags: ['Large Scale', 'Text Processing'],
    stats: {
      contextWindow: 8192,
      promptPrice: 15.00,
      completionPrice: 15.00,
      throughput: 20
    },
    version: 'v2',
    pricing: 'Premium',
    tagline: 'The titan of text.',
    contextLength: '8K',
    logicRating: 4,
    summary: 'Highly capable at understanding complex instructions.',
    bestFor: ['Long-form generation', 'Complex summarization'],
    cons: ['Short context', 'High latency']
  }
];

export const AI_RESUMES = MODEL_LIBRARY;

export const DEFAULT_CONFIG: GenerationConfig = {
  temperature: 0.7,
  maxTokens: 4096,
  topP: 1,
  topK: 40,
  systemInstruction: ""
};

export const AGENTS = {};