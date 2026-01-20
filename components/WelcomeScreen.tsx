import React from 'react';
import { SpectralPrismLogo } from './icons/SpectralPrismLogo';

interface WelcomeScreenProps {
  isAuthenticated?: boolean;
  onSignIn?: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ isAuthenticated = false, onSignIn }) => {
  if (!isAuthenticated && onSignIn) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-4 bg-black">
        <div className="mb-8 animate-in fade-in duration-1000">
          <SpectralPrismLogo size={120} animated />
        </div>

        <h1 className="text-5xl font-black mb-4 text-white tracking-tight">Welcome to Scatter AI</h1>
        <p className="text-lg text-gray-400 mb-12 max-w-md">Your intelligent multi-agent workspace powered by local Ollama models</p>

        <div className="bg-[#0a0a0a] border border-white/10 p-10 rounded-3xl max-w-lg shadow-2xl mb-8 animate-in slide-in-from-bottom duration-700">
          <h2 className="font-bold text-white mb-6 text-xl">Get Started</h2>
          <p className="text-gray-400 mb-8 text-sm leading-relaxed">
            Sign in to access powerful AI models running locally on your machine with Ollama.
          </p>

          <button
            onClick={onSignIn}
            className="w-full bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-500 text-black px-8 py-4 rounded-xl text-sm font-bold uppercase tracking-wide hover:opacity-90 transition-all shadow-lg hover:shadow-[0_0_30px_rgba(34,211,238,0.3)] active:scale-95"
          >
            Sign In to Continue
          </button>

          <div className="mt-8 pt-6 border-t border-white/10">
            <p className="text-xs text-gray-500 mb-4 font-semibold uppercase tracking-wide">Features</p>
            <ul className="text-left space-y-3 text-sm text-gray-300">
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 font-bold">✓</span>
                <span>Multiple AI models via local Ollama</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-indigo-400 font-bold">✓</span>
                <span>Create custom AI agents with unique personalities</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-fuchsia-500 font-bold">✓</span>
                <span>Multi-agent collaboration with @mentions</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-cyan-400 font-bold">✓</span>
                <span>Private and secure local processing</span>
              </li>
            </ul>
          </div>
        </div>

        <p className="text-xs text-gray-600 uppercase font-semibold tracking-wider">Powered by Ollama</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-4 bg-black">
      <div className="mb-12">
        <SpectralPrismLogo size={140} animated />
      </div>

      <h1 className="text-6xl font-black mb-16 text-white tracking-tighter uppercase bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-500 bg-clip-text text-transparent">Scatter AI</h1>

      <div className="bg-[#0a0a0a] border border-white/10 p-12 rounded-3xl max-w-2xl shadow-2xl relative overflow-hidden">
          <h3 className="font-black text-gray-400 mb-10 uppercase tracking-[0.4em] text-[10px] border-b border-white/10 pb-6 text-center">Multi-Agent Workspace</h3>
          <ul className="text-left space-y-8 text-sm text-gray-300 font-medium leading-relaxed">
             <li className="flex items-start gap-6">
                <span className="text-cyan-400 font-black text-xl opacity-60">01</span>
                <span>
                    <strong className="text-white">Foundation Models:</strong> Access Llama, Mistral, and other powerful AI models via local Ollama.
                </span>
             </li>
             <li className="flex items-start gap-6">
                <span className="text-indigo-400 font-black text-xl opacity-60">02</span>
                <span>
                    <strong className="text-white">Smart Collaboration:</strong> Create multi-agent groups and use <strong className="text-cyan-400">@Mention</strong> to activate specific AI agents.
                </span>
             </li>
             <li className="flex items-start gap-6">
                <span className="text-fuchsia-500 font-black text-xl opacity-60">03</span>
                <span>
                    <strong className="text-white">Private & Secure:</strong> All processing happens locally on your machine - your data never leaves.
                </span>
             </li>
          </ul>
      </div>
      <p className="mt-12 text-[10px] uppercase font-black tracking-widest text-gray-600">Powered by Local Ollama Models</p>
    </div>
  );
};