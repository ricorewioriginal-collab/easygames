// Nachbearbeitung: Umgebungsverdeckung, Leuchten, Farbstimmung und Miniatur-Unschärfe – je nach Qualitätsstufe.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

const Grade = {
  uniforms: { tDiffuse: { value: null as THREE.Texture | null }, px: { value: new THREE.Vector2() }, tilt: { value: 0.7 }, night: { value: 0 }, flash: { value: 0 }, sat: { value: 1.1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 px; uniform float tilt, night, flash, sat; varying vec2 vUv;
    void main(){ float d = max(0.0, abs(vUv.y - 0.46) - 0.27) * 3.2 * tilt; vec3 c = texture2D(tDiffuse, vUv).rgb;
      if (d > 0.03) { vec3 s = c; float w = 1.0; for (int i = 0; i < 12; i++) { float a = float(i) * 2.39996; float r = sqrt(float(i) + 0.5) * 0.31; vec2 o = vec2(cos(a), sin(a)) * r * d * 6.0 * px; s += texture2D(tDiffuse, vUv + o).rgb; w += 1.0; } c = s / w; }
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, sat); c = mix(c, c * c * (3.0 - 2.0 * c), 0.18);
      c += vec3(0.012, 0.004, -0.012) * (1.0 - night) + vec3(-0.006, 0.0, 0.018) * night;
      vec2 q = vUv - 0.5; c *= 1.0 - dot(q, q) * 0.42; c += flash; gl_FragColor = vec4(c, 1.0); }`,
};

export class Post {
  private composer: EffectComposer;
  private bloom: UnrealBloomPass;
  private ao: GTAOPass | null = null;
  readonly grade: ShaderPass;
  constructor(private renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.PerspectiveCamera, high: boolean) {
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: high ? 4 : 2 });
    this.composer = new EffectComposer(renderer, rt);
    this.composer.addPass(new RenderPass(scene, camera));
    if (high) {
      this.ao = new GTAOPass(scene, camera, size.x, size.y);
      this.ao.updateGtaoMaterial({ radius: 0.55, distanceExponent: 1.4, thickness: 1.2, scale: 1.15, samples: 12, distanceFallOff: 1, screenSpaceRadius: false });
      this.ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 4, radiusExponent: 1, rings: 2, samples: 12 });
      // Sprites, Leuchtkegel und Geisterbilder werfen keine Umgebungsverdeckung (sonst schwarze Kästen)
      const ao = this.ao as unknown as { _overrideVisibility(): void; _visibilityCache: { set?(o: THREE.Object3D, v: boolean): void; push?(o: THREE.Object3D): void } };
      const orig = ao._overrideVisibility.bind(ao);
      ao._overrideVisibility = () => {
        orig();
        scene.traverse((o) => {
          const m = (o as THREE.Mesh).material as THREE.Material | undefined;
          if (o.visible && m && ((o as THREE.Sprite).isSprite || m.transparent)) {
            if (ao._visibilityCache.set) ao._visibilityCache.set(o, true);
            else ao._visibilityCache.push?.(o);
            o.visible = false;
          }
        });
      };
      this.composer.addPass(this.ao);
    }
    this.bloom = new UnrealBloomPass(new THREE.Vector2(size.x / 2, size.y / 2), 0.32, 0.7, 0.95);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.grade = new ShaderPass(Grade);
    this.composer.addPass(this.grade);
    this.resize();
  }
  resize(): void {
    const s = this.renderer.getSize(new THREE.Vector2());
    this.composer.setPixelRatio(this.renderer.getPixelRatio());
    this.composer.setSize(s.x, s.y);
    const d = this.renderer.getPixelRatio();
    (this.grade.uniforms.px!.value as THREE.Vector2).set(1 / (s.x * d), 1 / (s.y * d)).multiplyScalar(d);
  }
  render(night: number, tilt: number, flash: number): void {
    this.bloom.strength = 0.22 + night * 0.4;
    this.bloom.threshold = 0.96 - night * 0.26;
    this.grade.uniforms.night!.value = night;
    this.grade.uniforms.tilt!.value = tilt;
    this.grade.uniforms.flash!.value = flash;
    this.composer.render();
  }
  dispose(): void {
    this.composer.passes.forEach((p) => p.dispose?.());
    this.composer.renderTarget1.dispose();
    this.composer.renderTarget2.dispose();
  }
}
