/* Prüfung der Innenräume: jeden Raum des Gebiets betreten, Wege fluten, alles benutzen, Rätsel lösen, Truhen öffnen, hinausgehen. */
window.innenBot = async () => {
  const G = AERU, aus = [], lauf = (n = 20) => { for (let i = 0; i < n; i++) { if (G.ui.dlg) { G.ui.next(); G.ui.next(); } G.H.inv = 1; G.frame(0.04); } }, zu = () => { for (let i = 0; i < 40 && (G.ui.dlg || G.mode === 'menu'); i++) { if (G.ui.dlg) { G.ui.next(); G.ui.next(); } else G.resume(); } };
  const flut = R => { const W = G.W, S = new Set(), st = R.o.art === 'gasthaus' ? 0.2 : 0.4, f = 0.4 / st, k = (x, z, y) => Math.round(x / st) + ',' + Math.round(z / st) + ',' + Math.round(y / 1.3), a = [2000 + R.sp.x, 2000 + R.sp.z, W.ground(2000 + R.sp.x, 2000 + R.sp.z, 2)], Q = [a]; S.add(k(...a)); for (let i = 0; i < Q.length && i < 30000 * f; i++) { const [x, z, y] = Q[i]; for (const [dx, dz] of [[st, 0], [-st, 0], [0, st], [0, -st]]) { const u = x + dx, v = z + dz; if (W.blocked(u, v, y, 0.35)) continue; const h = W.ground(u, v, y + 0.1), q = k(u, v, h); if (S.has(q)) continue; S.add(q); Q.push([u, v, h]); } } return b => Q.some(p => Math.hypot(p[0] - b.p.x, p[1] - b.p.z) < b.r - 0.1 && Math.abs(p[2] - (b.y || 0)) < 1.5); };
  const hin = b => { G.H.place(b.p.x, b.y || 0, b.p.z, 0); };
  for (const t of G.innen.T) {
    const o = { n: t.n, art: t.art, f: [] }, nein = s => o.f.push(s); aus.push(o);
    try {
      await G.innen.betreten(t); const R = G.innen.R; if (!R) { nein('nicht betreten'); continue; } lauf(5); let da = flut(R);
      const soll = a => !a.an || a.an(); for (const a of R.acts) if (soll(a) && !/Sternenring|Große/.test(a.n) && !R.rz.length && !da(a)) nein('unerreichbar: ' + a.n);
      for (const z of R.rz) { for (const a of z.acts) if (soll(a) && !da(a)) nein(`${z.name}: unerreichbar ${a.n}`); const vor = z.los; z.tafel(); zu(); z.loese(); lauf(40); if (vor || !z.los) nein(`${z.name}: ${vor ? 'schon gelöst' : 'Lösung stimmt nicht'}`); da = flut(R); if (t.art === 'dungeon' && z.key === '-r1') { const n = R.acts.find(a => a.n === 'Wächtertruhe').p; G.H.place(2000 + (n.x - 2000) * 0.4, 0, n.z + 3, 0); lauf(8); if (R.F.length < 3) nein('keine Wächter: ' + R.F.length); for (const b of R.bom) b.zuend(); lauf(20); for (const e of R.F) if (!e.dead) G.E.kill(e, 'flame', 1); lauf(40); da = flut(R); } }
      if (R.ger) { for (const b of R.bom) b.zuend(); lauf(20); if (R.ger.some(g => !g.weg)) nein('Geröll bleibt'); da = flut(R); }
      for (const a of R.acts) if (soll(a) && !da(a)) nein('am Ende unerreichbar: ' + a.n);
      for (const a of R.acts.slice()) { if (/Hinaus|draußen/.test(a.v) || !soll(a) || R.rz.some(z => z.acts.includes(a))) continue; hin(a); a.fn(); lauf(4); zu(); }
      if ((R.tr || []).some(q => !q.auf)) nein('Truhe zu'); if (t.art === 'haus' || t.art === 'stube') { const m = R.acts.find(a => a.v === 'Reden'), such = () => { for (const a of R.acts) if (a.v === 'Nachsehen') { a.fn(); lauf(2); } }; m.fn(); lauf(30); zu(); such(); m.fn(); lauf(40); zu(); if (!R.hat('-ok')) nein('Fundsache nicht abgegeben'); }
      if ((t.art === 'hoehle' || t.art === 'dungeon') && !R.hat('-s')) nein('Schatz fehlt'); lauf(3); zu(); await new Promise(f => setTimeout(f, 950)); await G.innen.verlassen(); lauf(4); if (G.innen.drin || G.W !== G.E.W || G.W.m || G.mode !== 'play') nein('nicht sauber draußen ' + G.mode);
      // zweiter Besuch: alles bleibt erledigt
      if (t.art === 'hoehle' || t.art === 'dungeon') { await G.innen.betreten(t); const Q = G.innen.R; lauf(4); if (Q.rz.some(z => !z.los) || Q.tr.some(q => !q.auf)) nein('zweiter Besuch: nicht gemerkt'); const d2 = flut(Q); if (!Q.acts.filter(a => a.n === 'Sternenring').every(d2)) nein('Ring unerreichbar'); await G.innen.verlassen(); }
    } catch (e) { nein(e.stack.slice(0, 260)); G.innen.weg = 0; G.innen.raus(); G.mode = 'play'; }
  }
  if (G.innen.baum) { const b = G.innen.baum.p; G.H.place(b.x + 1.2, G.W.ground(b.x + 1.2, b.z, b.y + 1), b.z, 0); lauf(2); if (G.spr?.v !== 'Schütteln') aus.push({ n: 'Juwelenbaum', f: ['nicht ansprechbar: ' + (G.spr?.v || '')] }); } else aus.push({ n: 'Juwelenbaum', f: ['fehlt'] });
  return { L: aus, hoehle: G.innen.T.some(t => t.art === 'hoehle' || t.art === 'dungeon'), fehl: G.innen.T.length };
};
