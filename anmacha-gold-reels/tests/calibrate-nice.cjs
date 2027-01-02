#!/usr/bin/env node
// Kalibrierung der glatten Gewinnpläne: einmal simulieren, je Gewinnfaktor mitzählen, dann scale + wenige glatte Nachbarwerte (fix) wählen.
//   N=1000000 node anmacha-gold-reels/tests/calibrate-nice.cjs [ids]          zeigt Vorschlag
//   WRITE=1 N=1000000 node anmacha-gold-reels/tests/calibrate-nice.cjs [ids]  schreibt scale/fix in machines.js
'use strict';
const fs = require('fs'), path = require('path').join(__dirname, '..') + '/';
let src = fs.readFileSync(path + 'logic.js', 'utf8');
const rp = (a, b) => { if (!src.includes(a)) throw new Error('fehlt: ' + a); src = src.replace(a, b); };
rp("best = { line: li, sym: s, n, amt: p * u * mult * wm, wm };", "best = { line: li, sym: s, n, amt: p * u * mult * wm, wm, k: 'l' + s + '_' + n, c: u * mult * wm };");
rp("best = { line: li, sym: m.wild, n, amt: p * u * mult, wm: 1 };", "best = { line: li, sym: m.wild, n, amt: p * u * mult, wm: 1, k: 'l' + m.wild + '_' + n, c: u * mult };");
rp("if (best) { best.amt = Math.round(best.amt);", "if (best) { if (L.rec && best.amt > 0) L.rec(best.k, best.c); best.amt = Math.round(best.amt);");
rp("const amt = Math.round(p * u * mult * ways);", "const amt = Math.round(p * u * mult * ways); if (L.rec && amt > 0) L.rec('l' + s + '_' + n, u * mult * ways);");
rp("if (m.sx[n]) scAmt = Math.round(m.sx[n] * bet * mult);", "if (m.sx[n]) { scAmt = Math.round(m.sx[n] * bet * mult); if (L.rec) L.rec('s' + n, bet * mult); }");
rp("if (p) expand = {", "if (p && L.rec) L.rec('b' + special + '_' + reels.length, bet * mult); if (p) expand = {");
const M = { exports: {} }; new Function('module', 'exports', 'globalThis', src)(M, M.exports, {});
const L = M.exports, { MACHINES } = require(path + 'machines.js');
const N = +(process.env.N || 1000000), T = +(process.env.T || 0.955), only = process.argv.slice(2), BET = 10000;
for (const c of MACHINES.filter(c => !only.length || only.includes(c.id))) {
  L.setRandom(L.seeded(4242));
  const c0 = Object.assign({}, c); delete c0.fix; const m = L.compile(c0); let coef = {}; L.rec = (k, v) => { coef[k] = (coef[k] || 0) + v; };
  let paid = 0, hit = 0; for (let i = 0; i < N; i++) { const r = L.playRound(m, BET); paid += r.total; if (r.total) hit++; }
  L.rec = null;
  const base = {}; c.symbols.forEach((s, i) => { if (s.pay) for (const n in s.pay) { base['l' + i + '_' + n] = s.pay[n] / m.unit; base['b' + i + '_' + n] = s.pay[n]; } });
  if (c.scatter && c.scatter.pay) for (const n in c.scatter.pay) base['s' + n] = c.scatter.pay[n];
  const rtpAt = sc => { let v = 0; for (const k in coef) v += coef[k] * L.nice(base[k] * sc); return v; };
  const fixed = paid - rtpAt(m.scale);
  let best = null;
  for (let sc = m.scale * 0.6; sc < m.scale * 1.6; sc *= 1.0005) { const r = (fixed + rtpAt(sc)) / N / BET; if (!best || Math.abs(r - T) < Math.abs(best[1] - T)) best = [sc, r]; }
  const sc = best[0], vals = {}; for (const k in coef) if (k[0] !== 'b') vals[k] = L.nice(base[k] * sc);
  const bfix = Object.keys(coef).filter(k => k[0] === 'b').reduce((a, k) => a + coef[k] * L.nice(base[k] * sc), 0);
  const R = () => { let v = fixed + bfix; for (const k in vals) v += coef[k] * vals[k]; return v / N / BET; };
  const G = []; for (let e = -2; e <= 4; e++) for (const f of [1, 1.2, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7.5, 8]) G.push(+(f * Math.pow(10, e)).toFixed(4)); G.unshift(0.05); G.sort((a, b) => a - b);
  const ok = (k, v) => { // innerhalb eines Symbols: mehr gleiche Symbole zahlen mehr
    const mm = k.match(/^(l\d+|s)_?(\d+)$/); if (!mm) return true; const pre = mm[1], n = +mm[2];
    for (const k2 in vals) { const m2 = k2.match(/^(l\d+|s)_?(\d+)$/); if (!m2 || m2[1] !== pre || k2 === k) continue; const n2 = +m2[2]; if (n2 < n && vals[k2] >= v) return false; if (n2 > n && vals[k2] <= v) return false; }
    return true; };
  let r = R();
  for (let it = 0; it < 60 && Math.abs(r - T) > 0.0012; it++) {
    let mv = null;
    for (const k in vals) { const gi = G.indexOf(vals[k]); for (const d of [-1, 1]) { const v = G[gi + d]; if (v == null || !ok(k, v)) continue; const old = vals[k]; vals[k] = v; const r2 = R(); vals[k] = old; if (!mv || Math.abs(r2 - T) < Math.abs(mv[2] - T)) mv = [k, v, r2]; } }
    if (!mv || Math.abs(mv[2] - T) >= Math.abs(r - T)) break; vals[mv[0]] = mv[1]; r = mv[2];
  }
  const fix = {}; for (const k in vals) if (vals[k] !== L.nice(base[k] * sc)) { const mm = k.match(/^l(\d+)_(\d+)$/); fix[mm ? c.symbols[+mm[1]].id + ':' + mm[2] : '*:' + k.slice(1)] = vals[k]; }
  console.log(c.id.padEnd(14), 'alt', (paid / N / BET * 100).toFixed(1), '→ scale', sc.toFixed(5), (best[1] * 100).toFixed(2), '→ fix', (r * 100).toFixed(2), JSON.stringify(fix), 'hit', (hit / N * 100).toFixed(1));
  if (process.env.WRITE) {
    const mf = path + 'machines.js'; let t = fs.readFileSync(mf, 'utf8');
    const re = new RegExp("(\\{ id: '" + c.id + "', title: '[^']*', )scale: [0-9.]+, (fix: \\{[^}]*\\}, )?");
    if (!re.test(t)) throw new Error('scale nicht gefunden ' + c.id);
    const fs2 = Object.keys(fix).length ? 'fix: { ' + Object.entries(fix).map(([k, v]) => `'${k}': ${v}`).join(', ') + ' }, ' : '';
    t = t.replace(re, `$1scale: ${sc.toFixed(5)}, ${fs2}`); fs.writeFileSync(mf, t);
  }
}
