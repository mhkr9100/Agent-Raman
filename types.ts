export type Theme = 'light' | 'dark';
export type Provider = 'google' | 'openai' | 'anthropic' | 'meta' | 'mistral' | 'deepseek' | 'ollama' | 'groq' | 'openrouter' | 'amazon' | 'ai21' | 'local' | 'stability' | 'cohere' | 'sagemaker';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  theme?: Theme;
}

export type AgentCapability =
  | 'googleSearch'
  | 'googleMaps'
  | 'imageGeneration'
  | 'imageEditing'
  | 'videoGeneration'
  | 'speechGeneration'
  | 'transcription'
  | 'thinking'
  | 'vision'
  | 'videoUnderstanding'
  | 'liveAudio';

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

// Tool types that Prism can inject into agents
export type ToolType =
  | 'api_call'
  | 'google_search'
  | 'google_maps'
  | 'asset_generation'
  | 'web_search'
  | 'url_fetch'
  | 'code_execution'
  | 'vision'
  | 'calculator'
  | 'json_parser'
  | 'weather'
  | 'news'
  | 'image_generation'
  | 'file_read';

// Agent tool definitions - Powers that Prism grants to agents
export interface AgentTool {
  id: string;
  name: string;
  type: ToolType;
  enabled: boolean;
  config?: Record<string, unknown>;
  icon?: string;
  color?: string;
}

export interface ToolCall {
  id: string;
  name: string;
  args: any;
  safetyType?: 'READ_ONLY' | 'ACTION';
}

export interface GroundingChunk {
  web?: { uri?: string; title?: string };
  maps?: { uri?: string; title?: string };
}

export interface Agent {
  id: string;
  userId: string;
  name: string;
  role: string;
  icon: string;
  model: string;
  provider: Provider;
  config: GenerationConfig & {
    thinkingBudget?: number;
    aspectRatio?: '1:1' | '2:3' | '3:2' | '3:4' | '4:3' | '9:16' | '16:9' | '21:9';
    imageSize?: '1K' | '2K' | '4K';
    voiceName?: string;
    videoResolution?: '720p' | '1080p';
  };
  createdAt: number;
  jobDescription: string;
  profileImage?: string;
  isDeletable?: boolean;
  isPM?: boolean;
  isSystem?: boolean;
  apiKey?: string;
  type: 'agent' | 'user' | 'HR';
  capabilities?: AgentCapability[];
  tools?: AgentTool[];
  systemInstruction?: string;
}

export interface MessageContent {
  type: 'text' | 'image' | 'video' | 'audio';
  text?: string;
  imageUrl?: string;
  videoUrl?: string;
  audioUrl?: string;
  mimeType?: string;
  meta?: {
    model: string;
    temp: number;
  };
  responseMode?: 'CHAT' | 'SOLUTION' | 'TASK' | 'VOID' | 'TASK_PROPOSAL';
  groundingChunks?: GroundingChunk[];
  toolCall?: ToolCall;
  isExecuting?: boolean;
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
    inputTokens?: number;
    outputTokens?: number;
  };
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
  isSystem?: boolean;
}

export interface CustomGroupSuggestion {
  name: string;
  description: string;
  agentIds: string[];
}

export interface PostContent {
  caption: string;
  hashtags: string[];
  imageUrl: string;
}

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';
export type TaskRecurrence = 'none' | 'daily' | 'weekly' | 'monthly';

export interface GlobalTask {
  id: string;
  userId: string;
  title: string;
  description?: string;
  agentId?: string;
  groupId?: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: number;
  recurrence: TaskRecurrence;
  createdAt: number;
  updatedAt: number;
  completedAt?: number;
  tags?: string[];
}

export type RouterState = 'query' | 'solution' | 'task';

export interface RefractionWeight {
  agentId: string;
  weight: number;
  domains: string[];
  inTaskSector: boolean;
}

export interface TaskProposal {
  id: string;
  agentId: string;
  agentName: string;
  toolType: ToolType;
  toolName: string;
  description: string;
  arguments: Record<string, unknown>;
  status: 'pending' | 'approved' | 'rejected' | 'executed';
  createdAt: number;
  approvedAt?: number;
  executedAt?: number;
  result?: string;
}

export interface ContextSnapshot {
  id: string;
  chatId: string;
  name: string;
  description?: string;
  messages: Message[];
  tokenCount: number;
  createdAt: number;
  restoredAt?: number;
}

export interface PrismState {
  version: string;
  routerState: RouterState;
  activeAgents: string[];
  refractionWeights: RefractionWeight[];
  pendingProposals: TaskProposal[];
  lastRefraction: number;
}

export interface AgentResume {
  id: string;
  role: string;
  task: string;
  requirements: string[];
  instructions: string[];
  dos: string[];
  donts: string[];
  missionStrategy: string;
  deploymentReady: boolean;
}

export interface Task {
  id: string;
  agentId: string;
  description: string;
  primaryObjective?: string;
  status: 'scheduled' | 'processing' | 'done' | 'failed';
  scheduledTime: number;
  startTime?: number;
  completedTime?: number;
  result?: string;
  createdAt: number;
  recurring?: boolean;
}

export interface AgentTemplate {
  id: string;
  name: string;
  role: string;
  category: string;
  tagline: string;
  icon: string;
  defaultModelId: string;
  defaultCapabilities: AgentCapability[];
  jobDescription: string;
}

export interface ChatInterval {
  id: string;
  targetId: string;
  name: string;
  messages: Message[];
  createdAt: number;
}