import { PlexusConfig } from '../types';

export function generateVanillaTsCode(config: PlexusConfig): string {
  return `/**
 * Plexus Network Canvas Animation
 * High-performance connecting dots network with glowing nodes and mouse interaction
 * Generated with custom parameters from Plexus Network Studio
 */

export interface PlexusConfig {
  backgroundColor: string;
  dotColor: string;
  lineColor: string;
  highlightColor: string;
  dotCount: number;
  connectionDistance: number;
  speed: number;
  dotSize: number;
  highlightedSize: number;
  highlightRatio: number;
  lineWidth: number;
  glowIntensity: number;
  lineAlphaMultiplier: number;
  enablePulse: boolean;
  pulseSpeed: number;
  boundaryMode: 'bounce' | 'wrap';
}

class Point {
  x: number;
  y: number;
  vx: number;
  vy: number;
  isHighlighted: boolean;
  pulsePhase: number;

  constructor(width: number, height: number, speed: number, isHighlighted: boolean) {
    this.x = Math.random() * width;
    this.y = Math.random() * height;
    const angle = Math.random() * Math.PI * 2;
    const s = (0.4 + Math.random() * 0.6) * speed;
    this.vx = Math.cos(angle) * s;
    this.vy = Math.sin(angle) * s;
    this.isHighlighted = isHighlighted;
    this.pulsePhase = Math.random() * Math.PI * 2;
  }

  update(width: number, height: number, boundaryMode: 'bounce' | 'wrap') {
    this.pulsePhase += 0.04;
    this.x += this.vx;
    this.y += this.vy;

    if (boundaryMode === 'bounce') {
      if (this.x <= 0 || this.x >= width) this.vx *= -1;
      if (this.y <= 0 || this.y >= height) this.vy *= -1;
    } else {
      if (this.x < -10) this.x = width + 10;
      if (this.x > width + 10) this.x = -10;
      if (this.y < -10) this.y = height + 10;
      if (this.y > height + 10) this.y = -10;
    }
  }

  draw(ctx: CanvasRenderingContext2D, config: PlexusConfig, time: number) {
    ctx.save();
    ctx.beginPath();
    
    let size = this.isHighlighted ? config.highlightedSize : config.dotSize;
    if (config.enablePulse && this.isHighlighted) {
      const pulse = Math.sin(this.pulsePhase * config.pulseSpeed + time);
      size = size * (0.85 + 0.25 * pulse);
    }
    
    ctx.arc(this.x, this.y, Math.max(0.5, size), 0, Math.PI * 2);

    if (this.isHighlighted) {
      ctx.fillStyle = config.highlightColor;
      ctx.shadowBlur = config.glowIntensity;
      ctx.shadowColor = config.highlightColor;
    } else {
      ctx.fillStyle = config.dotColor;
      ctx.shadowBlur = 0;
    }

    ctx.fill();
    ctx.restore();
  }
}

export class PlexusNetwork {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private points: Point[] = [];
  private animationId: number = 0;
  private mouse = { x: -9999, y: -9999, active: false };

  private config: PlexusConfig = {
    backgroundColor: '${config.backgroundColor}',
    dotColor: '${config.dotColor}',
    lineColor: '${config.lineColor}',
    highlightColor: '${config.highlightColor}',
    dotCount: ${config.dotCount},
    connectionDistance: ${config.connectionDistance},
    speed: ${config.speed},
    dotSize: ${config.dotSize},
    highlightedSize: ${config.highlightedSize},
    highlightRatio: ${config.highlightRatio},
    lineWidth: ${config.lineWidth},
    glowIntensity: ${config.glowIntensity},
    lineAlphaMultiplier: ${config.lineAlphaMultiplier},
    enablePulse: ${config.enablePulse},
    pulseSpeed: ${config.pulseSpeed},
    boundaryMode: '${config.boundaryMode}',
  };

  constructor(canvas: HTMLCanvasElement, customConfig?: Partial<PlexusConfig>) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    if (customConfig) {
      this.config = { ...this.config, ...customConfig };
    }
    this.resize();
    this.init();

    window.addEventListener('resize', () => this.resize());
    window.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = e.clientX - rect.left;
      this.mouse.y = e.clientY - rect.top;
      this.mouse.active = true;
    });
    window.addEventListener('mouseleave', () => {
      this.mouse.active = false;
    });
  }

  private resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  private init() {
    this.points = [];
    const highlightTarget = Math.max(1, Math.floor(this.config.dotCount * this.config.highlightRatio));
    for (let i = 0; i < this.config.dotCount; i++) {
      this.points.push(new Point(this.canvas.width, this.canvas.height, this.config.speed, i < highlightTarget));
    }
    this.points.sort(() => Math.random() - 0.5);
  }

  private drawLines() {
    const maxDist = this.config.connectionDistance;
    const highlightRgb = this.hexToRgb(this.config.highlightColor);

    for (let i = 0; i < this.points.length; i++) {
      for (let j = i + 1; j < this.points.length; j++) {
        const p1 = this.points[i];
        const p2 = this.points[j];
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < maxDist) {
          const opacity = (1 - distance / maxDist) * this.config.lineAlphaMultiplier;
          let strokeStyle: string;
          let width = this.config.lineWidth;

          if (p1.isHighlighted && p2.isHighlighted) {
            strokeStyle = \`rgba(\${highlightRgb}, \${Math.min(1, opacity * 0.95)})\`;
            width = this.config.lineWidth * 1.4;
          } else if (p1.isHighlighted || p2.isHighlighted) {
            strokeStyle = \`rgba(\${highlightRgb}, \${Math.min(1, opacity * 0.65)})\`;
            width = this.config.lineWidth * 1.1;
          } else {
            strokeStyle = \`rgba(\${this.config.lineColor}, \${Math.min(1, opacity * 0.45)})\`;
          }

          this.ctx.beginPath();
          this.ctx.strokeStyle = strokeStyle;
          this.ctx.lineWidth = width;
          this.ctx.moveTo(p1.x, p1.y);
          this.ctx.lineTo(p2.x, p2.y);
          this.ctx.stroke();
        }
      }

      // Connect to mouse pointer
      if (this.mouse.active) {
        const dx = this.points[i].x - this.mouse.x;
        const dy = this.points[i].y - this.mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const mouseDist = maxDist * 1.1;

        if (dist < mouseDist) {
          const opacity = (1 - dist / mouseDist) * this.config.lineAlphaMultiplier * 1.1;
          const stroke = this.points[i].isHighlighted
            ? \`rgba(\${highlightRgb}, \${Math.min(1, opacity * 0.9)})\`
            : \`rgba(\${this.config.lineColor}, \${Math.min(1, opacity * 0.65)})\`;

          this.ctx.beginPath();
          this.ctx.strokeStyle = stroke;
          this.ctx.lineWidth = this.config.lineWidth * 1.2;
          this.ctx.moveTo(this.points[i].x, this.points[i].y);
          this.ctx.lineTo(this.mouse.x, this.mouse.y);
          this.ctx.stroke();
        }
      }
    }
  }

  public animate = () => {
    this.ctx.fillStyle = this.config.backgroundColor;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    const time = performance.now() * 0.002;
    for (const pt of this.points) {
      pt.update(this.canvas.width, this.canvas.height, this.config.boundaryMode);
      pt.draw(this.ctx, this.config, time);
    }

    this.drawLines();
    this.animationId = requestAnimationFrame(this.animate);
  };

  public destroy() {
    cancelAnimationFrame(this.animationId);
  }

  private hexToRgb(hex: string): string {
    let clean = hex.replace('#', '').trim();
    if (clean.length === 3) {
      clean = clean.split('').map((c) => c + c).join('');
    }
    if (clean.length === 6) {
      const r = parseInt(clean.substring(0, 2), 16);
      const g = parseInt(clean.substring(2, 4), 16);
      const b = parseInt(clean.substring(4, 6), 16);
      return \`\${r}, \${g}, \${b}\`;
    }
    return '120, 140, 160';
  }
}
`;
}

export function generateReactComponentCode(config: PlexusConfig): string {
  return `import React, { useEffect, useRef } from 'react';
import { PlexusNetwork } from './plexus';

export const PlexusBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    const plexus = new PlexusNetwork(canvasRef.current, {
      backgroundColor: '${config.backgroundColor}',
      dotColor: '${config.dotColor}',
      lineColor: '${config.lineColor}',
      highlightColor: '${config.highlightColor}',
      dotCount: ${config.dotCount},
      connectionDistance: ${config.connectionDistance},
      speed: ${config.speed},
      dotSize: ${config.dotSize},
      highlightedSize: ${config.highlightedSize},
      glowIntensity: ${config.glowIntensity},
      highlightRatio: ${config.highlightRatio},
      lineWidth: ${config.lineWidth},
      lineAlphaMultiplier: ${config.lineAlphaMultiplier},
      enablePulse: ${config.enablePulse},
      boundaryMode: '${config.boundaryMode}',
    });

    plexus.animate();
    return () => plexus.destroy();
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: '${config.backgroundColor}',
        zIndex: -1,
        pointerEvents: 'auto',
      }}
    />
  );
};
`;
}
