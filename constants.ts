
import { AIModelProfile, GenerationConfig } from './types';

export const MODEL_LIBRARY: AIModelProfile[] = [
  {
    id: 'gemini-3-flash',
    name: 'Gemini 3.0 Flash',
    provider: 'google',
    modelId: 'gemini-3-flash-preview',
    icon: '',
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
    pricing: 'Free-ish',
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
    icon: '',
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
    pricing: 'Paid',
    tagline: 'Deep logic for deep problems.',
    contextLength: '2M',
    logicRating: 5,
    summary: 'The ultimate reasoning engine.',
    bestFor: ['Coding', 'Scientific research'],
    cons: ['Latency sensitive apps']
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
