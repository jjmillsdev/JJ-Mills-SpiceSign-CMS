import React, { useState } from 'react';
import { X, Copy, Check, Database, Terminal, Shield, Sparkles } from 'lucide-react';
import { SUPABASE_SQL_SCHEMA } from '../../data/sqlSchema';

interface SqlSchemaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SqlSchemaModal: React.FC<SqlSchemaModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCHEMA);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-neutral-800 flex items-center justify-between bg-neutral-950/80">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">
                Supabase SQL Database Schema & Seed Script
              </h3>
              <p className="text-xs text-neutral-400">
                Full DDL definitions for products, price_history, shop_settings, users & RLS policies
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center gap-1.5 transition-colors shadow-lg"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied SQL!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy SQL</span>
                </>
              )}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Steps Box */}
        <div className="px-6 py-3 bg-amber-950/30 border-b border-amber-500/20 flex flex-wrap items-center gap-4 text-xs text-amber-200">
          <span className="font-bold uppercase tracking-wider text-amber-400">
            Quick 1-Minute Setup:
          </span>
          <span className="flex items-center gap-1">
            <strong>1.</strong> Open Supabase Console
          </span>
          <span>&rarr;</span>
          <span className="flex items-center gap-1">
            <strong>2.</strong> Go to <strong>SQL Editor</strong>
          </span>
          <span>&rarr;</span>
          <span className="flex items-center gap-1">
            <strong>3.</strong> Paste & Click <strong>"Run"</strong>
          </span>
        </div>

        {/* Code Content */}
        <div className="flex-1 overflow-y-auto p-5 bg-neutral-950 font-mono text-xs text-neutral-300">
          <pre className="whitespace-pre-wrap leading-relaxed select-all">
            {SUPABASE_SQL_SCHEMA}
          </pre>
        </div>
      </div>
    </div>
  );
};
