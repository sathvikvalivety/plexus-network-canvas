import React, { useState } from 'react';
import {
  Sliders,
  Palette,
  MousePointer,
  Sparkles,
  RotateCcw,
  Shuffle,
  Zap,
  ChevronDown,
  ChevronUp,
  Radio,
  Eye,
  Layers,
} from 'lucide-react';
import { PlexusConfig, InteractionMode, ClickMode, BoundaryMode, NodeShape } from '../types';
import { DEFAULT_CONFIG } from '../lib/presets';

interface ControlsPanelProps {
  config: PlexusConfig;
  onChange: (changes: Partial<PlexusConfig>) => void;
  onRandomize: () => void;
  onReset: () => void;
  onBurst: () => void;
  isOpen: boolean;
  onToggleOpen: () => void;
}

type TabType = 'physics' | 'visuals' | 'colors' | 'interaction';

export const ControlsPanel: React.FC<ControlsPanelProps> = ({
  config,
  onChange,
  onRandomize,
  onReset,
  onBurst,
  isOpen,
  onToggleOpen,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('physics');

  return (
    <div
      id="plexus-controls-panel"
      className="fixed top-20 right-4 sm:right-6 z-40 w-[calc(100vw-2rem)] sm:w-96 max-w-full rounded-2xl bg-slate-950/90 backdrop-blur-2xl border border-slate-800/90 shadow-2xl shadow-black/60 transition-all duration-300 overflow-hidden text-slate-200"
    >
      {/* Header Bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/80 bg-slate-900/40">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white tracking-wide">Network Studio</h2>
            <p className="text-[11px] text-slate-400">Fine-tune physics and visual rendering</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            id="burst-action-btn"
            onClick={onBurst}
            title="Trigger Central Shockwave"
            className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-slate-800 transition-colors"
          >
            <Zap className="w-4 h-4" />
          </button>
          <button
            id="randomize-velocities-btn"
            onClick={onRandomize}
            title="Randomize Velocities"
            className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-slate-800 transition-colors"
          >
            <Shuffle className="w-4 h-4" />
          </button>
          <button
            id="toggle-controls-panel-btn"
            onClick={onToggleOpen}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors ml-1"
          >
            {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Collapsible Content */}
      {isOpen && (
        <div>
          {/* Navigation Tabs */}
          <div className="grid grid-cols-4 border-b border-slate-800/80 bg-slate-950/60 p-1 gap-1 text-xs">
            <button
              id="tab-physics"
              onClick={() => setActiveTab('physics')}
              className={`flex flex-col items-center justify-center py-2 rounded-lg font-medium transition-all ${
                activeTab === 'physics'
                  ? 'bg-slate-800 text-emerald-400 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
              }`}
            >
              <Sliders className="w-3.5 h-3.5 mb-1" />
              <span>Physics</span>
            </button>
            <button
              id="tab-visuals"
              onClick={() => setActiveTab('visuals')}
              className={`flex flex-col items-center justify-center py-2 rounded-lg font-medium transition-all ${
                activeTab === 'visuals'
                  ? 'bg-slate-800 text-emerald-400 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
              }`}
            >
              <Eye className="w-3.5 h-3.5 mb-1" />
              <span>Visuals</span>
            </button>
            <button
              id="tab-colors"
              onClick={() => setActiveTab('colors')}
              className={`flex flex-col items-center justify-center py-2 rounded-lg font-medium transition-all ${
                activeTab === 'colors'
                  ? 'bg-slate-800 text-emerald-400 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
              }`}
            >
              <Palette className="w-3.5 h-3.5 mb-1" />
              <span>Colors</span>
            </button>
            <button
              id="tab-interaction"
              onClick={() => setActiveTab('interaction')}
              className={`flex flex-col items-center justify-center py-2 rounded-lg font-medium transition-all ${
                activeTab === 'interaction'
                  ? 'bg-slate-800 text-emerald-400 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
              }`}
            >
              <MousePointer className="w-3.5 h-3.5 mb-1" />
              <span>Interaction</span>
            </button>
          </div>

          {/* Tab Body */}
          <div className="p-4 max-h-[58vh] overflow-y-auto space-y-4 no-scrollbar">
            {/* PHYSICS TAB */}
            {activeTab === 'physics' && (
              <div className="space-y-4">
                {/* Node Count Slider */}
                <div>
                  <div className="flex justify-between items-center text-xs mb-1.5">
                    <span className="font-medium text-slate-300">Node Count</span>
                    <span className="font-mono text-emerald-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                      {config.dotCount}
                    </span>
                  </div>
                  <input
                    id="slider-node-count"
                    type="range"
                    min={20}
                    max={250}
                    step={5}
                    value={config.dotCount}
                    onChange={(e) => onChange({ dotCount: Number(e.target.value) })}
                    className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg appearance-none"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                    <span>20 (Minimal)</span>
                    <span>250 (Dense Web)</span>
                  </div>
                </div>

                {/* Connection Distance */}
                <div>
                  <div className="flex justify-between items-center text-xs mb-1.5">
                    <span className="font-medium text-slate-300">Connection Distance</span>
                    <span className="font-mono text-cyan-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                      {config.connectionDistance}px
                    </span>
                  </div>
                  <input
                    id="slider-connection-dist"
                    type="range"
                    min={60}
                    max={260}
                    step={5}
                    value={config.connectionDistance}
                    onChange={(e) => onChange({ connectionDistance: Number(e.target.value) })}
                    className="w-full accent-cyan-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg appearance-none"
                  />
                </div>

                {/* Speed Multiplier */}
                <div>
                  <div className="flex justify-between items-center text-xs mb-1.5">
                    <span className="font-medium text-slate-300">Velocity & Drift Speed</span>
                    <span className="font-mono text-amber-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                      {config.speed.toFixed(2)}x
                    </span>
                  </div>
                  <input
                    id="slider-speed"
                    type="range"
                    min={0.1}
                    max={3.0}
                    step={0.05}
                    value={config.speed}
                    onChange={(e) => onChange({ speed: Number(e.target.value) })}
                    className="w-full accent-amber-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg appearance-none"
                  />
                </div>

                {/* Active Hub Ratio */}
                <div>
                  <div className="flex justify-between items-center text-xs mb-1.5">
                    <span className="font-medium text-slate-300">Active Glowing Hubs</span>
                    <span className="font-mono text-emerald-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                      {Math.round(config.highlightRatio * 100)}%
                    </span>
                  </div>
                  <input
                    id="slider-highlight-ratio"
                    type="range"
                    min={0.02}
                    max={0.25}
                    step={0.01}
                    value={config.highlightRatio}
                    onChange={(e) => onChange({ highlightRatio: Number(e.target.value) })}
                    className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg appearance-none"
                  />
                </div>

                {/* Boundary Mode */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Boundary Behavior
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['bounce', 'wrap'] as BoundaryMode[]).map((mode) => (
                      <button
                        key={mode}
                        id={`btn-boundary-${mode}`}
                        onClick={() => onChange({ boundaryMode: mode })}
                        className={`py-1.5 px-3 rounded-lg text-xs font-medium capitalize border transition-all ${
                          config.boundaryMode === mode
                            ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400'
                            : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {mode === 'bounce' ? '🛡️ Elastic Bounce' : '🌀 Toroidal Wrap'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* VISUALS TAB */}
            {activeTab === 'visuals' && (
              <div className="space-y-4">
                {/* Node Shape */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Node Geometry
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(['circle', 'halo', 'diamond', 'cross'] as NodeShape[]).map((shape) => (
                      <button
                        key={shape}
                        id={`btn-shape-${shape}`}
                        onClick={() => onChange({ nodeShape: shape })}
                        className={`py-1.5 rounded-lg text-xs font-medium capitalize border transition-all ${
                          config.nodeShape === shape
                            ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400'
                            : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {shape}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Glow Intensity */}
                <div>
                  <div className="flex justify-between items-center text-xs mb-1.5">
                    <span className="font-medium text-slate-300">Glow Intensity (ShadowBlur)</span>
                    <span className="font-mono text-emerald-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                      {config.glowIntensity}px
                    </span>
                  </div>
                  <input
                    id="slider-glow-intensity"
                    type="range"
                    min={0}
                    max={40}
                    step={2}
                    value={config.glowIntensity}
                    onChange={(e) => onChange({ glowIntensity: Number(e.target.value) })}
                    className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg appearance-none"
                  />
                </div>

                {/* Dot Base Size */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="text-slate-300">Base Dot Size</span>
                      <span className="font-mono text-xs text-slate-400">{config.dotSize}px</span>
                    </div>
                    <input
                      id="slider-dot-size"
                      type="range"
                      min={0.8}
                      max={5.0}
                      step={0.2}
                      value={config.dotSize}
                      onChange={(e) => onChange({ dotSize: Number(e.target.value) })}
                      className="w-full accent-slate-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg appearance-none"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="text-slate-300">Active Node Size</span>
                      <span className="font-mono text-xs text-emerald-400">
                        {config.highlightedSize}px
                      </span>
                    </div>
                    <input
                      id="slider-highlight-size"
                      type="range"
                      min={2.0}
                      max={10.0}
                      step={0.5}
                      value={config.highlightedSize}
                      onChange={(e) => onChange({ highlightedSize: Number(e.target.value) })}
                      className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg appearance-none"
                    />
                  </div>
                </div>

                {/* Line Width & Alpha */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="text-slate-300">Line Width</span>
                      <span className="font-mono text-xs text-cyan-400">{config.lineWidth}px</span>
                    </div>
                    <input
                      id="slider-line-width"
                      type="range"
                      min={0.2}
                      max={2.5}
                      step={0.1}
                      value={config.lineWidth}
                      onChange={(e) => onChange({ lineWidth: Number(e.target.value) })}
                      className="w-full accent-cyan-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg appearance-none"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="text-slate-300">Line Opacity</span>
                      <span className="font-mono text-xs text-cyan-400">
                        {Math.round(config.lineAlphaMultiplier * 100)}%
                      </span>
                    </div>
                    <input
                      id="slider-line-alpha"
                      type="range"
                      min={0.2}
                      max={1.5}
                      step={0.05}
                      value={config.lineAlphaMultiplier}
                      onChange={(e) => onChange({ lineAlphaMultiplier: Number(e.target.value) })}
                      className="w-full accent-cyan-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg appearance-none"
                    />
                  </div>
                </div>

                {/* Pulse & Trails Toggles */}
                <div className="space-y-2 pt-2 border-t border-slate-800/80">
                  <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
                    <span>Harmonic Node Pulse</span>
                    <input
                      id="checkbox-enable-pulse"
                      type="checkbox"
                      checked={config.enablePulse}
                      onChange={(e) => onChange({ enablePulse: e.target.checked })}
                      className="rounded bg-slate-900 border-slate-700 text-emerald-500 focus:ring-0 w-4 h-4 cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
                    <span>Particle Trails (Phosphor Decay)</span>
                    <input
                      id="checkbox-particle-trails"
                      type="checkbox"
                      checked={config.particleTrails}
                      onChange={(e) => onChange({ particleTrails: e.target.checked })}
                      className="rounded bg-slate-900 border-slate-700 text-emerald-500 focus:ring-0 w-4 h-4 cursor-pointer"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* COLORS TAB */}
            {activeTab === 'colors' && (
              <div className="space-y-4">
                {/* Background Color */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Canvas Background
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      id="color-background"
                      type="color"
                      value={config.backgroundColor}
                      onChange={(e) => onChange({ backgroundColor: e.target.value })}
                      className="w-9 h-9 rounded-lg bg-transparent border border-slate-700 cursor-pointer p-0.5"
                    />
                    <input
                      type="text"
                      value={config.backgroundColor}
                      onChange={(e) => onChange({ backgroundColor: e.target.value })}
                      className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200"
                    />
                  </div>
                </div>

                {/* Highlight / Glow Color */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Active Node Glow Accent
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      id="color-highlight"
                      type="color"
                      value={config.highlightColor}
                      onChange={(e) => onChange({ highlightColor: e.target.value })}
                      className="w-9 h-9 rounded-lg bg-transparent border border-slate-700 cursor-pointer p-0.5"
                    />
                    <input
                      type="text"
                      value={config.highlightColor}
                      onChange={(e) => onChange({ highlightColor: e.target.value })}
                      className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-emerald-400 font-semibold"
                    />
                  </div>
                </div>

                {/* Quick Glow Color Swatches */}
                <div className="flex items-center gap-2">
                  {[
                    { name: 'Neon Green', color: '#00ff88' },
                    { name: 'Electric Cyan', color: '#00e5ff' },
                    { name: 'Solar Amber', color: '#ffb703' },
                    { name: 'Laser Rose', color: '#ff007f' },
                    { name: 'Amethyst', color: '#a855f7' },
                    { name: 'Pure White', color: '#ffffff' },
                  ].map((swatch) => (
                    <button
                      key={swatch.color}
                      id={`swatch-${swatch.color.replace('#', '')}`}
                      onClick={() => onChange({ highlightColor: swatch.color })}
                      title={swatch.name}
                      style={{ backgroundColor: swatch.color }}
                      className="w-6 h-6 rounded-full ring-2 ring-slate-800 hover:scale-110 transition-transform shadow-md"
                    />
                  ))}
                </div>

                {/* Line Base Color RGB */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Line Connection Color (R, G, B)
                  </label>
                  <input
                    id="input-line-color"
                    type="text"
                    value={config.lineColor}
                    onChange={(e) => onChange({ lineColor: e.target.value })}
                    placeholder="e.g. 70, 120, 180"
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    Comma-separated RGB values allow dynamic distance opacity blending.
                  </p>
                </div>

                {/* Dot Base Color */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Base Dot Color
                  </label>
                  <input
                    id="input-dot-color"
                    type="text"
                    value={config.dotColor}
                    onChange={(e) => onChange({ dotColor: e.target.value })}
                    placeholder="rgba(160, 180, 210, 0.65)"
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200"
                  />
                </div>
              </div>
            )}

            {/* INTERACTION TAB */}
            {activeTab === 'interaction' && (
              <div className="space-y-4">
                {/* Mouse Interaction Mode */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Cursor Interaction Mode
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'connect', label: '🔗 Connect Web', desc: 'Cursor acts as node' },
                        { id: 'repel', label: '🧲 Repel Dots', desc: 'Push nodes away' },
                        { id: 'attract', label: '🎯 Attract Field', desc: 'Pull nodes closer' },
                        { id: 'blast', label: '💥 Kinetic Blast', desc: 'Explosive displacement' },
                      ] as { id: InteractionMode; label: string; desc: string }[]
                    ).map((mode) => (
                      <button
                        key={mode.id}
                        id={`btn-mode-${mode.id}`}
                        onClick={() => onChange({ mouseInteraction: mode.id })}
                        className={`p-2 rounded-xl text-left border transition-all ${
                          config.mouseInteraction === mode.id
                            ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-300 shadow-sm'
                            : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <div className="text-xs font-medium">{mode.label}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5">{mode.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mouse Influence Radius */}
                <div>
                  <div className="flex justify-between items-center text-xs mb-1.5">
                    <span className="font-medium text-slate-300">Cursor Field Radius</span>
                    <span className="font-mono text-cyan-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                      {config.mouseRadius}px
                    </span>
                  </div>
                  <input
                    id="slider-mouse-radius"
                    type="range"
                    min={60}
                    max={300}
                    step={10}
                    value={config.mouseRadius}
                    onChange={(e) => onChange({ mouseRadius: Number(e.target.value) })}
                    className="w-full accent-cyan-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg appearance-none"
                  />
                </div>

                {/* Click Action */}
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Canvas Click Action
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'shockwave', label: '🌊 Shockwave Ripple' },
                        { id: 'spawn', label: '✨ Spawn 4 Nodes' },
                        { id: 'disperse', label: '💨 Disperse Blast' },
                        { id: 'toggleHighlight', label: '💡 Toggle Glowing Hub' },
                      ] as { id: ClickMode; label: string }[]
                    ).map((mode) => (
                      <button
                        key={mode.id}
                        id={`btn-click-${mode.id}`}
                        onClick={() => onChange({ clickMode: mode.id })}
                        className={`py-2 px-2.5 rounded-lg text-left text-xs font-medium border transition-all ${
                          config.clickMode === mode.id
                            ? 'bg-cyan-500/10 border-cyan-500/50 text-cyan-300'
                            : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer Reset & Actions */}
          <div className="p-3 border-t border-slate-800/80 bg-slate-950 flex items-center justify-between text-xs">
            <button
              id="reset-config-btn"
              onClick={onReset}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>

            <button
              id="central-burst-btn"
              onClick={onBurst}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold shadow-lg shadow-emerald-500/20 transition-colors"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>Shockwave</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
