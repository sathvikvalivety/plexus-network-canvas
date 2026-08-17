import React, { useState } from 'react';
import { X, Copy, Check, Download, Code, FileCode, Sparkles } from 'lucide-react';
import { PlexusConfig } from '../types';
import { generateVanillaTsCode, generateReactComponentCode } from '../lib/codeGenerator';

interface ExportCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: PlexusConfig;
}

export const ExportCodeModal: React.FC<ExportCodeModalProps> = ({ isOpen, onClose, config }) => {
  const [activeTab, setActiveTab] = useState<'typescript' | 'react'>('typescript');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const code = activeTab === 'typescript'
    ? generateVanillaTsCode(config)
    : generateReactComponentCode(config);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const filename = activeTab === 'typescript' ? 'plexus.ts' : 'PlexusBackground.tsx';
    const blob = new Blob([code], { type: 'text/typescript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      id="export-code-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-3xl rounded-2xl bg-slate-950 border border-slate-800 shadow-2xl shadow-black/80 overflow-hidden flex flex-col max-h-[85vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <Code className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">Export Plexus Network Code</h3>
              <p className="text-xs text-slate-400">
                Self-contained, production-ready implementation customized with your parameters
              </p>
            </div>
          </div>

          <button
            id="close-export-modal-btn"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-slate-800/80 bg-slate-950">
          <div className="flex items-center gap-2">
            <button
              id="export-tab-ts"
              onClick={() => setActiveTab('typescript')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'typescript'
                  ? 'bg-slate-800 text-emerald-400 shadow-sm border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileCode className="w-4 h-4" />
              <span>TypeScript Engine (plexus.ts)</span>
            </button>

            <button
              id="export-tab-react"
              onClick={() => setActiveTab('react')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'react'
                  ? 'bg-slate-800 text-emerald-400 shadow-sm border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>React Component</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="download-code-btn"
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 text-xs font-medium transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download File</span>
            </button>

            <button
              id="copy-code-btn"
              onClick={handleCopy}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                copied
                  ? 'bg-emerald-500 text-slate-950 font-bold'
                  : 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/40'
              }`}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied to Clipboard!' : 'Copy Code'}</span>
            </button>
          </div>
        </div>

        {/* Code Viewer */}
        <div className="flex-1 p-6 overflow-y-auto bg-slate-950/80 font-mono text-xs text-slate-300 leading-relaxed no-scrollbar select-text">
          <pre className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 overflow-x-auto whitespace-pre">
            <code>{code}</code>
          </pre>
        </div>

        {/* Footer info */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-900/30 text-[11px] text-slate-400 flex items-center justify-between">
          <span>Zero external dependencies needed • Standard HTML5 Canvas 2D Context</span>
          <span className="font-mono text-emerald-400">100% Client-Side Render</span>
        </div>
      </div>
    </div>
  );
};
