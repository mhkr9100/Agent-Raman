import React from 'react';
import { ScatterIcon } from './icons/ScatterIcon';

export const WelcomeScreen: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-4 bg-[#EDE8D0]">
      <div className="mb-12">
        <ScatterIcon size={140} theme="light" />
      </div>
      
      <h1 className="text-6xl font-black mb-16 text-black tracking-tighter uppercase">Raman AI</h1>
      
      <div className="bg-white border border-black/5 p-12 rounded-3xl max-w-2xl shadow-2xl relative overflow-hidden">
          <h3 className="font-black text-black mb-10 uppercase tracking-[0.4em] text-[10px] border-b border-black/5 pb-6 text-center">Spectral Protocol</h3>
          <ul className="text-left space-y-8 text-sm text-black/80 font-medium leading-relaxed">
             <li className="flex items-start gap-6">
                <span className="text-black font-black text-xl opacity-20">01</span>
                <span>
                    <strong>Hire an Agent:</strong> Assemble your team of specialized AI brains. Choose from local models for 100% privacy.
                </span>
             </li>
             <li className="flex items-start gap-6">
                <span className="text-black font-black text-xl opacity-20">02</span>
                <span>
                    <strong>Form a Group:</strong> Create collaborative spaces where agents only speak when mentioned using <strong>@Name</strong>.
                </span>
             </li>
             <li className="flex items-start gap-6">
                <span className="text-black font-black text-xl opacity-20">03</span>
                <span>
                    <strong>Local Intelligence:</strong> Optimized for Docker and Ollama, Raman AI puts powerful intelligence directly on your machine.
                </span>
             </li>
          </ul>
      </div>
    </div>
  );
};