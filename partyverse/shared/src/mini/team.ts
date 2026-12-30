import type { Box } from './lib';
import { angDiff, base, body, bump, clamp, closest, dash, def, dist, err, fall, keepRect, len, nid, solid, think, toward, walk } from './lib';

const T = (i: number): 0 | 1 => (i < 2 ? 0 : 1);
const both = (a: number, b: number): number[] => [a, a, b, b];

// Strandkick
export const kicker = def({
  id: 'kicker', name: 'Strandkick', icon: '⚽', type: '2v2', time: 55, music: 'mini1', show: true,
  desc: 'Zwei gegen zwei am Strand. Wer zuerst 5 Tore hat, gewinnt!',
  how: { stick: 'Laufen', a: 'Schießen – ohne Ball: Grätsche' },
  init: () => ({ ...base([body(-3, -1.8, 0, Math.PI / 2), body(-5.5, 1.8, 0, Math.PI / 2), body(3, 1.8, 0, -Math.PI / 2), body(5.5, -1.8, 0, -Math.PI / 2)]), b: { x: 0, y: 0.4, z: 0, vx: 0, vz: 0, vy: 0 }, g: [0, 0], pause: 0, last: -1, jam: [0, 0, 0] }),
  step(s, inp, dt, c) {
    if (s.t < 0.02) { s.b.vx = c.rng.float(-1.5, 1.5); s.b.vz = c.rng.float(-1.5, 1.5); }
    if (s.pause > 0 && (s.pause -= dt) <= 0) {
      s.b = { x: 0, y: 3, z: 0, vx: c.rng.float(-1.5, 1.5), vz: c.rng.float(-1.5, 1.5), vy: 0 };
      [[-3, -1.8], [-5.5, 1.8], [3, 1.8], [5.5, -1.8]].forEach(([x, z], i) => { s.p[i]!.x = x!; s.p[i]!.z = z!; s.p[i]!.vx = s.p[i]!.vz = 0; });
    }
    const B = s.b;
    const near = closest(s.p, B, (b) => b.stun <= 0);
    s.p.forEach((b, i) => {
      walk(b, inp[i]!, dt, { speed: 5.7 });
      fall(b, 0, dt);
      keepRect(b, 8.6, 4.7);
      const d = len(b.x - B.x, b.z - B.z);
      if (inp[i]!.A && b.stun <= 0) {
        if (i === near && d < 1.35 && B.y < 1.4 && s.pause <= 0) {
          const v = 14.5, f = b.face;
          B.vx = Math.sin(f) * v; B.vz = Math.cos(f) * v; B.vy = 3;
          b.act = 'press'; b.at = 0.2; s.last = i;
          s.fx.push(['kick', B.x, 0.4, B.z, i]);
        } else if (dash(b, 10, 0.24, 1.3)) s.fx.push(['dash', b.x, 0, b.z, i]);
      }
      // Dribbeln: Ball leicht vor die Füße
      if (i === near && d < 0.95 && B.y < 1 && b.act !== 'press' && s.pause <= 0) {
        const nx = (B.x - b.x) / (d || 1), nz = (B.z - b.z) / (d || 1);
        B.x = b.x + nx * 0.95; B.z = b.z + nz * 0.95;
        const v = Math.max(0, b.vx * nx + b.vz * nz) * 1.12;
        B.vx += (nx * v + Math.sin(b.face) * 1.5 - B.vx) * 0.5; B.vz += (nz * v + Math.cos(b.face) * 1.5 - B.vz) * 0.5;
        s.last = i;
      }
    });
    bump(s.p, 0.8, 0.5, (i, j, v) => {
      const a = s.p[i]!, b = s.p[j]!;
      if (T(i) === T(j) || v < 5) return;
      if (a.act === 'dash') { b.stun = 0.7; s.fx.push(['rums', b.x, 0.8, b.z, 1]); }
      if (b.act === 'dash') { a.stun = 0.7; s.fx.push(['rums', a.x, 0.8, a.z, 1]); }
    });
    B.x += B.vx * dt; B.z += B.vz * dt;
    B.vy -= 20 * dt; B.y += B.vy * dt;
    if (B.y < 0.4) { B.y = 0.4; B.vy = Math.abs(B.vy) > 1.5 ? -B.vy * 0.55 : 0; }
    const f = Math.exp(-dt * 0.9);
    B.vx *= f; B.vz *= f;
    // Klemmt der Ball, springt er zurück Richtung Mitte
    if (len(B.x - s.jam[0]!, B.z - s.jam[1]!) > 1.2 || s.pause > 0) s.jam = [B.x, B.z, 0];
    else if ((s.jam[2]! += dt) > 1.6) { const l = len(B.x, B.z) || 1; B.vx = (-B.x / l) * 7 || 5; B.vz = (-B.z / l) * 7; B.vy = 9; B.y = 1.5; s.jam = [B.x, B.z, -1]; s.fx.push(['feder', B.x, 0.4, B.z]); }
    // Der Sand steigt zum Rand an: Der Ball rollt zurück ins Feld
    if (Math.abs(B.z) > 4) B.vz -= Math.sign(B.z) * 13 * dt;
    if (Math.abs(B.x) > 8.1 && Math.abs(B.z) > 1.9) B.vx -= Math.sign(B.x) * 13 * dt;
    if (Math.abs(B.z) > 4.8) { B.z = Math.sign(B.z) * 4.8; B.vz *= -0.75; }
    if (Math.abs(B.x) > 9) {
      if (Math.abs(B.z) < 1.75 && B.y < 2.2) {
        if (s.pause <= 0) { const t = B.x > 0 ? 0 : 1; s.g[t]!++; s.pts = both(s.g[0]!, s.g[1]!); s.pause = 1.6; s.fx.push(['tor', B.x, 1, B.z, t]); s.p.forEach((b, i) => { if (T(i) === t) { b.act = 'cheer'; b.at = 1.3; } }); }
        if (Math.abs(B.x) > 10) { B.x = Math.sign(B.x) * 10; B.vx = 0; }
      } else if (s.pause <= 0) { B.x = Math.sign(B.x) * 9; B.vx *= -0.75; }
    }
  },
  bot(s, i, lvl, m, c) {
    const b = s.p[i]!, B = s.b, side = T(i) === 0 ? 1 : -1, mate = s.p[i ^ 1]!;
    const chase = dist(b, B) <= dist(mate, B) + (i & 1 ? 0.3 : 0);
    if (think(m, s, [0.45, 0.25, 0.1][lvl]!)) { if (lvl < 2) m['a'] = c.rng.float(-1, 1) * err(lvl, 1.8); else if (c.rng.chance(0.1) || m['a'] === undefined) m['a'] = c.rng.chance(0.5) ? 1.25 : -1.25; m['k'] = c.rng.chance([0.5, 0.75, 1][lvl]!) ? 1 : 0; }
    if (!chase) return toward(b, clamp(B.x - side * 3.4, -8, 8), clamp(-B.z * 0.4, -3, 3), 0.4);
    // hinter den Ball kommen, dann aufs Tor
    const gx = side * 9 - B.x, gz = m['a']! - B.z, gl = len(gx, gz) || 1;
    const behind = (b.x - B.x) * gx + (b.z - B.z) * gz < 0;
    const g = behind ? toward(b, B.x, B.z, 0.1) : toward(b, B.x - (gx / gl) * 1.6, B.z - (gz / gl) * 1.6 + (b.z > B.z ? 0.9 : -0.9));
    const aim = Math.abs(angDiff(Math.atan2(gx, gz), b.face)) < 0.4;
    const near = dist(b, B) < 1.3;
    if (near && behind) return { x: gx / gl, y: gz / gl, a: aim && !!m['k'] && Math.abs(gx) < 12 };
    return { ...g, a: lvl > 0 && s.last >= 0 && T(s.last) !== T(i) && dist(b, B) < 2 && dist(b, B) > 1.4 && c.rng.chance(0.01) };
  },
  done: (s) => s.g[0]! >= 5 || s.g[1]! >= 5,
  score: (s) => both(s.g[0]!, s.g[1]!),
});

// Tauziehen
export const tau = def({
  id: 'tau', name: 'Tauziehen', icon: '🪢', type: '2v2', time: 30, music: 'mini3',
  desc: 'Zieh im Takt! Drück, wenn dein Zeiger im grünen Bereich steht.',
  how: { a: 'Ziehen' },
  init: () => ({ ...base([body(-2.2, 0, 0, -Math.PI / 2), body(-3.9, 0, 0, -Math.PI / 2), body(2.2, 0, 0, Math.PI / 2), body(3.9, 0, 0, Math.PI / 2)]), ph: [0, 0.9, 0.4, 1.3], pos: 0, v: 0, str: [0, 0, 0, 0] }),
  step(s, inp, dt) {
    s.p.forEach((b, i) => {
      b.cd = Math.max(0, b.cd - dt);
      if (b.act && (b.at -= dt) <= 0) b.act = '';
      s.ph[i]! += dt * (3.1 + s.t * 0.05);
      s.str[i]! *= Math.exp(-dt * 2);
      if (!inp[i]!.A || b.cd > 0) return;
      b.cd = 0.35;
      const e = Math.abs(Math.sin(s.ph[i]!));
      const q = e < 0.2 ? 1 : e < 0.45 ? 0.55 : -0.35;
      s.v += (T(i) ? 1 : -1) * q * 0.62;
      s.str[i] = q;
      b.act = q > 0 ? 'hold' : 'press'; b.at = 0.3;
      s.fx.push([q === 1 ? 'perfekt' : q > 0 ? 'gut' : 'falsch', b.x, 2, b.z, i]);
    });
    s.v *= Math.exp(-dt * 2.2);
    s.pos = clamp(s.pos + s.v * dt, -2, 2);
    s.p.forEach((b, i) => { b.x = [-2.2, -3.9, 2.2, 3.9][i]! + s.pos; });
  },
  bot(s, i, lvl, m, c) {
    if (s.p[i]!.cd > 0) { m['e'] = c.rng.gaussian() * [0.38, 0.22, 0.11][lvl]!; m['s'] = c.rng.chance([0.35, 0.18, 0.05][lvl]!) ? 1 : 0; return {}; }
    const x = Math.sin(s.ph[i]!) - (m['e'] ?? 0);
    const hit = Math.sign(x) !== Math.sign(m['x'] ?? x);
    m['x'] = x;
    if (hit && m['s']) { m['s'] = 0; return {}; }
    return { a: hit };
  },
  done: (s) => Math.abs(s.pos) >= 1.95,
  score: (s) => (Math.abs(s.pos) < 0.05 ? [0, 0, 0, 0] : s.pos < 0 ? [1, 1, 0, 0] : [0, 0, 1, 1]),
});

// Erntehelfer
export const CROP: Record<string, number> = { karotte: 1, mais: 2, kuerbis: 4 };
export const ernte = def({
  id: 'ernte', name: 'Erntehelfer', icon: '🎃', type: '2v2', time: 45, music: 'mini2', show: true,
  desc: 'Bringt die Ernte in euren Karren. Kürbisse zählen 4, sind aber schwer!',
  how: { stick: 'Laufen, aufheben durch Berühren', a: 'Schubsen' },
  init: () => ({ ...base([body(-4, -2), body(-4, 2), body(4, -2), body(4, 2)]), has: ['', '', '', ''], next: 0, g: [0, 0] }),
  step(s, inp, dt, c) {
    if ((s.next -= dt) <= 0 && s.e.length < 12) {
      s.next = s.t < 2 ? 0.15 : 0.9;
      s.e.push({ i: nid(), k: c.rng.pick(['karotte', 'karotte', 'mais', 'mais', 'kuerbis']), x: c.rng.float(-4.4, 4.4), y: 0, z: c.rng.float(-4, 4), r: c.rng.float(0, 6) });
    }
    s.p.forEach((b, i) => {
      const h = s.has[i]!;
      walk(b, inp[i]!, dt, { speed: h === 'kuerbis' ? 3.3 : h ? 4.7 : 5.6 });
      fall(b, 0, dt);
      keepRect(b, 8, 4.7);
      if (h) { b.act = 'hold'; b.at = 0.1; }
      if (inp[i]!.A && !h && dash(b, 10, 0.2, 1.2)) s.fx.push(['dash', b.x, 0, b.z, i]);
      if (!h && b.stun <= 0) {
        const j = s.e.findIndex((e) => dist(e, b) < 0.85);
        if (j >= 0) { s.has[i] = s.e[j]!.k; s.e.splice(j, 1); s.fx.push(['fang', b.x, 1.5, b.z, i]); }
      } else if (h && len(b.x - (T(i) ? 7.4 : -7.4), b.z) < 1.9) {
        s.g[T(i)]! += CROP[h]!; s.pts = both(s.g[0]!, s.g[1]!); s.has[i] = '';
        s.fx.push([h === 'kuerbis' ? 'gem' : 'coin', b.x, 1.5, b.z, i]);
      }
    });
    bump(s.p, 0.9, 0.55, (i, j, v) => {
      if (T(i) === T(j) || v < 5) return;
      for (const [a, b] of [[i, j], [j, i]] as const) {
        const A = s.p[a]!, V = s.p[b]!;
        if (A.act !== 'dash') continue;
        V.stun = 0.7; s.fx.push(['rums', V.x, 0.8, V.z, 1]);
        if (s.has[b]) { s.e.push({ i: nid(), k: s.has[b]!, x: clamp(V.x + c.rng.float(-1.6, 1.6), -6, 6), y: 0, z: clamp(V.z + c.rng.float(-1.6, 1.6), -4, 4), r: 0 }); s.has[b] = ''; }
      }
    });
  },
  bot(s, i, lvl, m, c) {
    const b = s.p[i]!, home = T(i) ? 7.4 : -7.4;
    if (s.has[i]) return toward(b, home, 0);
    const foe = s.p.find((o, j) => T(j) !== T(i) && s.has[j] && dist(o, b) < 2.4);
    if (foe && b.cd <= 0 && lvl > 0) { const g = toward(b, foe.x, foe.z); return { ...g, a: Math.abs(angDiff(Math.atan2(g.x, g.y), b.face)) < 0.3 && c.rng.chance([0, 0.08, 0.2][lvl]!) }; }
    if (think(m, s, [0.7, 0.4, 0.2][lvl]!)) {
      let best = -1e9;
      m['x'] = b.x; m['z'] = b.z;
      const mate = s.p[i ^ 1]!;
      for (const e of s.e) { const d = dist(e, b), v = CROP[e.k]! / (d / 5.6 + Math.abs(e.x - home) / (e.k === 'kuerbis' ? 3.3 : 4.7) + 0.3) - (dist(e, mate) < d ? 0.4 : 0) + c.rng.float(0, err(lvl, 1)); if (v > best) { best = v; m['x'] = e.x; m['z'] = e.z; } }
    }
    return toward(b, m['x']!, m['z']!);
  },
  score: (s) => both(s.g[0]!, s.g[1]!),
});

// Kanurennen: links und rechts paddeln
export const RIVER = 78;
export const kanu = def({
  id: 'kanu', name: 'Kanurennen', icon: '🛶', type: '2v2', time: 60, music: 'finale',
  desc: 'Einer paddelt links, einer rechts. Findet euren Takt und umkurvt die Felsen!',
  how: { a: 'Paddeln auf deiner Seite' },
  init: (c) => {
    const rock: Array<[number, number, number]> = [];
    for (let z = 10; z < RIVER - 5; z += 5.2) rock.push([c.rng.float(-1.9, 1.9), z, c.rng.float(0.55, 0.85)]);
    return { ...base([body(-3.2), body(-3.2), body(3.2), body(3.2)]), k: { rock, len: RIVER }, c: [0, 1].map(() => ({ x: 0, z: 0, a: 0, w: 0, v: 0, fin: 0 })), paddle: [0, 0, 0, 0] };
  },
  step(s, inp, dt) {
    s.p.forEach((b, i) => {
      b.cd = Math.max(0, b.cd - dt);
      s.paddle[i] = Math.max(0, s.paddle[i]! - dt * 3);
      const C = s.c[T(i)]!;
      if (!inp[i]!.A || b.cd > 0 || C.fin) return;
      b.cd = 0.3; s.paddle[i] = 1;
      C.v += 1.15;
      C.w += i % 2 === 0 ? 0.62 : -0.62; // links paddeln dreht nach rechts
      s.fx.push(['paddel', (T(i) ? 3.6 : -3.6) + C.x + (i % 2 ? 0.7 : -0.7), 0, -C.z, i]);
    });
    s.c.forEach((C, t) => {
      C.v = Math.min(6.4, C.v * Math.exp(-dt * 0.75)); C.w *= Math.exp(-dt * 2.6);
      C.a = clamp(C.a + C.w * dt, -0.9, 0.9);
      C.a *= Math.exp(-dt * 0.35);
      C.x += Math.sin(C.a) * C.v * dt; C.z += Math.cos(C.a) * C.v * dt;
      if (Math.abs(C.x) > 2.6) { C.x = Math.sign(C.x) * 2.6; C.a *= 0.5; C.v *= 0.98; }
      for (const [x, z, r] of s.k.rock) {
        const dx = C.x - x, dz = C.z - z, d = len(dx, dz), R = r + 0.55;
        if (d >= R) continue;
        C.x = x + (dx / d) * R; C.z = z + (dz / d) * R;
        if (C.v > 1.2) s.fx.push(['rums', (t ? 3.6 : -3.6) + x, 0.5, -z, 1]);
        C.v *= 0.35; C.x += Math.sign(dx || 1) * 0.06; C.a = Math.sign(dx || 1) * 0.35;
      }
      if (C.z >= RIVER && !C.fin) { C.fin = s.t; s.fx.push(['ziel', t ? 3.6 : -3.6, 1, -C.z, t * 2]); }
    });
    s.p.forEach((b, i) => { const C = s.c[T(i)]!, o = i % 2 ? -0.55 : 0.55; b.x = (T(i) ? 3.6 : -3.6) + C.x + Math.sin(C.a) * o; b.z = -C.z - Math.cos(C.a) * o; b.y = 0.15; b.face = Math.PI - C.a; b.on = true; });
    s.pts = both(Math.round((s.c[0]!.z / RIVER) * 100), Math.round((s.c[1]!.z / RIVER) * 100));
  },
  bot(s, i, lvl, m, c) {
    const C = s.c[T(i)]!;
    if (s.p[i]!.cd > 0) { m['w'] = c.rng.float(0, [0.32, 0.16, 0.05][lvl]!); return {}; }
    if ((m['w'] = (m['w'] ?? 0) - 1 / 60) > 0) return {};
    const r = s.k.rock.find((q) => q[1] > C.z - 0.2 && q[1] < C.z + 7);
    const tx = r ? (r[0] > 0 ? r[0] - r[2] - 1.15 : r[0] + r[2] + 1.15) : 0;
    const want = clamp((tx - C.x) * 0.32, -0.6, 0.6) - C.a - C.w * 0.3;
    return { a: i % 2 === 0 ? want > -0.07 : want < 0.07 };
  },
  done: (s) => s.c.every((C) => C.fin > 0) || s.c.some((C) => C.fin > 0 && s.t > C.fin + 2),
  score: (s) => { const v = s.c.map((C) => (C.fin ? 1000 - C.fin : C.z)); return both(v[0]!, v[1]!); },
});

export type { Box };
export { solid };
