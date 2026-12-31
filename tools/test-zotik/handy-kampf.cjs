// Handy: Angriffstaste greift bei Gegner in der Nähe an (statt NPC anzusprechen), Aktionstaste spricht; Screenshots Hoch/Quer
//   node tools/test-zotik/handy-kampf.cjs [bild-ordner]
const { chromium, ARGS, open, intro } = require('./lib.cjs');
const OUT = process.argv[2];
(async () => { const b = await chromium.launch({ args: ARGS }); let fail = 0; const ok = (n, c, i) => { if (!c) fail++; console.log(`${c ? 'ok  ' : 'FEHL'} ${n}${i ? ' · ' + i : ''}`); };
  for (const [nm, vw, vh] of [['hoch', 412, 915], ['quer', 915, 412]]) {
    const p = await open(b, { render: !!OUT, ctx: { viewport: { width: vw, height: vh }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } });
    await p.evaluate(() => { const Z = __zotik; Z.startDbg(); }); await intro(p);
    await p.evaluate(() => { const Z = __zotik; for (const e of Z.E) if (!e.dead) { e.dead = true; e.m.root.visible = false; } const m = Z.NPC[0]; Z.pl.x = m.x + 1.4; Z.pl.z = m.z + .4; Z.pl.y = Z.hgt(Z.pl.x, Z.pl.z); window.__npc = m; });
    await p.waitForTimeout(500);
    const tap = async s => { const r = await p.evaluate(s => { const q = document.querySelector(s).getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; }, s); await p.touchscreen.tap(r[0], r[1]); await p.waitForTimeout(250); };
    // ohne Gegner: Angriffstaste spricht den NPC an
    const near = await p.evaluate(() => !!__zotik.nearI); await tap('#bAtk'); const d1 = await p.evaluate(() => !document.getElementById('dlg').hidden); ok(nm + ': ohne Gegner spricht Angriff', near && d1);
    for (let i = 0; i < 40 && await p.evaluate(() => !document.getElementById('dlg').hidden); i++) await p.evaluate(() => document.getElementById('dlg').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, isTrusted: true }))), await p.waitForTimeout(120);
    // mit Gegner: Angriff greift an
    await p.evaluate(() => { const Z = __zotik; Z.spawnEnemy('wolf', Z.pl.x + 3, Z.pl.z).st = 'chase'; Z.pl.iframes = 99; });
    await p.waitForTimeout(300); const before = await p.evaluate(() => !!__zotik.nearI); await tap('#bAtk'); const r = await p.evaluate(() => ({ dlg: !document.getElementById('dlg').hidden, atk: __zotik.pl.atk >= 0 || __zotik.pl.sheath > 0 }));
    ok(nm + ': mit Gegner greift Angriff an', before && !r.dlg && r.atk, 'NPC in Reichweite=' + before);
    await tap('#bUse'); await p.waitForTimeout(200); const d3 = await p.evaluate(() => !document.getElementById('dlg').hidden); ok(nm + ': Aktionstaste spricht trotzdem', d3);
    // Überlappung der Tasten
    const ov = await p.evaluate(() => { const ids = ['bAtk', 'bDodge', 'bJump', 'bUse', 'bLock'], rs = ids.map(i => document.getElementById(i).getBoundingClientRect()); const bad = []; for (let i = 0; i < rs.length; i++) { if (rs[i].left < 0 || rs[i].right > innerWidth || rs[i].top < 0) bad.push(ids[i] + ' außerhalb'); for (let j = i + 1; j < rs.length; j++) { const a = rs[i], c = rs[j]; if (a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1) bad.push(ids[i] + '/' + ids[j]); } } return bad.join(','); });
    ok(nm + ': Tasten überlappen nicht', !ov, ov);
    for (let i = 0; i < 40 && await p.evaluate(() => !document.getElementById('dlg').hidden); i++) await p.evaluate(() => document.getElementById('dlg').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, isTrusted: true }))), await p.waitForTimeout(120);
    await tap('#deck .dh'); await p.waitForTimeout(400);
    if (OUT) { await p.evaluate(() => { __zotik.noRender = false; }); await p.waitForTimeout(1500); require('fs').mkdirSync(OUT, { recursive: true }); await p.screenshot({ path: `${OUT}/handy-kampf-${nm}.png` }); }
    ok(nm + ': keine Skriptfehler', !p.errs.length, p.errs.join(' | ')); await p.context().close();
  }
  await b.close(); console.log(fail ? 'FEHLER ' + fail : 'alles ok'); process.exit(fail ? 1 : 0); })();
