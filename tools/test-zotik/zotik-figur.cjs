// Zotik als animiertes Modell (models/zf/zotik.glb, zfig.js): geladen, altes Gerüst unsichtbar, Schwert/Schal am Modell, Haltungen aus dem Gerüst, Laufanimation
//   node tools/test-zotik/zotik-figur.cjs
const { chromium, ARGS, open, intro } = require('./lib.cjs');
(async () => { const b = await chromium.launch({ args: ARGS }); const p = await open(b, {}); const res = [];
  const ok = (name, pass, info) => { res.push(pass); console.log(`${pass ? 'ok  ' : 'FEHL'} ${name}${info ? ' · ' + info : ''}`); };
  await p.evaluate(() => { __zotik.startDbg(); }); await intro(p);
  await p.waitForFunction(() => !!__zotik.fox.zf, null, { timeout: 60000 }).catch(() => { });
  const a = await p.evaluate(() => { const Z = __zotik, f = Z.fox, zf = f.zf; if (!zf) return null; for (let i = 0; i < 10; i++) Z.step(1 / 30, 1);
    let tris = 0; zf.zg.traverse(o => { if (o.isMesh && o.isSkinnedMesh) tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; });
    const bb = new zf.zg.position.constructor(); zf.bones.Head.getWorldPosition(bb);
    return { hidden: zf.hide.length > 5 && zf.hide.every(o => !o.visible), sword: f.handSword.parent === zf.bones.LeftHand, back: f.backSword.parent === zf.bones.Spine2, scarf: f.scarf.visible && f.scarf.parent === f.body,
      tris: Math.round(tris), clips: Object.keys(zf.act).join(','), headY: +(bb.y - f.root.position.y).toFixed(2) }; });
  ok('Modell geladen, Fuchs-Gerüst unsichtbar, Schwerter und Schal am Modell', a && a.hidden && a.sword && a.back && a.scarf, JSON.stringify(a));
  ok('Kopf in Gerüsthöhe, Animationen Idle/Walk/Run da', a && a.headY > .9 && a.headY < 1.6 && /Idle/.test(a.clips) && /Walk/.test(a.clips) && /Run/.test(a.clips));
  ok('unter 30 000 Dreiecken (Handy)', a && a.tris < 30000, a && a.tris);
  const at = await p.evaluate(() => { const Z = __zotik, f = Z.fox, zf = f.zf, q0 = zf.bones.LeftArm.quaternion.clone(); Z.pl.iframes = 99; Z.startAttack(); let w = 0, d = 0;
    for (let i = 0; i < 12; i++) { Z.step(1 / 60, 1); Z.zfTick(1 / 60); w = Math.max(w, zf.w); d = Math.max(d, zf.bones.LeftArm.quaternion.angleTo(q0)); } return { w: +w.toFixed(2), d: +d.toFixed(2), sw: f.handSword.visible }; });
  ok('Angriff: Arm folgt der Schwerthaltung des Gerüsts', at.w > .5 && at.d > .2, JSON.stringify(at));
  const fur = await p.evaluate(() => { const Z = __zotik, f = Z.fox, c0 = f.mats.O.color.getHex(); f.mats.O.color.setHex(0xf5a860); Z.zfTick(1 / 60); const v = f.zf.fur.value.toArray(); f.mats.O.color.setHex(c0); Z.zfTick(1 / 60); return { apr: v.map(x => +x.toFixed(2)), std: f.zf.fur.value.toArray().map(x => +x.toFixed(2)) }; });
  ok('Fellton aus dem Editor färbt das Modell', fur.apr[2] > 2 && Math.abs(fur.std[0] - 1) < .05 && Math.abs(fur.std[2] - 1) < .05, JSON.stringify(fur));
  ok('keine Fehler', !p.errs.length, p.errs.join(' | '));
  console.log(`${res.filter(Boolean).length}/${res.length} bestanden`); await b.close(); process.exit(res.every(Boolean) ? 0 : 1); })();
