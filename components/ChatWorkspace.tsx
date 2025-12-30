import React, { useState, useRef, useEffect } from 'react';
import { Agent, Message, Theme, MessageContent } from '../types';
import { SettingsIcon } from './icons/SettingsIcon';
import { LoadingSpinner } from './LoadingSpinner';
import { PrismSuggestions } from './PrismSuggestions';
import { PrismSuggestionsResult } from '../services/prismParser';

interface ChatWorkspaceProps {
  agent: Agent;
  groupAgents?: Agent[];
  messages: Message[];
  onSendMessage: (text: string) => void;
  onToggleSettings: () => void;
  theme: Theme;
  isProcessing?: boolean;
  typingAgent?: Agent | null;
  prismSuggestions?: PrismSuggestionsResult;
  onAskPrism?: (task: string) => void;
  onHireFromPrism?: (modelId: string, role: string, jd: string) => void;
  onHireTeamFromPrism?: (team: any) => void;
}

export const ChatWorkspace: React.FC<ChatWorkspaceProps> = ({ 
    agent, 
    groupAgents = [], 
    messages, 
    onSendMessage, 
    onToggleSettings, 
    theme,
    isProcessing = false,
    typingAgent = null,
    prismSuggestions,
    onAskPrism,
    onHireFromPrism,
    onHireTeamFromPrism
}) => {
  const [input, setInput] = useState('');
  const [showMentions, setShowMentions] = useState(false);
  const [mentionFilter, setMentionFilter] = useState('');
  const [mentionIndex, setMentionIndex] = useState(0);
  const endRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isGroup = agent.model === 'Multi-Agent Group' || groupAgents.length > 0;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isProcessing]);

  const filteredMentions = groupAgents.filter(a => 
    a.name.toLowerCase().includes(mentionFilter.toLowerCase())
  );

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (input.trim()) {
      onSendMessage(input);
      setInput('');
      setShowMentions(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setInput(value);

    const cursorPosition = e.target.selectionStart;
    const textBeforeCursor = value.substring(0, cursorPosition);
    const lastAtSymbol = textBeforeCursor.lastIndexOf('@');

    if (lastAtSymbol !== -1 && isGroup) {
      const filter = textBeforeCursor.substring(lastAtSymbol + 1);
      if (!filter.includes(' ')) {
        setMentionFilter(filter);
        setShowMentions(true);
        setMentionIndex(0);
        return;
      }
    }
    setShowMentions(false);
  };

  const insertMention = (mentionAgent: Agent) => {
    const cursorPosition = textareaRef.current?.selectionStart || 0;
    const textBeforeCursor = input.substring(0, cursorPosition);
    const lastAtSymbol = textBeforeCursor.lastIndexOf('@');
    const textAfterCursor = input.substring(cursorPosition);

    const newInput = input.substring(0, lastAtSymbol) + '@' + mentionAgent.name + ' ' + textAfterCursor;
    setInput(newInput);
    setShowMentions(false);
    
    setTimeout(() => {
        textareaRef.current?.focus();
        const newPos = lastAtSymbol + mentionAgent.name.length + 2;
        textareaRef.current?.setSelectionRange(newPos, newPos);
    }, 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (showMentions && filteredMentions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setMentionIndex(prev => (prev + 1) % filteredMentions.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setMentionIndex(prev => (prev - 1 + filteredMentions.length) % filteredMentions.length);
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        insertMention(filteredMentions[mentionIndex]);
      } else if (e.key === 'Escape') {
        setShowMentions(false);
      }
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const renderContent = (content: MessageContent | string) => {
    if (typeof content === 'string') return <p className="whitespace-pre-wrap">{content}</p>;
    return (
      <div className="space-y-2">
        {content.type === 'image' && content.imageUrl && (
          <img src={content.imageUrl} alt="attached" className="rounded-lg max-w-full h-auto mb-2 border border-black/5" />
        )}
        {content.text && <p className="whitespace-pre-wrap">{content.text}</p>}
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
      <header className={`h-16 px-6 flex items-center justify-between border-b ${theme === 'dark' ? 'bg-black/50 border-white/10' : 'bg-white/30 border-black/5'}`}>
        <div className="flex items-center gap-3">
          <div>
            <h3 className="font-bold text-sm tracking-tight">{agent.name}</h3>
          </div>
        </div>
        <button 
          onClick={onToggleSettings}
          className={`p-2 rounded-lg transition ${theme === 'dark' ? 'hover:bg-white/10 text-white/60' : 'hover:bg-black/5 text-black/60'}`}
        >
          <SettingsIcon />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-10">
        {messages.length === 0 && !isProcessing && (
          <div className="h-full flex flex-col items-center justify-center opacity-30 text-center">
            <p className="text-sm font-medium italic uppercase tracking-widest">Listening for input</p>
          </div>
        )}
        
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] lg:max-w-[75%] flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              {msg.role !== 'user' && (
                <div className={`text-[10px] font-bold mb-2 uppercase tracking-widest px-1 opacity-70 ${theme === 'dark' ? 'text-white' : 'text-black'}`}>
                    {msg.agent.name}
                </div>
              )}
              <div className={`p-4 rounded-2xl shadow-sm ${
                msg.role === 'user' 
                  ? (theme === 'dark' ? 'bg-white text-black font-medium' : 'bg-black text-white font-medium')
                  : (theme === 'dark' ? 'bg-slate-900 border border-white/10 rounded-bl-none' : 'bg-white border border-black/5 rounded-bl-none')
              }`}>
                <div className="text-sm leading-relaxed">{renderContent(msg.content)}</div>
              </div>
            </div>
          </div>
        ))}

        {isProcessing && (
          <div className="flex justify-start">
             <div className="max-w-[85%] lg:max-w-[75%] flex flex-col items-start gap-2">
                <span className="text-[10px] font-bold uppercase tracking-widest opacity-40 px-1">
                   {typingAgent ? `${typingAgent.name} is thinking...` : 'Processing...'}
                </span>
                <div className="p-6 rounded-2xl bg-black/5 border border-black/5 flex items-center justify-center">
                   <LoadingSpinner width={60} height={40} theme={theme} />
                </div>
             </div>
          </div>
        )}

        {prismSuggestions && (prismSuggestions.agents.length > 0 || prismSuggestions.teams.length > 0) && (
          <PrismSuggestions 
            suggestions={prismSuggestions} 
            onHireAgent={onHireFromPrism || (() => {})} 
            onHireTeam={onHireTeamFromPrism || (() => {})} 
            theme={theme}
          />
        )}

        <div ref={endRef} />
      </div>

      <div className="p-6 relative">
        {showMentions && filteredMentions.length > 0 && (
          <div className={`absolute bottom-full left-6 mb-2 w-64 rounded-xl border shadow-2xl overflow-hidden z-50 ${theme === 'dark' ? 'bg-[#111] border-white/10' : 'bg-white border-black/10'}`}>
            <div className="p-2 text-[10px] font-bold uppercase tracking-widest opacity-40 border-b border-inherit px-3">
              Mention Agent
            </div>
            <div className="max-h-48 overflow-y-auto">
              {filteredMentions.map((a, i) => (
                <div 
                  key={a.id} 
                  onClick={() => insertMention(a)}
                  className={`p-3 text-sm cursor-pointer transition flex items-center gap-2 ${
                    i === mentionIndex 
                      ? (theme === 'dark' ? 'bg-white text-black' : 'bg-black text-white') 
                      : (theme === 'dark' ? 'hover:bg-white/5' : 'hover:bg-black/5')
                  }`}
                >
                  <span className="font-bold">{a.name}</span>
                  <span className="text-[10px] opacity-60 ml-auto uppercase">{a.role}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className={`relative flex items-center border rounded-2xl shadow-2xl p-2 transition-all focus-within:ring-1 focus-within:ring-inherit ${theme === 'dark' ? 'bg-slate-900 border-white/10' : 'bg-white border-black/10'}`}>
          <textarea 
            ref={textareaRef}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder={isGroup ? `Message group (@ to mention)...` : `Message ${agent.name}...`}
            className="flex-1 bg-transparent p-3 text-sm outline-none resize-none max-h-48 overflow-y-auto"
            rows={1}
          />
          <div className="flex gap-2 mr-2">
            <button
              type="button"
              onClick={() => onAskPrism?.(input)}
              className={`p-3 rounded-xl transition flex items-center justify-center ${
                input.trim() 
                  ? (theme === 'dark' ? 'bg-purple-900/40 text-purple-300 hover:bg-purple-900/60' : 'bg-purple-100 text-purple-700 hover:bg-purple-200') 
                  : 'opacity-20 grayscale cursor-not-allowed'
              }`}
              title="Ask Prism for Hiring Advice"
              disabled={!input.trim() || isProcessing}
            >
              <span className="text-lg">💎</span>
            </button>
            <button 
              type="submit"
              disabled={!input.trim() || isProcessing}
              className={`p-3 rounded-xl transition ${
                input.trim() 
                  ? (theme === 'dark' ? 'bg-white text-black' : 'bg-black text-white') 
                  : 'opacity-20 grayscale cursor-not-allowed'
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                <path d="M3.105 2.289a.75.75 0 0 0-.826.95l1.414 4.925A1.5 1.5 0 0 0 5.135 9.25h6.115a.75.75 0 0 1 0 1.5H5.135a1.5 1.5 0 0 0-1.442 1.086l-1.414 4.926a.75.75 0 0 0 .826.95 28.896 28.896 0 0 0 15.293-7.154.75.75 0 0 0 0-1.115A28.897 28.897 0 0 0 3.105 2.289Z" />
              </svg>
            </button>
          </div>
        </form>
        <p className={`text-center text-[10px] mt-3 opacity-30 uppercase tracking-[0.2em] font-bold ${theme === 'dark' ? 'text-slate-500' : 'text-black'}`}>
          Laboratory Refraction
        </p>
      </div>
    </div>
  );
};
