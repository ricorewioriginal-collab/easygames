/* Grundriss-Tests: jeder Platz erreichbar? node FunkhausReality/tests/plan-tests.js */
import { SPOTS, path, blocked, spot } from '../plan.js';
let f = 0; const ok = (c, m) => { if (!c) { f++; console.log('✗ ' + m); } };
for (const s of SPOTS) { ok(!blocked(s.fx, s.fz, false, 0.2), s.id + ': Zugang frei'); ok(path(1, 4, s.fx, s.fz, false), s.id + ' erreichbar'); const st = s.bau ? [13.4, 3] : [1, 4]; ok(path(st[0], st[1], s.fx, s.fz, true), s.id + ' im eigenen Bereich erreichbar'); if (s.bau) ok(!path(1, 4, s.fx, s.fz, true), s.id + ' hinter dem Zaun'); }
const t = performance.now(); for (let i = 0; i < 50; i++) path(-15, 17, 16, -8); console.log('Weg quer durchs Haus: ' + ((performance.now() - t) / 50).toFixed(1) + ' ms'); console.log(f ? f + ' Fehler' : `Alle ${SPOTS.length} Plätze erreichbar`); process.exit(f ? 1 : 0);
