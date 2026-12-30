import * as THREE from 'three';
import type { Board, BoardNode } from '@shared/board/types';
import type { BuddyId, GameState, PlayerState } from '@shared/core/types';
import { BUDDIES } from '@shared/core/items';
import { getCharacter } from '@shared/characters';
import { createCharacter, type CharacterRig, type HatId } from '../render/characters';
import { Figure, type FigureId } from '../render/packs';
import { World } from '../render/env';
import { Fx, label } from '../render/fx';
import type { Engine, View } from '../render/engine';
import { glow, toon } from '../render/materials';
import { buildScenery, type Scenery } from './scenery';
import { Spaces } from './spaces';
import { bankHouse, beam, box, crownMesh, gateArch, ghostHouse, GOLD, Host, mesh, shopStand, stationSign, tent } from './props';

export const CHAR = 0.92;
export interface Look { hat: string | null; trail: number | null }
export class Token {
  readonly rig: CharacterRig;
  readonly root = new THREE.Group();
  buddy: Figure | null = null;
  buddyId: BuddyId | null = null;
  readonly shield: THREE.Mesh;
  busy = false;
  constructor(p: PlayerState, look?: Look) {
    this.rig = createCharacter(p.character);
    this.rig.root.scale.setScalar(CHAR);
    if (look?.hat) this.rig.setHat(look.hat as HatId);
    if (look?.trail) this.rig.setTrail(look.trail);
    this.root.add(this.rig.root);
    this.shield = new THREE.Mesh(new THREE.SphereGeometry(1.25, 24, 16), new THREE.MeshStandardMaterial({ color: 0x7fe0ff, transparent: true, opacity: 0.22, roughness: 0.05, emissive: 0x3fc4ff, emissiveIntensity: 0.4, depthWrite: false }));
    this.shield.position.y = 0.95;
    this.shield.visible = false;
    this.root.add(this.shield);
  }
  setBuddy(id: BuddyId | null): void {
    if (id === this.buddyId) return;
    this.buddy?.root.removeFromParent();
    this.buddy = null;
    this.buddyId = id;
    if (!id) return;
    this.buddy = new Figure(BUDDIES[id].model as FigureId, id === 'summi' ? 0.7 : 0.95, id === 'summi' ? 'flying' : 'walk');
    this.root.add(this.buddy.root);
  }
  update(dt: number, t: number): void {
    this.rig.update(dt);
    if (this.buddy) {
      this.buddy.update(dt);
      const a = this.rig.root.rotation.y;
      this.buddy.root.position.lerp(new THREE.Vector3(-Math.sin(a) * 1.05 + Math.cos(a) * 0.5, this.buddyId === 'summi' ? 1.5 + Math.sin(t * 3) * 0.15 : 0, -Math.cos(a) * 1.05 - Math.sin(a) * 0.5), Math.min(1, dt * 6));
      this.buddy.root.rotation.y = a;
    }
  }
}
const ease = (k: number): number => k * k * (3 - 2 * k);

/** 3D-Ansicht des Bretts: Szene, Spielfiguren, Krone und Kamera */
export class BoardView implements View {
  readonly world: World;
  readonly scene: THREE.Scene;
  readonly camera = new THREE.PerspectiveCamera(42, 1, 0.3, 700);
  readonly fx = new Fx();
  readonly tokens = new Map<string, Token>();
  readonly host = new Host();
  readonly crown = new THREE.Group();
  readonly spaces: Spaces;
  readonly dice = new THREE.Group();
  private tents = new Map<number, THREE.Group>();
  private traps = new Map<number, THREE.Object3D>();
  private buddy: Figure | null = null;
  private buddyNode = -1;
  private anims: Array<(dt: number) => boolean> = [];
  private props: Array<(dt: number) => void> = [];
  readonly gates: Array<{ node: number; open(): void }> = [];
  private hostAt = new THREE.Vector3();
  state: GameState | null = null;
  time = 0;
  speed = 1;
  // Kamera: Ziel, Abstand, Neigung
  private camT = new THREE.Vector3();
  private camD = 40;
  private camP = 0.8;
  private camY = 0;
  private want = { get: (): THREE.Vector3 => new THREE.Vector3(), d: 40, p: 0.8, yaw: 0, k: 3 };
  shake = 0;
  calm = false;

  private constructor(readonly e: Engine, readonly b: Board, readonly sc: Scenery) {
    this.world = new World(e, b.def.id, 18);
    this.scene = this.world.scene;
    this.spaces = new Spaces(b);
    this.scene.add(sc.root, this.spaces.root, this.fx.root);
    this.crown.add(crownMesh(), beam(0xffd76a, 12, 0.95));
    this.crown.visible = false;
    this.scene.add(this.crown, this.host.root, this.dice);
    this.host.root.visible = false;
    for (const n of b.nodes) this.prop(n);
    this.overview(true);
  }
  static async create(e: Engine, b: Board): Promise<BoardView> {
    return new BoardView(e, b, await buildScenery(b));
  }
  /** Bau neben Laden-, Geister-, Haltestellen- und Torfeldern */
  private prop(n: BoardNode): void {
    if (!['shop', 'ghost', 'station', 'gate', 'bank'].includes(n.kind)) return;
    const at = this.side(n, n.kind === 'station' ? 1.7 : 2.5);
    const add = (o: THREE.Object3D, face = true): void => { o.position.copy(at); if (face) o.rotation.y = Math.atan2(n.x - at.x, n.z - at.z) * 0.55; o.scale.setScalar(0.92); this.scene.add(o); };
    if (n.kind === 'shop') { const s = shopStand(); add(s.root); this.props.push(s.update); }
    else if (n.kind === 'ghost') { const s = ghostHouse(); add(s.root); this.props.push(s.update); }
    else if (n.kind === 'bank') add(bankHouse());
    else if (n.kind === 'station') add(stationSign(), false);
    else { const g = gateArch(); g.root.position.set(n.x, n.y, n.z); g.root.rotation.y = n.dir; this.scene.add(g.root); this.props.push(g.update); this.gates.push({ node: n.id, open: g.open }); }
  }
  /** Freie Stelle neben einem Feld (möglichst hinter dem Weg, damit nichts verdeckt wird) */
  side(n: BoardNode, r: number): THREE.Vector3 {
    let best = new THREE.Vector3(), bv = -1e9;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2, x = n.x + Math.sin(a) * r, z = n.z + Math.cos(a) * r;
      let v = -Math.cos(a) * 2.4 - Math.abs(this.sc.height(x, z) - n.y) * 1.2;
      for (const q of this.b.nodes) if (q !== n) v -= Math.max(0, 2.7 - Math.hypot(q.x - x, q.z - z)) * 1.6;
      if (v > bv) { bv = v; best = new THREE.Vector3(x, Math.max(-0.1, this.sc.height(x, z)), z); }
    }
    return best;
  }
  node(i: number): THREE.Vector3 {
    const n = this.b.nodes[i]!;
    return new THREE.Vector3(n.x, n.y + 0.17, n.z);
  }
  // ── Kamera ──
  private fitD(d: number): number {
    const a = this.camera.aspect;
    return d * (a < 1 ? 1 + (1 - a) * 0.75 : 1);
  }
  look(get: () => THREE.Vector3, d = 15, p = 0.62, yaw = 0, k = 4): void {
    this.want = { get, d, p, yaw, k };
  }
  follow(id: string, d = 15): void {
    const t = this.tokens.get(id);
    if (t) this.look(() => t.root.position, d);
  }
  overview(now = false): void {
    const c = new THREE.Vector3();
    for (const n of this.b.nodes) c.add(new THREE.Vector3(n.x, n.y, n.z));
    c.multiplyScalar(1 / this.b.nodes.length);
    c.z += 1.5;
    const d = this.e.aspect < 0.85 ? 112 : 78;
    this.look(() => c, d, 0.95, 0, 2);
    if (now) { this.camT.copy(c); this.camD = this.fitD(d); this.camP = 0.95; }
  }
  /** Die Kamera ist angekommen */
  async settle(ms = 700): Promise<void> {
    await this.wait(ms / 1000);
  }
  // ── Zeit ──
  wait(s: number): Promise<void> {
    return this.anim(s, () => undefined);
  }
  anim(dur: number, f: (k: number) => void): Promise<void> {
    return new Promise((res) => {
      let t = 0;
      this.anims.push((dt) => {
        t += dt * this.speed;
        const k = dur > 0 ? Math.min(1, t / dur) : 1;
        f(k);
        if (k < 1) return true;
        res();
        return false;
      });
    });
  }
  // ── Zustand übernehmen ──
  setup(s: GameState, looks: Record<string, Look>): void {
    this.state = s;
    for (const id of s.order) {
      if (this.tokens.has(id)) continue;
      const t = new Token(s.players[id]!, looks[id]);
      this.tokens.set(id, t);
      this.scene.add(t.root);
    }
    this.sync(s, true);
  }
  /** Gleicht alles ab, was nicht gerade animiert wird */
  sync(s: GameState, snap = false): void {
    this.state = s;
    this.spaces.set(s.kinds);
    if (s.crown !== null && !this.crown.userData['busy']) this.setCrown(s.crown);
    if (s.crown === null) this.crown.visible = false;
    this.setTents(s);
    this.setTraps(s);
    if ((s.buddyAt?.node ?? -1) !== this.buddyNode) this.setBuddy(s);
    for (const id of s.order) {
      const p = s.players[id]!, t = this.tokens.get(id)!;
      t.setBuddy(p.buddy?.id ?? null);
      t.shield.visible = p.shield;
      if (snap) t.root.position.copy(this.seat(id));
    }
    if (snap) for (const id of s.order) this.tokens.get(id)!.rig.root.rotation.y = 0;
  }
  /** Platz einer Figur auf ihrem Feld (mehrere rücken auseinander) */
  seat(id: string, node?: number): THREE.Vector3 {
    const s = this.state!, at = node ?? s.players[id]!.pos;
    const here = s.order.filter((q) => (q === id ? at : s.players[q]!.pos) === at);
    const v = this.node(at);
    if (here.length > 1) { const a = (here.indexOf(id) / here.length) * Math.PI * 2 + 0.6; v.x += Math.cos(a) * 0.72; v.z += Math.sin(a) * 0.72; }
    return v;
  }
  setCrown(n: number): void {
    const v = this.node(n);
    this.crown.position.copy(v);
    this.crown.visible = true;
    this.hostAt.copy(this.side(this.b.nodes[n]!, 2));
    this.host.root.position.copy(this.hostAt);
    this.host.root.visible = true;
  }
  private setTents(s: GameState): void {
    for (const [n, g] of this.tents) if (!s.tents.some((t) => t.node === n)) { g.removeFromParent(); this.tents.delete(n); }
    for (const t of s.tents) {
      let g = this.tents.get(t.node);
      if (!g) {
        g = tent();
        const v = this.side(this.b.nodes[t.node]!, 3.1);
        g.position.copy(v);
        g.scale.setScalar(0.95);
        const b = beam(0xffd76a, 9, 0.8);
        g.add(b);
        g.userData['beam'] = b;
        this.scene.add(g);
        this.tents.set(t.node, g);
      }
      (g.userData['beam'] as THREE.Object3D).visible = (g.userData['mark'] as THREE.Object3D).visible = !t.empty;
    }
  }
  tentAt(n: number): THREE.Group | undefined {
    return this.tents.get(n);
  }
  private setTraps(s: GameState): void {
    for (const [n, o] of this.traps) if (!s.traps.some((t) => t.node === n)) { o.removeFromParent(); this.traps.delete(n); }
    for (const t of s.traps) if (!this.traps.has(t.node)) {
      const g = new THREE.Group(), c = toon(getCharacter(s.players[t.owner]!.character).colors.primary);
      g.add(mesh(new THREE.TorusGeometry(0.75, 0.1, 8, 28).rotateX(Math.PI / 2), c, 0, 0.06, 0));
      for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283, k = mesh(new THREE.ConeGeometry(0.1, 0.32, 6), GOLD(), Math.cos(a) * 0.75, 0.24, Math.sin(a) * 0.75); g.add(k); }
      g.position.copy(this.node(t.node));
      this.scene.add(g);
      this.traps.set(t.node, g);
    }
  }
  private setBuddy(s: GameState): void {
    this.buddy?.root.removeFromParent();
    this.buddy = null;
    this.buddyNode = s.buddyAt?.node ?? -1;
    if (!s.buddyAt) return;
    this.buddy = new Figure(BUDDIES[s.buddyAt.id].model as FigureId, 1.3, 'idle');
    this.buddy.root.position.copy(this.node(this.buddyNode));
    this.buddy.root.add(beam(0x8fffb0, 9, 0.9));
    this.scene.add(this.buddy.root);
  }
  // ── Bewegungen ──
  /** Ein Schritt von Feld zu Feld: kleiner Hüpfer */
  async hop(id: string, to: THREE.Vector3, dur = 0.27, h = 0.55): Promise<void> {
    const t = this.tokens.get(id)!, a = t.root.position.clone();
    t.rig.faceTowards(Math.atan2(to.x - a.x, to.z - a.z));
    t.rig.play('run', { speed: 1.2 });
    await this.anim(dur, (k) => { t.root.position.lerpVectors(a, to, k); t.root.position.y += Math.sin(k * Math.PI) * h; });
  }
  async fly(id: string, to: THREE.Vector3, dur = 1.3, h = 7, spin = 0): Promise<void> {
    const t = this.tokens.get(id)!, a = t.root.position.clone();
    await this.anim(dur, (k) => { const e = ease(k); t.root.position.lerpVectors(a, to, e); t.root.position.y += Math.sin(e * Math.PI) * h; if (spin) t.rig.root.rotation.y += spin * 0.02; });
  }
  update(dt: number): void {
    this.time += dt;
    this.world.update(dt);
    this.anims = this.anims.filter((f) => f(dt));
    for (const f of this.props) f(dt);
    this.sc.update(dt, this.state, this.fx);
    for (const t of this.tokens.values()) t.update(dt, this.time);
    this.host.update(dt);
    this.host.root.rotation.y = 0;
    this.buddy?.update(dt);
    const cr = this.crown.children[0]!;
    cr.rotation.y = this.time * 1.4;
    cr.position.y = 1.35 + Math.sin(this.time * 2.2) * 0.15;
    if (this.crown.visible && Math.random() < dt * 5) this.fx.add({ x: this.crown.position.x + (Math.random() - 0.5) * 2, y: this.crown.position.y + 1 + Math.random() * 1.6, z: this.crown.position.z + (Math.random() - 0.5) * 2, vy: 0.5, life: 0.9, s0: 0.35, s1: 0, shape: 1, color: 0xffe27a });
    this.fx.update(dt);
    // Kamera
    const w = this.want, g = w.get(), k = 1 - Math.exp(-dt * w.k);
    this.camT.lerp(g, k);
    this.camD += (this.fitD(w.d) - this.camD) * k;
    this.camP += (w.p - this.camP) * k;
    this.camY += (w.yaw - this.camY) * k;
    const c = this.camera, h = Math.cos(this.camP) * this.camD;
    c.position.set(this.camT.x + Math.sin(this.camY) * h, this.camT.y + 0.9 + Math.sin(this.camP) * this.camD, this.camT.z + Math.cos(this.camY) * h);
    c.position.y = Math.max(c.position.y, this.sc.height(c.position.x, c.position.z) + 2);
    if (this.shake > 0 && !this.calm) { this.shake = Math.max(0, this.shake - dt * 1.6); c.position.x += (Math.random() - 0.5) * this.shake; c.position.y += (Math.random() - 0.5) * this.shake; }
    c.lookAt(this.camT.x, this.camT.y + 0.9, this.camT.z);
    this.world.focus(this.camT.x, this.camT.y, this.camT.z);
    this.world.shadowReach(Math.min(44, Math.max(15, this.camD * 0.8)));
  }
  dispose(): void {
    for (const t of this.tokens.values()) t.rig.dispose();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry && !m.geometry.userData['shared']) m.geometry.dispose();
      const l = m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : [];
      for (const x of l) if (!x.userData['shared']) x.dispose();
    });
    this.anims = [];
  }
}
export { box, glow, label };
