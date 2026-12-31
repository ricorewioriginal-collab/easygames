// Weiche Übergänge: größter Sprung der Gliederwinkel von Bild zu Bild beim Wechsel Boden→Sprung, Hieb→Boden, Boden→Hieb
const { chromium, ARGS, open, intro } = require('./lib.cjs');
(async () => { const b = await chromium.launch({ args: ARGS }); const p = await open(b, { ctx: { viewport: { width: 960, height: 540 } } }); let fail = 0;
  const ok = (n, c, i) => { if (!c) fail++; console.log(`${c ? 'ok  ' : 'FEHL'} ${n}${i ? ' · ' + i : ''}`); };
  await p.evaluate(() => { const Z = __zotik; Z.startDbg(); const S = Z.S(); S.stage = 8; for (let n = 2; n <= 10; n++) S.cd[n] = { fin: 1 }; }); await intro(p); if (process.env.NOPB) await p.evaluate(() => { window.__noPB = true; });
  await p.evaluate(() => { const Z = __zotik; Z.switchWorld(2); Z.step(1 / 30, 5); for (const e of Z.E) if (!e.dead) { e.dead = true; e.m.root.visible = false; } Z.pl.iframes = 99; });
  const r = await p.evaluate(() => { const Z = __zotik, f = Z.fox, J = () => [f.arms[0], f.arms[1], f.legs[0], f.legs[1]].map(o => [o.rotation.x, o.rotation.y, o.rotation.z]).flat();
    let prev = J(), mx = { jump: 0, atk: 0, end: 0 }, ph = 'jump';
    const tick = k => { Z.step(1 / 60, 1); const c = J(); let d = 0; for (let i = 0; i < c.length; i++) d = Math.max(d, Math.abs(c[i] - prev[i])); mx[k] = Math.max(mx[k], d); prev = c; };
    for (let i = 0; i < 20; i++) tick('jump'); mx.jump = 0; Z.pl.vy = 9; Z.pl.air = true; for (let i = 0; i < 6; i++) tick('jump');
    for (let i = 0; i < 90; i++) Z.step(1 / 60, 1); prev = J(); Z.startAttack(); for (let i = 0; i < 6; i++) tick('atk');
    for (let i = 0; i < 70; i++) { if (Z.pl.atk < 0) break; Z.step(1 / 60, 1); } prev = J(); for (let i = 0; i < 8; i++) tick('end');
    return mx; });
  ok('Absprung ohne Pose-Sprung (< 0,45 rad je Bild)', r.jump < .45, JSON.stringify(r));
  console.log('Info: Einstieg Hieb max. ' + r.atk.toFixed(2) + ' rad/Bild (das Ausholen selbst ist schnell; ohne Verblenden: NOPB=1)');
  ok('Ausstieg aus dem Hieb ohne Sprung', r.end < .45, JSON.stringify(r));
  ok('keine Seitenfehler', p.errs.length === 0, p.errs.join(' | ')); await b.close(); process.exit(fail ? 1 : 0); })();
