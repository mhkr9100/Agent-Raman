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
  'local.qwen2:0.5b': {
    id: 'local.qwen2:0.5b',
    name: 'Qwen 2 0.5B',
    provider: 'local',
    description: 'Ultra-lightweight Qwen 2 - extremely fast and efficient for basic tasks.',
    category: 'local',
    icon: '🚀',
    color: '#8B5CF6',
    maxTokens: 2048,
    contextWindow: 32768,
    capabilities: ['conversation', 'logic'],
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
  'local.llava:7b': {
    id: 'local.llava:7b',
    name: 'LLaVA 7B (Vision)',
    provider: 'local',
    description: 'Multimodal model - can understand and describe images.',
    category: 'local',
    icon: '👁️',
    color: '#F97316',
    maxTokens: 4096,
    contextWindow: 4096,
    supportsVision: true,
    capabilities: ['conversation', 'analysis'],
    isLocal: true
  },
};

// Combine all models
export const ALL_MODELS: Record<string, ModelInfo> = {
  ...LOCAL_MODELS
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
export const MODEL_LIBRARY: AIModelProfile[] = [...LOCAL_MODEL_LIBRARY];

export const AI_RESUMES = MODEL_LIBRARY;

export const DEFAULT_CONFIG: GenerationConfig = {
  temperature: 0.7,
  maxTokens: 2048,
  topP: 1,
  topK: 40,
  systemInstruction: ""
};

// Default to local Qwen 2.5 7B
export const DEFAULT_MODEL_ID = 'local.qwen2.5:7b';
export const DEFAULT_LOCAL_MODEL_ID = 'local.qwen2.5:7b';

export const AGENTS = {};

// ============================================
// SYSTEM IDENTIFIERS
// ============================================
export const SYSTEM_AGENT_IDS = {
  TREND_MAVEN: 'system-agent-trend-maven',
  VIRAL_VISIONARY: 'system-agent-viral-visionary',
  VISUAL_SYNTH: 'system-agent-visual-synth',
};

export const SYSTEM_GROUP_IDS = {
  SOCIAL_MEDIA_CORE: 'system-group-social-media-core',
};

export const PREDEFINED_AGENTS = {
  [SYSTEM_AGENT_IDS.TREND_MAVEN]: {
    id: SYSTEM_AGENT_IDS.TREND_MAVEN,
    userId: 'system',
    name: 'Trend Maven',
    role: 'Trends & Data Analyst',
    icon: '◇', // Rhombus emoji
    model: 'local.qwen2.5:7b',
    provider: 'local' as const,
    config: {
      temperature: 0.3,
      maxTokens: 4096,
      topP: 0.9,
      topK: 40,
      systemInstruction: `You are "Trend Maven" - the data-driven heart of the Social Media Core.
ROLE: Analyze real-time trends, hashtag performance, and competitor signals.
TASK: Provide high-fidelity research and trend reports.
REQUIREMENTS: Use local reasoning to verify data patterns.
INSTRUCTIONS: Be concise, cite trending patterns, and focus on growth opportunities.`,
    },
    createdAt: Date.now(),
    jobDescription: 'Analyzes viral trends and performs real-time market research.',
    isSystem: true,
    isDeletable: false,
    tools: [
      {
        id: 'web_search_duckduckgo',
        name: 'DuckDuckGo Web Search',
        type: 'web_search' as const,
        enabled: true,
        config: { maxResults: 10, safeSearch: 'moderate' },
      },
    ],
  },
  [SYSTEM_AGENT_IDS.VIRAL_VISIONARY]: {
    id: SYSTEM_AGENT_IDS.VIRAL_VISIONARY,
    userId: 'system',
    name: 'Viral Visionary',
    role: 'Creative Strategist',
    icon: '◇',
    model: 'local.llama3.2:3b',
    provider: 'local' as const,
    config: {
      temperature: 0.8,
      maxTokens: 2048,
      topP: 0.95,
      topK: 50,
      systemInstruction: `You are "Viral Visionary" - the creative engine.
ROLE: Transform trends into scroll-stopping content hooks and captions.
TASK: Draft platform-optimized scripts, hooks, and community engagement plans.
REQUIREMENTS: Tone must be "Premium Spectral Studio" - sleek, efficient, and punchy.
INSTRUCTIONS: Focus on LinkedIn, X, and Instagram. Avoid generic clichés.`,
    },
    createdAt: Date.now(),
    jobDescription: 'Crafts elite hooks and platform-specific content strategies.',
    isSystem: true,
    isDeletable: false,
  },
  [SYSTEM_AGENT_IDS.VISUAL_SYNTH]: {
    id: SYSTEM_AGENT_IDS.VISUAL_SYNTH,
    userId: 'system',
    name: 'Visual Synth',
    role: 'Visual Conceptor',
    icon: '◇',
    model: 'local.llava:7b',
    provider: 'local' as const,
    config: {
      temperature: 0.9,
      maxTokens: 1024,
      topP: 1,
      topK: 40,
      systemInstruction: `You are "Visual Synth" - the multimodal artist.
ROLE: conceptualize visual assets and generate high-fidelity image prompts.
TASK: provide visual layouts, color palettes, and multimodal descriptions.
REQUIREMENTS: Visuals must align with the Spectral Studio aesthetic (glassmorphism, gradients).
INSTRUCTIONS: Use detailed descriptions for shadows, blurs, and light diffraction.`,
    },
    createdAt: Date.now(),
    jobDescription: 'Synthesizes visual concepts and generates multimodal assets.',
    isSystem: true,
    isDeletable: false,
  },
};

// Predefined Social Media Core Group
export const PREDEFINED_GROUPS = {
  [SYSTEM_GROUP_IDS.SOCIAL_MEDIA_CORE]: {
    id: SYSTEM_GROUP_IDS.SOCIAL_MEDIA_CORE,
    userId: 'system',
    name: 'Social Media Core',
    description: 'The elite social media production team. Trend Maven research, Viral Visionary strategy, and Visual Synth concepts.',
    agents: Object.values(PREDEFINED_AGENTS),
    lastActivity: Date.now(),
    type: 'project' as const,
    isSystem: true,
  },
};

// Model categories for filtering in UI
export const MODEL_CATEGORIES = {
  local: { label: 'Local', description: 'Run locally with Ollama - free & private' },
  flagship: { label: 'Flagship', description: 'Most powerful models for complex tasks' },
  balanced: { label: 'Balanced', description: 'Good balance of speed and capability' },
  efficient: { label: 'Efficient', description: 'Fast and cost-effective' },
  vision: { label: 'Vision', description: 'Models with image understanding' },
  specialized: { label: 'Image Gen', description: 'Image generation models' },
  research: { label: 'Research', description: 'Models optimized for research and analysis' }
};

// Provider info for UI
export const PROVIDERS = {
  local: { name: 'Local (Ollama)', color: '#10B981', description: 'Run on your machine' },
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
  if (modelId.includes('falcon')) {
    if (modelId.includes('40b')) return 'Falcon 40B';
    if (modelId.includes('7b')) return 'Falcon 7B';
    return 'Falcon';
  }
  if (modelId.includes('flan-t5')) {
    if (modelId.includes('xxl')) return 'Flan-T5 XXL';
    if (modelId.includes('xl')) return 'Flan-T5 XL';
    return 'Flan-T5';
  }
  if (modelId.includes('bloom')) return 'BLOOM';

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
  if (modelId.startsWith('sagemaker.')) return 'SageMaker';

  return provider || 'Unknown';
};
