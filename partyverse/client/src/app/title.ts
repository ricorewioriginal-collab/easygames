import * as THREE from 'three';
import { CHARACTERS, type CharacterId } from '@shared/characters';
import { createCharacter, type CharacterRig, type HatId } from '../render/characters';
import type { Engine, View } from '../render/engine';
import { World } from '../render/env';
import { Fx } from '../render/fx';
import { loadPack, Batch } from '../render/packs';
import { glow, toon } from '../render/materials';
import { crownMesh, GOLD, Host, mesh, stall } from '../game/props';
import { pattern } from '../mini/tex';

/** Bühne hinter dem Hauptmenü: alle Figuren feiern um Moderatorin Melodia */
export class TitleView implements View {
  readonly scene: THREE.Scene;
  readonly camera = new THREE.PerspectiveCamera(36, 1, 0.3, 600);
  private w: World;
  private rigs: Array<{ id: CharacterId; r: CharacterRig; x: number; z: number; next: number }> = [];
  private host = new Host();
  private crown = crownMesh();
  private fx = new Fx();
  private t = 0;
  private solo: CharacterRig | null = null;
  private party = new THREE.Group();
  private cam = { x: 0, y: 2.4, z: 0, d: 17, s: 0 };
  /** Verschiebung des Bildes, damit das Menü Platz hat (−1 … 1) */
  shift = 0;
  /** Menü verdeckt im Hochformat die untere Hälfte */
  low = false;
  private sh = 0;
  constructor(private readonly e: Engine) {
    this.w = new World(e, 'carnival', 15);
    this.scene = this.w.scene;
    this.scene.add(this.fx.root, this.party);
    const g = this.party, st = mesh(new THREE.CylinderGeometry(9, 9.6, 1, 72), [toon(0xff4fa0), new THREE.MeshStandardMaterial({ map: pattern('checker', 0x8a6bff, 0x7a58f5, 7), roughness: 0.4 }), toon(0xff4fa0)] as unknown as THREE.Material, 0, -0.5, 0);
    const gr = new THREE.Mesh(new THREE.CircleGeometry(160, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe88f6c, roughness: 0.95 }));
    gr.position.y = -1;
    gr.receiveShadow = true;
    g.add(gr, st, mesh(new THREE.TorusGeometry(9, 0.2, 12, 90).rotateX(Math.PI / 2), GOLD()));
    for (let i = 0; i < 30; i++) { const a = (i / 30) * 6.283; g.add(mesh(new THREE.SphereGeometry(0.17, 12, 10), glow([0xffe27a, 0xff6bb5, 0x6fe0ff][i % 3]!), Math.sin(a) * 9.3, -0.35, Math.cos(a) * 9.3, false)); }
    g.add(mesh(new THREE.CylinderGeometry(1.5, 1.8, 0.9, 40), GOLD(), 0, 0.45, -1.4), mesh(new THREE.CylinderGeometry(2.4, 2.7, 0.45, 40), toon(0xffffff), 0, 0.22, -1.4));
    this.host.root.position.set(0, 0.9, -1.4);
    this.host.root.scale.setScalar(1.35);
    g.add(this.host.root, this.crown);
    CHARACTERS.forEach((c, i) => {
      const a = ((i - 3.5) / 7) * 2.5, r = createCharacter(c.id), x = Math.sin(a) * 5.7, z = Math.cos(a) * 4.6 - 1.6;
      r.root.position.set(x, 0, z);
      r.root.rotation.y = -a * 0.25;
      r.play('dance');
      g.add(r.root);
      this.rigs.push({ id: c.id, r, x, z, next: 1 + i * 0.9 });
    });
    for (const [x, z, t, c] of [[-13, -9, 'PARTY', 0xff5a6e], [13, -9, 'VERSE', 0x3fa9ff], [-6.5, -14, 'SPASS', 0xffb02e], [6.5, -14, 'GLÜCK', 0x4fd66b]] as const) { const s = stall(c, 0xffd9a0, t); s.position.set(x, -1, z); s.rotation.y = -x * 0.035; s.scale.setScalar(1.9); g.add(s); }
    void loadPack('carnival').then(() => void 0).catch(() => void 0);
    void loadPack('mini').then(() => { const b = new Batch(); for (let i = 0; i < 26; i++) { const a = 1.9 + (i / 25) * 2.5, R = 21 + (i % 4) * 3; b.put('mini/' + ['tree-1-a', 'tree-3-a', 'tree-5-c', 'tree-1-b'][i % 4]!, Math.sin(a) * R * 1.3, -1, Math.cos(a) * R, i, 1.4 + (i % 3) * 0.3); } b.build(g); }).catch(() => void 0);
  }
  /** Einzelne Figur zeigen (Aussehen) oder null = Feier */
  show(id: CharacterId | null, hat: string | null = null, trail: number | null = null): void {
    if (this.solo) { this.scene.remove(this.solo.root); this.solo.dispose(); this.solo = null; }
    for (const q of this.rigs) q.r.root.visible = !id;
    this.host.root.visible = this.crown.visible = !id;
    if (!id) return;
    const r = createCharacter(id);
    if (hat) r.setHat(hat as HatId);
    if (trail) r.setTrail(trail);
    r.root.position.set(0, 0.9, -1.4);
    r.play('celebrate');
    this.scene.add(r.root);
    this.solo = r;
    this.fx.burst(0, 2.2, -1.2, [0xffffff, 0xffd23f, 0xff6bb5], 30, { v: 5, shape: 1 });
  }
  update(dt: number): void {
    this.t += dt;
    const t = this.t;
    this.w.update(dt);
    this.host.update(dt);
    this.host.talk = Math.max(this.host.talk, 0.2);
    this.crown.position.set(0, 4.6 + Math.sin(t * 1.8) * 0.18, -1.4);
    this.crown.rotation.y = t * 1.2;
    this.crown.scale.setScalar(1.25);
    for (const q of this.rigs) {
      q.next -= dt;
      if (q.next < 0) { q.next = 5 + Math.random() * 6; q.r.play(q.r.current === 'dance' ? 'celebrate' : 'dance'); }
      else if (q.r.current === 'idle') q.r.play('dance');
      q.r.update(dt);
    }
    if (this.solo) { this.solo.update(dt); this.solo.root.rotation.y = Math.sin(t * 0.8) * 0.7; if (this.solo.current === 'idle' && Math.random() < dt * 0.4) this.solo.play('dance'); }
    if (Math.random() < dt * 9) this.fx.add({ x: (Math.random() - 0.5) * 20, y: 9, z: (Math.random() - 0.5) * 10 - 2, vx: (Math.random() - 0.5) * 1.4, vy: -1.6, vz: 0, life: 6, s0: 0.28, s1: 0.28, shape: 3, color: [0xff4fa0, 0xffd23f, 0x3fd0ff, 0x7dee92][Math.floor(Math.random() * 4)]! });
    this.fx.update(dt);
    const asp = this.e.aspect, c = this.camera, d = this.solo ? (asp < 0.85 ? 11 : 9) : asp < 0.85 ? 24 : 17, k = Math.min(1, dt * 3);
    this.cam.d += (d - this.cam.d) * k;
    this.sh += (this.shift - this.sh) * k;
    const y = this.solo ? 2.2 : 2.3, a = Math.sin(t * 0.16) * 0.12;
    c.position.set(Math.sin(a) * this.cam.d, y + this.cam.d * 0.17, -1.4 + Math.cos(a) * this.cam.d);
    c.lookAt(0, y, -1.4);
    const [w, h] = this.e.size;
    c.setViewOffset(w, h, asp >= 0.85 ? -this.sh * w * 0.2 : 0, asp < 0.85 ? h * (this.low ? 0.27 : 0.1 * Math.abs(this.sh)) : 0, w, h);
    this.w.focus(0, 1, -1);
    this.w.shadowReach(16);
  }
  dispose(): void {
    for (const q of this.rigs) q.r.dispose();
    this.show(null);
  }
}
