
import { useState, useEffect, useCallback } from 'react';
import { Agent, Group, Message, UserProfile, Theme, MessageContent } from '../types';
import { MODEL_LIBRARY, DEFAULT_CONFIG } from '../constants';
import { generateSingleAgentResponse } from '../services/geminiService';
import { dbService, STORES_ENUM } from '../services/db';

export const useScatter = () => {
    const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
    const [theme, setTheme] = useState<Theme>('light');
    const [employees, setEmployees] = useState<Agent[]>([]);
    const [groups, setGroups] = useState<Group[]>([]);
    const [chatHistory, setChatHistory] = useState<Record<string, Message[]>>({});
    const [activeChatId, setActiveChatId] = useState<string>('welcome');
    const [isProcessing, setIsProcessing] = useState(false);
    const [typingAgent, setTypingAgent] = useState<Agent | null>(null);
    const [usageStats, setUsageStats] = useState<any[]>([]);

    const login = async (email: string, name: string) => {
        const id = email; 
        const user: UserProfile = { id, email, name, avatar: '', theme: 'light' };
        const savedProfile = await dbService.get<UserProfile>(STORES_ENUM.USER, id);
        if (savedProfile) {
            setCurrentUser(savedProfile);
            if (savedProfile.theme) setTheme(savedProfile.theme);
        } else {
            await dbService.put(STORES_ENUM.USER, user, id);
            setCurrentUser(user);
        }
    };

    const logout = () => {
        setCurrentUser(null);
        setEmployees([]);
        setGroups([]);
        setChatHistory({});
        setActiveChatId('welcome');
    };

    const toggleTheme = () => {
        const newTheme = theme === 'light' ? 'dark' : 'light';
        setTheme(newTheme);
        if (currentUser) {
            const updatedUser: UserProfile = { ...currentUser, theme: newTheme };
            setCurrentUser(updatedUser);
            dbService.put(STORES_ENUM.USER, updatedUser, currentUser.id);
        }
    };

    useEffect(() => {
        if (!currentUser) return;
        const loadData = async () => {
            try {
                const allAgents = await dbService.getAll<Agent>(STORES_ENUM.AGENTS);
                let userAgents = allAgents.filter(a => a.userId === currentUser.id);
                const allGroups = await dbService.getAll<Group>(STORES_ENUM.GROUPS);
                let userGroups = allGroups.filter(g => g.userId === currentUser.id);
                const historyKey = `history_${currentUser.id}`;
                let loadedChats = await dbService.get<Record<string, Message[]>>(STORES_ENUM.CHATS, historyKey) || {};
                
                setEmployees(userAgents);
                setGroups(userGroups);
                setChatHistory(loadedChats);
                const savedUsage = await dbService.get<any[]>(STORES_ENUM.USER, `usage_${currentUser.id}`) || [];
                setUsageStats(savedUsage);
            } catch (e) {
                console.error("Failed to load DB", e);
            }
        };
        loadData();
    }, [currentUser]);

    useEffect(() => { 
        if(currentUser) employees.forEach(e => dbService.put(STORES_ENUM.AGENTS, { ...e, userId: currentUser.id })); 
    }, [employees, currentUser]);

    useEffect(() => { 
        if(currentUser) groups.forEach(g => dbService.put(STORES_ENUM.GROUPS, { ...g, userId: currentUser.id })); 
    }, [groups, currentUser]);

    useEffect(() => { 
        if (currentUser) {
            const historyKey = `history_${currentUser.id}`;
            dbService.put(STORES_ENUM.CHATS, chatHistory, historyKey);
            dbService.put(STORES_ENUM.USER, usageStats, `usage_${currentUser.id}`);
        }
    }, [chatHistory, usageStats, currentUser]);

    const addMessage = useCallback((chatId: string, message: Message) => {
        setChatHistory(prev => ({
            ...prev,
            [chatId]: [...(prev[chatId] || []), message]
        }));
    }, []);

    const trackUsage = (modelId: string, tokens: number) => {
        const model = MODEL_LIBRARY.find(m => m.modelId === modelId);
        const cost = model ? (tokens / 1000000) * model.stats.completionPrice : 0;
        const entry = {
            id: Date.now().toString(),
            model: modelId,
            tokens,
            cost: cost.toFixed(6),
            timestamp: Date.now()
        };
        setUsageStats(prev => [entry, ...prev].slice(0, 50));
    };

    const handleSendMessage = async (text: string, file?: { data: string, mimeType: string }) => {
        if (!currentUser || activeChatId === 'welcome') return;

        const newMessage: Message = {
            id: Date.now().toString(),
            agent: { id: 'user', name: currentUser.name, icon: '' } as any, 
            role: 'user',
            content: file ? { type: 'image', imageUrl: file.data, mimeType: file.mimeType, text } : { type: 'text', text },
            timestamp: Date.now(),
            type: 'user'
        };

        addMessage(activeChatId, newMessage);
        let executionHistory = [...(chatHistory[activeChatId] || []), newMessage];

        const group = groups.find(g => g.id === activeChatId);
        if (group) {
            setIsProcessing(true);
            const lowerText = text.toLowerCase();
            
            // Fixed mention detection to be more robust
            const mentionedAgents = group.agents.filter(agent => {
                const name = agent.name.toLowerCase();
                const mention = `@${name}`;
                return lowerText.includes(mention);
            });

            if (mentionedAgents.length > 0) {
                 for (const agent of mentionedAgents) {
                    try {
                        setTypingAgent(agent);
                        
                        // For group messages, we prepend identity info to the instruction
                        const groupInstruction = `Your name is ${agent.name}. You are part of a group chat. Only respond to relevant queries.
${agent.config.systemInstruction}`;

                        const agentWithContext = {
                            ...agent,
                            config: { ...agent.config, systemInstruction: groupInstruction }
                        };

                        const responseContent = await generateSingleAgentResponse(executionHistory, agentWithContext, group.agents.filter(a => a.id !== agent.id));
                        
                        if (responseContent) {
                            const agentMsg: Message = { 
                                id: `${Date.now()}-${agent.id}`, 
                                agent, 
                                role: 'assistant',
                                content: { type: 'text', text: responseContent }, 
                                timestamp: Date.now(),
                                type: 'agent' 
                            };
                            executionHistory.push(agentMsg);
                            addMessage(activeChatId, agentMsg);
                            trackUsage(agent.model, responseContent.length / 4);
                        }
                    } catch (err) { console.error(err); }
                 }
            }
            setIsProcessing(false);
            setTypingAgent(null);
        } else {
            setIsProcessing(true);
            const agent = employees.find(e => e.id === activeChatId);
            if (agent) {
                 setTypingAgent(agent);
                 const responseContent = await generateSingleAgentResponse(executionHistory, agent);
                 if (responseContent) {
                     addMessage(activeChatId, { 
                         id: Date.now().toString(), 
                         agent, 
                         role: 'assistant',
                         content: { type: 'text', text: responseContent }, 
                         timestamp: Date.now(),
                         type: 'agent' 
                     });
                     trackUsage(agent.model, responseContent.length / 4);
                 }
            }
            setIsProcessing(false);
            setTypingAgent(null);
        }
    };

    const hireAgent = (agentData: Omit<Agent, 'id' | 'type' | 'userId' | 'createdAt'>) => {
        if (!currentUser) return null;
        const newAgent: Agent = { 
            ...agentData, 
            id: `agent-${Date.now()}`, 
            type: 'agent', 
            userId: currentUser.id,
            createdAt: Date.now()
        };
        setEmployees(prev => [...prev, newAgent]);
        dbService.put(STORES_ENUM.AGENTS, newAgent);
        setActiveChatId(newAgent.id);
        return newAgent;
    };

    const createGroup = (groupData: { name: string, modelIds: string[], description?: string }) => {
        if (!currentUser) return;
        const newGroupId = `group-${Date.now()}`;
        
        const groupAgents: Agent[] = groupData.modelIds.map((mid, idx) => {
            const model = MODEL_LIBRARY.find(m => m.modelId === mid) || MODEL_LIBRARY[0];
            return {
                id: `agent-${Date.now()}-${idx}`,
                userId: currentUser.id,
                name: model.name,
                role: model.tags[0],
                icon: '',
                model: model.modelId,
                provider: model.provider,
                config: { ...DEFAULT_CONFIG },
                createdAt: Date.now(),
                type: 'agent'
            };
        });

        const newGroup: Group = {
            id: newGroupId,
            userId: currentUser.id,
            name: groupData.name,
            type: 'project',
            agents: groupAgents,
            lastActivity: Date.now(),
            description: groupData.description || ''
        };

        setGroups(prev => [...prev, newGroup]);
        dbService.put(STORES_ENUM.GROUPS, newGroup);
        
        setChatHistory(prev => ({ 
            ...prev, 
            [newGroupId]: [{ 
                id: `sys-${Date.now()}`, 
                agent: { name: 'System', icon: '' } as any, 
                role: 'assistant',
                content: { type: 'text', text: `Group **${newGroup.name}** initialized with ${groupAgents.length} agents.` }, 
                timestamp: Date.now(),
                type: 'agent' 
            }] 
        }));
        setActiveChatId(newGroupId);
    };
    
    const deleteEmployee = (id: string) => {
        setEmployees(prev => prev.filter(e => e.id !== id));
        dbService.delete(STORES_ENUM.AGENTS, id);
        if(activeChatId === id) setActiveChatId('welcome');
    };

    const deleteGroup = (id: string) => {
        setGroups(prev => prev.filter(g => g.id !== id));
        dbService.delete(STORES_ENUM.GROUPS, id);
        if(activeChatId === id) setActiveChatId('welcome');
    };

    const updateEmployee = (updated: Agent) => {
        setEmployees(prev => prev.map(e => e.id === updated.id ? updated : e));
        dbService.put(STORES_ENUM.AGENTS, updated);
    };

    return {
        currentUser, login, logout,
        userProfile: currentUser || { id: 'guest', name: 'Guest', email: '', avatar: '', theme: 'light' },
        employees, groups,
        activeChatId, setActiveChatId,
        chatHistory, isProcessing, typingAgent,
        usageStats,
        handleSendMessage, hireAgent, createGroup,
        deleteEmployee, deleteGroup, updateEmployee,
        theme, toggleTheme
    };
};
