/* Titanparcours – Computer-Gegner: rechnen im Worker (Planer-Bot mit echter Physik) voraus und schicken ihre Läufe als Aufnahmen.
   Nachricht hin: { course, bots:[{ skill 0…1, seed }] } – zurück: { b, f:[Aufnahmen], end:{finished,time,dist,why}? } */
import { Sim, rng, DT } from './engine.js';
import { plan, policy, tapGrab } from './bot.js';
import { pack } from './snap.js';
export function* run(course, bots) {
  const L = bots.map((b, i) => { const r = rng(b.seed || i + 1); return { b: i, s: new Sim(course), r, skill: b.skill, sec: -1, wait: 0.15 + r() * 0.5 * (1.4 - b.skill), fail: false, cur: {}, hold: 0, at: 0, n: 0, buf: [], end: null, stuck: 0, lx: 0 }; }); let left = L.length;
  while (left) for (const q of L) {
    if (q.end) continue; const s = q.s; for (let k = 0; k < 60 && !q.end; k++) {
      const secs = course.secs || []; let sec = -1; for (let i = 0; i < secs.length; i++) if (s.x >= secs[i].x - 1.2) sec = i;
      if (sec > q.sec) { q.sec = sec; q.wait = q.r() * 1.5 * (1.25 - q.skill); q.fail = sec > 0 && secs[sec].n !== 'Steilwand' && q.r() < 0.13 * (1.15 - q.skill); }
      let inp; if (q.wait > 0 && s.onGround && s.ground && !s.ground.wall && Math.abs(s.ground.vx) < 0.01 && Math.abs(s.ground.vy) < 0.01) { q.wait -= DT; inp = {}; q.at = 0; }
      else { if (s.t >= q.at) { q.cur = plan(s, { horizon: 1.4 }); q.hold = s.t + (q.cur.hold || 0.1); q.at = s.t + 0.08; } const c = q.cur; inp = c.pol ? policy(s) : { l: c.l, r: c.r, j: c.j && s.t < q.hold, d: c.d }; inp.g = q.fail ? 0 : tapGrab(s); if (q.fail && !s.onGround) inp = { r: 0 }; }
      s.step(inp); if (q.n++ % 3 === 0) q.buf.push(pack(s)); if (s.x > q.lx + 0.5) { q.lx = s.x; q.stuck = s.t; } if (s.t - q.stuck > 9 || s.t > 140) s.dead = s.dead || 'time';
      if (s.finished || s.dead) { q.buf.push(pack(s)); q.end = { finished: s.finished, time: s.t, dist: s.dist, dead: s.dead }; left--; }
    }
    yield { b: q.b, f: q.buf, end: q.end }; q.buf = [];
  }
}
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = e => { for (const m of run(e.data.course, e.data.bots)) self.postMessage(m); self.postMessage({ all: 1 }); };
/** Startet die Gegner; on(m) je Häppchen. → stop() */
export function spawn(course, bots, on) {
  const C = JSON.parse(JSON.stringify(course)); let w = null, alive = true; const local = () => { const g = run(C, bots); (function go() { if (!alive) return; const t0 = performance.now(); while (performance.now() - t0 < 5) { const n = g.next(); if (n.done) return; on(n.value); } setTimeout(go, 12); })(); };
  try { w = new Worker(new URL('./gegner.js', import.meta.url), { type: 'module' }); let got = false; w.onmessage = e => { got = true; if (!e.data.all && alive) on(e.data); }; w.onerror = () => { w.terminate(); w = null; if (!got) local(); }; w.postMessage({ course: C, bots }); } catch (e) { local(); }
  return () => { alive = false; if (w) w.terminate(); };
}
