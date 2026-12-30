// Gefährten (Mira, Lyra, Nia, Rovan, Professorium) nach Master Sheet (models/vf, vfig.js): geladen, altes Gerüst und alte Waffen unsichtbar, neue Waffe in der Hand, Bewegungen übertragen
//   node tools/test-zotik/gefaehrten-anime.cjs
const { chromium, ARGS, open, intro } = require('./lib.cjs');
(async () => { const b = await chromium.launch({ args: ARGS }); const p = await open(b, {}); const res = [];
  const ok = (name, pass, info) => { res.push(pass); console.log(`${pass ? 'ok  ' : 'FEHL'} ${name}${info ? ' · ' + info : ''}`); };
  await p.evaluate(() => { __zotik.startDbg(); }); await intro(p);
  await p.evaluate(() => { const Z = __zotik, sc = Z.fox.root.parent; window.__vf = ['mira', 'lyra', 'nia', 'rovan', 'prof'].map((id, i) => { const c = Z.kkCast(id); sc.add(c.root); c.root.position.set(Z.pl.x + i, Z.pl.y, Z.pl.z + 2); return c.kk; }); });
  for (let i = 0; i < 40 && !(await p.evaluate(() => window.__vf.every(P => P.vfV))); i++) { await p.evaluate(() => __zotik.KK.update(1 / 30, null)); await p.waitForTimeout(250); }
  const a = await p.evaluate(() => window.__vf.map(P => { const V = P.vfV; if (!V) return { id: P.id, fail: 1 }; let tris = 0; V.m.traverse(o => { if (o.isMesh) tris += o.geometry.index.count / 3; });
    const M = V.m.getObjectByProperty('isSkinnedMesh', true), g = M.geometry, wi = M.skeleton.bones.findIndex(b => /right.*wrist/i.test(b.name)), h = M.skeleton.bones[wi]; let wp = 0;
    { const inv = M.skeleton.boneInverses[wi], v = h.position.clone(), S = g.attributes.skinIndex, G = g.attributes.skinWeight, Q = g.attributes.position; for (let i = 0; i < Q.count; i++) if (S.getX(i) === wi && G.getX(i) > .99) { v.fromBufferAttribute(Q, i).applyMatrix4(M.bindMatrix).applyMatrix4(inv); wp = Math.max(wp, v.length()); } }
    return { id: P.id, hidden: V.hide.length > 2 && V.hide.every(o => !o.visible) && V.keep.every(o => !o.visible), wp: +wp.toFixed(2), tris: Math.round(tris) }; }));
  ok('alle fünf Gefährten tragen das neue Modell, altes Gerüst unsichtbar', a.every(x => !x.fail && x.hidden), JSON.stringify(a));
  ok('Waffe hängt an der rechten Hand des neuen Modells (reicht weiter als 0,5 m)', a.every(x => x.wp > .5));
  ok('je Modell unter 30 000 Dreiecken (Handy)', a.every(x => x.tris < 30000));
  const mv = await p.evaluate(() => { const K = __zotik.KK, P = window.__vf[0], V = P.vfV, arm = V.db.rightarm, leg = V.db.leftknee, q0 = arm.quaternion.clone(), l0 = leg.quaternion.clone(); K.play(P, 'Running_A'); let da = 0, dl = 0;
    for (let i = 0; i < 30; i++) { K.update(1 / 30, null); da = Math.max(da, arm.quaternion.angleTo(q0)); dl = Math.max(dl, leg.quaternion.angleTo(l0)); } return { da: +da.toFixed(2), dl: +dl.toFixed(2) }; });
  ok('Laufen: Arme und Beine des neuen Modells bewegen sich mit', mv.da > .15 && mv.dl > .15, JSON.stringify(mv));
  ok('keine Fehler', !p.errs.length, p.errs.join(' | '));
  console.log(`${res.filter(Boolean).length}/${res.length} bestanden`); await b.close(); process.exit(res.every(Boolean) ? 0 : 1); })();
