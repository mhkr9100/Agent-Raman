import React, { useState } from 'react';
import { AuthLayout } from './AuthLayout';
import { LoadingSpinner } from '../LoadingSpinner';

interface ForgotPasswordPageProps {
  onRequestReset: (email: string) => Promise<void>;
  onNavigateToSignIn: () => void;
  isLoading: boolean;
  error: string | null;
}

export const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({
  onRequestReset,
  onNavigateToSignIn,
  isLoading,
  error
}) => {
  const [email, setEmail] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onRequestReset(email);
  };

  return (
    <AuthLayout
      title="Forgot Password"
      subtitle="Enter your email to receive a password reset code"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-[#F0F6FC] mb-2">
            Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-4 py-3 bg-[#21262D] border border-[#30363D] rounded-lg text-[#F0F6FC] placeholder-[#8B949E] focus:ring-2 focus:ring-[#58A6FF] focus:border-transparent outline-none"
            required
            disabled={isLoading}
            autoComplete="email"
          />
        </div>

        {error && (
          <div className="bg-[#F85149]/10 border border-[#F85149]/30 text-[#F85149] px-4 py-3 rounded-lg text-sm flex items-start gap-2">
            <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-gradient-to-r from-[#58A6FF] to-[#7C3AED] text-white px-6 py-3 rounded-lg font-bold hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <LoadingSpinner width={50} height={25} />
              <span>Sending...</span>
            </>
          ) : (
            'Send Reset Code'
          )}
        </button>

        <button
          type="button"
          onClick={onNavigateToSignIn}
          className="w-full text-sm text-[#8B949E] hover:text-[#F0F6FC] transition-colors"
        >
          Back to Sign In
        </button>
      </form>
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
