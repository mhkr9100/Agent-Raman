import React, { useState, useRef, useEffect } from 'react';
import { AuthLayout } from './AuthLayout';
import { LoadingSpinner } from '../LoadingSpinner';

interface ResetPasswordPageProps {
  email: string;
  onResetPassword: (code: string, newPassword: string) => Promise<void>;
  onNavigateToSignIn: () => void;
  isLoading: boolean;
  error: string | null;
}

export const ResetPasswordPage: React.FC<ResetPasswordPageProps> = ({
  email,
  onResetPassword,
  onNavigateToSignIn,
  isLoading,
  error
}) => {
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const displayError = error || localError;

  // Auto-focus first input on mount
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleInputChange = (index: number, value: string) => {
    // Only allow numbers
    if (value && !/^\d$/.test(value)) return;

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // Handle backspace
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 6);
    if (/^\d+$/.test(pastedData)) {
      const newCodeArr = [...code];
      pastedData.split('').forEach((char, i) => {
        if (i < 6) newCodeArr[i] = char;
      });
      setCode(newCodeArr);
      const lastFilledIndex = Math.min(pastedData.length, 5);
      inputRefs.current[lastFilledIndex]?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    const fullCode = code.join('');
    if (fullCode.length !== 6) {
      setLocalError('Please enter the complete 6-digit code');
      return;
    }

    // Validate passwords match
    if (newPassword !== confirmPassword) {
      setLocalError('Passwords do not match');
      return;
    }

    // Validate password requirements
    if (newPassword.length < 8) {
      setLocalError('Password must be at least 8 characters');
      return;
    }

    if (!/[A-Z]/.test(newPassword)) {
      setLocalError('Password must contain at least one uppercase letter');
      return;
    }

    if (!/[a-z]/.test(newPassword)) {
      setLocalError('Password must contain at least one lowercase letter');
      return;
    }

    if (!/[0-9]/.test(newPassword)) {
      setLocalError('Password must contain at least one number');
      return;
    }

    await onResetPassword(fullCode, newPassword);
  };

  const isCodeComplete = code.every(digit => digit !== '');

  return (
    <AuthLayout
      title="Reset Password"
      subtitle={<>Enter the code sent to <strong className="text-[#58A6FF]">{email}</strong></>}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Code Input Grid */}
        <div>
          <label className="block text-sm font-semibold text-[#F0F6FC] mb-2 text-center">
            Reset Code
          </label>
          <div className="flex justify-center gap-2">
            {code.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleInputChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                className="w-10 h-12 text-center text-lg font-bold bg-[#21262D] border border-[#30363D] rounded-lg text-[#F0F6FC] focus:ring-2 focus:ring-[#58A6FF] focus:border-transparent outline-none transition-all"
                disabled={isLoading}
              />
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-[#F0F6FC] mb-2">
            New Password
          </label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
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
            Confirm New Password
          </label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm your new password"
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
          disabled={isLoading || !isCodeComplete || !newPassword || !confirmPassword}
          className="w-full bg-gradient-to-r from-[#58A6FF] to-[#7C3AED] text-white px-6 py-3 rounded-lg font-bold hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <LoadingSpinner width={50} height={25} />
              <span>Resetting...</span>
            </>
          ) : (
            'Reset Password'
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

export default ResetPasswordPage;
