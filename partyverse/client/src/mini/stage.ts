import * as THREE from 'three';
import type { Base, Fx as FxEv } from '@shared/mini/lib';
import type { CharacterId } from '@shared/characters';
import { getCharacter } from '@shared/characters';
import type { Mini } from '@shared/mini';
import { createCharacter, type CharacterAnim, type CharacterRig, type HatId } from '../render/characters';
import type { Engine, View } from '../render/engine';
import { World, water } from '../render/env';
import { Fx, label } from '../render/fx';
import { Batch, Figure, loadPack, model, type FigureId } from '../render/packs';
import { glow, toon } from '../render/materials';
import { box, mesh } from '../game/props';
import type { Look } from '../game/boardview';
import { pattern, type Pattern } from './tex';
import { SETS } from './sets';

export interface Cam { look: [number, number, number]; w: number; h: number; pitch?: number; fov?: number; turn?: boolean }
export type AnyState = Omit<Base, 'k'> & { k: any } & Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
export interface SetDef {
  world: string;
  cam: Cam;
  build(s: Stage, st: AnyState): void;
  /** Modell für Dinge auf dem Feld */
  ent?: Record<string, (s: Stage) => THREE.Object3D>;
  /** Figur anders darstellen (z. B. im Kart) */
  size?: number;
  noRing?: boolean;
  packs?: Array<'mini' | 'common' | 'prismara' | 'nova' | 'wurzelwild' | 'funkinsel' | 'paradox' | 'carnival'>;
}
export interface Cast { id: string; name: string; character: CharacterId; look?: Look; tag?: string }
interface Actor { rig: CharacterRig; root: THREE.Group; ring: THREE.Mesh; seen: number; gone: boolean; flat: boolean; vx: number; vz: number }

/** Bühne für ein Minispiel: Kulisse, Figuren, Dinge und Effekte aus dem Spielzustand */
export class Stage implements View {
  readonly world: World;
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  readonly fx = new Fx();
  readonly root = new THREE.Group();
  readonly actors: Actor[] = [];
  readonly colors: number[];
  private ents = new Map<number, { o: THREE.Object3D; k: string; seen: number }>();
  private upd: Array<(dt: number, t: number, s: AnyState) => void> = [];
  private hooks = new Map<string, Array<(f: FxEv, s: AnyState) => void>>();
  private set: SetDef;
  private tick = 0;
  s: AnyState;
  time = 0;
  shake = 0;
  calm = false;
  cam: Cam;
  /** Kamera folgt (z. B. nach oben) */
  offset = new THREE.Vector3();
  onSfx: (name: string, vol?: number, pitch?: number) => void = () => undefined;
  onPoints: (i: number, text: string, color: string) => void = () => undefined;
  freeze = true;

  private constructor(readonly e: Engine, readonly def: Mini, readonly cast: Cast[], st: AnyState) {
    this.set = SETS[def.id]!;
    this.cam = this.set.cam;
    this.world = new World(e, this.set.world, 13);
    this.scene = this.world.scene;
    this.camera = new THREE.PerspectiveCamera(this.cam.fov ?? 34, 1, 0.5, 600);
    this.s = st;
    this.scene.add(this.root, this.fx.root);
    this.colors = cast.map((c) => new THREE.Color(getCharacter(c.character).colors.primary).getHex());
    this.set.build(this, st);
    cast.forEach((c, i) => {
      const rig = createCharacter(c.character), root = new THREE.Group();
      rig.root.scale.setScalar(this.set.size ?? 0.92);
      if (c.look?.hat) rig.setHat(c.look.hat as HatId);
      root.add(rig.root);
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.56, 0.72, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: this.colors[i]!, transparent: true, opacity: 0.9, depthWrite: false }));
      ring.position.y = 0.04;
      ring.visible = !this.set.noRing;
      root.add(ring);
      if (c.tag) { const l = label(c.tag, '#fff', 0.62, getCharacter(c.character).colors.secondary); l.position.y = 2.35; l.material.depthTest = false; root.add(l); }
      this.scene.add(root);
      this.actors.push({ rig, root, ring, seen: 0, gone: false, flat: false, vx: 0, vz: 0 });
    });
    this.sync(0, true);
  }
  static async create(e: Engine, def: Mini, cast: Cast[], st: Base): Promise<Stage> {
    const set = SETS[def.id]!;
    await Promise.all(['common' as const, 'mini' as const, ...(set.packs ?? [])].map((p) => loadPack(p)));
    return new Stage(e, def, cast, st as AnyState);
  }
  // ── Bausteine für die Kulissen ──
  add<T extends THREE.Object3D>(o: T, x = 0, y = 0, z = 0, ry = 0): T {
    o.position.set(x, y, z);
    if (ry) o.rotation.y = ry;
    this.root.add(o);
    return o;
  }
  every(f: (dt: number, t: number, s: AnyState) => void): void {
    this.upd.push(f);
  }
  on(kind: string, f: (f: FxEv, s: AnyState) => void): void {
    this.hooks.set(kind, [...(this.hooks.get(kind) ?? []), f]);
  }
  floor(w: number, d: number, p: Pattern, a: number, b: number, o: { rep?: number; y?: number; side?: number; h?: number; z?: number; x?: number; rough?: number } = {}): THREE.Mesh {
    const h = o.h ?? 0.8, r = o.rep ?? 2, top = new THREE.MeshStandardMaterial({ map: pattern(p, a, b, w / r, d / r), roughness: o.rough ?? 0.75 }), side = toon(o.side ?? a, { rough: 0.8 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, top, side, side, side]);
    m.receiveShadow = m.castShadow = true;
    return this.add(m, o.x ?? 0, (o.y ?? 0) - h / 2, o.z ?? 0);
  }
  disc(r: number, p: Pattern, a: number, b: number, o: { rep?: number; y?: number; side?: number; h?: number; r2?: number; rough?: number } = {}): THREE.Mesh {
    const h = o.h ?? 0.8, k = (r * 2) / (o.rep ?? 2), side = toon(o.side ?? a, { rough: 0.8 });
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, o.r2 ?? r * 0.94, h, 64), [side, new THREE.MeshStandardMaterial({ map: pattern(p, a, b, k, k), roughness: o.rough ?? 0.75 }), side]);
    m.receiveShadow = m.castShadow = true;
    return this.add(m, 0, (o.y ?? 0) - h / 2, 0);
  }
  sea(y: number, deep: number, shallow: number, glowK = 0, scale = 1): THREE.Mesh {
    return this.add(water({ size: 420, deep, shallow, glow: glowK, scale }), 0, y, 0);
  }
  ground(y: number, c: number, r = 220): THREE.Mesh {
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 }));
    m.receiveShadow = true;
    return this.add(m, 0, y, 0);
  }
  /** Modelle im Ring um die Arena, vorn bleibt frei */
  around(names: string[], n: number, r0: number, r1: number, y: number, s0: number, s1 = s0, o: { front?: number; sx?: number; face?: boolean } = {}): void {
    const b = new Batch();
    let k = 0;
    for (let i = 0; k < n && i < n * 20; i++) {
      const a = Math.random() * 6.283, r = r0 + Math.random() * (r1 - r0), x = Math.sin(a) * r * (o.sx ?? 1), z = Math.cos(a) * r;
      if (z > (o.front ?? 3)) continue;
      b.put(names[k % names.length]!, x, y, z, o.face ? Math.atan2(-x, -z) : Math.random() * 6.283, s0 + Math.random() * (s1 - s0));
      k++;
    }
    b.build(this.root);
  }
  crowd(x: number, y: number, z: number, n: number, gap = 0.9, face = 0): void {
    // Zuschauer: bunte Kugelwesen, die hüpfen
    const g = new THREE.SphereGeometry(0.36, 14, 10), im = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.6 }), n), ey = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 6, 6), new THREE.MeshBasicMaterial({ color: 0x1d1238 }), n * 2);
    const C = [0xff6b8a, 0xffd23f, 0x5fd0ff, 0x7de07a, 0xc89bff, 0xff9f4a, 0xf4f4ff], m = new THREE.Matrix4(), c = new THREE.Color();
    for (let i = 0; i < n; i++) im.setColorAt(i, c.setHex(C[(i * 5 + 2) % 7]!));
    im.castShadow = true;
    const gr = new THREE.Group();
    gr.add(im, ey);
    this.add(gr, x, y, z, face);
    const per = Math.max(1, Math.ceil(n / 2));
    let hype = 0;
    for (const k of ['tor', 'ziel', 'fertig', 'finale', 'aus', 'bumm']) this.on(k, () => { hype = 1.2; });
    this.every((dt, t) => {
      hype = Math.max(0, hype - dt);
      for (let i = 0; i < n; i++) {
        const px = ((i % per) - (per - 1) / 2) * gap + (i >= per ? gap / 2 : 0), pz = i >= per ? -0.9 : 0, py = 0.36 + (i >= per ? 0.55 : 0) + Math.abs(Math.sin(t * (3 + hype * 4) + i * 1.7)) * (0.08 + hype * 0.4);
        im.setMatrixAt(i, m.makeTranslation(px, py, pz));
        for (const s of [0, 1]) ey.setMatrixAt(i * 2 + s, m.makeTranslation(px + (s ? 0.12 : -0.12), py + 0.08, pz + 0.32));
      }
      im.instanceMatrix.needsUpdate = ey.instanceMatrix.needsUpdate = true;
    });
  }
  figure(id: FigureId, h: number, anim = 'idle'): Figure {
    const f = new Figure(id, h, anim);
    this.every((dt) => f.update(dt));
    return f;
  }
  // ── Zustand ──
  /** Neuer Stand (Gastgeber: jedes Bild, Gäste: Schnappschüsse) */
  push(s: AnyState): void {
    if (s !== this.s) { if (this.s.k && !s.k) s.k = this.s.k; }
    this.s = s;
  }
  effects(list: FxEv[]): void {
    for (const f of list) this.play(f);
  }
  private play(f: FxEv): void {
    const [k, x, y, z, v] = f, fx = this.fx, S = this.onSfx, who = typeof v === 'number' ? v : 0, col = this.colors[who] ?? 0xffffff;
    for (const h of this.hooks.get(k) ?? []) h(f, this.s);
    switch (k) {
      case 'coin': fx.burst(x, y, z, 0xffd23f, 7, { v: 2.5, size: 0.24, shape: 1 }); S('coin', 0.7); break;
      case 'gem': fx.burst(x, y, z, [0x7ff0ff, 0xffffff, 0xff9be0], 16, { v: 4, size: 0.36, shape: 1 }); fx.text('+5', x, y + 1, z, '#8ff6ff', 0.9); S('shard'); break;
      case 'bumm': fx.burst(x, y, z, [0xff7a1a, 0xffd23f, 0x6b5a66], 34, { v: 8, size: 0.95, life: 0.8 }); fx.ring(x, 0.3, z, 0xffb02e, 5); this.shake = 0.5; S('boom', 0.8); break;
      case 'schuss': fx.burst(x, y, z, 0xffffff, 8, { v: 2, size: 0.5, g: 0 }); S('throw'); break;
      case 'rums': fx.burst(x, y, z, 0xffffff, who > 1 ? 16 : 8, { v: 4, size: 0.3, shape: 1 }); if (who > 1) this.shake = Math.max(this.shake, 0.22); S('bump', 0.7); break;
      case 'hopp': fx.burst(x, y + 0.1, z, 0xffffff, 4, { v: 1.4, size: 0.24, up: 0.2 }); S('jump', 0.45); break;
      case 'feder': S('pop'); fx.ring(x, y + 0.1, z, 0x7dff6a, 2); break;
      case 'dash': case 'turbo': fx.burst(x, 0.4, z, col, 8, { v: 2.4, size: 0.3, up: 0.4 }); S(k === 'turbo' ? 'boost' : 'whoosh', 0.6); break;
      case 'platsch': fx.burst(x, y + 0.6, z, [0xffffff, 0x9fe8ff], 24, { v: 5, size: 0.45, up: 4, g: 11 }); S('splat', 0.7); break;
      case 'aus': case 'platt': fx.burst(x, y + 0.8, z, 0xffffff, 16, { v: 5, size: 0.4, shape: 1 }); S('hit'); this.shake = 0.3; if (k === 'platt') { const a = this.actors[who]; if (a) a.flat = true; } break;
      case 'erwischt': fx.text('Erwischt!', x, y + 2.4, z, '#ffe27a', 0.8); fx.burst(x, y + 1, z, 0xffe27a, 20, { v: 5 }); S('bad'); break;
      case 'feuer': fx.burst(x, y, z, [0xff5a1a, 0xffc23a], 22, { v: 4, size: 0.6 }); S('hit'); break;
      case 'treffer': fx.burst(x, y, z, [0xffffff, col], 14, { v: 4.5, size: 0.32, shape: 1 }); S('hit', 0.7); break;
      case 'schnee': fx.burst(x, y, z, 0xffffff, 9, { v: 2.5, size: 0.24 }); break;
      case 'wurf': S('throw', 0.5); break;
      case 'knack': fx.burst(x, y, z, 0xffb52e, 7, { v: 2, size: 0.3, up: -1 }); S('pop', 0.3); break;
      case 'item': fx.burst(x, y, z, [0xffffff, 0xffd23f], 14, { v: 3, size: 0.3, shape: 1 }); S('item', 0.6); break;
      case 'farbe': fx.burst(x, y, z, col, 30, { v: 6, size: 0.5 }); S('splat'); break;
      case 'fang': fx.burst(x, y, z, 0xffffff, 6, { v: 2, size: 0.25, shape: 1 }); S('pop', 0.7); break;
      case 'fertig': fx.burst(x, y, z, [0xffd23f, 0xff6b8a, 0x7dff6a], 24, { v: 5, shape: 1 }); fx.text('Fertig!', x, y + 1.2, z, '#ffe27a', 0.9); S('good'); break;
      case 'falsch': fx.text('✗', x, y + 0.4, z, '#ff5a6e', 0.9, 0.7); S('beep', 0.4, 0.5); break;
      case 'ok': S('click'); break;
      case 'tick': S('tick', 0.5); break;
      case 'perfekt': fx.text('Perfekt!', x, y + 0.5, z, '#ffe27a', 0.62, 0.7); fx.burst(x, y, z, 0xffe27a, 7, { v: 2.5, size: 0.28, shape: 1 }); S('good', 0.35, 1.3); break;
      case 'gut': fx.text('Gut', x, y + 0.5, z, '#9dffb0', 0.55, 0.6); S('pop', 0.5); break;
      case 'daneben': fx.text('✗', x, y + 0.4, z, '#ff8a9a', 0.6, 0.5); break;
      case 'ziel': fx.confetti(x, y + 1, z, 46, 4); fx.text('Ziel!', x, y + 2, z, '#ffe27a', 1); S('jubel', 0.6); break;
      case 'tor': fx.confetti(x, 1, z, 60, 5); S('jubel', 0.8); this.shake = 0.3; break;
      case 'runde': S('lap', 0.6); break;
      case 'kick': fx.burst(x, y, z, 0xffffff, 6, { v: 2.5, size: 0.24 }); S('pad', 0.7); break;
      case 'klotz': S('diceLand', 0.7); fx.burst(x, y, z, 0xffffff, 5, { v: 1.6, size: 0.22 }); break;
      case 'paddel': fx.burst(x, 0.2, z, [0xffffff, 0x9fe8ff], 6, { v: 2, size: 0.3 }); S('slip', 0.25); break;
      case 'weiter': S('swap', 0.7); fx.ring(x, 1, z, 0xff5a6e, 2.5); break;
      case 'signal': S('go', 0.9); break;
      case 'finte': S('tick'); break;
      case 'blitz': S('hit'); this.shake = 0.3; fx.burst(x, y, z, 0xffffff, 18, { v: 6, shape: 1 }); break;
      case 'pump': S('step', 0.8, 1.4); break;
      case 'takt': S(who % 4 === 0 ? 'step' : 'tick', who % 4 === 0 ? 1 : 0.6, who % 4 === 0 ? 0.6 : 1); break;
      case 'ruf': S('beep'); break;
      case 'zupf': fx.ring(x, 0.05, z, 0xffffff, 1, 0.4); S('tick', 0.4); break;
      case 'biss': fx.burst(x, 0.1, z, [0xffffff, 0x9fe8ff], 12, { v: 3, size: 0.3, up: 2.5 }); S('pop', 0.8, 0.7); break;
      case 'hau': fx.burst(x, 0.2, z, 0xffffff, 12, { v: 4, size: 0.3 }); this.shake = 0.35; S('smash', 0.6); break;
      case 'welle': S('whoosh'); this.shake = 0.2; break;
      case 'alarm': S('beep', 0.6, 0.7); break;
      case 'finale': fx.confetti(0, 5, 0, 160, 14); fx.burst(x, y, z, [0xff7a1a, 0xffd23f, 0xb06bff], 60, { v: 11, size: 1 }); this.shake = 1; S('boom'); S('jubel'); break;
      case 'dreh': S('swap', 0.6); break;
      case 'schnarch': S('step', 0.5, 0.5); break;
      case 'wach': S('beep', 0.7, 0.8); break;
      case 'blick': S('bad', 0.8); break;
      case 'flut': S('good', 0.5); break;
    }
  }
  private sync(dt: number, snap = false): void {
    const s = this.s, k = snap ? 1 : 1 - Math.exp(-dt * 30);
    this.actors.forEach((a, i) => {
      const b = s.p[i];
      if (!b) return;
      const r = a.root, far = Math.hypot(r.position.x - b.x, r.position.z - b.z) > 3;
      r.position.x += (b.x - r.position.x) * (far ? 1 : k);
      r.position.y += (b.y - r.position.y) * (far ? 1 : k);
      r.position.z += (b.z - r.position.z) * (far ? 1 : k);
      a.rig.root.rotation.y = snap ? b.face : a.rig.root.rotation.y + Math.atan2(Math.sin(b.face - a.rig.root.rotation.y), Math.cos(b.face - a.rig.root.rotation.y)) * k;
      a.ring.position.y = b.on ? 0.04 : 0.04 - Math.min(3, Math.max(0, b.y - Math.max(0, 0)));
      const v = Math.hypot(b.vx, b.vz);
      let an: CharacterAnim = 'idle', sp = 1;
      if (b.stun > 0.1) an = 'shock';
      else if (b.act === 'cheer') an = 'celebrate';
      else if (b.act === 'throw' || b.act === 'press') an = 'point';
      else if (!b.on) an = 'jump';
      else if (v > 0.7) { an = v > 3 ? 'run' : 'walk'; sp = Math.max(0.7, v / 5); }
      if (a.rig.current !== an) a.rig.play(an, { speed: sp, loop: an === 'jump' ? false : undefined } as { speed: number });
      const sy = a.flat ? 0.08 : b.act === 'duck' ? 0.55 : 1, S = this.set.size ?? 0.92, q = a.rig.root.scale;
      q.y += (S * sy - q.y) * Math.min(1, dt * 18 + (snap ? 1 : 0));
      q.x = q.z = a.flat ? S * 1.35 : S;
      if (b.out && !a.gone) a.seen += dt;
      r.visible = !(b.out && !a.flat && (a.seen > 1.6 || b.y < -4));
      if (b.out && !a.flat && !this.set.size) a.ring.visible = false;
    });
    this.tick++;
    for (const e of s.e) {
      let q = this.ents.get(e.i);
      if (!q) {
        const mk = this.set.ent?.[e.k] ?? this.set.ent?.['*'];
        const o = mk ? mk(this) : new THREE.Mesh(new THREE.SphereGeometry(0.3), glow(0xffffff));
        o.userData['k'] = e.k;
        o.position.set(e.x, e.y, e.z);
        this.root.add(o);
        q = { o, k: e.k, seen: 0 };
        this.ents.set(e.i, q);
      }
      q.seen = this.tick;
      if (o3(q.o)) { q.o.position.x += (e.x - q.o.position.x) * k; q.o.position.y += (e.y - q.o.position.y) * k; q.o.position.z += (e.z - q.o.position.z) * k; }
      q.o.userData['e'] = e;
      (q.o.userData['tick'] as ((o: THREE.Object3D, e: unknown, t: number) => void) | undefined)?.(q.o, e, this.time);
    }
    for (const [i, q] of this.ents) if (q.seen !== this.tick) { q.o.removeFromParent(); this.ents.delete(i); }
  }
  /** Breite Arenen drehen sich im Hochformat um 90°, damit alles groß bleibt */
  get turned(): boolean {
    return !!this.cam.turn && this.e.aspect < 0.85;
  }
  update(dt: number): void {
    this.time += dt;
    this.world.update(dt);
    this.sync(dt);
    for (const u of this.upd) u(dt, this.time, this.s);
    for (const a of this.actors) a.rig.update(dt);
    this.fx.update(dt);
    const c = this.cam, cm = this.camera, asp = this.e.aspect, turn = this.turned, v = ((c.fov ?? 34) * Math.PI) / 360, p = c.pitch ?? 0.85;
    const w = turn ? c.h * 1.05 : c.w, h = turn ? c.w : c.h;
    const d = Math.max(w / (Math.tan(v) * asp), (h * Math.sin(p) + 1.4) / Math.tan(v)) + h * Math.cos(p) * 0.55;
    const [lx, ly, lz] = c.look, X = lx + this.offset.x, Y = ly + this.offset.y, Z = lz + this.offset.z;
    if (turn) cm.position.set(X + Math.cos(p) * d, Y + Math.sin(p) * d, Z);
    else cm.position.set(X, Y + Math.sin(p) * d, Z + Math.cos(p) * d);
    if (this.shake > 0 && !this.calm) { this.shake = Math.max(0, this.shake - dt * 1.8); cm.position.x += (Math.random() - 0.5) * this.shake; cm.position.y += (Math.random() - 0.5) * this.shake; }
    cm.lookAt(X, Y, Z);
    this.world.focus(X, Y, Z);
    this.world.shadowReach(Math.max(c.w, c.h) + 4);
  }
  screenOf(i: number, up = 2.2): [number, number] {
    const v = this.actors[i]!.root.position.clone();
    v.y += up;
    v.project(this.camera);
    const [w, h] = this.e.size;
    return [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h];
  }
  dispose(): void {
    for (const a of this.actors) a.rig.dispose();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry && !m.geometry.userData['shared']) m.geometry.dispose();
      for (const x of m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : []) if (!x.userData['shared']) x.dispose();
    });
  }
}
const o3 = (o: THREE.Object3D): boolean => !o.userData['still'];
export { box, mesh, model, toon, glow, label };
