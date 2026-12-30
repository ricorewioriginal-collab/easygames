// 3D-Stadtansicht von Lumenau: Kamera, Licht, Gebäude, Straßen, Verkehr, Wetter, Effekte und Filmkamera.
// Liest den Spielstand nur – Änderungen laufen ausschließlich über City (Regeln).
import * as THREE from 'three';
import { BUILDING } from '../catalogs/buildings';
import { CROP } from '../catalogs/items';
import { City, footprint, isBeach, isWater, key, MAP, SECTOR, SECTORS } from '../core/city';
import type { Building, BuildingDef, Rot } from '../core/types';
import type { Look } from '../story/cast';
import { AVATAR_LOOKS } from '../story/cast';
import { position, spawn, step, type Walker } from '../world/traffic';
import { Character, type Act, type Face } from './characters';
import { Environment, glowTexture, LIGHT_POS, outerHeight, shoreX } from './environment';
import { cityMaterial, newUniforms } from './materials';
import { animSpec, buildingGeometry, carGeometry, cropGeometry, planeShape, scaffoldGeometry, type AnimPart } from './models';
import { Parts } from './parts';
import { Post } from './post';
import { daylight, weatherAt, type Season, type Weather } from './season';

export type Quality = 'low' | 'medium' | 'high';
export type LootKind = 'coin' | 'xp' | 'good' | 'piece';

const ICONS: Record<string, string> = {
  rent: '🪙', cash: '💵', harvest: '🌾', withered: '🥀', supply: '📦', ready: '✅', materials: '🧱', noroad: '🚧', plant: '🌱', help: '🤝', moment: '❗', light: '🔆',
};
const ICON_COLOR: Record<string, [string, string]> = {
  rent: ['#fff3c4', '#f2a81c'], cash: ['#dff7dc', '#3fa45a'], supply: ['#ffe9d2', '#e8813a'], ready: ['#dff7dc', '#3fa45a'], withered: ['#eee6d8', '#9a8354'], moment: ['#ffe0ea', '#f0456e'], light: ['#fff3c4', '#f2a81c'], noroad: ['#ffe1dc', '#d8432f'], help: ['#ffe0ea', '#f0456e'],
};

function bubbleTexture(emoji: string, kind: string): THREE.Texture {
  const [a, b] = ICON_COLOR[kind] ?? ['#ffffff', '#3f7fb8'];
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  g.shadowColor = 'rgba(10,20,40,.4)';
  g.shadowBlur = 8;
  g.shadowOffsetY = 4;
  g.fillStyle = b;
  g.beginPath();
  g.arc(64, 54, 45, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.moveTo(48, 92);
  g.lineTo(64, 116);
  g.lineTo(80, 92);
  g.fill();
  g.shadowColor = 'transparent';
  const gr = g.createLinearGradient(0, 14, 0, 94);
  gr.addColorStop(0, '#ffffff');
  gr.addColorStop(1, a);
  g.fillStyle = gr;
  g.beginPath();
  g.arc(64, 54, 38, 0, Math.PI * 2);
  g.fill();
  g.font = '48px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(emoji, 64, 57);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Straßenkachel: Gehwege mit Platten, Asphalt mit Körnung, Markierungen, runde Kurven. Bits: 1=+x, 2=−x, 4=+y, 8=−y */
function roadTexture(mask: number, rough: boolean): THREE.Texture {
  const S = 256, c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d')!;
  let seed = mask * 977 + 13;
  const rnd = (): number => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) >> 8) / 0x7fffff;
  const W = 44; // Gehwegbreite
  g.fillStyle = rough ? '#dcdcdc' : '#c9c1b2';
  g.fillRect(0, 0, S, S);
  if (!rough) for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '255,250,235' : '90,80,65'},${rnd() * 0.12})`; g.fillRect(i * 32 + 1, j * 32 + 1, 30, 30); }
  if (!rough) { g.strokeStyle = 'rgba(90,80,66,.35)'; g.lineWidth = 1.5; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, S); g.moveTo(0, i * 32); g.lineTo(S, i * 32); g.stroke(); } }
  const n = [1, 2, 4, 8].filter((b) => mask & b).length;
  const straight = mask === 3 || mask === 12;
  const bend = n === 2 && !straight;
  const bx = mask & 1 ? S : 0, by = mask & 4 ? S : 0;
  const lane = (): void => {
    g.beginPath();
    if (bend) {
      g.arc(bx, by, S - W, 0, Math.PI * 2);
      g.arc(bx, by, W, 0, Math.PI * 2, true);
    } else {
      const r = n < 2 ? 40 : 6;
      g.roundRect(W, W, S - 2 * W, S - 2 * W, r);
      if (mask & 1) g.rect(S / 2, W, S / 2, S - 2 * W);
      if (mask & 2) g.rect(0, W, S / 2, S - 2 * W);
      if (mask & 4) g.rect(W, S / 2, S - 2 * W, S / 2);
      if (mask & 8) g.rect(W, 0, S - 2 * W, S / 2);
    }
  };
  if (!rough) { g.strokeStyle = '#eee7d8'; g.lineWidth = 11; lane(); g.stroke(); }
  g.fillStyle = rough ? '#a8a8a8' : '#565b62';
  lane();
  g.fill();
  g.save();
  lane();
  g.clip();
  for (let i = 0; i < 2600; i++) { const v = rnd(); g.fillStyle = rough ? `rgba(${v < 0.5 ? 60 : 230},${v < 0.5 ? 60 : 230},${v < 0.5 ? 60 : 230},.12)` : `rgba(${v < 0.5 ? '20,24,30' : '190,196,204'},${0.05 + rnd() * 0.1})`; g.fillRect(rnd() * S, rnd() * S, 2, 2); }
  if (!rough) {
    g.strokeStyle = 'rgba(30,34,40,.35)'; g.lineWidth = 1.5;
    if (mask % 3 === 0) { g.beginPath(); g.moveTo(60 + rnd() * 60, 50); g.lineTo(110 + rnd() * 30, 120); g.lineTo(100 + rnd() * 60, 200); g.stroke(); }
    g.strokeStyle = '#f6efd6';
    g.fillStyle = '#f6efd6';
    if (bend) { g.setLineDash([26, 22]); g.lineWidth = 5; g.beginPath(); g.arc(bx, by, S / 2, 0, Math.PI * 2); g.stroke(); }
    else if (straight || n === 1) { g.setLineDash([34, 30]); g.lineDashOffset = -15; g.lineWidth = 5; g.beginPath(); if (mask & 3) { g.moveTo(mask & 2 ? 0 : S / 2, S / 2); g.lineTo(mask & 1 ? S : S / 2, S / 2); } else { g.moveTo(S / 2, mask & 8 ? 0 : S / 2); g.lineTo(S / 2, mask & 4 ? S : S / 2); } g.stroke(); }
    else if (n > 2) for (let i = 0; i < 6; i++) {
      const o = W + 12 + i * 26;
      if (mask & 1) g.fillRect(S - 34, o, 26, 13);
      if (mask & 2) g.fillRect(8, o, 26, 13);
      if (mask & 4) g.fillRect(o, S - 34, 13, 26);
      if (mask & 8) g.fillRect(o, 8, 13, 26);
    }
    if (n > 2 || mask === 0) { g.setLineDash([]); g.fillStyle = '#474c53'; g.beginPath(); g.arc(S / 2 + 20, S / 2 - 16, 15, 0, 7); g.fill(); g.strokeStyle = '#6a7078'; g.lineWidth = 2; g.stroke(); }
  }
  g.restore();
  const t = new THREE.CanvasTexture(c);
  if (!rough) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Baumkronen je Jahreszeit: Laub- und Nadelbäume. */
const CROWNS: Record<Season, [string[], string[]]> = {
  spring: [['#62ad42', '#72bb4c', '#549c3c', '#f2b3cc', '#f7cbdc'], ['#2f6f3d', '#377a45', '#2a6536']],
  summer: [['#529d3b', '#5da944', '#478f35', '#6db24e'], ['#2f6b3a', '#34713f', '#2a6234']],
  autumn: [['#de7a2a', '#e6b53a', '#c04a30', '#7d9c3a', '#ec922f'], ['#2f6b3a', '#34713f', '#2a6234']],
  winter: [['#b9ada1', '#d6dde2', '#c9c1b8'], ['#4d7a62', '#5d8a72', '#3f6e52']],
};
const attachAnims = (mesh: THREE.Mesh, def: BuildingDef, mat: THREE.Material): { m: THREE.Mesh; part: AnimPart }[] =>
  (animSpec(def)?.parts ?? []).map((part) => {
    const m = new THREE.Mesh(part.geo, mat);
    m.position.set(...part.at);
    m.castShadow = mesh.castShadow;
    m.userData.uid = mesh.userData.uid;
    mesh.add(m);
    return { m, part };
  });

function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface BMesh {
  mesh: THREE.Mesh;
  key: string;
  anims?: { m: THREE.Mesh; part: AnimPart }[];
  smoke?: THREE.Vector3[];
  working?: boolean;
  icon?: THREE.Sprite;
  iconKind?: string;
  crop?: THREE.Mesh;
  cropKey?: string;
  popT?: number;
  top: number;
}
interface Loot {
  m: THREE.Mesh;
  v: THREE.Vector3;
  t: number;
  hold: number;
  fly: number;
  from: THREE.Vector3;
  kind: LootKind;
  done: (x: number, y: number, manual: boolean) => void;
}
export interface Tag {
  id: string;
  ch: Character;
  name?: string;
}
/** Filmkamera: überschreibt die Spielkamera, solange gesetzt. */
export interface CineCam {
  pos: THREE.Vector3;
  look: THREE.Vector3;
  fov: number;
}
const LOOT_GEO: Partial<Record<LootKind, THREE.BufferGeometry>> = {};
function lootGeo(k: LootKind): THREE.BufferGeometry {
  let g = LOOT_GEO[k];
  if (!g) {
    const p = new Parts();
    p.glow = 0;
    if (k === 'coin') p.s('metal').add(new THREE.CylinderGeometry(0.13, 0.13, 0.035, 20), '#ffc52e', 0, 0, 0, 0, Math.PI / 2).add(new THREE.TorusGeometry(0.13, 0.014, 6, 22), '#ffe08a').s('plain').add(new THREE.CylinderGeometry(0.07, 0.07, 0.042, 5), '#fff0b0', 0, 0, 0, 0, Math.PI / 2);
    else if (k === 'xp') { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.065 : 0.15, a = (i / 10) * Math.PI * 2 + Math.PI / 2; if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } p.s('plain').add(new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1 }).translate(0, 0, -0.02), '#5cc8ff'); }
    else if (k === 'good') { p.s('wood').bev(0.2, 0.17, 0.2, '#c08a52', 0, -0.085, 0).bev(0.215, 0.03, 0.215, '#8a5a35', 0, 0.055, 0).bev(0.215, 0.03, 0.215, '#8a5a35', 0, -0.085, 0); }
    else p.s('plain').add(new THREE.OctahedronGeometry(0.15), '#c79bff').add(new THREE.OctahedronGeometry(0.09), '#ffffff', 0, 0.0, 0, 0.7);
    g = LOOT_GEO[k] = p.build();
  }
  return g;
}

export class World {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  /** Symbole liegen über dem fertigen Bild: gestochen scharf und von Unschärfe und Licht unberührt. */
  private overlay = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(24, 1, 1, 420);
  readonly target = new THREE.Vector3(24, 0, 24);
  private shown = new THREE.Vector3(24, 0, 24);
  zoom = 1;
  private zoomShown = 1;
  yaw = 0;
  private yawShown = 0;
  private city: City;
  readonly u = newUniforms();
  private mat = cityMaterial(this.u);
  private ghostMat = cityMaterial(this.u, false, true);
  private lampMat = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: '#ff9a3d', emissiveIntensity: 0.9, roughness: 0.6 });
  readonly env: Environment;
  private post: Post | null = null;
  private bmeshes = new Map<number, BMesh>();
  private decoInst = new Map<string, { m: THREE.InstancedMesh; uids: number[] }>();
  private decoKey = '';
  private decoUids = new Set<number>();
  private roadMeshes: THREE.InstancedMesh[] = [];
  private roadMats: THREE.MeshStandardMaterial[] = [];
  private lampMesh: THREE.InstancedMesh | null = null;
  private poolMesh: THREE.InstancedMesh | null = null;
  private poolMat = new THREE.MeshBasicMaterial({ map: glowTexture(), color: '#ffc276', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 });
  private roadsKey = '';
  private sectorsKey = '';
  private forest: THREE.InstancedMesh[] = [];
  private grass: THREE.InstancedMesh | null = null;
  private grassKey = '';
  private sun = new THREE.DirectionalLight('#fff4dc', 3);
  private hemi = new THREE.HemisphereLight('#dff1ff', '#8a9a68', 0.5);
  private iconMats = new Map<string, THREE.SpriteMaterial>();
  private ghost: THREE.Mesh | null = null;
  private ghostTiles: THREE.Mesh | null = null;
  private highlight: THREE.Mesh;
  private sectorLines: THREE.Group | null = null;
  private cars: { w: Walker; m: THREE.Mesh; a: number }[] = [];
  private people: { w: Walker; ch: Character; life?: number }[] = [];
  private tags = new Map<string, Tag>();
  private birds: { g: THREE.Group; a: number; r: number; c: THREE.Vector3 }[] = [];
  private train = new THREE.Group();
  private ship = new THREE.Group();
  private plane = new THREE.Group();
  private boats: THREE.Mesh[] = [];
  private rnd = rng(7);
  time = 0;
  private raycaster = new THREE.Raycaster();
  private groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  quality: Quality = 'medium';
  /** Zusätzliche Verkleinerung der Auflösung für sehr schwache Geräte. */
  resScale = 1;
  /** Nur für automatische Tests ohne Grafikkarte (?fast=1): kein Wald, kleine Auflösung. */
  static fast = typeof location !== 'undefined' && new URLSearchParams(location.search).has('fast');
  dayNight = false;
  paused = false;
  weatherOn = true;
  season: Season = 'summer';
  private precip: THREE.LineSegments | THREE.Points | null = null;
  private precipKind: Weather = 'clear';
  private precipVel: Float32Array | null = null;
  private wetK = 0;
  private weatherCheck = 0;
  private wantWeather: Weather = 'clear';
  private loots: Loot[] = [];
  private sparks: { p: THREE.Points; v: Float32Array; life: number; max: number; g: number }[] = [];
  private fireworksT = 0;
  // Regie
  cine: CineCam | null = null;
  mood: 'day' | 'dusk' | 'night' | null = null;
  private moodK = 1;
  private moodDusk = 0;
  storm = false;
  private flashK = 0;
  private shakeK = 0;
  private stormT = 2;
  private shadowTick = 0;
  /** Beim Besuch: eigene Symbole statt des Spielzustands. */
  statusFor: ((b: Building) => string | undefined) | null = null;
  /** Symbol über dem Leuchtturm (Material wird gebraucht). */
  private lightIcon: THREE.Sprite;

  constructor(canvas: HTMLCanvasElement, city: City) {
    this.city = city;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.scene.fog = new THREE.Fog('#9fd7f2', 60, 220);
    this.env = new Environment(this.u, this.mat, this.renderer);
    this.scene.add(this.env.group, this.hemi, this.sun, this.sun.target);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.035;
    this.sun.shadow.camera.near = 1;
    this.sun.shadow.camera.far = 150;
    this.setupLife();
    this.highlight = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.45, depthWrite: false }));
    this.highlight.visible = false;
    this.lightIcon = new THREE.Sprite(this.iconMat('light'));
    this.lightIcon.position.copy(LIGHT_POS).setY(6.6);
    this.lightIcon.scale.setScalar(1.5);
    this.lightIcon.visible = false;
    this.lightIcon.userData.landmark = 'light';
    this.lightIcon.renderOrder = 10;
    this.scene.add(this.highlight);
    this.overlay.add(this.lightIcon);
    this.setCity(city);
  }

  setCity(city: City): void {
    this.city = city;
    for (const b of this.bmeshes.values()) this.disposeB(b);
    this.bmeshes.clear();
    this.roadsKey = this.sectorsKey = this.decoKey = this.grassKey = '';
    for (const c of this.cars) this.scene.remove(c.m);
    for (const p of this.people) this.scene.remove(p.ch.root);
    this.cars = [];
    this.people = [];
    this.clearLoot();
    this.target.set(24, 0, 24);
    this.shown.copy(this.target);
    this.sync();
  }

  setQuality(q: Quality): void {
    this.quality = q;
    const dpr = Math.min(window.devicePixelRatio || 1, q === 'high' ? 2 : q === 'medium' ? 1.5 : 1);
    this.renderer.setPixelRatio(dpr * this.resScale);
    if (this.mat.userData.lite !== (q === 'low')) { this.mat.userData.lite = q === 'low'; this.mat.needsUpdate = true; }
    const on = q !== 'low';
    const mats = this.renderer.shadowMap.enabled !== on;
    this.renderer.shadowMap.enabled = on;
    this.sun.castShadow = on;
    const s = q === 'high' ? 4096 : 2048;
    this.sun.shadow.mapSize.set(s, s);
    this.sun.shadow.map?.dispose();
    this.sun.shadow.map = null;
    if (mats) this.scene.traverse((o) => { const m = o as THREE.Mesh; if (m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => (x.needsUpdate = true)); });
    this.post?.dispose();
    this.post = null;
    if (this.precipKind !== 'clear') this.buildPrecip(this.precipKind);
    this.grassKey = '';
    this.resize();
    if (on) {
      try {
        this.post = new Post(this.renderer, this.scene, this.camera, q === 'high');
      } catch {
        this.post = null; // Gerät kann keine Gleitkomma-Ziele: ohne Nachbearbeitung weiter
      }
    }
    this.sync();
  }
  resize(): void {
    const el = this.renderer.domElement;
    const w = el.clientWidth || window.innerWidth, h = el.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.post?.resize();
  }

  // ---------------------------------------------------------------- Aufbau
  private setupLife(): void {
    const wing = new Parts().s('cloth').add(new THREE.ConeGeometry(0.05, 0.4, 3).rotateZ(-Math.PI / 2).scale(1, 0.25, 1), '#f7f8f9', 0.2, 0, 0).add(new THREE.ConeGeometry(0.05, 0.4, 3).rotateZ(Math.PI / 2).scale(1, 0.25, 1), '#f7f8f9', -0.2, 0, 0).ell(0.035, 0.03, 0.11, '#ffffff', 0, 0, 0, 8).build();
    for (let i = 0; i < 5; i++) {
      const g = new THREE.Group();
      for (let j = 0; j < 4; j++) {
        const m = new THREE.Mesh(wing, this.mat);
        m.position.set((j % 2 ? 1 : -1) * j * 0.35, 0, -j * 0.4);
        g.add(m);
      }
      this.birds.push({ g, a: this.rnd() * 6, r: 5 + this.rnd() * 12, c: i < 3 ? new THREE.Vector3(-1 + this.rnd() * 6, 4 + this.rnd() * 3, 10 + this.rnd() * 26) : new THREE.Vector3(20 + this.rnd() * 20, 8, 20 + this.rnd() * 20) });
      this.scene.add(g);
    }
    // Zug: Dampflok mit Wagen
    const loco = new Parts().s('metal').bev(1.15, 0.1, 0.42, '#2b2f36', 0, 0.12, 0).add(new THREE.CylinderGeometry(0.17, 0.17, 0.75, 18), '#b3322a', 0.17, 0.42, 0, 0, 0, Math.PI / 2).bev(0.38, 0.5, 0.44, '#b3322a', -0.36, 0.2, 0).bev(0.46, 0.04, 0.52, '#2b2f36', -0.36, 0.7, 0).cyl(0.055, 0.04, 0.2, '#2b2f36', 0.42, 0.55, 0, 12).ell(0.07, 0.07, 0.07, '#d8b65a', 0.12, 0.6, 0, 10);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) loco.add(new THREE.CylinderGeometry(0.095, 0.095, 0.04, 16), '#c8a24e', -0.42 + i * 0.27, 0.12, s * 0.2, 0, Math.PI / 2);
    loco.glow = 1; loco.s('plain').ell(0.035, 0.05, 0.05, '#fff6d8', 0.56, 0.44, 0, 8);
    this.train.add(new THREE.Mesh(loco.build(), this.mat));
    for (let i = 0; i < 4; i++) {
      const p = new Parts().s('metal').bev(1.02, 0.08, 0.42, '#2b2f36', 0, 0.12, 0);
      if (i < 2) { p.s('metal').bev(1.0, 0.42, 0.44, ['#1f5f7a', '#1f5f7a'][i]!, 0, 0.2, 0).bev(1.04, 0.05, 0.48, '#e9e2d4', 0, 0.62, 0); p.glow = 0.9; for (let k = 0; k < 5; k++) for (const s of [-1, 1]) p.s('glass').box(0.13, 0.15, 0.02, '#8fc0da', -0.38 + k * 0.19, 0.38, s * 0.222); p.glow = 0; }
      else { p.s('wood').bev(1.0, 0.24, 0.42, '#8a5a35', 0, 0.2, 0); for (let k = 0; k < 5; k++) p.s('wood').add(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 9), '#b98a5a', 0, 0.45 + Math.floor(k / 3) * 0.1, -0.13 + (k % 3) * 0.13, 0, 0, Math.PI / 2); }
      for (const x of [-0.32, 0.32]) for (const s of [-1, 1]) p.s('metal').add(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 14), '#4a5158', x, 0.1, s * 0.2, 0, Math.PI / 2);
      const m = new THREE.Mesh(p.build(), this.mat);
      m.position.x = -1.24 - i * 1.12;
      this.train.add(m);
    }
    const track = new Parts();
    for (const s of [-1, 1]) track.s('metal').box(MAP + 60, 0.05, 0.03, '#aeb7be', 0, 0.02, s * 0.2);
    track.s('stone').box(MAP + 60, 0.03, 0.9, '#a39c90', 0, -0.02, 0);
    for (let i = -MAP / 2 - 30; i < MAP / 2 + 30; i += 0.36) track.s('wood').box(0.12, 0.03, 0.62, '#6d5238', i, 0.005, 0);
    const tm = new THREE.Mesh(track.build(), this.mat);
    tm.position.set(MAP / 2 + 34, 0, -1.6);
    tm.receiveShadow = true;
    this.scene.add(tm);
    // Frachter
    const sp = new Parts();
    sp.s('metal').ell(1.75, 0.42, 0.46, '#1f3f5c', 0, 0.12, 0, 22).box(2.6, 0.05, 0.72, '#b98a5a', -0.05, 0.33, 0).box(3.2, 0.05, 0.05, '#c8432f', 0, 0.02, 0.44).box(3.2, 0.05, 0.05, '#c8432f', 0, 0.02, -0.44);
    sp.s('plain').bev(0.5, 0.42, 0.56, '#fbfaf6', -1.0, 0.36, 0).bev(0.38, 0.2, 0.46, '#fbfaf6', -1.0, 0.78, 0).s('metal').cyl(0.08, 0.09, 0.3, '#c8432f', -1.15, 0.98, 0, 12);
    sp.glow = 0.9; for (let k = 0; k < 3; k++) sp.s('glass').box(0.02, 0.09, 0.1, '#8fc0da', -0.8, 0.85, -0.14 + k * 0.14); sp.glow = 0;
    const cc = ['#c8432f', '#2f7fb5', '#4a9a52', '#ee8b2d', '#e9e2d4', '#7a5ea8'];
    for (let i = 0; i < 12; i++) sp.s('metal').bev(0.42, 0.18, 0.2, cc[(i * 5) % 6]!, -0.4 + (i % 4) * 0.46, 0.37 + Math.floor(i / 8) * 0.19, i % 8 < 4 ? -0.13 : 0.13);
    this.ship.add(new THREE.Mesh(sp.build(), this.mat));
    const pl = new Parts();
    planeShape(pl, '#2e86de');
    this.plane.add(new THREE.Mesh(pl.build(), this.mat));
    this.plane.scale.setScalar(1.7);
    this.plane.visible = false;
    // Segelboote draußen auf dem Meer (kommen mit dem Licht zurück)
    for (let i = 0; i < 6; i++) {
      const b = new Parts().s('wood').ell(0.55, 0.16, 0.18, ['#c8432f', '#f7f5ef', '#2f7fb5'][i % 3]!, 0, 0.04, 0, 14).cyl(0.014, 0.018, 1.2, '#b98a5a', 0.05, 0.1, 0, 6);
      const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(-0.5, 0.05); s.lineTo(0, 1.05); s.closePath();
      b.s('cloth').add(new THREE.ShapeGeometry(s), '#fffaf0', 0.03, 0.2, 0.01).add(new THREE.ShapeGeometry(s).rotateY(Math.PI), '#fffaf0', 0.09, 0.2, 0.012);
      b.glow = 1; b.s('plain').ell(0.03, 0.03, 0.03, '#ffe2a0', 0.05, 1.32, 0, 6);
      const m = new THREE.Mesh(b.build(), this.mat);
      m.position.set(-14 - this.rnd() * 26, 0, 2 + i * 8);
      this.boats.push(m);
      this.scene.add(m);
    }
    this.scene.add(this.train, this.ship, this.plane);
    for (const g of [this.train, this.ship, this.plane]) g.traverse((o) => { o.castShadow = true; });
  }

  setSeason(s: Season): void {
    if (s === this.season) return;
    this.season = s;
    this.sectorsKey = this.grassKey = '';
    this.sync();
  }

  private spots(): { x: number; z: number; y: number; s: number }[] {
    const r = rng(23), out: { x: number; z: number; y: number; s: number }[] = [];
    for (let x = 0; x < MAP; x++) for (let y = 0; y < MAP; y++) {
      if (this.city.isUnlocked(x, y) || isWater(x, y) || isBeach(x, y)) continue;
      if (r() < 0.34) out.push({ x: x + 0.2 + r() * 0.6, z: y + 0.2 + r() * 0.6, y: 0, s: r() });
    }
    for (let i = 0; i < 900; i++) {
      const x = r() * 110 + 4, z = r() * 150 - 50;
      const k = r();
      if ((x < MAP + 1 && z > -3.2 && z < MAP + 1) || (z > -3.4 && z < 0.4) || x < shoreX(z) + 9) continue;
      const y = outerHeight(x, z);
      if (y > 14) continue;
      out.push({ x, z, y: y - 0.05, s: k });
    }
    return out;
  }
  private buildForest(): void {
    for (const f of this.forest) { this.scene.remove(f); f.dispose(); }
    this.forest = [];
    const trunk = (World.fg ??= {
      trunk: new Parts().s('wood').cyl(0.035, 0.065, 0.42, '#7a5a42', 0, 0, 0, 6).build(),
      fir: new Parts().s('leaf').cone(0.4, 0.5, '#ffffff', 0, 0.2, 0, 9).cone(0.32, 0.46, '#ffffff', 0, 0.46, 0, 9, 0.4).cone(0.22, 0.42, '#ffffff', 0, 0.74, 0, 8, 0.8).build(),
      oak: new Parts().s('leaf').blob(0.33, '#ffffff', 0, 0.68, 0, 0.2, 1).blob(0.24, '#ffffff', 0.18, 0.82, 0.08, 0.2, 1).blob(0.22, '#ffffff', -0.17, 0.78, -0.1, 0.2, 1).build(),
    });
    const [leafy, conifer] = CROWNS[this.season];
    const rc = rng(41), all = this.spots(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(), up = new THREE.Vector3(0, 1, 0);
    const mk = (geo: THREE.BufferGeometry, list: typeof all, colors?: string[]): void => {
      if (!list.length) return;
      const im = new THREE.InstancedMesh(geo, this.mat, list.length);
      list.forEach((t, i) => {
        const k = 0.85 + t.s * 0.75;
        im.setMatrixAt(i, m4.compose(new THREE.Vector3(t.x, t.y, t.z), q.setFromAxisAngle(up, t.s * 40), new THREE.Vector3(k, k * (0.9 + ((t.s * 7) % 1) * 0.3), k)));
        if (colors) im.setColorAt(i, col.set(colors[Math.floor(rc() * colors.length)]!));
      });
      im.castShadow = im.receiveShadow = true;
      this.scene.add(im);
      this.forest.push(im);
    };
    mk(trunk.trunk, all);
    mk(trunk.fir, all.filter((s) => s.s < 0.45), conifer);
    mk(trunk.oak, all.filter((s) => s.s >= 0.45), leafy);
  }
  private static fg: { trunk: THREE.BufferGeometry; fir: THREE.BufferGeometry; oak: THREE.BufferGeometry } | null = null;

  /** Grasbüschel und Blümchen auf freien eigenen Feldern (nur „Hoch“ und „Mittel“). */
  private buildGrass(): void {
    if (this.grass) { this.scene.remove(this.grass); this.grass.geometry.dispose(); this.grass.dispose(); this.grass = null; }
    if (this.quality === 'low' || this.season === 'winter') return;
    const r = rng(77), per = this.quality === 'high' ? 7 : 3, occ = this.city.occupancy(), roads = this.city.roads();
    const at: [number, number][] = [];
    for (let x = 0; x < MAP; x++) for (let y = 0; y < MAP; y++) {
      for (let i = 0; i < per; i++) { const a = x + r(), b = y + r(); if (this.city.isUnlocked(x, y) && !isWater(x, y) && !isBeach(x, y) && !occ.has(key(x, y)) && !roads.has(key(x, y))) at.push([a, b]); }
    }
    if (!at.length) return;
    const p = new Parts().s('leaf');
    for (let i = 0; i < 4; i++) p.add(new THREE.ConeGeometry(0.012, 0.13, 3), '#ffffff', Math.cos(i * 1.7) * 0.03, 0.055, Math.sin(i * 1.7) * 0.03, i, 0.25 * Math.cos(i * 2.1), 0.25 * Math.sin(i * 2.3));
    const im = new THREE.InstancedMesh(p.build(), this.mat, at.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), up = new THREE.Vector3(0, 1, 0);
    const base = this.season === 'autumn' ? ['#a8b04a', '#b9b45a'] : ['#79b944', '#8fcf58', '#6cab3d'];
    at.forEach(([x, z], i) => { const k = 0.7 + r() * 0.8, f = r() < 0.07; im.setMatrixAt(i, m4.compose(new THREE.Vector3(x, 0, z), q.setFromAxisAngle(up, r() * 6), new THREE.Vector3(k, k, k))); im.setColorAt(i, c.set(f ? ['#fff', '#ffd15c', '#ff8fb0', '#c9a6ff'][Math.floor(r() * 4)]! : base[Math.floor(r() * base.length)]!)); });
    im.receiveShadow = true;
    this.grass = im;
    this.scene.add(im);
  }

  private iconMat(kind: string): THREE.SpriteMaterial {
    let m = this.iconMats.get(kind);
    if (!m) {
      m = new THREE.SpriteMaterial({ map: bubbleTexture(ICONS[kind] ?? CROP.get(kind)?.icon ?? '❔', CROP.has(kind) ? 'ready' : kind), depthTest: false, transparent: true, toneMapped: false, fog: false });
      this.iconMats.set(kind, m);
    }
    return m;
  }
  private disposeB(b: BMesh): void {
    this.scene.remove(b.mesh);
    if (b.icon) this.overlay.remove(b.icon);
  }
  private placeMesh(m: THREE.Object3D, def: BuildingDef, x: number, y: number, rot: Rot): void {
    const { w, h } = footprint(def, rot);
    m.position.set(x + w / 2, 0, y + h / 2);
    m.rotation.y = -rot * (Math.PI / 2);
  }

  /** Gleicht Szene und Spielstand ab (günstig, nur Änderungen werden neu erzeugt). */
  sync(): void {
    const c = this.city;
    const sk = c.s.sectors.join('|') + this.season;
    if (sk !== this.sectorsKey) {
      this.sectorsKey = sk;
      this.env.drawGround((x, y) => c.isUnlocked(x, y), this.season);
      this.env.buildOuter(this.season);
      if (!World.fast) this.buildForest();
      this.grassKey = '';
    }
    this.env.setLight(c.s.light.stage);
    this.lightIcon.visible = !this.statusFor && !this.cine && c.lightOpen();
    const rk = c.s.roads.join('|');
    if (rk !== this.roadsKey) { this.roadsKey = rk; this.buildRoads(); }
    const gk = `${sk}#${rk.length}#${c.s.buildings.map((b) => `${b.x},${b.y}`).join('|')}#${this.quality}`;
    if (gk !== this.grassKey) { this.grassKey = gk; this.buildGrass(); }
    // Ruhige Deko als Instanzen, alles andere einzeln
    const deco: Building[] = [];
    const seen = new Set<number>();
    for (const b of c.s.buildings) {
      const def = BUILDING.get(b.def)!;
      if (def.cat === 'decoration' && b.state === 'done' && !animSpec(def)) { deco.push(b); continue; }
      seen.add(b.uid);
      const k = `${b.def}|${b.x}|${b.y}|${b.rot}|${b.state === 'done' ? 'd' : 's'}|${b.lvl ?? 1}`;
      let bm = this.bmeshes.get(b.uid);
      if (!bm || bm.key !== k) {
        const fresh = !bm;
        if (bm) this.disposeB(bm);
        const geo = b.state === 'done' ? buildingGeometry(def) : scaffoldGeometry(def.w, def.h);
        const mesh = new THREE.Mesh(geo, this.mat);
        mesh.castShadow = mesh.receiveShadow = true;
        mesh.userData.uid = b.uid;
        this.placeMesh(mesh, def, b.x, b.y, b.rot);
        this.scene.add(mesh);
        bm = { mesh, key: k, top: geo.boundingBox!.max.y };
        if ((b.lvl ?? 1) > 1 && b.state === 'done') this.addLevelFlags(mesh, def, b.lvl!);
        if (b.state === 'done') {
          bm.anims = attachAnims(mesh, def, this.mat);
          const sm = animSpec(def)?.smoke;
          if (sm?.length) { mesh.updateMatrixWorld(true); bm.smoke = sm.map(([x, y, z]) => mesh.localToWorld(new THREE.Vector3(x, y, z))); }
        }
        this.bmeshes.set(b.uid, bm);
        if (!fresh || b.state !== 'done') { bm.popT = 0; if (this.time > 1) this.dust(mesh.position.x, mesh.position.z, def.w * 0.5); }
      }
      this.updateStatus(b, bm, def);
    }
    for (const [uid, bm] of this.bmeshes) if (!seen.has(uid)) { this.disposeB(bm); this.bmeshes.delete(uid); }
    const dk = deco.map((b) => `${b.uid}${b.def}${b.x},${b.y},${b.rot}`).join('|');
    if (dk !== this.decoKey) { this.decoKey = dk; this.buildDeco(deco); }
  }
  /** Ausbaustufen sichtbar machen: goldene Sterne auf Fahnenstangen am Grundstück. */
  private addLevelFlags(mesh: THREE.Mesh, def: BuildingDef, lvl: number): void {
    const p = new Parts();
    for (let i = 1; i < lvl; i++) {
      const x = def.w / 2 - 0.1, z = def.h / 2 - 0.12 - (i - 1) * 0.2;
      p.s('metal').cyl(0.008, 0.01, 0.6, '#e9eef2', x, 0.04, z, 5).s('cloth').box(0.02, 0.13, 0.19, '#ffb52e', x, 0.5, z - 0.1);
      p.glow = 0.7;
      p.s('metal').ell(0.03, 0.03, 0.03, '#ffd76a', x, 0.66, z, 8);
      p.glow = 0;
    }
    const m = new THREE.Mesh(p.build(), this.mat);
    m.userData.uid = mesh.userData.uid;
    m.castShadow = true;
    mesh.add(m);
  }
  private buildDeco(list: Building[]): void {
    for (const d of this.decoInst.values()) { this.scene.remove(d.m); d.m.dispose(); }
    this.decoInst.clear();
    const by = new Map<string, Building[]>();
    for (const b of list) { if (!by.has(b.def)) by.set(b.def, []); by.get(b.def)!.push(b); }
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
    for (const [id, bs] of by) {
      const def = BUILDING.get(id)!;
      const im = new THREE.InstancedMesh(buildingGeometry(def), this.mat, bs.length);
      bs.forEach((b, i) => {
        const { w, h } = footprint(def, b.rot);
        const natural = def.model.kind === 'tree';
        im.setMatrixAt(i, m4.compose(new THREE.Vector3(b.x + w / 2, 0, b.y + h / 2), q.setFromAxisAngle(up, natural ? b.uid * 1.7 : -b.rot * (Math.PI / 2)), natural ? new THREE.Vector3(1, 0.9 + ((b.uid * 37) % 10) / 40, 1) : one));
        if (!this.decoUids.has(b.uid) && this.time > 1) this.dust(b.x + w / 2, b.y + h / 2, 0.4);
      });
      im.castShadow = im.receiveShadow = true;
      im.computeBoundingSphere();
      this.scene.add(im);
      this.decoInst.set(id, { m: im, uids: bs.map((b) => b.uid) });
    }
    this.decoUids = new Set(list.map((b) => b.uid));
  }

  private updateStatus(b: Building, bm: BMesh, def: BuildingDef): void {
    const mo = this.statusFor ? undefined : this.city.s.moment;
    const st = mo?.uid === b.uid ? { kind: 'moment' } : this.statusFor ? { kind: this.statusFor(b) ?? 'none' } : this.city.status(b);
    bm.working = st.kind === 'working' || (!!this.statusFor && b.job !== undefined && def.cat === 'production');
    let kind: string | undefined = ICONS[st.kind] ? st.kind : undefined;
    if (kind === 'plant' && b.state !== 'done') kind = undefined;
    if (kind === 'harvest' && b.job) kind = b.job;
    if (this.cine) kind = undefined;
    if (kind !== bm.iconKind) {
      if (bm.icon) this.overlay.remove(bm.icon);
      bm.icon = undefined;
      bm.iconKind = kind;
      if (kind) {
        const s = new THREE.Sprite(this.iconMat(kind));
        s.userData.k = kind === 'plant' ? 0.6 : kind === 'moment' ? 1.15 : 0.92;
        s.scale.setScalar(s.userData.k as number);
        s.renderOrder = 10;
        s.userData.uid = b.uid;
        const { w, h } = footprint(def, b.rot);
        s.position.set(b.x + w / 2, Math.min(5.2, (def.cat === 'farm' ? 0.35 : bm.top) + 0.55), b.y + h / 2);
        s.userData.baseY = s.position.y;
        this.overlay.add(s);
        bm.icon = s;
      }
    }
    if (def.cat === 'farm' && b.state === 'done') {
      const crop = b.job ? CROP.get(b.job) : undefined;
      let stage = -1;
      if (crop && b.t) {
        const total = this.city.dur(crop.time * (def.growFactor ?? 1));
        const f = 1 - Math.max(0, b.t - this.city.now()) / Math.max(1, total);
        stage = f >= 1 ? (this.city.now() >= this.city.witherAt(b) ? 3 : 2) : f > 0.5 ? 1 : 0;
      }
      const ck = crop ? `${crop.id}${stage}` : '';
      if (ck !== bm.cropKey) {
        if (bm.crop) bm.mesh.remove(bm.crop);
        bm.crop = undefined;
        bm.cropKey = ck;
        if (crop) {
          bm.crop = new THREE.Mesh(cropGeometry(crop.id, crop.color, stage, def.w, def.h), this.mat);
          bm.crop.castShadow = bm.crop.receiveShadow = true;
          bm.crop.userData.uid = b.uid;
          bm.mesh.add(bm.crop);
        }
      }
    }
  }

  private buildRoads(): void {
    for (const m of [...this.roadMeshes, this.lampMesh, this.poolMesh]) if (m) { this.scene.remove(m); m.dispose(); }
    this.roadMeshes = [];
    this.lampMesh = this.poolMesh = null;
    if (!this.roadMats.length)
      for (let i = 0; i < 16; i++) {
        const m = new THREE.MeshStandardMaterial({ map: roadTexture(i, false), roughnessMap: roadTexture(i, true), roughness: 1, polygonOffset: true, polygonOffsetFactor: -1 });
        m.onBeforeCompile = (sh) => {
          Object.assign(sh.uniforms, this.u);
          sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWP = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz;');
          sh.fragmentShader = 'uniform float uSnow, uWet; varying vec3 vWP; float rh(vec2 p){ return fract(sin(dot(floor(p), vec2(12.98, 78.23))) * 43758.5); }\n' + sh.fragmentShader
            .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= 1.0 - 0.34 * uWet; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.93, 0.96), uSnow * 0.55 * step(0.72, fract(diffuseColor.r * 1.02 + 0.02)));')
            .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor *= 1.0 - 0.82 * uWet;');
        };
        this.roadMats.push(m);
      }
    const roads = this.city.roads();
    const byMask: [number, number][][] = Array.from({ length: 16 }, () => []);
    const lamps: [number, number, number][] = [];
    for (const k of roads) {
      const [x, y] = k.split(',').map(Number) as [number, number];
      const mask = (roads.has(key(x + 1, y)) ? 1 : 0) | (roads.has(key(x - 1, y)) ? 2 : 0) | (roads.has(key(x, y + 1)) ? 4 : 0) | (roads.has(key(x, y - 1)) ? 8 : 0);
      byMask[mask]!.push([x, y]);
      if ((x + y * 2) % 4 === 0) {
        if (mask === 3) lamps.push([x + 0.5, y + (x % 8 < 4 ? 0.07 : 0.93), x % 8 < 4 ? 0 : Math.PI]);
        else if (mask === 12) lamps.push([x + (y % 4 < 2 ? 0.07 : 0.93), y + 0.5, y % 4 < 2 ? Math.PI / 2 : -Math.PI / 2]);
      }
    }
    const geo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m4 = new THREE.Matrix4();
    byMask.forEach((list, mask) => {
      if (!list.length) return;
      const im = new THREE.InstancedMesh(geo, this.roadMats[mask]!, list.length);
      list.forEach(([x, y], i) => im.setMatrixAt(i, m4.makeTranslation(x + 0.5, 0.014, y + 0.5)));
      im.receiveShadow = true;
      this.scene.add(im);
      this.roadMeshes.push(im);
    });
    if (lamps.length) {
      const p = new Parts().s('metal').cyl(0.03, 0.045, 0.06, '#2f3a42', 0, 0, 0, 8).cyl(0.012, 0.02, 0.86, '#2f3a42', 0, 0.05, 0, 7).add(new THREE.BoxGeometry(0.018, 0.018, 0.2), '#2f3a42', 0, 0.9, 0.09);
      p.glow = 1.2;
      p.s('plain').ell(0.042, 0.03, 0.06, '#fff3cf', 0, 0.885, 0.19, 8);
      const geoL = p.build(), pool = new THREE.PlaneGeometry(2.1, 2.1).rotateX(-Math.PI / 2), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
      this.lampMesh = new THREE.InstancedMesh(geoL, this.mat, lamps.length);
      this.poolMesh = new THREE.InstancedMesh(pool, this.poolMat, lamps.length);
      lamps.forEach(([x, z, a], i) => { this.lampMesh!.setMatrixAt(i, m4.compose(new THREE.Vector3(x, 0.01, z), q.setFromAxisAngle(up, a), one)); this.poolMesh!.setMatrixAt(i, m4.makeTranslation(x + Math.sin(a) * 0.2, 0.03, z + Math.cos(a) * 0.2)); });
      this.lampMesh.castShadow = true;
      this.scene.add(this.lampMesh, this.poolMesh);
    }
  }

  // ---------------------------------------------------------------- Werkzeuge: Vorschau, Markierung
  showGhost(defId: string | null, x = 0, y = 0, rot: Rot = 0, valid = true): void {
    if (this.ghost) { this.scene.remove(this.ghost); this.ghost = null; }
    if (this.ghostTiles) { this.scene.remove(this.ghostTiles); this.ghostTiles.geometry.dispose(); this.ghostTiles = null; }
    if (!defId) return;
    const def = BUILDING.get(defId)!;
    const { w, h } = footprint(def, rot);
    this.ghost = new THREE.Mesh(buildingGeometry(def), this.ghostMat);
    attachAnims(this.ghost, def, this.ghostMat);
    this.placeMesh(this.ghost, def, x, y, rot);
    this.ghost.position.y = 0.06;
    const r = def.radius ? def.radius : 0;
    this.ghostTiles = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: valid ? '#3ddc6b' : '#ff4337', transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false }));
    this.ghostTiles.position.set(x + w / 2, 0.045, y + h / 2);
    if (r) {
      const ring = new THREE.Mesh(new THREE.PlaneGeometry(w + 2 * r, h + 2 * r).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd76a', transparent: true, opacity: 0.16, depthWrite: false, toneMapped: false }));
      ring.position.y = -0.005;
      this.ghostTiles.add(ring);
    }
    this.scene.add(this.ghost, this.ghostTiles);
  }
  showTile(x: number, y: number, valid: boolean | null): void {
    this.highlight.visible = valid !== null;
    this.highlight.position.set(x + 0.5, 0.05, y + 0.5);
    (this.highlight.material as THREE.MeshBasicMaterial).color.set(valid ? '#3ddc6b' : '#ff4337');
  }
  showSectors(on: boolean): void {
    if (this.sectorLines) { this.scene.remove(this.sectorLines); this.sectorLines = null; }
    if (!on) return;
    const g = new THREE.Group();
    for (let sx = 0; sx < SECTORS; sx++) for (let sy = 0; sy < SECTORS; sy++) {
      if (this.city.s.sectors.includes(key(sx, sy))) continue;
      const r = this.city.canExpand(sx, sy), can = r.ok, soon = !can && !/angrenzende/.test(r.msg ?? '');
      const m = new THREE.Mesh(new THREE.PlaneGeometry(SECTOR - 0.3, SECTOR - 0.3).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: can ? '#ffcf3f' : soon ? '#5d7fae' : '#90a4ae', transparent: true, opacity: can ? 0.45 : soon ? 0.42 : 0.16, depthWrite: false, depthTest: false, toneMapped: false }));
      m.position.set(sx * SECTOR + SECTOR / 2, 0.06, sy * SECTOR + SECTOR / 2);
      g.add(m);
    }
    this.sectorLines = g;
    this.scene.add(g);
  }

  private ray(clientX: number, clientY: number): THREE.Raycaster {
    const r = this.renderer.domElement.getBoundingClientRect();
    this.raycaster.setFromCamera(new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1), this.camera);
    return this.raycaster;
  }
  /** Bildschirmkoordinate (CSS-Pixel) → Feld. */
  pick(clientX: number, clientY: number, groundOnly = false): { x: number; y: number; fx: number; fz: number; uid?: number; landmark?: string; tag?: string; lantern?: number } | null {
    const rc = this.ray(clientX, clientY);
    const p = new THREE.Vector3();
    if (!rc.ray.intersectPlane(this.groundPlane, p)) return null;
    const out = { x: Math.floor(p.x), y: Math.floor(p.z), fx: p.x, fz: p.z };
    if (groundOnly) return out;
    const icons: THREE.Object3D[] = [], objs: THREE.Object3D[] = [this.env.landmark];
    if (this.lightIcon.visible) icons.push(this.lightIcon);
    for (const b of this.bmeshes.values()) { if (b.icon) icons.push(b.icon); objs.push(b.mesh); }
    for (const d of this.decoInst.values()) objs.push(d.m);
    if (this.lanterns.size) {
      // Großzügig treffen: Laternen schweben und Finger sind breit
      let best = -1, bd = 44;
      for (const [i, m] of this.lanterns) { const q = this.project(m.position.x, m.position.y, m.position.z), d = Math.hypot(q.x - clientX, q.y - clientY); if (d < bd) { bd = d; best = i; } }
      if (best >= 0) return { ...out, lantern: best };
    }
    const people: THREE.Object3D[] = [];
    for (const [id, t] of this.tags) { t.ch.root.traverse((o) => (o.userData.tag = id)); people.push(t.ch.root); }
    const hit = rc.intersectObjects(icons, false)[0] ?? rc.intersectObjects(people, true)[0] ?? rc.intersectObjects(objs, false)[0];
    if (!hit) return out;
    if (hit.object.userData.landmark) return { ...out, landmark: hit.object.userData.landmark as string };
    if (hit.object.userData.tag) return { ...out, tag: hit.object.userData.tag as string };
    if (hit.instanceId !== undefined) for (const d of this.decoInst.values()) if (d.m === hit.object) return { ...out, uid: d.uids[hit.instanceId] };
    return { ...out, uid: hit.object.userData.uid as number | undefined };
  }
  project(x: number, y: number, z: number): { x: number; y: number; behind?: boolean } {
    const v = new THREE.Vector3(x, y, z).project(this.camera);
    const r = this.renderer.domElement.getBoundingClientRect();
    return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height, behind: v.z > 1 };
  }
  buildingTop(uid: number): THREE.Vector3 | null {
    const bm = this.bmeshes.get(uid);
    if (bm) return bm.mesh.position.clone().setY(Math.min(4.6, bm.top));
    const b = this.city.get(uid);
    return b ? new THREE.Vector3(b.x + 0.5, 0.8, b.y + 0.5) : null;
  }
  /** Für Filmszenen: alles in einem Rechteck ausblenden, das zwischen Kamera und Figuren stünde. */
  private hidden: THREE.Object3D[] = [];
  hideInBox(x0: number, z0: number, x1: number, z1: number): void {
    this.showAll();
    const inside = (p: THREE.Vector3): boolean => p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1;
    for (const b of this.bmeshes.values()) if (inside(b.mesh.position)) { b.mesh.visible = false; this.hidden.push(b.mesh); }
    const m = new THREE.Matrix4(), p = new THREE.Vector3();
    for (const im of [...[...this.decoInst.values()].map((d) => d.m), ...this.forest, ...(this.grass ? [this.grass] : []), ...(this.lampMesh ? [this.lampMesh] : [])]) {
      let changed = false;
      for (let i = 0; i < im.count; i++) {
        im.getMatrixAt(i, m);
        if (inside(p.setFromMatrixPosition(m))) { im.setMatrixAt(i, m.scale(new THREE.Vector3(0.0001, 0.0001, 0.0001))); changed = true; }
      }
      if (changed) { im.instanceMatrix.needsUpdate = true; this.dirtyInst = true; }
    }
  }
  private dirtyInst = false;
  showAll(): void {
    for (const o of this.hidden) o.visible = true;
    this.hidden = [];
    if (this.dirtyInst) { this.dirtyInst = false; this.decoKey = this.grassKey = this.roadsKey = this.sectorsKey = ''; this.sync(); }
  }
  /** Bezugspunkt einer Szene: Mitte und Drehung eines Gebäudes oder ein fester Ort. */
  anchor(name: string): { x: number; z: number; rot: number; front: number } {
    if (name === 'light') return { x: LIGHT_POS.x, z: LIGHT_POS.z, rot: 0, front: 1.5 };
    if (name === 'pier') return { x: 5.7, z: 22.6, rot: 0, front: 0 };
    const id = { station: 'bahnhof', harbor: 'hafen', airport: 'flughafen' }[name] ?? 'rathaus';
    const b = this.city.s.buildings.find((x) => x.def === id) ?? this.city.s.buildings.find((x) => x.def === 'rathaus');
    if (!b) return { x: 24, z: 24, rot: 0, front: 1.5 };
    const def = BUILDING.get(b.def)!, f = footprint(def, b.rot);
    return { x: b.x + f.w / 2, z: b.y + f.h / 2, rot: -b.rot * (Math.PI / 2), front: def.h / 2 };
  }
  focus(uid: number): void {
    const p = this.buildingTop(uid);
    if (p) this.target.set(p.x, 0, p.z);
  }
  focusLight(): void {
    this.target.set(LIGHT_POS.x + 3, 0, LIGHT_POS.z);
    this.setZoom(1.1);
  }

  // ---------------------------------------------------------------- Kamera
  private get dist(): number {
    return 9 / this.zoomShown / Math.tan((this.camera.fov * Math.PI) / 360);
  }
  pan(dxPx: number, dyPx: number): void {
    const wpp = (2 * 9) / this.zoomShown / (this.renderer.domElement.clientHeight || 1);
    const a = this.yawShown + Math.PI / 4;
    this.target.x -= (dxPx * Math.cos(a) + dyPx * Math.sin(a) * 1.4) * wpp;
    this.target.z -= (-dxPx * Math.sin(a) + dyPx * Math.cos(a) * 1.4) * wpp;
    this.clampTarget();
  }
  clampTarget(): void {
    this.target.x = Math.max(-7, Math.min(MAP + 2, this.target.x));
    this.target.z = Math.max(-2, Math.min(MAP + 2, this.target.z));
  }
  setZoom(z: number): void {
    this.zoom = Math.max(0.4, Math.min(3.4, z));
  }
  /** Kamera sofort auf das Ziel stellen (auch zwischen zwei Bildern). */
  placeCamera(): void {
    this.shown.copy(this.target);
    this.zoomShown = this.zoom;
    this.applyCamera();
  }
  private lift = 0;
  private applyCamera(): void {
    const fov = this.cine ? this.cine.fov : 24;
    const lift = this.cine ? 0.1 : 0; // Im Film rutscht das Bild nach oben, damit das Textfeld niemanden verdeckt
    if (this.camera.fov !== fov || this.lift !== lift) {
      this.camera.fov = fov;
      this.lift = lift;
      const asp = this.camera.aspect;
      if (lift) this.camera.setViewOffset(1000 * asp, 1000, 0, lift * 1000, 1000 * asp, 1000);
      else this.camera.clearViewOffset();
      this.camera.aspect = asp;
      this.camera.updateProjectionMatrix();
    }
    if (this.cine) {
      this.camera.position.copy(this.cine.pos);
      this.camera.lookAt(this.cine.look);
    } else {
      // Nah flacher, fern steiler: aus der Nähe steht man fast in der Straße
      const pitch = 0.74 - Math.max(0, Math.min(1, (this.zoomShown - 1.2) / 2.2)) * 0.24, a = this.yawShown + Math.PI / 4, d = this.dist;
      this.camera.position.set(this.shown.x + Math.sin(a) * Math.cos(pitch) * d, Math.sin(pitch) * d, this.shown.z + Math.cos(a) * Math.cos(pitch) * d);
      this.camera.lookAt(this.shown);
    }
    if (this.shakeK > 0.01) {
      this.camera.position.x += Math.sin(this.time * 61) * 0.05 * this.shakeK;
      this.camera.position.y += Math.sin(this.time * 73) * 0.05 * this.shakeK;
    }
    this.camera.updateMatrixWorld();
  }

  // ---------------------------------------------------------------- Figuren (Szenen, Online-Besuch)
  addTag(id: string, look: Look, x: number, z: number, name?: string, height = 0.66): Character {
    this.removeTag(id);
    const ch = new Character(look, this.mat, height);
    ch.root.position.set(x, 0.02, z);
    this.tags.set(id, { id, ch, name });
    this.scene.add(ch.root);
    return ch;
  }
  tag(id: string): Character | undefined {
    return this.tags.get(id)?.ch;
  }
  allTags(): Tag[] {
    return [...this.tags.values()];
  }
  removeTag(id: string): void {
    const t = this.tags.get(id);
    if (t) this.scene.remove(t.ch.root);
    this.tags.delete(id);
  }

  /** Einwohner ziehen sichtbar ein: Figuren laufen von der Straße zum Haus. */
  moveIn(uid: number, n: number): void {
    const bm = this.bmeshes.get(uid);
    if (!bm) return;
    let best: [number, number] | null = null, bd = 1e9;
    for (const k of this.city.roads()) {
      const [x, y] = k.split(',').map(Number) as [number, number];
      const d = Math.hypot(x + 0.5 - bm.mesh.position.x, y + 0.5 - bm.mesh.position.z);
      if (d < bd) { bd = d; best = [x, y]; }
    }
    if (!best) return;
    for (let i = 0; i < Math.min(4, Math.max(1, Math.round(n / 3))); i++) {
      const ch = this.makePerson();
      ch.root.position.set(best[0] + 0.5 + (i - 1) * 0.18, 0.02, best[1] + 0.5);
      ch.walkTo(bm.mesh.position.x, bm.mesh.position.z);
      ch.speed = 0.75;
      this.people.push({ w: { x: 0, y: 0, px: 0, py: 0, nx: 0, ny: 0, t: 0, speed: 0, side: 0 }, ch, life: 7 });
      this.scene.add(ch.root);
    }
  }
  private static crowd: Look[] | null = null;
  private makePerson(): Character {
    if (!World.crowd) {
      const r = rng(99), pick = <T,>(a: T[]): T => a[Math.floor(r() * a.length)]!;
      World.crowd = Array.from({ length: 14 }, (_, i): Look => ({ skin: pick(['#f3cba7', '#e0a877', '#c98d5e', '#8b5a3a', '#6f452c']), hair: pick(['#2d1b0e', '#6d4c41', '#d9a441', '#c9c2b8', '#1d1a1f', '#8e2f4a']), hairStyle: pick(['short', 'bob', 'bun', 'long', 'curly', 'braids', 'short']), top: ['#e8566f', '#2f8fbf', '#5a9a3f', '#f2b134', '#8a63c9', '#ee8b2d', '#26a69a'][i % 7]!, bottom: pick(['#2c3e50', '#4a5a6a', '#6b5a4a', '#39406b']), scarf: r() < 0.3 ? '#fbfaf6' : undefined, glasses: r() < 0.2 }));
      World.crowd.push(...AVATAR_LOOKS.slice(1, 4));
    }
    const ch = new Character(World.crowd[Math.floor(this.rnd() * World.crowd.length)]!, this.mat, 0.44, this.quality !== 'low');
    ch.speed = 0.5;
    return ch;
  }

  private updateTraffic(dt: number): void {
    const roads = this.city.roads(), list = this.city.s.roads, pop = this.city.population();
    const k = this.quality === 'low' ? 0.35 : this.quality === 'medium' ? 0.7 : 1;
    const wantCars = Math.min(30, Math.floor(list.length / 7) + Math.floor(pop / 40)) * k;
    const wantPeople = Math.min(40, 5 + Math.floor(pop / 9)) * k;
    const palette = ['#d8432f', '#2f7fb5', '#f2b134', '#f3f6f8', '#4a9a52', '#7a5ea8', '#ee8b2d', '#34495e', '#7fc4c0'];
    while (this.cars.length < wantCars - 0.5) {
      const w = spawn(list, this.rnd, 1.1 + this.rnd() * 0.5, 0.17);
      if (!w) break;
      const kind = this.rnd() < 0.16 ? 1 : this.rnd() < 0.1 ? 2 : 0;
      const m = new THREE.Mesh(carGeometry(kind === 2 ? '#f2a03d' : palette[Math.floor(this.rnd() * palette.length)]!, kind), this.mat);
      m.castShadow = true;
      this.cars.push({ w, m, a: position(w).angle });
      this.scene.add(m);
    }
    while (this.cars.length > wantCars + 0.5) this.scene.remove(this.cars.pop()!.m);
    this.cars = this.cars.filter((c) => {
      if (!step(roads, c.w, dt, this.rnd)) { this.scene.remove(c.m); return false; }
      const p = position(c.w);
      let d = p.angle - c.a;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      c.a += d * Math.min(1, dt * 7);
      const f = Math.min(1, dt * 9);
      if (c.m.position.lengthSq() === 0) c.m.position.set(p.x, 0.02, p.z);
      c.m.position.x += (p.x - c.m.position.x) * f;
      c.m.position.z += (p.z - c.m.position.z) * f;
      c.m.position.y = 0.02;
      c.m.rotation.y = c.a;
      return true;
    });
    let walkers = this.people.filter((p) => p.life === undefined).length;
    while (walkers < wantPeople - 0.5) {
      const w = spawn(list, this.rnd, 0.36 + this.rnd() * 0.18, this.rnd() > 0.5 ? 0.42 : -0.42);
      if (!w) break;
      const ch = this.makePerson(), p = position(w);
      ch.root.position.set(p.x, 0.02, p.z);
      this.people.push({ w, ch });
      this.scene.add(ch.root);
      walkers++;
    }
    this.people = this.people.filter((p) => {
      if (p.life !== undefined) {
        p.life -= dt;
        p.ch.update(dt);
        if (p.life > 0 && p.ch.target) return true;
        this.scene.remove(p.ch.root);
        return false;
      }
      if (!step(roads, p.w, dt, this.rnd)) { this.scene.remove(p.ch.root); return false; }
      const q = position(p.w);
      p.ch.walkTo(q.x + Math.cos(q.angle) * 0.12, q.z - Math.sin(q.angle) * 0.12);
      p.ch.speed = p.w.speed * 1.5;
      p.ch.update(dt);
      return true;
    });
    for (const t of this.tags.values()) t.ch.update(dt);
  }

  private updateTransport(dt: number): void {
    const t = this.time;
    const st = (s: string, job: boolean): boolean => this.city.s.buildings.some((b) => b.state === 'done' && BUILDING.get(b.def)!.station === s && (!job || !!b.job));
    const cycle = (t * (st('rail', true) ? 0.05 : 0.024)) % 1;
    this.train.visible = st('rail', false) || cycle < 0.5;
    this.train.position.set(6 + cycle * (MAP + 50), 0.03, -1.6);
    if (this.train.visible && this.quality !== 'low' && (this.shadowTick % 12) === 0 && dt > 0) this.puff(new THREE.Vector3(this.train.position.x + 0.42, 0.85, -1.6));
    this.ship.visible = st('sea', false) || this.city.s.light.stage >= 5;
    const sc = (t * 0.016) % 2, f = sc < 1 ? sc : 2 - sc;
    this.ship.position.set(-13 - Math.sin(f * Math.PI) * 3, 0.02 + Math.sin(t * 1.1) * 0.05, -22 + f * (MAP + 40));
    this.ship.rotation.set(Math.sin(t * 0.9) * 0.02, sc < 1 ? -Math.PI / 2 : Math.PI / 2, 0);
    this.boats.forEach((b, i) => {
      b.visible = i < 1 + this.city.s.light.stage;
      b.position.y = Math.sin(t * 1.2 + i * 2) * 0.05;
      b.position.z += dt * (0.25 + i * 0.05) * (i % 2 ? 1 : -1);
      if (b.position.z > MAP + 25) b.position.z = -25;
      if (b.position.z < -25) b.position.z = MAP + 25;
      b.rotation.set(Math.sin(t + i) * 0.05, i % 2 ? -Math.PI / 2 : Math.PI / 2, 0);
    });
    this.plane.visible = st('air', true);
    const a = t * 0.2;
    this.plane.position.set(MAP / 2 + Math.cos(a) * 24, 9 + Math.sin(a * 2) * 0.8, MAP / 2 + Math.sin(a) * 24);
    this.plane.rotation.set(0.22, -a - Math.PI / 2, 0);
  }

  // ---------------------------------------------------------------- Beute, Funken, Rauch
  /** Wirft Münzen, Sterne oder Kisten aus einem Gebäude; done meldet das Einsammeln mit Bildschirmposition. */
  loot(at: THREE.Vector3, kind: LootKind, n: number, done: Loot['done']): void {
    if (this.loots.length > 70) { for (let i = 0; i < n; i++) done(innerWidth / 2, innerHeight / 2, false); return; }
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(lootGeo(kind), this.mat);
      m.position.copy(at);
      m.castShadow = true;
      m.userData.loot = true;
      const a = this.rnd() * Math.PI * 2, s = 0.9 + this.rnd() * 1.1;
      this.scene.add(m);
      this.loots.push({ m, v: new THREE.Vector3(Math.cos(a) * s, 3.2 + this.rnd() * 1.4, Math.sin(a) * s), t: 0, hold: 1.5 + this.rnd() * 0.8, fly: 0, from: new THREE.Vector3(), kind, done });
    }
  }
  /** Beute in der Nähe des Zeigers sofort einsammeln. */
  sweepLoot(clientX: number, clientY: number, r = 46): number {
    let n = 0;
    for (const l of this.loots) {
      if (l.fly > 0 || l.t < 0.25) continue;
      const p = this.project(l.m.position.x, l.m.position.y, l.m.position.z);
      if (Math.hypot(p.x - clientX, p.y - clientY) < r) { this.grab(l, true); n++; }
    }
    return n;
  }
  private grab(l: Loot, manual: boolean): void {
    l.fly = 0.0001;
    l.from.copy(l.m.position);
    const p = this.project(l.m.position.x, l.m.position.y, l.m.position.z);
    l.done(p.x, p.y, manual);
  }
  clearLoot(): void {
    for (const l of this.loots) { this.scene.remove(l.m); if (!l.fly) l.done(innerWidth / 2, innerHeight / 2, false); }
    this.loots = [];
  }
  private updateLoot(dt: number): void {
    this.loots = this.loots.filter((l) => {
      l.t += dt;
      if (l.fly > 0) {
        l.fly += dt * 5;
        l.m.scale.setScalar(Math.max(0.01, 1 + l.fly * 0.6 - l.fly * l.fly * 1.6));
        l.m.position.y = l.from.y + l.fly * 1.1;
        if (l.fly >= 1) { this.scene.remove(l.m); return false; }
        return true;
      }
      l.v.y -= 9.5 * dt;
      l.m.position.addScaledVector(l.v, dt);
      if (l.m.position.y < 0.2) { l.m.position.y = 0.2; l.v.y = Math.abs(l.v.y) > 1 ? -l.v.y * 0.42 : 0; l.v.x *= 0.55; l.v.z *= 0.55; }
      l.m.rotation.y += dt * 5;
      if (l.t > l.hold) this.grab(l, false);
      return true;
    });
  }
  burst(at: THREE.Vector3, colors: string[], n = 60, speed = 3, size = 9, grav = 2.2, life = 1.5): void {
    if (this.quality === 'low') n = Math.floor(n / 2);
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), v = new Float32Array(n * 3), c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const a = this.rnd() * Math.PI * 2, u = this.rnd() * 2 - 1, r = Math.sqrt(1 - u * u), s = speed * (0.55 + this.rnd() * 0.6);
      pos.set([at.x, at.y, at.z], i * 3);
      v.set([Math.cos(a) * r * s, u * s, Math.sin(a) * r * s], i * 3);
      c.set(colors[Math.floor(this.rnd() * colors.length)]!).multiplyScalar(2.2);
      col.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({ size: size * this.renderer.getPixelRatio(), sizeAttenuation: false, vertexColors: true, map: glowTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    p.frustumCulled = false;
    this.scene.add(p);
    this.sparks.push({ p, v, life: 0, max: life, g: grav });
  }
  dust(x: number, z: number, r: number): void {
    if (this.quality === 'low') return;
    for (let i = 0; i < 7; i++) this.puff(new THREE.Vector3(x + Math.cos(i * 0.9) * r, 0.15, z + Math.sin(i * 0.9) * r), '#e6d9c0', 0.9);
  }
  fireworks(sec: number): void {
    this.fireworksT = sec;
  }
  private updateSparks(dt: number): void {
    if (this.fireworksT > 0) {
      const before = Math.floor(this.fireworksT * 3.2);
      this.fireworksT -= dt;
      if (Math.floor(this.fireworksT * 3.2) !== before) {
        const c = this.cine ? this.cine.look : this.shown;
        const sets = [['#ffd76a', '#ff9a3d'], ['#7fd8ff', '#ffffff'], ['#ff6f91', '#ffc0d0'], ['#a8f08a', '#fff3a0'], ['#c79bff', '#ffffff']];
        this.burst(new THREE.Vector3(c.x + (this.rnd() - 0.5) * 16, 6 + this.rnd() * 5, c.z + (this.rnd() - 0.5) * 16), sets[Math.floor(this.rnd() * sets.length)]!, 130, 4.4, 8, 2.4, 2.1);
      }
    }
    this.sparks = this.sparks.filter((s) => {
      s.life += dt;
      if (s.life >= s.max) { this.scene.remove(s.p); s.p.geometry.dispose(); (s.p.material as THREE.Material).dispose(); return false; }
      const a = s.p.geometry.getAttribute('position') as THREE.BufferAttribute, arr = a.array as Float32Array, drag = Math.exp(-dt * 1.6);
      for (let i = 0; i < arr.length; i += 3) { s.v[i]! *= drag; s.v[i + 1] = s.v[i + 1]! * drag - s.g * dt; s.v[i + 2]! *= drag; arr[i]! += s.v[i]! * dt; arr[i + 1]! += s.v[i + 1]! * dt; arr[i + 2]! += s.v[i + 2]! * dt; }
      a.needsUpdate = true;
      (s.p.material as THREE.PointsMaterial).opacity = Math.min(1, (s.max - s.life) * 1.6);
      return true;
    });
  }
  private puffs: { s: THREE.Sprite; life: number; max: number }[] = [];
  private puff(at: THREE.Vector3, color = '#e8ecef', max = 3): void {
    if (this.puffs.length >= 60) return;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color, transparent: true, depthWrite: false, opacity: 0.6 }));
    s.position.copy(at);
    s.scale.setScalar(0.3);
    this.scene.add(s);
    this.puffs.push({ s, life: 0, max });
  }
  private updateSmoke(dt: number): void {
    this.puffs = this.puffs.filter((p) => {
      p.life += dt;
      const k = p.life / p.max;
      if (k >= 1) { this.scene.remove(p.s); p.s.material.dispose(); return false; }
      p.s.position.y += dt * 0.45;
      p.s.position.x += dt * 0.18;
      p.s.scale.setScalar(0.3 + k * 0.9);
      p.s.material.opacity = 0.6 * (1 - k);
      return true;
    });
  }

  // ---------------------------------------------------------------- Laternen der Lichterjagd
  private lanterns = new Map<number, THREE.Mesh>();
  private static lanternGeo: THREE.BufferGeometry | null = null;
  addLantern(id: number, x: number, z: number): void {
    if (this.lanterns.has(id)) return;
    if (!World.lanternGeo) {
      const p = new Parts();
      p.glow = 2;
      p.s('plain').ell(0.2, 0.26, 0.2, '#ffb347', 0, 0, 0, 16);
      p.glow = 0;
      p.s('wood').cyl(0.1, 0.12, 0.04, '#8a5a35', 0, 0.23, 0, 10).cyl(0.12, 0.1, 0.04, '#8a5a35', 0, -0.27, 0, 10).cyl(0.006, 0.006, 0.18, '#c8432f', 0, -0.44, 0, 5);
      World.lanternGeo = p.build();
    }
    const m = new THREE.Mesh(World.lanternGeo, this.lampMat);
    m.position.set(x, 0.9, z);
    m.userData.lantern = id;
    const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: '#ffb861', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.8 }));
    g.scale.setScalar(1.9);
    g.raycast = () => undefined;
    m.add(g);
    this.scene.add(m);
    this.lanterns.set(id, m);
  }
  removeLantern(id: number): void {
    const m = this.lanterns.get(id);
    if (!m) return;
    this.burst(m.position, ['#ffd76a', '#ffb347', '#ffffff'], 46, 2.4, 9, 1.2, 1);
    this.scene.remove(m);
    this.lanterns.delete(id);
  }
  clearLanterns(): void {
    for (const m of this.lanterns.values()) this.scene.remove(m);
    this.lanterns.clear();
  }
  get lanternPos(): [number, THREE.Vector3][] {
    return [...this.lanterns].map(([i, m]) => [i, m.position]);
  }

  private updateAmbient(dt: number): void {
    for (const [i, m] of this.lanterns) { m.position.y = 0.95 + Math.sin(this.time * 2.2 + i) * 0.16; m.rotation.y += dt; }
    for (const b of this.birds) {
      b.a += dt * 0.35;
      b.g.position.set(b.c.x + Math.cos(b.a) * b.r, b.c.y + Math.sin(b.a * 3) * 0.3, b.c.z + Math.sin(b.a) * b.r);
      b.g.rotation.y = -b.a;
      b.g.children.forEach((w, i) => (w.rotation.z = Math.sin(this.time * 7 + i) * 0.35));
    }
    if (this.lightIcon.visible) this.lightIcon.position.y = 6.6 + Math.sin(this.time * 2.4) * 0.15;
    for (const bm of this.bmeshes.values()) {
      if (bm.icon) { const k = bm.icon.userData.k as number, z = Math.min(1.35, Math.max(0.62, 1.16 / Math.pow(this.zoomShown, 0.72))); bm.icon.scale.setScalar(k * z); }
      if (bm.icon) bm.icon.position.y = (bm.icon.userData.baseY as number) + Math.abs(Math.sin(this.time * 2.6 + bm.mesh.position.x)) * 0.1;
      if (bm.popT !== undefined) {
        bm.popT += dt * 2.6;
        const t = bm.popT;
        if (t >= 1) { bm.mesh.scale.set(1, 1, 1); bm.popT = undefined; }
        else { const e = 1 - Math.pow(2, -9 * t) * Math.cos(t * 13), s = 1 + (1 - e) * 0.25; bm.mesh.scale.set(s, Math.max(0.05, e), s); }
      }
      if (bm.anims) for (const { m, part } of bm.anims) {
        if (part.pulse) m.scale.y = 0.75 + 0.25 * Math.sin(this.time * part.speed + bm.mesh.position.x);
        else m.rotation[part.axis] += part.speed * dt;
      }
      if (bm.smoke && bm.working && this.quality !== 'low') {
        const ud = bm.mesh.userData as { smokeT?: number };
        ud.smokeT = (ud.smokeT ?? 0) - dt;
        if (ud.smokeT <= 0) { ud.smokeT = 0.5; for (const p of bm.smoke) this.puff(p); }
      }
    }
    this.updateSmoke(dt);
  }

  /** Licht, Himmel und Nebel aus Tageszeit, Wetter und Regie. */
  private updateLight(dt: number): void {
    const k0 = this.mood ? { day: 1, dusk: 0.42, night: 0 }[this.mood] : this.dayNight ? daylight(this.time) : 1;
    const d0 = this.mood ? (this.mood === 'dusk' ? 1 : 0) : this.dayNight ? Math.max(0, 1 - Math.abs(k0 - 0.4) / 0.28) : 0;
    const f = this.mood || Math.abs(this.moodK - k0) > 0.05 ? Math.min(1, (dt || 1) * 2.2) : 1;
    this.moodK += (k0 - this.moodK) * f;
    this.moodDusk += (d0 - this.moodDusk) * f;
    const k = this.moodK, dusk = this.moodDusk, wet = Math.max(this.wetK, this.storm ? 1 : 0);
    const night = Math.max(0, Math.min(1, (0.62 - k) * 2.1));
    this.u.uNight.value = night;
    this.u.uSnow.value = this.season === 'winter' ? 0.86 : 0;
    this.u.uWet.value = this.precipKind === 'snow' ? 0 : wet;
    this.u.uCloud.value = (0.1 + 0.14 * k) * (1 - wet);
    this.poolMat.opacity = night * 0.5;
    if (this.storm) {
      this.stormT -= dt;
      if (this.stormT <= 0) { this.stormT = 2 + this.rnd() * 4; this.flashK = 0.5; }
    }
    this.flashK = Math.max(0, this.flashK - dt * 2.4);
    this.shakeK = Math.max(0, this.shakeK - dt * 1.3);
    const low = 0.62 - dusk * 0.34;
    const dir = new THREE.Vector3(-0.62, 0.35 + low, 0.46).normalize();
    this.sun.intensity = (0.42 + k * 3.0) * (1 - 0.62 * wet) * (this.season === 'winter' ? 0.82 : 1) + this.flashK * 5;
    this.sun.color.set('#8fa8ff').lerp(new THREE.Color('#fff1d8'), k).lerp(new THREE.Color('#ffa05c'), dusk * 0.7);
    this.hemi.intensity = ((this.quality === 'low' ? 0.42 : 0.3) + k * 0.36) * (this.season === 'winter' ? 0.78 : 1);
    this.scene.environmentIntensity = 0.5 + k * 0.42;
    this.env.atmosphere(k, dusk, wet, dir, this.season === 'winter', (this.scene.fog as THREE.Fog).color);
    this.env.updateEnv(this.scene, k + dusk * 0.35 + wet * 0.3 + (this.season === 'winter' ? 3 : 0));
    const d = this.cine ? 0 : this.dist, fog = this.scene.fog as THREE.Fog;
    fog.near = d + (wet > 0.5 ? 14 : 34);
    fog.far = d + (wet > 0.5 ? 110 : 230);
    this.env.setFog(fog.near, fog.far);
    // Schattenkamera folgt dem Blick, auf Texel gerastet gegen Flimmern
    const c = this.cine ? this.cine.look : this.shown, half = this.cine ? 13 : Math.max(9, Math.min(34, (13.5 / this.zoomShown) * Math.max(1, this.camera.aspect * 0.86)));
    const cam = this.sun.shadow.camera, tex = (half * 2) / this.sun.shadow.mapSize.x;
    if (cam.right !== half) { cam.left = cam.bottom = -half; cam.right = cam.top = half; cam.updateProjectionMatrix(); }
    this.sun.target.position.set(Math.round(c.x / tex) * tex, 0, Math.round(c.z / tex) * tex);
    this.sun.position.copy(this.sun.target.position).addScaledVector(dir, 60);
  }
  flash(v = 0.8): void {
    this.flashK = v;
  }
  shake(v = 1): void {
    this.shakeK = v;
  }

  /** Regen oder Schnee je nach Jahreszeit; blendet weich ein und aus. Auf „Niedrig“ ohne Teilchen. */
  private updateWeather(dt: number): void {
    this.weatherCheck -= dt;
    if (this.weatherCheck <= 0) {
      this.weatherCheck = 2;
      this.wantWeather = this.storm ? 'rain' : this.cine && this.mood ? 'clear' : this.weatherOn ? weatherAt(Date.now(), this.season) : 'clear';
    }
    const want = this.wantWeather;
    if (want !== 'clear' && want !== this.precipKind && this.wetK < 0.02) this.buildPrecip(want);
    const target = want !== 'clear' && want === this.precipKind ? 1 : 0;
    this.wetK += (target - this.wetK) * Math.min(1, dt * 0.5);
    if (target === 0 && this.wetK < 0.01 && this.precipKind !== 'clear') this.buildPrecip('clear');
    const pr = this.precip;
    if (!pr) return;
    (pr.material as THREE.Material).opacity = (this.precipKind === 'snow' ? 0.95 : 0.5) * this.wetK;
    const c = this.cine ? this.cine.look : this.shown;
    pr.position.set(c.x, 0, c.z);
    pr.scale.set(1 / this.zoom, 1, 1 / this.zoom);
    const pos = pr.geometry.getAttribute('position') as THREE.BufferAttribute;
    const a = pos.array as Float32Array;
    const vel = this.precipVel!;
    const snow = this.precipKind === 'snow';
    const stride = snow ? 1 : 2;
    const n = pos.count / stride;
    for (let i = 0; i < n; i++) {
      const o = i * stride * 3;
      let y = a[o + 1]! - vel[i]! * dt;
      let x = a[o]!;
      let z = a[o + 2]!;
      if (snow) {
        x += Math.sin(this.time * 1.3 + i) * dt * 0.35;
      } else x += dt * 1.2;
      if (y < 0) {
        y += 16;
        x = (this.rnd() - 0.5) * 44;
        z = (this.rnd() - 0.5) * 44;
      }
      a[o] = x;
      a[o + 1] = y;
      a[o + 2] = z;
      if (!snow) {
        a[o + 3] = x - 0.06;
        a[o + 4] = y + 0.55;
        a[o + 5] = z;
      }
    }
    pos.needsUpdate = true;
  }

  private buildPrecip(kind: Weather): void {
    if (this.precip) {
      this.scene.remove(this.precip);
      this.precip.geometry.dispose();
      const m = this.precip.material as THREE.PointsMaterial;
      m.map?.dispose();
      m.dispose();
      this.precip = null;
      this.precipVel = null;
    }
    this.precipKind = kind;
    if (kind === 'clear' || this.quality === 'low') return;
    const n = this.quality === 'high' ? 900 : 500;
    const snow = kind === 'snow';
    const pts = new Float32Array(n * (snow ? 3 : 6));
    this.precipVel = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (this.rnd() - 0.5) * 44;
      const y = this.rnd() * 16;
      const z = (this.rnd() - 0.5) * 44;
      this.precipVel[i] = snow ? 1 + this.rnd() * 0.8 : 13 + this.rnd() * 5;
      pts.set(snow ? [x, y, z] : [x, y, z, x - 0.06, y + 0.55, z], i * (snow ? 3 : 6));
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pts, 3).setUsage(THREE.DynamicDrawUsage));
    this.precip = snow
      ? new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffffff', size: 6 * this.renderer.getPixelRatio(), map: glowTexture(), transparent: true, depthWrite: false, opacity: 0 }))
      : new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: '#d6e6f5', transparent: true, depthWrite: false, opacity: 0 }));
    this.precip.frustumCulled = false;
    this.precip.renderOrder = 5;
    this.scene.add(this.precip);
  }


  /** Vorschaubild (PNG-Daten-URL): Gebäude fürs Baumenü oder Porträt einer Figur. */
  private rig: { scene: THREE.Scene; cam: THREE.OrthographicCamera; rt: THREE.WebGLRenderTarget; buf: Uint8Array; cv: HTMLCanvasElement } | null = null;
  private snap(obj: THREE.Object3D, box: THREE.Box3, dir: THREE.Vector3, pad: number): string {
    const S = 256;
    if (!this.rig) {
      const scene = new THREE.Scene();
      scene.add(new THREE.HemisphereLight('#ffffff', '#b9a98a', 1.5));
      const sun = new THREE.DirectionalLight('#fff4e0', 2.4), rim = new THREE.DirectionalLight('#bfe0ff', 0.9);
      sun.position.set(-3, 9, 7);
      rim.position.set(6, 4, -6);
      scene.add(sun, rim);
      const cv = document.createElement('canvas');
      cv.width = cv.height = S;
      this.rig = { scene, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100), rt: new THREE.WebGLRenderTarget(S, S, { samples: 4 }), buf: new Uint8Array(S * S * 4), cv };
    }
    const { scene, cam, rt, buf, cv } = this.rig, r = this.renderer;
    scene.environment = this.scene.environment;
    scene.add(obj);
    const center = box.getCenter(new THREE.Vector3());
    cam.position.copy(center).addScaledVector(dir.normalize(), 30);
    cam.lookAt(center);
    cam.updateMatrixWorld();
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    const v = new THREE.Vector3();
    for (let i = 0; i < 8; i++) {
      v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(cam.matrixWorldInverse);
      x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
    }
    const half = Math.max(x1 - x0, y1 - y0) * pad, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    cam.left = cx - half; cam.right = cx + half; cam.top = cy + half; cam.bottom = cy - half;
    cam.updateProjectionMatrix();
    const keep = { n: this.u.uNight.value, s: this.u.uSnow.value, w: this.u.uWet.value, c: this.u.uCloud.value }, prevRT = r.getRenderTarget(), prevClear = r.getClearColor(new THREE.Color()), prevAlpha = r.getClearAlpha();
    this.u.uNight.value = this.u.uSnow.value = this.u.uWet.value = this.u.uCloud.value = 0;
    try {
      r.setRenderTarget(rt);
      r.setClearColor(0x000000, 0);
      r.clear();
      r.render(scene, cam);
      r.readRenderTargetPixels(rt, 0, 0, S, S, buf);
    } finally {
      r.setRenderTarget(prevRT);
      r.setClearColor(prevClear, prevAlpha);
      this.u.uNight.value = keep.n; this.u.uSnow.value = keep.s; this.u.uWet.value = keep.w; this.u.uCloud.value = keep.c;
      scene.remove(obj);
    }
    const g = cv.getContext('2d')!, img = g.createImageData(S, S), d = img.data;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = ((S - 1 - y) * S + x) * 4, o = (y * S + x) * 4, a = buf[i + 3]!;
      for (let k = 0; k < 3; k++) d[o + k] = World.lut[buf[i + k]!]!;
      d[o + 3] = a;
    }
    g.putImageData(img, 0, 0);
    return cv.toDataURL('image/png');
  }
  private static lut = Uint8Array.from({ length: 256 }, (_, i) => { const c = i / 255; return Math.round(255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055)); });
  thumbnail(def: BuildingDef): string {
    const mesh = new THREE.Mesh(buildingGeometry(def), this.mat);
    attachAnims(mesh, def, this.mat);
    return this.snap(mesh, new THREE.Box3().setFromObject(mesh), new THREE.Vector3(1, 1.05, 1.25), 0.53);
  }
  portrait(look: Look, face: Face = 'normal', act?: Act): string {
    const ch = new Character(look, this.mat, 1, false);
    ch.setFace(face);
    if (act) { ch.play(act); ch.update(0.5); }
    const s = look.scale ?? 1;
    return this.snap(ch.root, new THREE.Box3(new THREE.Vector3(-0.3 * s, 0.42 * s, -0.2 * s), new THREE.Vector3(0.3 * s, 1.08 * s, 0.2 * s)), new THREE.Vector3(0.28, 0.12, 1), 0.5);
  }

  frame(dt: number): void {
    this.shadowTick++;
    if (!this.paused) {
      this.time += dt;
      this.u.uTime.value = this.time;
      this.updateTraffic(dt);
      this.updateTransport(dt);
      this.updateAmbient(dt);
      this.updateLoot(dt);
      this.updateSparks(dt);
      this.updateWeather(dt);
    }
    // Ohne Animationen (dt = 0) springen Drehung und Fahrt sofort.
    const s = dt > 0 ? Math.min(1, dt * 9) : 1;
    this.yawShown += (this.yaw - this.yawShown) * s;
    this.zoomShown += (this.zoom - this.zoomShown) * s;
    this.shown.lerp(this.target, dt > 0 ? Math.min(1, dt * 14) : 1);
    this.applyCamera();
    this.updateLight(dt);
    this.env.frame(dt, this.time, this.camera);
    const every = this.quality === 'high' ? 1 : 2;
    if (this.renderer.shadowMap.enabled && this.shadowTick % every === 0) this.renderer.shadowMap.needsUpdate = true;
    if (this.post) this.post.render(this.u.uNight.value, this.cine ? 0.35 : Math.min(1, 0.35 + this.zoomShown * 0.35), this.flashK * 0.5);
    else this.renderer.render(this.scene, this.camera);
    if (this.overlay.children.length && !this.cine) {
      this.renderer.autoClear = false;
      this.renderer.clearDepth();
      this.renderer.render(this.overlay, this.camera);
      this.renderer.autoClear = true;
    }
  }
  stats(): { cars: number; people: number; buildings: number; calls: number } {
    return { cars: this.cars.length, people: this.people.length, buildings: this.bmeshes.size + this.decoUids.size, calls: this.renderer.info.render.calls };
  }
}
