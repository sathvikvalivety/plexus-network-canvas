import React from 'react';
import { X, Keyboard, MousePointer, HelpCircle, Zap } from 'lucide-react';

interface HelpShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpShortcutsModal: React.FC<HelpShortcutsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const shortcuts = [
    { key: 'Space', desc: 'Pause or resume animation loop' },
    { key: 'R', desc: 'Randomize particle velocities & trajectory' },
    { key: 'C', desc: 'Clear and re-initialize network points' },
    { key: 'B', desc: 'Trigger energetic central shockwave' },
    { key: 'H', desc: 'Toggle UI visibility (immersive view)' },
    { key: 'F', desc: 'Toggle fullscreen canvas' },
  ];

  const interactions = [
    { title: 'Hover Interaction', desc: 'Move your cursor over the canvas to connect nearby nodes or repel/attract them.' },
    { title: 'Click on Canvas', desc: 'Triggers shockwaves, spawns extra particles, or toggles active glowing beacons.' },
    { title: 'Touch on Mobile', desc: 'Touch and drag across the screen to create interactive connecting web anchors.' },
  ];

  return (
    <div
      id="help-shortcuts-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-lg rounded-2xl bg-slate-950 border border-slate-800 shadow-2xl shadow-black/80 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Keyboard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">Shortcuts & Controls</h3>
              <p className="text-xs text-slate-400">Interactive controls for the Plexus canvas</p>
            </div>
          </div>

          <button
            id="close-help-modal-btn"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 text-sm text-slate-300">
          <div>
            <h4 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Keyboard className="w-3.5 h-3.5" /> Keyboard Shortcuts
            </h4>
            <div className="grid grid-cols-1 gap-2">
              {shortcuts.map((s) => (
                <div
                  key={s.key}
                  className="flex items-center justify-between p-2 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs"
                >
                  <span className="text-slate-300">{s.desc}</span>
                  <kbd className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-emerald-400 font-mono font-bold text-[11px] shadow-sm">
                    {s.key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <MousePointer className="w-3.5 h-3.5" /> Mouse & Touch Gestures
            </h4>
            <div className="space-y-2">
              {interactions.map((it, idx) => (
                <div key={idx} className="p-2.5 rounded-xl bg-slate-900/40 border border-slate-800/60 text-xs">
                  <div className="font-medium text-slate-200">{it.title}</div>
                  <div className="text-slate-400 mt-0.5">{it.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-900/30 text-right">
          <button
            id="help-modal-ok-btn"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium transition-colors"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
