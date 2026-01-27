/**
 * usePrismRouter - Orchestra v3.5 Semantic Tri-State Router
 *
 * The Prism Core orchestrates agent collaboration through three states:
 * - QUERY: Information retrieval, no side effects (Green)
 * - SOLUTION: Research/analysis mode, read-only tools (Yellow)
 * - TASK: Action mode, requires explicit approval (Red)
 */

import { useState, useCallback, useMemo } from 'react';
import { Agent, RouterState, RefractionWeight, TaskProposal, PrismState, ToolType } from '../types';

const PRISM_VERSION = 'STABLE_3.5';

// Tools that require Task Mode (action tools with side effects)
const ACTION_TOOLS: ToolType[] = [
  'image_generation',
  'code_execution',
  'api_call',
  'file_read'
];

// Tools that work in Solution Mode (read-only research tools)
const SOLUTION_TOOLS: ToolType[] = [
  'web_search',
  'url_fetch',
  'news',
  'weather',
  'json_parser',
  'calculator'
];

// Domain keywords for refraction weight calculation
const DOMAIN_KEYWORDS: Record<string, string[]> = {
  research: ['research', 'find', 'search', 'analyze', 'investigate', 'look up', 'discover', 'trends', 'data'],
  copywriting: ['write', 'draft', 'caption', 'copy', 'content', 'post', 'script', 'headline', 'article'],
  design: ['design', 'image', 'visual', 'graphic', 'logo', 'thumbnail', 'create', 'generate image', 'picture'],
  orchestration: ['plan', 'coordinate', 'manage', 'orchestrate', 'team', 'workflow', 'strategy', 'delegate'],
  general: ['help', 'explain', 'tell me', 'what is', 'how to', 'why', 'can you']
};

// Agent role to domain mapping
const ROLE_DOMAINS: Record<string, string[]> = {
  'Research Analyst': ['research', 'general'],
  'Content Creator': ['copywriting', 'general'],
  'Visual Artist': ['design', 'general'],
  'Orchestrator & Fabricator': ['orchestration', 'general'],
};

export interface PrismRouterOptions {
  agents: Agent[];
  onTaskProposal?: (proposal: TaskProposal) => void;
}

export function usePrismRouter({ agents, onTaskProposal }: PrismRouterOptions) {
  const [routerState, setRouterState] = useState<RouterState>('query');
  const [pendingProposals, setPendingProposals] = useState<TaskProposal[]>([]);
  const [refractionWeights, setRefractionWeights] = useState<RefractionWeight[]>([]);
  const [lastRefraction, setLastRefraction] = useState<number>(Date.now());

  /**
   * Calculate refraction weight for an agent based on prompt content
   * Returns a weight between 0 and 1
   */
  const calculateWeight = useCallback((agent: Agent, prompt: string): number => {
    const lowerPrompt = prompt.toLowerCase();
    const agentDomains = ROLE_DOMAINS[agent.role] || ['general'];

    let totalWeight = 0;
    let matchedDomains = 0;

    for (const domain of agentDomains) {
      const keywords = DOMAIN_KEYWORDS[domain] || [];
      const matches = keywords.filter(kw => lowerPrompt.includes(kw)).length;
      if (matches > 0) {
        totalWeight += Math.min(matches * 0.2, 0.5);
        matchedDomains++;
      }
    }

    // Check for explicit @mention
    if (lowerPrompt.includes(`@${agent.name.toLowerCase()}`)) {
      totalWeight = Math.max(totalWeight, 0.9);
    }

    // Normalize weight to 0-1 range
    const weight = Math.min(totalWeight / Math.max(matchedDomains, 1), 1);

    // Apply base weight for agents in a group (at least 0.3)
    return Math.max(weight, 0.3);
  }, []);

  /**
   * Refract the "White Beam" (user prompt) into agent weights
   * Determines which agents should respond
   */
  const refract = useCallback((prompt: string, groupAgents: Agent[]): RefractionWeight[] => {
    const weights: RefractionWeight[] = groupAgents.map(agent => {
      const weight = calculateWeight(agent, prompt);
      const agentDomains = ROLE_DOMAINS[agent.role] || ['general'];

      return {
        agentId: agent.id,
        weight,
        domains: agentDomains,
        inTaskSector: weight >= 0.70
      };
    });

    setRefractionWeights(weights);
    setLastRefraction(Date.now());

    return weights;
  }, [calculateWeight]);

  /**
   * Determine the router state based on prompt analysis
   */
  const determineRouterState = useCallback((prompt: string): RouterState => {
    const lowerPrompt = prompt.toLowerCase();

    // Task indicators (requires action)
    const taskIndicators = [
      'generate image', 'create image', 'make image',
      'execute', 'run', 'deploy', 'send', 'post',
      'schedule', 'automate', 'trigger'
    ];

    // Solution indicators (research/analysis)
    const solutionIndicators = [
      'research', 'analyze', 'find', 'search',
      'compare', 'investigate', 'look up', 'fetch',
      'summarize', 'explain', 'what are'
    ];

    // Check for task indicators first (highest priority)
    for (const indicator of taskIndicators) {
      if (lowerPrompt.includes(indicator)) {
        setRouterState('task');
        return 'task';
      }
    }

    // Check for solution indicators
    for (const indicator of solutionIndicators) {
      if (lowerPrompt.includes(indicator)) {
        setRouterState('solution');
        return 'solution';
      }
    }

    // Default to query mode
    setRouterState('query');
    return 'query';
  }, []);

  /**
   * Create a task proposal for action tools
   */
  const createTaskProposal = useCallback((
    agent: Agent,
    toolType: ToolType,
    toolName: string,
    description: string,
    args: Record<string, unknown>
  ): TaskProposal => {
    const proposal: TaskProposal = {
      id: `proposal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      agentId: agent.id,
      agentName: agent.name,
      toolType,
      toolName,
      description,
      arguments: args,
      status: 'pending',
      createdAt: Date.now()
    };

    setPendingProposals(prev => [...prev, proposal]);
    onTaskProposal?.(proposal);

    return proposal;
  }, [onTaskProposal]);

  /**
   * Approve a task proposal
   */
  const approveProposal = useCallback((proposalId: string) => {
    setPendingProposals(prev => prev.map(p =>
      p.id === proposalId
        ? { ...p, status: 'approved', approvedAt: Date.now() }
        : p
    ));
  }, []);

  /**
   * Reject a task proposal
   */
  const rejectProposal = useCallback((proposalId: string) => {
    setPendingProposals(prev => prev.map(p =>
      p.id === proposalId
        ? { ...p, status: 'rejected' }
        : p
    ));
  }, []);

  /**
   * Mark a proposal as executed
   */
  const markExecuted = useCallback((proposalId: string, result: string) => {
    setPendingProposals(prev => prev.map(p =>
      p.id === proposalId
        ? { ...p, status: 'executed', executedAt: Date.now(), result }
        : p
    ));
  }, []);

  /**
   * Clear completed proposals
   */
  const clearCompletedProposals = useCallback(() => {
    setPendingProposals(prev => prev.filter(p =>
      p.status === 'pending' || p.status === 'approved'
    ));
  }, []);

  /**
   * Get the current Prism state
   */
  const prismState = useMemo((): PrismState => ({
    version: PRISM_VERSION,
    routerState,
    activeAgents: refractionWeights
      .filter(w => w.inTaskSector)
      .map(w => w.agentId),
    refractionWeights,
    pendingProposals,
    lastRefraction
  }), [routerState, refractionWeights, pendingProposals, lastRefraction]);

  /**
   * Check if a tool requires task mode
   */
  const requiresTaskMode = useCallback((toolType: ToolType): boolean => {
    return ACTION_TOOLS.includes(toolType);
  }, []);

  /**
   * Get the color for the current router state
   */
  const getRouterStateColor = useCallback((): string => {
    switch (routerState) {
      case 'query': return '#22D3EE'; // Cyan (Green-ish)
      case 'solution': return '#FACC15'; // Yellow
      case 'task': return '#EF4444'; // Red
      default: return '#22D3EE';
    }
  }, [routerState]);

  /**
   * Get agents in the Task Sector (W >= 0.70)
   */
  const getTaskSectorAgents = useCallback((): string[] => {
    return refractionWeights
      .filter(w => w.inTaskSector)
      .map(w => w.agentId);
  }, [refractionWeights]);

  /**
   * Get agents in the Void Sector (W < 0.70)
   */
  const getVoidSectorAgents = useCallback((): string[] => {
    return refractionWeights
      .filter(w => !w.inTaskSector)
      .map(w => w.agentId);
  }, [refractionWeights]);

  return {
    // State
    prismState,
    routerState,
    refractionWeights,
    pendingProposals,

    // Actions
    refract,
    determineRouterState,
    createTaskProposal,
    approveProposal,
    rejectProposal,
    markExecuted,
    clearCompletedProposals,

    // Utilities
    requiresTaskMode,
    getRouterStateColor,
    getTaskSectorAgents,
    getVoidSectorAgents,

    // Constants
    PRISM_VERSION,
    ACTION_TOOLS,
    SOLUTION_TOOLS
  };
}
