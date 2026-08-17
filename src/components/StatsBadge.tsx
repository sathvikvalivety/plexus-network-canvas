import React from 'react';
import { Activity, Network, Zap, Maximize2 } from 'lucide-react';
import { PlexusStats } from '../types';

interface StatsBadgeProps {
  stats: PlexusStats | null;
  isRunning: boolean;
}

export const StatsBadge: React.FC<StatsBadgeProps> = ({ stats, isRunning }) => {
  if (!stats) return null;

  const fpsColor =
    stats.fps >= 55 ? 'text-emerald-400' : stats.fps >= 30 ? 'text-amber-400' : 'text-rose-400';

  return (
    <div
      id="stats-telemetry-badge"
      className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-slate-900/80 backdrop-blur-md border border-slate-800/80 text-xs text-slate-300 shadow-lg shadow-black/30 select-none"
    >
      <div className="flex items-center gap-1.5 font-mono">
        <span
          className={`w-2 h-2 rounded-full ${
            isRunning ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
          }`}
        />
        <span className={`font-semibold ${fpsColor}`}>{stats.fps}</span>
        <span className="text-slate-500">FPS</span>
      </div>

      <div className="w-px h-3 bg-slate-700/60" />

      <div className="flex items-center gap-1">
        <Network className="w-3.5 h-3.5 text-cyan-400" />
        <span className="font-mono font-medium text-slate-200">{stats.nodeCount}</span>
        <span className="text-slate-500">nodes</span>
        <span className="text-emerald-400 font-mono text-[10px]">({stats.highlightedCount} active)</span>
      </div>

      <div className="w-px h-3 bg-slate-700/60 hidden sm:block" />

      <div className="hidden sm:flex items-center gap-1">
        <Zap className="w-3.5 h-3.5 text-amber-400" />
        <span className="font-mono font-medium text-slate-200">{stats.connectionCount}</span>
        <span className="text-slate-500">links</span>
      </div>

      <div className="w-px h-3 bg-slate-700/60 hidden md:block" />

      <div className="hidden md:flex items-center gap-1 text-slate-400 font-mono text-[11px]">
        <Maximize2 className="w-3 h-3 text-slate-500" />
        <span>{stats.canvasWidth}×{stats.canvasHeight}</span>
      </div>
    </div>
  );
};
