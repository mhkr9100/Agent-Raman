import React from 'react';
import { ChatInterface } from './ChatInterface';
import { InputBar } from './InputBar';
import { Message, Agent as AgentType, CustomGroupSuggestion, Theme } from '../types';

interface ChatViewProps {
  messages: Message[];
  isLoading: boolean;
  typingAgent?: AgentType | null;
  onSubmit: (prompt: string, file?: { data: string, mimeType: string }) => void;
  onAddEmployee: (employeeData: Omit<AgentType, 'id' | 'type'>) => void;
  onCreateGroup: (groupData: { name: string, agentIds: string[]}) => void;
  mentionCandidates: AgentType[];
  onConfigureNewAgent?: (profileId?: string, role?: string, jd?: string) => void;
  onDeployCustomGroup?: (suggestion: CustomGroupSuggestion) => void;
  theme: Theme;
}

export const ChatView: React.FC<ChatViewProps> = ({ 
    messages, 
    isLoading, 
    typingAgent, 
    onSubmit, 
    onAddEmployee, 
    onCreateGroup, 
    mentionCandidates,
    onConfigureNewAgent,
    onDeployCustomGroup,
    theme
}) => {
  return (
    <div className="flex flex-col h-full w-full">
      <ChatInterface 
        messages={messages} 
        isLoading={isLoading} 
        typingAgent={typingAgent}
        onAddEmployee={onAddEmployee} 
        onCreateGroup={onCreateGroup} 
        onConfigureNewAgent={onConfigureNewAgent}
        onDeployCustomGroup={onDeployCustomGroup}
        theme={theme}
      />
      <InputBar onSubmit={onSubmit} isLoading={isLoading} mentionCandidates={mentionCandidates} />
    </div>
  );
};