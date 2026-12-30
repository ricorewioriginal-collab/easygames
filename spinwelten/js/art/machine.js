/* Wolkenpiraten – Schatzwalze: drei große Walzen (Canvas) in einem Rahmen aus HTML/CSS mit Lauflichtern und Kivi als Maskottchen.
 * Das Ergebnis steht vor der Animation fest (Spiellogik); die Walzen laufen an, bremsen nacheinander mit Nachfedern,
 * bei zwei gleichen Symbolen dreht die letzte Walze spannend länger. Gezeichnet wird nur während der Bewegung. */
(function (SW) {
  'use strict';
  const P = SW.Paint, h = (...a) => SW.UI.h(...a);
  const backOut = (t, s) => { s = s || 1.4; const q = t - 1; return 1 + (s + 1) * q * q * q + s * q * q; };
  class Reel {
    constructor(cv, i) { this.cv = cv; this.x = cv.getContext('2d'); this.i = i; this.pos = Math.random() * 30; this.seq = []; for (let k = 0; k < 32; k++) this.seq.push(SW.REELS.SYMBOLS[(Math.random() * 10) | 0].id); this.state = 'idle'; this.v = 0; this.win = 0; }
    sym(k) { const n = this.seq.length; return this.seq[((k % n) + n) % n]; }
    size() { const r = this.cv.getBoundingClientRect(), d = P.dpr(); const w = Math.max(10, Math.round(r.width * d)), hh = Math.max(10, Math.round(r.height * d)); if (this.cv.width !== w || this.cv.height !== hh) { this.cv.width = w; this.cv.height = hh; } this.cs = Math.round(Math.min(w * 0.86, hh / 1.75)); }
    draw(t) {
      const x = this.x, W = this.cv.width, H = this.cv.height, cs = this.cs, ch = cs * 1.08, cy = H / 2;
      x.clearRect(0, 0, W, H);
      const base = Math.floor(this.pos), fast = Math.abs(this.v) > 7;
      for (let k = base - 2; k <= base + 2; k++) {
        const y = cy + (this.pos - k) * ch; if (y < -ch || y > H + ch) continue;
        const img = SW.Symbols.symbol(this.sym(k), cs, true);
        let sc = 1; if (this.win && k === Math.round(this.pos) && this.state === 'idle') sc = 1 + Math.sin(t * 9) * 0.06 + 0.06;
        if (fast) { x.globalAlpha = 0.35; for (const o of [-0.22, 0.22]) x.drawImage(img, (W - cs) / 2, y - cs * 0.62 + o * ch, cs, cs * 1.24); x.globalAlpha = 0.85; x.drawImage(img, (W - cs) / 2, y - cs * 0.6, cs, cs * 1.2); x.globalAlpha = 1; }
        else x.drawImage(img, W / 2 - cs * sc / 2, y - cs * sc / 2, cs * sc, cs * sc);
      }
    }
  }
  class Machine {
    constructor(host) {
      this.host = host; this.busy = false; this.reels = []; this.t = 0;
      const lights = h('div', { cls: 'mlights', 'aria-hidden': 'true' }); for (let i = 0; i < 18; i++) lights.appendChild(h('i', { style: '--i:' + i }));
      const win = h('div', { cls: 'reels' });
      for (let i = 0; i < 3; i++) { const cv = h('canvas', { cls: 'reel', 'aria-hidden': 'true' }); const cell = h('div', { cls: 'rcell' }, [cv, h('span', { cls: 'rglow' })]); win.appendChild(cell); this.reels.push(new Reel(cv, i)); }
      this.kivi = h('img', { cls: 'mkivi', alt: '', src: SW.Pets.url(SW.COMPANIONS[0], 160) });
      this.el = h('div', { cls: 'mach', id: 'mach' }, [this.kivi, h('div', { cls: 'mframe' }, [lights, h('div', { cls: 'mglass' }, [win, h('div', { cls: 'payline', 'aria-hidden': 'true' }), h('div', { cls: 'mshade', 'aria-hidden': 'true' })])])]);
      this.cells = Array.from(win.children);
      host.appendChild(this.el);
      this.loop = this.loop.bind(this); this.raf = 0;
      this.ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => this.redraw()) : null; if (this.ro) this.ro.observe(win);
      requestAnimationFrame(() => this.redraw());
    }
    setPet(def) { if (def) this.kivi.src = SW.Pets.url(def, 160); }
    redraw() { this.reels.forEach(r => { r.size(); r.draw(this.t); }); }
    kick() { if (!this.raf) { this.last = 0; this.raf = requestAnimationFrame(this.loop); } }
    loop(now) {
      this.raf = 0; const dt = this.last ? Math.min(0.05, (now - this.last) / 1000) : 0.016; this.last = now; this.t += dt;
      let moving = false;
      for (const r of this.reels) {
        if (r.state === 'spin') { r.v = Math.min(r.vmax, r.v + r.vmax * dt * 4); r.pos += r.v * dt; moving = true; if (this.t >= r.stopAt) this.brake(r); }
        else if (r.state === 'wind') { r.wt += dt; r.pos = r.p0 - Math.sin(Math.min(1, r.wt / 0.14) * Math.PI) * 0.18; if (r.wt >= 0.14) { r.state = 'spin'; r.v = r.vmax * 0.3; } moving = true; }
        else if (r.state === 'stop') { r.st += dt; const u = Math.min(1, r.st / r.dur); r.pos = r.from + (r.to - r.from) * backOut(u, 1.2); r.v = u < 0.6 ? (r.to - r.from) / r.dur : 0; moving = true; if (u >= 1) { r.pos = r.to; r.v = 0; r.state = 'idle'; this.stopped(r); } }
        r.draw(this.t);
      }
      if (moving || this.reels.some(r => r.win)) { if (!this.raf) this.raf = requestAnimationFrame(this.loop); }
    }
    brake(r) { r.state = 'stop'; r.st = 0; r.from = r.pos; r.to = Math.floor(r.pos) + 3; r.seq[((r.to % r.seq.length) + r.seq.length) % r.seq.length] = r.target; r.dur = r.slow ? 0.75 : 0.42; }
    stopped(r) {
      if (this.o.onStop) this.o.onStop(r.i);
      this.cells[r.i].classList.add('land'); setTimeout(() => this.cells[r.i].classList.remove('land'), 260);
      if (r.i === 1 && this.tease && !this.o.skip) { this.el.classList.add('tease'); if (this.o.onTease) this.o.onTease(); }
      if (this.reels.every(x => x.state === 'idle')) { this.el.classList.remove('tease', 'spinning'); this.busy = false; const d = this.o.onDone; this.o = {}; if (d) d(); }
    }
    // Drehen: ids = feste Ergebnissymbole
    spin(ids, o) {
      this.o = o || {}; this.busy = true; this.clearWin(); this.el.classList.add('spinning');
      const sp = Math.max(0.5, this.o.speed || 1), quick = !!this.o.skip;
      this.tease = ids[0] === ids[1];
      this.reels.forEach((r, i) => {
        r.target = ids[i]; r.size(); r.slow = this.tease && i === 2 && !quick;
        r.vmax = quick ? 30 : 22; r.state = quick ? 'spin' : 'wind'; r.wt = 0; r.p0 = r.pos; r.v = 0;
        r.stopAt = this.t + (quick ? 0.12 + i * 0.08 : (0.55 + i * 0.28 + (r.slow ? 0.9 : 0)) / sp);
      });
      this.kick();
    }
    finishNow() { if (!this.busy) return; this.reels.forEach(r => { if (r.state === 'spin' || r.state === 'wind') { r.stopAt = this.t; r.slow = false; } }); this.kick(); }
    win(col, big, mask) {
      this.reels.forEach((r, i) => { r.win = mask[i] ? 1 : 0; this.cells[i].classList.toggle('won', !!mask[i]); this.cells[i].style.setProperty('--wc', col); });
      this.el.classList.toggle('party', !!big); this.el.classList.add('glow'); this.kick();
      clearTimeout(this._wt); this._wt = setTimeout(() => this.clearWin(), big ? 2600 : 1500);
    }
    clearWin() { clearTimeout(this._wt); this.reels.forEach(r => { r.win = 0; }); this.cells.forEach(c => c.classList.remove('won')); this.el.classList.remove('party', 'glow'); this.redraw(); }
    react(kind) { const k = this.kivi; k.classList.remove('r-spin', 'r-win', 'r-big', 'r-tease', 'r-none'); void k.offsetWidth; k.classList.add('r-' + kind); }
    screen() { const r = this.el.querySelector('.reels').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
    cellRect(i) { return this.cells[i].getBoundingClientRect(); }
  }
  SW.Machine = Machine;
})(globalThis.SW = globalThis.SW || {});
