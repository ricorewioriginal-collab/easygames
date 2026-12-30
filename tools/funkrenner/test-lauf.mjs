// Funkrenner – Abenteuerlauf ohne Grafik: Selbstläufer durch alle Level.  node tools/funkrenner/test-lauf.mjs
import * as K from '../../funkrenner/js/kern-lauf.js'; import { laufLevel, endlos, HELDEN } from '../../funkrenner/js/inhalt.js';
let fehler = 0; const aus = [];
for (let w = 0; w < 6; w++) for (let i = 0; i < 5; i++) {
  const G = K.neuerLauf({ level: i < 4 ? laufLevel(w, i) : endlos(w, 77 + w), held: HELDEN[(w + i) % 6] }), wo = {}; G.bot = 'sparsam'; let n = 0;
  while (!G.ende && n < 60 * 400) { K.selbst(G); K.schritt(G, 1 / 60); n++; for (const e of G.ev) if (e.t === 'treffer') wo[e.wo] = (wo[e.wo] || 0) + 1; G.ev.length = 0; if (!isFinite(G.s + G.x + G.y)) throw new Error('NaN'); if (i < 4) G.herzen = 3; }
  if (i < 4 && !G.sieg) fehler++; if (i < 4 && G.treffer > 6) fehler++; const r = K.ergebnis(G); aus.push(`${w}.${i} ${r.sieg ? 'ok' : '--'} ${r.meter} m ${(n / 60).toFixed(0)} s v${G.v.toFixed(1)} Funken ${r.funken}/${G.da} Sterne ${r.sterne} Treffer ${r.treffer} ${JSON.stringify(wo)}`);
}
console.log(aus.join('\n')); console.log('Fehler', fehler); process.exit(fehler ? 1 : 0);
