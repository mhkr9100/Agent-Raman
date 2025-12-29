import React, { useState } from 'react';
import { ScatterIcon } from './icons/ScatterIcon';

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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        try {
            if (isSignUp) {
                await onSignUp(email, password, name);
            } else {
                await onLogin(email, password);
            }
        } catch (err: any) {
            setError(err.message || 'Authentication failed');
        } finally {
            setIsLoading(false);
        }
    };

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
                        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 text-xs font-bold text-center">
                            {error}
                        </div>
                    )}

                    <div className="space-y-4">
                        {isSignUp && (
                            <div>
                                <label className="block text-[10px] font-black text-black/40 uppercase mb-1 ml-1 tracking-widest">Full Name</label>
                                <input
                                    type="text"
                                    required
                                    className="block w-full rounded-xl border-0 bg-white/80 py-3.5 px-4 text-black shadow-sm ring-1 ring-inset ring-black/10 focus:ring-2 focus:ring-black sm:text-sm outline-none"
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
                                className="block w-full rounded-xl border-0 bg-white/80 py-3.5 px-4 text-black shadow-sm ring-1 ring-inset ring-black/10 focus:ring-2 focus:ring-black sm:text-sm outline-none"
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
                                className="block w-full rounded-xl border-0 bg-white/80 py-3.5 px-4 text-black shadow-sm ring-1 ring-inset ring-black/10 focus:ring-2 focus:ring-black sm:text-sm outline-none"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-3 mt-8">
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full rounded-xl bg-black py-4 px-3 text-xs font-black text-white hover:bg-black/90 shadow-lg transition-all active:scale-95 uppercase tracking-[0.2em] disabled:opacity-50"
                        >
                            {isLoading ? 'Authenticating...' : (isSignUp ? 'Create Laboratory' : 'Enter Laboratory')}
                        </button>

                        <button
                            type="button"
                            onClick={() => setIsSignUp(!isSignUp)}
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