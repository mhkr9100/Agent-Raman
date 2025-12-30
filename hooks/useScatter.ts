import { useState, useEffect, useCallback } from 'react';
import { Agent, Group, Message, UserProfile, Theme } from '../types';
import { dbService, STORES_ENUM } from '../services/db';
import { invokeBedrockModel } from '../services/bedrockService';
import { DEFAULT_MODEL_ID, BEDROCK_MODELS, PRISM_AGENT } from '../constants';
import { supabase, getRedirectUrl } from '../auth/supabase';
import { parsePrismSuggestions, PrismSuggestionsResult } from '../services/prismParser';

export function useScatter() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [employees, setEmployees] = useState<Agent[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [activeChatId, setActiveChatId] = useState<string>('welcome');
  const [chatHistory, setChatHistory] = useState<Record<string, Message[]>>({});
  const [theme, setTheme] = useState<Theme>('light');
  const [usageStats, setUsageStats] = useState<any[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [typingAgent, setTypingAgent] = useState<Agent | null>(null);
  const [prismSuggestions, setPrismSuggestions] = useState<PrismSuggestionsResult>({ agents: [], teams: [] });

  // 1. SUPABASE AUTH LISTENER
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const user: UserProfile = {
          id: session.user.id,
          email: session.user.email || '',
          name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'User',
          theme: theme
        };
        setCurrentUser(user);
        await dbService.put(STORES_ENUM.USER, user, 'profile');
      } else {
        setCurrentUser(null);
        await dbService.delete(STORES_ENUM.USER, 'profile');
      }
    });

    return () => subscription.unsubscribe();
  }, [theme]);

  // 2. DATA LOAD
  useEffect(() => {
    const loadData = async () => {
      let savedEmployees = await dbService.getAll<Agent>(STORES_ENUM.AGENTS);
      let savedGroups = await dbService.getAll<Group>(STORES_ENUM.GROUPS);
      const savedChats = await dbService.get<Record<string, Message[]>>(STORES_ENUM.CHATS, 'history') || {};

      const migrateId = (id: string) => {
        if (!id.startsWith('us.') && (id.includes('anthropic') || id.includes('meta') || id.includes('mistral'))) {
          return `us.${id}`;
        }
        return id;
      };

      savedEmployees = savedEmployees.map(emp => {
        const newModel = migrateId(emp.model);
        if (newModel !== emp.model) {
          const updated = { ...emp, model: newModel };
          dbService.put(STORES_ENUM.AGENTS, updated);
          return updated;
        }
        return emp;
      });

      setEmployees(savedEmployees);
      setGroups(savedGroups);
      setChatHistory(savedChats);
    };
    loadData();
  }, []);

  const saveChats = useCallback(async (history: Record<string, Message[]>) => {
    await dbService.put(STORES_ENUM.CHATS, history, 'history');
  }, []);

  // 3. AUTH ACTIONS
  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ 
      email, 
      password,
      options: {
        redirectTo: getRedirectUrl()
      }
    });
    if (error) throw error;
  };

  const signUp = async (email: string, password: string, name: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { 
        data: { full_name: name },
        redirectTo: getRedirectUrl()
      }
    });
    if (error) throw error;
  };

  const logout = async () => {
    await supabase.auth.signOut();
  };

  const toggleTheme = () => {
    const newTheme: Theme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    if (currentUser) {
      const updated: UserProfile = { ...currentUser, theme: newTheme };
      setCurrentUser(updated);
      dbService.put(STORES_ENUM.USER, updated, 'profile');
    }
  };

  // 4. AGENT & GROUP MANAGEMENT
  const hireAgent = (agentData: Omit<Agent, 'id' | 'userId' | 'createdAt'>) => {
    const newAgent: Agent = {
      ...agentData,
      id: crypto.randomUUID(),
      userId: currentUser?.id || 'anon',
      createdAt: Date.now()
    };
    const updated = [...employees, newAgent];
    setEmployees(updated);
    dbService.put(STORES_ENUM.AGENTS, newAgent);
    return newAgent;
  };

  const deleteEmployee = async (id: string) => {
    const updated = employees.filter(e => e.id !== id);
    setEmployees(updated);
    await dbService.delete(STORES_ENUM.AGENTS, id);
    if (activeChatId === id) setActiveChatId('welcome');
  };

  const updateEmployee = async (agent: Agent) => {
    const updated = employees.map(e => e.id === agent.id ? agent : e);
    setEmployees(updated);
    await dbService.put(STORES_ENUM.AGENTS, agent);
  };

  const createGroup = (groupData: { name: string, modelIds: string[], description?: string, agents?: Agent[] }) => {
    // If explicit agents are provided (from Team suggestion), use them. Otherwise create from modelIds.
    const groupAgents: Agent[] = groupData.agents || groupData.modelIds.map(mid => {
      const modelInfo = BEDROCK_MODELS[mid];
      return {
        id: crypto.randomUUID(),
        userId: currentUser?.id || 'anon',
        name: modelInfo.name,
        role: 'Specialist',
        icon: modelInfo.icon,
        model: mid,
        provider: 'amazon', 
        config: {
          temperature: 0.7,
          maxTokens: 2048,
          topP: 1,
          topK: 40,
          systemInstruction: `You are part of the ${groupData.name} group. Be concise and specialized.`
        },
        createdAt: Date.now()
      };
    });

    const newGroup: Group = {
      id: crypto.randomUUID(),
      userId: currentUser?.id || 'anon',
      name: groupData.name,
      description: groupData.description,
      agents: groupAgents,
      lastActivity: Date.now(),
      type: 'project'
    };

    const updated = [...groups, newGroup];
    setGroups(updated);
    dbService.put(STORES_ENUM.GROUPS, newGroup);
    setActiveChatId(newGroup.id);
  };

  const deleteGroup = async (id: string) => {
    const updated = groups.filter(g => g.id !== id);
    setGroups(updated);
    await dbService.delete(STORES_ENUM.GROUPS, id);
    if (activeChatId === id) setActiveChatId('welcome');
  };

  // 5. PRISM HR MANAGER ACTIONS
  const handleAskPrism = async (taskDescription: string) => {
    if (!taskDescription.trim()) return;
    setIsProcessing(true);
    setPrismSuggestions({ agents: [], teams: [] });

    try {
      const response = await invokeBedrockModel({
        prompt: `The user needs help with the following task: "${taskDescription}". Please analyze and suggest the best agent or team to hire.`,
        model: PRISM_AGENT.model,
        systemPrompt: PRISM_AGENT.config.systemInstruction,
        temperature: 0.7,
        maxTokens: 2048,
        userId: currentUser?.id
      });

      if (response.success && response.response) {
        const suggestions = parsePrismSuggestions(response.response);
        setPrismSuggestions(suggestions);

        // Add Prism's message to chat history
        const prismMsg: Message = {
          id: crypto.randomUUID(),
          agent: PRISM_AGENT,
          role: 'assistant',
          content: {
            type: 'text',
            text: response.response,
            meta: { model: PRISM_AGENT.model, temp: 0.7 }
          },
          timestamp: Date.now(),
          type: 'agent'
        };

        setChatHistory(prev => {
          const targetId = activeChatId === 'welcome' ? 'prism-session' : activeChatId;
          const updated = {
            ...prev,
            [targetId]: [...(prev[targetId] || []), prismMsg]
          };
          saveChats(updated);
          return updated;
        });
        
        if (activeChatId === 'welcome') {
          setActiveChatId('prism-session');
        }
      }
    } catch (err) {
      console.error('Error asking Prism:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleHireFromPrism = (modelId: string, role: string, jd: string) => {
    const modelInfo = BEDROCK_MODELS[modelId];
    hireAgent({
      name: role,
      role: role,
      icon: modelInfo?.icon || '🤖',
      model: modelId,
      provider: modelInfo?.provider || 'amazon',
      config: {
        temperature: 0.7,
        maxTokens: 2048,
        topP: 1,
        topK: 40,
        systemInstruction: jd
      },
      jobDescription: jd
    });
    setPrismSuggestions({ agents: [], teams: [] });
  };

  const handleHireTeamFromPrism = (team: any) => {
    const groupAgents: Agent[] = team.agents.map((a: any) => {
      const modelInfo = BEDROCK_MODELS[a.modelId];
      return {
        id: crypto.randomUUID(),
        userId: currentUser?.id || 'anon',
        name: a.role,
        role: a.role,
        icon: modelInfo?.icon || '🤖',
        model: a.modelId,
        provider: modelInfo?.provider || 'amazon',
        config: {
          temperature: 0.7,
          maxTokens: 2048,
          topP: 1,
          topK: 40,
          systemInstruction: a.jd
        },
        createdAt: Date.now(),
        jobDescription: a.jd
      };
    });

    createGroup({
      name: team.name,
      description: team.description,
      modelIds: [],
      agents: groupAgents
    });
    setPrismSuggestions({ agents: [], teams: [] });
  };

  // 6. MESSAGE HANDLING
  const handleSendMessage = async (prompt: string) => {
    if (!activeChatId) return;

    const userMsg: Message = {
      id: crypto.randomUUID(),
      agent: { name: currentUser?.name || 'User', role: 'Author' } as any,
      role: 'user',
      content: prompt,
      timestamp: Date.now(),
      type: 'user'
    };

    const newHistory = {
      ...chatHistory,
      [activeChatId]: [...(chatHistory[activeChatId] || []), userMsg]
    };
    setChatHistory(newHistory);
    saveChats(newHistory);

    setIsProcessing(true);

    try {
      const activeGroup = groups.find(g => g.id === activeChatId);
      const activeAgent = employees.find(e => e.id === activeChatId);

      let responders: Agent[] = [];

      if (activeGroup) {
        const mentions = activeGroup.agents.filter(a => 
          prompt.toLowerCase().includes(`@${a.name.toLowerCase()}`)
        );
        responders = mentions;
      } else if (activeAgent) {
        responders = [activeAgent];
      }

      for (const responder of responders) {
        setTypingAgent(responder);
        
        const response = await invokeBedrockModel({
          prompt,
          model: responder.model,
          systemPrompt: responder.config.systemInstruction,
          temperature: responder.config.temperature,
          maxTokens: responder.config.maxTokens,
          userId: currentUser?.id
        });

        if (response.success) {
          const aiMsg: Message = {
            id: crypto.randomUUID(),
            agent: responder,
            role: 'assistant',
            content: {
              type: 'text',
              text: response.response,
              meta: { model: responder.model, temp: responder.config.temperature }
            },
            timestamp: Date.now(),
            type: 'agent'
          };

          setChatHistory(prev => {
            const updated = {
              ...prev,
              [activeChatId]: [...(prev[activeChatId] || []), aiMsg]
            };
            saveChats(updated);
            return updated;
          });

          setUsageStats(prev => [{
            id: crypto.randomUUID(),
            timestamp: Date.now(),
            model: responder.model,
            tokens: response.response?.length ? Math.floor(response.response.length / 4) : 0,
            cost: 0 
          }, ...prev]);
        } else if (response.isUnauthorized) {
          setCurrentUser(null);
          return;
        } else {
          const errorMsg: Message = {
            id: crypto.randomUUID(),
            agent: responder,
            role: 'system',
            content: `⚠️ Error: ${response.error}`,
            timestamp: Date.now(),
            type: 'system'
          };
          setChatHistory(prev => ({
            ...prev,
            [activeChatId]: [...(prev[activeChatId] || []), errorMsg]
          }));
        }
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsProcessing(false);
      setTypingAgent(null);
    }
  };

  return {
    currentUser, login, signUp, logout,
    activeChatId, setActiveChatId,
    chatHistory, handleSendMessage,
    theme, toggleTheme,
    employees, hireAgent, deleteEmployee, updateEmployee,
    groups, createGroup, deleteGroup,
    usageStats, isProcessing, typingAgent,
    prismSuggestions, handleAskPrism, handleHireFromPrism, handleHireTeamFromPrism
  };
}
