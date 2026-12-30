// Funkrenner – Blitzlauf ohne Grafik: Selbstläufer durch alle Akte und Bosse, dazu Prüfung auf Selbstüberschneidung.  node tools/funkrenner/test-blitz.mjs
import * as K from '../../funkrenner/js/kern-blitz.js'; import { blitzLevel, bossLevel, HELDEN } from '../../funkrenner/js/inhalt.js';
let fehler = 0; const nur = process.argv[2];
for (let w = 0; w < 6; w++) for (let i = 0; i < 3; i++) {
  if (nur && nur !== w + '.' + i) continue; const G = K.neuerBlitz({ level: i < 2 ? blitzLevel(w, i) : bossLevel(w), held: HELDEN[(w * 2 + i) % 6] }), wo = {}; let n = 0, eng = 0, wos = '';
  if (i < 2) { const d = G.P.d; for (let a = 0; a < d.length; a += 5) for (let b = a + 90; b < d.length; b += 5) { if (Math.hypot(d[a][0] - d[b][0], d[a][2] - d[b][2]) < 11 && Math.abs(d[a][1] - d[b][1]) < 6) { eng++; if (wos.length < 60) wos += a + '/' + b + ' '; } } }
  while (!G.ende && n < 60 * 330) { K.schritt(G, 1 / 60, K.selbst(G)); n++; for (const e of G.ev) if (/treffer|sturz|ko|schildbruch|bossTreffer/.test(e.t)) { const k = e.t + (e.t === 'bossTreffer' ? '' : '@' + Math.round(G.s / 20) * 20); wo[k] = (wo[k] || 0) + 1; } G.ev.length = 0; if (!isFinite(G.s + G.x + G.y + G.v)) throw new Error('NaN'); }
  const r = K.ergebnis(G); if (!G.sieg || eng) fehler++; console.log(`${w}.${i} ${G.sieg ? 'ok' : '--'} ${r.meter} m ${r.zeit.toFixed(0)} s (Soll ${r.soll.toFixed(0)}) Rang ${r.rang} Funken ${r.funken} Bots ${r.bots} KO ${G.ko} Sturz ${G.stuerze} Treffer ${G.treffer} Loop ${G.stat.loop} Ziel ${G.stat.ziel}${eng ? ' KREUZT ' + eng + ' ' + wos : ''} ${JSON.stringify(wo).slice(0, 230)}`);
}
console.log('Fehler', fehler); process.exit(fehler ? 1 : 0);
