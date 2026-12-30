/* FABELKICK – Spielkern: Ballphysik, Regeln, KI, Zweikämpfe, Torwart, Steuerung. Ohne Grafik, damit er auch automatisch testbar ist. */
export const FELD = {
  stadion: { id: 'stadion', L: 100, W: 64, GW: 7.5, GH: 2.5, BD: 16.5, BW: 40.3, SD: 5.5, SW: 18.3, SPOT: 11, bande: 0, n: 11 },
  strasse: { id: 'strasse', L: 38, W: 21, GW: 3.6, GH: 2.15, BD: 6, BW: 10, SD: 2.5, SW: 6, SPOT: 7, bande: 3.4, n: 4 }
};
export const R = 0.135; const G = 10.6;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const mix = (a, b, k) => a + (b - a) * k, hyp = Math.hypot;
export const winkel = d => { while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
const FORM = {
  11: [[0.02, 0, 'GK'], [0.2, -0.72, 'AV'], [0.17, -0.24, 'IV'], [0.17, 0.24, 'IV'], [0.2, 0.72, 'AV'], [0.36, -0.34, 'MF'], [0.32, 0, 'MF'], [0.36, 0.34, 'MF'], [0.5, -0.7, 'FL'], [0.52, 0, 'ST'], [0.5, 0.7, 'FL']],
  4: [[0.03, 0, 'GK'], [0.24, 0.05, 'IV'], [0.5, -0.55, 'FL'], [0.55, 0.5, 'ST']]
};
const LINIE = { GK: 0, IV: 1, AV: 1, MF: 2, FL: 3, ST: 3 };
const BONUS = { IV: { abwehr: 6, tempo: -3 }, AV: { tempo: 4, abwehr: 2 }, MF: { pass: 5 }, FL: { tempo: 6, schuss: 1 }, ST: { schuss: 6, abwehr: -10 }, GK: {} };
export const FARBEN = ['#22d3ee', '#ff8a1f', '#a3e635', '#f472b6'];

export class Spiel {
  /** o: { home, away, feld, mode:'match'|'training'|'elfer', half(min), diff, humans:[{dev,team}], input, clips, ev(type,data), zufall, ziel(Tore, Straße) } */
  constructor(o) {
    this.o = o; this.F = FELD[o.feld || 'stadion']; this.strasse = this.F.id === 'strasse'; this.rnd = o.zufall || Math.random; this.ev = o.ev || (() => {}); this.CL = o.clips || {}; this.inp = o.input || null; this.mode = o.mode || 'match'; this.diff = o.diff;
    this.halb = this.mode === 'training' ? Infinity : (o.half || 3) * 60; this.uhr = 0; this.hz = 1; this.nach = 0; this.t = 0; this.phase = 'init'; this.tore = []; this.poss = [0, 0]; this.ziel = o.ziel || 0; this.camYaw = 0; this.L2 = this.F.L / 2; this.W2 = this.F.W / 2;
    this.teams = [this.team(o.home, 0, 1), this.team(o.away, 1, -1)]; this.alle = this.teams[0].p.concat(this.teams[1].p);
    this.ball = { x: 0, y: R, z: 0, vx: 0, vy: 0, vz: 0, dreh: 0, owner: null, last: 0, lastP: null, art: null, shot: 0, von: null, zu: null, netz: 0, px: 0, pz: 0, luft: 0, assist: null };
    this.bahn = []; for (let i = 0; i < 90; i++) this.bahn.push({ x: 0, y: 0, z: 0, v: 0 }); this.bahnN = 0;
    this.schiri = { x: 6, z: -8, vx: 0, vz: 0, face: 0, akt: null, seq: 0, ziel: null };
    this.humans = (o.humans || []).map((h, i) => ({ dev: h.dev, team: h.team, farbe: FARBEN[i % 4], p: null, lade: -1, pass: null, q: null, idle: 0, sperre: false })); this.humans.forEach(h => { this.teams[h.team].mensch = true; });
    this.erst = o.erst == null ? (this.rnd() < 0.5 ? 0 : 1) : o.erst;
    if (this.mode === 'elfer') this.elferStart(); else { if (this.mode === 'training') this.erst = 0; this.anstoss(this.erst); }
  }
  gauss() { return (this.rnd() + this.rnd() + this.rnd() + this.rnd() - 2) * 1.73; }
  zw(a, b) { return a + this.rnd() * (b - a); }
  team(def, idx, dir) {
    const t = { def, idx, dir, p: [], tore: 0, elf: [], kraft: 15, taktik: 0, fx: {}, mensch: false, st: { schuss: 0, aufs: 0, paesse: 0, an: 0, zwk: 0, foul: 0, ecken: 0, abseits: 0, gelb: 0, rot: 0, par: 0, xg: 0 }, linie: 0, trick: 0 }, n = this.mode === 'training' && idx === 1 ? 1 : this.F.n, form = FORM[this.F.n];
    for (let i = 0; i < n; i++) {
      const f = form[i], b = BONUS[f[2]], star = i === (n > 9 ? 9 : 3) ? 4 : 0, v = k => clamp(def.stats[k] + (b[k] || 0) + star + ((i * 7 + def.id.length * 3) % 7 - 3), 40, 99), hh = (def.koerper && def.koerper[i % def.koerper.length]) || 0.93;
      t.p.push({ team: t, ti: idx, i, rolle: f[2], gk: i === 0, home: f, name: def.names[i], nr: i ? (n > 9 ? i + 1 : [1, 4, 7, 10][i]) : 1, st: { tempo: v('tempo'), schuss: v('schuss'), pass: v('pass'), abwehr: v('abwehr'), tw: def.stats.tw }, hh, s: hh / 0.93,
        x: 0, z: 0, vx: 0, vz: 0, face: 0, z0: 'frei', akt: null, seq: 0, sperre: 0, aus: 1, sprint: false, schild: false, mensch: null, tx: 0, tz: 0, ziel: false, wx: 0, wz: 0, denk: this.rnd() * 0.3, erw: null, lauf: -9, gotT: 0, tw: null, haelt: 0, off: 0.45, bf: 0, tph: 0, getaeuscht: 0, burst: 0, gelb: 0, rot: false, boden: 0, blick: null, trickT: 0 });
    }
    return t;
  }
  // ---------- Hilfen ----------
  X(t, ax) { return t.dir * (ax - 0.5) * this.F.L; }
  A(t, x) { return x * t.dir / this.F.L + 0.5; }
  torX(t) { return t.dir * this.L2; }
  eigX(t) { return -t.dir * this.L2; }
  gegen(t) { return this.teams[1 - t.idx]; }
  d(a, b) { return hyp(a.x - b.x, a.z - b.z); }
  imRaum(t, x, z) { return Math.abs(x - this.eigX(t)) < this.F.BD && Math.abs(z) < this.F.BW / 2; }
  tempo(p) {
    const f = p.team.fx, b = this.ball; let s = 4.9 + p.st.tempo * 0.009; if (p.sprint && p.aus > 0.03) s = (6.4 + p.st.tempo * 0.021) * (0.86 + 0.14 * Math.min(1, p.aus * 2.5));
    if (f.boost > 0) s *= 1.28; if (f.langsam > 0) s *= 0.62; if (f.eis > 0) s *= 0.16; if (b.owner === p) s *= p.schild ? 0.55 : p.sprint ? 0.92 : 0.96; if (p.burst > 0) s *= 1.18; if (p.gk && !p.sprint) s *= 0.9; if (!p.team.mensch && this.humans.length) s *= this.diff.tempo || 1; return s;
  }
  erreich(p, x, z) { const dx = x - p.x, dz = z - p.z, d = hyp(dx, dz), v = 6.4 + p.st.tempo * 0.019, vor = d > 0.1 ? (p.vx * dx + p.vz * dz) / d : 0; return Math.max(0, d - 0.55) / v + 0.28 * (1 - clamp(vor / v, -0.6, 1)); }
  minute() {
    if (this.mode === 'training') return 'TRAINING'; if (this.elf) return '11 m'; if (this.golden) return 'GOLDEN'; if (this.strasse) { const r = Math.max(0, this.halb - this.uhr); return Math.floor(r / 60) + ':' + String(Math.floor(r % 60)).padStart(2, '0'); }
    const m = Math.min(45, this.uhr / this.halb * 45) + (this.hz === 2 ? 45 : 0), a = Math.floor(m); return String(a).padStart(2, '0') + ':' + String(Math.floor((m - a) * 60)).padStart(2, '0');
  }
  min() { return Math.min(this.hz * 45, Math.floor(this.uhr / this.halb * 45 + (this.hz === 2 ? 45 : 0)) + 1); }
  /** Bewegung starten; kontakt = Spielzeit bis zum Treffpunkt (die Aufnahme wird passend angesetzt) */
  aktion(p, clip, o = {}) { const c = this.CL[clip] || { d: 1, treff: 0.3 }, v = o.v || 1; let t0 = o.t0 || 0; if (o.kontakt != null) t0 = Math.max(0, (c.treff || 0.3) - o.kontakt * v); p.akt = { clip, t: t0, t0, v, d: o.d ? t0 + o.d * v : c.d, treff: c.treff || 0, fn: o.fn || null, fest: o.fest == null ? 1 : o.fest, art: o.art || '', fade: o.fade, ex: c.ex || 0, ez: c.ez || 0, w: c.w, halt: o.halt, loop: c.loop, danach: o.danach || null }; p.seq++; return p.akt; }
  frei(p) { return !p.akt && p.z0 === 'frei' && !p.rot; }

  // ---------- Hauptschritt ----------
  schritt(dt) {
    this.t += dt; const ph = this.phase;
    if (ph === 'ende') { this.bewegen(dt); return; }
    if (!this.elf && (ph === 'spiel' || ph === 'standard' || ph === 'tot')) { if (this.halb !== Infinity) this.uhr += dt * (ph === 'spiel' ? 1 : 0.35); this.zeitPruefen(); if (this.phase === 'pause' || this.phase === 'ende') return; }
    for (const t of this.teams) { for (const k in t.fx) if (t.fx[k] > 0) t.fx[k] = Math.max(0, t.fx[k] - dt); if (ph === 'spiel') t.kraft = Math.min(100, t.kraft + dt * (this.strasse ? 1.5 : 0.75)); }
    if (ph === 'tot') { this.totT -= dt; if (this.totT <= 0) this.aufbau(); }
    if (ph === 'tor') { this.torT -= dt; if (this.torT <= 0) this.nachTor(); }
    if (ph === 'pause') { this.torT -= dt; if (this.torT <= 0) this.zweite(); }
    if (this.elf) this.elferSchritt(dt);
    this.vorschau(); this.linien();
    if (ph === 'spiel' || ph === 'standard') { this.menschen(dt); this.ki(dt); if (this.phase === 'spiel') { this.torwart(dt); this.luftball(); } } else this.nebenbei(dt);
    if (this.elf) for (const p of this.alle) if (!p.gk && p !== this.elfW && !(this.std && this.std.wer === p)) { p.ziel = false; p.vx = p.vz = 0; }
    this.bewegen(dt); this.ballSchritt(dt); if (this.phase === 'spiel') this.besitz(dt); this.schiriSchritt(dt);
    if (this.ball.owner && ph === 'spiel') this.poss[this.ball.owner.ti] += dt;
  }
  zeitPruefen() {
    const b = this.ball; if (this.uhr < this.halb) return; if (this.phase === 'standard' && this.std && this.std.typ === 'elfmeter') return;
    const gef = this.phase === 'spiel' && (b.shotT > this.t - 1.6 || (b.owner && this.A(b.owner.team, b.x) > 0.8)); if (gef && this.uhr < this.halb + 6) return; // Angriff noch zu Ende spielen lassen
    if (this.strasse) { if (this.teams[0].tore === this.teams[1].tore && !this.golden) { this.golden = true; this.halb = Infinity; this.ev('golden'); return; } this.schluss(); return; }
    this.ev('pfiff', { n: this.hz === 1 ? 2 : 3 });
    if (this.hz === 1) { this.phase = 'pause'; this.torT = 3; this.ball.owner = null; this.ev('halbzeit'); } else if (this.o.ko && this.teams[0].tore === this.teams[1].tore) { this.ev('zumElfer'); this.elferStart(); } else this.schluss();
  }
  schluss() { this.phase = 'ende'; this.ev('ende', { sieger: this.sieger() }); }
  sieger() { const a = this.teams[0], b = this.teams[1]; if (a.tore !== b.tore) return a.tore > b.tore ? 0 : 1; if (this.elf) { const s = t => t.elf.filter(Boolean).length; return s(a) > s(b) ? 0 : 1; } return -1; }
  zweite() { this.hz = 2; this.uhr = 0; this.teams.forEach(t => { t.dir *= -1; t.p.forEach(p => { p.aus = Math.min(1, p.aus + 0.5); }); }); this.ev('seiten'); this.anstoss(1 - this.erst); }

  // ---------- Vorhersage ----------
  physik(q, dt) { // q: {x,y,z,vx,vy,vz,dreh}
    const v = hyp(q.vx, q.vy, q.vz), k = 0.0105 * v * dt; q.vx -= q.vx * k; q.vy -= q.vy * k; q.vz -= q.vz * k; q.vy -= G * dt;
    if (q.dreh) { const a = q.dreh * dt, x = q.vx; q.vx += -q.vz * a; q.vz += x * a; q.dreh *= Math.exp(-0.35 * dt); }
    q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; let auf = 0;
    if (q.y <= R) { q.y = R; if (q.vy < -1.3) { auf = -q.vy; q.vy *= -0.56; q.vx *= 0.8; q.vz *= 0.8; } else { q.vy = 0; const h = hyp(q.vx, q.vz); if (h > 0) { const f = Math.max(0, h - (1.5 + h * 0.36) * dt) / h; q.vx *= f; q.vz *= f; } q.dreh *= Math.exp(-3 * dt); } }
    return auf;
  }
  waende(q) { const H = this.F.bande; if (!H || q.y > H) return 0; let s = 0; const lx = this.L2 - R, lz = this.W2 - R; if (Math.abs(q.z) > lz) { q.z = Math.sign(q.z) * lz; s = Math.abs(q.vz); q.vz *= -0.72; q.dreh *= -0.4; } if (Math.abs(q.x) > lx && (Math.abs(q.z) > this.F.GW / 2 || q.y > this.F.GH)) { if (Math.abs(q.x) < this.L2 + 0.6) { q.x = Math.sign(q.x) * lx; s = Math.max(s, Math.abs(q.vx)); q.vx *= -0.72; } } return s; }
  vorschau() {
    const b = this.ball; if (b.owner) { this.bahnN = 0; return; } const q = this.q || (this.q = {}); q.x = b.x; q.y = b.y; q.z = b.z; q.vx = b.vx; q.vy = b.vy; q.vz = b.vz; q.dreh = b.dreh;
    for (let i = 0; i < 90; i++) { this.physik(q, 1 / 30); this.waende(q); const s = this.bahn[i]; s.x = q.x; s.y = q.y; s.z = q.z; s.v = hyp(q.vx, q.vz); } this.bahnN = 90;
  }
  /** Wo und wann erreicht p den freien Ball zuerst? */
  abfang(p, hoch) {
    const h = hoch || (p.gk ? 2.5 : 1.15); for (let i = 0; i < this.bahnN; i++) { const s = this.bahn[i]; if (s.y > h * p.s) continue; if (!this.F.bande && (Math.abs(s.x) > this.L2 + 0.4 || Math.abs(s.z) > this.W2 + 0.4)) break; const t = (i + 1) / 30; if (this.erreich(p, s.x, s.z) <= t) return { x: s.x, z: s.z, y: s.y, t }; }
    const s = this.bahn[this.bahnN - 1] || this.ball; return { x: clamp(s.x, -this.L2, this.L2), z: clamp(s.z, -this.W2, this.W2), y: s.y, t: 3 + this.erreich(p, s.x, s.z) };
  }
  linien() { for (const t of this.teams) { let a = 1, b2 = 1; for (const p of t.p) { if (p.rot) continue; const x = this.A(t, p.x); if (x < a) { b2 = a; a = x; } else if (x < b2) b2 = x; } t.linie = Math.min(b2, 0.5, this.A(t, this.ball.x)); t.letzter = b2; } } // vorletzter Verteidiger
  raenge(t) { const b = this.ball; for (const p of t.p) p.r = p.gk || !this.kannLaufen(p) ? 99 : b.owner ? hyp(p.x - b.x - b.owner.vx * 0.3, p.z - b.z - b.owner.vz * 0.3) + (this.A(t, p.x) > this.A(t, b.x) + 0.01 ? 2.5 : 0) : this.abfang(p).t * 7; return t.p.filter(p => p.r < 99).sort((a, c) => a.r - c.r); }
  kannLaufen(p) { return !p.rot && p.z0 === 'frei' && !(p.akt && p.akt.fest); }

  // ---------- Menschen ----------
  welt(mx, my) { const c = Math.cos(this.camYaw), s = Math.sin(this.camYaw); return [mx * c + my * s, -mx * s + my * c]; }
  menschen(dt) {
    const I = this.inp, b = this.ball; if (!I) return; const neu = b.owner !== this.vorOwner; this.vorOwner = b.owner;
    for (const h of this.humans) {
      const t = this.teams[h.team], dr = k => I.pressed(h.dev, k), hd = k => I.down(h.dev, k);
      if (dr('up')) this.taktik(t, t.taktik >= 1 ? -1 : t.taktik + 1); if (dr('down')) this.taktik(t, t.taktik <= -1 ? 1 : t.taktik - 1);
      if (!h.p || h.p.rot || h.p.gk) this.naechster(h); let p = h.p; if (!p) continue;
      const d = I.get(h.dev), w = this.welt(d.mx, d.my), mx = w[0], mz = w[1], bew = hyp(mx, mz) > 0.15, std = this.phase === 'standard' ? this.std : null; h.mx = mx; h.mz = mz; h.idle = bew ? 0 : h.idle + dt;
      if (h.sperre) { if (!['a', 'b', 'x', 'y'].some(hd)) h.sperre = false; else continue; }
      const tw = t.p[0], twBall = b.owner === tw && tw.z0 === 'haelt'; if (twBall) p = tw; // Torwart hat den Ball: Tasten gelten für den Abwurf
      const eig = b.owner === p, schuetze = std && std.wer === p, gegner = b.owner && b.owner.ti !== t.idx; if (std && std.wer.team === t && !schuetze && !std.wer.mensch) { /* Mitspieler führt aus */ }
      p.schild = eig && hd('lt') && !hd('rt'); if (!twBall) p.sprint = hd('rt') && bew;
      if (dr('rb')) this.fabelkraft(t, p);
      if (schuetze || twBall) { p.ziel = false; p.wx = p.wz = 0; if (bew) { const f = Math.atan2(mx, mz); p.face += clamp(winkel(f - p.face), -dt * 5, dt * 5); } }
      else if (p.z0 === 'frei') {
        if (gegner && (hd('x') || (hd('a') && !bew))) { const o = b.owner, e = this.torPunkt(o, t, 0.75); p.tx = e.x; p.tz = e.z; p.ziel = true; p.sprint = p.sprint || hd('x'); if (this.d(p, o) < 1.35 && hd('x') && p.sperre <= 0 && this.rnd() < dt * 2.2) this.tackling(p); }
        else if (!b.owner && !std && (p.erw || (h.idle > 0.1 && this.bahnN && this.raengeCache(t)[0] === p)) && (!bew || (p.erw && p.erw.t > 2.55))) { const e = this.abfang(p); p.tx = e.x; p.tz = e.z; p.ziel = true; p.sprint = e.t > 0.6; }
        else { p.ziel = false; p.wx = mx; p.wz = mz; if (!b.owner && !std && bew && p.r != null) { const e = this.abfang(p), ex = e.x - p.x, ez = e.z - p.z, l = hyp(ex, ez) || 1; const er = !!p.erw; if (l < (er ? 16 : 4.5) && (ex * mx + ez * mz) / l > (er ? -0.2 : 0.35)) { const n = hyp(mx, mz), g = er ? 0.8 : 0.6; p.wx = mix(mx, ex / l * n, g); p.wz = mix(mz, ez / l * n, g); } } } // Annahmehilfe
      }
      if (eig && !schuetze && !twBall && dr('l3')) this.trick(p, bew ? mx : 0, bew ? mz : 0);
      if ((dr('lb') && !eig) || (gegner && dr('y'))) { this.wechsel(h); continue; }
      if (gegner && neu && h.idle > 0.2 && this.d(p, b) > 10) this.wechsel(h); else if (gegner && h.idle > 1.3 && this.d(p, b) > 20) this.wechsel(h);
      const dx = bew ? mx : Math.sin(p.face), dz = bew ? mz : Math.cos(p.face);
      if (eig) {
        if (!h.pass) { const k = dr('a') ? 'flach' : dr('y') ? 'steil' : dr('x') ? 'hoch' : null; if (k) h.pass = { k, b: k === 'flach' ? 'a' : k === 'steil' ? 'y' : 'x', t: 0 }; }
        if (h.pass) { h.pass.t += dt; if (!hd(h.pass.b) || h.pass.t > 0.75) { const pw = h.pass.t < 0.16 ? null : clamp(h.pass.t / 0.75, 0, 1), k = h.pass.k; h.pass = null; this.passRichtung(p, dx, dz, k, pw); continue; } }
        if (hd('b')) { if (h.lade < 0) h.lade = 0; h.lade += dt; if (h.lade > 1) this.mSchuss(p, h, bew, hd('lt')); } else if (h.lade >= 0) this.mSchuss(p, h, bew, hd('lt'));
      } else {
        h.pass = null;
        if (gegner) { h.lade = -1; if (dr('a')) this.tackling(p); if (dr('b')) this.graetsche(p, bew ? Math.atan2(mx, mz) : null); }
        else if (!b.owner) { const k = dr('a') ? 'flach' : dr('y') ? 'steil' : dr('x') ? 'hoch' : null; if (k) h.q = { k, ttl: 0.8 }; if (hd('b')) { if (h.lade < 0) h.lade = 0; h.lade += dt; h.q = { k: 'schuss', ttl: 0.7, pw: clamp(h.lade / 0.85, 0.35, 1), fin: hd('lt') }; } else h.lade = -1; }
        else h.lade = -1;
      }
      if (h.q && (h.q.ttl -= dt) <= 0) h.q = null;
    }
  }
  raengeCache(t) { if (t.rT !== this.t) { t.rT = this.t; t.rL = this.raenge(t); } return t.rL; }
  mSchuss(p, h, bew, fin) { const pw = clamp(h.lade / 0.85, 0.12, 1); h.lade = -1; const s = this.torX(p.team) > 0 ? 1 : -1; void s; this.schuss(p, pw, bew ? clamp(h.mz * 1.15, -1, 1) : null, fin); }
  taktik(t, v) { t.taktik = v; this.ev('taktik', { t, v }); }
  gib(h, p) {
    if (!p || p.gk || p.rot || p.mensch === h) return; const o = p.mensch, alt = h.p; if (o) { o.p = null; p.mensch = null; } if (alt) { alt.mensch = null; alt.wx = alt.wz = 0; alt.sprint = false; alt.denk = 0; }
    h.p = p; p.mensch = h; h.lade = -1; h.pass = null; h.idle = 0; if (o) { if (alt && alt.ti === o.team && !alt.rot) { o.p = alt; alt.mensch = o; } else this.naechster(o); o.lade = -1; }
  }
  naechster(h) { let best = null, bd = 1e9; for (const q of this.teams[h.team].p) { if (q.gk || q.rot || (q.mensch && q.mensch !== h)) continue; const d = this.d(q, this.ball); if (d < bd) { bd = d; best = q; } } if (best) this.gib(h, best); }
  wechsel(h) {
    const t = this.teams[h.team], b = this.ball, vx = b.owner ? b.owner.vx : b.vx * 0.6, vz = b.owner ? b.owner.vz : b.vz * 0.6; let best = null, bd = 1e9;
    for (const q of t.p) { if (q.gk || q === h.p || q.mensch || !this.kannLaufen(q)) continue; let d = hyp(q.x - b.x - vx * 0.45, q.z - b.z - vz * 0.45); if ((q.x - b.x) * t.dir < 0) d -= 4; if (h.mx != null && hyp(h.mx, h.mz) > 0.3 && h.p) { const l = this.d(q, h.p) || 1; d -= ((q.x - h.p.x) * h.mx + (q.z - h.p.z) * h.mz) / l * 4; } if (d < bd) { bd = d; best = q; } } if (best) { this.gib(h, best); this.ev('wechsel', { h }); }
  }
  menschFuer(p) { if (!p.team.mensch || p.gk || p.mensch) return; let hh = null, hd = 1e9; for (const h of this.humans) if (h.team === p.ti) { const d = h.p ? this.d(h.p, p) : 0; if (d < hd) { hd = d; hh = h; } } if (hh) this.gib(hh, p); }

  // ---------- KI ----------
  koennen(t) { return t.mensch ? Math.max(this.diff.ai, 0.85) : this.diff.ai; }
  torPunkt(o, t, ab) { const gx = this.eigX(t), d = hyp(gx - o.x, o.z) || 1; return { x: o.x + (gx - o.x) / d * ab + o.vx * 0.22, z: o.z - o.z / d * ab + o.vz * 0.22 }; }
  ki(dt) {
    const b = this.ball, std = this.phase === 'standard' ? this.std : null; if (std) this.standardKI(std, dt);
    if (this.hz === 2 && !this.strasse) for (const t of this.teams) if (!t.mensch) { const d = t.tore - this.gegen(t).tore, u = this.uhr / this.halb; t.taktik = d < 0 && u > 0.5 ? 1 : d > 0 && u > 0.75 ? -1 : 0; }
    if (this.phase === 'spiel' && b.owner) for (const t of this.teams) if (!t.mensch && t.kraft >= 100 && b.owner.ti !== t.idx && ['roar', 'freeze', 'wall'].includes(t.def.special.id) && this.A(t, b.x) < 0.3) this.fabelkraft(t, null);
    for (const t of this.teams) { const rg = this.raengeCache(t); for (const p of t.p) { if (p.mensch || p.rot || !this.kannLaufen(p) || p.mauer) continue; if (std && std.wer === p) { p.ziel = false; p.wx = p.wz = 0; continue; } if (p.gk) continue; p.denk -= dt;
      if (b.owner === p) { if (this.phase === 'spiel') this.ballKI(p, dt); continue; }
      if (p.erw) { p.erw.t -= dt; if (p.erw.t <= 0 || b.owner) p.erw = null; }
      if (p.denk > 0 && p.ziel) continue; p.denk = (t.mensch ? 0.12 : 0.08 + this.diff.react * 0.35) + this.rnd() * 0.08; this.feldKI(p, rg); } }
  }
  platz(p, ang) { // Grundposition aus Ball, Rolle, Taktik
    const t = p.team, b = this.ball, bx = this.A(t, b.x), bz = b.z / this.W2, l = LINIE[p.rolle], tk = t.taktik; let ax, az;
    if (this.strasse) { if (l === 1) ax = ang ? clamp(bx - 0.26, 0.16, 0.5) : clamp(bx - 0.2, 0.1, 0.4); else ax = ang ? clamp(bx + (l === 3 && p.rolle === 'ST' ? 0.22 : 0.08), 0.3, 0.88) : clamp(bx - 0.02, 0.22, 0.6); az = p.home[1] * (ang ? 1.1 : 0.6) + bz * (ang ? -0.2 : 0.35); return { x: this.X(t, ax), z: clamp(az, -0.85, 0.85) * this.W2 }; }
    if (ang) { if (l === 1) ax = clamp(bx - (p.rolle === 'AV' ? 0.1 : 0.25) + tk * 0.04, 0.14, p.rolle === 'AV' ? 0.76 : 0.54); else if (l === 2) ax = clamp(bx + (p.home[1] === 0 ? -0.09 : 0.05) + tk * 0.03, 0.22, 0.82); else ax = clamp(bx + (p.rolle === 'ST' ? 0.2 : 0.14), 0.42, 0.94); az = p.home[1] * (p.rolle === 'FL' ? 1.12 : 1.02) + bz * 0.16; if (p.rolle === 'FL' && bx > 0.72 && Math.sign(bz) !== Math.sign(p.home[1])) az = p.home[1] * 0.45; const gr = 1 - this.gegen(t).linie; if (l === 3) ax = Math.min(ax, Math.max(gr, 0.5) - 0.006); }
    else { if (l === 1) ax = clamp(bx - 0.17 + tk * 0.05, 0.075, 0.44 + tk * 0.05); else if (l === 2) ax = clamp(bx - 0.055 + (p.home[1] === 0 ? -0.05 : 0) + tk * 0.04, 0.14, 0.66); else ax = clamp(bx + (p.rolle === 'ST' ? 0.12 : 0.02) + tk * 0.04, 0.3, 0.66); az = p.home[1] * 0.66 + bz * 0.36; }
    return { x: this.X(t, ax), z: clamp(az, -0.94, 0.94) * this.W2 };
  }
  hin(p, x, z, sp) { p.tx = clamp(x, -this.L2 + 0.5, this.L2 - 0.5); p.tz = clamp(z, -this.W2 + 0.5, this.W2 - 0.5); p.ziel = true; const d = hyp(p.tx - p.x, p.tz - p.z); p.sprint = sp === true ? d > 1 : d > 9; }
  feldKI(p, rg) {
    const b = this.ball, t = p.team, o = b.owner, g = this.gegen(t);
    if (!o) {
      if (this.phase === 'standard') { const f = this.platz(p, this.std && this.std.team === t.idx); return this.hin(p, f.x, f.z); }
      if (p.erw || rg[0] === p || (rg[1] === p && rg[0].mensch && !rg[0].erw)) { const e = this.abfang(p); p.denk = 0.06; return this.hin(p, e.x, e.z, e.t > 0.45); }
      const f = this.platz(p, b.last === t.idx); return this.hin(p, f.x, f.z);
    }
    if (o.ti === t.idx) { // Angriff
      const f = this.platz(p, true); if (this.phase === 'standard') return this.hin(p, f.x, f.z); const bx = this.A(t, b.x), l = LINIE[p.rolle], gr = 1 - g.linie, lauf = this.t - p.lauf;
      if (!o.gk && !this.strasse) { // Laufwege hinter die Kette und Hinterlaufen
        if (lauf > 7 && bx > 0.3 && ((l === 3 && this.rnd() < 0.10) || (p.rolle === 'AV' && bx > 0.5 && Math.sign(b.z) === Math.sign(p.home[1]) && this.rnd() < 0.06) || (l === 2 && bx > 0.6 && this.rnd() < 0.07))) { p.lauf = this.t; }
        if (this.t - p.lauf < 2.4) { const w = this.t - p.lauf; if (w < 0.7 && l === 3) return this.hin(p, this.X(t, Math.min(gr - 0.008, this.A(t, p.x) + 0.05)), p.z * 0.92, true); const tx = Math.max(gr + 0.1, bx + 0.1); return this.hin(p, this.X(t, clamp(tx, 0, 0.95)), p.rolle === 'AV' ? p.home[1] * this.W2 * 0.95 : p.z * 0.72, true); }
      }
      if (bx > 0.8 && l >= 2 && Math.abs(b.z) > this.F.BW * 0.28 && !this.strasse) { const s = -Math.sign(b.z), k = p.i % 4; return this.hin(p, this.X(t, [0.93, 0.9, 0.95, 0.82][k]), [s * 2, s * 6, -s * 2.5, s * 1][k], true); } // Strafraum besetzen
      let nd = 99, nx = 0, nz = 0; for (const e of g.p) { if (e.rot) continue; const d = this.d(p, e); if (d < nd) { nd = d; nx = e.x; nz = e.z; } } const dO = this.d(p, o); if (dO < (this.strasse ? 4 : 8)) { f.x += (p.x - o.x) * 0.7; f.z += (p.z - o.z) * 0.7; } if (nd < 4.5) { f.z += (p.z - nz || 1) * 0.9; f.x += (p.x - nx) * 0.3; } return this.hin(p, f.x, f.z);
    }
    // Abwehr
    const i = rg.indexOf(p), dO = this.d(p, o), skill = this.koennen(t), mensch = rg[0] && rg[0].mensch;
    if (this.phase === 'standard') { const f = this.platz(p, false), d = hyp(f.x - b.x, f.z - b.z), m = this.strasse ? 4 : 9.4; if (d < m) { f.x = b.x + (f.x - b.x) / (d || 1) * m; f.z = b.z + (f.z - b.z) / (d || 1) * m; } return this.hin(p, f.x, f.z); }
    const dicht = this.A(t, b.x) < 0.34, doppel = t.taktik > 0 || (this.diff.press > 0.95 && !t.mensch);
    if (i === 0 || (mensch && i === 1 && (dO > 4 || !rg[0].mensch.lade))) {
      const zu = i === 1 ? 4.2 : dO > 5 ? 1.2 : dicht ? 0.75 : 0.8, e = this.torPunkt(o, t, zu); p.denk = 0.05; this.hin(p, e.x, e.z, true); p.sprint = dO > 2.2 || hyp(o.vx, o.vz) > 5.4; if (i) return;
      const pr = this.diff.press * (t.mensch ? 0.8 : 1), freiB = this.d(p, b);
      if (freiB < 1.35 && p.sperre <= 0 && this.rnd() < 0.24 * pr * (0.6 + skill * 0.6)) this.tackling(p); else if (freiB > 1.4 && freiB < 2.7 && p.sperre <= 0 && o.sprint && this.rnd() < 0.05 * pr) { const vor = Math.sin(o.face) * (o.x - p.x) + Math.cos(o.face) * (o.z - p.z); if (vor < 1.2 || this.rnd() < 0.18) this.graetsche(p, Math.atan2(b.x + o.vx * 0.22 - p.x, b.z + o.vz * 0.22 - p.z)); } return;
    }
    if (i === 1 && (doppel || dicht || dO < 9)) { const e = this.torPunkt(o, t, dicht ? 3.2 : 5.5); return this.hin(p, e.x, e.z, dO > 7); }
    const f = this.platz(p, false); if (LINIE[p.rolle] <= 2) { let best = null, bs = this.strasse ? 9 : 11; for (const e of g.p) { if (e.gk || e === o || e.rot || e.deckT === this.t) continue; const d = hyp(e.x - f.x, e.z - f.z); if (d < bs) { bs = d; best = e; } } if (best) { best.deckT = this.t; const gx = this.eigX(t), d = hyp(gx - best.x, best.z) || 1, ab = dicht ? 1 : 2.4, mx = best.x + (gx - best.x) / d * ab + best.vx * 0.25, mz = best.z - best.z / d * ab + best.vz * 0.25, k = dicht ? 0.85 : 0.5; f.x = mix(f.x, mx, k * (LINIE[p.rolle] === 1 ? 0.6 : 0.8)); f.z = mix(f.z, mz, k); if (best.vx * -t.dir > 5) p.nach = true; } }
    this.hin(p, f.x, f.z); if (p.nach) { p.sprint = true; p.nach = false; }
  }
  raumwert(t, x, z) { const gx = this.torX(t), d = hyp(gx - x, z * 0.9), ax = this.A(t, x), n = this.F.L / 100; return (t.mensch ? 0.28 : 0.02 + 0.3 * this.diff.ai) * ax + 0.55 * Math.exp(-d / (17 * n)) + 0.05 * ax * ax - 0.02 * Math.abs(z / this.W2) * ax; }
  druckAuf(p) { let m = 99; for (const e of this.gegen(p.team).p) if (!e.rot && e.z0 === 'frei') m = Math.min(m, this.d(e, p)); return m; }
  xg(p, x = p.x, z = p.z) { const gx = this.torX(p.team), dx = Math.abs(gx - x), h = this.F.GW / 2, w = Math.abs(Math.atan2(h - z, dx) - Math.atan2(-h - z, dx)), d = hyp(dx, z); return clamp(w * 0.85 * Math.exp(-d / (this.strasse ? 14 : 24)), 0, 0.8); }
  frei1(p, tx, tz, rad) { let n = 0; const dx = tx - p.x, dz = tz - p.z, l2 = dx * dx + dz * dz || 1; for (const e of this.gegen(p.team).p) { if (e.gk || e.rot) continue; const k = ((e.x - p.x) * dx + (e.z - p.z) * dz) / l2; if (k > 0.02 && k < 0.98 && hyp(p.x + dx * k - e.x, p.z + dz * k - e.z) < rad) n++; } return n; }
  passWahl(p, dx, dz, art, pw) {
    const t = p.team, g = this.gegen(t), aus = [], richt = dx != null, n = this.F.L / 100, eigen = this.raumwert(t, p.x, p.z);
    for (const q of t.p) {
      if (q === p || q.rot || q.z0 !== 'frei' || (q.akt && q.akt.fest)) continue; const d0 = this.d(p, q); if (d0 < 2.5 || d0 > (art === 'hoch' ? 62 : 46)) continue;
      const arten = richt ? [art] : ['flach', 'steil', 'hoch'];
      for (const a of arten) {
        if (q.gk && a !== 'flach') continue; const v = a === 'hoch' ? 17 : 13.5; let tt = d0 / v + 0.15, tx = q.x + q.vx * tt * 0.9, tz = q.z + q.vz * tt * 0.9;
        if (a === 'steil') { const lauf = this.t - q.lauf < 2.4 ? 1 : 0, vor = (richt && pw != null ? 4 + pw * 12 : 6.5 + lauf * 3.5) * n; let ex = t.dir, ez = -q.z / this.W2 * 0.3; if (hyp(q.vx, q.vz) > 3 && q.vx * t.dir > 0) { const l = hyp(q.vx, q.vz); ex = mix(ex, q.vx / l, 0.6); ez = mix(ez, q.vz / l, 0.6); } tx = q.x + q.vx * 0.3 + ex * vor; tz = q.z + q.vz * 0.3 + ez * vor; if (!richt && this.A(t, tx) < this.A(t, q.x) + 0.02) continue; }
        tx = clamp(tx, -this.L2 + 1.5, this.L2 - 1.5); tz = clamp(tz, -this.W2 + 1.2, this.W2 - 1.2); const d = hyp(tx - p.x, tz - p.z); if (d < 2) continue; let kegel = 0; if (richt) { const c = ((q.x - p.x) * dx + (q.z - p.z) * dz) / d0; if (c < 0.5) continue; kegel = c; }
        tt = d / v + 0.12; let sich = 9; for (const e of g.p) { if (e.rot || e.z0 === 'boden') continue; for (let k = a === 'hoch' ? 0.88 : 0.15; k <= 1.001; k += a === 'hoch' ? 0.12 : 0.17) { const x = mix(p.x, tx, k), z = mix(p.z, tz, k), m = this.erreich(e, x, z) - tt * k; if (m < sich) sich = m; } }
        const eig = this.erreich(q, tx, tz) - tt; if (a === 'steil' && eig > 0.7 && !richt) continue; let ab = 0; if (!this.strasse && !this.frisch && this.A(t, q.x) > Math.max(0.5, 1 - g.linie + (richt ? 0.004 : 0.011)) && this.A(t, q.x) > this.A(t, p.x)) ab = 1;
        let s = (this.raumwert(t, tx, tz) - eigen) * 3.2 + clamp(sich, -0.7, 0.55) * 1.0 - Math.max(0, eig) * 0.5 - (q.gk ? 0.5 : 0) - (a === 'hoch' ? 0.22 : 0) - d * 0.003 - ab * 1.4;
        if (richt) { s = kegel * kegel * 3.4 - d0 / 46 + clamp(sich, -0.6, 0.5) * 0.85 - ab * 0.35 - (q.gk ? 1.2 : 0); if (pw != null) s -= Math.abs(d0 - (5 + pw * 36 * n)) / 16; }
        aus.push({ q, a, tx, tz, d, s, sich });
      }
    }
    aus.sort((x, y) => y.s - x.s); return aus;
  }
  ballKI(p, dt) {
    if (p.denk > 0) { this.dribbel(p, dt); return; } const t = p.team, sk = this.koennen(t), dr = this.druckAuf(p), ax = this.A(t, p.x), halt = this.t - p.gotT; p.denk = 0.10 + (1.1 - sk) * 0.35 + this.rnd() * 0.08;
    const gx = this.torX(t), dg = hyp(gx - p.x, p.z); let xg = this.xg(p); const blk = this.frei1(p, gx, p.z * 0.3, 0.9); xg *= blk ? 0.5 : 1;
    if (t.kraft >= 100 && !t.mensch) { if (dg < (this.strasse ? 15 : 26) && Math.abs(p.z) < this.F.BW * 0.42 && blk < 2) { if (this.fabelkraft(t, p)) return; } else if (['sprint', 'stone'].includes(t.def.special.id) && ax > 0.5) this.fabelkraft(t, null); }
    const vz = clamp(xg * (this.strasse ? 2.4 : 3.3) * (0.7 + sk * 0.4) - 0.05 + (dg < 10 * this.F.L / 100 + 2 ? 0.25 : 0), 0, 0.95); if (xg > (this.strasse ? 0.09 : 0.055) && this.rnd() < vz && Math.abs(winkel(Math.atan2(gx - p.x, -p.z) - p.face)) < 1.9) { this.schuss(p, clamp(0.42 + dg / 48 + this.gauss() * 0.07, 0.35, 0.86), null, this.rnd() < 0.35 && dg > 12 && dg < 24); return; }
    const w = this.passWahl(p), best = w[0]; if (!best) { this.dribbel(p, dt); return; } const eng = dr < 2.2, reif = halt > 0.45;
    if (ax > 0.76 && Math.abs(p.z) > this.F.BW * 0.36 && !this.strasse && reif && this.rnd() < 0.4) { const z = t.p.filter(q => q !== p && !q.gk && this.A(t, q.x) > 0.83 && Math.abs(q.z) < 13); if (z.length) { const q = z[Math.floor(this.rnd() * z.length)]; this.passe(p, { q, a: 'hoch', tx: q.x + q.vx * 0.5, tz: q.z * 0.8 }, null, 'flanke'); return; } }
    const grenze = eng ? -0.05 : halt < 1 ? 0.85 : 0.62 - Math.min(0.34, (halt - 1) * 0.09); if (best.s > grenze - (1 - sk) * 0.1 && best.sich > -0.25 + (1 - sk) * -0.3) { this.passe(p, best); return; }
    if (eng && ax < 0.2 && !this.strasse && this.rnd() < 0.5) { this.schlag(p, t.dir * 30, -p.z * 0.4 + Math.sign(p.z || 1) * 14); return; }
    if (dr < 1.9 && ax > 0.4 && p.trickT <= 0 && this.rnd() < (this.strasse ? 0.35 : 0.12) * sk) { this.trick(p, Math.sin(p.face), Math.cos(p.face)); return; } this.dribbel(p, dt);
  }
  dribbel(p) { // beste von 12 Richtungen
    if (p.dribT > this.t) return; p.dribT = this.t + 0.1; const t = p.team, g = this.gegen(t); let bs = -1e9, bx = t.dir, bz = 0; const f0 = Math.atan2(p.vx, p.vz) || p.face;
    for (let i = 0; i < 14; i++) { const w = i / 14 * Math.PI * 2, dx = Math.sin(w), dz = Math.cos(w), x = p.x + dx * 6 * (this.strasse ? 0.55 : 1), z = p.z + dz * 6 * (this.strasse ? 0.55 : 1); if (Math.abs(x) > this.L2 - 0.8 || Math.abs(z) > this.W2 - 0.8) continue; let s = this.raumwert(t, x, z) * 9; for (const e of g.p) { if (e.rot || e.z0 !== 'frei') continue; const ex = e.x + e.vx * 0.35 - p.x, ez = e.z + e.vz * 0.35 - p.z, d = hyp(ex, ez); if (d > 9) continue; const k = clamp(ex * dx + ez * dz, 0, 6), q = hyp(p.x + dx * k - e.x - e.vx * 0.35, p.z + dz * k - e.z - e.vz * 0.35); s -= Math.max(0, 3.2 - q) * 0.42 * (d < 4.5 ? 1.5 : 0.8); } s += Math.cos(w - f0) * 0.22; if (s > bs) { bs = s; bx = dx; bz = dz; } }
    p.tx = p.x + bx * 5; p.tz = p.z + bz * 5; p.ziel = true; let vorn = 99; for (const e of g.p) { const k = (e.x - p.x) * bx + (e.z - p.z) * bz; if (k > 0 && !e.gk) vorn = Math.min(vorn, this.d(e, p)); } p.sprint = vorn > 5.5 && p.aus > 0.25; const dr = this.druckAuf(p); p.schild = dr < 1.3 && vorn < 2;
  }

  // ---------- Schießen und Passen ----------
  loese(x, y, z, tx, ty, tz, v, dreh) { // Startgeschwindigkeit, damit der Ball (mit Luft und Drall) das Ziel trifft
    let w = Math.atan2(tz - z, tx - x), D = hyp(tx - x, tz - z) || 0.1, el = Math.atan2(ty - y, D) + 0.5 * G * D / (v * v), q = {}; const w0 = w;
    for (let n = 0; n < 6; n++) { q.x = x; q.y = y; q.z = z; q.vx = Math.cos(el) * Math.cos(w) * v; q.vz = Math.cos(el) * Math.sin(w) * v; q.vy = Math.sin(el) * v; q.dreh = dreh || 0; let px, py, pz, a = 0, i = 0; do { px = q.x; py = q.y; pz = q.z; const auf = this.physik(q, 1 / 60); a = (q.x - x) * Math.cos(w0) + (q.z - z) * Math.sin(w0); if (auf && ty > 0.5) break; } while (a < D && ++i < 150); const a0 = (px - x) * Math.cos(w0) + (pz - z) * Math.sin(w0), k = clamp((D - a0) / ((a - a0) || 1), 0, 1), ey = mix(py, q.y, k) - ty, es = -(mix(px, q.x, k) - tx) * Math.sin(w0) + (mix(pz, q.z, k) - tz) * Math.cos(w0); w -= es / D; el = clamp(el - ey / D * 0.9, -0.5, 1.1); }
    return [Math.cos(el) * Math.cos(w) * v, Math.sin(el) * v, Math.cos(el) * Math.sin(w) * v];
  }
  tritt(p, vx, vy, vz, dreh, art, kraft) {
    const b = this.ball; b.owner = null; b.vx = vx; b.vy = vy; b.vz = vz; b.dreh = dreh || 0; b.last = p.ti; b.assist = b.lastP && b.lastP !== p && b.lastP.ti === p.ti ? b.lastP : b.assist && b.assist.ti === p.ti ? b.assist : null; b.lastP = p; b.netz = 0; b.art = null; b.y = Math.max(b.y, R); p.sperre = 0.38; p.haelt = 0; if (p.z0 === 'haelt') p.z0 = 'frei';
    this.frisch = this.std ? this.std.typ : null; if (this.phase === 'standard') { this.phase = 'spiel'; this.std = null; this.alle.forEach(q => { q.mauer = 0; }); }
    // Abseitsstellung im Moment des Abspiels
    this.abs = null; if (!this.strasse && this.mode === 'match' && !['einwurf', 'ecke', 'abstoss'].includes(this.frisch)) { const g = this.gegen(p.team), gr = 1 - g.letzter, bx = this.A(p.team, b.x); this.abs = { ti: p.ti, wer: p.team.p.filter(q => q !== p && !q.rot && this.A(p.team, q.x) > Math.max(0.5, gr + 0.0025, bx)), t: this.t }; } this.frisch = null;
    this.ev('tritt', { p, art, kraft, x: b.x, y: b.y, z: b.z });
  }
  /** Ausholen: Bewegung so starten, dass der Fuß den Ball nach `zeit` trifft, dann fn */
  aushol(p, clip, zeit, fn, art) { const a = this.aktion(p, clip, { kontakt: zeit, fn: () => { if (this.ball.owner === p) fn(); }, art: art || 'tritt', fest: 0.35, fade: 0.09 }); a.d = Math.min(a.d, a.treff + 0.42); a.kontakt = a.treff; return a; }
  passRichtung(p, dx, dz, art, pw) {
    if (p.akt && p.akt.art === 'tritt') return; const l = hyp(dx, dz) || 1; dx /= l; dz /= l; const w = this.passWahl(p, dx, dz, art, pw); if (w[0]) return this.passe(p, w[0], pw);
    const n = this.F.L / 100, d = (art === 'hoch' ? 26 : 16) * (pw == null ? 1 : 0.6 + pw) * Math.max(0.5, n); this.schlag(p, dx * d, dz * d, art !== 'hoch');
  }
  schlag(p, ex, ez, flach) { this.schwung(p, Math.atan2(ex, ez), flach ? 'pass' : 'flanke', () => { const b = this.ball, d = hyp(ex, ez) || 1; if (flach) this.tritt(p, ex / d * 14, 0.4, ez / d * 14, 0, 'pass', 0.4); else { const v = Math.min(26, 11 + d * 0.42), k = this.loese(b.x, b.y, b.z, p.x + ex, 1, p.z + ez, v, 0); this.tritt(p, k[0], Math.max(6, k[1]), k[2], 0, 'hoch', 0.7); } p.team.st.paesse++; }); }
  schwung(p, f, clip, fn) {
    if (p.z0 === 'haelt') { p.face = f; const roll = clip === 'pass'; this.aktion(p, roll ? 'tw_wurf' : 'schuss2', { kontakt: 0.3, fn, art: 'tritt', fade: 0.12 }); p.akt.wurf = roll; return; }
    if (this.std && this.std.typ === 'einwurf') { p.face = f; this.aktion(p, 'einwurf', { kontakt: 0.28, fn, art: 'tritt' }); return; }
    let r = winkel(f - p.face); const hacke = Math.abs(r) > 2.2 && clip === 'pass' && !this.std; if (hacke) { this.aushol(p, 'hacke', 0.13, fn); return; } p.dreh1 = f; this.aushol(p, clip + (r > 0.7 && this.CL[clip + '_r'] ? '_r' : ''), clip === 'pass' ? 0.115 : 0.17, fn);
  }
  passe(p, w, pw, clip) {
    if (p.akt && p.akt.art === 'tritt') return; const t = p.team, q = w.q; this.schwung(p, Math.atan2(w.tx - p.x, w.tz - p.z), clip || (w.a === 'hoch' ? 'flanke' : 'pass'), () => {
      const b = this.ball, gen = p.mensch || (t.mensch && this.humans.length) ? 0.95 : this.diff.acc, fe = (1.16 - p.st.pass / 100) * (1.3 - gen) * 0.36 * (this.druckAuf(p) < 1.6 ? 1.35 : 1); let tx = w.tx, tz = w.tz; const dv = 0.12; tx += q.vx * dv; tz += q.vz * dv; const d = hyp(tx - b.x, tz - b.z) || 1, wi = Math.atan2(tz - b.z, tx - b.x) + this.gauss() * fe * 0.42, dist = d * (1 + this.gauss() * fe * 0.3), cx = Math.cos(wi), cz = Math.sin(wi);
      if (w.a === 'hoch') { const v = clamp(9.5 + d * 0.33, 11, 25), dr = clip === 'flanke' ? -Math.sign(b.z || 1) * p.team.dir * 0.22 : 0, k = this.loese(b.x, b.y, b.z, b.x + cx * dist, clip === 'flanke' ? 1.75 : 0.9, b.z + cz * dist, v, dr); const lift = Math.max(k[1], v * 0.30); this.tritt(p, k[0], lift, k[2], dr, 'hoch', 0.6); }
      else { let v = w.a === 'steil' ? 3.4 : 6.2; for (let s = 0; s < dist; s += 0.5) v += (1.5 + v * 0.36) * 0.5 / v + 0.0105 * v * 0.5; v = clamp(v * (pw != null ? 0.94 + pw * 0.16 : 1), 8, 25); this.tritt(p, cx * v, 0.35, cz * v, 0, w.a, 0.3 + v / 60); }
      t.st.paesse++; b.von = p; b.zu = q; if (!q.gk) q.erw = { t: 3.2 }; p.lauf = this.A(t, p.x) > 0.4 && this.rnd() < 0.5 && !p.mensch ? this.t : p.lauf; if (p.mensch && !q.gk) this.gib(p.mensch, q); else if (p.gk) this.menschFuer(q); this.ev('pass', { p, q, art: w.a });
    });
  }
  /** Zielpunkt im Tor (y,z) mit Streuung */
  torZiel(p, pw, ziel, fin, o = {}) {
    const t = p.team, b = this.ball, k = this.gegen(t).p[0], h = this.F.GW / 2, d = hyp(this.torX(t) - b.x, b.z), kz = k && !k.rot ? k.z : 0; let z = ziel != null ? clamp(ziel * 1.05, -1, 1) * (h - 0.38) : (kz > b.z * 0.12 ? -1 : 1) * (h - 0.38) * this.zw(0.72, 0.98); if (ziel != null && Math.abs(ziel) < 0.22) z = (kz > 0 ? -1 : 1) * (h * 0.45);
    let y = fin ? 0.35 + pw * 1.45 : 0.18 + Math.pow(pw, 1.35) * (this.F.GH - 0.35); if (ziel == null) y = this.rnd() < 0.5 ? this.zw(0.2, 0.6) : this.zw(1, this.F.GH - 0.3);
    const gen = p.mensch ? 0.93 : this.diff.acc, dr = this.druckAuf(p); let s = (0.010 + (1.06 - p.st.schuss / 100) * 0.085) * (1.42 - gen * 0.5) * (6 + d) * (0.72 + pw * 0.5) * (1 + Math.max(0, 2 - dr) * 0.28) * (fin ? 0.72 : 1) * (o.streu || 1) * (p.mensch ? 1 : 1.75); z += this.gauss() * s; y += this.gauss() * s * 0.5; if (pw > 0.9 && !fin) y += (pw - 0.9) * 16 * this.rnd(); return { z, y: Math.max(R, y), d };
  }
  schuss(p, pw, ziel, fin) {
    if (p.akt && p.akt.art === 'tritt') return; const t = p.team, gx = this.torX(t), f = Math.atan2(gx - p.x, (ziel || 0) * 3 - p.z), wild = pw > 0.55 && !fin, ein = this.std ? 0.3 : wild ? 0.2 : 0.15;
    if (p.z0 === 'haelt') { this.schlag(p, t.dir * (30 + pw * 26), (ziel || 0) * 14); return; }
    p.dreh1 = f; const r = winkel(f - p.face); this.aushol(p, (fin ? 'flanke' : wild ? 'schuss' : 'schuss2') + (r > 0.6 && !fin ? '_r' : ''), ein, () => this.abzug(p, pw, ziel, fin)); this.ev('ansatz', { p, pw });
  }
  abzug(p, pw, ziel, fin, o = {}) {
    const t = p.team, b = this.ball, z = this.torZiel(p, pw, ziel, fin, o), gx = this.torX(t); let v = (16.5 + pw * 14.5) * (0.86 + p.st.schuss / 100 * 0.2) * (fin ? 0.84 : 1) * (o.v || 1), dreh = fin ? -Math.sign((z.z - b.z) || 1) * t.dir * 0.42 : this.gauss() * 0.05; if (o.dreh != null) dreh = o.dreh;
    const k = this.loese(b.x, b.y, b.z, gx, z.y, z.z, v, dreh), xg = this.xg(p, b.x, b.z); this.tritt(p, k[0], k[1], k[2], dreh, 'schuss', pw); b.shot++; b.shotT = this.t; b.xg = xg; t.st.schuss++; t.st.xg += xg; if (Math.abs(z.z) < this.F.GW / 2 && z.y < this.F.GH) t.st.aufs++; t.kraft = Math.min(100, t.kraft + 5); this.ev('schuss', { p, pw, xg, art: o.art || null, clip: o.clip }); return b;
  }

  // ---------- Fabelkraft: Spezialschuss und Teamkräfte ----------
  fabelkraft(t, p) {
    if (t.kraft < 100 || this.phase !== 'spiel') return false; const b = this.ball, g = this.gegen(t), sp = t.def.special;
    if (p && b.owner === p && !p.gk && hyp(this.torX(t) - p.x, p.z) < (this.strasse ? 22 : 38) && !(p.akt && p.akt.art === 'tritt')) { // Fabelschuss mit Filmszene
      t.kraft = 0; p.face = Math.atan2(this.torX(t) - p.x, -p.z); this.fs = { p, ziel: p.mensch && hyp(p.mensch.mx || 0, p.mensch.mz || 0) > 0.3 ? p.mensch.mz : null }; this.aktion(p, 'ausholen', { fest: 1, art: 'fabel' }); this.ev('fabelschuss', { p, t }); return true;
    }
    t.kraft = 0; const id = sp.id; if (id === 'sprint') t.fx.boost = 7; else if (id === 'roar') g.fx.langsam = 5; else if (id === 'freeze') g.fx.eis = 2.8; else if (id === 'stone') t.fx.stein = 9; else if (id === 'wall') t.fx.wall = 14; else if (id === 'thunder') t.fx.boost = 5; else if (id === 'magic') { t.fx.magie = 9; } else { t.fx.glut = 8; } this.ev('kraft', { t }); return true;
  }
  /** nach der Filmszene von der Regie aufgerufen (oder sofort im Test) */
  fabelSchuss() {
    const f = this.fs; if (!f) return; this.fs = null; const p = f.p, t = p.team, b = this.ball; if (this.phase !== 'spiel') return; b.owner = p; b.x = p.x + Math.sin(p.face) * 0.5; b.z = p.z + Math.cos(p.face) * 0.5; b.y = 0.3; p.akt = null; p.z0 = 'frei'; this.aktion(p, 'schuss', { kontakt: 0, fest: 0.5, fade: 0.05 });
    this.abzug(p, 0.8, f.ziel, false, { v: 1.12, streu: 0.3, dreh: t.def.schuss.kurve ? (this.rnd() < 0.5 ? -1 : 1) * t.def.schuss.kurve : 0, art: 'fabel' }); b.art = t.def.schuss.id; b.artP = p;
    for (const e of this.gegen(t).p) if (!e.gk && !e.rot && this.d(e, p) < 3.2) this.umwerfen(e, p.face, 0.4); // Druckwelle
  }

  // ---------- Tricks ----------
  trick(p, dx, dz) {
    if (p.trickT > 0 || p.akt || p.aus < 0.08) return; const b = this.ball, l = hyp(dx, dz), vor = l > 0.2 ? (dx * Math.sin(p.face) + dz * Math.cos(p.face)) / l : 0, tempo = hyp(p.vx, p.vz); p.trickT = 0.9; p.aus = Math.max(0, p.aus - 0.07); let art;
    if (l > 0.2 && vor < -0.4) { art = 'hacke'; p.face = Math.atan2(dx, dz); p.bf = p.face; p.vx = dx / l * 3; p.vz = dz / l * 3; p.burst = 0.6; this.aktion(p, 'uebersteiger', { v: 1.6, fest: 0.2, d: 0.3 }); }
    else if (p.sprint && vor > 0.5 && tempo > 4.5) { art = 'regenbogen'; this.aktion(p, 'regenbogen', { v: 1.15, fest: 0.2, fn: () => { if (b.owner !== p) return; const v = hyp(p.vx, p.vz) + 2.2; this.tritt(p, Math.sin(p.face) * v, 6.3, Math.cos(p.face) * v, 0, 'trick', 0.3); p.sperre = 0.5; p.erw = { t: 1.8 }; b.trick = p; } }); p.burst = 1.1; }
    else if (l < 0.2 && tempo < 1.2) { art = 'jonglieren'; this.aktion(p, 'jonglieren', { fest: 1, d: 0.85, art: 'jong' }); }
    else { art = 'uebersteiger'; this.aktion(p, 'uebersteiger', { v: 1.25, fest: 0.1 }); p.burst = 0.75; }
    let n = 0; for (const e of this.gegen(p.team).p) { if (e.gk || !this.kannLaufen(e)) continue; const d = this.d(e, p); if (d < 2.6 && this.rnd() < 0.42 + (p.st.tempo - e.st.abwehr) / 160 + (e.mensch ? -0.1 : 0) - (this.diff.ai - 0.85) * (e.team.mensch ? 0 : 0.5)) { e.getaeuscht = 0.75; e.sperre = Math.max(e.sperre, 0.7); n++; } } const pk = (art === 'regenbogen' ? 9 : art === 'jonglieren' ? 7 : 5) + n * 9; p.team.kraft = Math.min(100, p.team.kraft + pk * (this.strasse ? 1 : 0.5)); p.team.trick += pk * 10; this.ev('trick', { p, art, n, pk });
  }

  // ---------- Bewegung ----------
  bewegen(dt) {
    const ps = this.alle, b = this.ball;
    for (const p of ps) {
      if (p.rot && p.weg) continue; if (p.sperre > 0) p.sperre -= dt; if (p.trickT > 0) p.trickT -= dt; if (p.burst > 0) p.burst -= dt; if (p.getaeuscht > 0) p.getaeuscht -= dt;
      const a = p.akt; if (a) { const vor = a.t; a.t += dt * a.v; if (a.fn && vor < (a.treff || 0) + 1e-6 && a.t >= (a.treff || 0)) { const f = a.fn; a.fn = null; f(); } if (a === p.akt && ((!a.loop && a.t >= a.d) || (a.loop && a.t - a.t0 >= a.d * (a.halt ? 1e9 : 1)))) this.aktEnde(p); }
      if (p.z0 === 'rutsch' || p.z0 === 'boden' || p.z0 === 'hecht') { const br = p.z0 === 'rutsch' ? 1.9 : p.z0 === 'hecht' ? 0 : 3.2; const k = Math.exp(-br * dt); p.vx *= k; p.vz *= k; p.x += p.vx * dt; p.z += p.vz * dt; if (p.z0 === 'rutsch') this.rutschTreffer(p); this.rand(p); continue; }
      if (p.z0 === 'haelt') { p.vx *= 0.8; p.vz *= 0.8; p.x += p.vx * dt; p.z += p.vz * dt; continue; }
      let mx = this.tempo(p), wx = 0, wz = 0; if (p.getaeuscht > 0) mx *= 0.25; if (p.akt && p.akt.fest) mx *= 1 - p.akt.fest;
      if (p.ziel) { const ex = p.tx - p.x, ez = p.tz - p.z, d = hyp(ex, ez); if (d > 0.12) { const s = Math.min(mx, d * (p.sprint ? 5 : 2.6)); wx = ex / d * s; wz = ez / d * s; } } else { wx = p.wx * mx; wz = p.wz * mx; }
      const v = hyp(p.vx, p.vz), ax = wx - p.vx, az = wz - p.vz, al = hyp(ax, az), br = wx * p.vx + wz * p.vz < 0, m = (br ? 17 : 15 - v * 0.95) * (0.85 + p.st.tempo * 0.0025) * dt; if (al > m) { p.vx += ax / al * m; p.vz += az / al * m; } else { p.vx = wx; p.vz = wz; }
      p.x += p.vx * dt; p.z += p.vz * dt; const sp = hyp(p.vx, p.vz); if (p.sprint && sp > 5) p.aus = Math.max(0, p.aus - dt * 0.062); else p.aus = Math.min(1, p.aus + dt * (sp < 2 ? 0.07 : 0.035));
      if (p.dreh1 != null && p.akt) { p.face += clamp(winkel(p.dreh1 - p.face), -dt * 11, dt * 11); } else { p.dreh1 = null; let f = p.face, r = 11; const zb = Math.atan2(b.x - p.x, b.z - p.z); if (b.owner !== p && !p.ruecken && sp < 3.4 && (p.gk || this.d(p, b) < 16 || sp < 0.8)) { f = zb; r = 7; } else if (sp > 0.5) { f = Math.atan2(p.vx, p.vz); r = b.owner === p ? 10 : 12; } if (!(this.std && this.std.wer === p && p.mensch)) p.face += clamp(winkel(f - p.face), -dt * r, dt * r); }
      this.rand(p);
    }
    for (let i = 0; i < ps.length; i++) { const a = ps[i]; if (a.rot) continue; for (let j = i + 1; j < ps.length; j++) { const c = ps[j]; if (c.rot) continue; const dx = c.x - a.x, dz = c.z - a.z, m = 0.42 * (a.s + c.s); if (dx > m || dx < -m || dz > m || dz < -m) continue; const d2 = dx * dx + dz * dz; if (d2 >= m * m || d2 < 1e-6) continue; if (a.z0 === 'boden' || c.z0 === 'boden' || a.z0 === 'rutsch' || c.z0 === 'rutsch') continue; const d = Math.sqrt(d2), u = (m - d) * 0.5, ma = a === b.owner && a.schild ? 0.25 : 1, mc = c === b.owner && c.schild ? 0.25 : 1; a.x -= dx / d * u * ma; a.z -= dz / d * u * ma; c.x += dx / d * u * mc; c.z += dz / d * u * mc; } }
  }
  rand(p) { const m = this.F.bande ? -0.35 : 3.5; p.x = clamp(p.x, -this.L2 - m, this.L2 + m); p.z = clamp(p.z, -this.W2 - m, this.W2 + m); }
  aktEnde(p) {
    const a = p.akt; p.akt = null; p.dreh1 = null; if (a.w) { const s = p.hh, lx = a.ex * s, lz = a.ez * s, c = Math.cos(p.face), n = Math.sin(p.face); p.x += lx * c + lz * n; p.z += -lx * n + lz * c; p.vx = p.vz = 0; } p.seq++;
    if (a.danach) { a.danach(); return; } if (p.z0 === 'rutsch') { p.z0 = 'frei'; p.sperre = 0.35; p.vx = p.vz = 0; } else if (p.z0 === 'hecht') { p.z0 = this.ball.owner === p ? 'haelt' : 'frei'; p.tw = null; if (p.z0 === 'haelt') p.haelt = 0; } else if (p.z0 === 'boden') { if (a.clip !== 'aufstehen') this.aktion(p, 'aufstehen', { v: 1.7, fade: 0.25, d: 1.25 }); else { p.z0 = 'frei'; p.sperre = 0.2; } }
  }
  nebenbei(dt) { for (const p of this.alle) { if (p.rot) { if (!p.weg) { p.ziel = true; p.tx = 0; p.tz = this.W2 + 3; p.sprint = false; if (Math.abs(p.z) > this.W2 + 2.6) p.weg = true; } continue; } if (p.gk && p.z0 === 'frei' && this.phase !== 'tor') this.twStand(p); else if (p.jubelZiel) { p.ziel = true; p.tx = p.jubelZiel.x; p.tz = p.jubelZiel.z; p.sprint = p.jubelZiel.s; } else if (this.phase === 'tot') { p.ziel = false; p.wx = p.wz = 0; } else { p.ziel = false; p.wx = p.wz = 0; } } void dt; }

  // ---------- Ball ----------
  ballSchritt(dt) {
    const b = this.ball, o = b.owner; b.px = b.x; b.pz = b.z; b.py = b.y;
    if (o) {
      const c = Math.cos(o.face), s = Math.sin(o.face); b.vx = o.vx; b.vz = o.vz; b.vy = 0;
      if (o.z0 === 'haelt' || o.z0 === 'hecht') { const a = o.akt; b.halt = 1; if (o.z0 === 'haelt') { b.x = o.x + s * 0.34 * o.s; b.z = o.z + c * 0.34 * o.s; b.y = 1.14 * o.s; } void a; return; } // die Regie setzt den Ball in die Hände
      if (this.std && this.std.wer === o) { if (this.std.typ === 'einwurf') { b.x = o.x + s * 0.1; b.z = o.z + c * 0.1; b.y = 1.95 * o.s; } else { b.x = this.std.x; b.z = this.std.z; b.y = R; if (o.mensch || !(o.akt && o.akt.art === 'tritt')) { const ab = o.akt ? 0.5 : this.std.typ === 'elfmeter' || this.std.typ === 'freistoss' ? 1.9 : 0.75; const u = o.akt ? clamp((o.akt.t - o.akt.t0) / Math.max(0.05, o.akt.treff - o.akt.t0), 0, 1) : 0, r = mix(ab, 0.5, u); void r; o.x = b.x - s * ab; o.z = b.z - c * ab; } } return; }
      b.halt = 0; const v = hyp(o.vx, o.vz), eng = o.schild ? 0.35 : 1; o.tph += dt * (o.sprint ? 1.75 : 2.5) * clamp(v / 4, 0.25, 1.3); if (o.tph >= 1) { o.tph %= 1; if (v > 1.5) this.ev('beruehr', { p: o }); }
      const u = o.tph, hub = Math.sin(Math.PI * Math.pow(u, 0.7)); o.off = (0.44 + clamp(v / 8, 0, 1) * (o.sprint ? 0.95 : 0.34) * hub * eng) * (0.6 + 0.4 * o.s); if (o.akt && o.akt.art === 'tritt') o.off = Math.min(o.off, 0.55); o.bf += clamp(winkel(o.face - o.bf), -dt * 13, dt * 13); let sx = 0; if (o.schild) sx = 0.3;
      const tx = o.x + Math.sin(o.bf) * o.off + c * sx, tz = o.z + Math.cos(o.bf) * o.off - s * sx, k = Math.min(1, dt * 22); b.x += (tx - b.x) * k; b.z += (tz - b.z) * k; if (o.akt && o.akt.art === 'jong') { const ph = ((o.akt.t % 0.62) / 0.62); b.y = 0.55 + Math.sin(ph * Math.PI) * 0.8; } else b.y = Math.max(R, b.y - dt * 7);
      if (this.phase === 'spiel') { this.regeln(b); if (this.phase !== 'spiel') { b.owner = null; } } if (this.F.bande) { b.x = clamp(b.x, -this.L2 + R, this.L2 - R); b.z = clamp(b.z, -this.W2 + R, this.W2 - R); } return;
    }
    const n = Math.max(1, Math.ceil(hyp(b.vx, b.vz) * dt / 0.28)), h = dt / n;
    for (let i = 0; i < n; i++) {
      const vx = b.x, vz = b.z; let auf = this.physik(b, h); if (b.art === 'schlange') b.vz += Math.sin((this.t - b.shotT) * 11) * 62 * h; if (auf > 2.5) this.ev('auf', { v: auf, x: b.x, z: b.z }); const w = this.waende(b); if (w > 2) this.ev('bande', { v: w, x: b.x, z: b.z }); this.rahmen(b); b.px = vx; b.pz = vz; if (this.phase === 'spiel') this.regeln(b); if (this.phase !== 'spiel' && !b.netz) { b.vx *= 0.985; b.vz *= 0.985; } this.netz(b); }
  }
  rahmen(b) {
    const h = this.F.GW / 2, H = this.F.GH, r = R + 0.06; for (const s of [-1, 1]) { const gx = s * this.L2; if (Math.abs(b.x - gx) > 0.6) continue; let tr = 0;
      if (b.y < H + r) for (const pz of [-h, h]) { const dx = b.x - gx, dz = b.z - pz, d = hyp(dx, dz); if (d < r && d > 1e-4) { const nx = dx / d, nz = dz / d, vn = b.vx * nx + b.vz * nz; if (vn < 0) { b.vx -= 1.72 * vn * nx; b.vz -= 1.72 * vn * nz; tr = -vn; } b.x = gx + nx * r; b.z = pz + nz * r; } }
      if (Math.abs(b.z) < h) { const dx = b.x - gx, dy = b.y - H, d = hyp(dx, dy); if (d < r && d > 1e-4) { const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 1.68 * vn * nx; b.vy -= 1.68 * vn * ny; tr = -vn; } b.x = gx + nx * r; b.y = H + ny * r; } }
      if (tr > 3) { b.dreh = 0; b.art = null; this.ev('pfosten', { v: tr, s, latte: b.y > H - 0.3 }); } }
  }
  netz(b) { if (!b.netz) { // Außennetz
      const T = this.F.bande ? 1.1 : 2.1; for (const s of [-1, 1]) { const ax = (b.x - s * this.L2) * s; if (!this.F.bande && ax > 0.1 && ax < T && b.y < this.F.GH && Math.abs(Math.abs(b.z) - this.F.GW / 2) < 0.2 && this.phase !== 'spiel') { b.vz *= -0.25; b.vx *= 0.5; b.z = Math.sign(b.z) * (this.F.GW / 2 + 0.22); this.ev('netz', { s, x: b.x, y: b.y, z: b.z, v: 4, aussen: true }); } } return; }
    const s = b.netz, T = (this.F.bande ? 1.05 : 2.0), h = this.F.GW / 2 - R, tief = T - clamp((b.y - 0.8) / this.F.GH, 0, 1) * 0.9, ax = (b.x - s * this.L2) * s; if (ax > tief - R) { if (b.vx * s > 2) this.ev('netz', { s, x: b.x, y: b.y, z: b.z, v: b.vx * s }); b.x = s * this.L2 + s * (tief - R); b.vx *= -0.12; b.vz *= 0.4; b.vy *= 0.6; } if (ax < R && b.vx * s < 0) { b.vx *= -0.2; b.x = s * (this.L2 + R); } if (Math.abs(b.z) > h) { if (Math.abs(b.vz) > 2) this.ev('netz', { s, x: b.x, y: b.y, z: b.z, v: Math.abs(b.vz), seite: Math.sign(b.z) }); b.z = Math.sign(b.z) * h; b.vz *= -0.15; b.vx *= 0.5; } if (b.y > this.F.GH - R) { b.y = this.F.GH - R; b.vy = -Math.abs(b.vy) * 0.2; } b.dreh = 0; }
  regeln(b) {
    if (this.phase !== 'spiel') return; const h = this.F.GW / 2; for (const s of [-1, 1]) { const g = s * (this.L2 + R * 0.6); if ((b.px - g) * s < 0 && (b.x - g) * s >= 0 && Math.abs(b.z) < h && b.y < this.F.GH) { b.netz = s; const t = this.teams.find(q => this.torX(q) * s > 0); this.tor(t); return; } }
    if (this.F.bande) { if (Math.abs(b.z) > this.W2 + 1 || Math.abs(b.x) > this.L2 + 2.5) this.tot('einwurf', 1 - b.last, clamp(b.x, -this.L2 + 3, this.L2 - 3), clamp(b.z, -this.W2 + 1, this.W2 - 1)); return; }
    if (Math.abs(b.x) > this.L2 + R) { const s = Math.sign(b.x), v = this.teams.find(q => this.eigX(q) * s > 0); if (b.shotT > this.t - 3 && b.last !== v.idx) this.ev('daneben', { p: b.lastP, knapp: Math.abs(b.z) < h + 1.6 && b.y < this.F.GH + 1.6 }); if (b.last === v.idx && this.mode !== 'elfer') { this.teams[1 - v.idx].st.ecken++; this.tot('ecke', 1 - v.idx, s * (this.L2 - 0.25), Math.sign(b.z || 1) * (this.W2 - 0.25)); } else this.tot('abstoss', v.idx, s * (this.L2 - this.F.SD), Math.sign(b.z || 1) * 5); return; }
    if (Math.abs(b.z) > this.W2 + R) this.tot('einwurf', 1 - b.last, clamp(b.x, -this.L2 + 1, this.L2 - 1), Math.sign(b.z) * this.W2);
  }

  // ---------- Ballbesitz, Luftspiel, Zweikampf ----------
  nimm(p, hoch) {
    const b = this.ball, von = b.von; if (this.abs && this.abs.ti === p.ti && this.abs.wer.includes(p)) { this.abs = null; p.team.st.abseits++; this.ev('abseits', { p }); this.tot('freistoss', 1 - p.ti, p.x, p.z, 'abseits'); return; } this.abs = null;
    if (von && von.ti === p.ti && von !== p) { p.team.st.an++; p.team.kraft = Math.min(100, p.team.kraft + 0.8); } if (b.trick === p) { this.ev('trickOk', { p }); } b.trick = null; if (b.shotT > this.t - 2 && b.last !== p.ti && !p.gk) this.ev('block', { p }); const wechselB = b.last !== p.ti; b.owner = p; b.von = b.zu = null; b.dreh = 0; b.art = null; if (wechselB) b.assist = null; b.last = p.ti; if (b.lastP !== p) { b.assist = !wechselB && b.lastP && b.lastP.ti === p.ti ? b.lastP : b.assist; b.lastP = p; } p.gotT = this.t; p.erw = null; p.ziel = false; p.tph = 0.2; p.bf = Math.atan2(b.x - p.x, b.z - p.z); p.denk = p.mensch ? 0 : 0.12 + (1 - this.koennen(p.team)) * 0.25; this.teams[p.ti].p.forEach(q => { q.erw = null; });
    if (p.gk && this.imRaum(p.team, p.x, p.z)) { p.z0 = p.z0 === 'hecht' ? 'hecht' : 'haelt'; p.haelt = 0; if (p.z0 === 'haelt') { this.aktion(p, 'tw_fang', { t0: 0.12, fade: 0.08 }); } } else { this.menschFuer(p); if (hoch || b.y > 0.7) { p.vx *= 0.6; p.vz *= 0.6; this.ev('annahme', { p, hoch: true }); } else this.ev('annahme', { p }); }
    if (wechselB) this.ev('besitz', { p }); const h = p.mensch; if (h && h.q) { const q = h.q; h.q = null; const bew = hyp(h.mx, h.mz) > 0.15, dx = bew ? h.mx : Math.sin(p.face), dz = bew ? h.mz : Math.cos(p.face); if (q.k === 'schuss') this.schuss(p, q.pw, bew ? h.mz : null, q.fin); else this.passRichtung(p, dx, dz, q.k); h.lade = -1; }
  }
  besitz(dt) {
    const b = this.ball; if (b.owner) { this.koerper(dt); return; } let best = null, bd = 9; for (const p of this.alle) { if (p.sperre > 0 || p.rot || p.z0 !== 'frei' || (p.akt && p.akt.fest === 1)) continue; const d = this.d(p, b), tw = p.gk && this.imRaum(p.team, b.x, b.z), rad = (tw ? 0.95 : p.erw || p.mensch ? 0.85 : 0.72) * (0.5 + 0.5 * p.s), hm = tw ? 2.3 : 1.2; if (d < rad && b.y < hm * p.s && d < bd) { bd = d; best = p; } } if (!best) return;
    const v = hyp(b.vx, b.vy, b.vz), fremd = b.last !== best.ti; if (best.gk && fremd && b.shotT > this.t - 2 && best.tw && best.tw.id === b.shot && best.tw.vorbei) return;
    if (!best.gk && v > 15 && fremd) { // Schuss/Pass abgefälscht oder geblockt
      const k = this.rnd(); best.sperre = 0.35; b.last = best.ti; b.lastP = best; b.von = null; this.abs = null; if (k < 0.3 + best.st.abwehr / 400 || v < 18) { b.vx = b.vx * 0.22 + this.gauss() * 2; b.vz = b.vz * 0.22 + this.gauss() * 2; b.vy = this.zw(0.5, 3); } else { const w = this.gauss() * 0.5, c = Math.cos(w), s = Math.sin(w), x = b.vx; b.vx = (x * c - b.vz * s) * -0.25; b.vz = (x * s + b.vz * c) * 0.6; b.vy = this.zw(1, 5); } b.art = null; b.dreh = 0; this.ev('abpraller', { p: best, v }); return; }
    if (!best.gk && v > 11 && !fremd && this.rnd() > 0.62 + best.st.pass / 250 + (best.mensch ? 0.15 : this.diff.ai * 0.1)) { best.sperre = 0.22; b.vx *= 0.35; b.vz *= 0.35; b.vy = 1.4; b.last = best.ti; this.ev('abpraller', { p: best, v: 6 }); return; } // Ball verspringt
    this.nimm(best);
  }
  koerper(dt) { const b = this.ball, o = b.owner; if (o.gk || o.z0 !== 'frei' || (o.akt && o.akt.art === 'fabel') || o.team.fx.stein > 0) return; for (const e of this.gegen(o.team).p) { if (e.rot || !this.kannLaufen(e) || e.sperre > 0 || e.getaeuscht > 0) continue; const db = this.d(e, b); if (db < 0.5 && db < o.off * 0.95) { const w = (o.schild ? 0.6 : 2.6) * (o.burst > 0 ? 0.35 : 1) * (0.5 + e.st.abwehr / 140) * (e.team.mensch ? 1 : 0.55 + this.diff.ai * 0.5); if (this.rnd() < w * dt * 2) { this.gewinn(e, o); return; } } } }
  gewinn(e, o) { const b = this.ball; o.sperre = 0.55; e.team.st.zwk++; e.team.kraft = Math.min(100, e.team.kraft + 5); this.ev('zweikampf', { p: e, o }); b.last = e.ti; b.lastP = e; b.owner = null; this.nimm(e); }
  tackling(p) {
    if (p.sperre > 0 || !this.kannLaufen(p) || p.akt || this.phase !== 'spiel' || p.getaeuscht > 0) return; const b = this.ball, o = b.owner; if (o) p.dreh1 = Math.atan2(b.x - p.x, b.z - p.z); p.sperre = 0.55;
    this.aktion(p, 'pass', { kontakt: 0.13, fest: 0.3, d: 0.36, fade: 0.08, art: 'tackling', fn: () => { const o = b.owner; if (!o || o.ti === p.ti || o.z0 !== 'frei') return; const d = this.d(p, b), dk = this.d(p, o); if (d > 1.35) { return; } const hint = Math.sin(o.face) * (o.x - p.x) + Math.cos(o.face) * (o.z - p.z) > 0.25; let ch = 0.5 + (p.st.abwehr - (o.st.pass + o.st.tempo) / 2) / 130 + (o.off - 0.5) * 0.35 + (p.mensch ? 0.1 : (this.koennen(p.team) - 0.9) * 0.6) - (d - 0.7) * 0.4 - (o.schild ? 0.3 : 0) - (hint ? 0.3 : 0) - (o.burst > 0 ? 0.25 : 0); if (o.team.fx.stein > 0) ch = 0;
      if (this.rnd() < ch) { if (this.rnd() < 0.55) this.gewinn(p, o); else { b.owner = null; const w = Math.atan2(b.x - p.x, b.z - p.z) + this.gauss() * 0.7; b.vx = Math.sin(w) * 5; b.vz = Math.cos(w) * 5; b.vy = 0.8; b.last = p.ti; b.lastP = p; o.sperre = 0.5; p.team.st.zwk++; this.ev('zweikampf', { p, o }); } }
      else { p.sperre = 0.85; if (!this.strasse && dk < 1.1 && this.rnd() < (hint ? 0.16 : 0.05)) this.foul(p, o, hint ? 0.35 : 0.15); else this.ev('fehl', { p }); } } });
  }
  graetsche(p, f) { if (p.sperre > 0 || !this.kannLaufen(p) || p.akt || this.phase !== 'spiel' || p.getaeuscht > 0) return; if (f != null) p.face = f; const v = 7.4 + p.st.tempo * 0.016 + (p.sprint ? 0.9 : 0); p.vx = Math.sin(p.face) * v; p.vz = Math.cos(p.face) * v; p.z0 = 'rutsch'; p.getroffen = false; p.ballT = false; this.aktion(p, 'graetsche', { t0: 0.08, fade: 0.08, v: 1.05 }); this.ev('graetsche', { p }); }
  rutschTreffer(p) {
    const a = p.akt; if (!a || a.t < 0.13 || a.t > 0.72 || this.phase !== 'spiel') return; const b = this.ball, fx = Math.sin(p.face), fz = Math.cos(p.face), o = b.owner, ax = p.x + fx * 0.95 * p.s, az = p.z + fz * 0.95 * p.s;
    if (!p.ballT && b.y < 0.7 && hyp(b.x - ax, b.z - az) < 0.75 && !(o && o.ti === p.ti) && !(o && o.z0 !== 'frei')) { if (o && o.team.fx.stein > 0) { p.ballT = p.getroffen = true; p.vx *= 0.2; p.vz *= 0.2; this.ev('abpraller', { p, v: 10 }); return; } p.ballT = true; p.team.st.zwk++; p.team.kraft = Math.min(100, p.team.kraft + 6); b.owner = null; const w = p.face + this.gauss() * 0.5, v = this.zw(5, 10); b.vx = Math.sin(w) * v; b.vz = Math.cos(w) * v; b.vy = this.zw(0.4, 2); b.last = p.ti; b.lastP = p; b.von = null; this.abs = null; this.ev('zweikampf', { p, o, g: true }); if (o) { o.sperre = 0.5; if (this.d(o, { x: ax, z: az }) < 0.9 && this.rnd() < 0.55) this.umwerfen(o, p.face, 0.2); } }
    if (!p.getroffen) for (const e of this.gegen(p.team).p) { if (e.rot || e.z0 !== 'frei') continue; if (hyp(e.x - ax, e.z - az) < 0.52) { p.getroffen = true; if (p.ballT) { if (this.rnd() < 0.5) this.umwerfen(e, p.face, 0.1); return; } if (e !== o && this.d(e, b) > 3) { this.umwerfen(e, p.face, 0.3); if (!this.strasse) this.foul(p, e, 0.3); return; } const hint = Math.sin(e.face) * fx + Math.cos(e.face) * fz > 0.45, h = 0.35 + (hint ? 0.35 : 0) + hyp(p.vx, p.vz) * 0.03; if (e.team.fx.stein > 0) return; this.foul(p, e, h); return; } }
  }
  umwerfen(e, f, h) { if (e.rot) return; const b = this.ball; if (b.owner === e) { b.owner = null; b.vx = e.vx * 0.7; b.vz = e.vz * 0.7; } e.z0 = 'boden'; e.ziel = false; const v = hyp(e.vx, e.vz), schnell = v > 3.5; if (!schnell) { e.face = f + Math.PI; e.vx = Math.sin(f) * 1.5; e.vz = Math.cos(f) * 1.5; } const cl = schnell ? 'stolpern' : 'sturz_rueck'; this.aktion(e, cl, { fade: 0.08, v: 1.15, danach: h > 0.55 ? () => { this.aktion(e, 'schmerz', { fade: 0.3, d: 2.4 + h, halt: 0 }); e.akt.loop = 0; } : null }); this.ev('sturz', { p: e, h }); }
  foul(p, e, h) {
    if (this.phase !== 'spiel') return; this.umwerfen(e, p.face, h); if (this.strasse) { this.ev('hart', { p, e }); return; } p.team.st.foul++; const t = e.team, letzter = this.A(t, e.x) > 0.68 && !this.gegen(t).p.some(q => q !== p && !q.gk && !q.rot && this.A(t, q.x) > this.A(t, e.x)) && Math.abs(e.z) < 16; let karte = null; const w = this.rnd(); if (h > 0.92 && w < 0.07 || (letzter && h > 0.6 && w < 0.2)) karte = 'rot'; else if (w < h * 0.5) karte = 'gelb'; let zweite = false; if (karte === 'gelb') { p.gelb++; p.team.st.gelb++; if (p.gelb > 1) { karte = 'rot'; zweite = true; } } if (karte === 'rot' && (this.teams[p.ti].p.filter(q => !q.rot).length <= 8 || p.gk)) karte = 'gelb'; if (karte === 'rot') p.team.st.rot++;
    const elf = this.imRaum(p.team, e.x, e.z); this.foulInfo = { p, e, karte, h, zweite }; this.ev('foul', { p, e, karte, zweite, elf, h }); this.tot(elf ? 'elfmeter' : 'freistoss', e.ti, elf ? this.eigX(p.team) + p.team.dir * this.F.SPOT : e.x, elf ? 0 : e.z, 'foul', karte ? 4.6 : h > 0.5 ? 3 : 2.1);
  }
  /** Kopfball, Flugkopfball, Volley, Fallrückzieher: rechtzeitig ansetzen */
  luftball() {
    const b = this.ball; if (b.owner || this.t < (this.luftT || 0)) return; const lim = 14; for (const p of this.alle) {
      if (p.gk || p.rot || p.akt || p.z0 !== 'frei' || p.sperre > 0 || p.getaeuscht > 0) continue; const t = p.team, h = p.mensch, gd = hyp(this.torX(t) - p.x, p.z), nah = gd < (this.strasse ? 13 : 19), eigRaum = this.A(t, p.x) < 0.24; let will = null; if (h) { if (h.q) will = h.q.k === 'schuss' ? 'tor' : 'pass'; } else if (nah && !t.mensch) will = this.rnd() < 0.8 ? 'tor' : null; else if (nah && t.mensch) will = 'tor'; else if (eigRaum && b.last !== p.ti) will = 'weg'; else if (this.rnd() < 0.25) will = 'pass'; if (!will) continue;
      for (let i = 2; i < lim; i++) { const s = this.bahn[i], tt = (i + 1) / 30, px = p.x + p.vx * tt, pz = p.z + p.vz * tt, dd = hyp(s.x - px, s.z - pz); if (dd > 0.95 * p.s || s.y < 0.62 * p.s || s.y > 2.42 * p.s) continue; if (s.y < 1.25 * p.s && will !== 'tor') continue; const y = s.y / p.s, wegTor = Math.cos(p.face - Math.atan2(this.torX(t) - p.x, -p.z)); let clip;
        if (y > 1.38 && y < 2.2 && will === 'tor' && wegTor < -0.1 && gd < 18 && this.rnd() < (h ? 0.8 : 0.3)) clip = 'fallrueck'; else if (y > 1.42) clip = 'kopfball'; else if (y > 0.95 && hyp(p.vx, p.vz) > 4.5 && will === 'tor' && wegTor > 0.4) clip = 'flugkopf'; else clip = 'volley'; const c = this.CL[clip] || { treff: 0.4 }; if (tt > c.treff - 0.03) break; if (tt < 0.09) continue;
        const zielF = Math.atan2(this.torX(t) - p.x, -p.z); p.dreh1 = clip === 'fallrueck' ? zielF + Math.PI : will === 'tor' ? zielF : p.face; p.vx = (s.x - Math.sin(p.dreh1) * 0.25 - p.x) / tt; p.vz = (s.z - Math.cos(p.dreh1) * 0.25 - p.z) / tt; if (h) h.q = null; this.luftT = this.t + 0.12;
        this.aktion(p, clip, { kontakt: tt, fest: 1, fade: 0.08, art: 'luft', fn: () => { p.vx *= 0.3; p.vz *= 0.3; if (b.owner || this.d(p, b) > 1.5 * p.s || this.phase !== 'spiel') return; if (this.abs && this.abs.ti === p.ti && this.abs.wer.includes(p)) { this.nimm(p); return; } if (will === 'tor') { const pw = clip === 'kopfball' ? 0.25 : clip === 'flugkopf' ? 0.4 : 0.72; this.abzug(p, pw, h && hyp(h.mx, h.mz) > 0.3 ? h.mz : null, false, { v: clip === 'kopfball' ? 0.88 : 1, streu: clip === 'fallrueck' ? 1.15 : 1.1, art: clip, clip }); } else { const w = will === 'weg' ? Math.atan2(t.dir, Math.sign(p.z || 1) * 0.8) : null; if (w != null) { this.tritt(p, Math.sin(w) * 12, 6, Math.cos(w) * 12, 0, 'kopf', 0.5); } else { const o = this.passWahl(p, Math.sin(p.face), Math.cos(p.face), 'flach', null)[0]; if (o) { const l = hyp(o.tx - b.x, o.tz - b.z) || 1, v = clamp(l * 0.9, 6, 12); this.tritt(p, (o.tx - b.x) / l * v, 1.5, (o.tz - b.z) / l * v, 0, 'kopf', 0.4); o.q.erw = { t: 2 }; b.von = p; t.st.paesse++; if (h) this.gib(h, o.q); } else this.tritt(p, Math.sin(p.face) * 9, 3, Math.cos(p.face) * 9, 0, 'kopf', 0.4); } } } }); if (will === 'tor' && clip !== 'kopfball') this.ev('akrobat', { p, clip }); break; } }
  }

  // ---------- Torwart ----------
  twStand(k) { const t = k.team, b = this.ball, gx = this.eigX(t), n = this.F.L / 100, d = hyp(b.x - gx, b.z) || 1; let ab = clamp(d * 0.085, 0.5, this.strasse ? 1.6 : 5.5); if (d < 22 * n + 4) ab = clamp(d * 0.16, 0.5, 2.6); const h = this.F.GW / 2; k.tx = gx + (b.x - gx) / d * ab; k.tz = clamp(b.z / d * ab, -h + 0.4, h - 0.4); k.ziel = true; k.sprint = false; }
  torwart(dt) {
    const b = this.ball; for (const t of this.teams) {
      const k = t.p[0]; if (!k || k.rot) continue; const gx = this.eigX(t);
      if (k.z0 === 'haelt') { k.haelt += dt; k.wx = k.wz = 0; k.ziel = false; if (!k.akt && k.haelt > (t.mensch ? 6 : 1.1 + this.rnd() * 0.5)) { const w = this.passWahl(k).filter(q => q.a !== 'steil' && q.sich > 0.15), z = w[0]; k.haelt = 0.5; if (z && this.rnd() < 0.75) this.passe(k, z); else this.schlag(k, t.dir * 48 * this.F.L / 100, this.zw(-14, 14) * this.F.W / 64); } else if (!k.akt && !t.mensch) k.face += clamp(winkel(Math.atan2(t.dir, 0) - k.face), -dt * 4, dt * 4); continue; }
      if (k.z0 !== 'frei' || (k.akt && k.akt.fest)) continue; if (b.owner === k) { if (k.denk < 0) { this.schlag(k, t.dir * 40, this.zw(-12, 12)); } k.denk -= dt; continue; }
      const zu = b.vx * -t.dir; k.sprint = false;
      if (!b.owner && zu > 4 && b.last !== t.idx || (!b.owner && zu > 7)) { // Ball kommt aufs Tor
        let i = -1; for (let j = 0; j < this.bahnN; j++) if ((this.bahn[j].x - k.x) * -t.dir >= -0.25) { i = j; break; } if (i >= 0) { const s = this.bahn[i], T = (i + 1) / 30, h = this.F.GW / 2; let aufs = true; { let g = -1; for (let j = i; j < this.bahnN; j++) if ((this.bahn[j].x - gx) * -t.dir >= 0) { g = j; break; } if (g >= 0) aufs = Math.abs(this.bahn[g].z) < h + 0.75 && this.bahn[g].y < this.F.GH + 0.5; else aufs = false; }
          if (aufs || (Math.abs(s.z - k.z) < 1.1 && s.y < 2.2)) { if (!k.tw || k.tw.id !== b.shot + b.last * 1e4) k.tw = { id: b.shot + b.last * 1e4, re: (0.10 + this.diff.react * 0.42 * (t.mensch ? 0.75 : 1) + (100 - k.st.tw) * 0.0022) * (b.art ? 1.6 : 1), f: this.gauss() }; const w = k.tw; w.re -= dt; k.ziel = true; k.tx = k.x; k.tz = k.z; if (w.re <= 0) this.parade(k, s, T, dt); continue; } } }
      k.tw = null; const inR = this.imRaum(t, b.x, b.z);
      if (!b.owner && inR) { const e = this.abfang(k), g = Math.min(...this.gegen(t).p.filter(q => !q.rot).map(q => this.abfang(q, 1.9).t)); if (e.t < g + 0.12 && this.imRaum(t, e.x, e.z)) { this.hin(k, e.x, e.z, true); const s = this.bahn[Math.min(8, this.bahnN - 1)]; if (s && s.y > 1.7 * k.s && s.y < 2.7 * k.s && this.d(k, s) < 0.9 && !k.akt) { this.aktion(k, 'tw_sprung', { kontakt: 0.27, fest: 0.6, fn: () => { if (!b.owner && this.d(k, b) < 1.4 && b.y < 2.9 * k.s) { if (this.rnd() < 0.85) { this.nimm(k); this.ev('fang', { p: k }); } else this.faust(k); } } }); } continue; } }
      if (b.owner && b.owner.ti !== t.idx) { const o = b.owner, d = hyp(b.x - gx, b.z), n = this.strasse ? 0.5 : 1; let andere = 99; for (const q of t.p) if (!q.gk && !q.rot && (q.x - b.x) * t.dir < 0) andere = Math.min(andere, this.d(q, b)); if (d < 17 * n && andere > 2 && Math.abs(b.z) < 14 * n) { const m = clamp(d * 0.5, 1.5, 7 * n); k.tx = gx + (b.x - gx) / d * m; k.tz = b.z / d * m; k.ziel = true; k.sprint = true; if (this.d(k, b) < 1.9 && k.sperre <= 0 && o.off > 0.55 && this.rnd() < dt * 9) { this.hechte(k, b.x + o.vx * 0.15, b.z + o.vz * 0.15, 0.25, 0.22, () => { if (b.owner !== o) return; if (this.d(k, b) < 2.6 && this.rnd() < 0.55 + (k.st.tw - 70) / 150) { b.owner = null; o.sperre = 0.6; this.nimm(k); this.ev('parade', { p: k, art: 'fuss' }); if (this.rnd() < 0.3) this.umwerfen(o, k.face, 0.1); } }); } continue; } }
      this.twStand(k);
    }
  }
  hechte(k, x, z, y, T, fn) { // seitlicher Sprung zum Punkt, Kontakt nach T Sekunden
    const c = Math.cos(k.face), s = Math.sin(k.face), dx = x - k.x, dz = z - k.z, lat = dx * c - dz * s, vor = dx * s + dz * c, hoch = y > 0.85 * k.s, cl = (hoch ? 'tw_hoch' : 'tw_flach') + (lat < 0 ? '_r' : ''), arm = (hoch ? 2.2 : 1.9) * k.s, r = (Math.abs(lat) - arm) * Math.sign(lat || 1), T1 = Math.max(0.1, T); k.z0 = 'hecht'; const vv = clamp(r / T1, -5, 5), vw = clamp(vor / T1, -3, 4); k.vx = c * vv + s * vw; k.vz = -s * vv + c * vw; k.ziel = false; const tr = (this.CL[cl] || { treff: 0.4 }).treff; this.aktion(k, cl, { kontakt: Math.min(T1, tr), fade: 0.07, v: T1 > tr ? Math.max(0.75, tr / T1) : 1, fn: () => { k.vx = k.vz = 0; fn(); } }); if (T1 > tr) { k.akt.t = k.akt.t0 = 0; } }
  parade(k, s0, T, dt) {
    const s = { x: s0.x, y: s0.y, z: s0.z }; const b = this.ball, t = k.team, c = Math.cos(k.face), sn = Math.sin(k.face), lat = (s.x - k.x) * c - (s.z - k.z) * sn, a = Math.abs(lat), w = k.tw, v = hyp(b.vx, b.vz), nahT = 0.17 + 0.105 * Math.max(0, a - 0.5);
    if (T > nahT + 0.07) { if (a > 0.25) { const l = Math.min(a, 3.6 * dt * (0.8 + k.st.tw / 300)) * Math.sign(lat); k.x += c * l; k.z -= sn * l; k.vx = c * Math.sign(lat) * 2.6; k.vz = -sn * Math.sign(lat) * 2.6; } return; }
    const wand = t.fx.wall > 0, max = (2.62 + (k.st.tw - 75) * 0.012) * (0.6 + 0.4 * k.s) * (wand ? 1.35 : 1) * (this.strasse ? 0.92 : 1), q = (t.mensch ? 0.93 : this.diff.gk), feh = Math.abs(w.f) * (0.10 + v * 0.0055 + (100 - k.st.tw) * 0.004 + (1.05 - q) * 0.55) * (b.art ? 1.75 : 1) * (wand ? 0.35 : 1), zeit = T - (0.05 + a * 0.085), ok = a < max && feh < 0.47 && zeit > -0.09, fest = v < 20 + (k.st.tw - 70) * 0.12 && a < 1.9 && !b.art && this.rnd() < 0.82; w.vorbei = !ok; const id = b.shot;
    const fn = () => { if (b.owner || this.phase !== 'spiel') return; if (!ok || b.shot !== id && b.last !== 1 - t.idx) return; if (hyp(b.x - s.x, b.z - s.z) > 1.6) return; b.von = null; this.abs = null; const xg = b.shotT > this.t - 3 ? b.xg || 0 : 0; if (b.shotT > this.t - 3) t.st.par++; t.kraft = Math.min(100, t.kraft + 8); if (fest) { b.x = s.x; b.z = s.z; this.nimm(k); this.ev('parade', { p: k, art: 'fest', v, xg, a }); } else { const ab = Math.sign(lat || 1), vv = this.zw(5, 9), raus = this.zw(1.5, 6); b.vx = c * ab * vv + sn * raus * (a > 1.4 ? 0.2 : 1); b.vz = -sn * ab * vv + c * raus * (a > 1.4 ? 0.2 : 1); if (a > 1.6) { b.vx -= t.dir * 5; } b.vy = this.zw(1, 4.5); b.dreh = 0; b.last = t.idx; b.lastP = k; k.sperre = 0.5; b.shot++; const art = b.art; b.art = null; this.ev('parade', { p: k, art: art ? 'fabel' : 'faust', v, xg, a }); } };
    if (b.art && !ok && this.rnd() < 0.5 && a < max) { this.ev('durchschlag', { p: k }); }
    if (a < 0.62) { const y = s.y; if (y > 1.75 * k.s) this.aktion(k, 'tw_sprung', { kontakt: Math.min(T, 0.3), fn, fade: 0.07 }); else if (y < 0.5 * k.s && v > 9) { this.hechte(k, s.x, s.z, 0.2, T, fn); } else this.aktion(k, 'tw_fang', { kontakt: Math.min(T, 0.13), fn, fade: 0.06, fest: 1 }); if (T > 0.13 && k.akt.clip === 'tw_fang') { k.akt.treff = k.akt.t0 + T; } } else this.hechte(k, s.x, s.z, s.y, T, fn);
  }
  faust(k) { const b = this.ball; b.vx = k.team.dir * this.zw(8, 12); b.vz = this.zw(-7, 7); b.vy = 5; b.last = k.ti; b.lastP = k; k.sperre = 0.5; this.ev('parade', { p: k, art: 'faust', v: 8, xg: 0, a: 0 }); }

  // ---------- Tore ----------
  tor(t) {
    const b = this.ball, p = b.lastP, eigen = p.ti !== t.idx; t.tore++; this.phase = 'tor'; this.torT = this.mode === 'training' ? 3 : 7; this.torTeam = t; const z = { t, p, eigen, assist: !eigen && b.assist && b.assist !== p ? b.assist : null, min: this.min(), art: b.art, x: b.shotX, v: hyp(b.vx, b.vy, b.vz) * 3.6 }; b.owner = null; this.tore.push(z); t.kraft = Math.min(100, t.kraft + 15); if (this.elf) { return this.elferTor(true); } this.abs = null;
    if (p && !eigen) { this.jubel(p, t); } for (const q of this.gegen(t).p) { q.jubelZiel = null; if (q.z0 === 'frei' && !q.akt && this.rnd() < 0.5) this.aktion(q, this.rnd() < 0.5 ? 'haende_kopf' : 'traurig', { fade: 0.4, d: 5, halt: 0 }); } this.ev('tor', z);
  }
  jubel(p, t) { const eck = { x: this.torX(t) * 0.88, z: (p.z >= 0 ? 1 : -1) * this.W2 * 0.82 }, art = this.o.jubel || ['knierutsch', 'salto', 'flieger', 'tanz', 'tanz2', 'faust', 'jubel', 'rad'][Math.floor(this.rnd() * 8)]; this.jub = { p, art: p.team.def.jubel && this.rnd() < 0.45 ? p.team.def.jubel : art, t: 0 }; p.jubelZiel = { x: mix(p.x, eck.x, this.strasse ? 0.5 : 0.6), z: mix(p.z, eck.z, 0.6), s: true }; let n = 0; for (const q of t.p) { if (q === p || q.gk || q.rot || n > 4) continue; n++; q.jubelZiel = { x: p.jubelZiel.x + Math.sin(n * 1.7) * 2.1, z: p.jubelZiel.z + Math.cos(n * 1.7) * 2.1, s: true }; q.jubT = 1.8 + n * 0.25; } p.jubT = this.jub.art === 'flieger' ? 2.6 : 1.15; }
  jubelSchritt(dt) { const j = this.jub; if (!j) return; for (const q of j.p.team.p) { if (!q.jubelZiel || q.akt || q.z0 !== 'frei') continue; q.jubT -= dt; if (q.jubT <= 0 || this.d(q, { x: q.jubelZiel.x, z: q.jubelZiel.z }) < 0.6) { q.jubelZiel = null; q.vx *= 0.3; q.vz *= 0.3; this.aktion(q, q === j.p ? (j.art === 'flieger' ? 'faust' : j.art) : ['jubel', 'klatsch', 'faust', 'tanz'][q.i % 4], { fade: 0.2, d: 6, halt: 0 }); } } }
  nachTor() { this.jub = null; this.alle.forEach(p => { p.jubelZiel = null; }); if (this.ziel && this.teams.some(t => t.tore >= this.ziel) || this.golden) { this.schluss(); return; } this.ev('schnitt'); this.anstoss(this.mode === 'training' ? 0 : 1 - this.torTeam.idx); }

  // ---------- Standards ----------
  stell(p, x, z, f) { p.x = x; p.z = z; p.vx = p.vz = 0; p.face = f != null ? f : Math.atan2(p.team.dir, 0); p.bf = p.face; p.z0 = 'frei'; if (p.akt) { p.akt = null; p.seq++; } p.schnitt = true; p.ziel = false; p.erw = null; p.sperre = 0; p.tw = null; p.mauer = 0; p.jubelZiel = null; p.getaeuscht = 0; }
  leer() { const b = this.ball; b.owner = null; b.vx = b.vy = b.vz = b.dreh = 0; b.netz = 0; b.art = null; b.von = b.zu = null; b.assist = null; b.shotT = -9; b.trick = null; this.abs = null; this.fs = null; }
  anstoss(ti) {
    this.leer(); const b = this.ball, t = this.teams[ti]; b.x = b.z = 0; b.y = R; for (const q of this.teams) for (const p of q.p) { if (p.rot) continue; let ax = p.home[0], az = p.home[1]; if (q.idx !== ti || ax > 0.485) ax = Math.min(ax, q.idx === ti ? 0.485 : 0.44); if (q.idx !== ti && Math.abs(az) < 0.3 && ax > 0.38 && !this.strasse) ax = 0.38; this.stell(p, this.X(q, ax), az * this.W2); }
    const fd = t.p.filter(p => !p.rot && !p.gk), st = fd[fd.length - (this.F.n > 9 ? 2 : 1)] || t.p[0], n2 = fd.find(p => p !== st && p.rolle !== 'IV') || fd[0]; if (n2 && n2 !== st) this.stell(n2, this.X(t, 0.46), 5 * (this.strasse ? 0.6 : 1)); this.stell(st, -t.dir * 0.5, 0); this.std = { typ: 'anstoss', team: ti, wer: st, x: 0, z: 0, t: 0 }; b.owner = st; b.last = ti; b.lastP = null; this.phase = 'standard'; this.schiri.x = -3; this.schiri.z = -7; this.menschStd(st); this.ev('anstoss', { ti });
  }
  menschStd(p) { for (const h of this.humans) { h.q = null; h.pass = null; h.lade = -1; if (!h.p || h.p.rot) this.naechster(h); } if (p.team.mensch && !p.gk) this.menschFuer(p); }
  tot(typ, ti, x, z, grund, zeit) { this.phase = 'tot'; this.totT = zeit || (typ === 'einwurf' ? 0.9 : typ === 'abstoss' ? 1.3 : 1.5); this.plan = { typ, ti, x, z, grund }; this.abs = null; this.ev('tot', { typ, ti, x, z, grund }); this.alle.forEach(p => { p.erw = null; }); }
  aufbau() {
    const pl = this.plan, b = this.ball, t = this.teams[pl.ti], g = this.gegen(t); if (this.foulInfo && this.foulInfo.karte === 'rot') { const r = this.foulInfo.p; r.rot = true; r.weg = true; if (r.mensch) { const h = r.mensch; r.mensch = null; h.p = null; this.naechster(h); } this.ev('platzverweis', { p: r }); } this.foulInfo = null;
    if (this.mode === 'training' && (pl.ti === 1 || pl.typ === 'einwurf' || pl.typ === 'abstoss')) { this.ev('schnitt'); this.leer(); this.anstoss(0); return; } this.leer(); let typ = pl.typ, x = pl.x, z = pl.z; if (typ === 'einwurf') z = Math.sign(z) * (this.W2 + (this.F.bande ? -1.2 : 0.1)); if (typ === 'freistoss') { x = clamp(x, -this.L2 + 2, this.L2 - 2); z = clamp(z, -this.W2 + 1.5, this.W2 - 1.5); } b.x = x; b.z = z; b.y = R; if (typ !== 'einwurf') this.ev('schnitt'); const ax = this.A(t, x);
    const feld = t.p.filter(p => !p.gk && !p.rot); let wer; if (typ === 'abstoss') wer = t.p[0]; else if (typ === 'elfmeter' || (typ === 'freistoss' && ax > 0.66)) wer = feld.slice().sort((a, c) => c.st.schuss - a.st.schuss)[0]; else if (typ === 'ecke') wer = feld.filter(p => p.rolle === 'MF' || p.rolle === 'FL').sort((a, c) => c.st.pass - a.st.pass)[0] || feld[0]; else wer = feld.slice().sort((a, c) => this.d(a, b) - this.d(c, b))[0];
    for (const q of this.teams) for (const p of q.p) { if (p.rot || p === wer) continue; if (p.gk) { this.stell(p, this.eigX(q) + q.dir * 0.9, 0); continue; } const f = this.platz(p, q === t); if (typ !== 'einwurf' || this.d(p, f) > 16 || p.z0 !== 'frei') this.stell(p, f.x + this.zw(-1.5, 1.5), f.z + this.zw(-1.5, 1.5), Math.atan2(x - f.x, z - f.z)); const m = this.strasse ? 3.5 : 9.3, d = this.d(p, b); if (q !== t && d < m) { const wx = (p.x - x) / (d || 1), wz = (p.z - z) / (d || 1); p.x = x + wx * m; p.z = z + wz * m; if (Math.abs(p.z) > this.W2 - 1) p.z = Math.sign(p.z) * (this.W2 - 2); } }
    const gx = this.torX(t); if (typ === 'ecke') { const s = Math.sign(z), O = [[5, -s * 3], [7, s * 3], [9.5, -s * 6], [10.5, s * 0.5], [4, s * 5], [16, -s * 9], [18, s * 5]]; feld.filter(p => p !== wer && p.rolle !== 'IV').slice(0, 5).concat(feld.filter(p => p.rolle === 'IV')).slice(0, 6).forEach((p, i) => this.stell(p, gx - t.dir * O[i][0], O[i][1], Math.atan2(x - p.x, z - p.z))); g.p.filter(p => !p.gk && !p.rot).slice(0, 8).forEach((p, i) => { const o = O[i % 7]; this.stell(p, gx - t.dir * Math.max(1.2, o[0] - 1.6 - (i > 6 ? 1 : 0)), o[1] * 0.85 + (i > 6 ? 2 : 0), Math.atan2(x - p.x, z - p.z)); }); }
    if (typ === 'elfmeter') { for (const q of this.alle) { if (q.gk || q.rot || q === wer) continue; const w = (q.i / 11 - 0.5) * 2.4 + (q.ti ? 0.12 : 0); this.stell(q, gx - t.dir * (this.F.SPOT + 9.4 * Math.cos(w * 0.5) + 0.5), Math.sin(w) * 11, Math.atan2(t.dir, 0)); } this.stell(g.p[0], gx - t.dir * 0.25, 0, Math.atan2(-t.dir, 0)); }
    if (typ === 'freistoss' && !this.strasse) { const d = hyp(gx - x, z); if (d < 34) { const ux = (gx - x) / d, uz = -z / d, n = d < 22 && Math.abs(z) < 16 ? 4 : 3, s = Math.sign(z || 1); g.p.filter(p => !p.gk && !p.rot).sort((a, c) => this.d(a, b) - this.d(c, b)).slice(0, n).forEach((p, i) => { const o = (i - (n - 1) / 2) * 0.62 + s * 0.6; this.stell(p, x + ux * 9.15 - uz * o, z + uz * 9.15 + ux * o * t.dir * Math.sign(t.dir), Math.atan2(-ux, -uz)); p.mauer = 1; }); g.p[0].z = clamp(-s * 0.9, -2, 2); } }
    const f = typ === 'einwurf' ? Math.atan2(t.dir * 0.4, -Math.sign(z)) : typ === 'ecke' ? Math.atan2(gx - t.dir * 8 - x, -z) : Math.atan2(gx - x, -z * (ax > 0.6 ? 1 : 0.2)); this.stell(wer, x - Math.sin(f) * 0.8, z - Math.cos(f) * 0.8, f); if (typ === 'einwurf') { wer.x = x; wer.z = z; } this.std = { typ, team: pl.ti, wer, x, z, t: 0, warte: this.zw(1.2, 2.1), d: hyp(gx - x, z) }; b.owner = wer; b.last = pl.ti; b.lastP = null; this.phase = 'standard'; this.schiri.x = clamp(x - t.dir * 7, -this.L2, this.L2); this.schiri.z = clamp(z * 0.6 - 6, -this.W2 + 2, this.W2 - 2); this.menschStd(wer); this.ev('standard', { typ, wer, d: this.std.d });
  }
  standardKI(s, dt) {
    s.t += dt; const p = s.wer, t = p.team; if (p.akt) return; if (p.mensch && s.t < 14) return; if (p.gk && t.mensch && s.t < 3.5) return; if (s.t < (s.warte || 1.3)) return; const gx = this.torX(t);
    if (s.typ === 'elfmeter') { const z = (this.rnd() < 0.5 ? -1 : 1) * this.zw(0.55, 0.98); this.elfSchuss(p, this.zw(0.5, 0.8), z); return; }
    if (s.typ === 'freistoss' && s.d < 29 && Math.abs(s.z) < 20) { p.face = Math.atan2(gx - p.x, -p.z); this.schuss(p, this.zw(0.55, 0.75), null, true); return; }
    if (s.typ === 'ecke' || (s.typ === 'freistoss' && this.A(t, s.x) > 0.68)) { const z = t.p.filter(q => q !== p && !q.gk && !q.rot && this.A(t, q.x) > 0.8 && Math.abs(q.z) < 14); if (z.length) { const q = z[Math.floor(this.rnd() * z.length)]; q.lauf = this.t; this.passe(p, { q, a: 'hoch', tx: gx - t.dir * this.zw(5, 10), tz: q.z * 0.5 }, null, 'flanke'); return; } }
    if (s.typ === 'abstoss' && this.rnd() < 0.45) { const v = 46; this.schlag(p, t.dir * v, this.zw(-16, 16)); return; }
    this.frisch = s.typ; const w = this.passWahl(p).filter(q => (s.typ !== 'einwurf' || q.d < 24) && (s.typ !== 'anstoss' || q.d < 22) && !q.q.gk)[0]; this.frisch = null; if (w) this.passe(p, w); else this.schlag(p, t.dir * 14, -Math.sign(p.z || 1) * 10, true);
  }
  elfSchuss(p, pw, z) { const k = this.gegen(p.team).p[0], h = this.humans.find(q => q.team === k.ti); this.schuss(p, pw, z, false); const tr = this.std; void tr; const ti = p.akt ? (p.akt.treff - p.akt.t) : 0.3; this.elfK = { k, t: Math.max(0.02, ti - 0.06), h, z }; }
  elfmeterTW(dt) { const e = this.elfK; if (!e) return; e.t -= dt; if (e.t > 0) return; this.elfK = null; const k = e.k; let seite; if (e.h) { const m = e.h.mz || 0; seite = Math.abs(m) < 0.3 ? 0 : Math.sign(m); } else { const lesen = this.rnd() < 0.30 + this.diff.gk * 0.28; seite = lesen ? Math.sign(e.z || 1) : [-1, 0, 1][Math.floor(this.rnd() * 3)]; } if (!seite) { this.aktion(k, 'tw_bereit', { d: 0.6 }); k.akt.loop = 0; k.akt.d = 0.6; const y0 = this.t; void y0; this.elfHalt = { k, r: 1.1 }; return; } const y = this.rnd() < 0.5 ? 0.3 : 1.3, w = this.zw(2.1, 3.1); this.hechte(k, k.x, k.z + seite * w, y, 0.42, () => {}); this.elfHalt = { k, r: 0.95 }; }
  elfHaltPruefen() { const e = this.elfHalt, b = this.ball; if (!e) return; if (b.owner || this.phase !== 'spiel') { if (this.phase !== 'spiel') this.elfHalt = null; return; } const k = e.k, gx = this.eigX(k.team); if (Math.abs(b.x - gx) > 0.9) return; const a = k.akt, c = Math.cos(k.face), s = Math.sin(k.face), seit = a && k.z0 === 'hecht' ? (a.clip.endsWith('_r') ? -1 : 1) * 1.7 * k.s * clamp(a.t / 0.42, 0, 1) : 0, hz = k.z - s * seit, hy = a && a.clip.startsWith('tw_hoch') ? 1.4 : k.z0 === 'hecht' ? 0.4 : 1; void c; const d = hyp(b.z - hz, (b.y - hy) * 0.75); if (d < e.r * (0.85 + k.st.tw / 500) * (k.team.fx.wall > 0 ? 1.4 : 1)) { this.elfHalt = null; b.vx = k.team.dir * this.zw(4, 8); b.vz = Math.sign(b.z - k.z || 1) * this.zw(3, 7); b.vy = this.zw(1, 4); b.last = k.ti; b.lastP = k; b.art = null; b.shot++; k.team.st.par++; k.sperre = 0.4; this.ev('parade', { p: k, art: 'elfer', v: 20, xg: 0.75, a: 2 }); } }

  // ---------- Elfmeterschießen ----------
  elferStart() { this.elf = { i: 0, w: 0, seite: 1 }; this.teams[0].elf = []; this.teams[1].elf = []; this.hz = 3; this.elferNaechster(true); }
  elferNaechster(erst) {
    const e = this.elf, n = e.i, ti = n % 2, t = this.teams[ti], g = this.teams[1 - ti]; t.dir = 1; g.dir = -1; this.leer(); this.ev('schnitt'); const gx = this.L2; for (const q of this.alle) { if (q.rot) continue; if (q.gk) { this.stell(q, q.team === g ? gx - 0.25 : gx - 4, q.team === g ? 0 : 14, Math.atan2(-1, 0)); continue; } this.stell(q, 2 + (q.ti ? 0 : 1.2), (q.i - 5.5) * 0.85 + (q.ti ? 11 : -11), Math.PI / 2); } const f = t.p.filter(p => !p.gk && !p.rot).sort((a, b) => b.st.schuss - a.st.schuss), wer = f[(n >> 1) % f.length], x = gx - this.F.SPOT; this.stell(wer, x - 2, 0, Math.PI / 2); this.std = { typ: 'elfmeter', team: ti, wer, x, z: 0, t: 0, warte: 1.8, d: this.F.SPOT }; const b = this.ball; b.x = x; b.z = 0; b.y = R; b.owner = wer; b.last = ti; b.lastP = null; this.phase = 'standard'; e.offen = true; this.schiri.x = x + 3; this.schiri.z = -9; for (const h of this.humans) { h.q = null; h.lade = -1; if (h.team === ti) { if (!f.some(p => p.mensch === h) || wer.mensch !== h) this.gib(h, wer); break; } } this.ev(erst ? 'elferStart' : 'elferNeu', { p: wer, n });
  }
  elferTor(drin) { const e = this.elf; if (!e.offen) return; e.offen = false; const ti = e.i % 2, t = this.teams[ti]; t.elf.push(drin); if (drin) { t.tore--; this.tore.pop(); const p = this.ball.lastP; if (p && p.ti === ti) this.aktion(p, ['faust', 'jubel', 'knierutsch'][e.i % 3], { fade: 0.2, d: 2.6 }); } else { const p = t.p.find(q => q.mensch || q === this.elfW); if (p && !p.akt) this.aktion(p, 'haende_kopf', { fade: 0.3, d: 2.4 }); } this.ev('elferErg', { t, drin, stand: this.teams.map(q => q.elf) }); this.phase = 'elfwarte'; e.w = 2.6; }
  elferSchritt(dt) { const e = this.elf, b = this.ball; if (this.phase === 'spiel') { e.lauf = (e.lauf || 0) + dt; if (b.last !== e.i % 2 || b.owner || e.lauf > 2.2 || hyp(b.vx, b.vz) < 1) this.elferTor(false); } else if (this.phase === 'tot') this.elferTor(false); else if (this.phase === 'elfwarte') { e.lauf = 0; e.w -= dt; if (e.w <= 0) { const A = this.teams[0].elf, B = this.teams[1].elf, a = A.filter(Boolean).length, c = B.filter(Boolean).length, ra = Math.max(0, 5 - A.length), rb = Math.max(0, 5 - B.length); if (a > c + rb || c > a + ra || (A.length >= 5 && A.length === B.length && a !== c)) { this.schluss(); return; } e.i++; this.elferNaechster(); } } else if (this.phase === 'standard') this.elfW = this.std && this.std.wer; }

  // ---------- Schiedsrichter ----------
  schiriSchritt(dt) {
    this.elfmeterTW(dt); this.elfHaltPruefen(); if (this.phase === 'tor') this.jubelSchritt(dt); const s = this.schiri, b = this.ball; if (this.strasse) return; if (s.akt) { s.akt.t += dt; if (s.akt.t > s.akt.d) { s.akt = null; s.seq++; } } let tx, tz, v = 5.6; const fi = this.foulInfo;
    if (this.phase === 'tot' && fi && fi.karte) { const p = fi.p, dx = s.x - p.x, dz = s.z - p.z, d = hyp(dx, dz) || 1; tx = p.x + dx / d * 1.7; tz = p.z + dz / d * 1.7; v = 7.5; p.dreh1 = null; if (d < 2.3 && !s.akt && !fi.gez) { fi.gez = true; s.akt = { clip: 'karte', t: 0, d: 2.9 }; s.karte = fi.karte; s.seq++; s.face = Math.atan2(p.x - s.x, p.z - s.z); this.ev('karte', { p, karte: fi.karte, zweite: fi.zweite }); if (p.z0 === 'frei' || p.z0 === 'rutsch') { p.z0 = 'frei'; this.aktion(p, 'protest', { fade: 0.25 }); p.face = Math.atan2(s.x - p.x, s.z - p.z); } } }
    else { const q = b.owner || b, dir = this.teams[b.last].dir; tx = clamp(q.x - dir * 8, -this.L2 + 4, this.L2 - 4); tz = clamp(q.z * 0.55 - (q.z > 0 ? 7 : -7), -this.W2 + 3, this.W2 - 3); }
    if (this.elf) { tx = this.L2 - 7; tz = -10; }
    const ex = tx - s.x, ez = tz - s.z, d = hyp(ex, ez), w = s.akt ? 0 : Math.min(v, d * 1.2); const wx = d > 0.4 ? ex / d * w : 0, wz = d > 0.4 ? ez / d * w : 0, k = Math.min(1, dt * 5); s.vx += (wx - s.vx) * k; s.vz += (wz - s.vz) * k; s.x += s.vx * dt; s.z += s.vz * dt; if (!s.akt) { const f = hyp(s.vx, s.vz) > 1.6 ? Math.atan2(s.vx, s.vz) : Math.atan2(b.x - s.x, b.z - s.z); s.face += clamp(winkel(f - s.face), -dt * 7, dt * 7); }
  }
}
