/* Funkrenner – Eingabe: Tastatur, Fernbedienung, Touch und Controller werden zu denselben vier Aktionen (lenken, hoch, runter, Kraft/Boost). */
const TASTE = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'h', KeyW: 'h', Space: 'h', ArrowDown: 'u', KeyS: 'u', ShiftLeft: 'k', ShiftRight: 'k', KeyX: 'k', KeyE: 'k', Enter: 'k', NumpadEnter: 'k' };
const CODE = { 13: 'k', 37: 'l', 38: 'h', 39: 'r', 40: 'u', 32: 'h' }, ZURUECK = [461, 10009, 4];
export class Eingabe {
  /* an(aktion): l r h u k ; pause() ; aktiv() ob gespielt wird */
  constructor(o) {
    this.o = o; this.halt = {}; this.stick = 0; this.art = matchMedia('(pointer: coarse)').matches ? 'touch' : 'tasten'; this.pad = {}; this.flaeche = o.flaeche; this.finger = new Map(); this.modus = 'lauf';
    addEventListener('keydown', e => { if (!o.aktiv()) return; const k = TASTE[e.code] || CODE[e.keyCode]; if (e.code === 'KeyP' || e.code === 'Escape' || e.key === 'Escape' || e.key === 'GoBack' || e.key === 'MediaPlayPause' || ZURUECK.includes(e.keyCode)) { e.preventDefault(); if (!e.repeat) o.pause(); return; } if (!k || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); this.setze('tasten'); if (e.repeat) return; if (!this.halt[k]) this.halt[k] = new Set(); const neu = !this.halt[k].size; this.halt[k].add(e.code || e.keyCode); if (neu || k === 'h') o.an(k); });
    addEventListener('keyup', e => { const k = TASTE[e.code] || CODE[e.keyCode]; if (k) this.halt[k]?.delete(e.code || e.keyCode); }); addEventListener('blur', () => this.leer());
    const f = this.flaeche; f.addEventListener('pointerdown', e => { if (!o.aktiv() || e.button > 0) return; this.setze(e.pointerType === 'mouse' ? 'tasten' : 'touch'); this.finger.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), weit: 0 }); try { f.setPointerCapture(e.pointerId); } catch { /* schon weg */ } });
    f.addEventListener('pointermove', e => {
      const p = this.finger.get(e.pointerId); if (!p || !o.aktiv()) return; const s = Math.max(20, Math.min(innerWidth, innerHeight) * .055), dx = e.clientX - p.x, dy = e.clientY - p.y;
      if (this.modus === 'blitz') { const w = Math.max(34, Math.min(innerWidth, 520) * .11); let q = (e.clientX - p.x) / w; if (Math.abs(q) > 1) { p.x = e.clientX - Math.sign(q) * w; q = Math.sign(q); } this.stick = Math.abs(q) < .1 ? 0 : q; if (Math.abs(e.clientY - p.y0) > s * 1.5 && !p.weit) { p.weit = 1; const d = e.clientY - p.y0; p.y0 = e.clientY; if (Math.abs(d) > Math.abs(e.clientX - p.x0) * 1.3) o.an(d < 0 ? 'h' : 'u'); } return; }
      if (Math.max(Math.abs(dx), Math.abs(dy)) < s) return; p.weit++; p.x = e.clientX; p.y = e.clientY; const k = Math.abs(dx) > Math.abs(dy) ? dx < 0 ? 'l' : 'r' : dy < 0 ? 'h' : 'u'; if (k === p.letzt) return; p.letzt = k; o.an(k);
    });
    const los = e => { const p = this.finger.get(e.pointerId); if (!p) return; this.finger.delete(e.pointerId); if (this.modus === 'blitz') { this.stick = 0; return; } if (!p.weit && o.aktiv() && e.type === 'pointerup') { const n = performance.now(); if (n - (this.tipp || 0) < 330) { this.tipp = 0; o.an('k'); } else this.tipp = n; } }; f.addEventListener('pointerup', los); f.addEventListener('pointercancel', los);
    for (const b of document.querySelectorAll('[data-akt]')) { const k = b.dataset.akt; b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (!o.aktiv()) return; if (e.pointerType !== 'mouse') this.setze('touch'); try { b.setPointerCapture(e.pointerId); } catch { /* schon weg */ } (this.halt[k] = this.halt[k] || new Set()).add('b' + e.pointerId); b.classList.add('an'); o.an(k); }); const w = e => { this.halt[k]?.delete('b' + e.pointerId); b.classList.remove('an'); }; b.addEventListener('pointerup', w); b.addEventListener('pointercancel', w); b.addEventListener('lostpointercapture', w); b.addEventListener('contextmenu', e => e.preventDefault()); }
  }
  setze(a) { if (this.art !== a) { this.art = a; this.o.wechsel?.(a); } }
  leer() { for (const k in this.halt) this.halt[k].clear(); this.finger.clear(); this.stick = 0; this.ps = 0; }
  gedrueckt(k) { return !!this.halt[k]?.size || !!this.ph?.[k]; }
  lenk() { const t = (this.gedrueckt('r') ? 1 : 0) - (this.gedrueckt('l') ? 1 : 0); return Math.max(-1, Math.min(1, t || this.ps || this.stick)); }
  /* einmal je Bild: Controller lesen */
  lies() {
    const L = navigator.getGamepads ? navigator.getGamepads() : []; let g = null; for (const p of L) if (p && p.connected && p.buttons.length > 3) { if (!g || p.timestamp > g.timestamp) g = p; } if (!g) { this.ph = null; this.ps = 0; return; }
    const b = i => !!(g.buttons[i] && (g.buttons[i].pressed || g.buttons[i].value > .5)), x = g.axes[0] || 0, y = g.axes[1] || 0, alt = this.pad, n = { l: b(14) || x < -.55, r: b(15) || x > .55, h: b(0) || b(3) || b(12) || (this.modus === 'lauf' && y < -.6), u: b(1) || b(13) || y > .65, k: b(2) || b(5) || b(7), p: b(9) };
    if (alt.erst) for (const k in n) if (n[k] && !alt[k]) { this.setze('pad'); if (this.o.aktiv()) { if (k === 'p') this.o.pause(); else this.o.an(k); } } n.erst = 1; this.pad = n; this.ph = { l: b(14), r: b(15), h: n.h, u: n.u, k: n.k }; this.ps = Math.abs(x) > .18 ? Math.sign(x) * Math.min(1, (Math.abs(x) - .18) / .7) : 0;
  }
  ruettel(st, ms) { try { if (this.art === 'pad') { for (const p of navigator.getGamepads()) p?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: st, weakMagnitude: st * .7 })?.catch?.(() => {}); } else if (this.art === 'touch') navigator.vibrate?.(Math.round(ms * .4)); } catch { /* ohne Rütteln */ } }
}
/* Menü mit Pfeiltasten / Fernbedienung: springt zum nächsten Knopf in Pfeilrichtung */
export function menueTasten(wurzel, zurueck, laut) {
  addEventListener('keydown', e => {
    const w = wurzel(); if (!w || e.defaultPrevented) return; if (ZURUECK.includes(e.keyCode) || e.key === 'GoBack') { e.preventDefault(); zurueck(); return; } const R = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key] || { 37: [-1, 0], 39: [1, 0], 38: [0, -1], 40: [0, 1] }[e.keyCode]; if (!R) return; e.preventDefault();
    const K = [...w.querySelectorAll('button:not([disabled]),a[href]')].filter(b => b.offsetParent && b.getClientRects().length), a = document.activeElement; if (!K.length) return; if (!K.includes(a)) { (w.querySelector('[data-erst]') || K[0]).focus(); laut?.(); return; }
    const r = a.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let best = null, bw = 1e9; for (const b of K) { if (b === a) continue; const q = b.getBoundingClientRect(), dx = R[0] ? (R[0] > 0 ? q.left - r.right : r.left - q.right) : Math.max(0, q.left - cx, cx - q.right), dy = R[1] ? (R[1] > 0 ? q.top - r.bottom : r.top - q.bottom) : Math.max(0, q.top - cy, cy - q.bottom); const vor = R[0] ? dx : dy, quer = R[0] ? dy : dx; if (vor < -6 || (R[0] ? (q.left + q.width / 2 - cx) * R[0] : (q.top + q.height / 2 - cy) * R[1]) <= 2) continue; const m = Math.max(0, vor) + quer * 2.4 + (R[0] ? Math.abs(q.top + q.height / 2 - cy) : Math.abs(q.left + q.width / 2 - cx)) * .1; if (m < bw) { bw = m; best = b; } }
    if (R[1]) { const q = best?.getBoundingClientRect(), weit = !q || q.top > innerHeight || q.bottom < 0, alt = w.scrollTop; if (weit) { w.scrollTop += R[1] * innerHeight * .55; if (Math.abs(w.scrollTop - alt) > 2) return; } }
    if (best) { best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'nearest', inline: 'nearest' }); laut?.(); }
  });
}
