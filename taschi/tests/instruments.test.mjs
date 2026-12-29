// Instrumente sauber gestimmt, Kompositionen vollständig, Schlagmuster gültig (ohne Audiogerät)
import test from 'node:test';
import assert from 'node:assert/strict';
import { INSTRUMENTS, DRUMS, mtof } from '../src/core/instruments.js';
import { TRACKS, KITS, SCALES, parse } from '../src/core/songs.js';
import { REGIONS } from '../src/data/regions.js';
const SR = 24000;
// stärkste Grundfrequenz in ±80 Cent um den Sollton (gefensterte Fourier-Summe)
function cents(d, f) {
  const n = Math.min(d.length, 18000), a = Math.min(2400, d.length - n); let best = 0, bc = 0;
  for (let c = -80; c <= 80; c += 4) { const w = 2 * Math.PI * f * 2 ** (c / 1200) / SR; let re = 0, im = 0; for (let i = 0; i < n; i++) { const v = d[a + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / n)); re += v * Math.cos(w * i); im += v * Math.sin(w * i); } const m = re * re + im * im; if (m > best) { best = m; bc = c; } }
  return bc;
}
test('alle Instrumente sind höchstens 14 Cent verstimmt', () => {
  for (const [k, I] of Object.entries(INSTRUMENTS)) for (const m of k.includes('bass') || k === 'cello' ? [36, 48] : [60, 76]) {
    const d = I.make(mtof(m)); assert.ok(d.every(Number.isFinite), k + ' liefert ungültige Werte');
    const c = cents(d, mtof(m)); assert.ok(Math.abs(c) <= 14, `${k} ${m}: ${c} Cent`);
  }
});
test('Schleifen schließen ohne Knacken', () => {
  for (const [k, I] of Object.entries(INSTRUMENTS)) if (I.loop) { const d = I.make(mtof(64)); let step = 0; for (let i = 1; i < d.length; i++) step = Math.max(step, Math.abs(d[i] - d[i - 1])); assert.ok(Math.abs(d[0] - d[d.length - 1]) <= step * 1.05, k); }
});
test('Schlagwerk und Muster gültig', () => {
  for (const [k, f] of Object.entries(DRUMS)) assert.ok(f().every(Number.isFinite), k);
  for (const [k, kit] of Object.entries(KITS)) for (const [d, p] of Object.entries(kit)) { assert.ok(DRUMS[d], k + ': ' + d); assert.match(p, /^[Xxo.]{16}$/, k + ': ' + d); }
});
test('jedes Gebiet hat eigenes Thema mit Reisefassung', () => {
  const seen = new Set();
  for (const r of REGIONS) { const t = TRACKS[r.music]; assert.ok(t && TRACKS[r.music + ':route'], r.name); assert.ok(!seen.has(t.A), 'doppelte Melodie ' + r.name); seen.add(t.A); }
  for (const [k, t] of Object.entries(TRACKS)) { assert.ok(SCALES[t.scale] && KITS[t.kit], k); for (const i of [...t.lead, t.comp[0], t.bass[0], t.pad, t.harm].filter(Boolean)) assert.ok(INSTRUMENTS[i], k + ': ' + i); for (const p of ['A', 'B']) { assert.equal(parse(t[p]).length, 4, k); assert.ok(t[p].split('|').every(b => b.trim().split(/\s+/).length === 8), k + p); } }
});
