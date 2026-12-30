import { base, body, bump, clamp, closest, def, dist, err, fall, jump, keepCircle, knock, len, nid, ring, think, toward, walk } from './lib';

// Schnellzieher (Duell)
export const blitz = def({
  id: 'blitz', name: 'Schnellzieher', icon: '⚡', type: 'duel', time: 60, music: '', show: true,
  desc: 'Warte auf das Ausrufezeichen – dann drück zuerst! Wer zu früh drückt, verliert die Runde. Drei Siege gewinnen.',
  how: { a: 'Ziehen!' },
  init: () => ({ ...base([body(-3, 0, 0, Math.PI / 2), body(3, 0, 0, -Math.PI / 2)]), ph: 0, tm: 2, sig: '', win: -1 }),
  step(s, inp, dt, c) {
    s.p.forEach((b) => { if (b.act && (b.at -= dt) <= 0) b.act = ''; });
    s.tm -= dt;
    const give = (w: number, why: string): void => { s.pts[w]!++; s.win = w; s.ph = 2; s.tm = 2; s.sig = why; s.p[w]!.act = 'cheer'; s.p[w]!.at = 1.6; s.p[1 - w]!.stun = 1.6; s.fx.push(['blitz', s.p[1 - w]!.x, 1, 0, w]); };
    s.p.forEach((b) => (b.stun = Math.max(0, b.stun - dt)));
    if (s.ph === 0) { // Spannung, manchmal Finte
      const e = [0, 1].filter((i) => inp[i]!.A);
      if (e.length === 1 && s.tm < 2.4) return give(1 - e[0]!, 'Zu früh!');
      if (s.tm <= 0) {
        if (s.sig === '' && c.rng.chance(0.4)) { s.sig = c.rng.pick(['?', '♪', '…']); s.tm = 0.7; s.fx.push(['finte', 0, 3, 0]); }
        else if (s.sig !== '') { s.sig = ''; s.tm = c.rng.float(0.8, 2.6); }
        else { s.ph = 1; s.sig = '!'; s.tm = 2; s.fx.push(['signal', 0, 3, 0]); }
      }
    } else if (s.ph === 1) {
      const e = [0, 1].filter((i) => inp[i]!.A);
      if (e.length) give(e.length === 2 ? c.rng.int(2) : e[0]!, 'Treffer!');
      else if (s.tm <= 0) { s.ph = 0; s.sig = ''; s.tm = c.rng.float(1.5, 3); }
    } else if (s.tm <= 0) { s.ph = 0; s.sig = ''; s.win = -1; s.tm = c.rng.float(1.5, 4); }
  },
  bot(s, _i, lvl, m, c) {
    if (s.ph !== 1) { m['w'] = c.rng.float([0.32, 0.24, 0.18][lvl]!, [0.62, 0.42, 0.3][lvl]!); return { a: s.ph === 0 && s.sig !== '' && c.rng.chance([0.006, 0.003, 0.0006][lvl]!) }; }
    return { a: (m['w'] = (m['w'] ?? 0.4) - 1 / 60) <= 0 };
  },
  done: (s) => Math.max(...s.pts) >= 3 && s.ph === 2 && s.tm < 0.6,
  score: (s) => s.pts,
});

// Ballonpoker (Duell)
export const ballon = def({
  id: 'ballon', name: 'Ballonpoker', icon: '🎈', type: 'duel', time: 75, music: 'mini2',
  desc: 'Pumpt abwechselnd 1- bis 3-mal. Bei wem der Ballon platzt, der verliert!',
  how: { a: 'Pumpen', b: 'Weitergeben' },
  init: (c) => ({ ...base([body(-2.8, 1, 0, Math.PI / 2), body(2.8, 1, 0, -Math.PI / 2)]), size: 0, turn: c.rng.int(2), n: 0, tm: 6, pop: -1, end: 0 }),
  step(s, inp, dt, c) {
    s.p.forEach((b) => { if (b.act && (b.at -= dt) <= 0) b.act = ''; b.cd = Math.max(0, b.cd - dt); });
    if (s.pop >= 0) { s.end += dt; return; }
    const b = s.p[s.turn]!, I = inp[s.turn]!;
    s.tm -= dt;
    const pass = (): void => { s.turn = 1 - s.turn; s.n = 0; s.tm = 6; s.fx.push(['ok', s.p[s.turn]!.x, 2, 1, s.turn]); };
    if ((I.A || s.tm <= 0) && b.cd <= 0) {
      b.cd = 0.4; b.act = 'press'; b.at = 0.3; s.n++; s.size++;
      s.fx.push(['pump', 0, 1, 0, s.turn]);
      // Ab dem 6. Stoß wird es gefährlich
      if (c.rng.chance(clamp((s.size - 5) * 0.045, 0, 0.9))) { s.pop = s.turn; s.fx.push(['bumm', 0, 2.5, 0]); knock(b, 0, 0, 7, 3); b.on = true; b.y = 0; s.p[1 - s.turn]!.act = 'cheer'; s.p[1 - s.turn]!.at = 3; return; }
      if (s.n >= 3 || s.tm <= 0) pass();
    } else if (I.B && s.n > 0) pass();
  },
  bot(s, i, lvl, m, c) {
    if (s.turn !== i || s.pop >= 0) { m['g'] = c.rng.float(0.5, 1.3); m['n'] = s.size < 5 ? c.rng.range(1, 3) : c.rng.chance([0.4, 0.2, 0.05][lvl]!) ? 2 : 1; return {}; }
    if ((m['g'] = (m['g'] ?? 0.6) - 1 / 60) > 0) return {};
    m['g'] = c.rng.float(0.45, 0.9);
    return s.n < (m['n'] ?? 1) ? { a: true } : { b: true };
  },
  done: (s) => s.end > 1.8,
  score: (s) => (s.pop < 0 ? [0, 0] : s.pop === 0 ? [0, 1] : [1, 0]),
});

// Endkampf gegen Graf Störfunk
export const HP = 26;
export const stoerfunk = def({
  id: 'stoerfunk', name: 'Störfunk-Show', icon: '📡', type: 'boss', time: 60, music: 'finale', show: true,
  desc: 'Graf Störfunk stört die Sendung! Sammelt Noten und werft sie auf ihn. Springt über seine Schallwellen!',
  how: { stick: 'Laufen, Noten durch Berühren aufheben', a: 'Mit Note: werfen – ohne: springen', b: 'Springen' },
  init: () => ({ ...base(ring(4, 4.5).map((b) => ({ ...b, z: Math.abs(b.z) * 0.6 + 1.6 }))), hp: HP, has: [0, 0, 0, 0], next: 0.5, atk: 3, wave: [] as number[], bx: 0, bz: -3.2, hurt: 0, mode: 0, rage: 0, dead: 0, k: { hp: HP } }),
  step(s, inp, dt, c) {
    s.hurt = Math.max(0, s.hurt - dt);
    if (s.hp <= 0) { s.dead += dt; }
    s.rage = s.hp < HP / 2 ? 1 : 0;
    const go = s.hp > 0;
    s.bx = Math.sin(s.t * (0.5 + s.rage * 0.35)) * 3.4; s.bz = -3.4 + Math.sin(s.t * 0.8) * 0.7;
    if (go && (s.next -= dt) <= 0 && s.e.filter((e) => e.k === 'note').length < 5) { s.next = 0.75; const a = c.rng.float(0, 6.28), r = c.rng.float(1, 6); s.e.push({ i: nid(), k: 'note', x: Math.sin(a) * r, y: 0.7, z: Math.abs(Math.cos(a) * r) * 0.9 - 0.8 }); }
    if (go && (s.atk -= dt) <= 0) {
      s.mode = c.rng.chance(0.5) ? 1 : 2;
      s.atk = s.rage ? 1.9 : 2.8;
      if (s.mode === 1) { s.wave.push(0.5); s.fx.push(['welle', s.bx, 0.5, s.bz]); }
      else { for (const b of c.rng.shuffle(s.p).slice(0, s.rage ? 4 : 2)) s.e.push({ i: nid(), k: 'rocket', x: b.x + c.rng.float(-0.8, 0.8), y: 1.25, z: b.z + c.rng.float(-0.8, 0.8) }); s.fx.push(['alarm', s.bx, 2, s.bz]); }
    }
    const old = s.wave.slice();
    s.wave = s.wave.map((r) => r + dt * (4.6 + s.rage * 1.2)).filter((r) => r < 14);
    const hurt = (i: number, x: number, z: number): void => { const b = s.p[i]!; if (b.stun > 0) return; knock(b, x, z, 8, 0.9, 5); s.pts[i] = Math.max(0, s.pts[i]! - 1); s.fx.push(['treffer', b.x, 1, b.z, i]); if (s.has[i]) { s.has[i] = 0; } };
    s.p.forEach((b, i) => {
      const I = inp[i]!;
      walk(b, I, dt, { speed: 5.4 });
      if (s.has[i]) {
        b.act = b.act === 'throw' ? 'throw' : 'hold'; b.at = 0.1;
        if (I.A && go && b.stun <= 0) { s.has[i] = 0; b.act = 'throw'; b.at = 0.25; b.face = Math.atan2(s.bx - b.x, s.bz - b.z); s.e.push({ i: nid(), k: 'shot' + i, x: b.x, y: 1.4, z: b.z }); s.fx.push(['wurf', b.x, 1.4, b.z, i]); }
      } else if (I.A && jump(b)) s.fx.push(['hopp', b.x, b.y, b.z, i]);
      if (I.B && jump(b)) s.fx.push(['hopp', b.x, b.y, b.z, i]);
      fall(b, 0, dt);
      keepCircle(b, 7);
      if (go && len(b.x - s.bx, b.z - s.bz) < 1.7) hurt(i, s.bx, s.bz);
      
      const d = len(b.x - s.bx, b.z - s.bz);
      if (go && b.y < 0.5) for (let k = 0; k < s.wave.length; k++) { const r = s.wave[k]!, o = old[k + (old.length - s.wave.length)] ?? r - 0.1; if (d < r + 0.25 && d > o - 0.15) hurt(i, s.bx, s.bz); }
    });
    bump(s.p, 0.5);
    s.e = s.e.filter((e) => {
      if (e.k === 'note') {
        const i = closest(s.p, e, (b, q) => !s.has[q] && b.stun <= 0 && dist(b, e) < 0.95 && b.y < 1);
        if (i < 0) return true;
        s.has[i] = 1; s.fx.push(['fang', e.x, 1, e.z, i]);
        return false;
      }
      if (e.k === 'rocket') {
        if ((e.y -= dt) > 0) return true;
        s.fx.push(['bumm', e.x, 0.3, e.z]);
        s.p.forEach((b, i) => { if (dist(b, e) < 1.5 && b.y < 1.6) hurt(i, e.x, e.z); });
        return false;
      }
      const dx = s.bx - e.x, dz = s.bz - e.z, d = len(dx, dz), i = +e.k.slice(4);
      if (d < 1.2) { if (go) { s.hp--; s.pts[i]! += s.hp === 0 ? 3 : 1; s.hurt = 0.3; s.fx.push([s.hp === 0 ? 'finale' : 'rums', s.bx, 2, s.bz, 2]); } return false; }
      e.x += (dx / d) * 15 * dt; e.z += (dz / d) * 15 * dt; e.y = 1.4 + Math.min(1, d * 0.12);
      return true;
    });
  },
  bot(s, i, lvl, m, c) {
    const b = s.p[i]!, d = len(b.x - s.bx, b.z - s.bz);
    const w = s.wave.some((r) => d - r > 0 && d - r < 1.35 + err(lvl, 0.5));
    if (!w) m['j'] = c.rng.chance([0.6, 0.8, 0.95][lvl]!) ? 1 : 0;
    const hop = w && !!m['j'];
    const rk = s.e.find((e) => e.k === 'rocket' && dist(e, b) < 1.9);
    if (rk && lvl > 0) return { ...toward(b, b.x * 2 - rk.x + 0.1, b.z * 2 - rk.z), b: hop };
    if (s.has[i]) { if (think(m, s, [0.7, 0.4, 0.2][lvl]!)) m['a'] = c.rng.chance(0.75) ? 1 : 0; return { ...toward(b, b.x * 0.7, 3), a: !!m['a'], b: hop }; }
    m['a'] = 0;
    const N = s.e.filter((e) => e.k === 'note' && len(e.x - s.bx, e.z - s.bz) > 2.2).sort((x, y) => dist(b, x) - dist(b, y))[0];
    const slow = [0.75, 0.9, 1][lvl]!;
    const g = N ? toward(b, N.x, N.z) : toward(b, b.x * 0.5, 3.5, 0.6);
    return { x: g.x * slow, y: g.y * slow, b: hop };
  },
  done: (s) => s.dead > 2.2, score: (s) => s.pts,
});
