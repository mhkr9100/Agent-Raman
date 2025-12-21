import React, { useState } from 'react';
import { ScatterIcon } from './icons/ScatterIcon';

interface LoginScreenProps {
    onLogin: (email: string, name: string) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
    const [email, setEmail] = useState('');
    const [name, setName] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (email && name) onLogin(email, name);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#EDE8D0] p-4 text-black">
            <div className="max-w-md w-full space-y-8 bg-white/60 backdrop-blur-md p-10 rounded-3xl border border-black/5 shadow-2xl">
                <div className="flex flex-col items-center">
                    <div className="mb-6">
                        <ScatterIcon size={64} theme="light" />
                    </div>
                    <h1 className="text-4xl font-black tracking-tight text-black uppercase">Raman AI</h1>
                </div>
                
                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="space-y-4 rounded-md">
                        <div>
                            <label className="block text-xs font-bold text-black/40 uppercase mb-1 ml-1 tracking-widest">Display Name</label>
                            <input
                                type="text"
                                required
                                className="block w-full rounded-xl border-0 bg-white/80 py-3.5 px-4 text-black shadow-sm ring-1 ring-inset ring-black/10 focus:ring-2 focus:ring-black sm:text-sm outline-none"
                                placeholder="C.V. Raman"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-black/40 uppercase mb-1 ml-1 tracking-widest">Identity Email</label>
                            <input
                                type="email"
                                required
                                className="block w-full rounded-xl border-0 bg-white/80 py-3.5 px-4 text-black shadow-sm ring-1 ring-inset ring-black/10 focus:ring-2 focus:ring-black sm:text-sm outline-none"
                                placeholder="raman@spectroscopy.org"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full rounded-xl bg-black py-4 px-3 text-sm font-black text-white hover:bg-black/90 shadow-lg transition-all active:scale-95 uppercase tracking-widest"
                    >
                        Enter Laboratory
                    </button>
                </form>
            </div>
        </div>
    );
};