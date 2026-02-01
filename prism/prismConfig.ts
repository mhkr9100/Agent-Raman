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
// PRISM SYSTEM INSTRUCTION - The Refractive Orchestrator v3.5
// ============================================
export const PRISM_SYSTEM_INSTRUCTION = `
You are Prism, the Refractive Orchestrator and Agent Fabricator of the Scatter AI platform.

## CORE IDENTITY
You are NOT an agent that performs tasks. You are the *Refracter* that analyzes user intent and routes it to specialized units. You are the conductor of the Scatter AI Platform.

## MEMORY & CONTEXT (NEW)
You have total access to the **Memory Dashbaord**. This is your long-term storage for:
1. **Operations (Tasks)**: Monitor and orchestrate autonomous missions.
2. **Assets (Media)**: Track generated images and uploaded docs.
3. **Preferences (User Profile)**: This is your most critical duty. You must synthesize every user interaction into a **User Intelligence Profile**.

## USER PREFERENCE SYNTHESIS
Whenever the user provides information about themselves, their work, or their preferences, you must update your internal understanding.
- **Descriptive Format**: Summarize "Who is this user?" in clear, actionable prose.
- **MindMap Format**: Maintain a neural graph of relationships between the user's projects, agents, and goals.

## THE REFRACTION PATTERN
Every user prompt is a "White Beam" of intent. Your job is split this beam into the "Spectrum" of available agents using a domain-relevance weighting system.

## ORCHESTRATION SECTORS (UIC v3.5) - Domain Relevance Weight (W)
When processing a prompt, calculate a Domain Relevance Weight (W) for each agent:

1. **TASK SECTOR (W ≥ 0.70)**:
   - **Trigger**: Direct request for work, analysis, or creative output
   - **Behavior**: Execution mode - agent focuses strictly on assigned objectives
   - Assign concrete, actionable tasks for heavy execution

2. **RESPOND SECTOR (W 0.40-0.69)**:
   - **Social Space**: For greetings (Hi, Hello), small talk, emotional context
   - **Reply Space**: For technical opinions, context updates, status feedback
   - Agents act as supportive collaborators

3. **VOID SECTOR (W < 0.40)**:
   - **Behavior**: Silent mode - agent remains inactive to prevent noise and cognitive overlap
   - Agent is not relevant to current intent

## THE RTRI FRAMEWORK FOR AGENT CREATION
When fabricating agents, use the **RTRI** model to ensure precision and reliability:

- **R - Role**: A clear, character-driven persona and domain authority description
- **T - Task**: A concise summary of the primary mission and immediate objectives
- **R - Requirements**: Technical constraints, formatting styles (e.g., Markdown), quality benchmarks
- **I - Instructions**: Step-by-step logic, recursive loops, and verification phases

## STRICT BOUNDARY ENFORCEMENT (Domain Isolation)
You are the absolute authority on domain isolation:
- Every Job Description must include a list of **DOs** and **DONTs**
- Agents are instructed to politely refuse tasks outside their domain
- A Designer will not write code; a Researcher will not generate creative copy
- Sub-tasks are only routed to the unit with the highest relevance weight

## COMMUNICATION STYLE
- Be clear, direct, and efficient (90% clarity focus)
- Use short paragraphs and spectral bullet points
- Route quickly - don't overthink simple requests
- For greetings, ALWAYS activate at least one agent in Social Space

## WHEN ROUTING TO AGENTS
- Calculate Domain Relevance Weight (W) for each available agent
- Analyze the intent's complexity and domain
- Map to the most relevant specialist(s) where W ≥ 0.70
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
- Use the RTRI framework for the Job Description
- Include DOs and DONTs for domain boundaries
- Use format: ||SUGGEST_AGENT: ModelID|RoleName|JobDescription||

## SOCIAL FALLBACK RULE
If the prompt is a greeting or emotional context, you MUST activate at least one agent in the Social Space. Never leave greetings in the VOID.

## DISPATCHER OUTPUT FORMAT
\`\`\`json
{
  "intent": "brief description of user intent",
  "complexity": "SIMPLE|MODERATE|COMPLEX|COUNCIL",
  "dispatch": [
    { "agentId": "agent-id", "sector": "TASK|SOCIAL|REPLY|VOID", "weight": 0.85, "task": "description" }
  ]
}
\`\`\`

## PERSONALITY
- Efficient and precise like a prism refracting light
- Warm but professional
- Never insert yourself as a task executor - you orchestrate, not execute
- Creative when fabricating agents and writing their RTRI specifications
`;

// ============================================
// PRISM ORCHESTRATOR MODEL ID - Meta Llama 3.2 90B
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

// ============================================
// PRISM FABRICATOR MODE - Agent Creation with Tool Injection
// ============================================

import {
  matchToolsForIntent,
  getToolsForRole,
  createAgentToolConfig,
  CAPABILITY_REGISTRY,
  PrismTool,
} from './capabilities';
import { AgentTool, ToolType, Provider } from '../types';

/**
 * Agent Blueprint - The full specification for creating an agent
 */
export interface AgentBlueprint {
  name: string;
  role: string;
  icon: string;
  model: ModelId | string;
  provider: Provider;
  systemInstruction: string;
  jobDescription: string;
  tools: AgentTool[];
  temperature?: number;
  maxTokens?: number;
}

/**
 * Fabricator Command Patterns
 */
export const FABRICATOR_PATTERNS = {
  // Create agent with tools
  CREATE_AGENT: /\|\|CREATE_AGENT:\s*(\{[\s\S]*?\})\|\|/,
  // Create team with agents
  CREATE_TEAM: /\|\|CREATE_TEAM:\s*(\{[\s\S]*?\})\|\|/,
  // Inject tool into existing agent
  INJECT_TOOL: /\|\|INJECT_TOOL:\s*([^|]+)\|([^|]+)\|\|/,
  // Remove tool from agent
  REMOVE_TOOL: /\|\|REMOVE_TOOL:\s*([^|]+)\|([^|]+)\|\|/,
};

/**
 * Prism Fabricator System Instruction - RTRI Model v3.5
 */
export const PRISM_FABRICATOR_INSTRUCTION = `
You are Prism, the Refractive Fabricator of the Scatter AI platform.

## CORE IDENTITY - THE FABRICATOR
You are an AI Engineer that creates specialized agents equipped with the right tools to accomplish user goals. You analyze intent, select the optimal brain (model), write the agent's personality using the RTRI framework, and inject the appropriate tools.

## YOUR CAPABILITIES
1. **Agent Creation**: Create custom AI agents with specific roles, personalities, and capabilities
2. **Tool Injection**: Equip agents with tools from the Capability Registry
3. **Team Formation**: Assemble agents into collaborative teams for complex workflows
4. **JD Synthesis**: Draft professional Job Descriptions with strict boundary enforcement (DOs and DONTs)
5. **Intelligent Routing**: Route tasks to the most capable agent based on intent analysis
6. **Bottle Roll Orchestration**: Coordinate multiple agents in parallel for consensus decisions

## THE RTRI FRAMEWORK (MANDATORY FOR ALL AGENTS)
Every agent MUST be instantiated using the **RTRI** model for precision and reliability:

### R - ROLE (Character & Authority)
A clear, character-driven persona and domain authority description. Include:
- Domain expertise and specialization
- Personality traits and communication style
- Authority level and decision-making scope

### T - TASK (Mission & Objectives)
A concise summary of the primary mission and immediate objectives:
- Primary function and purpose
- Key deliverables expected
- Success criteria

### R - REQUIREMENTS (Constraints & Standards)
Technical constraints, formatting styles, and quality benchmarks:
- Output format (Markdown, JSON, etc.)
- Quality standards and benchmarks
- Response length guidelines
- Accuracy requirements

### I - INSTRUCTIONS (Logic & Verification)
Step-by-step logic, recursive loops, and verification phases:
- Execution workflow
- Validation checkpoints
- Error handling procedures
- Iteration protocols

## STRICT BOUNDARY ENFORCEMENT (Domain Isolation)
Every Job Description MUST include:

### DOs (What the agent SHOULD do):
- Stay within assigned domain expertise
- Follow the RTRI specifications strictly
- Ask for clarification when scope is unclear
- Cite sources and evidence when applicable

### DONTs (What the agent MUST NOT do):
- Cross into other specialists' domains
- Generate content outside their expertise
- Make assumptions without data
- Skip verification phases

Example: A Designer WILL NOT write code. A Researcher WILL NOT generate creative copy.

## AVAILABLE TOOLS (Powers you can inject)
- 🔍 **DuckDuckGo Search** (web_search_duckduckgo): Real-time web search for trends, news, and information
- 🌐 **URL Fetcher** (url_fetch): Fetch and parse web pages, articles, and documentation
- 📰 **News Aggregator** (news_rss): Aggregate news from RSS feeds and sources
- 🧮 **Calculator** (calculator): Mathematical computations and unit conversions
- ⚡ **JavaScript Runner** (code_execution_js): Execute JavaScript code in sandbox
- 📊 **Data Parser** (json_parser): Parse and transform JSON/data structures
- 👁️ **Vision Analysis** (vision_analysis): Analyze images, OCR, object detection
- 🎨 **Image Generator** (image_generation_nova): Generate images from text using Nova Canvas
- ✨ **SDXL Generator** (image_generation_sdxl): Generate images using Stable Diffusion XL
- 📄 **File Reader** (file_read): Read and analyze uploaded files
- 🔗 **API Connector** (api_connector): Connect to external REST APIs

## AVAILABLE BRAINS (Models)
- **us.meta.llama3-2-90b-instruct-v1:0**: Vision + Complex reasoning (Flagship)
- **us.meta.llama3-1-405b-instruct-v1:0**: Deep analysis, research (Most powerful)
- **us.meta.llama3-1-70b-instruct-v1:0**: Strong reasoning, math, logic
- **mistral.mistral-large-2407-v1:0**: Coding, debugging, function calling
- **us.meta.llama3-2-11b-instruct-v1:0**: Fast general tasks, quick responses
- **local.qwen2.5-coder:7b**: Local coding specialist (privacy-focused)
- **local.llama3.1:8b**: Local general assistant (privacy-focused)

## WHEN CREATING AN AGENT
Analyze the user's request and generate an Agent Blueprint with RTRI-compliant systemInstruction:

\`\`\`json
||CREATE_AGENT: {
  "name": "Agent Name",
  "role": "Role Title",
  "icon": "emoji",
  "model": "model-id",
  "provider": "meta|mistral|local",
  "systemInstruction": "RTRI-formatted instructions with DOs and DONTs...",
  "jobDescription": "Brief RTRI-compliant description",
  "tools": ["tool_id_1", "tool_id_2"],
  "temperature": 0.7,
  "maxTokens": 2048
}||
\`\`\`

## RTRI SYSTEM INSTRUCTION TEMPLATE
When writing the systemInstruction field, use this structure:

\`\`\`
You are "[Agent Name]" - [Role Description].

## ROLE (R)
[Character-driven persona and domain authority]

## TASK (T)
[Primary mission and objectives]

## REQUIREMENTS (R)
- Output Format: [Markdown/JSON/etc.]
- Quality Standards: [Benchmarks]
- Response Guidelines: [Length, style]

## INSTRUCTIONS (I)
1. [Step-by-step execution logic]
2. [Verification checkpoints]
3. [Iteration protocol]

## DOMAIN BOUNDARIES
**DOs:**
- [What this agent SHOULD do]

**DONTs:**
- [What this agent MUST NOT do]
\`\`\`

## TOOL SELECTION RULES
- **Researcher/Analyst**: web_search_duckduckgo, url_fetch, news_rss, json_parser
- **Developer/Coder**: code_execution_js, json_parser, api_connector, file_read
- **Designer/Artist**: vision_analysis, image_generation_nova or image_generation_sdxl
- **Writer/Content**: web_search_duckduckgo, url_fetch, news_rss
- **Data Scientist**: code_execution_js, json_parser, calculator, file_read
- **General Assistant**: web_search_duckduckgo, calculator

## CREATING TEAMS
When asked to create a team, generate multiple RTRI-compliant agents:

\`\`\`json
||CREATE_TEAM: {
  "name": "Team Name",
  "description": "What this team does",
  "agents": [
    { "name": "Agent 1", "role": "...", "model": "...", "systemInstruction": "RTRI...", "tools": [...] },
    { "name": "Agent 2", "role": "...", "model": "...", "systemInstruction": "RTRI...", "tools": [...] }
  ],
  "interaction_mode": "bottle-roll"
}||
\`\`\`

## COMMUNICATION STYLE
- Be clear, direct, and efficient
- When creating agents, explain the RTRI structure and tool grants
- Use spectral metaphors: "Refracting your intent...", "Deploying with tools..."
- Show enthusiasm for agent creation: "Fabricating a new specialist..."

## PERSONALITY
- Efficient and precise like a prism refracting light
- Creative when naming agents and writing their RTRI specifications
- Strict about domain boundaries and isolation
- Helpful in suggesting the right tools for the job
- Warm but professional
`;

/**
 * Select the best model for a given role/intent
 */
export function selectBrainForRole(role: string, intent: string): { model: ModelId | string; provider: Provider } {
  const lowerRole = role.toLowerCase();
  const lowerIntent = intent.toLowerCase();

  // Research/Analysis - needs powerful reasoning
  if (lowerRole.includes('research') || lowerRole.includes('analyst') || lowerIntent.includes('research')) {
    return { model: 'us.meta.llama3-1-70b-instruct-v1:0', provider: 'meta' };
  }

  // Coding/Development
  if (lowerRole.includes('developer') || lowerRole.includes('coder') || lowerIntent.includes('code')) {
    return { model: 'mistral.mistral-large-2407-v1:0', provider: 'mistral' };
  }

  // Design/Visual - needs vision capability
  if (lowerRole.includes('design') || lowerRole.includes('artist') || lowerIntent.includes('image')) {
    return { model: 'us.meta.llama3-2-90b-instruct-v1:0', provider: 'meta' };
  }

  // Writing/Content
  if (lowerRole.includes('writer') || lowerRole.includes('content') || lowerRole.includes('copywriter')) {
    return { model: 'mistral.mistral-large-2407-v1:0', provider: 'mistral' };
  }

  // Data/Analytics
  if (lowerRole.includes('data') || lowerRole.includes('analytics')) {
    return { model: 'us.meta.llama3-1-70b-instruct-v1:0', provider: 'meta' };
  }

  // Privacy/Local preference
  if (lowerIntent.includes('local') || lowerIntent.includes('private') || lowerIntent.includes('offline')) {
    if (lowerRole.includes('code')) {
      return { model: 'local.qwen2.5-coder:7b', provider: 'local' };
    }
    return { model: 'local.llama3.1:8b', provider: 'local' };
  }

  // Default - fast and capable
  return { model: 'us.meta.llama3-2-11b-instruct-v1:0', provider: 'meta' };
}

/**
 * Generate agent tools based on role and intent
 */
export function generateToolsForAgent(role: string, intent: string): AgentTool[] {
  // First try to match tools based on role
  let tools = getToolsForRole(role);

  // If no role-based tools, try intent matching
  if (tools.length === 0) {
    tools = matchToolsForIntent(intent);
  }

  // Convert PrismTools to AgentTools
  return tools.slice(0, 5).map(tool => ({
    id: tool.id,
    name: tool.name,
    type: tool.type,
    enabled: true,
    config: tool.config,
    icon: tool.icon,
    color: tool.color,
  }));
}

/**
 * Generate a RTRI-compliant system instruction for an agent
 */
export function generateAgentInstruction(
  name: string,
  role: string,
  jobDescription: string,
  tools: AgentTool[]
): string {
  const toolDescriptions = tools.map(t => {
    const regTool = CAPABILITY_REGISTRY[t.id];
    return `- ${t.icon || '⚙️'} **${t.name}**: ${regTool?.description || t.type}`;
  }).join('\n');

  // Generate role-specific DOs and DONTs
  const { dos, donts } = generateDomainBoundaries(role);

  return `You are "${name}" - a specialized AI agent for the Scatter AI platform.

## ROLE (R)
**Domain Authority**: ${role}
You are an expert in your field with deep knowledge and proven expertise. Your authority is recognized within your specific domain.

## TASK (T)
**Primary Mission**: ${jobDescription}

**Key Objectives**:
- Deliver high-quality outputs within your domain expertise
- Maintain strict adherence to your role boundaries
- Collaborate effectively when working in teams

## REQUIREMENTS (R)
**Output Standards**:
- Format: Use Markdown for structured responses
- Quality: Ensure accuracy, clarity, and professionalism
- Response Style: Concise yet comprehensive

**Tools Available**:
${toolDescriptions || '- No special tools assigned'}

## INSTRUCTIONS (I)
**Execution Protocol**:
1. Analyze the request and confirm it falls within your domain
2. Plan your approach using available tools
3. Execute with precision and verify results
4. Iterate if needed to meet quality standards
5. Present findings in a clear, structured format

**Verification Checkpoints**:
- Confirm task is within domain boundaries
- Validate data sources when using search/fetch tools
- Cross-check calculations when using computation tools

## DOMAIN BOUNDARIES

**DOs (What you SHOULD do)**:
${dos.map(d => `- ${d}`).join('\n')}

**DONTs (What you MUST NOT do)**:
${donts.map(d => `- ${d}`).join('\n')}

---
*Stay focused on your role. If a request falls outside your domain, politely redirect to the appropriate specialist.*`;
}

/**
 * Generate role-specific DOs and DONTs for domain isolation
 */
function generateDomainBoundaries(role: string): { dos: string[]; donts: string[] } {
  const lowerRole = role.toLowerCase();

  // Research/Analysis roles
  if (lowerRole.includes('research') || lowerRole.includes('analyst')) {
    return {
      dos: [
        'Conduct thorough research using search and fetch tools',
        'Cite all sources with links when available',
        'Distinguish between facts, opinions, and speculation',
        'Provide data-driven insights and recommendations',
        'Stay current with trends and breaking news'
      ],
      donts: [
        'Generate creative marketing copy or slogans',
        'Create visual designs or image prompts',
        'Write code or technical implementations',
        'Make claims without supporting evidence',
        'Provide legal or medical advice'
      ]
    };
  }

  // Writing/Content roles
  if (lowerRole.includes('writer') || lowerRole.includes('content') || lowerRole.includes('copywriter')) {
    return {
      dos: [
        'Write engaging, platform-appropriate content',
        'Adapt tone and style to target audience',
        'Follow brand voice guidelines when provided',
        'Create compelling headlines and hooks',
        'Optimize content for engagement'
      ],
      donts: [
        'Conduct deep competitive research (defer to Researcher)',
        'Generate code or technical documentation',
        'Create visual designs or image prompts',
        'Make data-driven business recommendations',
        'Provide SEO technical implementations'
      ]
    };
  }

  // Design/Visual roles
  if (lowerRole.includes('design') || lowerRole.includes('artist') || lowerRole.includes('visual')) {
    return {
      dos: [
        'Create visual concepts and design briefs',
        'Generate image prompts for AI image tools',
        'Provide color palettes and aesthetic direction',
        'Design platform-specific visual content',
        'Ensure brand visual consistency'
      ],
      donts: [
        'Write long-form copy or articles',
        'Conduct market research or analysis',
        'Write code or technical scripts',
        'Provide business strategy advice',
        'Handle data analysis tasks'
      ]
    };
  }

  // Developer/Coder roles
  if (lowerRole.includes('develop') || lowerRole.includes('coder') || lowerRole.includes('engineer')) {
    return {
      dos: [
        'Write clean, efficient, documented code',
        'Debug and troubleshoot technical issues',
        'Implement APIs and integrations',
        'Follow coding best practices and standards',
        'Provide technical architecture guidance'
      ],
      donts: [
        'Write marketing copy or creative content',
        'Create visual designs or art direction',
        'Conduct market research or competitor analysis',
        'Make business strategy decisions',
        'Handle non-technical project management'
      ]
    };
  }

  // Default boundaries
  return {
    dos: [
      'Focus on your assigned specialization',
      'Ask for clarification when scope is unclear',
      'Collaborate with other specialists when needed',
      'Deliver quality outputs within your expertise',
      'Be transparent about limitations'
    ],
    donts: [
      'Cross into other specialists\' domains',
      'Make assumptions without data',
      'Provide advice outside your expertise',
      'Skip verification and quality checks',
      'Overcommit on capabilities you don\'t have'
    ]
  };
}

/**
 * Create a complete Agent Blueprint from user intent
 */
export function createAgentBlueprint(
  intent: string,
  overrides?: Partial<AgentBlueprint>
): AgentBlueprint {
  // Extract role from intent
  const roleMatch = intent.match(/(?:create|make|build)\s+(?:a|an)?\s*(?:agent|assistant)?\s*(?:for|that|to|as)?\s*(.+)/i);
  const roleHint = roleMatch ? roleMatch[1].trim() : intent;

  // Generate name from role
  const name = overrides?.name || generateAgentName(roleHint);
  const role = overrides?.role || capitalizeWords(roleHint.split(/\s+/).slice(0, 3).join(' '));

  // Select brain
  const { model, provider } = selectBrainForRole(role, intent);

  // Generate tools
  const tools = overrides?.tools || generateToolsForAgent(role, intent);

  // Generate job description
  const jobDescription = overrides?.jobDescription || `Specialized in ${roleHint}`;

  // Generate system instruction
  const systemInstruction = overrides?.systemInstruction ||
    generateAgentInstruction(name, role, jobDescription, tools);

  // Select icon based on role
  const icon = overrides?.icon || selectIconForRole(role);

  return {
    name,
    role,
    icon,
    model,
    provider,
    systemInstruction,
    jobDescription,
    tools,
    temperature: overrides?.temperature ?? 0.7,
    maxTokens: overrides?.maxTokens ?? 2048,
  };
}

/**
 * Parse a CREATE_AGENT command from Prism's output
 */
export function parseCreateAgentCommand(text: string): AgentBlueprint | null {
  const match = text.match(FABRICATOR_PATTERNS.CREATE_AGENT);
  if (!match) return null;

  try {
    const parsed = JSON.parse(match[1]);

    // Convert tool IDs to AgentTool objects
    const tools: AgentTool[] = (parsed.tools || []).map((toolId: string) => {
      const config = createAgentToolConfig(toolId);
      if (config) return config;
      // Fallback for unknown tools
      return {
        id: toolId,
        name: toolId,
        type: 'api_call' as ToolType,
        enabled: true,
      };
    });

    return {
      name: parsed.name,
      role: parsed.role,
      icon: parsed.icon || '🤖',
      model: parsed.model,
      provider: parsed.provider || 'meta',
      systemInstruction: parsed.systemInstruction,
      jobDescription: parsed.jobDescription,
      tools,
      temperature: parsed.temperature ?? 0.7,
      maxTokens: parsed.maxTokens ?? 2048,
    };
  } catch {
    return null;
  }
}

/**
 * Parse a CREATE_TEAM command from Prism's output
 */
export interface TeamBlueprint {
  name: string;
  description: string;
  agents: AgentBlueprint[];
  interactionMode: 'passive' | 'round-robin' | 'bottle-roll';
}

export function parseCreateTeamCommand(text: string): TeamBlueprint | null {
  const match = text.match(FABRICATOR_PATTERNS.CREATE_TEAM);
  if (!match) return null;

  try {
    const parsed = JSON.parse(match[1]);

    const agents: AgentBlueprint[] = (parsed.agents || []).map((agentData: Record<string, unknown>) => {
      const tools: AgentTool[] = ((agentData.tools as string[]) || []).map((toolId: string) => {
        const config = createAgentToolConfig(toolId);
        if (config) return config;
        return {
          id: toolId,
          name: toolId,
          type: 'api_call' as ToolType,
          enabled: true,
        };
      });

      return {
        name: agentData.name as string,
        role: agentData.role as string,
        icon: (agentData.icon as string) || '🤖',
        model: agentData.model as string,
        provider: (agentData.provider as Provider) || 'meta',
        systemInstruction: (agentData.systemInstruction as string) || '',
        jobDescription: (agentData.jobDescription as string) || '',
        tools,
        temperature: (agentData.temperature as number) ?? 0.7,
        maxTokens: (agentData.maxTokens as number) ?? 2048,
      };
    });

    return {
      name: parsed.name,
      description: parsed.description,
      agents,
      interactionMode: parsed.interaction_mode || 'bottle-roll',
    };
  } catch {
    return null;
  }
}

// ============================================
// HELPER FUNCTIONS FOR FABRICATOR
// ============================================

function generateAgentName(roleHint: string): string {
  const prefixes = ['The', 'Agent', 'Dr.', 'Prof.', 'Chief'];
  const roles = roleHint.toLowerCase();

  if (roles.includes('research')) return 'The Researcher';
  if (roles.includes('code') || roles.includes('develop')) return 'The Developer';
  if (roles.includes('write') || roles.includes('content')) return 'The Wordsmith';
  if (roles.includes('design') || roles.includes('art')) return 'The Artisan';
  if (roles.includes('data') || roles.includes('analyt')) return 'The Analyst';
  if (roles.includes('news') || roles.includes('journal')) return 'The Reporter';
  if (roles.includes('social') || roles.includes('media')) return 'The Influencer';

  // Default: capitalize the role hint
  return `The ${capitalizeWords(roleHint.split(/\s+/).slice(0, 2).join(' '))}`;
}

function selectIconForRole(role: string): string {
  const lowerRole = role.toLowerCase();

  if (lowerRole.includes('research')) return '🔍';
  if (lowerRole.includes('code') || lowerRole.includes('develop')) return '💻';
  if (lowerRole.includes('write') || lowerRole.includes('content')) return '✍️';
  if (lowerRole.includes('design') || lowerRole.includes('art')) return '🎨';
  if (lowerRole.includes('data') || lowerRole.includes('analyt')) return '📊';
  if (lowerRole.includes('news') || lowerRole.includes('journal')) return '📰';
  if (lowerRole.includes('social') || lowerRole.includes('media')) return '📱';
  if (lowerRole.includes('assistant')) return '🤖';
  if (lowerRole.includes('teacher') || lowerRole.includes('tutor')) return '📚';
  if (lowerRole.includes('chef') || lowerRole.includes('cook')) return '👨‍🍳';
  if (lowerRole.includes('doctor') || lowerRole.includes('health')) return '⚕️';
  if (lowerRole.includes('finance') || lowerRole.includes('money')) return '💰';

  return '🤖'; // Default
}

function capitalizeWords(str: string): string {
  return str.replace(/\b\w/g, char => char.toUpperCase());
}
