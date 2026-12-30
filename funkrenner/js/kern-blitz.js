/* Funkrenner – Blitzlauf (Regeln ohne Grafik): Tempo, Boost, Rollen, Zielsprung, Schienen, Loopings, Gegner, Bosse, Rang. */
import { baueAkt, baueBoss } from './blitz-bau.js';
const G0 = 40, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export function neuerBlitz({ level, held = {}, werk = {} }) {
  const B = level.boss ? baueBoss(level) : baueAkt(level); if (B.weiter) B.weiter(400);
  const G = { modus: 'blitz', L: level, P: B.P, dinge: B.D, B, ziel: B.ziel, s: 6, x: 0, y: 0, v: 8, vx: 0, vy: 0, am: true, rolle: false, zust: 'lauf', boost: 60, boostet: false, funken: 0, gesamt: 0, bots: 0, kette: 0, ketteT: 0, bestKette: 0, ko: 0, stuerze: 0, treffer: 0, unverw: 0, t: 0, punkte: 0, ev: [], ende: false, sieg: false, held, werk, punktS: 6, luftdash: 1, sperre: 0, schub: 0, ziel1: null, schiene: null, stat: { sprung: 0, rutsch: 0, loop: 0, ziel: 0, kraft: 0 }, imLoop: null, magnet: 0, coyote: 0, puffer: 0, zeit: 1, kurz: 0, i0: 0, boss: null };
  if (level.boss) { const st = level.welt; G.boss = { hp: 5 + (st > 2 ? 1 : 0) + (st > 4 ? 2 : 0), max: 5 + (st > 2 ? 1 : 0) + (st > 4 ? 2 : 0), ab: 34, x: 0, y: 1.2, zu: 'ein', t: 3.2, n: 0, folge: 0, blitz: 0 }; G.funken = 15; }
  return G;
}
const BREIT = 6;
const boden = (G, s, x, y) => {      // höchste begehbare Fläche unter den Füßen: Strecke oder Platte
  let h = G.P.loch(s) || Math.abs(x) > G.P.at(s)[12] + .4 ? -99 : 0; for (const d of G.nahe) if (d.typ === 'platte' && Math.abs(s - d.s) < d.l / 2 + .35 && Math.abs(x - d.x) < d.b + .3 && d.h <= y + .55 && d.h > h) h = d.h; return h;
};
const el = { t: [0, 0, 1] };
export function schritt(G, dtE, E) {
  if (G.ende) return; G.zeit += ((G.kurz > 0 ? .35 : 1) - G.zeit) * Math.min(1, dtE * 14); if (G.kurz > 0) G.kurz -= dtE; const dt = dtE * G.zeit, P = G.P, H = G.held; G.t += dt;
  while (G.i0 < G.dinge.length && G.dinge[G.i0].s < G.s - 60 && G.dinge[G.i0].typ !== 'schiene') G.i0++; const nahe = G.nahe = []; for (let i = G.i0; i < G.dinge.length; i++) { const d = G.dinge[i]; if (d.s > G.s + 60) break; if (!d.weg && (d.e || d.s) > G.s - 12) nahe.push(d); }
  for (const k of ['unverw', 'sperre', 'schub', 'magnet', 'coyote', 'puffer']) if (G[k] > 0) G[k] -= dt; if (G.ketteT > 0 && G.am) { G.ketteT -= dt; if (G.ketteT <= 0) G.kette = 0; }
  if (G.boss) bossSchritt(G, dt);
  const seite = P.seite(G.s), a = P.at(G.s), w = a[12], steig = a[4]; let lenk = G.sperre > 0 ? 0 : E.lenk;
  if (E.springen) G.puffer = .13; if (G.puffer > 0) aktionSprung(G); if (E.rolle) aktionRolle(G);
  // Boost
  const will = E.boost && G.boost > 0 && G.sperre <= 0 && G.zust !== 'ziel'; if (will && !G.boostet) { if (G.boost > 8) { G.boostet = true; G.v = Math.max(G.v, 36); G.ev.push({ t: 'boost' }); G.stat.kraft++; if (!G.am && G.luftb !== 0) { G.vy = Math.max(G.vy, 2); G.luftb = 0; } } } else if (!will) G.boostet = false; if (G.boostet) { G.boost = Math.max(0, G.boost - dt * 21 / (1 + (G.werk.boost || 0) * .16)); if (!G.boost) G.boostet = false; }
  const basis = 25 * (H.v || 1) * (G.boss ? .95 : 1), alt = G.s;
  if (G.zust === 'ziel') {
    const z = G.ziel1; if (!z || z.weg || (G.zielT -= dt) < 0) { G.zust = 'luft'; G.vy = 2; G.v = basis; } else { const zy = (z.boss ? G.boss.y + 1.6 : z.y + (z.typ === 'feder' ? .4 : .55)) - .4, zs = z.boss ? G.s + 0 + (G.boss.ab) : z.s, ds = zs - G.s, dx = (z.boss ? G.boss.x : z.x) - G.x, dy = zy - G.y, l = Math.hypot(ds, dx, dy), k = 58 * dt; if (l <= k + .7) { zielTreffer(G, z); } else { G.s += ds / l * k; G.x += dx / l * k; G.y += dy / l * k; if (z.boss) G.boss.ab -= ds / l * k; } }
  } else {
    // Tempo
    let vz = G.boostet ? 43 * (H.v || 1) : G.schub > 0 ? 37 : basis; if (G.zust === 'schiene') vz = Math.max(vz, 31);
    if (G.am && G.rolle) { G.v += (-steig * 34 - 5.5) * dt; if (G.v < 12) G.rolle = false; } else if (G.am) { const an = G.v < vz ? (G.boostet ? 60 : 15) : 9; G.v += clamp(vz - G.v, -an * dt, an * dt) - steig * 13 * dt; } else if (G.v < vz) G.v += 9 * dt;
    if (Math.abs(steig) > .8 || a[7] < .3) G.v = Math.max(G.v, 24); G.v = clamp(G.v, 6, 56); if (G.boss && !G.boostet) G.v = Math.min(G.v, 40);
    G.s += G.v * dt;
    // Seitlich
    if (G.zust === 'schiene') { const d = G.schiene; if (G.s > d.e - .5 || d.weg) { G.zust = 'luft'; G.am = false; G.vy = 9; G.schiene = null; } else { G.x += (d.x - G.x) * Math.min(1, dt * 16); G.y = 0; if (Math.abs(lenk) > .5 && G.lr !== Math.sign(lenk)) { G.lr = Math.sign(lenk); const n = nahe.find(q => q.typ === 'schiene' && Math.abs(q.x - d.x - 3 * G.lr) < .2 && G.s < q.e); if (n) { G.schiene = n; G.ev.push({ t: 'spur' }); } } if (Math.abs(lenk) < .3) G.lr = 0; G.funkenT = 1; } }
    else if (seite) { G.vx = 0; G.x += -G.x * Math.min(1, dt * 7); }
    else { const vmax = 13.5 * (G.rolle ? .7 : 1); G.vx += (lenk * vmax - G.vx) * Math.min(1, dt * (G.am ? 11 : 7)); G.x += G.vx * dt; const g = w - .55; if (Math.abs(G.x) > g && (!P.loch(G.s) || Math.abs(G.x) > g + 2)) { G.x = Math.sign(G.x) * g; G.vx = 0; } }
    // Höhe
    if (G.zust !== 'schiene') {
      const b = boden(G, G.s, G.x, G.y);
      if (G.am) { if (b < G.y - .5) { G.am = false; G.zust = 'luft'; G.vy = 0; G.coyote = .1; } else G.y = b; }
      else {
        G.vy -= G0 * dt * (G.halt && !E.springenHalt && G.vy > 0 ? 2.1 : 1); if (G.vy <= 0) G.halt = false; G.vy = Math.max(G.vy, -46); const y0 = G.y; G.y += G.vy * dt;
        if (G.vy <= 0) { const sch = nahe.find(q => q.typ === 'schiene' && G.s > q.s && G.s < q.e && Math.abs(q.x - G.x) < 1.7 && y0 > -.8 && G.y < .3); if (sch && P.loch(G.s)) { G.zust = 'schiene'; G.schiene = sch; G.am = true; G.y = 0; G.vy = 0; G.rolle = false; G.luftdash = 1; G.lr = Math.sign(lenk) * (Math.abs(lenk) > .5); G.ev.push({ t: 'schiene' }); } else if (b > -50 && G.y <= b && y0 >= b - .6) { G.y = b; G.am = true; G.luftdash = 1; G.luftb = 1; const st = G.stampf; G.stampf = false; G.zust = 'lauf'; G.vy = 0; G.ev.push({ t: st ? 'stampf' : 'landung' }); if (st) { for (const d of nahe) if (d.gegner && Math.abs(d.s - G.s) < 5 && Math.abs(d.x - G.x) < 5 && d.y < 2.5) besiege(G, d); } if (!st) G.ketteT = .6; } }
        if (G.y < -13) sturz(G);
      }
    }
  }
  // Loopings zählen
  if (G.imLoop && G.s > G.imLoop.e) { G.imLoop = null; G.stat.loop++; G.punkte += 300; G.ev.push({ t: 'loopEnde' }); }
  // Berührungen
  const angriff = G.boostet || G.rolle || !G.am || G.zust === 'ziel', mr = (G.boostet ? 4.5 : 1.35) * (H.mag || 1) + (G.magnet > 0 ? 6 : 0);
  for (const d of nahe) {
    if (d.gegner) { if (!d.fest) { d.x = d.x0 + Math.sin(G.t * 1.3 + d.ph) * (d.weit ?? 1.2); } if (d.typ === 'schweber') d.y = d.y0 + Math.sin(G.t * 2 + d.ph) * .2; }
    const ds = d.s - G.s, dx = d.x - G.x, dy = d.y - G.y; if (d.s < Math.min(alt, G.s) - 3 && !d.e) continue;
    switch (d.typ) {
      case 'funke': if (Math.abs(ds) < mr + 1 && Math.abs(dx) < mr + .4 && Math.abs(dy - .5) < mr + 1) { if (Math.abs(ds) < 1.5 && Math.abs(dx) < 1.5) { d.weg = 1; G.funken++; G.gesamt++; G.punkte += 10; G.boost = Math.min(100, G.boost + 2.6 * (H.lad || 1)); G.ev.push({ t: 'funke', s: d.s, x: d.x, y: d.y, n: G.gesamt }); } else { d.x -= dx * Math.min(1, dt * 14); d.y -= (dy - .6) * Math.min(1, dt * 14); d.s -= Math.max(0, ds) * Math.min(1, dt * 10); } } break;
      case 'booster': if (G.am && alt - .5 < d.s && G.s >= d.s - 1 && Math.abs(dx) < 1.7 && !d.an) { d.an = 1; G.v = Math.max(G.v, 40); G.schub = 1.1; G.ev.push({ t: 'schub' }); } break;
      case 'feder': if (Math.abs(ds) < 1.3 && Math.abs(dx) < 1.5 && dy > -1 && dy < 1 && G.vy <= 4) federn(G, d); break;
      case 'schanze': if (G.am && G.s >= d.s && alt < d.s + 1 && !d.an) { d.an = 1; G.am = false; G.zust = 'luft'; G.rolle = false; G.vy = d.v; G.y = .1; G.luftdash = 1; G.ev.push({ t: 'absprung' }); } break;
      case 'schwebering': if (Math.abs(ds) < 1.6 && Math.abs(dx) < 2.6 && Math.abs(dy) < 2.8 && !d.an) { d.an = 1; G.v = 40; G.vy = Math.max(G.vy, 6); G.boost = Math.min(100, G.boost + 25); G.punkte += 200; G.ev.push({ t: 'ring' }); } break;
      case 'loop': if (!G.imLoop && G.s >= d.s && alt < d.s + 2) { G.imLoop = d; } break;
      case 'punkt': if (G.s >= d.s && !d.an) { d.an = 1; G.punktS = d.s; G.ev.push({ t: 'punkt', zeit: G.t }); } break;
      case 'ziel': if (G.s >= d.s) { G.ende = G.sieg = true; G.ev.push({ t: 'sieg' }); } break;
      case 'kapsel': if (Math.abs(ds) < 1.3 && Math.abs(dx) < 1.5 && Math.abs(dy) < 2) { d.weg = 1; if (d.art === 'boost') G.boost = 100; else G.magnet = 10; G.ev.push({ t: 'kapsel', art: d.art }); } break;
      case 'fass': if (Math.abs(ds) < 1.1 && Math.abs(dx) < 1.1 && dy < 1 && dy > -1.4) { d.weg = 1; G.punkte += 50; G.ev.push({ t: 'bruch', s: d.s, x: d.x, y: 1, k: 'fass' }); if (!angriff) G.v *= .8; } break;
      case 'stachel': if (Math.abs(ds) < .9 && Math.abs(dx) < (d.breit ? 3 : 1.05) && G.y - d.y < .75 && G.y - d.y > -1) { if (G.boostet && !d.schiene) { d.weg = 1; G.ev.push({ t: 'bruch', s: d.s, x: d.x, y: .5, k: 'stachel' }); } else verletzt(G); } break;
      default: if (d.gegner && Math.abs(ds) < 1.25 && Math.abs(dx) < 1.2 && G.y - d.y < 1.35 && G.y - d.y > -1.5) { if (G.boostet || (angriff && !d.hart)) { besiege(G, d); if (!G.am && !G.boostet) { G.vy = 11; G.luftdash = 1; } } else if (G.unverw <= 0) { verletzt(G); if (d.hart) d.weg = 0; } }
    }
  }
  if (G.boss) { P.vergiss(G.s - 60); G.B.weiter(G.s + 400); if (G.dinge.length > 400) { G.dinge = G.dinge.filter(d => !d.weg && d.s > G.s - 20); G.i0 = 0; } }
}
function federn(G, d) { G.y = Math.max(G.y, d.y + .2); G.vy = d.v || 18; G.am = false; G.zust = 'luft'; G.rolle = false; G.luftdash = 1; G.luftb = 1; G.stampf = false; G.halt = false; if (d.vor) G.v = Math.max(G.v, 30); d.an = G.t; G.ev.push({ t: 'feder' }); }
function aktionSprung(G) {
  if (G.sperre > 0) return; if ((G.am || G.coyote > 0) && G.zust !== 'ziel') { G.puffer = 0; G.am = false; G.coyote = 0; G.zust = 'luft'; G.vy = 14.6 * (G.held.j || 1); G.halt = true; G.rolle = false; G.schiene = null; G.stat.sprung++; G.ev.push({ t: 'sprung' }); return; }
  if (G.zust === 'luft' && G.puffer > .1) { const z = zielSuchen(G); if (z) { G.puffer = 0; G.zust = 'ziel'; G.ziel1 = z; G.zielT = .55; G.stampf = false; G.ev.push({ t: 'zielflug' }); } else if (G.luftdash > 0) { G.puffer = 0; G.luftdash = 0; G.v = Math.max(G.v, 35); G.vy = Math.max(G.vy, 4.5); G.ev.push({ t: 'dash' }); } }
}
function aktionRolle(G) { if (G.sperre > 0 || G.zust === 'ziel' || G.zust === 'schiene') return; if (G.am) { G.rolle = !G.rolle; if (G.rolle) { G.stat.rutsch++; G.v = Math.max(G.v, 18); G.ev.push({ t: 'rutsch' }); } } else if (!G.stampf) { G.stampf = true; G.vy = -42; G.ev.push({ t: 'fallen' }); } }
/* Nächstes Ziel für den Zielsprung (auch für die Zielmarke der Anzeige) */
export function zielSuchen(G) {
  let b = null, bw = 1e9; for (const d of G.nahe || []) { if (d.weg || !(d.gegner && !d.hart || d.typ === 'fass' || d.typ === 'feder' && G.t - (d.an || -9) > 1)) continue; const ds = d.s - G.s, dx = d.x - G.x, dy = d.y - G.y; if (ds < .5 || ds > 19 || Math.abs(dx) > 6 || Math.abs(dy) > 7) continue; const wt = ds + Math.abs(dx) * 1.6 + Math.abs(dy) * .4; if (wt < bw) { bw = wt; b = d; } }
  if (G.boss && G.boss.zu === 'offen' && G.boss.ab < 20) return { boss: 1, get weg() { return G.boss.zu !== 'offen'; } }; return b;
}
function zielTreffer(G, z) { G.zust = 'luft'; G.v = 25; G.stat.ziel++; if (z.boss) { bossTreffer(G); G.vy = 13; G.luftdash = 1; return; } if (z.typ === 'feder') { G.s = z.s; G.x = z.x; federn(G, z); return; } G.s = z.s - .2; if (z.typ === 'fass') { z.weg = 1; G.ev.push({ t: 'bruch', s: z.s, x: z.x, y: 1, k: 'fass' }); } else besiege(G, z); G.vy = 11.5; G.luftdash = 1; }
function besiege(G, d) { if (d.weg) return; d.weg = 1; G.bots++; G.kette++; G.ketteT = 1.6; G.bestKette = Math.max(G.bestKette, G.kette); G.punkte += 100 * Math.min(8, G.kette); G.boost = Math.min(100, G.boost + 11 * (G.held.lad || 1)); G.kurz = Math.max(G.kurz, .035); G.ev.push({ t: 'bot', s: d.s, x: d.x, y: d.y + .6, k: d.typ, n: G.kette }); }
function verletzt(G) {
  if (G.unverw > 0) return; G.treffer++; G.kette = 0; G.boostet = false; if (G.held.schild && !G.schildweg) { G.schildweg = 1; G.unverw = 2; G.ev.push({ t: 'schildbruch' }); return; }
  if (G.funken <= 0) { G.ko++; G.ev.push({ t: 'ko' }); zurueck(G, G.boss ? G.s : G.punktS); if (G.boss) { G.boss.zu = 'pause'; G.boss.t = 2.5; } return; }
  const v = Math.min(G.funken, G.held.leben ? 15 : 30); G.funken -= v; G.unverw = 2.2; G.v *= .45; G.sperre = .35; G.ev.push({ t: 'treffer', n: v }); if (G.zust !== 'schiene') { G.am = false; G.zust = 'luft'; G.vy = 7; G.rolle = false; }
}
function sturz(G) { G.stuerze++; G.funken = Math.max(0, G.funken - 10); let s = G.s; while (s > 4 && (G.P.loch(s) || G.P.loch(s - 12) || G.P.loch(s + 5))) s--; G.ev.push({ t: 'sturz' }); zurueck(G, Math.max(G.boss ? 0 : 4, s - 14)); }
function zurueck(G, s) { G.s = s; G.i0 = 0; G.x = 0; G.y = 0; G.vx = G.vy = 0; G.v = 12; G.am = true; G.zust = 'lauf'; G.rolle = G.stampf = false; G.schiene = null; G.unverw = 2.2; G.sperre = .5; G.boost = Math.max(G.boost, 35); G.imLoop = null; G.kette = 0; G.luftdash = 1; for (const d of G.dinge) if (d.s > s - 5) { if (d.typ === 'booster' || d.typ === 'schanze' || d.typ === 'schwebering') d.an = 0; if (d.kette || d.typ === 'schweber') d.weg = 0; } }
/* ---------- Bosse ---------- */
const ANG = [['wurf', 'welle', 'wurf'], ['wurf', 'strahl', 'welle'], ['strahl', 'wurf', 'regen'], ['regen', 'welle', 'strahl'], ['welle', 'strahl', 'welle', 'regen'], ['wurf', 'strahl', 'regen', 'welle']];
function bossSchritt(G, dt) {
  const b = G.boss, w = G.L.welt, hart = 1 - b.hp / b.max; b.t -= dt; if (b.blitz > 0) b.blitz -= dt; const wirf = (o) => { const d = { id: G.nid = (G.nid || 9000) + 1, x: 0, y: 0, ...o }; G.dinge.push(d); G.dinge.sort((p, q) => p.s - q.s); G.i0 = 0; return d; };
  let zab = 30, zx = Math.sin(G.t * .9) * 3, zy = 1.2 + Math.sin(G.t * 2) * .3; if (b.zu === 'offen') { zab = 11; zx = Math.sin(G.t * .7) * 2; zy = .3; } if (b.zu === 'tot') { zab = 16; zy = 4 + Math.sin(G.t * 40) * .1; } if (b.zu === 'ein') { zab = 24; zy = 1.2; zx = 0; } if (b.zu === 'treff') { zab = 34; zy = 4; }
  if (G.zust !== 'ziel') b.ab += (zab - b.ab) * Math.min(1, dt * 2.6); b.x += (zx - b.x) * Math.min(1, dt * 3); b.y += (zy - b.y) * Math.min(1, dt * 4);
  if ((b.funkT = (b.funkT || 0) - dt) < 0) { b.funkT = 2.3; const x = (G.B.r() - .5) * 8; for (let i = 0; i < 5; i++) wirf({ typ: 'funke', s: G.s + 60 + i * 2.4, x, y: .95 }); }
  for (const d of G.dinge) if (d.geschoss && !d.weg) {
    d.s += (d.geht || 0) * dt; if (d.typ === 'regen') { d.fall -= dt; if (d.fall <= 0 && !d.auf) { d.auf = .35; G.ev.push({ t: 'einschlag', s: d.s, x: d.x, y: .2 }); } if (d.auf) { d.auf -= dt; if (d.auf <= 0) d.weg = 1; } }
    const ds = d.s - G.s, dx = Math.abs(d.x - G.x); if (ds < -8) { d.weg = 1; continue; }
    const tr = d.typ === 'welle' ? Math.abs(ds) < .8 && G.y < .85 : d.typ === 'strahl' ? Math.abs(ds) < .7 && !G.rolle && G.y > -.5 && G.y < 2.2 : d.typ === 'regen' ? d.auf && Math.abs(ds) < 1.7 && dx < 1.7 && G.y < 1.4 : Math.abs(ds) < 1.2 && dx < 1.35 && G.y < 1.5;
    if (tr && G.zust !== 'ziel') { if (d.typ === 'kugel' && (G.boostet || G.rolle)) { d.weg = 1; G.punkte += 50; G.boost = Math.min(100, G.boost + 6); G.ev.push({ t: 'bruch', s: d.s, x: d.x, y: 1, k: 'kugel' }); } else if (G.unverw <= 0) { verletzt(G); } }
  }
  if (b.t > 0) return;
  switch (b.zu) {
    case 'ein': case 'pause': case 'treff': b.zu = 'kampf'; b.n = 0; b.t = .8; break;
    case 'kampf': {
      const L = ANG[w], n = L.length + (hart > .5 ? 1 : 0); if (b.n >= n) { b.zu = 'offen'; b.t = 6.5 - hart; b.n = 0; G.ev.push({ t: 'offen' }); break; }
      const a = L[(b.n + b.folge) % L.length]; b.n++; b.t = 2.1 - hart * .7 - w * .06; b.art = a; G.ev.push({ t: 'angriff', a }); const s0 = G.s + b.ab;
      if (a === 'wurf') { const n = 2 + Math.round(hart * 2); for (let i = 0; i < n; i++) wirf({ typ: 'kugel', geschoss: 1, s: s0 + i * 5, x: clamp((i ? (G.B.r() - .5) * 9 : G.x), -4.8, 4.8), y: .7, geht: -4 }); }
      else if (a === 'welle') { wirf({ typ: 'welle', geschoss: 1, s: s0, geht: -3 }); if (hart > .4) wirf({ typ: 'welle', geschoss: 1, s: s0 + 19, geht: -3 }); } else if (a === 'strahl') wirf({ typ: 'strahl', geschoss: 1, s: s0 + 4, y: 1.35, geht: -2 });
      else { const n = 4 + Math.round(hart * 3); for (let i = 0; i < n; i++) wirf({ typ: 'regen', geschoss: 1, s: G.s + G.v * (1.25 + i * .28), x: i % 2 ? clamp(G.x + (G.B.r() - .5) * 3, -4.8, 4.8) : (G.B.r() - .5) * 9.5, fall: 1.15 + i * .28 }); }
      break; }
    case 'offen': b.zu = 'kampf'; b.folge++; b.t = .8; G.ev.push({ t: 'zu' }); break;
    case 'tot': G.ende = G.sieg = true; G.ev.push({ t: 'sieg' }); break;
  }
}
function bossTreffer(G) { const b = G.boss; b.hp--; b.blitz = .5; G.punkte += 1000; G.kurz = .16; G.boost = 100; for (const d of G.dinge) if (d.geschoss) d.weg = 1; G.ev.push({ t: 'bossTreffer', hp: b.hp }); if (b.hp <= 0) { b.zu = 'tot'; b.t = 2.6; G.unverw = 9; G.ev.push({ t: 'bossTot' }); } else { b.zu = 'treff'; b.t = 1.6; b.folge++; } }
/* ---------- Ergebnis ---------- */
export function ergebnis(G) {
  const m = Number.isFinite(G.ziel) ? G.ziel : 0, soll = m ? m / 35 : 52 + G.boss.max * 9, tb = Math.max(0, Math.round((soll * 1.5 - G.t) * 60)), pk = Math.floor(G.punkte + (G.sieg ? tb + G.funken * 20 : 0)), q = (G.t / soll - 1) + G.ko * .15 + G.stuerze * .07 + G.treffer * .035, rang = !G.sieg ? '–' : q < .03 ? 'S' : q < .14 ? 'A' : q < .3 ? 'B' : q < .5 ? 'C' : 'D';
  return { sieg: G.sieg, punkte: pk, funken: G.gesamt, zeit: G.t, rang, wertung: { S: 3, A: 2, B: 2, C: 1, D: 1 }[rang] || 0, bots: G.bots, kette: G.bestKette, treffer: G.treffer + G.ko + G.stuerze, meter: Math.floor(m || G.s), soll, zeitBonus: tb, stat: G.stat, sterne: 0 };
}
export const fortschritt = G => G.boss ? 1 - G.boss.hp / G.boss.max : Math.min(1, G.s / G.ziel);
/* ---------- Selbstläufer ---------- */
export function selbst(G) {
  const E = { lenk: 0, springen: false, springenHalt: true, boost: false, rolle: false }, N = G.nahe || [], P = G.P; G.botT = (G.botT || 0) - 1; const druck = () => { if (G.botT > 0) return false; G.botT = 7; return true; }; let zx = null;
  if (G.boss) { const b = G.boss, g = N.filter(d => d.geschoss && !d.weg && d.s > G.s - 1).sort((a, c) => a.s - c.s)[0]; if (g) { const dt = (g.s - G.s) / (G.v - (g.geht || 0)); if (g.typ === 'welle' && dt < .2 && G.am) E.springen = druck(); if (g.typ === 'strahl' && dt < .3 && G.am && !G.rolle) E.rolle = druck(); if ((g.typ === 'kugel' || g.typ === 'regen') && Math.abs(g.x - G.x) < 2.2) zx = g.x > 0 ? g.x - 3 : g.x + 3; } if (G.rolle && !(g && g.typ === 'strahl' && g.s - G.s < 14) && druck()) E.rolle = true; if (b.zu === 'offen' && b.ab < 16) E.springen = druck(); if (zx !== null) E.lenk = clamp((zx - G.x), -1, 1); return E; }
  if (G.zust === 'schiene') { const st = N.find(d => d.typ === 'stachel' && Math.abs(d.x - G.x) < 1 && d.s > G.s && d.s < G.s + G.v * .24); if (st) E.springen = druck(); return E; }
  const st = N.filter(d => (d.typ === 'stachel' || d.hart) && d.s > G.s && d.s < G.s + 20), pl = N.filter(d => d.typ === 'platte' && !d.flach && d.s + d.l / 2 > G.s + 1).sort((a, b) => a.s - b.s)[0];
  if (st.length) { const s0 = st[0].s, R = st.filter(d => Math.abs(d.s - s0) < 3); if (R[0].breit) { if (s0 - G.s < G.v * .2 && G.am) E.springen = druck(); } else { let b = 0, bk = 1e9; for (let x = -4.6; x <= 4.6; x += .4) { const n = Math.min(...R.map(d => Math.abs(d.x - x))), k = (n < 1.7 ? 50 : 0) + Math.abs(x - G.x); if (k < bk) { bk = k; b = x; } } zx = b; } }
  if (pl && G.P.loch(G.s + 6)) { zx = pl.x; } let loch = false; for (let i = 1; i < G.v * .13; i++) if (P.loch(G.s + i) && !N.some(d => d.typ === 'platte' && Math.abs(d.s - G.s - i) < d.l / 2 && d.h <= G.y + .5)) loch = true;
  if (G.am && loch) E.springen = druck(); else if (!G.am && G.zust === 'luft' && G.vy < 5) { const z = zielSuchen(G); if (z && z.kette && druck()) E.springen = true; else if (P.loch(G.s) && G.y < .8 && G.vy < 0 && !N.some(d => d.typ === 'platte' && Math.abs(d.s - G.s) < d.l) && druck()) E.springen = true; }
  if (zx === null) { const g = N.find(d => d.gegner && d.s > G.s && d.s < G.s + 12 && Math.abs(d.x - G.x) < 2); if (g && G.am && !P.seite(G.s) && g.s - G.s < 9) E.springen = druck(); const f = N.find(d => d.typ === 'funke' && d.s > G.s + 4); if (f && !P.loch(G.s)) zx = f.x; }
  if (P.loch(G.s) && !pl) zx = zx ?? 0; E.lenk = zx === null ? 0 : clamp((zx - G.x) * .8, -1, 1); E.boost = G.boost > 55 || G.boostet && G.boost > 10; if (st.length && !G.boostet) E.boost = false; if (pl && P.loch(G.s + 4)) E.boost = false; return E;
}
