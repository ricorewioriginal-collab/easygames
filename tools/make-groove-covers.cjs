#!/usr/bin/env node
// Bilder der Oberfläche von GROOVE ARENA: rendert die Tänzer des Spiels auf ihren Bühnen und speichert
// groove-arena/assets3d/ui/pic-<figur>.webp (Porträts), track-<song>.webp (Cover), tile-<id>.webp (Menü-Kacheln) und card.jpg.
// Nur nötig, wenn Figuren, Welten oder Songs geändert werden.
//   python3 -m http.server 8766 &   NODE_PATH=$(npm root -g) node tools/make-groove-covers.cjs [Basis-URL] [pic|track|dance|tile|card …]
'use strict';
const fs = require('node:fs'), path = require('node:path'), { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:8766/', only = process.argv.slice(3), dir = path.resolve(__dirname, '../groove-arena'), out = dir + '/assets3d/ui';
const F = 0.42;
// [Datei, Breite, Höhe, Figuren, Stil, Welt, Zeit im Tanz, Kamera [Auge, Ziel], Titel]
const TILES = [
  ['tile-songs', 900, 720, ['mila', 'kenzo', 'yuna'], 'pop', 'arena', 13.1, [[-0.5, F + 0.75, 5.1], [0, F + 1.02, 0]]],
  ['tile-party', 720, 480, ['toni', 'nova', 'bruno'], 'party', 'disco', 21.2, [[0.6, F + 1.0, 4.2], [0, F + 1.22, 0]]],
  ['tile-online', 720, 480, ['yuna', 'dex'], 'kpop', 'space', 9.2, [[0, F + 0.9, 3.9], [0, F + 1.15, 0]]],
  ['tile-fitness', 720, 480, ['max', 'frieda'], 'fitness', 'city', 17.2, [[-0.6, F + 0.9, 3.9], [0, F + 1.12, 0]]],
  ['tile-mix', 720, 480, ['dex'], 'disco', 'disco', 11.2, [[0.5, F + 1.2, 2.9], [0, F + 1.3, 0]]],
  ['tile-videos', 720, 480, ['kenzo', 'ole'], 'hiphop', 'city', 25.3, [[0.4, F + 0.7, 4.1], [0, F + 1.1, 0]]],
  ['tile-radio', 720, 480, ['rico'], 'pop', 'arena', 13.1, [[0.5, F + 1.35, 2.7], [0, F + 1.32, 0]]],
  ['tile-dancers', 720, 480, ['zotik', 'kiki', 'sepp'], 'kids', 'aurora', 7.2, [[0, F + 1.0, 4.2], [0, F + 1.2, 0]]],
  ['tile-mine', 900, 360, ['luz', 'dolly'], 'latin', 'beach', 12.2, [[-0.4, F + 1.0, 3.7], [0, F + 1.28, 0]]],
];
(async () => {
  fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const kinds = only.some(k => k.includes('-')) ? only.map(k => k.split('-')[0]).concat('dance') : only.length ? only : ['pic', 'track', 'dance', 'tile', 'card'], page = async () => { const p = await b.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1.75 }); p.on('pageerror', e => console.log('FEHLER', e.message));
    await p.route('**/bilder.html', r => r.fulfill({ contentType: 'text/html', body: '<body style="margin:0;background:#000"><canvas id="c"></canvas>' + ['dancers', 'core', 'dances', 'sound', 'tracks', 'songs-data', 'songs', 'view'].map(n => `<script src="js/${n}.js"></script>`).join('') }));
    await p.goto(base + 'groove-arena/bilder.html'); await p.evaluate(() => { window.GA_STILL = true; return GAView.init(document.getElementById('c'), { keep: true }); }); return p; };
  const shoot = async (p, [name, w, h, ids, style, world, t, cam, neutral, dance], file, q) => { await p.setViewportSize({ width: w, height: h });
    const url = await p.evaluate(async ([w, h, ids, style, world, t, cam, neutral, q, jpg, dance]) => { const V = GAView; V.resize(w, h); await V.setCrew(ids.map(i => GADancers.byId(i)), style, world); V.energy(1); const ch = GACore.choreograph({ id: 'bild' + ids[0] + style, dur: 300, bpm: 120, beat0: 0, style, dance }); if (dance) { let bt = 0; const ms = GADances.moves(GADances.byId(dance), 'c'), want = { babydoll: ['Sternsprung', 1], callme: ['Ruf mich an', 2], moskau: ['Hey und Klatsch', 1], ketchup: ['Stirn, Nacken, Knie', 1], macarena: ['Schultern und Kopf', 2], single: ['Ring zeigen', 0], cupid: ['Kicks', 0], alive: ['Zeig zum Himmel', 0], jerusalema: ['Fuß tippen vorn', 0], locomotion: ['Lokomotive', 0] }[dance]; let bs = -1; if (want) { let q = 0; for (const m of ms) { if (m.n === want[0]) { t = (5 * 8 + q + want[1]) * .5; bs = 1e9; break; } q += m.b; } } ms.slice(0, 4).forEach(m => { m.keys.forEach(([u, p]) => { const s = Math.min(Math.max(p.aEL, p.aER), 150) + Math.min(p.aEL, p.aER) * .5 + (p.kL + p.kR) * .15 - (Math.abs(p.ry || 0) > 60 ? 80 : 0); if (s > bs) { bs = s; t = (5 * 8 + bt + u) * .5; } }); bt += m.b; }); }
      for (let i = 0; i < 26; i++) { const u = t - .65 + i / 40; V.pose(neutral ? GACore.idle(.5, null) : GACore.at(ch, u).pose, 1 / 40); V.beat(.1); } if (cam === 'kopf') { const g = V.stage.crew[0].g, v = new V.stage.THREE.Vector3(); g.updateMatrixWorld(true); g.traverse(o => { if (o.isBone && o.name === 'Head') o.getWorldPosition(v); }); const y = v.y + (ids[0] === 'nova' ? .1 : ids[0] === 'zotik' ? .11 : .08); cam = [[v.x + .12, y + .03, v.z + (ids[0] === 'nova' ? .74 : .86)], [v.x, y, v.z]]; } if (cam) V.stage.shoot(cam); V.stage.render(.6, .01); if (!neutral) V.stage.render(.016, .01); await document.fonts.ready; V.stage.render(.016, .01);
      const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(document.getElementById('c'), 0, 0, w, h); return c.toDataURL(jpg ? 'image/jpeg' : 'image/webp', q); }, [w, h, ids, style, world, t, cam, neutral, q || .82, /jpg$/.test(file || ''), dance || '']);
    fs.writeFileSync(file || out + '/' + name + '.webp', Buffer.from(url.split(',')[1], 'base64')); console.log(name); };
  const p0 = await page(), jobs = [], T = await p0.evaluate(() => GATracks.ALL.map(t => [t.id, t.style, t.world, t.dance])), D = await p0.evaluate(() => GADancers.PRESETS.map(d => d.id)), BY = await p0.evaluate(() => GADancers.BY_STYLE);
  if (kinds.includes('pic')) D.forEach((id, i) => jobs.push(['pic-' + id, 192, 192, [id], 'pop', ['arena', 'space', 'beach', 'city'][i % 4], 4, 'kopf', true]));
  if (kinds.includes('track')) T.forEach(([id, style, world], i) => jobs.push(['track-' + id, 480, 480, [{ mitternacht: 'nova', polarfeuer: 'frieda', konfetti: 'bruno' }[id] || BY[style]], style, world, 8.7 + i * 2.5, [[i % 2 ? 0.7 : -0.7, F + 0.85, 3.5], [0, F + 1.16, 0]]]));
  // Kult-Tänze: die Vortänzerin des Stils im typischsten Move (erster Refrain-Move, größte Armbewegung)
  if (kinds.includes('dance')) (await p0.evaluate(() => GADances.LIST.map(d => [d.id, d.style]))).forEach(([id, style], i) => jobs.push(['dance-' + id, 360, 360, [[BY[style], 'mila', 'rico', 'toni', 'luz', 'nova', 'bruno', 'frieda', 'ole'][i % 9]], style, ['arena', 'disco', 'city', 'space', 'beach', 'aurora'][i % 6], 0, [[i % 2 ? 0.5 : -0.5, F + 0.95, 3.4], [0, F + 1.08, 0]], false, id]));
  if (kinds.includes('tile')) jobs.push(...TILES);
  if (only.some(k => k.includes('-'))) jobs.splice(0, jobs.length, ...jobs.filter(j => only.includes(j[0])));   // einzelne Bilder: dance-gangnam track-ricardo …
  await Promise.all([p0, await page(), await page()].map(async p => { let j; while ((j = jobs.shift())) await shoot(p, j); }));
  if (kinds.includes('card')) { await shoot(p0, ['card', 1200, 750, ['mila', 'kenzo', 'yuna'], 'pop', 'arena', 13.1, [[0, F + 1.0, 4.3], [0, F + 0.72, 0]]], '/tmp/ga-card.png.jpg', .95);
    const c = await b.newPage({ viewport: { width: 1200, height: 750 } }), im = fs.readFileSync('/tmp/ga-card.png.jpg').toString('base64'), ft = fs.readFileSync(dir + '/fonts/red-hat-display.woff2').toString('base64');
    await c.setContent(`<style>@font-face{font-family:R;src:url(data:font/woff2;base64,${ft});font-weight:300 900}body{margin:0;width:1200px;height:750px;background:url(data:image/jpeg;base64,${im}) center/cover;position:relative;font:italic 900 148px/.82 R;letter-spacing:-.05em;color:#fff;text-transform:uppercase}div{position:absolute;inset:0;background:linear-gradient(0deg,rgba(7,6,13,.96),rgba(7,6,13,.7) 26%,transparent 50%)}h1{font:inherit;position:absolute;left:0;right:0;text-align:center;bottom:36px;margin:0}span{color:#d9ff43;display:block}</style><div></div><h1>Groove<span>Arena</span></h1>`); await c.evaluate(() => document.fonts.ready);
    await c.screenshot({ path: dir + '/card.jpg', type: 'jpeg', quality: 84 }); }
  await b.close();
})();
