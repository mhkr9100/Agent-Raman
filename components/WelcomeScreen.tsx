import React from 'react';
import { ScatterIcon } from './icons/ScatterIcon';

interface WelcomeScreenProps {
  isAuthenticated?: boolean;
  onSignIn?: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ isAuthenticated = false, onSignIn }) => {
  if (!isAuthenticated && onSignIn) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-4 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="mb-8 animate-in fade-in duration-1000">
          <ScatterIcon size={120} theme="light" />
        </div>

        <h1 className="text-5xl font-black mb-4 text-gray-900 tracking-tight">Welcome to Raman AI</h1>
        <p className="text-lg text-gray-600 mb-12 max-w-md">Your intelligent multi-agent workspace powered by AWS Bedrock</p>

        <div className="bg-white border border-gray-200 p-10 rounded-3xl max-w-lg shadow-2xl mb-8 animate-in slide-in-from-bottom duration-700">
          <h2 className="font-bold text-gray-900 mb-6 text-xl">Get Started</h2>
          <p className="text-gray-600 mb-8 text-sm leading-relaxed">
            Sign in with your AWS Cognito account to access powerful AI models including Claude 3.5 Sonnet, Llama 3, and more.
          </p>

          <button
            onClick={onSignIn}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl text-sm font-bold uppercase tracking-wide hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl active:scale-95"
          >
            Sign In to Continue
          </button>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-500 mb-4 font-semibold uppercase tracking-wide">Features</p>
            <ul className="text-left space-y-3 text-sm text-gray-600">
              <li className="flex items-start gap-3">
                <span className="text-blue-600 font-bold">✓</span>
                <span>Multiple AI models from AWS Bedrock</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-blue-600 font-bold">✓</span>
                <span>Create custom AI agents with unique personalities</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-blue-600 font-bold">✓</span>
                <span>Multi-agent collaboration with @mentions</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-blue-600 font-bold">✓</span>
                <span>Secure authentication via AWS Cognito</span>
              </li>
            </ul>
          </div>
        </div>

        <p className="text-xs text-gray-400 uppercase font-semibold tracking-wider">Powered by AWS Bedrock & Amplify</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-4 bg-[#EDE8D0]">
      <div className="mb-12">
        <ScatterIcon size={140} theme="light" />
      </div>

      <h1 className="text-6xl font-black mb-16 text-black tracking-tighter uppercase">Raman AI</h1>

      <div className="bg-white border border-black/5 p-12 rounded-3xl max-w-2xl shadow-2xl relative overflow-hidden">
          <h3 className="font-black text-black mb-10 uppercase tracking-[0.4em] text-[10px] border-b border-black/5 pb-6 text-center">Multi-Agent Workspace</h3>
          <ul className="text-left space-y-8 text-sm text-black/80 font-medium leading-relaxed">
             <li className="flex items-start gap-6">
                <span className="text-black font-black text-xl opacity-20">01</span>
                <span>
                    <strong>Foundation Models:</strong> Access Claude 3.5 Sonnet, Llama 3, and other powerful AI models via AWS Bedrock.
                </span>
             </li>
             <li className="flex items-start gap-6">
                <span className="text-black font-black text-xl opacity-20">02</span>
                <span>
                    <strong>Smart Collaboration:</strong> Create multi-agent groups and use <strong>@Mention</strong> to activate specific AI agents.
                </span>
             </li>
             <li className="flex items-start gap-6">
                <span className="text-black font-black text-xl opacity-20">03</span>
                <span>
                    <strong>Cloud Native:</strong> Deployed on AWS Amplify with secure Cognito authentication and Bedrock integration.
                </span>
             </li>
          </ul>
      </div>
      <p className="mt-12 text-[10px] uppercase font-black tracking-widest opacity-30">Powered by AWS Infrastructure</p>
    </div>
  );
};