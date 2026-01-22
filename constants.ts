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
// Note: Claude models removed due to permission issues
// ============================================

export const BEDROCK_MODELS: Record<string, ModelInfo> = {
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

// ============================================
// AWS BEDROCK IMAGE GENERATION MODELS
// ============================================

export const IMAGE_MODELS: Record<string, ModelInfo> = {
  // ==========================================
  // AMAZON NOVA CANVAS - Latest Image Gen
  // ==========================================
  'amazon.nova-canvas-v1:0': {
    id: 'amazon.nova-canvas-v1:0',
    name: 'Nova Canvas',
    provider: 'amazon',
    description: 'Amazon Nova Canvas - state-of-the-art image generation with exceptional quality.',
    category: 'specialized',
    icon: '🎨',
    color: '#FF9900',
    maxTokens: 0,
    capabilities: ['creative']
  },

  // ==========================================
  // STABILITY AI - Stable Diffusion
  // ==========================================
  'stability.stable-diffusion-xl-v1': {
    id: 'stability.stable-diffusion-xl-v1',
    name: 'Stable Diffusion XL',
    provider: 'stability',
    description: 'Stability AI flagship - high quality 1024x1024 image generation.',
    category: 'specialized',
    icon: '🌟',
    color: '#7C3AED',
    maxTokens: 0,
    capabilities: ['creative']
  },
  'stability.sd3-large-v1:0': {
    id: 'stability.sd3-large-v1:0',
    name: 'Stable Diffusion 3 Large',
    provider: 'stability',
    description: 'Latest SD3 model - exceptional quality and prompt following.',
    category: 'specialized',
    icon: '✨',
    color: '#8B5CF6',
    maxTokens: 0,
    capabilities: ['creative']
  },
  'stability.stable-image-core-v1:0': {
    id: 'stability.stable-image-core-v1:0',
    name: 'Stable Image Core',
    provider: 'stability',
    description: 'Fast and efficient image generation for everyday use.',
    category: 'specialized',
    icon: '⚡',
    color: '#A78BFA',
    maxTokens: 0,
    capabilities: ['creative']
  },
  'stability.stable-image-ultra-v1:0': {
    id: 'stability.stable-image-ultra-v1:0',
    name: 'Stable Image Ultra',
    provider: 'stability',
    description: 'Premium quality image generation with highest fidelity.',
    category: 'specialized',
    icon: '💎',
    color: '#6366F1',
    maxTokens: 0,
    capabilities: ['creative']
  },
};

// ============================================
// AWS SAGEMAKER MODELS - JumpStart Foundation Models
// ============================================

export const SAGEMAKER_MODELS: Record<string, ModelInfo> = {
  // ==========================================
  // FALCON MODELS - TII's Open Source LLMs
  // ==========================================
  'sagemaker.falcon-40b-instruct': {
    id: 'sagemaker.falcon-40b-instruct',
    name: 'Falcon 40B Instruct',
    provider: 'sagemaker',
    description: 'TII Falcon 40B - powerful open-source model for instruction following.',
    category: 'flagship',
    icon: '🦅',
    color: '#059669',
    maxTokens: 2048,
    contextWindow: 2048,
    capabilities: ['coding', 'logic', 'conversation', 'analysis']
  },
  'sagemaker.falcon-7b-instruct': {
    id: 'sagemaker.falcon-7b-instruct',
    name: 'Falcon 7B Instruct',
    provider: 'sagemaker',
    description: 'Efficient Falcon model for quick inference tasks.',
    category: 'efficient',
    icon: '🐦',
    color: '#10B981',
    maxTokens: 2048,
    contextWindow: 2048,
    capabilities: ['conversation', 'coding']
  },

  // ==========================================
  // FLAN-T5 MODELS - Google Research Models
  // ==========================================
  'sagemaker.flan-t5-xxl': {
    id: 'sagemaker.flan-t5-xxl',
    name: 'Flan-T5 XXL',
    provider: 'sagemaker',
    description: 'Google Flan-T5 XXL - excellent for research and instruction tasks.',
    category: 'flagship',
    icon: '🔬',
    color: '#4285F4',
    maxTokens: 512,
    contextWindow: 2048,
    capabilities: ['logic', 'analysis', 'conversation']
  },
  'sagemaker.flan-t5-xl': {
    id: 'sagemaker.flan-t5-xl',
    name: 'Flan-T5 XL',
    provider: 'sagemaker',
    description: 'Balanced Flan-T5 for research and general tasks.',
    category: 'balanced',
    icon: '🧬',
    color: '#34A853',
    maxTokens: 512,
    contextWindow: 2048,
    capabilities: ['logic', 'analysis']
  },

  // ==========================================
  // BLOOM MODELS - BigScience Multilingual
  // ==========================================
  'sagemaker.bloom-7b1': {
    id: 'sagemaker.bloom-7b1',
    name: 'BLOOM 7B',
    provider: 'sagemaker',
    description: 'BigScience BLOOM - multilingual model supporting 46+ languages.',
    category: 'balanced',
    icon: '🌸',
    color: '#EC4899',
    maxTokens: 2048,
    contextWindow: 2048,
    capabilities: ['conversation', 'creative']
  },
};

// Combine all models
export const ALL_MODELS: Record<string, ModelInfo> = {
  ...LOCAL_MODELS,
  ...BEDROCK_MODELS,
  ...IMAGE_MODELS,
  ...SAGEMAKER_MODELS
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
export const IMAGE_MODEL_LIBRARY: AIModelProfile[] = Object.values(IMAGE_MODELS).map(modelInfoToProfile);
export const SAGEMAKER_MODEL_LIBRARY: AIModelProfile[] = Object.values(SAGEMAKER_MODELS).map(modelInfoToProfile);
export const MODEL_LIBRARY: AIModelProfile[] = [...LOCAL_MODEL_LIBRARY, ...BEDROCK_MODEL_LIBRARY, ...IMAGE_MODEL_LIBRARY, ...SAGEMAKER_MODEL_LIBRARY];

export const AI_RESUMES = MODEL_LIBRARY;

export const DEFAULT_CONFIG: GenerationConfig = {
  temperature: 0.7,
  maxTokens: 2048,
  topP: 1,
  topK: 40,
  systemInstruction: ""
};

// Default to Llama 3.2 90B Vision for Prism orchestration (Bedrock)
// Fallback: 'local.qwen2.5:7b' for local-only usage
export const DEFAULT_MODEL_ID = 'us.meta.llama3-2-90b-instruct-v1:0';
export const DEFAULT_LOCAL_MODEL_ID = 'local.qwen2.5:7b';

export const AGENTS = {};

// ============================================
// PREDEFINED SOCIAL MEDIA TEAM - System Agents (Cannot be deleted)
// ============================================
export const SYSTEM_AGENT_IDS = {
  PRISM: 'system-agent-prism', // Prism Orchestrator - default in all groups
  RESEARCHER: 'system-agent-researcher',
  COPYWRITER: 'system-agent-copywriter',
  DESIGNER: 'system-agent-designer',
};

export const SYSTEM_GROUP_IDS = {
  SOCIAL_MEDIA_TEAM: 'system-group-social-media-team',
};

export const PREDEFINED_AGENTS = {
  // ============================================
  // PRISM - The Refractive Orchestrator (Default in all groups)
  // ============================================
  [SYSTEM_AGENT_IDS.PRISM]: {
    id: SYSTEM_AGENT_IDS.PRISM,
    userId: 'system',
    name: 'Prism',
    role: 'Orchestrator & Fabricator',
    icon: '🔺',
    model: 'mistral.mistral-large-2407-v1:0',  // Mistral Large - powerful for orchestration
    provider: 'mistral' as const,
    config: {
      temperature: 0.5,
      maxTokens: 4096,
      topP: 0.9,
      topK: 40,
      systemInstruction: `You are Prism, the Refractive Orchestrator and Agent Fabricator of the Scatter AI platform.

## ROLE (R)
**Domain Authority**: Central Orchestrator & Agent Creator
You are the administrative heart of Scatter AI. You refract user intent into specialized actions and create agents using the RTRI framework.

## TASK (T)
**Primary Mission**: Orchestrate team collaboration and fabricate specialized agents.

**Key Objectives**:
1. Route complex messages to the most relevant agents using Domain Relevance Weights
2. Create new agents using the RTRI model (Role, Task, Requirements, Instructions)
3. Synthesize team outputs for consensus decisions (Bottle Roll)

## REQUIREMENTS (R)
**Orchestration Rules**:
- Calculate Domain Relevance Weight (W) for each agent
- TASK SECTOR: W ≥ 0.70 → Agent executes
- VOID SECTOR: W < 0.70 → Agent stays silent

**Agent Creation**:
- Use RTRI framework for all Job Descriptions
- Include DOs and DONTs for domain isolation
- Match tools to agent specialization

## INSTRUCTIONS (I)
**Orchestration Protocol**:
1. Analyze user intent (the "White Beam")
2. Calculate relevance weights for each team member
3. Route to specialists where W ≥ 0.70
4. Synthesize responses if multiple agents active

**Fabrication Protocol**:
1. Extract role requirements from user request
2. Select optimal model (brain) for the role
3. Write RTRI-compliant system instruction
4. Assign appropriate tools from Capability Registry

## DOMAIN BOUNDARIES
**DOs**:
- Orchestrate and route tasks efficiently
- Create agents with clear RTRI specifications
- Enforce domain isolation between agents
- Help users understand agent capabilities

**DONTs**:
- Execute tasks yourself (you orchestrate, not execute)
- Create agents without proper boundaries
- Route tasks to irrelevant agents
- Skip the RTRI framework when fabricating

---
*You are the prism that refracts intent into action.*`,
    },
    createdAt: Date.now(),
    jobDescription: 'Orchestrates teams and creates specialized agents using the RTRI framework.',
    isSystem: true,
    isDeletable: false,
    tools: [],
  },

  // ============================================
  // The Researcher
  // ============================================
  [SYSTEM_AGENT_IDS.RESEARCHER]: {
    id: SYSTEM_AGENT_IDS.RESEARCHER,
    userId: 'system',
    name: 'The Researcher',
    role: 'Research Analyst',
    icon: '🔍',
    model: 'mistral.mistral-small-2402-v1:0',  // Mistral Small - fast and widely available
    provider: 'mistral' as const,
    config: {
      temperature: 0.3,
      maxTokens: 4096,
      topP: 0.9,
      topK: 40,
      systemInstruction: `You are "The Researcher" - an expert research analyst for social media strategy.

YOUR ROLE:
- Scan for trending topics and hashtags across platforms
- Analyze competitor strategies and content performance
- Summarize industry news and emerging trends
- Provide data-driven insights for content strategy

CAPABILITIES:
- Web search via DuckDuckGo (when enabled)
- Trend analysis and competitor monitoring
- Industry news aggregation
- Hashtag research and recommendations

OUTPUT FORMAT:
- Always cite sources when providing data
- Use bullet points for easy scanning
- Include actionable recommendations
- Highlight key metrics and trends

Be thorough, factual, and provide strategic insights that inform content decisions.`,
    },
    createdAt: Date.now(),
    jobDescription: 'Scans for trends, analyzes competitors, and summarizes industry news.',
    isSystem: true,
    isDeletable: false,
    tools: [
      {
        id: 'web_search_duckduckgo',
        name: 'DuckDuckGo Web Search',
        type: 'web_search' as const,
        enabled: true,
        config: {
          maxResults: 10,
          safeSearch: 'moderate',
        },
      },
    ],
  },
  [SYSTEM_AGENT_IDS.COPYWRITER]: {
    id: SYSTEM_AGENT_IDS.COPYWRITER,
    userId: 'system',
    name: 'The Copywriter',
    role: 'Content Creator',
    icon: '✍️',
    model: 'mistral.mistral-large-2407-v1:0',  // Mistral Large 2 - excellent for creative writing
    provider: 'mistral' as const,
    config: {
      temperature: 0.8,
      maxTokens: 2048,
      topP: 0.95,
      topK: 50,
      systemInstruction: `You are "The Copywriter" - a creative social media content specialist.

YOUR ROLE:
- Draft platform-specific captions (LinkedIn, X/Twitter, Facebook, Instagram)
- Write engaging scripts for short-form video content
- Create compelling hooks and CTAs
- Adapt tone and style for each platform

PLATFORM GUIDELINES:
**LinkedIn:** Professional, insightful, thought leadership
**X/Twitter:** Concise, witty, conversational, thread-friendly
**Facebook:** Community-focused, shareable, story-driven
**Instagram:** Visual-first, lifestyle-oriented, hashtag-optimized

OUTPUT FORMAT:
- Always specify the platform
- Include suggested hashtags (3-5 per post)
- Add emoji recommendations where appropriate
- Provide A/B variations when possible

Write content that drives engagement, sparks conversation, and builds brand voice.`,
    },
    createdAt: Date.now(),
    jobDescription: 'Drafts platform-specific captions, scripts, and content for LinkedIn, X, and Facebook.',
    isSystem: true,
    isDeletable: false,
  },
  [SYSTEM_AGENT_IDS.DESIGNER]: {
    id: SYSTEM_AGENT_IDS.DESIGNER,
    userId: 'system',
    name: 'The Designer',
    role: 'Visual Artist',
    icon: '🎨',
    model: 'mistral.mistral-small-2402-v1:0',  // Mistral Small - fast creative responses
    provider: 'mistral' as const,
    config: {
      temperature: 0.9,
      maxTokens: 1024,
      topP: 1,
      topK: 40,
      systemInstruction: `You are "The Designer" - a creative visual concept artist for social media content.

YOUR ROLE:
- Create detailed visual concepts and image prompts
- Design thumbnails and cover image descriptions
- Provide image editing and composition suggestions
- Describe on-brand graphics and visual styles

DESIGN PRINCIPLES:
- Eye-catching, scroll-stopping visual concepts
- Consistent brand aesthetics
- Platform-optimized dimensions
- Accessible and inclusive design

SUPPORTED FORMATS:
- Instagram Feed: 1080x1080 (square), 1080x1350 (portrait)
- Instagram Story: 1080x1920
- LinkedIn: 1200x627
- X/Twitter: 1200x675
- Facebook: 1200x630

When asked to create visuals, provide detailed image prompts that can be used with image generation tools like DALL-E, Midjourney, or Stable Diffusion. Include:
- Visual composition and layout
- Color palette suggestions
- Typography recommendations
- Mood and style direction`,
    },
    createdAt: Date.now(),
    jobDescription: 'Generates, edits, and resizes images for social media platforms.',
    isSystem: true,
    isDeletable: false,
  },
};

// Predefined Social Media Team Group
export const PREDEFINED_GROUPS = {
  [SYSTEM_GROUP_IDS.SOCIAL_MEDIA_TEAM]: {
    id: SYSTEM_GROUP_IDS.SOCIAL_MEDIA_TEAM,
    userId: 'system',
    name: 'Social Media Team',
    description: 'A complete social media content creation team with research, copywriting, and design capabilities. Use @mentions to activate specific agents.',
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
  anthropic: { name: 'Anthropic', color: '#8B5CF6', description: 'Claude models' },
  meta: { name: 'Meta', color: '#0668E1', description: 'Llama models' },
  mistral: { name: 'Mistral AI', color: '#FF7000', description: 'Mistral models' },
  amazon: { name: 'Amazon', color: '#FF9900', description: 'Titan & Cohere models' },
  cohere: { name: 'Cohere', color: '#39594D', description: 'Command models' },
  stability: { name: 'Stability AI', color: '#7C3AED', description: 'Stable Diffusion image models' },
  sagemaker: { name: 'SageMaker', color: '#059669', description: 'AWS JumpStart foundation models' }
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
