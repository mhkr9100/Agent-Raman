import React, { useState, useRef, useEffect } from 'react';
import { Agent, Message } from '../types';
import { InputBar } from './InputBar';
import { LoadingSpinner } from './LoadingSpinner';
import {
  PRISM_SYSTEM_INSTRUCTION,
  parseAgentSuggestion,
  parseTeamSuggestion,
  parseExecutionPlan,
  classifyComplexity,
  Complexity,
  AgentSuggestion,
  TeamSuggestion,
  ExecutionPlan
} from '../prism/prismConfig';

interface PrismChatProps {
  messages: Message[];
  onSendMessage: (message: string) => void;
  isProcessing: boolean;
  onHireAgent?: (suggestion: AgentSuggestion) => void;
  onCreateTeam?: (suggestion: TeamSuggestion) => void;
}

export const PrismChat: React.FC<PrismChatProps> = ({
  messages,
  onSendMessage,
  isProcessing,
  onHireAgent,
  onCreateTeam
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [showWelcome, setShowWelcome] = useState(messages.length === 0);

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
    const teamSuggestion = parseTeamSuggestion(content);
    const executionPlan = parseExecutionPlan(content);

    return { agentSuggestion, teamSuggestion, executionPlan };
  };

  // Remove command syntax from display text
  const cleanDisplayText = (text: string) => {
    return text
      .replace(/\|\|SUGGEST_AGENT:[^|]+\|[^|]+\|[^|]+\|\|/g, '')
      .replace(/\|\|SUGGEST_CUSTOM_GROUP:[\s\S]*?\|\|/g, '')
      .replace(/\|\|ROUTE:[^|]+\|[^|]+\|\|/g, '')
      .replace(/\|\|EXECUTION_PLAN:[\s\S]*?\|\|/g, '')
      .replace(/\|\|ACTIVATE_COUNCIL:[\s\S]*?\|\|/g, '')
      .trim();
  };

  return (
    <div className="flex-1 flex flex-col bg-[#0D1117]">
      {/* Header */}
      <header className="h-14 px-4 flex items-center gap-3 bg-[#161B22] border-b border-[#30363D] flex-shrink-0">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#58A6FF] to-[#7C3AED] flex items-center justify-center shadow-lg">
          <PrismLogo />
        </div>
        <div>
          <h1 className="text-[#F0F6FC] font-semibold text-sm">Prism</h1>
          <p className="text-[10px] text-[#8B949E]">Intelligent Orchestrator</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-[10px] text-[#8B949E] bg-[#21262D] px-2 py-1 rounded-full">
            v2.0
          </span>
        </div>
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
                onCreateTeam={onCreateTeam}
                parseCommands={parseCommands}
                cleanDisplayText={cleanDisplayText}
              />
            ))}

            {isProcessing && (
              <div className="flex items-center gap-3 p-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#58A6FF] to-[#7C3AED] flex items-center justify-center">
                  <PrismLogo size={16} />
                </div>
                <div className="flex items-center gap-2 text-[#8B949E]">
                  <LoadingSpinner width={40} height={20} />
                  <span className="text-sm">Prism is analyzing...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-[#30363D] bg-[#161B22]">
        <div className="max-w-3xl mx-auto">
          <InputBar
            onSend={handleSend}
            disabled={isProcessing}
            placeholder="Ask Prism anything... team building, task routing, or complex queries"
          />
        </div>
      </div>
    </div>
  );
};

// Welcome Screen Component
const WelcomeScreen: React.FC<{ onQuickAction: (message: string) => void }> = ({ onQuickAction }) => (
  <div className="h-full flex flex-col items-center justify-center max-w-2xl mx-auto px-4">
    {/* Animated Prism Logo */}
    <div className="w-24 h-24 mb-6 relative">
      <div className="absolute inset-0 bg-gradient-to-br from-[#58A6FF]/20 to-[#7C3AED]/20 rounded-2xl animate-pulse" />
      <div className="absolute inset-0 flex items-center justify-center">
        <svg viewBox="0 0 64 64" className="w-16 h-16">
          <path d="M12 52L32 12L52 52H12Z" stroke="url(#prismGrad)" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4 32H18" stroke="#F0F6FC" strokeWidth="2" strokeLinecap="round" />
          <path d="M42 24L58 16" stroke="#EC4899" strokeWidth="2" strokeLinecap="round" />
          <path d="M44 32H60" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
          <path d="M42 40L58 48" stroke="#10B981" strokeWidth="2" strokeLinecap="round" />
          <defs>
            <linearGradient id="prismGrad" x1="12" y1="52" x2="52" y2="12">
              <stop stopColor="#58A6FF" />
              <stop offset="1" stopColor="#7C3AED" />
            </linearGradient>
          </defs>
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
  onCreateTeam?: (suggestion: TeamSuggestion) => void;
  parseCommands: (content: string) => {
    agentSuggestion: AgentSuggestion | null;
    teamSuggestion: TeamSuggestion | null;
    executionPlan: ExecutionPlan | null;
  };
  cleanDisplayText: (text: string) => string;
}> = ({ message, onHireAgent, onCreateTeam, parseCommands, cleanDisplayText }) => {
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
        <div className={`px-4 py-3 rounded-2xl ${
          isUser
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

        {/* Team Suggestion Card */}
        {commands?.teamSuggestion && onCreateTeam && (
          <TeamSuggestionCard
            suggestion={commands.teamSuggestion}
            onCreate={() => onCreateTeam(commands.teamSuggestion!)}
          />
        )}

        {/* Execution Plan Card */}
        {commands?.executionPlan && (
          <ExecutionPlanCard plan={commands.executionPlan} />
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

// Agent Suggestion Card
const AgentSuggestionCard: React.FC<{
  suggestion: AgentSuggestion;
  onHire: () => void;
}> = ({ suggestion, onHire }) => (
  <div className="mt-3 p-4 bg-[#21262D] border border-[#30363D] rounded-xl">
    <div className="flex items-center gap-2 mb-2">
      <div className="w-6 h-6 rounded-lg bg-[#58A6FF]/20 flex items-center justify-center">
        <svg className="w-4 h-4 text-[#58A6FF]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
        </svg>
      </div>
      <span className="text-xs font-medium text-[#58A6FF]">Agent Suggestion</span>
    </div>
    <h4 className="text-sm font-medium text-[#F0F6FC] mb-1">{suggestion.roleName}</h4>
    <p className="text-xs text-[#8B949E] mb-3">{suggestion.jobDescription}</p>
    <div className="flex items-center justify-between">
      <span className="text-[10px] text-[#8B949E] bg-[#0D1117] px-2 py-1 rounded">
        {suggestion.modelId}
      </span>
      <button
        onClick={onHire}
        className="text-xs font-medium text-white bg-gradient-to-r from-[#58A6FF] to-[#7C3AED] px-3 py-1.5 rounded-lg hover:opacity-90 transition"
      >
        Hire Agent
      </button>
    </div>
  </div>
);

// Team Suggestion Card
const TeamSuggestionCard: React.FC<{
  suggestion: TeamSuggestion;
  onCreate: () => void;
}> = ({ suggestion, onCreate }) => (
  <div className="mt-3 p-4 bg-[#21262D] border border-[#30363D] rounded-xl">
    <div className="flex items-center gap-2 mb-2">
      <div className="w-6 h-6 rounded-lg bg-[#7C3AED]/20 flex items-center justify-center">
        <svg className="w-4 h-4 text-[#7C3AED]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      </div>
      <span className="text-xs font-medium text-[#7C3AED]">Team Suggestion</span>
    </div>
    <h4 className="text-sm font-medium text-[#F0F6FC] mb-1">{suggestion.name}</h4>
    <p className="text-xs text-[#8B949E] mb-3">{suggestion.description}</p>
    <div className="space-y-2 mb-3">
      {suggestion.roles.map((role, idx) => (
        <div key={idx} className="flex items-center gap-2 text-xs">
          <span className="text-[#F0F6FC]">{role.role}</span>
          <span className="text-[#8B949E]">-</span>
          <span className="text-[#8B949E] bg-[#0D1117] px-1.5 py-0.5 rounded">{role.modelId}</span>
        </div>
      ))}
    </div>
    <button
      onClick={onCreate}
      className="w-full text-xs font-medium text-white bg-gradient-to-r from-[#58A6FF] to-[#7C3AED] px-3 py-2 rounded-lg hover:opacity-90 transition"
    >
      Create Team
    </button>
  </div>
);

// Execution Plan Card
const ExecutionPlanCard: React.FC<{
  plan: ExecutionPlan;
}> = ({ plan }) => (
  <div className="mt-3 p-4 bg-[#21262D] border border-[#30363D] rounded-xl">
    <div className="flex items-center gap-2 mb-3">
      <div className="w-6 h-6 rounded-lg bg-[#10B981]/20 flex items-center justify-center">
        <svg className="w-4 h-4 text-[#10B981]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      </div>
      <span className="text-xs font-medium text-[#10B981]">Execution Plan</span>
      <span className={`ml-auto text-[10px] px-2 py-0.5 rounded ${
        plan.complexity === Complexity.SIMPLE ? 'bg-green-500/20 text-green-400' :
        plan.complexity === Complexity.MODERATE ? 'bg-yellow-500/20 text-yellow-400' :
        plan.complexity === Complexity.COMPLEX ? 'bg-orange-500/20 text-orange-400' :
        'bg-red-500/20 text-red-400'
      }`}>
        {plan.complexity}
      </span>
    </div>
    <div className="space-y-2">
      {plan.subtasks.map((task) => (
        <div key={task.id} className="flex items-start gap-2 p-2 bg-[#0D1117] rounded-lg">
          <span className="text-[10px] font-medium text-[#8B949E] bg-[#161B22] px-1.5 py-0.5 rounded">
            {task.id}
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-[#F0F6FC]">{task.task}</p>
            <p className="text-[10px] text-[#8B949E] mt-0.5">{task.specialist}</p>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// Icons
const PrismLogo: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M5 19L12 5L19 19H5Z" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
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
