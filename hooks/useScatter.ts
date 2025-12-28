
import { useState, useEffect, useCallback } from 'react';
import { Agent, Group, Message, UserProfile, Theme, AIModelProfile } from '../types';
import { dbService, STORES_ENUM } from '../services/db';
import { invokeBedrockModel } from '../services/bedrockService';
import { DEFAULT_MODEL_ID, BEDROCK_MODELS } from '../constants';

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

  // 1. INITIALIZATION & PERSISTENCE
  useEffect(() => {
    const loadData = async () => {
      const savedUser = await dbService.get<UserProfile>(STORES_ENUM.USER, 'profile');
      let savedEmployees = await dbService.getAll<Agent>(STORES_ENUM.AGENTS);
      let savedGroups = await dbService.getAll<Group>(STORES_ENUM.GROUPS);
      const savedChats = await dbService.get<Record<string, Message[]>>(STORES_ENUM.CHATS, 'history') || {};

      // SELF-HEALING MIGRATION: 
      // Ensure all stored agents use the 'us.' prefix required by us-east-2
      let migrationPerformed = false;
      const migrateId = (id: string) => {
        if (!id.startsWith('us.') && (id.includes('anthropic') || id.includes('meta') || id.includes('mistral') || id.includes('cohere'))) {
          migrationPerformed = true;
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

      savedGroups = savedGroups.map(group => {
        let groupChanged = false;
        const updatedAgents = group.agents.map(a => {
           const newModel = migrateId(a.model);
           if (newModel !== a.model) {
             groupChanged = true;
             return { ...a, model: newModel };
           }
           return a;
        });
        if (groupChanged) {
          const updatedGroup = { ...group, agents: updatedAgents };
          dbService.put(STORES_ENUM.GROUPS, updatedGroup);
          return updatedGroup;
        }
        return group;
      });

      if (savedUser) {
        setCurrentUser(savedUser);
        setTheme(savedUser.theme || 'light');
      }
      setEmployees(savedEmployees);
      setGroups(savedGroups);
      setChatHistory(savedChats);
    };
    loadData();
  }, []);

  const saveChats = useCallback(async (history: Record<string, Message[]>) => {
    await dbService.put(STORES_ENUM.CHATS, history, 'history');
  }, []);

  // 2. AUTH & USER
  const login = async (email: string, name: string) => {
    const user: UserProfile = { id: crypto.randomUUID(), email, name, theme: 'light' };
    await dbService.put(STORES_ENUM.USER, user, 'profile');
    setCurrentUser(user);
  };

  const logout = async () => {
    await dbService.delete(STORES_ENUM.USER, 'profile');
    setCurrentUser(null);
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

  // 3. AGENT & GROUP MANAGEMENT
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

  const createGroup = (groupData: { name: string, modelIds: string[], description?: string }) => {
    const groupAgents: Agent[] = groupData.modelIds.map(mid => {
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

  // 4. THE CORE: MESSAGE HANDLING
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
        
        if (mentions.length > 0) {
          responders = mentions;
        } else {
          // Strict Void Protocol: Silent unless mentioned
        }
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
          maxTokens: responder.config.maxTokens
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
        } else {
          const errorMsg: Message = {
            id: crypto.randomUUID(),
            agent: responder,
            role: 'system',
            content: `⚠️ Bedrock Error: ${response.error}`,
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
    currentUser, login, logout,
    activeChatId, setActiveChatId,
    chatHistory, handleSendMessage,
    theme, toggleTheme,
    employees, hireAgent, deleteEmployee, updateEmployee,
    groups, createGroup, deleteGroup,
    usageStats, isProcessing, typingAgent
  };
}
