/* Halle der 100 (Welt 11): Kampf-Arena im Kolosseum-Stil – Säulenring mit Bögen, Torbau, Banner, Feuerschalen,
   Boden-Einlagen, Lichtsäule über dem Pokal und zehn Rang-Kristalle, die mit den bestandenen Rängen aufleuchten.
   Reine Optik und Kollision; Prüfungs-Ablauf (hallStart/hallKill) bleibt in main.js. */
const RANK = [0xc88a4a, 0xb8c0d0, 0xffd45a, 0x7ad8ff, 0x9a7aff, 0xff7ab0, 0x6aff9a, 0xff9a4a, 0xff5a5a, 0xfff0a0];

export function createHalle(c) {
  const { T, mk, M, G, glow, addCol } = c;
  const R = 14.2, N = 24, A = k => k * Math.PI * 2 / N;
  const g = new T.Group(), items = [], fx = [];
  let ry = 0, active = 0, flash = 0, hx = 0, hz = 0;
  const own = (col, e, ei, r, m) => { const x = M(col, { r: r ?? .6, m: m ?? 0, e, ei }).clone(); return x };
  const stone = M(0x30345a, { r: .92 }), dark = M(0x1e1e38, { r: .9 }), marble = M(0x2c3458, { r: .92 }), gold = M(0xd8a840, { r: .6, m: .3 });
  const inl = own(0xffe890, 0xffc040, .9), inlRed = new T.Color(0xff5a30), inlGold = new T.Color(0xffc040); inl.side = T.DoubleSide;
  const beamMat = new T.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: .07, depthWrite: false, blending: T.AdditiveBlending, fog: false });
  const loc = (a, r) => [Math.sin(a) * r, Math.cos(a) * r];

  function build(x, z, y, toward) {
    while (g.children.length) g.remove(g.children[0]); items.length = 0; fx.length = 0; c.scene.remove(g);
    hx = x; hz = z; ry = Math.atan2(toward[0], toward[1]);
    g.position.set(x, y, z); g.rotation.y = ry;
    /* Sockel: tief genug, damit er am Hang nicht schwebt */
    g.add(mk(G.cyl, dark, 0, -1.4, 0, 16.4, 3.4, 16.4)); g.add(mk(G.cyl, stone, 0, .1, 0, 15.6, .5, 15.6));
    g.add(mk(G.cyl, marble, 0, .3, 0, 13.4, .4, 13.4));
    /* Einlagen: drei Ringe, zwölf Strahlen, Mittelstern */
    for (const [rr, w] of [[12.4, .22], [8.4, .16], [4.6, .14]]) { const t = new T.Mesh(new T.RingGeometry(rr - w, rr + w, 96), inl); t.rotation.x = -Math.PI / 2; t.position.y = .52; g.add(t) }
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, [px, pz] = loc(a, 8.5), b = mk(G.box, inl, px, .52, pz, .22, .04, 7.8, false); b.rotation.y = a; g.add(b) }
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8, [px, pz] = loc(a, 3.1), b = mk(G.oct, inl, px, .56, pz, .3, .06, 1.5, false); b.rotation.y = a; g.add(b) }
    /* Pokal-Podest, schwebender Splitter, Ring und Lichtsäule */
    g.add(mk(G.cyl, stone, 0, .9, 0, 1.9, .9, 1.9)); g.add(mk(G.cyl, marble, 0, 1.45, 0, 1.4, .3, 1.4)); g.add(mk(G.cyl0, gold, 0, 2.3, 0, .35, 1.6, .35));
    const hb = mk(G.oct, M(0xffe890, { e: 0xffc040, ei: 1.8 }), 0, 4, 0, .62, .95, .62, false), hr = mk(G.tor, gold, 0, 4, 0, 1.5, 1.5, .1, false); hr.rotation.x = Math.PI / 2.3;
    g.add(hb, hr, glow(0xffd060, 3, 0, 4, 0, .25));
    const beam = new T.Mesh(G.cyl, beamMat); beam.position.set(0, 12, 0); beam.scale.set(1.1, 24, 1.1); g.add(beam);
    /* Säulenring, Bögen, Tor */
    const gate = k => k === 1 || k === N - 1;
    for (let k = 0; k < N; k++) {
      if (k === 0) continue; const a = A(k), [px, pz] = loc(a, R), tw = gate(k);
      const hgt = tw ? 10 : 6.6, rad = tw ? 1.05 : .58;
      g.add(mk(G.box, dark, px, .7, pz, rad * 2.5, .9, rad * 2.5)); g.add(mk(G.cyl0, stone, px, .6 + hgt / 2, pz, rad, hgt, rad));
      g.add(mk(G.box, gold, px, hgt + .7, pz, rad * 2.6, .45, rad * 2.6));
      for (let j = 0; j < 3; j++) g.add(mk(G.cyl0, marble, px, 1 + j * hgt / 3.2, pz, rad * 1.12, .22, rad * 1.12, false));
      if (tw) { g.add(mk(G.oct, M(0xffe890, { e: 0xffc040, ei: 1.8 }), px, hgt + 2, pz, .55, .9, .55, false)); g.add(glow(0xffd060, 3, px, hgt + 2, pz, .3)) }
      const [wx, wz] = [hx + px * Math.cos(ry) + pz * Math.sin(ry), hz - px * Math.sin(ry) + pz * Math.cos(ry)];
      addCol(wx, wz, tw ? 1.25 : .8);
      /* Bogen zur nächsten Säule (am Tor keiner: dort steht die Brücke aus Licht) */
      const k2 = (k + 1) % N; if (k2 === 0) continue; const am = a + Math.PI / N, [mx, mz] = loc(am, R), len = 2 * R * Math.sin(Math.PI / N);
      const lt = mk(G.box, stone, mx, (tw ? 10 : 6.6) + .1, mz, len, .75, .7); lt.rotation.y = am; g.add(lt);
      if (!gate(k) || !gate(k2)) {
        const lo = mk(G.box, marble, mx, 1.4, mz, len - .9, 1.8, .55); lo.rotation.y = am; g.add(lo);                              /* Brüstung */
        addCol(hx + mx * Math.cos(ry) + mz * Math.sin(ry), hz - mx * Math.sin(ry) + mz * Math.cos(ry), 1.2)
      }
      if (k % 2 === 0 && !tw) {                                                                                                      /* Banner nach innen */
        const [bx, bz] = loc(a, R - .85), bn = mk(G.box, M(RANK[(k / 2) % 10 | 0], { r: .7, e: RANK[(k / 2) % 10 | 0], ei: .25 }), bx, 4.6, bz, 1.2, 3.4, .06, false); bn.rotation.y = a; g.add(bn);
        const [fx2, fz2] = loc(a, R - .8); g.add(mk(G.box, gold, fx2, 6.4, fz2, 1.4, .12, .12, false).rotateY(a));
        items.push({ bn, ph: k })
      }
    }
    /* Tor: Querbalken und Lichtbogen */
    const [gx, gz] = loc(0, R), top = mk(G.box, stone, gx, 10.9, gz, 6.6, 1, 1.5); g.add(top); g.add(mk(G.box, gold, gx, 11.6, gz, 5.4, .35, 1.7)); g.add(glow(0xffd060, 5, gx, 8.2, gz, .15));
    /* Feuerschalen */
    const fl = [];
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8, [px, pz] = loc(a, 11);
      g.add(mk(G.cyl0, dark, px, 1.1, pz, .38, 1.4, .38)); g.add(mk(G.cone, dark, px, 2, pz, .85, .55, .85).rotateX(Math.PI)); const f = mk(G.cone, M(0xffa030, { e: 0xff7a10, ei: 2.2 }), px, 2.6, pz, .38, .95, .38, false); g.add(f, glow(0xff9a40, 2.6, px, 2.7, pz, .32)); fl.push(f) }
    items.push({ fl });
    /* Rang-Kristalle am Boden-Ring */
    const cr = [];
    for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 + Math.PI / 10, [px, pz] = loc(a, 6.4);
      g.add(mk(G.cyl0, dark, px, .85, pz, .5, .7, .5)); const mt = own(RANK[k], 0x000000, 0, .25, .2), q = mk(G.oct, mt, px, 1.9, pz, .38, .62, .38, false); const gl = glow(RANK[k], 2, px, 1.9, pz, 0); gl.visible = false; g.add(q, gl); cr.push({ q, mt, gl, col: RANK[k], y: 1.9, ph: k }) }
    items.push({ cr });
    c.scene.add(g); addCol(hx, hz, 1.4);
    return { g, hb, hr, beam, fl, cr };
  }

  let P = null;
  return {
    build(x, z, y, toward) { P = build(x, z, y, toward); this.lit(0); return g },
    /* Ränge anzeigen: n = bestandene Prüfungen */
    lit(n) { if (!P) return; const done = Math.floor(n / 10); P.cr.forEach((q, i) => { const on = i < done; q.mt.emissive.setHex(on ? q.col : 0x000000); q.mt.emissiveIntensity = on ? 1.5 : 0; q.gl.visible = on; q.gl.material.opacity = on ? .45 : 0 }) },
    get group() { return g },
    set active(v) { active = v ? 1 : 0 }, get active() { return active },
    /* Aufleuchten bei Prüfungsbeginn (kind 0), Sieg (1) */
    pulse(kind) { flash = kind ? 1.6 : .8 },
    spawn(wx, wz) { const s = glow(0xff7a4a, 4, 0, 0, 0, .9); const dx = wx - hx, dz = wz - hz; s.position.set(dx * Math.cos(ry) - dz * Math.sin(ry), 1.2, dx * Math.sin(ry) + dz * Math.cos(ry)); g.add(s); fx.push({ s, t: 0 }) },
    tick(t, dt) {
      if (!P) return; P.hb.rotation.y = t; P.hb.position.y = 4 + Math.sin(t * 2) * .18; P.hr.rotation.z = t * .8;
      flash = Math.max(0, flash - dt);
      const k = active ? .5 + .5 * Math.sin(t * 6) : 0;
      inl.emissive.copy(inlGold).lerp(inlRed, active ? .55 + .3 * k : 0); inl.emissiveIntensity = .3 + (active ? .35 + .25 * k : 0) + flash * .8;
      beamMat.opacity = .06 + (active ? .04 : 0) + flash * .12 + Math.sin(t * 1.7) * .02;
      P.fl.forEach((f, i) => { const s = .85 + .25 * Math.sin(t * 9 + i * 1.7) + .1 * Math.sin(t * 17 + i); f.scale.y = .95 * s; f.scale.x = f.scale.z = .38 * (1.1 - .15 * s) });
      P.cr.forEach(q => { q.q.position.y = q.y + Math.sin(t * 1.6 + q.ph) * .08; q.q.rotation.y = t * .9 + q.ph });
      for (const it of items) if (it.bn) it.bn.rotation.z = Math.sin(t * 1.2 + it.ph) * .035;
      for (let i = fx.length - 1; i >= 0; i--) { const o = fx[i]; o.t += dt; o.s.material.opacity = Math.max(0, .9 - o.t * 1.4); const sc = 4 + o.t * 9; o.s.scale.set(sc, sc, 1); if (o.t > .7) { g.remove(o.s); o.s.material.dispose(); fx.splice(i, 1) } }
    }
  };
}
