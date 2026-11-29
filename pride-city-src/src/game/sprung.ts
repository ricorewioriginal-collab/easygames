/* Stuntsprünge wie im Open-World-Krimi, nur bunt: Regenbogen-Rampen in der Stadt. Mit Tempo drüber, das Auto hebt ab,
   Zeitlupe, und jede Rampe zählt einmal für die Sammlung (Geld, Ruf, Glitzergram). Die Logik hier ist testbar,
   den Flug rechnet CityScene.moveCar, die Rampen baut buildRamps. */
import type { SaveData } from '../engine/Save';
import { Node3, type Scene, type TransformNode } from '../engine/bjs';
import { box, canvasTex, pbr } from '../engine/geo';

export interface Ramp { id: string; name: string; x: number; z: number; /** Fahrtrichtung zum Absprung */ yaw: number }
/** Namen der Rampen in der Reihenfolge, in der planRamps sie findet */
export const RAMP_NAMES = ['Kaisprung', 'Möwenflug', 'Parkhopser', 'Plaza-Glitzersprung', 'Hochbahn-Satz', 'Taxi-Schreck', 'Laternenhüpfer', 'Neonkiez-Kante', 'Altstadt-Sause', 'Palmen-Kick', 'Konfetti-Kanone', 'Diva-Abflug'];
/** Rampen finden: freie Anlaufbahn (8 m), Rampe abseits der Fahrspuren, freie Landebahn (16 m), Rampen weit auseinander.
    free(x, z) = begehbar und ohne Hindernis; road(x, z) = Abstand zur nächsten Straßenmitte. Fest (ohne Zufall), damit jede Rampe ihre id behält. */
export function planRamps(free: (x: number, z: number) => boolean, road: (x: number, z: number) => number, area = { x0: -100, x1: 212, z0: -62, z1: 62 }, max = RAMP_NAMES.length, mids: Array<[number, number, number]> = []): Ramp[] {
  const out: Ramp[] = [];
  const yaws = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
  const clear = (x: number, z: number, yaw: number) => {
    const fx = Math.sin(yaw), fz = Math.cos(yaw);
    for (let t = -RAMP_LEN / 2 - 8; t <= RAMP_LEN / 2 + 16; t += 1.5) for (const sd of [-1.2, 0, 1.2]) if (!free(x + fx * t + fz * sd, z + fz * t - fx * sd)) return false;
    return true;
  };
  // zuerst mitten auf den Straßen (auf der Mittellinie: die Fahrspuren links und rechts bleiben frei), dann auf Plätzen
  for (const [x, z, yaw] of mids) {
    if (out.length >= max) break;
    if (out.some((r) => Math.hypot(r.x - x, r.z - z) < 45) || !clear(x, z, yaw)) continue;
    out.push({ id: 'r' + out.length, name: RAMP_NAMES[out.length], x, z, yaw });
  }
  for (let x = area.x0; x <= area.x1 && out.length < max; x += 4) for (let z = area.z0; z <= area.z1 && out.length < max; z += 4) {
    if (out.some((r) => Math.hypot(r.x - x, r.z - z) < 45)) continue;
    if (road(x, z) < 5.5) continue;
    for (const yaw of yaws) {
      if (!clear(x, z, yaw)) continue;
      out.push({ id: 'r' + out.length, name: RAMP_NAMES[out.length], x, z, yaw }); break;
    }
  }
  return out;
}
/** Länge der Rampe (m) und Höhe der Kante */
export const RAMP_LEN = 5, RAMP_H = 1.3;
/** Mindesttempo (m/s) für einen gewerteten Sprung */
export const MIN_V = 9;

export const doneJumps = (s: SaveData) => String(s.flags.sj || '').split(',').filter(Boolean);
/** Sprung werten: erster Sprung über diese Rampe bringt Geld und Ruf, danach nur noch Applaus. Liefert die Belohnung oder null. */
export function scoreJump(s: SaveData, id: string, air: number, total: number): { first: boolean; pay: number; rep: number; n: number; all: boolean } | null {
  if (air < .55) return null;
  const done = doneJumps(s), first = !done.includes(id);
  if (!first) return { first, pay: 0, rep: 0, n: done.length, all: done.length >= total };
  done.push(id); s.flags.sj = done.join(',');
  const pay = 40 + Math.round(Math.min(2.5, air) * 20), rep = 2, all = done.length >= total;
  s.money += pay + (all ? 500 : 0); s.rep += rep + (all ? 10 : 0);
  return { first, pay, rep, n: done.length, all };
}
/** Steht das Fahrzeug auf der Rampe (in Fahrtrichtung, gerade genug)? Liefert den Anteil 0–1 entlang der Rampe oder -1 */
export function onRamp(r: Ramp, x: number, z: number, yaw: number) {
  const fx = Math.sin(r.yaw), fz = Math.cos(r.yaw), dx = x - r.x, dz = z - r.z;
  const along = dx * fx + dz * fz, side = dx * fz - dz * fx;
  if (Math.abs(side) > 1.7 || along < -RAMP_LEN / 2 || along > RAMP_LEN / 2) return -1;
  let dy = yaw - r.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  return Math.abs(dy) < .7 ? (along + RAMP_LEN / 2) / RAMP_LEN : -1;
}

/** Rampen bauen: schräge Fahrbahn in Regenbogenstreifen, Stützen, Pfeil-Schild */
export function buildRamps(sc: Scene, parent: TransformNode, list: Ramp[]) {
  const tex = canvasTex(sc, 64, 256, (g) => {
    const c = ['#e40303', '#ff8c00', '#ffed00', '#008026', '#004dff', '#750787'];
    c.forEach((k, i) => { g.fillStyle = k; g.fillRect(0, i * 256 / 6, 64, 256 / 6 + 1); });
    g.fillStyle = 'rgba(255,255,255,.85)'; for (let y = 10; y < 256; y += 42) { g.beginPath(); g.moveTo(16, y + 24); g.lineTo(32, y); g.lineTo(48, y + 24); g.lineTo(40, y + 24); g.lineTo(32, y + 12); g.lineTo(24, y + 24); g.fill(); }
  });
  const top = pbr(sc, 0xffffff, .55); top.albedoTexture = tex;
  const legM = pbr(sc, 0x2a2a33, .5, .7);
  const ang = Math.atan2(RAMP_H, RAMP_LEN), L = Math.hypot(RAMP_LEN, RAMP_H);
  for (const r of list) {
    const root = new Node3('ramp_' + r.id, sc); root.parent = parent; root.position.set(r.x, 0, r.z); root.rotation.y = r.yaw;
    const deck = box(sc, 3.2, .16, L); deck.material = top; deck.parent = root; deck.position.set(0, RAMP_H / 2, 0); deck.rotation.x = -ang;
    for (const sx of [-1.45, 1.45]) { const s = box(sc, .14, RAMP_H, .14); s.material = legM; s.parent = root; s.position.set(sx, RAMP_H / 2, RAMP_LEN / 2 - .1); }
    const side = box(sc, 3.2, RAMP_H * .5, .1); side.material = legM; side.parent = root; side.position.set(0, RAMP_H * .25, RAMP_LEN / 2 - .1);
    for (const m of root.getChildMeshes()) { m.isPickable = false; m.freezeWorldMatrix(); }
  }
}
