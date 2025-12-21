import React from 'react';
import { Message as MessageType, CustomGroupSuggestion, MessageContent } from '../types';
import { AI_RESUMES } from '../constants';

interface MessageProps {
  message: MessageType;
  onAddEmployee: (employeeData: any) => void;
  onCreateGroup: (groupData: { name: string, agentIds: string[]}) => void;
  onConfigureNewAgent?: (profileId?: string, role?: string, jd?: string) => void;
  onDeployCustomGroup?: (suggestion: CustomGroupSuggestion) => void;
}

const getResumeById = (id: string) => AI_RESUMES.find(r => r.id === id || r.modelId === id);

const FormattedText: React.FC<{ 
    text: string, 
    onConfigureNewAgent?: (profileId?: string, role?: string, jd?: string) => void
}> = ({ text, onConfigureNewAgent }) => {
    const parts = text.split(/(\|\|SUGGEST_AGENT:.*?\|\|)/g);

    return (
        <div className="space-y-3">
            {parts.map((part, index) => {
                if (part.startsWith('||SUGGEST_AGENT:')) {
                     const content = part.replace('||SUGGEST_AGENT:', '').replace('||', '');
                     const [id, role, jd] = content.split('|');
                     const profile = getResumeById(id.trim());
                     if (!profile) return null;
                     return (
                        <div key={index} className="my-4 p-5 bg-black/5 rounded-2xl border border-black/5 flex items-center justify-between gap-4 shadow-sm">
                            <div className="flex items-center gap-4">
                                <div className="leading-tight">
                                    <div className="font-black text-black text-sm uppercase tracking-tight">{profile.name}</div>
                                    <div className="text-[9px] text-black/40 font-black uppercase tracking-[0.2em] mt-1">{profile.tagline}</div>
                                </div>
                            </div>
                            {onConfigureNewAgent && (
                                <button 
                                    onClick={() => onConfigureNewAgent(id.trim(), role?.trim(), jd?.trim())} 
                                    className="bg-black hover:bg-slate-900 text-white px-5 py-2 rounded-xl transition shadow-md text-[10px] font-black border-0 uppercase tracking-widest"
                                >
                                    Hire
                                </button>
                            )}
                        </div>
                     );
                }
                return <SimpleMarkdown key={index} text={part} />;
            })}
        </div>
    );
};

const SimpleMarkdown: React.FC<{text: string}> = ({text}) => {
    const lines = text.split('\n');
    return (
        <div className="space-y-2">
            {lines.map((line, idx) => {
                if (!line.trim()) return <div key={idx} className="h-3" />;
                const isBullet = line.trim().startsWith('- ') || line.trim().startsWith('* ');
                return (
                    <div key={idx} className={`leading-relaxed ${isBullet ? 'pl-5 relative' : ''} font-medium`}>
                        {isBullet && <span className="absolute left-0 text-black/30 font-black">•</span>}
                        <span>{line.replace(/^[-*]\s/, '')}</span>
                    </div>
                );
            })}
        </div>
    );
};

export const Message: React.FC<MessageProps> = ({ message, onConfigureNewAgent }) => {
  const isUser = message.type === 'user';
  const content = (typeof message.content === 'string' ? { type: 'text', text: message.content } : message.content) as MessageContent;
  const meta = content.type === 'text' ? content.meta : null;

  return (
    <div className={`flex items-start gap-4 group ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[85%] lg:max-w-2xl`}>
          {!isUser && (
              <div className="flex items-center gap-3 mb-2 ml-2">
                  <span className="font-black text-[10px] text-black/50 uppercase tracking-[0.2em]">{message.agent.name}</span>
                  <span className="text-[9px] text-black font-black bg-black/5 px-2 py-1 rounded border border-black/5 uppercase tracking-tighter">{message.agent.role}</span>
              </div>
          )}
          
          <div className={`p-6 rounded-3xl shadow-sm text-sm leading-relaxed ${
            isUser 
                ? 'bg-black text-white rounded-br-none shadow-2xl' 
                : 'bg-white text-black rounded-bl-none border border-black/5 shadow-md'
            }`}>
            {content.type === 'image' && (
                <img src={content.imageUrl} alt="upload" className="rounded-2xl mb-4 max-w-full border border-black/5 shadow-lg" />
            )}
            <FormattedText text={content.text || ''} onConfigureNewAgent={onConfigureNewAgent} />
            
            {!isUser && meta && (
                <div className="mt-5 pt-4 border-t border-black/5 flex items-center gap-6 text-[9px] font-mono font-black text-black/30 uppercase tracking-tighter">
                    <span className="flex items-center gap-2">
                        <span className="opacity-40">MODEL:</span> {meta.model.split('/').pop()}
                    </span>
                    <span className="flex items-center gap-2">
                        <span className="opacity-40">TEMP:</span> {meta.temp}
                    </span>
                </div>
            )}
          </div>
      </div>
    </div>
  );
};