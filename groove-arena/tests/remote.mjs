// Groove Arena – Wii-Remote / Joy-Con über WebHID (remote.js) mit nachgebildeten Controllern. Start: Server im Repo-Ordner, dann
//   node groove-arena/tests/remote.mjs [Screenshot-Ordner] [Basis-URL]
// Prüft die Umrechnung der Bewegungsberichte, das Einschalten der Sensoren (Wii 0x12/0x31, Joy-Con 0x40/0x03),
// den Verbinden-Ablauf in der Vorbereitung und dass die Bewegung in die Wertung (GASense.Motion) läuft.
import { chromium } from 'playwright';
import { stub } from './stubs.mjs';
const OUT = process.argv[2] || '', BASE = process.argv[3] || 'http://localhost:8766/';
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' }); await stub(ctx);
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FEHL ') + m); if (!c) fails++; };
await ctx.addInitScript(() => {
  // Nachgebildetes WebHID: eine Wii-Remote (DolphinBar Modus 4 meldet sich genauso) und ein Joy-Con (R)
  function dev(productId, productName) {
    const ls = [], d = { vendorId: 0x057e, productId, productName, opened: false, sent: [],
      async open() { this.opened = true; }, async sendReport(id, data) { this.sent.push([id, Array.from(data).slice(0, 11)]); },
      addEventListener(t, f) { if (t === 'inputreport') ls.push(f); },
      emit(reportId, bytes) { const dv = new DataView(new Uint8Array(bytes).buffer); ls.forEach(f => f({ reportId, data: dv, device: d })); } };
    return d;
  }
  const wii = dev(0x0306, 'Nintendo RVL-CNT-01'), joy = dev(0x2007, 'Joy-Con (R)');
  window.__hid = { wii, joy, pick: [wii] };
  Object.defineProperty(navigator, 'hid', { value: { requestDevice: async () => window.__hid.pick, getDevices: async () => [], addEventListener() {} } });
  // Schütteln: Wii-Remote abwechselnd 1 g und 2,5 g auf Z
  let k = 0; setInterval(() => { if (!wii.opened) return; k++; wii.emit(0x31, [0, 0, 0x80, 0x80, k % 2 ? 0x80 + 0x19 : 0x80 + 0x3e]); }, 30);
});
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(BASE + 'groove-arena/index.html?lowfx'); await p.waitForSelector('#sTitle.on', { timeout: 20000 });
// Umrechnung
const conv = await p.evaluate(() => {
  const R = window.GARemote, dv = a => new DataView(new Uint8Array(a).buffer);
  // Betrag gegen den gelernten Ruhewert: erst 20 Berichte in Ruhe (1 g), dann einer mit 2 g → 9,81 m/s²
  const run = (rest, shake) => { const i = {}; let s = 0; for (let k = 0; k < 20; k++) s = R._motion(i, rest()); return [s, R._motion(i, shake())]; };
  const i16 = (len, off, g, scale, signed) => () => { const a = new Uint8Array(len), v = new DataView(a.buffer); const x = Math.round(g * scale); if (signed) v.setInt16(off + 4, x, true); else { v.setUint16(off, 0x8000, true); v.setUint16(off + 2, 0x8000, true); v.setUint16(off + 4, 0x8000 + x, true); } return v; };
  const j = g => () => R._joy(i16(48, 36, g, 1 / 0.000244, true)());
  return {
    wii: run(() => R._wii(dv([0, 0, 0x80, 0x80, 0x80 + 0x19])), () => R._wii(dv([0, 0, 0x80, 0x80, 0x80 + 0x32]))),
    joy: run(j(1), j(2)),
    move3: run(() => R._move(i16(30, 18, 1, 4300, false)(), false), () => R._move(i16(30, 18, 2, 4300, false)(), false)),
    move4: run(() => R._move(i16(30, 18, 1, 4300, true)(), true), () => R._move(i16(30, 18, 2, 4300, true)(), true)),
    ds4: run(() => R._ds4(i16(64, 18, 1, 8192, true)(), false), () => R._ds4(i16(64, 18, 2, 8192, true)(), false)),
    ds4bt: run(() => R._ds4(i16(77, 20, 1, 8192, true)(), true), () => R._ds4(i16(77, 20, 2, 8192, true)(), true)),
    ds5: run(() => R._ds5(i16(63, 21, 1, 8192, true)(), false), () => R._ds5(i16(63, 21, 2, 8192, true)(), false)),
    btn: R._wiiBtn(dv([0x08 | 0x10, 0x08])), mbtn: R._moveBtn(dv([0x08, 0x40, 0, 0x40]))
  };
});
for (const k of ['wii', 'joy', 'move3', 'move4', 'ds4', 'ds4bt', 'ds5']) { const [st, sh] = conv[k]; ok(st < 0.05 && Math.abs(sh - 9.81) < 0.1, k + ': Ruhe = 0, 2 g = 9,81 m/s² (' + st.toFixed(2) + ' / ' + sh.toFixed(2) + ')'); }
ok(conv.btn.up && conv.btn.plus && conv.btn.a && !conv.btn.b, 'Wii-Tasten: Steuerkreuz hoch, +, A'); ok(conv.mbtn.start && conv.mbtn.cross && conv.mbtn.move, 'Move-Tasten: Start, ✕, Move');
// Vorbereitung → Eingabe „Wii-Remote / Joy-Con“ → verbinden
await p.keyboard.press('Enter'); await p.waitForSelector('#sMenu.on');
await p.click('[data-go="songs"]'); await p.waitForSelector('#grid .card', { timeout: 10000 });
await p.click('#grid .card >> nth=0'); await p.waitForSelector('#sPrep.on');
ok(await p.locator('#pInput .sg[data-v="remote"]').count() === 1 && /Move/.test(await p.textContent('#pInput .sg[data-v="remote"]')), 'Eingabe „🎮 Wii / Move / Controller“ angeboten (WebHID vorhanden)');
await p.click('#pInput .sg[data-v="remote"]'); await p.waitForSelector('#pRemoteTip:not([hidden])');
await p.click('#remConnect'); await p.waitForTimeout(4000);
const st = await p.evaluate(() => ({ sent: window.__hid.wii.sent, list: document.getElementById('remList').textContent, buf: GASense.Motion.buf.length, alive: GASense.Motion.alive(), max: Math.max(...GASense.Motion.buf.slice(-20).map(x => x.m)) }));
ok(JSON.stringify(st.sent) === JSON.stringify([[0x11, [0x10]], [0x12, [0x04, 0x31]]]), 'Wii-Remote: LED 1 und Bewegungsdaten eingeschaltet ' + JSON.stringify(st.sent));
ok(/Wii-Remote – Bewegung kommt an · zählt/.test(st.list), 'Liste: ' + st.list);
ok(st.buf > 10 && st.alive && st.max > 10 && st.max < 16, 'Bewegung landet im Verlauf der Wertung (max ' + (st.max || 0).toFixed(1) + ' m/s²)');
if (OUT) await p.screenshot({ path: OUT + '/ga-remote.png' });
// Joy-Con dazu: Bewegungssensor + volle Rate per Unterbefehl, zählt nicht doppelt
await p.evaluate(async () => { window.__hid.pick = [window.__hid.joy]; await GARemote.connect(); });
const js = await p.evaluate(() => ({ sent: window.__hid.joy.sent.map(x => [x[0], x[1][9], x[1][10]]), list: GARemote.list().map(r => r.name + (r.active ? '*' : '')).join(',') }));
ok(JSON.stringify(js.sent) === JSON.stringify([[1, 0x40, 1], [1, 0x03, 0x30], [1, 0x30, 1]]), 'Joy-Con: Sensor an, Bericht 0x30, LED ' + JSON.stringify(js.sent));
ok(js.list === 'Wii-Remote*,Joy-Con (R)', 'zwei Controller, der erste zählt: ' + js.list);
// Wii-Tasten steuern die Menüs wie ein Gamepad (A = OK)
{ const g = await p.evaluate(() => { const w = window.__hid.wii; w.emit(0x31, [0, 0x08, 0x80, 0x80, 0x99]); const x = GARemote.gamepad(); return x && x.buttons[0].pressed && !x.buttons[1].pressed; }); ok(g, 'Wii-Remote: A-Taste als Gamepad-Knopf 0'); }
// PlayStation Move: per Bluetooth gekoppelt, Kugel leuchtet, Bewegung kommt an
await p.evaluate(async () => { const ls = [], d = { vendorId: 0x054c, productId: 0x03d5, productName: 'Motion Controller', opened: false, sent: [], async open() { this.opened = true; }, async sendReport(id, data) { this.sent.push([id, Array.from(data)]); }, async receiveFeatureReport() { return new DataView(new ArrayBuffer(1)); }, addEventListener(t, f) { if (t === 'inputreport') ls.push(f); }, emit(reportId, bytes) { ls.forEach(f => f({ reportId, data: new DataView(bytes.buffer), device: d })); } };
  window.__hid.move = d; window.__hid.pick = [d]; await GARemote.connect(); const rep = g => { const a = new Uint8Array(48), v = new DataView(a.buffer); v.setUint16(18, 0x8000, true); v.setUint16(20, 0x8000, true); v.setUint16(22, 0x8000 + Math.round(g * 4300), true); return a; }; for (let k = 0; k < 10; k++) d.emit(0x01, rep(1)); d.emit(0x01, rep(2.2)); });
{ const mv = await p.evaluate(() => ({ list: GARemote.list().map(r => r.name).join(','), led: window.__hid.move.sent[0] })); ok(/PlayStation Move/.test(mv.list) && mv.led && mv.led[0] === 6, 'PlayStation Move verbunden, Kugel-Farbe gesetzt: ' + mv.list); }
ok(!errs.length, 'keine Fehler ' + errs.join(' | '));
await b.close(); console.log(fails ? fails + ' Fehler' : 'alles ok'); process.exit(fails ? 1 : 0);
