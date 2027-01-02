/* Aetherion – Echtzeitkampf: frei laufen, Kombos schlagen, ausweichen, Ziel fixieren, Schnellmenü für Künste.
   Gleiche Arena, gleiche Regeln (logic.js) und gleiche Effekte wie der Rundenkampf in battleview.js. */
import * as T from 'three';
import { BattleView } from './battleview.js';
import { C } from './level.js';
import { HEROES, ELEM, GEAR, IP, SPELLS, ITEMS, SLOTS } from './data.js';
import { kunstVon, spiele, hieb } from './kunst.js';
import { el, ico, iicon } from './nav.js';
import { clamp, uHide } from './kit.js';
const V3 = T.Vector3, PI = Math.PI, W0 = 15, H0 = 11, CX = (W0 - 1) / 2 * C, CZ = (H0 - 1) / 2 * C, $ = (s, r = document) => r.querySelector(s), root = document.documentElement;
const KOMBO = [0.36, 0.36, 0.46, 0.72], HILFE = 0.65, MAGISCH = ['feuer', 'eis', 'blitz', 'dunkel', 'licht', 'netz', 'sporen', 'verg', 'blend', 'schleim'];
const schutz = new Set(['ok', 'back', 'tool', 'tl', 'tr', 'menu', 'map', 'up', 'down', 'left', 'right']);

export class Echtzeit extends BattleView {
  constructor(G, foes, o) { super(G, foes, o); this.auto = false; this.vorOrt = !!o.vorOrt; this.rz = 0; this.plan_ = []; this.warn = []; this.pause = false; this.cd = new V3(1, 0, 0); this.echt = true; }
  sp() { return this.G.fast ? 14 : 1; }
  async init() {
    await super.init(); const B = this.B, sea = this.o.th === 'k_meer'; this.box = sea ? [3 * C - 0.6, 11 * C + 0.6, 2 * C - 0.6, 9 * C + 0.6] : [1.5 * C, (W0 - 2.5) * C, 1.5 * C, (H0 - 2.5) * C];
    for (const u of B.units) { u.home0 = u.home.clone(); u.rt = { cd: (u.side ? 1.3 : 0.4) + Math.random() * (u.side ? 1.6 : 0.8), tk: this.zugzeit(u), st: 'frei', busy: 0, inv: 0, stun: 0, wache: 0, k: 0, kt: 0, roll: -9 }; if (this.o.first === 'hero' && u.side) u.rt.cd += 2; if (this.o.first === 'foe' && u.side) u.rt.cd *= 0.4; }
    this.aa?.classList.remove('an'); if (this.vorOrt) this.platz(); this.held = this.wahlHeld(); this.lock = this.naechster(this.held); this.ui.classList.add('echt');
    this.zme = el('i', 'zeiger'); this.fe.append(this.zme);
    const k = this.knoepfe = el('div', 'rtk', '<button type="button" data-k="ok" class="hau"><b>Angriff</b></button><button type="button" data-k="back" class="roll"><b>Rolle</b></button><button type="button" data-k="menu" class="bef"><b>Künste</b></button><button type="button" data-k="tool" class="zw"><b>Ziel</b></button>');
    k.querySelectorAll('button').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 140); navigator.vibrate?.(8); this.G.audio.unlock?.(); this.key(b.dataset.k); }));
    $('#touch')?.append(k); this.dran = this.held; this.folgen(true); this.kamera(1, true);
  }
  // Kampf am Ort der Begegnung: Helden stehen, wo die Gruppe gerade läuft, Gegner beim berührten Monster
  platz() {
    const X = this.G.X, B = this.B, m = this.o.m, P = X.p, F = X.party || [];
    const mp = m?.w?.g.position || new V3(P.x + Math.sin(X.facing || 0) * 4, 0, P.z + Math.cos(X.facing || 0) * 4); this.mitte = new V3((P.x + mp.x) / 2, 0, (P.z + mp.z) / 2); this.leine = 12 + Math.hypot(P.x - mp.x, P.z - mp.z) / 2; const stell = (u, x, z) => { const q = this.freiNah(x, z); u.v.pos.set(q.x, this.boden(q.x, q.z), q.z); u.home = u.v.pos.clone(); u.home0 = u.home.clone(); };
    let i = 0; for (const u of B.heroes) { const f = u.id === 'geist' ? null : F.find(f => f.id === u.id); if (f) stell(u, f.pos.x, f.pos.z); else stell(u, P.x - 1.2 + i * 0.4, P.z - 1.2); i++; }
    B.foes.forEach((u, k) => { const a = k * 2.1 + 0.6, r = k ? 1.4 + u.r : 0; stell(u, mp.x + Math.cos(a) * r, mp.z + Math.sin(a) * r); });
    const fm = B.foes.reduce((a, f) => a.add(f.v.pos), new V3()).multiplyScalar(1 / B.foes.length); for (const u of B.heroes) u.v.yaw = Math.atan2(fm.x - u.v.pos.x, fm.z - u.v.pos.z); for (const u of B.foes) u.v.yaw = Math.atan2(P.x - u.v.pos.x, P.z - u.v.pos.z);
    this.versteckt = [...F, X.geist?.g, m?.w?.g].filter(Boolean); for (const o of this.versteckt) o.visible = false;
  }
  frei(x, z) { if (!this.vorOrt) { const b = this.box; return x >= b[0] && x <= b[1] && z >= b[2] && z <= b[3]; } return Math.hypot(x - this.mitte.x, z - this.mitte.z) < this.leine && this.G.X.monFrei(x, z); }
  freiNah(x, z) { if (this.frei(x, z)) return { x, z }; for (let r = 0.5; r < 5; r += 0.5) for (let a = 0; a < 6.28; a += 0.6) { const q = { x: x + Math.cos(a) * r, z: z + Math.sin(a) * r }; if (this.frei(q.x, q.z)) return q; } return { x, z }; }
  boden(x, z) { return this.vorOrt ? this.G.X.boden(x, z) : 0; }
  bewege(u, x, z, s, o = {}) { if (this.vorOrt && !this.frei(x, z)) { const q = this.freiNah(x, z); x = q.x; z = q.z; } return super.bewege(u, x, z, s, this.vorOrt ? { ...o, y: this.boden(x, z) } : o); }
  // Sekunden zwischen zwei Aktionen einer Figur (aus dem Tempo-Wert der Rundenregeln)
  zugzeit(u) { return clamp(600 / this.B.spd(u) * 0.3, 1.3, 6); }
  wahlHeld() { return this.B.alive(0).find(h => h.id !== 'geist') || null; }
  naechster(u, ohne) { const F = this.B.alive(1).filter(f => f !== ohne); if (!F.length) return null; if (!u) return F[0]; return F.reduce((a, f) => f.v.pos.distanceTo(u.v.pos) < a.v.pos.distanceTo(u.v.pos) ? f : a); }
  nach(s, f) { this.plan_.push([this.rz + s, f]); }
  /* ---------- Ablauf */
  async run() {
    const B = this.B, G = this.G; this.leisten(); if (this.boss && G.cfg.film && !G.fast && !this.o.nochmal) { await this.bossFilm(B.foes.find(f => f.e.boss)); this.weit(); } else if (this.boss) { const b = B.foes.find(f => f.e.boss); this.auf(b, 9); this.kamera(1, true); this.ansage(`<small>${b.e.titel || ''}</small>${b.n}`, 'gross', 2100); b.v.play('jubel'); this.snd('phase'); this.sk = 1; await this.warte(2); } else { this.ansage(this.o.first === 'hero' ? 'Erstschlag!' : this.o.first === 'foe' ? 'Hinterhalt!' : 'Echtzeitkampf!', this.o.first === 'foe' ? 'rot' : ''); await this.warte(0.5); }
    if (!this.S.flags.tp_echt && !G.fast) { this.S.flags.tp_echt = 1; const d = G.input.dev, t = d === 'touch' ? 'Links wischen zum Laufen. *Angriff* für Kombos, *Rolle* zum Ausweichen, *Ziel* wechselt den Gegner, *Künste* öffnet Magie, IP-Künste und Gegenstände, die Zeit läuft dabei langsam weiter.' : d === 'pad' ? 'Linker Stick läuft. *A* schlägt Kombos, *B* rollt zur Seite, *X* oder die Schultertasten wechseln das Ziel, *Y* öffnet Magie, IP-Künste und Gegenstände, die Zeit läuft dabei langsam weiter.' : 'WASD oder Pfeile laufen. *Leertaste* schlägt Kombos, *X* rollt zur Seite, *F* oder *Q/E* wechselt das Ziel, *M* öffnet Magie, IP-Künste und Gegenstände, die Zeit läuft dabei langsam weiter.'; await G.ui.talk('', t + ' Rollst du genau im Moment des Treffers, wird die Zeit langsam.', { unten: 1 }); G.ui.talkZu(); }
    this.lauf = true; root.classList.add('echt-lauf');
    await new Promise(r => { this.fertig = r; });
    this.lauf = false; this.schnellZu(); root.classList.remove('echt-lauf'); this.warnWeg(); this.ring?.weg(); this.zme.style.display = 'none';
    if (!this.vorOrt && (B.over === 'sieg' || B.over === 'flucht')) { for (const h of B.alive(0)) { h.v.lauf(1); h.home = h.home0; h.v.yaw = Math.atan2(h.home.x - h.v.pos.x, h.home.z - h.v.pos.z); this.bewege(h, h.home.x, h.home.z, 0.55, { lin: 1 }).then(() => { h.v.lauf(0); h.v.yaw = PI / 2; }); } await this.warte(0.6); }
    this.dran = null; this.weit(); return B.over;
  }
  update(dt0, inp) {
    if (this.lauf && !this.pause) { const d = Math.min(dt0, 0.05) * this.takte() * (this.schnell ? 0.22 : 1); this.sim(d, this.schnell || !inp ? { x: 0, y: 0 } : inp); }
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
    for (const u of B.units) this.rutscht(u, d); this.abstand(); if (this.vorOrt) for (const u of B.units) if (!u.dead && !u.mv) u.v.pos.y = this.boden(u.v.pos.x, u.v.pos.z);
    for (const w of [...this.warn]) { w.t += d; const k = clamp(w.t / w.d); w.i.scale.setScalar(0.05 + k * 0.95); w.g.position.set(w.p.x, this.boden(w.p.x, w.p.z) + 0.06, w.p.z); w.r.material.opacity = 0.5 + Math.sin(this.rz * 18) * 0.2; if (w.t > w.d + 0.1) this.warnAus(w); }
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
  geh(u, dx, dz, v, d) { const l = Math.hypot(dx, dz); if (l < 0.02 || u.mv) { if (u.rt.gt) { u.rt.gt = 0; u.v.lauf(0); } return false; } const s = Math.min(l, v * d * (u.stat.frost ? 0.7 : 1)), p = u.v.pos, ax = p.x, az = p.z; p.x += dx / l * s; p.z += dz / l * s; this.rand(p, ax, az); u.v.yaw = Math.atan2(dx, dz); if (!u.rt.gt) { u.rt.gt = 1; u.v.lauf(1); } return true; }
  halt(u) { if (u.rt.gt) { u.rt.gt = 0; u.v.lauf(0); } }
  rand(p, ax, az) { if (!this.vorOrt) { const b = this.box; p.x = clamp(p.x, b[0], b[1]); p.z = clamp(p.z, b[2], b[3]); return; } if (ax == null || this.frei(p.x, p.z) || !this.frei(ax, az)) return; if (this.frei(p.x, az)) p.z = az; else if (this.frei(ax, p.z)) p.x = ax; else { p.x = ax; p.z = az; } }
  zu(u, z, stop, v, d) { const dx = z.v.pos.x - u.v.pos.x, dz = z.v.pos.z - u.v.pos.z, l = Math.hypot(dx, dz); if (l <= stop) { this.halt(u); u.v.yaw = Math.atan2(dx, dz); return true; } this.geh(u, dx, dz, v, d); return false; }
  radius(u) { return u.side ? Math.max(0.55, u.r || 0.6) : 0.5; }
  abstand() { const L = this.B.units.filter(u => !u.dead && !u.mv); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i].v.pos, b = L[j].v.pos, m = this.radius(L[i]) + this.radius(L[j]), dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 0.01; if (l < m) { const k = (m - l) / l * 0.5, wa = L[i].side && L[i].e.boss ? 0.2 : 1, wb = L[j].side && L[j].e.boss ? 0.2 : 1, [x1, z1, x2, z2] = [a.x, a.z, b.x, b.z]; a.x -= dx * k * wa; a.z -= dz * k * wa; b.x += dx * k * wb; b.z += dz * k * wb; this.rand(a, x1, z1); this.rand(b, x2, z2); } } }
  reich(u, z) { return (u.side ? 0.7 + u.r * 0.85 : 1.05 + (HEROES[u.id]?.cls === 'spear' ? 0.6 : 0)) + this.radius(z) * 0.8; }
  // Rückstoß: schiebt über wenige Bilder weg, nie durch Wände; der Kombo-Abschluss stößt weit
  stoss(u, dx, dz, k, e) { const w = (e.u?.rt?.schluss ? 1.5 : 0.5) * k; if (w > 0.05) u.rt.stz = { dx, dz, w, t: 0 }; }
  rutscht(u, d) { const s = u.rt.stz; if (!s) return; if (u.dead || u.mv) { u.rt.stz = null; return; } const a = Math.min(1, s.t / 0.16); s.t += d; const b = Math.min(1, s.t / 0.16), p = u.v.pos, ax = p.x, az = p.z, q = s.w * ((1 - (1 - b) ** 2) - (1 - (1 - a) ** 2)); p.x += s.dx * q; p.z += s.dz * q; this.rand(p, ax, az); if (b >= 1) u.rt.stz = null; }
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
    if (l > w && l < w + 3.2 && this.frei(u.v.pos.x + dx * (l - w + 0.15) / l, u.v.pos.z + dz * (l - w + 0.15) / l)) { const k = (l - w + 0.15) / l; this.bewege(u, u.v.pos.x + dx * k, u.v.pos.z + dz * k, 0.16, { lin: 1 }); }
    const kl = this.klinge(u, i, {}), sp = 1.45, h = u.v.hieb(kl, sp); this.snd('schwung'); r.busy = h + (i === 3 ? 0.4 : 0.2);
    this.nach(h, () => { if (z.dead) return; const n = Math.hypot(z.v.pos.x - u.v.pos.x, z.v.pos.z - u.v.pos.z); if (n <= w + 0.5) this.treffer(u, z, i, i === 3 ? 1 : 0); });
    this.nach(r.busy, () => { if (r.puffer && !u.dead && u === this.held) { r.puffer = 0; this.hau(u); } });
  }
  // ein Kombo-Treffer: Rundenschaden mal Kombo-Faktor
  treffer(u, z, i, q) { const B = this.B; if (z.dead || B.over) return; const P = B.plan(u, { a: 'attacke', to: z }); P.s = { ...P.s, m: KOMBO[i] * (u === this.held && !this.auto ? 1 : HILFE) }; const ev = B.apply(P, P.hits[0], q); u.rt.schluss = i === 3; if (ev.some(x => x.k === 'schaden')) { u.ip = Math.min(100, u.ip + 1.6); const sn = hieb(this.ku, u, z, P, i, ev.some(x => x.crit)); if (sn) this.snd(sn); if (i === 3) this.sk = Math.max(this.sk, 0.6); } this.zeig(ev); }
  rolle(u, weg) {
    const r = u.rt; if (this.rz - r.roll < 0.5 || u.mv || this.steht(u)) return; r.roll = this.rz; r.busy = 0.42; r.inv = 0.42; r.puffer = 0;
    const f = this.cl.clone().sub(this.cp).setY(0).normalize(), I = u === this.held && this.inp || { x: 0, y: 0 }; let x = -f.z * I.x + f.x * -I.y, z = f.x * I.x + f.z * -I.y; if (weg) { x = u.v.pos.x - weg.x; z = u.v.pos.z - weg.z; } if (Math.hypot(x, z) < 0.1) { const q = this.lock?.v.pos || new V3(u.v.pos.x + 1, 0, u.v.pos.z); x = u.v.pos.x - q.x; z = u.v.pos.z - q.z; } const l = Math.hypot(x, z) || 1, p = u.v.pos.clone(); let w = 3.3; while (w > 0.4 && !this.frei(u.v.pos.x + x / l * w, u.v.pos.z + z / l * w)) w -= 0.4; p.x += x / l * w; p.z += z / l * w; this.rand(p);
    u.v.yaw = Math.atan2(x, z); u.v.play('roll'); this.snd('schwung'); this.fx.dust(u.v.pos.x, 0.1, u.v.pos.z, 4, 0.8); this.halt(u); this.bewege(u, p.x, p.z, 0.36, { lin: 1 });
  }
  // Ausweichen im letzten Moment: Zeitlupe und IP
  perfekt(u) { if (this.rz - u.rt.roll > 0.3) return; u.ip = Math.min(100, u.ip + 8); this.zeitlupe = 0.55; this.ansage('Perfekt ausgewichen!', 'klein', 900); this.snd('perfekt'); this.S.st.takt++; this.G.input.rumble(0.4, 80); this.fx.ring(u.v.pos.x, 0.9, u.v.pos.z, 1.6, '#a8e8ff'); }
  zielWechsel(dir = 1) { const F = this.B.alive(1); if (F.length < 2) return; const i = F.indexOf(this.lock); this.lock = F[(i + dir + F.length) % F.length]; this.snd('hover'); }
  /* ---------- Schnellmenü: Künste, Magie, Gegenstände ohne Pause und ohne Zielabfrage, die Zeit läuft langsam weiter */
  liste(u) {
    const S = this.S, L = [], seen = new Set();
    for (const g of SLOTS.map(k => GEAR[u.h.eq[k]]).filter(Boolean)) { if (seen.has(g.ip)) continue; seen.add(g.ip); const x = IP[g.ip]; L.push({ a: 'ip', id: g.ip, x, ok: x.k <= u.ip, k: x.k + ' %', c: ELEM[x.el || (x.heal ? 'licht' : 'neutral')]?.[1] }); }
    for (const id of u.h.spells.filter(s => s !== 'ruf')) { const x = SPELLS[id]; L.push({ a: 'zauber', id, x, ok: x.mp <= u.mp, k: x.mp + ' MP', c: ELEM[x.el || (x.heal ? 'licht' : 'neutral')]?.[1] }); }
    for (const id of Object.keys(S.items).filter(i => S.items[i] > 0 && ITEMS[i].t !== 'k' && !ITEMS[i].feld && !ITEMS[i].perm)) L.push({ a: 'item', id, x: ITEMS[id], ok: true, k: '×' + S.items[id], it: 1 });
    if (!this.boss && !this.o.noflee) L.push({ a: 'flucht', x: { n: 'Flucht' }, ok: true, k: '', fl: 1 });
    return L;
  }
  befehl() {
    const u = this.held; if (!u || this.steht(u)) return; if (this.schnell) return this.schnellZu(); const L = this.liste(u); if (!L.length) { this.ansage('Keine Künste, Zauber oder Gegenstände', 'klein', 900); return; }
    const e = this.schnell = el('div', 'rtm'); this.sw = Math.max(0, u.h.rtw ? L.findIndex(x => x.ok && x.id === u.h.rtw) : L.findIndex(x => x.ok));
    L.forEach((q, i) => { const b = el('button', 'rtc' + (q.ok ? '' : ' aus'), `${q.it ? ico(iicon(q.id)) : q.fl ? ico('rauch') : `<i class="ep" style="--c:${q.c || '#fff'}"></i>`}<span>${q.x.n}</span><em>${q.k}</em>`); b.type = 'button'; b.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); this.sw = i; this.wahl(); }); e.append(b); });
    const z = el('button', 'rtc zu', `${ico('x')}<span>Zurück</span>`); z.type = 'button'; z.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); this.schnellZu(); }); e.append(z);
    this.sL = L; document.body.append(e); this.markier(); this.snd('click'); this.ansage('Zeit verlangsamt', 'klein', 700);
  }
  markier() { [...this.schnell.children].forEach((b, i) => b.classList.toggle('an', i === this.sw)); this.schnell.children[this.sw]?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }); const q = this.sL[this.sw]; this.info(q ? q.x.d || (q.a === 'zauber' ? this.G.ui.zText(q.x) : '') : ''); }
  schnellZu() { this.schnell?.remove(); this.schnell = null; this.info(''); }
  wahl() {
    const u = this.held, q = this.sL?.[this.sw]; if (!q || !u) return; if (!q.ok) { this.snd('falsch'); return; } if (u.rt.busy > 0.05 || u.mv) { this.snd('falsch'); return; } this.schnellZu(); const B = this.B, x = q.x;
    if (q.a === 'flucht') { const P = B.plan(u, { a: 'flucht' }); this.snd('flucht'); this.ansage(P.pre[0]?.ok ? 'Ihr entkommt!' : 'Kein Entkommen!', P.pre[0]?.ok ? '' : 'rot'); return; }
    const H = B.heroes.filter(h => h.id !== 'geist'); let to = null; if (x.t === 'e') to = this.lock && !this.lock.dead ? this.lock : this.naechster(u); else if (x.t === 'a') to = x.revive && !x.heal ? H.find(h => h.dead) : H.filter(h => !h.dead).sort((a, b) => a.hp / a.st.hp - b.hp / b.st.hp)[0];
    if (x.t === 'a' && !to) { this.ansage('Niemand braucht das gerade', 'klein', 900); return; } u.h.rtw = q.id; const P = B.plan(u, { a: q.a, id: q.id, to }); if (P.s.ipk && this.G.cfg.film) { const c = ELEM[P.el]?.[1] || '#ffd86a', w = u.v.pos; this.zeitlupe = 0.55; this.zoomK = 13; this.zoomV = 2.2; this.ku.dunkel(0.5, 0.45); this.fx.ring(w.x, w.y + 0.1, w.z, 2.6, c); this.snd('musou', 0.8); const r = document.documentElement; r.classList.add('film'); setTimeout(() => this.dreh || r.classList.remove('film'), 620); } this.halt(u); this.wirke(u, P, q.a === 'ip' ? 0.85 : q.a === 'zauber' ? 0.65 : 0.4); this.leisten();
  }
  /* ---------- Mitstreiter */
  helfer(u, d) {
    const r = u.rt, B = this.B; if (this.steht(u)) { this.halt(u); return; }
    for (const w of this.warn) if (!w.h?.has(u) && w.t > w.d - 0.45 && w.p.distanceTo(u.v.pos) < (w.rad || 2) + 0.6) { (w.h || (w.h = new Set())).add(u); if (u.v.f && Math.random() < 0.45 && !u.mv) { r.busy = 0; r.st = 'frei'; this.rolle(u, w.p); return; } }
    if (r.busy > 0 || u.mv) return;
    if (r.st === 'nah') { const z = r.z; if (!z || z.dead) { r.st = 'frei'; return; } if (this.zu(u, z, this.reich(u, z) - 0.2, 5, d) || this.rz > r.bis) { r.st = 'frei'; r.k = 0; this.kombo(u, z, 1 + (Math.random() < 0.5)); } return; }
    const ziel = this.lock || this.naechster(u), fuehr = this.held && this.held !== u ? this.held : null;
    if (r.cd <= 0 && ziel) { r.cd = this.zugzeit(u) * 1.35; const A = u.id === 'geist' ? B.geistAct(u) : B.auto(u); if (A.a === 'attacke' || A.a === 'geist' && A.s.basis) { const z = A.to && !A.to.dead ? A.to : this.naechster(u); if (!z) return; if (u.nah === false || u.id === 'geist') { this.kombo(u, z, 1); return; } r.st = 'nah'; r.z = z; r.bis = this.rz + 3; return; } if (A.a === 'wache') { u.guard = true; r.wache = 2; u.v.play('wache'); return; } if (A.a === 'flucht') return; const P = B.plan(u, A); if (P.s.m && P.T[0]?.side === 1) P.s = { ...P.s, m: P.s.m * HILFE }; this.wirke(u, P, 0.8); return; }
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
    this.cd.lerp(new V3(dx, 0, dz), hart ? 1 : 0.06).normalize(); const c = this.cd, P = this.G.asp < 1, abst = z ? Math.min(14, Math.hypot(z.x - p.x, z.z - p.z)) : 3, gr = this.lock ? Math.max(1, this.lock.ho * 0.5) : 1;
    // Hochformat: Figur und Ziel zusammen ins Bild, dafür weiter zurück und höher
    const back = (P ? 8 + abst * 0.75 + gr : 7.2) + (this.vorOrt ? 0.8 : 0), hoch = (P ? 6 + abst * 0.35 + gr * 0.6 : 4.2) + (this.vorOrt ? 1.4 : 0), s = P ? 0 : 1.1, vor = P ? Math.min(abst * 0.5, 5) : 3, y0 = this.boden(p.x, p.z);
    const x = p.x - c.x * back - c.z * s, y = p.z - c.z * back + c.x * s, kx = this.vorOrt ? x : clamp(x, C, (W0 - 2) * C), kz = this.vorOrt ? y : clamp(y, C, (H0 - 1.6) * C), drin = Math.hypot(kx - x, kz - y);
    BattleView.prototype.shot.call(this, kx, y0 + hoch + drin * 0.55, kz, p.x + c.x * vor, y0 + 1.1, p.z + c.z * vor, 4.5, P ? 54 : 46);
  }
  weit(hart) { if (this.lauf && !this.pause || this.vorOrt) this.folgen(hart); else super.weit(hart); }
  // Sieg- und Niederlagenbild: am Ort der Begegnung die Gruppe von vorn zeigen
  shot(...a) { if (!this.ver) return super.shot(...a); const H0 = this.B.heroes.filter(h => h.id !== 'geist'), H = H0.some(h => !h.dead) ? H0.filter(h => !h.dead) : H0, m = H.reduce((s, h) => s.add(h.v.pos), new V3()).multiplyScalar(1 / Math.max(1, H.length)), c = this.cd, d = this.G.asp < 1 ? 8 : 5.5; super.shot(m.x + c.x * d - c.z * 1.2, m.y + 2.6, m.z + c.z * d + c.x * 1.2, m.x, m.y + 1, m.z, 2.4, this.G.asp < 1 ? 50 : 42); }
  async sieg() { this.ver = this.vorOrt; try { return await super.sieg(); } finally { this.ver = false; } }
  async tot() { this.ver = this.vorOrt; try { return await super.tot(); } finally { this.ver = false; } }
  resize() { this.cam.aspect = this.G.asp; this.cam.updateProjectionMatrix(); if (this.lauf || this.vorOrt) this.folgen(true); else super.weit(true); }
  /* ---------- Eingabe */
  tipp() { return this.pause ? super.tipp() : false; }
  key(k) {
    if (this.pause || !this.lauf) return super.key(k); if (this.auto && (k === 'back' || k === 'menu')) { this.autoAus(); return true; }
    const u = this.held; if (!u || this.auto) return schutz.has(k);
    if (this.schnell) { const n = this.sL.length; if (['left', 'up', 'tl'].includes(k)) { this.sw = (this.sw + n - 1) % n; this.snd('hover'); this.markier(); } else if (['right', 'down', 'tr'].includes(k)) { this.sw = (this.sw + 1) % n; this.snd('hover'); this.markier(); } else if (k === 'ok') this.wahl(); else if (k === 'back' || k === 'menu' || k === 'map') this.schnellZu(); return schutz.has(k); }
    if (k === 'ok') this.hau(u); else if (k === 'back') this.rolle(u); else if (k === 'tool' || k === 'tr') this.zielWechsel(1); else if (k === 'tl') this.zielWechsel(-1); else if (k === 'menu' || k === 'map') this.befehl();
    return schutz.has(k);
  }
  dispose() { this.lauf = false; this.schnellZu(); root.classList.remove('echt-lauf'); this.warnWeg(); this.knoepfe?.remove(); const h = this.held && !this.held.dead ? this.held.v.pos.clone() : null; super.dispose();
    if (this.vorOrt) { for (const o of this.versteckt || []) o.visible = true; const X = this.G.X; if (h && X?.p && this.frei(h.x, h.z) && this.B.over === 'sieg') X.stelleHin(h.x, h.z); } }
}
