// Gemeinsamer WebGL-Renderer (eine Instanz für Lobby-Vorschau und Spiel).
import * as THREE from 'three';
import { settings } from '../core/settings';
import { AutoQuality, PROFILES, RELIEF, guessProfile, savedProfile, type QualityProfile } from './quality';
import { setTextureBudget } from './texbudget';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader.js';

/** Farbabstimmung: kräftige, klare Farben, etwas Kontrast, weiche Vignette (nach der Tonwertabbildung, sRGB) */
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, sat: { value: 1.1 }, contrast: { value: 1.07 }, vig: { value: 0.28 }, warm: { value: 0.025 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float sat, contrast, vig, warm; varying vec2 vUv;
void main(){
  vec4 t = texture2D(tDiffuse, vUv); vec3 c = t.rgb;
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, sat);
  c = (c - 0.5) * contrast + 0.5;
  c += vec3(warm, warm * 0.4, -warm) * smoothstep(0.35, 1.0, l);
  float d = length((vUv - 0.5) * vec2(1.1, 1.0));
  c *= mix(1.0, smoothstep(0.95, 0.3, d), vig);
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), t.a);
}`,
};

export class Renderer3D {
  readonly gl: THREE.WebGLRenderer;
  readonly canvas: HTMLCanvasElement;
  profile: QualityProfile;
  readonly auto: AutoQuality;
  onQuality: ((p: QualityProfile) => void) | null = null;
  private lastW = 0;
  private lastH = 0;
  private composer: EffectComposer | null = null;
  private renderPass: RenderPass | null = null;
  private bloom: UnrealBloomPass | null = null;
  private fxaa: ShaderPass | null = null;
  private fxKey = '';

  constructor(container: HTMLElement) {
    const probe = document.createElement('canvas');
    const ctx = probe.getContext('webgl2');
    if (!ctx) throw new Error('WebGL 2 wird von diesem Browser oder Gerät nicht unterstützt.');
    const guess = guessProfile(ctx);
    ctx.getExtension('WEBGL_lose_context')?.loseContext();
    const q = settings.data.quality;
    const start = q === 'auto' ? savedProfile() ?? guess : q;
    this.profile = PROFILES[start];
    setTextureBudget(start);
    // Kantenglättung im Canvas immer an: auf Handy-GPUs (Kachel-Rendering) fast kostenlos, gilt für die Stufe Niedrig (direkt gezeichnet)
    this.gl = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', stencil: false });
    this.gl.outputColorSpace = THREE.SRGBColorSpace;
    this.gl.toneMapping = THREE.NeutralToneMapping;
    this.gl.toneMappingExposure = 1.0;
    this.gl.shadowMap.type = THREE.PCFSoftShadowMap;
    this.canvas = this.gl.domElement;
    this.canvas.setAttribute('aria-label', 'RIFTZONE Spielfeld');
    container.appendChild(this.canvas);
    this.auto = new AutoQuality(start);
    this.auto.enabled = q === 'auto';
    this.auto.onChange = (n) => {
      this.profile = PROFILES[n];
      this.resize(true);
      this.onQuality?.(this.profile);
    };
    this.auto.onRelief = () => {
      this.resize(true);
      this.onQuality?.(this.profile);
    };
    settings.onChange((s) => {
      const want = s.quality === 'auto' ? this.auto.current : s.quality;
      this.auto.enabled = s.quality === 'auto';
      if (want !== this.profile.name) {
        this.profile = PROFILES[want];
        this.auto.current = want;
        this.onQuality?.(this.profile);
      }
      this.resize(true);
    });
    this.resize(true);
    window.addEventListener('resize', () => this.resize());
    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      console.warn('WebGL-Kontext verloren');
      // Das Gerät hat dem Spiel die Grafik entzogen (Speicher knapp): beim nächsten Mal sparsamer, dann neu laden statt eingefrorenem Bild
      try {
        const low = this.profile.name === 'high' || this.profile.name === 'ultra' ? 'medium' : 'low';
        localStorage.setItem('riftzone.autoq', low);
        if (sessionStorage.getItem('riftzone.lost') === '2') return;
        sessionStorage.setItem('riftzone.lost', sessionStorage.getItem('riftzone.lost') ? '2' : '1');
      } catch {
        return;
      }
      setTimeout(() => location.reload(), 400);
    });
  }

  /** Effektive Pixelrate: Profil × Einstellung, begrenzt auf die Geräte-Pixeldichte */
  pixelRatio(): number {
    return Math.min(window.devicePixelRatio || 1, this.profile.pixelRatio) * settings.data.renderScale * RELIEF[this.auto.relief]!.scale;
  }

  resize(force = false): void {
    const w = window.innerWidth,
      h = window.innerHeight;
    if (!force && w === this.lastW && h === this.lastH) return;
    this.lastW = w;
    this.lastH = h;
    this.gl.setPixelRatio(Math.max(0.4, this.pixelRatio()));
    this.gl.setSize(w, h, false);
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.gl.shadowMap.enabled = this.profile.shadows && settings.data.shadows;
    this.composer?.setPixelRatio(Math.max(0.4, this.pixelRatio()));
    this.composer?.setSize(w, h);
  }

  /** Nachbearbeitung je Profil aufbauen: Bloom (ab Mittel), Kantenglättung (MSAA ab Hoch, sonst FXAA), Farbabstimmung immer */
  private ensureComposer(): EffectComposer {
    const p = this.profile;
    const key = p.name;
    if (this.composer && this.fxKey === key) return this.composer;
    this.composer?.dispose();
    this.fxKey = key;
    const msaa = p.name === 'high' || p.name === 'ultra';
    const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: msaa ? 4 : 0 });
    const c = new EffectComposer(this.gl, rt);
    c.setPixelRatio(Math.max(0.4, this.pixelRatio()));
    c.setSize(window.innerWidth, window.innerHeight);
    this.renderPass = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera());
    c.addPass(this.renderPass);
    this.bloom = null;
    if (p.name !== 'low') {
      this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.3, 0.55, 0.82);
      c.addPass(this.bloom);
    }
    c.addPass(new OutputPass());
    c.addPass(new ShaderPass(GradeShader));
    this.fxaa = null;
    if (p.name === 'medium') {
      this.fxaa = new ShaderPass(FXAAShader);
      c.addPass(this.fxaa);
    }
    this.composer = c;
    return c;
  }

  /** Alle Shader einer Szene (oder eines Teils davon) vorab übersetzen, ohne das Bild anzuhalten. */
  warm(what: THREE.Object3D, cam: THREE.Camera, scene?: THREE.Scene): Promise<unknown> {
    const old = this.gl.getRenderTarget();
    // Ziel wie beim echten Zeichnen setzen: Farbraum und Tonwerte stecken im Shader
    if (this.profile.name !== 'low') this.gl.setRenderTarget(this.ensureComposer().renderTarget1);
    const p = this.gl.compileAsync(what, cam, scene ?? null).catch(() => undefined).then(() => {
      // Abschluss jetzt abholen, sonst wartet das erste Zeichnen mitten im Match darauf
      for (const x of this.gl.info.programs ?? []) (x as unknown as { getUniforms(): unknown }).getUniforms();
    });
    this.gl.setRenderTarget(old);
    return p;
  }

  /** Szene mit Nachbearbeitung zeichnen */
  draw(scene: THREE.Scene, cam: THREE.Camera, bloom = 0.3): void {
    // Niedrig (schwache Handys): direkt ins Canvas mit MSAA, ohne Zwischenbilder – spart Speicherbandbreite und hält die Bildrate
    if (this.profile.name === 'low') {
      if (this.composer) {
        this.composer.dispose();
        this.composer = null;
        this.fxKey = '';
      }
      this.gl.render(scene, cam);
      return;
    }
    const c = this.ensureComposer();
    this.renderPass!.scene = scene;
    this.renderPass!.camera = cam;
    if (this.bloom) {
      this.bloom.strength = bloom;
      this.bloom.enabled = RELIEF[this.auto.relief]!.bloom;
    }
    if (this.fxaa) {
      const pr = this.gl.getPixelRatio();
      (this.fxaa.material.uniforms.resolution!.value as THREE.Vector2).set(1 / (window.innerWidth * pr), 1 / (window.innerHeight * pr));
    }
    c.render();
  }

  get aspect(): number {
    return window.innerWidth / Math.max(1, window.innerHeight);
  }
}
