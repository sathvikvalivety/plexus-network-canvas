import { PlexusConfig, PlexusStats, NodeShape } from '../types';

export interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  speed: number;
  intensity: number;
  color: string;
}

export class Point {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseVx: number;
  baseVy: number;
  isHighlighted: boolean;
  pulsePhase: number;
  customColor?: string;
  sizeMultiplier: number = 1.0;

  constructor(width: number, height: number, speed: number, isHighlighted: boolean = false) {
    this.x = Math.random() * width;
    this.y = Math.random() * height;
    const angle = Math.random() * Math.PI * 2;
    const s = (0.4 + Math.random() * 0.6) * speed;
    this.vx = Math.cos(angle) * s;
    this.vy = Math.sin(angle) * s;
    this.baseVx = this.vx;
    this.baseVy = this.vy;
    this.isHighlighted = isHighlighted;
    this.pulsePhase = Math.random() * Math.PI * 2;
  }

  update(width: number, height: number, boundaryMode: 'bounce' | 'wrap', speedMultiplier: number) {
    this.pulsePhase += 0.04;
    this.x += this.vx * speedMultiplier;
    this.y += this.vy * speedMultiplier;

    // Gradually return to base velocities if disturbed
    this.vx = this.vx * 0.98 + this.baseVx * 0.02;
    this.vy = this.vy * 0.98 + this.baseVy * 0.02;

    if (boundaryMode === 'bounce') {
      if (this.x <= 0) {
        this.x = 0;
        this.vx = Math.abs(this.vx);
        this.baseVx = Math.abs(this.baseVx);
      } else if (this.x >= width) {
        this.x = width;
        this.vx = -Math.abs(this.vx);
        this.baseVx = -Math.abs(this.baseVx);
      }

      if (this.y <= 0) {
        this.y = 0;
        this.vy = Math.abs(this.vy);
        this.baseVy = Math.abs(this.baseVy);
      } else if (this.y >= height) {
        this.y = height;
        this.vy = -Math.abs(this.vy);
        this.baseVy = -Math.abs(this.baseVy);
      }
    } else {
      // Wrap
      if (this.x < -10) this.x = width + 10;
      if (this.x > width + 10) this.x = -10;
      if (this.y < -10) this.y = height + 10;
      if (this.y > height + 10) this.y = -10;
    }
  }

  draw(
    ctx: CanvasRenderingContext2D,
    config: PlexusConfig,
    time: number
  ) {
    let size = this.isHighlighted ? config.highlightedSize : config.dotSize;
    if (config.enablePulse && this.isHighlighted) {
      const pulse = Math.sin(this.pulsePhase * config.pulseSpeed + time);
      size = size * (0.85 + 0.25 * pulse);
    }
    size *= this.sizeMultiplier;

    ctx.save();

    if (this.isHighlighted) {
      ctx.fillStyle = config.highlightColor;
      ctx.shadowBlur = config.glowIntensity;
      ctx.shadowColor = config.highlightColor;
    } else {
      ctx.fillStyle = this.customColor || config.dotColor;
      ctx.shadowBlur = 0;
    }

    this.renderShape(ctx, this.x, this.y, size, config.nodeShape, this.isHighlighted, config.highlightColor);
    ctx.restore();
  }

  private renderShape(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    shape: NodeShape,
    isHighlighted: boolean,
    highlightColor: string
  ) {
    ctx.beginPath();
    switch (shape) {
      case 'circle':
        ctx.arc(x, y, Math.max(0.5, size), 0, Math.PI * 2);
        ctx.fill();
        break;

      case 'halo':
        ctx.arc(x, y, Math.max(0.5, size * 0.7), 0, Math.PI * 2);
        ctx.fill();
        if (isHighlighted) {
          ctx.beginPath();
          ctx.arc(x, y, Math.max(1, size * 1.6), 0, Math.PI * 2);
          ctx.strokeStyle = highlightColor;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        break;

      case 'diamond':
        ctx.moveTo(x, y - size * 1.3);
        ctx.lineTo(x + size * 1.1, y);
        ctx.lineTo(x, y + size * 1.3);
        ctx.lineTo(x - size * 1.1, y);
        ctx.closePath();
        ctx.fill();
        break;

      case 'cross':
        const half = size * 1.2;
        const thick = Math.max(1, size * 0.4);
        ctx.fillRect(x - thick / 2, y - half, thick, half * 2);
        ctx.fillRect(x - half, y - thick / 2, half * 2, thick);
        break;
    }
  }
}

export class PlexusEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private points: Point[] = [];
  private shockwaves: Shockwave[] = [];
  private animationId: number = 0;
  private isRunning: boolean = true;
  private config: PlexusConfig;
  
  public mouse = {
    x: -9999,
    y: -9999,
    isInside: false,
    down: false
  };

  // Performance & Stats Tracking
  private frameCount: number = 0;
  private lastTime: number = performance.now();
  private lastFpsUpdate: number = performance.now();
  private currentFps: number = 60;
  private activeLineCount: number = 0;
  private onStatsUpdate?: (stats: PlexusStats) => void;

  constructor(canvas: HTMLCanvasElement, config: PlexusConfig, onStatsUpdate?: (stats: PlexusStats) => void) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: true })!;
    this.config = { ...config };
    this.onStatsUpdate = onStatsUpdate;

    this.handleResize();
    this.initPoints();
  }

  public setConfig(newConfig: Partial<PlexusConfig>) {
    const prevCount = this.config.dotCount;
    const prevRatio = this.config.highlightRatio;
    this.config = { ...this.config, ...newConfig };

    if (newConfig.dotCount !== undefined && newConfig.dotCount !== prevCount) {
      this.adjustPointCount(newConfig.dotCount);
    } else if (newConfig.highlightRatio !== undefined && newConfig.highlightRatio !== prevRatio) {
      this.recalculateHighlights();
    }
  }

  public getConfig(): PlexusConfig {
    return { ...this.config };
  }

  public handleResize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    const width = rect.width || window.innerWidth;
    const height = rect.height || window.innerHeight;

    this.canvas.width = Math.floor(width * dpr);
    this.canvas.height = Math.floor(height * dpr);
    this.ctx.scale(dpr, dpr);
  }

  public getDisplayDimensions() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    return {
      width: this.canvas.width / dpr,
      height: this.canvas.height / dpr,
    };
  }

  public initPoints() {
    const { width, height } = this.getDisplayDimensions();
    this.points = [];
    const highlightTarget = Math.max(1, Math.floor(this.config.dotCount * this.config.highlightRatio));

    for (let i = 0; i < this.config.dotCount; i++) {
      const isHighlighted = i < highlightTarget;
      this.points.push(new Point(width, height, this.config.speed, isHighlighted));
    }
    // Shuffle points
    this.points.sort(() => Math.random() - 0.5);
  }

  private adjustPointCount(targetCount: number) {
    const { width, height } = this.getDisplayDimensions();
    while (this.points.length < targetCount) {
      const isHighlighted = Math.random() < this.config.highlightRatio;
      this.points.push(new Point(width, height, this.config.speed, isHighlighted));
    }
    if (this.points.length > targetCount) {
      this.points.length = targetCount;
    }
    this.recalculateHighlights();
  }

  private recalculateHighlights() {
    const highlightTarget = Math.max(1, Math.floor(this.points.length * this.config.highlightRatio));
    let currentHigh = 0;
    this.points.forEach(p => {
      if (currentHigh < highlightTarget) {
        p.isHighlighted = true;
        currentHigh++;
      } else {
        p.isHighlighted = false;
      }
    });
  }

  public handleMouseMove(clientX: number, clientY: number) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = clientX - rect.left;
    this.mouse.y = clientY - rect.top;
    this.mouse.isInside = true;
  }

  public handleMouseLeave() {
    this.mouse.x = -9999;
    this.mouse.y = -9999;
    this.mouse.isInside = false;
    this.mouse.down = false;
  }

  public handleClick(clientX: number, clientY: number) {
    const rect = this.canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    switch (this.config.clickMode) {
      case 'shockwave':
        this.addShockwave(x, y);
        break;

      case 'spawn':
        const { width, height } = this.getDisplayDimensions();
        for (let i = 0; i < 4; i++) {
          const pt = new Point(width, height, this.config.speed, Math.random() < 0.25);
          pt.x = x + (Math.random() - 0.5) * 20;
          pt.y = y + (Math.random() - 0.5) * 20;
          const angle = Math.random() * Math.PI * 2;
          const speed = (1 + Math.random() * 2) * this.config.speed;
          pt.vx = Math.cos(angle) * speed;
          pt.vy = Math.sin(angle) * speed;
          this.points.push(pt);
        }
        break;

      case 'disperse':
        this.points.forEach(pt => {
          const dx = pt.x - x;
          const dy = pt.y - y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 260) {
            const force = (1 - dist / 260) * 8 * this.config.speed;
            const angle = Math.atan2(dy, dx);
            pt.vx += Math.cos(angle) * force;
            pt.vy += Math.sin(angle) * force;
          }
        });
        this.addShockwave(x, y, 160);
        break;

      case 'toggleHighlight':
        let nearest: Point | null = null;
        let minDist = 150;
        this.points.forEach(pt => {
          const dx = pt.x - x;
          const dy = pt.y - y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < minDist) {
            minDist = dist;
            nearest = pt;
          }
        });
        if (nearest) {
          (nearest as Point).isHighlighted = !(nearest as Point).isHighlighted;
        }
        break;
    }
  }

  public addShockwave(x: number, y: number, maxRadius: number = 220) {
    this.shockwaves.push({
      x,
      y,
      radius: 0,
      maxRadius,
      speed: 7.5,
      intensity: 1.0,
      color: this.config.highlightColor,
    });
  }

  public burstAtCenter() {
    const { width, height } = this.getDisplayDimensions();
    this.handleClick(this.canvas.getBoundingClientRect().left + width / 2, this.canvas.getBoundingClientRect().top + height / 2);
  }

  public randomizeVelocities() {
    this.points.forEach(pt => {
      const angle = Math.random() * Math.PI * 2;
      const speed = (0.5 + Math.random() * 1.0) * this.config.speed;
      pt.vx = Math.cos(angle) * speed;
      pt.vy = Math.sin(angle) * speed;
      pt.baseVx = pt.vx;
      pt.baseVy = pt.vy;
    });
  }

  public clearAndRespawn() {
    this.initPoints();
  }

  public togglePlayPause() {
    this.isRunning = !this.isRunning;
    if (this.isRunning) {
      this.lastTime = performance.now();
      this.animate();
    }
  }

  public getIsRunning() {
    return this.isRunning;
  }

  // --- Core Physics & Drawing ---
  private updatePhysics() {
    const { width, height } = this.getDisplayDimensions();
    const mouseX = this.mouse.x;
    const mouseY = this.mouse.y;
    const mouseActive = this.mouse.isInside;
    const mouseRadius = this.config.mouseRadius;
    const mouseForce = this.config.mouseForce;
    const interaction = this.config.mouseInteraction;

    // 1. Update Shockwaves
    for (let s = this.shockwaves.length - 1; s >= 0; s--) {
      const sw = this.shockwaves[s];
      sw.radius += sw.speed;
      sw.intensity = 1.0 - sw.radius / sw.maxRadius;

      if (sw.radius >= sw.maxRadius) {
        this.shockwaves.splice(s, 1);
        continue;
      }

      // Displace particles on wavefront
      for (let i = 0; i < this.points.length; i++) {
        const pt = this.points[i];
        const dx = pt.x - sw.x;
        const dy = pt.y - sw.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const diff = Math.abs(dist - sw.radius);

        if (diff < 35 && dist > 0.001) {
          const push = (1 - diff / 35) * 4 * sw.intensity;
          pt.vx += (dx / dist) * push;
          pt.vy += (dy / dist) * push;
        }
      }
    }

    // 2. Update Points & Mouse Forces
    for (let i = 0; i < this.points.length; i++) {
      const pt = this.points[i];

      if (mouseActive && interaction !== 'none') {
        const dx = pt.x - mouseX;
        const dy = pt.y - mouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < mouseRadius && dist > 1) {
          const factor = (1 - dist / mouseRadius) * mouseForce;
          const nx = dx / dist;
          const ny = dy / dist;

          if (interaction === 'repel') {
            pt.vx += nx * factor * 1.8;
            pt.vy += ny * factor * 1.8;
          } else if (interaction === 'attract') {
            pt.vx -= nx * factor * 1.5;
            pt.vy -= ny * factor * 1.5;
          } else if (interaction === 'blast') {
            pt.vx += nx * factor * 3.5;
            pt.vy += ny * factor * 3.5;
          }
        }
      }

      pt.update(width, height, this.config.boundaryMode, 1.0);
    }
  }

  private drawLines() {
    const maxDist = this.config.connectionDistance;
    const maxDistSq = maxDist * maxDist;
    const rgbLine = this.config.lineColor.includes('#') ? this.hexToRgb(this.config.lineColor) : this.config.lineColor;
    const highlightHex = this.config.highlightColor;
    const alphaMult = this.config.lineAlphaMultiplier;
    const lineWidth = this.config.lineWidth;
    let linesDrawn = 0;

    // Fast Spatial Grid Partitioning
    const { width, height } = this.getDisplayDimensions();
    const cellSize = maxDist;
    const cols = Math.max(1, Math.ceil(width / cellSize));
    const rows = Math.max(1, Math.ceil(height / cellSize));
    const grid: number[][] = Array.from({ length: cols * rows }, () => []);

    for (let i = 0; i < this.points.length; i++) {
      const pt = this.points[i];
      const col = Math.floor(pt.x / cellSize);
      const row = Math.floor(pt.y / cellSize);
      if (col >= 0 && col < cols && row >= 0 && row < rows) {
        grid[row * cols + col].push(i);
      }
    }

    // Connect node pairs in same & neighboring cells
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const cellIndex = row * cols + col;
        const cellPoints = grid[cellIndex];
        if (!cellPoints || cellPoints.length === 0) continue;

        // Check pairs in same cell
        for (let i = 0; i < cellPoints.length; i++) {
          const idx1 = cellPoints[i];
          const p1 = this.points[idx1];

          for (let j = i + 1; j < cellPoints.length; j++) {
            const idx2 = cellPoints[j];
            const p2 = this.points[idx2];
            const dx = p1.x - p2.x;
            const dy = p1.y - p2.y;
            const distSq = dx * dx + dy * dy;

            if (distSq < maxDistSq) {
              const dist = Math.sqrt(distSq);
              const opacity = (1 - dist / maxDist) * alphaMult;
              this.renderLineSegment(p1, p2, opacity, rgbLine, highlightHex, lineWidth);
              linesDrawn++;
            }
          }
        }

        // Check neighbor cells: right, bottom-left, bottom, bottom-right
        const neighbors = [
          [col + 1, row],
          [col - 1, row + 1],
          [col, row + 1],
          [col + 1, row + 1],
        ];

        for (const [ncol, nrow] of neighbors) {
          if (ncol >= 0 && ncol < cols && nrow >= 0 && nrow < rows) {
            const nCellPoints = grid[nrow * cols + ncol];
            if (!nCellPoints) continue;

            for (let i = 0; i < cellPoints.length; i++) {
              const p1 = this.points[cellPoints[i]];
              for (let j = 0; j < nCellPoints.length; j++) {
                const p2 = this.points[nCellPoints[j]];
                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;
                const distSq = dx * dx + dy * dy;

                if (distSq < maxDistSq) {
                  const dist = Math.sqrt(distSq);
                  const opacity = (1 - dist / maxDist) * alphaMult;
                  this.renderLineSegment(p1, p2, opacity, rgbLine, highlightHex, lineWidth);
                  linesDrawn++;
                }
              }
            }
          }
        }
      }
    }

    // Connect to Mouse (Virtual Node)
    if (this.config.enableMouseNode && this.mouse.isInside && this.config.mouseInteraction === 'connect') {
      const mouseDist = this.config.mouseConnectDistance;
      const mouseDistSq = mouseDist * mouseDist;
      const mx = this.mouse.x;
      const my = this.mouse.y;

      for (let i = 0; i < this.points.length; i++) {
        const pt = this.points[i];
        const dx = pt.x - mx;
        const dy = pt.y - my;
        const distSq = dx * dx + dy * dy;

        if (distSq < mouseDistSq) {
          const dist = Math.sqrt(distSq);
          const opacity = (1 - dist / mouseDist) * alphaMult * 1.1;
          const stroke = pt.isHighlighted
            ? `rgba(${this.hexToRgb(highlightHex)}, ${Math.min(1, opacity * 0.9)})`
            : `rgba(${rgbLine}, ${Math.min(1, opacity * 0.65)})`;

          this.ctx.beginPath();
          this.ctx.strokeStyle = stroke;
          this.ctx.lineWidth = lineWidth * 1.2;
          this.ctx.moveTo(pt.x, pt.y);
          this.ctx.lineTo(mx, my);
          this.ctx.stroke();
          linesDrawn++;
        }
      }

      // Draw cursor halo
      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.arc(mx, my, 3.5, 0, Math.PI * 2);
      this.ctx.fillStyle = highlightHex;
      this.ctx.shadowBlur = 12;
      this.ctx.shadowColor = highlightHex;
      this.ctx.fill();
      this.ctx.restore();
    }

    this.activeLineCount = linesDrawn;
  }

  private renderLineSegment(
    p1: Point,
    p2: Point,
    opacity: number,
    rgbLine: string,
    highlightHex: string,
    lineWidth: number
  ) {
    let strokeStyle: string;
    let width = lineWidth;

    if (p1.isHighlighted && p2.isHighlighted) {
      // Golden / highlight bridge
      strokeStyle = `rgba(${this.hexToRgb(highlightHex)}, ${Math.min(1, opacity * 0.95)})`;
      width = lineWidth * 1.4;
    } else if (p1.isHighlighted || p2.isHighlighted) {
      strokeStyle = `rgba(${this.hexToRgb(highlightHex)}, ${Math.min(1, opacity * 0.65)})`;
      width = lineWidth * 1.1;
    } else {
      strokeStyle = `rgba(${rgbLine}, ${Math.min(1, opacity * 0.45)})`;
    }

    this.ctx.beginPath();
    this.ctx.strokeStyle = strokeStyle;
    this.ctx.lineWidth = width;
    this.ctx.moveTo(p1.x, p1.y);
    this.ctx.lineTo(p2.x, p2.y);
    this.ctx.stroke();
  }

  private drawShockwaves() {
    for (let i = 0; i < this.shockwaves.length; i++) {
      const sw = this.shockwaves[i];
      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      const rgb = this.hexToRgb(sw.color);
      this.ctx.strokeStyle = `rgba(${rgb}, ${sw.intensity * 0.6})`;
      this.ctx.lineWidth = Math.max(1, 3 * sw.intensity);
      this.ctx.shadowBlur = 15 * sw.intensity;
      this.ctx.shadowColor = sw.color;
      this.ctx.stroke();
      this.ctx.restore();
    }
  }

  public animate = () => {
    if (!this.isRunning) return;

    const now = performance.now();
    const { width, height } = this.getDisplayDimensions();

    // 1. Clear background
    if (this.config.particleTrails) {
      // Trail fade
      this.ctx.fillStyle = this.hexToRgba(this.config.backgroundColor, 0.22);
      this.ctx.fillRect(0, 0, width, height);
    } else {
      this.ctx.fillStyle = this.config.backgroundColor;
      this.ctx.fillRect(0, 0, width, height);
    }

    // 2. Physics & Draw Lines
    this.updatePhysics();
    this.drawLines();
    this.drawShockwaves();

    // 3. Draw Points
    const time = now * 0.002;
    for (let i = 0; i < this.points.length; i++) {
      this.points[i].draw(this.ctx, this.config, time);
    }

    // 4. Update FPS & Stats
    this.frameCount++;
    if (now - this.lastFpsUpdate >= 400) {
      this.currentFps = Math.round((this.frameCount * 1000) / (now - this.lastFpsUpdate));
      this.frameCount = 0;
      this.lastFpsUpdate = now;

      if (this.onStatsUpdate) {
        const highlightedCount = this.points.filter(p => p.isHighlighted).length;
        this.onStatsUpdate({
          fps: this.currentFps,
          nodeCount: this.points.length,
          connectionCount: this.activeLineCount,
          highlightedCount,
          canvasWidth: Math.round(width),
          canvasHeight: Math.round(height),
        });
      }
    }

    this.animationId = requestAnimationFrame(this.animate);
  };

  public destroy() {
    this.isRunning = false;
    cancelAnimationFrame(this.animationId);
  }

  // --- Utilities ---
  private hexToRgb(hex: string): string {
    let clean = hex.replace('#', '').trim();
    if (clean.length === 3) {
      clean = clean.split('').map(c => c + c).join('');
    }
    if (clean.length === 6) {
      const r = parseInt(clean.substring(0, 2), 16);
      const g = parseInt(clean.substring(2, 4), 16);
      const b = parseInt(clean.substring(4, 6), 16);
      return `${r}, ${g}, ${b}`;
    }
    return '120, 140, 160';
  }

  private hexToRgba(hex: string, alpha: number): string {
    const rgb = this.hexToRgb(hex);
    return `rgba(${rgb}, ${alpha})`;
  }

  public exportImage(scale: number = 2): string {
    const { width, height } = this.getDisplayDimensions();
    const offscreen = document.createElement('canvas');
    offscreen.width = width * scale;
    offscreen.height = height * scale;
    const offCtx = offscreen.getContext('2d')!;
    offCtx.scale(scale, scale);

    // Draw background
    offCtx.fillStyle = this.config.backgroundColor;
    offCtx.fillRect(0, 0, width, height);

    // Draw live canvas
    offCtx.drawImage(this.canvas, 0, 0, width, height);
    return offscreen.toDataURL('image/png');
  }
}
