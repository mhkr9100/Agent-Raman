export interface PrismAgentSuggestion {
  modelId: string;
  role: string;
  jd: string;
}

export interface PrismTeamSuggestion {
  name: string;
  description: string;
  agents: PrismAgentSuggestion[];
}

export interface PrismSuggestionsResult {
  agents: PrismAgentSuggestion[];
  teams: PrismTeamSuggestion[];
}

export function parsePrismSuggestions(response: string): PrismSuggestionsResult {
  const suggestions: PrismSuggestionsResult = {
    agents: [],
    teams: []
  };

  // Parse ||SUGGEST_AGENT: modelId|Role|JD ||
  // Match across newlines and handle multiple tags
  const agentRegex = /\|\|SUGGEST_AGENT:\s*([^|]+)\|([^|]+)\|([^|]+)\|\|/g;
  let agentMatch;
  while ((agentMatch = agentRegex.exec(response)) !== null) {
    const modelId = agentMatch[1].trim();
    const role = agentMatch[2].trim();
    const jd = agentMatch[3].trim();
    suggestions.agents.push({ modelId, role, jd });
  }

  // Parse ||SUGGEST_TEAM: {...} ||
  const teamRegex = /\|\|SUGGEST_TEAM:\s*({[\s\S]*?})\|\|/g;
  let teamMatch;
  while ((teamMatch = teamRegex.exec(response)) !== null) {
    try {
      const teamData = JSON.parse(teamMatch[1]);
      suggestions.teams.push(teamData);
    } catch (e) {
      console.error('Failed to parse team suggestion JSON', e);
    }
  }

  return suggestions;
}
