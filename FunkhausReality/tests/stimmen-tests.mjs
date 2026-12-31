/* Stimmen: jede Zeile hat eine Aufnahme, jede Figur eine Stimme passend zum Geschlecht. node FunkhausReality/tests/stimmen-tests.mjs */
import { readFileSync, statSync } from 'node:fs'; import { STIMMEN, stimmeVon, schluessel, rein, teile } from '../stimme.js'; import { CAST } from '../content.js'; import { FORMATS } from '../engine.js'; import { lauf } from '../../tools/funkhaus-stimmen/texte.mjs';
let f = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) f++; }, O = new URL('../assets/stimmen/', import.meta.url), I = {};
for (const v in STIMMEN) { I[v] = JSON.parse(readFileSync(new URL(v + '.json', O))); const n = statSync(new URL(v + '.bin', O)).size, L = Object.values(I[v]); ok(L.length > 10 && L.every(([a, l]) => l > 300 && a + l <= n), `${v}: ${L.length} Aufnahmen, ${(n / 1048576).toFixed(1)} MB`); }
ok(CAST.every(c => STIMMEN[stimmeVon(c.m)[0]] === c.g), 'jede Figur spricht mit einer Stimme ihres Geschlechts'); ok(new Set(CAST.map(c => stimmeVon(c.m).join())).size === CAST.length, 'keine zwei Figuren klingen gleich');
const fehlt = new Map(); let n = 0; const sieh = (g, t, nm, w) => { n++; const v = g === 'leute' ? ['f1', 'f2', 'f3', 'm1', 'm2', 'm3'] : [g], N = [...nm, 'PIEP'], voll = rein(t); for (const k of v) { const h = x => I[k][schluessel(x)]; if (h(voll)) continue; if (![false, true].some(z => teile(t, N, z).every(x => h(x[0])))) fehlt.set(t, k); } };
let zu = 0; const F = Object.keys(FORMATS); for (let i = 0; i < F.length; i++) if (await lauf(F[i], 50 + i, sieh, i % 2 ? [0] : [])) zu++;
ok(zu === F.length, `alle ${F.length} Ausgaben laufen bis zum Ende`); ok(!fehlt.size, `${n} gesprochene Zeilen, ohne Aufnahme: ${[...fehlt].slice(0, 12).map(x => x.join(' [') + ']').join(' | ') || 'keine'}`);
process.exit(f ? 1 : 0);
