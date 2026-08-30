import React, { useState } from 'react';
import { Waves, Shield, User, Key, ArrowRight, Sparkles, CheckCircle2, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';

export const LoginPage: React.FC = () => {
  const { login, switchRole, navigate } = useApp();
  const [email, setEmail] = useState<string>('operator@oceanguard.ai');
  const [password, setPassword] = useState<string>('demo123');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (role: UserRole) => {
    setLoading(true);
    try {
      await switchRole(role);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F4F2] flex flex-col items-center justify-center p-4 font-sans text-[#1C1C1B]">
      <div className="relative w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#FFFFFF] border border-black/10 text-[#1C1C1B] shadow-sm">
            <Waves className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-[#1C1C1B] tracking-tight">
            OceanGuard AI
          </h1>
          <p className="text-xs text-[#71716E]">
            Marine Operations Command Center Authentication
          </p>
        </div>

        {/* Login Card */}
        <div className="p-6 rounded-2xl bg-[#FFFFFF] border border-black/[0.08] shadow-sm space-y-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#1C1C1B] flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#71716E]" />
                <span>Operator Email</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@oceanguard.ai"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFFFFF] border border-black/15 text-[#1C1C1B] text-xs font-mono focus:outline-none focus:border-black focus:ring-1 focus:ring-black/20 transition-all shadow-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#1C1C1B] flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-[#71716E]" />
                <span>Security Passcode / Password</span>
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFFFFF] border border-black/15 text-[#1C1C1B] text-xs font-mono focus:outline-none focus:border-black focus:ring-1 focus:ring-black/20 transition-all shadow-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#1C1C1B] hover:bg-black text-[#F4F4F2] font-bold text-xs uppercase tracking-wider transition-all shadow-sm disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <span>{loading ? 'Authenticating...' : 'Authorize Login'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Mode Button */}
          <div className="pt-3 border-t border-black/[0.08] text-center">
            <button
              onClick={() => handleQuickDemo('FIELD_OPERATOR')}
              className="w-full py-2.5 rounded-xl bg-[#F4F4F2] hover:bg-[#E8E8E6] text-[#1C1C1B] border border-black/10 text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-sm"
            >
              <Sparkles className="w-4 h-4 text-[#1C1C1B]" />
              <span>Enter 1-Click Demo Mode</span>
            </button>
          </div>
        </div>

        {/* 1-Click Role Logins */}
        <div className="space-y-2">
          <span className="text-[10px] font-mono text-[#71716E] uppercase tracking-wider block text-center">
            Or select persona for evaluation
          </span>
          <div className="grid grid-cols-2 gap-2">
            {[
              { role: 'FIELD_OPERATOR' as UserRole, name: 'Marcus Chen', label: 'Field Operator' },
              { role: 'ENVIRONMENTAL_OFFICER' as UserRole, name: 'Dr. Aisha Patel', label: 'Env. Officer' },
              { role: 'CLEANUP_TEAM' as UserRole, name: 'David Silva', label: 'Cleanup Team' },
              { role: 'ADMIN' as UserRole, name: 'Capt. Vance', label: 'Administrator' },
            ].map((p) => (
              <button
                key={p.role}
                onClick={() => handleQuickDemo(p.role)}
                className="p-2.5 rounded-xl bg-[#FFFFFF] border border-black/[0.08] hover:border-black/30 hover:bg-[#F9F9F7] text-left transition-all text-xs flex flex-col justify-between shadow-sm"
              >
                <span className="font-bold text-[#1C1C1B]">{p.label}</span>
                <span className="text-[10px] text-[#71716E] font-mono mt-0.5">{p.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
