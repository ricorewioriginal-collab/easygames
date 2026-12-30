/* Brainrot Parkour – Scala Paradiso: Regeln der Himmelstreppe ohne Grafik (läuft auch in Node). Zwei Spielarten:
 * „solo“ – ausweichen, springen, in der Zeit von Tor zu Tor; „live“ – TikTok-Zuschauer (oder der Probelauf) schieben die Figur
 * mit Geschenken, Likes und Chat hoch und runter. Jede Aktion zählt auf die Stufe genau und wartet in einer Schlange. */
const BRScala = (() => {
  'use strict';
  const K = { depth: .62, rise: .34, half: 3.3, speed: 4.4, grav: 26, jump: 8.4 };
  // side: 1 hilft, -1 bremst, 0 neutral · steps je Geschenk · dur = Länge der Animation
  const ACTS = [
    { id: 'hoch', icon: '👼', label: '+1 Stufe', side: 1, steps: 1, dur: .22 },
    { id: 'herz', icon: '❤️', label: '+3 Stufen (Herzhüpfer)', side: 1, steps: 3, dur: .4 },
    { id: 'ballon', icon: '🎈', label: '+10 Stufen (Luftballons)', side: 1, steps: 10, dur: 1.1, lift: 2.2 },
    { id: 'fluegel', icon: '🪽', label: '+25 Stufen (Engelsflügel)', side: 1, steps: 25, dur: 1.5, lift: 3 },
    { id: 'wolke', icon: '☁️', label: '+50 Stufen (Wolkentaxi)', side: 1, steps: 50, dur: 2, lift: 2.6 },
    { id: 'ufo', icon: '🛸', label: '+100 Stufen (Pizza-UFO)', side: 1, steps: 100, dur: 2.6, lift: 4.5 },
    { id: 'schild', icon: '😇', label: 'Heiligenschein (20 s Schutz)', side: 1, steps: 0, dur: 0, buff: 'halo', sec: 20 },
    { id: 'espresso', icon: '☕', label: 'Espresso (15 s doppelt schnell)', side: 1, steps: 0, dur: 0, buff: 'fast', sec: 15 },
    { id: 'engel', icon: '🕊️', label: 'Schutzengel (holt den letzten Verlust zurück)', side: 1, steps: 25, dur: 1.6, lift: 3 },
    { id: 'tor', icon: '🏆', label: 'Himmelstor (+1 Sieg)', side: 1, steps: 0, dur: 2.4, win: 1, lift: 5 },
    { id: 'runter', icon: '😈', label: '−1 Stufe', side: -1, steps: -1, dur: .22 },
    { id: 'bombe', icon: '🍅', label: '−5 Stufen (Tomatenbombe)', side: -1, steps: -5, dur: .55, lift: 1.2, throw: 'bombe' },
    { id: 'eis', icon: '🍦', label: '−10 Stufen (Rutsch-Eis)', side: -1, steps: -10, dur: 1, spin: 1 },
    { id: 'handschuh', icon: '🥊', label: '−15 Stufen (Boxhandschuh)', side: -1, steps: -15, dur: .9, lift: 2, throw: 'handschuh' },
    { id: 'polpetta', icon: '🧆', label: '−25 Stufen (Riesen-Polpetta)', side: -1, steps: -25, dur: 1.4, lift: .8, spin: 1, throw: 'polpetta' },
    { id: 'rutsche', icon: '🛝', label: '−30 Stufen (Rutsche)', side: -1, steps: -30, dur: 1.7 },
    { id: 'tornado', icon: '🌪️', label: '−50 Stufen (Spaghetti-Tornado)', side: -1, steps: -50, dur: 2.2, lift: 3.5, spin: 3 },
    { id: 'falltuer', icon: '🕳️', label: '−100 Stufen (Falltür)', side: -1, steps: -100, dur: 2.4, lift: -1 },
    { id: 'kaefig', icon: '🧀', label: 'Mozzarella-Käfig (8 s fest)', side: -1, steps: 0, dur: 0, buff: 'cage', sec: 8 },
    { id: 'schwindel', icon: '😵', label: 'Schwindel (10 s verdreht)', side: -1, steps: 0, dur: 0, buff: 'dizzy', sec: 10 },
    { id: 'zurueck', icon: '⏪', label: 'Zurück zum letzten Tor', side: -1, steps: 0, dur: 2, back: true, lift: 4, spin: 2 },
    { id: 'teufel', icon: '👹', label: 'Teufelchen (−1 Sieg)', side: -1, steps: 0, dur: 1.2, win: -1, lift: 1, spin: 1 },
  ];
  const BY = Object.fromEntries(ACTS.map(a => [a.id, a]));
  const hash = n => { let x = Math.imul((n | 0) ^ 0x5bd1e995, 0x2545f491); x ^= x >>> 15; x = Math.imul(x, 0x5bd1e995); return ((x ^ (x >>> 13)) >>> 0) / 4294967296; };
  // Löcher in der Treppe (nur solo): Bitmaske der fehlenden Bahnen links/Mitte/rechts, nie alle drei, nie direkt vor einem Tor
  function holes(st, i) { if (!st.holes || i < 24) return 0; const b = Math.floor(i / 11); if (i % 11 > 1 || i % st.gateN > st.gateN - 8 || i % st.gateN < 4) return 0; const h = hash(b * 7 + st.seed); return h < .34 ? 0 : [1, 2, 4, 3, 6, 5][Math.floor((h - .34) / .66 * (i > 150 ? 6 : 3))]; }
  const lane = x => x < -1.1 ? 1 : x > 1.1 ? 4 : 2;

  function create(o) {
    o = o || {};
    const st = { live: !!o.live, s: 0, x: 0, y: 0, vy: 0, t: 0, best: 0, wins: 0, gateN: o.gate || 100, gate: o.gate || 100, last: 0, hold: 0, holdT: o.holdT === undefined ? 5 : o.holdT, holes: !o.live, seed: o.seed || 1, power: o.power || 1, dodge: !!o.dodge, auto: !!o.auto,
      time: o.live ? 0 : (o.time || 75), over: false, q: [], cur: null, objs: [], buff: { halo: 0, fast: 0, cage: 0, dizzy: 0 }, loss: 0, lossT: 0, events: [], fans: new Map(), team: [0, 0], coins: 0, got: new Set(), spawnT: 3, yaw: 0, spin: 0, lift: 0, run: 0, inv: 0, id: 0 };
    return st;
  }
  const ev = (st, t, d) => st.events.push(Object.assign({ t }, d));
  // Aktion annehmen: gleiche Aktionen werden zusammengezählt, damit 500 Rosen nicht 500 Animationen brauchen
  function act(st, id, user, n, pf) {
    const a = BY[id]; if (!a || st.over) return false; n = Math.max(1, Math.min(9999, n || 1)); user = user || '';
    const v = Math.abs(a.steps || (a.win ? 100 : 10)) * n; if (user) { const f = st.fans.get(user) || { up: 0, down: 0, pic: '' }; f[a.side > 0 ? 'up' : 'down'] += v; if (pf && pf.pic) f.pic = pf.pic; st.fans.set(user, f); if (st.fans.size > 600) st.fans.delete(st.fans.keys().next().value); }
    st.team[a.side > 0 ? 0 : 1] += v; ev(st, 'act', { a, user, n, pf });
    if (a.buff) { if (a.buff === 'cage' && st.buff.halo > 0) { st.buff.halo = 0; ev(st, 'block', { a }); return true; } st.buff[a.buff] = Math.min(120, st.buff[a.buff] + a.sec * n); return true; }
    if (st.buff.cage > 0 && a.side > 0) st.buff.cage = Math.max(0, st.buff.cage - .6 * n);   // Helfer brechen den Käfig auf
    if (a.throw && st.objs.length < 12) { st.objs.push({ id: ++st.id, type: a.throw, x: st.dodge ? st.x : (Math.random() - .5) * 5, s: st.s + 15, v: 11, home: !st.dodge, a, n, user }); return true; }
    enqueue(st, a, n, user); return true;
  }
  function enqueue(st, a, n, user) { const q = st.q, l = q.find((e, i) => e.a === a && (i === q.length - 1 || q.length > 4)); if (l) { l.n += n; return; } q.push({ a, n, user }); }
  function begin(st) {
    const e = st.q.shift(), a = e.a; let d = a.raw || a.steps * e.n * (Math.abs(a.steps) > 1 ? st.power : 1);
    if (a.id === 'engel') d = Math.max(d, st.lossT > 0 ? st.loss : 0); if (a.back) d = st.last - st.s;
    if (a.side < 0 && st.buff.halo > 0) { const big = Math.abs(d) > 25 || a.back || a.win; if (big) { st.buff.halo = 0; d = d / 2; if (a.win) { ev(st, 'block', { a }); return; } } else { ev(st, 'block', { a }); return; } }
    if (a.win > 0) d = st.gate - st.s; d = Math.round(d); if (d < 0) st.carry = 0;
    // Hilfe über das Tor hinaus: erst am Tor halten, der Rest trägt nach dem Sieg weiter
    else if (!a.win && st.s + d > st.gate) { const r = Math.max(0, Math.ceil(st.gate - st.s)); st.carry = Math.min(2000, (st.carry || 0) + d - r); d = r; if (!d) { ev(st, 'go', { a, d: 0, n: e.n, user: e.user }); return; } } if (d < 0) { st.loss = st.lossT > 0 ? st.loss - d : -d; st.lossT = 30; }
    const rush = st.q.length > 5 ? .45 : st.q.length > 2 ? .7 : 1; st.cur = { a, n: e.n, s0: st.s, d, t: 0, dur: Math.min(3.6, a.dur * (1 + Math.log2(e.n) * .18)) * rush, y0: st.y }; st.hold = 0; ev(st, 'go', { a, d, n: e.n, user: e.user });
  }
  const ease = u => u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u);
  function win(st, by) { st.wins++; st.last = st.gate; st.gate += st.gateN; st.hold = 0; if (st.carry > 0) { const c = st.carry; st.carry = 0; enqueue(st, { id: 'wolke', icon: '☁️', side: 1, steps: 1, dur: 1.6, lift: 2.6, raw: c }, 1, ''); } if (!st.live) st.time += 40; ev(st, 'win', { by }); }

  // inp: { mx (−1 links … 1 rechts), my (hoch/runter), jump, dash }
  function step(st, inp, dt) {
    st.events.length = 0; if (st.over) return st; st.t += dt; for (const k in st.buff) if (st.buff[k] > 0) st.buff[k] = Math.max(0, st.buff[k] - dt); if (st.lossT > 0) st.lossT -= dt; if (st.inv > 0) st.inv -= dt; if (st.dcd > 0) st.dcd -= dt;
    st.lift = 0; st.run = 0;
    if (!st.cur && st.q.length) begin(st);
    if (st.cur) {
      const c = st.cur; c.t += dt; const u = Math.min(1, c.t / Math.max(.05, c.dur)); st.s = c.s0 + c.d * ease(u); st.lift = (c.a.lift || .5) * Math.sin(u * Math.PI); st.spin = (c.a.spin || 0) * Math.PI * 2 * u; st.y = Math.max(0, c.y0 * (1 - u * 4)); st.vy = 0;
      if (u >= 1) { st.s = c.s0 + c.d; st.cur = null; st.spin = 0; st.lift = 0; if (c.a.win > 0) { for (let i = 0; i < Math.min(c.n, 50); i++) win(st, c.a); st.s = st.last; } else if (c.a.win < 0) { st.wins = Math.max(0, st.wins - c.n); ev(st, 'lost'); } else if (c.d < 0) ev(st, 'fell', { d: c.d }); }
    } else {
      let mx = inp.mx || 0, my = inp.my || 0; if (st.buff.dizzy > 0) { mx = -mx; if (!st.auto) my = my; }
      if (st.auto && Math.abs(my) < .2) my = 1; if (st.buff.cage > 0) { my = 0; mx = 0; }
      if (inp.dash && !st.dH && !(st.dcd > 0) && !(st.buff.cage > 0)) { st.dash = .22; st.dcd = 1.6; ev(st, 'dash'); } st.dH = !!inp.dash; const dsh = st.dash > 0; if (dsh) st.dash -= dt;
      const v = K.speed * (st.buff.fast > 0 ? 2 : 1); st.run = Math.min(1, Math.abs(my) + Math.abs(mx)); st.s += (my > 0 ? my * v : my * v * .7) * dt + (dsh ? 12 * dt : 0);
      st.x = Math.max(-K.half, Math.min(K.half, st.x + mx * 5.4 * dt)); if (my || mx) st.yaw = Math.atan2(mx, my || .4);
      if (inp.jump && !st.jH && st.y <= 0 && !(st.buff.cage > 0)) { st.vy = K.jump; ev(st, 'jump'); } st.jH = !!inp.jump;
      if (st.vy || st.y > 0) { st.vy -= K.grav * dt; st.y += st.vy * dt; if (st.y <= 0) { st.y = 0; st.vy = 0; ev(st, 'land'); } }
      // Löcher
      if (st.holes && st.y < .15 && !(st.inv > 0) && (holes(st, Math.floor(st.s)) & lane(st.x))) { st.inv = 1.4; ev(st, 'hole'); enqueue(st, { id: 'loch', icon: '🕳️', steps: -8, side: -1, dur: .9, lift: -1.4 }, 1, ''); }
      // Tor erreicht: halten, dann Sieg
      if (st.s >= st.gate) { st.s = Math.min(st.s, st.gate + .5); const h0 = st.hold; st.hold += dt; if (!h0) ev(st, 'gate'); if (Math.floor(h0) !== Math.floor(st.hold)) ev(st, 'tick', { left: Math.ceil(st.holdT - st.hold) }); if (st.hold >= st.holdT) win(st); } else st.hold = 0;
    }
    // Geworfenes und Gerolltes
    for (const o of st.objs) {
      o.s -= o.v * dt; o.r = (o.r || 0) + o.v * dt; if (o.home) o.x += (st.x - o.x) * Math.min(1, dt * 5);
      const near = Math.abs(o.s - st.s) < (o.type === 'polpetta' ? 1.4 : .9), hitX = Math.abs(o.x - st.x) < (o.type === 'polpetta' ? 1.35 : .85);
      if (near && !o.dead && (o.home || (hitX && st.y + st.lift < (o.type === 'polpetta' ? 1.9 : 1) && !(st.inv > 0)))) { o.dead = true; ev(st, 'hit', { type: o.type, x: o.x }); st.inv = o.home ? 0 : 1; enqueue(st, o.a, o.n, o.user); }
      if (o.pick && !o.dead && Math.abs(o.s - st.s) < 1 && Math.abs(o.x - st.x) < 1) { o.dead = true; st.coins += o.pick === 'coin' ? 1 : 0; ev(st, 'pick', { type: o.pick }); if (o.pick !== 'coin') act(st, o.pick, '', 1); }
      if (o.s < st.s - 12 || o.dead) o.gone = true;
    }
    if (st.objs.some(o => o.gone)) st.objs = st.objs.filter(o => !o.gone);
    if (!st.live) solo(st, dt);
    if (st.s > st.best) st.best = st.s; return st;
  }
  // Solo: die Treppe wirft mit Essen – erst einzeln, später als Reihe mit einer Lücke
  function solo(st, dt) {
    if ((st.time -= dt) <= 0) { st.time = 0; st.over = true; ev(st, 'over'); return; }
    if ((st.spawnT -= dt) > 0 || st.hold > 0) return; const lv = Math.min(1, st.s / 500), r = Math.random(), X = [-2.2, 0, 2.2], add = (type, x, a, v) => st.objs.push({ id: ++st.id, type, x, s: st.s + 26, v: v || 5 + lv * 5, a: BY[a], n: 1 });
    st.spawnT = 1.7 - lv * .9 + Math.random() * .6;
    if (r < .2) st.objs.push({ id: ++st.id, type: 'pick', pick: ['coin', 'coin', 'coin', 'fluegel', 'schild', 'espresso'][Math.floor(Math.random() * 6)], x: X[Math.floor(Math.random() * 3)], s: st.s + 24, v: 0 });
    else if (r < .5 - lv * .1) add('bombe', X[Math.floor(Math.random() * 3)], 'bombe');
    else if (r < .72) { const f = Math.floor(Math.random() * 3); X.forEach((x, i) => { if (i !== f) add('bombe', x, 'bombe'); }); }
    else if (r < .9) add('polpetta', X[Math.floor(Math.random() * 3)], 'polpetta', 6 + lv * 5); else add('handschuh', st.x, 'handschuh', 9 + lv * 4);
  }
  const top = (st, k, n) => Array.from(st.fans, ([u, f]) => ({ u, v: f[k], pic: f.pic })).filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, n || 3);
  return { K, ACTS, BY, create, act, step, holes, lane, top };
})();
if (typeof module !== 'undefined') module.exports = BRScala;
