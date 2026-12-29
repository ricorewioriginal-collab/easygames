'use strict';
/* Kart Rush: Weltentour – Host/Solo: Menü, Rennablauf, Splitscreen-HUD, Handy-Kopplung (PeerJS). Controller: controller.js */
const $ = id => document.getElementById(id);
const qp = new URLSearchParams(location.search);
const JOIN = (qp.get('join') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6), PH = qp.get('ph') || '', TV = qp.has('tv') || /SmartTV|Smart-TV|Tizen|Web0S|WebOS|NetCast|HbbTV|AFTS|AFTM|AFTB|AFTT|AFTN|Android TV|GoogleTV|AppleTV|BRAVIA|CrKey|Viera|Roku|VIDAA|Fire TV|FireTV/i.test(navigator.userAgent);
const NAMES = ['RicoReWi Music & Media', 'YourTime-FM', 'RapRadio 24', 'SchlagerPop 24', 'ChartRadio 24', 'ClubRadio 24', 'AnMaCha 24', 'RadioFloh!', 'RockRadio 24', 'ChristmasRadio 24', 'KultRadio 24', 'Zocker-FM', 'Special-Radio'];
// Bibliotheken zuerst aus ../vendor (offline, App), sonst vom CDN
const CDN = { peer: ['../vendor/peerjs-1.5.4.min.js', 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'], qr: ['../vendor/qrcode-generator-1.4.4.js', 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js'], jsqr: ['../vendor/jsqr-1.4.0.js', 'https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js'] };
const loadOne = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { s.remove(); rej(new Error('Laden fehlgeschlagen: ' + src)); }; document.head.appendChild(s); });
const loadScript = src => Array.isArray(src) ? src.reduce((p, u) => p.catch(() => loadOne(u)), Promise.reject()) : loadOne(src);
const loadGfx = () => import(new URL('gfx/ansicht.js?v=20261228-kr2', document.baseURI).href);
const BILD = (a, id) => 'assets/bilder/' + a + '-' + id + '.webp';
const peerCfg = () => { if (!PH) return {}; const [h, p] = PH.split(':'); return { host: h, port: +p || 9000, path: '/', secure: false }; };
const esc = s => String(s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
const fmtT = t => { if (t == null || !isFinite(t)) return '–'; const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2); };
const SLOTC = ['#00E5FF', '#FF2D95', '#FFD24A', '#7CFF6A'], SKILLS = ['Anfänger', 'Normal', 'Profi'];
const ITEM_ICON = { boost: '🚀', boost3: '🚀', banana: '🍌', banana3: '🍌', rock: '🪨', rock3: '🪨', mine: '📢', rocket: '🎯', shield: '🛡️', flash: '⚡', fog: '🌫️', bomb: '💣', bomb3: '💣' };
const ITEM_NAME = { boost: 'Bass-Boost', boost3: 'Turbo-Trio', banana: 'Bananenschale', banana3: 'Bananen-Trio', rock: 'Felsbrocken', rock3: 'Stein-Trio', mine: 'Störsignal', rocket: 'Jingle-Rakete', shield: 'Frequenz-Schild', flash: 'Funk-Blitz', fog: 'Nebelbombe', bomb: 'Funk-Bombe', bomb3: 'Bomben-Trio' };
const BMODES = [['ball', 'Ballonjagd', '3 Ballons – wer zuletzt noch einen hat, gewinnt', '🎈'], ['cap', 'Funkpokal erobern', 'Halte den Pokal 25 Sekunden', '📻'], ['bomb', 'Bomben-Duell', 'Nur Bomben – 5 Treffer gewinnen', '💣']];
const BNAME = { ball: 'Ballonjagd', cap: 'Funkpokal erobern', bomb: 'Bomben-Duell' };
const TEAMC = ['#ff3b4a', '#2f7bff'], TEAMN = ['Team Rot', 'Team Blau'];
// Tandem-Spezialitems (eigene Erfindungen): Riesenfels, Funk-Komet, Herzschild, Feuerspur
const SP_ICON = { giga: '🗿', comet: '☄️', heart: '💖', fire: '🔥' }, SP_NAME = { giga: 'Riesenfels', comet: 'Funk-Komet', heart: 'Herzschild', fire: 'Feuerspur' };
Object.assign(ITEM_ICON, SP_ICON); Object.assign(ITEM_NAME, SP_NAME);
const itemHtml = (it, n) => it ? `<img alt="${ITEM_NAME[it]}" src="${BILD('i', it.replace('3', ''))}">` + (it.endsWith('3') && n > 1 ? '<small class="cnt">×' + n + '</small>' : '') : '';
const GP_PTS = [15, 12, 10, 8, 6, 4, 2, 1];
const ordinal = n => n + '.';

// Neigungssteuerung (optional, Handy): liefert TILT.v in -1..1 – mit Mitte setzen, Empfindlichkeit und Glättung
const TILT = {
  on: false, inv: false, v: 0, raw: 0, zero: 0, sens: 1, SENS: [34, 25, 17],
  async enable() { try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) { const r = await DeviceOrientationEvent.requestPermission(); if (r !== 'granted') return false; } } catch (e) { return false; }
    if (!TILT.h) { TILT.h = e => { const a = (screen.orientation && screen.orientation.angle != null) ? screen.orientation.angle : (window.orientation || 0); TILT.raw = (a === 90 ? e.beta : (a === 270 || a === -90) ? -e.beta : a === 180 ? -e.gamma : e.gamma) || 0;
      let r = (TILT.raw - TILT.zero) / TILT.SENS[TILT.sens]; r = Math.max(-1, Math.min(1, TILT.inv ? -r : r)); const ab = Math.abs(r); r = ab < 0.05 ? 0 : Math.sign(r) * (ab - 0.05) / 0.95;
      TILT.v += (r - TILT.v) * 0.45; if (Math.abs(TILT.v) < 0.02) TILT.v = 0; }; addEventListener('deviceorientation', TILT.h); }
    TILT.on = true; return true; },
  center() { TILT.zero = TILT.raw; },
  disable() { TILT.on = false; TILT.v = 0; }
};
const clampN = (v, a, b) => v < a ? a : v > b ? b : v;
// Touch-Steuerung wie am Konsolen-Controller: links virtueller Joystick (lenken), rechts 4 Tasten im Raute-Layout
// (unten GAS, links BREMSE, rechts DRIFT, oben ITEM). Ein Daumen zwischen zwei Nachbartasten drückt beide (z. B. Gas + Drift),
// Wischen von Taste zu Taste wechselt sofort. Alles läuft über Pointer-Events auf einer Ebene; das DOM wird nur bei Änderungen angefasst.
const TBTN = [['g', 'GAS', 0, 1, '▲'], ['b', 'BREMSE', -1, 0, '▼'], ['d', 'DRIFT', 1, 0, '↯'], ['i', 'ITEM', 0, -1, '★'], ['sw', 'TAUSCH', -1.1, -1.1, '⇄']], TBIT = { g: 1, b: 2, d: 4, i: 8, sw: 16 };
let touchReset = null;
function buildTouch(root, st) {
  root.innerHTML = '<div class="joy"><div class="jb"><div class="jk"></div></div></div><div class="pad">' + TBTN.map(([k, t, , , ic]) => `<div class="tbtn tb-${k}" data-k="${k}"><i>${ic}</i>${t}</div>`).join('') + '</div>';
  const jb = root.querySelector('.jb'), jk = root.querySelector('.jk'), pad = root.querySelector('.pad'), els = {}, ptr = new Map();
  root.querySelectorAll('.tbtn').forEach(el => { els[el.dataset.k] = el; });
  let sid = null, hx = 0, hy = 0, ox = 0, oy = 0, rad = 50, mask = 0, g = null;
  // Tasten-Geometrie (Mitte der Raute, Tastenradius, Abstand der Tastenmitten) – nur beim Antippen neu gemessen
  const geo = () => { const r = pad.getBoundingClientRect(), br = els.g.offsetWidth / 2; g = { cx: r.left + r.width / 2, cy: r.top + r.height / 2, br, d: r.width / 2 - br }; };
  const hit = (x, y) => {
    let m = 0, best = 0, bd = 1e9; for (const [k, , ax, ay] of TBTN) { const dx = x - (g.cx + ax * g.d), dy = y - (g.cy + ay * g.d), q = Math.hypot(dx, dy) / g.br; if (q < 1.2) m |= TBIT[k]; if (q < bd) { bd = q; best = TBIT[k]; } }
    return m || (bd < 1.7 ? best : 0);
  };
  const apply = () => { let m = 0; ptr.forEach(v => { m |= v; }); if (m === mask) return; if (m & ~mask && navigator.vibrate) try { navigator.vibrate(8); } catch (e) {}
    mask = m; for (const k in TBIT) { const on = m & TBIT[k] ? 1 : 0; st[k] = on; els[k].classList.toggle('on', !!on); } };
  const knob = (x, y) => { jk.style.transform = `translate3d(${x}px,${y}px,0)`; };
  const base = (x, y) => { jb.style.transform = `translate3d(${x - hx}px,${y - hy}px,0)`; };
  const stickEnd = () => { sid = null; st.s = 0; knob(0, 0); jb.classList.remove('act'); jb.style.transform = ''; };
  root.addEventListener('pointerdown', e => {
    e.preventDefault(); try { root.setPointerCapture(e.pointerId); } catch (x) {}
    if (sid === null && e.clientX < innerWidth * 0.5 && !e.target.closest('.pad')) {
      const r = jb.getBoundingClientRect(); hx = r.left + r.width / 2; hy = r.top + r.height / 2; rad = r.width * 0.42; sid = e.pointerId;
      // Daumen im Joystick-Ring: dort bleiben, sonst springt der Joystick unter den Finger
      if (Math.hypot(e.clientX - hx, e.clientY - hy) <= r.width / 2) { ox = hx; oy = hy; } else { const h = r.width / 2 + 4; ox = clampN(e.clientX, h, innerWidth - h); oy = clampN(e.clientY, h, innerHeight - h); base(ox, oy); }
      jb.classList.add('act'); move(e);
    } else { geo(); ptr.set(e.pointerId, hit(e.clientX, e.clientY)); apply(); }
  });
  const move = e => {
    let dx = e.clientX - ox, dy = e.clientY - oy; const dist = Math.hypot(dx, dy);
    // Zieht der Daumen über den Rand hinaus, wandert der Joystick mit – Gegenlenken greift dann sofort
    if (dist > rad) { const f = (dist - rad) / dist; ox += dx * f; oy += dy * f; dx -= dx * f; dy -= dy * f; base(ox, oy); }
    let s = dx / rad; const a = Math.abs(s); s = a < 0.08 ? 0 : Math.sign(s) * Math.pow((a - 0.08) / 0.92, 1.3); st.s = clampN(s, -1, 1); knob(dx, dy);
  };
  root.addEventListener('pointermove', e => { if (e.pointerId === sid) move(e); else if (ptr.has(e.pointerId)) { const m = hit(e.clientX, e.clientY); if (m !== ptr.get(e.pointerId)) { ptr.set(e.pointerId, m); apply(); } } });
  const end = e => { if (e.pointerId === sid) stickEnd(); if (ptr.delete(e.pointerId)) apply(); };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => root.addEventListener(ev, end)); root.addEventListener('contextmenu', e => e.preventDefault());
  // Nichts darf hängen bleiben: App-Wechsel, Drehen des Handys oder Fokusverlust lassen alles los
  if (!touchReset) { const f = () => touchReset && touchReset(); addEventListener('blur', f); addEventListener('orientationchange', f); document.addEventListener('visibilitychange', () => { if (document.hidden) f(); }); }
  touchReset = () => { ptr.clear(); apply(); if (sid !== null) stickEnd(); };
}
// Gamepad: Belegung wie im Original je Controller-Art, frei änderbar (Optionen → Tastenbelegung).
// Standard-Layout der Browser-API: 0 unten, 1 rechts, 2 links, 3 oben, 4 L1/LB/L, 5 R1/RB/R, 6 L2/LT/ZL, 7 R2/RT/ZR, 8 Select/−/Share, 9 Start/+/Options, 10 L3, 11 R3, 12–15 Steuerkreuz ↑↓←→
const ACTS = [['g', 'Gas'], ['b', 'Bremse / rückwärts'], ['d', 'Driften / Hüpfer'], ['i', 'Item benutzen'], ['sw', 'Fahrer tauschen (Tandem)'], ['lb', 'Zurückschauen'], ['hn', 'Hupe'], ['cam', 'Kamera wechseln'], ['rn', 'Radio: nächster Sender'], ['rp', 'Radio: voriger Sender'], ['ro', 'Radio an / aus']];
const PADDEF = {
  // PlayStation (wie bei Fun-Racern auf PS4/PS5): ✕ Gas, □ Bremse, R1 Hüpfer/Drift, L1 Item, ○ Fahrer tauschen, △ Rückblick, R2/L2 Gas/Bremse
  ps: { g: [0, 7], b: [2, 6], d: [5], i: [4], sw: [1], lb: [3, 11], hn: [10], cam: [8, 13], rn: [15], rp: [14], ro: [12] },
  // Nintendo Switch (übliche Fun-Racer-Belegung): A Gas, B Bremse, R/ZR Hüpfer/Drift, L/ZL Item, X Fahrer tauschen, R-Stick Rückblick, Y Hupe, − Kamera
  nin: { g: [1], b: [0], d: [5, 7], i: [4, 6], sw: [3], lb: [11], hn: [2, 10], cam: [8, 13], rn: [15], rp: [14], ro: [12] },
  xbox: { g: [0, 7], b: [2, 6], d: [5], i: [4], sw: [1], lb: [3, 11], hn: [10], cam: [8, 13], rn: [15], rp: [14], ro: [12] }
};
const BTNKEY = ['a', 'b', 'x', 'y', 'l', 'r', 'lt', 'rt', 'se', 'st', 'l3', 'r3', 'du', 'dd', 'dl', 'dr'];
const Pads = {
  custom: {},
  list() { try { return Array.from(navigator.getGamepads ? navigator.getGamepads() : []).filter(Boolean); } catch (e) { return []; } },
  map(st) { const d = PADDEF[st] || PADDEF.xbox, c = Pads.custom[st] || {}; const m = {}; ACTS.forEach(([k]) => { m[k] = c[k] || d[k]; }); return m; },
  read(pad) {
    if (!pad) return { s: 0, g: 0, b: 0, d: 0, i: 0 }; const a = pad.axes || [], bt = pad.buttons || [], pr = i => bt[i] && (bt[i].pressed || bt[i].value > 0.5); let s = a[0] || 0;
    s = Math.abs(s) < 0.14 ? 0 : Math.sign(s) * Math.pow((Math.abs(s) - 0.14) / 0.86, 1.35);   // weiche Kurve: feine Korrekturen um die Mitte, voller Einschlag außen
    const m = Pads.map(Pads.style(pad)), on = k => m[k].some(pr) ? 1 : 0, y = a[1] || 0, r = { s, aim: y < -0.55 ? 1 : y > 0.55 ? -1 : 0 };
    ACTS.forEach(([k]) => { r[k] = on(k); }); if (r.lb && !r.aim) r.aim = -1; return r;
  },
  pref: 'auto',
  style(pad) { return Pads.pref !== 'auto' ? Pads.pref : pad && self.Nav ? Nav.styleOf(pad.id) : 'xbox'; },
  glyph(st, idx) { const G = (self.Nav && Nav.GLYPH[st]) || {}, k = BTNKEY[idx]; if (idx >= 12) return ['↑', '↓', '←', '→'][idx - 12]; if (k === 'l3') return st === 'ps' ? 'L3' : st === 'nin' ? 'L-Stick' : 'LS'; if (k === 'r3') return st === 'ps' ? 'R3' : st === 'nin' ? 'R-Stick' : 'RS'; return G[k] || '?'; },
  // [Glyphe, Text] für Hilfe und Hinweise
  legend(st) { const m = Pads.map(st); return ACTS.map(([k, t]) => [m[k].map(i => Pads.glyph(st, i)), t]).concat([[[Pads.glyph(st, 9)], 'Pause']]); },
  any() { const m = { s: 0, g: 0, b: 0, d: 0, i: 0, aim: 0 }; Pads.list().forEach(p => { const r = Pads.read(p); if (Math.abs(r.s) > Math.abs(m.s)) m.s = r.s; ACTS.forEach(([k]) => { m[k] |= r[k]; }); if (r.aim) m.aim = r.aim; }); return m; }
};

// Ladebildschirm: echter Fortschritt (Logos, Three.js, Strecke, Shader) + weich animierter Balken
const LD = (() => {
  const el = $('loader'), TIPS = ['Tipp: Halte Drift in Kurven gedrückt – je länger, desto stärker der Mini-Turbo (blau → orange → pink).', 'Tipp: Gelbe Boost-Felder auf der Strecke geben dir sofort Tempo.', 'Tipp: Bananen und Störsignale legst du hinter dir ab – perfekt gegen Verfolger.', 'Tipp: Der Frequenz-Schild blockt einen Treffer.', 'Tipp: Der Buggy fährt neben der Strecke fast ohne Tempoverlust.', 'Tipp: Mit bis zu 4 Handys als Lenkrad fahrt ihr im Splitscreen gegeneinander.'];
  let done = 0, creep = 0, creepTo = 0, cur = 0, pct = -1, raf = 0, cb = null, ti = Math.floor(Math.random() * TIPS.length), tipTimer = 0;
  const tip = () => { const t = $('ldTip'); t.classList.add('fade'); setTimeout(() => { ti = (ti + 1) % TIPS.length; t.textContent = TIPS[ti]; t.classList.remove('fade'); }, 350); };
  function tick() {
    raf = 0; creep += (creepTo - creep) * 0.02; const tgt = Math.min(1, done + creep); cur += (tgt - cur) * 0.16; if (tgt - cur < 0.002) cur = tgt;
    el.style.setProperty('--p', cur.toFixed(4)); const p = Math.floor(cur * 100); if (p !== pct) { pct = p; $('ldPct').textContent = p + ' %'; }
    if (cb && cur >= 0.999) { const f = cb; cb = null; clearInterval(tipTimer); setTimeout(f, 150); return; }
    raf = requestAnimationFrame(tick);
  }
  const run = () => { if (!raf) raf = requestAnimationFrame(tick); };
  return {
    start() { $('ldTip').textContent = TIPS[ti]; tipTimer = setInterval(tip, 3200); done = 0.05; run(); },
    add(w, txt) { done += w; if (txt) $('ldTxt').textContent = txt; run(); },
    creep(w) { creepTo = w; if (!w) creep = 0; run(); },
    finish(f) { done = 1; creep = creepTo = 0; cb = f; $('ldTxt').textContent = 'Bereit!'; run(); },
    hide() { el.classList.add('done'); setTimeout(() => { el.hidden = true; }, 550); },
    stop() { clearInterval(tipTimer); if (raf) cancelAnimationFrame(raf); raf = 0; el.hidden = true; }
  };
})();
// Ein Bild Zeit lassen, damit der Ladebalken zwischen schweren Schritten gezeichnet wird
const nextPaint = () => new Promise(r => { let ok = false; const f = () => { if (!ok) { ok = true; r(); } }; requestAnimationFrame(() => setTimeout(f, 0)); setTimeout(f, 120); });

if (JOIN) { LD.stop(); document.body.classList.add('ctrl'); loadScript('controller.js?v=20261228-kr2').then(() => window.startController && window.startController()).catch(e => { $('err').hidden = false; $('errTxt').textContent = e.message; }); }
else initHost();

function initHost() {
  if (window.self !== window.top) $('backLink').hidden = true;
  const coarse = matchMedia('(pointer:coarse)').matches; if (coarse) document.body.classList.add('touch');
  let save = { rmode: 'race', track: 0, laps: 3, skill: 1, name: '', logo: 6, char: 0, kart: 0, cup: 0, assist: null, best: {}, kbOn: null };
  try { const s = JSON.parse(localStorage.getItem('akSave') || 'null'); if (s && typeof s === 'object') save = Object.assign(save, s); } catch (e) {}
  const persist = () => { try { localStorage.setItem('akSave', JSON.stringify(save)); } catch (e) {} };
  const CCS = ['50 ccm', '100 ccm', '150 ccm', '🪞 Spiegel'];
  const TICON = { 'arena-funk': '📡', 'arena-neon': '🌃', 'arena-sand': '🏖️', 'arena-eis': '❄️', 'arena-lava': '🌋', wiese: '📡', strand: '🏖️', gruft: '👻', fantasia: '🏰', neon: '🌃', vulkan: '🌋', eis: '❄️', dschungel: '🌴', kosmos: '🪐', wueste: '🏜️', regenbogen: '🌈', herzportal: '💖', kristallsturm: '💎', monsterfreunde: '🐾', ahnenruinen: '🗿', drachenflug: '🐉', splitterwelten: '✨', farbeninsel: '🎨', zotik: '🦊', taschi: '🏮', aeru: '⭐', bunte: '⚓', leuchtfeuer: '🗼', sonnenhof: '🌻', ricopoly: '🏙️', wolken: '☁️', huepf: '🧱', omamarkt: '🧺', omapark: '🌳', omamall: '🛍️', omastrand: '⛱️', omaxmas: '🎄', omagrusel: '🕯️' };
  const tileVars = (a, b) => `style="--tc:${a};--tc2:${b}"`;
  // Tandem: Beifahrer (gespeichert oder automatisch passend) und Spezialitem je Figur
  let chPick = 'drv', chFil = '';
  const spOf = ch => (CHARS[ch] && CHARS[ch].sp) || Sim.SPECIALS[ch % Sim.SPECIALS.length];
  const coOf = ch => save.co != null && save.co !== ch && CHARS[save.co] ? save.co : (ch + 7) % CHARS.length;
  const TR = Track.DEFS; let trCache = {}; const getTrack = (i, mi) => mi ? (trCache['m' + i] || (trCache['m' + i] = Track.build(Track.mirror(TR[i])))) : trCache[i] || (trCache[i] = Track.build(TR[i]));
  // Gespeicherte Auswahl absichern: unbekannte/veraltete Werte (ältere Versionen, andere Apps) fallen auf gültige Standardwerte zurück
  const okI = (v, n, d) => { v = Number(v); return Number.isInteger(v) && v >= 0 && v < n ? v : d; };
  function fixSave() {
    save.char = okI(save.char, CHARS.length, 0); save.kart = okI(save.kart, KARTS.length, 0); save.logo = okI(save.logo, 13, 6); save.cup = okI(save.cup, Track.CUPS.length, 0);
    save.track = okI(save.track, TR.length, 0); if (TR[save.track].arena) save.track = 0;
    const a0 = TR.findIndex(t => t.arena); save.arena = okI(save.arena, TR.length, a0); if (!TR[save.arena] || !TR[save.arena].arena) save.arena = a0;
    save.co = save.co == null ? null : okI(save.co, CHARS.length, null); save.skill = okI(save.skill, 3, 1); save.cc = save.cc == null ? null : okI(save.cc, 4, null);
    if (![2, 3, 5].includes(save.laps)) save.laps = 3; if (!['race', 'gp', 'tt', 'free', 'battle'].includes(save.rmode)) save.rmode = 'race'; if (!['ball', 'cap', 'bomb'].includes(save.bmode)) save.bmode = 'ball'; save.bteam = save.bteam === true; save.duo = save.duo === true;
    if (typeof save.name !== 'string') save.name = ''; if (!save.best || typeof save.best !== 'object') save.best = {}; save.cam = okI(save.cam, 4, 0);
  }
  // Neue Fahrerliste (Kart Rush 2): alte Plätze der Figuren passen nicht mehr – einmalig auf die neuen Fahrer umziehen
  if (save.fahrerV !== 2) { save.fahrerV = 2; save.char = 0; save.co = null; try { Object.keys(localStorage).filter(k => k.startsWith('akGhost:')).forEach(k => localStorage.removeItem(k)); } catch (e) {} persist(); }
  fixSave();
  let logos = [], ready = false, menuView = 'title', setupFor = 'solo', R = null, lobbyOpen = false, peer = null, room = '', players = [], loopOn = false, lastT = 0, paused = false, curTrackIdx = -1, GP = null, nVp = 1;
  const kb = { l: 0, r: 0, g: 0, b: 0, d: 0, i: 0, sw: 0, lb: 0, hn: 0, cam: 0, rn: 0, rp: 0, ro: 0 }, tc = { s: 0, g: 0, b: 0, d: 0, i: 0, sw: 0, lb: 0, hn: 0, cam: 0 };
  // Tastatur: frei belegbar (Optionen → Tastenbelegung); Schlüssel = e.key in Kleinbuchstaben
  const KEYDEF = { g: ['arrowup', 'w'], b: ['arrowdown', 's'], l: ['arrowleft', 'a'], r: ['arrowright', 'd'], d: ['shift', 'z'], i: [' ', 'enter', 'x'], sw: ['e', 'v'], lb: ['q'], hn: ['h'], cam: ['c'], rn: ['.'], rp: [','], ro: ['r'] };
  let KEYS = {}; const keyMap = () => Object.assign({}, KEYDEF, save.keyMap || {}), buildKeys = () => { KEYS = {}; const m = keyMap(); Object.keys(m).forEach(a => m[a].forEach(k => { KEYS[k] = a; })); }; buildKeys();
  let keyGrab = null;
  const assistLvl = () => save.assist == null ? (coarse ? 1 : 0) : save.assist, ASSIST = [0, 0.4, 0.75];

  // ------------------------------------------------------------------ Logos / Marke
  const probe = i => new Promise(res => { const nn = String(i).padStart(2, '0'), ex = ['png', 'jpg', 'jpeg']; let k = 0; const nx = () => { if (k >= ex.length) return res(null); const src = `logos/${nn}.${ex[k++]}`, im = new Image(); im.onload = () => res({ idx: i - 1, src, im, name: NAMES[i - 1] }); im.onerror = nx; im.src = src; }; nx(); });
  const loadLogos = () => Promise.all(Array.from({ length: 13 }, (_, i) => probe(i + 1).then(r => { LD.add(0.15 / 13); return r; }))).then(r => { logos = r.filter(Boolean); });
  const logoSrc = i => { const l = logos.find(x => x.idx === i); return l ? l.src : 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='; };
  const nextLogo = i => { if (!logos.length) return i; const ids = logos.map(l => l.idx), p = ids.indexOf(i); return ids[(p + 1) % ids.length]; };

  // ------------------------------------------------------------------ Menü
  function renderMenu() {
    $('rmode').innerHTML = [['race', 'Einzelrennen', 'gegen 7 Fahrer', '🏁', 't-race'], ['gp', 'Cup', '3 Strecken · Punkte', '🏆', 't-gp'], ['tt', 'Zeitfahren', 'allein, mit Geist', '⏱️', 't-tt'], ['free', 'Freies Fahren', 'ohne Zeitlimit und Gegner', '🛞', 't-free'], ['battle', 'Battle', 'Ballons · Pokal · Bomben', '🎈', 't-battle']].map(m => `<button class="chip ctile ${m[4]} ${save.rmode === m[0] ? 'on' : ''}" data-m="${m[0]}"><i>${m[3]}</i><b>${m[1]}</b><small>${m[2]}</small></button>`).join('');
    $('rmode').querySelectorAll('[data-m]').forEach(b => b.onclick = () => { save.rmode = b.dataset.m; persist(); renderMenu(); });
    const bt = save.rmode === 'battle'; if (bt && !(TR[save.arena] && TR[save.arena].arena)) save.arena = TR.findIndex(t => t.arena); if (!bt && TR[save.track] && TR[save.track].arena) save.track = 0;
    $('trackHeading').textContent = save.rmode === 'gp' ? 'WÄHLE DEINEN CUP' : bt ? 'WÄHLE MODUS UND ARENA' : 'WÄHLE DEINE STRECKE';
    $('tracks').innerHTML = bt ? `<div class="row bteam" style="grid-column:1/-1;justify-content:center;gap:8px;flex-wrap:wrap"><button class="chip ${save.bteam ? '' : 'on'}" data-tm2="0">👤 Jeder gegen jeden</button><button class="chip ${save.bteam ? 'on' : ''}" data-tm2="1">🔴🔵 Teams: Rot gegen Blau</button></div>` + BMODES.map(m => `<button class="chip ctile t-battle ${(save.bmode || 'ball') === m[0] ? 'on' : ''}" data-bm="${m[0]}"><i>${m[3]}</i><b>${m[1]}</b><small>${m[2]}</small></button>`).join('') + TR.map((t, i) => t.arena ? `<button class="chip ctile ${save.arena === i ? 'on' : ''}" data-ar="${i}" ${tileVars(t.sky[0], t.ground || '#203060')}><img class="tb" alt="" loading="lazy" src="${BILD('s', t.id)}"><b>${esc(t.name)}</b><small>Battle-Arena</small></button>` : '').join('') : save.rmode === 'gp' ? Track.CUPS.map((c, i) => `<button class="chip ctile ${save.cup === i ? 'on' : ''}" data-cup="${i}" ${tileVars(TR[c.tracks[0]].sky[0], TR[c.tracks[c.tracks.length - 1]].ground || '#203060')}><span class="tb4">${c.tracks.slice(0, 4).map(t => `<img alt="" loading="lazy" src="${BILD('s', TR[t].id)}">`).join('')}</span><b>${c.icon || '🏆'} ${esc(c.name)}</b><small>${c.all ? c.tracks.length + ' Strecken nacheinander – die ganze Weltentour' : c.tracks.map(t => esc(TR[t].name)).join(' · ')}</small></button>`).join('') : TR.map((t, i) => t.arena ? '' : `<button class="chip ctile ${save.track === i ? 'on' : ''}" data-t="${i}" ${tileVars(t.sky[0], t.ground || '#203060')}><img class="tb" alt="" loading="lazy" src="${BILD('s', t.id)}"><b>${esc(t.name)}</b><small>${t.world === 'oma' ? 'Oma-Welt' : t.world === 'rrw' ? 'NEU · RicoReWi World' : t.world ? 'Weltentour' : 'Klassik'}</small></button>`).join('');
    $('tracks').querySelectorAll('[data-bm]').forEach(b => b.onclick = () => { save.bmode = b.dataset.bm; persist(); renderMenu(); });
    $('tracks').querySelectorAll('[data-tm2]').forEach(b => b.onclick = () => { save.bteam = b.dataset.tm2 === '1'; persist(); renderMenu(); });
    $('tracks').querySelectorAll('[data-ar]').forEach(b => b.onclick = () => { save.arena = +b.dataset.ar; persist(); renderMenu(); if (ready) { View.setTrack(getTrack(save.arena)); curTrackIdx = save.arena; } });
    $('tracks').querySelectorAll('[data-cup]').forEach(b => b.onclick = () => { save.cup = +b.dataset.cup; persist(); renderMenu(); });
    $('tracks').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { save.track = +b.dataset.t; persist(); renderMenu(); if (ready) { View.setTrack(getTrack(save.track)); curTrackIdx = save.track; } });
    $('laps').innerHTML = [2, 3, 5].map(n => `<button class="chip ${save.laps === n ? 'on' : ''}" data-l="${n}">${n}</button>`).join(''); $('laps').querySelectorAll('[data-l]').forEach(b => b.onclick = () => { save.laps = +b.dataset.l; persist(); renderMenu(); });
    $('ccls').innerHTML = CCS.map((c, i) => `<button class="chip ${(save.cc == null ? 2 : save.cc) === i ? 'on' : ''}" data-cc="${i}">${c}</button>`).join(''); $('ccls').querySelectorAll('[data-cc]').forEach(b => b.onclick = () => { save.cc = +b.dataset.cc; persist(); renderMenu(); });
    $('skill').innerHTML = SKILLS.map((s, i) => `<button class="chip ${save.skill === i ? 'on' : ''}" data-k="${i}">${s}</button>`).join(''); $('skill').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { save.skill = +b.dataset.k; persist(); renderMenu(); });
    $('skill').hidden = $('skill').previousElementSibling.hidden = save.rmode === 'tt'; $('laps').parentElement.hidden = bt;
    $('pcard').innerHTML = `<img alt="" src="${logoSrc(save.logo)}" title="${esc(NAMES[save.logo] || '')}"><input maxlength="14" value="${esc(save.name)}" placeholder="Dein Name"><span class="info">Logo antippen</span>`;
    $('pcard').querySelector('img').onclick = e => { save.logo = nextLogo(save.logo); e.target.src = logoSrc(save.logo); persist(); };
    $('pcard').querySelector('input').oninput = e => { save.name = e.target.value; persist(); };
    // Tandem: Fahrer und Beifahrer wählen (Beifahrer steht hinten und hält das zweite Item)
    const coI = coOf(save.char), tm = save.duo, pick = tm && chPick === 'co' ? coI : save.char;
    $('chmode').innerHTML = (tm ? `<span class="chip on" style="pointer-events:none">👥 Tandem</span><span class="sep"></span><button class="chip ${chPick !== 'co' ? 'on' : ''}" data-cp="drv">Fahrer: ${esc(CHARS[save.char].name)}</button><button class="chip ${chPick === 'co' ? 'on' : ''}" data-cp="co">Beifahrer: ${esc(CHARS[coI].name)}</button><small class="info">Spezialitem: ${SP_ICON[spOf(save.char)]} ${SP_NAME[spOf(save.char)]} / ${SP_ICON[spOf(coI)]} ${SP_NAME[spOf(coI)]}</small>` : '');
    
    $('chmode').querySelectorAll('[data-cp]').forEach(b => b.onclick = () => { chPick = b.dataset.cp; renderMenu(); });
    $('chfil').innerHTML = [['', 'Alle'], ['real', 'Echte Leute'], ['fantasie', 'Fantasie']].map(([v, t]) => `<button class="chip ${(chFil || '') === v ? 'on' : ''}" data-cf="${v}">${t}</button>`).join(''); $('chfil').querySelectorAll('[data-cf]').forEach(b => b.onclick = () => { chFil = b.dataset.cf; renderMenu(); });
    $('chars').innerHTML = CHARS.map((c, i) => chFil && c.gr !== chFil ? '' : `<button class="ctile ${pick === i ? 'on' : ''}" data-ch="${i}" ${tileVars(c.acc || '#7a5cff', c.body || '#20284b')}><img class="pt" alt="" loading="lazy" src="${BILD('f', c.id)}"><span>${c.name}</span><small>${c.kind}</small></button>`).join('');
    $('chars').querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { const v = +b.dataset.ch; if (tm && chPick === 'co') { if (v !== save.char) save.co = v; } else { save.char = v; if (save.co === v) save.co = null; } persist(); renderMenu(); });
    const rng = [['mv', 0.9, 1.1], ['ma', 0.85, 1.25], ['mt', 0.8, 1.2], ['mw', 0.75, 1.45]], lbl = ['Tempo', 'Beschl.', 'Lenken', 'Gewicht'];
    $('kcards').innerHTML = KARTS.map((k, i) => `<button class="ctile ${save.kart === i ? 'on' : ''}" data-kt="${i}" ${tileVars(['#ff2d95', '#00e5ff', '#ffd24a', '#7cff6a', '#c08aff', '#ff8a3a'][i % 6], '#1a1f45')}><img class="kb" alt="" loading="lazy" src="${BILD('k', k.id)}"><b>${k.name}</b>${rng.map((r, j) => `<div class="bar"><i style="width:${Math.round(Math.max(8, Math.min(100, (k[r[0]] - r[1]) / (r[2] - r[1]) * 100)))}%"></i></div>`).join('')}<div class="st">${esc(k.desc)}</div></button>`).join('');
    $('kcards').querySelectorAll('[data-kt]').forEach(b => b.onclick = () => { save.kart = +b.dataset.kt; persist(); renderMenu(); });
    $('duo').innerHTML = [['0', '👤 Einer'], ['1', '👥 Tandem']].map(([v, t]) => `<button class="chip ${(save.duo ? '1' : '0') === v ? 'on' : ''}" data-duo="${v}">${t}</button>`).join(''); $('duo').querySelectorAll('[data-duo]').forEach(b => b.onclick = () => { save.duo = b.dataset.duo === '1'; persist(); renderMenu(); });
    $('assist').innerHTML = ['Aus', 'Leicht', 'Stark'].map((s, i) => `<button class="chip ${assistLvl() === i ? 'on' : ''}" data-a="${i}">${s}</button>`).join(''); $('assist').querySelectorAll('[data-a]').forEach(b => b.onclick = () => { save.assist = +b.dataset.a; persist(); renderMenu(); });
    const pads = Pads.list(); $('padInfo').hidden = !pads.length; if (pads.length) $('padInfo').textContent = '🎮 ' + (self.Nav ? Nav.GLYPH[Pads.style(pads[0])].name : 'Controller') + (pads.length > 1 ? ' ×' + pads.length : '');
    document.querySelectorAll('#hmTiles .tile').forEach(t => { if (t.id !== 'bTop' && t.id !== 'bTv' && t.id !== 'bWinz') t.disabled = !ready; }); $('bGoSetup').disabled = !ready;
    renderOpts();
    const ch = CHARS[save.char % CHARS.length], kt = KARTS[save.kart % KARTS.length], where = save.rmode === 'gp' ? Track.CUPS[save.cup].name : bt ? '🎈 ' + BNAME[save.bmode || 'ball'] + ' · ' + TR[save.arena].name : TR[save.track].name, mode = { race: 'Einzelrennen', gp: 'Cup', tt: 'Zeitfahren', free: 'Freies Fahren' }[save.rmode] || '';
    $('selSum').innerHTML = `<img class="pt" alt="" src="${BILD('f', ch.id)}"><span>${esc((save.name || '').trim() || ch.name)}<small>${esc(kt.name)} · ${esc(where)}</small></span><i>✎</i>`; void mode;
    $('bGoSetup').textContent = setupFor === 'multi' ? 'HANDYS KOPPELN ▶' : 'LOS! ▶'; $('setTitle').textContent = setupFor === 'multi' ? 'MEHRSPIELER EINRICHTEN' : save.duo ? 'TANDEM-RENNEN EINRICHTEN' : 'RENNEN EINRICHTEN';
    if (ready && View.previewKart) {
      View.previewKart($(setupStep === 3 ? 'kartStageSlot' : 'kartStage'), save.char, save.kart, save.logo);
      $('kartStageName').textContent = CHARS[save.char].name + ' · ' + KARTS[save.kart].name;
      $('kartStageWorld').textContent = CHARS[save.char].kind + ' – ' + (CHARS[save.char].text || ''); $('kartStageNameKart').textContent = KARTS[save.kart].name; $('kartStageWorldKart').textContent = KARTS[save.kart].desc;
    }
  }
  // ------------------------------------------------------------------ Optionen (Ton, Lenkhilfe, Controller, Vibration, Kippen)
  function chipRow(el, opts, cur, fn) { el.innerHTML = opts.map(([v, t]) => `<button class="chip ${v === cur ? 'on' : ''}" data-v="${v}">${t}</button>`).join(''); el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { fn(b.dataset.v); renderMenu(); }); }
  function renderOpts() {
    chipRow($('oSnd'), [['1', '🔊 An'], ['0', '🔇 Aus']], AUD.muted ? '0' : '1', v => { if ((v === '0') !== AUD.muted) togSnd(); });
    chipRow($('oGfx'), [['auto', 'Auto'], ['0', 'Niedrig'], ['1', 'Mittel'], ['2', 'Hoch'], ['3', 'Ultra']], String(save.gfx == null ? 'auto' : save.gfx), v => { save.gfx = v === 'auto' ? 'auto' : +v; persist(); if (window.View) View.setQ(save.gfx); });
    if (window.View && View.ready) $('oGfxInfo').textContent = 'Aktiv: ' + ['Niedrig', 'Mittel', 'Hoch', 'Ultra'][View.Q] + ' · ' + Math.round(View.stand.prScale * 100) + ' % Auflösung';
    [['oMus', 'music'], ['oSfx', 'fx']].forEach(([id, k]) => { const el = $(id); el.value = Math.round(AUD.vol(k) * 100); el.oninput = () => AUD.vol(k, el.value / 100); });
    chipRow($('oAssist'), [['0', 'Aus'], ['1', 'Leicht'], ['2', 'Stark']], String(assistLvl()), v => { save.assist = +v; persist(); });
    chipRow($('oPad'), [['auto', 'Automatisch'], ['ps', 'PlayStation'], ['nin', 'Nintendo'], ['xbox', 'Xbox']], save.padStyle || 'auto', v => { save.padStyle = v; Pads.pref = v; if (v !== 'auto') Nav.style = v; persist(); Nav.hints(); });
    chipRow($('oRumble'), [['1', 'An'], ['0', 'Aus']], save.rumble === false ? '0' : '1', v => { save.rumble = v === '1'; persist(); if (save.rumble) Nav.rumble(0.6, 0.6, 180); });
    chipRow($('oTiltSens'), [['0', 'Sanft'], ['1', 'Normal'], ['2', 'Direkt']], String(TILT.sens), v => { TILT.sens = +v; save.tiltSens = TILT.sens; persist(); });
    if (typeof View !== 'undefined' && View.CAMS) chipRow($('oCam'), View.CAMS.map((c, i) => [String(i), c.n]), String(View.camMode), v => { View.camMode = +v; save.cam = +v; persist(); });
    chipRow($('oRadio'), [['off', 'Aus']].concat(RADIO.list.map((r, i) => [String(i), r.game])), RADIO.on ? String(RADIO.idx) : 'off', v => { if (v === 'off') RADIO.toggle(false); else RADIO.set(+v); });
    $('tiltBtn').textContent = TILT.on ? '✓ An' : 'Aus'; $('tiltBtn').classList.toggle('on', TILT.on); $('tiltInv').classList.toggle('on', TILT.inv); $('tiltCal').disabled = !TILT.on;
    const st = Pads.pref !== 'auto' ? Pads.pref : Nav.style, G = k => Nav.GLYPH[st] && `<kbd class="gl gl-${st} gk-${k}">${Nav.GLYPH[st][k]}</kbd>`, K = t => `<kbd class="gl gl-key">${t}</kbd>`;
    const pg = g => g.map(t => `<kbd class="gl gl-${st}">${esc(t)}</kbd>`).join(''), kn = k => k === ' ' ? 'Leertaste' : k.length === 1 ? k.toUpperCase() : k.replace('arrow', '').replace(/^\w/, c => c.toUpperCase()).replace('Up', '↑').replace('Down', '↓').replace('Left', '←').replace('Right', '→');
    $('oHelp').innerHTML = `<h5>🎮 CONTROLLER (${Nav.GLYPH[st].name})</h5><div><kbd class="gl gl-key">🕹️</kbd> Linker Stick lenken · Stick ↑/↓ beim Item: nach vorn / hinten werfen</div>` + Pads.legend(st).map(([g, t]) => `<div>${pg(g)} ${t}</div>`).join('') +
      `<h5>⌨️ TASTATUR</h5>` + [['l', 'Links'], ['r', 'Rechts']].concat(ACTS).map(([k, t]) => `<div>${(keyMap()[k] || []).map(x => K(kn(x))).join('')} ${t}</div>`).join('') + `<div>${K('Esc')} Pause</div>` +
      `<h5>📱 HANDY</h5><div>Links Joystick lenken, rechts GAS · BREMSE · DRIFT · ITEM</div><div>Oben: 👀 Zurückschauen (halten), 🎥 Kamera, 📻 Radio</div><div>Optional: Handy kippen zum Lenken</div>`;
    // Tastenbelegung ändern: Aktion antippen, dann Controller-Taste bzw. Taste drücken
    const pm = Pads.map(st), km = keyMap();
    $('oMap').innerHTML = `<div class="maprow head"><span>Aktion</span><span>🎮 ${Nav.GLYPH[st].name}</span><span>⌨️ Tastatur</span></div>` + [['l', 'Links'], ['r', 'Rechts']].concat(ACTS).map(([k, t]) => `<div class="maprow"><span>${t}</span>${pm[k] ? `<button class="chip" data-mp="${k}">${pg(pm[k].map(i => Pads.glyph(st, i)))}</button>` : '<span>Stick</span>'}<button class="chip" data-mk="${k}">${(km[k] || []).map(x => K(kn(x))).join('') || '–'}</button></div>`).join('') + `<div class="row"><button class="chip" id="mapReset">↺ Standard-Belegung</button></div>`;
    $('oMap').querySelectorAll('[data-mp]').forEach(b => b.onclick = () => { const a = b.dataset.mp; b.textContent = 'Taste am Controller drücken …'; padGrab(idx => { if (idx != null) { const c = Pads.custom[st] || (Pads.custom[st] = {}); c[a] = [idx]; save.padMap = Pads.custom; persist(); } renderOpts(); }); });
    $('oMap').querySelectorAll('[data-mk]').forEach(b => b.onclick = () => { const a = b.dataset.mk; b.textContent = 'Taste drücken … (Esc = Abbruch)'; keyGrab = k => { if (k) { const m = save.keyMap || (save.keyMap = {}); Object.keys(keyMap()).forEach(o => { if (o !== a && (keyMap()[o] || []).includes(k)) m[o] = keyMap()[o].filter(x => x !== k); }); m[a] = [k]; persist(); buildKeys(); } renderOpts(); }; });
    $('mapReset').onclick = () => { Pads.custom = {}; save.padMap = {}; save.keyMap = {}; persist(); buildKeys(); renderOpts(); };
  }
  // Wartet auf eine neu gedrückte Controller-Taste (max. 6 s)
  function padGrab(cb) { const t0 = performance.now(), base = {}; Pads.list().forEach(p => (p.buttons || []).forEach((b, i) => { if (b.pressed) base[p.index + ':' + i] = 1; })); const tick = () => { for (const p of Pads.list()) for (let i = 0; i < 16; i++) { const b = p.buttons[i]; const id = p.index + ':' + i; if (b && b.pressed && !base[id] && i !== 9) return cb(i); if (b && !b.pressed) delete base[id]; } if (performance.now() - t0 > 6000) return cb(null); requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
  $('bOpts').onclick = () => { renderOpts(); $('opts').hidden = false; }; $('bOptsClose').onclick = () => { $('opts').hidden = true; };
  Pads.pref = save.padStyle || 'auto'; Pads.custom = save.padMap || {}; if (Pads.pref !== 'auto') Nav.style = Pads.pref; TILT.sens = save.tiltSens == null ? 1 : save.tiltSens;
  // Kacheln im Hauptmenü: Modus wählen und direkt zur Streckenwahl
  document.querySelectorAll('#hmTiles [data-go]').forEach(t => t.onclick = () => { if (!ready) return; save.rmode = t.dataset.go; save.duo = t.dataset.duo === '1'; persist(); openSetup('solo', 1); });
  $('bGarage').onclick = () => openSetup('solo', 2);
  const coopGo = () => { if (!ready) return; save.coop = true; persist(); setupFor = 'multi'; renderMenu(); openLobby(); }; $('bCoop').onclick = coopGo; $('bWinz').onclick = () => { AUD.sfx.select(); openWinz(); }; $('multiCoop').onclick = coopGo;
  const hmDesc = el => { const d = el && el.dataset && el.dataset.d; if (d) $('hmDesc').textContent = d; };
  document.querySelectorAll('#hmTiles .tile').forEach(t => { t.addEventListener('focus', () => hmDesc(t)); t.addEventListener('pointerenter', () => hmDesc(t)); });
  new MutationObserver(() => { const f = document.querySelector('#hmTiles .tile.pf'); if (f) hmDesc(f); }).observe($('hmTiles'), { attributes: true, subtree: true, attributeFilter: ['class'] });
  const clock = () => { const d = new Date(); $('hmClock').textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }; clock(); setInterval(clock, 15000);
  const syncSnd = () => { if (window.RADIO) RADIO.mute(AUD.muted); $('bSnd').textContent = AUD.muted ? '🔇' : '🔊'; $('bMenuSnd').textContent = AUD.muted ? '🔇' : '🔊'; };
  // Winzflitzer läuft eingebettet in der Kart-Rush-Oberfläche (eigene Ebene, kein Seitenwechsel); Kart Rush ruht solange
  let winzOpen = false;
  function openWinz() {
    if (winzOpen) return; winzOpen = true; AUD.bed('off');
    const f = document.createElement('iframe'); f.id = 'winzFrame'; f.title = 'Winzflitzer'; f.allow = 'autoplay; fullscreen; gamepad; vibrate';
    const q = new URLSearchParams(location.search); q.set('embed', '1'); f.src = 'winzflitzer/?' + q.toString();
    document.body.appendChild(f); document.body.classList.add('winz'); f.addEventListener('load', () => { try { f.focus(); f.contentWindow.focus(); } catch (e) {} });
  }
  function closeWinz() {
    if (!winzOpen) return; winzOpen = false; const f = $('winzFrame'); if (f) f.remove(); document.body.classList.remove('winz');
    lastT = performance.now(); showView('title'); if (!AUD.muted) AUD.bed('menu'); setTimeout(() => { const t = $('bWinz'); if (t) try { t.focus(); } catch (e) {} Nav.refresh(); }, 60);
  }
  addEventListener('message', e => { if (e.origin === location.origin && e.data && e.data.eg === 'winz-back') closeWinz(); });
  function togSnd() { AUD.setMute(!AUD.muted); syncSnd(); if (!R && !AUD.muted) AUD.bed('menu'); }
  $('bSnd').onclick = $('bMenuSnd').onclick = togSnd; syncSnd();
  // Handy: Code vom Fernseher eintippen → Seite wird zum Lenkrad (gleiche Logik wie ?join=CODE per QR)
  { const norm = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4), box = $('joinBox'), inp = $('joinIn'), msg = $('joinMsg');
    const go = () => { const c = norm(inp.value); if (c.length !== 4) { msg.textContent = 'Der Code hat 4 Zeichen 🙂'; return; } msg.textContent = 'Verbinde …'; location.href = location.pathname + '?join=' + c + (PH ? '&ph=' + encodeURIComponent(PH) : ''); };
    $('bJoin').onclick = () => { box.hidden = false; msg.textContent = ''; inp.value = ''; setTimeout(() => { try { inp.focus(); } catch (e) {} }, 50); };

    let qrStream = null, qrFrame = 0, qrDetector = null, qrLibrary = null;
    const qrPanel = $('scanPanel'), qrVideo = $('scanVideo'), qrStatus = $('scanStatus');
    const closeCamera = () => { cancelAnimationFrame(qrFrame); qrFrame = 0; if (qrStream) qrStream.getTracks().forEach(track => track.stop()); qrStream = null; qrVideo.srcObject = null; qrPanel.hidden = true; };
    const readCode = value => {
      let code = '';
      try {
        const url = new URL(value);
        if (url.origin !== location.origin || url.pathname !== location.pathname) return false;
        code = norm(url.searchParams.get('join'));
      } catch (e) { code = norm(value); }
      if (code.length !== 4) return false;
      closeCamera(); inp.value = code; msg.textContent = 'QR-Code erkannt'; go(); return true;
    };
    const openCamera = async () => {
      box.hidden = false; closeCamera(); msg.textContent = '';
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { msg.textContent = 'Kamera benötigt HTTPS und eine unterstützte Browserumgebung. Alternativ Code eingeben.'; return; }
      qrPanel.hidden = false; qrStatus.textContent = 'Kamera wird vorbereitet …';
      try {
        // Kamerazugriff direkt aus der Nutzerinteraktion starten (insbesondere Android).
        qrStream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 640 } } });
        if (typeof BarcodeDetector !== 'undefined') {
          try {
            const supported = await BarcodeDetector.getSupportedFormats();
            if (supported.includes('qr_code')) qrDetector = new BarcodeDetector({ formats: ['qr_code'] });
          } catch (e) { qrDetector = null; }
        }
        if (!qrDetector) {
          qrStatus.textContent = 'QR-Erkennung wird geladen …';
          if (!window.jsQR) await loadScript(CDN.jsqr);
          qrLibrary = window.jsQR;
          if (!qrLibrary) throw new Error('QR-Erkennung nicht verfügbar');
        }
        qrVideo.srcObject = qrStream; await qrVideo.play(); qrStatus.textContent = 'QR-Code in die Kamera halten …';
        const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d', { willReadFrequently: true });
        const detect = async () => {
          if (!qrStream || box.hidden) return;
          try {
            if (qrDetector) {
              const codes = await qrDetector.detect(qrVideo);
              if (codes.some(code => readCode(code.rawValue))) return;
            } else if (qrVideo.readyState >= 2 && qrVideo.videoWidth && ctx) {
              canvas.width = Math.min(640, qrVideo.videoWidth);
              canvas.height = Math.round(canvas.width * qrVideo.videoHeight / qrVideo.videoWidth);
              ctx.drawImage(qrVideo, 0, 0, canvas.width, canvas.height);
              const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
              const found = qrLibrary(pixels.data, canvas.width, canvas.height);
              if (found && readCode(found.data)) return;
            }
          } catch (e) { qrStatus.textContent = 'Bitte QR-Code gut beleuchten und ruhig halten.'; }
          if (qrStream && !box.hidden) qrFrame = requestAnimationFrame(detect);
        };
        qrFrame = requestAnimationFrame(detect);
      } catch (e) { closeCamera(); msg.textContent = 'Kamera nicht verfügbar (' + (e.name === 'NotAllowedError' ? 'Berechtigung verweigert' : e.message) + '). Bitte Code eingeben.'; }
    };
    $('bScan').onclick = openCamera; $('joinScan').onclick = openCamera; $('scanStop').onclick = closeCamera;
    document.addEventListener('visibilitychange', () => { if (document.hidden) closeCamera(); });
    $('joinBack').onclick = () => { closeCamera(); box.hidden = true; }; $('joinGo').onclick = go; inp.oninput = () => { inp.value = norm(inp.value); }; inp.onkeydown = e => { if (e.key === 'Enter') go(); else if (e.key === 'Escape') box.hidden = true; e.stopPropagation(); }; }
  $('bTv').onclick = () => { location.href = location.pathname + '?tv' + (PH ? '&ph=' + encodeURIComponent(PH) : ''); };
  // TV-Modus: direkt in die Lobby; der erste Druck auf OK/Enter (oder ein Klick) schaltet in Vollbild – automatisch erlauben Browser das nicht
  if (TV) { $('tvHint').hidden = false; const fs = () => { const d = document.documentElement; if (document.fullscreenElement || document.webkitFullscreenElement) return; try { const r = (d.requestFullscreen || d.webkitRequestFullscreen).call(d); if (r && r.catch) r.catch(() => {}); } catch (e) {} };
    addEventListener('keydown', fs); addEventListener('pointerdown', fs); const sync = () => { $('tvHint').hidden = !!(document.fullscreenElement || document.webkitFullscreenElement); }; document.addEventListener('fullscreenchange', sync); document.addEventListener('webkitfullscreenchange', sync); }
  function renderTop() {
    $('topList').innerHTML = TR.map(t => { const b = save.best[t.id] || {}; return `<div class="brow" style="--sc:${t.sky[1]}"><span>${esc(t.name)}</span><b>${b.lap ? '⏱ ' + fmtT(b.lap) : '–'}</b></div>`; }).join('') + '<p class="info">Beste Runde je Strecke (lokal im Browser).</p>';
  }
  $('bTop').onclick = () => { renderTop(); $('top').hidden = false; }; $('bTopClose').onclick = () => { $('top').hidden = true; };

  // ------------------------------------------------------------------ Start: Solo / Mehrspieler
  LD.start(); LD.creep(0.4);
  Promise.all([loadLogos(), loadGfx().then(() => { LD.creep(0); LD.add(0.35, 'Grafik wird geladen …'); }), AUD.load(p => {}).catch(() => {})]).then(async () => {
    View.setQ(save.gfx == null ? 'auto' : save.gfx); View.init($('cv'), logos); View.camMode = save.cam || 0; LD.add(0.05, 'Rennstrecke wird gebaut …'); await nextPaint();
    curTrackIdx = save.track; View.resize(innerWidth, innerHeight, 1); LD.creep(0.3); await View.setTrack(getTrack(save.track)); LD.creep(0); LD.add(0.1, 'Shader werden vorgewärmt …'); await nextPaint();
    View.warmup(); ready = true; $('loadInfo').textContent = `${TR.length} Strecken · ${KARTS.length} Karts · ${CHARS.length} Figuren · ${logos.length} Sender-Logos`; renderMenu();
    lastT = performance.now(); loopOn = true; requestAnimationFrame(frame);
    LD.finish(() => { LD.hide(); if (TV) { setupFor = 'multi'; renderMenu(); openLobby(); } else showView('title'); });
  }).catch(e => { if (!sessionStorage.getItem('akReset') && !/fetch|network|load|script/i.test(e.message || '')) { try { sessionStorage.setItem('akReset', '1'); const b = save.best; localStorage.setItem('akSave', JSON.stringify({ best: b, name: save.name })); } catch (x) {} location.reload(); return; } LD.stop(); $('err').hidden = false; $('errTxt').textContent = 'Das Spiel konnte nicht geladen werden (' + e.message + '). Bitte Internetverbindung prüfen.'; });
  renderMenu(); document.addEventListener('pointerdown', () => AUD.unlock(), { once: true }); document.addEventListener('pointerdown', () => { if (!R && ready && !AUD.muted) AUD.bed('menu'); }, { once: true });
  addEventListener('resize', () => { if (ready) { View.resize(innerWidth, innerHeight, nVp); layoutHud(); if (R) R.dirty = true; } });
  if (coarse) $('kbToggle').textContent = '👆 Spieler an diesem Gerät';
  buildTouch($('tcSolo'), tc); if (coarse) { $('tiltRow').hidden = false; $('tiltBtn').onclick = async () => { if (TILT.on) TILT.disable(); else if (await TILT.enable()) setTimeout(TILT.center, 300); renderOpts(); }; $('tiltCal').onclick = () => { TILT.center(); Nav.rumble(0.3, 0.3, 60); }; $('tiltInv').onclick = () => { TILT.inv = !TILT.inv; renderOpts(); }; }
  function showView(v) {
    menuView = v; $('menu').hidden = false; $('mTitle').hidden = v !== 'title'; $('mMulti').hidden = v !== 'multi'; $('mSetup').hidden = v !== 'setup'; $('menu').classList.toggle('title', v === 'title'); $('mBox').classList.toggle('wide', v !== 'title');
    const el = v === 'title' ? $('mTitle') : v === 'multi' ? $('mMulti') : $('mSetup'); el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter'); $('menu').scrollTop = 0;
  }
  $('multiHost').onclick = () => openSetup('multi'); $('multiLocal').onclick = () => { setupFor = 'multi'; renderMenu(); openLobby(); }; $('multiBack').onclick = () => showView('title');
  const openSetup = (mode, step) => { if (!ready) return; setupFor = mode; AUD.sfx.select(); renderMenu(); showView('setup'); setSetupStep(step || 0); };
  $('bMulti').onclick = () => showView('multi'); $('selSum').onclick = () => openSetup('solo', 2);
  let setupStep = 0;
  function setSetupStep(step) {
    setupStep = Math.max(0, Math.min(3, step));
    document.querySelectorAll('#mSetup [data-pane]').forEach(p => { p.hidden = Number(p.dataset.pane) !== setupStep; });
    document.querySelectorAll('#stepNav [data-step]').forEach(b => { b.classList.toggle('on', Number(b.dataset.step) === setupStep); b.setAttribute('aria-current', Number(b.dataset.step) === setupStep ? 'step' : 'false'); });
    $('setupProgress').textContent = (setupStep + 1) + ' / 4';
    $('bGoSetup').textContent = setupStep === 3 ? (setupFor === 'multi' ? 'LOBBY →' : 'RENNEN STARTEN ▶') : 'WEITER →';
    $('bSetBack').textContent = setupStep === 0 ? '← MENÜ' : '← ZURÜCK';
    if (ready && setupStep >= 2 && View.previewKart) View.previewKart($(setupStep === 2 ? 'kartStage' : 'kartStageSlot'), save.char, save.kart, save.logo);
    $('menu').scrollTop = 0;
  }
  document.querySelectorAll('#stepNav [data-step]').forEach(b => b.onclick = () => setSetupStep(Number(b.dataset.step)));
  $('bSetBack').onclick = () => setupStep ? setSetupStep(setupStep - 1) : showView(setupFor === 'multi' ? 'multi' : 'title');
  $('bGoSetup').onclick = () => { if (!ready) return; AUD.sfx.select(); if (setupStep < 3) return setSetupStep(setupStep + 1); if (setupFor === 'multi') return openLobby(); players = [{ name: (save.name || '').trim() || 'Fahrer', logo: save.logo, char: save.char, kart: save.kart, conn: null, input: { s: 0, g: 0, b: 0, d: 0, i: 0 }, local: true }]; beginSeries(); };

  // ------------------------------------------------------------------ Koppeln (PeerJS)
  const randCode = n => Array.from({ length: n }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
  const remotes = () => players.filter(p => p.conn);
  async function openLobby() {
    AUD.unlock(); $('menu').hidden = true; $('lobby').hidden = false; lobbyOpen = true; players = players.filter(p => p.conn && p.conn.open || p.pad != null && Pads.list().some(q => q.index === p.pad)); if (save.kbOn === true || (!TV && save.kbOn !== false && !remotes().length)) addKbPlayer(save.kbOn !== true); updateLobby(); remotes().forEach(p => send(p.conn, { t: 'wel', cfg: cfgMsg() }));
    if (!peer) {
      $('code').textContent = '….'; $('pairUrl').textContent = 'Verbinde …';
      try { await Promise.all([window.Peer || loadScript(CDN.peer), window.qrcode || loadScript(CDN.qr)]); } catch (e) { $('pairUrl').textContent = 'Koppeln nicht möglich (Internet?)'; return; }
      createRoom();
    } else showPair();
  }
  function createRoom() {
    room = randCode(4);
    try { peer = new Peer('amk-' + room, peerCfg()); } catch (e) { $('pairUrl').textContent = 'Koppeln nicht möglich'; return; }
    peer.on('open', showPair);
    // Verbindung zum Vermittlungs-Server verloren (WLAN-Hänger): neu anmelden, damit Handys weiter beitreten können
    peer.on('disconnected', () => { setTimeout(() => { try { if (peer && !peer.destroyed && peer.disconnected) peer.reconnect(); } catch (e) {} }, 1000); });
    peer.on('error', e => { if (e.type === 'unavailable-id') { try { peer.destroy(); } catch (x) {} peer = null; createRoom(); } else $('pairUrl').textContent = 'Verbindung zum Koppel-Server nicht möglich (' + e.type + ')'; });
    peer.on('connection', c => { c.on('data', m => onRemote(c, m)); c.on('close', () => onGone(c)); c.on('error', () => onGone(c)); });
  }
  const pairUrl = () => (u => window.EasyGamesLink ? EasyGamesLink.share(u) : u)(location.href.split('#')[0].split('?')[0] + '?join=' + room + (PH ? '&ph=' + encodeURIComponent(PH) : ''));
  function showPair() { $('code').textContent = room; const url = pairUrl(); $('pairUrl').textContent = url; try { const q = qrcode(0, 'M'); q.addData(url); q.make(); $('qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); } catch (e) { $('qr').innerHTML = ''; } }
  const send = (c, m) => { try { if (c && c.open) c.send(m); } catch (e) {} };
  function addKbPlayer(auto) { if (!players.some(p => p.kbp)) players.push({ kbAuto: !!auto, name: (save.name || '').trim() || (coarse ? 'Spieler' : 'Tastatur'), logo: save.logo, char: save.char, kart: save.kart, conn: null, input: { s: 0, g: 0, b: 0, d: 0, i: 0 }, kbp: true }); }
  function onRemote(c, m) {
    if (!m || typeof m !== 'object') return;
    if (m.t === 'join') {
      const old = players.find(p => p.conn === c); const nm = String(m.name || 'Gast').trim().slice(0, 14) || 'Gast', lg = Number.isInteger(m.logo) && m.logo >= 0 && m.logo < 13 ? m.logo : 6, ch = Number.isInteger(m.ch) && m.ch >= 0 && m.ch < CHARS.length ? m.ch : 1, kt = Number.isInteger(m.kt) && m.kt >= 0 && m.kt < KARTS.length ? m.kt : 0;
      const racing = !!(R && R.S.state !== 'done'); if (old) { if (!racing) { old.name = nm; old.logo = lg; old.char = ch; old.kart = kt; } old.view = !!m.view; send(c, { t: 'wel', race: racing, slot: players.indexOf(old), cfg: cfgMsg() }); if (racing && R && R.humans.includes(old)) { if (old.view) sendRace(old); send(c, { t: 'st', ph: R.S.state === 'grid' ? 'grid' : 'race', pos: R.S.karts[R.humans.indexOf(old)].rank, n: R.S.karts.length, lap: Math.max(1, R.S.karts[R.humans.indexOf(old)].lap), laps: R.S.laps }); } return updateLobby(); }
      // Dasselbe Handy kommt nach einem Abbruch zurück: altes Kart übernehmen statt neu anzumelden
      const cid = typeof m.cid === 'string' ? m.cid.slice(0, 16) : '', back = cid && players.find(p => p.cid === cid);
      if (back) { const oc = back.conn; back.conn = c; back.gone = false; back.input = { s: 0, g: 0, b: 0, d: 0, i: 0 }; back.itemPending = 0; back.view = !!m.view; back.inAt = performance.now(); try { if (oc && oc !== c) oc.close(); } catch (e) {} if (!racing) { back.name = nm; back.logo = lg; back.char = ch; back.kart = kt; } send(c, { t: 'wel', race: racing, slot: players.indexOf(back), cfg: cfgMsg() }); if (racing && R && R.humans.includes(back)) { if (back.view) sendRace(back); send(c, { t: 'st', ph: R.S.state === 'grid' ? 'grid' : 'race', pos: R.S.karts[R.humans.indexOf(back)].rank, n: R.S.karts.length, lap: R.S.karts[R.humans.indexOf(back)].lap, laps: R.S.laps }); } return updateLobby(); }
      if (racing) return send(c, { t: 'full', msg: 'Das Rennen läuft schon – bitte nach dem Rennen beitreten.' });
      if (!coarse) players = players.filter(p => !p.kbAuto);
      if (players.length >= 4) return send(c, { t: 'full', msg: 'Alle 4 Plätze sind belegt.' });
      players.splice(players.filter(p => p.conn).length, 0, { name: nm, logo: lg, char: ch, kart: kt, cid, view: !!m.view, conn: c, input: { s: 0, g: 0, b: 0, d: 0, i: 0 } }); send(c, { t: 'wel', slot: players.findIndex(p => p.conn === c), cfg: cfgMsg() }); updateLobby();
    } else if (m.t === 'in') { const p = players.find(x => x.conn === c); if (p) { p.input.s = Math.max(-1, Math.min(1, +m.s || 0)); p.input.g = m.g ? 1 : 0; p.input.b = m.b ? 1 : 0; p.input.d = m.d ? 1 : 0; p.input.i = m.i ? 1 : 0; p.input.sw = m.sw ? 1 : 0; if (Number.isSafeInteger(m.n) && m.n >= 0) { if (p.itemSeq == null) p.itemSeq = m.n - (m.i ? 1 : 0); if (m.n > p.itemSeq) { p.itemPending = Math.min(3, (p.itemPending || 0) + m.n - p.itemSeq); p.itemSeq = m.n; } } p.inAt = performance.now(); } }
    // Start-Knopf am Handy: Lobby starten bzw. nach dem Rennen weiter
    // Strecke/Cup und Runden vom Handy aus (Lobby oder Ergebnis-Bildschirm); alle Handys bekommen die neue Auswahl
    else if (m.t === 'cfg' && players.some(p => p.conn === c) && (lobbyOpen || (R && R.ended))) {
      const v = String(m.sel || ''), n = +v.slice(1); if (v[0] === 't' && TR[n]) { save.rmode = 'race'; save.track = n; } else if (v[0] === 'c' && Track.CUPS[n]) { save.rmode = 'gp'; save.cup = n; }
      if ([2, 3, 5].includes(m.laps)) save.laps = m.laps; persist(); renderMenu(); const cm = cfgMsg(); remotes().forEach(p => send(p.conn, { t: 'cfg', cfg: cm }));
    }
    else if (m.t === 'need') { const p = players.find(x => x.conn === c); if (p && p.view && R && !R.ended) { const g = R.gun.find(x => x.p === p); if (g) sendRace(p, g.ki); else if (R.humans.includes(p)) sendRace(p); } }
    else if (m.t === 'go' && players.some(p => p.conn === c)) { if (lobbyOpen && !$('bGo').disabled) $('bGo').click(); else if (R && R.ended && !$('res').hidden) $('bNext').click(); }
  }
  const cfgMsg = () => ({ opts: TR.map((t, i) => t.arena ? null : ['t' + i, t.name]).filter(Boolean).concat(Track.CUPS.map((c, i) => ['c' + i, '🏆 ' + c.name])), sel: save.rmode === 'gp' ? 'c' + save.cup : 't' + save.track, laps: save.laps });
  function onGone(c) { const i = players.findIndex(p => p.conn === c); if (i < 0) return; const p = players[i]; p.gone = true; if (R && R.S.state !== 'done') { const k = R.S.karts[R.humans.indexOf(p)]; if (k) k.auto = true; } else { players.splice(i, 1); } updateLobby(); }
  function updateLobby() {
    const art = p => p.conn ? (p.view ? '📱 Handy · eigenes Bild' : '📱 Handy') : p.pad != null ? '🎮 Controller ' + (p.pad + 1) : coarse ? '👆 dieses Gerät' : '⌨️ Tastatur';
    $('lobList').innerHTML = [0, 1, 2, 3].map(i => { const p = players[i]; if (!p) return `<div class="slot leer" style="--c:${SLOTC[i]}"><i>+</i><b>Platz ${i + 1} frei</b><small>Taste am Controller drücken<br>oder QR-Code scannen</small></div>`;
      const c = CHARS[p.char % CHARS.length], k = KARTS[(p.kart || 0) % KARTS.length], w = !p.conn; return `<div class="slot" style="--c:${SLOTC[i]}"><span class="nr">${i + 1}</span>${w ? `<button class="weg" data-raus="${i}" aria-label="Spieler entfernen">✕</button>` : ''}<img class="fg" alt="" src="${BILD('f', c.id)}"><div class="wahl">${w ? `<button data-w="${i},c,-1" aria-label="Voriger Fahrer">‹</button>` : ''}<b>${esc(c.name)}</b>${w ? `<button data-w="${i},c,1" aria-label="Nächster Fahrer">›</button>` : ''}</div><img class="kt" alt="" src="${BILD('k', k.id)}"><div class="wahl kl">${w ? `<button data-w="${i},k,-1" aria-label="Voriges Kart">‹</button>` : ''}<span>${esc(k.name)}</span>${w ? `<button data-w="${i},k,1" aria-label="Nächstes Kart">›</button>` : ''}</div><small>${esc(p.name)} · ${art(p)}</small>${p.pad != null ? '<small class="tip">◀▶ Fahrer · ▲▼ Kart · Ⓑ raus · START los</small>' : ''}</div>`; }).join('');
    $('lobList').querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const [i, w, d] = b.dataset.w.split(','); waehle(players[+i], w, +d); }); $('lobList').querySelectorAll('[data-raus]').forEach(b => b.onclick = () => raus(players[+b.dataset.raus]));
    $('bGo').disabled = !players.length; $('kbToggle').classList.toggle('on', players.some(p => p.kbp)); $('coopToggle').classList.toggle('on', !!save.coop);
    $('coopInfo').textContent = save.coop ? (players.length >= 2 ? '🤝 Koop: ' + players.map((p, i) => i % 2 ? '' : esc(p.name) + ' fährt' + (players[i + 1] ? ', ' + esc(players[i + 1].name) + ' wirft Items und tauscht' : '')).filter(Boolean).join(' · ') : '🤝 Koop: Noch ein Spieler nötig – der zweite wirft Items und tauscht die Fahrer.') : '';
  }
  // Lokaler Mehrspieler: Jeder angeschlossene Controller tritt mit einem Tastendruck bei und wählt selbst Fahrer und Kart
  function waehle(p, w, d) { if (!p) return; const L = w === 'c' ? CHARS : KARTS, f = w === 'c' ? 'char' : 'kart'; p[f] = ((p[f] || 0) + d + L.length) % L.length; if (p.kbp && !p.conn) { save[f] = p[f]; persist(); } AUD.sfx.tick(); updateLobby(); }
  function raus(p) { if (!p) return; players = players.filter(q => q !== p); if (p.kbp) { save.kbOn = false; persist(); } AUD.sfx.back(); updateLobby(); }
  const freierFahrer = () => [0, 5, 1, 4, 6, 25, 22, 28].find(c => !players.some(p => p.char === c)) || 0;
  function padRein(idx) { if (players.some(p => p.pad === idx)) return; if (players.some(p => p.kbAuto)) players = players.filter(p => !p.kbAuto); if (players.length >= 4) return; const n = players.length + 1; players.push({ name: 'Spieler ' + n, logo: (save.logo + n * 3) % 13, char: freierFahrer(), kart: (n - 1) % KARTS.length, conn: null, input: { s: 0, g: 0, b: 0, d: 0, i: 0 }, pad: idx }); AUD.sfx.got(); Nav.rumble(0.5, 0.7, 160, idx); updateLobby(); }
  const padVor = {}; setInterval(() => {
    const L = Pads.list(); if (!lobbyOpen) { L.forEach(p => { padVor[p.index] = null; }); return; }
    for (const p of L) {
      const b = i => !!(p.buttons[i] && p.buttons[i].pressed), x = p.axes[0] || 0, y = p.axes[1] || 0, st = { a: b(0) || b(2) || b(3) || b(1) || b(9), b: b(Pads.style(p) === 'nin' ? 0 : 1), s: b(9), l: b(14) || x < -0.6, r: b(15) || x > 0.6, u: b(12) || y < -0.6, d: b(13) || y > 0.6 };
      const v = padVor[p.index]; padVor[p.index] = st; const pl = players.find(q => q.pad === p.index);
      if (!v) { if (st.a && !pl) padRein(p.index); continue; } const neu = k => st[k] && !v[k];   // wer die Lobby per Controller öffnet, ist sofort dabei
      if (!pl) { if (neu('b') && !players.some(q => q.pad != null)) { $('bLobBack').click(); return; } if (neu('a')) padRein(p.index); continue; }
      if (neu('s')) { if (!$('bGo').disabled) { $('bGo').click(); return; } } else if (neu('b')) { players = players.filter(q => q !== pl); AUD.sfx.back(); updateLobby(); } else if (neu('l')) waehle(pl, 'c', -1); else if (neu('r')) waehle(pl, 'c', 1); else if (neu('u')) waehle(pl, 'k', 1); else if (neu('d')) waehle(pl, 'k', -1);
    }
  }, 40);
  $('padAdd').onclick = () => { const p = Pads.list().find(q => !players.some(z => z.pad === q.index)); if (p) return padRein(p.index); $('padAdd').textContent = '🎮 Bitte eine Taste am Controller drücken'; setTimeout(() => { $('padAdd').textContent = '🎮 Controller hinzufügen'; }, 2500); };
  // Controller mitten im Rennen getrennt (Akku leer, Kabel raus): anhalten statt weiterfahren lassen
  addEventListener('gamepaddisconnected', e => { const i = e.gamepad.index; if (R && !R.ended && players.some(p => p.pad === i)) { $('bPause').click(); $('pauseInfo').textContent = '🎮 Controller ' + (i + 1) + ' wurde getrennt. Bitte wieder verbinden.'; } else if (lobbyOpen) { players = players.filter(p => p.pad !== i); updateLobby(); } renderMenu(); });
  addEventListener('gamepadconnected', () => { renderMenu(); });
  $('kbToggle').onclick = () => { if (players.some(p => p.kbp)) players = players.filter(p => !p.kbp); else if (players.length < 4) addKbPlayer(); save.kbOn = players.some(p => p.kbp); persist(); updateLobby(); };
  $('coopToggle').onclick = () => { save.coop = !save.coop; persist(); updateLobby(); };
  $('bLobBack').onclick = () => { $('lobby').hidden = true; lobbyOpen = false; showView('setup'); };
  $('bGo').onclick = () => { $('lobby').hidden = true; lobbyOpen = false; beginSeries(); };

  // ------------------------------------------------------------------ Serie / Rennen
  function beginSeries() {
    // Koop: Spieler 1+2 (und 3+4) teilen sich ein Kart – der erste fährt, der zweite wirft Items und tauscht die Fahrer
    const coop = !!save.coop && players.length >= 2, drivers = coop ? players.filter((_, i) => i % 2 === 0) : players.slice(), gun = coop ? players.map((p, i) => i % 2 ? { p, ki: i >> 1 } : null).filter(Boolean) : [];
    const multi = players.length > 1 || players.some(p => p.conn), bt = save.rmode === 'battle', free = save.rmode === 'free' && !bt, tt = (save.rmode === 'tt' || free) && !bt;
    const total = tt ? Math.max(1, drivers.length) : 8, specs = drivers.map((p, i) => ({ name: p.name, logo: p.logo, char: p.char == null ? save.char : p.char, kart: p.kart == null ? save.kart : p.kart, human: true, assist: p.conn ? Math.max(1, assistLvl()) : assistLvl() })), used = new Set(players.map(p => p.logo)), usedC = new Set(specs.map(s => s.char)), cpool = CHARS.map((_, i) => i).filter(i => !usedC.has(i)).sort(() => Math.random() - 0.5);
    const pool = Array.from({ length: 13 }, (_, i) => i).filter(i => !used.has(i)).sort(() => Math.random() - 0.5);
    const omaRun = !bt && (save.rmode === 'gp' ? Track.CUPS[save.cup].tracks : [save.track]).every(t => TR[t] && TR[t].world === 'oma'), rollK = KARTS.findIndex(k => k.id === 'rollator');
    if (omaRun) cpool.sort((a, b) => (OMA.is(CHARS[a]) ? 1 : 0) - (OMA.is(CHARS[b]) ? 1 : 0));
    for (let b = 0; specs.length < total; b++) { const lg = pool[b % pool.length]; const ch = cpool.length ? cpool.pop() : Math.floor(Math.random() * CHARS.length); specs.push({ name: CHARS[ch].name, logo: lg, char: ch, kart: omaRun && OMA.is(CHARS[ch]) && rollK >= 0 ? rollK : Math.floor(Math.random() * KARTS.length), human: false, skill: save.skill }); }
    if (save.duo || coop) specs.forEach((sp, i) => { const gn = gun.find(g => g.ki === i); sp.co = gn && gn.p.char != null && gn.p.char !== sp.char ? gn.p.char : sp.human ? (i === 0 && !(players[0] && players[0].conn) ? coOf(sp.char) : (sp.char + 7) % CHARS.length) : (cpool.length ? cpool.pop() : (sp.char + 11) % CHARS.length); sp.sp = spOf(sp.char); sp.sp2 = spOf(sp.co); });
    if (window.KRTT && !bt && !tt) KRTT.vor(specs, drivers.length);
    GP = { specs, tt, free, cc: tt || free ? 2 : (save.cc == null ? 2 : save.cc), race: 0, pts: specs.map(() => 0), gp: save.rmode === 'gp' && !tt, order: bt ? [TR[save.arena] && TR[save.arena].arena ? save.arena : TR.findIndex(t => t.arena)] : save.rmode === 'gp' && !tt ? Track.CUPS[save.cup].tracks.slice() : [save.track], multi, battle: bt ? (save.bmode || 'ball') : null, teams: bt && save.bteam, drivers, gun };
    startRace();
  }
  function startRace() {
    const tIdx = GP.order[GP.race], mi = GP.cc === 3, tr = getTrack(tIdx, mi), tKey = mi ? 'm' + tIdx : tIdx; if (curTrackIdx !== tKey) { View.setTrack(tr); curTrackIdx = tKey; }
    const racers = GP.specs.map((s, i) => ({ name: s.name, logo: s.logo, char: s.char, co: s.co, sp: s.sp, sp2: s.sp2, kart: s.kart, assist: s.assist, human: s.human, skill: s.skill, team: GP.teams ? i % 2 : null, color: GP.teams ? TEAMC[i % 2] : View.KCOL[i % 8] }));
    const S = Sim.create({ track: tr, cc: GP.cc, laps: GP.free ? 999999 : save.laps, racers, items: !GP.tt, free: GP.free, shuffle: true, battle: GP.battle, teams: GP.teams }), humans = (GP.drivers || players).slice();
    humans.forEach(p => { p.gone = p.gone && !p.conn ? false : p.gone; });
    View.perfReset(); acc = 0; R = { S, tr, tIdx, humans, gun: GP.gun || [], count: 4, lastCount: 99, huds: [], miniAt: 0, pushAt: 0, firstFin: false, ended: false, trackMap: null };
    humans.forEach((p, i) => { if (p.gone) S.karts[i].auto = true; p.inAt = performance.now(); p.input.s = p.input.g = p.input.b = p.input.d = p.input.i = 0; p.itemPending = 0; });
    // Handys mit eigenem Rennbild brauchen kein Feld im Splitscreen; zeigt keiner ein eigenes Bild hier, bleiben alle sichtbar (Fernseher als Zuschauerbild)
    R.vis = humans.map((_, i) => i).filter(i => !(humans[i].conn && humans[i].view)); if (!R.vis.length) R.vis = [0]; R.rid = ++raceNo; R.snapAt = 0; R.fxq = [];
    nVp = Math.min(4, R.vis.length); $('tbar').classList.toggle('mid', nVp > 1); View.resize(innerWidth, innerHeight, nVp); View.setupRace(S, R.vis.slice(0, 4)); ghostLoad(); buildHud(); buildMap();
    humans.forEach(p => { if (p.conn && p.view) sendRace(p); }); R.gun.forEach(g => { g.p.input = { s: 0, g: 0, b: 0, d: 0, i: 0 }; g.p.itemPending = 0; if (g.p.conn && g.p.view) sendRace(g.p, g.ki); });
    document.body.classList.add('racing'); themeCol(R && R.tr && R.tr.def.sky ? R.tr.def.sky[0] : null); $('menu').hidden = true; $('res').hidden = true; $('hud').hidden = false; $('tbar').hidden = false; AUD.bed('race', GP.battle ? 'battle' : tr.def); RADIO.resume();
    const raceLoad = $('raceLoad'); raceLoad.hidden = false; raceLoad.querySelector('.race-load-title').textContent = TR[tIdx].name; raceLoad.querySelector('.race-load-sub').textContent = GP.battle ? 'BATTLE · ' + BNAME[GP.battle].toUpperCase() : GP.free ? 'FREIES FAHREN' : GP.gp ? Track.CUPS[save.cup].name : 'ARCADE-RENNEN'; raceLoad.querySelector('.race-load-tip').textContent = GP.battle ? { ball: 'Jeder Treffer kostet einen Ballon. Mit Turbo rammen klaut einen!', cap: 'Schnapp dir den Funkpokal und halte ihn – Treffer lassen ihn fallen.', bomb: 'Bomben rollen aus und explodieren – die Druckwelle trifft alle in der Nähe.' }[GP.battle] : ['Drifte durch Kurven und löse einen Mini-Turbo aus.','Nutze Boostfelder und Windschatten zum Überholen.','Drücke im Sprung die Drift-Taste: Der Super-Trick gibt mehr Turbo.'][tIdx % 3]; R.introLoading = true; const t0 = performance.now(); View.prepare(racers.map(r => r.char).concat(racers.filter(r => r.co != null).map(r => r.co)), 6000).then(() => { if (!R || R.S !== S) return; R.introTimer = setTimeout(() => { if (R && R.S === S) { R.introLoading = false; raceLoad.hidden = true; push('grid'); } }, Math.max(0, 1350 - (performance.now() - t0))); }); paused = false;
  }
  function banner(t, sub, ms, cls) { const b = $('banner'); b.innerHTML = esc(t) + (sub ? '<small>' + esc(sub) + '</small>' : ''); b.className = 'pop'; b.style.color = cls || '#fff'; b.hidden = false; void b.offsetWidth; clearTimeout(banner.k); if (ms) banner.k = setTimeout(() => { b.hidden = true; }, ms); }
  // HUD je Fahrer
  function buildHud() {
    const hud = $('hud'); hud.innerHTML = ''; R.huds = R.vis.slice(0, 4).map(i => { const p = R.humans[i], d = document.createElement('div'); d.className = 'vp'; d.style.setProperty('--sc', SLOTC[i]); const gn = R.gun.find(g => g.ki === i); d.innerHTML = `<div class="spl"></div><div class="nm">${esc(p.name)}${gn ? ' 🤝 ' + esc(gn.p.name) : ''}</div><div class="item"></div><div class="item2" hidden title="Beifahrer-Item (Tauschen)"></div><div class="fog"></div><canvas width="160" height="160"></canvas><div class="pos"></div><div class="lap"></div><div class="spd"></div><div class="msg"></div>`; hud.appendChild(d); return { ki: i, d, c: {}, spl: d.querySelector('.spl'), item: d.querySelector('.item'), item2: d.querySelector('.item2'), last2: undefined, fog: d.querySelector('.fog'), fogT: 0, cv: d.querySelector('canvas'), pos: d.querySelector('.pos'), lap: d.querySelector('.lap'), spd: d.querySelector('.spd'), msg: d.querySelector('.msg'), lastItem: null, msgT: 0 }; }); layoutHud();
  }
  function layoutHud() { if (!R) return; const rs = View.rects(Math.max(1, R.huds.length), innerWidth, innerHeight); R.huds.forEach((h, i) => { const r = rs[i]; Object.assign(h.d.style, { left: r[0] + 'px', top: (innerHeight - r[1] - r[3]) + 'px', width: r[2] + 'px', height: r[3] + 'px' }); }); }
  function buildMap() {
    const tr = R.tr; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < tr.N; i++) { x0 = Math.min(x0, tr.P[i * 2]); x1 = Math.max(x1, tr.P[i * 2]); z0 = Math.min(z0, tr.P[i * 2 + 1]); z1 = Math.max(z1, tr.P[i * 2 + 1]); }
    const sc = 140 / Math.max(x1 - x0, z1 - z0), c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'); const X = x => 10 + (x - x0) * sc, Z = z => 150 - (z - z0) * sc;
    g.lineJoin = 'round'; g.lineCap = 'round'; const path = () => { g.beginPath(); for (let i = 0; i <= tr.N; i++) { const j = i % tr.N; i ? g.lineTo(X(tr.P[j * 2]), Z(tr.P[j * 2 + 1])) : g.moveTo(X(tr.P[0]), Z(tr.P[1])); } }; g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 12; path(); g.stroke(); g.strokeStyle = '#f2f6ff'; g.lineWidth = 7; path(); g.stroke();
    g.fillStyle = '#111'; g.fillRect(X(tr.P[0]) - 6, Z(tr.P[1]) - 2, 12, 4); R.trackMap = { c, X, Z };
  }
  function drawMini(h, hi) {
    const g = h.cv.getContext('2d'), m = R.trackMap; g.clearRect(0, 0, 160, 160); g.drawImage(m.c, 0, 0); const S = R.S;
    S.karts.forEach((k, i) => { if (i === hi) return; g.fillStyle = k.human ? SLOTC[i % 4] : '#ff9a1f'; g.beginPath(); g.arc(m.X(k.x), m.Z(k.z), 5, 0, 7); g.fill(); }); if (S.obj && S.obj.holder < 0) { g.fillStyle = '#ffd24a'; g.strokeStyle = '#000'; g.lineWidth = 2; g.beginPath(); g.arc(m.X(S.obj.x), m.Z(S.obj.z), 7, 0, 7); g.fill(); g.stroke(); } const k = S.karts[hi]; g.fillStyle = '#fff'; g.beginPath(); g.arc(m.X(k.x), m.Z(k.z), 9, 0, 7); g.fill(); g.fillStyle = SLOTC[hi % 4]; g.beginPath(); g.arc(m.X(k.x), m.Z(k.z), 6.5, 0, 7); g.fill();
  }
  function updateHud(dt) {
    const S = R.S; R.huds.forEach(h => {
      const i = h.ki, k = S.karts[i], n = S.karts.length, lap = Math.max(1, Math.min(S.laps, k.lap));
      const c = h.c, pos = k.rank * 100 + n, lp = k.finished ? S.laps : lap, sp = Math.round(Math.max(0, k.vf) * 3.6 * 0.9), roll = k.itemT > 0 && !(k.item && k.co != null), roll2 = k.itemT > 0 && !!k.item && k.co != null, fast = k.boostT > 0;
      if (c.pos !== pos) { c.pos = pos; h.pos.innerHTML = `${k.rank}<small>.</small>`; h.pos.dataset.p = k.rank <= 3 ? k.rank : 'n'; } const cn = k.coins || 0; if (S.battle) { const sc = S.battle === 'ball' ? (k.out ? '💥 RAUS' : '🎈'.repeat(Math.max(0, k.bal))) : S.battle === 'cap' ? '📻 ' + Math.floor(S.teams && S.tsc ? S.tsc[k.team] : k.hold) + '<small>/' + S.goal + ' s</small>' : '💣 ' + (S.teams && S.tsc ? S.tsc[k.team] : k.pts) + '<small>/' + S.goal + '</small>', tl = Math.max(0, Math.ceil(S.lim - (S.state === 'race' ? S.t : 0))), bk = sc + tl; if (c.lap !== bk) { c.lap = bk; h.lap.innerHTML = `${S.teams ? `<span class="cn bteamhud" style="color:${TEAMC[k.team]}">${k.team ? '🔵' : '🔴'} ${TEAMN[k.team]}</span>` : ''}<span class="cn bsc">${sc}</span><span class="lp"><b>⏱</b>${Math.floor(tl / 60)}:${String(tl % 60).padStart(2, '0')}</span>`; } } else if (c.lap !== lp || c.cn !== cn) { c.lap = lp; c.cn = cn; h.lap.innerHTML = `<span class="cn${cn >= 10 ? ' max' : ''}"><i></i>${String(cn).padStart(2, '0')}</span><span class="lp"><b>🏁</b>${lp}<small>/${S.laps}</small></span>`; } if (c.sp !== sp) { c.sp = sp; h.spd.innerHTML = `${sp}<small>km/h</small>`; }
      if (h.item2) { const i2 = k.co == null ? null : roll2 ? '❓' : itemHtml(k.item2, k.item2N) || ''; if (i2 !== h.last2) { h.last2 = i2; h.item2.hidden = i2 == null; h.item2.innerHTML = i2 || ''; h.item2.classList.toggle('empty', !i2); h.item2.classList.toggle('roll', roll2); } }
      const it = roll ? '❓' : itemHtml(k.item, k.itemN); if (it !== h.lastItem) { h.item.innerHTML = it; h.lastItem = it; h.item.classList.toggle('empty', !it); } if (c.roll !== roll) { c.roll = roll; h.item.classList.toggle('roll', roll); } if (c.fast !== fast) { c.fast = fast; h.spl.classList.toggle('on', fast); }
      if (h.msgT > 0) { h.msgT -= dt; if (h.msgT <= 0) h.msg.textContent = ''; } if (h.fogT > 0) { h.fogT -= dt; if (h.fogT <= 0) h.fog.classList.remove('on'); }
      if (R.miniAt <= 0) drawMini(h, i);
    }); if (R.miniAt <= 0) R.miniAt = 0.12; else R.miniAt -= dt;
  }
  const hudOf = ki => R.huds.find(h => h.ki === ki), hmsg = (ki, t, sec) => { const h = hudOf(ki); if (h) { h.msg.textContent = t; h.msgT = sec || 1.6; } };
  function push(ph) { R && R.humans.map((p, i) => [p, i]).concat(R.gun.map(g => [g.p, g.ki])).forEach(([p, i]) => { if (!p.conn) return; const k = R.S.karts[i]; send(p.conn, { t: 'st', ph, pos: k.rank, n: R.S.karts.length, lap: Math.max(1, Math.min(R.S.laps, k.lap)), laps: R.S.laps, item: k.item ? ITEM_ICON[k.item] + (k.itemN > 1 ? '×' + k.itemN : '') : '', roll: k.itemT > 0, spd: Math.round(Math.max(0, k.vf) * 3.24), fin: k.finished }); }); }
  const isHuman = ki => ki < R.humans.length;
  const chOf = ki => { const k = R && R.S && R.S.karts[ki]; return k && k.char != null ? CHARS[k.char % CHARS.length] : null; };
  // Eigenes Rennbild am Handy: einmal Strecke/Karts, dann ~20× pro Sekunde der Zustand (das Handy zeichnet und glättet selbst)
  let raceNo = 0; const r2 = v => Math.round(v * 100) / 100, FXE = { trick: 1, coin: 1, boom: 1, splat: 1, smash: 1, rockBounce: 1, hit: 1, pad: 1, flash: 1, use: 1, fog: 1 };
  function sendRace(p, me) { const S = R.S; send(p.conn, { t: 'race', r: R.rid, tr: R.tIdx, mi: GP.cc === 3 ? 1 : 0, items: S.items, bt: S.battle, me: me == null ? R.humans.indexOf(p) : me, karts: S.karts.map(k => [k.logo, k.char, k.kart]), boxes: S.boxes.map(b => [r2(b.x), r2(b.z)]), coins: S.coins.map(c => [r2(c.x), r2(c.z), r2(c.f)]), pads: S.pads.map(q => [r2(q.x), r2(q.z), r2(q.th)]) }); }
  function sendSnap() {
    const S = R.S, vw = R.humans.concat(R.gun.map(g => g.p)).filter(p => p.conn && p.view && !p.gone); if (!vw.length) { R.fxq.length = 0; return; }
    const k = []; for (const q of S.karts) k.push(r2(q.x), r2(q.z), Math.round(q.th * 1000) / 1000, r2(q.vf), r2(q.steer), r2(q.drift || 0), r2(q.spinT), q.boostT > 0 ? 1 : 0, Math.round(q.shieldT * 10) / 10, q.rough ? 1 : 0, q.dTier || 0, q.item || 0, q.itemN || 0);
    const m = { t: 's', r: R.rid, k, b: S.boxes.map(b => b.cd > 0 ? 1 : 0).join(''), c: S.coins.map(c => c.cd > 0 ? 1 : 0).join(''), cn: S.karts.map(q => q.coins || 0), ai: S.karts.map(q => q.airT > 0 ? Math.round(q.airT * 100) / 100 + ':' + Math.round(q.airMax * 100) / 100 : 0), h: S.hazards.map(h => [h.kind, r2(h.x), r2(h.z)]), p: S.proj.map(q => [q.kind, r2(q.x), r2(q.z), r2(q.th)]), e: R.fxq.splice(0) }; if (S.battle) { m.bb = S.karts.map(q => q.out ? -1 : q.bal); if (S.obj) m.ob = [r2(S.obj.x), r2(S.obj.z), S.obj.holder]; }
    vw.forEach(p => send(p.conn, m));
  }
  // Vibration je Ereignis (Gamepad des Spielers bzw. Handy): [stark, schwach, ms]
  const RUMBLE = { hit: [0.9, 0.6, 320], boom: [1, 0.8, 380], wall: [0.5, 0.3, 120], bump: [0.35, 0.5, 90], pad: [0.1, 0.6, 160], miniturbo: [0.2, 0.7, 200], go: [0.3, 0.5, 160], got: [0, 0.35, 60], finish: [0.6, 0.6, 450] };
  function buzz(e) {
    const r = RUMBLE[e.t]; if (!r || save.rumble === false || !R) return; const ks = e.t === 'go' ? R.humans.map((_, i) => i) : e.t === 'bump' ? [e.k, e.o] : [e.k];
    for (const ki of ks) { const p = R.humans[ki]; if (!p || p.conn) continue; const m = e.t === 'miniturbo' ? 0.6 + 0.2 * (e.tier || 1) : 1; Nav.rumble(r[0] * m, r[1] * m, r[2], p.pad != null ? p.pad : null); }
  }
  function onEvent(e) {
    buzz(e);
    const S = R.S;
    switch (e.t) {
      case 'go': banner('LOS!', '', 800, '#7cff9a'); AUD.sfx.beep(true); break;
      case 'rocket': if (isHuman(e.k)) { AUD.sfx.boost(); hmsg(e.k, e.tier > 2 ? '🚀🚀 DOPPELTURBO-START!' : e.tier > 1 ? '🚀 RAKETENSTART!' : '🔥 GUTER START!', 1.5); } { const k = S.karts[e.k]; if (k) View.burst(k.x - Math.sin(k.th) * 2.4, 0.8, k.z - Math.cos(k.th) * 2.4, e.tier > 1 ? 0xff9a1f : 0x66ccff, 14 + e.tier * 6, 5, 3); } break;
      case 'stall': if (isHuman(e.k)) { AUD.sfx.stall(); hmsg(e.k, '💨 Motor abgewürgt – zu früh Gas!', 1.6); } break;
      case 'box': if (isHuman(e.k)) AUD.sfx.box(); break;
      case 'coin': if (isHuman(e.k)) AUD.sfx.coin(S.karts[e.k].coins); break;
      case 'jump': if (isHuman(e.k)) AUD.sfx.pad(); break;
      case 'trick': if (isHuman(e.k)) { AUD.sfx.trick(); hmsg(e.k, e.gross ? '🌟 SUPER-TRICK!' : 'TRICK!', 0.9); } break;
      case 'got': if (isHuman(e.k)) { AUD.sfx.got(); hmsg(e.k, OMA.item(chOf(e.k), e.item, ITEM_NAME[e.item]), 1.2); } break;
      case 'use': if (isHuman(e.k)) { const os = OMA.say(chOf(e.k), e.item === 'boost' ? 'boost' : 'use'); if (os && Math.random() < 0.5) hmsg(e.k, '💬 ' + os, 1.4); (({ boost: AUD.sfx.boost, shield: AUD.sfx.shield, rocket: AUD.sfx.rocket, mine: AUD.sfx.drop, banana: AUD.sfx.drop, rock: AUD.sfx.throw, bomb: AUD.sfx.throw, flash: () => {}, fog: AUD.sfx.fogs, giga: AUD.sfx.throw, comet: AUD.sfx.thunder, heart: AUD.sfx.shield, fire: AUD.sfx.boost })[e.item] || (() => {}))(); if (SP_NAME[e.item]) hmsg(e.k, ITEM_ICON[e.item] + ' ' + SP_NAME[e.item].toUpperCase() + '!', 1.3); } break;
      case 'swap': if (isHuman(e.k)) { AUD.sfx.swap(); const k = S.karts[e.k]; hmsg(e.k, '⇄ ' + (CHARS[k.sw ? k.co : k.char] || {}).name + ' fährt!', 1.1); } break;
      case 'comet': AUD.sfx.thunder(); (e.ids || []).forEach(id => { if (isHuman(id)) hmsg(id, '☄️ FUNK-KOMET!', 1.3); }); break;
      case 'burn': AUD.sfx.hit(); break;
      case 'pop': if (isHuman(e.k)) hmsg(e.k, e.n > 0 ? '🎈 BALLON GEPLATZT! Noch ' + e.n : '💥 LETZTER BALLON!', 1.4); if (isHuman(e.by) && e.by !== e.k) hmsg(e.by, '🎯 TREFFER! ' + esc(S.karts[e.k].name), 1.2); break;
      case 'out': AUD.sfx.boom(); if (isHuman(e.k)) { hmsg(e.k, '💥 AUSGESCHIEDEN – Platz ' + S.karts.filter(q => !q.out).length + 1, 3); if (!GP.multi) banner('AUSGESCHIEDEN', 'Alle Ballons geplatzt', 2200, '#ff6a6a'); } break;
      case 'steal': AUD.sfx.got(); if (isHuman(e.k)) hmsg(e.k, S.battle === 'cap' ? '📻 POKAL GEKLAUT!' : '🎈 BALLON GEKLAUT!', 1.3); if (isHuman(e.o)) hmsg(e.o, S.battle === 'cap' ? '😱 POKAL WEG!' : '😱 BALLON GEKLAUT!', 1.3); break;
      case 'grab': AUD.sfx.got(); if (isHuman(e.k)) hmsg(e.k, '📻 DU HAST DEN POKAL! Halte ihn!', 1.6); break;
      case 'drop': if (isHuman(e.k)) hmsg(e.k, '📻 POKAL VERLOREN!', 1.3); break;
      case 'score': if (isHuman(e.k)) { AUD.sfx.coin(); hmsg(e.k, '💣 TREFFER! ' + e.n + '/' + S.goal, 1.2); } break;
      case 'hit': if (isHuman(e.k)) { if (e.kind === 'banana') AUD.sfx.slip(); else if (e.kind !== 'flash') AUD.sfx.hit(); const os = OMA.say(chOf(e.k), 'hit'); hmsg(e.k, os ? '💬 ' + os : { banana: 'AUSGERUTSCHT!', rock: 'FELSBROCKEN!', flash: 'FUNK-BLITZ!', rocket: 'GETROFFEN!', mine: 'STÖRSIGNAL!' }[e.kind] || 'GETROFFEN!', 1.3); const p = R.humans[e.k]; if (p.conn) send(p.conn, { t: 'ev', e: 'hit' }); } break;
      case 'flash': AUD.sfx.thunder(); { const f = $('fxFlash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); } if (isHuman(e.k)) hmsg(e.k, 'FUNK-BLITZ!', 1.2); break;
      case 'fog': AUD.sfx.fogs(); (e.ids || []).forEach(id => { if (isHuman(id)) { const h = hudOf(id); if (h) { h.fog.classList.add('on'); h.fogT = 3.8; } hmsg(id, 'NEBELBOMBE!', 1.4); } }); break;
      case 'splat': AUD.sfx.splat(); break;
      case 'smash': AUD.sfx.smash(); break;
      case 'shieldHit': if (isHuman(e.k)) AUD.sfx.shield(); break;
      case 'wall': if (isHuman(e.k)) AUD.sfx.wall(); break;
      case 'bump': if (isHuman(e.k) || isHuman(e.o)) AUD.sfx.bump(); break;
      case 'pad': if (isHuman(e.k)) AUD.sfx.pad(); break;
      case 'miniturbo': if (isHuman(e.k)) { AUD.sfx.mini(e.tier); hmsg(e.k, ['', 'MINI-TURBO', 'SUPER-TURBO', 'ULTRA-TURBO'][e.tier], 1); } break;
      case 'boom': AUD.sfx.boom(); break;
      case 'lap': if (GP.tt && e.k === 0) ghostLap(e.time); if (isHuman(e.k)) { AUD.sfx.lap(); const left = S.laps - e.lap; if (left === 1 && !GP.tt) AUD.letzteRunde(); hmsg(e.k, left === 1 ? 'LETZTE RUNDE!' : left > 1 ? 'RUNDE ' + (e.lap + 1) : '', 1.8); if (GP.tt || true) noteLap(e.k, e.time); } break;
      case 'finish': if (isHuman(e.k)) { const k = S.karts[e.k]; if (!R.firstFin) { R.firstFin = true; AUD.sfx.finish(); } hmsg(e.k, k.rank === 1 ? '🏆 SIEG!' : 'ZIEL! Platz ' + k.rank, 4); if (e.k === 0 && !GP.multi) { const os = OMA.say(chOf(e.k), k.rank <= 3 ? 'win' : 'lose'); banner(k.rank === 1 ? 'SIEG!' : 'ZIEL!', 'Platz ' + k.rank + (os ? ' · „' + os + '“' : ''), os ? 3200 : 2200, '#ffd24a'); } const p = R.humans[e.k]; if (p.conn) send(p.conn, { t: 'ev', e: 'fin', pos: k.rank }); } break;
    }
  }
  function noteLap(ki, time) { if (GP.multi || ki !== 0) return; const id = R.tr.def.id, b = save.best[id] || (save.best[id] = {}); if (!b.lap || time < b.lap) { b.lap = time; persist(); R.newBest = time; } }
  // Eingabe der Menschen
  function readInputs() {
    const pads = Pads.list(), now = performance.now();
    const out = R.humans.map((p, i) => { if (window.KRTT && KRTT.an) { const e = KRTT.eingabe(i, R); if (e) return e; }
      if (p.conn) { const k = R.S.karts[i]; const stale = now - (p.inAt || 0) > 5000; if (!k.finished) k.auto = !!p.gone || stale; const use = (p.itemPending || 0) > 0 && !!k.item && k.itemT <= 0; if (use) p.itemPending--; return { ...p.input, g: stale ? 0 : p.input.g, b: stale ? 0 : p.input.b, s: stale ? 0 : p.input.s, i: use ? 1 : 0, itemPress: use }; }
      let r; if (p.pad != null) r = Pads.read(pads.find(x => x.index === p.pad));
      else { const pa = Pads.any(); let s = (kb.r - kb.l) + tc.s + (p.local ? pa.s : 0); if (TILT.on && !s) s = TILT.v; r = { s: clampN(s, -1, 1), aim: (p.local && pa.aim) || (kb.b || kb.lb || tc.lb ? -1 : 0) }; ['g', 'b', 'd', 'i', 'sw', 'lb', 'hn', 'cam', 'rn', 'rp', 'ro'].forEach(k => { r[k] = kb[k] || tc[k] || (p.local && pa[k]) ? 1 : 0; }); }
      extraActs(p, i, r); return r;
    });
    // Koop-Beifahrer: wirft Items (auch nach hinten) und tauscht die Fahrer im Kart seines Partners
    R.gun.forEach(({ p, ki }) => { const r = out[ki], k = R.S.karts[ki]; if (!r || !k) return; let g;
      if (p.conn) { const use = (p.itemPending || 0) > 0 && !!k.item && k.itemT <= 0; if (use) p.itemPending--; g = { i: use ? 1 : 0, itemPress: use, sw: p.input.sw ? 1 : 0, aim: p.input.aim || 0 }; }
      else if (p.pad != null) { const q = Pads.read(pads.find(x => x.index === p.pad)); g = { i: q.i || q.g ? 1 : 0, sw: q.sw || q.d ? 1 : 0, aim: q.aim || (q.b ? -1 : 0) }; }
      else g = { i: kb.i || tc.i ? 1 : 0, sw: kb.sw || tc.sw ? 1 : 0, aim: kb.b || kb.lb ? -1 : kb.g ? 1 : 0 };
      if (p.kbp || p.pad != null) { r.i = g.i; r.sw = g.sw; if (g.aim) r.aim = g.aim; } else { r.i = r.i || g.i; r.itemPress = r.itemPress || g.itemPress; r.sw = r.sw || g.sw; if (g.aim) r.aim = g.aim; } });
    return out;
  }
  // Zusatzaktionen (nur Flanken): Kamera, Rückblick, Hupe, Radio
  function extraActs(p, ki, r) { const pv = p._pv || (p._pv = {}), up = k => r[k] && !pv[k]; if (up('cam')) { const m = View.camNext(ki); save.cam = View.camMode; persist(); hmsg(ki, '🎥 ' + m, 1.1); } View.setBack(ki, !!r.lb); if (up('hn')) { AUD.sfx.horn(ki % 2); View.honk(ki); } if (up('rn')) RADIO.step(1); if (up('rp')) RADIO.step(-1); if (up('ro')) RADIO.toggle(); ['cam', 'lb', 'hn', 'rn', 'rp', 'ro'].forEach(k => { pv[k] = r[k]; }); }
  function finishRace() {
    if (R.ended) return; R.ended = true; AUD.engine(false); AUD.bed('off'); document.body.classList.remove('racing'); themeCol(null); $('hud').hidden = true; $('tbar').hidden = true; $('banner').hidden = true;
    const res = Sim.results(R.S); GP.race++; const finalGp = GP.gp && GP.race >= GP.order.length;
    { const b = Math.min(...res.filter(r => r.k.human).map(r => r.pos)); AUD.ergebnis(b); setTimeout(() => { if (R && R.ended && !AUD.muted) AUD.bed('menu'); }, 9000); }
    res.forEach(r => { GP.pts[r.k.k] += GP_PTS[r.pos - 1] || 0; });
    const humanBest = R.humans.length === 1 ? res.find(r => r.k.k === 0) : null;
    if (humanBest && humanBest.finished && !GP.multi && !GP.battle) { const id = R.tr.def.id, b = save.best[id] || (save.best[id] = {}); const key = 'race' + save.laps; if (!b[key] || humanBest.time < b[key]) { b[key] = humanBest.time; persist(); } }
    const rows = GP.gp ? res.slice().sort((a, b) => GP.pts[b.k.k] - GP.pts[a.k.k] || a.pos - b.pos) : res;
    $('resTitle').textContent = GP.battle && GP.teams ? (R.S.winTeam >= 0 ? (R.S.winTeam ? '🔵 ' : '🔴 ') + TEAMN[R.S.winTeam] + ' gewinnt!' : '🤝 Unentschieden') : GP.battle ? '🎈 Battle · ' + BNAME[GP.battle] : finalGp ? '🏆 Cup-Wertung' : GP.gp ? `Ergebnis ${GP.race}/${GP.order.length} – ${R.tr.def.name}` : GP.tt ? 'Zeitfahren' : R.tr.def.name;
    $('resSub').textContent = GP.battle ? (GP.teams ? BNAME[GP.battle] + ' · ' : '') + R.tr.def.name + ' · ' + (R.S.t >= R.S.lim ? 'Zeit abgelaufen' : 'Entschieden') : R.newBest && !GP.multi ? '🏆 Neue Bestrunde: ' + fmtT(R.newBest) : GP.gp ? 'Punkte: 15 · 12 · 10 · 8 · 6 · 4 · 2 · 1' : '';
    $('resList').innerHTML = rows.map((r, i) => { const hi = r.k.human, ci = hi ? r.k.k % 4 : -1; return `<div class="brow" style="--sc:${GP.teams ? TEAMC[r.team] : hi ? SLOTC[ci] : '#9fb4d6'}"><span>${GP.gp ? i + 1 : r.pos}. ${GP.teams ? (r.team ? '🔵 ' : '🔴 ') : ''}<img class="pt" alt="" src="${BILD('f', CHARS[r.k.char % CHARS.length].id)}"> ${esc(r.k.name)}${GP.battle ? '' : r.finished ? '' : ' (nicht im Ziel)'} <small style="color:var(--mut)">${r.best ? '⏱ ' + fmtT(r.best) : ''}</small></span><b>${GP.battle ? (GP.battle === 'ball' ? (r.finished ? '🎈 ' + r.score : '💥 raus') : GP.battle === 'cap' ? '📻 ' + r.score.toFixed(1) + ' s' : '💣 ' + r.score + ' P.') : GP.gp ? GP.pts[r.k.k] + ' P.' : fmtT(r.time)}</b></div>`; }).join('');
    $('bNext').textContent = GP.gp && !finalGp ? 'NÄCHSTE STRECKE' : 'NOCH EINMAL'; $('res').hidden = false; push('res');
    R.humans.map((p, i) => [p, i]).concat(R.gun.map(g => [g.p, g.ki])).forEach(([p, i]) => { if (p.conn) send(p.conn, { t: 'ev', e: 'res', pos: res.find(r => r.k.k === i).pos }); });
    R.finalGp = finalGp; if (window.KRTT) KRTT.nach(res);
  }
  $('bNext').onclick = () => { $('res').hidden = true; const wasGp = GP.gp, fin = R.finalGp; if (wasGp && !fin) startRace(); else { players = players.filter(p => !p.gone); if (R.humans.length === 1 && !R.humans[0].conn && !R.humans[0].kbp) { players[0] = R.humans[0]; } beginSeries(); } };
  $('bMenu').onclick = toMenu;
  // Statusleiste am Handy in Himmelsfarbe statt schwarzem Balken über dem Rennbild
  function themeCol(c) { const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = c || '#05060f'; }
  function toMenu() { themeCol(null); if (R && R.introTimer) clearTimeout(R.introTimer); $('raceLoad').hidden = true; R = null; $('res').hidden = true; $('pause').hidden = true; $('hud').hidden = true; $('tbar').hidden = true; $('banner').hidden = true; document.body.classList.remove('racing'); AUD.engine(false); AUD.bed('menu'); showView('title'); nVp = 1; View.resize(innerWidth, innerHeight, 1); players.forEach(p => { if (p.conn) send(p.conn, { t: 'st', ph: 'lobby' }); }); players = players.filter(p => p.conn && !p.gone || p.pad != null); if (TV) openLobby(); }
  { const lb = $('bLook'), on = v => e => { e.preventDefault(); tc.lb = v; }; ['pointerdown'].forEach(t => lb.addEventListener(t, on(1))); ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => lb.addEventListener(t, on(0)));
    $('bCam').onclick = () => { if (!R) return; const m = View.camNext(R.vis[0] || 0); save.cam = View.camMode; persist(); hmsg(R.vis[0] || 0, '🎥 ' + m, 1.1); };
    $('bRadio').onclick = () => RADIO.step(1); let rt = 0; $('bRadio').addEventListener('contextmenu', e => { e.preventDefault(); RADIO.toggle(false); }); }
  $('bPause').onclick = () => { $('pauseInfo').textContent = ''; if (R && !R.ended) { paused = true; R.dirty = true; $('pause').hidden = false; } }; $('bResume').onclick = () => { paused = false; $('pause').hidden = true; }; $('bQuit').onclick = toMenu;
  // Controller: im Rennen liest das Spiel den Pad selbst (Gas, Lenken …) – die Menü-Steuerung von gamepad.js ruht dann; Start = Pause
  let padStart = false; setInterval(() => { const racing = !!(R && !R.ended && !paused); const typing = !racing && document.activeElement && document.activeElement.tagName === 'INPUT'; if (window.EasyGamesPad && EasyGamesPad.enabled() !== typing) EasyGamesPad.enabled(typing); const st = Pads.list().some(p => p.buttons && p.buttons[9] && p.buttons[9].pressed); if (st && !padStart && racing) $('bPause').click(); padStart = st; }, 80);

  // ------------------------------------------------------------------ Hauptschleife
  // Feste 60-Hz-Simulation; gezeichnet wird zwischen den letzten beiden Schritten interpoliert (flüssig auch bei 90/120/144 Hz).
  // Verdeckte Ansichten (Einrichten, Lobby, Ergebnis) werden mit weniger Bildern gezeichnet, Pause nur bei Bedarf.
  // Zeitfahren mit Geist: die beste eigene Runde je Strecke wird aufgezeichnet (alle 0,1 s) und fährt durchscheinend mit
  const GKEY = id => 'akGhost:' + id;
  function ghostRec(S) { const k = S.karts[0]; if (S.state !== 'race' || k.finished) return; R.gc = (R.gc || 0) + 1; if (R.gc % 6) return; (R.gRec || (R.gRec = [])).push(Math.round(k.x * 10) / 10, Math.round(k.z * 10) / 10, Math.round(k.th * 100) / 100); }
  function ghostLap(time) { const f = R.gRec || []; R.gRec = []; R.gc = 0; if (f.length < 30) return; const id = R.tr.def.id + (R.tr.def.mirror ? ':m' : ''); let old = null; try { old = JSON.parse(localStorage.getItem(GKEY(id)) || 'null'); } catch (e) {} if (!old || time < old.t) { const p = R.humans[0] || {}; try { localStorage.setItem(GKEY(id), JSON.stringify({ t: time, f, ch: p.char == null ? save.char : p.char, kt: p.kart == null ? save.kart : p.kart })); } catch (e) {} if (old) hmsg(0, '👻 Neuer Geist gespeichert!', 1.6); } }
  function ghostLoad() { R.ghost = null; if (!GP.tt) { View.ghost(null); return; } try { R.ghost = JSON.parse(localStorage.getItem(GKEY(R.tr.def.id + (R.tr.def.mirror ? ':m' : ''))) || 'null'); } catch (e) {} View.ghost(R.ghost ? { char: R.ghost.ch, kart: R.ghost.kt, logo: 6 } : null); if (R.ghost) setTimeout(() => R && hmsg(0, '👻 Geist: ' + fmtT(R.ghost.t), 2.2), 3600); }
  function ghostStep() { const g = R.ghost, S = R.S; if (!g) return; const k = S.karts[0], f = g.f, n = f.length / 3, u = S.state === 'race' ? (S.t - k.lapStart) * 10 : 0, i = Math.min(n - 1, Math.floor(u)), j = Math.min(n - 1, i + 1), a = Math.min(1, u - i); const x = f[i * 3] + (f[j * 3] - f[i * 3]) * a, z = f[i * 3 + 1] + (f[j * 3 + 1] - f[i * 3 + 1]) * a, th = f[i * 3 + 2] + wrapA(f[j * 3 + 2] - f[i * 3 + 2]) * a; View.ghostAt(x, z, th, S.state === 'race' && !k.finished); }
  const wrapA = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  let acc = 0, tAll = 0, skip = 0, dtAcc = 0;
  const snap = S => { for (const k of S.karts) { k.px = k.x; k.pz = k.z; k.pth = k.th; } };
  function frame(now) {
    requestAnimationFrame(frame); if (winzOpen) { lastT = now; return; } const raw = now - lastT; let dt = Math.min(0.1, raw / 1000); lastT = now; tAll += dt;
    if (!R) { dtAcc += dt; if ((menuView !== 'title' || $('menu').hidden || !$('top').hidden) && (skip = (skip + 1) % 3)) return; View.renderMenu(dtAcc, tAll); dtAcc = 0; return; }
    const live = !paused && !R.ended;
    if (live) {
      const ff = window.__ffwd || 1; acc += dt * ff; let n = 0; const S = R.S, fe = [];
      while (acc >= 1 / 60 && n++ < 5 * ff && !R.introLoading) { acc -= 1 / 60; snap(S); Sim.step(S, 1 / 60, readInputs()); if (GP.tt) ghostRec(S); S.events.forEach(onEvent); for (const e of S.events) fe.push(e); for (const e of S.events) if (FXE[e.t] && R.fxq.length < 40) R.fxq.push({ t: e.t, x: e.x == null ? undefined : r2(e.x), z: e.z == null ? undefined : r2(e.z), k: e.k, ids: e.ids, item: e.item }); if (S.state === 'done') break; }
      S.events = fe;                      // alle Ereignisse dieses Bildes an die Effekte (auch bei 30 fps keine verschluckten Treffer/Turbos)
      if (acc >= 1 / 60) acc = 0;        // Rückstand nach Hängern verwerfen statt aufzustauen
      if (S.state === 'grid' && !R.introLoading) { const c = Math.ceil(S.count - 0.2); if (c !== R.lastCount && c >= 1 && c <= 3) { R.lastCount = c; banner(String(c), '', 900, c === 1 ? '#ffd24a' : '#fff'); AUD.sfx.beep(false); } }
      const k0 = S.karts[0]; AUD.engine(S.state !== 'done' && !paused, Math.max(0, k0.vf) / 36, k0.boostT > 0, k0.drift && k0.vf > 10 ? (k0.dTier || 0) + 1 : 0, { rough: k0.rough, luft: k0.airT > 0, schwebt: KARTS[k0.kart % KARTS.length].id === 'gleiter', tief: { cruiser: 0.78, monster: 0.74, funkbus: 0.7, flitzer: 1.16, dragster: 0.86, rollator: 1.2 }[KARTS[k0.kart % KARTS.length].id] || 1 });
      updateHud(dt); if ((R.snapAt -= dt) <= 0) { R.snapAt = 0.05; sendSnap(); } R.pushAt -= dt; if (R.pushAt <= 0) { R.pushAt = 0.15; push(S.state === 'grid' ? 'grid' : 'race'); }
      if (S.state === 'done' && !GP.free) finishRace();
    }
    if (paused) { if (!R.dirty) return; R.dirty = false; View.renderRace(R.S, 0, tAll, nVp, 1); return; }
    dtAcc += dt; if (!live && (skip = (skip + 1) % 2)) return;
    if (R.ghost) ghostStep(); View.renderRace(R.S, dtAcc, tAll, nVp, live ? Math.min(1, acc * 60) : 1); dtAcc = 0; if (R.S.events.length) R.S.events = []; if (live) View.perf(raw);
  }
  // Tastatur
  addEventListener('keydown', e => { if (keyGrab) { e.preventDefault(); const f = keyGrab; keyGrab = null; f(e.key === 'Escape' ? null : e.key.toLowerCase()); return; } if (e.target && e.target.tagName === 'INPUT') return; const k = KEYS[e.key.toLowerCase()]; if (k && (R || 'lrgbdi'.includes(k) && k.length === 1)) { kb[k] = 1; if (R) e.preventDefault(); } if (e.key === 'm' || e.key === 'M') togSnd(); if (e.key === 'Escape' && R && !R.ended) $('bPause').click(); });
  addEventListener('keyup', e => { const k = KEYS[(e.key || '').toLowerCase()]; if (k) kb[k] = 0; });
  addEventListener('blur', () => { Object.keys(kb).forEach(k => kb[k] = 0); });
  Nav.init({ padAus: () => lobbyOpen, racing: () => winzOpen || !!(R && !R.ended && !paused && $('pause').hidden) });
  window.__ak = { TR, persist, fahre(t) { if (t != null) { save.track = t; save.rmode = 'race'; persist(); } $('res').hidden = true; if (!players.length || R && R.humans.length === 1 && !R.humans[0].conn) players = [{ name: (save.name || '').trim() || 'Streamer', logo: save.logo, char: save.char, kart: save.kart, conn: null, input: { s: 0, g: 0, b: 0, d: 0, i: 0 }, local: true }]; beginSeries(); }, onEvent, hmsg, banner, toMenu, startRace, get GP() { return GP; }, get lobby() { return lobbyOpen; }, get R() { return R; }, kb, tc, save, beginSeries, get players() { return players; }, set players(v) { players = v; } };
}
