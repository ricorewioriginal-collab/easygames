import { alive, base, body, bump, clamp, def, dist, err, fall, jump, keepCircle, keepRect, kick, len, nid, think, toward, walk } from './lib';
import type { Base } from './lib';

/** Der Einzelne gewinnt, wenn alle drei draußen sind. */
const hunt = (s: Base): number[] => (s.p.slice(1).every((b) => b.out) ? [1, 0, 0, 0] : [0, 1, 1, 1]);
const allOut = (s: Base): boolean => s.p.slice(1).every((b) => b.out);
const trio = (r: number): ReturnType<typeof body>[] => [0, 1, 2].map((i) => body(Math.sin((i * Math.PI * 2) / 3) * r, Math.cos((i * Math.PI * 2) / 3) * r));

// Kanonier
export const kanonier = def({
  id: 'kanonier', name: 'Kanonier', icon: '💣', type: '1v3', time: 30, music: 'mini1',
  desc: 'Ihr drei: Weicht den Kanonenkugeln aus, bis die Zeit um ist!',
  how: { stick: 'Laufen', a: 'Springen' },
  solo: { desc: 'Du allein: Triff alle drei auf dem Floß!', stick: 'Fadenkreuz bewegen', a: 'Feuer' },
  init: () => ({ ...base([body(0, 8.6, 1.2, Math.PI), ...trio(2.4)]), cx: 0, cz: 0, load: 0.8 }),
  step(s, inp, dt, c) {
    const S = s.p[0]!, I = inp[0]!;
    s.cx = clamp(s.cx + I.x * 9.5 * dt, -5.2, 5.2); s.cz = clamp(s.cz + I.y * 9.5 * dt, -3.6, 3.6);
    S.face = Math.atan2(s.cx - S.x, s.cz - S.z);
    if (S.act && (S.at -= dt) <= 0) S.act = '';
    s.load = Math.max(0, s.load - dt);
    if (I.A && s.load === 0) { s.load = Math.max(0.42, 0.66 - s.t * 0.01); S.act = 'press'; S.at = 0.2; s.e.push({ i: nid(), k: 'shell', x: s.cx, y: 0.7, z: s.cz }); s.fx.push(['schuss', S.x, 1.6, S.z - 1]); }
    for (let i = 1; i < 4; i++) {
      const b = s.p[i]!;
      if (b.out) { b.x += b.vx * dt; b.z += b.vz * dt; fall(b, null, dt); continue; }
      walk(b, inp[i]!, dt, { speed: 4.9 });
      if (inp[i]!.A && jump(b)) s.fx.push(['hopp', b.x, b.y, b.z, i]);
      fall(b, 0, dt);
      keepRect(b, 5.2, 3.6);
    }
    bump(s.p.slice(1), 0.6);
    // „y“ ist hier die Restzeit bis zum Einschlag
    s.e = s.e.filter((e) => {
      if ((e.y -= dt) > 0) return true;
      s.fx.push(['bumm', e.x, 0.3, e.z]);
      for (let i = 1; i < 4; i++) { const b = s.p[i]!; if (!b.out && dist(b, e) < 1.6 && b.y < 1.3) { kick(s, i); const d = dist(b, e) || 1; b.vx = ((b.x - e.x) / d) * 8; b.vz = ((b.z - e.z) / d) * 8; b.vy = 11; b.on = false; } }
      return false;
    });
    void c;
  },
  bot(s, i, lvl, m, c) {
    if (i === 0) {
      if (think(m, s, [0.6, 0.4, 0.28][lvl]!)) {
        const L = s.p.slice(1).filter((b) => !b.out);
        if (!L.length) return {};
        const b = c.rng.pick(L), lead = 0.8 * [0.2, 0.6, 0.9][lvl]!;
        m['x'] = clamp(b.x + b.vx * lead, -5.2, 5.2) + c.rng.gaussian() * err(lvl, 1.1); m['z'] = clamp(b.z + b.vz * lead, -3.6, 3.6) + c.rng.gaussian() * err(lvl, 1.1);
      }
      const near = len(m['x']! - s.cx, m['z']! - s.cz) < 0.5;
      return { ...toward({ x: s.cx, z: s.cz }, m['x']!, m['z']!, 0.2), a: near };
    }
    const b = s.p[i]!;
    if (think(m, s, [0.34, 0.22, 0.12][lvl]!)) {
      let best = -1e9;
      for (let k = 0; k < 9; k++) {
        const a = (k / 8) * Math.PI * 2, r = k === 8 ? 0 : 2, x = clamp(b.x + Math.sin(a) * r, -5, 5), z = clamp(b.z + Math.cos(a) * r, -3.4, 3.4);
        let v = c.rng.float(0, 0.6 + err(lvl, 1.4)) - len(x, z) * 0.12;
        for (const e of s.e) if (e.y < [0.38, 0.55, 0.65][lvl]!) v -= Math.max(0, 2.2 - len(e.x - x, e.z - z)) * 3;
        if (v > best) { best = v; m['x'] = x; m['z'] = z; }
      }
    }
    return toward(b, m['x']!, m['z']!);
  },
  done: (s) => allOut(s), score: (s) => hunt(s),
});

// Scheinwerfer
export const licht = def({
  id: 'licht', name: 'Scheinwerfer', icon: '🔦', type: '1v3', time: 30, music: 'mini3',
  desc: 'Ihr drei: Bleibt im Dunkeln! Wer zu lange im Licht steht, fliegt raus.',
  how: { stick: 'Schleichen', a: 'Kurzer Sprint' },
  solo: { desc: 'Du allein: Halte die drei im Lichtkegel fest!', stick: 'Scheinwerfer lenken', a: 'Flutlicht (kurz größer)' },
  init: () => ({ ...base([body(0, -7.6, 2, 0), ...trio(3)]), lx: 0, lz: -4, r: 1.9, flood: 0, cd: 3, lit: [0, 0, 0, 0] }),
  step(s, inp, dt) {
    const I = inp[0]!;
    s.lx = clamp(s.lx + I.x * 3.85 * dt, -7, 7); s.lz = clamp(s.lz + I.y * 3.85 * dt, -4.4, 4.4);
    s.p[0]!.face = Math.atan2(s.lx, s.lz + 7.6);
    s.cd = Math.max(0, s.cd - dt); s.flood = Math.max(0, s.flood - dt);
    if (I.A && s.cd === 0) { s.cd = 5; s.flood = 1; s.fx.push(['flut', s.lx, 1, s.lz]); }
    s.r += ((s.flood > 0 ? 3 : 1.9) - s.r) * (1 - Math.exp(-dt * 12));
    for (let i = 1; i < 4; i++) {
      const b = s.p[i]!;
      if (b.out) continue;
      walk(b, inp[i]!, dt, { speed: 4.7 });
      if (inp[i]!.A && dashDir(b)) s.fx.push(['dash', b.x, 0, b.z, i]);
      fall(b, 0, dt);
      keepRect(b, 7, 4.4);
      const lit = len(b.x - s.lx, b.z - s.lz) < s.r;
      s.lit[i] = clamp(s.lit[i]! + (lit ? dt : -dt * 0.4), 0, 3.2);
      if (s.lit[i]! >= 3.2) kick(s, i, 'erwischt');
    }
    bump(s.p.slice(1), 0.6);
  },
  bot(s, i, lvl, m, c) {
    if (i === 0) {
      const L = alive(s).filter((j) => j > 0);
      if (!L.length) return {};
      if (think(m, s, [1.4, 1.8, 2][lvl]!) || s.p[m['j'] ?? 1]!.out) { m['j'] = L.reduce((a, b) => { const v = (j: number): number => len(s.p[j]!.x - s.lx, s.p[j]!.z - s.lz) - s.lit[j]! * 5; return v(b) < v(a) ? b : a; }); m['ox'] = c.rng.gaussian() * err(lvl, 1.4); m['oz'] = c.rng.gaussian() * err(lvl, 1.4); }
      const b = s.p[m['j']!]!;
      const k = [0.1, 0.22, 0.32][lvl]!;
      return { ...toward({ x: s.lx, z: s.lz }, b.x + b.vx * k + m['ox']!, b.z + b.vz * k + m['oz']!, 0.25), a: len(b.x - s.lx, b.z - s.lz) < 2.6 && c.rng.chance(0.03) };
    }
    const b = s.p[i]!;
    if (think(m, s, [0.45, 0.28, 0.16][lvl]!)) {
      let best = -1e9;
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2, x = clamp(b.x + Math.sin(a) * 2.4, -6.8, 6.8), z = clamp(b.z + Math.cos(a) * 2.4, -4.2, 4.2);
        const v = Math.min(6, len(x - s.lx, z - s.lz)) - (len(x - b.x, z - b.z) < 1.5 ? 1.5 : 0) + c.rng.float(0, 0.5 + err(lvl, 2));
        if (v > best) { best = v; m['x'] = x; m['z'] = z; }
      }
    }
    const d = len(b.x - s.lx, b.z - s.lz);
    return d > 5 ? {} : { ...toward(b, m['x']!, m['z']!), a: d < s.r && c.rng.chance([0.01, 0.04, 0.09][lvl]!) };
  },
  done: (s) => allOut(s), score: (s) => hunt(s),
});
function dashDir(b: ReturnType<typeof body>): boolean {
  if (b.cd > 0 || b.stun > 0) return false;
  b.vx = Math.sin(b.face) * 10; b.vz = Math.cos(b.face) * 10; b.act = 'dash'; b.at = 0.2; b.cd = 2.2;
  return true;
}

// Riesenkugel
export const riese = def({
  id: 'riese', name: 'Riesenkugel', icon: '🎳', type: '1v3', time: 28, music: 'mini3',
  desc: 'Ihr drei: Lasst euch nicht von der Riesenkugel plattwalzen!',
  how: { stick: 'Rennen', a: 'Hechtsprung' },
  solo: { desc: 'Du allein: Roll über alle drei hinweg!', stick: 'Kugel rollen', a: 'Anschieben' },
  init: () => ({ ...base([body(0, -4.5, 2.9), ...trio(4).map((b) => ({ ...b, z: Math.abs(b.z) * 0.6 + 1.5 }))]), b: { x: 0, z: -4.5, vx: 0, vz: 0, rx: 0, rz: 0 } }),
  step(s, inp, dt) {
    const B = s.b, I = inp[0]!, S = s.p[0]!;
    S.cd = Math.max(0, S.cd - dt);
    B.vx += I.x * 5.6 * dt; B.vz += I.y * 5.6 * dt;
    if (I.A && S.cd === 0 && len(I.x, I.y) > 0.3) { S.cd = 2.4; B.vx += I.x * 5; B.vz += I.y * 5; s.fx.push(['dash', B.x, 0.5, B.z, 0]); }
    const f = Math.exp(-dt * 1.15);
    B.vx *= f; B.vz *= f;
    B.x += B.vx * dt; B.z += B.vz * dt;
    const d = len(B.x, B.z);
    if (d > 6.4) { const nx = B.x / d, nz = B.z / d, v = B.vx * nx + B.vz * nz; B.x = nx * 6.4; B.z = nz * 6.4; if (v > 0) { B.vx -= nx * v * 1.6; B.vz -= nz * v * 1.6; if (v > 3) s.fx.push(['rums', B.x, 1, B.z, 2]); } }
    B.rx += (B.vz / 1.45) * dt; B.rz -= (B.vx / 1.45) * dt;
    S.x = B.x; S.z = B.z; S.y = 2.9; S.vx = B.vx; S.vz = B.vz; S.on = true;
    if (len(I.x, I.y) > 0.2) S.face = Math.atan2(I.x, I.y);
    for (let i = 1; i < 4; i++) {
      const b = s.p[i]!;
      if (b.out) continue;
      walk(b, inp[i]!, dt, { speed: 4.6 });
      if (inp[i]!.A && dashDir(b)) s.fx.push(['dash', b.x, 0, b.z, i]);
      fall(b, 0, dt);
      keepCircle(b, 7.3);
      if (dist(b, B) < 1.35) kick(s, i, 'platt');
    }
    bump(s.p.slice(1), 0.6);
  },
  bot(s, i, lvl, m, c) {
    const B = s.b;
    if (i === 0) {
      const L = alive(s).filter((j) => j > 0).map((j) => s.p[j]!);
      if (!L.length) return {};
      const b = L.reduce((x, y) => (dist(y, B) < dist(x, B) ? y : x));
      const k = [0.1, 0.4, 0.6][lvl]!;
      const g = toward(B, b.x + (b.vx - B.vx * 0.7) * k, b.z + (b.vz - B.vz * 0.7) * k);
      return { ...g, a: dist(b, B) < 4 && c.rng.chance([0.01, 0.03, 0.06][lvl]!) };
    }
    const b = s.p[i]!;
    if (think(m, s, [0.4, 0.24, 0.13][lvl]!)) {
      let best = -1e9;
      const px = B.x + B.vx * 0.5, pz = B.z + B.vz * 0.5;
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2, x = b.x + Math.sin(a) * 2.4, z = b.z + Math.cos(a) * 2.4;
        const v = Math.min(5, len(x - px, z - pz)) + Math.min(3, len(x - B.x, z - B.z)) - Math.max(0, len(x, z) - 6) * 2.4 + c.rng.float(0, 0.3 + err(lvl, 2.4));
        if (v > best) { best = v; m['a'] = a; }
      }
    }
    const d = dist(b, B);
    return d > 6 ? {} : { x: Math.sin(m['a']!), y: Math.cos(m['a']!), a: d < 2.6 && c.rng.chance([0.02, 0.07, 0.15][lvl]!) };
  },
  done: (s) => allOut(s), score: (s) => hunt(s),
});

// Hammermeister
export const HOLES: Array<[number, number]> = [];
for (let z = -1; z <= 1; z++) for (let x = -1; x <= 1; x++) HOLES.push([x * 3.1, z * 2.5]);
export const GOAL = 13;
export const hammer = def({
  id: 'hammer', name: 'Hammermeister', icon: '🔨', type: '1v3', time: 35, music: 'mini2',
  desc: `Ihr drei: Taucht auf und sammelt zusammen ${GOAL} Sterne – aber duckt euch vor dem Hammer!`,
  how: { stick: 'Unter der Erde das Loch wechseln', a: 'Auftauchen (gedrückt halten) und sammeln' },
  solo: { desc: 'Du allein: Hau drauf, bevor sie genug Sterne haben!', stick: 'Loch wählen', a: 'Zuschlagen' },
  init: () => ({ ...base([body(0, -5.4), ...[0, 4, 8].map((h) => body(HOLES[h]![0], HOLES[h]![1], -1.8))]), k: { holes: HOLES, goal: GOAL }, hole: [4, 0, 7, 5], mv: [0, 0, 0, 0], up: [0, 0, 0, 0], sum: 0, hit: 0 }),
  step(s, inp, dt) {
    const hop = (i: number, wait: number): void => {
      s.mv[i] = Math.max(0, s.mv[i]! - dt);
      const I = inp[i]!;
      if (len(I.x, I.y) < 0.45) { if (i === 0) s.mv[i] = 0; return; }
      if (s.mv[i]! > 0) return;
      const h = s.hole[i]!, x = h % 3, z = Math.floor(h / 3);
      const nx = Math.abs(I.x) > 0.4 ? clamp(x + Math.sign(I.x), 0, 2) : x, nz = Math.abs(I.y) > 0.4 ? clamp(z + Math.sign(I.y), 0, 2) : z;
      const n = nz * 3 + nx;
      if (n === h || (i > 0 && s.hole.some((o, j) => j > 0 && j !== i && o === n))) return;
      s.hole[i] = n; s.mv[i] = wait;
    };
    const S = s.p[0]!;
    if (S.act && (S.at -= dt) <= 0) S.act = '';
    S.cd = Math.max(0, S.cd - dt);
    if (s.hit > 0) {
      if ((s.hit -= dt) <= 0) {
        const [x, z] = HOLES[s.hole[0]!]!;
        s.fx.push(['hau', x, 0.2, z]);
        for (let i = 1; i < 4; i++) if (s.hole[i] === s.hole[0] && s.up[i]! > 0.3) { s.p[i]!.stun = 1.6; s.up[i] = 0; s.sum = Math.max(0, s.sum - 1.5); s.fx.push(['treffer', x, 1, z, i]); }
      }
    } else {
      hop(0, 0.16);
      if (inp[0]!.A && S.cd <= 0) { s.hit = 0.16; S.cd = 0.8; S.act = 'press'; S.at = 0.3; }
    }
    for (let i = 1; i < 4; i++) {
      const b = s.p[i]!;
      b.stun = Math.max(0, b.stun - dt);
      const want = inp[i]!.a && b.stun <= 0 && s.mv[i]! <= 0 ? 1 : 0;
      if (s.up[i]! < 0.05 && !want && b.stun <= 0) hop(i, 0.25);
      s.up[i] = clamp(s.up[i]! + (want ? dt / 0.16 : -dt / 0.11), 0, 1);
      const [x, z] = HOLES[s.hole[i]!]!;
      b.x += (x - b.x) * (1 - Math.exp(-dt * 14)); b.z += (z - b.z) * (1 - Math.exp(-dt * 14));
      b.y = -1.8 + 1.7 * s.up[i]!; b.face = 0;
      if (s.up[i] === 1) { const o = Math.floor(s.pts[i]!); s.pts[i]! += dt * 1.4; s.sum += dt * 1.4; if (Math.floor(s.pts[i]!) > o) s.fx.push(['coin', x, 1.6, z, i]); }
    }
  },
  bot(s, i, lvl, m, c) {
    const step = (from: number, to: number): { x: number; y: number } => ({ x: Math.sign((to % 3) - (from % 3)), y: Math.sign(Math.floor(to / 3) - Math.floor(from / 3)) });
    if (i === 0) {
      if (think(m, s, [0.46, 0.33, 0.2][lvl]!)) {
        const U = [1, 2, 3].filter((j) => s.up[j]! > 0.2);
        m['h'] = U.length ? s.hole[U.reduce((a, b) => { const v = (j: number): number => len(HOLES[s.hole[j]!]![0] - HOLES[s.hole[0]!]![0], HOLES[s.hole[j]!]![1] - HOLES[s.hole[0]!]![1]); return v(b) < v(a) ? b : a; })]! : -1;
      }
      if (m['h']! < 0) return {};
      return m['h'] === s.hole[0] ? { a: true } : step(s.hole[0]!, m['h']!);
    }
    // auftauchen, wenn der Hammer weit weg ist
    const d = len(HOLES[s.hole[i]!]![0] - HOLES[s.hole[0]!]![0], HOLES[s.hole[i]!]![1] - HOLES[s.hole[0]!]![1]);
    if (think(m, s, [0.4, 0.26, 0.16][lvl]!)) { m['u'] = d > 2.4 && c.rng.chance([0.6, 0.75, 0.85][lvl]!) ? 1 : 0; m['t'] = c.rng.int(9); }
    return m['u'] ? { a: true } : d < 3 ? step(s.hole[i]!, m['t']!) : {};
  },
  done: (s) => s.sum >= GOAL,
  score: (s) => (s.sum >= GOAL ? [0, 1, 1, 1] : [1, 0, 0, 0]),
});
