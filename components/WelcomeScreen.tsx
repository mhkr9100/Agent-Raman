import React from 'react';
import { ScatterIcon } from './icons/ScatterIcon';

export const WelcomeScreen: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-4 bg-[#EDE8D0]">
      <div className="mb-12">
        <ScatterIcon size={140} theme="light" />
      </div>
      
      <h1 className="text-6xl font-black mb-16 text-black tracking-tighter uppercase">Spectral Workbench</h1>
      
      <div className="bg-white border border-black/5 p-12 rounded-3xl max-w-2xl shadow-2xl relative overflow-hidden">
          <h3 className="font-black text-black mb-10 uppercase tracking-[0.4em] text-[10px] border-b border-black/5 pb-6 text-center">AWS Bedrock Protocol</h3>
          <ul className="text-left space-y-8 text-sm text-black/80 font-medium leading-relaxed">
             <li className="flex items-start gap-6">
                <span className="text-black font-black text-xl opacity-20">01</span>
                <span>
                    <strong>Enterprise Intelligence:</strong> Powered by AWS Bedrock, accessing the world's most powerful models like Claude 3.5 and Llama 3.1 in a single workbench.
                </span>
             </li>
             <li className="flex items-start gap-6">
                <span className="text-black font-black text-xl opacity-20">02</span>
                <span>
                    <strong>Passive Collaboration:</strong> Multi-agent groups allow you to conduct complex workflows. Use <strong>@Mention</strong> to activate specific intelligence.
                </span>
             </li>
             <li className="flex items-start gap-6">
                <span className="text-black font-black text-xl opacity-20">03</span>
                <span>
                    <strong>Amplify Optimized:</strong> Designed to run flawlessly on AWS Amplify with standard AWS identity and access protocols.
                </span>
             </li>
          </ul>
      </div>
      <p className="mt-12 text-[10px] uppercase font-black tracking-widest opacity-30">Deploying Spectral Particles on AWS Infrastructure</p>
    </div>
  );
};