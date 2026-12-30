// Testspieler: laeuft und springt mit echter Physik durch ein Level und erledigt alle Pflichtziele.
import { World } from '../src/core/world.js';
import { edge, top, groundAt, toWorld, moveSolid } from '../src/core/solids.js';
import { level } from '../src/data/levels.js';
export function path(S, a, b) { const up = i => { const l = [i]; while (S[i].prev >= 0) l.push(i = S[i].prev); return l; }; const A = up(a), B = up(b), c = A.find(x => B.includes(x)); return [...A.slice(1, A.indexOf(c) + 1), ...B.slice(0, B.indexOf(c)).reverse()]; }
function future(w, s, dt) { const c = { ...s }; moveSolid(c, w.t + dt, w.solved); return c; }
export function play(i, hero = 'kiko', { fps = 60, stars = true, max = 420, god = true, log = false } = {}) {
  const L = typeof i === 'object' ? i : level(i), w = new World(L, [hero], { god }), p = w.players[0], S = w.solids; let cur = L.route[0], wait = 0, jumpHold = 0, lastJ = false, stuck = 0, bestT = 0, trail = [], pend = 0; const dt = 1 / fps; let tgt = 0, prevGoal = '', edgeFails = {};
  const depth = k => { let d = 0; while (S[k].prev >= 0) { k = S[k].prev; d++; } return d; };
  while (!w.done && w.time < max) {
    if (w.over) { w.retry(); }
    if (p.on && S[p.on.i].prev !== undefined) cur = p.on.i; else if (!p.on) for (const z of w.winds) if (z.up && Math.abs(p.x - z.x) < z.w / 2 && Math.abs(p.z - z.z) < z.d / 2 && p.y > z.y && p.y < z.y + z.h && S[z.s].prev === cur && path(S, cur, tgt)[0] === z.s) cur = z.s;
    // Ziele in Wegreihenfolge
    const goals = []; for (const g of w.gems) if (!g.got) goals.push({ o: g, s: g.s, k: 'gem' }); if (stars) for (const g of w.stars) if (!g.got && !g.skip) goals.push({ o: g, s: g.s, k: 'star' });
    if (L.puzzle !== 'timed') for (const g of w.sw) if (!g.on && (L.puzzle !== 'sequence' || g.n === w.seq)) goals.push({ o: g, s: g.s, k: 'sw' });
    const onNeed = k => { while (k >= 0) { if (S[k].need === 'on') return true; k = S[k].prev; } return false; };
    const rt = k => { while (S[k].path) k = S[k].prev; return L.route.indexOf(k); };
    let g = null; if (goals.length) { goals.sort((a, b) => (onNeed(a.s) - onNeed(b.s)) || rt(a.s) - rt(b.s) || (a.s === cur ? -1 : b.s === cur ? 1 : depth(a.s) - depth(b.s))); g = goals[0]; } else g = { o: w.portal, s: w.portal.s, k: 'portal' };
    if (w.boss && !w.boss.dead && goals.every(q => q.k === 'star' ? false : false) && w.count >= 5 && (!goals.length || onNeed(g.s))) g = { o: w.boss, s: w.boss.s, k: 'boss' };
    if (L.puzzle === 'timed' && onNeed(g.s) && w.till - w.t < 1 && !w.solved) g = { o: w.sw[0], s: w.sw[0].s, k: 'sw' };
    tgt = g.s; const key = g.k + g.s; if (key !== prevGoal) { prevGoal = key; bestT = w.time; pend = 0; } if (w.time - bestT > 75) { if (g.k === 'star') { g.o.skip = true; } else return { ok: false, why: key, at: cur, k: S[cur].k, time: w.time, trail: trail.slice(-12).join('>'), falls: w.falls, stars: w.starN, pos: [p.x, p.y, p.z].map(v => v.toFixed(1)).join(',') }; }
    const inp = { x: 0, z: 0, jump: false, act: false, dash: false }, to = (x, z, k = 1) => { const dx = x - p.x, dz = z - p.z, l = Math.hypot(dx, dz); if (l > .05) { const m = Math.min(1, l * 3) * k; inp.x = dx / l * m; inp.z = dz / l * m; } return l; };
    if (trail[trail.length - 1] !== cur) trail.push(cur);
    if (cur === g.s) {
      const o = g.o; let l = to(o.x, o.z); 
      if (g.k === 'boss') { const b = w.boss; if (!b.weak && b.id !== 'frorr') { const a = Math.atan2(p.x - b.cx, p.z - b.cz) + .02; if (l < 5) { inp.x = Math.sin(a) * .8; inp.z = Math.cos(a) * .8; const r = Math.hypot(p.x - b.cx, p.z - b.cz); if (r > b.ar - 2) inp.x = inp.z = 0; } else inp.x = inp.z = 0; if (w.boss.mode === 'sleep') to(b.cx, b.cz); } else if (l < b.r + 2) inp.act = w.t % .3 < .1; if (b.id === 'frorr') { const s = w.shots.find(s => s.big && !s.back); inp.x = inp.z = 0; if (b.mode === 'sleep') to(b.cx, b.cz); if (s && Math.hypot(s.x - p.x, s.z - p.z) < 3) inp.act = w.t % .2 < .1; } }
      else if (g.k === 'sw') { if (l < (L.puzzle === 'beacons' ? 2.4 : 1.3)) inp.act = w.t % .3 < .1; if (L.puzzle === 'plates' && l < .4) inp.x = inp.z = 0; }
      if (o.y - p.y > 1.1 && l < 1.2 && g.k !== 'boss' && p.on) { pend = 1; } if (pend) { inp.jump = p.on ? !lastJ : p.vy > 0 || (!lastJ && p.airJ > 0 && o.y > p.y + .6); if (p.on && p.air === 0 && lastJ) pend = 0; }
      // Hindernis (Kiste) ueberspringen
      if (p.on && l > .6 && p.speed < 1.2 && Math.hypot(inp.x, inp.z) > .5) { stuck += dt; if (stuck > .25) { inp.jump = !lastJ; } } else if (p.on) stuck = 0; else if (!p.on && stuck > .2) inp.jump = true;
    } else {
      let skip = false; const pp = path(S, cur, g.s); let n = S[pp[0]]; const c = S[cur]; if (pp[1] !== undefined && w.winds.some(q => q.up && q.s === n.i) && S[pp[1]].i === n.prev) { n = S[pp[1]]; skip = true; } let ax, az; const reachable = () => { };
      const spr = w.springs.find(q => q.s === cur && top(n, n.x, n.z) - top(c, q.x, q.z) > 2.6), can = w.cannons.find(q => q.s === cur && q.to === n.i), vent = w.winds.find(q => q.up && q.s === cur);
      if (p.fly) { } else if (can) to(can.x, can.z);
      else {
        const T = Math.min(.75, Math.max(.35, Math.hypot(n.x - p.x, n.z - p.z) / 9)), f = n.mv || n.spin ? future(w, n, p.on ? T : .15) : n; const cx = f.x, cz = f.z; let dx = cx - p.x, dz = cz - p.z; const L0 = Math.hypot(dx, dz) || 1; ax = cx; az = cz;
        const inset = Math.min(1.0, Math.min(f.w, f.d) / 2 - .15); for (let k = 0; k <= L0; k += .15) { const x = p.x + dx / L0 * k, z = p.z + dz / L0 * k; if (edge(f, x, z).d < -inset) { ax = x; az = z; break; } }
        const ny = top(f, ax, az), d = Math.hypot(ax - p.x, az - p.z);
        const lift = n.mv && n.mv.t === 'stop', cl = c.mv && c.mv.t === 'stop'; let ready = f.active && n.active && !n.warn || (n.warn === 2); if (n.need === 'on' && !n.active) ready = false; if (n.timed && n.active) { const q = ((w.t + (n.timed.ph || 0)) % n.timed.per + n.timed.per) % n.timed.per; if (q > n.timed.on - 1.0) ready = false; }
        const up = ny - p.y; if (n.mv && up > 2.3) ready = false; if (cl && up > 1.2) ready = false; if (lift && Math.abs(up) > 1.6) ready = false;
        const e = edge(f, p.x, p.z).d; const lim = wait > 10 ? 5.6 : n.mv || c.mv ? 3.2 : 6; if (e > (skip ? 14 : lim)) ready = false;
        if (!p.on && spr && p.y < top(c, p.x, p.z) + 1.2 && p.vy < 8) { to(spr.x, spr.z); } else if (!p.on) { // in der Luft
          const over = edge(n, p.x, p.z).d < -.25; if (vent && p.y < ny + .9 && Math.abs(p.x - vent.x) < vent.w / 2 + .3 && Math.abs(p.z - vent.z) < vent.d / 2 + .3 && !over) { to(vent.x, vent.z); }
          else { to(ax, az); if (over && edge(n, p.x + p.vx * .1, p.z + p.vz * .1).d > -.3) { inp.x = inp.z = 0; } const need = !over && e > .1; const tf = p.vy > 0 ? 9 : 1; 
            if (p.vy > 0 && jumpHold > 0) { inp.jump = true; jumpHold -= dt; } else if (p.vy < .5 && p.airJ > 0 && !lastJ && need && !(spr && p.y > ny + 1) && (p.y - ny < 1.0)) { inp.jump = true; jumpHold = .4; } else if (hero === 'mira' && p.vy < 0 && need && p.airJ < 1) inp.jump = true;
            if (p.vy < -1 && p.airJ < 1 && need && e > .8 && p.y > ny - 1.5 && p.dashN > 0 && !p.ld) { inp.dash = true; } }
        } else if (spr) { to(spr.x, spr.z); }
        else if (vent) { if (up > 1.8 || true) { inp.jump = !lastJ; jumpHold = .3; to(vent.x, vent.z); } }
        else {
          const l = Math.hypot(ax - p.x, az - p.z) || 1, ux = (ax - p.x) / l, uz = (az - p.z) / l; let gap = false; for (let k = .3; k < Math.min(l, 1.0); k += .2) { const q = groundAt(S, p.x + ux * k, p.y + (c.rise || n.rise ? k * .6 : 0), p.z + uz * k, 0); if (!q || q.y < p.y - .6) { gap = true; break; } }
          const stepUp = up > .27 && !n.rise && e < .9 && !(c.rise);
          if (!gap && !stepUp) { to(ax, az); if (n.need && !n.active || n.timed && !ready && e < 1.4) { inp.x = inp.z = 0; } }
          else if (ready) { to(ax, az); inp.jump = !lastJ; jumpHold = up > .8 || e > 2 ? .5 : .12; wait = 0; }
          else { const m = edge(c, p.x, p.z); if (m.d > -.7) { inp.x = -m.nx * .6 + ux * .0; inp.z = -m.nz * .6; } wait += dt; }
          if (p.speed < .8 && Math.hypot(inp.x, inp.z) > .5) { stuck += dt; if (stuck > .35) { inp.jump = !lastJ; jumpHold = .3; stuck = .3; } } else stuck = 0;
        }
      }
    }
    lastJ = inp.jump; w.step(dt, [inp]); if (log && Math.floor(w.time * 4) !== Math.floor((w.time - dt) * 4)) console.log(w.time.toFixed(2), 'cur', cur, S[cur].k, 'ziel', key, p.x.toFixed(1), p.y.toFixed(1), p.z.toFixed(1), p.on ? 'B' : 'L', wait.toFixed(1)); w.ev.length = 0;
  }
  return { ok: w.done, time: w.time, falls: w.falls, hits: w.hits, stars: w.starN, coins: w.coinN, of: w.coins.length, trail: trail.slice(-8).join('>'), at: cur, score: w.score };
}
if (typeof process !== "undefined" && process.argv[1]?.endsWith("bot.mjs") && process.argv[2]) { const [, , a, h, l] = process.argv; const { LEVELS } = await import('../src/data/levels.js'); const list = a === 'all' ? LEVELS.map(x => x.i) : a.split(',').map(Number); for (const i of list) { const r = play(i, h || 'kiko', { log: !!l }); console.log(i, LEVELS[i].id, r.ok ? 'OK ' + r.time.toFixed(0) + 's' : 'FEHLER ' + JSON.stringify(r), 'Stuerze', r.falls, 'Sterne', r.stars, 'Treffer', r.hits); } }
