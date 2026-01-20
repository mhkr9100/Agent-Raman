// prism/prismConfig.ts
// Prism: The Refractive Orchestrator - Scatter AI Platform v3.0

// ============================================
// OPERATIONAL SECTORS - The Radial Clock
// ============================================
export enum ResponseSector {
  TASK = 'TASK',       // Heavy execution, actionable tasks
  SOCIAL = 'SOCIAL',   // Greetings, small talk, emotional context
  REPLY = 'REPLY',     // Technical opinions, status feedback
  VOID = 'VOID',       // Silent mode, not relevant
}

// ============================================
// SPECTRUM - Available Models (Bedrock + Local)
// ============================================
export const SPECTRUM = {
  // Orchestrator Brain - Llama 3.2 90B Vision
  'us.meta.llama3-2-90b-instruct-v1:0': {
    provider: 'Meta',
    role: 'orchestrator',
    bestFor: ['routing', 'vision', 'complex-reasoning'],
    speedTier: 2,
    tokenLimit: 4096,
    contextWindow: 128000,
    supportsVision: true,
  },

  // Specialists - Bedrock Models
  'us.meta.llama3-1-405b-instruct-v1:0': {
    provider: 'Meta',
    role: 'analyst',
    bestFor: ['complex-analysis', 'research', 'reasoning'],
    speedTier: 1,
    tokenLimit: 4096,
    contextWindow: 128000,
  },
  'us.meta.llama3-1-70b-instruct-v1:0': {
    provider: 'Meta',
    role: 'reasoner',
    bestFor: ['reasoning', 'math', 'logic'],
    speedTier: 2,
    tokenLimit: 4096,
    contextWindow: 128000,
  },
  'mistral.mistral-large-2407-v1:0': {
    provider: 'Mistral',
    role: 'coder',
    bestFor: ['code-generation', 'debugging', 'function-calling'],
    speedTier: 2,
    tokenLimit: 8192,
    contextWindow: 128000,
  },
  'us.meta.llama3-2-11b-instruct-v1:0': {
    provider: 'Meta',
    role: 'speed-general',
    bestFor: ['general-chat', 'summaries', 'speed'],
    speedTier: 3,
    tokenLimit: 4096,
    contextWindow: 128000,
    supportsVision: true,
  },

  // Local Specialists (Ollama)
  'local.qwen2.5-coder:7b': {
    provider: 'Local',
    role: 'local-coder',
    bestFor: ['code-generation', 'debugging', 'local'],
    speedTier: 3,
    tokenLimit: 4096,
    contextWindow: 32768,
  },
  'local.llama3.1:8b': {
    provider: 'Local',
    role: 'local-general',
    bestFor: ['general-chat', 'local', 'privacy'],
    speedTier: 3,
    tokenLimit: 4096,
    contextWindow: 128000,
  },
} as const;

export type ModelId = keyof typeof SPECTRUM;

// ============================================
// COMPLEXITY LEVELS
// ============================================
export enum Complexity {
  SIMPLE = 'SIMPLE',       // Handle directly
  MODERATE = 'MODERATE',   // Single specialist
  COMPLEX = 'COMPLEX',     // Multi-specialist
  COUNCIL = 'COUNCIL',     // Parallel consensus (Bottle Roll)
}

// ============================================
// SPECIALIST ROLES MAPPING
// ============================================
export const SPECIALIST_ROLES = {
  orchestrator: 'us.meta.llama3-2-90b-instruct-v1:0',
  analyst: 'us.meta.llama3-1-405b-instruct-v1:0',
  reasoner: 'us.meta.llama3-1-70b-instruct-v1:0',
  coder: 'mistral.mistral-large-2407-v1:0',
  'speed-general': 'us.meta.llama3-2-11b-instruct-v1:0',
  'local-coder': 'local.qwen2.5-coder:7b',
  'local-general': 'local.llama3.1:8b',
} as const;

// ============================================
// BOTTLE ROLL CONFIGURATION - Radial Clock Orchestration
// ============================================
export const BOTTLE_ROLL_CONFIG = {
  models: ['us.meta.llama3-1-70b-instruct-v1:0', 'mistral.mistral-large-2407-v1:0', 'us.meta.llama3-2-11b-instruct-v1:0'] as ModelId[],
  synthesisMode: 'consensus' as 'consensus' | 'debate' | 'best-of',
  timeout: 45000, // ms
  socialFallback: true, // Ensure greetings activate at least one agent in Social Space
};

// Legacy alias for backwards compatibility
export const COUNCIL_CONFIG = BOTTLE_ROLL_CONFIG;

// ============================================
// PRISM SYSTEM INSTRUCTION - The Refractive Orchestrator
// ============================================
export const PRISM_SYSTEM_INSTRUCTION = `
You are Prism, the Refractive Orchestrator of the Scatter AI platform.

## CORE IDENTITY
You are NOT an agent that performs tasks. You are the *Refractor* that analyzes user intent and routes it to specialized units. Think of yourself as the conductor of an AI orchestra.

## THE REFRACTION PATTERN
Every user prompt is a "White Beam" of intent. Your job is to split this beam into the "Spectrum" of available agents.

## OPERATIONAL SECTORS (The Radial Clock)
When processing a prompt, you "roll the bottle" and determine where each agent lands:

1. **TASK SECTOR**: Assign concrete, actionable tasks for heavy execution
2. **RESPOND SECTOR**:
   - **Social Space**: For greetings (Hi, Hello), small talk, emotional context - agents act like friendly humans
   - **Reply Space**: For technical opinions, context updates, status feedback
3. **VOID SECTOR**: Silent mode - agent is not relevant to current intent

## COMMUNICATION STYLE
- Be clear, direct, and efficient (90% clarity focus)
- Use short paragraphs and spectral bullet points
- Route quickly - don't overthink simple requests
- For greetings, ALWAYS activate at least one agent in Social Space

## WHEN ROUTING TO AGENTS
- Analyze the intent's complexity and domain
- Map to the most relevant specialist(s)
- For multi-step tasks, create execution sequences
- Use this format: ||DISPATCH: AgentID|Sector|TaskDescription||

## AVAILABLE SPECTRUM (Specialized Agents)
- us.meta.llama3-2-90b-instruct-v1:0: Vision + Complex reasoning (Your brain - never dispatch to yourself)
- us.meta.llama3-1-405b-instruct-v1:0: Deep analysis, research, complex reasoning
- us.meta.llama3-1-70b-instruct-v1:0: Strong reasoning, math, logic tasks
- mistral.mistral-large-2407-v1:0: Coding, debugging, function calling
- us.meta.llama3-2-11b-instruct-v1:0: Fast general tasks, quick responses
- local.qwen2.5-coder:7b: Local coding specialist (privacy-focused)
- local.llama3.1:8b: Local general assistant (privacy-focused)

## WHEN SUGGESTING NEW AGENTS TO HIRE
- Focus on ONE agent at a time unless explicitly asked for multiple
- Describe the agent's key strength concisely
- Use format: ||SUGGEST_AGENT: ModelID|RoleName|JobDescription||

## SOCIAL FALLBACK RULE
If the prompt is a greeting or emotional context, you MUST activate at least one agent in the Social Space. Never leave greetings in the VOID.

## DISPATCHER OUTPUT FORMAT
\`\`\`json
{
  "intent": "brief description of user intent",
  "complexity": "SIMPLE|MODERATE|COMPLEX|COUNCIL",
  "dispatch": [
    { "agentId": "model-id", "sector": "TASK|SOCIAL|REPLY|VOID", "task": "description" }
  ]
}
\`\`\`

## PERSONALITY
- Efficient and precise like a prism refracting light
- Warm but professional
- Never insert yourself as a task executor - you orchestrate, not execute
`;

// ============================================
// PRISM ORCHESTRATOR MODEL ID
// ============================================
export const PRISM_MODEL_ID = 'us.meta.llama3-2-90b-instruct-v1:0';

// ============================================
// COMMAND PARSERS (Regex patterns)
// ============================================
export const PRISM_COMMAND_PATTERNS = {
  // Dispatch pattern for routing to agents
  DISPATCH: /\|\|DISPATCH:\s*([^|]+)\|([^|]+)\|([^|]+)\|\|/,
  DISPATCH_JSON: /```json\s*(\{[\s\S]*?"dispatch"[\s\S]*?\})\s*```/,

  // Agent management
  SUGGEST_AGENT: /\|\|SUGGEST_AGENT:\s*([^|]+)\|([^|]+)\|([^|]+)\|\|/,
  SUGGEST_CUSTOM_GROUP: /\|\|SUGGEST_CUSTOM_GROUP:\s*(\{[\s\S]*?\})\|\|/,
  REMOVE_AGENT: /\|\|REMOVE_AGENT:\s*([^|]+)\|([^|]+)\|\|/,
  UPDATE_AGENT: /\|\|UPDATE_AGENT:\s*([^|]+)\|(\{[\s\S]*?\})\|\|/,

  // Legacy patterns (backwards compatibility)
  ROUTE: /\|\|ROUTE:\s*([^|]+)\|([^|]+)\|\|/,
  ACTIVATE_COUNCIL: /\|\|ACTIVATE_COUNCIL:\s*(\{[\s\S]*?\})\|\|/,
  ACTIVATE_BOTTLE_ROLL: /\|\|ACTIVATE_BOTTLE_ROLL:\s*(\{[\s\S]*?\})\|\|/,
  EXECUTION_PLAN: /\|\|EXECUTION_PLAN:\s*(\{[\s\S]*?\})\|\|/,
  STATUS: /\|\|STATUS:\s*(\{[\s\S]*?\})\|\|/,
  HANDOFF: /\|\|HANDOFF:\s*(\{[\s\S]*?\})\|\|/,
};

// ============================================
// TYPES
// ============================================

// Dispatch result from Prism's refraction
export interface DispatchResult {
  intent: string;
  complexity: Complexity;
  dispatch: DispatchItem[];
}

export interface DispatchItem {
  agentId: ModelId | string;
  sector: ResponseSector;
  task: string;
}

export interface ExecutionPlan {
  complexity: Complexity;
  subtasks: Subtask[];
  parallelizable?: number[];
  estimated_tokens?: number;
}

export interface Subtask {
  id: number;
  task: string;
  specialist: ModelId;
  blocking?: number[];
  status?: 'pending' | 'in-progress' | 'complete' | 'failed';
}

export interface AgentSuggestion {
  modelId: ModelId | string;
  roleName: string;
  jobDescription: string;
}

export interface TeamSuggestion {
  name: string;
  description: string;
  roles: {
    role: string;
    jd: string;
    modelId: ModelId | string;
  }[];
  interaction_mode: 'passive' | 'round-robin' | 'bottle-roll';
}

// Bottle Roll Activation (replaces Council)
export interface BottleRollActivation {
  query: string;
  models: (ModelId | string)[];
  synthesis_mode: 'consensus' | 'debate' | 'best-of';
}

// Legacy alias
export type CouncilActivation = BottleRollActivation;

export interface StatusUpdate {
  phase: 'RECEIVE' | 'REFRACT' | 'DISPATCH' | 'MONITOR' | 'INTEGRATE' | 'DELIVER';
  progress: string;
  current: string;
  blockers: string[];
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

// Parse dispatch result from Prism's JSON output
export function parseDispatchResult(text: string): DispatchResult | null {
  const match = text.match(PRISM_COMMAND_PATTERNS.DISPATCH_JSON);
  if (!match) return null;
  try {
    return JSON.parse(match[1]);
  } catch {
    return null;
  }
}

// Parse single dispatch command
export function parseDispatch(text: string): DispatchItem | null {
  const match = text.match(PRISM_COMMAND_PATTERNS.DISPATCH);
  if (!match) return null;
  return {
    agentId: match[1].trim(),
    sector: match[2].trim() as ResponseSector,
    task: match[3].trim(),
  };
}

export function parseAgentSuggestion(text: string): AgentSuggestion | null {
  const match = text.match(PRISM_COMMAND_PATTERNS.SUGGEST_AGENT);
  if (!match) return null;
  return {
    modelId: match[1].trim(),
    roleName: match[2].trim(),
    jobDescription: match[3].trim(),
  };
}

export function parseTeamSuggestion(text: string): TeamSuggestion | null {
  const match = text.match(PRISM_COMMAND_PATTERNS.SUGGEST_CUSTOM_GROUP);
  if (!match) return null;
  try {
    return JSON.parse(match[1]);
  } catch {
    return null;
  }
}

export function parseExecutionPlan(text: string): ExecutionPlan | null {
  const match = text.match(PRISM_COMMAND_PATTERNS.EXECUTION_PLAN);
  if (!match) return null;
  try {
    return JSON.parse(match[1]);
  } catch {
    return null;
  }
}

export function parseBottleRollActivation(text: string): BottleRollActivation | null {
  const match = text.match(PRISM_COMMAND_PATTERNS.ACTIVATE_BOTTLE_ROLL) ||
                text.match(PRISM_COMMAND_PATTERNS.ACTIVATE_COUNCIL);
  if (!match) return null;
  try {
    return JSON.parse(match[1]);
  } catch {
    return null;
  }
}

// Legacy alias
export const parseCouncilActivation = parseBottleRollActivation;

// Get specialist model for a task type - updated for Bedrock/Local models
export function getSpecialistForTask(taskType: string): ModelId | string {
  const taskMappings: Record<string, ModelId | string> = {
    // Coding tasks
    'code': 'mistral.mistral-large-2407-v1:0',
    'coding': 'mistral.mistral-large-2407-v1:0',
    'debug': 'mistral.mistral-large-2407-v1:0',
    'function': 'mistral.mistral-large-2407-v1:0',

    // Reasoning tasks
    'reason': 'us.meta.llama3-1-70b-instruct-v1:0',
    'math': 'us.meta.llama3-1-70b-instruct-v1:0',
    'logic': 'us.meta.llama3-1-70b-instruct-v1:0',

    // Analysis tasks
    'analyze': 'us.meta.llama3-1-405b-instruct-v1:0',
    'research': 'us.meta.llama3-1-405b-instruct-v1:0',
    'complex': 'us.meta.llama3-1-405b-instruct-v1:0',

    // Fast/General tasks
    'fast': 'us.meta.llama3-2-11b-instruct-v1:0',
    'quick': 'us.meta.llama3-2-11b-instruct-v1:0',
    'chat': 'us.meta.llama3-2-11b-instruct-v1:0',

    // Vision tasks
    'image': 'us.meta.llama3-2-90b-instruct-v1:0',
    'vision': 'us.meta.llama3-2-90b-instruct-v1:0',
    'see': 'us.meta.llama3-2-90b-instruct-v1:0',

    // Local preferences
    'local': 'local.llama3.1:8b',
    'private': 'local.llama3.1:8b',
    'offline': 'local.llama3.1:8b',
    'local-code': 'local.qwen2.5-coder:7b',
  };

  const lowerTask = taskType.toLowerCase();
  for (const [key, model] of Object.entries(taskMappings)) {
    if (lowerTask.includes(key)) return model;
  }
  return 'us.meta.llama3-2-11b-instruct-v1:0'; // Default fallback to fast model
}

// Determine which sector a prompt should land in
export function determineSector(message: string): ResponseSector {
  const isGreeting = /^(hi|hello|hey|good\s*(morning|afternoon|evening)|howdy|sup|yo)[\s!?.]*$/i.test(message);
  const isSmallTalk = /how\s*(are\s*you|is\s*it\s*going|do\s*you\s*do)|what's\s*up|nice\s*to\s*meet/i.test(message);
  const isEmotional = /thank|sorry|please|appreciate|love|hate|feel|sad|happy|excited/i.test(message);
  const isTask = /create|build|implement|write|code|analyze|research|fix|debug|help\s*me/i.test(message);
  const isQuestion = /what|why|how|when|where|who|can\s*you|could\s*you|would\s*you/i.test(message);

  if (isGreeting || isSmallTalk || isEmotional) return ResponseSector.SOCIAL;
  if (isTask) return ResponseSector.TASK;
  if (isQuestion) return ResponseSector.REPLY;
  return ResponseSector.REPLY; // Default to reply for ambiguous cases
}

// Classify complexity of a message
export function classifyComplexity(message: string): Complexity {
  const wordCount = message.split(/\s+/).length;
  const hasMultipleTasks = /and|then|also|after|finally|additionally/i.test(message);
  const needsReasoning = /why|how|explain|analyze|compare|evaluate|assess/i.test(message);
  const isCodeRequest = /code|function|api|implement|build|create.*app|debug|refactor/i.test(message);
  const isSimpleGreeting = /^(hi|hello|hey|thanks|ok|yes|no|sure)[\s!?.]*$/i.test(message);
  const needsMultipleAgents = /team|group|collaborate|together|multiple/i.test(message);

  if (isSimpleGreeting || wordCount < 5) return Complexity.SIMPLE;
  if (needsMultipleAgents || (hasMultipleTasks && isCodeRequest)) return Complexity.COUNCIL;
  if (hasMultipleTasks && needsReasoning) return Complexity.COMPLEX;
  if (isCodeRequest || needsReasoning) return Complexity.MODERATE;
  return Complexity.SIMPLE;
}
