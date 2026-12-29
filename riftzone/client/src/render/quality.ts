// Grafikprofile und automatische Anpassung an die Bildrate.
import { isMobileUA } from '../core/dom';
import type { QualityName } from '../core/settings';

export interface QualityProfile {
  name: Exclude<QualityName, 'auto'>;
  pixelRatio: number;
  shadows: boolean;
  shadowSize: number;
  viewDistance: number;
  grassDensity: number;
  maxRigs: number;
  terrainLodBias: number;
  particles: number;
  antialias: boolean;
}

export const PROFILES: Record<Exclude<QualityName, 'auto'>, QualityProfile> = {
  low: { name: 'low', pixelRatio: 1, shadows: false, shadowSize: 512, viewDistance: 360, grassDensity: 0.32, maxRigs: 8, terrainLodBias: 0.6, particles: 0.4, antialias: false },
  medium: { name: 'medium', pixelRatio: 1.25, shadows: false, shadowSize: 1024, viewDistance: 480, grassDensity: 0.5, maxRigs: 14, terrainLodBias: 0.8, particles: 0.7, antialias: false },
  high: { name: 'high', pixelRatio: 1.5, shadows: true, shadowSize: 2048, viewDistance: 650, grassDensity: 0.8, maxRigs: 22, terrainLodBias: 1, particles: 1, antialias: true },
  ultra: { name: 'ultra', pixelRatio: 2, shadows: true, shadowSize: 4096, viewDistance: 850, grassDensity: 1, maxRigs: 32, terrainLodBias: 1.3, particles: 1, antialias: true },
};

const ORDER: Exclude<QualityName, 'auto'>[] = ['low', 'medium', 'high', 'ultra'];

/** Startprofil schätzen (Gerät, Kerne, Speicher, GPU-Name). */
export function guessProfile(gl: WebGL2RenderingContext | null): Exclude<QualityName, 'auto'> {
  const mobile = isMobileUA();
  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  let gpu = '';
  try {
    const ext = gl?.getExtension('WEBGL_debug_renderer_info');
    if (gl && ext) gpu = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)).toLowerCase();
  } catch {
    /* egal */
  }
  const weakGpu = /swiftshader|llvmpipe|software|mali-4|mali-t|adreno \(tm\) [3-5]\d\d|powervr|intel\(r\) hd graphics [2-5]/.test(gpu);
  if (weakGpu) return 'low';
  if (mobile) return mem >= 6 && cores >= 8 ? 'medium' : 'low';
  if (/rtx|radeon rx|apple m[2-9]|geforce gtx 1[06-9]|arc/.test(gpu) && cores >= 8) return 'high';
  return cores >= 8 && mem >= 8 ? 'high' : 'medium';
}

const SAVED = 'riftzone.autoq';
/** im letzten Match gelernte Stufe dieses Geräts */
export function savedProfile(): Exclude<QualityName, 'auto'> | null {
  try {
    const v = localStorage.getItem(SAVED) as Exclude<QualityName, 'auto'> | null;
    return v && ORDER.includes(v) ? v : null;
  } catch {
    return null;
  }
}

/** Entlastung im laufenden Match: nur Dinge, die ohne neue Shader auskommen (sonst bliebe das Bild sekundenlang stehen). */
export const RELIEF: readonly { scale: number; bloom: boolean; world: number }[] = [
  { scale: 1, bloom: true, world: 1 },
  { scale: 0.86, bloom: true, world: 1 },
  { scale: 0.74, bloom: false, world: 1 },
  { scale: 0.64, bloom: false, world: 0.75 },
  { scale: 0.55, bloom: false, world: 0.6 },
];

/**
 * Passt die Grafik an die Bildrate an. Vor und nach dem Match wechselt die ganze Stufe; im Match wird nur stufenweise entlastet
 * (Auflösung, Leuchten, Gras, Sichtweite) und das Ergebnis für das nächste Match gemerkt.
 */
export class AutoQuality {
  /** Entlastungsstufe im Match (Index in RELIEF) */
  relief = 0;
  private match = false;
  private secs = 0;
  private good = 0;
  private relaxed = 0;
  onRelief: ((level: number) => void) | null = null;

  beginMatch(): void {
    this.match = true;
    this.relief = 0;
    this.secs = this.good = this.relaxed = this.lowFor = this.highFor = this.acc = this.frames = 0;
  }

  endMatch(): void {
    if (!this.match) return;
    this.match = false;
    const i = ORDER.indexOf(this.current);
    if (this.enabled && this.secs > 40) {
      let n = i;
      if (this.relief >= 3 && i > 0) n = i - 1;
      else if (this.relief === 0 && this.good > this.secs * 0.9 && i < (isMobileUA() ? 1 : 2)) n = i + 1;
      if (n !== i) {
        this.current = ORDER[n]!;
        try {
          localStorage.setItem(SAVED, this.current);
        } catch {
          /* egal */
        }
        this.onChange?.(this.current);
      }
    }
    if (this.relief) {
      this.relief = 0;
      this.onRelief?.(0);
    }
  }

  private inMatch(fps: number): void {
    this.secs++;
    if (fps > this.target) this.good++;
    if (fps < 46) {
      this.lowFor++;
      this.highFor = 0;
    } else {
      this.lowFor = 0;
      this.highFor = fps > this.target ? this.highFor + 1 : 0;
    }
    if (this.lowFor >= 2 && this.relief < RELIEF.length - 1) {
      this.relief++;
      this.lowFor = 0;
      this.onRelief?.(this.relief);
    } else if (this.highFor >= 15 && this.relief > 0 && this.relaxed < 2) {
      this.relief--;
      this.relaxed++;
      this.highFor = 0;
      this.onRelief?.(this.relief);
    }
  }

  current: Exclude<QualityName, 'auto'>;
  private acc = 0;
  private frames = 0;
  private lowFor = 0;
  private highFor = 0;
  private raised = false;
  onChange: ((q: Exclude<QualityName, 'auto'>) => void) | null = null;
  enabled = true;
  target = 55;

  constructor(start: Exclude<QualityName, 'auto'>) {
    this.current = start;
  }

  sample(dt: number): void {
    if (!this.enabled) return;
    this.acc += dt;
    this.frames++;
    if (this.acc < 1) return;
    const fps = this.frames / this.acc;
    this.acc = 0;
    this.frames = 0;
    if (this.match) return this.inMatch(fps);
    if (fps < this.target - 18) {
      this.lowFor++;
      this.highFor = 0;
    } else if (fps > this.target + 3) {
      this.highFor++;
      this.lowFor = 0;
    } else {
      this.lowFor = 0;
      this.highFor = 0;
    }
    const i = ORDER.indexOf(this.current);
    if (this.lowFor >= 4 && i > 0) {
      this.current = ORDER[i - 1]!;
      this.lowFor = 0;
      this.onChange?.(this.current);
    } else if (this.highFor >= 12 && i < 2 && !this.raised) {
      this.current = ORDER[i + 1]!;
      this.highFor = 0;
      this.raised = true;
      this.onChange?.(this.current);
    }
  }
}
