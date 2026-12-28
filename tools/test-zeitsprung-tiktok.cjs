// Test des TikTok-LIVE-Modus in ZEITSPRUNG (zeitsprung/tiktok.js) mit der echten Brücke (tools/tiktok-bridge.mjs --test).
//   NODE_PATH=$(npm root -g) node tools/test-zeitsprung-tiktok.cjs [Screenshot-Ordner]
const path = require('path'), fs = require('fs'), http = require('http'), os = require('os');
const { spawn } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), SHOTS = process.argv[2] || '';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FEHL ') + m); if (!c) fails++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };

(async () => {
  const srv = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.statusCode = 404; return r.end(); }
    r.setHeader('Content-Type', TYPES[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r);
  }).listen(0, '127.0.0.1');
  await new Promise(r => srv.once('listening', r));
  const base = 'http://127.0.0.1:' + srv.address().port, port = 21900 + Math.floor(Math.random() * 500), cfg = path.join(os.tmpdir(), 'eg-zst-' + port + '.json');
  const bridge = spawn(process.execPath, [path.join(__dirname, 'tiktok-bridge.mjs'), '--test', '--port', String(port), '--config', cfg], { stdio: 'ignore' });
  await sleep(700);
  const sock = new WebSocket('ws://127.0.0.1:' + port); await new Promise((a, b) => { sock.onopen = a; sock.onerror = b; });
  const send = ev => sock.send(JSON.stringify({ type: 'inject', ev })), chat = (user, text) => send({ type: 'chat', user, handle: user.toLowerCase(), text });
  const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }), errs = [];
  // win = true: wie windows/TikTok.cs – stream-tiktok.js direkt im Spielfenster, sonst über stream.html
  async function open({ win = true, w = 1280, h = 720, live = { time: 20, auto: 0 } } = {}) {
    const c = await b.newContext({ viewport: { width: w, height: h } }); await c.route(/^https:/, r => r.abort());
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(l => { if (!localStorage.getItem('zs-live')) { localStorage.setItem('zs-settings', '{"quality":"low","voice":false}'); localStorage.setItem('zs-live', JSON.stringify(l)); } }, live);
    if (win) await p.addInitScript({ content: `if (window === window.top) { window.EG_TIKTOK_EMBED = ${JSON.stringify({ ws: 'ws://127.0.0.1:' + port, id: 'zeitsprung', title: 'ZEITSPRUNG', setup: false, view: 'all' })};\n${fs.readFileSync(path.join(ROOT, 'stream-tiktok.js'), 'utf8')}\n}` });
    await p.goto(win ? base + '/zeitsprung/?menu' : `${base}/stream.html?game=zeitsprung&tiktok=ws://127.0.0.1:${port}&layout=full&format=9x16`);
    let g = p; if (!win) { await p.waitForSelector('#game[src]'); g = await (await p.$('#game')).contentFrame(); }
    await g.waitForFunction(() => window.ZEITSPRUNG && ['title', 'menu'].includes(ZEITSPRUNG.view), null, { timeout: 90000 });
    if (!win) await g.evaluate(() => document.getElementById('pressStart').click());
    return { p, g, c };
  }
  const set = (g, id, v) => g.evaluate(([i, x]) => { const e = document.getElementById(i); e.value = x; e.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]);
  const click = (g, id) => g.evaluate(i => document.getElementById(i).click(), id);
  async function start(g, ed, mode, kind) {
    await g.evaluate(i => { const c = document.querySelectorAll('.card')[i]; c.click(); c.classList.contains('active') || c.click(); }, ed);
    await click(g, 'menuPlay'); await g.waitForFunction(i => document.getElementById('optMode').options.length > 1 && (i === 0 || ZEITSPRUNG.show.edition), ed, { timeout: 40000 }); await sleep(300);
    await set(g, 'optLive', mode); if (kind) await set(g, 'optMode', kind);
    await click(g, 'setupStart');
  }
  const wait = (g, ph) => g.waitForFunction(x => document.getElementById('livePanel').dataset.phase === x && !document.getElementById('livePanel').hidden, ph, { timeout: 60000 });
  const fd = 'document.getElementById("show").contentDocument', info = g => g.evaluate(() => ({ head: lvHead.textContent, sub: lvSub.textContent, s: +lvStudio.textContent, c: +lvChat.textContent, best: [...document.querySelectorAll('#lvTop li')].map(x => x.innerText.replace(/\s+/g, ' ')), bars: !lvBars.hidden }));
  const answer = (g, i) => g.evaluate(k => { const d = document.getElementById('show').contentDocument, w = d.getElementById('timelineWrap'); [...d.querySelectorAll(w.classList.contains('hidden') ? '#quizOptions button' : '#timeline .slot')][k].click(); }, i);
  const next = g => g.evaluate(() => document.getElementById('show').contentDocument.getElementById('next').click());
  const solution = g => g.evaluate(() => { const d = document.getElementById('show').contentDocument, w = d.getElementById('timelineWrap'); return w.classList.contains('hidden') ? [...d.querySelectorAll('#quizOptions button')].map((x, i) => x.classList.contains('correct') ? i : -1).filter(i => i >= 0) : d.getElementById('timeline').dataset.ok.split(',').map(Number); });
  const until = async (f, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return true; await sleep(100); } return false; };
  try {
    // ---------- Windows-App: Studio gegen Chat ----------
    let { p, g, c } = await open();
    ok(await g.evaluate(async () => { const { parseAnswer: f, scoreAnswer: s } = await import('./tiktok.js'); const o = ['1989', '1990', 'Die Beatles', 'Queen'];
      return f('b', o) === 1 && f('C!!', o) === 2 && f('Antwort D', o) === 3 && f('aaaa', o) === 0 && f('2', o) === 1 && f('1990', o) === 1 && f('ich glaube die Beatles', o) === 2 && f('aber hallo', o) === -1 && f('a b c d', o) === -1 && f('😂', o) === -1 && f('2', ['4', '3', '2', '1']) === 2 && f('3', [], 4) === 2 && f('5', [], 4) === -1
        && s(0, 1, 1) === 200 && s(1, 1, 1) === 100 && s(1, 3, 1) === 150 && s(0, 5, 2) === 600; }), 'Antworten erkennen (A–D, Zahlen, Text) und Punkte berechnen');
    ok(await g.evaluate(() => Object.keys(EasyGamesStream.defaults).length === 0 && EasyGamesStream.onEvent({ type: 'chat', user: 'x', text: 'a' }) === false), 'ohne LIVE-Modus bleibt die gewohnte TikTok-Steuerung');
    await click(g, 'menuLive'); ok(await until(() => g.evaluate(() => /verbunden\. Der Chat/.test(lsStatus.textContent))), 'Verbindung zur Brücke wird angezeigt'); if (SHOTS) await p.screenshot({ path: path.join(SHOTS, 'live-einstellungen.png') });
    await click(g, 'lsClose'); await start(g, 1, 'duell'); await wait(g, 'open'); await sleep(1500);
    ['a', 'B', 'c', '4'].forEach((t, i) => chat('Fan' + i, t)); chat('Fan0', 'b'); chat('Quassel', 'hallo zusammen');
    ok(await until(async () => /^4 Antworten/.test((await info(g)).sub)), 'vier Zuschauer antworten, Plaudern und zweite Antwort zählen nicht');
    ok(!(await info(g)).bars, 'Verteilung bleibt bis zur Auflösung geheim');
    await answer(g, 0); await sleep(200);
    ok(await g.evaluate(`!${fd}.querySelector('#quizOptions .correct') && !!${fd}.querySelector('.zs-locked')`), 'Studio-Antwort wird nur eingeloggt');
    send({ type: 'gift', user: 'Gönner', gift: 'Doughnut', count: 1, diamonds: 30 });
    ok(await until(async () => (await info(g)).bars), 'Geschenk Doughnut zeigt die Chat-Stimmung');
    send({ type: 'gift', user: 'Gönner', gift: 'Hand Heart', count: 1, diamonds: 100 });
    ok(await until(() => g.evaluate(() => /2× Punkte/.test(lvBadges.textContent))), 'Geschenk Hand Heart verdoppelt die Punkte');
    ok(await g.evaluate(() => document.querySelectorAll('#liveCards .lv-card').length === 2 && !document.querySelector('.tt-feed div')), 'Geschenke nur einmal eingeblendet');
    if (SHOTS) await p.screenshot({ path: path.join(SHOTS, 'live-duell.png') });
    await click(g, 'lvResolve'); await wait(g, 'reveal'); await sleep(200);
    let i1 = await info(g), sol = await solution(g);
    ok(/^1 von 4 richtig/.test(i1.head) && i1.best[0].includes('Fan' + sol[0]), 'Auflösung: genau die richtige Antwort bekommt Punkte (' + i1.best[0] + ')');
    ok(i1.s === (sol[0] === 0 ? 1 : 0), 'Studio-Punkt stimmt');
    ok(await g.evaluate(() => { const b = JSON.parse(localStorage.getItem('eg-zst-live-best')); return Object.keys(b).length === 4 && Object.values(b).filter(x => x.p === 10).length === 3 && !b['gönner']; }), 'Bestenliste gespeichert, Geschenke bringen keine Punkte');
    // Uhr läuft ab: erst Nachfrist, dann ist das Studio dran
    await next(g); await wait(g, 'open'); await sleep(1400); chat('Fan1', 'a'); await sleep(300);
    await wait(g, 'studio'); ok(true, 'Zeit abgelaufen: Chat zu, Studio wird gefragt'); await answer(g, 1); await wait(g, 'reveal'); ok(true, 'späte Studio-Antwort löst direkt auf');
    await c.close();

    // ---------- alle Ausgaben, Zeitstrahl-Modus: Lösung wird immer gefunden ----------
    ({ p, g, c } = await open());
    for (let e = 1; e <= 6; e++) {
      await start(g, e, 'duell', 'timeline'); await wait(g, 'open'); let good = true, tl = 0;
      for (let r = 0; r < 5; r++) {
        await sleep(1300); const n = await g.evaluate(() => { const m = /bis (\d+)/.exec(lvHead.textContent); return m ? +m[1] : 0; }); if (n) tl++;
        for (let k = 0; k < (n || 4); k++) chat('Tipp' + k, n ? String(k + 1) : 'abcd'[k]);
        await until(async () => new RegExp('^' + (n || 4) + ' Antworten').test((await info(g)).sub));
        const vis = await g.evaluate(() => { const w = document.getElementById('show').contentWindow, d = w.document; return [...d.querySelectorAll('#quizOptions button, #timeline .slot')].filter(x => x.offsetWidth).every(x => x.getBoundingClientRect().bottom <= w.innerHeight + 1); });
        await answer(g, 0); await click(g, 'lvResolve'); await wait(g, 'reveal'); await sleep(150);
        const s = await solution(g), i = await info(g); if (!s.length || !i.head.startsWith(s.length + ' von ') || !vis) { good = false; console.log('     ', e, r, n, s, i.head, 'sichtbar', vis); if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `fehler-${e}-${r}.png`) }); }
        if (SHOTS && r === 2) await p.screenshot({ path: path.join(SHOTS, `live-ausgabe${e}.png`) });
        if (await g.evaluate(() => ZEITSPRUNG.show.snap.finished) || !(await g.evaluate(() => liveFinal.hidden))) break;
        await next(g); await wait(g, 'open');
      }
      ok(good, `Ausgabe ${e}: Lösung und Zählung stimmen, Antworten im Bild (${tl} Zeitstrahlrunden)`);
      await click(g, 'btnHome'); await sleep(300);
    }
    ok(await g.evaluate(() => livePanel.hidden && ZEITSPRUNG.view === 'menu'), 'Hauptmenü beendet den LIVE-Modus');
    await c.close();

    // ---------- Stream-Overlay 9:16: Chat spielt allein bis zum Finale, automatisch weiter ----------
    ({ p, g, c } = await open({ win: false, w: 432, h: 768, live: { time: 20, auto: 1 } }));
    const names = await g.evaluate(() => JSON.stringify(ZEITSPRUNG.players)); await start(g, 1, 'chat'); await wait(g, 'open');
    let rounds = 0, inView = true;
    for (; rounds < 60 && await g.evaluate(() => liveFinal.hidden); rounds++) {
      await sleep(1300); for (let k = 0; k < 4; k++) chat('Zuschauer' + k, 'abcd'[(k + rounds) % 4]); await until(async () => /^4 Antworten/.test((await info(g)).sub), 3000);
      inView = inView && await g.evaluate(() => { const w = document.getElementById('show').contentWindow; return w.document.getElementById('quizOptions').getBoundingClientRect().bottom <= w.innerHeight + 1; });
      if (rounds === 0) { await answer(g, 0); await sleep(150); ok(await g.evaluate(() => livePanel.dataset.phase === 'open'), 'Chat allein: Klick des Streamers zählt nicht als Antwort'); }
      if (SHOTS && rounds === 1) await p.screenshot({ path: path.join(SHOTS, 'live-hochkant.png') });
      await click(g, 'lvResolve'); await wait(g, 'reveal');
      await until(() => g.evaluate(() => livePanel.dataset.phase === 'open' || !liveFinal.hidden), 12000);
    }
    // voller Zeitstrahl (8 Karten, 9 Lücken) muss auch hochkant und bei 720 Zeilen ins Bild passen
    const full = pg => pg.evaluate(() => { const w = document.getElementById('show').contentWindow, d = w.document, t = d.getElementById('timeline'); document.getElementById('liveFinal').hidden = true; setTimeout(() => { document.getElementById('liveFinal').hidden = false; }, 1500); d.getElementById('timelineWrap').classList.remove('hidden'); d.getElementById('quizOptions').classList.add('hidden'); d.getElementById('result').classList.add('hidden'); d.getElementById('next').classList.add('hidden');
      t.innerHTML = Array.from({ length: 8 }, (_, i) => '<button class="slot">+</button><div class="time-card"><span class="year">' + (1950 + i) + '</span><strong>Ein ziemlich langes Ereignis im Test</strong></div>').join('') + '<button class="slot">+</button>'; return [t.getBoundingClientRect().bottom, w.innerHeight]; });
    const f1 = await full(g); await sleep(200); if (SHOTS) await p.screenshot({ path: path.join(SHOTS, 'live-zeitstrahl-voll.png') }); ok(f1[0] <= f1[1], 'Hochkant: voller Zeitstrahl passt ins Bild (' + f1.map(Math.round) + ')');
    ok(inView, 'Hochkant: alle Antworten ohne Scrollen sichtbar');
    ok(await until(() => g.evaluate(() => !liveFinal.hidden)) && await g.evaluate(() => lfPodium.children.length === 3 && !!lfPodium.querySelector('.p1')), `Finale mit Siegertreppchen nach ${rounds} Runden, automatisch weitergespielt`);
    if (SHOTS) await p.screenshot({ path: path.join(SHOTS, 'live-finale.png') });
    await click(g, 'lfAgain'); await sleep(800);
    ok(await g.evaluate(n => ZEITSPRUNG.view === 'setup' && ZEITSPRUNG.players.map(x => x.name).join() === JSON.parse(n).map(x => x.name).join(), names), 'Neue Show: Vorbereitung offen, eigene Spieler wieder da');
    await c.close();

    // ---------- Gesamtmodus ----------
    ({ p, g, c } = await open({ live: { time: 20, auto: 1 } }));
    await g.evaluate(() => { optActs.value = '1'; optEditions.value = '3'; }); await start(g, 0, 'duell'); await set(g, 'optActs', '1');
    for (let a = 0; a < 3; a++) {
      await g.waitForFunction(() => ZEITSPRUNG.view === 'interlude', null, { timeout: 30000 }); await click(g, 'interGo'); await wait(g, 'open'); await sleep(1300); chat('Marathon', 'a');
      await until(async () => /^1 Antwort/.test((await info(g)).sub)); await answer(g, 0); await click(g, 'lvResolve'); await wait(g, 'reveal');
    }
    ok(await until(() => g.evaluate(() => !liveFinal.hidden && ZEITSPRUNG.view === 'interlude'), 25000), 'Gesamtmodus: Punkte über drei Akte, Finale am Ende');
    ok(await g.evaluate(() => /^\d+ Punkte · \d\/3/.test(lfPodium.querySelector('.p1 span:last-child').textContent)), 'Zuschauer behält seine Punkte über alle Akte');
    await c.close();
    ok(!errs.length, 'keine Skriptfehler' + (errs.length ? ': ' + [...new Set(errs)].join(' / ') : ''));
  } catch (e) { fails++; console.error('FEHL', e); }
  finally { await b.close(); bridge.kill(); srv.close(); sock.close(); try { fs.unlinkSync(cfg); } catch (_) {} }
  console.log(fails ? fails + ' Fehler' : 'Alles in Ordnung'); process.exit(fails ? 1 : 0);
})();
