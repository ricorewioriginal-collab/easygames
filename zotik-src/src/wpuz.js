// Welträtsel direkt am Rätselaltar (statt Menüfenster), bedient mit der Aktionstaste – gleich auf Handy, PC, TV und Controller:
//  sequence – Kristalle in der richtigen Reihenfolge wecken (Fehler setzt zurück, jeder Kristall hat seinen Ton)
//  dials    – Drehsteine: vier Seiten mit Zeichen, die Seite nach vorn zählt
//  valves   – Ventilräder schalten mehrere Leitungslampen zugleich um; alle Lampen sollen dunkel werden
// Lösung, Beschriftung und Hinweise kommen aus PZD (main.js). Die Sockel stehen von Anfang an in der Welt und schlafen, bis active() gilt.
export function createWorldPuzzle({ T, mk, G, M, glow, scene, hgt, INT, anim, addCol, pl, toast, sfx, tone, emit }) {
  const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  /* Schild über einem Sockel: Zeichen und Name; nur in der Nähe zu sehen */
  function label(par, x, y, z) {
    const cv = cvs(256, 128), c = cv.getContext('2d'), tex = new T.CanvasTexture(cv), sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    sp.position.set(x, y, z); sp.scale.set(1.7, .85, 1); par.add(sp);
    const fit = (t, px, w) => { do c.font = 'bold ' + px + 'px sans-serif'; while (c.measureText(t).width > w && --px > 12); };
    return { sp, set(sym, txt, on) { c.clearRect(0, 0, 256, 128); c.textAlign = 'center'; c.textBaseline = 'middle'; const y0 = sym && txt ? 6 : 34, h = sym && txt ? 116 : 60;
      c.fillStyle = 'rgba(6,12,34,.66)'; c.strokeStyle = on ? '#ffd45a' : 'rgba(150,190,255,.6)'; c.lineWidth = 4; c.fillRect(8, y0, 240, h); c.strokeRect(8, y0, 240, h); c.fillStyle = '#fff';
      if (sym) { c.font = '50px serif'; c.fillText(sym, 128, txt ? 42 : 66); } if (txt) { fit(txt, 30, 224); c.fillText(txt, 128, sym ? 96 : 65); } tex.needsUpdate = true; } };
  }
  const COLS = [0xff6a8a, 0xffc04a, 0x6aff9a, 0x4ac8ff, 0xb48aff, 0xf4f0ff];
  const lit = (m, gl, c, on) => { m.material = M(c, { e: c, ei: on ? 1.9 : .15, r: .25 }); gl.material.color.setHex(c); gl.material.opacity = on ? .8 : 0; };
  function socket(par, x, z, stone, r = .55, h = .7) { const g = new T.Group(); g.position.set(x, hgt(x, z), z); g.add(mk(G.cyl, stone, 0, .1, 0, r * 1.25, .5, r * 1.25), mk(G.cyl, stone, 0, h / 2, 0, r, h, r)); par.add(g); addCol(x, z, r); return g; }
  // o: { d, cx, cz (Altar), stone, col, ok(x, z), active(), solved(), onSolve() }
  function build(o) {
    const { d, stone, col } = o, par = new T.Group(); scene.add(par);
    const kind = d.kind, n = kind === 'dials' ? d.dial_count : kind === 'sequence' ? d.nodes : d.valve_map.length, wide = kind === 'valves' ? Math.max(n, d.channels) : n;
    /* freien Platz suchen: Reihe vor (notfalls hinter) dem Altar, von Süden gesehen immer von links nach rechts */
    let best = null, bs = 1e9;
    for (const dz of [4.6, 5.6, 6.8, 8, -5, -6.4]) for (const dx of [0, 1.5, -1.5, 3, -3, 5, -5, 7, -7]) for (const sp of [2.3, 1.9]) { let bad = 0;
      for (let i = 0; i < wide; i++) { const x = o.cx + dx + (i - (wide - 1) / 2) * sp; if (!o.ok(x, o.cz + dz)) bad++; if (!o.ok(x, o.cz + dz + 1.3)) bad++; for (const q of [2.8, 4.4]) if (!o.ok(x, o.cz + dz + q)) bad += .3; }
      const s = bad * 100 + Math.abs(dx) + Math.abs(dz) + (sp < 2 ? 2 : 0) + (dz < 0 ? 3 : 0); if (s < bs) { bs = s; best = { dx, dz, sp }; } }
    const X = (i, k) => o.cx + best.dx + (i - (k - 1) / 2) * best.sp, Z = o.cz + best.dz, LZ = Z - 2;
    let over = !!o.solved(), set = () => { }; const parts = [], labs = [];
    const eq = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
    const win = () => { if (over) return; over = true; sfx('level'); parts.forEach(p => { p.done && p.done(); emit(p.x, hgt(p.x, Z) + 1.4, Z, 0xffd45a, 14, 3, .7, .5, 2); }); o.onSolve(); };
    const use = (i, name, pr, fn) => INT.push({ x: X(i, n), z: Z, name, pr, rad: 1.9, vis: () => !over && o.active(), talk() { if (!over) fn(i); }, wp: i });
    if (kind === 'sequence') {
      const lab = d.node_labels || Array.from({ length: n }, (_, i) => 'Kristall ' + (i + 1)), tones = d.tones || [262, 330, 392, 440, 523, 659]; let pos = 0;
      const show = (p, on) => { p.on = on; lit(p.c, p.gl, COLS[p.i % 6], on); p.lb.set('', lab[p.i], on); };
      for (let i = 0; i < n; i++) { const x = X(i, n), g = socket(par, x, Z, stone), c = mk(G.oct, M(COLS[i % 6]), 0, 1.45, 0, .34, .62, .34, false), gl = glow(COLS[i % 6], 2.6, 0, 1.45, 0, 0); g.add(c, gl);
        const lb = label(par, x, g.position.y + 2.65, Z), p = { i, x, c, gl, lb, on: false, spin: 1 }; parts.push(p); labs.push(lb); show(p, over);
        use(i, lab[i], 'Kristall wecken', () => { if (p.on) return toast('Dieser Kristall leuchtet schon.'); tone(tones[i], .55, 'sine', .28);
          if (i === d.sol[pos]) { show(p, true); emit(x, g.position.y + 1.4, Z, COLS[i % 6], 12, 2.5, .6, .5, 2); if (++pos >= n) win(); }
          else { pos = 0; parts.forEach(q => show(q, false)); sfx('hurt'); toast('✖ Falsche Reihenfolge, die Kristalle erlöschen.'); } }); }
      set = () => { pos = 0; parts.forEach(p => show(p, over)); };
    } else if (kind === 'dials') {
      const st = d.dial_states, sym = d.sym, lab = d.labels, v = []; const start = () => { for (let i = 0; i < n; i++) v[i] = over ? d.sol[i] : d.init[i] || 0; }; start();
      const face = k => { const cv = cvs(128, 128), c = cv.getContext('2d'); c.fillStyle = '#1a2040'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#e8c060'; c.lineWidth = 8; c.strokeRect(6, 6, 116, 116); c.font = '74px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(sym[k], 64, 70); const t = new T.CanvasTexture(cv); return new T.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .45, roughness: .6 }); };
      const F = Array.from({ length: st }, (_, k) => face(k)), mats = [F[1] || stone, F[3] || stone, stone, stone, F[0], F[2] || stone];   /* Seiten: rechts, links, oben, unten, vorn, hinten */
      const geo = new T.BoxGeometry(1, 1, 1);
      for (let i = 0; i < n; i++) { const x = X(i, n), g = socket(par, x, Z, stone, .6, .6), b = new T.Mesh(geo, mats); b.position.y = 1.15; b.castShadow = true; b.rotation.y = -v[i] * Math.PI / 2; const gl = glow(0xffd45a, 2.8, 0, 1.2, 0, over ? .6 : 0); g.add(b, gl);
        const lb = label(par, x, g.position.y + 2.2, Z), p = { i, x, b, gl, want: b.rotation.y, done() { gl.material.opacity = .6; } }; parts.push(p); labs.push(lb); const show = () => lb.set(lab ? '' : sym[v[i]], lab ? lab[v[i]] : '', over); show(); p.show = show;
        use(i, 'Drehstein ' + (i + 1), 'Stein drehen', () => { v[i] = (v[i] + 1) % st; p.want -= Math.PI / 2; show(); tone(220 + v[i] * 60, .25, 'triangle', .22); if (eq(v, d.sol)) win(); }); }
      set = () => { start(); parts.forEach((p, i) => { p.want = -v[i] * Math.PI / 2; p.gl.material.opacity = over ? .6 : 0; p.show(); }); };
    } else {
      const c = d.channels, v = []; const start = () => { for (let i = 0; i < c; i++) v[i] = over ? d.sol[i] : d.init[i]; }; start(); const cs = d.chsym || '💧', lc = d.chcol || 0x4ac8ff, lamps = [], iron = M(0x4a4450, { m: .7, r: .4 }), brass = M(0xd89a3a, { m: .8, r: .3, e: 0x3a2008, ei: .6 });
      const upd = () => lamps.forEach((l, i) => { lit(l.c, l.gl, v[i] ? lc : 0x3a4050, !!v[i]); l.lb.set(v[i] ? cs : '✔', d.channel_labels[i], !v[i]); });
      for (let i = 0; i < c; i++) { const x = X(i, c), y = hgt(x, LZ), b = mk(G.sph, M(lc), x, y + 2.5, LZ, .32, .32, .32, false), gl = glow(lc, 2.6, x, y + 2.5, LZ, 0); par.add(mk(G.cyl, iron, x, y + 1.1, LZ, .09, 2.3, .09), b, gl); addCol(x, LZ, .25); const lb = label(par, x, y + 3.45, LZ); lamps.push({ c: b, gl, lb }); labs.push(lb); }
      const wheel = () => { const g = new T.Group(); g.add(new T.Mesh(new T.TorusGeometry(.44, .07, 8, 24), brass)); for (let k = 0; k < 3; k++) { const s = mk(G.box, brass, 0, 0, 0, .86, .07, .06); s.rotation.z = k * Math.PI / 3; g.add(s); } g.add(mk(G.sph, brass, 0, 0, .04, .13, .13, .13)); return g; };
      for (let i = 0; i < n; i++) { const x = X(i, n), g = socket(par, x, Z, stone, .42, 1), w = wheel(); w.position.set(0, 1.35, .34); g.add(mk(G.cyl, iron, 0, 1.2, 0, .14, 1, .14), w); const lb = label(par, x, g.position.y + 2.15, Z); lb.sp.scale.multiplyScalar(.75); lb.set('', 'Ventil ' + (i + 1), false); labs.push(lb);
        const p = { i, x, w, want: 0 }; parts.push(p);
        use(i, 'Ventil ' + (i + 1), 'Ventil drehen', () => { for (const ch of d.valve_map[i]) v[ch] = v[ch] ? 0 : 1; p.want -= Math.PI; upd(); sfx('ui'); tone(180 + i * 50, .35, 'triangle', .25); if (eq(v, d.sol)) win(); }); }
      upd(); set = () => { start(); upd(); };
    }
    anim((t, dt) => { if (!!o.solved() !== over) { over = !over; set(); }   /* anderer Spielstand geladen */
      const near = Math.hypot(pl.x - o.cx - best.dx, pl.z - Z) < 15 && !over && o.active(), k = Math.min(1, (dt || .016) * 9);
      for (const l of labs) l.sp.visible = near;
      for (const p of parts) { if (d.tones) { const q = near && Math.hypot(pl.x - p.x, pl.z - Z) < 1.6; if (q && !p.in && !p.on) tone(d.tones[p.i], .5, 'sine', .14); p.in = q; }   /* Klangkristalle: im Vorbeigehen leise zu hören */
        if (p.spin) { p.c.rotation.y = t * (p.on ? 1.6 : .5) + p.i; p.c.position.y = 1.45 + Math.sin(t * 2 + p.i) * .06; } if (p.b) p.b.rotation.y += (p.want - p.b.rotation.y) * k; if (p.w) p.w.rotation.z += (p.want - p.w.rotation.z) * k; } });
    return { g: par, bad: Math.floor(bs / 100), at: parts.map(p => [p.x, Z]), get over() { return over; } };
  }
  return { build };
}
