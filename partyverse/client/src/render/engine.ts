import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

export type QualityName = 'low' | 'medium' | 'high';
export interface View {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  update(dt: number): void;
}
const TIER: Record<QualityName, { pr: number; shadow: number; bloom: boolean }> = {
  low: { pr: 1, shadow: 0, bloom: false },
  medium: { pr: 1.5, shadow: 1024, bloom: false },
  high: { pr: 2, shadow: 2048, bloom: true },
};
const ORDER: QualityName[] = ['low', 'medium', 'high'];

/** Besitzt Renderer und Bildschleife; senkt die Qualität von selbst, wenn das Gerät zu langsam ist. */
export class Engine {
  readonly renderer: THREE.WebGLRenderer;
  view: View | null = null;
  quality: QualityName;
  /** Wird in jedem Bild aufgerufen, auch ohne Ansicht (Eingabe, Netz …) */
  onFrame: Array<(dt: number) => void> = [];
  auto = true;
  private composer: EffectComposer | null = null;
  private pass: RenderPass | null = null;
  private bloom: UnrealBloomPass | null = null;
  private w = 2;
  private h = 2;
  private last = 0;
  private acc = 0;
  private frames = 0;
  private slow = 0;

  constructor(private readonly host: HTMLElement, q: QualityName | 'auto') {
    this.auto = q === 'auto';
    this.quality = q === 'auto' ? Engine.guess() : q;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    const r = this.renderer;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.NeutralToneMapping;
    r.toneMappingExposure = 1.0;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.domElement.className = 'gl';
    r.domElement.addEventListener('webglcontextlost', (e) => e.preventDefault());
    host.prepend(r.domElement);
    this.apply();
    new ResizeObserver(() => this.resize()).observe(host);
    this.resize();
    requestAnimationFrame(this.loop);
  }
  static guess(): QualityName {
    const m = matchMedia('(pointer: coarse)').matches;
    const mem = (navigator as { deviceMemory?: number }).deviceMemory ?? 8, cores = navigator.hardwareConcurrency || 4;
    return mem <= 3 || cores <= 3 ? 'low' : m ? 'medium' : 'high';
  }
  get aspect(): number {
    return this.w / this.h;
  }
  get size(): [number, number] {
    return [this.w, this.h];
  }
  setQuality(q: QualityName | 'auto'): void {
    this.auto = q === 'auto';
    this.quality = q === 'auto' ? Engine.guess() : q;
    this.apply();
  }
  private apply(): void {
    const t = TIER[this.quality], r = this.renderer;
    r.setPixelRatio(Math.min(devicePixelRatio || 1, t.pr));
    const on = t.shadow > 0;
    if (r.shadowMap.enabled !== on) {
      r.shadowMap.enabled = on;
      this.view?.scene.traverse((o) => { const m = (o as THREE.Mesh).material; if (m) for (const x of Array.isArray(m) ? m : [m]) x.needsUpdate = true; });
    }
    this.composer?.dispose();
    this.composer = null;
    if (t.bloom) {
      const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
      this.composer = new EffectComposer(r, rt);
      this.pass = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera());
      this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.32, 0.5, 0.92);
      this.composer.addPass(this.pass);
      this.composer.addPass(this.bloom);
      this.composer.addPass(new OutputPass());
    }
    this.resize();
  }
  shadowSize(): number {
    return TIER[this.quality].shadow || 512;
  }
  setView(v: View | null): void {
    this.view = v;
    if (v) this.fit();
  }
  private fit(): void {
    const c = this.view?.camera;
    if (!c) return;
    c.aspect = this.aspect;
    c.updateProjectionMatrix();
  }
  resize(): void {
    this.w = Math.max(2, this.host.clientWidth);
    this.h = Math.max(2, this.host.clientHeight);
    this.renderer.setSize(this.w, this.h, false);
    if (this.composer) {
      this.composer.setPixelRatio(this.renderer.getPixelRatio());
      this.composer.setSize(this.w, this.h);
      this.bloom?.setSize(this.w / 2, this.h / 2);
    }
    this.fit();
  }
  private loop = (now: number): void => {
    requestAnimationFrame(this.loop);
    const dt = Math.min(0.1, Math.max(0.0001, (now - this.last) / 1000));
    this.last = now;
    if (document.hidden) return;
    for (const f of this.onFrame) f(dt);
    const v = this.view;
    if (!v) return;
    v.update(Math.min(dt, 0.05));
    if (this.composer && this.pass) {
      this.pass.scene = v.scene;
      this.pass.camera = v.camera;
      this.composer.render();
    } else this.renderer.render(v.scene, v.camera);
    this.adapt(dt);
  };
  private adapt(dt: number): void {
    if (!this.auto) return;
    this.acc += dt;
    this.frames++;
    if (this.acc < 1.5) return;
    const fps = this.frames / this.acc;
    this.acc = this.frames = 0;
    this.slow = fps < 33 ? this.slow + 1 : Math.max(0, this.slow - 1);
    const i = ORDER.indexOf(this.quality);
    if (this.slow >= 3 && i > 0) {
      this.slow = 0;
      this.quality = ORDER[i - 1]!;
      this.apply();
    }
  }
}
