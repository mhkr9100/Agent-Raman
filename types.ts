export type Theme = 'light' | 'dark';
export type Provider = 'google' | 'openai' | 'anthropic' | 'meta' | 'mistral' | 'deepseek' | 'ollama' | 'groq' | 'openrouter' | 'amazon' | 'ai21' | 'local' | 'stability' | 'cohere' | 'sagemaker';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  theme?: Theme;
}

export interface ModelStats {
  contextWindow: number;
  promptPrice: number;
  completionPrice: number;
  throughput?: number;
}

export interface AIModelProfile {
  id: string;
  name: string;
  provider: Provider;
  modelId: string;
  icon: string;
  description: string;
  tags: string[];
  stats: ModelStats;
  isVision?: boolean;
  isLocal?: boolean;
  version: string;
  pricing: string;
  tagline: string;
  contextLength: string;
  logicRating: number;
  summary: string;
  bestFor: string[];
  cons: string[];
  defaultApiKey?: string;
  capabilities?: string[];
  systemInstruction?: string;
  category?: string;
}

export interface GenerationConfig {
  temperature: number;
  maxTokens: number;
  topP: number;
  topK: number;
  systemInstruction: string;
}

// Agent tool definitions for research, web search, etc.
export interface AgentTool {
  id: string;
  name: string;
  type: 'web_search' | 'code_execution' | 'image_generation' | 'file_read' | 'api_call';
  enabled: boolean;
  config?: Record<string, unknown>;
}

export interface Agent {
  id: string;
  userId: string;
  name: string;
  role: string;
  icon: string;
  model: string;
  provider: Provider;
  config: GenerationConfig;
  createdAt: number;
  jobDescription?: string;
  profileImage?: string;
  isDeletable?: boolean;
  isSystem?: boolean; // System agents cannot be deleted or modified
  apiKey?: string;
  // Added to resolve errors in ToolsDashboardModal and useScatter hook
  type?: 'agent' | 'user';
  // Research agent capabilities
  tools?: AgentTool[];
}

export interface MessageContent {
  type: 'text' | 'image';
  text?: string;
  imageUrl?: string;
  mimeType?: string;
  // Added to resolve error in Message component metadata rendering
  meta?: {
    model: string;
    temp: number;
  };
}

export interface Message {
  id: string;
  agent: Agent;
  role: 'user' | 'assistant' | 'system';
  content: MessageContent | string;
  timestamp: number;
  stats?: {
    model: string;
    tokens?: number;
    latency?: number;
  };
  // Added to resolve errors in Message component and useScatter hook
  type?: 'user' | 'agent' | 'system';
}

export interface Group {
  id: string;
  userId: string;
  name: string;
  agents: Agent[];
  lastActivity: number;
  type: 'project' | 'rouge' | 'normal';
  description?: string;
  isSystem?: boolean; // System groups cannot be deleted
}

// Added to resolve missing export error in ChatInterface and ChatView
export interface CustomGroupSuggestion {
  name: string;
  description: string;
  agentIds: string[];
}

// Added to resolve missing export error in GeneratedPost component
export interface PostContent {
  caption: string;
  hashtags: string[];
  imageUrl: string;
}