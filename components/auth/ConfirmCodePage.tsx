import React, { useState, useRef, useEffect } from 'react';
import { AuthLayout } from './AuthLayout';
import { LoadingSpinner } from '../LoadingSpinner';

interface ConfirmCodePageProps {
  email: string;
  onConfirm: (code: string) => Promise<void>;
  onResendCode: () => Promise<void>;
  onNavigateToSignIn: () => void;
  isLoading: boolean;
  error: string | null;
}

export const ConfirmCodePage: React.FC<ConfirmCodePageProps> = ({
  email,
  onConfirm,
  onResendCode,
  onNavigateToSignIn,
  isLoading,
  error
}) => {
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendSuccess, setResendSuccess] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Auto-focus first input on mount
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  // Countdown timer for resend cooldown
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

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
      const newCode = [...code];
      pastedData.split('').forEach((char, i) => {
        if (i < 6) newCode[i] = char;
      });
      setCode(newCode);
      // Focus last filled input or next empty
      const lastFilledIndex = Math.min(pastedData.length, 5);
      inputRefs.current[lastFilledIndex]?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullCode = code.join('');
    if (fullCode.length === 6) {
      await onConfirm(fullCode);
    }
  };

  const handleResendCode = async () => {
    if (resendCooldown > 0) return;
    setResendSuccess(false);
    await onResendCode();
    setResendSuccess(true);
    setResendCooldown(60); // 60 second cooldown
    setTimeout(() => setResendSuccess(false), 5000);
  };

  const isCodeComplete = code.every(digit => digit !== '');

  return (
    <AuthLayout
      title="Verify Your Email"
      subtitle={<>Enter the 6-digit code sent to <strong className="text-[#58A6FF]">{email}</strong></>}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Code Input Grid */}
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
              className="w-12 h-14 text-center text-xl font-bold bg-[#21262D] border border-[#30363D] rounded-lg text-[#F0F6FC] focus:ring-2 focus:ring-[#58A6FF] focus:border-transparent outline-none transition-all"
              disabled={isLoading}
            />
          ))}
        </div>

        {resendSuccess && (
          <div className="bg-[#3FB950]/10 border border-[#3FB950]/30 text-[#3FB950] px-4 py-3 rounded-lg text-sm text-center flex items-center justify-center gap-2">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            New verification code sent to your email!
          </div>
        )}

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
          disabled={isLoading || !isCodeComplete}
          className="w-full bg-gradient-to-r from-[#58A6FF] to-[#7C3AED] text-white px-6 py-3 rounded-lg font-bold hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <LoadingSpinner width={50} height={25} />
              <span>Verifying...</span>
            </>
          ) : (
            'Verify Email'
          )}
        </button>

        <div className="text-center space-y-3">
          <button
            type="button"
            onClick={handleResendCode}
            disabled={resendCooldown > 0 || isLoading}
            className="text-sm text-[#58A6FF] hover:text-[#58A6FF]/80 transition-colors disabled:text-[#8B949E] disabled:cursor-not-allowed"
          >
            {resendCooldown > 0
              ? `Resend code in ${resendCooldown}s`
              : "Didn't receive code? Resend"
            }
          </button>

          <div className="w-full h-px bg-[#30363D]" />

          <button
            type="button"
            onClick={onNavigateToSignIn}
            className="text-sm text-[#8B949E] hover:text-[#F0F6FC] transition-colors"
          >
            Back to Sign In
          </button>
        </div>
      </form>
    </AuthLayout>
  );
};

export default ConfirmCodePage;
