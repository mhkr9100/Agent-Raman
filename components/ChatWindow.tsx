import React, { useRef, useEffect, useState } from 'react';
import { Agent, Group, Message, GlobalTask } from '../types';
import { ChatHeader } from './ChatHeader';
import { ChatBubble } from './ChatBubble';
import { TypingIndicator } from './TypingIndicator';
import { ChatBackground } from './ChatBackground';
import { MessageInput } from './MessageInput';
import { themeClasses } from '../constants/theme';
import { useChatIntervals } from '../hooks/useChatIntervals';
import { IntervalSaveModal } from './IntervalSaveModal';
import { useScatter } from '../hooks/useScatter'; // For clearChat

interface ChatWindowProps {
  agent: Agent | null;
  group: Group | null;
  messages: Message[];
  onSendMessage: (text: string) => void;
  onViewInfo: () => void;
  onBack?: () => void;
  isProcessing?: boolean;
  typingAgent?: Agent | null;
  agents?: Agent[];
  groups?: Group[];
  onCreateTask?: (task: Omit<GlobalTask, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => void;
}

// Group messages by date
const groupMessagesByDate = (messages: Message[]) => {
  const groups: { date: string; messages: Message[] }[] = [];
  let currentDate = '';

  messages.forEach((msg) => {
    const msgDate = new Date(msg.timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    let dateLabel: string;
    if (msgDate.toDateString() === today.toDateString()) {
      dateLabel = 'Today';
    } else if (msgDate.toDateString() === yesterday.toDateString()) {
      dateLabel = 'Yesterday';
    } else {
      dateLabel = msgDate.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
    }

    if (dateLabel !== currentDate) {
      currentDate = dateLabel;
      groups.push({ date: dateLabel, messages: [msg] });
    } else {
      groups[groups.length - 1].messages.push(msg);
    }
  });

  return groups;
};

export const ChatWindow: React.FC<ChatWindowProps> = ({
  agent,
  group,
  messages,
  onSendMessage,
  onViewInfo,
  onBack,
  isProcessing = false,
  typingAgent = null,
  agents = [],
  groups = [],
  onCreateTask
}) => {
  const endRef = useRef<HTMLDivElement>(null);
  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const { clearChat } = useScatter();

  const activeId = agent?.id || group?.id || null;
  const { saveInterval } = useChatIntervals(activeId);

  const isGroup = !!group;
  const groupAgents = group?.agents || [];
  const name = agent?.name || group?.name || 'Chat';

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing]);

  const handleSend = (message: string) => {
    onSendMessage(message);
  };

  const handleArchive = async (name: string) => {
    if (activeId && messages.length > 0) {
      await saveInterval(name, messages);
      clearChat(activeId);
      setShowArchiveModal(false);
    }
  };

  const messageGroups = groupMessagesByDate(messages);

  return (
    <div className={`flex-1 flex flex-col h-full ${themeClasses.bgPrimary}`}>
      {/* Header */}
      <ChatHeader
        agent={agent}
        group={group}
        onBack={onBack}
        onViewInfo={onViewInfo}
        isProcessing={isProcessing}
        onArchive={() => setShowArchiveModal(true)}
      />

      {/* Archive Modal */}
      <IntervalSaveModal
        isOpen={showArchiveModal}
        onCancel={() => setShowArchiveModal(false)}
        onSave={handleArchive}
      />

      {/* Messages Area - Studio Canvas */}
      <div className="flex-1 overflow-y-auto relative hidden-scrollbar">
        <div className="h-full px-4 py-6 md:px-8 lg:px-0 max-w-3xl mx-auto w-full">
          {/* Empty State - Studio Theme */}
          {messages.length === 0 && !isProcessing && (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-0 animate-[fadeIn_0.5s_ease-out_forwards]">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-cyan-500/10 to-indigo-500/10 border border-white/5 flex items-center justify-center mb-6 shadow-2xl shadow-cyan-900/10 backdrop-blur-sm">
                <svg className="w-10 h-10 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-white text-2xl font-light mb-3 tracking-tight">
                {name}
              </h3>
              <p className="text-gray-500 text-sm max-w-md leading-relaxed">
                {isGroup
                  ? 'Collaborate with multiple AI agents in this workspace. Mention @agents to direct specific tasks.'
                  : 'Your intelligent workspace is ready. processing power allocated.'
                }
              </p>
            </div>
          )}

          {/* Messages grouped by date */}
          {messageGroups.map((group, groupIndex) => (
            <div key={groupIndex} className="mb-8">
              {/* Date Separator - Minimal */}
              <div className="flex justify-center mb-8 opacity-40 hover:opacity-100 transition-opacity">
                <span className="text-[10px] font-medium tracking-widest text-gray-500 uppercase">
                  {group.date}
                </span>
              </div>

              {/* Messages */}
              <div className="space-y-6">
                {group.messages.map((msg) => (
                  <ChatBubble
                    key={msg.id}
                    message={msg}
                    showAgentName={isGroup}
                  />
                ))}
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          {isProcessing && (
            <div className="pl-4">
              <TypingIndicator agentName={typingAgent?.name || name} />
            </div>
          )}

          <div ref={endRef} className="h-32" /> {/* Bottom spacer for floating input */}
        </div>
      </div>

      {/* Message Input - Handled externally or here? It's here. */}
      {/* We need to ensure MessageInput sits on top if it's floating */}
      <MessageInput
        onSend={handleSend}
        onAddTask={() => console.log('Add Task clicked')}
        onArchive={() => setShowArchiveModal(true)}
        onCreateTask={onCreateTask}
        isLoading={isProcessing}
        placeholder={isGroup ? 'Message the team... (@ to mention)' : 'Type a message...'}
        mentionCandidates={groupAgents}
        agents={agents}
        groups={groups}
        currentAgent={agent}
        currentGroup={group}
      />
    </div>
  );
};
