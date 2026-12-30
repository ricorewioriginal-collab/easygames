// Baukasten für Modelle: Teile werden mit Farbe, Oberfläche und Nachtlicht zu EINER Geometrie verschmolzen.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SURF } from './materials';

export type Surf = keyof typeof SURF;
const tmpColor = new THREE.Color();
const hsl = { h: 0, s: 0, l: 0 };

/** Passende Oberfläche aus der Farbe ableiten, wenn keine angegeben ist. */
function guess(color: string): Surf {
  tmpColor.set(color).getHSL(hsl, THREE.SRGBColorSpace);
  if (hsl.h > 0.2 && hsl.h < 0.42 && hsl.s > 0.18 && hsl.l < 0.72) return 'leaf';
  if (hsl.h > 0.03 && hsl.h < 0.11 && hsl.s > 0.12 && hsl.s < 0.62 && hsl.l < 0.6) return 'wood';
  if (hsl.s < 0.14 && hsl.l < 0.45) return 'metal';
  if (hsl.s < 0.2 && hsl.l < 0.86) return 'stone';
  return 'plain';
}

export class Parts {
  private list: THREE.BufferGeometry[] = [];
  /** Leuchtkraft (0–1) für die nächsten Teile. */
  glow = 0;
  private cur: Surf | null = null;
  private seed = 7;
  /** Oberfläche für die nächsten Teile (null = aus der Farbe ableiten). */
  s(surf: Surf | null): this {
    this.cur = surf;
    return this;
  }
  rnd(): number {
    this.seed = (this.seed * 1103515245 + 12345) & 0x7fffffff;
    return (this.seed >> 8) / 0x7fffff;
  }
  add(geo: THREE.BufferGeometry, color: string, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0): this {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'glow', 'surf'].includes(name)) g.deleteAttribute(name);
    g.clearGroups();
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
    const n = g.getAttribute('position').count;
    if (!g.getAttribute('color')) {
      tmpColor.set(color);
      const cols = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) cols.set([tmpColor.r, tmpColor.g, tmpColor.b], i * 3);
      g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    }
    if (!g.getAttribute('glow')) g.setAttribute('glow', new THREE.BufferAttribute(new Float32Array(n).fill(this.glow), 1));
    if (!g.getAttribute('surf')) g.setAttribute('surf', new THREE.BufferAttribute(new Float32Array(n).fill(SURF[this.cur ?? guess(color)]), 1));
    this.list.push(g);
    geo.dispose();
    return this;
  }
  box(w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0, ry = 0): this {
    return this.add(new THREE.BoxGeometry(w, h, d), color, x, y + h / 2, z, ry);
  }
  /** Quader mit gebrochenen Kanten: die Kanten fangen Licht und wirken hochwertig. */
  bev(w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0, ry = 0, b = 0.018): this {
    const s = new THREE.Shape();
    const a = w / 2 - b, c = d / 2 - b;
    s.moveTo(-a, -d / 2); s.lineTo(a, -d / 2); s.lineTo(w / 2, -c); s.lineTo(w / 2, c); s.lineTo(a, d / 2); s.lineTo(-a, d / 2); s.lineTo(-w / 2, c); s.lineTo(-w / 2, -c); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2);
    return this.add(g, color, x, y, z, ry);
  }
  cyl(rt: number, rb: number, h: number, color: string, x = 0, y = 0, z = 0, seg = 10): this {
    return this.add(new THREE.CylinderGeometry(rt, rb, h, seg), color, x, y + h / 2, z);
  }
  cone(r: number, h: number, color: string, x = 0, y = 0, z = 0, seg = 10, ry = 0): this {
    return this.add(new THREE.ConeGeometry(r, h, seg), color, x, y + h / 2, z, ry);
  }
  ball(r: number, color: string, x = 0, y = 0, z = 0, seg = 7): this {
    return this.add(new THREE.SphereGeometry(r, seg > 6 ? 12 : 7, seg > 6 ? 8 : 5), color, x, y, z);
  }
  /** Ellipsoid mit glatten Normalen (Figuren, Tiere). */
  ell(rx: number, ry: number, rz: number, color: string, x = 0, y = 0, z = 0, seg = 14, rotX = 0, rotY = 0, rotZ = 0): this {
    const g = new THREE.SphereGeometry(1, seg, Math.ceil(seg * 0.7));
    const p = g.getAttribute('position'), n = g.getAttribute('normal');
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      p.setXYZ(i, v.x * rx, v.y * ry, v.z * rz);
      v.set(v.x / rx, v.y / ry, v.z / rz).normalize();
      n.setXYZ(i, v.x, v.y, v.z);
    }
    return this.add(g, color, x, y, z, rotY, rotX, rotZ);
  }
  /** Organischer Klumpen (Laub, Felsen): verbeulte Kugel, bei Laub mit weichen Normalen. */
  blob(r: number, color: string, x = 0, y = 0, z = 0, amp = 0.22, detail = 2, soft = 0.72): this {
    const g = new THREE.IcosahedronGeometry(r, detail);
    const p = g.getAttribute('position');
    const o = this.rnd() * 40;
    const v = new THREE.Vector3();
    const wob = (a: THREE.Vector3): number => Math.sin(a.x * 5.1 + o) * Math.cos(a.y * 4.7 - o) * 0.5 + Math.sin(a.z * 6.3 + a.x * 3.1 + o * 2) * 0.5;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).divideScalar(r);
      const k = r * (1 + amp * wob(v));
      p.setXYZ(i, v.x * k, v.y * k * 0.92, v.z * k);
    }
    g.computeVertexNormals();
    const n = g.getAttribute('normal');
    const m = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).normalize();
      m.fromBufferAttribute(n, i).lerp(v, soft).normalize();
      n.setXYZ(i, m.x, m.y, m.z);
    }
    return this.add(g, color, x, y, z);
  }
  /** Satteldach mit Überstand und Dachdicke, First entlang x. */
  gable(w: number, d: number, h: number, color: string, x = 0, y = 0, z = 0, ry = 0, wall?: string): this {
    const group = new Parts();
    const keep = this.cur;
    const t = 0.035, L = Math.hypot(d / 2, h) + 0.03, a = Math.atan2(h, d / 2);
    group.s('roof');
    for (const k of [-1, 1]) group.add(new THREE.BoxGeometry(w, t, L), color, 0, h / 2 + t / 2, (k * d) / 4, 0, k * a);
    group.s('wood').box(w + 0.01, 0.03, 0.05, shade(color, 0.72), 0, h + 0.01, 0);
    // Giebelwände
    const s = new THREE.Shape();
    s.moveTo(-d / 2 + 0.05, 0); s.lineTo(d / 2 - 0.05, 0); s.lineTo(0, h - 0.04); s.closePath();
    group.s('plaster').add(new THREE.ExtrudeGeometry(s, { depth: Math.max(0.02, w - 0.14), bevelEnabled: false }).translate(0, 0, -(w - 0.14) / 2).rotateY(Math.PI / 2), wall ?? shade(color, 1.35));
    this.add(group.build(), '#fff', x, y, z, ry);
    this.cur = keep;
    return this;
  }
  hip(w: number, d: number, h: number, color: string, x = 0, y = 0, z = 0): this {
    const keep = this.cur;
    const g = new THREE.CylinderGeometry(Math.SQRT1_2 * 0.12, Math.SQRT1_2, 1, 4, 1).toNonIndexed().rotateY(Math.PI / 4).scale(w, h, d).translate(0, h / 2, 0);
    g.computeVertexNormals();
    this.s('roof').add(g, color, x, y, z);
    this.s('wood').box(w + 0.02, 0.03, d + 0.02, shade(color, 0.6), x, y - 0.025, z);
    this.cur = keep;
    return this;
  }
  dome(r: number, color: string, x = 0, y = 0, z = 0): this {
    return this.add(new THREE.SphereGeometry(r, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2), color, x, y, z);
  }
  /** Ein Fenster mit Rahmen, Sims und auf Wunsch Läden oder Blumenkasten. side: 0 = +z, 1 = +x, 2 = −z, 3 = −x */
  win(x: number, y: number, z: number, side: 0 | 1 | 2 | 3, w = 0.17, h = 0.22, o: { frame?: string; shutter?: string; box?: string; glass?: string; lit?: number } = {}): this {
    const keep = this.cur, before = this.glow;
    const p = new Parts();
    const r = this.rnd();
    p.s('plain').box(w + 0.045, h + 0.045, 0.022, o.frame ?? '#fbfaf6', 0, -0.0225, 0);
    p.glow = o.lit ?? (r < 0.26 ? 0 : 0.5 + r * 0.5);
    p.s('glass').box(w, h, 0.03, o.glass ?? '#41607c', 0, 0, 0.002);
    p.glow = 0;
    p.s('plain').box(0.014, h, 0.036, o.frame ?? '#fbfaf6', 0, 0, 0.002).box(w, 0.014, 0.036, o.frame ?? '#fbfaf6', 0, h * 0.58, 0.002);
    p.box(w + 0.08, 0.018, 0.05, o.frame ?? '#f3efe6', 0, -0.035, 0.012);
    if (o.shutter) for (const k of [-1, 1]) p.s('wood').box(w * 0.42, h + 0.02, 0.02, o.shutter, k * (w / 2 + w * 0.24), -0.01, 0.012);
    if (o.box) {
      p.s('wood').box(w + 0.04, 0.05, 0.06, '#8a5a35', 0, -0.075, 0.035);
      for (let i = 0; i < 4; i++) p.s('leaf').ell(0.028, 0.028, 0.028, i % 2 ? o.box : '#5f9a3c', -w / 2 + 0.02 + (i * w) / 3.4, -0.015, 0.045, 6);
    }
    this.add(p.build(), '#fff', x, y, z, [0, Math.PI / 2, Math.PI, -Math.PI / 2][side]);
    this.cur = keep;
    this.glow = before;
    return this;
  }
  /** Fensterreihen auf allen vier Seiten eines Quaders. */
  windows(w: number, d: number, y0: number, floors: number, fh: number, o: Parameters<Parts['win']>[6] & { ww?: number; hh?: number; gap?: number; skipFront?: boolean; cx?: number; cz?: number } = {}): this {
    const ww = o.ww ?? 0.16, hh = Math.min(o.hh ?? fh * 0.54, fh * 0.72), gap = o.gap ?? 0.4;
    const cx = o.cx ?? 0, cz = o.cz ?? 0;
    for (let f = 0; f < floors; f++) {
      const y = y0 + f * fh + (fh - hh) * 0.45;
      const nx = Math.max(1, Math.round(w / gap)), nz = Math.max(1, Math.round(d / gap));
      for (let i = 0; i < nx; i++) {
        const x = cx - w / 2 + (i + 0.5) * (w / nx);
        if (!(o.skipFront && f === 0)) this.win(x, y, cz + d / 2, 0, ww, hh, o);
        this.win(x, y, cz - d / 2, 2, ww, hh, o);
      }
      for (let i = 0; i < nz; i++) {
        const z = cz - d / 2 + (i + 0.5) * (d / nz);
        this.win(cx + w / 2, y, z, 1, ww, hh, o);
        this.win(cx - w / 2, y, z, 3, ww, hh, o);
      }
    }
    return this;
  }
  /** Durchgehende Glasbänder für Hochhäuser (wenige Dreiecke je Etage). */
  bands(w: number, d: number, y0: number, floors: number, fh: number, glass: string, mull: string, cols = 6): this {
    const keep = this.cur, g0 = this.glow;
    for (let f = 0; f < floors; f++) {
      const y = y0 + f * fh + fh * 0.22, h = fh * 0.58;
      for (let i = 0; i < cols; i++) {
        for (const [len, off, rot] of [[w, d / 2, 0], [w, -d / 2, 0], [d, w / 2, 1], [d, -w / 2, 1]] as const) {
          const r = this.rnd();
          this.glow = r < 0.4 ? 0 : 0.35 + r * 0.55;
          const c = -len / 2 + ((i + 0.5) * len) / cols;
          this.s('glass').box(rot ? 0.02 : (len / cols) * 0.86, h, rot ? (len / cols) * 0.86 : 0.02, glass, rot ? off : c, y, rot ? c : off);
        }
      }
    }
    this.glow = 0;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) this.s('metal').box(0.05, floors * fh, 0.05, mull, (sx * w) / 2, y0, (sz * d) / 2);
    this.cur = keep;
    this.glow = g0;
    return this;
  }
  get empty(): boolean {
    return !this.list.length;
  }
  build(): THREE.BufferGeometry {
    const g = mergeGeometries(this.list, false)!;
    for (const p of this.list) p.dispose();
    this.list = [];
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  }
}

export const shade = (hex: string, f: number): string => {
  const c = new THREE.Color(hex);
  if (f < 1) c.multiplyScalar(f);
  else c.lerp(new THREE.Color('#ffffff'), Math.min(1, f - 1));
  return '#' + c.getHexString();
};
