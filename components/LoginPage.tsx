import React, { useState } from 'react';
import { ScatterIcon } from './icons/ScatterIcon';

interface LoginPageProps {
  onLogin: (email: string, password: string) => Promise<void>;
  onSignUp: (email: string, password: string, name: string) => Promise<void>;
  onConfirmSignUp: (email: string, code: string) => Promise<void>;
  onResendCode?: (email: string) => Promise<void>;
  onForgotPassword?: (email: string) => Promise<void>;
  onConfirmForgotPassword?: (email: string, code: string, newPassword: string) => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onLogin,
  onSignUp,
  onConfirmSignUp,
  onResendCode,
  onForgotPassword,
  onConfirmForgotPassword,
  isLoading,
  error
}) => {
  const [mode, setMode] = useState<'login' | 'signup' | 'confirm' | 'forgot' | 'reset' | 'verify'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [name, setName] = useState('');
  const [confirmationCode, setConfirmationCode] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const displayError = error || localError;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setSuccessMessage(null);

    try {
      if (mode === 'login') {
        await onLogin(email, password);
      } else if (mode === 'signup') {
        await onSignUp(email, password, name);
        setMode('confirm');
        setSuccessMessage('Verification code sent to your email!');
      } else if (mode === 'confirm') {
        await onConfirmSignUp(email, confirmationCode);
      } else if (mode === 'verify') {
        // User wants to verify existing unverified account
        if (onResendCode) {
          await onResendCode(email);
          setMode('confirm');
          setSuccessMessage('Verification code sent to your email!');
        }
      } else if (mode === 'forgot') {
        if (onForgotPassword) {
          await onForgotPassword(email);
          setMode('reset');
          setSuccessMessage('Reset code sent to your email!');
        }
      } else if (mode === 'reset') {
        if (onConfirmForgotPassword) {
          await onConfirmForgotPassword(email, confirmationCode, newPassword);
          setMode('login');
          setSuccessMessage('Password reset successful! Please sign in.');
        }
      }
    } catch (err: any) {
      setLocalError(err.message || 'An error occurred');
    }
  };

  const handleResendCode = async () => {
    setLocalError(null);
    try {
      if (onResendCode) {
        await onResendCode(email);
        setSuccessMessage('New verification code sent!');
      }
    } catch (err: any) {
      setLocalError(err.message || 'Failed to resend code');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#111B21] p-4">
      <div className="w-full max-w-md">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="inline-block mb-4">
            <ScatterIcon size={80} theme="dark" />
          </div>
          <h1 className="text-4xl font-bold text-[#E9EDEF] mb-2">Raman AI</h1>
          <p className="text-[#8696A0]">Your Intelligent Multi-Agent Workspace</p>
        </div>

        {/* Login/Signup Card */}
        <div className="bg-[#202C33] rounded-2xl shadow-2xl p-8 border border-[#2A3942]">
          {mode === 'confirm' ? (
            <>
              {/* Email Verification Mode */}
              <h2 className="text-2xl font-bold text-[#E9EDEF] mb-2">Verify Email</h2>
              <p className="text-sm text-[#8696A0] mb-6">
                Enter the verification code sent to <strong className="text-[#00A884]">{email}</strong>
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-[#E9EDEF] mb-2">
                    Verification Code
                  </label>
                  <input
                    type="text"
                    value={confirmationCode}
                    onChange={(e) => setConfirmationCode(e.target.value)}
                    placeholder="Enter 6-digit code"
                    className="w-full px-4 py-3 bg-[#2A3942] border border-[#3B4A54] rounded-lg text-[#E9EDEF] placeholder-[#8696A0] focus:ring-2 focus:ring-[#00A884] focus:border-transparent outline-none"
                    required
                    disabled={isLoading}
                  />
                </div>

                {successMessage && (
                  <div className="bg-[#00A884]/10 border border-[#00A884]/30 text-[#00A884] px-4 py-3 rounded-lg text-sm">
                    {successMessage}
                  </div>
                )}

                {displayError && (
                  <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm">
                    {displayError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#00A884] text-white px-6 py-3 rounded-lg font-bold hover:bg-[#00A884]/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Verifying...' : 'Verify Email'}
                </button>

                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={isLoading}
                  className="w-full text-sm text-[#8696A0] hover:text-[#E9EDEF] transition-colors"
                >
                  Resend Code
                </button>

                <button
                  type="button"
                  onClick={() => { setMode('login'); setLocalError(null); setSuccessMessage(null); }}
                  className="w-full text-sm text-[#8696A0] hover:text-[#E9EDEF] transition-colors"
                >
                  Back to Sign In
                </button>
              </form>
            </>
          ) : mode === 'verify' ? (
            <>
              {/* Verify Existing Account Mode */}
              <h2 className="text-2xl font-bold text-[#E9EDEF] mb-2">Verify Account</h2>
              <p className="text-sm text-[#8696A0] mb-6">
                Enter your email to receive a new verification code
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-[#E9EDEF] mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 bg-[#2A3942] border border-[#3B4A54] rounded-lg text-[#E9EDEF] placeholder-[#8696A0] focus:ring-2 focus:ring-[#00A884] focus:border-transparent outline-none"
                    required
                    disabled={isLoading}
                  />
                </div>

                {displayError && (
                  <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm">
                    {displayError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#00A884] text-white px-6 py-3 rounded-lg font-bold hover:bg-[#00A884]/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Sending...' : 'Send Verification Code'}
                </button>

                <button
                  type="button"
                  onClick={() => { setMode('login'); setLocalError(null); }}
                  className="w-full text-sm text-[#8696A0] hover:text-[#E9EDEF] transition-colors"
                >
                  Back to Sign In
                </button>
              </form>
            </>
          ) : mode === 'forgot' ? (
            <>
              {/* Forgot Password Mode */}
              <h2 className="text-2xl font-bold text-[#E9EDEF] mb-2">Forgot Password</h2>
              <p className="text-sm text-[#8696A0] mb-6">
                Enter your email to receive a password reset code
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-[#E9EDEF] mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 bg-[#2A3942] border border-[#3B4A54] rounded-lg text-[#E9EDEF] placeholder-[#8696A0] focus:ring-2 focus:ring-[#00A884] focus:border-transparent outline-none"
                    required
                    disabled={isLoading}
                  />
                </div>

                {displayError && (
                  <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm">
                    {displayError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#00A884] text-white px-6 py-3 rounded-lg font-bold hover:bg-[#00A884]/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Sending...' : 'Send Reset Code'}
                </button>

                <button
                  type="button"
                  onClick={() => { setMode('login'); setLocalError(null); }}
                  className="w-full text-sm text-[#8696A0] hover:text-[#E9EDEF] transition-colors"
                >
                  Back to Sign In
                </button>
              </form>
            </>
          ) : mode === 'reset' ? (
            <>
              {/* Reset Password Mode */}
              <h2 className="text-2xl font-bold text-[#E9EDEF] mb-2">Reset Password</h2>
              <p className="text-sm text-[#8696A0] mb-6">
                Enter the code sent to <strong className="text-[#00A884]">{email}</strong>
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-[#E9EDEF] mb-2">
                    Reset Code
                  </label>
                  <input
                    type="text"
                    value={confirmationCode}
                    onChange={(e) => setConfirmationCode(e.target.value)}
                    placeholder="Enter 6-digit code"
                    className="w-full px-4 py-3 bg-[#2A3942] border border-[#3B4A54] rounded-lg text-[#E9EDEF] placeholder-[#8696A0] focus:ring-2 focus:ring-[#00A884] focus:border-transparent outline-none"
                    required
                    disabled={isLoading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#E9EDEF] mb-2">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min. 8 characters"
                    className="w-full px-4 py-3 bg-[#2A3942] border border-[#3B4A54] rounded-lg text-[#E9EDEF] placeholder-[#8696A0] focus:ring-2 focus:ring-[#00A884] focus:border-transparent outline-none"
                    required
                    minLength={8}
                    disabled={isLoading}
                  />
                </div>

                {successMessage && (
                  <div className="bg-[#00A884]/10 border border-[#00A884]/30 text-[#00A884] px-4 py-3 rounded-lg text-sm">
                    {successMessage}
                  </div>
                )}

                {displayError && (
                  <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm">
                    {displayError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#00A884] text-white px-6 py-3 rounded-lg font-bold hover:bg-[#00A884]/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Resetting...' : 'Reset Password'}
                </button>

                <button
                  type="button"
                  onClick={() => { setMode('login'); setLocalError(null); }}
                  className="w-full text-sm text-[#8696A0] hover:text-[#E9EDEF] transition-colors"
                >
                  Back to Sign In
                </button>
              </form>
            </>
          ) : (
            <>
              {/* Login/Signup Mode */}
              <div className="flex gap-2 mb-6">
                <button
                  onClick={() => { setMode('login'); setLocalError(null); setSuccessMessage(null); }}
                  className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all ${
                    mode === 'login'
                      ? 'bg-[#00A884] text-white'
                      : 'bg-[#2A3942] text-[#8696A0] hover:bg-[#3B4A54]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  onClick={() => { setMode('signup'); setLocalError(null); setSuccessMessage(null); }}
                  className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all ${
                    mode === 'signup'
                      ? 'bg-[#00A884] text-white'
                      : 'bg-[#2A3942] text-[#8696A0] hover:bg-[#3B4A54]'
                  }`}
                >
                  Sign Up
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {mode === 'signup' && (
                  <div>
                    <label className="block text-sm font-semibold text-[#E9EDEF] mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                      className="w-full px-4 py-3 bg-[#2A3942] border border-[#3B4A54] rounded-lg text-[#E9EDEF] placeholder-[#8696A0] focus:ring-2 focus:ring-[#00A884] focus:border-transparent outline-none"
                      required
                      disabled={isLoading}
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold text-[#E9EDEF] mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 bg-[#2A3942] border border-[#3B4A54] rounded-lg text-[#E9EDEF] placeholder-[#8696A0] focus:ring-2 focus:ring-[#00A884] focus:border-transparent outline-none"
                    required
                    disabled={isLoading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[#E9EDEF] mb-2">
                    Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'signup' ? 'Min. 8 characters' : 'Enter password'}
                    className="w-full px-4 py-3 bg-[#2A3942] border border-[#3B4A54] rounded-lg text-[#E9EDEF] placeholder-[#8696A0] focus:ring-2 focus:ring-[#00A884] focus:border-transparent outline-none"
                    required
                    minLength={8}
                    disabled={isLoading}
                  />
                  {mode === 'signup' && (
                    <p className="text-xs text-[#8696A0] mt-1">
                      Must be at least 8 characters with uppercase, lowercase, and numbers
                    </p>
                  )}
                </div>

                {successMessage && (
                  <div className="bg-[#00A884]/10 border border-[#00A884]/30 text-[#00A884] px-4 py-3 rounded-lg text-sm">
                    {successMessage}
                  </div>
                )}

                {displayError && (
                  <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm">
                    {displayError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#00A884] text-white px-6 py-3 rounded-lg font-bold hover:bg-[#00A884]/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading
                    ? (mode === 'login' ? 'Signing in...' : 'Creating account...')
                    : (mode === 'login' ? 'Sign In' : 'Create Account')
                  }
                </button>

                {mode === 'login' && (
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => { setMode('forgot'); setLocalError(null); }}
                      className="w-full text-sm text-[#00A884] hover:text-[#00A884]/80 transition-colors"
                    >
                      Forgot Password?
                    </button>
                    <button
                      type="button"
                      onClick={() => { setMode('verify'); setLocalError(null); }}
                      className="w-full text-sm text-[#8696A0] hover:text-[#E9EDEF] transition-colors"
                    >
                      Verify existing account
                    </button>
                  </div>
                )}
              </form>
            </>
          )}
        </div>

        <p className="text-center text-xs text-[#8696A0] mt-6">
          Secure authentication for your AI workspace
        </p>
      </div>
    </div>
  );
};
