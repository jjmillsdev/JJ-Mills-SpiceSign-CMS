import React, { useState, useEffect } from 'react';
import {
  X,
  Key,
  Link2,
  Check,
  RefreshCw,
  AlertCircle,
  Database,
  ShieldCheck,
  Activity,
  CheckCircle2,
  XCircle,
  Server,
  Zap,
} from 'lucide-react';
import {
  getSavedSupabaseConfig,
  saveSupabaseConfig,
  clearSupabaseConfig,
  isSupabaseConfigured,
  testSupabaseConnectivity,
  SupabaseHealthCheckResult,
} from '../../services/supabaseClient';

interface SupabaseConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigUpdated: () => void;
}

export const SupabaseConfigModal: React.FC<SupabaseConfigModalProps> = ({
  isOpen,
  onClose,
  onConfigUpdated,
}) => {
  const [url, setUrl] = useState<string>('');
  const [anonKey, setAnonKey] = useState<string>('');
  const [isConfigured, setIsConfigured] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Diagnostic states
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [diagnosticResult, setDiagnosticResult] = useState<SupabaseHealthCheckResult | null>(null);

  useEffect(() => {
    if (isOpen) {
      const current = getSavedSupabaseConfig();
      setUrl(current.url);
      setAnonKey(current.anonKey);
      setIsConfigured(isSupabaseConfigured());
      setSaveSuccess(false);

      if (current.url && current.anonKey) {
        runConnectivityTest(current.url, current.anonKey);
      } else {
        setDiagnosticResult(null);
      }
    }
  }, [isOpen]);

  const runConnectivityTest = async (testUrl: string, testKey: string) => {
    setIsTesting(true);
    try {
      const result = await testSupabaseConnectivity(testUrl, testKey);
      setDiagnosticResult(result);
    } catch (err: any) {
      setDiagnosticResult({
        isConfigured: true,
        status: 'error',
        message: `Connectivity test error: ${err?.message || 'Unknown network failure'}`,
        tables: { products: false, shop_settings: false, price_history: false, storageBucket: false },
      });
    } finally {
      setIsTesting(false);
    }
  };

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (url && anonKey) {
      saveSupabaseConfig(url.trim(), anonKey.trim());
      setIsConfigured(true);
      setSaveSuccess(true);
      await runConnectivityTest(url.trim(), anonKey.trim());
      onConfigUpdated();
      setTimeout(() => {
        setSaveSuccess(false);
      }, 2500);
    }
  };

  const handleReset = () => {
    clearSupabaseConfig();
    setUrl('');
    setAnonKey('');
    setIsConfigured(false);
    setDiagnosticResult(null);
    onConfigUpdated();
  };

  const handleManualTest = () => {
    if (url.trim() && anonKey.trim()) {
      runConnectivityTest(url.trim(), anonKey.trim());
    } else {
      setDiagnosticResult({
        isConfigured: false,
        status: 'not_configured',
        message: 'Please provide both Project URL and Anon Key to test connectivity.',
        tables: { products: false, shop_settings: false, price_history: false, storageBucket: false },
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl max-w-xl w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-neutral-800 mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Supabase Cloud Connectivity</h3>
              <p className="text-xs text-neutral-400">PostgreSQL Database & Real-time Synchronization</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {saveSuccess && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-950/70 border border-emerald-800/60 text-emerald-200 text-xs flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Supabase credentials saved successfully!</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Supabase Project URL
            </label>
            <div className="relative">
              <Link2 className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://xyzcompany.supabase.co"
                className="w-full pl-9 pr-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-xs font-mono focus:outline-none focus:border-amber-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-300 mb-1">
              Supabase Anon / Public Key
            </label>
            <div className="relative">
              <Key className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={anonKey}
                onChange={(e) => setAnonKey(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsIn..."
                className="w-full pl-9 pr-3.5 py-2.5 bg-neutral-950 border border-neutral-800 rounded-xl text-white text-xs font-mono focus:outline-none focus:border-amber-500"
                required
              />
            </div>
            <p className="text-[11px] text-neutral-400 mt-1">
              Located in your Supabase Project Settings &rarr; API &rarr; Project API keys.
            </p>
          </div>

          {/* Live Diagnostic Status Box */}
          <div className="p-4 bg-neutral-950 rounded-xl border border-neutral-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-neutral-200">
                <Activity className="w-4 h-4 text-amber-400" />
                <span>Connection Health & Diagnostic Probe</span>
              </div>
              <button
                type="button"
                onClick={handleManualTest}
                disabled={isTesting}
                className="px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-3 h-3 ${isTesting ? 'animate-spin text-amber-400' : ''}`} />
                <span>{isTesting ? 'Testing...' : 'Test Connection'}</span>
              </button>
            </div>

            {diagnosticResult ? (
              <div className="space-y-2 text-xs">
                {/* Result Message Pill */}
                <div
                  className={`p-2.5 rounded-lg border flex items-start gap-2 ${
                    diagnosticResult.status === 'connected'
                      ? 'bg-emerald-950/60 border-emerald-800/60 text-emerald-200'
                      : diagnosticResult.status === 'tables_missing'
                      ? 'bg-amber-950/60 border-amber-800/60 text-amber-200'
                      : diagnosticResult.status === 'not_configured'
                      ? 'bg-neutral-900 border-neutral-700 text-neutral-300'
                      : 'bg-rose-950/60 border-rose-800/60 text-rose-200'
                  }`}
                >
                  {diagnosticResult.status === 'connected' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : diagnosticResult.status === 'tables_missing' ? (
                    <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  ) : diagnosticResult.status === 'not_configured' ? (
                    <Server className="w-4 h-4 text-neutral-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-semibold">{diagnosticResult.message}</p>
                    {diagnosticResult.latencyMs !== undefined && (
                      <p className="text-[11px] opacity-80 mt-0.5 flex items-center gap-1">
                        <Zap className="w-3 h-3 text-amber-400" />
                        <span>Roundtrip latency: {diagnosticResult.latencyMs}ms</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Table Probes */}
                {diagnosticResult.isConfigured && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                    <div className="p-2 rounded-lg bg-neutral-900 border border-neutral-800 flex items-center justify-between text-[11px]">
                      <span className="text-neutral-400">products</span>
                      {diagnosticResult.tables.products ? (
                        <span className="text-emerald-400 font-bold flex items-center gap-0.5">
                          <Check className="w-3 h-3" /> Ready
                        </span>
                      ) : (
                        <span className="text-neutral-500 font-mono">Missing</span>
                      )}
                    </div>

                    <div className="p-2 rounded-lg bg-neutral-900 border border-neutral-800 flex items-center justify-between text-[11px]">
                      <span className="text-neutral-400">shop_settings</span>
                      {diagnosticResult.tables.shop_settings ? (
                        <span className="text-emerald-400 font-bold flex items-center gap-0.5">
                          <Check className="w-3 h-3" /> Ready
                        </span>
                      ) : (
                        <span className="text-neutral-500 font-mono">Missing</span>
                      )}
                    </div>

                    <div className="p-2 rounded-lg bg-neutral-900 border border-neutral-800 flex items-center justify-between text-[11px]">
                      <span className="text-neutral-400">price_history</span>
                      {diagnosticResult.tables.price_history ? (
                        <span className="text-emerald-400 font-bold flex items-center gap-0.5">
                          <Check className="w-3 h-3" /> Ready
                        </span>
                      ) : (
                        <span className="text-neutral-500 font-mono">Missing</span>
                      )}
                    </div>

                    <div className="p-2 rounded-lg bg-neutral-900 border border-neutral-800 flex items-center justify-between text-[11px]">
                      <span className="text-neutral-400">storage</span>
                      {diagnosticResult.tables.storageBucket ? (
                        <span className="text-emerald-400 font-bold flex items-center gap-0.5">
                          <Check className="w-3 h-3" /> Ready
                        </span>
                      ) : (
                        <span className="text-neutral-500 font-mono">Public</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-[11px] text-neutral-400 flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isConfigured ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                  }`}
                />
                <span>
                  Status:{' '}
                  <strong className={isConfigured ? 'text-emerald-400' : 'text-amber-400'}>
                    {isConfigured ? 'Supabase Configured' : 'Offline / LocalStorage Fallback Active'}
                  </strong>
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-neutral-800">
            {isConfigured ? (
              <button
                type="button"
                onClick={handleReset}
                className="text-xs text-rose-400 hover:text-rose-300 font-medium"
              >
                Disconnect & Use Local Mode
              </button>
            ) : (
              <span className="text-[11px] text-neutral-500">Free Tier Supabase Compatible</span>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-2 text-xs font-semibold text-neutral-400 hover:text-white"
              >
                Close
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-neutral-950 font-bold text-xs rounded-xl shadow-lg transition-all"
              >
                Save & Connect
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

