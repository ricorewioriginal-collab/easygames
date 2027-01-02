/* AERU – Zuwachs: neue Gegner, Kisten und Pulverfässer nach RiCARDOs Bogen, an die fertigen Gebiete angehängt (Reihenfolge nie ändern, Spielstände zählen mit). */
import { LEVELS, REALMS, ORDER } from './welten.js';
const ART = { 1: ['lanzer', 'dornigel', 'schnapp'], 2: ['schnapp', 'dornigel', 'hornisse'], 3: ['eiskoloss', 'speier', 'lanzer'], 4: ['panzerhorn', 'hornisse', 'lanzer'], 5: ['glotzauge', 'glotzauge', 'glotzauge'], 6: ['schlacke', 'speier', 'panzerhorn'], 7: ['kutte', 'lanzer', 'kutte'] }, { sin, cos } = Math;
for (const R of REALMS) for (const id of ORDER[R.id] || []) {
  const L = LEVELS[id]; if (!L || L.kind !== 'hub' && L.kind !== 'level' || L.wald) continue; const start = Array.isArray(L.spawn) ? L.spawn[0] : '', N = Object.keys(L.nodes).filter(k => k !== start && k !== 'geheim' && !k.startsWith('k_') && L.nodes[k][3] >= 15), hub = L.kind === 'hub', n = hub ? 2 : 6; L.foes ||= []; L.breaks ||= [];
  for (let i = 0; i < n && N.length; i++) { const k = N[(i * 3 + 1) % N.length], r = L.nodes[k][3] * 0.62, a = 1.1 + i * 2.1, t = ART[R.id][i % 3]; L.foes.push([t, [k, sin(a) * r, cos(a) * r], t === 'schnapp' ? 0 : 5]); if (!L.tauch && i % 2 === 0) L.breaks.push(['fass', [k, sin(a + 0.22) * r, cos(a + 0.22) * r], 4]); }
  for (let i = 0; i < (hub ? 2 : 4) && N.length; i++) { const k = N[(i * 2) % N.length], r = L.nodes[k][3] * 0.7, a = 3.3 + i * 1.7; for (const q of [0, 0.075]) L.breaks.push(['kiste', [k, sin(a + q) * r, cos(a + q) * r], 5]); }
}
