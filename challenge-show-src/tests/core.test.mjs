// Komplette Shows nur mit Computern bis zum Sieger (alle Längen, Stärken, Finals); Aufruf: node tests/core.test.mjs [Shows je Kombination] [leicht|normal|schwer]
import * as C from '../src/core.js';
const reps = +process.argv[2] || 3, T = {}; let ok = 0, bad = 0;
for (const diff of process.argv[3] ? [process.argv[3]] : ['leicht', 'normal', 'schwer']) for (const n of [6, 12, 16, 24]) for (const len of ['kurz', 'normal', 'gross', 'marathon']) for (let s = 1; s <= reps; s++) {
  const S = C.newShow([], { n, diff, len, seed: s * 977 + n * 13 + len.length, fin: C.FINALS[s % 3] }), log = []; let fail = '';
  while (!S.done && log.length < 20) {
    const r = C.nextRound(S); if (!r) break; const b = C.alive(S).length; let t = 0; while (!C.step(S, 1 / 60, {}) && t < 240) { t += 1 / 60; if (S.cons.some(c => !Number.isFinite(c.x + c.y + c.z))) { fail = 'NaN ' + r; break; } S.ev.length = 0; }
    const a = C.alive(S).length; log.push(`${r}:${b}→${a}/${S.goal}(${t.toFixed(0)}s)`); if (t >= 240) fail = 'HÄNGT ' + r; if (fail) break;
    const q = T[r + (S.goal === 1 ? '*' : '')] || (T[r + (S.goal === 1 ? '*' : '')] = { n: 0, t: 0, max: 0, d: 0 }); q.n++; q.t += t; q.max = Math.max(q.max, t); q.d += a - S.goal;
  }
  const places = S.cons.map(c => c.place).sort((x, y) => x - y); if (!fail && !(S.done && S.winner)) fail = 'kein Sieger'; if (!fail && places.some((p, i) => p !== i + 1)) fail = 'Plätze ' + places;
  fail ? (bad++, console.log('FEHLER', fail, diff, n, len, s, log.join(' '))) : ok++;
}
for (const k in T) { const q = T[k]; console.log(k.padEnd(10), 'Ø', (q.t / q.n).toFixed(0) + 's', 'max', q.max.toFixed(0) + 's', 'Abweichung Ziel', (q.d / q.n).toFixed(1)); }
console.log('ok', ok, 'fehler', bad); process.exit(bad ? 1 : 0);
