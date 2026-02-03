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
      // Remove agent suggestion commands
      .replace(/\|\|SUGGEST_AGENT_FULL:\s*\{[\s\S]*?\}\|\|/g, '')
      .replace(/\|\|SUGGEST_AGENT:[^|]+\|[^|]+\|[^|]+\|\|/g, '')
      .replace(/\|\|SUGGEST_CUSTOM_GROUP:[\s\S]*?\|\|/g, '')
      .replace(/\|\|ROUTE:[^|]+\|[^|]+\|\|/g, '')
      .replace(/\|\|EXECUTION_PLAN:[\s\S]*?\|\|/g, '')
      .replace(/\|\|ACTIVATE_COUNCIL:[\s\S]*?\|\|/g, '')
      // Remove leaked system prompt patterns
      .replace(/## (PERSONALITY|CAPABILITIES|COMMUNICATION STYLE|AGENT CREATION|AVAILABLE MODELS|AVAILABLE TOOLS|TOOL ASSIGNMENT RULES|WORKFLOW|EXAMPLE|BOUNDARIES|REQUIREMENTS|INSTRUCTIONS|ROLE|TASK)[^\n]*\n/gi, '')
      // Remove bullet point lines that look like instructions
      .replace(/^- (Helpful|Speak naturally|Professional|Help users|Create specialized|Provide insights|Respond naturally|For greetings|Keep responses)[^\n]*\n/gim, '')
      .replace(/^- "[^"]+"\s*-[^\n]*\n/gim, '')  // - "model" - description
      .replace(/^- Researcher\/Analyst:[^\n]*\n/gim, '')
      .replace(/^- Developer\/Coder:[^\n]*\n/gim, '')
      .replace(/^- Designer\/Artist:[^\n]*\n/gim, '')
      .replace(/^- Writer\/Content:[^\n]*\n/gim, '')
      // Remove numbered workflow steps
      .replace(/^\d+\.\s+(User asks|You analyze|You generate|User sees|If user wants)[^\n]*\n/gim, '')
      // Remove "User:" and "Your response:" patterns
      .replace(/^User:\s*"[^"]*"\s*\n/gim, '')
      .replace(/^Your response:\s*\n/gim, '')
      // Remove markdown formatting
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/##\s+/g, '')
      // Clean up multiple newlines
      .replace(/\n{3,}/g, '\n\n')
      .trim();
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
          <p className="text-[10px] text-[#8B949E]">Intelligent Orchestrator</p>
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
                      {['Prism is analyzing intent...', 'Orchestrating agents...', 'Fabricating response...', 'Accessing neural pathways...'][loadingIndex]}
                    </span>
                  </div>
                  <p className="text-[10px] text-[#8B949E] ml-6">Refracting query through {messages.length > 5 ? 'deep' : 'quick'} context...</p>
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
            placeholder="Ask Prism anything... team building, task routing, or complex queries"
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
      Your intelligent orchestrator for managing AI agents, routing complex tasks, and building powerful teams.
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
      Prism uses the Enhanced Protocol v2.0 for intelligent task orchestration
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

// Agent Suggestion Card - Enhanced with full blueprint display
const AgentSuggestionCard: React.FC<{
  suggestion: AgentSuggestion;
  onHire: () => void;
}> = ({ suggestion, onHire }) => {
  const [showInstructions, setShowInstructions] = React.useState(false);

  return (
    <div className="mt-3 p-4 bg-[#21262D] border border-[#30363D] rounded-xl">
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <div className="w-6 h-6 rounded-lg bg-[#58A6FF]/20 flex items-center justify-center">
          <svg className="w-4 h-4 text-[#58A6FF]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
          </svg>
        </div>
        <span className="text-xs font-medium text-[#58A6FF]">Agent Suggestion</span>
      </div>

      {/* Agent Name & Icon */}
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">{suggestion.icon || '🤖'}</span>
        <h4 className="text-sm font-medium text-[#F0F6FC]">{suggestion.roleName}</h4>
      </div>

      {/* Job Description */}
      <p className="text-xs text-[#8B949E] mb-3">{suggestion.jobDescription}</p>

      {/* Model Badge */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-[10px] text-[#8B949E] bg-[#0D1117] px-2 py-1 rounded font-mono">
          🧠 {suggestion.modelId}
        </span>
      </div>

      {/* Tools */}
      {suggestion.tools && suggestion.tools.length > 0 && (
        <div className="mb-3">
          <p className="text-[10px] uppercase text-[#8B949E] mb-1 font-medium">Equipped Tools:</p>
          <div className="flex flex-wrap gap-1">
            {suggestion.tools.map(toolId => (
              <span key={toolId} className="text-[9px] px-2 py-0.5 rounded bg-[#7C3AED]/20 text-[#A78BFA] border border-[#7C3AED]/30">
                {toolId.replace(/_/g, ' ')}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* System Instructions (Collapsible) */}
      {suggestion.systemInstruction && (
        <div className="mb-3">
          <button
            onClick={() => setShowInstructions(!showInstructions)}
            className="flex items-center gap-1 text-[10px] text-[#58A6FF] hover:text-[#79B8FF] transition"
          >
            <svg className={`w-3 h-3 transition-transform ${showInstructions ? 'rotate-90' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            {showInstructions ? 'Hide' : 'View'} System Instructions
          </button>
          {showInstructions && (
            <pre className="mt-2 p-2 bg-[#0D1117] rounded text-[9px] text-[#8B949E] overflow-auto max-h-40 whitespace-pre-wrap font-mono border border-[#30363D]">
              {suggestion.systemInstruction}
            </pre>
          )}
        </div>
      )}

      {/* Hire Button */}
      <div className="flex justify-end">
        <button
          onClick={onHire}
          className="text-xs font-medium text-white bg-gradient-to-r from-[#58A6FF] to-[#7C3AED] px-4 py-2 rounded-lg hover:opacity-90 transition flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Hire Agent
        </button>
      </div>
    </div>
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
