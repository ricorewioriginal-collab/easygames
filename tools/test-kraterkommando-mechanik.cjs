// Mechanik-Test für Kraterkommando: alle Welten, Waffen, Hilfsmittel, Regeln, Spielstände und Computer-Gefechte.
//   NODE_PATH=$(npm root -g) node tools/test-kraterkommando-mechanik.cjs [teil]   (teil: welten | waffen | gefecht; ohne = alles)
'use strict';
const path = require('path'), http = require('http'), fs = require('fs'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), PART = process.argv[2];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.glb': 'model/gltf-binary', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };
const WORLDS = ['island', 'desert', 'snow', 'volcano', 'temple', 'wreck', 'reef', 'swamp', 'moon', 'neon'];
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FEHL ') + m); if (!c) fails++; };
(async () => {
  const server = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(ROOT, u.endsWith('/') ? u + 'index.html' : u); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: 480, height: 300 } }), p = await ctx.newPage(), errors = [];
  await ctx.route(/cdnjs\.cloudflare\.com|googleapis|gstatic|firebase/, r => r.abort());
  p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (/shader|Natur-Modelle/i.test(m.text())) errors.push(m.text().slice(0, 300)); });
  await p.goto(`http://127.0.0.1:${server.address().port}/kraterkommando/?test`);
  await p.waitForFunction(() => document.getElementById('menu').classList.contains('active'), null, { timeout: 40000 });
  await p.evaluate(() => KK.quality('low'));
  const fresh = w => p.evaluate(w => { KK.world(w); for (let i = 0; i < 100 && KK.S.phase !== 'aim'; i++) KK.tick(5); }, w);
  if (!PART || PART === 'welten') {
    for (const w of WORLDS) {
      const r = await p.evaluate(w => { let bad = 0, n = 0; for (let k = 0; k < 6; k++) { KK.world(w); for (const u of KK.S.units) { n++; if (KK.height(u.x, u.z) < .5 || (u.x === 0 && u.z === 0)) bad++; } } return [n, bad]; }, w);
      ok(r[1] === 0, `${w}: ${r[0]} Startplätze an Land`);
    }
    await fresh('moon');
    const jump = w => p.evaluate(w => { KK.world(w); KK.tick(20); const u = KK.unit(); u.vy = 6.8; u.air = true; let top = 0; const y = u.y; for (let i = 0; i < 60; i++) { KK.tick(1); top = Math.max(top, u.y - y); } return top; }, w);
    ok(await jump('moon') > 1.5 * await jump('temple'), 'Mond: halbe Schwerkraft');
  }
  if (!PART || PART === 'waffen') {
    await fresh('island');
    const kinds = await p.evaluate(() => Object.keys(KK.S.ammo[0]));
    ok(kinds.length === 22, `${kinds.length} Waffen und Hilfsmittel`);
    for (const k of kinds.filter(k => !['rope', 'jetpack', 'glider', 'swap', 'wall'].includes(k))) {
      await fresh('temple');
      const r = await p.evaluate(k => { const S = KK.S; S.ammo[0][k] = 2; S.units.forEach(u => { u.hp = 500; }); KK.selectWeapon(k); S.angle = 50; S.power = 45; const e = S.units.find(u => u.team === 1); S.target = k === 'teleport' ? { x: KK.unit().x, y: 0, z: KK.unit().z } : { x: e.x, y: e.y, z: e.z }; KK.useWeapon(); if (k === 'shotgun') KK.useWeapon(); const p0 = S.phase; let i = 0; for (; i < 1500 && S.team === 0; i++) KK.tick(1); return [p0, S.team, i]; }, k);
      ok(r[0] !== 'aim' && r[1] === 1, `${k}: Schuss beendet den Zug (${Math.round(r[2] / 30)} s)`);
    }
    await fresh('temple');
    ok(await p.evaluate(() => { let S, u, t = null; /* Startplätze sind zufällig: einen mit Wand in Reichweite suchen */ for (let n = 0; n < 25 && !u?.rope; n++) { KK.world('temple'); for (let i = 0; i < 100 && KK.S.phase !== 'aim'; i++) KK.tick(5); S = KK.S; u = KK.unit(); for (let a = 0; a < 360 && !u.rope; a += 15) for (let w = 20; w < 60 && !u.rope; w += 10) { S.yaw = a; S.angle = w; KK.selectWeapon('rope'); KK.useWeapon(); } } if (!u.rope) return 'kein Halt'; const L = u.rope.len; KK.tick(3); t = S.phase === 'aim' && Math.hypot(u.x - u.rope?.x, u.y + 1 - u.rope?.y, u.z - u.rope?.z) < L + .4; KK.pressFire(); return t && !u.rope && S.phase === 'aim'; }) === true, 'Enterhaken: hält, löst sich, Zug geht weiter');
    await fresh('temple');
    ok(await p.evaluate(() => { const u = KK.unit(), y = u.y; KK.selectWeapon('jetpack'); KK.useWeapon(); KK.pressFire(); KK.tick(40); const up = u.y - y; KK.releaseFire(); const hp = u.hp; u.jet = .5; for (let i = 0; i < 400 && u.air; i++) KK.tick(1); return up > 3 && !u.air && KK.S.phase !== 'over'; }), 'Raketenrucksack: steigt und landet');
    await fresh('temple');
    ok(await p.evaluate(() => { const u = KK.unit(), hp = u.hp; KK.selectWeapon('glider'); KK.useWeapon(); u.y += 14; u.air = true; let m = 0; for (let i = 0; i < 500 && u.air; i++) { KK.tick(1); m = Math.min(m, u.vy); } return (u.hp === hp || u.drowned) && m > -4; }), 'Gleitschirm: sanfte Landung');
    await fresh('temple');
    ok(await p.evaluate(() => { const u = KK.unit(), t = { x: u.x * .8, z: u.z * .8 }, h = KK.height(t.x, t.z); KK.selectWeapon('wall'); KK.S.target = { ...t, y: h }; KK.useWeapon(); return KK.height(t.x, t.z) >= Math.min(13, h + 2) && KK.S.phase === 'aim'; }), 'Erdwall wächst');
    await fresh('temple');
    ok(await p.evaluate(() => { const a = KK.S.current; KK.selectWeapon('swap'); KK.useWeapon(); return KK.S.current !== a && KK.unit().team === 0 && KK.S.phase === 'aim'; }), 'Truppwechsel');
    ok(await p.evaluate(() => { const S = KK.S, u = KK.unit(), t = S.seconds, c = k => { const it = { t: 'crate', kind: k, x: u.x, y: u.y, z: u.z }; S.items.push(it); KK.collect(u, it); }; c('x2'); c('lowgrav'); c('time'); c('rivet'); return S.dmgMul === 2 && S.grav < 1 && S.seconds > t + 14 && S.ammo[0].rivet === 4; }), 'Bonus-Kisten wirken');
    ok(await p.evaluate(() => { const s = JSON.parse(KK.serialize()); s.ammo = s.ammo.map(() => ({ rocket: -1, sheep: 1, banana: 0, holy: 1, bat: 2 })); delete s.rules; localStorage.setItem('easygames.kraterkommando.match.v2', JSON.stringify(s)); KK.startGame(true); const a = KK.S.ammo[0]; return a.crawler === 1 && a.meteor === 0 && a.graviton === 1 && a.hammer === 2 && a.rope === 5; }), 'Alter Spielstand wird übernommen');
    ok(await p.evaluate(() => { KK.rules.goal = 'boss'; KK.rules.arsenal = 'full'; KK.rules.hp = 150; KK.world('island'); KK.tick(20); const S = KK.S, b = S.units.find(u => u.team === 1 && u.boss), good = S.ammo[0].graviton === -1 && S.units[0].hp === 150; b.hp = 0; KK.endTurn(); for (let i = 0; i < 600 && S.phase !== 'over'; i++) KK.tick(1); return good && S.phase === 'over' && S.winner === 0; }), 'Regeln: Anführer-Modus, Arsenal, Lebenspunkte');
  }
  if (!PART || PART === 'gefecht') {
    await p.evaluate(() => { KK.rules.sudden = 5; KK.rules.crates = 'rain'; });
    for (const w of ['neon', 'reef', 'moon', 'swamp']) {
      await fresh(w); let st;
      for (let i = 0; i < 400; i++) { st = await p.evaluate(() => { KK.autoplay = true; const e = performance.now() + 120; while (performance.now() < e && KK.S.phase !== 'over') KK.tick(20); return KK.S.phase; }); if (st === 'over') break; }
      ok(st === 'over', `${w}: Computer-Gefecht endet (Runde ${await p.evaluate(() => KK.S.round)})`);
    }
  }
  ok(!errors.length, 'Keine Skript- oder Shaderfehler ' + errors.slice(0, 3).join(' | '));
  await browser.close(); server.close(); console.log(fails ? fails + ' Fehler' : 'Alles in Ordnung'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
