/* Effekte in der Stadt wie im Open-World-Krimi: Blut bei Treffern (abschaltbar), Rauch und Feuer an kaputten Autos,
   Explosionen mit Blitz, Feuerball, Funken und Rauchpilz, dazu Blutflecken auf dem Boden, die langsam verblassen.
   Drei feste Partikelsysteme, Ausbrüche werden je Bild nacheinander abgearbeitet (keine neuen Systeme zur Laufzeit). */
import { ParticleSystem, PointLight, Vector3, Color3, Color4, type Scene, type Mesh, type TransformNode } from '../engine/bjs';
import { canvasTex, ring, pbr } from '../engine/geo';

type Kind = 'blood' | 'smoke' | 'fire' | 'spark' | 'confetti';
interface Burst { pos: Vector3; n: number; c1: Color4; c2: Color4; speed: number; size: number; up: number; life: number }
const c4 = (x: number, a = 1) => new Color4(((x >> 16) & 255) / 255, ((x >> 8) & 255) / 255, (x & 255) / 255, a);

export class CityFx {
  private sys: Record<Kind, ParticleSystem>;
  private queue: Record<Kind, Burst[]> = { blood: [], smoke: [], fire: [], spark: [], confetti: [] };
  private light: PointLight;
  private flash = 0;
  private stains: Array<{ m: Mesh; t: number }> = [];
  private stainI = 0;
  private scorches: Array<{ m: Mesh; t: number }> = [];
  private scorchI = 0;
  constructor(sc: Scene, parent: TransformNode, mobile: boolean) {
    const soft = canvasTex(sc, 64, 64, (g) => {
      const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.5, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    }, true);
    const mk = (name: string, cap: number, add: boolean, grav: number) => {
      const p = new ParticleSystem(name, mobile ? Math.round(cap * .6) : cap, sc);
      p.particleTexture = soft; p.emitter = new Vector3(0, -999, 0);
      p.minEmitBox = new Vector3(-.15, -.05, -.15); p.maxEmitBox = new Vector3(.15, .05, .15);
      p.emitRate = 0; p.manualEmitCount = 0;
      p.blendMode = add ? ParticleSystem.BLENDMODE_ADD : ParticleSystem.BLENDMODE_STANDARD;
      p.gravity = new Vector3(0, grav, 0);
      p.colorDead = new Color4(0, 0, 0, 0);
      p.minAngularSpeed = -2; p.maxAngularSpeed = 2;
      p.direction1 = new Vector3(-1, 1, -1); p.direction2 = new Vector3(1, 1, 1);
      p.updateSpeed = 1 / 60;
      p.start();
      return p;
    };
    this.sys = { blood: mk('fx_blood', 260, false, -12), smoke: mk('fx_smoke', 420, false, 1.2), fire: mk('fx_fire', 360, false, 2.5), spark: mk('fx_spark', 200, true, -9), confetti: mk('fx_conf', 360, false, -2.2) };
    this.sys.smoke.colorDead = new Color4(.2, .2, .2, 0);
    this.light = new PointLight('fx_boom', new Vector3(0, -50, 0), sc); this.light.diffuse = new Color3(1, .6, .25); this.light.intensity = 0; this.light.range = 40;
    // Blutflecken: ein kleiner Vorrat flacher Scheiben, der reihum benutzt wird
    const sm = pbr(sc, 0x5a0008, .35, 0, { alpha: .85 });
    for (let i = 0; i < 10; i++) { const m = ring(sc, 0, 1, 14); m.material = sm; m.parent = parent; m.isPickable = false; m.setEnabled(false); this.stains.push({ m, t: 0 }); }
    const bm = pbr(sc, 0x0c0a0a, .95, 0, { alpha: .8 });
    for (let i = 0; i < 4; i++) { const m = ring(sc, 0, 1, 18); m.material = bm; m.parent = parent; m.isPickable = false; m.setEnabled(false); this.scorches.push({ m, t: 0 }); }
  }
  private push(k: Kind, pos: Vector3, c1: number, c2: number, n: number, speed: number, size: number, up: number, life: number, a = 1) {
    if (this.queue[k].length > 8) this.queue[k].shift();
    this.queue[k].push({ pos: pos.clone(), n, c1: c4(c1, a), c2: c4(c2, a), speed, size, up, life });
  }
  /** Treffer: Blutspritzer (dir = Schlagrichtung), optional ein Fleck am Boden */
  blood(pos: Vector3, big = false) {
    this.push('blood', pos, 0xb00012, 0x6a0008, big ? 40 : 18, big ? 3.2 : 2.2, .07, .7, .6);
    if (big || Math.random() < .5) this.stain(pos.x + (Math.random() - .5) * .6, pos.z + (Math.random() - .5) * .6, big ? .55 : .3);
  }
  stain(x: number, z: number, r: number) {
    const s = this.stains[this.stainI++ % this.stains.length];
    s.m.position.set(x, .03 + this.stainI % 5 * .002, z); s.m.scaling.set(r, 1, r * (.7 + Math.random() * .5)); s.m.rotation.y = Math.random() * 6; s.m.setEnabled(true); s.t = 40;
  }
  /** Brandfleck unter einem explodierten Auto */
  scorch(x: number, z: number) { const s = this.scorches[this.scorchI++ % this.scorches.length]; s.m.position.set(x, .025, z); s.m.scaling.set(3.2, 1, 2.6); s.m.rotation.y = Math.random() * 6; s.m.visibility = 1; s.m.setEnabled(true); s.t = 60; }
  /** Konfetti-Kanone in Regenbogenfarben (Parade, Feiern) */
  confetti(pos: Vector3, n = 60) { const c = [0xe40303, 0xff8c00, 0xffed00, 0x008026, 0x004dff, 0x750787, 0xff4fd8]; const i = Math.floor(Math.random() * c.length); this.push('confetti', pos, c[i], c[(i + 3) % c.length], n, 7, .16, 2.2, 3.2); }
  /** Rauch aus der Motorhaube: grau (beschädigt) oder schwarz (brennt) */
  smoke(pos: Vector3, black: boolean, n = 3) { if (n > 0) this.push('smoke', pos, black ? 0x1a1a1a : 0x9a9a9a, black ? 0x050505 : 0x5a5a5a, n, 1.4, black ? 1.6 : 1, 1.8, 2.8, .75); }
  fire(pos: Vector3, n = 4) { if (n > 0) this.push('fire', pos, 0xffc040, 0xff3a00, n, 2.2, .9, 1.5, .6); }
  /** Explosion: Blitz, Feuerball, Funken, Rauchpilz */
  explode(pos: Vector3) {
    this.flash = .5; this.light.position.copyFrom(pos).addInPlaceFromFloats(0, 2, 0);
    this.push('fire', pos.add(new Vector3(0, .8, 0)), 0xffe080, 0xff4000, 90, 7, 1.6, 1.2, .8);
    this.push('spark', pos.add(new Vector3(0, .8, 0)), 0xffd060, 0xff7020, 60, 11, .12, 1.4, 1.2);
    this.push('smoke', pos.add(new Vector3(0, 1.5, 0)), 0x2a2a2a, 0x0a0a0a, 60, 3, 2.4, 1.6, 3.2, .85);
  }
  update(dt: number) {
    for (const k of ['blood', 'smoke', 'fire', 'spark', 'confetti'] as Kind[]) {
      const b = this.queue[k].shift(); if (!b) continue;
      // mehrere Quellen im selben Bild: zusammenfassen (Mitte), damit keine Warteschlange entsteht
      while (this.queue[k].length > 2) this.queue[k].shift();
      const p = this.sys[k];
      (p.emitter as Vector3).copyFrom(b.pos);
      p.color1 = b.c1; p.color2 = b.c2;
      p.minSize = b.size * .5; p.maxSize = b.size * 1.4;
      p.minEmitPower = b.speed * .4; p.maxEmitPower = b.speed;
      p.minLifeTime = b.life * .6; p.maxLifeTime = b.life;
      p.direction1.set(-1, b.up * .3, -1); p.direction2.set(1, b.up, 1);
      p.manualEmitCount = b.n;
    }
    if (this.flash > 0) { this.flash -= dt; this.light.intensity = Math.max(0, this.flash) * 60; if (this.flash <= 0) this.light.position.y = -50; }
    for (const s of [...this.stains, ...this.scorches]) if (s.t > 0) { s.t -= dt; if (s.t <= 0) s.m.setEnabled(false); else if (s.t < 5) s.m.visibility = s.t / 5; else s.m.visibility = 1; }
  }
}
