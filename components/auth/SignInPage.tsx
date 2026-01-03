import React, { useState } from 'react';
import { AuthLayout } from './AuthLayout';
import { LoadingSpinner } from '../LoadingSpinner';

interface SignInPageProps {
  onSignIn: (email: string, password: string) => Promise<void>;
  onNavigateToSignUp: () => void;
  onNavigateToForgotPassword: () => void;
  isLoading: boolean;
  error: string | null;
}

export const SignInPage: React.FC<SignInPageProps> = ({
  onSignIn,
  onNavigateToSignUp,
  onNavigateToForgotPassword,
  isLoading,
  error
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSignIn(email, password);
  };

  return (
    <AuthLayout title="Welcome Back" subtitle="Sign in to your account">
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

        <div>
          <label className="block text-sm font-semibold text-[#F0F6FC] mb-2">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            className="w-full px-4 py-3 bg-[#21262D] border border-[#30363D] rounded-lg text-[#F0F6FC] placeholder-[#8B949E] focus:ring-2 focus:ring-[#58A6FF] focus:border-transparent outline-none"
            required
            minLength={8}
            disabled={isLoading}
            autoComplete="current-password"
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
              <span>Signing in...</span>
            </>
          ) : (
            'Sign In'
          )}
        </button>

        <button
          type="button"
          onClick={onNavigateToForgotPassword}
          className="w-full text-sm text-[#58A6FF] hover:text-[#58A6FF]/80 transition-colors"
        >
          Forgot Password?
        </button>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#30363D]"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-[#161B22] text-[#8B949E]">or</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onNavigateToSignUp}
          className="w-full bg-[#21262D] text-[#F0F6FC] px-6 py-3 rounded-lg font-semibold hover:bg-[#30363D] transition-all border border-[#30363D]"
        >
          Create New Account
        </button>
      </form>
    </AuthLayout>
  );
};

export default SignInPage;
