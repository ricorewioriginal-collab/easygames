import { alive, base, body, bump, clamp, closest, dash, def, dist, elim, err, fall, jump, keepCircle, keepRect, kick, knock, lastOne, len, nid, ring, row, think, toward, walk, angDiff, RAD } from './lib';

// 1 ─ Rempelring: Sumo auf schmelzender Eisscholle
export const rempel = def({
  id: 'rempel', name: 'Rempelring', icon: '🧊', type: 'ffa', time: 45, music: 'mini1',
  desc: 'Schubs die anderen von der schmelzenden Eisscholle!',
  how: { stick: 'Rutschen', a: 'Rempeln' },
  init: () => ({ ...base(ring(4, 4)), R: 7 }),
  step(s, inp, dt, c) {
    s.R = 7 - 4.2 * clamp(s.t / c.T, 0, 1);
    s.p.forEach((b, i) => {
      if (b.out) return;
      walk(b, inp[i]!, dt, { ice: 0.22, speed: 6.4 });
      if (inp[i]!.A && b.on && dash(b, 10.5, 0.24, 1.1)) s.fx.push(['dash', b.x, b.y, b.z, i]);
      fall(b, len(b.x, b.z) < s.R + 0.15 && b.y > -0.4 ? 0 : null, dt);
      if (b.y < -3) kick(s, i, 'platsch');
    });
    bump(s.p, 1.15, 0.6, (i, j, v) => {
      if (v < 2.5) return;
      const a = s.p[i]!, b = s.p[j]!;
      s.fx.push(['rums', (a.x + b.x) / 2, 0.8, (a.z + b.z) / 2, v > 7 ? 2 : 1]);
      if (a.act === 'dash') { b.stun = 0.25; a.act = ''; a.vx *= 0.3; a.vz *= 0.3; }
      if (b.act === 'dash') { a.stun = 0.25; b.act = ''; b.vx *= 0.3; b.vz *= 0.3; }
    });
  },
  bot(s, i, lvl, m, c) {
    const b = s.p[i]!, d = len(b.x, b.z);
    const vout = (b.vx * b.x + b.vz * b.z) / (d || 1);
    if (d + Math.max(0, vout) * 0.5 > s.R * (0.64 + err(lvl, 0.2))) return { ...toward(b, 0, 0), a: false };
    const foes = alive(s).filter((j) => j !== i).map((j) => s.p[j]!);
    if (!foes.length) return {};
    const f = foes.reduce((x, y) => (dist(b, y) - len(y.x, y.z) * 0.3 < dist(b, x) - len(x.x, x.z) * 0.3 ? y : x));
    const l = len(f.x, f.z) || 1;
    // von innen nach außen drücken
    const g = toward(b, f.x - (f.x / l) * 0.8, f.z - (f.z / l) * 0.8);
    const hit = dist(b, f) < 2.6 && (lvl < 1 || d < s.R * 0.62) && Math.abs(angDiff(Math.atan2(f.x - b.x, f.z - b.z), b.face)) < 0.4;
    if (think(m, s, 0.2)) m['a'] = hit && c.rng.chance([0.25, 0.5, 0.85][lvl]!) ? 1 : 0;
    return { ...g, a: !!m['a'] && (lvl < 1 || d + 1.4 < s.R || len(b.x + Math.sin(b.face), b.z + Math.cos(b.face)) < d) };
  },
  done: (s) => lastOne(s), score: (s) => elim(s),
});

// 2 ─ Glimmerregen
export const gold = def({
  id: 'gold', name: 'Glimmerregen', icon: '💰', type: 'ffa', time: 35, music: 'mini2', show: true,
  desc: 'Sammle die meisten Glimmer – aber Finger weg von den Bomben!',
  how: { stick: 'Laufen', a: 'Springen' },
  init: () => ({ ...base(ring(4, 3)), next: 0.5, nb: 4 }),
  step(s, inp, dt, c) {
    const late = s.t > c.T * 0.65;
    if ((s.next -= dt) <= 0) {
      s.next = late ? 0.22 : 0.42;
      s.e.push({ i: nid(), k: c.rng.chance(0.1) ? 'gem' : 'coin', x: c.rng.float(-7.4, 7.4), y: 10, z: c.rng.float(-4.4, 4.4), r: 0 });
    }
    if ((s.nb -= dt) <= 0) {
      s.nb = late ? 1.1 : 2.2;
      s.e.push({ i: nid(), k: 'bomb', x: c.rng.float(-7, 7), y: 10, z: c.rng.float(-4, 4), r: 1.5 });
    }
    s.p.forEach((b, i) => {
      walk(b, inp[i]!, dt);
      if (inp[i]!.A && jump(b)) s.fx.push(['hopp', b.x, b.y, b.z, i]);
      fall(b, 0, dt);
      keepRect(b, 7.8, 4.8);
    });
    bump(s.p, 0.6);
    s.e = s.e.filter((e) => {
      if (e.y > 0.35) e.y = Math.max(0.35, e.y - dt * (e.k === 'bomb' ? 7 : 6));
      else if (e.k === 'bomb') {
        if ((e.r! -= dt) <= 0) {
          s.fx.push(['bumm', e.x, 0.4, e.z]);
          s.p.forEach((b, i) => {
            if (dist(b, e) > 2.2 || b.y > 2.4) return;
            knock(b, e.x, e.z, 9, 1.1);
            const lost = Math.min(4, s.pts[i]!);
            s.pts[i]! -= lost;
            for (let k = 0; k < lost; k++) s.e.push({ i: nid(), k: 'coin', x: clamp(b.x + c.rng.float(-2, 2), -7.4, 7.4), y: 2.5, z: clamp(b.z + c.rng.float(-2, 2), -4.4, 4.4), r: 0 });
          });
          return false;
        }
      } else if ((e.r! += dt) > 7) return false;
      if (e.k === 'bomb') return true;
      const w = closest(s.p, e, (b) => b.stun <= 0 && dist(b, e) < 0.95 && Math.abs(b.y + 0.7 - e.y) < 1.1);
      if (w < 0) return true;
      s.pts[w]! += e.k === 'gem' ? 5 : 1;
      s.fx.push([e.k === 'gem' ? 'gem' : 'coin', e.x, e.y, e.z, w]);
      return false;
    });
  },
  bot(s, i, lvl, m, c) {
    const b = s.p[i]!;
    const bomb = s.e.find((e) => e.k === 'bomb' && dist(b, e) < 2.7 && (e.y > 0.4 || e.r! < 1.3));
    if (bomb && lvl > 0) return toward(b, b.x * 2 - bomb.x, b.z * 2 - bomb.z);
    if (think(m, s, [0.6, 0.35, 0.15][lvl]!)) {
      let best = 1e9;
      m['x'] = b.x; m['z'] = b.z;
      for (const e of s.e) {
        if (e.k === 'bomb') continue;
        const d = dist(b, e) + e.y * 0.5 - (e.k === 'gem' ? 3 : 0) + c.rng.float(0, err(lvl, 4));
        if (d < best) { best = d; m['x'] = e.x; m['z'] = e.z; }
      }
    }
    return toward(b, m['x']!, m['z']!);
  },
  score: (s) => s.pts,
});

// 3 ─ Bodenlos: Waben brechen weg
const hexes = (r: number): Array<[number, number]> => {
  const out: Array<[number, number]> = [];
  for (let q = -r; q <= r; q++) for (let k = Math.max(-r, -q - r); k <= Math.min(r, -q + r); k++) out.push([(q + k / 2) * 1.75, k * 1.52]);
  return out;
};
const HEX = hexes(4);
const FLOORS = [0, -4.5, -9];
export const boden = def({
  id: 'boden', name: 'Bodenlos', icon: '🍯', type: 'ffa', time: 60, music: 'mini3',
  desc: 'Jede Wabe bricht, sobald du sie berührst. Wer bleibt am längsten oben?',
  how: { stick: 'Laufen', a: 'Springen' },
  init: () => ({ ...base(ring(4, 4.5)), k: { hex: HEX, floors: FLOORS }, h: HEX.concat(HEX, HEX).map(() => 0) }),
  step(s, inp, dt) {
    for (let j = 0; j < s.h.length; j++) if (s.h[j]! > 0 && s.h[j]! < 1) { s.h[j] = Math.min(1, s.h[j]! + dt / 0.75); if (s.h[j] === 1) s.fx.push(['knack', HEX[j % HEX.length]![0], FLOORS[Math.floor(j / HEX.length)]!, HEX[j % HEX.length]![1]]); }
    s.p.forEach((b, i) => {
      if (b.out) return;
      walk(b, inp[i]!, dt, { speed: 5.4 });
      if (inp[i]!.A && jump(b)) s.fx.push(['hopp', b.x, b.y, b.z, i]);
      let floor: number | null = null;
      for (let f = 0; f < 3; f++) {
        if (b.y < FLOORS[f]! - 0.35) continue;
        let near = -1, nd = 1.15;
        HEX.forEach(([x, z], j) => { const d = len(b.x - x, b.z - z); if (d < nd && s.h[f * HEX.length + j]! < 1) { nd = d; near = j; } });
        if (near >= 0) {
          floor = FLOORS[f]!;
          if (b.on && s.t > 1 && !s.h[f * HEX.length + near]) s.h[f * HEX.length + near] = 0.02;
          break;
        }
      }
      fall(b, floor, dt);
      if (b.y < -13.5) kick(s, i);
    });
    bump(s.p, 0.5);
  },
  bot(s, i, lvl, m, c) {
    const b = s.p[i]!, f = b.y > -3 ? 0 : b.y > -7.5 ? 1 : 2;
    const hx = m['x'] ?? 0, hz = m['z'] ?? 0, there = len(b.x - hx, b.z - hz) < 0.45;
    const mine = HEX.findIndex(([x, z]) => len(b.x - x, b.z - z) < 1);
    // erst weiterlaufen, wenn die Wabe schon knackt
    if (there && mine >= 0 && s.h[f * HEX.length + mine]! < [0.05, 0.3, 0.5][lvl]!) return {};
    if (there || think(m, s, 0.7)) {
      m['th'] = s.t + 0.7;
      let best = -1e9;
      HEX.forEach(([x, z], j) => {
        const d = len(b.x - x, b.z - z);
        if (d > 2.4 || d < 0.9 || s.h[f * HEX.length + j]! > 0) return;
        let free = 0;
        HEX.forEach(([X, Z], q) => { if (len(X - x, Z - z) < 3.7 && !s.h[f * HEX.length + q]) free++; });
        const v = free * 0.45 - d * 1.6 + c.rng.float(0, err(lvl, 5));
        if (v > best) { best = v; m['x'] = x; m['z'] = z; }
      });
      m['j'] = 0;
      if (best < -1e8) {
        // keine Nachbarwabe mehr: weiter springen
        HEX.forEach(([x, z], j) => { const d = len(b.x - x, b.z - z); if (d > 1 && d < 4.4 && !s.h[f * HEX.length + j] && -d > best) { best = -d; m['x'] = x; m['z'] = z; m['j'] = 1; } });
      }
    }
    return { ...toward(b, m['x'] ?? 0, m['z'] ?? 0), a: !!m['j'] };
  },
  done: (s) => lastOne(s), score: (s) => elim(s),
});

// 4 ─ Walzenlauf: springen und ducken
export const walze = def({
  id: 'walze', name: 'Walzenlauf', icon: '🌀', type: 'ffa', time: 50, music: 'mini1',
  desc: 'Spring über den unteren Balken, duck dich unter dem oberen weg!',
  how: { stick: 'Laufen', a: 'Springen', b: 'Ducken' },
  init: () => ({ ...base(ring(4, 3.6)), a: [Math.PI, Math.PI / 2], w: [1.1, 1.1], flip: 9 }),
  step(s, inp, dt, c) {
    const ramp = 1 + s.t * 0.035;
    if ((s.flip -= dt) <= 0) { s.flip = c.rng.float(6, 10); s.w[0] = -Math.sign(s.w[0]!) ; s.fx.push(['dreh', 0, 1, 0]); }
    s.w[0] = Math.sign(s.w[0]!) * 1.35 * ramp;
    s.w[1] = s.w[0];
    const old = s.a.slice();
    s.a[0]! += s.w[0] * dt;
    s.a[1]! += s.w[1]! * dt;
    s.p.forEach((b, i) => {
      if (b.out) { fall(b, null, dt); b.x += b.vx * dt; b.z += b.vz * dt; return; }
      const duck = inp[i]!.b && b.on;
      walk(b, duck ? { ...inp[i]!, x: 0, y: 0 } : inp[i]!, dt, { speed: 4.2 });
      if (duck) { b.act = 'duck'; b.at = 0.12; }
      else if (inp[i]!.A && jump(b, 8)) s.fx.push(['hopp', b.x, b.y, b.z, i]);
      fall(b, 0, dt);
      keepCircle(b, 5.4);
      const d = len(b.x, b.z);
      if (d < 1.5) { b.x *= 1.5 / (d || 1); b.z *= 1.5 / (d || 1); }
      const A = Math.atan2(b.x, b.z);
      for (let k = 0; k < 2; k++) {
        if (k === 1 && s.t < 7) continue;
        for (const o of [0, Math.PI]) {
          if (k === 1 && o) continue;
          const d0 = angDiff(A, old[k]! + o), d1 = angDiff(A, s.a[k]! + o);
          if (Math.abs(d0) > 1 || Math.abs(d1) > 1 || Math.sign(d0) === Math.sign(d1)) continue;
          const safe = k === 0 ? b.y > 0.45 : b.act === 'duck';
          if (safe) { s.pts[i]!++; continue; }
          s.fx.push(['rums', b.x, 1, b.z, 2]);
          kick(s, i);
          const t = Math.sign(s.w[k]!);
          b.vx = Math.cos(A) * t * 9 + Math.sin(A) * 5; b.vz = -Math.sin(A) * t * 9 + Math.cos(A) * 5; b.vy = 9; b.on = false;
        }
      }
    });
    bump(s.p, 0.3);
  },
  bot(s, i, lvl, m, c) {
    const b = s.p[i]!, A = Math.atan2(b.x, b.z);
    const ttc = (k: number, o: number): number => { const w = s.w[k]!; if (!w) return 9; let d = angDiff(A, s.a[k]! + o) * Math.sign(w); if (d < -0.05) d += Math.PI * 2; return d / Math.abs(w); };
    const low = Math.min(ttc(0, 0), ttc(0, Math.PI)), high = s.t < 6.5 ? 9 : ttc(1, 0);
    // je Durchgang würfeln, wie gut der Absprung sitzt
    if (low > 0.6 && low < 0.9) m['q'] = c.rng.chance([0.13, 0.06, 0.02][lvl]!) ? c.rng.float(-0.3, 0.02) : 0.28 + c.rng.float(-0.05, 0.05);
    if (high > 0.6 && high < 0.9) m['h'] = c.rng.chance([0.13, 0.06, 0.02][lvl]!) ? 0 : 1;
    const g = toward(b, Math.sin(A) * 4, Math.cos(A) * 4, 0.5);
    return { ...g, a: low < (m['q'] ?? 0.28) && b.on, b: !!(m['h'] ?? 1) && high < 0.22 };
  },
  done: (s) => lastOne(s), score: (s) => elim(s),
});

// 5 ─ Farbklecks
const FW = 16, FH = 10;
export const farbe = def({
  id: 'farbe', name: 'Farbklecks', icon: '🎨', type: 'ffa', time: 35, music: 'mini2', show: true,
  desc: 'Färb so viele Felder wie möglich in deiner Farbe. Rollen und Farbbomben helfen!',
  how: { stick: 'Laufen', a: 'Sprint' },
  init: () => ({ ...base([body(-6.5, -3.8), body(6.5, -3.8), body(-6.5, 3.8), body(6.5, 3.8)]), c: Array.from({ length: FW * FH }, () => 0), big: [0, 0, 0, 0], next: 4, k: { w: FW, h: FH } }),
  step(s, inp, dt, c) {
    if ((s.next -= dt) <= 0) { s.next = 4.5; s.e.push({ i: nid(), k: c.rng.chance(0.5) ? 'roller' : 'paint', x: c.rng.float(-6, 6), y: 0.5, z: c.rng.float(-3.5, 3.5) }); }
    const paint = (x: number, z: number, r: number, i: number): void => {
      for (let v = 0; v < FH; v++) for (let u = 0; u < FW; u++) if (len(u - FW / 2 + 0.5 - x, v - FH / 2 + 0.5 - z) < r) s.c[v * FW + u] = i + 1;
    };
    s.p.forEach((b, i) => {
      walk(b, inp[i]!, dt, { speed: 5.6 });
      if (inp[i]!.A && dash(b, 11, 0.22, 1.6)) s.fx.push(['dash', b.x, 0, b.z, i]);
      s.big[i] = Math.max(0, s.big[i]! - dt);
      fall(b, 0, dt);
      keepRect(b, FW / 2 - 0.3, FH / 2 - 0.3);
      if (b.stun <= 0) paint(b.x, b.z, s.big[i]! > 0 ? 1.7 : 0.75, i);
      s.e = s.e.filter((e) => {
        if (dist(b, e) > 0.95) return true;
        if (e.k === 'roller') { s.big[i] = 6; s.fx.push(['item', e.x, 0.5, e.z, i]); }
        else { paint(e.x, e.z, 3.2, i); s.fx.push(['farbe', e.x, 0.5, e.z, i]); }
        return false;
      });
    });
    bump(s.p, 0.9, RAD, (i, j, v) => { if (v > 7) { s.p[s.p[i]!.act === 'dash' ? j : i]!.stun = 0.6; s.fx.push(['rums', s.p[i]!.x, 0.8, s.p[i]!.z, 1]); } });
    s.pts = s.pts.map((_, i) => s.c.filter((x) => x === i + 1).length);
  },
  bot(s, i, lvl, m, c) {
    const b = s.p[i]!;
    if (think(m, s, [0.7, 0.45, 0.3][lvl]!)) {
      let best = -1e9;
      for (let k = 0; k < 26; k++) {
        const x = clamp(b.x + c.rng.float(-5, 5), -7.5, 7.5), z = clamp(b.z + c.rng.float(-5, 5), -4.5, 4.5);
        let v = 0;
        for (let q = 0.25; q <= 1; q += 0.25) { const u = s.c[Math.floor(b.z + (z - b.z) * q + FH / 2) * FW + Math.floor(b.x + (x - b.x) * q + FW / 2)]; v += u === i + 1 ? 0 : u ? 1.4 : 1; }
        v -= len(x - b.x, z - b.z) * 0.18;
        if (v > best) { best = v; m['x'] = x; m['z'] = z; }
      }
      const e = s.e.find((q) => dist(b, q) < [2, 4, 6][lvl]!);
      if (e) { m['x'] = e.x; m['z'] = e.z; }
    }
    return { ...toward(b, m['x']!, m['z']!), a: lvl > 0 && c.rng.chance(0.01) };
  },
  score: (s) => s.pts,
});

// 6 ─ Schlaf, Drache!
export const ampel = def({
  id: 'ampel', name: 'Schlaf, Drache!', icon: '🐲', type: 'ffa', time: 45, music: '',
  desc: 'Schleich zum Schatz, solange der Drache schnarcht. Dreht er sich um: stillstehen!',
  how: { stick: 'Schleichen und rennen', a: 'Hechtsprung nach vorn' },
  init: () => ({ ...base(row(4, 2.8, 11)), ph: 0, pt: 2.2, fin: [0, 0, 0, 0] }),
  step(s, inp, dt, c) {
    // 0 schläft, 1 wird wach, 2 schaut
    if ((s.pt -= dt) <= 0) {
      s.ph = (s.ph + 1) % 3;
      s.pt = s.ph === 0 ? c.rng.float(1.1, 3.2) : s.ph === 1 ? c.rng.float(0.45, 0.8) : c.rng.float(1, 2);
      s.fx.push([['schnarch', 'wach', 'blick'][s.ph]!, 0, 2, -12]);
    }
    s.p.forEach((b, i) => {
      if (s.fin[i]) { b.act = 'cheer'; b.at = 1; return; }
      walk(b, inp[i]!, dt, { speed: 3, ice: 0.42 });
      if (inp[i]!.A && b.on && dash(b, 6.5, 0.28, 1.6)) s.fx.push(['dash', b.x, 0, b.z, i]);
      fall(b, 0, dt);
      keepRect(b, 5.4, 11.4);
      if (s.ph === 2 && s.pt > 0.05 && b.stun <= 0 && len(b.vx, b.vz) > 0.9) {
        b.vz = 13; b.vx = 0; b.vy = 6; b.on = false; b.stun = 1.1; b.act = '';
        s.fx.push(['feuer', b.x, 0.8, b.z, i]);
      }
      if (b.z < -9.6) { s.fin[i] = s.t; s.fx.push(['ziel', b.x, 1, b.z, i]); }
      s.pts[i] = Math.round((11.4 - b.z) / 21 * 100);
    });
    bump(s.p, 0.4);
  },
  bot(s, i, lvl, m, c) {
    const b = s.p[i]!;
    if (s.ph === 0) { m['r'] = c.rng.float(0.02, [0.62, 0.42, 0.3][lvl]!); if (c.rng.chance([0.2, 0.12, 0.05][lvl]! * 0.02)) m['r'] = 0.9; return { x: clamp(-b.x * 0.05, -0.2, 0.2), y: -1, a: lvl > 0 && s.pt > 1 && c.rng.chance(0.02) }; }
    if (s.ph === 1) return { x: 0, y: (m['r'] = (m['r'] ?? 0.3) - 1 / 60) > 0 ? -1 : 0 };
    return {};
  },
  done: (s) => s.fin.every((f) => f > 0),
  score: (s) => s.p.map((b, i) => (s.fin[i] ? 1000 - s.fin[i]! : -b.z)),
});

// 7 ─ Kartflitzer: Rennen von oben
const TR: Array<[number, number]> = [];
for (let i = 0; i < 96; i++) {
  const a = (i / 96) * Math.PI * 2;
  TR.push([Math.sin(a) * (10.6 + 1.6 * Math.cos(2 * a)), -Math.cos(a) * (6.2 - 1.7 * Math.cos(2 * a) + 0.9 * Math.sin(3 * a))]);
}
const WIDE = 2.15;
const nearest = (x: number, z: number, from: number, span = 14): number => {
  let bi = 0, bd = 1e9;
  for (let k = -span; k <= span; k++) { const i = (from + k + 9600) % 96, d = len(TR[i]![0] - x, TR[i]![1] - z); if (d < bd) { bd = d; bi = i; } }
  return bi;
};
export const LAPS = 4;
export const kart = def({
  id: 'kart', name: 'Kartflitzer', icon: '🏎️', type: 'ffa', time: 60, music: 'finale',
  desc: `${LAPS} Runden Vollgas! Neben der Strecke wirst du langsam.`,
  how: { stick: 'Fahrtrichtung', a: 'Turbo (3 Stück, lädt auf Pfeilen nach)' },
  init: () => ({
    ...base([0, 1, 2, 3].map((i) => { const q = TR[93]!, n = TR[94]!; const f = Math.atan2(n[0] - q[0], n[1] - q[1]); const o = (i - 1.5) * 1.1; return body(q[0] + Math.cos(f) * o, q[1] - Math.sin(f) * o, 0, f); })),
    k: { track: TR, wide: WIDE, pads: [14, 38, 62, 84] }, idx: [93, 93, 93, 93], lap: [-1, -1, -1, -1], fuel: [3, 3, 3, 3], boost: [0, 0, 0, 0], v: [0, 0, 0, 0], fin: [0, 0, 0, 0],
  }),
  step(s, inp, dt) {
    s.p.forEach((b, i) => {
      const I = inp[i]!;
      const old = s.idx[i]!, now = nearest(b.x, b.z, old);
      if (old > 80 && now < 16) { s.lap[i]!++; if (s.lap[i]! > 0) s.fx.push(['runde', b.x, 1, b.z, i]); if (s.lap[i]! >= LAPS && !s.fin[i]) { s.fin[i] = s.t; s.fx.push(['ziel', b.x, 1, b.z, i]); } }
      if (old < 16 && now > 80) s.lap[i]!--;
      s.idx[i] = now;
      const off = len(b.x - TR[now]![0], b.z - TR[now]![1]) > WIDE;
      const l = Math.min(1, len(I.x, I.y));
      let want = s.fin[i] ? 0 : l * 6.9;
      if (I.A && s.fuel[i]! > 0 && s.boost[i]! <= 0 && !s.fin[i]) { s.fuel[i]!--; s.boost[i] = 0.9; s.fx.push(['dash', b.x, 0.3, b.z, i]); }
      if (s.k.pads.some((p) => len(b.x - TR[p]![0], b.z - TR[p]![1]) < 1) && s.boost[i]! <= 0.2) { s.boost[i] = 0.7; s.fuel[i] = Math.min(3, s.fuel[i]! + 1); s.fx.push(['turbo', b.x, 0.3, b.z, i]); }
      s.boost[i] = Math.max(0, s.boost[i]! - dt);
      if (s.boost[i]! > 0) want = 10.6;
      if (off) want = Math.min(want, 3.4);
      s.v[i]! += (want - s.v[i]!) * (1 - Math.exp(-dt * (off ? 5 : 2.6)));
      if (l > 0.2) b.face += clamp(angDiff(Math.atan2(I.x, I.y), b.face), -3.6 * dt, 3.6 * dt);
      const vx = Math.sin(b.face) * s.v[i]!, vz = Math.cos(b.face) * s.v[i]!, k = 1 - Math.exp(-dt * 7);
      b.vx += (vx - b.vx) * k; b.vz += (vz - b.vz) * k;
      b.x += b.vx * dt; b.z += b.vz * dt;
      keepRect(b, 13.4, 9.2);
      s.pts[i] = clamp(s.lap[i]! + 1, 1, LAPS);
    });
    bump(s.p, 0.8, 0.52, (i, j, v) => { if (v > 4) s.fx.push(['rums', (s.p[i]!.x + s.p[j]!.x) / 2, 0.5, (s.p[i]!.z + s.p[j]!.z) / 2, 1]); });
  },
  bot(s, i, lvl, m, c) {
    const b = s.p[i]!, idx = s.idx[i]!;
    if (think(m, s, 0.8)) m['o'] = c.rng.float(-1, 1) * err(lvl, 1.6);
    const q = TR[(idx + 5) % 96]!, n = TR[(idx + 6) % 96]!, f = Math.atan2(n[0] - q[0], n[1] - q[1]);
    const g = toward(b, q[0] + Math.cos(f) * m['o']!, q[1] - Math.sin(f) * m['o']!);
    const k = [0.9, 0.965, 1][lvl]!;
    return { x: g.x * k, y: g.y * k, a: Math.abs(angDiff(Math.atan2(g.x, g.y), b.face)) < 0.12 && c.rng.chance([0.004, 0.01, 0.02][lvl]!) };
  },
  done: (s) => s.fin.filter((f) => f > 0).length >= 3,
  score: (s) => s.p.map((_, i) => (s.fin[i] ? 1000 - s.fin[i]! : s.lap[i]! + s.idx[i]! / 96)),
});

// 8 ─ Burgerbude
export const FOOD = ['Brot unten', 'Bratling', 'Käse', 'Tomate', 'Salat', 'Brot oben'];
export const burger = def({
  id: 'burger', name: 'Burgerbude', icon: '🍔', type: 'ffa', time: 45, music: 'mini2', show: true,
  desc: 'Fang die Zutaten in der richtigen Reihenfolge. Über dir siehst du, was als Nächstes fehlt!',
  how: { stick: 'Laufen', a: 'Springen und früher fangen' },
  init: () => ({ ...base(row(4, 3, 0)), n: [0, 0, 0, 0], next: 0.6, k: { food: FOOD } }),
  step(s, inp, dt, c) {
    if ((s.next -= dt) <= 0) {
      s.next = 0.42;
      // meistens etwas, das jemand braucht
      const k = c.rng.chance(0.6) ? s.n[c.rng.int(4)]! % 6 : c.rng.int(6);
      s.e.push({ i: nid(), k: 'food' + k, x: c.rng.float(-7, 7), y: 10, z: c.rng.float(-3, 3) });
    }
    s.p.forEach((b, i) => {
      walk(b, inp[i]!, dt);
      if (inp[i]!.A && jump(b)) s.fx.push(['hopp', b.x, b.y, b.z, i]);
      fall(b, 0, dt);
      keepRect(b, 7.5, 3.6);
    });
    bump(s.p, 0.9);
    s.e = s.e.filter((e) => {
      e.y -= dt * 4.6;
      if (e.y < 0.1) { s.fx.push(['platz', e.x, 0.1, e.z]); return false; }
      const i = closest(s.p, e, (b) => b.stun <= 0 && dist(b, e) < 0.9 && Math.abs(e.y - b.y - 1.9) < 0.45);
      if (i >= 0) {
        const b = s.p[i]!;
        if (e.k === 'food' + (s.n[i]! % 6)) {
          s.n[i]!++;
          const full = s.n[i]! % 6 === 0;
          s.pts[i]! += full ? 3 : 1;
          s.fx.push([full ? 'fertig' : 'fang', b.x, 2, b.z, i]);
        } else { b.stun = 0.5; s.fx.push(['falsch', b.x, 2, b.z, i]); }
        return false;
      }
      return true;
    });
  },
  bot(s, i, lvl, m, c) {
    const b = s.p[i]!, want = 'food' + (s.n[i]! % 6);
    if (think(m, s, [0.5, 0.3, 0.12][lvl]!)) {
      let best = 1e9;
      m['x'] = b.x; m['z'] = b.z;
      for (const e of s.e) {
        const d = dist(b, e), t = (e.y - 1.9) / 4.6;
        if (e.k === want && t > 0 && d / 5 < t + 0.25 && d < best) { best = d; m['x'] = e.x + c.rng.float(-1, 1) * err(lvl, 0.9); m['z'] = e.z; }
      }
      if (best > 1e8) { const bad = s.e.find((e) => e.k !== want && dist(b, e) < 1.2 && e.y < 5); if (bad) { m['x'] = b.x + (b.x > bad.x ? 2 : -2); } }
    }
    return toward(b, m['x']!, m['z']!);
  },
  score: (s) => s.pts,
});
