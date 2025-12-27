import { AIModelProfile, GenerationConfig } from './types';

export const MODEL_LIBRARY: AIModelProfile[] = [
  {
    id: 'bedrock-claude-3-5-sonnet',
    name: 'Claude 3.5 Sonnet (Bedrock)',
    provider: 'amazon',
    modelId: 'anthropic.claude-3-5-sonnet-20240620-v1:0',
    icon: '🎭',
    description: 'Anthropic\'s most intelligent model, available via Bedrock. Superior reasoning and coding.',
    tags: ['Intelligent', 'Reasoning', 'Coding'],
    stats: {
      contextWindow: 200000,
      promptPrice: 3.00,
      completionPrice: 15.00,
      throughput: 80
    },
    version: '3.5',
    pricing: 'Premium',
    tagline: 'The gold standard of intelligence.',
    contextLength: '200K',
    logicRating: 5,
    summary: 'The most capable model for complex logical tasks and human-like writing.',
    bestFor: ['Advanced Coding', 'Strategic Planning', 'Nuanced Content'],
    cons: ['Higher latency', 'High cost']
  },
  {
    id: 'bedrock-titan-premier',
    name: 'Amazon Titan Premier',
    provider: 'amazon',
    modelId: 'amazon.titan-text-premier-v1:0',
    icon: '⚔️',
    description: 'Amazon\'s enterprise-optimized LLM. Highly reliable and secure.',
    tags: ['Enterprise', 'Secure', 'Stable'],
    stats: {
      contextWindow: 32768,
      promptPrice: 0.80,
      completionPrice: 1.60,
      throughput: 60
    },
    version: 'G1',
    pricing: 'Enterprise',
    tagline: 'Reliability for the scale.',
    contextLength: '32K',
    logicRating: 4,
    summary: 'Optimized for RAG and enterprise internal workflows.',
    bestFor: ['Information Extraction', 'Internal Q&A', 'Summarization'],
    cons: ['Limited reasoning compared to Claude']
  },
  {
    id: 'bedrock-llama-3-1-405b',
    name: 'Llama 3.1 405B (Bedrock)',
    provider: 'amazon',
    modelId: 'meta.llama3-1-405b-instruct-v1:0',
    icon: '🦙',
    description: 'The world\'s most capable open-weights model, running on Bedrock infrastructure.',
    tags: ['Large Scale', 'Generalist', 'Open Weights'],
    stats: {
      contextWindow: 128000,
      promptPrice: 1.50,
      completionPrice: 1.50,
      throughput: 30
    },
    version: '3.1',
    pricing: 'Competitive',
    tagline: 'Massive scale, massive power.',
    contextLength: '128K',
    logicRating: 5,
    summary: 'Meta\'s flagship model offering parity with GPT-4o level intelligence.',
    bestFor: ['Synthetic Data Generation', 'Complex Reasoning', 'Multilingual'],
    cons: ['Heavy compute requirements', 'High Latency']
  },
  {
    id: 'bedrock-mistral-large',
    name: 'Mistral Large 2 (Bedrock)',
    provider: 'amazon',
    modelId: 'mistral.mistral-large-2407-v1:0',
    icon: '🌪️',
    description: 'Optimized for multilingual tasks and high-performance reasoning.',
    tags: ['Multilingual', 'Efficient', 'European Logic'],
    stats: {
      contextWindow: 128000,
      promptPrice: 2.00,
      completionPrice: 6.00,
      throughput: 50
    },
    version: 'V2',
    pricing: 'Balanced',
    tagline: 'European precision.',
    contextLength: '128K',
    logicRating: 4,
    summary: 'A strong generalist with exceptional performance in non-English languages.',
    bestFor: ['Translation', 'Multilingual Chat', 'Data Structuring'],
    cons: ['Slightly less creative than Claude']
  },
  {
    id: 'bedrock-claude-3-haiku',
    name: 'Claude 3 Haiku (Bedrock)',
    provider: 'amazon',
    modelId: 'anthropic.claude-3-haiku-20240307-v1:0',
    icon: '⚡',
    description: 'The fastest and most affordable Claude model for near-instant responses.',
    tags: ['Fast', 'Cheap', 'High Volume'],
    stats: {
      contextWindow: 200000,
      promptPrice: 0.25,
      completionPrice: 1.25,
      throughput: 150
    },
    version: '3.0',
    pricing: 'Efficiency',
    tagline: 'Intelligence at lightning speed.',
    contextLength: '200K',
    logicRating: 3,
    summary: 'Ideal for high-throughput tasks where cost and speed are paramount.',
    bestFor: ['Classification', 'Fast Chat', 'Simple Automation'],
    cons: ['Lower logical reasoning']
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