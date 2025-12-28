import React from 'react';
import { ScatterIcon } from './icons/ScatterIcon';

export const WelcomeScreen: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-4 bg-[#EDE8D0]">
      <div className="mb-12">
        <ScatterIcon size={140} theme="light" />
      </div>
      
      <h1 className="text-6xl font-black mb-16 text-black tracking-tighter uppercase">Bedrock Laboratory</h1>
      
      <div className="bg-white border border-black/5 p-12 rounded-3xl max-w-2xl shadow-2xl relative overflow-hidden">
          <h3 className="font-black text-black mb-10 uppercase tracking-[0.4em] text-[10px] border-b border-black/5 pb-6 text-center">AWS Native Protocol</h3>
          <ul className="text-left space-y-8 text-sm text-black/80 font-medium leading-relaxed">
             <li className="flex items-start gap-6">
                <span className="text-black font-black text-xl opacity-20">01</span>
                <span>
                    <strong>Foundation Models:</strong> Accessing high-intelligence foundations via AWS Bedrock (Claude 3.5, Llama 3.3, Mistral, and Titan).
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
                    <strong>Amplify Deployed:</strong> Optimized for AWS Amplify. Identity and API requests are handled via the unified AWS Bedrock Runtime.
                </span>
             </li>
          </ul>
      </div>
      <p className="mt-12 text-[10px] uppercase font-black tracking-widest opacity-30">Operating on AWS Global Infrastructure</p>
    </div>
  );
};