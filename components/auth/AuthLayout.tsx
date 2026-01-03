import React, { useState } from 'react';
import { ScatterIcon } from '../icons/ScatterIcon';
import { PrivacyPolicy } from '../PrivacyPolicy';
import { TermsOfService } from '../TermsOfService';

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children, title, subtitle }) => {
  const [showLegal, setShowLegal] = useState<'privacy' | 'terms' | null>(null);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0D1117] p-4">
      <div className="w-full max-w-md">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="inline-block mb-4">
            <ScatterIcon size={80} theme="dark" />
          </div>
          <h1 className="text-4xl font-bold text-[#F0F6FC] mb-2">Raman AI</h1>
          <p className="text-[#8B949E]">Your Intelligent Multi-Agent Workspace</p>
        </div>

        {/* Auth Card */}
        <div className="bg-[#161B22] rounded-2xl shadow-2xl p-8 border border-[#30363D]">
          <h2 className="text-2xl font-bold text-[#F0F6FC] mb-2">{title}</h2>
          {subtitle && <p className="text-sm text-[#8B949E] mb-6">{subtitle}</p>}
          {children}
        </div>

        <p className="text-center text-xs text-[#8B949E] mt-6">
          By using Raman AI, you agree to our{' '}
          <button
            onClick={() => setShowLegal('terms')}
            className="text-[#58A6FF] hover:underline"
          >
            Terms of Service
          </button>{' '}
          and{' '}
          <button
            onClick={() => setShowLegal('privacy')}
            className="text-[#58A6FF] hover:underline"
          >
            Privacy Policy
          </button>
        </p>
      </div>

      {/* Legal Modals */}
      {showLegal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl shadow-2xl">
            {showLegal === 'privacy' ? (
              <PrivacyPolicy onClose={() => setShowLegal(null)} />
            ) : (
              <TermsOfService onClose={() => setShowLegal(null)} />
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AuthLayout;
