import React, { useRef, useEffect, useState } from 'react';
import { Agent, Group, Message, GlobalTask, ToolCall } from '../types';
import { ChatHeader } from './ChatHeader';
import { ChatBubble } from './ChatBubble';
import { TypingIndicator } from './TypingIndicator';
import { ChatBackground } from './ChatBackground';
import { MessageInput } from './MessageInput';
import { themeClasses } from '../constants/theme';
import { useChatIntervals } from '../hooks/useChatIntervals';
import { IntervalSaveModal } from './IntervalSaveModal';
import { useScatter } from '../hooks/useScatter';
import { useTasks } from '../hooks/useTasks';
import { TaskForm } from './TaskForm';
import { useToast } from './Toast';

interface ChatWindowProps {
  agent: Agent | null;
  group: Group | null;
  messages: Message[];
  onSendMessage: (text: string) => void;
  onViewInfo: () => void;
  onBack?: () => void;
  isProcessing?: boolean;
  typingAgent?: Agent | null;
  typingAgents?: Agent[];
  prismStatus?: string;
  onExecuteCommand?: (chatId: string, messageId: string, toolCall: ToolCall) => void;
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
  typingAgents = [],
  prismStatus = '',
  onExecuteCommand,
  agents = [],
  groups = [],
  onCreateTask
}) => {
  const endRef = useRef<HTMLDivElement>(null);
  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const [showMissionModal, setShowMissionModal] = useState(false);
  const [showInactivityPrompt, setShowInactivityPrompt] = useState(false);
  const { clearChat, employees, currentUser } = useScatter();
  const { showToast: toast } = useToast();
  const { createTask } = useTasks(employees, currentUser?.id);

  const activeId = agent?.id || group?.id || null;
  const { saveInterval } = useChatIntervals(activeId);

  const isGroup = !!group;
  const groupAgents = group?.agents || [];
  const name = agent?.name || group?.name || 'Chat';

  // Inactivity Detection (59 minutes = 3540000ms)
  const INACTIVITY_THRESHOLD = 59 * 60 * 1000;

  useEffect(() => {
    if (!activeId || messages.length === 0) return;

    const lastActivityKey = `last_activity_${activeId}`;
    const lastActivity = localStorage.getItem(lastActivityKey);
    const now = Date.now();

    if (lastActivity) {
      const timeSinceLastActivity = now - parseInt(lastActivity);
      if (timeSinceLastActivity > INACTIVITY_THRESHOLD) {
        setShowInactivityPrompt(true);
      }
    }

    // Update last activity on mount and message change
    localStorage.setItem(lastActivityKey, now.toString());
  }, [activeId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
    // Update last activity when messages change
    if (activeId) {
      localStorage.setItem(`last_activity_${activeId}`, Date.now().toString());
    }
  }, [messages, isProcessing, activeId]);

  const handleSend = (message: string) => {
    onSendMessage(message);
  };

  const handleArchive = async (intervalName: string, shouldClear: boolean) => {
    if (activeId && messages.length > 0) {
      await saveInterval(intervalName, messages);
      if (shouldClear) {
        clearChat(activeId);
      }
      setShowArchiveModal(false);
      setShowInactivityPrompt(false);
      toast('Interval saved successfully!', 'success');
    }
  };

  const handleInactivityDecision = (decision: 'new' | 'continue') => {
    if (decision === 'new') {
      // Auto-save previous as interval before clearing
      const timestamp = new Date().toLocaleString();
      handleArchive(`Auto-saved Interval (${timestamp})`, true);
    } else {
      setShowInactivityPrompt(false);
    }
  };

  const handleDeployMission = async (agentId: string, objective: string, scheduledTime: number, recurring: boolean) => {
    try {
      await createTask(agentId, objective, scheduledTime, objective, recurring);
      setShowMissionModal(false);
      toast('Mission deployed successfully!', 'success');
    } catch (err) {
      console.error('Failed to deploy mission', err);
      toast('Mission deployment failed.', 'error');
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

      {/* Return User / Inactivity Prompt */}
      {showInactivityPrompt && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[110] p-4">
          <div className="glass-panel w-full max-w-sm p-8 rounded-[32px] border border-white/10 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mb-6">
              <svg className="w-6 h-6 text-cyan-400" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h3 className="text-xl font-medium text-white mb-2">Welcome Back</h3>
            <p className="text-sm text-gray-500 mb-8 leading-relaxed">
              It's been a while since your last session. Would you like to start a new chat or continue where you left off?
            </p>

            <div className="flex flex-col gap-3">
              <button
                onClick={() => handleInactivityDecision('new')}
                className="w-full py-4 rounded-xl bg-cyan-500 text-black text-sm font-bold hover:bg-cyan-400 transition-all shadow-lg shadow-cyan-500/20"
              >
                Archive & Start New Chat
              </button>
              <button
                onClick={() => handleInactivityDecision('continue')}
                className="w-full py-4 rounded-xl bg-white/5 text-white text-sm font-medium hover:bg-white/10 border border-white/5 transition-all"
              >
                Continue Previous Chat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mission Modal */}
      {showMissionModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[100] p-4">
          <div className="glass-panel w-full max-w-lg p-8 rounded-[32px] border border-white/10 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <TaskForm
              agents={isGroup ? groupAgents : (agent ? [agent] : [])}
              initialAgentId={agent?.id}
              onCancel={() => setShowMissionModal(false)}
              onSubmit={handleDeployMission}
            />
          </div>
        </div>
      )}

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

          {/* Prism Status Bar */}
          {prismStatus && (
            <div className="mb-6 flex justify-center animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-full px-6 py-2.5 backdrop-blur-xl flex items-center gap-3 shadow-xl shadow-cyan-950/20">
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-400/90">{prismStatus}</span>
              </div>
            </div>
          )}

          {/* Multi-Agent Typing Indicators */}
          {(typingAgents.length > 0 || isProcessing) && (
            <div className="space-y-4 animate-in fade-in duration-500">
              {typingAgents.map((a, i) => (
                <div key={a.id || i} className="pl-4">
                  <TypingIndicator agentName={a.name} />
                </div>
              ))}
              {typingAgents.length === 0 && isProcessing && (
                <div className="pl-4">
                  <TypingIndicator agentName={typingAgent?.name || name} />
                </div>
              )}
            </div>
          )}

          <div ref={endRef} className="h-48" /> {/* Increased bottom spacer for floating input */}
        </div>
      </div>

      {/* Message Input */}
      <MessageInput
        onSend={handleSend}
        onAddTask={() => setShowMissionModal(true)}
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
