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

// Tool types that Prism can inject into agents
export type ToolType =
  | 'web_search'       // Search the web for information
  | 'url_fetch'        // Fetch and parse web pages
  | 'code_execution'   // Execute code snippets
  | 'vision'           // Analyze images
  | 'calculator'       // Mathematical computations
  | 'json_parser'      // Parse and analyze JSON/data
  | 'weather'          // Weather information
  | 'news'             // News aggregation
  | 'image_generation' // Generate images
  | 'file_read'        // Read files
  | 'api_call';        // Make API calls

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
  type: 'agent' | 'user' | 'HR';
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
  // Added to resolve errors in Message component and useScatter hook
  responseMode?: 'CHAT' | 'SOLUTION' | 'TASK' | 'VOID';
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

// Global Tasks - Scheduled agent directives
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

// ============================================
// ORCHESTRA v3.5 - Semantic Tri-State Router
// ============================================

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

// Chat Interval Feature (Time Travel)
export interface ChatInterval {
  id: string;
  targetId: string; // The Agent ID or Group ID this archive belongs to
  name: string;     // User defined label e.g., "Market Research Phase 1"
  messages: Message[]; // The full context array
  createdAt: number;
}