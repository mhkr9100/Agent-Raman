// prism/capabilities.ts
// Prism Capability Registry - The Fabricator's Toolbox
// =====================================================
// Defines all "Powers" that Prism can inject into agents during creation.

/**
 * Tool/Power types that Prism can grant to agents
 */
export type ToolType =
  | 'web_search'      // Search the web for information
  | 'url_fetch'       // Fetch and parse web pages
  | 'code_execution'  // Execute code snippets
  | 'vision'          // Analyze images
  | 'calculator'      // Mathematical computations
  | 'json_parser'     // Parse and analyze JSON/data
  | 'weather'         // Weather information
  | 'news'            // News aggregation
  | 'image_generation' // Generate images
  | 'file_read'       // Read files
  | 'api_call';       // Make API calls

/**
 * Status of a tool - whether it's available, requires setup, or coming soon
 */
export type ToolStatus = 'available' | 'requires_setup' | 'coming_soon';

/**
 * Tool definition in the Capability Registry
 */
export interface PrismTool {
  id: string;
  name: string;
  type: ToolType;
  description: string;
  icon: string;
  color: string;
  status: ToolStatus;
  provider?: string;
  apiRequired?: boolean;
  setupUrl?: string;
  keywords: string[]; // Keywords that trigger this tool assignment
  config?: Record<string, unknown>;
}

/**
 * CAPABILITY REGISTRY
 * All tools/powers that Prism can grant to agents
 */
export const CAPABILITY_REGISTRY: Record<string, PrismTool> = {
  // ============================================
  // SEARCH & RESEARCH TOOLS
  // ============================================
  'web_search_duckduckgo': {
    id: 'web_search_duckduckgo',
    name: 'DuckDuckGo Search',
    type: 'web_search',
    description: 'Search the web for real-time information, trends, and news using DuckDuckGo.',
    icon: '🔍',
    color: '#DE5833',
    status: 'available',
    provider: 'DuckDuckGo',
    apiRequired: false,
    keywords: ['search', 'research', 'find', 'lookup', 'google', 'web', 'internet', 'trending', 'news'],
    config: {
      maxResults: 10,
      safeSearch: 'moderate',
    },
  },

  'url_fetch': {
    id: 'url_fetch',
    name: 'URL Fetcher',
    type: 'url_fetch',
    description: 'Fetch and parse content from web pages, articles, and documentation.',
    icon: '🌐',
    color: '#3B82F6',
    status: 'available',
    apiRequired: false,
    keywords: ['fetch', 'scrape', 'page', 'article', 'url', 'website', 'link', 'read page'],
    config: {
      timeout: 10000,
      maxLength: 50000,
    },
  },

  'news_rss': {
    id: 'news_rss',
    name: 'News Aggregator',
    type: 'news',
    description: 'Aggregate news from RSS feeds and news sources.',
    icon: '📰',
    color: '#EF4444',
    status: 'available',
    provider: 'RSS Feeds',
    apiRequired: false,
    keywords: ['news', 'headlines', 'current events', 'breaking', 'journalist', 'reporter'],
    config: {
      sources: ['techcrunch', 'hackernews', 'bbc', 'cnn'],
    },
  },

  // ============================================
  // COMPUTATION TOOLS
  // ============================================
  'calculator': {
    id: 'calculator',
    name: 'Calculator',
    type: 'calculator',
    description: 'Perform mathematical calculations, unit conversions, and statistical analysis.',
    icon: '🧮',
    color: '#10B981',
    status: 'available',
    apiRequired: false,
    keywords: ['calculate', 'math', 'compute', 'formula', 'equation', 'statistics', 'numbers', 'convert'],
    config: {
      precision: 10,
    },
  },

  'code_execution_js': {
    id: 'code_execution_js',
    name: 'JavaScript Runner',
    type: 'code_execution',
    description: 'Execute JavaScript code snippets in a sandboxed environment.',
    icon: '⚡',
    color: '#F7DF1E',
    status: 'available',
    provider: 'Browser Sandbox',
    apiRequired: false,
    keywords: ['code', 'javascript', 'execute', 'run', 'script', 'programming', 'js'],
    config: {
      timeout: 5000,
      memoryLimit: '50MB',
    },
  },

  'json_parser': {
    id: 'json_parser',
    name: 'Data Parser',
    type: 'json_parser',
    description: 'Parse, transform, and analyze JSON data structures.',
    icon: '📊',
    color: '#8B5CF6',
    status: 'available',
    apiRequired: false,
    keywords: ['json', 'data', 'parse', 'analyze', 'transform', 'csv', 'xml', 'structured'],
    config: {
      maxSize: '10MB',
    },
  },

  // ============================================
  // VISION & MEDIA TOOLS
  // ============================================
  'vision_analysis': {
    id: 'vision_analysis',
    name: 'Vision Analysis',
    type: 'vision',
    description: 'Analyze images, extract text (OCR), describe visuals, and detect objects.',
    icon: '👁️',
    color: '#06B6D4',
    status: 'available',
    provider: 'Llama 3.2 Vision',
    apiRequired: false,
    keywords: ['image', 'vision', 'see', 'picture', 'photo', 'screenshot', 'ocr', 'visual', 'analyze image'],
    config: {
      supportedFormats: ['png', 'jpg', 'jpeg', 'gif', 'webp'],
    },
  },

  'image_generation_nova': {
    id: 'image_generation_nova',
    name: 'Image Generator',
    type: 'image_generation',
    description: 'Generate images from text descriptions using Amazon Nova Canvas.',
    icon: '🎨',
    color: '#EC4899',
    status: 'available',
    provider: 'Amazon Nova Canvas',
    apiRequired: true,
    keywords: ['generate image', 'create image', 'draw', 'illustration', 'design', 'art', 'visual content'],
    config: {
      model: 'amazon.nova-canvas-v1:0',
      sizes: ['1024x1024', '512x512', '1024x1792'],
    },
  },

  'image_generation_sdxl': {
    id: 'image_generation_sdxl',
    name: 'SDXL Generator',
    type: 'image_generation',
    description: 'Generate high-quality images using Stable Diffusion XL.',
    icon: '✨',
    color: '#7C3AED',
    status: 'available',
    provider: 'Stability AI',
    apiRequired: true,
    keywords: ['stable diffusion', 'sdxl', 'ai art', 'generate', 'realistic'],
    config: {
      model: 'stability.stable-diffusion-xl-v1',
      sizes: ['1024x1024'],
    },
  },

  // ============================================
  // EXTERNAL DATA TOOLS
  // ============================================
  'weather_api': {
    id: 'weather_api',
    name: 'Weather Info',
    type: 'weather',
    description: 'Get current weather and forecasts for any location.',
    icon: '🌤️',
    color: '#0EA5E9',
    status: 'requires_setup',
    provider: 'OpenWeatherMap',
    apiRequired: true,
    setupUrl: 'https://openweathermap.org/api',
    keywords: ['weather', 'temperature', 'forecast', 'rain', 'climate', 'sunny', 'cloudy'],
    config: {
      units: 'metric',
    },
  },

  // ============================================
  // FILE & API TOOLS
  // ============================================
  'file_read': {
    id: 'file_read',
    name: 'File Reader',
    type: 'file_read',
    description: 'Read and analyze uploaded files (text, PDF, documents).',
    icon: '📄',
    color: '#F59E0B',
    status: 'available',
    apiRequired: false,
    keywords: ['file', 'document', 'pdf', 'text', 'read', 'upload', 'analyze document'],
    config: {
      supportedTypes: ['txt', 'pdf', 'md', 'json', 'csv'],
      maxSize: '10MB',
    },
  },

  'api_connector': {
    id: 'api_connector',
    name: 'API Connector',
    type: 'api_call',
    description: 'Connect to external REST APIs and fetch data.',
    icon: '🔗',
    color: '#6366F1',
    status: 'available',
    apiRequired: false,
    keywords: ['api', 'rest', 'endpoint', 'integrate', 'connect', 'external', 'service'],
    config: {
      timeout: 30000,
      methods: ['GET', 'POST'],
    },
  },

  // ============================================
  // COMING SOON TOOLS
  // ============================================
  'google_search': {
    id: 'google_search',
    name: 'Google Search',
    type: 'web_search',
    description: 'Search using Google Custom Search API for comprehensive results.',
    icon: '🔎',
    color: '#4285F4',
    status: 'coming_soon',
    provider: 'Google',
    apiRequired: true,
    setupUrl: 'https://developers.google.com/custom-search',
    keywords: ['google', 'search', 'find'],
  },

  'google_maps': {
    id: 'google_maps',
    name: 'Google Maps',
    type: 'api_call',
    description: 'Location-based intelligence, directions, and place lookups.',
    icon: '🗺️',
    color: '#34A853',
    status: 'coming_soon',
    provider: 'Google',
    apiRequired: true,
    keywords: ['maps', 'location', 'directions', 'places', 'restaurant', 'business'],
  },

  'youtube_search': {
    id: 'youtube_search',
    name: 'YouTube Search',
    type: 'api_call',
    description: 'Search and analyze YouTube videos and channels.',
    icon: '📺',
    color: '#FF0000',
    status: 'coming_soon',
    provider: 'Google',
    apiRequired: true,
    keywords: ['youtube', 'video', 'channel', 'watch'],
  },
};

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Get all available tools (status === 'available')
 */
export function getAvailableTools(): PrismTool[] {
  return Object.values(CAPABILITY_REGISTRY).filter(tool => tool.status === 'available');
}

/**
 * Get tools that require setup
 */
export function getToolsRequiringSetup(): PrismTool[] {
  return Object.values(CAPABILITY_REGISTRY).filter(tool => tool.status === 'requires_setup');
}

/**
 * Get coming soon tools
 */
export function getComingSoonTools(): PrismTool[] {
  return Object.values(CAPABILITY_REGISTRY).filter(tool => tool.status === 'coming_soon');
}

/**
 * Get tool by ID
 */
export function getToolById(id: string): PrismTool | undefined {
  return CAPABILITY_REGISTRY[id];
}

/**
 * Match tools based on user intent/keywords
 * This is used by Prism to auto-assign tools during agent creation
 */
export function matchToolsForIntent(intent: string): PrismTool[] {
  const lowerIntent = intent.toLowerCase();
  const matchedTools: PrismTool[] = [];

  for (const tool of Object.values(CAPABILITY_REGISTRY)) {
    if (tool.status !== 'available') continue;

    const hasKeywordMatch = tool.keywords.some(keyword =>
      lowerIntent.includes(keyword.toLowerCase())
    );

    if (hasKeywordMatch) {
      matchedTools.push(tool);
    }
  }

  return matchedTools;
}

/**
 * Get recommended tools for a role type
 */
export function getToolsForRole(role: string): PrismTool[] {
  const roleToolMappings: Record<string, string[]> = {
    'researcher': ['web_search_duckduckgo', 'url_fetch', 'news_rss', 'json_parser'],
    'analyst': ['calculator', 'json_parser', 'url_fetch', 'file_read'],
    'developer': ['code_execution_js', 'json_parser', 'api_connector', 'file_read'],
    'designer': ['vision_analysis', 'image_generation_nova', 'image_generation_sdxl'],
    'writer': ['web_search_duckduckgo', 'url_fetch', 'news_rss'],
    'assistant': ['web_search_duckduckgo', 'calculator', 'weather_api'],
    'data_scientist': ['code_execution_js', 'json_parser', 'calculator', 'file_read'],
    'news_reporter': ['news_rss', 'web_search_duckduckgo', 'url_fetch'],
    'social_media': ['web_search_duckduckgo', 'news_rss', 'image_generation_nova'],
  };

  const lowerRole = role.toLowerCase();
  let toolIds: string[] = [];

  for (const [roleKey, tools] of Object.entries(roleToolMappings)) {
    if (lowerRole.includes(roleKey)) {
      toolIds = [...toolIds, ...tools];
    }
  }

  // Remove duplicates and filter available tools
  const uniqueToolIds = [...new Set(toolIds)];
  return uniqueToolIds
    .map(id => CAPABILITY_REGISTRY[id])
    .filter((tool): tool is PrismTool => tool !== undefined && tool.status === 'available');
}

/**
 * Create a tool configuration for an agent
 */
export function createAgentToolConfig(toolId: string): {
  id: string;
  name: string;
  type: ToolType;
  enabled: boolean;
  config?: Record<string, unknown>
} | null {
  const tool = CAPABILITY_REGISTRY[toolId];
  if (!tool || tool.status !== 'available') return null;

  return {
    id: tool.id,
    name: tool.name,
    type: tool.type,
    enabled: true,
    config: tool.config,
  };
}

// ============================================
// PRISM FABRICATOR CAPABILITIES
// ============================================

/**
 * All capabilities Prism has as the Fabricator
 */
export const PRISM_CAPABILITIES = {
  // Core abilities
  canCreateAgents: true,
  canAssignTools: true,
  canFormTeams: true,
  canOrchestrate: true,

  // Tool assignment
  availableTools: getAvailableTools(),
  toolsRequiringSetup: getToolsRequiringSetup(),
  comingSoonTools: getComingSoonTools(),

  // Limits
  maxToolsPerAgent: 5,
  maxAgentsPerTeam: 10,
};

/**
 * Prism's self-description for the profile
 */
export const PRISM_IDENTITY = {
  name: 'Prism',
  title: 'The Refractive Fabricator',
  description: 'I am Prism, the Fabricator of Scatter AI. I analyze your intent and create specialized agents equipped with the right tools to accomplish your goals.',
  icon: '🔺',
  color: '#22D3EE',

  abilities: [
    {
      name: 'Agent Creation',
      description: 'Create custom AI agents with specific roles and personalities',
      icon: '🤖',
    },
    {
      name: 'Tool Injection',
      description: 'Equip agents with powers like web search, code execution, and vision',
      icon: '⚡',
    },
    {
      name: 'Team Formation',
      description: 'Assemble agents into collaborative teams for complex workflows',
      icon: '👥',
    },
    {
      name: 'Intelligent Routing',
      description: 'Route tasks to the most capable agent based on intent analysis',
      icon: '🎯',
    },
    {
      name: 'Bottle Roll Orchestration',
      description: 'Coordinate multiple agents in parallel for consensus decisions',
      icon: '🎲',
    },
  ],

  poweredBy: 'Llama 3.2 90B Vision',
  model: 'us.meta.llama3-2-90b-instruct-v1:0',
};
