/* Groove Arena – Bewegungs-Controller über WebHID: Wii-Remote (auch über die Mayflash DolphinBar im Modus 4 oder per Bluetooth),
 * PlayStation Move (PS3/PS4-Modell, per Bluetooth gekoppelt), DualShock 4 / DualSense (USB oder Bluetooth) und Joy-Con / Pro Controller.
 * Die Beschleunigung geht in denselben Verlauf wie der Handy-Sensor (GASense.Motion), die Wertung bleibt also gleich.
 * Tasten von Wii-Remote und Move steuern zusätzlich die Menüs (GARemote.gamepad() sieht aus wie ein Standard-Gamepad).
 * Nur Chrome/Edge am PC und die Windows-App (WebHID); auf Handys bleibt Kamera bzw. Handy-Sensor.
 *   GARemote.supported()  → WebHID vorhanden?
 *   GARemote.connect()    → Auswahlfenster des Browsers (nur nach einem Klick), gekoppelte Controller verbinden
 *   GARemote.list()       → [{ name, kind, active, live }]; GARemote.onChange = fn
 * Zum Testen: GARemote._wii / _joy / _move / _ds4 / _ds5 (DataView, …) rechnen einen Eingabe-Bericht in Rohwerte um. */
(function () {
  'use strict';
  const NINTENDO = 0x057e, SONY = 0x054c, G = 9.81;
  const WII = [0x0306, 0x0330], JOY = { 0x2006: 'Joy-Con (L)', 0x2007: 'Joy-Con (R)', 0x2009: 'Pro Controller' };
  const MOVE = { 0x03d5: 'PlayStation Move', 0x0c5e: 'PlayStation Move' }, DS4 = { 0x05c4: 'DualShock 4', 0x09cc: 'DualShock 4' }, DS5 = { 0x0ce6: 'DualSense', 0x0df2: 'DualSense Edge' };
  const devs = new Map();   // HIDDevice → { name, kind, last, base, btn }
  const R = { onChange: null };
  const hid = () => (typeof navigator !== 'undefined' && navigator.hid) || null;
  R.supported = () => !!hid();

  // Rohwerte → Bewegung in m/s²: Betrag der Beschleunigung gegen den langsam mitlaufenden Ruhewert (= 1 g). So braucht kein Gerät eine Skala.
  function motion(info, v) { if (!v) return null; const n = Math.hypot(v[0], v[1], v[2]); if (!(n > 0)) return null; if (!info.base) info.base = n; const d = n / info.base - 1; info.base += (n - info.base) * (Math.abs(d) < .25 ? .02 : .001); return Math.abs(d) * G; }   // Ruhewert lernt fast nur in ruhigen Momenten
  // Wii-Remote, Bericht 0x31 (Tasten + Beschleunigung): Bytes 0–1 Tasten, 2–4 = X/Y/Z (8 Bit, Ruhe ≈ 0x80)
  function wii(dv) { if (dv.byteLength < 5) return null; return [dv.getUint8(2) - 0x80, dv.getUint8(3) - 0x80, dv.getUint8(4) - 0x80]; }
  const WII_BTN = dv => { const a = dv.getUint8(0), b = dv.getUint8(1); return { left: a & 1, right: a & 2, down: a & 4, up: a & 8, plus: a & 16, two: b & 1, one: b & 2, b: b & 4, a: b & 8, minus: b & 16, home: b & 128 }; };
  // Joy-Con / Pro Controller, Bericht 0x30: Bewegungsdaten ab Byte 12, 3 Proben à 6 × int16 (wir nehmen die neueste)
  function joy(dv) { if (dv.byteLength < 48) return null; const o = 36; return [dv.getInt16(o, true), dv.getInt16(o + 2, true), dv.getInt16(o + 4, true)]; }
  // PlayStation Move, Bericht 0x01: Tasten Bytes 0–3, Beschleunigung ab Byte 12 (zwei Halbbilder, wir nehmen das zweite ab 18).
  // PS3-Modell (0x03d5): vorzeichenlos um 0x8000, PS4-Modell (0x0c5e): vorzeichenbehaftet
  function move(dv, signed) { if (dv.byteLength < 24) return null; const r = o => signed ? dv.getInt16(o, true) : dv.getUint16(o, true) - 0x8000; return [r(18), r(20), r(22)]; }
  const MOVE_BTN = dv => { const b1 = dv.getUint8(0), b2 = dv.getUint8(1), b3 = dv.getUint8(2), b4 = dv.getUint8(3); return { select: b1 & 1, start: b1 & 8, tri: b2 & 16, circle: b2 & 32, cross: b2 & 64, square: b2 & 128, ps: b3 & 1, move: b4 & 64, t: b4 & 128 }; };
  // DualShock 4: USB-Bericht 0x01 Beschleunigung ab Byte 18, Bluetooth-Bericht 0x11 zwei Bytes später
  function ds4(dv, bt) { const o = bt ? 20 : 18; if (dv.byteLength < o + 6) return null; return [dv.getInt16(o, true), dv.getInt16(o + 2, true), dv.getInt16(o + 4, true)]; }
  // DualSense: USB-Bericht 0x01 Beschleunigung ab Byte 21, Bluetooth-Bericht 0x31 ein Byte später
  function ds5(dv, bt) { const o = bt ? 22 : 21; if (dv.byteLength < o + 6) return null; return [dv.getInt16(o, true), dv.getInt16(o + 2, true), dv.getInt16(o + 4, true)]; }
  R._wii = wii; R._joy = joy; R._move = move; R._ds4 = ds4; R._ds5 = ds5; R._motion = motion; R._wiiBtn = WII_BTN; R._moveBtn = MOVE_BTN;

  function push(m) { const M = window.GASense && window.GASense.Motion; if (!M || m == null || !isFinite(m)) return; M.push(performance.now() / 1000, m, 'hid'); }
  function read(info, id, dv) {
    switch (info.kind) {
      case 'wii': if (id < 0x30 || id > 0x3f) return null; if (dv.byteLength >= 2) info.btn = WII_BTN(dv); return id === 0x31 || id === 0x33 || id === 0x35 || id === 0x37 ? wii(dv) : null;
      case 'move': if (id !== 0x01) return null; info.btn = MOVE_BTN(dv); return move(dv, info.signed);
      case 'ds4': return id === 0x01 ? ds4(dv, false) : id === 0x11 ? ds4(dv, true) : null;
      case 'ds5': return id === 0x01 ? ds5(dv, false) : id === 0x31 ? ds5(dv, true) : null;
      default: return id === 0x30 ? joy(dv) : null;
    }
  }
  let joyCount = 0;
  async function joySub(d, cmd, arg) {   // Unterbefehl über Bericht 0x01 (Zähler, neutrale Vibration, Befehl, Wert)
    const b = new Uint8Array(48); b[0] = (joyCount++) & 0xf; b.set([0x00, 0x01, 0x40, 0x40, 0x00, 0x01, 0x40, 0x40], 1); b[9] = cmd; b[10] = arg;
    await d.sendReport(0x01, b);
  }
  const moveLed = d => d.sendReport(0x06, new Uint8Array([0x00, 0xff, 0x1e, 0x8c, 0x00, 0x00, 0x00, 0x00])).catch(() => { });   // Kugel leuchtet magenta
  async function setup(d) {
    if (devs.has(d)) return;
    const v = d.vendorId, p = d.productId;
    const kind = v === NINTENDO ? (WII.includes(p) ? 'wii' : 'joy') : MOVE[p] ? 'move' : DS4[p] ? 'ds4' : DS5[p] ? 'ds5' : '';
    if (!kind) return;
    if (!d.opened) await d.open();
    const info = { name: kind === 'wii' ? 'Wii-Remote' : JOY[p] || MOVE[p] || DS4[p] || DS5[p] || d.productName || 'Controller', kind, last: 0, base: 0, btn: null, signed: p === 0x0c5e, active: ![...devs.values()].some(i => i.active) };
    devs.set(d, info);
    d.addEventListener('inputreport', e => {
      const m = motion(info, read(info, e.reportId, e.data));
      if (m == null) return; info.last = performance.now();
      if (info.active) push(m);   // ein Tänzer: der erste Controller zählt (weitere als Ersatz)
    });
    try {
      if (kind === 'wii') {
        await d.sendReport(0x11, new Uint8Array([0x10]));         // LED 1 an (zeigt: verbunden)
        await d.sendReport(0x12, new Uint8Array([0x04, 0x31]));   // Daten dauerhaft senden, Modus 0x31 (Tasten + Beschleunigung)
      } else if (kind === 'joy') {
        await joySub(d, 0x40, 0x01);   // Bewegungssensor an
        await joySub(d, 0x03, 0x30);   // volle Rate (Bericht 0x30)
        await joySub(d, 0x30, 0x01);   // Spieler-LED 1
      } else if (kind === 'move') { await moveLed(d); info.led = setInterval(() => moveLed(d), 4000); }   // Move braucht die Farbe alle paar Sekunden neu
      else if (kind === 'ds4') await d.receiveFeatureReport(0x02).catch(() => { });   // Bluetooth: schaltet auf den vollen Bericht 0x11 mit Bewegungsdaten
      else if (kind === 'ds5') await d.receiveFeatureReport(0x05).catch(() => { });   // Bluetooth: schaltet auf den vollen Bericht 0x31
    } catch (e) { /* manche Nachbauten antworten nicht – Daten kommen trotzdem, sonst zeigt die Liste „keine Daten“ */ }
    if (R.onChange) R.onChange();
  }
  const FILTERS = [{ vendorId: NINTENDO }].concat(Object.keys(Object.assign({}, MOVE, DS4, DS5)).map(p => ({ vendorId: SONY, productId: +p })));
  R.connect = async function () {
    const H = hid(); if (!H) throw new Error('nohid');
    const sel = await H.requestDevice({ filters: FILTERS });
    for (const d of sel) await setup(d);
    return R.list();
  };
  // Schon einmal freigegebene Controller (z. B. DolphinBar) beim Start automatisch verbinden
  R.restore = async function () { const H = hid(); if (!H || !H.getDevices) return []; for (const d of await H.getDevices()) await setup(d).catch(() => { }); return R.list(); };
  R.list = () => [...devs.values()].map(i => ({ name: i.name, kind: i.kind, active: i.active, live: performance.now() - i.last < 1500 }));
  R.any = () => devs.size > 0;
  // Tasten von Wii-Remote (waagerecht wie beim Tanzen: Steuerkreuz, A = OK, B/– = Zurück, + = Pause) und Move (✕/Move = OK, ○ = Zurück, Start = Pause)
  // als Standard-Gamepad (Knopf 0 = OK, 1 = Zurück, 2 = Vorhören, 9 = Start, 12–15 = Steuerkreuz) – app.js nimmt das wie einen echten Controller
  R.gamepad = function () {
    for (const i of devs.values()) { const b = i.btn; if (!b || performance.now() - i.last > 3000) continue;
      const k = i.kind === 'wii' ? [b.a || b.two, b.b || b.minus || b.one, 0, 0, 0, 0, 0, 0, 0, b.plus || b.home, 0, 0, b.up, b.down, b.left, b.right] : [b.cross || b.move, b.circle, b.square || b.tri, 0, 0, 0, 0, 0, 0, b.start || b.ps, 0, 0, 0, 0, 0, 0];
      return { connected: true, id: i.name, axes: [0, 0], buttons: k.map(x => ({ pressed: !!x, value: x ? 1 : 0 })) }; }
    return null;
  };
  if (hid()) hid().addEventListener('disconnect', e => { const i = devs.get(e.device); if (!i) return; clearInterval(i.led); devs.delete(e.device); if (i.active) { const n = devs.values().next(); if (!n.done) n.value.active = true; } if (R.onChange) R.onChange(); });
  window.GARemote = R;
})();
