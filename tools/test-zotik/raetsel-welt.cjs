// Welträtsel am Altar (Kristalle, Drehsteine, Ventile): jeder Sockel zu Fuß erreichbar, falsche Schritte lösen nicht, mit der Aktionstaste lösbar, Hinweise am Altar
//   node tools/test-zotik/raetsel-welt.cjs [von] [bis]      Welten 1–11 (1 = Mondtor und Resonanzbrücke, 11 = sieben Siegel)
const { chromium, ARGS, open, flood, skip, intro } = require('./lib.cjs');
(async () => { const b = await chromium.launch({ args: ARGS }); const p = await open(b); const from = +process.argv[2] || 1, to = +process.argv[3] || 11, res = [], w = ms => p.waitForTimeout(ms);
  const ok = (name, pass, info) => { res.push(pass); console.log(`${pass ? 'ok  ' : 'FEHL'} ${name}${info ? ' · ' + info : ''}`); };
  await p.evaluate(() => { const Z = __zotik; Z.startDbg(); Z.S().stage = 5; Z.S().lvl = 30; }); await intro(p);
  /* Lösungsweg aus den Daten; Ventile per Breitensuche */
  const plan = key => p.evaluate(key => { const d = __zotik.PZD[key]; if (d.kind === 'sequence') return d.sol; if (d.kind === 'dials') return d.sol.flatMap((s, i) => Array((s - (d.init[i] || 0) + d.dial_states) % d.dial_states).fill(i));
    const s0 = d.init.slice(0, d.channels), seen = new Map([[s0.join(''), []]]), q = [s0]; while (q.length) { const v = q.shift(); d.valve_map.forEach((m, i) => { const x = v.slice(); for (const c of m) x[c] ^= 1; const k = x.join(''); if (!seen.has(k)) { seen.set(k, seen.get(v.join('')).concat(i)); q.push(x); } }); } return seen.get(d.sol.join('')); }, key);
  /* zum Sockel gehen (nur begehbare Punkte ab Marktplatz) und mit der Aktion bedienen */
  const use = (key, i) => p.evaluate(([key, i]) => { const Z = __zotik, a = Z.WPF[key].at[i], it = Z.INT.find(q => q.wp === i && q.x === a[0] && q.z === a[1]); let last = 'nicht zu Fuß erreichbar';
    for (const [dx, dz] of [[0, 1.4], [.4, 1.4], [-.4, 1.4], [0, 1.7], [0, -1.4], [.4, -1.4], [-.4, -1.4]]) { const c = window.__near(a[0] + dx, a[1] + dz + .9, .95) || window.__near(a[0] + dx, a[1] + dz, 1); if (!c || Math.hypot(c[0] - a[0] - dx, c[1] - a[1] - dz) > 1.1) continue;
      Z.pl.x = a[0] + dx; Z.pl.z = a[1] + dz; if (Z.pBlocked(Z.pl.x, Z.pl.z)) continue; Z.pl.y = Z.hgt(Z.pl.x, Z.pl.z); Z.pl.vx = Z.pl.vz = 0; Z.pl.air = false; Z.pl.iframes = 99; Z.step(1 / 30, 4);
      const pr = document.getElementById('prompt').textContent; if (!pr.includes(it.pr) || !pr.includes(it.name)) { last = 'Anzeige: ' + pr; continue; } Z.interact(); Z.step(1 / 30, 2); return ''; } return last; }, [key, i]);
  const solve = async (name, key) => { const L = await plan(key), f = await p.evaluate(key => { const f = __zotik.WPF[key]; return f && f.g.parent ? { n: f.at.length, bad: f.bad } : null; }, key); if (!f) return ok(name, false, 'keine Sockel');
    let err = ''; for (let i = 0; i < f.n && !err; i++) { const kind = await p.evaluate(k => __zotik.PZD[k].kind, key); if (kind === 'sequence') { if (i === L[0]) continue; err = await use(key, i); if (await p.evaluate(k => !!__zotik.S().pz[k], key)) err = 'falsche Reihenfolge löst'; } else { const n = kind === 'valves' ? 2 : 4; for (let k = 0; k < n && !err; k++) { err = await use(key, i); if (await p.evaluate(k => !!__zotik.S().pz[k], key)) err = 'zu früh gelöst'; } } if (err) err = `Sockel ${i + 1}: ${err}`; }
    for (const i of L) if (!err) { err = await use(key, i); if (err) err = `Sockel ${i + 1}: ${err}`; }
    const done = await p.evaluate(k => !!__zotik.S().pz[k], key); await w(1100); await skip(p); ok(name, !err && done, err || `${key}, ${f.n} Sockel, ${L.length} Schritte${f.bad ? ', Platz eng' : ''}`); };
  for (let n = from; n <= to; n++) {
    await p.evaluate(n => { const Z = __zotik, S = Z.S(); if (n > 1) { S.stage = 8; for (let k = 2; k < n; k++) S.cd[k] = { st: 7, fin: 1, bd: 1, arr: 1, e1: 1, e2: 1, k: 0, b: [0, 0, 0], ord: 0 }; if (n < 11) S.cd[n] = { st: 3, e1: 1, arr: 1, k: 99, m: 1, b: [1, 1, 1], ord: 0 }; else S.end = { s: [4, 4, 4, 4, 4, 4, 4], ess: 0 }; Z.switchWorld(n); } for (const e of Z.E) e.dead = true; }, n);
    await w(1500); for (let i = 0; i < 6; i++) { await skip(p); await w(120); } await flood(p);
    if (n === 1) { await solve('Lunaris: Mondtor', 'LUN_MOONGATE'); await solve('Lunaris: Resonanzbrücke', 'LUN_RESONANCE_BRIDGE'); continue; }
    if (n === 11) { for (let i = 1; i <= 7; i++) { await p.evaluate(i => __zotik.INT.filter(q => q.pr === 'Siegel prüfen')[i - 1].talk(), i); await skip(p); await flood(p); await solve(`Siegel ${i}`, 'END_D' + i); } continue; }
    const key = await p.evaluate(() => { const Z = __zotik, it = Z.INT.find(i => i.pr === 'Rätsel lösen'), k = Object.keys(Z.PZD).find(k => Z.PZD[k].name === it.name); it.talk(); return k; }); for (let i = 0; i < 8; i++) { await skip(p); await w(100); }
    await solve(`Welt ${n}`, key); ok(`Welt ${n}: danach geht es weiter`, await p.evaluate(n => __zotik.S().cd[n].st === 4, n)); }
  ok('keine Fehler', !p.errs.length, [...new Set(p.errs)].join(' | ')); console.log(`${res.filter(Boolean).length}/${res.length} bestanden`); await b.close(); })().catch(e => { console.log('ABBRUCH', e.message.slice(0, 400)); process.exit(1); });
