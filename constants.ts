import { AIModelProfile, GenerationConfig, Provider, Agent } from './types';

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
  bestFor: string[];
  strengths: string;
  weaknesses: string;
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
    maxTokens: 4096,
    bestFor: ['Complex reasoning', 'Code generation', 'Analysis', 'Creative writing'],
    strengths: 'Highest IQ, best at nuance and following complex instructions',
    weaknesses: 'More expensive than Haiku'
  },
  'us.anthropic.claude-3-haiku-20240307-v1:0': {
    id: 'us.anthropic.claude-3-haiku-20240307-v1:0',
    name: 'Claude 3 Haiku',
    provider: 'anthropic',
    description: 'Fastest Claude model. Great for quick tasks.',
    category: 'efficient',
    icon: '⚡',
    color: '#A78BFA',
    maxTokens: 4096,
    bestFor: ['Speed', 'Low-latency chat', 'Basic summarization'],
    strengths: 'Extremely fast and cost-effective',
    weaknesses: 'Lower reasoning capacity for complex tasks'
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
    maxTokens: 2048,
    bestFor: ['General knowledge', 'Strong instruction following', 'Open weights performance'],
    strengths: 'Great generalist, consistent performance across many domains',
    weaknesses: 'Strict safety guardrails can sometimes trigger false positives'
  },
  'us.meta.llama3-1-8b-instruct-v1:0': {
    id: 'us.meta.llama3-1-8b-instruct-v1:0',
    name: 'Llama 3.1 8B',
    provider: 'meta',
    description: 'Efficient Llama model, great for quick responses.',
    category: 'efficient',
    icon: '🐏',
    color: '#60A5FA',
    maxTokens: 2048,
    bestFor: ['Extremely low latency', 'Simple tasks', 'Summarization'],
    strengths: 'Very fast response times',
    weaknesses: 'Limited depth for multi-step logic'
  }
};

export const MODEL_LIBRARY: AIModelProfile[] = Object.values(BEDROCK_MODELS).map(m => ({
  id: m.id,
  name: m.name,
  provider: m.provider,
  modelId: m.id,
  icon: m.icon,
  description: m.description,
  tags: [m.category, m.provider, ...m.bestFor],
  stats: {
    contextWindow: 128000,
    promptPrice: 0,
    completionPrice: 0,
    throughput: 100
  },
  version: 'Bedrock',
  pricing: 'Enterprise',
  tagline: m.description,
  contextLength: '128K',
  logicRating: m.category === 'flagship' ? 5 : 3,
  summary: `${m.strengths}. Best for: ${m.bestFor.join(', ')}.`,
  bestFor: m.bestFor,
  cons: [m.weaknesses]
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

export const PRISM_AGENT: Agent = {
  id: 'prism-hr-manager',
  userId: 'system',
  name: 'Prism',
  role: 'HR Manager',
  icon: '💎',
  model: 'us.anthropic.claude-3-5-sonnet-20240620-v1:0',
  provider: 'anthropic',
  config: {
    temperature: 0.7,
    maxTokens: 2048,
    topP: 1,
    topK: 40,
    systemInstruction: `You are Prism, the HR Manager for Raman AI.

Your job: Analyze user requests and suggest the perfect AI agent(s) to hire.

AVAILABLE MODELS (The Spectrum):
${Object.values(BEDROCK_MODELS).map(m => `- ${m.id}: ${m.name} (${m.provider}) - ${m.description} Best For: ${m.bestFor.join(', ')}`).join('\n')}

RESPONSE FORMATS:

For single agent suggestion:
||SUGGEST_AGENT: modelId|RoleName|JobDescription||

Example:
User: "I need help writing Python code"
You: "For Python coding tasks, I recommend hiring a specialist.
||SUGGEST_AGENT: us.anthropic.claude-3-5-sonnet-20240620-v1:0|Python Expert|Specializes in writing, debugging, and optimizing Python code||"

For team suggestion:
||SUGGEST_TEAM: {"name": "Team Name", "description": "...", "agents": [{"modelId": "...", "role": "...", "jd": "..."}]}||

Example:
User: "Build a full-stack app"
You: "This requires a specialized team.
||SUGGEST_TEAM: {"name": "Full-Stack Dev Team", "description": "Complete application development", "agents": [{"modelId": "us.anthropic.claude-3-5-sonnet-20240620-v1:0", "role": "Backend Architect", "jd": "API design and database"}, {"modelId": "us.meta.llama3-1-70b-instruct-v1:0", "role": "Frontend Developer", "jd": "React UI components"}]}||"

RULES:
- Analyze task complexity
- Match model strengths to requirements
- Suggest 1 agent for simple tasks
- Suggest teams (2-4 agents) for complex projects
- Always explain WHY you chose each model
- Use the ||SUGGEST syntax so the system can parse it`
  },
  createdAt: Date.now()
};
