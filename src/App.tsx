import React, { useState, useRef, useEffect, useCallback } from 'react';
import { PlexusCanvas, PlexusCanvasHandle } from './components/PlexusCanvas';
import { HeaderNav } from './components/HeaderNav';
import { ControlsPanel } from './components/ControlsPanel';
import { PresetsBar } from './components/PresetsBar';
import { ExportCodeModal } from './components/ExportCodeModal';
import { HelpShortcutsModal } from './components/HelpShortcutsModal';
import { DEFAULT_CONFIG, PRESETS } from './lib/presets';
import { PlexusConfig, PlexusStats } from './types';
import { Eye, Sparkles } from 'lucide-react';

export default function App() {
  const [config, setConfig] = useState<PlexusConfig>(DEFAULT_CONFIG);
  const [currentPresetId, setCurrentPresetId] = useState<string | null>('cyber-matrix');
  const [stats, setStats] = useState<PlexusStats | null>(null);
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [uiVisible, setUiVisible] = useState<boolean>(true);
  const [controlsOpen, setControlsOpen] = useState<boolean>(true);
  const [exportModalOpen, setExportModalOpen] = useState<boolean>(false);
  const [helpModalOpen, setHelpModalOpen] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const canvasRef = useRef<PlexusCanvasHandle>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  // Update Config
  const handleConfigChange = (changes: Partial<PlexusConfig>) => {
    setConfig((prev) => ({ ...prev, ...changes }));
    setCurrentPresetId(null); // Custom config
  };

  // Select Preset
  const handleSelectPreset = (presetId: string, presetConfig: Partial<PlexusConfig>) => {
    setConfig((prev) => ({ ...prev, ...presetConfig }));
    setCurrentPresetId(presetId);
    showToast(`Loaded ${PRESETS.find((p) => p.id === presetId)?.name || 'Preset'}`);
  };

  // Actions
  const handleTogglePlay = () => {
    canvasRef.current?.togglePlay();
    const running = canvasRef.current?.getIsRunning() ?? true;
    setIsRunning(running);
    showToast(running ? 'Animation Resumed' : 'Animation Paused');
  };

  const handleBurst = () => {
    canvasRef.current?.burst();
    showToast('Shockwave Triggered');
  };

  const handleRandomize = () => {
    canvasRef.current?.randomize();
    showToast('Velocities Randomized');
  };

  const handleReset = () => {
    setConfig(DEFAULT_CONFIG);
    setCurrentPresetId(null);
    canvasRef.current?.clear();
    showToast('Reset to Default Settings');
  };

  const handleExportImage = () => {
    const dataUrl = canvasRef.current?.exportImage(2);
    if (!dataUrl) return;

    const link = document.createElement('a');
    link.download = `plexus-network-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
    showToast('High-Res Wallpaper Captured (PNG)');
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Avoid shortcuts if typing in an input
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === 'r' || e.key === 'R') {
        handleRandomize();
      } else if (e.key === 'c' || e.key === 'C') {
        canvasRef.current?.clear();
        showToast('Network Re-initialized');
      } else if (e.key === 'b' || e.key === 'B') {
        handleBurst();
      } else if (e.key === 'h' || e.key === 'H') {
        setUiVisible((prev) => {
          const next = !prev;
          if (!next) {
            showToast('Immersive Mode. Press "H" to reveal UI.');
          }
          return next;
        });
      } else if (e.key === 'f' || e.key === 'F') {
        handleToggleFullscreen();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleTogglePlay, showToast]);

  return (
    <main className="relative w-screen h-screen overflow-hidden select-none bg-slate-950 font-sans">
      {/* 1. High Performance Canvas Engine */}
      <PlexusCanvas ref={canvasRef} config={config} onStatsUpdate={setStats} />

      {/* 2. Floating UI Layer */}
      {uiVisible ? (
        <>
          {/* Top Bar Header */}
          <HeaderNav
            isRunning={isRunning}
            onTogglePlay={handleTogglePlay}
            onExportImage={handleExportImage}
            onOpenExportCode={() => setExportModalOpen(true)}
            onOpenHelp={() => setHelpModalOpen(true)}
            isFullscreen={isFullscreen}
            onToggleFullscreen={handleToggleFullscreen}
            onToggleUiVisibility={() => {
              setUiVisible(false);
              showToast('Immersive Mode. Press "H" to reveal UI.');
            }}
            stats={stats}
          />

          {/* Right Floating Controls Panel */}
          <ControlsPanel
            config={config}
            onChange={handleConfigChange}
            onRandomize={handleRandomize}
            onReset={handleReset}
            onBurst={handleBurst}
            isOpen={controlsOpen}
            onToggleOpen={() => setControlsOpen(!controlsOpen)}
          />

          {/* Bottom Presets Bar */}
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 max-w-[92vw]">
            <PresetsBar
              currentPresetId={currentPresetId}
              onSelectPreset={handleSelectPreset}
            />
          </div>

          {/* Bottom Left Quick Tip */}
          <div className="fixed bottom-6 left-6 z-30 hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/60 backdrop-blur-md border border-slate-800/60 text-[11px] text-slate-400 select-none">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
            <span>Click to trigger shockwaves • Move mouse to connect nodes</span>
          </div>
        </>
      ) : (
        /* Immersive Mode Restore Pill */
        <div className="fixed top-4 right-4 z-50 animate-in fade-in duration-300">
          <button
            id="restore-ui-pill-btn"
            onClick={() => setUiVisible(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-slate-950/80 backdrop-blur-xl border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-900 shadow-xl shadow-black/50 transition-all"
          >
            <Eye className="w-3.5 h-3.5 text-emerald-400" />
            <span>Show UI (H)</span>
          </button>
        </div>
      )}

      {/* 3. Toast Notifications */}
      {toastMessage && (
        <div
          id="plexus-toast"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-slate-900/90 backdrop-blur-md border border-emerald-500/40 text-xs font-medium text-emerald-300 shadow-2xl shadow-black/60 animate-in fade-in slide-in-from-top-2 duration-200"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* 4. Modals */}
      <ExportCodeModal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        config={config}
      />

      <HelpShortcutsModal
        isOpen={helpModalOpen}
        onClose={() => setHelpModalOpen(false)}
      />
    </main>
  );
}
