import React from 'react';
import { PRESETS } from '../lib/presets';
import { PlexusConfig } from '../types';
import { Sparkles } from 'lucide-react';

interface PresetsBarProps {
  currentPresetId: string | null;
  onSelectPreset: (presetId: string, config: Partial<PlexusConfig>) => void;
}

export const PresetsBar: React.FC<PresetsBarProps> = ({ currentPresetId, onSelectPreset }) => {
  return (
    <div
      id="presets-dock-bar"
      className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-slate-950/80 backdrop-blur-xl border border-slate-800/80 shadow-2xl shadow-black/40 overflow-x-auto max-w-full no-scrollbar"
    >
      <div className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-400 uppercase tracking-wider select-none shrink-0">
        <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
        <span className="hidden sm:inline">Presets</span>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        {PRESETS.map((preset) => {
          const isActive = currentPresetId === preset.id;
          return (
            <button
              key={preset.id}
              id={`preset-btn-${preset.id}`}
              onClick={() => onSelectPreset(preset.id, preset.config)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 shrink-0 ${
                isActive
                  ? 'bg-slate-800 text-white shadow-md shadow-black/40 ring-1 ring-emerald-500/50'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900/80'
              }`}
            >
              {/* Color swatch trio */}
              <div className="flex items-center -space-x-1 shrink-0">
                <span
                  className="w-2.5 h-2.5 rounded-full ring-1 ring-black/50"
                  style={{ backgroundColor: preset.previewColors[0] }}
                />
                <span
                  className="w-2.5 h-2.5 rounded-full ring-1 ring-black/50"
                  style={{ backgroundColor: preset.previewColors[1] }}
                />
                <span
                  className="w-2.5 h-2.5 rounded-full ring-1 ring-black/50"
                  style={{ backgroundColor: preset.previewColors[2] }}
                />
              </div>
              <span>{preset.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
