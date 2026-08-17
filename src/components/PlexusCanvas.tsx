import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import { PlexusEngine } from '../lib/plexusEngine';
import { PlexusConfig, PlexusStats } from '../types';

export interface PlexusCanvasHandle {
  burst: () => void;
  randomize: () => void;
  clear: () => void;
  togglePlay: () => void;
  getIsRunning: () => boolean;
  exportImage: (scale?: number) => string;
}

interface PlexusCanvasProps {
  config: PlexusConfig;
  onStatsUpdate?: (stats: PlexusStats) => void;
}

export const PlexusCanvas = forwardRef<PlexusCanvasHandle, PlexusCanvasProps>(
  ({ config, onStatsUpdate }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const engineRef = useRef<PlexusEngine | null>(null);

    // Initialize Engine
    useEffect(() => {
      if (!canvasRef.current) return;

      const engine = new PlexusEngine(canvasRef.current, config, onStatsUpdate);
      engineRef.current = engine;
      engine.animate();

      const handleResize = () => {
        engine.handleResize();
      };

      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        engine.destroy();
      };
    }, []);

    // Sync config changes smoothly
    useEffect(() => {
      if (engineRef.current) {
        engineRef.current.setConfig(config);
      }
    }, [config]);

    // Expose control methods
    useImperativeHandle(ref, () => ({
      burst: () => {
        engineRef.current?.burstAtCenter();
      },
      randomize: () => {
        engineRef.current?.randomizeVelocities();
      },
      clear: () => {
        engineRef.current?.clearAndRespawn();
      },
      togglePlay: () => {
        engineRef.current?.togglePlayPause();
      },
      getIsRunning: () => {
        return engineRef.current ? engineRef.current.getIsRunning() : true;
      },
      exportImage: (scale = 2) => {
        return engineRef.current?.exportImage(scale) || '';
      },
    }));

    // Mouse & Touch Event Handlers
    const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
      engineRef.current?.handleMouseMove(e.clientX, e.clientY);
    };

    const handleMouseLeave = () => {
      engineRef.current?.handleMouseLeave();
    };

    const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
      engineRef.current?.handleClick(e.clientX, e.clientY);
    };

    const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        engineRef.current?.handleMouseMove(touch.clientX, touch.clientY);
      }
    };

    const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        engineRef.current?.handleMouseMove(touch.clientX, touch.clientY);
      }
    };

    const handleTouchEnd = (e: React.TouchEvent<HTMLCanvasElement>) => {
      if (e.changedTouches.length > 0) {
        const touch = e.changedTouches[0];
        engineRef.current?.handleClick(touch.clientX, touch.clientY);
      }
      engineRef.current?.handleMouseLeave();
    };

    return (
      <canvas
        id="plexus-canvas"
        ref={canvasRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="fixed inset-0 w-full h-full cursor-crosshair select-none touch-none"
        style={{
          backgroundColor: config.backgroundColor,
        }}
      />
    );
  }
);

PlexusCanvas.displayName = 'PlexusCanvas';
