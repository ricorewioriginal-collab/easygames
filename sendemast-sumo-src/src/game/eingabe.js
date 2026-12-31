// Ein Bedienkonzept fuer alle Geraete: Laufen + Schubs, Stampfer, Griff, Wucht. Dazu die Menue-Steuerung mit Pfeilen, Pad und Fernbedienung.
const { hypot, abs, sign } = Math; export const AKT = ['dash', 'slam', 'griff', 'spez'];
const KB = { kb1: { u: ['KeyW'], d: ['KeyS'], l: ['KeyA'], r: ['KeyD'], dash: ['Space'], slam: ['ShiftLeft'], griff: ['KeyE'], spez: ['KeyQ'] }, kb2: { u: ['ArrowUp'], d: ['ArrowDown'], l: ['ArrowLeft'], r: ['ArrowRight'], dash: ['Enter', 'NumpadEnter'], slam: ['ShiftRight', 'Numpad0'], griff: ['Period', 'Numpad1', 'NumpadDecimal'], spez: ['Minus', 'Slash', 'Numpad2', 'NumpadAdd'] } }, SOLO = { KeyJ: 'dash', KeyK: 'slam', KeyL: 'griff', KeyI: 'spez', KeyF: 'griff', KeyR: 'spez' };
export class Eingabe {
  /** cb: { imSpiel(), zurueck(), start(), ok(), taste(e)->bool, bewege(), warte(dev)->bool wucht voll } */
  constructor(cb) {
    this.cb = cb; this.K = {}; this.E = {}; this.P = []; this.T = { x: 0, z: 0, id: null }; this.N = {}; this.navT = 0; this.halt = {};
    addEventListener('keydown', e => {
      const c = e.code || { 13: 'Enter', 37: 'ArrowLeft', 38: 'ArrowUp', 39: 'ArrowRight', 40: 'ArrowDown' }[e.keyCode] || e.key, tx = e.target?.tagName === 'INPUT' && !/range|checkbox/.test(e.target.type); if (e.isTrusted) this.touch(false); if (tx) { if (e.key === 'Escape') e.target.blur(); if (e.key === 'Enter') return; if (!/ArrowUp|ArrowDown/.test(c)) return; }
      const zu = ['Escape', 'GoBack', 'BrowserBack', 'XF86Back'].includes(c) || e.key === 'GoBack' || e.key === 'BrowserBack' || e.keyCode === 10009 || e.keyCode === 461; const sp = cb.imSpiel(); if (zu) { e.preventDefault(); cb.zurueck(); return; } if (sp && (c === 'KeyP' || c === 'Pause')) { cb.zurueck(); return; }
      if (sp) { if (!e.repeat) this.taste(c, true); this.K[c] = true; if (/^Arrow|Space|Enter|Slash|Period/.test(c)) e.preventDefault(); return; }
      if (cb.taste(c, e)) { e.preventDefault(); return; } const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] }[c]; if (d) { e.preventDefault(); this.nav(d[0], d[1]); } else if (c === 'Space' && document.activeElement?.tagName !== 'BUTTON') e.preventDefault();
    });
    addEventListener('keyup', e => { const c = e.code || (e.keyCode === 13 ? 'Enter' : e.key); this.K[c] = false; this.taste(c, false); }); addEventListener('blur', () => { this.K = {}; this.halt = {}; });
    addEventListener('pointerdown', e => { if (e.isTrusted && e.pointerType === 'touch' && !document.documentElement.classList.contains('eg-pad')) this.touch(true); document.body.classList.remove('kbd'); }, true); addEventListener('gamepadconnected', () => { this.touch(false); cb.meldung?.('🎮 Controller verbunden'); });
  }
  touch(on) { document.body.classList.toggle('touch', on); if (!on) document.body.classList.add('kbd'); }
  ed(d) { return this.E[d] || (this.E[d] = { dash: 0, slam: 0, griff: 0, spez: 0 }); }
  druck(dev, a) { this.ed(dev)[a]++; if (dev !== 'any') this.ed('any')[a]++; }
  taste(c, an) {
    for (const d of ['kb1', 'kb2']) for (const a of AKT) if (KB[d][a].includes(c)) { if (c === 'Enter' || c === 'NumpadEnter') { // Fernbedienung: OK = Schubs, doppelt = Griff, halten = Stampfer oder Wucht
      const h = this.halt, t = performance.now(); if (an) { if (t - (h.t || 0) < 260) { this.druck(d, 'griff'); h.t = 0; } else { this.druck(d, 'dash'); h.t = t; } h.ab = t; h.d = d; h.los = false; } else h.ab = 0; } else if (an) this.druck(d, a); } if (an && SOLO[c]) this.ed('any')[SOLO[c]]++;
  }
  richtung(d) { const m = KB[d], k = l => l.some(c => this.K[c]) ? 1 : 0; return { x: k(m.r) - k(m.l), z: k(m.d) - k(m.u) }; }
  pads(dt) {
    let L = []; try { L = navigator.getGamepads ? [...navigator.getGamepads()] : []; } catch { } const h = this.halt; if (h.ab && !h.los && performance.now() - h.ab > 330 && this.cb.imSpiel()) { h.los = true; this.druck(h.d, this.cb.voll?.(h.d) ? 'spez' : 'slam'); }
    for (let i = 0; i < 4; i++) {
      const g = L[i], s = this.P[i] || (this.P[i] = { b: [], x: 0, z: 0, on: false }); if (!g || !g.connected) { s.on = false; continue; } s.on = true; const pr = k => { const b = g.buttons[k]; return !!b && (b.pressed || b.value > .5); }; let x = abs(g.axes[0]) > .2 ? g.axes[0] : 0, z = abs(g.axes[1]) > .2 ? g.axes[1] : 0; if (pr(14)) x = -1; if (pr(15)) x = 1; if (pr(12)) z = -1; if (pr(13)) z = 1; s.x = x; s.z = z;
      const now = Array.from({ length: 16 }, (_, k) => pr(k)), dn = k => now[k] && !s.b[k], dev = 'pad' + i, sp = this.cb.imSpiel(); if (now.some(Boolean) || x || z) this.touch(false); s.nav0 = s.nav; s.b2 = dn;
      if (sp) { if (dn(0)) this.druck(dev, 'dash'); if (dn(1)) this.druck(dev, 'slam'); if (dn(2)) this.druck(dev, 'griff'); if (dn(3) || dn(5) || dn(7)) this.druck(dev, 'spez'); if (dn(9)) this.cb.zurueck(); }
      else if (this.cb.pad?.(i, dn, x, z)) { /* Schirm bedient selbst */ } else { const mx = abs(x) > .5 ? sign(x) : 0, mz = abs(z) > .5 ? sign(z) : 0; if ((mx || mz) && (!s.nav || this.navT <= 0)) { this.nav(mz ? 0 : mx, mz); this.navT = s.nav ? .13 : .32; } s.nav = !!(mx || mz); if (dn(0)) this.cb.ok(); if (dn(1)) this.cb.zurueck(); if (dn(9)) this.cb.start?.(); if (dn(4)) this.cb.schulter?.(-1); if (dn(5)) this.cb.schulter?.(1); }
      s.b = now;
    } this.navT -= dt;
  }
  /** Menue: naechstes Feld in Blickrichtung */
  nav(dx, dy) {
    document.body.classList.add('kbd'); const w = this.cb.wurzel(), els = [...w.querySelectorAll('button,a[href],input,[tabindex="0"]')].filter(e => !e.disabled && e.offsetParent !== null && !e.closest('[hidden]') && e.tabIndex >= 0); if (!els.length) return; const a = document.activeElement;
    if (a?.type === 'range' && dx) { a.value = +a.value + dx * (+a.step || 1) * (a.dataset.sprung || 1); a.dispatchEvent(new Event('input', { bubbles: true })); return; } if (!els.includes(a)) { (w.querySelector('[data-fokus]') || els[0]).focus(); this.cb.bewege(); return; }
    const r = a.getBoundingClientRect(), ax = r.left + r.width / 2, ay = r.top + r.height / 2; let b = null, bd = 1e9; for (const e of els) { if (e === a) continue; const q = e.getBoundingClientRect(), x = dx ? (dx > 0 ? q.left - r.right : r.left - q.right) : 0, y = dy ? (dy > 0 ? q.top - r.bottom : r.top - q.bottom) : 0, cx = q.left + q.width / 2 - ax, cy = q.top + q.height / 2 - ay, along = cx * dx + cy * dy; if (along <= 4) continue; const quer = dx ? Math.max(0, Math.max(q.top - r.bottom, r.top - q.bottom)) + abs(cy) * .25 : Math.max(0, Math.max(q.left - r.right, r.left - q.right)) + abs(cx) * .25 + q.left * .01, d = Math.max(0, dx ? x : y) + quer * 3; if (d < bd) { bd = d; b = e; } }
    if (b) { b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' }); this.cb.bewege(); }
  }
  lies(dev) {
    let x = 0, z = 0; const p = m => { x += m.x; z += m.z; }; if (dev === 'kb1' || dev === 'any') p(this.richtung('kb1')); if (dev === 'kb2' || dev === 'any') p(this.richtung('kb2')); if (dev === 'touch' || dev === 'any') p(this.T); for (let i = 0; i < 4; i++) if ((dev === 'pad' + i || dev === 'any') && this.P[i]?.on) p(this.P[i]);
    const o = { x: 0, z: 0 }; if (dev?.startsWith('net:')) { const n = this.N[dev.slice(4)]; if (n) { x = n.x; z = n.z; AKT.forEach((a, i) => { o[a] = n.n[i] > n.c[i]; n.c[i] = n.n[i]; }); } } else { const e = this.ed(dev); for (const a of AKT) { o[a] = e[a] > 0; e[a] = 0; } } const l = hypot(x, z); if (l > 1) { x /= l; z /= l; } o.x = x; o.z = z; return o;
  }
  leer() { this.E = {}; for (const k in this.N) this.N[k].c = [...this.N[k].n]; }
  /** Schwebender Stick: entsteht, wo der Daumen aufsetzt */
  stick(zone, st, onMove) { const R = 50, kn = zone.querySelector('.stick'), kk = kn.firstElementChild; zone.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; st.id = e.pointerId; try { zone.setPointerCapture(e.pointerId); } catch { } const r = zone.getBoundingClientRect(); st.ox = e.clientX; st.oy = e.clientY; kn.style.left = e.clientX - r.left + 'px'; kn.style.top = e.clientY - r.top + 'px'; kn.style.bottom = 'auto'; kn.classList.add('an'); e.preventDefault(); }); zone.addEventListener('pointermove', e => { if (e.pointerId !== st.id) return; let x = e.clientX - st.ox, y = e.clientY - st.oy; const l = hypot(x, y); if (l > R) { if (l > R * 1.5) { st.ox += x * (1 - R * 1.5 / l); st.oy += y * (1 - R * 1.5 / l); } x *= R / l; y *= R / l; } st.x = x / R; st.z = y / R; kk.style.transform = `translate(${x}px,${y}px)`; onMove?.(); }); const end = e => { if (e.pointerId !== st.id) return; st.id = null; st.x = st.z = 0; kk.style.transform = ''; kn.classList.remove('an'); onMove?.(); }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(n, end); }
}
