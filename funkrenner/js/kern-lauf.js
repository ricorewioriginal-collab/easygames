/* Funkrenner – Abenteuerlauf (Regeln ohne Grafik): drei Spuren, Abzweigungen, Abgründe, Hindernisse, Verfolger, Heldenkraft. */
import { Pfad, zufall } from './pfad.js';
export const SPUR = 2.25, FALL = 36, SPRUNG = 13, ROLL = .72, ECKR = 8;
export const MASSE = { niedrig: [1.05, .5, 0, .9], hoch: [1.15, .3, 1.42, 3.2], block: [.95, .7, 0, 2.7], lang: [.95, 4.5, 0, 2.4], roller: [.72, .7, 0, 1.45] };   // halbe Breite, halbe Tiefe, unten, oben
/* Muster: drei Zeichen je Reihe (links, Mitte, rechts); n = niedrig, h = hoch, b = Block, l = lang, r = Roller, . = frei, * = Funkenlinie */
const MUSTER = [
  [0, 'b*.'], [0, '.*b'], [0, 'b.*'], [0, 'n*.'], [0, '.n*'], [0, '*b.'], [0, 'n*n'], [0, 'b*b'], [.6, 'nnn'], [.8, 'h*h'], [1, 'hhh'], [1, 'bnb'], [1, 'b*n'], [1.2, 'hbn'], [1.4, 'bhb'], [1.5, 'l*b'], [1.5, 'b*l'], [1.6, 'l*l'], [2, 'nbh'], [2, 'r*.'], [2, '.*r'], [2.2, 'lnl'], [2.4, 'lhl'], [2.5, 'hnh'], [2.6, 'brb'], [3, 'lbn'], [3, 'nbl'], [3.2, 'rnr'], [3.4, 'bhn'], [3.6, 'lrl']
];
export function neuerLauf({ level, held = {}, werk = {} }) {
  const P = new Pfad(), r = zufall(level.saat); P.w = 3.65;
  const G = { modus: 'lauf', L: level, P, r, s: 0, x: 0, y: 0, vy: 0, v: level.v0, spur: 1, rutsch: 0, willRutsch: 0, puffer: 0, luft: 1, herzen: 3 + (held.leben || 0), maxHerzen: 3 + (held.leben || 0), unverw: 0, treffer: 0, funken: 0, da: 0, punkte: 0, sterne: 0, kraft: 0, jagd: 1, t: 0, zeit: 1, serie: 0, serieT: 0,
    magnet: 0, doppel: 0, flug: 0, kugel: 0, sinn: 0, blase: 0, schild: held.schild || (werk.schild || 0) >= 3 ? 1 : 0, held, werk, dinge: [], ecken: [], ev: [], ende: false, sieg: false, nid: 1, baut: 0, naechste: 34, stat: { sprung: 0, rutsch: 0, ecken: 0, kraft: 0, bots: 0 }, sternAn: level.endlos ? [] : [.24, .52, .82].map(k => k * level.ziel), lrichtung: 0, letzteEcke: 0 };
  P.gerade(70); bauen(G); return G;
}
const stufe = G => G.L.endlos ? Math.min(4.2, .4 + G.baut / 900) : Math.min(5, G.L.stufe + G.baut / G.L.ziel * 1.1);
const ding = (G, typ, s, spur, o) => { const d = { id: G.nid++, typ, s, x: spur === undefined ? 0 : (spur - 1) * SPUR, y: 0, ...o }; G.dinge.push(d); return d; };
function funken(G, s, spur, n, bogen, dy = 0) { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0; ding(G, 'funke', s + i * 1.9, spur, { y: .95 + dy + (bogen ? Math.sin(u * Math.PI) * 1.75 : 0) }); G.da++; } }
/* Strecke und Inhalt bis 330 m voraus anlegen */
function bauen(G) {
  const { P, r, L } = G;
  while (P.ende < G.s + 330) {
    const k = stufe(G), weit = P.ende > L.ziel + 60;
    if (weit) { P.gerade(60); continue; }
    if (P.ende - G.letzteEcke > 95 + r() * 90 && P.ende < L.ziel - 90 && P.ende > 110) {           // Abzweigung
      const d = G.lrichtung ? -G.lrichtung : r() < .5 ? -1 : 1; G.lrichtung += d; const s0 = P.ende; P.kurve(90 * d, ECKR); G.ecken.push({ s: s0, e: P.ende, d, ok: false }); G.letzteEcke = P.ende; P.gerade(22); G.naechste = Math.max(G.naechste, P.ende - 2); G.baut = P.ende; continue;
    }
    const a = P.ende, w = r();
    if (w < .16 && k > .3 && a > 90 && a < L.ziel - 60) { P.gerade(14); const n = 4 + (r() < .5 ? 1 : 0) + (k > 3 ? 1 : 0); G.dinge.push({ id: G.nid++, typ: 'abgrund', s: P.ende + n / 2, x: 0, y: 0, l: n }); funken(G, P.ende - 3.6, (r() * 3) | 0, 7, true); P.gerade(n, { loch: 1 }); P.gerade(20); G.naechste = Math.max(G.naechste, P.ende - 6); }
    else if (w < .4) { P.huegel((r() < .5 ? -1 : 1) * (1.5 + r() * 2.5), 34); reihen(G, P.ende); }
    else { P.gerade(28 + ((r() * 20) | 0)); reihen(G, P.ende); }
    G.baut = P.ende;
  }
}
function reihen(G, bis) {
  const { r, L } = G;
  while (G.naechste < bis - 4) {
    const s = G.naechste, k = stufe(G), v = tempo(G, s), ab = v * Math.max(.92, 1.5 - k * .1) + 1.5; if (s > L.ziel - 26) { G.naechste = bis; return; }
    if (G.ecken.some(e => s > e.s - 24 && s < e.e + 14)) { G.naechste = G.ecken.at(-1).e + 14; if (G.naechste <= s) G.naechste = s + 4; continue; }
    const wahl = MUSTER.filter(m => m[0] <= k && m[0] >= k - 3), m = wahl[(r() * wahl.length) | 0][1]; let frei = -1, lang = 0;
    for (let i = 0; i < 3; i++) { const c = m[i]; if (c === '*') frei = i; else if (c !== '.') { const t = { n: 'niedrig', h: 'hoch', b: 'block', l: 'lang', r: 'roller' }[c]; if (c === 'l') lang = 4; ding(G, t, s + (c === 'l' ? 4 : 0), i, c === 'r' ? { rollt: (r() < .5 ? -1 : 1) * (1.8 + k * .3), y: .7 } : {}); } }
    if (frei < 0) frei = m.indexOf('.') >= 0 ? m.indexOf('.') : m.indexOf('n') >= 0 ? m.indexOf('n') : m.indexOf('h');
    const st = G.sternAn.length && s > G.sternAn[0]; if (st) { G.sternAn.shift(); ding(G, 'stern', s + ab * .5, (frei + 1 + ((r() * 2) | 0)) % 3, { y: 2.3 }); }
    const z = r(); if (m[frei] === 'n') funken(G, s - 5.7, frei, 7, true); else if (z < .72) funken(G, s - Math.min(5, ab * .3), frei, Math.min(8, 4 + ((ab / 4) | 0)) + (lang ? 2 : 0));
    if (z > .87 && !st) { const a = r(), t = a < .3 ? 'magnet' : a < .55 ? 'schild' : a < .8 ? 'doppel' : a < .92 ? 'herz' : 'kraft'; ding(G, 'kapsel', s + ab * .5 + lang, (r() * 3) | 0, { y: 1.1, art: t }); }
    G.naechste += ab + lang * 1.6 + r() * 3;
  }
}
const tempo = (G, s) => { const p = G.L.endlos ? Math.min(1, s / 3600) : Math.min(1, s / G.L.ziel); return (G.L.v0 + (G.L.v1 - G.L.v0) * p) * (G.held.v || 1); };
/* ---------- Eingaben ---------- */
export function seitlich(G, d) {
  if (G.ende) return; const e = G.ecken.find(e => !e.ok && G.s > e.s - 17 && G.s < e.s + 2.5);
  if (e && e.d === d) { e.ok = true; G.stat.ecken++; G.punkte += 50; G.ev.push({ t: 'ecke', d }); return; }
  const n = Math.max(0, Math.min(2, G.spur + d)); if (n !== G.spur) { G.spur = n; G.ev.push({ t: 'spur', d }); }
}
export function springen(G) {
  if (G.ende || G.flug > 0) return;
  if (G.y <= .02 && G.vy <= 0 || G.coyote > 0) { G.vy = SPRUNG * (G.held.j || 1); G.y = Math.max(G.y, .03); G.rutsch = 0; G.luft = 1; G.coyote = 0; G.stat.sprung++; G.ev.push({ t: 'sprung' }); } else if (G.held.doppel && G.luft === 1) { G.luft = 2; G.vy = SPRUNG * .86; G.ev.push({ t: 'sprung', zwei: 1 }); } else G.puffer = .14;
}
export function rutschen(G) { if (G.ende || G.flug > 0) return; if (G.y > .05) { G.vy = -30; G.willRutsch = 1; } else { G.rutsch = ROLL; G.stat.rutsch++; G.ev.push({ t: 'rutsch' }); } }
export function heldenkraft(G) {
  if (G.ende || G.kraft < 100) return false; G.kraft = 0; G.stat.kraft++; const k = G.held.kr || 'kugel'; G.ev.push({ t: 'kraft', k });
  if (k === 'kugel') G.kugel = 5; else if (k === 'sinn') { G.sinn = 6; G.magnet = Math.max(G.magnet, 6); } else if (k === 'blase') G.blase = 9; else if (k === 'mond') G.doppel = Math.max(G.doppel, 10); else if (k === 'flug') { G.flug = 6; funkenHimmel(G); }
  else { G.unverw = 3; for (const d of G.dinge) if (MASSE[d.typ] && d.s < G.s + 80) weg(G, d); }
  return true;
}
function funkenHimmel(G) { let sp = 1; for (let i = 0; i < 40; i++) { if (i % 9 === 0) sp = (G.r() * 3) | 0; ding(G, 'funke', G.s + 14 + i * 2.6, sp, { y: 5 }); G.da++; } }
function weg(G, d) { d.weg = 1; G.punkte += 25; G.stat.bots++; G.ev.push({ t: 'bruch', s: d.s, x: d.x, y: 1, k: d.typ }); }
/* ---------- Ein Rechenschritt ---------- */
export function schritt(G, dtEcht) {
  if (G.ende) return; const { P } = G; G.zeit += ((G.sinn > 0 ? .55 : 1) - G.zeit) * Math.min(1, dtEcht * 6); const dt = dtEcht * G.zeit; G.t += dt;
  for (const k of ['unverw', 'magnet', 'doppel', 'flug', 'kugel', 'sinn', 'blase']) if (G[k] > 0) { G[k] -= k === 'sinn' ? dtEcht : dt; if (G[k] <= 0) { G[k] = 0; if (k !== 'unverw') { G.unverw = Math.max(G.unverw, 1.1); G.ev.push({ t: 'aus', k }); } } }
  G.jagd = Math.max(0, G.jagd - dt * (G.t < 4 ? .3 : .13)); if (G.serieT > 0) G.serieT -= dt; else G.serie = 0;
  const vz = tempo(G, G.s) * (G.kugel > 0 ? 1.45 : G.flug > 0 ? 1.4 : 1); G.v += (vz - G.v) * Math.min(1, dt * 3); const alt = G.s; G.s += G.v * dt; G.punkte += G.v * dt * (G.doppel > 0 ? 2 : 1);
  // Höhe
  const loch = P.loch(G.s); G.coyote = G.y <= .02 && !loch ? .09 : (G.coyote || 0) - dt; if (G.puffer > 0) { G.puffer -= dt; if (G.y <= .02) { G.puffer = 0; springen(G); } }
  if (G.flug > 0) { G.y += (4.1 - G.y) * Math.min(1, dt * 5); G.vy = 0; }
  else if (G.y > .001 || G.vy > 0 || loch) {
    if (loch && G.y <= .001 && G.vy <= 0 && (G.blase > 0 || G.kugel > 0)) { G.y = 0; G.vy = 0; }
    else { G.vy -= FALL * dt; G.y += G.vy * dt; if (G.y <= 0 && (!loch || G.blase > 0 || G.kugel > 0)) { if (G.y > -1.1) { G.y = 0; G.vy = 0; G.luft = 0; G.ev.push({ t: 'landung' }); if (G.willRutsch) { G.willRutsch = 0; G.rutsch = ROLL; G.stat.rutsch++; G.ev.push({ t: 'rutsch' }); } } } if (G.y < -1.1) { treffer(G, 'abgrund'); if (!G.ende) { G.y = .4; G.vy = SPRUNG * 1.05; } } }
  }
  if (G.rutsch > 0) G.rutsch -= dt; G.x += ((G.spur - 1) * SPUR - G.x) * Math.min(1, dt * 13);
  // Abzweigung verpasst?
  for (const e of G.ecken) { if (!e.ok && G.s > e.s - 60 && !e.gewarnt) { e.gewarnt = 1; G.ev.push({ t: 'eckwarn', d: e.d }); } if (!e.ok && G.s > e.s + 2.5) { e.ok = true; if (G.flug > 0 || G.kugel > 0 || G.blase > 0) { G.ev.push({ t: 'ecke', d: e.d }); } else treffer(G, 'wand'); } } if (G.ecken[0] && G.ecken[0].e < G.s - 30) G.ecken.shift();
  // Berührungen
  const hoehe = G.rutsch > 0 || G.kugel > 0 ? .85 : 1.65, mr = (G.magnet > 0 ? 5.5 + (G.werk.magnet || 0) * .5 : 0) + (G.flug > 0 ? 7 : 0), nah = 1.05 * (G.held.mag || 1);
  for (const d of G.dinge) {
    if (d.weg) continue; if (d.rollt) { d.x += d.rollt * dt; if (Math.abs(d.x) > SPUR + .3) { d.x = Math.sign(d.x) * (SPUR + .3); d.rollt *= -1; } }
    const ds = d.s - G.s; if (ds > 45) continue; const M = MASSE[d.typ];
    if (M) { if (G.flug > 0) continue; if (ds - M[1] < .3 && d.s + M[1] > alt - .3 && Math.abs(d.x - G.x) < M[0] + .12 && G.y < M[3] - .1 && G.y + hoehe > M[2]) { if (G.kugel > 0 || G.blase > 0) weg(G, d); else if (G.unverw <= 0) { treffer(G, d.typ); d.weg = 1; for (const q of G.dinge) if (MASSE[q.typ] && Math.abs(q.s - d.s) < 7) q.weg = 1; } } else if (!d.knapp && ds < -M[1] - .4 && ds > -M[1] - 2 && Math.abs(d.x - G.x) < M[0] + .3) { d.knapp = 1; G.punkte += 10; } continue; }
    if (d.typ === 'abgrund') continue;
    if (mr && d.typ === 'funke' && ds > -2 && ds < mr * 2.2 && Math.abs(d.x - G.x) < mr) { const k = Math.min(1, dt * 11); d.x += (G.x - d.x) * k; d.y += (G.y + .9 - d.y) * k; d.s -= Math.min(Math.max(0, ds), dt * 16); }
    if (d.s - G.s < nah && d.s > alt - 1 && Math.abs(d.x - G.x) < nah && d.y > G.y - .5 && d.y < G.y + hoehe + .6) { d.weg = 1; nimm(G, d); }
  }
  for (let i = G.dinge.length - 1; i >= 0; i--) if (G.dinge[i].weg || G.dinge[i].s < G.s - 14) G.dinge.splice(i, 1);
  if (!G.L.endlos && G.s >= G.L.ziel) { G.ende = G.sieg = true; G.punkte += 500 + G.herzen * 150; G.ev.push({ t: 'sieg' }); }
  P.vergiss(G.s - 40); bauen(G);
}
function nimm(G, d) {
  const m = G.doppel > 0 ? 2 : 1;
  if (d.typ === 'funke') { G.funken += m; G.serie++; G.serieT = 1.1; G.punkte += 10 * m + Math.min(20, G.serie >> 2); const v = G.kraft; G.kraft = Math.min(100, G.kraft + 1.55 * (G.held.lad || 1) * (1 + (G.werk.kraft || 0) * .12)); G.ev.push({ t: 'funke', s: d.s, x: d.x, y: d.y, n: G.serie }); if (v < 100 && G.kraft >= 100) G.ev.push({ t: 'voll' }); }
  else if (d.typ === 'stern') { G.sterne++; G.punkte += 500; G.ev.push({ t: 'stern', s: d.s, x: d.x, y: d.y, n: G.sterne }); }
  else { const w = G.werk; if (d.art === 'magnet') G.magnet = 8 + (w.magnet || 0) * 1.6; else if (d.art === 'doppel') G.doppel = 9 + (w.doppel || 0) * 1.8; else if (d.art === 'schild') G.schild = 1; else if (d.art === 'herz') { if (G.herzen < G.maxHerzen) G.herzen++; else G.funken += 10; } else G.kraft = 100; G.ev.push({ t: 'kapsel', art: d.art }); }
}
function treffer(G, wo) {
  if (G.schild || G.unverw > 0 || G.blase > 0 || G.flug > 0) { if (G.schild && G.unverw <= 0) { G.schild = 0; G.unverw = 1.4 + (G.werk.schild || 0) * .4; G.ev.push({ t: 'schildbruch' }); } return; }
  G.herzen--; G.treffer++; G.serie = 0; G.unverw = 1.9; G.v *= .55; G.jagd = 1; G.ev.push({ t: 'treffer', wo }); if (G.herzen <= 0) { G.ende = true; G.ev.push({ t: 'gefangen' }); }
}
export function ergebnis(G) { return { sieg: G.sieg, punkte: Math.floor(G.punkte), funken: G.funken, meter: Math.floor(G.s), sterne: G.sterne, treffer: G.treffer, wertung: G.sieg ? 1 + (G.sterne >= 3 ? 1 : 0) + (G.treffer === 0 ? 1 : 0) : 0, marken: [G.sieg, G.sterne >= 3, G.sieg && G.treffer === 0], stat: G.stat }; }
export const fortschritt = G => G.L.endlos ? 0 : Math.min(1, G.s / G.L.ziel);
/* ---------- Selbstläufer (Test und Vorführung) ---------- */
export function selbst(G) {
  const e = G.ecken.find(e => !e.ok && G.s > e.s - 12); if (e) seitlich(G, e.d); if (G.kraft >= 100 && G.bot !== 'sparsam') heldenkraft(G);
  const vor = G.v * .42, H = G.dinge.filter(d => MASSE[d.typ] && d.s + MASSE[d.typ][1] > G.s - .5), gef = (sp, a, b) => H.filter(d => d.s - MASSE[d.typ][1] < G.s + b && d.s + MASSE[d.typ][1] > G.s + a && Math.abs(d.x + (d.rollt || 0) * Math.max(0, d.s - G.s) / G.v - (sp - 1) * SPUR) < MASSE[d.typ][0] + .35), hart = d => d.typ === 'block' || d.typ === 'lang' || d.typ === 'roller';
  const kost = sp => gef(sp, 0, G.v * 1.15).reduce((a, d) => a + (hart(d) ? 50 : 4), 0) + Math.abs(sp - G.spur) * 2; let best = G.spur, bk = kost(G.spur); for (let i = 0; i < 3; i++) { if (Math.abs(i - G.spur) === 2 && gef(1, -1, 6).some(hart)) continue; const c = kost(i); if (c < bk) { bk = c; best = i; } } if (best !== G.spur && !gef(G.spur + Math.sign(best - G.spur), -1, 2.2).some(hart)) seitlich(G, Math.sign(best - G.spur));
  const n = gef(G.spur, 0, vor)[0]; if (n && G.y < .1) { if (n.typ === 'niedrig') springen(G); else if (n.typ === 'hoch' && G.rutsch < .2) rutschen(G); }
  for (let i = 1; i < 4; i++) if (G.P.loch(G.s + i) && G.y < .05) { springen(G); break; }
}
