// Figuren: rundliche, bewegliche 3D-Personen für Szenen, Porträts, Online-Besuche und den Stadtalltag.
import * as THREE from 'three';
import type { Look } from '../story/cast';
import { Parts, shade } from './parts';

export type Face = 'normal' | 'happy' | 'sad' | 'angry' | 'think' | 'wow';
interface Rig {
  body: THREE.BufferGeometry;
  head: THREE.BufferGeometry;
  arm: THREE.BufferGeometry;
  leg: THREE.BufferGeometry;
}
const rigs = new Map<string, Rig>();
const mouths = new Map<Face, THREE.BufferGeometry>();

/** Maße in Einheiten einer 1 hohen Figur (Füße bei 0). */
function rig(l: Look): Rig {
  const key = JSON.stringify(l);
  const hit = rigs.get(key);
  if (hit) return hit;
  const body = new Parts(), head = new Parts(), arm = new Parts(), leg = new Parts();
  const skin = l.skin;
  if (l.robot) {
    body.s('metal').ell(0.15, 0.17, 0.13, l.top, 0, 0.42, 0, 18).ell(0.155, 0.03, 0.135, l.bottom, 0, 0.36, 0, 18);
    body.glow = 1;
    body.s('plain').ell(0.05, 0.05, 0.02, '#ffd76a', 0, 0.46, 0.12, 12);
    body.glow = 0;
    head.s('metal').ell(0.21, 0.175, 0.18, l.skin, 0, 0.17, 0, 20).s('glass').ell(0.175, 0.12, 0.09, '#14202c', 0, 0.17, 0.115, 18);
    head.s('metal').cyl(0.008, 0.008, 0.12, '#8fa3b3', 0, 0.33, 0, 6);
    head.glow = 1;
    head.s('plain').ell(0.032, 0.032, 0.032, '#ffb52e', 0, 0.47, 0, 10);
    for (const s of [-1, 1]) head.ell(0.03, 0.042, 0.012, '#8ff0ff', s * 0.07, 0.185, 0.2, 10);
    head.glow = 0;
    for (const s of [-1, 1]) head.s('metal').add(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 14), '#f2a03d', s * 0.21, 0.17, 0, 0, 0, Math.PI / 2);
    arm.s('metal').ell(0.032, 0.09, 0.032, l.bottom, 0, -0.08, 0, 10).ell(0.045, 0.045, 0.045, l.top, 0, -0.18, 0, 10);
    leg.s('metal').cyl(0.035, 0.035, 0.16, l.bottom, 0, -0.18, 0, 10).ell(0.06, 0.04, 0.08, l.top, 0, -0.2, 0.015, 12);
  } else {
    // Rumpf
    body.s('cloth').ell(0.135, 0.18, 0.105, l.top, 0, 0.43, 0, 18).ell(0.128, 0.09, 0.1, l.bottom, 0, 0.3, 0, 16);
    if (l.coat) body.add(new THREE.CylinderGeometry(0.13, 0.185, 0.34, 18, 1, true, 0.35, Math.PI * 2 - 0.7), l.coat, 0, 0.32, 0).s('plain').ell(0.06, 0.12, 0.02, '#f6f3ec', 0, 0.48, 0.1, 10);
    if (l.tie) body.add(new THREE.ConeGeometry(0.02, 0.15, 5), l.tie, 0, 0.47, 0.122);
    if (l.apron) body.s('cloth').ell(0.105, 0.16, 0.02, l.apron, 0, 0.37, 0.1, 12);
    if (l.scarf) body.s('cloth').add(new THREE.TorusGeometry(0.078, 0.03, 8, 18), l.scarf, 0, 0.575, 0, 0, Math.PI / 2).box(0.045, 0.13, 0.02, l.scarf, 0.05, 0.43, 0.095);
    body.s('plain').cyl(0.045, 0.05, 0.07, skin, 0, 0.56, 0, 10);
    // Kopf (Ursprung am Halsansatz)
    head.s('plain').ell(0.185, 0.185, 0.17, skin, 0, 0.17, 0, 24);
    for (const s of [-1, 1]) {
      head.ell(0.03, 0.045, 0.02, skin, s * 0.185, 0.155, 0, 10);
      head.ell(0.028, 0.04, 0.014, '#fdfcf9', s * 0.066, 0.172, 0.155, 12).ell(0.021, 0.031, 0.012, '#2a211d', s * 0.063, 0.168, 0.164, 12).ell(0.007, 0.01, 0.005, '#ffffff', s * 0.063 + 0.008, 0.183, 0.175, 6);
      head.ell(0.03, 0.017, 0.012, mixPink(skin), s * 0.105, 0.105, 0.139, 10);
    }
    head.ell(0.018, 0.015, 0.016, shade(skin, 0.94), 0, 0.135, 0.17, 8);
    hair(head, l);
    if (l.beard) head.s('cloth').ell(0.125, 0.085, 0.075, l.beard, 0, 0.04, 0.085, 14).ell(0.065, 0.02, 0.02, l.beard, 0, 0.108, 0.163, 10);
    if (l.glasses) {
      for (const s of [-1, 1]) head.s('metal').add(new THREE.TorusGeometry(0.044, 0.006, 6, 18), '#3a3f47', s * 0.066, 0.17, 0.176);
      head.box(0.045, 0.007, 0.007, '#3a3f47', 0, 0.172, 0.18);
    }
    hat(head, l);
    arm.s('cloth').ell(0.042, 0.095, 0.042, l.coat ?? l.top, 0, -0.075, 0, 12).s('plain').ell(0.036, 0.038, 0.034, skin, 0, -0.185, 0.004, 10);
    leg.s('cloth').cyl(0.045, 0.042, 0.19, l.bottom, 0, -0.2, 0, 10).s('plain').ell(0.05, 0.036, 0.078, l.shoes ?? '#4a342a', 0, -0.215, 0.02, 12);
  }
  const r = { body: body.build(), head: head.build(), arm: arm.build(), leg: leg.build() };
  rigs.set(key, r);
  return r;
}
function mixPink(skin: string): string {
  return '#' + new THREE.Color(skin).lerp(new THREE.Color('#f0686a'), 0.34).getHexString();
}
function hair(p: Parts, l: Look): void {
  const c = l.hair;
  p.s('cloth');
  switch (l.hairStyle) {
    case 'bald':
    case 'none':
      return;
    case 'short':
      p.ell(0.19, 0.14, 0.175, c, 0, 0.245, -0.022, 18).ell(0.12, 0.05, 0.06, c, 0.03, 0.325, 0.09, 12);
      break;
    case 'bun':
      p.ell(0.194, 0.155, 0.18, c, 0, 0.232, -0.026, 18).ell(0.09, 0.085, 0.085, c, 0, 0.39, -0.06, 14).ell(0.11, 0.055, 0.05, c, -0.06, 0.29, 0.12, 12);
      break;
    case 'bob':
      p.ell(0.2, 0.17, 0.185, c, 0, 0.22, -0.026, 18).ell(0.055, 0.12, 0.09, c, 0.165, 0.12, -0.02, 12).ell(0.055, 0.12, 0.09, c, -0.165, 0.12, -0.02, 12).ell(0.13, 0.045, 0.045, c, 0.02, 0.29, 0.135, 12);
      break;
    case 'long':
      p.ell(0.198, 0.165, 0.185, c, 0, 0.225, -0.026, 18).ell(0.17, 0.2, 0.08, c, 0, 0.08, -0.12, 16).ell(0.12, 0.045, 0.045, c, -0.04, 0.295, 0.13, 12);
      break;
    case 'braids':
      p.ell(0.196, 0.15, 0.18, c, 0, 0.235, -0.024, 18);
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.ell(0.038 - i * 0.004, 0.038, 0.036 - i * 0.004, c, s * (0.165 + i * 0.008), 0.1 - i * 0.055, 0.035, 9);
      break;
    case 'curly':
      for (let i = 0; i < 17; i++) {
        const a = i * 2.4, y = 1 - (i / 17) * 0.9, r = Math.sqrt(1 - y * y);
        const x = Math.cos(a) * r, z = Math.sin(a) * r;
        if (z > 0.5 && y < 0.62) continue;
        p.ell(0.072, 0.07, 0.07, c, x * 0.16, 0.18 + y * 0.165, z * 0.15 - 0.015, 9);
      }
      break;
  }
}
function hat(p: Parts, l: Look): void {
  const c = l.hatColor ?? '#fff';
  switch (l.hat) {
    case 'helmet':
      p.s('plain').ell(0.205, 0.15, 0.2, c, 0, 0.265, -0.008, 20).cyl(0.225, 0.23, 0.018, c, 0, 0.245, 0.016, 22).box(0.04, 0.03, 0.34, shade(c, 1.2), 0, 0.395, -0.01);
      break;
    case 'straw':
      p.s('wood').cyl(0.31, 0.32, 0.016, c, 0, 0.275, 0, 26).cyl(0.13, 0.18, 0.13, c, 0, 0.285, 0, 20).s('cloth').cyl(0.183, 0.186, 0.035, '#c8433a', 0, 0.29, 0, 20);
      break;
    case 'captain':
      p.s('cloth').cyl(0.21, 0.175, 0.075, c, 0, 0.32, -0.005, 22).cyl(0.178, 0.182, 0.055, '#173a5e', 0, 0.268, -0.005, 22).s('plain').ell(0.13, 0.012, 0.08, '#14202c', 0, 0.272, 0.135, 14).s('metal').ell(0.025, 0.025, 0.01, '#ffd15c', 0, 0.3, 0.175, 10);
      break;
    case 'chef':
      p.s('cloth').cyl(0.155, 0.165, 0.12, c, 0, 0.29, -0.01, 20);
      for (let i = 0; i < 6; i++) p.ell(0.085, 0.07, 0.085, c, Math.cos(i * 1.047) * 0.095, 0.44, Math.sin(i * 1.047) * 0.095 - 0.01, 10);
      p.ell(0.1, 0.07, 0.1, c, 0, 0.47, -0.01, 10);
      break;
    case 'pilot':
      p.s('cloth').ell(0.202, 0.17, 0.19, c, 0, 0.24, -0.022, 20);
      for (const s of [-1, 1]) p.ell(0.03, 0.075, 0.055, c, s * 0.185, 0.12, 0, 10).s('glass').ell(0.05, 0.036, 0.022, '#7fb4d3', s * 0.062, 0.325, 0.142, 12).s('metal').add(new THREE.TorusGeometry(0.047, 0.009, 6, 16), '#d8b65a', s * 0.062, 0.325, 0.15).s('cloth');
      break;
    case 'beanie':
      p.s('cloth').ell(0.198, 0.16, 0.185, c, 0, 0.25, -0.016, 18).cyl(0.198, 0.2, 0.05, shade(c, 1.2), 0, 0.235, -0.01, 20).ell(0.045, 0.045, 0.045, '#fbfaf6', 0, 0.42, -0.016, 10);
      break;
  }
}
function faceGeo(f: Face): THREE.BufferGeometry {
  let g = mouths.get(f);
  if (!g) {
    const p = new Parts();
    p.s('plain');
    const brow = (tilt: number, y: number): void => {
      for (const s of [-1, 1]) p.add(new THREE.BoxGeometry(0.056, 0.013, 0.012), '#3b2a22', s * 0.068, y, 0.163, 0, 0, s * tilt);
    };
    const arc = (r: number, up: boolean, y: number): void => void p.add(new THREE.TorusGeometry(r, 0.008, 6, 14, Math.PI), '#6b2b2b', 0, y, 0.161, 0, 0, up ? Math.PI : 0);
    switch (f) {
      case 'happy': p.ell(0.043, 0.031, 0.012, '#7a2530', 0, 0.083, 0.155, 14).ell(0.034, 0.01, 0.008, '#ffffff', 0, 0.099, 0.163, 10).ell(0.022, 0.012, 0.008, '#f08a8a', 0, 0.066, 0.162, 8); brow(-0.12, 0.243); break;
      case 'sad': arc(0.026, false, 0.07); brow(-0.38, 0.236); break;
      case 'angry': p.box(0.05, 0.01, 0.01, '#6b2b2b', 0, 0.08, 0.162); brow(0.36, 0.226); break;
      case 'wow': p.ell(0.022, 0.032, 0.012, '#7a2530', 0, 0.076, 0.158, 12); brow(-0.06, 0.258); break;
      case 'think': p.add(new THREE.BoxGeometry(0.04, 0.01, 0.01), '#6b2b2b', 0.014, 0.083, 0.16, 0, 0, 0.18).add(new THREE.BoxGeometry(0.056, 0.013, 0.012), '#3b2a22', 0.068, 0.25, 0.163, 0, 0, 0.16).add(new THREE.BoxGeometry(0.056, 0.013, 0.012), '#3b2a22', -0.068, 0.23, 0.163); break;
      default: arc(0.024, true, 0.09); brow(-0.04, 0.238);
    }
    g = p.build();
    mouths.set(f, g);
  }
  return g;
}

export type Act = 'wave' | 'cheer' | 'point' | 'nod' | 'shrug' | 'dance';
/** Bewegliche Figur. Blickrichtung ist +z bei Drehung 0. */
export class Character {
  readonly root = new THREE.Group();
  readonly look: Look;
  private hips = new THREE.Group();
  private head = new THREE.Group();
  private arms: THREE.Group[] = [];
  private legs: THREE.Group[] = [];
  private face: THREE.Mesh | null = null;
  private phase = Math.random() * 6;
  private t = Math.random() * 10;
  private actT = 0;
  private act: Act | null = null;
  private walking = 0;
  talking = false;
  target: THREE.Vector3 | null = null;
  speed = 1.1;
  private faceName: Face = 'normal';

  constructor(look: Look, mat: THREE.Material, height = 0.66, shadow = true) {
    this.look = look;
    const r = rig(look);
    const mesh = (g: THREE.BufferGeometry): THREE.Mesh => {
      const m = new THREE.Mesh(g, mat);
      m.castShadow = shadow;
      m.receiveShadow = shadow;
      return m;
    };
    this.hips.add(mesh(r.body));
    this.head.position.y = 0.59;
    this.head.add(mesh(r.head));
    if (!look.robot) {
      this.face = mesh(faceGeo('normal'));
      this.face.castShadow = false;
      this.head.add(this.face);
    }
    this.hips.add(this.head);
    for (const s of [-1, 1]) {
      const a = new THREE.Group();
      a.position.set(s * 0.15, 0.53, 0);
      a.rotation.z = s * 0.2;
      a.add(mesh(r.arm));
      this.arms.push(a);
      this.hips.add(a);
      const l = new THREE.Group();
      l.position.set(s * 0.062, 0.25, 0);
      l.add(mesh(r.leg));
      this.legs.push(l);
      this.root.add(l);
    }
    this.root.add(this.hips);
    this.root.scale.setScalar(height * (look.scale ?? 1));
  }
  setFace(f: Face): void {
    if (f === this.faceName) return;
    this.faceName = f;
    if (this.face) this.face.geometry = faceGeo(f);
  }
  play(a: Act): void {
    this.act = a;
    this.actT = 0;
  }
  get height(): number {
    return this.root.scale.y * 1.12;
  }
  walkTo(x: number, z: number): void {
    this.target = new THREE.Vector3(x, this.root.position.y, z);
  }
  update(dt: number): void {
    this.t += dt;
    let move = false;
    if (this.target) {
      const dx = this.target.x - this.root.position.x, dz = this.target.z - this.root.position.z;
      const d = Math.hypot(dx, dz), step = this.speed * dt;
      if (d <= step || d < 0.01) {
        this.root.position.x = this.target.x;
        this.root.position.z = this.target.z;
        this.target = null;
      } else {
        this.root.position.x += (dx / d) * step;
        this.root.position.z += (dz / d) * step;
        this.turnTo(Math.atan2(dx, dz), dt * 9);
        move = true;
      }
    }
    this.walking += ((move ? 1 : 0) - this.walking) * Math.min(1, dt * 10);
    this.phase += dt * 10.5 * (0.6 + this.speed * 0.4);
    const sw = Math.sin(this.phase) * 0.62 * this.walking;
    this.legs[0]!.rotation.x = sw;
    this.legs[1]!.rotation.x = -sw;
    this.hips.position.y = Math.abs(Math.cos(this.phase)) * 0.03 * this.walking + Math.sin(this.t * 2.1) * 0.004;
    this.hips.rotation.z = Math.sin(this.phase) * 0.04 * this.walking;
    let a0 = -sw * 0.9, a1 = sw * 0.9, z0 = -0.2, z1 = 0.2, nod = Math.sin(this.t * 1.3) * 0.02, turn = Math.sin(this.t * 0.7) * 0.05;
    if (this.talking) {
      nod += Math.sin(this.t * 9) * 0.035;
      a1 -= 0.35 + Math.sin(this.t * 4.3) * 0.25;
      if (this.face) this.face.scale.y = 1 + Math.sin(this.t * 17) * 0.035;
    } else if (this.face) this.face.scale.y = 1;
    if (this.act) {
      this.actT += dt;
      const t = this.actT, end = this.act === 'dance' ? 4 : 1.7, k = Math.min(1, t * 5, (end - t) * 5);
      if (t >= end) this.act = null;
      else if (this.act === 'wave') z1 = 0.2 + k * (2.4 + Math.sin(t * 13) * 0.3);
      else if (this.act === 'cheer') { z0 = -0.2 - k * 2.5; z1 = 0.2 + k * 2.5; this.hips.position.y += Math.abs(Math.sin(t * 8)) * 0.1 * k; }
      else if (this.act === 'point') a1 = -1.5 * k;
      else if (this.act === 'nod') nod += Math.sin(t * 10) * 0.18 * k;
      else if (this.act === 'shrug') { z0 = -0.2 - k * 0.75; z1 = 0.2 + k * 0.75; a0 = a1 = -0.55 * k; turn += 0.15 * k; }
      else { z0 = -0.4 - k * (1 + Math.sin(t * 9)); z1 = 0.4 + k * (1 - Math.sin(t * 9)); this.hips.rotation.y = Math.sin(t * 6) * 0.5 * k; this.hips.position.y += Math.abs(Math.sin(t * 9)) * 0.06; }
    } else this.hips.rotation.y = 0;
    this.arms[0]!.rotation.set(a0, 0, z0);
    this.arms[1]!.rotation.set(a1, 0, z1);
    this.head.rotation.set(nod, turn, 0);
  }
  turnTo(a: number, k = 1): void {
    let d = a - this.root.rotation.y;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    this.root.rotation.y += d * Math.min(1, k);
  }
}
