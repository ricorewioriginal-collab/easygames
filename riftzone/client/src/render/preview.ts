// Lobby-Bühne: Figur auf einer schwebenden Plattform mit Riftkristallen (für Hauptmenü und Spind).
import * as THREE from 'three';
import { Mode, type Cosmetics } from '../../../shared/src/types';
import { CharacterRig, type CharState } from './characters';
import type { Renderer3D } from './renderer';
import { Rng } from '../../../shared/src/math';
import { Prop } from '../../../shared/src/props';
import { BlobShadows } from './blobs';
import { makeAirship } from './fx';
import { chestGeometry } from './models';
import { propGeometry } from './props';
import { Sky } from './sky';
import { stylizedTrees } from './stylized';
import { tickSurfaces } from './surfaces';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const ORIGIN = new THREE.Vector3(0, 0, 0);

export class LobbyStage {
  readonly scene = new THREE.Scene();
  readonly cam = new THREE.PerspectiveCamera(38, 1, 0.1, 5000);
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
  /** Hochformat: Figur höher rücken, wenn unten viel Menü liegt */
  offsetY = 0;

  private readonly sky: Sky;
  private readonly ship = makeAirship();
  private readonly fire = new THREE.PointLight(0xff9a3a, 0, 9);
  private readonly blobs = new BlobShadows();

  constructor(private readonly R: Renderer3D) {
    // Klippe im Abendlicht: Wiese, Bäume, Lager und Beute vor Meer und Wolken – aus denselben Bausteinen wie die Insel
    this.sky = new Sky(this.scene);
    this.sky.hour = 17.2;
    this.sky.sunHour = 9.5;
    this.sky.viewDistance = 900;
    const pm = new THREE.PMREMGenerator(R.gl);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    const rim = new THREE.DirectionalLight(0x9ad0ff, 1.5);
    rim.position.set(-4, 3, -5);
    const key = new THREE.DirectionalLight(0xfff0dc, 1.5);
    key.position.set(2.5, 3.5, 6);
    this.scene.add(rim, key);
    const rng = new Rng(5);
    // Hügel
    const g = new THREE.PlaneGeometry(30, 30, 90, 90).rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    const H = (x: number, z: number): number => {
      const d = Math.hypot(x, z * 1.05);
      const n = Math.sin(x * 0.9) * Math.cos(z * 0.8) * 0.1 + Math.sin(x * 2.3 + z * 1.7) * 0.03;
      return d < 2 ? 0 : (d < 9.5 ? n * Math.min(1, (d - 2) / 2) + Math.max(0, -z - 3) * 0.06 : n - (d - 9.5) ** 2 * 1.1);
    };
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        z = pos.getZ(i);
      const y = H(x, z);
      pos.setY(i, y);
      const d = Math.hypot(x, z);
      const path = Math.max(0, 1 - Math.abs(x - Math.sin(z * 0.5) * 0.6) / 1.1);
      const v = 0.92 + rng.next() * 0.12;
      if (y < -1.2) c.setRGB(0.26 * v, 0.22 * v, 0.19 * v);
      else c.setRGB(0.13 * v, 0.3 * v, 0.05 * v).lerp(new THREE.Color(0.38, 0.28, 0.16), path * 0.8 * (d < 9 ? 1 : 0));
      c.toArray(col, i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    const ground = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }));
    ground.receiveShadow = true;
    this.scene.add(ground);
    // Meer
    const sea = new THREE.Mesh(new THREE.CircleGeometry(900, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x1b86b8, roughness: 0.25, metalness: 0.1 }));
    sea.position.y = -16;
    this.scene.add(sea);
    // ferne Inseln
    for (const [x, z, r, h] of [[-120, -230, 60, 34], [150, -300, 90, 52], [20, -420, 130, 40]] as const) {
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9, 2), new THREE.MeshStandardMaterial({ color: 0x4f8a58, roughness: 1, flatShading: true }));
      m.position.set(x, -16 + h / 2, z);
      this.scene.add(m);
    }
    // Gras
    const blades = new THREE.InstancedMesh(new THREE.ConeGeometry(0.03, 0.3, 3).translate(0, 0.13, 0), new THREE.MeshLambertMaterial(), 1500);
    const m4 = new THREE.Matrix4(),
      q = new THREE.Quaternion(),
      e = new THREE.Euler();
    let n = 0;
    while (n < 1500) {
      const a = rng.next() * 6.28,
        r = 1.5 + Math.sqrt(rng.next()) * 8;
      const x = Math.cos(a) * r,
        z = Math.sin(a) * r;
      if (z > 3.6 || Math.abs(x - Math.sin(z * 0.5) * 0.6) < 0.9) continue;
      const s2 = 0.7 + rng.next() * 0.8;
      m4.compose(new THREE.Vector3(x, H(x, z) - 0.03, z), q.setFromEuler(e.set((rng.next() - 0.5) * 0.7, rng.next() * 3, (rng.next() - 0.5) * 0.7)), new THREE.Vector3(s2, s2, s2));
      blades.setMatrixAt(n, m4);
      blades.setColorAt(n++, c.setRGB(0.16 + rng.next() * 0.1, 0.4 + rng.next() * 0.14, 0.06));
    }
    this.scene.add(blades);
    // Bäume, Lager, Kisten
    const T = stylizedTrees();
    for (const [k, x, z, s2] of [['tree0', -4.6, -5.2, 0.62], ['tree2', 5.2, -5.6, 0.56], ['tree1', -7.2, -3.6, 0.72], ['tree1', 7.6, -3, 0.8], ['tree1', 2.6, -8.4, 0.66]] as const) {
      const t = T[k]!;
      const m = new THREE.Mesh(t.geo, t.mats);
      m.position.set(x, H(x, z) - 0.1, z);
      m.scale.setScalar(s2);
      m.rotation.y = x;
      m.castShadow = true;
      this.scene.add(m);
    }
    const pm2 = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
    for (const [k, x, z, ry, tint2] of [[Prop.Tent, -3.7, -2.3, 0.5, 0xffffff], [Prop.Campfire, -1.9, -1.5, 0, 0xffffff], [Prop.Logs, 4.1, -2.6, -0.4, 0xffffff], [Prop.Barrel, 2.9, -2.1, 0, 0x3b7fd0], [Prop.Barrel, 3.5, -1.5, 0.6, 0xe0a030], [Prop.Pallet, -5.1, -0.6, 0.3, 0xffffff], [Prop.Bench2, 5.4, -0.9, -0.9, 0xffffff]] as const) {
      const m = new THREE.Mesh(propGeometry(k), tint2 === 0xffffff ? pm2 : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, color: tint2 }));
      m.position.set(x, H(x, z), z);
      m.rotation.y = ry;
      m.castShadow = m.receiveShadow = true;
      this.scene.add(m);
    }
    const chest = new THREE.Mesh(chestGeometry(), new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xffc23a, emissive: 0x4a2c00, roughness: 0.4 }));
    chest.position.set(1.9, H(1.9, -1), -1);
    chest.rotation.y = -0.5;
    this.scene.add(chest);
    this.fire.position.set(-1.9, 0.6, -1.5);
    this.scene.add(this.fire, this.blobs.mesh);
    // Riftkristalle
    for (const [x, z, s2] of [[-2.9, -4.4, 1], [3.2, -4.6, 0.8], [6.3, -1.9, 0.5]] as const) {
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0).scale(1, 2.2, 1), new THREE.MeshStandardMaterial({ color: 0xb064ff, emissive: 0x7a2aff, emissiveIntensity: 0.9, roughness: 0.2 }));
      m.position.set(x, H(x, z) + 1.6, z);
      m.scale.setScalar(s2);
      this.scene.add(m);
      this.crystals.push(m);
    }
    this.ship.scale.setScalar(0.5);
    this.scene.add(this.ship);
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
    const tall = a < 0.8;
    // Hochformat: Figur in der oberen Bildhälfte (unten liegt das Menü)
    this.cam.fov = tall ? 44 : 34;
    const dist = tall ? 6.4 : 5.6;
    const ox = tall ? 0 : this.offsetX;
    const sway = Math.sin(this.t * 0.25) * 0.12;
    this.cam.position.set(ox + sway, 1.45, dist);
    this.cam.lookAt(ox, tall ? 0.35 - this.offsetY : 1.02, 0);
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
      c.rotation.y += dt * (0.4 + i * 0.1);
      c.position.y += Math.sin(this.t * 0.9 + i * 2) * dt * 0.12;
    });
    this.fire.intensity = 9 + Math.sin(this.t * 13) * 2 + Math.sin(this.t * 7.3) * 2;
    const st2 = (this.t * 5) % 520;
    this.ship.position.set(-230 + st2, 58 + Math.sin(this.t * 0.3) * 2, -210);
    this.ship.rotation.y = -Math.PI / 2;
    const prop = this.ship.getObjectByName('prop');
    if (prop) prop.rotation.z += dt * 18;
    this.sky.setShadows(this.R.profile.shadows, Math.min(1024, this.R.profile.shadowSize));
    this.sky.update(dt, ORIGIN);
    this.scene.environmentIntensity = 0.45;
    this.blobs.begin();
    this.blobs.add(0, 0, 0, 0);
    this.mates.forEach((m) => this.blobs.add(m.root.position.x, 0, m.root.position.z, 0));
    this.blobs.end();
    tickSurfaces(dt);
    this.R.draw(this.scene, this.cam, 0.18);
  }
}
