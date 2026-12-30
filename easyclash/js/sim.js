/* EASYCLASH – Kampf-Engine ohne Grafik (läuft auch in Node), feste 60 Takte pro Sekunde.
 * Freier 3D-Kampf mit Fliegen, Hindernissen, Verfolgung, Abwehr, Tausch, Strahlenduell, Verwandlung und Ultimate. Längen in Metern.
 * Eingabe je Takt: { mx, mz: Richtung in der Welt (−1…1), l,h,j,d,e,s,u,k,t: gerade gedrückt, G,E,J: gehalten } */
export const FPS = 60, DT = 1 / 60, HP = 1000, KI = 100;
const len = Math.hypot, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const W0 = { spd: 1, pow: 1, def: 1, ki: 1, wt: 1, reach: 1 };
/* st Anlauf, act Treffer, rec Erholung, dmg, r Reichweite, hs Taumeln, gd Abwehrschaden, kb Wegschleudern, up Hochschlagen, sp Herunterschmettern */
const m = (anim, st, act, rec, dmg, o) => Object.assign({ anim, st, act, rec, dmg, r: 1.75, hs: 20, gd: 6, push: 2.2, lunge: 3.2 }, o);
export const MV = {
  jab: m('jab', 6, 3, 8, 15), cross: m('cross', 7, 3, 9, 17), hook: m('hook', 8, 3, 10, 18), hookR: m('hookR', 8, 3, 10, 18), body: m('body', 8, 3, 10, 18), elbow: m('elbow', 8, 3, 10, 19), backfist: m('backfist', 8, 3, 10, 18), knee: m('knee', 8, 3, 10, 19), palm: m('palm', 9, 3, 12, 20), kick: m('kick', 9, 3, 11, 20, { r: 1.95 }), high: m('high', 9, 3, 12, 20), chop: m('chop', 8, 3, 10, 18),
  roundE: m('round', 11, 4, 18, 32, { r: 2, kb: 13, gd: 12 }), spinE: m('spin', 12, 4, 18, 34, { r: 2.1, kb: 14, gd: 14 }), dblE: m('dbl', 11, 4, 18, 32, { kb: 14, gd: 12 }), axeE: m('axe', 13, 4, 18, 34, { r: 1.95, down: 1, gd: 14 }), hamE: m('hammer', 13, 4, 20, 36, { down: 1, gd: 16 }), shE: m('shoulder', 11, 5, 18, 32, { kb: 15, gd: 14, lunge: 5 }),
  heavy: m('cross', 15, 4, 22, 52, { kb: 21, gd: 22, lunge: 5, wk: 1, heavy: 1 }), heavyK: m('round', 16, 4, 22, 54, { kb: 21, r: 2.1, gd: 22, lunge: 5, heavy: 1 }), heavyD: m('dbl', 15, 4, 24, 52, { kb: 22, gd: 24, lunge: 5, heavy: 1 }), heavyH: m('hammer', 18, 4, 24, 62, { kb: 16, gd: 30, lunge: 5, heavy: 1 }),
  launch: m('upper', 13, 4, 24, 36, { up: 12.5, gd: 14, lunge: 4, heavy: 1 }), launchK: m('high', 13, 4, 24, 36, { up: 12.5, gd: 14, lunge: 4, heavy: 1 }), sweep: m('sweep', 13, 4, 20, 30, { r: 2.05, trip: 1, gd: 8, low: 1, heavy: 1 }),
  aj: m('aJab', 6, 3, 8, 14, { air: 1 }), ap: m('aPunch', 7, 3, 9, 16, { air: 1 }), ak: m('aKick', 8, 3, 10, 18, { air: 1, r: 1.95 }), ar: m('aRound', 11, 4, 16, 30, { air: 1, kb: 14, r: 2 }),
  aHeavy: m('aRound', 14, 4, 20, 50, { air: 1, kb: 22, r: 2.05, gd: 22, lunge: 5, heavy: 1 }), aUp: m('aUpper', 12, 4, 20, 36, { air: 1, up: 11.5, gd: 14, lunge: 4, heavy: 1 }), aSpike: m('aSpike', 14, 4, 20, 48, { air: 1, sp: 26, gd: 20, lunge: 4, heavy: 1 }), dive: m('dive', 10, 16, 14, 40, { air: 1, r: 1.7, kb: 10, dive: 1, gd: 16, heavy: 1 }),
};
export const STYLE = {
  box: { L: ['jab', 'cross', 'hook', 'body', 'dblE'], H: 'heavy', U: 'launch', B: 'sweep' }, kick: { L: ['jab', 'kick', 'high', 'knee', 'spinE'], H: 'heavyK', U: 'launchK', B: 'sweep' },
  wild: { L: ['hook', 'hookR', 'elbow', 'knee', 'shE'], H: 'heavyH', U: 'launch', B: 'sweep' }, tech: { L: ['chop', 'palm', 'elbow', 'kick', 'roundE'], H: 'heavyD', U: 'launch', B: 'sweep' },
  heavy: { L: ['hookR', 'hook', 'body', 'hamE'], H: 'heavyH', U: 'launch', B: 'sweep' }, magic: { L: ['palm', 'backfist', 'palm', 'dblE'], H: 'heavyD', U: 'launchK', B: 'sweep' },
};
const AIR = { L: ['aj', 'ap', 'ak', 'ar'], H: 'aHeavy', U: 'aUp', B: 'aSpike' };
/* Spezialangriffe: Grundwerte je Art (Name, Farbe und Element kommen aus der Figur) */
export const SP = {
  beam: { n: 'Energiestrahl', cost: 30, st: 30, dmg: 150 }, orb: { n: 'Energiekugel', cost: 25, st: 24, dmg: 105 }, barrage: { n: 'Kugelhagel', cost: 28, st: 12, dmg: 130 }, rush: { n: 'Sturmlauf', cost: 28, st: 12, dmg: 140 },
  quake: { n: 'Beben', cost: 26, st: 24, dmg: 105 }, tornado: { n: 'Wirbel', cost: 26, st: 12, dmg: 120 }, dive: { n: 'Himmelssturz', cost: 28, st: 20, dmg: 105 }, clones: { n: 'Doppelgänger', cost: 32, st: 18, dmg: 140 },
  summon: { n: 'Beschwörung', cost: 30, st: 20, dmg: 135 }, bind: { n: 'Fessel', cost: 25, st: 18, dmg: 55 }, hole: { n: 'Schwarzes Loch', cost: 34, st: 24, dmg: 130 }, rain: { n: 'Regen', cost: 32, st: 20, dmg: 140 }, wave: { n: 'Schallwelle', cost: 26, st: 16, dmg: 95 }, buff: { n: 'Kraftschub', cost: 30, st: 30, dmg: 0 },
};
export const CASTPOSE = { beam: 'beam', orb: 'blast', barrage: 'blast', rush: 'shoulder', quake: 'slam', tornado: 'spin', dive: 'orb', clones: 'seal', summon: 'orb', bind: 'point', hole: 'orb', rain: 'orb', wave: 'seal', buff: 'seal' };
export const ULTCOST = 75;

export function fighter(ch, i, st) {
  const s = Object.assign({}, W0, ch.stats || {}), x = i ? 4 : -4;
  return { i, ch, s, x, y: st ? st.ground(x, 0) : 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: i ? -Math.PI / 2 : Math.PI / 2, gr: true, fly: false, hp: HP, ki: 50, gd: 100, aw: 0, form: 0, sub: 4, subT: 0, st: 'free', t: 0, mv: null, id: '', ch0: 0, hit: false, stun: 0, inv: 0, buf: '', bufT: 0, dir: 'n', chain: 0, combo: 0, cdmg: 0, chase: 0, eHold: 0, jHold: 0, lastG: false, buff: 0, dmgMade: 0, wins: 0, maxCombo: 0, cool: 0, run: 0, rune: null, air: 0, grabT: 0, mashed: 0, moveX: 0, moveZ: 0, fl: 0 };
}
export const FLAT = { R: 34, top: 24, ground: () => 0, obs: [], liquid: null };
export function newMatch(o) { return { chars: o.chars, target: o.target || 2, time: o.time || 99, round: 0, wins: [0, 0], over: false, winner: -1, fantasy: !!o.fantasy, hpK: o.hpK || [1, 1], powK: o.powK || [1, 1], seed: (o.seed || 7) >>> 0 }; }
export function newRound(M, stage) {
  M.round++; stage = stage || FLAT; const W = { M, stage, f: M.chars.slice(0, 2).map((c, i) => fighter(c, i, stage)), phase: 'intro', pt: 0, time: M.time, ev: [], proj: [], beams: [], fields: [], clash: null, cine: null, stop: 0, slow: 0, frame: 0, winner: -1, perfect: false, runes: [], runeT: 240, rs: (M.seed * 31 + M.round * 7919) >>> 0, id: 1 };
  W.f.forEach((F, i) => { F.hp = F.max = Math.round(HP * M.hpK[i]); F.pk = M.powK[i]; face(F, W.f[1 - i], 1); }); return W;
}
export const rnd = W => { W.rs = (Math.imul(W.rs, 1103515245) + 12345) >>> 0; return (W.rs >>> 8) / 16777216; };
const ev = (W, k, o) => W.ev.push(Object.assign({ k }, o)), other = (W, F) => W.f[1 - F.i];
export const dist = (A, B) => len(A.x - B.x, A.y - B.y, A.z - B.z);
const set = (F, s) => { F.st = s; F.t = 0; F.mv = null; };
function face(F, O, k) { const a = Math.atan2(O.x - F.x, O.z - F.z); let d = a - F.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); F.yaw += d * (k || .25); }
export const pw = F => F.s.pow * F.pk * (1 + F.form * .16) * (F.buff > 0 ? 1.2 : 1), sp = F => F.s.spd * (1 + F.form * .06) * (F.buff > 0 ? 1.1 : 1);
const busyHit = F => F.st === 'hit' || F.st === 'blown' || F.st === 'stun' || F.st === 'held' || F.st === 'down' || F.st === 'getup';
/* höchste Fläche unter (x, z) – Gelände oder Oberseite eines Hindernisses */
export function floorAt(W, x, z, y) { let g = W.stage.ground(x, z); for (const o of W.stage.obs) if (o.hp > 0 && y >= o.y + o.h - .45 && len(x - o.x, z - o.z) < o.r * .92) g = Math.max(g, o.y + o.h); return g; }

function start(W, F, id, extra) {
  const d = MV[id], O = other(W, F), k = sp(F) * (extra && extra.fast ? 1.15 : 1); set(F, 'atk'); F.id = id; F.hit = false; F.buf = '';
  F.mv = Object.assign({}, d, { st: Math.max(3, Math.round(d.st / k)), rec: Math.round(d.rec / k), dmg: d.dmg * pw(F), r: d.r * F.s.reach }); F.flip = F.chain % 2 === 1 && !d.heavy;
  face(F, O, 1); const D = dist(F, O), want = F.mv.r - .55; let L = d.lunge + (F.chase ? 3 : 0); if (D > want && D < want + L + 2.5) { const s = Math.min(D - want, L) / (F.mv.st * DT) * .95, ux = (O.x - F.x) / D, uy = (O.y - F.y) / D, uz = (O.z - F.z) / D; F.vx = ux * s; F.vz = uz * s; if (!F.gr || F.fly) F.vy = uy * s; } else { F.vx *= .3; F.vz *= .3; }
  if (d.dive) { F.vx = (O.x - F.x) / D * 15; F.vz = (O.z - F.z) / D * 15; F.vy = -15; F.fly = false; } ev(W, 'swing', { i: F.i, id, heavy: d.heavy, anim: d.anim });
}
const styleOf = F => STYLE[F.ch.style] || STYLE.box;
function pressL(W, F) { const set0 = F.gr && !F.fly ? styleOf(F) : AIR; start(W, F, set0.L[F.chain % set0.L.length]); F.chain++; F.chainT = 26; }
function pressH(W, F) { const s = F.gr && !F.fly ? styleOf(F) : AIR; start(W, F, F.dir === 'f' ? s.U : F.dir === 'b' ? s.B : s.H); F.chain = 0; }

/* ---------- Spezialangriffe ---------- */
export const spec = (F, n) => { const c = F.ch, s = n === 'u' ? c.ult : F.rune && n === 's1' ? F.rune : (n === 's2' && c.s2) || c.s1; return s; };
function cast(W, F, n) {
  const s = spec(F, n), B = SP[s.k], u = n === 'u', cost = u ? ULTCOST : F.rune && n === 's1' ? 0 : B.cost; if (F.ki < cost) { ev(W, 'noki', { i: F.i }); return false; }
  F.ki -= cost; set(F, 'cast'); F.sp = Object.assign({}, B, s, { u, dmg: B.dmg * pw(F) * (u ? 2.15 : 1) * (s.pow || 1) }); F.id = CASTPOSE[s.k]; F.hit = false; F.seq = 0; F.buf = ''; if (F.rune && n === 's1') { F.runeN = (F.runeN || 1) - 1; if (F.runeN <= 0) F.rune = null; }
  F.vx = F.vy = F.vz = 0; face(F, other(W, F), 1); if (u) { W.cine = { k: 'ult', i: F.i, t: 0, d: 74 }; F.inv = 40; ev(W, 'ult', { i: F.i, n: s.n, sp: s }); } else ev(W, 'cast', { i: F.i, n: s.n, sp: s }); return true;
}
const aim = (F, O, h) => { const dx = O.x - F.x, dy = O.y + .2 - F.y + (h || 0), dz = O.z - F.z, l = len(dx, dy, dz) || 1; return [dx / l, dy / l, dz / l]; };
function shoot(W, F, o) { const O = other(W, F), d = o.d || aim(F, O); W.proj.push(Object.assign({ id: W.id++, o: F.i, x: F.x + d[0] * .9, y: F.y + 1.25 + d[1] * .5, z: F.z + d[2] * .9, vx: d[0] * o.v, vy: d[1] * o.v, vz: d[2] * o.v, r: .35, life: 100, home: 0, t: 0, gd: 5, el: F.ch.el, col: F.ch.col }, o)); ev(W, 'shot', { i: F.i, big: o.big, kind: o.kind }); }
function castTick(W, F) {
  const s = F.sp, O = other(W, F), t = F.t - s.st, u = s.u, D = dist(F, O); if (F.t < s.st) { face(F, O, .3); if (F.gr && !F.fly) { F.vx *= .8; F.vz *= .8; } else { F.vx *= .8; F.vz *= .8; F.vy *= .8; } return; }
  const el = s.el || F.ch.el, col = s.col || F.ch.col, end = r => { set(F, 'rec'); F.stun = r; };
  switch (s.k) {
    case 'beam': if (t === 0) { const d = aim(F, O); W.beams.push(F.beam = { id: W.id++, o: F.i, x: F.x, y: F.y + 1.25, z: F.z, dx: d[0], dy: d[1], dz: d[2], len: .5, w: u ? 1.7 : .7, t: 0, life: u ? 100 : 62, dmg: s.dmg, n: 0, on: true, el, col, u }); ev(W, 'beam', { i: F.i, u, el }); } F.vx = F.vz = 0; if (!F.gr) F.vy = 0; if (!F.beam || !F.beam.on) end(u ? 26 : 18); break;
    case 'orb': if (t === 0) shoot(W, F, { v: u ? 11 : 17, r: u ? 3.4 : .85, dmg: s.dmg, home: u ? 1.4 : 2.6, big: true, kb: u ? 24 : 16, life: u ? 220 : 150, gd: u ? 60 : 24, kind: 'orb', el, col, hp: u ? 9 : 3, y: F.y + (u ? 5.2 : 1.3) }); if (t > (u ? 30 : 12)) end(u ? 16 : 12); break;
    case 'barrage': { const n = u ? 30 : 11; if (t % 4 === 0 && t / 4 < n) { const d = aim(F, O), a = .16; d[0] += (rnd(W) - .5) * a; d[1] += (rnd(W) - .5) * a; d[2] += (rnd(W) - .5) * a; shoot(W, F, { v: 26, d, r: .32, dmg: s.dmg / n * 1.25, home: 1.2, life: 80, kind: 'blast', el, col, hs: 16 }); F.flip = !F.flip; F.pop = 8; } face(F, O, .2); if (t > n * 4 + 4) { if (u) shoot(W, F, { v: 20, r: 1.4, dmg: s.dmg * .3, home: 2.6, big: true, kb: 22, life: 120, gd: 30, kind: 'orb', el, col }); end(16); } break; }
    case 'rush': if (!F.seq) { const v = u ? 34 : 27, d = aim(F, O, -.2); F.vx = d[0] * v; F.vz = d[2] * v; F.vy = F.gr && Math.abs(O.y - F.y) < 1 ? 0 : d[1] * v; face(F, O, .5); F.nog = 2; if (D < 1.9 && O.inv <= 0 && !['down', 'getup'].includes(O.st)) { if (O.st === 'guard') { hurt(W, F, O, { dmg: s.dmg * .5, gd: u ? 60 : 35, r: 9, kb: 10 }); end(26); break; } if (dodge(W, F, O)) { end(24); break; } F.seq = 1; F.sq = 0; set2(O, 'held'); if (u) { W.cine = { k: 'rush', i: F.i, t: 0, d: 0, live: true }; } } else if (t > (u ? 34 : 26)) end(20); }
      else { const n = u ? 16 : 7, g = u ? 7 : 6; F.vx = F.vy = F.vz = 0; O.vx = O.vy = O.vz = 0; F.nog = O.nog = 2; O.st = 'held'; O.t = 0; const a = F.yaw, rr = 1.25; if (u && F.sq % (g * 4) === 0 && F.sq) { F.yaw += 1.9; ev(W, 'tele', { i: F.i, x: F.x, y: F.y, z: F.z }); } F.x += (O.x - Math.sin(F.yaw) * rr - F.x) * .6; F.z += (O.z - Math.cos(F.yaw) * rr - F.z) * .6; F.y += (O.y - F.y) * .5; if (u && O.y < W.stage.ground(O.x, O.z) + 7) { O.y += .035; } void a; if (F.sq % g === 2 && F.sq < n * g) { const q = Math.floor(F.sq / g); F.rushA = ['cross', 'hook', 'kick', 'elbow', 'knee', 'round', 'body', 'upper'][q % 8]; F.rushT = 0; O.hitA = q % 3; dmgOnly(W, F, O, s.dmg * .72 / n); W.stop = 1; ev(W, 'hit', hitEv(F, O, s.dmg / n, { })); } F.rushT = (F.rushT || 0) + 1; F.sq++; if (F.sq >= n * g + 6) { if (W.cine && W.cine.k === 'rush') W.cine = null; O.st = 'free'; hurt(W, F, O, { dmg: s.dmg * .28, kb: u ? 28 : 20, r: 9, gd: 0, big: 1, sure: 1, heavy: 1 }); F.rushA = null; end(14); } } break;
    case 'quake': if (t === 0) { const R = u ? 14 : 7.5; W.fields.push({ id: W.id++, k: 'quake', o: F.i, x: F.x, y: W.stage.ground(F.x, F.z), z: F.z, r: .5, R, t: 0, life: u ? 34 : 22, dmg: s.dmg, el, col, hit: false }); ev(W, 'quake', { i: F.i, u, el, R }); for (const o of W.stage.obs) if (o.hp > 0 && len(o.x - F.x, o.z - F.z) < R) smashOb(W, o, 60); } if (t > 14) end(18); break;
    case 'tornado': { const L = u ? 96 : 46; if (t === 0) { F.fld = { id: W.id++, k: 'tornado', o: F.i, x: F.x, y: F.y, z: F.z, r: u ? 4.2 : 2.3, t: 0, life: L, dmg: s.dmg, el, col, stick: true }; W.fields.push(F.fld); ev(W, 'tornado', { i: F.i, u, el }); } const d = aim(F, O), v = 9.5; F.vx = d[0] * v; F.vz = d[2] * v; if (!F.gr || F.fly || O.y - F.y > 1.4) { F.vy = d[1] * v; F.nog = 2; } F.spin = 1; if (t >= L) { F.spin = 0; end(20); } break; }
    case 'dive': if (t === 0) { ev(W, 'tele', { i: F.i, x: F.x, y: F.y, z: F.z }); F.x = O.x; F.z = O.z; F.y = Math.min(W.stage.top - 1, O.y + (u ? 14 : 8)); F.inv = 14; F.fly = false; } if (t < 12) { F.vx = F.vy = F.vz = 0; F.nog = 2; } else { F.vy = u ? -44 : -32; F.nog = 2; F.x += (O.x - F.x) * .1; F.z += (O.z - F.z) * .1; const g = floorAt(W, F.x, F.z, F.y); if (F.y <= g + .5) { F.y = g; F.vy = 0; W.fields.push({ id: W.id++, k: 'quake', o: F.i, x: F.x, y: g, z: F.z, r: 1.4, R: u ? 9 : 4.2, t: 0, life: 12, dmg: s.dmg, el, col, hit: false, tall: 3 }); ev(W, 'quake', { i: F.i, u, el, R: u ? 9 : 4.2, crater: 1 }); end(20); } else if (D < 2 && !F.hit && O.inv <= 0) { F.hit = true; hurt(W, F, O, { dmg: s.dmg * .6, sp: 30, gd: 34, r: 9, heavy: 1 }); } } break;
    case 'clones': { const n = u ? 9 : 4; if (t === 0) { for (let k = 0; k < n; k++) { const a = k / n * 6.283 + rnd(W), R = 5 + rnd(W) * 2; W.proj.push({ id: W.id++, o: F.i, x: O.x + Math.sin(a) * R, y: O.y, z: O.z + Math.cos(a) * R, vx: 0, vy: 0, vz: 0, r: .8, life: 34 + k * 7, wait: 10 + k * 7, t: 0, clone: true, home: 30, v: 19, dmg: s.dmg / n, gd: 9, hs: 24, kind: 'clone', el, col, last: k === n - 1, kb: k === n - 1 ? 18 : 0 }); } ev(W, 'clones', { i: F.i, n }); } if (t > (u ? 40 : 18)) end(14); break; }
    case 'summon': if (t === 0) { const p = [O.x + O.vx * .25, O.z + O.vz * .25]; W.fields.push({ id: W.id++, k: 'summon', o: F.i, x: p[0], z: p[1], y: floorAt(W, p[0], p[1], O.y + 1), r: u ? 6 : 2.7, t: 0, life: u ? 78 : 50, dmg: s.dmg, el, col, obj: s.obj || 'meteor', u, hit: false }); ev(W, 'summon', { i: F.i, u, obj: s.obj }); } if (t > (u ? 46 : 20)) end(12); break;
    case 'bind': if (t === 0) { W.fields.push({ id: W.id++, k: 'bind', o: F.i, x: O.x, y: O.y, z: O.z, r: u ? 4 : 1.7, t: 0, life: u ? 60 : 30, dmg: s.dmg, el, col, u, hit: false }); ev(W, 'bind', { i: F.i, el }); } if (t > 16) end(10); break;
    case 'hole': if (t === 0) { const d = aim(F, O), k = Math.min(D * .75, 11); W.fields.push({ id: W.id++, k: 'hole', o: F.i, x: F.x + d[0] * k, y: Math.max(W.stage.ground(F.x + d[0] * k, F.z + d[2] * k) + 1.4, F.y + d[1] * k + 1.2), z: F.z + d[2] * k, r: u ? 9 : 5.6, t: 0, life: u ? 130 : 78, dmg: s.dmg, el, col, u }); ev(W, 'hole', { i: F.i, u }); } if (t > 18) end(12); break;
    case 'rain': { const n = u ? 34 : 13; if (t % 3 === 0 && t / 3 < n) { const a = rnd(W) * 6.283, R = rnd(W) * (u ? 3.4 : 2.6), lx = O.x + O.vx * .35 + Math.sin(a) * R, lz = O.z + O.vz * .35 + Math.cos(a) * R, y0 = O.y + 13; W.proj.push({ id: W.id++, o: F.i, x: lx - 3, y: y0, z: lz, vx: 7, vy: -30, vz: 0, r: .75, life: 70, t: 0, home: 0, dmg: s.dmg / n * 2.1, gd: 6, hs: 18, kind: 'rain', el, col, boom: .9 }); if (t % 9 === 0) ev(W, 'shot', { i: F.i, kind: 'rain' }); } if (t > n * 3) end(12); break; }
    case 'wave': if (t === 0) { W.fields.push({ id: W.id++, k: 'wave', o: F.i, x: F.x, y: F.y + 1.1, z: F.z, r: .8, R: u ? 20 : 10, t: 0, life: u ? 46 : 26, dmg: s.dmg, el, col, hit: false, n: 0, u }); ev(W, 'wave', { i: F.i, u, el }); } if (u && t > 0 && t % 14 === 0 && t < 44) W.fields.push({ id: W.id++, k: 'wave', o: F.i, x: F.x, y: F.y + 1.1, z: F.z, r: .8, R: 20, t: 0, life: 46, dmg: s.dmg * .2, el, col, hit: false, n: 0 }); if (t > (u ? 48 : 14)) end(14); break;
    case 'buff': if (t === 0) { F.buff = u ? 900 : 480; F.hp = Math.min(F.max, F.hp + (u ? 220 : 90) * F.max / HP); ev(W, 'buff', { i: F.i, el }); } if (t > 10) end(6); break;
    default: end(8);
  }
}
const set2 = (O, s) => { O.st = s; O.t = 0; O.mv = null; O.beamStop = 1; };

/* ---------- Treffer ---------- */
const hitEv = (F, O, dmg, x) => Object.assign({ i: O.i, by: F.i, dmg: Math.round(dmg), x: O.x, y: O.y + 1.15, z: O.z, el: F.ch.el, col: F.ch.col }, x);
function dmgOnly(W, F, O, d) { d *= Math.max(.3, 1 - O.combo * .035) / (O.s.def * (1 + O.form * .08)); O.hp = Math.max(0, O.hp - d); O.combo++; O.cdmg += d; O.aw = Math.min(100, O.aw + d * .11); F.aw = Math.min(100, F.aw + d * .07); F.ki = Math.min(KI, F.ki + d * .055); F.dmgMade += d; F.maxCombo = Math.max(F.maxCombo, O.combo); O.comboT = 40; return d; }
function dodge(W, F, O) {   // Ausweichen im letzten Moment
  if (!(O.st === 'dash' && O.t < 9 && O.ki >= 5)) return false; O.ki -= 5; const a = F.yaw; ev(W, 'vanish', { i: O.i, x: O.x, y: O.y, z: O.z }); O.x = F.x - Math.sin(a) * 1.7; O.z = F.z - Math.cos(a) * 1.7; O.y = Math.max(F.y, floorAt(W, O.x, O.z, F.y + .5)); O.fly = F.fly; set(O, 'free'); O.inv = 16; O.vx = O.vy = O.vz = 0; O.aw = Math.min(100, O.aw + 6); face(O, F, 1); W.slow = 26; return true;
}
export function hurt(W, F, O, a) {
  if (O.inv > 0 || W.phase !== 'fight' && !a.sure || O.st === 'form') return false; if (!a.sure && dodge(W, F, O)) return 'miss'; const dx = O.x - F.x, dz = O.z - F.z, l = len(dx, dz) || 1, ux = l > .05 ? dx / l : Math.sin(F.yaw), uz = l > .05 ? dz / l : Math.cos(F.yaw);
  if (O.st === 'guard' && !a.grab && !a.sure) {
    if (O.t < 7 && !a.ranged) { ev(W, 'parry', { i: O.i, x: (F.x + O.x) / 2, y: O.y + 1.2, z: (F.z + O.z) / 2 }); set(F, 'hit'); F.stun = 34; F.hitA = 2; F.vx = -ux * 5; F.vz = -uz * 5; O.ki = Math.min(KI, O.ki + 12); W.stop = 8; W.slow = 14; return 'parry'; }
    O.gd -= (a.gd || 6) * F.s.pow; O.hp = Math.max(1, O.hp - a.dmg * .06); O.vx = ux * 4; O.vz = uz * 4; O.gs = 12; ev(W, 'block', hitEv(F, O, 0, { heavy: a.heavy })); W.stop = Math.max(W.stop, a.heavy ? 5 : 2);
    if (O.gd <= 0) { O.gd = 60; set(O, 'stun'); O.stun = 95; ev(W, 'gbreak', { i: O.i, x: O.x, y: O.y + 1.2, z: O.z }); W.stop = 10; } return 'block';
  }
  const counter = O.st === 'atk' && O.mv && O.t < O.mv.st, d = dmgOnly(W, F, O, a.dmg * (counter ? 1.2 : 1)), big = a.heavy || a.kb > 12 || a.big || a.sp, wt = O.s.wt; O.beamStop = 1; if (W.cine && W.cine.k === 'rush' && W.cine.i === O.i) W.cine = null; F.hit = true; O.spin = 0; O.rushA = null;
  ev(W, 'hit', hitEv(F, O, d, { big, counter, heavy: a.heavy, sp: a.sp, up: a.up, ranged: a.ranged, u: a.u })); W.stop = Math.max(W.stop, a.ranged && !big ? 1 : big ? 7 : 3);
  O.eHold = 0; const air = !O.gr || O.fly; O.hitA = a.low ? 3 : (O.combo % 3);
  if (O.hp <= 0) { a.kb = Math.max(a.kb || 0, 17); }
  if (a.kb) { set(O, 'blown'); O.how = 'kb'; const v = a.kb / wt; O.vx = ux * v; O.vz = uz * v; O.vy = air ? clamp((O.y - F.y) * 2, -3, 5) + 1.5 : 5.2; O.gr = false; O.fly = false; }
  else if (a.up) { set(O, 'blown'); O.how = 'up'; O.vx = ux * 1.6; O.vz = uz * 1.6; O.vy = a.up; O.gr = false; O.fly = false; }
  else if (a.sp || a.down && air) { set(O, 'blown'); O.how = 'sp'; O.vx = ux * 4; O.vz = uz * 4; O.vy = -(a.sp || 18); O.gr = false; O.fly = false; if (!air) { O.vy = 6; O.vx = ux * 3; O.vz = uz * 3; } }
  else if (a.down || a.trip) { set(O, 'blown'); O.how = 'trip'; O.vx = ux * 2.4; O.vz = uz * 2.4; O.vy = 4.4; O.gr = false; O.fly = false; }
  else { const blown = O.st === 'blown'; set(O, 'hit'); O.stun = Math.round((a.hs || 20) * (counter ? 1.35 : 1)); O.vx = ux * (a.push || 2); O.vz = uz * (a.push || 2); if (air || blown) { O.vy = a.ranged ? .5 : 1.6; O.float = 1; } }
  return true;
}
function smashOb(W, o, d) { if (!(o.hp > 0) || o.solid) return; o.hp -= d; if (o.hp <= 0) { o.hp = 0; ev(W, 'break', { o: o.i, x: o.x, y: o.y, z: o.z, r: o.r, h: o.h, kind: o.kind }); } else ev(W, 'crack', { o: o.i, x: o.x, y: o.y + o.h * .5, z: o.z }); }

/* ---------- Steuerung ---------- */
function control(W, F, I) {
  const O = other(W, F), D = dist(F, O), m = len(I.mx || 0, I.mz || 0), ox = (O.x - F.x), oz = (O.z - F.z), ol = len(ox, oz) || 1; let mx = I.mx || 0, mz = I.mz || 0; if (m > 1) { mx /= m; mz /= m; } const f = m > .35 ? (mx * ox + mz * oz) / ol / Math.min(1, m) : 0; F.dir = f > .5 ? 'f' : f < -.5 ? 'b' : 'n'; F.moveX = mx; F.moveZ = mz;
  for (const b of ['l', 'h', 'd', 's', 'u', 'k', 'j', 'e']) if (I[b]) { F.buf = b; F.bufT = 9; F.bufD = F.dir; } if (F.bufT > 0) F.bufT--; else F.buf = ''; const G = !!I.G, gEdge = G && !F.lastG; F.lastG = G; F.eHold = I.E ? F.eHold + 1 : 0; F.J = !!I.J;
  if (F.chainT > 0 && F.st === 'free') { F.chainT--; if (!F.chainT) F.chain = 0; }
  if (F.st === 'held' || F.st === 'clash') return;
  // Tausch: sofort hinter den Gegner (kostet eine Marke)
  if ((F.st === 'hit' || F.st === 'blown' && F.t < 26) && gEdge && F.sub >= 1 && F.hp > 0) { F.sub--; ev(W, 'sub', { i: F.i, x: F.x, y: F.y, z: F.z }); const a = O.yaw; F.x = O.x - Math.sin(a) * 2; F.z = O.z - Math.cos(a) * 2; F.y = Math.max(O.y, floorAt(W, F.x, F.z, O.y + .5)); F.fly = O.fly || !O.gr; set(F, 'free'); F.vx = F.vy = F.vz = 0; F.inv = 14; F.combo = 0; face(F, O, 1); return; }
  if (F.st === 'blown') { if (F.t > (F.how === 'kb' ? 26 : 34) && (I.j || I.d || G) && F.hp > 0 && !F.gr) { set(F, 'free'); F.fly = true; F.inv = 8; F.vx *= .3; F.vz *= .3; F.vy = 0; F.combo = 0; ev(W, 'tech', { i: F.i, x: F.x, y: F.y, z: F.z }); } else if (G || I.d) F.techT = 12; return; }
  if (F.st === 'down') { if (F.t > 14 && F.hp > 0 && (I.j || I.d || m > .5 || I.l || I.h)) { set(F, 'getup'); F.inv = 24; if (I.d) { F.vx = mx * 9; F.vz = mz * 9; } } return; }
  if (F.st === 'stun' || F.st === 'hit' || F.st === 'getup' || F.st === 'form') return;
  // Verkettung: Schlag trifft → nächster Schlag, Spezial oder Verfolgung
  if (F.st === 'atk') { const a = F.mv, after = F.t >= a.st + (F.hit ? 1 : a.act + a.rec - 5); if (F.hit && F.buf === 'd' && (a.kb || a.up || a.sp) && F.t > a.st + 3 && F.chase < 3 && F.ki >= 8 && O.st === 'blown') { chase(W, F, O); return; } if (after && F.buf) { if (F.buf === 'l' && !a.heavy) { const s = F.gr && !F.fly ? styleOf(F) : AIR; if (F.chain < s.L.length) { pressL(W, F); return; } } if (F.buf === 'h' && !a.heavy) { F.dir = F.bufD; pressH(W, F); return; } if (F.hit && (F.buf === 's' || F.buf === 'u')) { const c = F.buf; F.buf = ''; F.chain = 0; cast(W, F, c === 'u' ? 'u' : F.bufD === 'n' ? 's1' : 's2'); return; } if (F.hit && F.buf === 'j' && a.up) { F.fly = true; F.gr = false; set(F, 'free'); F.vy = 12; F.vx = (O.x - F.x) * 1.6; F.vz = (O.z - F.z) * 1.6; F.buf = ''; F.chain = 0; ev(W, 'jump', { i: F.i }); return; } } return; }
  if (F.st === 'cast' || F.st === 'rec' || F.st === 'throwing') return;
  if (F.st === 'shotp') { if (F.t > 6 && F.buf === 'e' && F.ki >= 4) { blast(W, F); return; } if (F.t < 10 || F.buf === '' && F.t < 14) return; set(F, 'free'); }
  if (F.st === 'dash') { if (F.t > 5 && F.buf && F.buf !== 'd' && F.buf !== 'j') { set(F, 'free'); } else { if (F.t > 9 && !I.D && F.t > 14) { set(F, 'free'); } else return; } }
  if (F.st === 'charge') { if (F.eHold === 0) { set(F, 'free'); } else { F.vx *= .8; F.vz *= .8; if (!F.gr) F.vy *= .8; F.ki = Math.min(KI, F.ki + .62 * F.s.ki * (1 + F.form * .15)); F.aw = Math.min(100, F.aw + .03); if (F.t % 20 === 0) ev(W, 'chg', { i: F.i, v: F.ki }); if (F.ki >= KI && F.aw >= 100 && canForm(F)) { F.fh = (F.fh || 0) + 1; if (F.fh > 32) { transform(W, F); return; } } else F.fh = 0; if (F.buf === 'd' || F.buf === 'l' || F.buf === 'h' || F.buf === 's' || F.buf === 'u' || gEdge) set(F, 'free'); else return; } }
  // frei
  if (I.t && canForm(F) && F.aw >= 100) return transform(W, F);
  if (G) { if (F.st !== 'guard') { set(F, 'guard'); } F.vx *= .8; F.vz *= .8; if (F.fly) F.vy = F.vy * .8; if (F.buf === 'l' || F.buf === 'k') { F.buf = ''; return grab(W, F); } if (F.buf === 'd') { F.buf = ''; return dash(W, F, mx, mz, m); } return; } if (F.st === 'guard') set(F, 'free');
  const b = F.buf; if (b) {
    F.buf = ''; if (b === 'l') return pressL(W, F); if (b === 'h') { F.dir = F.bufD; return pressH(W, F); } if (b === 'k') return grab(W, F); if (b === 's') return void cast(W, F, F.bufD === 'n' ? 's1' : 's2'); if (b === 'u') return void cast(W, F, 'u'); if (b === 'd') return dash(W, F, mx, mz, m); if (b === 'e') return blast(W, F);
    if (b === 'j') { if (F.gr && !F.fly) { F.vy = 10.5; F.gr = false; F.jt = 0; ev(W, 'jump', { i: F.i, x: F.x, y: F.y, z: F.z }); } else if (!F.fly) { F.fly = true; F.vy = 5; ev(W, 'fly', { i: F.i, x: F.x, y: F.y, z: F.z }); } else F.jTap = 12; } }
  if (F.eHold > 11) { set(F, 'charge'); F.fh = 0; ev(W, 'chgOn', { i: F.i }); return; }
  // Bewegung
  const v = (F.fly ? 9 : F.run > 0 ? 9.5 : 5.2) * sp(F), ax = F.gr || F.fly ? .22 : .06; F.vx += (mx * v - F.vx) * ax; F.vz += (mz * v - F.vz) * ax; if (F.run > 0) { if (m > .5) F.run = 14; else F.run--; }
  if (F.fly) { let ty = 0; if (F.J) ty = 8; else if (I.dn) ty = -9; else if (m > .3 && f > .4 && D < 22) ty = clamp((O.y - F.y) * 2, -7, 7) * f; F.vy += (ty - F.vy) * .2; if (F.jTap > 0) { F.jTap--; if (!F.J) { F.jRel = 1; } if (F.jRel && I.j) { F.fly = false; F.jTap = 0; F.jRel = 0; } } else F.jRel = 0; }
  if (m > .3 && f < -.7 && D > 14) { const a = Math.atan2(mx, mz); let d = a - F.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); F.yaw += d * .2; } else face(F, O, .25);
}
const canForm = F => F.form < (F.ch.forms || []).length;
function transform(W, F) { F.form++; F.aw = 0; set(F, 'form'); F.inv = 95; F.vx = F.vy = F.vz = 0; F.ki = KI; F.gd = 100; F.hp = Math.min(F.max, F.hp + F.max * .07); W.cine = { k: 'form', i: F.i, t: 0, d: 92 }; ev(W, 'form', { i: F.i, n: F.ch.forms[F.form - 1].n, lvl: F.form, x: F.x, y: F.y, z: F.z }); const O = other(W, F), D = dist(F, O); if (D < 5 && O.inv <= 0 && !busyHit(O)) { set(O, 'blown'); O.how = 'kb'; O.vx = (O.x - F.x) / D * 12; O.vz = (O.z - F.z) / D * 12; O.vy = 4; O.gr = false; } }
function blast(W, F) { if (F.ki < 4) { ev(W, 'noki', { i: F.i }); return; } F.ki -= 4; set(F, 'shotp'); F.flip = !F.flip; F.id = F.gr ? (F.flip ? 'blastL' : 'blast') : 'aBlast'; face(F, other(W, F), 1); shoot(W, F, { v: 27, r: .3, dmg: 13 * pw(F), home: 1.1, life: 75, hs: 13, kind: 'blast' }); }
function dash(W, F, mx, mz, m) { const O = other(W, F), D = dist(F, O); set(F, 'dash'); F.vy = 0; if (m < .3) { mx = (O.x - F.x) / D; mz = (O.z - F.z) / D; m = 1; } const f = (mx * (O.x - F.x) + mz * (O.z - F.z)) / D, v = 19 * sp(F); if (f > .6 && D > 1.5) { F.vx = (O.x - F.x) / D * v; F.vz = (O.z - F.z) / D * v; if (F.fly || Math.abs(O.y - F.y) > 1.4) { F.vy = (O.y - F.y) / D * v; F.fly = true; F.gr = false; } F.dk = 'f'; } else { F.vx = mx * v * .8; F.vz = mz * v * .8; F.dk = f < -.5 ? 'b' : 's'; } F.run = 14; ev(W, 'dash', { i: F.i, x: F.x, y: F.y, z: F.z }); }
function chase(W, F, O) { F.ki -= 8; F.chase++; F.buf = ''; F.chain = 0; ev(W, 'tele', { i: F.i, x: F.x, y: F.y, z: F.z }); const v = len(O.vx, O.vy, O.vz) || 1, k = 3.1, up = O.how === 'up'; F.x = O.x + O.vx * .16 + O.vx / v * k * (up ? .2 : 1); F.z = O.z + O.vz * .16 + O.vz / v * k * (up ? .2 : 1); F.y = up ? O.y + 2.6 : O.y; const g = floorAt(W, F.x, F.z, F.y + .5); if (F.y < g) F.y = g; F.fly = F.y > g + .6; F.gr = !F.fly; set(F, 'free'); F.vx = F.vy = F.vz = 0; F.inv = 10; face(F, O, 1); ev(W, 'chase', { i: F.i, x: F.x, y: F.y, z: F.z }); O.vx *= .35; O.vz *= .35; if (up) O.vy = 2; if (O.how === 'sp') O.vy *= .5; }
function grab(W, F) { const O = other(W, F); set(F, 'throwing'); F.seq = 0; face(F, O, 1); const D = dist(F, O); if (D < 5) { F.vx = (O.x - F.x) * 3; F.vz = (O.z - F.z) * 3; } ev(W, 'swing', { i: F.i, id: 'grab', anim: 'grab' }); }
function throwTick(W, F) {
  const O = other(W, F); if (!F.seq) { if (F.t > 7 && F.t < 14 && dist(F, O) < 1.8 && O.inv <= 0 && !['blown', 'down', 'getup', 'held', 'form'].includes(O.st)) { if (O.st === 'throwing' && !O.seq) { ev(W, 'tbreak', { x: F.x, y: F.y + 1.2, z: F.z }); for (const [a, b] of [[F, O], [O, F]]) { set(a, 'rec'); a.stun = 18; const l = len(a.x - b.x, a.z - b.z) || 1; a.vx = (a.x - b.x) / l * 8; a.vz = (a.z - b.z) / l * 8; } return; } F.seq = 1; F.t = 0; set2(O, 'held'); ev(W, 'grab', { i: F.i }); } else if (F.t > 30) set(F, 'free'); return; }
  O.st = 'held'; F.vx = F.vz = O.vx = O.vz = 0; F.vy = O.vy = 0; F.nog = O.nog = F.gr ? 0 : 2; const k = Math.min(1, F.t / 26), a = F.yaw + (F.t > 12 ? (F.t - 12) * .16 * (F.ch.style === 'heavy' ? 1.6 : 1) : 0); F.sw = a - F.yaw; O.x = F.x + Math.sin(a) * 1.15; O.z = F.z + Math.cos(a) * 1.15; O.y = Math.max(F.y + Math.sin(k * 3.14) * .5, W.stage.ground(O.x, O.z)); O.yaw = a + Math.PI;
  if (F.t >= (F.ch.style === 'heavy' ? 46 : 34)) { F.yaw = a; F.sw = 0; O.st = 'free'; hurt(W, F, O, { dmg: 88 * pw(F), kb: 18, sure: 1, heavy: 1, gd: 0 }); set(F, 'rec'); F.stun = 18; }
}

/* ---------- Takt ---------- */
export function step(W, inp) {
  W.ev = []; W.frame++; inp = inp || [];
  if (W.stop > 0) { W.stop--; W.f.forEach((F, i) => { const I = inp[i] || {}; for (const b of ['l', 'h', 'd', 's', 'u', 'k', 'j']) if (I[b]) { F.buf = b; F.bufT = 10; F.bufD = F.dir; } }); return W; } if (W.slow > 0) W.slow--;
  W.pt++;
  if (W.phase === 'intro') { if (W.pt === 1) ev(W, 'round', { n: W.M.round }); if (W.pt >= 130) { W.phase = 'fight'; W.pt = 0; ev(W, 'fight', {}); } W.f.forEach(F => { F.t++; }); return W; }
  if (W.cine && !W.cine.live) { W.cine.t++; const F = W.f[W.cine.i]; F.ct = W.cine.t; if (W.cine.t >= W.cine.d) { if (W.cine.k === 'form') { set(F, 'free'); F.inv = 20; } W.cine = null; } return W; }
  if (W.phase === 'fight' && !W.M.train) { W.time -= DT; if (W.time <= 0) { W.time = 0; const [A, B] = W.f, a = A.hp / A.max, b = B.hp / B.max; W.phase = 'ko'; W.pt = 60; W.winner = Math.abs(a - b) < .001 ? -1 : a > b ? 0 : 1; ev(W, 'time', {}); } }
  const live = W.phase === 'fight';
  if (W.clash) clashTick(W, inp); 
  W.f.forEach((F, i) => { F.t++; F.pop > 0 && F.pop--; if (F.inv > 0) F.inv--; if (F.gs > 0) F.gs--; if (F.buff > 0) F.buff--; if (F.techT > 0) F.techT--; if (F.nog > 0) F.nog--; if (F.st !== 'guard') F.gd = Math.min(100, F.gd + .12); F.ki = Math.min(KI, F.ki + .018 * F.s.ki * (1 + F.form * .5)); if (F.sub < 4) { F.subT++; if (F.subT > 540) { F.subT = 0; F.sub++; } } if (live && !(W.cine && W.cine.live && W.cine.i !== F.i)) control(W, F, inp[i] || {}); });
  for (const F of W.f) stateTick(W, F); if (live) { projTick(W); beamTick(W); fieldTick(W); if (W.M.fantasy) { runeTick(W); hazTick(W); } } else { W.beams.forEach(b => { b.on = false; }); W.beams = []; W.proj = W.proj.filter(p => p.life-- > 0 && (p.x += p.vx * DT, p.y += p.vy * DT, p.z += p.vz * DT, true)); W.fields.forEach(f => f.t++); W.fields = W.fields.filter(f => f.t < f.life); }
  for (const F of W.f) move(W, F); sep(W);
  for (const F of W.f) if (F.comboT > 0 && !busyHit(F)) { F.comboT = 0; if (F.combo > 1) ev(W, 'combo', { i: 1 - F.i, n: F.combo, dmg: Math.round(F.cdmg) }); F.combo = 0; F.cdmg = 0; other(W, F).chase = 0; }
  if (live) for (const F of W.f) if (F.hp <= 0) { if (W.M.train) { F.hp = F.max; continue; } if (W.cine) W.cine = null; if (W.clash) W.clash = null; const O = other(W, F); W.phase = 'ko'; W.pt = 0; W.slow = 80; W.winner = O.hp <= 0 ? -1 : O.i; W.perfect = O.hp >= O.max; if (F.st !== 'blown') { set(F, 'blown'); F.how = 'kb'; F.vy = 6; F.gr = false; } if (O.st === 'cast' || O.st === 'clash') { set(O, 'free'); } ev(W, 'ko', { i: F.i, perfect: W.perfect, x: F.x, y: F.y + 1, z: F.z }); break; }
  if (W.phase === 'ko' && W.pt > 150) { const M = W.M; W.phase = 'end'; W.pt = 0; if (W.winner >= 0) M.wins[W.winner]++; else { M.wins[0]++; M.wins[1]++; } W.f.forEach(F => { if (F.i === W.winner) set(F, 'win'); else if (W.winner < 0 || F.hp > 0) set(F, 'lose'); }); if (Math.max(...M.wins) >= M.target) { M.over = true; M.winner = M.wins[0] === M.wins[1] ? -1 : M.wins[0] > M.wins[1] ? 0 : 1; } ev(W, 'roundEnd', { winner: W.winner, over: M.over }); }
  return W;
}
function stateTick(W, F) {
  const O = other(W, F), t = F.t;
  switch (F.st) {
    case 'atk': { const a = F.mv; if (t < a.st) face(F, O, .2); if (t >= a.st && t < a.st + a.act && !F.hit) { const D = dist(F, O), dx = O.x - F.x, dz = O.z - F.z, f = (dx * Math.sin(F.yaw) + dz * Math.cos(F.yaw)) / (len(dx, dz) || 1); if (D < a.r && Math.abs(O.y - F.y) < 1.5 && (f > .2 || D < .8) && !(O.st === 'down') && !(a.air === undefined && O.y - F.y > 1.4)) { if (O.st === 'atk' && O.mv.heavy && a.heavy && O.t >= O.mv.st - 3 && O.t < O.mv.st + O.mv.act) { ev(W, 'clang', { x: (F.x + O.x) / 2, y: F.y + 1.2, z: (F.z + O.z) / 2 }); for (const [p, q] of [[F, O], [O, F]]) { set(p, 'rec'); p.stun = 16; const l = len(p.x - q.x, p.z - q.z) || 1; p.vx = (p.x - q.x) / l * 11; p.vz = (p.z - q.z) / l * 11; } W.stop = 8; break; } const r = hurt(W, F, O, a); if (r === 'block' || r === 'miss') F.hit = 0; if (r) F.done = 1; if (r === 'parry') break; if (r === 'miss' || r === 'block') { F.t = a.st + a.act; } } for (const o of W.stage.obs) if (o.hp > 0 && !F.obh && a.heavy && len(o.x - F.x, o.z - F.z) < o.r + 1.5 && F.y < o.y + o.h) { F.obh = 1; smashOb(W, o, 45); } } F.vx *= t < a.st ? .97 : .8; F.vz *= t < a.st ? .97 : .8; if (F.fly || !F.gr) F.vy *= a.dive ? 1 : .86; F.nog = a.dive ? 0 : 2; if (a.dive && F.gr) { F.t = Math.max(F.t, a.st + a.act); } if (t >= a.st + a.act + a.rec) { set(F, 'free'); F.obh = 0; } break; }
    case 'cast': castTick(W, F); break; case 'throwing': throwTick(W, F); break;
    case 'rec': F.vx *= .85; F.vz *= .85; if (!F.gr) { F.vy *= .85; F.nog = 1; } if (t >= F.stun) set(F, 'free'); break;
    case 'hit': F.vx *= .88; F.vz *= .88; if (F.float) { F.vy *= .9; F.nog = 1; } if (t >= F.stun) { set(F, 'free'); F.float = 0; if (!F.gr) F.fly = true; } break;
    case 'stun': F.vx *= .85; F.vz *= .85; if (t >= F.stun) set(F, 'free'); break;
    case 'dash': F.vx *= .965; F.vz *= .965; if (F.fly) F.vy *= .965; if (t % 3 === 0) ev(W, 'trail', { i: F.i }); if (F.dk === 'f' && dist(F, O) < 1.7) { F.vx *= .2; F.vz *= .2; F.vy *= .2; set(F, 'free'); } if (t > 24) set(F, 'free'); break;
    case 'down': F.vx *= .86; F.vz *= .86; if (t > 46 && F.hp > 0) { set(F, 'getup'); F.inv = 24; } break;
    case 'getup': F.vx *= .9; F.vz *= .9; if (t > 18) set(F, 'free'); break;
    case 'blown': if (F.t > 80 && F.hp > 0 && !F.gr) { set(F, 'free'); F.fly = true; } break;
    case 'win': case 'lose': F.vx *= .8; F.vz *= .8; break;
    default: if (W.phase !== 'fight') { F.vx *= .85; F.vz *= .85; F.vy *= F.fly ? .85 : 1; if (F.st !== 'held') face(F, O, .1); }
  }
}
function move(W, F) {
  const S = W.stage, wasV = F.vy; if (!F.fly && !(F.nog > 0) && !(F.gr && F.vy <= 0)) F.vy -= (F.st === 'blown' ? (F.how === 'kb' ? 9 : 19) : 27) * DT; if (F.st === 'charge' && !F.gr) F.vy = 0;
  const px = F.x, pz = F.z; F.x += F.vx * DT; F.y += F.vy * DT; F.z += F.vz * DT; if (F.y > S.top) { F.y = S.top; if (F.vy > 0) F.vy = F.st === 'blown' ? -4 : 0; }
  // Hindernisse
  const v = len(F.vx, F.vy, F.vz); for (const o of S.obs) { if (!(o.hp > 0) || F.y > o.y + o.h - .45 || F.y + 1.6 < o.y) continue; const dx = F.x - o.x, dz = F.z - o.z, d = len(dx, dz), R = o.r + .35; if (d < R) { if (F.st === 'blown' && v > 8) { const h = o.hp; smashOb(W, o, v * 6); F.hp = Math.max(W.M.train ? 1 : 0, F.hp - 26); ev(W, 'wall', { i: F.i, x: F.x, y: F.y + 1, z: F.z, v }); if (o.hp > 0 || o.solid) { F.x = px; F.z = pz; F.vx *= -.25; F.vz *= -.25; F.vy = 2; W.stop = 5; } else { F.vx *= .72; F.vz *= .72; } void h; } else { const k = R / (d || .01); F.x = o.x + dx * k; F.z = o.z + dz * k; } } }
  const r = len(F.x, F.z); if (r > S.R) { F.x *= S.R / r; F.z *= S.R / r; if (F.st === 'blown' && v > 9) { ev(W, 'wall', { i: F.i, x: F.x, y: F.y + 1, z: F.z, v, edge: 1 }); F.hp = Math.max(W.M.train ? 1 : 0, F.hp - 20); F.vx *= -.3; F.vz *= -.3; F.vy = Math.max(F.vy, 2); W.stop = 5; } }
  const g = floorAt(W, F.x, F.z, F.y + (F.gr ? .5 : 0)); if (F.y <= g + (F.gr && !F.fly && F.vy <= 0 ? .35 : 0)) {
    F.y = g; if (!F.gr || F.st === 'blown') { if (F.st === 'blown') { const hard = wasV < -14 || F.how === 'sp'; ev(W, hard ? 'crater' : 'thud', { i: F.i, x: F.x, y: g, z: F.z, v: -wasV }); if (hard) { F.hp = Math.max(W.M.train ? 1 : 0, F.hp - 18); W.stop = 5; } if (F.techT > 0 && F.hp > 0) { set(F, 'getup'); F.inv = 26; ev(W, 'tech', { i: F.i, x: F.x, y: F.y, z: F.z }); } else if (hard && !F.bnc && F.hp > 0) { F.bnc = 1; F.vy = 6.5; F.vx *= .5; F.vz *= .5; F.how = 'up'; F.gr = false; return; } else set(F, 'down'); F.bnc = 0; } else if (wasV < -4) { ev(W, 'land', { i: F.i, x: F.x, y: g, z: F.z }); F.lt = 8; } }
    F.gr = true; F.vy = 0; if (F.fly && F.st === 'free' && !F.J && F.moveUp !== 1) { F.fly = false; }
  } else F.gr = false; if (F.lt > 0) F.lt--;
  const Q = S.liquid; if (Q && Q.kind === 'lava' && F.y < Q.y + .1 && W.phase === 'fight' && F.inv <= 0) { F.hp = Math.max(1, F.hp - 40); F.inv = 30; F.vy = 13; F.gr = false; if (F.st !== 'blown') set(F, 'free'); ev(W, 'burn', { i: F.i, x: F.x, y: F.y, z: F.z }); }
}
function sep(W) { const [A, B] = W.f, dx = B.x - A.x, dz = B.z - A.z, l = len(dx, dz), m = .85; if (l < m && Math.abs(A.y - B.y) < 1.5 && ![A.st, B.st].some(s => s === 'down' || s === 'held')) { const k = (m - l) / 2, ux = l > .01 ? dx / l : 1, uz = l > .01 ? dz / l : 0; A.x -= ux * k; A.z -= uz * k; B.x += ux * k; B.z += uz * k; } }
function projTick(W) {
  for (const p of W.proj) {
    p.t++; if (p.wait > 0) { p.wait--; if (p.clone) { const O = W.f[1 - p.o]; p.yaw = Math.atan2(O.x - p.x, O.z - p.z); p.y = Math.max(O.y, W.stage.ground(p.x, p.z)); } continue; } p.life--; const O = W.f[1 - p.o], F = W.f[p.o], tx = O.x - p.x, ty = O.y + (p.clone ? 0 : 1.05) - p.y, tz = O.z - p.z, d = len(tx, ty, tz) || 1;
    if (p.home) { const v = p.v || len(p.vx, p.vy, p.vz), k = Math.min(1, p.home * DT * (p.clone ? 1 : 1.6)); p.vx += (tx / d * v - p.vx) * k; p.vy += (ty / d * v - p.vy) * k; p.vz += (tz / d * v - p.vz) * k; } p.x += p.vx * DT; p.y += p.vy * DT; p.z += p.vz * DT; if (p.clone) p.yaw = Math.atan2(p.vx, p.vz);
    const boom = h => { p.life = 0; ev(W, 'boom', { x: p.x, y: p.y, z: p.z, r: p.r, big: p.big, el: p.el, col: p.col, kind: p.kind, h }); };
    if (d < p.r + .75 && !(O.st === 'down' && p.r < 1) && O.st !== 'held') { const r = hurt(W, F, O, { dmg: p.dmg, gd: p.gd, hs: p.hs || 18, kb: p.kb, push: 2.5, ranged: 1, u: p.r > 2 }); if (r === 'miss') continue; if (r) { boom(1); continue; } if (O.inv > 0 && p.r < 2) continue; }
    if (p.clone) continue; for (const q of W.proj) if (q !== p && q.o !== p.o && q.life > 0 && !q.clone && len(q.x - p.x, q.y - p.y, q.z - p.z) < p.r + q.r) { const a = p.hp || 1, b = q.hp || 1; p.hp = a - b; q.hp = b - a; if (p.hp <= 0) boom(); if (q.hp <= 0) { q.life = 0; ev(W, 'boom', { x: q.x, y: q.y, z: q.z, r: q.r, el: q.el, col: q.col }); } }
    if (p.life <= 0) { if (p.big) boom(); continue; } for (const o of W.stage.obs) if (o.hp > 0 && p.y < o.y + o.h && p.y > o.y - .5 && len(p.x - o.x, p.z - o.z) < o.r + p.r * .6) { smashOb(W, o, p.big ? 120 : 14); if (p.r < 2) { boom(); } break; }
    if (p.life > 0 && p.y - p.r * .5 < W.stage.ground(p.x, p.z)) { if (p.boom && d < p.r + 1.2) hurt(W, F, O, { dmg: p.dmg, gd: p.gd, hs: p.hs, ranged: 1 }); boom(); if (p.big && d < p.r + 1.8) hurt(W, F, O, { dmg: p.dmg * .7, gd: p.gd, kb: p.kb, ranged: 1, u: p.r > 2 }); }
  } W.proj = W.proj.filter(p => p.life > 0);
}
function beamHits(b, O) { const tx = O.x - b.x, ty = O.y + 1 - b.y, tz = O.z - b.z, k = tx * b.dx + ty * b.dy + tz * b.dz; if (k < 0 || k > b.len) return false; return len(tx - b.dx * k, ty - b.dy * k, tz - b.dz * k) < b.w + .55; }
function beamTick(W) {
  for (const b of W.beams) {
    const F = W.f[b.o], O = W.f[1 - b.o]; b.t++; if (F.st !== 'cast' && F.st !== 'clash' || F.beam !== b) { b.on = false; continue; } b.x = F.x + b.dx * .7; b.y = F.y + 1.25; b.z = F.z + b.dz * .7; if (W.clash) continue; b.life--; if (b.life <= 0) { b.on = false; continue; }
    const d = aim(F, O), k = b.u ? .05 : .03; b.dx += (d[0] - b.dx) * k; b.dy += (d[1] - b.dy) * k; b.dz += (d[2] - b.dz) * k; const l = len(b.dx, b.dy, b.dz); b.dx /= l; b.dy /= l; b.dz /= l; F.yaw = Math.atan2(b.dx, b.dz); let mx = Math.min(70, b.len + 1.5); for (let q = 1; q < mx; q += .8) { const y = b.y + b.dy * q; if (y < W.stage.ground(b.x + b.dx * q, b.z + b.dz * q) - .4) { mx = q; if (b.t % 5 === 0) ev(W, 'scorch', { x: b.x + b.dx * q, y, z: b.z + b.dz * q, el: b.el, col: b.col, w: b.w }); break; } } b.len = mx;
    for (const o of W.stage.obs) if (o.hp > 0) { const k2 = (o.x - b.x) * b.dx + (o.z - b.z) * b.dz; if (k2 > 0 && k2 < b.len && len(o.x - b.x - b.dx * k2, o.z - b.z - b.dz * k2) < o.r + b.w && b.y + b.dy * k2 < o.y + o.h && b.y + b.dy * k2 > o.y - 1) { if (o.solid) b.len = Math.min(b.len, k2); else smashOb(W, o, b.u ? 40 : 14); } }
    const c = W.beams.find(x => x.o !== b.o && x.on); if (c && c.on) { const G = W.f[c.o]; if (b.dx * c.dx + b.dy * c.dy + b.dz * c.dz < -.8 && b.len + c.len > dist(F, G) - 1.5) { W.clash = { t: 0, k: 0, a: b.o ? c : b, b: b.o ? b : c, m: [0, 0] }; W.f.forEach(x => { x.st = 'clash'; x.t = 0; }); ev(W, 'clash', {}); continue; } }
    if (beamHits(b, O) && b.t % 5 === 0) { const n = b.u ? 19 : 11, last = b.life < 8; const r = hurt(W, F, O, { dmg: b.dmg / n, gd: b.u ? 7 : 4, hs: 16, push: 5, ranged: 1, kb: last ? 18 : 0, u: b.u }); if (r === true) { b.n++; W.stop = Math.min(W.stop, 1); if (last) b.life = 1; } }
  } W.beams = W.beams.filter(b => b.on);
}
function clashTick(W, inp) {
  const C = W.clash; C.t++; const p = [0, 1].map(i => { const I = inp[i] || {}; return (I.l ? 1 : 0) + (I.h ? 1 : 0) + (I.e ? 1 : 0) + (I.s ? 1 : 0) + (I.u ? 1 : 0); }); C.m[0] += p[0]; C.m[1] += p[1]; const q = [pw(W.f[0]) * (C.a.u ? 1.5 : 1), pw(W.f[1]) * (C.b.u ? 1.5 : 1)]; C.k = clamp(C.k + (p[0] * q[0] - p[1] * q[1]) * .055 + (q[0] - q[1]) * .001, -1, 1);
  const [A, B] = W.f, D = dist(A, B), g = clamp(.5 + C.k * .46, .04, .96); C.a.len = D * g; C.b.len = D * (1 - g); for (const b of [C.a, C.b]) { const F = W.f[b.o], d = aim(F, W.f[1 - b.o]); b.dx = d[0]; b.dy = d[1]; b.dz = d[2]; F.vx = F.vy = F.vz = 0; F.nog = 2; } if (C.t % 6 === 0) ev(W, 'clashFx', { x: A.x + (B.x - A.x) * g, y: A.y + (B.y - A.y) * g + 1.25, z: A.z + (B.z - A.z) * g });
  if (Math.abs(C.k) >= 1 || C.t > 210) { const w = C.k >= 0 ? 0 : 1, F = W.f[w], O = W.f[1 - w], b = w ? C.b : C.a; W.clash = null; W.beams.forEach(x => { if (x.o !== w) x.on = false; }); set(O, 'free'); F.st = 'cast'; F.t = F.sp.st + 1; b.life = 26; b.len = D; hurt(W, F, O, { dmg: b.dmg * 1.1, kb: 24, sure: 1, u: 1, heavy: 1 }); ev(W, 'boom', { x: O.x, y: O.y + 1, z: O.z, r: 3, big: 1, el: b.el, col: b.col }); }
}
function fieldTick(W) {
  for (const f of W.fields) {
    f.t++; const F = W.f[f.o], O = W.f[1 - f.o], dx = O.x - f.x, dz = O.z - f.z, d = len(dx, dz);
    if (f.k === 'quake') { f.r += (f.R - f.r) * .22; if (!f.hit && d < f.r + .5 && O.y - f.y < (f.tall || 1.6)) { const r = hurt(W, { ...F, x: f.x, z: f.z, __p: F }, O, { dmg: f.dmg, up: 11, gd: 30, ranged: 1, heavy: 1 }); if (r) { f.hit = true; if (r === true) fixGain(W, F, f.dmg); } } }
    else if (f.k === 'wave') { f.r += (f.R - f.r) * .13; const D3 = len(dx, O.y + 1 - f.y, dz); if (!f.hit && Math.abs(D3 - f.r) < 1.3) { const r = hurt(W, F, O, { dmg: f.dmg, kb: 15, gd: 26, ranged: 1, heavy: 1 }); if (r) f.hit = true; } }
    else if (f.k === 'tornado') { if (F.st !== 'cast') { f.t = f.life; F.spin = 0; continue; } f.x = F.x; f.y = F.y; f.z = F.z; if (f.t % 7 === 0 && d < f.r + .5 && Math.abs(O.y - F.y) < 3) { const last = f.t > f.life - 9; hurt(W, F, O, { dmg: f.dmg / (f.life / 7), hs: 18, push: -2, gd: 7, kb: last ? 18 : 0, heavy: last }); } }
    else if (f.k === 'haz') { if (f.t === f.life - 6) { ev(W, 'impact', { x: f.x, y: f.y, z: f.z, r: f.r, obj: f.obj, el: f.el, col: f.col }); for (const X of W.f) if (len(X.x - f.x, X.z - f.z) < f.r && X.y - f.y < 3.2) hurt(W, { ...X, i: 1 - X.i, x: f.x, z: f.z, s: X.s, ch: X.ch }, X, { dmg: 62, up: 10, gd: 30, ranged: 1, heavy: 1 }); for (const o of W.stage.obs) if (o.hp > 0 && len(o.x - f.x, o.z - f.z) < f.r + o.r) smashOb(W, o, 70); } }
    else if (f.k === 'summon') { if (f.t === f.life - 6) { ev(W, 'impact', { x: f.x, y: f.y, z: f.z, r: f.r, obj: f.obj, u: f.u, el: f.el, col: f.col }); if (d < f.r + .4 && O.y - f.y < (f.u ? 7 : 3)) hurt(W, F, O, { dmg: f.dmg, sp: 24, gd: 40, ranged: 1, heavy: 1, u: f.u }); for (const o of W.stage.obs) if (o.hp > 0 && len(o.x - f.x, o.z - f.z) < f.r + o.r) smashOb(W, o, 120); } }
    else if (f.k === 'bind') { if (f.t === 14 && !f.hit && d < f.r + .4 && Math.abs(O.y - f.y) < 2) { const r = hurt(W, F, O, { dmg: f.dmg, hs: 10, gd: 30, ranged: 1 }); if (r === true) { f.hit = true; f.life = f.t + (f.u ? 130 : 78); set(O, 'stun'); O.stun = f.u ? 130 : 78; O.bound = f.el; ev(W, 'bound', { i: O.i, el: f.el, x: O.x, y: O.y, z: O.z, t: O.stun }); f.x = O.x; f.y = O.y; f.z = O.z; } } if (f.hit && O.st !== 'stun') f.life = f.t; }
    else if (f.k === 'hole') { const dy = O.y + 1 - f.y, D3 = len(dx, dy, dz) || 1; if (D3 < f.r && !['down', 'form', 'held'].includes(O.st) && O.inv <= 0) { const k = (1 - D3 / f.r) * .9 + .35; O.vx -= dx / D3 * k; O.vz -= dz / D3 * k; O.vy -= dy / D3 * k * .8; if (O.gr && dy < -.4) { O.gr = false; O.vy += .6; } if (D3 < 2.2 && f.t % 8 === 0) hurt(W, F, O, { dmg: f.dmg / 12, hs: 16, push: 0, gd: 4, ranged: 1 }); } if (f.t === f.life - 1) { ev(W, 'boom', { x: f.x, y: f.y, z: f.z, r: 2.6, big: 1, el: f.el, col: f.col }); if (D3 < f.r * .6) hurt(W, F, O, { dmg: f.dmg * .4, kb: 17, gd: 20, ranged: 1, heavy: 1 }); } }
  } W.fields = W.fields.filter(f => f.t < f.life);
}
function fixGain(W, F, d) { F.dmgMade += d; F.aw = Math.min(100, F.aw + d * .07); }
/* ---------- Fantasy: Runen ---------- */
export const RUNES = [{ el: 'fire', n: 'Feuerrune', k: 'orb', s: 'Feuerball' }, { el: 'ice', n: 'Eisrune', k: 'bind', s: 'Eisgefängnis', pow: 1.4 }, { el: 'thunder', n: 'Sturmrune', k: 'rain', s: 'Blitzsturm' }, { el: 'leaf', n: 'Naturrune', k: 'buff', s: 'Segen des Waldes' }, { el: 'dark', n: 'Schattenrune', k: 'hole', s: 'Schattenschlund' }, { el: 'light', n: 'Lichtrune', k: 'beam', s: 'Lichtspeer' }];
/* Weltereignisse: jede Fantasy-Welt greift mit in den Kampf ein (angekündigt durch Leuchtkreise) */
const ACTS = { dragon: ['fire', 'meteor', 3], thorns: ['blood', 'thorn', 4], books: ['light', 'book', 3], crystal: ['light', 'crystal', 4], spores: ['poison', 'egg', 3], wind: ['wind'], current: ['water'] };
function hazTick(W) {
  const a = ACTS[W.stage.d && W.stage.d.act]; if (!a) return; if (W.gust) { const g = W.gust; if (--g.t <= 0) W.gust = null; else for (const F of W.f) if (!['held', 'cast', 'form'].includes(F.st)) { const k = F.gr ? .1 : .3; F.vx += g.x * k; F.vz += g.z * k; } }
  if (W.hz === undefined) W.hz = 520; if (--W.hz > 0) return; W.hz = 760 + rnd(W) * 420; if (a.length < 2) { const q = rnd(W) * 6.283; W.gust = { x: Math.sin(q), z: Math.cos(q), t: 190 }; ev(W, 'gust', { x: W.gust.x, z: W.gust.z }); return; }
  ev(W, 'haz', { act: W.stage.d.act }); for (let i = 0; i < a[2]; i++) { const T = W.f[i % 2], q = rnd(W) * 6.283, R = i < 2 ? rnd(W) * 1.2 : 3 + rnd(W) * 6, x = T.x + Math.sin(q) * R, z = T.z + Math.cos(q) * R; W.fields.push({ id: W.id++, k: 'haz', o: 0, x, z, y: W.stage.ground(x, z), r: 2.1, t: 0, life: 84 + i * 9, el: a[0], col: ELC[a[0]], obj: a[1], hit: false }); }
}
function runeTick(W) {
  if (--W.runeT <= 0 && W.runes.length < 2) { W.runeT = 480 + rnd(W) * 300; const a = rnd(W) * 6.283, R = 3 + rnd(W) * 11, x = Math.sin(a) * R, z = Math.cos(a) * R; W.runes.push({ id: W.id++, r: Math.floor(rnd(W) * RUNES.length), x, z, y: floorAt(W, x, z, 99) + 1.2, t: 0 }); ev(W, 'runeUp', { x, z }); }
  for (const r of W.runes) { r.t++; for (const F of W.f) if (!r.off && !busyHit(F) && len(F.x - r.x, F.y + 1 - r.y, F.z - r.z) < 1.5) { r.off = 1; const q = RUNES[r.r]; F.rune = { k: q.k, n: q.s, el: q.el, pow: q.pow || 1.1, col: ELC[q.el] }; F.runeN = 2; F.ki = Math.min(KI, F.ki + 20); ev(W, 'rune', { i: F.i, n: q.n, el: q.el, x: r.x, y: r.y, z: r.z }); } } W.runes = W.runes.filter(r => !r.off && r.t < 1500);
}
export const ELC = { fire: '#ff6a1f', ice: '#7fdcff', thunder: '#b69bff', leaf: '#7dff6a', dark: '#a03cff', light: '#ffe27a', water: '#3aa8ff', sound: '#ff5fd0', ki: '#ffd23f', earth: '#d8a060', poison: '#a6ff3a', blood: '#ff2f4f', metal: '#cfe2ff', wind: '#9effe0' };
