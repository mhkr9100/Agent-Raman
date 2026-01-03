
import { useState, useEffect, useCallback } from 'react';
import { Agent, Group, Message, UserProfile, Theme } from '../types';
import { dbService, STORES_ENUM } from '../services/db';
import { invokeBedrockModel } from '../services/bedrockService';
import { DEFAULT_MODEL_ID, BEDROCK_MODELS } from '../constants';
import { getCurrentUser, fetchAuthSession, signOut, signIn, signUp as amplifySignUp, confirmSignUp, resetPassword, confirmResetPassword, resendSignUpCode } from 'aws-amplify/auth';
import { Hub } from 'aws-amplify/utils';
import { logger } from '../utils/logger';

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
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  // Sync user state with Cognito
  const checkUser = useCallback(async () => {
    // Add timeout to prevent infinite loading
    const timeoutId = setTimeout(() => {
      logger.debug('Auth check timeout - setting loading to false');
      setIsAuthLoading(false);
    }, 5000);

    try {
      const user = await getCurrentUser();
      const session = await fetchAuthSession();
      const email = session.tokens?.idToken?.payload.email as string;
      const profile: UserProfile = {
        id: user.userId,
        email: email || '',
        name: (session.tokens?.idToken?.payload.name as string) || email?.split('@')[0] || 'User',
        theme: theme
      };
      setCurrentUser(profile);
      await dbService.put(STORES_ENUM.USER, profile, 'profile');
    } catch (err) {
      logger.debug('Auth check error:', err);
      setCurrentUser(null);
    } finally {
      clearTimeout(timeoutId);
      setIsAuthLoading(false);
    }
  }, [theme]);

  // 1. AMPLIFY AUTH LISTENER
  useEffect(() => {
    checkUser();

    const unsubscribe = Hub.listen('auth', ({ payload }) => {
      switch (payload.event) {
        case 'signedIn':
        case 'tokenRefresh':
          checkUser();
          break;
        case 'signedOut':
          setCurrentUser(null);
          dbService.delete(STORES_ENUM.USER, 'profile');
          break;
      }
    });

    return () => unsubscribe();
  }, [checkUser]);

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

  // 3. AUTH ACTIONS (Email/Password)
  const login = async (email: string, password: string) => {
    await signIn({
      username: email,
      password: password
    });
    await checkUser();
  };

  const signUp = async (email: string, password: string, name: string) => {
    await amplifySignUp({
      username: email,
      password: password,
      options: {
        userAttributes: {
          email: email,
          name: name
        },
        autoSignIn: true
      }
    });
  };

  const confirmSignUpCode = async (email: string, code: string) => {
    await confirmSignUp({
      username: email,
      confirmationCode: code
    });
    // Auto sign-in is handled by Amplify
    await checkUser();
  };

  const resendConfirmationCode = async (email: string) => {
    await resendSignUpCode({ username: email });
  };

  const logout = async () => {
    await signOut();
  };

  const forgotPassword = async (email: string) => {
    await resetPassword({ username: email });
  };

  const confirmForgotPassword = async (email: string, code: string, newPassword: string) => {
    await confirmResetPassword({
      username: email,
      confirmationCode: code,
      newPassword: newPassword
    });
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

  const createGroup = (groupData: { name: string, agentIds: string[], description?: string }) => {
    // Get the actual agent objects from employees list
    const groupAgents: Agent[] = groupData.agentIds
      .map(id => employees.find(e => e.id === id))
      .filter((agent): agent is Agent => agent !== undefined);

    if (groupAgents.length === 0) return;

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

  const addAgentsToGroup = async (groupId: string, agentIds: string[]) => {
    const group = groups.find(g => g.id === groupId);
    if (!group) return;

    const newAgents = agentIds
      .map(id => employees.find(e => e.id === id))
      .filter((agent): agent is Agent => agent !== undefined);

    const updatedGroup: Group = {
      ...group,
      agents: [...group.agents, ...newAgents],
      lastActivity: Date.now()
    };

    const updatedGroups = groups.map(g => g.id === groupId ? updatedGroup : g);
    setGroups(updatedGroups);
    await dbService.put(STORES_ENUM.GROUPS, updatedGroup);
  };

  const removeAgentFromGroup = async (groupId: string, agentId: string) => {
    const group = groups.find(g => g.id === groupId);
    if (!group) return;

    const updatedGroup: Group = {
      ...group,
      agents: group.agents.filter(a => a.id !== agentId),
      lastActivity: Date.now()
    };

    const updatedGroups = groups.map(g => g.id === groupId ? updatedGroup : g);
    setGroups(updatedGroups);
    await dbService.put(STORES_ENUM.GROUPS, updatedGroup);
  };

  // Get agents that are not in any group
  const getUnassignedAgents = useCallback((): Agent[] => {
    const assignedAgentIds = new Set(groups.flatMap(g => g.agents.map(a => a.id)));
    return employees.filter(e => !assignedAgentIds.has(e.id));
  }, [employees, groups]);

  const deleteGroup = async (id: string) => {
    const updated = groups.filter(g => g.id !== id);
    setGroups(updated);
    await dbService.delete(STORES_ENUM.GROUPS, id);
    if (activeChatId === id) setActiveChatId('welcome');
  };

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
      logger.error('Error processing message:', err);
    } finally {
      setIsProcessing(false);
      setTypingAgent(null);
    }
  };

  return {
    currentUser, login, signUp, confirmSignUpCode, resendConfirmationCode, logout,
    forgotPassword, confirmForgotPassword,
    isAuthLoading,
    activeChatId, setActiveChatId,
    chatHistory, handleSendMessage,
    theme, toggleTheme,
    employees, hireAgent, deleteEmployee, updateEmployee,
    groups, createGroup, deleteGroup, addAgentsToGroup, removeAgentFromGroup, getUnassignedAgents,
    usageStats, isProcessing, typingAgent
  };
}
