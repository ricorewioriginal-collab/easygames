/* Aetherion – Echtzeitkampf: frei laufen, Kombos schlagen, ausweichen, Ziel fixieren, Taktikpause für Künste.
   Gleiche Arena, gleiche Regeln (logic.js) und gleiche Effekte wie der Rundenkampf in battleview.js. */
import * as T from 'three';
import { BattleView } from './battleview.js';
import { C } from './level.js';
import { HEROES, ELEM } from './data.js';
import { kunstVon, spiele, hieb } from './kunst.js';
import { el } from './nav.js';
import { clamp, uHide } from './kit.js';
const V3 = T.Vector3, PI = Math.PI, W0 = 15, H0 = 11, CX = (W0 - 1) / 2 * C, CZ = (H0 - 1) / 2 * C, $ = (s, r = document) => r.querySelector(s), root = document.documentElement;
const KOMBO = [0.36, 0.36, 0.46, 0.72], MAGISCH = ['feuer', 'eis', 'blitz', 'dunkel', 'licht', 'netz', 'sporen', 'verg', 'blend', 'schleim'];
const schutz = new Set(['ok', 'back', 'tool', 'tl', 'tr', 'menu', 'map', 'up', 'down', 'left', 'right']);

export class Echtzeit extends BattleView {
  constructor(G, foes, o) { super(G, foes, o); this.rz = 0; this.plan_ = []; this.warn = []; this.pause = false; this.cd = new V3(1, 0, 0); this.echt = true; }
  sp() { return this.G.fast ? 14 : 1; }
  async init() {
    await super.init(); const B = this.B, sea = this.o.th === 'k_meer'; this.box = sea ? [3 * C - 0.6, 11 * C + 0.6, 2 * C - 0.6, 9 * C + 0.6] : [1.5 * C, (W0 - 2.5) * C, 1.5 * C, (H0 - 2.5) * C];
    for (const u of B.units) { u.home0 = u.home.clone(); u.rt = { cd: (u.side ? 1.3 : 0.4) + Math.random() * (u.side ? 1.6 : 0.8), tk: this.zugzeit(u), st: 'frei', busy: 0, inv: 0, stun: 0, wache: 0, k: 0, kt: 0, roll: -9 }; if (this.o.first === 'hero' && u.side) u.rt.cd += 2; if (this.o.first === 'foe' && u.side) u.rt.cd *= 0.4; }
    this.held = this.wahlHeld(); this.lock = this.naechster(this.held); this.ui.classList.add('echt');
    this.zme = el('i', 'zeiger'); this.fe.append(this.zme);
    const k = this.knoepfe = el('div', 'rtk', '<button type="button" data-k="ok" class="hau"><b>Angriff</b></button><button type="button" data-k="back" class="roll"><b>Rolle</b></button><button type="button" data-k="menu" class="bef"><b>Befehle</b></button><button type="button" data-k="tool" class="zw"><b>Ziel</b></button>');
    k.querySelectorAll('button').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 140); navigator.vibrate?.(8); this.G.audio.unlock?.(); this.key(b.dataset.k); }));
    $('#touch')?.append(k); this.dran = this.held; this.folgen(true); this.kamera(1, true);
  }
  // Sekunden zwischen zwei Aktionen einer Figur (aus dem Tempo-Wert der Rundenregeln)
  zugzeit(u) { return clamp(600 / this.B.spd(u) * 0.3, 1.3, 6); }
  wahlHeld() { return this.B.alive(0).find(h => h.id !== 'geist') || null; }
  naechster(u, ohne) { const F = this.B.alive(1).filter(f => f !== ohne); if (!F.length) return null; if (!u) return F[0]; return F.reduce((a, f) => f.v.pos.distanceTo(u.v.pos) < a.v.pos.distanceTo(u.v.pos) ? f : a); }
  nach(s, f) { this.plan_.push([this.rz + s, f]); }
  /* ---------- Ablauf */
  async run() {
    const B = this.B, G = this.G; this.leisten(); if (this.boss) { const b = B.foes.find(f => f.e.boss); this.auf(b, 9); this.kamera(1, true); this.ansage(`<small>${b.e.titel || ''}</small>${b.n}`, 'gross', 2100); b.v.play('jubel'); this.snd('phase'); this.sk = 1; await this.warte(2); } else { this.ansage(this.o.first === 'hero' ? 'Erstschlag!' : this.o.first === 'foe' ? 'Hinterhalt!' : 'Echtzeitkampf!', this.o.first === 'foe' ? 'rot' : ''); await this.warte(0.5); }
    if (!this.S.flags.tp_echt && !G.fast) { this.S.flags.tp_echt = 1; const d = G.input.dev, t = d === 'touch' ? 'Links wischen zum Laufen. *Angriff* für Kombos, *Rolle* zum Ausweichen, *Ziel* wechselt den Gegner, *Befehle* hält die Zeit an für Magie, IP-Künste und Gegenstände.' : d === 'pad' ? 'Linker Stick läuft. *A* schlägt Kombos, *B* rollt zur Seite, *X* oder die Schultertasten wechseln das Ziel, *Y* hält die Zeit an für Magie, IP-Künste und Gegenstände.' : 'WASD oder Pfeile laufen. *Leertaste* schlägt Kombos, *X* rollt zur Seite, *F* oder *Q/E* wechselt das Ziel, *M* hält die Zeit an für Magie, IP-Künste und Gegenstände.'; await G.ui.talk('', t + ' Rollst du genau im Moment des Treffers, wird die Zeit langsam.', { unten: 1 }); G.ui.talkZu(); }
    this.lauf = true; root.classList.add('echt-lauf');
    await new Promise(r => { this.fertig = r; });
    this.lauf = false; root.classList.remove('echt-lauf'); this.warnWeg(); this.ring?.weg(); this.zme.style.display = 'none';
    if (B.over === 'sieg' || B.over === 'flucht') { for (const h of B.alive(0)) { h.v.lauf(1); h.home = h.home0; h.v.yaw = Math.atan2(h.home.x - h.v.pos.x, h.home.z - h.v.pos.z); this.bewege(h, h.home.x, h.home.z, 0.55, { lin: 1 }).then(() => { h.v.lauf(0); h.v.yaw = PI / 2; }); } await this.warte(0.6); }
    this.dran = null; this.weit(); return B.over;
  }
  update(dt0, inp) {
    if (this.lauf && !this.pause) { const d = Math.min(dt0, 0.05) * (this.zeitlupe > 0 ? 0.35 : 1); this.sim(d, inp || { x: 0, y: 0 }); }
    super.update(dt0);
    if (this.lauf && !this.pause && this.held) { const p = this.held.v.pos; this.cam.updateMatrixWorld(); const h = this.v.set(p.x, p.y + 0.9, p.z).applyMatrix4(this.cam.matrixWorldInverse), z = -h.z; h.applyMatrix4(this.cam.projectionMatrix); uHide.value.set(h.x, h.y, z, 0.4); }
    if (this.lauf && (this.B.over || this.ende)) { this.lauf = false; this.fertig?.(); }
  }
  sim(d, inp) {
    const B = this.B; this.inp = inp; this.rz += d; for (const p of [...this.plan_]) if (this.rz >= p[0]) { this.plan_.splice(this.plan_.indexOf(p), 1); p[1](); if (B.over) return; }
    if (!this.held || this.held.dead) { const n = this.wahlHeld(); if (n && n !== this.held) { this.held = n; this.dran = n; this.ansage(`Du führst jetzt ${n.n}.`); this.leisten(); } }
    if (!this.lock || this.lock.dead) this.lock = this.naechster(this.held);
    for (const u of B.units) { if (u.dead) continue; const r = u.rt; r.busy -= d; r.inv -= d; r.stun -= d; r.wache -= d; r.cd -= d; r.tk -= d; if (r.wache <= 0 && u.guard && u.side === 0) u.guard = false; if (r.tk <= 0) { r.tk = this.zugzeit(u); this.zug(u); if (u.dead) continue; } }
    for (const u of B.alive(0)) { if (u === this.held && !this.auto) this.spieler(u, d, inp); else this.helfer(u, d); }
    for (const u of B.alive(1)) this.feind(u, d);
    this.abstand(); for (const w of [...this.warn]) { w.t += d; const k = clamp(w.t / w.d); w.i.scale.setScalar(0.05 + k * 0.95); w.g.position.set(w.p.x, 0.06, w.p.z); w.r.material.opacity = 0.5 + Math.sin(this.rz * 18) * 0.2; if (w.t > w.d + 0.1) this.warnAus(w); }
    this.folgen(); if (this.lock) { this.zm = this.lock; this.zme.style.display = ''; for (const f of B.foes) f.e_.classList.toggle('gew', f === this.lock); }
  }
  // Rundentakt in Echtzeit: Gift, Schlaf, Stärkungen laufen ab wie in Battle.next()
  zug(u) {
    const B = this.B, ev = []; if (u.broken) { u.broken = false; u.br = 0; ev.push({ k: 'aufstehen', u }); } for (const set of ['buff', 'deb']) for (const k in u[set]) if (--u[set][k] <= 0) { delete u[set][k]; ev.push({ k: 'ende', u, w: k, set }); }
    if (u.stat.gift) { const v = Math.max(1, Math.round(u.st.hp * (u.e?.boss ? 0.015 : 0.06))); B.hurt(u, Math.min(v, u.side === 0 ? u.hp - 1 : v), ev, { gift: 1 }); if (--u.stat.gift <= 0) delete u.stat.gift; }
    if (!u.dead) for (const k of ['schlaf', 'starr']) if (u.stat[k]) { u.rt.stun = Math.max(u.rt.stun, u.rt.tk); if (--u.stat[k] <= 0) { delete u.stat[k]; ev.push({ k: 'frei', u, w: k }); } }
    for (const k of ['blind', 'frost']) if (u.stat[k] && --u.stat[k] <= 0) { delete u.stat[k]; ev.push({ k: 'frei', u, w: k }); }
    B.check(); if (ev.length) this.zeig(ev);
  }
  steht(u) { return u.rt.stun > 0 || u.broken || u.stat.schlaf || u.stat.starr; }
  /* ---------- Bewegung */
  geh(u, dx, dz, v, d) { const l = Math.hypot(dx, dz); if (l < 0.02 || u.mv) { if (u.rt.gt) { u.rt.gt = 0; u.v.lauf(0); } return false; } const s = Math.min(l, v * d * (u.stat.frost ? 0.7 : 1)), p = u.v.pos; p.x += dx / l * s; p.z += dz / l * s; this.rand(p); u.v.yaw = Math.atan2(dx, dz); if (!u.rt.gt) { u.rt.gt = 1; u.v.lauf(1); } return true; }
  halt(u) { if (u.rt.gt) { u.rt.gt = 0; u.v.lauf(0); } }
  rand(p) { const b = this.box; p.x = clamp(p.x, b[0], b[1]); p.z = clamp(p.z, b[2], b[3]); }
  zu(u, z, stop, v, d) { const dx = z.v.pos.x - u.v.pos.x, dz = z.v.pos.z - u.v.pos.z, l = Math.hypot(dx, dz); if (l <= stop) { this.halt(u); u.v.yaw = Math.atan2(dx, dz); return true; } this.geh(u, dx, dz, v, d); return false; }
  radius(u) { return u.side ? Math.max(0.55, u.r || 0.6) : 0.5; }
  abstand() { const L = this.B.units.filter(u => !u.dead && !u.mv); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i].v.pos, b = L[j].v.pos, m = this.radius(L[i]) + this.radius(L[j]), dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 0.01; if (l < m) { const k = (m - l) / l * 0.5, wa = L[i].side && L[i].e.boss ? 0.2 : 1, wb = L[j].side && L[j].e.boss ? 0.2 : 1; a.x -= dx * k * wa; a.z -= dz * k * wa; b.x += dx * k * wb; b.z += dz * k * wb; this.rand(a); this.rand(b); } } }
  reich(u, z) { return (u.side ? 0.7 + u.r * 0.85 : 1.05 + (HEROES[u.id]?.cls === 'spear' ? 0.6 : 0)) + this.radius(z) * 0.8; }
  /* ---------- Spielerfigur */
  spieler(u, d, inp) {
    const r = u.rt; if (this.steht(u)) { this.halt(u); return; } if (r.busy > 0 || u.mv) return;
    const f = this.cl.clone().sub(this.cp).setY(0).normalize(), mx = -f.z * inp.x + f.x * -inp.y, mz = f.x * inp.x + f.z * -inp.y, l = Math.hypot(inp.x, inp.y);
    if (l > 0.08) this.geh(u, mx, mz, 3.4 + l * 2.6, d); else this.halt(u);
  }
  hau(u) {
    const r = u.rt; if (r.busy > 0.12 || u.mv || this.steht(u)) { r.puffer = 1; return; } if (r.busy > 0) { r.puffer = 1; return; }
    const z = this.lock && !this.lock.dead ? this.lock : this.naechster(u); if (!z) return; if (this.rz - r.kt > 0.95) r.k = 0; const i = r.k % 4; r.k++; r.kt = this.rz;
    const fern = !u.nah, dx = z.v.pos.x - u.v.pos.x, dz = z.v.pos.z - u.v.pos.z, l = Math.hypot(dx, dz), w = this.reich(u, z); u.v.yaw = Math.atan2(dx, dz); this.halt(u);
    if (fern) { u.v.hieb('L1', 1.5); r.busy = 0.55; this.nach(0.3, () => { this.snd('bow'); this.pfeil(u, z, 'neutral', 0.1); this.nach(0.12, () => this.treffer(u, z, i, 0)); }); return; }
    if (l > w && l < w + 3.2) { const k = (l - w + 0.15) / l; this.bewege(u, u.v.pos.x + dx * k, u.v.pos.z + dz * k, 0.16, { lin: 1 }); }
    const kl = this.klinge(u, i, {}), sp = 1.45, h = u.v.hieb(kl, sp); this.snd('schwung'); r.busy = h + (i === 3 ? 0.4 : 0.2);
    this.nach(h, () => { if (z.dead) return; const n = Math.hypot(z.v.pos.x - u.v.pos.x, z.v.pos.z - u.v.pos.z); if (n <= w + 0.5) this.treffer(u, z, i, i === 3 ? 1 : 0); });
    this.nach(r.busy, () => { if (r.puffer && !u.dead && u === this.held) { r.puffer = 0; this.hau(u); } });
  }
  // ein Kombo-Treffer: Rundenschaden mal Kombo-Faktor
  treffer(u, z, i, q) { const B = this.B; if (z.dead || B.over) return; const P = B.plan(u, { a: 'attacke', to: z }); P.s = { ...P.s, m: KOMBO[i] }; const ev = B.apply(P, P.hits[0], q); if (ev.some(x => x.k === 'schaden')) { u.ip = Math.min(100, u.ip + 1.6); const sn = hieb(this.ku, u, z, P, i, ev.some(x => x.crit)); if (sn) this.snd(sn); if (i === 3) this.sk = Math.max(this.sk, 0.6); } this.zeig(ev); }
  rolle(u, weg) {
    const r = u.rt; if (this.rz - r.roll < 0.5 || u.mv || this.steht(u)) return; r.roll = this.rz; r.busy = 0.42; r.inv = 0.42; r.puffer = 0;
    const f = this.cl.clone().sub(this.cp).setY(0).normalize(), I = u === this.held && this.inp || { x: 0, y: 0 }; let x = -f.z * I.x + f.x * -I.y, z = f.x * I.x + f.z * -I.y; if (weg) { x = u.v.pos.x - weg.x; z = u.v.pos.z - weg.z; } if (Math.hypot(x, z) < 0.1) { const q = this.lock?.v.pos || new V3(u.v.pos.x + 1, 0, u.v.pos.z); x = u.v.pos.x - q.x; z = u.v.pos.z - q.z; } const l = Math.hypot(x, z) || 1, p = u.v.pos.clone(); p.x += x / l * 3.3; p.z += z / l * 3.3; this.rand(p);
    u.v.yaw = Math.atan2(x, z); u.v.play('roll'); this.snd('schwung'); this.fx.dust(u.v.pos.x, 0.1, u.v.pos.z, 4, 0.8); this.halt(u); this.bewege(u, p.x, p.z, 0.36, { lin: 1 });
  }
  // Ausweichen im letzten Moment: Zeitlupe und IP
  perfekt(u) { if (this.rz - u.rt.roll > 0.3) return; u.ip = Math.min(100, u.ip + 8); this.zeitlupe = 0.55; this.ansage('Perfekt ausgewichen!', 'klein', 900); this.snd('perfekt'); this.S.st.takt++; this.G.input.rumble(0.4, 80); this.fx.ring(u.v.pos.x, 0.9, u.v.pos.z, 1.6, '#a8e8ff'); }
  zielWechsel(dir = 1) { const F = this.B.alive(1); if (F.length < 2) return; const i = F.indexOf(this.lock); this.lock = F[(i + dir + F.length) % F.length]; this.snd('hover'); }
  /* ---------- Taktikpause: Kommandomenü des Rundenkampfs */
  async befehl() {
    const u = this.held; if (!u || this.pause || u.rt.busy > 0 || u.mv || this.steht(u)) return; this.pause = true; root.classList.remove('echt-lauf'); this.halt(u); this.zme.style.display = 'none'; this.ansage('Taktikpause', 'klein', 800);
    for (const q of this.B.units) q.home = q.v.pos.clone(); this.dran = u; let zu = false; const w = this.waehle(u), q = this.G.nav.st[this.G.nav.st.length - 1]; if (q) q.back = () => { zu = true; this.abbruch?.(); }; let A = await w;
    if (zu) this.snd('click'); else if (!this.ende && !this.B.over) { if (A.a === 'attacke') { this.lock = A.to || this.lock; } else if (A.a === 'wache') { u.guard = true; u.rt.wache = 2.5; u.v.play('wache'); this.snd('block'); this.fx.ring(u.v.pos.x, 0.9, u.v.pos.z, 1.4, '#8ad8ff'); } else { if (A.a === 'auto') A = this.B.auto(u); const P = this.B.plan(u, A); await this.tu(P); } }
    u.rt.busy = 0.25; u.rt.cd = 0; this.pause = false; if (this.lauf) root.classList.add('echt-lauf'); this.dran = this.held; this.folgen(true);
  }
  /* ---------- Mitstreiter */
  helfer(u, d) {
    const r = u.rt, B = this.B; if (this.steht(u)) { this.halt(u); return; }
    for (const w of this.warn) if (!w.h?.has(u) && w.t > w.d - 0.45 && w.p.distanceTo(u.v.pos) < (w.rad || 2) + 0.6) { (w.h || (w.h = new Set())).add(u); if (u.v.f && Math.random() < 0.45 && !u.mv) { r.busy = 0; r.st = 'frei'; this.rolle(u, w.p); return; } }
    if (r.busy > 0 || u.mv) return;
    if (r.st === 'nah') { const z = r.z; if (!z || z.dead) { r.st = 'frei'; return; } if (this.zu(u, z, this.reich(u, z) - 0.2, 5, d) || this.rz > r.bis) { r.st = 'frei'; r.k = 0; this.kombo(u, z, u.nah ? 2 + (Math.random() < 0.4) : 1); } return; }
    const ziel = this.lock || this.naechster(u), fuehr = this.held && this.held !== u ? this.held : null;
    if (r.cd <= 0 && ziel) { r.cd = this.zugzeit(u) * 1.05; const A = u.id === 'geist' ? B.geistAct(u) : B.auto(u); if (A.a === 'attacke' || A.a === 'geist' && A.s.basis) { const z = A.to && !A.to.dead ? A.to : this.naechster(u); if (!z) return; if (u.nah === false) { this.kombo(u, z, 1); return; } r.st = 'nah'; r.z = z; r.bis = this.rz + 3; return; } if (A.a === 'wache') { u.guard = true; r.wache = 2; u.v.play('wache'); return; } if (A.a === 'flucht') return; this.wirke(u, B.plan(u, A), 0.8); return; }
    // ohne Befehl: Abstand halten, Fernkämpfer bleiben hinten
    if (!ziel) { this.halt(u); return; } const p = ziel.v.pos, a = fuehr ? fuehr.v.pos : u.v.pos, dx = a.x - p.x, dz = a.z - p.z, l = Math.hypot(dx, dz) || 1, want = u.nah === false || u.id === 'geist' ? 6 : 3.4, side = (B.heroes.indexOf(u) - 1) * 1.6, tx = p.x + dx / l * want - dz / l * side, tz = p.z + dz / l * want + dx / l * side, ex = tx - u.v.pos.x, ez = tz - u.v.pos.z;
    if (Math.hypot(ex, ez) > 0.6) this.geh(u, ex, ez, 3.6, d); else { this.halt(u); u.v.yaw = Math.atan2(p.x - u.v.pos.x, p.z - u.v.pos.z); }
  }
  kombo(u, z, n) { const r = u.rt; let t = 0; const fern = u.nah === false || !u.v.f; for (let i = 0; i < n; i++) { this.nach(t, () => { if (z.dead || u.dead || this.steht(u)) return; u.v.yaw = Math.atan2(z.v.pos.x - u.v.pos.x, z.v.pos.z - u.v.pos.z); if (fern) { if (u.v.f) u.v.hieb('L1', 1.4); else u.v.play('schlag'); this.nach(0.3, () => { if (u.v.f) { this.snd('bow'); this.pfeil(u, z, u.id === 'geist' ? u.el : 'neutral', 0.1); } this.nach(0.1, () => this.treffer(u, z, n > 1 ? i : 2, 0)); }); } else { const h = u.v.hieb(this.klinge(u, i, {}), 1.35); this.snd('schwung'); this.nach(h, () => { if (Math.hypot(z.v.pos.x - u.v.pos.x, z.v.pos.z - u.v.pos.z) <= this.reich(u, z) + 0.6) this.treffer(u, z, i === n - 1 ? 3 : i, 0); }); } }); t += fern ? 0.7 : 0.5; } r.busy = t + 0.2; }
  // Zauber, Künste und Gegenstände ohne Pause: Aufladen, dann Wirkung
  wirke(u, P, dau, ausw) {
    const { s, T } = P; if (!P.hits.length) { this.zeig(P.pre || []); return; } const K = kunstVon(P), geg = T[0].side !== u.side; u.rt.busy = dau + 0.3; if (s.n && !s.basis) this.ansage(s.n, s.gross ? 'gross rot' : u.side ? 'rot' : 'klein', 1100); if (T.length === 1 && T[0] !== u) u.v.yaw = Math.atan2(T[0].v.pos.x - u.v.pos.x, T[0].v.pos.z - u.v.pos.z); this.halt(u);
    u.v.play(P.A.a === 'item' && u.v.f ? 'zeigen' : 'zauber'); if (K) { this.G.audio.pre('sfx/' + K.snd); this.ku.auftakt(u, K.c || '#ffffff', dau); spiele(this.ku, K, u, T, dau); this.nach(Math.max(0, dau - K.vor), () => this.snd(K.snd)); } else this.fx.ring(u.v.pos.x, 0.05, u.v.pos.z, 1.6, ELEM[P.el || 'neutral']?.[1] || '#fff', { d: dau });
    this.nach(dau, () => { if (u.dead && u.side || this.B.over) return; if (!K) this.wirkung(P, T, null, s.gross); else if (s.gross) this.wucht(P.el); const alle = []; for (const h of P.hits) { if (ausw && h.to.side === 0 && ausw(h.to)) { if (h.i === 0) { this.zahl(h.to, 'Ausgewichen', 'grau'); if (h.to === this.held) this.perfekt(h.to); } continue; } alle.push(...this.B.apply(P, h, 0)); if (this.B.over) break; } this.zeig(alle); });
  }
  /* ---------- Gegner */
  feind(u, d) {
    const r = u.rt, B = this.B; if (this.steht(u)) { this.halt(u); if (r.st !== 'frei') { r.st = 'frei'; this.warnWeg(u); } return; } if (r.busy > 0 || u.mv) return;
    const H = B.alive(0); if (!H.length) return;
    if (r.st === 'nah') { const z = r.z; if (!z || z.dead || this.rz > r.bis) { r.st = 'frei'; r.cd = 0.6; return; } if (this.zu(u, z, this.reich(u, z) - 0.25, u.e.boss ? 2.4 : 3.3, d)) this.schlag(u, z, r.s); return; }
    if (r.st !== 'frei') return;
    const z0 = r.z && !r.z.dead ? r.z : H.reduce((a, h) => h.v.pos.distanceTo(u.v.pos) < a.v.pos.distanceTo(u.v.pos) ? h : a), aktiv = B.foes.filter(f => f.rt.st !== 'frei' && !f.dead).length, max = B.foes.length > 4 ? 3 : 2;
    if (r.cd <= 0 && aktiv < max) { r.cd = this.zugzeit(u) * (u.e.boss ? 0.85 : 1.15); const A = B.foeAct(u); if (A.a === 'laden') { u.v.play('jubel'); this.ansage(`${u.n} holt tief Atem … Weicht aus!`, 'rot', 2200); this.snd('laden'); this.leisten(); r.cd = 1.6; r.busy = 1.2; return; } const P = B.plan(u, A), s = P.s, nah = s.t === 'e' && (A.a === 'attacke' || !s.mg && !MAGISCH.includes(A.id) && (s.m || s.p)); r.z = P.T[0] || z0; if (nah && r.z?.side === 0) { r.st = 'nah'; r.s = P; r.bis = this.rz + 3.5; return; } this.zauber(u, P); return; }
    // warten: in Reichweite kreisen
    const p = z0.v.pos, dx = u.v.pos.x - p.x, dz = u.v.pos.z - p.z, l = Math.hypot(dx, dz) || 1, want = 3.2 + this.radius(u), dr = l - want, sg = u.uid % 2 ? 0.5 : -0.5;
    if (Math.abs(dr) > 0.5 || !u.e.boss) this.geh(u, -dx / l * dr - dz / l * sg, -dz / l * dr + dx / l * sg, Math.abs(dr) > 0.5 ? 2.4 : 0.9, d); else this.halt(u);
    if (Math.abs(dr) <= 0.5) u.v.yaw = Math.atan2(-dx, -dz);
  }
  schlag(u, z, P) {
    const r = u.rt, boss = u.e.boss, wu = boss ? 0.8 : 0.62; r.st = 'aus'; r.busy = wu + 0.5; this.halt(u); const w = this.warnung(u.v.pos, this.reich(u, z) + 0.4, wu, u);
    if (P.s.n && !P.s.basis) this.ansage(P.s.n, 'rot', 1000); this.nach(Math.max(0, wu - 0.32), () => u.v.play('schlag'));
    this.nach(wu, () => { this.warnAus(w); r.st = 'frei'; if (u.dead || this.steht(u) || z.dead || this.B.over) return; const n = Math.hypot(z.v.pos.x - u.v.pos.x, z.v.pos.z - u.v.pos.z); if (z.rt.inv > 0 || n > this.reich(u, z) + 0.9) { this.zahl(z, 'Ausgewichen', 'grau'); this.snd('schwung'); if (z === this.held && z.rt.inv > 0) this.perfekt(z); return; } const ev = []; for (const h of P.hits) { ev.push(...this.B.apply(P, h, z.rt.wache > 0 ? 1 : 0)); if (this.B.over) break; } if (ev.some(x => x.k === 'schaden')) { const sn = hieb(this.ku, u, z, P, 0, ev.some(x => x.crit)); if (sn) this.snd(sn, 0.8); } this.zeig(ev); });
  }
  zauber(u, P) {
    const r = u.rt, s = P.s, dau = s.gross ? 1.9 : u.e.boss ? 1.2 : 1.05; r.st = 'aus'; const off = s.m || s.p || s.dmg, Z = P.T.filter(t => t.side === 0), orte = new Map(Z.map(t => [t, t.v.pos.clone()])), W = off ? Z.map(t => this.warnung(t.v.pos, s.gross ? 2.4 : 1.7, dau, null, ELEM[P.el]?.[1])) : [];
    this.wirke(u, P, dau, t => t.rt.inv > 0 || (orte.has(t) && t.v.pos.distanceTo(orte.get(t)) > (s.gross ? 2.6 : 1.9))); this.nach(dau, () => { r.st = 'frei'; for (const w of W) this.warnAus(w); });
  }
  // Warnkreis am Boden: füllt sich bis zum Einschlag
  warnung(p, rad, dau, folgt, farbe = '#ff3a2a') {
    const g = new T.Group(), mR = new T.MeshBasicMaterial({ color: farbe, transparent: true, opacity: 0.6, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }), mI = mR.clone(); mI.opacity = 0.28;
    const ri = new T.Mesh(new T.RingGeometry(rad * 0.92, rad, 48), mR), inn = new T.Mesh(new T.CircleGeometry(rad, 40), mI); ri.rotation.x = inn.rotation.x = -PI / 2; g.add(ri, inn); this.scene.add(g);
    const w = { g, r: ri, i: inn, rad, t: 0, d: dau, p: folgt ? folgt.v.pos : p.clone(), u: folgt }; this.warn.push(w); return w;
  }
  warnAus(w) { const i = this.warn.indexOf(w); if (i < 0) return; this.warn.splice(i, 1); w.g.removeFromParent(); w.g.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); }
  warnWeg(u) { for (const w of [...this.warn]) if (!u || w.u === u) this.warnAus(w); }
  /* ---------- Kamera: hinter der Spielfigur, Blick zum Ziel */
  folgen(hart) {
    const u = this.held; if (!u) return; const p = u.v.pos, z = this.lock?.v.pos; let dx = 1, dz = 0; if (z) { dx = z.x - p.x; dz = z.z - p.z; const l = Math.hypot(dx, dz); if (l > 0.8) { dx /= l; dz /= l; } else { dx = this.cd.x; dz = this.cd.z; } }
    this.cd.lerp(new V3(dx, 0, dz), hart ? 1 : 0.06).normalize(); const c = this.cd, P = this.G.asp < 1, back = P ? 9.5 : 7.2, hoch = P ? 6.6 : 4.2, s = P ? 0 : 1.1;
    const x = p.x - c.x * back - c.z * s, y = p.z - c.z * back + c.x * s, kx = clamp(x, C, (W0 - 2) * C), kz = clamp(y, C, (H0 - 1.6) * C), drin = Math.hypot(kx - x, kz - y);
    this.shot(kx, hoch + drin * 0.55, kz, p.x + c.x * 3, 1.1, p.z + c.z * 3, 4.5, P ? 52 : 46);
  }
  weit(hart) { if (this.lauf && !this.pause) this.folgen(hart); else super.weit(hart); }
  resize() { this.cam.aspect = this.G.asp; this.cam.updateProjectionMatrix(); if (this.lauf) this.folgen(true); else super.weit(true); }
  /* ---------- Eingabe */
  tipp() { return this.pause ? super.tipp() : false; }
  key(k) {
    if (this.pause || !this.lauf) return super.key(k); if (this.auto && (k === 'back' || k === 'menu')) { this.autoAus(); return true; }
    const u = this.held; if (!u || this.auto) return schutz.has(k);
    if (k === 'ok') this.hau(u); else if (k === 'back') this.rolle(u); else if (k === 'tool' || k === 'tr') this.zielWechsel(1); else if (k === 'tl') this.zielWechsel(-1); else if (k === 'menu' || k === 'map') this.befehl();
    return schutz.has(k);
  }
  dispose() { this.lauf = false; root.classList.remove('echt-lauf'); this.warnWeg(); this.knoepfe?.remove(); super.dispose(); }
}
