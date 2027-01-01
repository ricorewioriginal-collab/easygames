/* AERU – Eingabe: Tastatur/Maus, Touch, Controller und Fernbedienung liefern dieselben Aktionen.
   Aktionen: jump · fire · charge (gehalten) · hint (Funkel zeigt) · pause · atlas · Menü: up/down/left/right/ok/back */
import { cfg } from './save.js';
const KEY = { Space: 'jump', KeyJ: 'fire', KeyF: 'fire', KeyK: 'charge', ShiftLeft: 'charge', ShiftRight: 'charge', KeyL: 'charge', KeyR: 'hint', KeyE: 'reden', KeyQ: 'tab', KeyC: 'wechsel', KeyX: 'rolle', KeyT: 'kommando', KeyG: 'zauber', Escape: 'pause', KeyP: 'pause', Tab: 'atlas', KeyM: 'atlas', Enter: 'ok', NumpadEnter: 'ok', Backspace: 'back', ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right' };
const PAD = { 0: 'jump', 1: 'fire', 2: 'charge', 3: 'hint', 4: 'wechsel', 5: 'rolle', 8: 'atlas', 10: 'zauber', 11: 'kommando', 9: 'pause', 12: 'up', 13: 'down', 14: 'left', 15: 'right' };
export class Input {
  constructor(cv) {
    this.cv = cv; this.keys = {}; this.held = { jump: 0, fire: 0, charge: 0 }; this.q = []; this.on = null; this.dx = 0; this.dy = 0; this.dev = matchMedia?.('(hover: none) and (pointer: coarse)').matches ? 'touch' : 'kb'; this.prev = {}; this.rep = {}; this.t = { id: null, x: 0, y: 0, cam: null }; this.btn = {}; this.lock = false; this.camT = 0;
    addEventListener('keydown', e => { if (e.target.closest?.('input,textarea,select')) return; const a = KEY[e.code]; if (!a) return; if (a !== 'pause' || !e.repeat) e.preventDefault(); this.setDev('kb'); this.keys[e.code] = 1; if (a === 'ok' && !e.repeat) this.fire('reden'); if (e.repeat && !['up', 'down', 'left', 'right'].includes(a)) return; this.fire(a, e.repeat); if (a === 'jump') this.fire('ok'); if (a === 'pause' && !e.repeat) this.fire('back'); });
    addEventListener('keyup', e => { delete this.keys[e.code]; }); addEventListener('blur', () => { this.keys = {}; this.btn = {}; });
    addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && e.isTrusted && !document.documentElement.classList.contains('eg-pad')) { this.setDev('touch'); } else if (e.pointerType === 'mouse' && this.dev === 'touch') this.setDev('kb'); }, true);
    let md = 0, mx = 0, my = 0, moved = 0; cv.addEventListener('mousedown', e => { if (this.lock) { if (e.button === 0) this.fire('fire', 0, 1); if (e.button === 2) this.btn.mcharge = 1; return; } md = e.button + 1; mx = e.clientX; my = e.clientY; moved = 0; });
    addEventListener('mouseup', e => { if (e.button === 2) this.btn.mcharge = 0; if (!this.lock && md === 1 && moved < 6 && this.playing) this.fire('fire'); md = 0; });
    addEventListener('mousemove', e => { if (this.lock) { this.dx += e.movementX * 0.0032 * cfg.camS; this.dy += e.movementY * 0.0024 * cfg.camS * (cfg.inv ? -1 : 1); this.camT = performance.now(); return; } if (md) { moved += Math.abs(e.clientX - mx) + Math.abs(e.clientY - my); this.dx += (e.clientX - mx) * 0.006 * cfg.camS; this.dy += (e.clientY - my) * 0.004 * cfg.camS * (cfg.inv ? -1 : 1); mx = e.clientX; my = e.clientY; this.camT = performance.now(); } });
    cv.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('pointerlockchange', () => { this.lock = document.pointerLockElement === cv; });
  }
  setDev(d) { if (this.dev !== d) { this.dev = d; document.documentElement.dataset.dev = d; this.onDev?.(d); } }
  fire(a, rep, hold) { this.q.push(a); this.on?.(a, rep); if (hold && a === 'fire') this.btn.mfire = performance.now(); }
  take(a) { const i = this.q.indexOf(a); if (i < 0) return false; this.q.splice(i, 1); return true; }
  clear() { this.q.length = 0; }
  // Touch-Bedienung: Stick links, Knöpfe rechts, Wischen rechts dreht die Kamera
  touch(root) {
    const T = this.t, st = root.querySelector('.stick'), kn = st.firstElementChild, z = root.querySelector('.tz'); let ox = 0, oy = 0;
    const end = e => { if (e.pointerId === T.id) { T.id = null; T.x = T.y = 0; kn.style.transform = ''; st.classList.remove('on'); } if (e.pointerId === T.cam) T.cam = null; };
    z.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; e.preventDefault(); if (e.clientX < innerWidth * 0.45 && T.id == null) { T.id = e.pointerId; ox = e.clientX; oy = e.clientY; st.style.left = ox + 'px'; st.style.top = oy + 'px'; st.classList.add('on'); } else if (T.cam == null) { T.cam = e.pointerId; T.cx = e.clientX; T.cy = e.clientY; } });
    addEventListener('pointermove', e => { if (e.pointerId === T.id) { let x = e.clientX - ox, y = e.clientY - oy; const l = Math.hypot(x, y), m = 56; if (l > m) { ox += x * (1 - m / l) * 0.5; oy += y * (1 - m / l) * 0.5; x *= m / l; y *= m / l; st.style.left = ox + 'px'; st.style.top = oy + 'px'; } kn.style.transform = `translate(${x}px,${y}px)`; T.x = x / m; T.y = y / m; } else if (e.pointerId === T.cam) { this.dx += (e.clientX - T.cx) * 0.009 * cfg.camS; this.dy += (e.clientY - T.cy) * 0.006 * cfg.camS * (cfg.inv ? -1 : 1); T.cx = e.clientX; T.cy = e.clientY; this.camT = performance.now(); } });
    addEventListener('pointerup', end); addEventListener('pointercancel', end); addEventListener('resize', () => { if (T.id == null) st.style.left = st.style.top = ''; }); // Ruheplatz nach dem Drehen
    root.querySelectorAll('[data-a]').forEach(b => { const a = b.dataset.a; b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); b.classList.add('on'); navigator.vibrate?.(8); this.btn[a] = 1; this.fire(a); try { b.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } }); const up = () => { b.classList.remove('on'); this.btn[a] = 0; }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up); });
  }
  pads() { try { return [...(navigator.getGamepads?.() || [])].filter(p => p && p.connected && p.buttons.length > 8); } catch (e) { return []; } }
  // einmal je Bild: Bewegung, Kamera, gehaltene Tasten
  poll(dt) {
    let x = 0, y = 0, cx = this.dx, cy = this.dy; this.dx = this.dy = 0; const K = this.keys;
    if (K.ArrowLeft || K.KeyA) x--; if (K.ArrowRight || K.KeyD) x++; if (K.ArrowUp || K.KeyW) y--; if (K.ArrowDown || K.KeyS) y++; if (K.KeyQ) { cx -= dt * 2.4; this.camT = performance.now(); } if (K.KeyE && !this.rede) { cx += dt * 2.4; this.camT = performance.now(); }
    if (this.t.id != null) { x = this.t.x; y = this.t.y; }
    const h = { jump: K.Space || this.btn.jump, fire: K.KeyJ || K.KeyF || this.btn.fire || performance.now() - (this.btn.mfire || 0) < 120, charge: K.KeyK || K.ShiftLeft || K.ShiftRight || K.KeyL || this.btn.charge || this.btn.mcharge, rolle: K.KeyX || this.btn.rolle };
    const p = this.pads()[0], dz = v => Math.abs(v) < 0.18 ? 0 : (v - Math.sign(v) * 0.18) / 0.82;
    if (p) { const now = performance.now(); p.buttons.forEach((b, i) => { const v = b.pressed || b.value > 0.5, a = PAD[i]; if (v && !this.prev[i]) { this.setDev('pad'); this.rep[i] = now + 380; if (a) { this.fire(a); if (i === 0) this.fire('ok'); if (i === 1) this.fire('back'); } } else if (v && a && ['up', 'down', 'left', 'right'].includes(a) && now > this.rep[i]) { this.rep[i] = now + 110; this.fire(a, true); } this.prev[i] = v; });
      const ax = dz(p.axes[0] || 0), ay = dz(p.axes[1] || 0); if (ax || ay) { x = ax; y = ay; this.setDev('pad'); } if (this.prev[14]) x = -1; if (this.prev[15]) x = 1; if (this.prev[12]) y = -1; if (this.prev[13]) y = 1;
      const big = Math.abs(ax) > 0.6 || Math.abs(ay) > 0.6; if (big && now > (this.sn || 0)) { this.sn = now + (this.sk ? 140 : 380); this.sk = 1; this.on?.(Math.abs(ax) > Math.abs(ay) ? (ax > 0 ? 'right' : 'left') : (ay > 0 ? 'down' : 'up'), 'stick'); } else if (!big) { this.sn = 0; this.sk = 0; }
      const rx = dz(p.axes[2] || 0), ry = dz(p.axes[3] || 0); if (rx || ry) this.camT = now; cx += rx * dt * 2.8 * cfg.camS; cy += ry * dt * 1.5 * cfg.camS * (cfg.inv ? -1 : 1); if (p.buttons[6]?.value > 0.4) { cx -= dt * 2.4; this.camT = now; } if (p.buttons[7]?.value > 0.4) { cx += dt * 2.4; this.camT = now; }
      h.jump ||= p.buttons[0]?.pressed; h.fire ||= p.buttons[1]?.pressed; h.charge ||= p.buttons[2]?.pressed; h.rolle ||= p.buttons[5]?.pressed; }
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } this.held = h; return { x, y, cx, cy, manual: performance.now() - this.camT < 1600 };
  }
  settle() { const p = this.pads()[0]; p?.buttons.forEach((b, i) => { this.prev[i] = b.pressed; }); this.keys = {}; this.clear(); }
  rumble(a = 0.5, ms = 120) { if (!cfg.rumble) return; try { this.pads()[0]?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: a, weakMagnitude: a * 0.7 })?.catch?.(() => {}); } catch (e) { /* ohne */ } if (this.dev === 'touch') navigator.vibrate?.(Math.min(40, ms * a)); }
}
