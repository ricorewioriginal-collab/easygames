#!/usr/bin/env node
// Prüft „Pufi & der Farbwind“: Leveldaten (Node) und Spielablauf im echten Browser (Playwright/Chromium, WebGL per SwiftShader).
//   node tools/test-pufi-farbwind-3d.cjs [teil …]     Teile: daten, tastatur, mechanik, weg1, weg2, weg3, bosse, minis, szenen, controller, touch (ohne Angabe: alle, je vier gleichzeitig)
'use strict';
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const W = require(path.join(root, 'pufi-farbwind/3d/welten.js'));
const IDX = id => W.LEVELS.findIndex(L => L.id === id);
const BOSS = ['pauke', 'honig', 'nebel', 'eis', 'spore', 'final'];

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.mp3': 'audio/mpeg' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]); let f = path.join(root, u);
  if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
  if (u.endsWith('/')) f = path.join(f, 'index.html');
  fs.readFile(f, (err, data) => { if (err) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); res.end(data); });
});
let playwright, url;
const S = p => p.evaluate(() => Pufi3D.state());
const errors = [];
// Seite öffnen; ruhig = ohne Bildausgabe (nur Spiellogik, schnell)
async function open(teil, { ctx = { viewport: { width: 480, height: 270 } }, init, ruhig, save } = {}) {
  const browser = await playwright.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const c = await browser.newContext(ctx), page = await c.newPage(); page.setDefaultTimeout(30000);
  page.on('pageerror', e => errors.push(teil + ': ' + e.stack.slice(0, 400))); page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|favicon|firebase|gstatic|googleapis/i.test(m.text())) errors.push(teil + ': ' + m.text().slice(0, 400)); });
  if (save) await page.addInitScript(s => { if (!localStorage.getItem('easygames.pufi-farbwind.3d')) localStorage.setItem('easygames.pufi-farbwind.3d', JSON.stringify(s)); }, save);
  if (init) await page.addInitScript(init);
  await page.goto(url); await page.waitForSelector('#boot.ready');
  if (ruhig) await page.evaluate(() => { Pufi3D.title(); Pufi3D.manual(true); Pufi3D.still(true); });
  return { browser, c, page };
}
const mode = (p, m) => p.waitForFunction(m => Pufi3D.state().mode === m, m);
const view = (p, v) => p.waitForFunction(v => Pufi3D.state().view === v, v);

const TEILE = {
  daten() {
    assert.equal(W.COUNT, 24); assert.equal(W.WELTEN.length, 6); assert.equal(W.MINIS.length, 6);
    const sig = L => L.items.filter(o => o.k !== 'muenze').map(o => o.k + Math.round(o.x) + '/' + Math.round(o.z)).join();
    assert.equal(new Set(W.LEVELS.map(sig)).size, W.COUNT, 'alle Level sind unterschiedlich');
    const kinds = new Set(W.LEVELS.flatMap(L => L.items.map(o => o.k)));
    for (const k of ['hupfer', 'spucker', 'wirbel', 'nebli', 'rutscher', 'funki', 'herz', 'feder', 'magnet', 'regen', 'tafel', 'greif', 'kiste', 'pendel', 'balken', 'stachel', 'zapfen', 'zauber', 'tuer', 'hoehle']) assert(kinds.has(k), 'Art im Spiel: ' + k);
    W.LEVELS.forEach((L, i) => {
      const v = W.validate(L), t = W.totals(L); assert(v.ok, L.id + ': ' + v.reason); assert(v.weg.length >= 3, L.id + ' hat einen Hauptweg');
      assert.equal(t.flowers, 3, L.id + ' hat drei Farbblüten'); assert.equal(t.red, 8, L.id + ' hat acht Farbperlen');
      assert.equal(L.items.filter(o => o.k === 'ziel').length, 1); assert(L.items.some(o => o.k === 'ring'), L.id + ' hat einen Farbbrunnen');
      const b = L.items.find(o => o.k === 'boss'); assert.equal(!!b, i % 4 === 3, L.id + ': Boss nur im vierten Level'); if (b) assert.equal(b.art, BOSS[i >> 2], L.id);
    });
    return '24 Level erreichbar, je 3 Farbblüten, 8 Farbperlen, sechs Bosse';
  },

  async tastatur() {
    const { browser, page } = await open('tastatur');
    try {
      assert.equal((await S(page)).mode, 'boot'); await page.keyboard.press('Enter'); await view(page, 'title');
      const menu = await page.locator('#screen .btn').allTextContents(); for (const t of ['Abenteuer', 'Inselkarte', 'Zauberzelt', 'Extras', 'Optionen', 'Steuerung']) assert(menu.some(x => x.includes(t)), 'Hauptmenü zeigt ' + t);
      await page.waitForFunction(() => /Abenteuer/.test(document.activeElement.textContent)); await page.keyboard.press('ArrowDown'); assert((await page.evaluate(() => document.activeElement.textContent)).includes('Inselkarte'));
      await page.keyboard.press('Enter'); await view(page, 'map'); assert.equal(await page.locator('#screen .knoten').count(), 5); assert.equal(await page.locator('#screen .punkt').count(), 6);
      await page.evaluate(() => document.querySelector('[data-a=rechts]').click()); assert((await page.locator('#screen').textContent()).includes(W.WELTEN[1].name), 'nächste Insel');
      await page.keyboard.press('Escape'); await view(page, 'title');
      for (const [f, v] of [['zelt', 'zelt'], ['extras', 'extras'], ['options', 'options'], ['help', 'help']]) { await page.evaluate(f => Pufi3D[f](), f); assert.equal((await S(page)).view, v); await page.keyboard.press('Escape'); await view(page, 'title'); }
      // Erstes Level: Intro läuft, lässt sich überspringen, Ladeblende, Spiel
      await page.evaluate(() => document.querySelector('[data-a=play]').click()); await mode(page, 'szene'); assert.equal((await S(page)).szene, 'intro'); assert(await page.isVisible('#cineBox'));
      await page.evaluate(() => document.getElementById('cineSkip').click()); await mode(page, 'play'); assert.equal((await S(page)).level, '1-1'); await page.waitForFunction(() => document.getElementById('wisch').hidden);
      await page.evaluate(() => { Pufi3D.manual(true); Pufi3D.level().enemies.forEach(e => { e.pos.set(60, 0, 60); e.base.set(60, 0, 60); }); });
      const z0 = (await S(page)).P.z; await page.keyboard.down('KeyW'); await page.evaluate(() => Pufi3D.step(40)); await page.keyboard.up('KeyW'); assert((await S(page)).P.z < z0 - 3, 'W läuft vorwärts');
      await page.keyboard.down('Space'); await page.evaluate(() => Pufi3D.step(2)); assert((await S(page)).P.vy > 5, 'Leertaste springt');
      assert(await page.evaluate(() => { for (let i = 0; i < 60; i++) { Pufi3D.step(1); if (Pufi3D.state().P.flutter) return true; } return false; }), 'Halten flattert'); await page.keyboard.up('Space'); await page.evaluate(() => Pufi3D.step(120)); assert((await S(page)).P.ground, 'landet wieder');
      await page.evaluate(() => Pufi3D.manual(false)); await page.keyboard.press('Escape'); await mode(page, 'pause');
      const pb = await page.locator('#screen .btn').allTextContents(); for (const t of ['Weiterspielen', 'neu starten', 'Optionen', 'Steuerung', 'Inselkarte', 'Hauptmenü']) assert(pb.some(x => x.includes(t)), 'Pausemenü zeigt ' + t);
      await page.keyboard.press('Escape'); await mode(page, 'play');
      await page.evaluate(() => { Pufi3D.manual(true); const g = Pufi3D.level().goal.mesh.position; Pufi3D.set(g.x, g.y + 0.5, g.z); Pufi3D.step(30); }); assert.equal((await S(page)).mode, 'clearAnim');
      await page.evaluate(() => Pufi3D.manual(false)); await view(page, 'clear'); assert.equal(await page.locator('#screen .siegel div').count(), 3, 'Abrechnung zeigt drei Siegel');
      await page.reload(); await page.waitForSelector('#boot.ready'); assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('easygames.pufi-farbwind.3d')).unlocked), 2, 'Fortschritt gespeichert');
      return 'Ladebildschirm, Menüs, Intro, Blende, Laufen, Springen, Flattern, Pause, Abrechnung, Speicher';
    } finally { await browser.close(); }
  },

  async mechanik() {
    const { browser, page } = await open('mechanik', { ruhig: true });
    try {
      const r = await page.evaluate(IDX => {
        const A = Pufi3D, P = A.P, X = A.X, out = {}, ok = (n, v) => { out[n] = v === true ? true : 'FEHLT: ' + JSON.stringify(v); };
        const start = i => { A.start(i); A.step(2); }, weg = () => A.level().enemies.forEach(e => { e.alive = false; e.mesh.visible = false; });
        const finde = (k, von) => { for (let i = 0; i < 24; i++) { const l = A.X.W.LEVELS[i].items.find(o => o.k === k && (!von || von(o))); if (l) { start(i); return l; } } return null; };
        const tipp = n => { A.press(n, true); A.step(2); A.press(n, false); A.step(1); };
        const fang = k => { finde(k); const e = A.level().enemies.find(e => e.k === k); weg(); e.alive = true; start(0); weg(); const q = X.spawnEnemy(k, { x: 0, y: 0, z: 0, r: 0, ax: [0, 0, 0], per: 3 }); A.set(0, 0.1, 3); A.step(6); q.pos.set(P.pos.x + 0.8, P.pos.y, P.pos.z - 2.6); q.base.copy(q.pos); P.inv = 9; P.face = Math.PI; tipp('tongue'); A.step(30); const m = P.mouth; tipp('pound'); return [m, A.state().el]; };
        ok('ranke fängt Muffel', (r => r[0] === 'muffel' && r[1][0] === 'normal' || r)(fang('muffel')));
        ok('Funki → Glutei', (r => r[1][0] === 'glut' || r)(fang('funki'))); ok('Nebli → Frostei', (r => r[1][0] === 'frost' || r)(fang('nebli'))); ok('Flatter → Windei', (r => r[1][0] === 'wind' || r)(fang('flatter')));
        A.giveEggs(1, 'glut'); A.press('throw', true); A.step(3); const a1 = A.state().el.slice(-1)[0]; tipp('tongue'); const a2 = A.state().el.slice(-1)[0]; ok('Sorte wechseln beim Zielen', a1 !== a2 || [a1, a2]); A.step(25); A.press('throw', false); A.step(2); ok('Loslassen wirft', A.level().eggs.length === 1 || A.state().el);
        // Rolle, Treffer, Farbfunken, Farbkraft
        start(0); weg(); A.set(0, 0.1, 3); A.step(5); const z = P.pos.z; P.face = Math.PI; tipp('pound'); ok('Kullerrolle', P.roll > 0); A.step(20); ok('Rolle trägt', z - P.pos.z > 3 || z - P.pos.z);
        const hp = P.hp; P.inv = 0; P.roll = 0; A.hurt(); ok('Treffer kostet Farbkraft', P.hp === hp - 1); ok('Farbfunken springen', A.level().drops.length >= 3 || A.level().drops.length);
        for (let i = 0; i < 240 && P.hp < hp; i++) { const d = A.level().items.find(t => t.k === 'funke' && !t.taken); if (d) A.set(d.pos.x, Math.max(0, d.pos.y - 0.7), d.pos.z); A.step(1); } ok('Funken holen Farbkraft zurück', P.hp === hp);
        P.hp = 1; P.inv = 0; const lv = A.state().lives; A.hurt(); A.step(140); ok('letzte Farbkraft kostet ein Leben', A.state().lives === lv - 1 && P.hp > 1 || [A.state().lives, P.hp]);
        P.inv = 0; P.hp = 4; A.set(0, 0.2, 0); A.step(5); A.set(60, -1, 60); A.step(200); ok('Sturz kostet Farbkraft, zurück auf sicheren Boden', P.hp === 3 && !!P.ground && Math.hypot(P.pos.x, P.pos.z) < 12 || [P.hp, P.pos.x, P.pos.y, P.pos.z]);
        const rg = A.level().rings[0].mesh.position; A.set(rg.x, rg.y - 0.8, rg.z); A.step(2); ok('Farbbrunnen füllt und merkt', A.level().rings[0].used && P.hp === 4);
        { const o = A.level().def.items.find(o => o.k === 'eiblock'); A.set(o.x, o.y - 3, o.z); A.step(5); const n = P.eggs.length; A.press('jump', true); A.step(30); A.press('jump', false); A.step(40); ok('Nestkorb gibt Ei', P.eggs.length === n + 1 || P.eggs.length); }
        // Greifblüte
        { const g = finde('greif'); weg(); const s = A.level().solids.filter(s => s.on && s.y1 < g.y && s.y1 > g.y - 4.5).sort((a, b) => Math.hypot((a.x ?? (a.x0 + a.x1) / 2) - g.x, (a.z ?? (a.z0 + a.z1) / 2) - g.z) - Math.hypot((b.x ?? (b.x0 + b.x1) / 2) - g.x, (b.z ?? (b.z0 + b.z1) / 2) - g.z))[0]; void s; A.set(g.x, g.y - 2, g.z + 5); P.face = Math.PI; A.press('tongue', true); A.step(1); A.press('tongue', false); ok('Ranke greift Blüte', !!P.zug); let hoch = false; for (let i = 0; i < 80; i++) { A.step(1); if (P.vel.y > 7 && !P.zug) hoch = true; } ok('Greifblüte schleudert', hoch); }
        // Kiste, Zauberziele, Dornentür und Höhle
        { const o = finde('kiste'); weg(); const s = A.level().solids.find(s => s.kind === 'kiste'); A.set(o.x, o.y + 4, o.z); A.step(2); tipp('pound'); A.step(50); ok('Stampfen zerbricht Kiste', !s.on); }
        const wirf = (pos, el, d = 5) => { A.set(pos.x, pos.y - 1.1, pos.z + d); const p = { mesh: new X.T.Group(), el, pos: pos.clone().add(new X.T.Vector3(0, 0, 1)), vel: new X.T.Vector3(0, 0, -20), bounces: 0, life: 2, g: 0 }; p.mesh.position.copy(p.pos); p.pos = p.mesh.position; A.level().group.add(p.mesh); A.level().eggs.push(p); A.step(6); };
        { finde('zauber', o => o.el === 'frost'); weg(); const q = A.level().zauber.find(q => q.o.el === 'frost'); wirf(q.pos, 'normal'); ok('normales Ei weckt Eisblume nicht', !q.done); wirf(q.pos, 'frost'); ok('Frostei weckt Eisblume', q.done && q.extra.every(s => s.on)); }
        { finde('zauber', o => o.el === 'wind'); weg(); const q = A.level().zauber.find(q => q.o.el === 'wind'); wirf(q.pos, 'wind'); ok('Windei weckt Windrad', q.done && A.level().winds.some(w => w.on && !w.aus)); }
        { finde('tuer', o => o.zu); weg(); const t = A.level().tueren.find(t => t.zu); wirf(t.pos.clone().add(new X.T.Vector3(0, 1.4, 0.8)), 'glut'); ok('Glutei verbrennt Dornen', !t.zu && !t.solid.on); }
        for (const k of ['pendel', 'balken', 'stachel', 'zapfen']) { const o = finde(k); weg(); P.inv = 0; const h0 = P.hp; let n = 0; for (; n < 900 && P.hp === h0; n++) { const y = k === 'pendel' ? o.y - o.len - 1 : k === 'zapfen' ? (X.S.L.solids.length, o.y - 7.5) : o.y; if (k === 'balken') A.set(o.x + 2, y + 0.05, o.z); else A.set(o.x, y + 0.05, o.z); P.lastSafe = P.pos.clone(); A.step(1); } ok('Hindernis trifft: ' + k, P.hp < h0 || n); }
        { finde('wind', o => !o.aus && !o.per); weg(); const w = A.level().winds.find(w => w.on); A.set(w.x, w.y + 2, w.z); A.step(30); ok('Farbwind trägt', P.vel.y > 2); }
        { start(IDX.r); weg(); A.set(0, 2, -40); A.step(20); ok('Retro-Zone', A.state().retro); start(IDX.s); weg(); const s = A.level().solids.find(s => s.kind === 'schalter'); A.set(s.x, s.y1 + 2, s.z); A.step(60); ok('Farbschalter', A.state().switchT > 5 && A.level().fblocks.every(b => b.on)); }
        for (const [k, f] of [['regen', () => P.rainbow > 0], ['feder', () => P.feder > 0], ['magnet', () => P.magnet > 0], ['herz', () => P.hp === 4]]) { const o = finde(k); weg(); const it = A.level().items.find(t => t.k === k); void o; A.set(it.pos.x, it.pos.y - 0.75, it.pos.z); A.step(1); ok('Hilfe: ' + k, f()); }
        // Gesammeltes bleibt gesammelt
        start(3); { const it = A.level().items.find(t => t.k === 'bluete' && !t.taken); A.set(it.pos.x, it.pos.y - 0.7, it.pos.z); A.step(1); const n = A.level().counts.flowers; start(3); ok('Farbblüte bleibt gesammelt', A.level().counts.flowers === n && n >= 1); }
        A.press('jump'); A.press('throw'); A.press('tongue'); A.press('pound'); return out;
      }, { r: IDX('2-1'), s: IDX('2-2') });
      const f = Object.entries(r).filter(e => e[1] !== true); assert.deepEqual(f, [], 'Mechaniken');
      return Object.keys(r).length + ' Mechaniken: ' + Object.keys(r).join(', ');
    } finally { await browser.close(); }
  },

  weg1: () => weg(0, 8, 1), weg2: () => weg(8, 16, 2), weg3: () => weg(16, 24, 3),

  async bosse() {
    const { browser, page } = await open('bosse', { ruhig: true });
    try {
      const r = await page.evaluate(() => {
        const A = Pufi3D, P = A.P, X = A.X, out = [];
        for (let w = 0; w < 6; w++) {
          A.start(w * 4 + 3); const L = A.level(), b = L.boss, zust = new Set(); let treffer = 0, schaden = 0, phasen = new Set(), t = 0; const hp0 = b.hp; A.set(b.mid.x, b.home.y + 0.1, b.mid.z + 8); A.step(5);
          let ph = P.hp; for (; t < 60 * 240 && b.state !== 'gone'; t++) {   // steht herum, lockt an, wirft nur, wenn die Lücke da ist
            zust.add(b.state); phasen.add(b.phase); if (P.hp < ph) schaden++; P.hp = 4; P.dead = 0; ph = 4; if (!P.ground && P.pos.y < b.home.y - 1 || Math.hypot(P.pos.x - b.mid.x, P.pos.z - b.mid.z) > 11.5) A.set(b.mid.x, b.home.y + 0.1, b.mid.z + 8);
            if (t % 20 === 0 && !['wait', 'intro', 'hurt', 'dead', 'wandel'].includes(b.state)) {
              const offen = b.state === 'dazed' || (b.art === 'final' && b.phase === 1 && b.t > 6), el = b.art === 'eis' && b.panzer && b.n % 4 === 3 ? 'glut' : 'normal';
              if (b.art === 'spore' && b.state === 'hoch' && b.kappe !== false) X.B.kappe(b);
              else if ((offen || el === 'glut') && t % 60 === 0) { const c = new X.T.Vector3(); b.mesh.updateMatrixWorld(true); b.mesh.userData.core.getWorldPosition(c); const m = new X.T.Group(); m.position.copy(c); L.group.add(m); const v = b.hp; L.eggs.push({ mesh: m, el, pos: m.position, vel: new X.T.Vector3(), bounces: 0, life: 1, g: 0 }); A.step(1); if (b.hp < v) treffer++; }
            }
            A.step(1);
          }
          A.step(90); out.push({ art: b.art, ende: b.state, treffer, hp0, schaden, sek: Math.round(t / 60), phasen: phasen.size, ziel: L.goal.on, zust: [...zust].join() });
        }
        return out;
      });
      r.forEach((b, i) => { assert.equal(b.art, BOSS[i]); assert.equal(b.ende, 'gone', JSON.stringify(b)); assert(b.ziel, b.art + ': Farbtor offen'); assert(b.treffer >= 2, JSON.stringify(b)); assert(b.schaden > 0, b.art + ' greift an: ' + JSON.stringify(b)); if (b.art === 'final') assert.equal(b.phasen, 3); });
      return 'sechs Bosse: Erwachen, Angriffe, Lücken, Sieg (' + r.map(b => b.art + ' ' + b.sek + ' s').join(', ') + ')';
    } finally { await browser.close(); }
  },

  async minis() {
    const { browser, page } = await open('minis', { ruhig: true });
    try {
      const r = await page.evaluate(() => {
        const A = Pufi3D, P = A.P, S = A.X.S, out = [];
        for (let i = 0; i < 6; i++) {
          A.miniJetzt(i); A.step(200); const s = S.mini, d = s.d; let t = 0;
          for (; t < 60 * 200 && s.st !== 'ende'; t++) {   // einfacher Mitspieler, der die Regeln kennt
            if (s.art === 'kacheln') { if (t % 25 === 0) { const l = A.level().solids.filter(q => q.fall !== undefined && q.on && q.fall < 0); const q = l[(t / 25 * 7) % l.length | 0]; if (q && s.t < d.ziel[2] + 1) A.set(q.home.x, 0.1, q.home.z); else A.set(50, -1, 50); } }
            else if (s.art === 'folge' && s.ph === 'spielen') { if (t % 12 === 0) A.set(0, 0.1, 0); if (t % 12 === 6) { const q = s.felder[s.score >= d.ziel[2] ? (s.seq[s.k] + 1) % 4 : s.seq[s.k]]; A.set((q.x0 + q.x1) / 2, q.y1 + 0.02, (q.z0 + q.z1) / 2); } }
            else if (s.art === 'blasen' && t % 25 === 0 && s.o[0]) { const m = new A.X.T.Group(); m.position.copy(s.o[0].m.position); A.level().group.add(m); A.level().eggs.push({ mesh: m, el: 'normal', pos: m.position, vel: new A.X.T.Vector3(), bounces: 0, life: 0.2, g: 0 }); }
            else if (s.art === 'regen') { const o = s.o.filter(o => !o.boese).sort((a, b) => a.m.position.y - b.m.position.y)[0]; if (o) A.set(o.m.position.x, 0.05, o.m.position.z); }
            else if (s.art === 'kessel' && s.ph === 'wahl') { const o = s.o[s.score >= d.ziel[2] ? (s.ziel + 1) % 3 : s.ziel].m.position; A.set(o.x, 0.05, o.z + 1.6); }
            else if (s.art === 'besen') { const g = s.ringe.find(r => !r.da); if (g) { P.pos.x += (g.m.position.x - P.pos.x) * 0.2; P.pos.y += (g.m.position.y - 0.6 - P.pos.y) * 0.2; } }
            A.step(1);
          }
          A.step(200); out.push({ art: s.art, st: s.st, score: s.score, stufe: A.X.M.stufe(d, s.score), view: A.state().view, sek: Math.round(t / 60), best: A.X.save.mini[d.id] });
        }
        return { out, beutel: A.X.save.beutel };
      });
      r.out.forEach(m => { assert.equal(m.st, 'ende', JSON.stringify(m)); assert.equal(m.stufe, 3, 'Gold erreichbar: ' + JSON.stringify(m)); assert.equal(m.best, m.score, JSON.stringify(m)); });
      assert(Object.values(r.beutel).reduce((a, b) => a + b, 0) >= 6, 'Belohnungen im Zauberbeutel: ' + JSON.stringify(r.beutel));
      return 'sechs Hexen-Minispiele bis Gold spielbar, Belohnung im Zauberbeutel (' + r.out.map(m => m.art + ' ' + m.score).join(', ') + ')';
    } finally { await browser.close(); }
  },

  async szenen() {
    const { browser, page } = await open('szenen', { ruhig: true });
    try {
      const r = await page.evaluate(() => { const Z = Pufi3D.X.Z, out = []; for (const id of Z.ORDER) { let fertig = false, t = 0; Z.play(id, () => { fertig = true; }); for (; t < 120 * 30 && !fertig; t++) { Pufi3D.X.S.time += 1 / 30; Z.update(1 / 30); } out.push([id, fertig, Math.round(t / 30), document.getElementById('cine').hidden]); } return out; });
      r.forEach(z => assert(z[1] && z[3] && z[2] > 8, 'Szene läuft durch: ' + z)); return 'acht Zwischensequenzen laufen durch (' + r.map(z => z[0] + ' ' + z[2] + ' s').join(', ') + ')';
    } finally { await browser.close(); }
  },

  async controller() {
    const { browser, page: gp } = await open('controller', { save: { unlocked: 5, szenen: { intro: 1 } }, init: () => {
      const pad = { id: 'Testpad (STANDARD GAMEPAD)', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
      window.__pad = pad; navigator.getGamepads = () => [pad, null, null, null]; window.__press = (i, on) => { pad.buttons[i] = { pressed: on, value: on ? 1 : 0 }; };
    } });
    try {
      await gp.evaluate(() => { const e = new Event('gamepadconnected'); e.gamepad = window.__pad; window.dispatchEvent(e); });
      const tap = async i => { await gp.evaluate(i => window.__press(i, true), i); await gp.waitForTimeout(300); await gp.evaluate(i => window.__press(i, false), i); await gp.waitForTimeout(300); };
      const bis = async (i, f, txt) => { for (let k = 0; k < 6 && !f(await S(gp)); k++) await tap(i); assert(f(await S(gp)), txt); };   // SwiftShader: Tastendruck kann zwischen zwei Bildern verloren gehen
      await bis(0, s => s.view === 'title', 'A verlässt den Startbildschirm'); await gp.waitForTimeout(700); await bis(0, s => s.view !== 'title', 'A wählt im Hauptmenü'); await mode(gp, 'play');
      await gp.evaluate(() => { window.__pad.axes[1] = -0.01; }); await gp.waitForFunction(() => { window.__pad.axes[3] = -1; const v = navigator.getGamepads()[0].axes[3]; window.__pad.axes[3] = 0; return v < -0.5; }, null, { polling: 100 });
      const r = await gp.evaluate(() => {
        const A = Pufi3D, P = A.P, o = {}, pr = window.__press; A.manual(true); A.start(0); A.level().enemies.forEach(e => { e.alive = false; }); A.step(5); const z = P.pos.z;
        window.__pad.axes[1] = -1; A.step(40); window.__pad.axes[1] = 0; o.stick = P.pos.z < z - 3; const y = A.state().camYaw; window.__pad.axes[2] = 1; A.step(30); window.__pad.axes[2] = 0; A.step(1); o.kamera = Math.abs(A.state().camYaw - y) > 0.5;
        pr(0, true); A.step(2); o.springt = P.vel.y > 5; pr(0, false); A.step(90); A.giveEggs(2); pr(1, true); A.step(3); o.zielt = P.aim; A.step(25); pr(1, false); A.step(2); o.wirft = P.eggs.length === 1; pr(3, true); A.step(2); o.rollt = P.roll > 0; pr(3, false); A.step(60);
        pr(0, true); A.step(20); pr(0, false); pr(3, true); A.step(3); o.stampft = P.pound > 0; pr(3, false); A.step(60); A.manual(false); return o;
      });
      for (const k in r) assert(r[k], 'Controller: ' + k);
      await bis(9, s => s.mode === 'pause', 'Start pausiert'); await bis(1, s => s.mode === 'play', 'B schließt die Pause');
      return 'Controller: Menü, Stick, Kamera, Springen, Zielen, Werfen, Rollen, Stampfen, Pause';
    } finally { await browser.close(); }
  },

  async touch() {
    const { browser, c, page: tp } = await open('touch', { ctx: { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }, save: { unlocked: 5, szenen: { intro: 1 } } });
    try {
      await tp.tap('#boot'); await view(tp, 'title'); await tp.evaluate(() => document.querySelector('#screen .btn.primary').click()); await mode(tp, 'play'); await tp.waitForFunction(() => document.getElementById('wisch').hidden); assert(await tp.isVisible('#touch'));
      await tp.evaluate(() => { Pufi3D.manual(true); Pufi3D.start(0); Pufi3D.step(2); });
      const box = await tp.locator('#stickZone').boundingBox(), z = (await S(tp)).P.z, cdp = await c.newCDPSession(tp), tch = (type, x, y, id = 1) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id }] });
      await tch('touchStart', box.x + 100, box.y + box.height * 0.6); await tch('touchMove', box.x + 100, box.y + box.height * 0.6 - 50); await tp.evaluate(() => Pufi3D.step(40)); await tch('touchEnd'); assert((await S(tp)).P.z < z - 3, 'Daumen-Stick läuft');
      const a = await tp.locator('#face .a').boundingBox(); await tch('touchStart', a.x + a.width / 2, a.y + a.height / 2, 2); await tp.evaluate(() => Pufi3D.step(2)); assert((await S(tp)).P.vy > 5, 'A springt'); await tch('touchEnd');
      await tp.addStyleTag({ content: '*{animation:none!important;transition:none!important}' });
      // nichts ragt aus dem Bild: Hoch- und Querformat, alle Menüs
      for (const [w, h] of [[844, 390], [390, 844], [320, 568]]) { await tp.setViewportSize({ width: w, height: h }); for (const f of ['title', 'map', 'zelt', 'extras', 'options', 'help']) { const x = await tp.evaluate(f => { Pufi3D[f](); const s = document.getElementById('screen'); return [...s.querySelectorAll('.btn,h2')].filter(b => { const r = b.getBoundingClientRect(); return r.left < -1 || r.right > innerWidth + 1; }).length; }, f); assert.equal(x, 0, f + ' passt bei ' + w + '×' + h); } }
      return 'Touch: Stick, A-Knopf, alle Menüs in Hoch- und Querformat';
    } finally { await browser.close(); }
  }
};

// Läuft jede Etappe des Hauptwegs mit echter Spielphysik (Sprung, Flattern, Ranke, Wind, Pilz, Lift, Tür)
async function weg(von, bis, nr) {
  const { browser, page } = await open('weg' + nr, { ruhig: true });
  try {
    const r = await page.evaluate(([von, bis]) => {
      const A = Pufi3D, P = A.P, X = A.X, W = X.W, bad = []; let n = 0; const arten = {};
      const cl = (v, a, b) => Math.max(a, Math.min(b, v)), mitte = r => r.r !== undefined ? [r.cx, r.cz] : [(r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2];
      const innen = (r, x, z, m) => { if (r.r !== undefined) { const dx = x - r.cx, dz = z - r.cz, d = Math.hypot(dx, dz) || 1, q = Math.max(0, Math.min(d, r.r - m)); return [r.cx + dx / d * q, r.cz + dz / d * q]; } const mx = Math.min(m, (r.x1 - r.x0) / 2), mz = Math.min(m, (r.z1 - r.z0) / 2); return [cl(x, r.x0 + mx, r.x1 - mx), cl(z, r.z0 + mz, r.z1 - mz)]; };
      const lenke = (x, z) => { const y = A.state().camYaw, dx = x - P.pos.x, dz = z - P.pos.z, d = Math.hypot(dx, dz), k = Math.min(1, d / 0.9) / (d || 1); if (d < 0.12) { A.press('mx', 0); A.press('my', 0); return d; } A.press('mx', (dx * Math.cos(y) - dz * Math.sin(y)) * k); A.press('my', (dx * Math.sin(y) + dz * Math.cos(y)) * k); return d; };
      const aus = () => { ['jump', 'pound', 'tongue'].forEach(k => A.press(k, false)); A.press('mx', 0); A.press('my', 0); };
      for (let li = von; li < bis; li++) {
        const v = W.validate(W.LEVELS[li]);
        for (const e of v.weg) {
          n++; arten[e.how] = (arten[e.how] || 0) + 1; let gut = false, info = '';
          for (let versuch = 0; versuch < 4 && !gut; versuch++) {
            A.start(li); const L = A.level(); L.enemies.forEach(q => { q.alive = false; }); L.haz = []; L.crumbles.forEach(c => { c.s.kind = 'plat'; });
            L.solids.forEach(s => { if (['farbblock'].includes(s.kind)) s.on = true; }); L.fblocks.forEach(s => { s.kind = 'plat'; s.on = true; }); L.switchT = 1e6; L.zauber.forEach(q => { if (!q.done) X.H.wecke(q); }); L.tueren.forEach(t => { if (t.zu) X.H.brenne(t); }); L.clouds.forEach(c => { c.extra.forEach(s => { s.on = true; s.ref.mesh.visible = true; }); });
            const fl = o => L.solids.find(s => s.ref.o === o) || L.solids.find(s => s.ref.o && s.ref.o.k === o.k && s.ref.o.x === o.x && s.ref.o.y === o.y && s.ref.o.z === o.z), sa = fl(e.a.o), sb = fl(e.b.o), ra = e.a.rect, rb = e.b.rect, [bx, bz] = mitte(rb), [ax, az] = mitte(ra); if (!sa || !sb) { info = 'Fläche fehlt'; break; }
            const sm = s => s.t === 'cyl' ? [s.x, s.z] : [(s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2], da = P.pos; P.inv = 1e6; aus();
            const steht = () => P.ground === sb; const warte = (s, r, top) => { for (let k = 0; k < 1500; k++) { const [x, z] = sm(s), [x2, z2] = mitte(r); if (Math.hypot(x - x2, z - z2) < 0.45 + versuch * 0.2 && Math.abs(s.y1 - top) < 0.5) return true; A.step(1); } return false; };
            let [sx, sz] = innen(ra, bx, bz, 1.4 + versuch * 0.3); void da;
            if (e.how === 'tuer') { const t = W.LEVELS[li].items.find(o => o.k === 'tuer' && Math.hypot(o.to[0] - bx, o.to[2] - bz) < 30 && Math.hypot(o.x - ax, o.z - az) < 9); A.set(t.x, t.y + 0.1, t.z + 1); A.step(1); let k = 0; gut = X.S.wechsel === 1 || !!t; const d = X.topBelow(t.to[0], t.to[1] + 0.5, t.to[2], 0.2); gut = d === sb; info = 'Türziel'; void k; break; }
            if (e.a.lift && !(e.b.lift && e.b.o === e.a.o)) { A.set(...(([x, z]) => [x, sa.y1 + 0.1, z])(sm(sa))); A.step(5); if (!warte(sa, ra, e.a.top)) { info = 'Lift kommt nicht'; continue; } }
            else { if (e.how === 'greif') { const g = L.greifs.map(g => g.pos).sort((p, q) => Math.hypot(p.x - (ax + bx) / 2, p.z - (az + bz) / 2) - Math.hypot(q.x - (ax + bx) / 2, q.z - (az + bz) / 2))[0]; [sx, sz] = innen(ra, g.x, g.z, 1.2); } if (e.how === 'pilz') { const p = W.LEVELS[li].items.filter(o => o.k === 'pilz').sort((p, q) => Math.hypot(p.x - ax, p.z - az) - Math.hypot(q.x - ax, q.z - az))[0]; A.set(p.x, p.y + 4, p.z); A.press('pound', true); A.step(2); A.press('pound', false); }
              else if (e.how === 'wind') { const w = L.winds.filter(w => w.on !== false).sort((p, q) => Math.hypot(p.x - (ax + bx) / 2, p.z - (az + bz) / 2) - Math.hypot(q.x - (ax + bx) / 2, q.z - (az + bz) / 2))[0]; [sx, sz] = innen(ra, w.x, w.z, 1); A.set(sx, sa.y1 + 0.05, sz); } else A.set(sx, sa.y1 + 0.05, sz); A.step(3); if (e.b.lift && !(e.a.o === e.b.o)) { if (!warte(sb, rb, e.b.top)) { info = 'Lift kommt nicht'; continue; } if (versuch) A.step(Math.round((e.b.o.per * 60) - versuch * 22)); } }
            if (e.how === 'lift' || e.a.o === e.b.o) { gut = true; break; }
            const w = e.how === 'wind' && L.winds.filter(w => w.on !== false || w.per).sort((p, q) => Math.hypot(p.x - (ax + bx) / 2, p.z - (az + bz) / 2) - Math.hypot(q.x - (ax + bx) / 2, q.z - (az + bz) / 2))[0], g = e.how === 'greif' && L.greifs.map(g => g).sort((p, q) => Math.hypot(p.pos.x - (ax + bx) / 2, p.pos.z - (az + bz) / 2) - Math.hypot(q.pos.x - (ax + bx) / 2, q.pos.z - (az + bz) / 2))[0];
            let hoch = 0, sprang = e.how === 'pilz', griff = 0; const y0 = sa.y1;
            for (let k = 0; k < 420; k++) {
              if (steht() && k > 2) { gut = true; break; }
              const [mx, mz] = sm(sb), rn = sb.t === 'cyl' ? { cx: sb.x, cz: sb.z, r: sb.r } : { x0: sb.x0, x1: sb.x1, z0: sb.z0, z1: sb.z1 }; let [tx, tz] = innen(rn, P.pos.x, P.pos.z, 0.9); void mx; void mz;
              if (w && !hoch) { tx = w.x; tz = w.z; if (P.pos.y > Math.min(e.b.top + 0.9, w.y + w.h - 0.4) && Math.hypot(P.pos.x - w.x, P.pos.z - w.z) < w.r + 0.5) hoch = 1; }
              if (g && griff < 2) { tx = g.pos.x; tz = g.pos.z; if (sprang && !griff && Math.hypot(P.pos.x - tx, P.pos.y + 1 - g.pos.y, P.pos.z - tz) < 7 && P.vel.y < 5) { A.press('tongue', true); A.step(1); A.press('tongue', false); if (P.zug) griff = 1; } if (griff === 1 && !P.zug) griff = 2; }
              if (P.zug) { A.press('jump', false); A.step(1); continue; }
              lenke(tx, tz);
              if (P.ground && !steht()) { if (sprang && P.pos.y < y0 - 1.2) break; const vx = P.vel.x, vz = P.vel.z, sp = Math.hypot(vx, vz), nx = P.pos.x + vx / (sp || 1) * 0.35, nz = P.pos.z + vz / (sp || 1) * 0.35, q = P.ground, drin = q.t === 'cyl' ? Math.hypot(nx - q.x, nz - q.z) < q.r + 0.1 : nx > q.x0 - 0.1 && nx < q.x1 + 0.1 && nz > q.z0 - 0.1 && nz < q.z1 + 0.1; if (!drin || (k > 25 && sp < 1) || (e.b.top - P.pos.y > 0.5 && Math.hypot(tx - P.pos.x, tz - P.pos.z) < 2.2 + versuch * 0.6)) { A.press('jump', false); A.step(1); A.press('jump', true); sprang = true; } }
              else A.press('jump', !(e.how === 'pilz' && P.pos.y > e.b.top + 3 && Math.hypot(tx - P.pos.x, tz - P.pos.z) < 0.4) && !(w && hoch && Math.hypot(tx - P.pos.x, tz - P.pos.z) < 0.4));
              A.step(1); if (P.pos.y < y0 - 9 && P.pos.y < e.b.top - 3) break;
            }
            aus(); if (!gut) info = 'y=' + P.pos.y.toFixed(1) + ' Ziel ' + e.b.top + ' Abstand ' + Math.hypot(...[0, 1].map(i => innen(rb, P.pos.x, P.pos.z, 0)[i] - [P.pos.x, P.pos.z][i])).toFixed(1);
          }
          if (!gut) bad.push(W.LEVELS[li].id + ' ' + e.how + ' ' + e.a.o.k + '(' + mitte(e.a.rect).map(q => q.toFixed(1)) + ',' + e.a.top + ') → ' + e.b.o.k + '(' + mitte(e.b.rect).map(q => q.toFixed(1)) + ',' + e.b.top + '): ' + info);
        }
      }
      return { n, bad, arten };
    }, [von, bis]);
    assert.deepEqual(r.bad, [], 'Hauptweg mit echter Physik'); return 'Level ' + (von + 1) + '–' + bis + ': alle ' + r.n + ' Etappen des Hauptwegs mit echter Physik geschafft ' + JSON.stringify(r.arten);
  } finally { await browser.close(); }
}

(async () => {
  const wahl = process.argv.slice(2), namen = Object.keys(TEILE).filter(n => !wahl.length || wahl.includes(n)); let fehler = 0;
  const lauf = async n => { const t = Date.now(); try { const r = await TEILE[n](); console.log('OK  ' + n + ' (' + Math.round((Date.now() - t) / 1000) + ' s): ' + r); } catch (e) { fehler++; console.log('FEHLER  ' + n + ': ' + (e.stack || e).toString().slice(0, 3000)); } };
  if (namen.includes('daten')) await lauf('daten');
  const rest = namen.filter(n => n !== 'daten');
  if (rest.length) {
    try { playwright = require('playwright'); } catch (_) { try { playwright = require('/opt/node22/lib/node_modules/playwright'); } catch (_) { console.log('HINWEIS: Playwright nicht gefunden – Browserteil übersprungen.'); process.exit(fehler ? 1 : 0); } }
    await new Promise(r => server.listen(0, '127.0.0.1', r)); url = 'http://127.0.0.1:' + server.address().port + '/pufi-farbwind/';
    const n = Math.min(4, require('node:os').cpus().length); await Promise.all(Array.from({ length: n }, async () => { while (rest.length) await lauf(rest.shift()); })); server.close();
    if (errors.length) { fehler++; console.log('FEHLER  Konsole:\n' + [...new Set(errors)].slice(0, 12).join('\n')); } else console.log('OK  keine Konsolenfehler');
  }
  process.exit(fehler ? 1 : 0);
})();
