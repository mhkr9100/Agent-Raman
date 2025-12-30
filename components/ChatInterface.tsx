import React, { useRef, useEffect } from 'react';
import { Message as MessageType, Agent as AgentType, CustomGroupSuggestion } from '../types';
import { Message } from './Message';
import { LoadingSpinner } from './LoadingSpinner';

interface ChatInterfaceProps {
  messages: MessageType[];
  isLoading: boolean;
  typingAgent?: AgentType | null;
  onAddEmployee: (employeeData: Omit<AgentType, 'id' | 'type'>) => void;
  onCreateGroup: (groupData: { name: string, agentIds: string[]}) => void;
  onConfigureNewAgent?: (profileId?: string, role?: string, jd?: string) => void;
  onDeployCustomGroup?: (suggestion: CustomGroupSuggestion) => void;
  theme?: 'light' | 'dark';
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ 
    messages, 
    isLoading, 
    typingAgent, 
    onAddEmployee, 
    onCreateGroup,
    onConfigureNewAgent,
    onDeployCustomGroup,
    theme = 'light'
}) => {
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, typingAgent]);

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar">
      <div className="mx-auto max-w-2xl lg:max-w-[48rem] xl:max-w-4xl space-y-6 px-4 py-8">
        {messages.map((msg) => (
          <Message 
            key={msg.id} 
            message={msg} 
            onAddEmployee={onAddEmployee}
            onCreateGroup={onCreateGroup}
            onConfigureNewAgent={onConfigureNewAgent}
            onDeployCustomGroup={onDeployCustomGroup}
          />
        ))}
        
        {/* Thinking State */}
        {isLoading && (
             <div className="flex items-start gap-4 justify-start">
                <div className="flex flex-col gap-2">
                     <div className="flex items-center gap-2 ml-2">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">
                            {typingAgent ? `${typingAgent.name} is refracting...` : 'Laboratory processing...'}
                        </span>
                     </div>
                     <div className="p-8 rounded-3xl bg-white/40 border border-black/5 flex items-center justify-center shadow-inner">
                        <LoadingSpinner width={80} height={50} theme={theme} />
                    </div>
                </div>
            </div>
        )}
        <div ref={chatEndRef} />
      </div>
    </div>
  );
};