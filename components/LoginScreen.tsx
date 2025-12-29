import React, { useState, useEffect } from 'react';
import { ScatterIcon } from './icons/ScatterIcon';
import { LoadingSpinner } from './LoadingSpinner';

interface LoginScreenProps {
    onLogin: (email: string, password: string) => Promise<void>;
    onSignUp: (email: string, password: string, name: string) => Promise<void>;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, onSignUp }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [isSignUp, setIsSignUp] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    // Basic Validation
    const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const isPasswordValid = password.length >= 6;
    const canSubmit = isEmailValid && isPasswordValid && (!isSignUp || name.trim().length > 0);

    // Detect if we just returned from an email confirmation link
    useEffect(() => {
        const hash = window.location.hash;
        if (hash.includes('access_token')) {
            setSuccessMessage('Email confirmed! Your laboratory is now ready.');
        }
    }, []);

    const getFriendlyErrorMessage = (err: any) => {
        const msg = err.message || '';
        if (msg.includes('Email not confirmed')) return 'Please check your inbox and verify your email first.';
        if (msg.includes('Invalid login credentials')) return 'Invalid email or secret key. Please try again.';
        if (msg.includes('User already registered')) return 'This email is already registered. Try logging in instead.';
        if (msg.includes('Password should be')) return 'Secret key must be at least 6 characters.';
        return msg || 'Authentication failed. Please check your connection.';
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!canSubmit) return;

        setIsLoading(true);
        setError(null);
        setSuccessMessage(null);

        try {
            if (isSignUp) {
                await onSignUp(email, password, name);
                setSuccessMessage(`Verification email sent! Please check ${email} to activate your access.`);
                // Reset fields after successful signup to prevent double-submit
                setEmail('');
                setPassword('');
                setName('');
            } else {
                await onLogin(email, password);
                // On login success, the App.tsx will re-render and hide this screen via currentUser state
            }
        } catch (err: any) {
            setError(getFriendlyErrorMessage(err));
        } finally {
            setIsLoading(false);
        }
    };

    if (successMessage && isSignUp) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#EDE8D0] p-4 text-black font-sans">
                <div className="max-w-md w-full space-y-8 bg-white/60 backdrop-blur-md p-10 rounded-3xl border border-black/5 shadow-2xl text-center">
                    <div className="flex flex-col items-center">
                        <div className="mb-6 bg-black text-white p-4 rounded-full">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-8 h-8">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-black uppercase tracking-tight mb-4">Check Your Inbox</h2>
                        <p className="text-sm font-medium leading-relaxed opacity-60 mb-8">{successMessage}</p>
                        <button 
                            onClick={() => { setSuccessMessage(null); setIsSignUp(false); }}
                            className="text-[10px] font-black uppercase tracking-widest text-black/40 hover:text-black transition-colors"
                        >
                            Back to login
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#EDE8D0] p-4 text-black font-sans">
            <div className="max-w-md w-full space-y-8 bg-white/60 backdrop-blur-md p-10 rounded-3xl border border-black/5 shadow-2xl">
                <div className="flex flex-col items-center">
                    <div className="mb-6">
                        <ScatterIcon size={64} theme="light" />
                    </div>
                    <h1 className="text-4xl font-black tracking-tight text-black uppercase">Raman AI</h1>
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-30 mt-2">Bedrock Laboratory</p>
                </div>
                
                <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
                    {error && (
                        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 text-xs font-bold flex items-center gap-3">
                            <span className="flex-shrink-0">⚠️</span>
                            <span>{error}</span>
                        </div>
                    )}

                    {successMessage && !isSignUp && (
                        <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-green-700 text-xs font-bold flex items-center gap-3">
                            <span className="flex-shrink-0">✅</span>
                            <span>{successMessage}</span>
                        </div>
                    )}

                    <div className="space-y-4">
                        {isSignUp && (
                            <div>
                                <label className="block text-[10px] font-black text-black/40 uppercase mb-1 ml-1 tracking-widest">Full Name</label>
                                <input
                                    type="text"
                                    required
                                    className="block w-full rounded-xl border-0 bg-white/80 py-3.5 px-4 text-black shadow-sm ring-1 ring-inset ring-black/10 focus:ring-2 focus:ring-black sm:text-sm outline-none transition-all"
                                    placeholder="C.V. Raman"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                />
                            </div>
                        )}
                        <div>
                            <label className="block text-[10px] font-black text-black/40 uppercase mb-1 ml-1 tracking-widest">Email Address</label>
                            <input
                                type="email"
                                required
                                className={`block w-full rounded-xl border-0 bg-white/80 py-3.5 px-4 text-black shadow-sm ring-1 ring-inset focus:ring-2 focus:ring-black sm:text-sm outline-none transition-all ${
                                    email && !isEmailValid ? 'ring-red-300' : 'ring-black/10'
                                }`}
                                placeholder="raman@spectroscopy.org"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-black/40 uppercase mb-1 ml-1 tracking-widest">Secret Key (Password)</label>
                            <input
                                type="password"
                                required
                                className={`block w-full rounded-xl border-0 bg-white/80 py-3.5 px-4 text-black shadow-sm ring-1 ring-inset focus:ring-2 focus:ring-black sm:text-sm outline-none transition-all ${
                                    password && !isPasswordValid ? 'ring-red-300' : 'ring-black/10'
                                }`}
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            {password && !isPasswordValid && (
                                <p className="text-[9px] text-red-500 font-bold mt-1 ml-1 uppercase opacity-70">Min 6 characters required</p>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col gap-3 mt-8">
                        <button
                            type="submit"
                            disabled={isLoading || !canSubmit}
                            className="w-full rounded-xl bg-black py-4 px-3 text-xs font-black text-white hover:bg-black/90 shadow-lg transition-all active:scale-95 uppercase tracking-[0.2em] disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center min-h-[52px]"
                        >
                            {isLoading ? (
                                <LoadingSpinner width={24} height={24} theme="dark" />
                            ) : (
                                isSignUp ? 'Create Laboratory' : 'Enter Laboratory'
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setIsSignUp(!isSignUp);
                                setError(null);
                                setSuccessMessage(null);
                            }}
                            className="text-[10px] font-black uppercase tracking-widest text-black/40 hover:text-black transition-colors"
                        >
                            {isSignUp ? 'Already have access? Log in' : 'Need access? Sign up'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};