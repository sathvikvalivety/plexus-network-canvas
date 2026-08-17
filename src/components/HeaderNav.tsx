import React from 'react';
import {
  Network,
  Play,
  Pause,
  Camera,
  Code2,
  HelpCircle,
  Maximize,
  Minimize,
  EyeOff,
  Sparkles,
} from 'lucide-react';
import { StatsBadge } from './StatsBadge';
import { PlexusStats } from '../types';

interface HeaderNavProps {
  isRunning: boolean;
  onTogglePlay: () => void;
  onExportImage: () => void;
  onOpenExportCode: () => void;
  onOpenHelp: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onToggleUiVisibility: () => void;
  stats: PlexusStats | null;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  isRunning,
  onTogglePlay,
  onExportImage,
  onOpenExportCode,
  onOpenHelp,
  isFullscreen,
  onToggleFullscreen,
  onToggleUiVisibility,
  stats,
}) => {
  return (
    <header
      id="plexus-top-navbar"
      className="fixed top-4 left-4 right-4 z-40 flex items-center justify-between pointer-events-none"
    >
      {/* Brand & Stats */}
      <div className="flex items-center gap-3 pointer-events-auto">
        <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-slate-950/80 backdrop-blur-xl border border-slate-800/80 shadow-2xl shadow-black/50 text-white select-none">
          <div className="w-6 h-6 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <Network className="w-3.5 h-3.5" />
          </div>
          <div>
            <h1 className="text-xs font-bold tracking-wider text-slate-100 flex items-center gap-1.5 uppercase">
              Plexus Network
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            </h1>
          </div>
        </div>

        {/* Telemetry badge */}
        <StatsBadge stats={stats} isRunning={isRunning} />
      </div>

      {/* Action Toolbar */}
      <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-slate-950/80 backdrop-blur-xl border border-slate-800/80 shadow-2xl shadow-black/50 pointer-events-auto">
        {/* Play/Pause */}
        <button
          id="play-pause-nav-btn"
          onClick={onTogglePlay}
          title={isRunning ? 'Pause (Space)' : 'Resume (Space)'}
          className={`p-2 rounded-xl transition-all ${
            isRunning
              ? 'text-slate-300 hover:text-white hover:bg-slate-800'
              : 'bg-emerald-500 text-slate-950 font-bold hover:bg-emerald-400'
          }`}
        >
          {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
        </button>

        {/* Snapshot PNG */}
        <button
          id="snapshot-png-btn"
          onClick={onExportImage}
          title="Capture High-Res PNG Wallpaper"
          className="p-2 rounded-xl text-slate-300 hover:text-cyan-400 hover:bg-slate-800 transition-colors"
        >
          <Camera className="w-4 h-4" />
        </button>

        {/* Export Code */}
        <button
          id="export-code-nav-btn"
          onClick={onOpenExportCode}
          title="Export TypeScript & React Code"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 text-slate-200 hover:text-emerald-400 hover:border-emerald-500/40 text-xs font-semibold transition-all"
        >
          <Code2 className="w-4 h-4 text-emerald-400" />
          <span className="hidden sm:inline">Export Code</span>
        </button>

        {/* Help & Shortcuts */}
        <button
          id="help-shortcuts-btn"
          onClick={onOpenHelp}
          title="Shortcuts & Gestures (H)"
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        {/* Fullscreen */}
        <button
          id="fullscreen-toggle-btn"
          onClick={onToggleFullscreen}
          title="Toggle Fullscreen (F)"
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors hidden sm:block"
        >
          {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
        </button>

        {/* Hide UI (Immersive View) */}
        <button
          id="hide-ui-btn"
          onClick={onToggleUiVisibility}
          title="Immersive Mode (Press H to restore)"
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <EyeOff className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
