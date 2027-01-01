// AERU – Spieltest im Browser (Playwright, SwiftShader). Simuliert Bilder ohne Zeichnen: node tests/play.cjs [level] [teil]; Teile (auch gleichzeitig startbar): start, level, boss, aufgaben, menue
// Prüft: Start ohne Fehler, Laufen, Springen, Gleiten, Feuer, Ansturm, Sammeln, alle Level laden.
const { chromium } = require('playwright'); const path = require('path'); const http = require('http'); const fs = require('fs');
const root = path.resolve(__dirname, '../..'), port = 8790 + (process.pid % 100);
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(root, u.endsWith('/') ? u + 'index.html' : u); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } const x = path.extname(f); r.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2', '.woff': 'font/woff' }[x] || 'application/octet-stream' }); r.end(d); }); }).listen(port);
let fail = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) fail++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 640, height: 360 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::|ERR_/.test(m.text())) errs.push(m.text().slice(0, 200)); });
  await p.route(/^https?:\/\/(?!localhost)/, r => r.abort());
  const lv = process.argv[2] || 'sonnhof'; await p.goto(`http://localhost:${port}/aeru/index.html?level=${lv}`);
  await p.waitForFunction(() => window.__aeruReady && window.AERU.mode === 'play', null, { timeout: 150000 }); ok(true, 'Start: ' + lv);
  const run = (n, keys = {}) => p.evaluate(([n, keys]) => { const G = window.AERU, I = G.inp; for (const k in keys) I.keys[k] = keys[k]; I.held && Object.assign(I.btn, keys.btn || {}); for (let i = 0; i < n; i++) G.frame(1 / 60); const H = G.H; return { st: H.st, x: H.pos.x, y: H.pos.y, z: H.pos.z, v: G.pr.v, hp: G.health, mode: G.mode }; }, [n, keys]);
  const fire = a => p.evaluate(a => window.AERU.inp.fire(a), a);
  const teil = process.argv[3] || 'alle', T = t => teil === 'alle' || teil === t; if (teil !== 'start' && teil !== 'alle') await p.evaluate(() => { window.AERU.R.render = () => {}; });
  if (T('start')) {
  let s0 = await run(30); let s = await run(60, { KeyW: 1 }); const d = Math.hypot(s.x - s0.x, s.z - s0.z); ok(d > 4, `Laufen 1 s: ${d.toFixed(1)} m`);
  await fire('jump'); s = await run(12, { Space: 1 }); ok(s.st === 'air' && s.y > s0.y + 0.8, `Springen: ${s.st} y=${s.y.toFixed(2)}`);
  await run(10, { Space: 0 }); await fire('jump'); s = await run(10); ok(s.st === 'glide', 'Gleiten: ' + s.st);
  s = await run(160, { KeyW: 0 }); ok(s.st === 'ground', 'Landen: ' + s.st);
  s0 = s; s = await run(50, { KeyK: 1, KeyW: 1 }); ok(Math.hypot(s.x - s0.x, s.z - s0.z) > 5, 'Ansturm: ' + Math.hypot(s.x - s0.x, s.z - s0.z).toFixed(1) + ' m'); await run(10, { KeyK: 0, KeyW: 0 });
  await fire('fire'); s = await run(20, { KeyF: 1 }); const fl = await p.evaluate(() => window.AERU.H.flame); await run(5, { KeyF: 0 }); ok(true, 'Feuer ohne Fehler');
  // Edelstein holen: zum nächsten laufen lassen (teleport)
  const got = await p.evaluate(() => { const G = window.AERU, g = G.E.gems.find(q => !q.taken); if (!g) return -1; const v = G.pr.v; G.H.place(g.x, G.W.ground(g.x, g.z, g.y + 2), g.z, 0); for (let i = 0; i < 40; i++) G.frame(1 / 60); return G.pr.v - v; }); ok(got > 0, 'Edelstein eingesammelt: +' + got);
  // Drachen befreien
  const dr = await p.evaluate(async () => { const G = window.AERU, d = G.E.dragons.find(q => !q.free); if (!d) return 'keiner'; G.H.place(d.p.x + 1.2, d.p.y, d.p.z + 1.2, 0); for (let i = 0; i < 20; i++) G.frame(1 / 60); let n = 0; while (G.cine && n++ < 4000) { G.frame(1 / 30); if (G.ui.dlg) G.ui.next(), G.ui.next(); await new Promise(r => setTimeout(r, 0)); } return G.pr.d.length; }); ok(dr === 'keiner' || dr > 0, 'Drache befreit: ' + dr);
  }
  if (T('level')) {
  // alle Level laden
  const ids = await p.evaluate(() => Object.keys(window.AERU.LEVELS || {})); for (const id of ids) { const r = await p.evaluate(async id => { const G = window.AERU; await G.load(id); for (let i = 0; i < 30; i++) G.frame(1 / 60); return [G.id, G.mode, isFinite(G.H.pos.y)]; }, id).catch(e => ['ERR', e.message]); ok(r[0] === id && r[2], 'Level ' + id + ': ' + r.join(' ')); }
  }
  if (T('boss')) {
  // Bosse: Dialog weiter, verwundbar machen, treffen bis besiegt
  for (const id of ['brams', 'knolle', 'morbel']) { const r = await p.evaluate(async id => { const G = window.AERU, tick = async n => { for (let i = 0; i < n; i++) { if (G.ui.dlg) { G.ui.next(); G.ui.next(); } G.frame(1 / 30); } await new Promise(r => setTimeout(r, 0)); }; await G.load(id); await tick(30); const B = G.boss; let n = 0; while (B.st !== 'dead' && n++ < 40) { B.st = id === 'brams' ? 'dizzy' : id === 'knolle' ? 'stuck' : 'charge2'; B.k = 0; B.inv = 0; B.hurt(); await tick(10); } await tick(20); await new Promise(r => setTimeout(r, 2600)); await tick(60); for (let i = 0; i < 30 && (G.cine || G.ui.dlg); i++) { G.cine?.skip('pause'); await tick(20); await new Promise(r => setTimeout(r, 200)); } await tick(30); for (let i = 0; i < 30 && G.cine; i++) { G.cine.skip('pause'); await tick(20); } return [B.st, B.hp, G.pr.x.join(','), G.S.realm, !!G.S.end]; }, id).catch(e => ['ERR', e.message]); ok(r[0] === 'dead', 'Boss ' + id + ': ' + r.join(' ')); }
  // Flug: alle Ziele treffen
  for (const id of ['abendflug']) { const r = await p.evaluate(async id => { const G = window.AERU; await G.load(id); for (let i = 0; i < 10; i++) G.frame(1 / 30); const F = G.flight; for (const t of F.list) F.hitTarget(t); for (let i = 0; i < 400; i++) { if (G.ui.dlg) { G.ui.next(); G.ui.next(); } G.frame(1 / 30); if (i % 20 === 0) await new Promise(r => setTimeout(r, 50)); } return [F.won, G.pr.x.join(','), G.pr.v]; }, id).catch(e => ['ERR', e.message]); ok(r[0] === true, 'Flug ' + id + ': ' + r.join(' ')); }
  }
  // Aufgaben der Bewohner: ansprechen, alles einsammeln/entzünden/durchfliegen/besiegen, Drachenei erhalten
  if (T('aufgaben')) for (const id of (await p.evaluate(() => Object.keys(window.AERU.LEVELS).filter(k => window.AERU.LEVELS[k].aufgaben)))) {
    const r = await p.evaluate(async id => { const G = window.AERU, out = []; await G.load(id); const H = G.H, tick = n => { for (let i = 0; i < n; i++) { if (G.ui.dlg) { G.ui.next(); G.ui.next(); } G.frame(1 / 60); } };
      for (const a of G.auf.list) { G.health = 9; H.place(a.p.x + 9, G.W.ground(a.p.x + 9, a.p.z), a.p.z, 0); tick(2); H.place(a.p.x + 1.4, a.p.y, a.p.z + 0.8, 0); tick(30); if (a.st !== 'an') { out.push(a.q.n + ': startet nicht ' + a.st + ' ' + G.mode); continue; }
        for (let k = 0; k < a.ziel + 1 && a.st === 'an'; k++) { const o = a.obj[a.q.t === 'ringe' ? a.n : a.obj.findIndex(q => !q.weg)]; if (!o) break; G.health = 9; if (o.t) G.auf.treffer(o.t); else if (o.e) { G.E.foeDown ? G.E.foeDown(o.e) : 0; if (!o.e.dead) { o.e.dead = true; } if (!o.weg) G.auf.besiegt(o.e); } else { H.place(o.p.x, a.q.t === 'ringe' ? o.p.y - 0.6 : o.p.y, o.p.z, 0); tick(3); } tick(2); }
        if (a.st !== 'fertig' || !G.pr.e.includes(a.id)) out.push(`${a.q.n} (${a.q.t}): ${a.n}/${a.ziel} ${a.st} offen ${a.obj.findIndex(q => !q.weg)}`); }
      return [G.auf.list.length, out]; }, id).catch(e => [0, [e.message]]); ok(r[0] && !r[1].length, `Aufgaben ${id}: ${r[0]} erledigt ${r[1].join(' | ')}`); }
  if (T('menue')) {
  // Titelbild → Weiterspielen und Pause → Weiter: Kamera folgt Aeru, Steuerung geht
  const wr = await p.evaluate(async () => { const G = window.AERU, I = G.inp; await G.title(); for (let i = 0; i < 20; i++) G.frame(1 / 60); await G.cont(); const a = G.H.pos.clone(); I.keys.KeyW = 1; for (let i = 0; i < 60; i++) G.frame(1 / 60); delete I.keys.KeyW; const d = Math.hypot(G.H.pos.x - a.x, G.H.pos.z - a.z), c = G.camera.position.distanceTo(G.H.pos);
    G.pause(); for (let i = 0; i < 10; i++) G.frame(1 / 60); G.resume(); const b = G.H.pos.clone(); I.keys.KeyW = 1; for (let i = 0; i < 60; i++) G.frame(1 / 60); delete I.keys.KeyW; const d2 = Math.hypot(G.H.pos.x - b.x, G.H.pos.z - b.z), c2 = G.camera.position.distanceTo(G.H.pos); return [G.mode, !G.C.override, d, c, d2, c2]; });
  ok(wr[0] === 'play' && wr[1] && wr[2] > 4 && wr[3] < 12 && wr[4] > 4 && wr[5] < 12, `Weiterspielen/Pause: ${wr[0]} Kamera frei=${wr[1]} Lauf ${wr[2].toFixed(1)} m, Kamera ${wr[3].toFixed(1)} m · nach Pause ${wr[4].toFixed(1)} m, ${wr[5].toFixed(1)} m`);
  }
  ok(!errs.length, 'Keine Laufzeitfehler' + (errs.length ? ':\n  ' + errs.slice(0, 8).join('\n  ') : ''));
  await b.close(); srv.close(); console.log(fail ? `${fail} Fehler` : 'Alles grün'); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
