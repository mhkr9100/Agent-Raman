import React, { useState } from 'react';
import { ScatterIcon } from './icons/ScatterIcon';
import { LoadingSpinner } from './LoadingSpinner';

interface WelcomeScreenProps {
  onAskPrism?: (task: string) => void;
  isProcessing?: boolean;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onAskPrism, isProcessing }) => {
  const [task, setTask] = useState('');

  const handlePrismSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (task.trim() && onAskPrism) {
      onAskPrism(task);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-4 bg-[#EDE8D0] overflow-y-auto py-20">
      <div className="mb-12">
        <ScatterIcon size={140} theme="light" />
      </div>
      
      <h1 className="text-6xl font-black mb-6 text-black tracking-tighter uppercase">Bedrock Laboratory</h1>
      <p className="mb-16 text-[10px] uppercase font-black tracking-[0.4em] opacity-40">Refracting Intelligence into Specialized Solutions</p>

      <div className="w-full max-w-xl mb-16">
        <form onSubmit={handlePrismSubmit} className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-blue-600 rounded-3xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative bg-white border border-black/5 rounded-2xl flex items-center p-2 shadow-2xl">
            <span className="pl-4 text-2xl">💎</span>
            <input 
              type="text" 
              value={task}
              onChange={(e) => setTask(e.target.value)}
              placeholder="What task are you working on? Ask Prism for help..."
              className="flex-1 bg-transparent p-4 outline-none text-sm font-medium"
            />
            <button 
              type="submit"
              disabled={!task.trim() || isProcessing}
              className="bg-black text-white px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest disabled:opacity-20 transition-all hover:scale-105 active:scale-95"
            >
              {isProcessing ? <LoadingSpinner width={20} height={20} theme="dark" /> : 'Ask Prism'}
            </button>
          </div>
        </form>
        <p className="mt-4 text-[10px] font-bold opacity-30 uppercase tracking-widest">Prism HR Manager will suggest the perfect models to hire</p>
      </div>
      
      <div className="bg-white border border-black/5 p-12 rounded-3xl max-w-2xl shadow-2xl relative overflow-hidden">
          <h3 className="font-black text-black mb-10 uppercase tracking-[0.4em] text-[10px] border-b border-black/5 pb-6 text-center">AWS Native Protocol</h3>
          <ul className="text-left space-y-8 text-sm text-black/80 font-medium leading-relaxed">
             <li className="flex items-start gap-6">
                <span className="text-black font-black text-xl opacity-20">01</span>
                <span>
                    <strong>Foundation Models:</strong> Accessing high-intelligence foundations via AWS Bedrock (Claude 3.5, Llama 3.1, and Titan).
                </span>
             </li>
             <li className="flex items-start gap-6">
                <span className="text-black font-black text-xl opacity-20">02</span>
                <span>
                    <strong>Passive Collaborative Logic:</strong> Multi-agent groups are silent by default. Use <strong>@Mention</strong> to trigger specific spectral intelligence.
                </span>
             </li>
             <li className="flex items-start gap-6">
                <span className="text-black font-black text-xl opacity-20">03</span>
                <span>
                    <strong>Prism Orchestration:</strong> Use the <strong>💎 Ask Prism</strong> feature to get automated team-building advice for complex projects.
                </span>
             </li>
          </ul>
      </div>
      <p className="mt-12 text-[10px] uppercase font-black tracking-widest opacity-30">Operating on AWS Global Infrastructure</p>
    </div>
  );
};
