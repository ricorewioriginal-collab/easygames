import type { Box, Ent } from './lib';
import { alive, angDiff, base, body, bump, clamp, closest, dash, def, dist, elim, err, fall, jump, keepCircle, keepRect, kick, knock, lastOne, len, nid, ring, row, solid, think, toward, walk } from './lib';

// 9 ─ Schneeballschlacht
const COVER: Box[] = [[-4, -1.6, 1, 0.5], [4, 1.6, 1, 0.5], [0, 2.9, 0.5, 0.9], [0, -2.9, 0.5, 0.9], [-6.4, 2.4, 0.5, 0.5], [6.4, -2.4, 0.5, 0.5]];
export const schnee = def({
  id: 'schnee', name: 'Schneeballschlacht', icon: '☃️', type: 'ffa', time: 40, music: 'mini1', show: true,
  desc: 'Jeder Treffer zählt! Hinter den Schneemauern bist du sicher.',
  how: { stick: 'Laufen und zielen', a: 'Schneeball werfen' },
  init: () => ({ ...base([body(-7, -4), body(7, -4), body(-7, 4, 0, Math.PI), body(7, 4, 0, Math.PI)]), k: { cover: COVER }, ammo: [4, 4, 4, 4], safe: [0, 0, 0, 0] }),
  step(s, inp, dt) {
    s.p.forEach((b, i) => {
      walk(b, inp[i]!, dt, { speed: 5 });
      fall(b, 0, dt);
      solid(b, COVER);
      keepRect(b, 8.4, 5);
      s.safe[i] = Math.max(0, s.safe[i]! - dt);
      s.ammo[i] = Math.min(4, s.ammo[i]! + dt * 1.1);
      if (inp[i]!.A && b.stun <= 0 && b.cd <= 0 && s.ammo[i]! >= 1) {
        s.ammo[i]!--;
        b.cd = 0.28; b.act = 'throw'; b.at = 0.25;
        // sanfte Zielhilfe
        let f = b.face, best = 0.5;
        s.p.forEach((o, j) => { if (j === i || dist(o, b) > 11) return; const t = dist(o, b) / 15, a = Math.atan2(o.x + o.vx * t * 0.7 - b.x, o.z + o.vz * t * 0.7 - b.z), d = Math.abs(angDiff(a, b.face)); if (d < best) { best = d; f = a; } });
        b.face = f;
        s.e.push({ i: nid(), k: 'ball' + i, x: b.x + Math.sin(f) * 0.7, y: 1.1, z: b.z + Math.cos(f) * 0.7, r: f, s: 1 });
        s.fx.push(['wurf', b.x, 1, b.z, i]);
      }
    });
    bump(s.p, 0.5);
    s.e = s.e.filter((e) => {
      e.x += Math.sin(e.r!) * 15 * dt; e.z += Math.cos(e.r!) * 15 * dt; e.y -= dt * 0.8;
      if (Math.abs(e.x) > 9.4 || Math.abs(e.z) > 6 || e.y < 0) return false;
      if (solid({ x: e.x, z: e.z }, COVER, 0.2)) { s.fx.push(['schnee', e.x, e.y, e.z]); return false; }
      const by = +e.k.slice(4);
      const j = closest(s.p, e, (b, q) => q !== by && s.safe[q]! <= 0 && dist(b, e) < 0.75);
      if (j < 0) return true;
      const b = s.p[j]!;
      b.stun = 0.55; b.vx += Math.sin(e.r!) * 6; b.vz += Math.cos(e.r!) * 6; s.safe[j] = 1.5;
      s.pts[by]!++;
      s.fx.push(['treffer', b.x, 1.1, b.z, by]);
      return false;
    });
  },
  bot(s, i, lvl, m, c) {
    const b = s.p[i]!;
    const foe = s.p.filter((_, j) => j !== i && s.safe[j]! <= 0.4).sort((x, y) => dist(b, x) - dist(b, y))[0];
    if (think(m, s, [0.55, 0.32, 0.2][lvl]!)) {
      m['x'] = foe ? clamp(foe.x + c.rng.float(-3.5, 3.5), -8, 8) : c.rng.float(-7, 7);
      m['z'] = foe ? clamp(foe.z + c.rng.float(-3.5, 3.5), -4.6, 4.6) : c.rng.float(-4, 4);
      m['a'] = foe && dist(b, foe) < 8 && c.rng.chance([0.4, 0.6, 0.85][lvl]!) ? 1 : 0;
    }
    if (m['a'] && foe) { const g = toward(b, foe.x, foe.z); const ok = Math.abs(angDiff(Math.atan2(g.x, g.y), b.face)) < 0.35; if (ok) m['a'] = 0; return { ...g, a: ok }; }
    return toward(b, m['x']!, m['z']!);
  },
  score: (s) => s.pts,
});

// 10 ─ Heiße Frequenz: Bombe weitergeben
export const PILLAR: Box[] = [[-2.8, -1.8, 0.7, 0.7], [2.8, 1.8, 0.7, 0.7], [2.8, -1.8, 0.7, 0.7], [-2.8, 1.8, 0.7, 0.7]];
export const bombe = def({
  id: 'bombe', name: 'Heiße Frequenz', icon: '📻', type: 'ffa', time: 60, music: 'mini3',
  desc: 'Das Radio explodiert gleich! Berühr jemanden, um es loszuwerden.',
  how: { stick: 'Rennen', a: 'Sprint' },
  init: () => ({ ...base(ring(4, 4.6)), who: -1, fuse: 1.5, max: 1.5, lock: 0, k: { cover: PILLAR } }),
  step(s, inp, dt, c) {
    s.lock = Math.max(0, s.lock - dt);
    if ((s.fuse -= dt) <= 0) {
      if (s.who >= 0) {
        const b = s.p[s.who]!;
        s.fx.push(['bumm', b.x, 1, b.z]);
        kick(s, s.who);
        s.p.forEach((o) => { if (!o.out && dist(o, b) < 3) knock(o, b.x, b.z, 8, 0.6); });
      }
      const L = alive(s);
      if (L.length > 1) { s.who = c.rng.pick(L); s.fuse = s.max = c.rng.float(6.5, 10); s.lock = 0.6; s.fx.push(['item', s.p[s.who]!.x, 2, s.p[s.who]!.z, s.who]); }
    }
    s.p.forEach((b, i) => {
      if (b.out) return;
      walk(b, inp[i]!, dt, { speed: i === s.who ? 6.3 : 5.5 });
      if (inp[i]!.A && dash(b, 11, 0.18, 2)) s.fx.push(['dash', b.x, 0, b.z, i]);
      fall(b, 0, dt);
      solid(b, PILLAR);
      keepCircle(b, 7);
    });
    bump(s.p, 0.3, 0.6, (i, j) => {
      if (s.lock > 0 || (i !== s.who && j !== s.who)) return;
      s.who = i === s.who ? j : i;
      s.lock = 0.7;
      s.p[s.who]!.stun = 0.35;
      s.fx.push(['weiter', s.p[s.who]!.x, 1.8, s.p[s.who]!.z, s.who]);
    });
  },
  bot(s, i, lvl, m, c) {
    const b = s.p[i]!;
    const L = alive(s).filter((j) => j !== i).map((j) => s.p[j]!);
    if (i === s.who) {
      const f = L.reduce((x, y) => (dist(b, y) < dist(b, x) ? y : x), L[0]!);
      if (!f) return {};
      return { ...toward(b, f.x + f.vx * 0.2, f.z + f.vz * 0.2), a: dist(b, f) < 2.4 && c.rng.chance([0.02, 0.05, 0.12][lvl]!) };
    }
    const h = s.p[s.who];
    if (!h || h.out) return toward(b, 0, 0, 3);
    if (think(m, s, [0.5, 0.25, 0.12][lvl]!)) {
      let best = -1e9;
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2, x = b.x + Math.sin(a) * 2, z = b.z + Math.cos(a) * 2;
        let v = len(x - h.x, z - h.z) - Math.max(0, len(x, z) - 5) * 2 + c.rng.float(0, err(lvl, 2.5));
        if (PILLAR.some(([px, pz]) => len(px - x, pz - z) < 1.2)) v -= 2;
        if (v > best) { best = v; m['a'] = a; }
      }
    }
    const k = [0.8, 0.95, 1][lvl]!;
    return dist(b, h) > 5.5 ? {} : { x: Math.sin(m['a'] ?? 0) * k, y: Math.cos(m['a'] ?? 0) * k, a: dist(b, h) < 1.8 && c.rng.chance(0.04 * lvl) };
  },
  done: (s) => lastOne(s), score: (s) => elim(s),
});

// 11 ─ Angelteich
export const angel = def({
  id: 'angel', name: 'Angelteich', icon: '🎣', type: 'ffa', time: 42, music: 'menue', show: true,
  desc: 'Zieh erst, wenn der Schwimmer ganz untertaucht – kleine Zupfer sind Finten!',
  how: { stick: 'Hoch: weit auswerfen (dicke Fische). Runter: nah (viele kleine)', a: 'Anschlagen' },
  init: () => ({ ...base(row(4, 3.4, 3.4)), st: [0, 0, 0, 0], tm: [1, 1.2, 1.4, 1.6], far: [0, 0, 0, 0], dip: [0, 0, 0, 0], fish: [0, 0, 0, 0], nib: [0, 0, 0, 0] }),
  step(s, inp, dt, c) {
    // 0 warten, 1 Finte, 2 Biss, 3 eingeholt/Pause
    s.p.forEach((b, i) => {
      if (b.act && (b.at -= dt) <= 0) b.act = '';
      const I = inp[i]!;
      if (Math.abs(I.y) > 0.5 && (s.st[i] === 0 || s.st[i] === 3)) { const f = I.y < 0 ? 1 : 0; if (f !== s.far[i]) { s.far[i] = f; s.st[i] = 0; s.tm[i] = c.rng.float(1, 2.5) + f; s.fx.push(['wurf', b.x, 1, b.z, i]); } }
      s.tm[i]! -= dt;
      s.dip[i] = s.st[i] === 2 ? 1 : s.st[i] === 1 ? 0.35 : 0;
      if (I.A && s.st[i] !== 3) {
        if (s.st[i] === 2) {
          s.pts[i]! += s.fish[i]!;
          s.fx.push([s.fish[i]! >= 4 ? 'gem' : 'fang', b.x, 1.8, b.z, i]);
          b.act = 'cheer'; b.at = 0.9;
          s.st[i] = 3; s.tm[i] = 0.9;
        } else { s.fx.push(['falsch', b.x, 1.8, b.z, i]); s.st[i] = 3; s.tm[i] = 1.5; s.fish[i] = 0; b.act = 'press'; b.at = 0.3; }
        return;
      }
      if (s.tm[i]! > 0) return;
      const far = s.far[i]!;
      if (s.st[i] === 3 || s.st[i] === 1) { s.st[i] = 0; s.tm[i] = far ? c.rng.float(1.2, 3.6) : c.rng.float(0.7, 2.2); s.fish[i] = 0; }
      else if (s.st[i] === 2) { s.st[i] = 3; s.tm[i] = 0.8; s.fish[i] = 0; s.fx.push(['platsch', b.x, 0, b.z - 4, i]); }
      else if (c.rng.chance(0.42)) { s.st[i] = 1; s.tm[i] = 0.35; s.fx.push(['zupf', b.x, 0, b.z - 4, i]); }
      else { s.st[i] = 2; s.fish[i] = far ? c.rng.range(3, 5) : c.rng.range(1, 2); s.tm[i] = far ? 0.55 : 0.75; s.fx.push(['biss', b.x, 0, b.z - 4, i]); }
    });
  },
  bot(s, i, lvl, m, c) {
    if (think(m, s, 8)) m['f'] = c.rng.chance([0.3, 0.5, 0.7][lvl]!) ? -1 : 1;
    if (s.st[i] !== 2) { m['w'] = c.rng.float([0.35, 0.26, 0.2][lvl]!, [0.95, 0.7, 0.45][lvl]!); return { y: m['f']!, a: s.st[i] === 1 && c.rng.chance([0.012, 0.005, 0.001][lvl]!) }; }
    m['w'] = (m['w'] ?? 0.4) - 1 / 60;
    return { a: m['w'] <= 0 };
  },
  score: (s) => s.pts,
});

// 12 ─ Zählmeister
export const CRITTER = ['frog', 'slime', 'crab', 'mushroom'];
export const CRITTER_NAME = ['Frösche', 'Schleime', 'Krabben', 'Pilze'];
export const zaehl = def({
  id: 'zaehl', name: 'Zählmeister', icon: '🔢', type: 'ffa', time: 26, music: 'mini2',
  desc: 'Wie viele waren es? Zähl nur die gesuchte Sorte und stell danach deine Zahl ein.',
  how: { stick: 'Hoch und runter: Zahl ändern', a: 'Fertig' },
  init: (c) => {
    const what = c.rng.int(4), n = c.rng.range(7, 14), all: Array<[number, number, number, number]> = [];
    for (let i = 0; i < n; i++) all.push([what, 0, 0, 0]);
    for (let i = 0; i < c.rng.range(9, 14); i++) all.push([(what + c.rng.range(1, 3)) % 4, 0, 0, 0]);
    const q = c.rng.shuffle(all).map(([k], i): [number, number, number, number] => [k, 0.6 + (i / all.length) * 11.5, c.rng.float(-4.6, 1.2), c.rng.chance(0.5) ? 1 : -1]);
    return { ...base(row(4, 3.4, 4.6)), what, n, val: [5, 5, 5, 5], ok: [0, 0, 0, 0], rep: [0, 0, 0, 0], q, open: false };
  },
  step(s, inp, dt) {
    s.open = s.t > 17;
    while (s.q.length && s.q[0]![1] <= s.t) { const [k, , z, d] = s.q.shift()!; s.e.push({ i: nid(), k: CRITTER[k]!, x: -10.5 * d, y: 0, z, r: (d * Math.PI) / 2, s: 1 }); }
    s.e = s.e.filter((e) => { const d = Math.sign(e.r!); e.x += d * dt * 5.4; e.y = Math.abs(Math.sin(s.t * 9 + e.i)) * 0.5; return Math.abs(e.x) < 10.6; });
    if (!s.open) return;
    s.p.forEach((b, i) => {
      if (s.ok[i]) return;
      s.rep[i] = Math.max(0, s.rep[i]! - dt);
      const y = inp[i]!.y;
      if (Math.abs(y) < 0.4) s.rep[i] = 0;
      else if (s.rep[i] === 0) { s.val[i] = clamp(s.val[i]! + (y < 0 ? 1 : -1), 0, 30); s.rep[i] = 0.2; s.fx.push(['tick', b.x, 2, b.z, i]); }
      if (inp[i]!.A) { s.ok[i] = s.t; b.act = 'press'; b.at = 0.4; s.fx.push(['ok', b.x, 2, b.z, i]); }
    });
  },
  bot(s, i, lvl, m, c) {
    if (!s.open) return {};
    m['g'] ??= s.n + Math.round(c.rng.gaussian() * [2.2, 1.2, 0.5][lvl]!);
    m['w'] ??= s.t + c.rng.float(0.5, 1.5);
    if (s.t < m['w']) return {};
    const d = m['g'] - s.val[i]!;
    return d ? { y: d > 0 ? -1 : 1 } : { a: s.t > m['w'] + 1.5 };
  },
  done: (s) => s.open && s.ok.every((x) => x > 0),
  score: (s) => s.val.map((v, i) => -Math.abs(v - s.n) * 100 - (s.ok[i] || 26) * 0.1),
});

// 13 ─ Stapelturm
export const turm = def({
  id: 'turm', name: 'Stapelturm', icon: '🏗️', type: 'ffa', time: 32, music: 'mini3', show: true,
  desc: 'Lass den Block im richtigen Moment fallen. Was übersteht, bricht ab!',
  how: { a: 'Fallen lassen' },
  init: () => ({ ...base(row(4, 4.4, 2.6)), tw: [0, 1, 2, 3].map(() => [[0, 2.2]] as Array<[number, number]>), off: [0, 0, 0, 0], ph: [0, 1, 2, 3], wait: [0.5, 0.5, 0.5, 0.5] }),
  step(s, inp, dt) {
    s.p.forEach((b, i) => {
      if (b.act && (b.at -= dt) <= 0) b.act = '';
      const T = s.tw[i]!, top = T[T.length - 1]!, h = T.length;
      s.ph[i]! += dt * (1.9 + h * 0.09);
      s.off[i] = Math.sin(s.ph[i]!) * 1.9;
      s.wait[i] = Math.max(0, s.wait[i]! - dt);
      if (!inp[i]!.A || s.wait[i]! > 0) return;
      const d = s.off[i]! - top[0], w = top[1] - Math.abs(d);
      b.act = 'press'; b.at = 0.25;
      if (w <= 0.12) { s.wait[i] = 1; s.fx.push(['falsch', b.x, h * 0.5 + 0.5, 0, i]); if (h > 2) T.pop(); }
      else if (Math.abs(d) < 0.13) { T.push([top[0], Math.min(2.2, top[1] + 0.12)]); s.wait[i] = 0.22; s.fx.push(['perfekt', b.x, h * 0.5 + 0.5, 0, i]); }
      else { T.push([top[0] + d / 2, w]); s.wait[i] = 0.25; s.fx.push(['klotz', b.x, h * 0.5 + 0.5, 0, i]); }
      s.pts[i] = T.length - 1;
    });
  },
  bot(s, i, lvl, m, c) {
    const T = s.tw[i]!, top = T[T.length - 1]!;
    if (s.wait[i]! > 0) { m['e'] = c.rng.gaussian() * [0.42, 0.24, 0.12][lvl]!; m['w'] = c.rng.float(0, [0.5, 0.25, 0.08][lvl]!); return {}; }
    m['w'] = (m['w'] ?? 0) - 1 / 60;
    return { a: m['w'] <= 0 && Math.abs(s.off[i]! - top[0] - (m['e'] ?? 0)) < 0.07 };
  },
  score: (s) => s.tw.map((T) => T.length + T[T.length - 1]![1] * 0.01),
});

// 14 ─ Limo-Alarm: Klettern vor der steigenden Limonade
export const limo = def({
  id: 'limo', name: 'Limo-Alarm', icon: '🥤', type: 'ffa', time: 45, music: 'mini1',
  desc: 'Die Limonade steigt! Hüpf von Plattform zu Plattform nach oben.',
  how: { stick: 'Links und rechts', a: 'Springen' },
  init: (c) => {
    // Plattform: x, y, halbe Breite, Bewegung, Feder
    const pl: Array<[number, number, number, number, number]> = [[0, 0, 7.5, 0, 0]];
    let last = 0;
    for (let r = 1; r < 70; r++) {
      const n = r % 5 === 0 ? 1 : 2, x0 = clamp(last + c.rng.float(-3.2, 3.2), -5, 5);
      last = x0;
      pl.push([x0, r * 1.45, c.rng.float(1, 1.5) - Math.min(0.35, r * 0.008), r > 8 && c.rng.chance(0.25) ? c.rng.float(0.8, 1.6) : 0, r > 4 && c.rng.chance(0.12) ? 1 : 0]);
      if (n === 2) pl.push([x0 > 0 ? x0 - c.rng.float(4, 6) : x0 + c.rng.float(4, 6), r * 1.45, 1.1, 0, 0]);
    }
    return { ...base(row(4, 2.2, 0)), k: { pl }, soda: -4, off: 0, fin: 0 };
  },
  step(s, inp, dt) {
    s.soda += dt * (s.t < 2 ? 0 : 0.95 + s.t * 0.036);
    const top = Math.max(...s.p.map((b) => (b.out ? -9 : b.y)));
    if (s.soda < top - 9) s.soda = top - 9;
    s.p.forEach((b, i) => {
      if (b.out) return;
      const I = { ...inp[i]!, y: 0 };
      walk(b, I, dt, { speed: 5.8 });
      b.z = 0; b.vz = 0;
      if (inp[i]!.A && jump(b, 9.4)) s.fx.push(['hopp', b.x, b.y, 0, i]);
      let floor: number | null = null, spring = false;
      for (const [x, y, w, mv, f] of s.k.pl) if (y <= b.y + 0.34 && y > b.y - 2 && Math.abs(b.x - x - Math.sin(s.t * 1.4 + y) * mv) < w + 0.25 && (floor === null || y > floor)) { floor = y; spring = f > 0; }
      if (fall(b, floor, dt) && spring) { b.vy = 14.5; b.on = false; s.fx.push(['feder', b.x, b.y, 0, i]); }
      b.x = clamp(b.x, -7, 7);
      s.pts[i] = Math.max(s.pts[i]!, Math.round(b.y * 10) / 10);
      if (b.y < s.soda - 0.4) kick(s, i, 'platsch');
    });
    bump(s.p, 0.3, 0.4);
    for (const b of s.p) b.z = 0;
  },
  bot(s, i, lvl, m, c) {
    const b = s.p[i]!;
    const at = (q: number[]): number => q[0]! + Math.sin(s.t * 1.4 + q[1]!) * q[3]!;
    if (b.on && think(m, s, [0.35, 0.2, 0.08][lvl]!)) {
      let best = 1e9;
      m['y'] = -1;
      s.k.pl.forEach((q, j) => { if (q[1]! < b.y + 0.5 || q[1]! > b.y + 1.7) return; const d = Math.abs(at(q) - b.x) - q[2]!; if (d < best) { best = d; m['y'] = j; } });
      m['e'] = c.rng.float(-1, 1) * err(lvl, 1);
      m['slow'] = c.rng.chance([0.35, 0.15, 0.03][lvl]!) ? 1 : 0;
    }
    const q = s.k.pl[m['y'] ?? -1];
    if (!q) return {};
    const dx = at(q) + m['e']! * 0.5 - b.x;
    return { x: Math.abs(dx) < 0.2 ? 0 : clamp(dx * 2, -1, 1), a: b.on && Math.abs(dx) < q[2]! + 1.6 && !m['slow'] };
  },
  done: (s) => lastOne(s), score: (s) => s.p.map((b, i) => (b.out ? b.out : 100 + s.pts[i]!)),
});

// 15 ─ Tanzfläche: Rhythmus
export const BEAT = 0.5;
export const tanz = def({
  id: 'tanz', name: 'Tanzfläche', icon: '🕺', type: 'ffa', time: 34, music: '', show: true,
  desc: 'Drück die Richtung genau dann, wenn der Pfeil im Ring ankommt!',
  how: { stick: 'Pfeilrichtung im Takt' },
  init: (c) => {
    const notes: Array<[number, number]> = [];
    let prev = -1;
    for (let t = 6; t < 62; t++) {
      const every = t < 22 ? 2 : 1;
      if (t % every === 0 && !(t % 8 === 7)) { let d = c.rng.int(4); if (d === prev && c.rng.chance(0.6)) d = (d + 1) % 4; prev = d; notes.push([t * BEAT, d]); }
      if (t > 40 && t % 4 === 1) notes.push([(t + 0.5) * BEAT, prev]);
    }
    return { ...base(row(4, 3.2, 1.5, 0)), k: { notes }, i: [0, 0, 0, 0], old: [-1, -1, -1, -1], combo: [0, 0, 0, 0], beat: 0 };
  },
  step(s, inp, dt) {
    const bt = Math.floor(s.t / BEAT);
    if (bt !== s.beat) { s.beat = bt; s.fx.push(['takt', 0, 0, 0, bt]); }
    s.p.forEach((b, i) => {
      if (b.act && (b.at -= dt) <= 0) b.act = '';
      const { x, y } = inp[i]!;
      const d = len(x, y) < 0.55 ? -1 : Math.abs(x) > Math.abs(y) ? (x > 0 ? 1 : 3) : y > 0 ? 2 : 0;
      const press = d >= 0 && d !== s.old[i];
      s.old[i] = d;
      const n = s.k.notes[s.i[i]!];
      if (!n) return;
      if (s.t > n[0] + 0.24) { s.i[i]!++; s.combo[i] = 0; s.fx.push(['daneben', b.x, 2, b.z, i]); return; }
      if (!press || n[0] - s.t > 0.3) return;
      const e = Math.abs(n[0] - s.t);
      s.i[i]!++;
      if (d === n[1] && e < 0.24) {
        const q = e < 0.1 ? 3 : e < 0.17 ? 2 : 1;
        s.combo[i]!++;
        s.pts[i]! += q + (s.combo[i]! >= 8 ? 1 : 0);
        b.act = 'cheer'; b.at = 0.3;
        s.fx.push([q === 3 ? 'perfekt' : 'gut', b.x, 2, b.z, i]);
      } else { s.combo[i] = 0; s.fx.push(['daneben', b.x, 2, b.z, i]); }
    });
  },
  bot(s, i, lvl, m, c) {
    const n = s.k.notes[s.i[i]!];
    if (!n) return {};
    if (m['n'] !== s.i[i]) { m['n'] = s.i[i]!; m['e'] = c.rng.gaussian() * [0.16, 0.1, 0.055][lvl]!; m['d'] = c.rng.chance([0.15, 0.06, 0.02][lvl]!) ? (n[1] + 1) % 4 : n[1]; m['up'] = s.t + 0.07; }
    if (s.t < m['up']! || s.t < n[0] + m['e']!) return {};
    const d = m['d']!;
    return { x: d === 1 ? 1 : d === 3 ? -1 : 0, y: d === 2 ? 1 : d === 0 ? -1 : 0 };
  },
  score: (s) => s.pts,
});

// 16 ─ Farbinsel
export const insel = def({
  id: 'insel', name: 'Farbinsel', icon: '🏝️', type: 'ffa', time: 55, music: 'mini3',
  desc: 'Eine Farbe wird gerufen – alle anderen Inseln versinken. Lauf!',
  how: { stick: 'Rennen', a: 'Springen und schubsen' },
  init: (c) => ({ ...base(ring(4, 1.6)), col: c.rng.shuffle([0, 1, 2, 3, 0, 1, 2, 3, 0]), call: -1, tm: 2, sink: 0, n: 0, k: { size: 2.9 } }),
  step(s, inp, dt, c) {
    // call −1: umsehen, sink > 0: abgesunken
    if ((s.tm -= dt) <= 0) {
      if (s.call < 0) { s.call = c.rng.pick(s.col); s.n++; s.tm = Math.max(1.15, 3.1 - s.n * 0.24); s.fx.push(['ruf', 0, 2, 0, s.call]); }
      else if (!s.sink) { s.sink = 1; s.tm = 1.5; s.fx.push(['platsch', 0, 0, 0]); }
      else {
        s.sink = 0; s.call = -1; s.tm = Math.max(0.5, 1.3 - s.n * 0.1);
        // später nur noch wenige Inseln je Farbe
        s.col = s.n < 4 ? c.rng.shuffle([0, 1, 2, 3, 0, 1, 2, 3, c.rng.int(4)]) : c.rng.shuffle([0, 1, 2, 3, 0, 1, 2, 3, 3]).map((x) => x);
      }
    }
    s.p.forEach((b, i) => {
      if (b.out) return;
      walk(b, inp[i]!, dt, { speed: 5.4 });
      if (inp[i]!.A && jump(b)) s.fx.push(['hopp', b.x, b.y, b.z, i]);
      const gx = Math.round(b.x / 2.9), gz = Math.round(b.z / 2.9);
      const inside = Math.abs(gx) <= 1 && Math.abs(gz) <= 1 && Math.abs(b.x - gx * 2.9) < 1.5 && Math.abs(b.z - gz * 2.9) < 1.5;
      const ok = inside && b.y > -0.4 && (!s.sink || s.col[(gz + 1) * 3 + gx + 1] === s.call);
      fall(b, ok ? 0 : null, dt);
      if (b.y < -2.5) kick(s, i, 'platsch');
    });
    bump(s.p, 1, 0.55, (i, j, v) => { if (v > 4) s.fx.push(['rums', (s.p[i]!.x + s.p[j]!.x) / 2, 0.8, (s.p[i]!.z + s.p[j]!.z) / 2, 1]); });
  },
  bot(s, i, lvl, m, c) {
    const b = s.p[i]!;
    if (s.call < 0) { m['r'] = -1; return toward(b, 0, 0, 1.2); }
    if (m['r'] === -1 || m['r'] === undefined) {
      m['r'] = s.t + c.rng.float([0.45, 0.3, 0.18][lvl]!, [1.2, 0.75, 0.4][lvl]!);
      let best = 1e9;
      const want = c.rng.chance([0.12, 0.05, 0.01][lvl]!) ? (s.call + 1) % 4 : s.call;
      s.col.forEach((k, j) => { const x = ((j % 3) - 1) * 2.9, z = (Math.floor(j / 3) - 1) * 2.9, d = len(b.x - x, b.z - z) + c.rng.float(0, 1.5); if (k === want && d < best) { best = d; m['x'] = x + c.rng.float(-0.6, 0.6); m['z'] = z + c.rng.float(-0.6, 0.6); } });
    }
    return s.t < m['r'] ? {} : toward(b, m['x']!, m['z']!);
  },
  done: (s) => lastOne(s), score: (s) => elim(s),
});

export type { Ent };
