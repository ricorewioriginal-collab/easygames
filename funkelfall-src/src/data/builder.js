// Level-Baukasten: eine "Schildkroete" legt Insel an Insel. Alles, was auf einer Insel liegt, wird relativ zu ihr gesetzt (u = links, v = vorwaerts).
const D = Math.PI / 180;
import { extend } from './levels.js';
export function build(meta, fn) {
  const L = { gems: [], stars: [], coins: [], hearts: [], sw: [], springs: [], cps: [], cannons: [], winds: [], lasers: [], balls: [], spikes: [], flames: [], bars: [], foes: [], decos: [], solids: [], route: [], notes: [], puzzle: 'none', ...meta };
  const S = L.solids; let cur = -1, a = 0, side = 0, last = null;
  const f = (h = a) => [Math.sin(h), Math.cos(h)];
  const reach = (s, h) => { if (s.k === 'cyl') return s.w / 2; const c = Math.cos(h - s.yaw), n = Math.sin(h - s.yaw); return Math.min(Math.abs(c) > 1e-3 ? s.d / 2 / Math.abs(c) : 1e9, Math.abs(n) > 1e-3 ? s.w / 2 / Math.abs(n) : 1e9); };
  const add = (s, o) => { s.i = S.length; Object.assign(s, o); S.push(s); if (!side && !o.off) { L.route.push(s.i); } s.path = side ? 1 : 0; return s.i; };
  /** legt Koerper vor den aktuellen: gap = Luecke, dx = seitlicher Versatz, dy = Hoehe */
  const place = (w, d, o = {}) => {
    const { gap = 2.2, dx = 0, dy = 0, k = 'isl', ...r } = o; let x = 0, z = 0, y = 0;
    if (cur >= 0) { const s = S[cur], e = reach(s, a) + gap + (s.exitGap || 0) + d / 2, [fx, fz] = f(); x = s.x + fx * e + fz * dx; z = s.z + fz * e - fx * dx; y = (s.exitY ?? s.y) + dy; }
    const i = add({ k, x, z, y, w, d, yaw: a, prev: cur }, r); cur = i; last = S[i]; return i;
  };
  const b = {
    get i() { return cur; }, get s() { return S[cur]; }, L,
    turn(g) { a += g * D; return b; },
    isl(w, d, o) { place(w, d, { h: 1.6, ...o }); if (last.beltv) last.belt = [Math.sin(a) * -last.beltv, Math.cos(a) * -last.beltv]; return b; },
    disc(r, o) { place(r * 2, r * 2, { k: 'cyl', c: r, h: 1.6, ...o }); return b; },
    /** einfache Plattform */
    plat(w, d, o) { place(w, d, { k: 'plat', h: .45, c: .35, ...o }); return b; },
    round(r, o) { place(r * 2, r * 2, { k: 'plat', c: r, h: .45, ...o }); return b; },
    mov(w, d, o = {}) { const { ax = 'x', amp = 2.4, per = 5, ph = 0, t, ...r } = o, [fx, fz] = f(); const m = { per, ph, t }; if (ax === 'x') { m.x = fz * amp; m.z = -fx * amp; } else if (ax === 'z') { m.x = fx * amp; m.z = fz * amp; } else m.y = amp; place(w, d, { k: 'plat', h: .45, c: .35, gap: ax === 'z' ? amp + 1.2 : 1.8, ...r, mv: m }); return b; },
    crumble(n, o = {}) { const { w = 2.6, d = 2.6, gap = 1.5, dy = 0, zig = 0, t = 1.3 } = o; for (let i = 0; i < n; i++) place(w, d, { k: 'plat', h: .4, c: .3, gap, dy, dx: zig * (i % 2 ? 1 : -1), crumble: t }); return b; },
    timed(n, o = {}) { const { w = 3, d = 3, gap = 1.5, dy = 0, zig = 0, per = 6, on = 4.4, step = .8 } = o; for (let i = 0; i < n; i++) place(w, d, { k: 'plat', h: .4, c: .3, gap, dy, dx: zig * (i % 2 ? 1 : -1), timed: { per, on, ph: -i * step + (o.ph || 0) } }); return b; },
    steps(n, o = {}) { const { w = 3, d = 2.4, gap = .9, rise = .9, zig = 0, k = 'plat' } = o; for (let i = 0; i < n; i++) place(w, d, { k, h: k === 'plat' ? .5 : 1.4, c: .4, gap, dy: rise, dx: zig * (i % 2 ? 1 : -1) }); return b; },
    spiral(n, o = {}) { const { turn = 45, rise = 1.1, w = 2.8, d = 2.6, gap = .8 } = o; for (let i = 0; i < n; i++) { a += turn * D; place(w, d, { k: 'plat', h: .45, c: .4, gap, dy: rise }); } return b; },
    ramp(d, rise, o = {}) { const { w = 4 } = o; const s = S[cur], y0 = s.exitY ?? s.y; place(w, d, { k: 'ramp', h: .5, c: .15, gap: -.35, ...o, dy: 0 }); last.y = y0 + rise; last.rise = rise; last.exitY = y0 + rise; last.d = d; return b; },
    bridge(d, o = {}) { place(1.9, d, { k: 'bridge', h: .3, c: .1, gap: -.3, ...o }); last.next = -.3; return b; },
    join(w, d, o) { place(w, d, { h: 1.6, gap: -.4, ...o }); return b; },
    disk(r, spin, o) { place(r * 2, r * 2, { k: 'disk', c: r, h: .5, spin, ...o }); return b; },
    lift(w, d, up, o = {}) { place(w, d, { k: 'plat', h: .5, c: .35, gap: .5, mv: { y: up / 2, per: o.per || 7, ph: o.ph ?? -.25, t: 'stop' }, ...o, dy: up / 2 + (o.dy || 0) }); last.exitY = last.y + up / 2; last.lift = up; return b; },
    /** Abzweig: nach links (+) oder rechts (-) abbiegen, danach zurueck auf den Hauptweg */
    side(g, fn) { const c = cur, h = a; side++; a += g * D; fn(b); side--; cur = c; a = h; return b; },
    at(i) { cur = i; return b; },
    // ---- Dinge auf der aktuellen Insel ----
    gem(u = 0, v = 0, h = 1) { L.gems.push({ s: cur, u, v, h, att: 1 }); return b; },
    star(u = 0, v = 0, h = 1) { L.stars.push({ s: cur, u, v, h, att: 1 }); return b; },
    coins(u, v, u2, v2, n = 5, h = .7) { for (let i = 0; i < n; i++) { const k = n < 2 ? 0 : i / (n - 1); L.coins.push({ s: cur, u: u + (u2 - u) * k, v: v + (v2 - v) * k, h, att: S[cur].mv ? 1 : 0 }); } return b; },
    ring(r = 1.8, n = 8, h = .7, u = 0, v = 0) { for (let i = 0; i < n; i++) L.coins.push({ s: cur, u: u + Math.sin(i / n * 6.283) * r, v: v + Math.cos(i / n * 6.283) * r, h }); return b; },
    /** Funkenbogen von der vorigen zur aktuellen Insel */
    arc(n = 4, h = 1.6) { const p = S[L.route[L.route.length - 2]], q = S[cur]; if (!p || side) return b; const dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz), h0 = Math.atan2(dx, dz), a0 = reach(p, h0) - .2, a1 = l - reach(q, h0) + .2, y0 = p.exitY ?? p.y; for (let i = 0; i < n; i++) { const k = (i + .5) / n, e = a0 + (a1 - a0) * k; L.coins.push({ x: p.x + Math.sin(h0) * e, z: p.z + Math.cos(h0) * e, y: y0 + (q.y - y0) * k + .7 + h * 4 * k * (1 - k) * .6 }); } return b; },
    heart(u = 0, v = 0) { L.hearts.push({ s: cur, u, v, h: 1 }); return b; },
    foe(type, u = 0, v = 0, o) { L.foes.push({ type, s: cur, u, v, ...o }); return b; },
    sw(u = 0, v = 0) { L.sw.push({ s: cur, u, v, n: L.sw.length, att: S[cur].mv ? 1 : 0 }); return b; },
    cp(u = 0, v = 0) { L.cps.push({ s: cur, u, v }); return b; },
    spring(u = 0, v = 0, pow = 15, o) { L.springs.push({ s: cur, u, v, pow, ...o }); return b; },
    cannon(u = 0, v = 0) { const c = { s: cur, u, v, to: -1 }; L.cannons.push(c); b._c = c; return b; },
    /** Ziel der letzten Kanone = aktuelle Insel */
    target() { b._c.to = cur; return b; },
    wind(dir, force = 3.2, o = {}) { const s = S[cur], [fx, fz] = f(), v = dir === 'x' ? [fz, -fx] : dir === '-x' ? [-fz, fx] : dir === 'z' ? [fx, fz] : [-fx, -fz]; L.winds.push({ x: s.x, z: s.z, y: s.y, w: s.w + 5, d: s.d + 5, h: 7, fx: v[0] * force, fz: v[1] * force, ph: s.i, s: cur, ...o }); return b; },
    updraft(up = 9, h = 12, o = {}) { const s = S[cur]; L.winds.push({ x: s.x + (o.x || 0), z: s.z + (o.z || 0), y: s.y - 3, w: o.r ? o.r * 2 : s.w, d: o.r ? o.r * 2 : s.d, h: h + 3, up, ph: 0, s: cur }); return b; },
    laser(o = {}) { const s = S[cur]; const ax = o.ax || 'u'; L.lasers.push({ s: cur, ax, amp: (ax === 'v' ? s.d : s.w) / 2 - 1.1, len: (ax === 'v' ? s.w : s.d) - .9, per: 4.2, ph: 0, ...o }); return b; },
    ball(ax, amp, o = {}) { L.balls.push({ s: cur, u: o.u || 0, v: o.v || 0, ax: ax === 'x' ? amp : 0, az: ax === 'x' ? 0 : amp, r: .62, per: 3.6, ph: 0, ...o }); return b; },
    spikes(u, v, o = {}) { L.spikes.push({ s: cur, u, v, r: .72, ...o }); return b; },
    flame(u, v, o = {}) { L.flames.push({ s: cur, u, v, per: 3.4, ph: 0, ...o }); return b; },
    bar(n = 2, len = 3, w = 1.3, o = {}) { L.bars.push({ s: cur, u: 0, v: 0, h: .28, n, len, w, ...o }); return b; },
    crate(u, v, h = 1, o) { const s = S[cur], c = Math.cos(s.yaw), n = Math.sin(s.yaw); S.push({ i: S.length, k: 'crate', x: s.x + u * c + v * n, z: s.z - u * n + v * c, y: s.y + h, w: 1, d: 1, h: 1, c: .12, yaw: s.yaw, crate: true, ...o }); return b; },
    wall(u, v, w, d, h, o) { const s = S[cur], c = Math.cos(s.yaw), n = Math.sin(s.yaw); S.push({ i: S.length, k: 'wall', x: s.x + u * c + v * n, z: s.z - u * n + v * c, y: s.y + h, w, d, h, c: .3, yaw: s.yaw, wall: h > 3, ...o }); return b; },
    deco(m, u, v, sc = 1, o) { L.decos.push({ m, s: cur, u, v, sc, ...o }); return b; },
    note(de, en, r = 5) { L.notes.push({ s: cur, de, en, r }); return b; },
    boss(id, r = 10) { L.boss = { id, s: cur, r }; return b; },
    end(u = 0, v = 1.5) { L.portal = { s: cur, u, v }; return b; },
    begin(v = -2) { L.start = { s: cur, v, f: a }; return b; },
    /** Regenbogenbruecke: erscheint, sobald das Inselraetsel geloest ist */
    gate(d = 6) { place(2.6, d, { k: 'rain', h: .25, c: .3, gap: .15, need: 'on' }); return b; },
    /** Tor/Bruecke, die erst nach dem Raetsel erscheint */
    need(w = 'on') { S[cur].need = w; return b; },
  };
  extend(b); fn(b); return finish(L);
}
function finish(L) {
  if (!L.start) L.start = { s: L.route[0], v: -L.solids[L.route[0]].d / 2 + 1.6, f: 0 };
  if (!L.portal) { const s = L.solids[L.route[L.route.length - 1]]; L.portal = { s: s.i, u: 0, v: s.d / 2 - 1.8 }; }
  // Funkenboegen ueber die Spruenge, wo noch wenige Funken liegen
  for (let i = 1; i < L.route.length && L.coins.length < 48; i++) {
    const p = L.solids[L.route[i - 1]], q = L.solids[L.route[i]]; if (p.mv || q.mv || q.rise || p.rise || q.k === 'bridge' || p.k === 'bridge' || q.y - (p.exitY ?? p.y) > 2.5) continue; const dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz), a = Math.atan2(dx, dz), R = s => s.c * 2 >= s.w - .01 ? s.w / 2 : Math.min(s.d / 2 / Math.max(.01, Math.abs(Math.cos(a - s.yaw))), s.w / 2 / Math.max(.01, Math.abs(Math.sin(a - s.yaw)))), a0 = R(p), a1 = l - R(q); if (a1 - a0 < 1 || a1 - a0 > 6) continue;
    if (L.coins.some(c => c.s === undefined && Math.hypot(c.x - (p.x + q.x) / 2, c.z - (p.z + q.z) / 2) < 3)) continue; const y0 = p.exitY ?? p.y; for (let k = 0; k < 3; k++) { const t = (k + .5) / 3, e = a0 + (a1 - a0) * t; L.coins.push({ x: p.x + Math.sin(a) * e, z: p.z + Math.cos(a) * e, y: y0 + (q.y - y0) * t + .8 + 3 * t * (1 - t) }); }
  }
  L.start.f = L.solids[L.start.s].yaw || 0;
  const xs = L.solids.map(s => s.x), zs = L.solids.map(s => s.z), ys = L.solids.map(s => s.y);
  L.box = [Math.min(...xs) - 12, Math.min(...ys) - 6, Math.min(...zs) - 12, Math.max(...xs) + 12, Math.max(...ys) + 12, Math.max(...zs) + 12]; return L;
}
