// Bildfolge: Ausholen, Treffer, Hochschleudern, Wandaufprall, Boss-Auftritt (/tmp/zotik-test/wf-*.jpg)
const { chromium, ARGS, open, intro, shot } = require('./lib.cjs');
(async () => { const b = await chromium.launch({ args: ARGS }); const p = await open(b, { render: true, ctx: { viewport: { width: 960, height: 540 } } });
  await p.evaluate(() => { const Z = __zotik; Z.startDbg(); const S = Z.S(); S.stage = 8; for (let n = 2; n <= 10; n++) S.cd[n] = { fin: 1 }; }); await intro(p);
  await p.evaluate(() => { const Z = __zotik; Z.switchWorld(2); Z.step(1 / 30, 5); for (const e of Z.E) if (!e.dead) { e.dead = true; e.m.root.visible = false; } Z.pl.iframes = 99; window.__e = Z.spawnEnemy('rift', Z.pl.x + Math.sin(Z.pl.face) * 2.6, Z.pl.z + Math.cos(Z.pl.face) * 2.6); Z.step(1 / 60, 20); });
  const frz = async (n) => { await p.evaluate(() => { __zotik.noRender = false; }); await shot(p, n); await p.evaluate(() => { __zotik.noRender = true; }); };
  const fr = (ms) => p.evaluate(ms => { const Z = __zotik; Z.step(1 / 60, ms); }, ms);
  await p.evaluate(() => { const Z = __zotik, e = window.__e; Z.pl.face = Math.atan2(e.x - Z.pl.x, e.z - Z.pl.z); Z.startAttack(); }); await fr(4); await frz('wf-1-ausholen');
  await fr(6); await p.evaluate(() => { const Z = __zotik, e = window.__e; Z.hurtE(e, 5, Math.sin(Z.pl.face), Math.cos(Z.pl.face), true); }); await fr(2); await frz('wf-2-treffer');
  await p.evaluate(() => { const Z = __zotik, e = window.__e; Z.launchE(e, 8.5); }); await fr(25); await frz('wf-3-hochschleudern');
  await fr(200);
  const w = await p.evaluate(() => { const Z = __zotik, e = window.__e; let f = null; for (let r = 3; r < 40 && !f; r += 1) for (let a = 0; a < 48 && !f; a++) { const an = a / 48 * 6.283, x = Z.pl.x + Math.sin(an) * r, z = Z.pl.z + Math.cos(an) * r, dx = Math.sin(an + 3.1416), dz = Math.cos(an + 3.1416); if (!Z.blocked(x, z) && Z.blocked(x - dx * .7, z - dz * .7) && !Z.blocked(x + dx * .8, z + dz * .8)) f = { x, z, dx: -dx, dz: -dz, an }; }
    if (!f) return null; e.x = f.x; e.z = f.z; e.kx = f.dx * 11; e.kz = f.dz * 11; e.ay = 0; e.st = 'chase'; Z.pl.x = f.x - f.dx * 5; Z.pl.z = f.z - f.dz * 5; Z.pl.face = Math.atan2(f.dx, f.dz); Z.pl.iframes = 99; window.__hp0 = e.hp; window.__f = f; return f; });
  console.log('Wand gefunden', JSON.stringify(w)); await fr(12);
  console.log('Aufprall', await p.evaluate(() => { const e = window.__e; return JSON.stringify({ hp0: window.__hp0, hp: e.hp, wbT: e.wbT, st: e.st, rueck: Math.hypot(e.kx, e.kz) }); }));
  await frz('wf-4-aufprall');
  await p.evaluate(() => { const Z = __zotik; for (const e of Z.E) if (!e.dead) { e.dead = true; e.m.root.visible = false; } Z.switchWorld(2); Z.step(1 / 30, 5); Z.pl.iframes = 99; let q = [Z.pl.x + 3, Z.pl.z + 11]; for (let r = 9; r < 20; r++) for (let a = 0; a < 36; a++) { const x = Z.pl.x + Math.sin(a / 36 * 6.283) * r, z = Z.pl.z + Math.cos(a / 36 * 6.283) * r; if (Math.abs(Z.hgt(x, z) - Z.pl.y) < .3 && Math.abs(Z.hgt(x * .5 + Z.pl.x * .5, z * .5 + Z.pl.z * .5) - Z.pl.y) < .4 && !Z.blocked(x, z)) { q = [x, z]; r = 99; break; } } const e = Z.spawnEnemy('boss', q[0], q[1]); e.wake = [e.x, e.z]; window.__b = e; Z.step(1 / 60, 2); });
  await fr(25); await frz('wf-5-boss');
  console.log('Boss', await p.evaluate(() => { const Z = __zotik, b = window.__b; return JSON.stringify({ bx: b.x, bz: b.z, y: b.m.root.position.y, vis: b.m.root.visible, px: Z.pl.x, pz: Z.pl.z, cam: Z.camera.position.toArray().map(v => +v.toFixed(1)), awake: b.awake, kino: document.body.classList.contains('kino') }); }));
  await fr(60); await frz('wf-6-boss-spaeter');
  console.log(p.errs.join('|') || 'ok'); await b.close(); })();
