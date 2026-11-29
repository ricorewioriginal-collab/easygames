/* Spektakel wie im Open-World-Krimi: Dinge, die einfach passieren, während du unterwegs bist, ohne dass du etwas
   anklicken musst. Eine Streife jagt einen Raser durch die Stadt (Martinshorn, Gegenspur, rote Ampeln; rammst du das
   Fluchtauto, gibt es Belohnung), Auffahrunfälle mit qualmenden Motoren, ein Motor fängt Feuer, nachts Rangeleien vor
   den Bars. Höchstens eines zur Zeit, nur in deiner Nähe und nicht, wenn du gerade gesucht wirst oder in einem Auftrag steckst. */
import { Vector3 } from '../engine/bjs';
import { sfx } from '../engine/Audio';
import { toast } from '../ui/ui';
import type { Car } from './World';
import type { CityScene } from './CityScene';

export type SpektakelKind = 'jagd' | 'unfall' | 'brand' | 'rangelei';
/** Auswahl nach Zufallszahl r (0–1) und Tageszeit: Jagd und Unfall am häufigsten, Brand selten, Rangelei nur nachts */
export function pickKind(r: number, night: boolean): SpektakelKind {
  if (night && r < .22) return 'rangelei';
  const q = night ? (r - .22) / .78 : r;
  return q < .42 ? 'jagd' : q < .8 ? 'unfall' : 'brand';
}
/** Pause bis zum nächsten Spektakel (Sekunden Spielzeit) */
export const nextGap = (r: number) => 70 + r * 80;

const FLEE = ['🚨 Verfolgungsjagd! Eine Streife jagt einen Raser durch die Stadt.', '🚨 Achtung: Fluchtwagen mit Blaulicht im Nacken!', '🚨 Polizei-Verfolgung in deiner Nähe!'];
const CRASH = ['💥 Auffahrunfall! Da qualmt ein Motor.', '💥 Blechschaden an der Kreuzung.', '💥 Rums! Jemand hat nicht aufgepasst.'];

export class Spektakel {
  private wait = 45;
  private chase: { flee: Car; cop: Car; t: number } | null = null;
  private sirenT = 0;
  constructor(private city: CityScene) {}

  /** free = du bist frei (kein Auftrag, keine Fahndung, kein Dialog); ref = deine Position; view = Blickrichtung */
  update(dt: number, free: boolean, ref: Vector3, night: boolean) {
    const ch = this.chase;
    if (ch) {
      ch.t += dt;
      const p = ch.cop.o.position, d = Math.hypot(p.x - ref.x, p.z - ref.z);
      if ((this.sirenT -= dt) <= 0 && d < 50) { this.sirenT = 2.4; sfx('siren'); }
      if (!ch.flee.rush || ch.t > 50) { this.endChase(false); }
      return;
    }
    if (!free || (this.wait -= dt) > 0) return;
    this.wait = nextGap(Math.random());
    const k = pickKind(Math.random(), night);
    if (k === 'jagd') this.startChase(ref);
    else if (k === 'unfall' || k === 'brand') this.crash(ref, k === 'brand');
    else this.brawl(ref);
  }
  /** du hast das Fluchtauto gerammt */
  hit(c: Car) { if (this.chase && c === this.chase.flee) this.endChase(true); }
  get chasing() { return this.chase; }

  private inView(ref: Vector3, c: Car, min: number, max: number) {
    const v = this.city.world.view, p = c.o.position, dx = p.x - ref.x, dz = p.z - ref.z, d = Math.hypot(dx, dz);
    if (d < min || d > max) return false;
    return !v || (dx * v.fx + dz * v.fz) / d > .35;
  }
  private startChase(ref: Vector3) {
    const w = this.city.world, cop = w.cars.find((c) => c.kind === 'car_police' && !c.off && !c.wreck);
    if (!cop) return;
    const cands = w.cars.filter((c) => c !== cop && !c.off && !c.wreck && !c.knock && c.kind !== 'k:delivery_van' && this.inView(ref, c, 25, 70));
    const flee = cands[Math.floor(Math.random() * cands.length)];
    if (!flee || !w.chase(flee, cop)) return;
    this.chase = { flee, cop, t: 0 }; this.sirenT = 0;
    toast(FLEE[Math.floor(Math.random() * FLEE.length)] + ' Ramm den Fluchtwagen für eine Belohnung.', 4200);
  }
  private endChase(caught: boolean) {
    const ch = this.chase; if (!ch) return;
    this.chase = null;
    for (const c of [ch.flee, ch.cop]) { c.rush = undefined; c.trail = undefined; c.follow = undefined; }
    if (caught) {
      this.city.reward(80, 3, '🚓 Fluchtwagen gestoppt!', '+80 € Belohnung und +3 Ruf. Die Streife übernimmt.');
      ch.flee.bump = { t: 8 };
    }
  }
  private crash(ref: Vector3, fire: boolean) {
    const w = this.city.world, cands = w.cars.filter((c) => !c.off && !c.wreck && !c.rush && c.kind !== 'car_police' && this.inView(ref, c, 18, 55));
    const c = cands[Math.floor(Math.random() * cands.length)]; if (!c) return;
    const yaw = c.o.rotation.y;
    w.knock(c, Math.cos(yaw), -Math.sin(yaw), 5);
    // ein zweites Auto dicht dahinter fährt auf
    const back = w.cars.find((o) => o !== c && !o.off && !o.wreck && Math.hypot(o.o.position.x - c.o.position.x, o.o.position.z - c.o.position.z) < 12);
    if (back) w.knock(back, -Math.sin(yaw), -Math.cos(yaw), 3);
    this.city.damageCar(c.o, fire ? 82 : 50, c);
    if (back && !fire) this.city.damageCar(back.o, 46, back);
    sfx('crash'); setTimeout(() => sfx('horn'), 500);
    this.city.reactAt(c.o.position, 'gasp');
    toast(fire ? '🔥 Ein Motor brennt! Halt Abstand, gleich knallt es.' : CRASH[Math.floor(Math.random() * CRASH.length)], 3200);
  }
  private brawl(ref: Vector3) {
    const st = this.city.street, two = st.people.filter((n) => n.kind === 'walker' && !n.mate && !n.talking && !n.down && n.a.root.visible && n.yaw === undefined && Vector3.Distance(n.a.root.position, ref) > 8 && Vector3.Distance(n.a.root.position, ref) < 30).slice(0, 2);
    if (two.length < 2) return;
    const [a, b] = two, pa = a.a.root.position;
    b.a.root.position.set(pa.x + .9, .1, pa.z);
    a.a.root.rotation.y = Math.PI / 2; b.a.root.rotation.y = -Math.PI / 2;
    sfx('slap'); this.city.bleed(b.a.root.position);
    setTimeout(() => { sfx('hit'); this.city.bleed(b.a.root.position, true); this.city.combat.floor(b.a, b.name, 'Au! Spinnst du?!', pa); a.wait = 3; a.a.play('cheer'); }, 700);
    this.city.reactAt(pa, 'gasp');
    toast(`🥊 Rangelei vor der Bar: ${a.name} gegen ${b.name}!`, 3000);
  }
}
