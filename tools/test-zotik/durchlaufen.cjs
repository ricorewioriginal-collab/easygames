// Durchlaufen: sichtbare feste Wände/Felsen/Möbel (hohe, am Boden stehende Netze) – kann Zotik hineinlaufen? Gemeldet wird, wo die Kollision fehlt.
// Aufruf: node tools/test-zotik/durchlaufen.cjs [Welten]
//
// 1) Gelände-Sperren (pBlocked): vom freien Feld waagrecht Richtung Sperre, kein Treffer in 1,3 m = unsichtbar
// 2) Kreis-Kollider (COL) und Häuser: von außen auf den Rand zu, Abstand Rand → sichtbare Fläche
// Aufruf: node tools/test-zotik/waende.cjs [welten, z. B. 1,2,13]  · Ausgabe: Gruppen unsichtbarer Stellen je Welt
const { chromium, ARGS, open, skip } = require('./lib.cjs');
(async () => { const b = await chromium.launch({ args: ARGS }); const p = await open(b); const ws = (process.argv[2] || '1,2,3,4,5,6,7,8,9,10,11,13,21,22,23,24,25,26,27').split(',').map(Number); let total = 0;
  await p.evaluate(() => { const Z = __zotik; Z.startDbg(); const S = Z.S(); S.stage = 8; S.fl.naut = 1; S.fl.bridge = 1; S.lvl = 20; for (let k = 2; k <= 11; k++) S.cd[k] = { st: 7, fin: 1, bd: 1, arr: 1, e1: 1, e2: 1, k: 0, b: [0, 0, 0], ord: 0 }; });
  for (const n of ws) {
    await p.evaluate(n => { const Z = __zotik; if (Z.ch !== 1) Z.switchWorld(1); if (n !== 1) Z.switchWorld(n); }, n); await skip(p); await p.waitForTimeout(2500); await p.evaluate(() => { for (const e of __zotik.E) e.dead = true; __zotik.step(1 / 30, 450); });
    const r = await p.evaluate(n => { const Z = __zotik, T = Z.T, st = .5, key = (i, j) => i * 4000 + j, seen = new Set(), W = Z.WLD;
      const s0 = (W && W.spawn ? W.spawn : [0, 18]).map(v => Math.round(v / st)), q = [s0]; seen.add(key(s0[0], s0[1]));
      while (q.length) { const [i, j] = q.pop(); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, c = j + dj, k = key(a, c); if (seen.has(k) || Math.abs(a) > 300 || c > 200 || c < -520 || Z.pBlocked(a * st, c * st)) continue; seen.add(k); q.push([a, c]); } }
      // Sichtbare Dinge sammeln (keine Figuren, Partikel, Linien, fast unsichtbaren Flächen)
      const skipO = new Set(); for (const o of [Z.pl.root || Z.pl.g || Z.pl.o].filter(Boolean)) o.traverse(x => skipO.add(x)); for (const e of Z.E) if (e.g) e.g.traverse(x => skipO.add(x)); for (const c of Z.CMP || []) if (c.g) c.g.traverse(x => skipO.add(x));
      Z.scene.updateMatrixWorld(true);
      const objs = [], hw = new Set(Z.HOUSES.map(H => H.wm)); Z.scene.traverseVisible(o => { if (!(o.isMesh || o.isInstancedMesh) || o.isSprite || skipO.has(o)) return; const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m || (m.transparent && m.opacity < .25 && !hw.has(m))) return; objs.push(o); });
      for (const o of objs) { if (o.geometry) { o.geometry.computeBoundingSphere(); o.geometry.computeBoundingBox(); } if (o.isInstancedMesh) { o.boundingSphere = null; o.boundingBox = null; } }
      const sides = new Map(); for (const o of objs) for (const m of [].concat(o.material)) if (!sides.has(m)) { sides.set(m, m.side); m.side = T.DoubleSide; }
      const rc = new T.Raycaster(); rc.camera = Z.camera; const O = new T.Vector3(), D = new T.Vector3();
      // Kandidaten je Strahl über Hüllkugeln vorfiltern (sonst prüft jeder Strahl alle Dreiecke der großen Netze)
      const SP = objs.map(o => { if (o.isInstancedMesh || !o.geometry || !o.geometry.boundingSphere) return null; const c = o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld), sc = o.matrixWorld.getMaxScaleOnAxis(); return [c.x, c.y, c.z, o.geometry.boundingSphere.radius * sc]; });
      const cand = (x, y, z, far) => objs.filter((o, i) => { const s = SP[i]; if (!s) return true; const d = Math.hypot(s[0] - x, s[1] - y, s[2] - z); return d < s[3] + far + .2; });
      const hitUnused = (x, z, dx, dz, far) => { const g = Z.hgt(x, z), cs = cand(x, g + 1, z, far + 1); if (!cs.length) return false; for (const hh of [.45, 1.3]) { O.set(x, g + hh, z); D.set(dx, 0, dz).normalize(); rc.set(O, D); rc.far = far; if (rc.intersectObjects(cs, false).length) return true; } return false; };
      const dn = new T.Vector3(0, -1, 0), down = (x, z) => { const g = Z.hgt(x, z); O.set(x, g + 6, z); rc.set(O, dn); rc.far = 12; const h = rc.intersectObjects(cand(x, g + 2, z, 7), false); return h.length && h[0].point.y > g + .25; };
      // sichtbar: Wand/Hang (waagrechter Strahl trifft), Kante (Boden fällt ab), Wasser/Gegenstand von oben
      const vis = (x, z, dx, dz) => hit(x, z, dx, dz, 1.3) || Z.hgt(x + dx, z + dz) < Z.hgt(x, z) - .6 || down(x + dx * .75, z + dz * .75);
      const bad = [], near = (x, z) => seen.has(key(Math.round(x / st), Math.round(z / st)));
      for (const n2 of Z.NPC || []) if (n2.g) { /* Figuren ausschließen */ }
      const cands = [];
      for (let i = 0; i < objs.length; i++) { const o = objs[i]; if (o.isInstancedMesh || o.isSkinnedMesh || o.isPoints || o.isLine) continue; const m = Array.isArray(o.material) ? o.material[0] : o.material; if (m && (m.transparent || m.depthWrite === false)) continue; let bx; try { bx = new T.Box3().setFromObject(o); } catch (e) { continue; } if (!isFinite(bx.min.x)) continue;
        const w = bx.max.x - bx.min.x, d = bx.max.z - bx.min.z, h = bx.max.y - bx.min.y, g = Z.hgt((bx.min.x + bx.max.x) / 2, (bx.min.z + bx.max.z) / 2);
        if (h < 1.6 || w < .8 || d < .8 || w > 40 || d > 40 || bx.min.y > g + 1 || bx.max.y < g + 1.6) continue; cands.push([o, bx]); }
      const ML = []; let probes = 0; const hitAt = (o, ox, oy, oz, dx, dz, far) => { O.set(ox, oy, oz); D.set(dx, 0, dz); rc.set(O, D); rc.far = far; const r = rc.intersectObject(o, false); return r.length ? r[0] : null; };
      for (const [o, bx] of cands) { const m0 = .65, xs = [], zs = [];
        for (let x = bx.min.x; x <= bx.max.x; x += 1) { xs.push(x); } for (let z = bx.min.z; z <= bx.max.z; z += 1) zs.push(z);
        const pts = []; for (const x of xs) { pts.push([x, bx.min.z - m0, 0, 1], [x, bx.max.z + m0, 0, -1]); } for (const z of zs) { pts.push([bx.min.x - m0, z, 1, 0], [bx.max.x + m0, z, -1, 0]); }
        let mh = 0, mp = 0; for (const [x, z, dx, dz] of pts) { if (!near(x, z)) continue; const g = Z.hgt(x, z); probes++; mp++;
          const h = hitAt(o, x, g + 1.0, z, dx, dz, m0 + 1.2); if (!h) continue; if (h.point.y < g + .2) continue;
          // Trefferpunkt: 0,25 m hinter der Oberfläche darf nicht begehbar sein
          const px = h.point.x + dx * .1, pz = h.point.z + dz * .1; const oo = { x: px, z: pz, y: Z.hgt(px, pz) }; Z.pushOut(oo, .5); if (oo.x === px && oo.z === pz && !Z.pBlocked(px, pz)) { mh++; bad.push(['wand', h.point.x, h.point.z]); if (bad.length < 400) (window.__dbg = window.__dbg || new Set()).add([bx.min.x, bx.max.x, bx.min.y, bx.max.y, bx.min.z, bx.max.z].map(v => v.toFixed(1)).join(' ')); } } if (mh) { const mm = Array.isArray(o.material) ? o.material[0] : o.material; ML.push({ w: bx.max.x - bx.min.x, d: bx.max.z - bx.min.z, h: bx.max.y - bx.min.y, x: (bx.min.x + bx.max.x) / 2, z: (bx.min.z + bx.max.z) / 2, y0: bx.min.y, mh, mp, col: mm && mm.color ? mm.color.getHexString() : '', nm: o.name || (o.parent && o.parent.name) || '' }); } }
      for (const [m, sd] of sides) m.side = sd;
      const grp = []; for (const [t, x, z] of bad) { let g = grp.find(q => Math.hypot(q.x - x, q.z - z) < 5 + q.n * .3); if (!g) grp.push(g = { x, z, n: 0, x0: x, x1: x, z0: z, z1: z }); g.n++; g.x0 = Math.min(g.x0, x); g.x1 = Math.max(g.x1, x); g.z0 = Math.min(g.z0, z); g.z1 = Math.max(g.z1, z); }
      const dbg = [...(window.__dbg || [])].slice(0, 14); window.__dbg = null; return { ML, dbg, n, frei: seen.size, ziele: cands.length, proben: probes, durch: bad.length, grp: grp.sort((a, b) => b.n - a.n).slice(0, 12).map(g => 'durchlaufbar ×' + g.n + ' x' + g.x0.toFixed(0) + '..' + g.x1.toFixed(0) + ' z' + g.z0.toFixed(0) + '..' + g.z1.toFixed(0)) }; }, n);
    total += r.durch; console.log(`=== Welt ${n}: frei ${r.frei} · feste Netze ${r.ziele} · Proben ${r.proben} · durchlaufbar ${r.durch}`); for (const g of r.grp) console.log('   ' + g); if (process.env.MESH) for (const m of r.ML.sort((a, b) => b.mh - a.mh)) console.log(`   Teil ${m.w.toFixed(1)}×${m.d.toFixed(1)}×${m.h.toFixed(1)} bei ${m.x.toFixed(0)},${m.z.toFixed(0)} y0=${m.y0.toFixed(1)} Treffer ${m.mh}/${m.mp} #${m.col} ${m.nm}`); if (process.env.DBG) for (const d of r.dbg) console.log('   Netz xmin xmax ymin ymax zmin zmax: ' + d);
  }
  console.log('Fehler: ' + ([...new Set(p.errs)].join(' | ') || 'keine') + ' · Stellen gesamt ' + total); await b.close(); })().catch(e => { console.log('ABBRUCH', e.message.slice(0, 600)); process.exit(1); });
