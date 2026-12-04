import React, { useState, useEffect } from 'react';
import { Tv, ShieldCheck, Database, Sparkles, Activity } from 'lucide-react';
import { DisplayApp } from './components/display/DisplayApp';
import { LoginPage } from './components/cms/LoginPage';
import { Dashboard } from './components/cms/Dashboard';
import { authService } from './services/authService';
import { isSupabaseConfigured } from './services/supabaseClient';
import { SupabaseConfigModal } from './components/cms/SupabaseConfigModal';
import { SqlSchemaModal } from './components/cms/SqlSchemaModal';
import { User } from './types';

export default function App() {
  const [currentView, setCurrentView] = useState<'display' | 'cms'>('display');
  const [currentUser, setCurrentUser] = useState<Omit<User, 'password_hash'> | null>(null);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState<boolean>(false);
  const [isSqlModalOpen, setIsSqlModalOpen] = useState<boolean>(false);
  const [isSupabaseConnected, setIsSupabaseConnected] = useState<boolean>(isSupabaseConfigured());

  // Check existing session
  useEffect(() => {
    const user = authService.getCurrentUser();
    if (user) {
      setCurrentUser(user);
    }
    setIsSupabaseConnected(isSupabaseConfigured());
  }, []);

  const handleLoginSuccess = (user: Omit<User, 'password_hash'>) => {
    setCurrentUser(user);
    setCurrentView('cms');
  };

  const handleLogout = () => {
    authService.logoutUser();
    setCurrentUser(null);
    setCurrentView('display');
  };

  const handleConfigUpdated = () => {
    setIsSupabaseConnected(isSupabaseConfigured());
  };

  return (
    <div className="relative w-full min-h-screen bg-neutral-950 text-neutral-100 font-sans">
      {/* Global Top Floating Navigation & Supabase Connection Bar */}
      <div className="fixed top-3 right-4 z-50 flex items-center gap-2 bg-neutral-900/95 backdrop-blur-md p-1.5 rounded-full border border-neutral-800 shadow-2xl">
        {/* Supabase Connection Status Pill (Always Visible Everywhere) */}
        <button
          onClick={() => setIsSupabaseModalOpen(true)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all border ${
            isSupabaseConnected
              ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/60 hover:bg-emerald-900/80'
              : 'bg-amber-950/80 text-amber-300 border-amber-700/60 hover:bg-amber-900/80'
          }`}
          title="Click to check or configure Supabase Cloud Database Connectivity"
          id="supabase-connection-status-pill"
        >
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              isSupabaseConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
            }`}
          />
          <Database className="w-3.5 h-3.5" />
          <span className="font-semibold">
            {isSupabaseConnected ? 'Supabase Connected' : 'Local Storage Mode'}
          </span>
        </button>

        {/* View Switcher: TV Display vs Owner CMS */}
        <div className="flex items-center bg-neutral-950/80 p-0.5 rounded-full border border-neutral-800/80">
          <button
            onClick={() => setCurrentView('display')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
              currentView === 'display'
                ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20'
                : 'text-neutral-400 hover:text-white'
            }`}
            title="Switch to Digital Signage TV View"
          >
            <Tv className="w-3.5 h-3.5" />
            <span>1280x720 Display</span>
          </button>

          <button
            onClick={() => setCurrentView('cms')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
              currentView === 'cms'
                ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20'
                : 'text-neutral-400 hover:text-white'
            }`}
            title="Switch to Owner CMS Dashboard"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Owner CMS</span>
          </button>
        </div>
      </div>

      {/* Main View Router */}
      {currentView === 'display' ? (
        <DisplayApp
          onOpenCMS={() => setCurrentView('cms')}
          onOpenSupabase={() => setIsSupabaseModalOpen(true)}
        />
      ) : currentUser ? (
        <Dashboard
          currentUser={currentUser}
          onLogout={handleLogout}
          onViewDisplay={() => setCurrentView('display')}
          onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
          onOpenSqlModal={() => setIsSqlModalOpen(true)}
        />
      ) : (
        <LoginPage
          onLoginSuccess={handleLoginSuccess}
          onBackToDisplay={() => setCurrentView('display')}
          onOpenSupabase={() => setIsSupabaseModalOpen(true)}
          onOpenSql={() => setIsSqlModalOpen(true)}
        />
      )}

      {/* Global Modals for instant access anywhere */}
      <SupabaseConfigModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
        onConfigUpdated={handleConfigUpdated}
      />

      <SqlSchemaModal
        isOpen={isSqlModalOpen}
        onClose={() => setIsSqlModalOpen(false)}
      />
    </div>
  );
}

