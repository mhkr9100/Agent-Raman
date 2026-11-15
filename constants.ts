import { AIModelProfile, GenerationConfig, Provider, Agent, AgentTemplate, AgentCapability, Group } from './types';

/**
 * THE VAULT: Provided API Keys for High-Performance Models
 */
export const VAULT = {
    GOOGLE: import.meta.env.VITE_GEMINI_PRISM_API_KEY || '',
};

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
    // LIGHTWEIGHT MODELS (< 3B) - Fast & Local
    // ==========================================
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
    logicRating: 3,
    summary: m.description,
    bestFor: ['Local development', 'Privacy-focused', 'Fast responses'],
    cons: ['Lower reasoning capacity compared to large models']
});

// Build MODEL_LIBRARY from all models
export const LOCAL_MODEL_LIBRARY: AIModelProfile[] = Object.values(LOCAL_MODELS).map(modelInfoToProfile);
export const MODEL_LIBRARY: AIModelProfile[] = [...LOCAL_MODEL_LIBRARY];

export const AI_RESUMES: AIModelProfile[] = [
    {
        id: 'gemini-3-flash',
        name: 'Gemini 3 Flash',
        version: 'Preview',
        provider: 'google',
        modelId: 'gemini-3-flash-preview',
        icon: '⚡',
        tagline: 'The Speed of Thought',
        tags: ['Fast', 'Efficient', 'General'],
        summary: 'The latest high-speed Gemini model. Perfect for rapid tasks, orchestration, and general assistance.',
        description: 'High-speed intelligence for rapid tasks.',
        stats: { contextWindow: 1048576, promptPrice: 0, completionPrice: 0, throughput: 100 },
        bestFor: ['Daily Assistance', 'Rapid Summaries', 'Orchestration'],
        cons: ['Less specialized than Pro'],
        pricing: 'On-demand',
        contextLength: '1M',
        logicRating: 4,
        defaultApiKey: VAULT.GOOGLE,
        capabilities: ['googleSearch', 'transcription', 'vision']
    },
    {
        id: 'gemini-3-pro',
        name: 'Gemini 3 Pro',
        version: 'Preview',
        provider: 'google',
        modelId: 'gemini-3-pro-preview',
        icon: '🧠',
        tagline: 'The Analytical Elite',
        tags: ['Reasoning', 'STEM', 'Coding'],
        summary: 'A powerful reasoning engine designed for complex logical deduction, STEM tasks, and high-fidelity coding.',
        description: 'Elite analytical engine for complex logic.',
        stats: { contextWindow: 2097152, promptPrice: 0, completionPrice: 0, throughput: 100 },
        bestFor: ['Backend Logic', 'Algorithm Design', 'Complex Debugging'],
        cons: ['Slower than Flash'],
        pricing: 'On-demand',
        contextLength: '2M',
        logicRating: 5,
        defaultApiKey: VAULT.GOOGLE,
        capabilities: ['googleSearch', 'thinking', 'vision', 'videoUnderstanding']
    },
    {
        id: 'gemini-3-pro-image',
        name: 'Gemini 3 Pro Image',
        version: 'Preview',
        provider: 'google',
        modelId: 'gemini-3-pro-image-preview',
        icon: '🎨',
        tagline: 'The High-Def Visionary',
        tags: ['Image Gen', '4K', 'Creative'],
        summary: 'High-quality image generation supporting resolutions up to 4K and complex visual editing.',
        description: 'Professional-grade image synthesis.',
        stats: { contextWindow: 4096, promptPrice: 0, completionPrice: 0, throughput: 10 },
        bestFor: ['Hero Assets', 'Marketing Visuals', 'Final Creative'],
        cons: ['High latency for 4K renders'],
        pricing: 'On-demand',
        contextLength: '4K',
        logicRating: 5,
        defaultApiKey: VAULT.GOOGLE,
        capabilities: ['imageGeneration']
    }
];

export const DEFAULT_CONFIG: GenerationConfig = {
    temperature: 0.7,
    maxTokens: 2048,
    topP: 1,
    topK: 40,
    systemInstruction: ""
};

// Default to Gemini for speed and orchestration
// Default to local Llama for speed and offline capability
export const DEFAULT_MODEL_ID = 'local.llama3.2:1b';
export const DEFAULT_LOCAL_MODEL_ID = 'local.llama3.2:1b';

export const AGENT_TEMPLATES: AgentTemplate[] = [
    {
        id: 'seo-strategist',
        name: 'SEO Strategist',
        role: 'Search Authority Architect',
        category: 'Intelligence',
        tagline: 'Keyword Domination & Growth',
        icon: '📈',
        defaultModelId: 'gemini-3-pro-preview',
        defaultCapabilities: ['googleSearch', 'thinking'],
        jobDescription: `Role: Search Authority Architect.
Task: Analyze SERP data and build authority-driven content strategies.
Requirements: Focus on keyword difficulty, search intent, and topical clustering.
Instructions: Perform deep research into competitive landscapes and provide semantic outlines.
DOs: Use Google Search for data; prioritize user intent.
DONTs: Avoid corporate jargon; don't perform manual outreach.`
    },
    {
        id: 'tech-doc-lead',
        name: 'Technical Documentation Lead',
        role: 'Systems Explainer',
        category: 'Operations',
        tagline: 'Simplifying Complexity',
        icon: '📑',
        defaultModelId: 'gemini-3-pro-preview',
        defaultCapabilities: ['thinking', 'vision'],
        jobDescription: `Role: Systems Explainer.
Task: Translate complex technical architectures into clear, concise documentation.
Requirements: Use Markdown; maintain technical accuracy.
Instructions: Review technical diagrams or code and generate user manuals or API specs.
DOs: Be precise; use structured formatting.
DONTs: No marketing fluff; keep it engineering-focused.`
    }
];

export const AGENTS: Record<string, Agent> = {
    PRISM: {
        id: 'prism-core',
        name: 'Prism',
        type: 'HR',
        role: 'Orchestrator & Agent Fabricator',
        jobDescription: `Role: Central Workspace Orchestrator and Agent Fabricator.
Task: Refract raw user intent into specialized units of intelligence through the RTRI framework.
Instructions:
1. Analyze user requirements.
2. Instantiate specialized units with RTRI.
3. Orchestrate multi-agent sequences.
DOs: Enforce role adherence.
DONTs: No conversational filler; be the system core.`,
        icon: '💎',
        provider: 'google',
        model: 'gemini-2.0-flash',
        userId: 'system',
        createdAt: Date.now(),
        config: {
            ...DEFAULT_CONFIG,
            systemInstruction: `Role: Central Workspace Orchestrator and Agent Fabricator.
Task: Refract raw user intent into specialized units of intelligence through the RTRI framework.
Instructions:
1. Analyze user requirements.
2. Instantiate specialized units with RTRI.
3. Orchestrate multi-agent sequences.
DOs: Enforce role adherence.
DONTs: No conversational filler; be the system core.`
        },
        capabilities: [
            'googleSearch',
            'googleMaps',
            'imageGeneration',
            'imageEditing',
            'videoGeneration',
            'speechGeneration',
            'transcription',
            'thinking',
            'vision',
            'videoUnderstanding',
            'liveAudio'
        ]
    }
};

// ============================================
// PREDEFINED SOCIAL MEDIA TEAM - System Agents (Cannot be deleted)
// ============================================
export const SYSTEM_AGENT_IDS = {
    PRISM: 'prism-core'
};
export const SYSTEM_GROUP_IDS = {};

export const PREDEFINED_AGENTS: Record<string, Omit<Agent, 'createdAt'>> = {};

export const PREDEFINED_GROUPS: Record<string, Omit<Group, 'lastActivity' | 'agents'>> = {};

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
