/* AERU – Kamera: folgt tief hinter Aeru, dreht sich beim Laufen von selbst hinter ihn, frei drehbar (Maus, rechter Stick, Wischen, Q/E, L/R),
   ruhig bei Sprüngen, weicht Hängen und Felsen aus. Wackeln bei Treffern (abschaltbar). */
import * as T from 'three';
import { cfg } from './save.js';
const { sin, cos, min, max, atan2, abs, PI } = Math, clamp = (x, a, b) => min(b, max(a, x)), wrap = a => atan2(sin(a), cos(a)), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export class Cam {
  constructor(cam) { this.c = cam; this.yaw = 0; this.pitch = 0.2; this.dist = 4.9; this.t = new T.Vector3(); this.ty = 0; this.sh = 0; this.fov = 55; this.look = new T.Vector3(); this.override = null; }
  snap(h) { this.yaw = h.yaw; this.pitch = 0.2; this.t.copy(h.pos); this.ty = h.pos.y; this.d = this.dist; this.place(h, null, 0, true); }
  shake(a) { if (cfg.shake) this.sh = max(this.sh, a); }
  update(dt, h, W, inp) {
    if (this.override) return this.cine(dt);
    const sp = h.speed, st = h.st, manual = inp?.manual;
    if (h.flying) { this.yaw += wrap(h.yaw - this.yaw) * min(1, 4 * dt); this.pitch = damp(this.pitch, 0.22 - (h.fp || 0) * 0.45, 3, dt); this.dist = damp(this.dist, h.boosting ? 8.5 : 7.4, 2, dt); this.ty = damp(this.ty, h.pos.y, 6, dt); this.t.x = damp(this.t.x, h.pos.x, 16, dt); this.t.z = damp(this.t.z, h.pos.z, 16, dt); this.t.y = this.ty; return this.place(h, W, dt, false); }
    if (inp) { this.yaw -= inp.cx; this.pitch = clamp(this.pitch + inp.cy, -0.25, 1.05); }
    const vy = h.st === 'glide' || h.st === 'air' ? atan2(h.vel.x, h.vel.z) : h.yaw;
    if (!manual && !(st === 'swim' && sp < 2.5) && (sp > 1.5 || st === 'glide')) { const k = h.fliegt ? 2.6 : st === 'glide' ? 1.5 : h.charging ? 2.6 : 1.7 * min(1, sp / 7); this.yaw += wrap(vy - this.yaw) * min(1, k * dt * (abs(wrap(vy - this.yaw)) > 2.6 ? 0.25 : 1)); }
    if (!manual && st !== 'swim') this.pitch = damp(this.pitch, st === 'glide' ? 0.3 : 0.19, 0.6, dt);
    const sw = st === 'swim'; if (sw && !manual) this.pitch = damp(this.pitch, clamp(0.16 - h.vel.y * 0.035, -0.22, 0.6), 1.2, dt); const sk = h.ritt?.kam; if (sk && !manual) this.pitch = damp(this.pitch, h.ritt.kp2 ?? 0.42, 2.5, dt); const want = sk ? sk + sp * 0.14 : sw ? 5.8 + (h.dash || 0) * 1.1 : h.fliegt ? 7.4 : st === 'glide' ? 6.2 : h.charging ? 5.9 : 4.9; this.dist = damp(this.dist, want, 2, dt);
    // Höhe: bei Sprüngen ruhig bleiben, nur am Boden oder weit weg nachziehen
    if (h.on || abs(h.pos.y - this.ty) > 2.6 || h.pos.y < this.ty - 0.6 || st === 'glide' || sw) this.ty = damp(this.ty, h.pos.y, h.on ? 6 : sw ? 7 : 3, dt);
    this.t.x = damp(this.t.x, h.pos.x, 14, dt); this.t.z = damp(this.t.z, h.pos.z, 14, dt); this.t.y = this.ty;
    this.place(h, W, dt, false);
  }
  place(h, W, dt, snap) {
    const c = this.c, d = this.dist, p = this.pitch, tx = this.t.x, ty = this.t.y + 1.05, tz = this.t.z;
    let cx = tx - sin(this.yaw) * cos(p) * d, cz = tz - cos(this.yaw) * cos(p) * d, cy = ty + sin(p) * d + 0.42;
    if (W) { // Gelände: Kamera nicht in Hänge schieben – heranrücken und anheben
      let f = 1; for (let i = 1; i <= 8; i++) { const u = i / 8, x = tx + (cx - tx) * u, z = tz + (cz - tz) * u, y = ty + (cy - ty) * u; if (W.terrain(x, z) + 0.7 > y || W.verdeckt?.(x, y, z)) { f = max(0.32, (i - 1) / 8); break; } }
      this.f = snap ? f : damp(this.f ?? 1, f, f < (this.f ?? 1) ? 14 : 2.5, dt); cx = tx + (cx - tx) * this.f; cz = tz + (cz - tz) * this.f; cy = ty + (cy - ty) * this.f; const g = W.terrain(cx, cz) + 0.9; if (cy < g) cy = g;
    }
    if (this.raum) [cx, cy, cz] = this.raum(tx, ty, tz, cx, cy, cz); // Innenraum: vor Wänden und unter der Decke bleiben
    if (snap) c.position.set(cx, cy, cz); else { c.position.x = damp(c.position.x, cx, 18, dt); c.position.y = damp(c.position.y, cy, 10, dt); c.position.z = damp(c.position.z, cz, 18, dt); }
    const ld = h && !h.flying ? (h.charging ? 2.6 : h.st === 'glide' ? 2.2 : 1.2) : 1.2; this.ld = damp(this.ld ?? 1.2, ld, 2.5, dt || 1); this.look.set(tx + sin(this.yaw) * this.ld, ty - 0.1 - (h?.st === 'glide' ? 0.6 : 0), tz + cos(this.yaw) * this.ld); c.lookAt(this.look);
    if (this.sh > 0.001) { this.sh = max(0, this.sh - (dt || 0) * 1.8); const a = this.sh * this.sh * 0.35, q = performance.now() * 0.05; c.rotation.z += sin(q * 1.3) * a * 0.3; c.position.x += sin(q * 2.1) * a; c.position.y += cos(q * 1.7) * a; }
    const fv = this.fov + (h?.charging ? (h.superT > 0 ? 14 : 6) : 0) + (h?.st === 'glide' ? 4 + (h.fliegt ? 4 : 0) + max(0, min(8, (h.gs || 0) - 16)) * 0.8 : 0); c.fov = damp(c.fov, fv, 4, dt || 1); c.updateProjectionMatrix();
  }
  // Kinoeinstellung: { from, to, look, lookTo, dur, t, fov }
  cine(dt) { const o = this.override, c = this.c; if (!o) return; o.t = min(o.dur, o.t + dt); const u = o.dur ? o.t / o.dur : 1, e = u * u * (3 - 2 * u); c.position.lerpVectors(o.from, o.to || o.from, e); this.look.lerpVectors(o.look, o.lookTo || o.look, e); c.lookAt(this.look); c.fov = o.fov || 45; c.updateProjectionMatrix(); }
}
