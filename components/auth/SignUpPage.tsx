import React, { useState } from 'react';
import { AuthLayout } from './AuthLayout';
import { LoadingSpinner } from '../LoadingSpinner';

interface SignUpPageProps {
  onSignUp: (email: string, password: string, name: string) => Promise<void>;
  onNavigateToSignIn: () => void;
  isLoading: boolean;
  error: string | null;
}

export const SignUpPage: React.FC<SignUpPageProps> = ({
  onSignUp,
  onNavigateToSignIn,
  isLoading,
  error
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const displayError = error || localError;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    // Validate passwords match
    if (password !== confirmPassword) {
      setLocalError('Passwords do not match');
      return;
    }

    // Validate password requirements
    if (password.length < 8) {
      setLocalError('Password must be at least 8 characters');
      return;
    }

    if (!/[A-Z]/.test(password)) {
      setLocalError('Password must contain at least one uppercase letter');
      return;
    }

    if (!/[a-z]/.test(password)) {
      setLocalError('Password must contain at least one lowercase letter');
      return;
    }

    if (!/[0-9]/.test(password)) {
      setLocalError('Password must contain at least one number');
      return;
    }

    await onSignUp(email, password, name);
  };

  return (
    <AuthLayout title="Create Account" subtitle="Join Raman AI to get started">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-[#F0F6FC] mb-2">
            Full Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="John Doe"
            className="w-full px-4 py-3 bg-[#21262D] border border-[#30363D] rounded-lg text-[#F0F6FC] placeholder-[#8B949E] focus:ring-2 focus:ring-[#58A6FF] focus:border-transparent outline-none"
            required
            disabled={isLoading}
            autoComplete="name"
          />
        </div>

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
            placeholder="Min. 8 characters"
            className="w-full px-4 py-3 bg-[#21262D] border border-[#30363D] rounded-lg text-[#F0F6FC] placeholder-[#8B949E] focus:ring-2 focus:ring-[#58A6FF] focus:border-transparent outline-none"
            required
            minLength={8}
            disabled={isLoading}
            autoComplete="new-password"
          />
          <p className="text-xs text-[#8B949E] mt-1">
            Must be at least 8 characters with uppercase, lowercase, and numbers
          </p>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#F0F6FC] mb-2">
            Confirm Password
          </label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm your password"
            className="w-full px-4 py-3 bg-[#21262D] border border-[#30363D] rounded-lg text-[#F0F6FC] placeholder-[#8B949E] focus:ring-2 focus:ring-[#58A6FF] focus:border-transparent outline-none"
            required
            minLength={8}
            disabled={isLoading}
            autoComplete="new-password"
          />
        </div>

        {displayError && (
          <div className="bg-[#F85149]/10 border border-[#F85149]/30 text-[#F85149] px-4 py-3 rounded-lg text-sm flex items-start gap-2">
            <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{displayError}</span>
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
              <span>Creating account...</span>
            </>
          ) : (
            'Create Account'
          )}
        </button>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#30363D]"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-[#161B22] text-[#8B949E]">already have an account?</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onNavigateToSignIn}
          className="w-full bg-[#21262D] text-[#F0F6FC] px-6 py-3 rounded-lg font-semibold hover:bg-[#30363D] transition-all border border-[#30363D]"
        >
          Sign In Instead
        </button>
      </form>
    </AuthLayout>
  );
};

export default SignUpPage;
