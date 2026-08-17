export type InteractionMode = 'connect' | 'repel' | 'attract' | 'blast' | 'none';
export type ClickMode = 'shockwave' | 'spawn' | 'disperse' | 'toggleHighlight';
export type BoundaryMode = 'bounce' | 'wrap';
export type NodeShape = 'circle' | 'halo' | 'diamond' | 'cross';

export interface PlexusConfig {
  dotCount: number;
  connectionDistance: number;
  speed: number;
  dotSize: number;
  highlightedSize: number;
  highlightRatio: number; // 0 to 0.3
  
  // Colors
  backgroundColor: string;
  dotColor: string; // rgba or hex
  lineColor: string; // "R, G, B" or hex
  highlightColor: string; // hex
  
  // Advanced Visuals
  lineWidth: number;
  glowIntensity: number; // 0 to 30
  enableMouseNode: boolean;
  mouseConnectDistance: number;
  mouseInteraction: InteractionMode;
  mouseRadius: number;
  mouseForce: number;
  clickMode: ClickMode;
  boundaryMode: BoundaryMode;
  nodeShape: NodeShape;
  enablePulse: boolean;
  pulseSpeed: number;
  lineAlphaMultiplier: number;
  particleTrails: boolean;
}

export interface PlexusPreset {
  id: string;
  name: string;
  category: string;
  description: string;
  previewColors: [string, string, string]; // [bg, line/dot, highlight]
  config: Partial<PlexusConfig>;
}

export interface PlexusStats {
  fps: number;
  nodeCount: number;
  connectionCount: number;
  highlightedCount: number;
  canvasWidth: number;
  canvasHeight: number;
}
