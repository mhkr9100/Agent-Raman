
import { useState, useEffect, useCallback, useRef } from 'react';
import { Agent, Group, Message, UserProfile, Theme } from '../types';
import { dbService, STORES_ENUM } from '../services/db';
import { invokeBedrockModel, generateImage, isImageGenerationModel } from '../services/bedrockService';
import { DEFAULT_MODEL_ID, DEFAULT_CONFIG, PREDEFINED_AGENTS, PREDEFINED_GROUPS, SYSTEM_AGENT_IDS, SYSTEM_GROUP_IDS } from '../constants';
import { getCurrentUser, fetchAuthSession, signOut, signIn, signUp as amplifySignUp, confirmSignUp, resetPassword, confirmResetPassword, resendSignUpCode } from 'aws-amplify/auth';
import { Hub } from 'aws-amplify/utils';
import { logger } from '../utils/logger';
import { isLocalOnlyMode } from '../auth/cognitoConfig';
import { cloudStorageService } from '../services/cloudStorageService';
import { isLocalModel, invokeLocalModelStream } from '../services/localModelService';
import { dispatchGroupTask } from '../services/orchestrationService';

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

    setProcessingChats(prev => ({ ...prev, [activeChatId]: true }));

    try {
      const activeGroup = groups.find(g => g.id === activeChatId);
      const activeAgent = employees.find(e => e.id === activeChatId);

      let responders: Agent[] = [];

      if (activeGroup) {
        // Prism-led Refraction for groups
        const refraction = await dispatchGroupTask(prompt, activeGroup.agents, currentUser?.id);

        // Filter agents based on Prism's decision (weight > 0.3)
        responders = refraction
          .filter(r => r.weight > 0.3 && r.responseMode !== 'VOID')
          .map(r => activeGroup.agents.find(a => a.id === r.agentId))
          .filter((a): a is Agent => a !== undefined);

        // If Prism didn't pick anyone but there are mentions, fall back to mentions
        if (responders.length === 0) {
          responders = activeGroup.agents.filter(a =>
            prompt.toLowerCase().includes(`@${a.name.toLowerCase()}`)
          );
        }
      } else if (activeAgent) {
        responders = [activeAgent];
      }

      for (const responder of responders) {
        setTypingAgent(responder);

        // Check if this is an image generation model
        if (isImageGenerationModel(responder.model)) {
          // Handle image generation
          const imageResponse = await generateImage({
            prompt,
            model: responder.model,
            width: 1024,
            height: 1024,
            numberOfImages: 1
          });

          if (imageResponse.success && imageResponse.images && imageResponse.images.length > 0) {
            const aiMsg: Message = {
              id: crypto.randomUUID(),
              agent: responder,
              role: 'assistant',
              content: {
                type: 'image',
                imageUrl: `data:image/png;base64,${imageResponse.images[0]}`,
                text: `Generated image for: "${prompt}"`,
                meta: { model: responder.model, temp: 0 }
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
          } else {
            const errorMsg: Message = {
              id: crypto.randomUUID(),
              agent: responder,
              role: 'system',
              content: `⚠️ Image Generation Error: ${imageResponse.error || 'Failed to generate image'}`,
              timestamp: Date.now(),
              type: 'system'
            };
            setChatHistory(prev => ({
              ...prev,
              [activeChatId]: [...(prev[activeChatId] || []), errorMsg]
            }));
          }
        } else {
          // Handle text generation (Streaming supported)
          if (isLocalModel(responder.model)) {
            // == LOCAL STREAMING ==
            const msgId = crypto.randomUUID();
            const aiMsg: Message = {
              id: msgId,
              agent: responder,
              role: 'assistant',
              content: {
                type: 'text',
                text: '', // Start empty for streaming
                meta: { model: responder.model, temp: responder.config.temperature }
              },
              timestamp: Date.now(),
              type: 'agent'
            };

            // Add empty message to chat first
            setChatHistory(prev => ({
              ...prev,
              [activeChatId]: [...(prev[activeChatId] || []), aiMsg]
            }));

            // Start streaming
            let fullText = '';
            const stream = invokeLocalModelStream({
              prompt,
              model: responder.model,
              systemPrompt: responder.config.systemInstruction,
              temperature: responder.config.temperature,
              maxTokens: responder.config.maxTokens,
            });

            try {
              for await (const chunk of stream) {
                fullText += chunk;
                // Update message in real-time
                setChatHistory(prev => {
                  const currentMessages = prev[activeChatId] || [];
                  const updatedMessages = currentMessages.map(m => {
                    if (m.id === msgId) {
                      const currentContent = typeof m.content === 'string'
                        ? { type: 'text', text: m.content }
                        : m.content;

                      return {
                        ...m,
                        content: {
                          ...currentContent,
                          type: 'text',
                          text: fullText
                        } as any
                      };
                    }
                    return m;
                  });
                  return { ...prev, [activeChatId]: updatedMessages };
                });
              }

              // Save final completed message
              setChatHistory(prev => {
                saveChats(prev);
                return prev;
              });

              // Track stats
              setUsageStats(prev => [{
                id: crypto.randomUUID(),
                timestamp: Date.now(),
                model: responder.model,
                tokens: fullText.length / 4,
                cost: 0
              }, ...prev]);

            } catch (err: any) {
              const errorMsg: Message = {
                id: crypto.randomUUID(),
                agent: responder,
                role: 'system',
                content: `⚠️ Stream Error: ${err.message}`,
                timestamp: Date.now(),
                type: 'system'
              };
              setChatHistory(prev => ({
                ...prev,
                [activeChatId]: [...(prev[activeChatId] || []), errorMsg]
              }));
            }

          } else {
            // == CLOUD (BEDROCK) ==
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
        }
      }
    } catch (err: any) {
      logger.error('Error processing message:', err);
    } finally {
      setProcessingChats(prev => ({ ...prev, [activeChatId]: false }));
      setTypingAgent(null);
    }
  };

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

