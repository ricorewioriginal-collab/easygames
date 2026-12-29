// Lobby-Bühne: Figur auf einer schwebenden Plattform mit Riftkristallen (für Hauptmenü und Spind).
import * as THREE from 'three';
import { Mode, type Cosmetics } from '../../../shared/src/types';
import { CharacterRig, type CharState } from './characters';
import type { Renderer3D } from './renderer';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export class LobbyStage {
  readonly scene = new THREE.Scene();
  readonly cam = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
  private rig: CharacterRig | null = null;
  private cosKey = '';
  private readonly crystals: THREE.Mesh[] = [];
  private t = 0;
  yaw = Math.PI + 0.35;
  emote = -1;
  emoteUntil = 0;
  holding = -1;
  private running = false;
  private raf = 0;
  private last = 0;
  private readonly mates: CharacterRig[] = [];
  /** Horizontaler Versatz (Figur rechts/links vom Menü) */
  offsetX = 0;

  constructor(private readonly R: Renderer3D) {
    // Himmel als Verlauf mit Lichtschein hinter der Figur
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: { top: { value: new THREE.Color(0x1d3fb8) }, mid: { value: new THREE.Color(0x4f8dff) }, low: { value: new THREE.Color(0xff8fd6) }, glow: { value: new THREE.Color(0xfff0c8) } },
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 top, mid, low, glow; varying vec3 vP;
void main(){ float h = vP.y; vec3 c = h > 0.08 ? mix(mid, top, smoothstep(0.08, 0.7, h)) : mix(low, mid, smoothstep(-0.25, 0.08, h));
  float g = pow(max(0.0, dot(normalize(vP), normalize(vec3(0.0, 0.12, -1.0)))), 18.0);
  c += glow * g * 1.4; gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
    });
    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), skyMat);
    this.scene.add(skyDome);
    this.scene.fog = new THREE.Fog(0x7aa6ff, 18, 55);
    const pm = new THREE.PMREMGenerator(R.gl);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.6;
    pm.dispose();
    const hemi = new THREE.HemisphereLight(0xcfe0ff, 0x6a4a8a, 1.2);
    this.scene.add(hemi);
    const key = new THREE.DirectionalLight(0xfff2e0, 2.6);
    key.position.set(3, 7, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = key.shadow.camera.bottom = -4;
    key.shadow.camera.right = key.shadow.camera.top = 4;
    key.shadow.bias = -0.0005;
    this.scene.add(key);
    const rim = new THREE.PointLight(0xb64bff, 40, 12);
    rim.position.set(-2.5, 2.8, -2);
    this.scene.add(rim);
    const rim2 = new THREE.PointLight(0x3ff2ff, 34, 12);
    rim2.position.set(2.5, 1.8, -2.5);
    this.scene.add(rim2);
    // Plattform: glänzende Scheibe mit leuchtendem Ring
    const plat = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.55, 0.35, 48), new THREE.MeshStandardMaterial({ color: 0x1b2246, metalness: 0.6, roughness: 0.25 }));
    plat.position.y = -0.175;
    plat.receiveShadow = true;
    this.scene.add(plat);
    const top = new THREE.Mesh(new THREE.CircleGeometry(1.62, 48), new THREE.MeshStandardMaterial({ color: 0x2a3470, metalness: 0.3, roughness: 0.35 }));
    top.rotation.x = -Math.PI / 2;
    top.position.y = 0.002;
    top.receiveShadow = true;
    this.scene.add(top);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.66, 0.035, 8, 64), new THREE.MeshStandardMaterial({ color: 0x3ff2ff, emissive: 0x3ff2ff, emissiveIntensity: 3 }));
    ring.rotation.x = Math.PI / 2;
    this.scene.add(ring);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.012, 6, 64), new THREE.MeshStandardMaterial({ color: 0xb64bff, emissive: 0xb64bff, emissiveIntensity: 2.5 }));
    ring2.rotation.x = Math.PI / 2;
    ring2.position.y = 0.01;
    this.scene.add(ring2);
    // Schwebende Kristalle (leuchten, Bloom)
    const cg = new THREE.OctahedronGeometry(0.3, 0);
    for (let i = 0; i < 14; i++) {
      const c = i % 2 ? 0xb64bff : 0x3ff2ff;
      const m = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9, metalness: 0.2, roughness: 0.15 }));
      const a = (i / 14) * Math.PI * 2;
      m.position.set(Math.cos(a) * (4 + (i % 3)), 0.5 + (i % 4) * 0.8, -3 + Math.sin(a) * 3 - 3);
      m.scale.set(0.6 + (i % 3) * 0.3, 1.4 + (i % 2), 0.6 + (i % 3) * 0.3);
      this.scene.add(m);
      this.crystals.push(m);
    }
    // Boden: weite, leicht spiegelnde Fläche
    const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 48), new THREE.MeshStandardMaterial({ color: 0x3a4aa0, metalness: 0.1, roughness: 0.6 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.35;
    this.scene.add(floor);
  }

  setCosmetics(cos: Cosmetics): void {
    const key = JSON.stringify(cos);
    if (key === this.cosKey) return;
    this.cosKey = key;
    this.rig?.dispose();
    this.rig = new CharacterRig(cos);
    this.scene.add(this.rig.root);
  }

  /** Gruppenmitglieder neben der eigenen Figur */
  setMates(list: Cosmetics[]): void {
    for (const m of this.mates) m.dispose();
    this.mates.length = 0;
    list.slice(0, 3).forEach((c, i) => {
      const r = new CharacterRig(c);
      this.scene.add(r.root);
      r.root.userData.slot = i;
      this.mates.push(r);
    });
  }

  playEmote(id: number, sec = 4): void {
    this.emote = id;
    this.emoteUntil = this.t + sec;
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    const loop = (now: number): void => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - this.last) / 1000);
      this.last = now;
      this.render(dt);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  private render(dt: number): void {
    this.t += dt;
    this.R.resize();
    const a = this.R.aspect;
    this.cam.aspect = a;
    // Figur bei schmalen Bildschirmen weiter weg
    const dist = a < 0.8 ? 7.5 : 5.2;
    this.cam.position.set(this.offsetX * (a < 0.8 ? 0 : 1), 1.6, dist);
    this.cam.lookAt(this.offsetX * (a < 0.8 ? 0 : 1), 1.0, 0);
    this.cam.updateProjectionMatrix();
    if (this.t > this.emoteUntil) this.emote = -1;
    const st = (x: number, yaw: number, emote: number): CharState => ({
      x,
      y: 0,
      z: 0,
      yaw,
      pitch: 0,
      mode: Mode.Ground,
      crouch: false,
      speed: 0,
      aiming: false,
      firing: false,
      building: false,
      reloading: false,
      using: false,
      reviving: false,
      emote,
      weapon: emote >= 0 ? -1 : this.holding,
      rarity: 0,
      vy: 0,
    });
    this.rig?.update(st(0, this.yaw, this.emote), dt);
    this.mates.forEach((m, i) => {
      const x = (i % 2 === 0 ? -1 : 1) * (1.7 + Math.floor(i / 2) * 1.4);
      m.update(st(x, Math.PI + (i % 2 ? -0.3 : 0.3), -1), dt);
      m.root.position.z = -0.8;
    });
    this.crystals.forEach((c, i) => {
      c.rotation.y += dt * (0.3 + (i % 3) * 0.2);
      c.position.y += Math.sin(this.t * 0.8 + i) * dt * 0.15;
    });
    this.R.draw(this.scene, this.cam, 0.6);
  }
}
