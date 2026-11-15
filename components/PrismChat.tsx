import React, { useState, useRef, useEffect } from 'react';
import { Agent, Message, Group, GlobalTask } from '../types';
import { InputBar } from './InputBar';
import { LoadingSpinner } from './LoadingSpinner';
import {
    parseAgentSuggestion,
    AgentSuggestion
} from '../prism/prismConfig';

export interface PrismChatProps {
    messages: Message[];
    onSendMessage: (message: string) => void;
    isProcessing: boolean;
    onHireAgent?: (suggestion: AgentSuggestion) => void;
    onAddAgent?: () => void;
    onViewInfo?: () => void;
    agents?: Agent[];
    groups?: Group[];
    onCreateTask?: (task: Omit<GlobalTask, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => void;
}

export const PrismChat: React.FC<PrismChatProps> = ({
    messages,
    onSendMessage,
    isProcessing,
    onHireAgent,
    onAddAgent,
    onViewInfo,
    agents = [],
    groups = [],
    onCreateTask
}) => {
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const [showWelcome, setShowWelcome] = useState(messages.length === 0);
    const [loadingIndex, setLoadingIndex] = useState(0);

    useEffect(() => {
        if (!isProcessing) {
            setLoadingIndex(0);
            return;
        }
        const interval = setInterval(() => {
            setLoadingIndex(prev => (prev + 1) % 4);
        }, 2000);
        return () => clearInterval(interval);
    }, [isProcessing]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        setShowWelcome(messages.length === 0);
    }, [messages.length]);

    const handleSend = (message: string) => {
        setShowWelcome(false);
        onSendMessage(message);
    };

    // Parse special commands from Prism responses
    const parseCommands = (content: string) => {
        const agentSuggestion = parseAgentSuggestion(content);
        return { agentSuggestion };
    };

    // Remove command syntax and any leaked system prompt sections from display text
    const cleanDisplayText = (text: string) => {
        let cleaned = text
            // Remove AGENT_SUGGESTION with any JSON content (this is rendered as a card)
            .replace(/\|\|AGENT_SUGGESTION:[\s\S]*?\|{2}/g, '')
            // Remove other command patterns
            .replace(/\|\|SUGGEST_AGENT_FULL:\s*\{[\s\S]*?\}\|\|/g, '')
            .replace(/\|\|SUGGEST_AGENT:[^|]+\|[^|]+\|[^|]+\|\|/g, '')
            .replace(/\|\|SUGGEST_CUSTOM_GROUP:[\s\S]*?\|\|/g, '')
            .replace(/\|\|ROUTE:[^|]+\|[^|]+\|\|/g, '')
            .replace(/\|\|EXECUTION_PLAN:[\s\S]*?\|\|/g, '')
            .replace(/\|\|ACTIVATE_COUNCIL:[\s\S]*?\|\|/g, '')
            // Remove system prompt leaks (headers, instructions)
            .replace(/BRAINS:[\s\S]*?(?=\n\n|$)/gi, '')
            .replace(/AVAILABLE BRAINS[\s\S]*?(?=\n\n|$)/gi, '')
            .replace(/SYSTEM PROMPT FORMAT:[\s\S]*?(?=\|\||$)/gi, '')
            .replace(/OUTPUT ONLY this format[^\n]*/gi, '')
            .replace(/DO NOT OUTPUT ANY OTHER TEXT[^\n]*/gi, '')
            // NOTE: We now explicitly ALLOW # Role, # Instructions, etc. to be displayed

            // Clean up multiple newlines and whitespace
            .replace(/\n{3,}/g, '\n\n')
            .trim();

        // Return cleaned text (allow short messages like "Check this")
        return cleaned;
    };

    return (
        <div className="flex-1 flex flex-col bg-[#0D1117] overflow-hidden">
            {/* Header */}
            <header className="h-14 px-4 flex items-center gap-3 bg-[#161B22] border-b border-[#30363D] flex-shrink-0">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#58A6FF] to-[#7C3AED] flex items-center justify-center shadow-lg">
                    <PrismLogo />
                </div>
                <div className="flex-1 min-w-0">
                    <h1 className="text-[#F0F6FC] font-semibold text-sm">Prism</h1>
                    <p className="text-[10px] text-[#8B949E]">Agent Creator</p>
                </div>
                {onViewInfo && (
                    <button
                        onClick={onViewInfo}
                        className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                        title="Prism Info"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </button>
                )}
            </header>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto px-4 py-6">
                {showWelcome ? (
                    <WelcomeScreen onQuickAction={handleSend} />
                ) : (
                    <div className="max-w-3xl mx-auto space-y-4">
                        {messages.map((msg) => (
                            <MessageBubble
                                key={msg.id}
                                message={msg}
                                onHireAgent={onHireAgent}
                                parseCommands={parseCommands}
                                cleanDisplayText={cleanDisplayText}
                            />
                        ))}

                        {isProcessing && (
                            <div className="flex items-center gap-3 p-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#58A6FF] to-[#7C3AED] flex items-center justify-center shadow-lg shadow-cyan-500/20 relative overflow-hidden">
                                    <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                                    <div className="relative z-10">
                                        <PrismLogo size={16} />
                                    </div>
                                </div>
                                <div className="flex flex-col justify-center">
                                    <div className="flex items-center gap-2 text-[#F0F6FC] font-medium text-xs">
                                        <LoadingSpinner width={16} height={16} />
                                        <span className="animate-pulse">
                                            {['Thinking...', 'Creating agent...', 'Almost there...', 'Processing...'][loadingIndex]}
                                        </span>
                                    </div>
                                    <p className="text-[10px] text-[#8B949E] ml-6">Generating agent suggestion...</p>
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>
                )}
            </div>

            {/* Input */}
            <div className="flex-shrink-0 border-t border-[#30363D] bg-[#161B22]">
                <div className="max-w-3xl mx-auto">
                    <InputBar
                        onSend={handleSend}
                        onCreateTask={onCreateTask}
                        disabled={isProcessing}
                        placeholder="Describe the agent you need..."
                        agents={agents}
                        groups={groups}
                    />
                </div>
            </div>
        </div>
    );
};

// Welcome Screen Component
const WelcomeScreen: React.FC<{ onQuickAction: (message: string) => void }> = ({ onQuickAction }) => (
    <div className="flex-1 flex flex-col items-center justify-center max-w-2xl mx-auto px-4">
        {/* Animated Prism Logo */}
        <div className="w-24 h-24 mb-6 relative">
            <div className="absolute inset-0 bg-[#21262D] rounded-2xl animate-pulse" />
            <div className="absolute inset-0 flex items-center justify-center">
                <svg viewBox="0 0 64 64" className="w-16 h-16">
                    <path d="M12 52L32 12L52 52H12Z" stroke="#F0F6FC" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M4 32H18" stroke="#F0F6FC" strokeWidth="2" strokeLinecap="round" />
                    <path d="M42 24L58 16" stroke="#F0F6FC" strokeWidth="2" strokeLinecap="round" />
                    <path d="M44 32H60" stroke="#F0F6FC" strokeWidth="2" strokeLinecap="round" />
                    <path d="M42 40L58 48" stroke="#F0F6FC" strokeWidth="2" strokeLinecap="round" />
                </svg>
            </div>
        </div>

        <h1 className="text-2xl font-bold text-[#F0F6FC] mb-2">Welcome to Prism</h1>
        <p className="text-[#8B949E] text-center mb-8 max-w-md">
            Tell me what kind of agent you need, and I'll create one for you.
        </p>

        {/* Capability Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full mb-8">
            <CapabilityCard
                icon={<TeamIcon />}
                title="Team Building"
                description="Help me build a team for my project"
                onClick={() => onQuickAction("I need help building an AI team for my software development project")}
            />
            <CapabilityCard
                icon={<RouteIcon />}
                title="Task Routing"
                description="Route my complex task to specialists"
                onClick={() => onQuickAction("I have a complex task that needs multiple AI specialists")}
            />
            <CapabilityCard
                icon={<AnalyzeIcon />}
                title="Analysis"
                description="Analyze and break down a problem"
                onClick={() => onQuickAction("Help me analyze and break down this problem into manageable subtasks")}
            />
            <CapabilityCard
                icon={<SpectrumIcon />}
                title="Model Selection"
                description="Recommend the best model for my task"
                onClick={() => onQuickAction("Which AI model should I use for writing technical documentation?")}
            />
        </div>

        <p className="text-xs text-[#8B949E] text-center">
            Just describe your task and Prism will suggest an agent
        </p>
    </div>
);

// Capability Card
const CapabilityCard: React.FC<{
    icon: React.ReactNode;
    title: string;
    description: string;
    onClick: () => void;
}> = ({ icon, title, description, onClick }) => (
    <button
        onClick={onClick}
        className="p-4 bg-[#161B22] border border-[#30363D] rounded-xl hover:border-[#58A6FF]/50 transition-all text-left group"
    >
        <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#21262D] flex items-center justify-center text-[#58A6FF] group-hover:bg-[#58A6FF]/10 transition-colors">
                {icon}
            </div>
            <div>
                <h3 className="text-sm font-medium text-[#F0F6FC]">{title}</h3>
                <p className="text-xs text-[#8B949E] mt-0.5">{description}</p>
            </div>
        </div>
    </button>
);

// Message Bubble Component
const MessageBubble: React.FC<{
    message: Message;
    onHireAgent?: (suggestion: AgentSuggestion) => void;
    parseCommands: (content: string) => {
        agentSuggestion: AgentSuggestion | null;
    };
    cleanDisplayText: (text: string) => string;
}> = ({ message, onHireAgent, parseCommands, cleanDisplayText }) => {
    const isUser = message.role === 'user';
    const content = typeof message.content === 'string' ? message.content : message.content.text || '';

    const commands = !isUser ? parseCommands(content) : null;
    const displayText = !isUser ? cleanDisplayText(content) : content;

    return (
        <div className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
            {!isUser && (
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#58A6FF] to-[#7C3AED] flex items-center justify-center flex-shrink-0">
                    <PrismLogo size={16} />
                </div>
            )}

            <div className={`max-w-[80%] ${isUser ? 'order-first' : ''}`}>
                <div className={`px-4 py-3 rounded-2xl ${isUser
                    ? 'bg-gradient-to-r from-[#58A6FF] to-[#7C3AED] text-white rounded-br-sm'
                    : 'bg-[#161B22] text-[#F0F6FC] border border-[#30363D] rounded-bl-sm'
                    }`}>
                    <p className="text-sm whitespace-pre-wrap">{displayText}</p>
                </div>

                {/* Agent Suggestion Card */}
                {commands?.agentSuggestion && onHireAgent && (
                    <AgentSuggestionCard
                        suggestion={commands.agentSuggestion}
                        onHire={() => onHireAgent(commands.agentSuggestion!)}
                    />
                )}

                <p className={`text-[10px] mt-1 ${isUser ? 'text-right' : 'text-left'} text-[#8B949E]`}>
                    {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
            </div>

            {isUser && (
                <div className="w-8 h-8 rounded-lg bg-[#21262D] flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 text-[#8B949E]" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                    </svg>
                </div>
            )}
        </div>
    );
};

// Agent Suggestion Card - Simple and Clean
const AgentSuggestionCard: React.FC<{
    suggestion: AgentSuggestion;
    onHire: () => void;
}> = ({ suggestion, onHire }) => {
    const [selectedBrain, setSelectedBrain] = React.useState(suggestion.brain || 'gemini-2.0-flash');
    const [showEditModal, setShowEditModal] = React.useState(false);
    const [editedName, setEditedName] = React.useState(suggestion.name || '');
    const [editedSystemPrompt, setEditedSystemPrompt] = React.useState(suggestion.systemPrompt || '');
    const [editedTags, setEditedTags] = React.useState((suggestion.tags || []).join(', '));

    const availableBrains = [
        { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash' },
        { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro' },
        { id: 'local.llama3.2:1b', name: 'Llama 3.2 1B (Local)' },
        { id: 'local.qwen2:0.5b', name: 'Qwen 2 0.5B (Local)' },
        { id: 'local.gemma2:2b', name: 'Gemma 2 2B (Local)' },
    ];

    const handleAddAgent = () => {
        // Update suggestion with edited values before hiring
        const updatedSuggestion = {
            ...suggestion,
            name: editedName,
            brain: selectedBrain,
            systemPrompt: editedSystemPrompt,
            tags: editedTags.split(',').map(t => t.trim()).filter(Boolean),
            modelId: selectedBrain,
            roleName: editedName,
            jobDescription: editedSystemPrompt,
            systemInstruction: editedSystemPrompt,
        };
        // The onHire callback should be updated to accept the modified suggestion
        onHire();
    };

    return (
        <>
            <div className="mt-4 bg-[#161B22] border border-[#30363D] rounded-xl overflow-hidden">
                {/* Card Header */}
                <div className="px-4 py-3 border-b border-[#30363D] flex items-center justify-between">
                    <span className="text-sm font-medium text-[#F0F6FC]">Agent Suggestion</span>
                    <button
                        onClick={() => setShowEditModal(true)}
                        className="text-xs text-[#58A6FF] hover:text-[#79B8FF] transition-colors"
                    >
                        Edit
                    </button>
                </div>

                <div className="p-4 space-y-4">
                    {/* Agent Name */}
                    <div>
                        <label className="text-[10px] text-[#8B949E] uppercase tracking-widest mb-1 block">Agent Name</label>
                        <p className="text-[#F0F6FC] font-medium">{editedName || suggestion.name}</p>
                    </div>

                    {/* Brain (Model Selector) */}
                    <div>
                        <label className="text-[10px] text-[#8B949E] uppercase tracking-widest mb-1 block">Brain</label>
                        <select
                            value={selectedBrain}
                            onChange={(e) => setSelectedBrain(e.target.value)}
                            className="w-full bg-[#0D1117] border border-[#30363D] rounded-lg px-3 py-2 text-sm text-[#F0F6FC] focus:outline-none focus:border-[#58A6FF]"
                        >
                            {availableBrains.map(brain => (
                                <option key={brain.id} value={brain.id}>{brain.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* System Prompt */}
                    <div>
                        <label className="text-[10px] text-[#8B949E] uppercase tracking-widest mb-1 block">System Prompt</label>
                        <div className="bg-[#0D1117] border border-[#30363D] rounded-lg p-3">
                            <p className="text-sm text-[#C9D1D9] leading-relaxed">
                                "{editedSystemPrompt || suggestion.systemPrompt}"
                            </p>
                        </div>
                    </div>

                    {/* Tags */}
                    {(suggestion.tags && suggestion.tags.length > 0) && (
                        <div>
                            <label className="text-[10px] text-[#8B949E] uppercase tracking-widest mb-2 block">Tags</label>
                            <div className="flex flex-wrap gap-2">
                                {(editedTags ? editedTags.split(',').map(t => t.trim()).filter(Boolean) : suggestion.tags).map((tag, i) => (
                                    <span key={i} className="px-2 py-1 bg-[#21262D] text-[#8B949E] rounded-md text-xs">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Add Agent Button */}
                    <button
                        onClick={handleAddAgent}
                        className="w-full py-3 bg-[#58A6FF] hover:bg-[#79B8FF] text-white rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Add Agent
                    </button>
                </div>
            </div>

            {/* Edit Modal */}
            {showEditModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-[#161B22] border border-[#30363D] rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                        <div className="px-4 py-3 border-b border-[#30363D] flex items-center justify-between">
                            <h3 className="text-[#F0F6FC] font-medium">Configure Agent</h3>
                            <button
                                onClick={() => setShowEditModal(false)}
                                className="text-[#8B949E] hover:text-[#F0F6FC] transition-colors"
                            >
                                <svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                            </button>
                        </div>

                        <div className="p-4 space-y-4">
                            {/* Name */}
                            <div>
                                <label className="text-[10px] text-[#8B949E] uppercase tracking-widest mb-1 block">Agent Name</label>
                                <input
                                    type="text"
                                    value={editedName}
                                    onChange={(e) => setEditedName(e.target.value)}
                                    className="w-full bg-[#0D1117] border border-[#30363D] rounded-lg px-3 py-2 text-sm text-[#F0F6FC] focus:outline-none focus:border-[#58A6FF]"
                                    placeholder="Agent name..."
                                />
                            </div>

                            {/* Brain */}
                            <div>
                                <label className="text-[10px] text-[#8B949E] uppercase tracking-widest mb-1 block">Brain</label>
                                <select
                                    value={selectedBrain}
                                    onChange={(e) => setSelectedBrain(e.target.value)}
                                    className="w-full bg-[#0D1117] border border-[#30363D] rounded-lg px-3 py-2 text-sm text-[#F0F6FC] focus:outline-none focus:border-[#58A6FF]"
                                >
                                    {availableBrains.map(brain => (
                                        <option key={brain.id} value={brain.id}>{brain.name}</option>
                                    ))}
                                </select>
                            </div>

                            {/* System Prompt */}
                            <div>
                                <label className="text-[10px] text-[#8B949E] uppercase tracking-widest mb-1 block">System Prompt</label>
                                <textarea
                                    value={editedSystemPrompt}
                                    onChange={(e) => setEditedSystemPrompt(e.target.value)}
                                    rows={6}
                                    className="w-full bg-[#0D1117] border border-[#30363D] rounded-lg px-3 py-2 text-sm text-[#F0F6FC] focus:outline-none focus:border-[#58A6FF] resize-none font-mono"
                                    placeholder="Enter system prompt..."
                                />
                            </div>

                            {/* Tags */}
                            <div>
                                <label className="text-[10px] text-[#8B949E] uppercase tracking-widest mb-1 block">Tags (comma separated)</label>
                                <input
                                    type="text"
                                    value={editedTags}
                                    onChange={(e) => setEditedTags(e.target.value)}
                                    className="w-full bg-[#0D1117] border border-[#30363D] rounded-lg px-3 py-2 text-sm text-[#F0F6FC] focus:outline-none focus:border-[#58A6FF]"
                                    placeholder="research, AI, startups..."
                                />
                            </div>

                            {/* Actions */}
                            <div className="flex gap-3 pt-2">
                                <button
                                    onClick={() => setShowEditModal(false)}
                                    className="flex-1 py-2 bg-[#21262D] text-[#F0F6FC] rounded-lg text-sm font-medium hover:bg-[#30363D] transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => {
                                        setShowEditModal(false);
                                        handleAddAgent();
                                    }}
                                    className="flex-1 py-2 bg-[#58A6FF] hover:bg-[#79B8FF] text-white rounded-lg text-sm font-medium transition-colors"
                                >
                                    Add Agent
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

// Icons
const PrismLogo: React.FC<{ size?: number }> = ({ size = 20 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path d="M5 19L12 5L19 19H5Z" stroke="#22D3EE" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M7 17L12 8L17 17H7Z" fill="#22D3EE" opacity="0.15" />
    </svg>
);

const TeamIcon = () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
);

const RouteIcon = () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
    </svg>
);

const AnalyzeIcon = () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
);

const SpectrumIcon = () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
);

export default PrismChat;
