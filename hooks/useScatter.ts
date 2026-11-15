
import { useState, useEffect, useCallback, useRef } from 'react';
import { Agent, Group, Message, UserProfile, Theme, ToolCall } from '../types';
import { dbService, STORES_ENUM } from '../services/db';
import { invokeBedrockModel, generateImage, isImageGenerationModel } from '../services/bedrockService';
import { DEFAULT_MODEL_ID, DEFAULT_CONFIG, PREDEFINED_AGENTS, PREDEFINED_GROUPS, SYSTEM_AGENT_IDS, SYSTEM_GROUP_IDS, AGENTS } from '../constants';
import { getCurrentUser, fetchAuthSession, signOut, signIn, signUp as amplifySignUp, confirmSignUp, resetPassword, confirmResetPassword, resendSignUpCode } from 'aws-amplify/auth';
import { Hub } from 'aws-amplify/utils';
import { logger } from '../utils/logger';
import { isLocalOnlyMode } from '../auth/cognitoConfig';
import { cloudStorageService } from '../services/cloudStorageService';
import { isLocalModel, invokeLocalModelStream } from '../services/localModelService';
import { dispatchGroupTask, generateSingleAgentResponse } from '../services/geminiService';
import { executeToolBackend } from '../services/toolService';

// Local user profile for local-only mode
const LOCAL_USER: UserProfile = {
  id: 'local-user',
  email: 'local@localhost',
  name: 'Local User',
  theme: 'dark'
};

export function useScatter() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [employees, setEmployees] = useState<Agent[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [activeChatId, setActiveChatId] = useState<string>('welcome');
  const [chatHistory, setChatHistory] = useState<Record<string, Message[]>>({});
  const [theme, setTheme] = useState<Theme>('dark');
  const [usageStats, setUsageStats] = useState<any[]>([]);
  const [processingChats, setProcessingChats] = useState<Record<string, boolean>>({});
  const [typingAgent, setTypingAgent] = useState<Agent | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<number | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [prismStatus, setPrismStatus] = useState<string>('');
  const [orchestrationWeights, setOrchestrationWeights] = useState<Record<string, number>>({});
  const [agentModes, setAgentModes] = useState<Record<string, any>>({});
  const [typingAgents, setTypingAgents] = useState<any[]>([]);
  const syncTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Check if running in local-only mode
  const localMode = isLocalOnlyMode();

  // Check if cloud sync is configured
  const cloudSyncEnabled = cloudStorageService.isConfigured() && !localMode;

  // Sync user state with Cognito (or use local user)
  const checkUser = useCallback(async () => {
    // Add timeout to prevent infinite loading
    const timeoutId = setTimeout(() => {
      logger.debug('Auth check timeout - setting loading to false');
      setIsAuthLoading(false);
    }, 5000);

    // In local-only mode, use local user immediately
    if (localMode) {
      logger.debug('Local-only mode: using local user');
      setCurrentUser(LOCAL_USER);
      clearTimeout(timeoutId);
      setIsAuthLoading(false);
      return;
    }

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
  }, [theme, localMode]);

  // 1. AMPLIFY AUTH LISTENER (skip in local mode)
  useEffect(() => {
    checkUser();

    // Skip Hub listener in local mode
    if (localMode) return;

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
  }, [checkUser, localMode]);

  // Cloud sync function
  const syncWithCloud = useCallback(async () => {
    if (!cloudSyncEnabled || isSyncing) return;

    setIsSyncing(true);
    setSyncError(null);

    try {
      const result = await cloudStorageService.sync();
      if (result.success) {
        setLastSyncTime(Date.now());
        // Reload local data after sync
        const updatedAgents = await dbService.getAll<Agent>(STORES_ENUM.AGENTS);
        const updatedGroups = await dbService.getAll<Group>(STORES_ENUM.GROUPS);
        const updatedChats = await dbService.get<Record<string, Message[]>>(STORES_ENUM.CHATS, 'history') || {};
        setEmployees(updatedAgents);
        setGroups(updatedGroups);
        setChatHistory(updatedChats);
        logger.info('Cloud sync completed', result);
      } else {
        setSyncError(result.error || 'Sync failed');
        logger.warn('Cloud sync failed', result.error);
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      setSyncError(errorMsg);
      logger.error('Cloud sync error', error);
    } finally {
      setIsSyncing(false);
    }
  }, [cloudSyncEnabled, isSyncing]);

  // Schedule auto-sync (every 5 minutes when enabled)
  useEffect(() => {
    if (!cloudSyncEnabled || !currentUser) return;

    // Initial sync after login
    syncWithCloud();

    // Set up periodic sync
    syncTimeoutRef.current = setInterval(() => {
      syncWithCloud();
    }, 5 * 60 * 1000); // 5 minutes

    return () => {
      if (syncTimeoutRef.current) {
        clearInterval(syncTimeoutRef.current);
      }
    };
  }, [cloudSyncEnabled, currentUser]);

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

      // Filter out any existing system agents/groups from the database
      const userEmployees = savedEmployees.filter(e => !e.isSystem);
      const userGroups = savedGroups.filter(g => !g.isSystem);

      // Clean up the DB: remove any agents/groups marked as system
      const systemAgentsToRemove = savedEmployees.filter(e => e.isSystem);
      const systemGroupsToRemove = savedGroups.filter(g => g.isSystem);

      for (const agent of systemAgentsToRemove) {
        await dbService.delete(STORES_ENUM.AGENTS, agent.id);
        logger.info(`Removed legacy system agent: ${agent.name}`);
      }
      for (const group of systemGroupsToRemove) {
        await dbService.delete(STORES_ENUM.GROUPS, group.id);
        logger.info(`Removed legacy system group: ${group.name}`);
      }

      // Initialize predefined system agents if they don't exist (currently empty in constants)
      const systemAgentIds = Object.values(SYSTEM_AGENT_IDS) as string[];
      const existingSystemAgentIds = userEmployees.filter(e => e.isSystem).map(e => e.id);
      const currentEmployees = [...userEmployees];

      for (const agentId of systemAgentIds) {
        if (!existingSystemAgentIds.includes(agentId)) {
          const predefinedAgent = (PREDEFINED_AGENTS as any)[agentId];
          if (predefinedAgent) {
            const newAgent: Agent = {
              ...predefinedAgent,
              createdAt: Date.now(),
            };
            currentEmployees.push(newAgent);
            await dbService.put(STORES_ENUM.AGENTS, newAgent);
            logger.info(`Initialized system agent: ${newAgent.name}`);
          }
        }
      }

      // Initialize predefined system groups if they don't exist (currently empty in constants)
      const systemGroupIds = Object.values(SYSTEM_GROUP_IDS) as string[];
      const existingSystemGroupIds = userGroups.filter(g => g.isSystem).map(g => g.id);
      const currentGroups = [...userGroups];

      for (const groupId of systemGroupIds) {
        if (!existingSystemGroupIds.includes(groupId)) {
          const predefinedGroup = (PREDEFINED_GROUPS as any)[groupId];
          if (predefinedGroup) {
            const groupAgents = Object.values(SYSTEM_AGENT_IDS)
              .map(id => currentEmployees.find(e => e.id === id))
              .filter((a): a is Agent => a !== undefined);

            const newGroup: Group = {
              ...predefinedGroup,
              agents: groupAgents,
              lastActivity: Date.now(),
            };
            currentGroups.push(newGroup);
            await dbService.put(STORES_ENUM.GROUPS, newGroup);
            logger.info(`Initialized system group: ${newGroup.name}`);
          }
        }
      }

      setEmployees(currentEmployees);
      setGroups(currentGroups);
      setChatHistory(savedChats);
    };
    loadData();
  }, []);

  const saveChats = useCallback(async (history: Record<string, Message[]>) => {
    await dbService.put(STORES_ENUM.CHATS, history, 'history');
  }, []);

  // 3. AUTH ACTIONS (Email/Password) - No-op in local mode
  const login = async (email: string, password: string) => {
    if (localMode) {
      logger.debug('Local mode: skipping login');
      return;
    }
    await signIn({
      username: email,
      password: password
    });
    await checkUser();
  };

  const signUp = async (email: string, password: string, name: string) => {
    if (localMode) {
      logger.debug('Local mode: skipping signUp');
      return;
    }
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
    if (localMode) {
      logger.debug('Local mode: skipping confirmSignUp');
      return;
    }
    await confirmSignUp({
      username: email,
      confirmationCode: code
    });
    // Auto sign-in is handled by Amplify
    await checkUser();
  };

  const resendConfirmationCode = async (email: string) => {
    if (localMode) {
      logger.debug('Local mode: skipping resendCode');
      return;
    }
    await resendSignUpCode({ username: email });
  };

  const logout = async () => {
    if (localMode) {
      logger.debug('Local mode: skipping logout');
      return;
    }
    await signOut();
  };

  const forgotPassword = async (email: string) => {
    if (localMode) {
      logger.debug('Local mode: skipping forgotPassword');
      return;
    }
    await resetPassword({ username: email });
  };

  const confirmForgotPassword = async (email: string, code: string, newPassword: string) => {
    if (localMode) {
      logger.debug('Local mode: skipping confirmForgotPassword');
      return;
    }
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
  const hireAgent = async (agentData: Omit<Agent, 'id' | 'userId' | 'createdAt'>) => {
    const newAgent: Agent = {
      ...agentData,
      id: crypto.randomUUID(),
      userId: currentUser?.id || 'anon',
      createdAt: Date.now()
    };
    const updated = [...employees, newAgent];
    setEmployees(updated);
    await dbService.put(STORES_ENUM.AGENTS, newAgent);

    // Sync to cloud if enabled
    if (cloudSyncEnabled) {
      cloudStorageService.createCloudAgent(newAgent).catch(err => logger.warn('Cloud agent create failed', err));
    }

    return newAgent;
  };

  const recruitAgent = useCallback(async (data: any) => {
    const newAgent: Agent = {
      ...data,
      id: `agent-${Date.now()}`,
      userId: currentUser?.id || 'anon',
      createdAt: Date.now(),
      model: data.modelId || DEFAULT_MODEL_ID,
      config: data.config || DEFAULT_CONFIG
    };

    setEmployees(prev => [...prev, newAgent]);
    await dbService.put(STORES_ENUM.AGENTS, newAgent);

    if (cloudSyncEnabled) {
      cloudStorageService.createCloudAgent(newAgent).catch(err => logger.warn('Cloud agent recruitment sync failed', err));
    }

    setActiveChatId(newAgent.id);
    return newAgent;
  }, [currentUser, cloudSyncEnabled]);

  const deleteEmployee = async (id: string) => {
    // Prevent deletion of system agents
    const agent = employees.find(e => e.id === id);
    if (agent?.isSystem) {
      logger.warn(`Cannot delete system agent: ${agent.name}`);
      return;
    }

    const updated = employees.filter(e => e.id !== id);
    setEmployees(updated);
    await dbService.delete(STORES_ENUM.AGENTS, id);

    // Track deletion for sync
    if (cloudSyncEnabled) {
      cloudStorageService.trackChange({ type: 'delete', entity: 'agent', id });
      cloudStorageService.deleteCloudAgent(id).catch(err => logger.warn('Cloud agent delete failed', err));
    }

    if (activeChatId === id) setActiveChatId('welcome');
  };

  const updateEmployee = async (agent: Agent) => {
    const updated = employees.map(e => e.id === agent.id ? agent : e);
    setEmployees(updated);
    await dbService.put(STORES_ENUM.AGENTS, agent);

    // Sync to cloud if enabled
    if (cloudSyncEnabled) {
      cloudStorageService.updateCloudAgent(agent.id, agent).catch(err => logger.warn('Cloud agent update failed', err));
    }
  };

  const createGroup = async (groupData: { name: string, agentIds: string[], description?: string }) => {
    // Get the actual agent objects from employees list
    const groupAgents: Agent[] = groupData.agentIds
      .map(id => employees.find(e => e.id === id))
      .filter((agent): agent is Agent => agent !== undefined);

    if (groupAgents.length === 0) return;

    // Add Prism as default orchestrator in all groups if it exists
    const prismId = (SYSTEM_AGENT_IDS as any).PRISM || 'prism-core';
    const prismAgent = employees.find(e => e.id === prismId);
    const allAgents = prismAgent && !groupAgents.some(a => a.id === prismId)
      ? [prismAgent, ...groupAgents]
      : groupAgents;

    const newGroup: Group = {
      id: crypto.randomUUID(),
      userId: currentUser?.id || 'anon',
      name: groupData.name,
      description: groupData.description,
      agents: allAgents,
      lastActivity: Date.now(),
      type: 'project'
    };

    const updated = [...groups, newGroup];
    setGroups(updated);
    await dbService.put(STORES_ENUM.GROUPS, newGroup);

    // Sync to cloud if enabled
    if (cloudSyncEnabled) {
      cloudStorageService.createCloudGroup(newGroup).catch(err => logger.warn('Cloud group create failed', err));
    }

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

    // Sync to cloud if enabled
    if (cloudSyncEnabled) {
      cloudStorageService.updateCloudGroup(groupId, updatedGroup).catch(err => logger.warn('Cloud group update failed', err));
    }
  };

  const removeAgentFromGroup = async (groupId: string, agentId: string) => {
    const group = groups.find(g => g.id === groupId);
    if (!group) return;

    // Prevent removing system agents from system groups
    if (group.isSystem) {
      const agent = group.agents.find(a => a.id === agentId);
      if (agent?.isSystem) {
        logger.warn(`Cannot remove system agent from system group: ${agent.name}`);
        return;
      }
    }

    const updatedGroup: Group = {
      ...group,
      agents: group.agents.filter(a => a.id !== agentId),
      lastActivity: Date.now()
    };

    const updatedGroups = groups.map(g => g.id === groupId ? updatedGroup : g);
    setGroups(updatedGroups);
    await dbService.put(STORES_ENUM.GROUPS, updatedGroup);

    // Sync to cloud if enabled
    if (cloudSyncEnabled) {
      cloudStorageService.updateCloudGroup(groupId, updatedGroup).catch(err => logger.warn('Cloud group update failed', err));
    }
  };

  // Get agents that are not in any group
  const getUnassignedAgents = useCallback((): Agent[] => {
    const assignedAgentIds = new Set(groups.flatMap(g => g.agents.map(a => a.id)));
    return employees.filter(e => !assignedAgentIds.has(e.id));
  }, [employees, groups]);

  const deleteGroup = async (id: string) => {
    // Prevent deletion of system groups
    const group = groups.find(g => g.id === id);
    if (group?.isSystem) {
      logger.warn(`Cannot delete system group: ${group.name}`);
      return;
    }

    const updated = groups.filter(g => g.id !== id);
    setGroups(updated);
    await dbService.delete(STORES_ENUM.GROUPS, id);

    // Track deletion for sync
    if (cloudSyncEnabled) {
      cloudStorageService.trackChange({ type: 'delete', entity: 'group', id });
      cloudStorageService.deleteCloudGroup(id).catch(err => logger.warn('Cloud group delete failed', err));
    }

    if (activeChatId === id) setActiveChatId('welcome');
  };

  const handleExecuteCommand = async (chatId: string, messageId: string, toolCall: ToolCall) => {
    // 1. Update UI to show executing
    setChatHistory(prev => ({
      ...prev,
      [chatId]: prev[chatId].map(m => m.id === messageId ? {
        ...m,
        content: { ...(typeof m.content === 'string' ? { type: 'text', text: m.content } : m.content), isExecuting: true }
      } : m)
    }));

    try {
      // 2. Execute on backend
      const result = await executeToolBackend(toolCall);

      // 3. Add result as system/assistant feedback
      const feedbackMsg: Message = {
        id: crypto.randomUUID(),
        agent: AGENTS.PRISM,
        role: 'system',
        content: {
          type: 'text',
          text: `[SYSTEM] Directive: ${toolCall.name} executed.\nResult: ${result}`,
          responseMode: 'VOID'
        },
        timestamp: Date.now(),
        type: 'system'
      };

      setChatHistory(prev => {
        const updated = {
          ...prev,
          [chatId]: [...prev[chatId], feedbackMsg]
        };
        saveChats(updated);
        return updated;
      });
    } catch (e: any) {
      logger.error('Tool execution failed', e);
    } finally {
      // 4. Remove executing state
      setChatHistory(prev => ({
        ...prev,
        [chatId]: prev[chatId].map(m => m.id === messageId ? {
          ...m,
          content: { ...(typeof m.content === 'string' ? { type: 'text', text: m.content } : m.content), isExecuting: false }
        } : m)
      }));
    }
  };

  const handleSendMessage = useCallback(async (text: string) => {
    const chatId = activeChatId;
    if (!currentUser || chatId === 'welcome') return;

    // 1. User Message Production
    const userMsg: Message = {
      id: crypto.randomUUID(),
      agent: { name: currentUser.name, icon: '👤', role: 'Author', type: 'user' } as any,
      content: { type: 'text', text },
      role: 'user',
      timestamp: Date.now(),
      type: 'user'
    };

    setChatHistory(prev => {
      const updated = { ...prev, [chatId]: [...(prev[chatId] || []), userMsg] };
      saveChats(updated);
      return updated;
    });

    const activeGroup = groups.find(g => g.id === chatId);
    const activeAgent = employees.find(e => e.id === chatId);

    setProcessingChats(prev => ({ ...prev, [chatId]: true }));

    try {
      if (activeGroup) {
        setPrismStatus("Refracting Intent...");
        const activations = await dispatchGroupTask(text, activeGroup.agents);

        // Visual Feedback for weights
        const weights: Record<string, number> = {};
        const modes: Record<string, any> = {};
        activations.forEach((a: any) => {
          weights[a.agentId] = a.weight;
          modes[a.agentId] = a.responseMode;
        });
        setOrchestrationWeights(weights);
        setAgentModes(modes);

        const activeAssignments = activations.filter((a: any) => a.responseMode !== 'VOID' && a.weight > 0.2);

        if (activeAssignments.length > 0) {
          setPrismStatus(`Synchronizing ${activeAssignments.length} Units...`);
          setTypingAgents(activeAssignments.map((a: any) => activeGroup.agents.find(ea => ea.id === a.agentId)));

          await Promise.all(activeAssignments.map(async (a: any) => {
            const target = activeGroup.agents.find(ea => ea.id === a.agentId);
            if (!target) return;

            const response = await generateSingleAgentResponse(
              chatHistory[chatId] || [],
              target,
              activeGroup.agents,
              a.tasks,
              a.responseMode
            );

            if (response && response.content) {
              const msg: Message = {
                id: crypto.randomUUID(),
                agent: target,
                content: response.content,
                role: 'assistant',
                timestamp: Date.now(),
                type: 'agent',
                stats: {
                  model: target.model,
                  inputTokens: response.inputTokens || 0,
                  outputTokens: response.outputTokens || 0
                }
              };
              setChatHistory(prev => {
                const updated = { ...prev, [chatId]: [...(prev[chatId] || []), msg] };
                saveChats(updated);
                return updated;
              });
            }
          }));
        } else {
          // Fallback to mentions
          const mentionedAgents = activeGroup.agents.filter(a => text.toLowerCase().includes(`@${a.name.toLowerCase()}`));
          if (mentionedAgents.length > 0) {
            setTypingAgents(mentionedAgents);
            await Promise.all(mentionedAgents.map(async (target) => {
              const response = await generateSingleAgentResponse(chatHistory[chatId] || [], target);
              if (response && response.content) {
                const msg: Message = {
                  id: crypto.randomUUID(),
                  agent: target,
                  content: response.content,
                  role: 'assistant',
                  timestamp: Date.now(),
                  type: 'agent',
                  stats: {
                    model: target.model,
                    inputTokens: response.inputTokens || 0,
                    outputTokens: response.outputTokens || 0
                  }
                };
                setChatHistory(prev => ({ ...prev, [chatId]: [...(prev[chatId] || []), msg] }));
              }
            }));
          }
        }
      } else if (activeAgent) {
        setTypingAgent(activeAgent);
        const response = await generateSingleAgentResponse(chatHistory[chatId] || [], activeAgent);
        if (response && response.content) {
          const msg: Message = {
            id: crypto.randomUUID(),
            agent: activeAgent,
            content: response.content,
            role: 'assistant',
            timestamp: Date.now(),
            type: 'agent',
            stats: {
              model: activeAgent.model,
              inputTokens: response.inputTokens || 0,
              outputTokens: response.outputTokens || 0
            }
          };
          setChatHistory(prev => {
            const updated = { ...prev, [chatId]: [...(prev[chatId] || []), msg] };
            saveChats(updated);
            return updated;
          });
        }
      }
    } catch (e: any) {
      logger.error('Message handling failed', e);
    } finally {
      setProcessingChats(prev => ({ ...prev, [chatId]: false }));
      setPrismStatus("");
      setTypingAgents([]);
      setTypingAgent(null);
      setTimeout(() => {
        setOrchestrationWeights({});
        setAgentModes({});
      }, 4000);
    }
  }, [currentUser, activeChatId, employees, groups, chatHistory, saveChats]);

  // Export/Import functions for offline data transfer
  const exportData = async (): Promise<string> => {
    return cloudStorageService.exportLocalData();
  };

  const importData = async (jsonData: string) => {
    const result = await cloudStorageService.importLocalData(jsonData);
    if (result.success) {
      // Reload data after import
      const updatedAgents = await dbService.getAll<Agent>(STORES_ENUM.AGENTS);
      const updatedGroups = await dbService.getAll<Group>(STORES_ENUM.GROUPS);
      const updatedChats = await dbService.get<Record<string, Message[]>>(STORES_ENUM.CHATS, 'history') || {};
      setEmployees(updatedAgents);
      setGroups(updatedGroups);
      setChatHistory(updatedChats);
    }
    return result;
  };

  // Clear chat history for a specific ID (used by Intervals feature)
  const clearChat = (chatId: string) => {
    setChatHistory(prev => {
      const newHistory = { ...prev };
      delete newHistory[chatId];
      saveChats(newHistory);
      return newHistory;
    });
  };

  return {
    currentUser, login, signUp, confirmSignUpCode, resendConfirmationCode, logout,
    forgotPassword, confirmForgotPassword,
    isAuthLoading,
    activeChatId, setActiveChatId,
    chatHistory, setChatHistory, handleSendMessage,
    clearChat, // New: for Intervals
    theme, toggleTheme,
    employees, hireAgent, deleteEmployee, updateEmployee,
    groups, createGroup, deleteGroup, addAgentsToGroup, removeAgentFromGroup, getUnassignedAgents,
    usageStats, processingChats, typingAgent,
    recruitAgent,
    prismStatus, typingAgents, handleExecuteCommand,
    // Cloud sync
    cloudSyncEnabled,
    isSyncing,
    lastSyncTime,
    syncError,
    syncWithCloud,
    // Export/Import
    exportData,
    importData,
  };
}

