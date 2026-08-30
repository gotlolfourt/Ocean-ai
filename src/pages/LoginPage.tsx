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
    <div className="min-h-screen bg-[#F0F6FA] flex flex-col items-center justify-center p-4 font-sans text-[#0A1C30]">
      <div className="relative w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-[#0284C7] to-[#0A2540] text-white shadow-md shadow-sky-950/15">
            <Waves className="w-6 h-6 text-sky-100" />
          </div>
          <h1 className="text-2xl font-bold text-[#0A1C30] tracking-tight">
            OceanGuard AI
          </h1>
          <p className="text-xs text-[#567394]">
            Marine Operations Command Center Authentication
          </p>
        </div>

        {/* Login Card */}
        <div className="p-6 rounded-2xl bg-[#FFFFFF] border border-sky-900/15 shadow-sm shadow-sky-950/5 space-y-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#0A1C30] flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#0284C7]" />
                <span>Operator Email</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@oceanguard.ai"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FAFC] border border-sky-900/15 text-[#0A1C30] text-xs font-mono focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-400 transition-all shadow-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#0A1C30] flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-[#0284C7]" />
                <span>Security Passcode / Password</span>
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FAFC] border border-sky-900/15 text-[#0A1C30] text-xs font-mono focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-400 transition-all shadow-xs"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#0A2540] hover:bg-[#0c3156] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-sm shadow-sky-950/20 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <span>{loading ? 'Authenticating...' : 'Authorize Login'}</span>
              <ArrowRight className="w-4 h-4 text-sky-300" />
            </button>
          </form>

          {/* Quick Demo Mode Button */}
          <div className="pt-3 border-t border-sky-900/10 text-center">
            <button
              onClick={() => handleQuickDemo('FIELD_OPERATOR')}
              className="w-full py-2.5 rounded-xl bg-[#EBF3F9] hover:bg-[#DEECF6] text-[#0A1C30] border border-sky-900/15 text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-xs"
            >
              <Sparkles className="w-4 h-4 text-[#0284C7]" />
              <span>Enter 1-Click Demo Mode</span>
            </button>
          </div>
        </div>

        {/* 1-Click Role Logins */}
        <div className="space-y-2">
          <span className="text-[10px] font-mono text-[#567394] uppercase tracking-wider block text-center">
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
                className="p-2.5 rounded-xl bg-[#FFFFFF] border border-sky-900/15 hover:border-sky-400 hover:bg-[#EBF3F9] text-left transition-all text-xs flex flex-col justify-between shadow-xs"
              >
                <span className="font-bold text-[#0A1C30]">{p.label}</span>
                <span className="text-[10px] text-[#567394] font-mono mt-0.5">{p.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
