import React, { useState } from 'react';
import {
  Lock,
  User as UserIcon,
  LogIn,
  Store,
  ShieldCheck,
  KeyRound,
  Sparkles,
  Database,
  Terminal,
} from 'lucide-react';
import { authService } from '../../services/authService';
import { isSupabaseConfigured } from '../../services/supabaseClient';
import { User } from '../../types';
import brandLogo from '../../assets/logo.png';

interface LoginPageProps {
  onLoginSuccess: (user: Omit<User, 'password_hash'>) => void;
  onBackToDisplay?: () => void;
  onOpenSupabase?: () => void;
  onOpenSql?: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onLoginSuccess,
  onBackToDisplay,
  onOpenSupabase,
  onOpenSql,
}) => {
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const isConnected = isSupabaseConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!username.trim()) {
      setErrorMessage('Please enter your username');
      return;
    }
    if (!password) {
      setErrorMessage('Please enter your password');
      return;
    }

    setIsLoading(true);
    try {
      const result = await authService.loginUser(username, password);
      if (result.success && result.user) {
        onLoginSuccess(result.user);
      } else {
        setErrorMessage(result.error || 'Invalid credentials');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFillDemo = () => {
    setUsername('owner');
    setPassword('sample123');
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen w-full bg-neutral-950 flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Background Decorative Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-2xl p-8 shadow-2xl relative z-10">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-neutral-950 flex items-center justify-center shadow-xl border border-neutral-800 mb-4 p-1 overflow-hidden">
            <img
              src={brandLogo}
              alt="JJ Mills Colombo"
              className="w-full h-full object-contain rounded-xl"
            />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Owner CMS Login</h2>
          <p className="text-xs text-neutral-400 mt-1">
            JJ Mills Curry Processing Outlet &bull; Colombo
          </p>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="mb-6 p-3 rounded-xl bg-rose-950/60 border border-rose-800/60 text-rose-200 text-xs flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1.5 uppercase tracking-wider">
              Username
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-500">
                <UserIcon className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. owner"
                className="w-full pl-10 pr-4 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
                autoComplete="username"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1.5 uppercase tracking-wider">
              Password (Bcrypt Encrypted)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-500">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-sm focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors"
                autoComplete="current-password"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-2 py-3 px-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-neutral-950 font-bold text-sm rounded-xl transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-neutral-950 border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                <span>Sign In to CMS</span>
              </>
            )}
          </button>
        </form>

        {/* Quick Demo Credentials Autofill Helper */}
        <div className="mt-6 pt-6 border-t border-neutral-800 text-center">
          <button
            type="button"
            onClick={handleFillDemo}
            className="w-full py-2 px-3 bg-neutral-950 hover:bg-neutral-800 border border-neutral-700/80 rounded-xl text-xs font-medium text-amber-400 hover:text-amber-300 transition-colors flex items-center justify-center gap-1.5"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Use Default Test Login (owner / sample123)</span>
          </button>
        </div>

        {/* Database & Cloud Connection Bar */}
        <div className="mt-5 pt-4 border-t border-neutral-800 flex items-center justify-between gap-2">
          {onOpenSupabase && (
            <button
              type="button"
              onClick={onOpenSupabase}
              className={`flex-1 py-1.5 px-3 rounded-xl border text-[11px] font-semibold transition-colors flex items-center justify-center gap-1.5 ${
                isConnected
                  ? 'bg-emerald-950/60 border-emerald-800/60 text-emerald-300 hover:bg-emerald-900/60'
                  : 'bg-amber-950/60 border-amber-800/60 text-amber-300 hover:bg-amber-900/60'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>{isConnected ? 'Supabase Connected' : 'Check Supabase'}</span>
            </button>
          )}

          {onOpenSql && (
            <button
              type="button"
              onClick={onOpenSql}
              className="py-1.5 px-3 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-neutral-400 hover:text-white text-[11px] font-medium transition-colors flex items-center gap-1"
            >
              <Terminal className="w-3.5 h-3.5 text-amber-400" />
              <span>SQL Schema</span>
            </button>
          )}
        </div>

        {/* Back to Live Display */}
        {onBackToDisplay && (
          <div className="mt-4 text-center">
            <button
              onClick={onBackToDisplay}
              className="text-xs text-neutral-400 hover:text-white transition-colors inline-flex items-center gap-1"
            >
              <Store className="w-3 h-3 text-amber-400" />
              <span>Back to Digital Signage Display</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
