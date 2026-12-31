/* Prüfung: Das Urwald-Dinner – erfundene Ekel-Gänge: Happen selbst mit der Gabel aufspießen, kauen, Würgen ausgleichen, Drinks leeren (direkt gesteuert, ohne Takt-Balken) */
(function () {
  'use strict';
  const UL = window.UL, T = THREE, R = UL.R;

  // Gerichte: echte Tiermodelle, Götterspeise, Schleimdrinks, angerichtet mit Blattgarnitur
  const TI = UL.Tiere, V3 = (x, y, z) => new T.Vector3(x, y, z);
  const tier = (art, len) => {
    const [g, o, L] = art === 'made' ? [TI.made(), { rau: 0.3, lack: 0.8, korn: 20 }, 1.7] : art === 'spinne' ? [TI.spinneGeo(), { rau: 0.9, lack: 0.05, haar: 1, schritt: 0.02 }, 2.4] : [TI.kakerlake(), { rau: 0.24, lack: 1, schritt: 0.02 }, 1.5];
    const m = new T.Mesh(g, TI.mat(o)); m.scale.setScalar(len / L); m.castShadow = true; return m;
  };
  const schnecke = r => {   // Gehäuse als Spirale, Körper als Fuß mit Fühlern
    const g = new T.Group(), sch = R.mat(0x9a6a3a, { art: 'lack', roughness: 0.25 }), kp = R.mat(0x8a8064, { art: 'lack', roughness: 0.2 });
    for (let i = 0; i < 26; i++) { const u = i / 25, a = u * 11, q = r * (0.72 - u * 0.56), m = new T.Mesh(new T.SphereGeometry(q, 20, 14), sch); m.position.set(u * r * 0.55, r * 0.95 + Math.sin(a) * r * 0.62 * (1 - u), Math.cos(a) * r * 0.62 * (1 - u)); m.castShadow = i % 4 === 0; g.add(m); }
    const fuss = new T.Mesh(new T.CapsuleGeometry(r * 0.36, r * 2.1, 8, 18), kp); fuss.rotation.x = Math.PI / 2; fuss.scale.set(1, 1, 0.62); fuss.position.set(0, r * 0.2, r * 0.35); g.add(fuss);
    for (const k of [-1, 1]) { const f = new T.Mesh(new T.CylinderGeometry(r * 0.04, r * 0.07, r * 0.6, 20), kp); f.position.set(k * r * 0.16, r * 0.55, r * 1.65); f.rotation.set(0.5, 0, -k * 0.35); g.add(f); const e = new T.Mesh(new T.SphereGeometry(r * 0.08, 20, 14), R.mat(0x2a2018)); e.position.set(k * r * 0.27, r * 0.81, r * 1.79); g.add(e); }
    return g;
  };
  const auge = r => { const g = new T.Group(), k = (q, c, y, sy) => { const m = new T.Mesh(new T.SphereGeometry(q, 24, 16), new T.MeshPhysicalMaterial({ color: R.lin(c), roughness: 0.08, clearcoat: 1 })); m.position.y = y; m.scale.y = sy; g.add(m); }; k(r, 0xf4ece0, 0, 1); k(r * 0.56, 0x4a8a5a, r * 0.72, 0.52); k(r * 0.3, 0x080808, r * 0.92, 0.36); return g; };
  function trinkglas(g, r, h, c) {
    const pr = [[0, 0], [r * 0.72, 0], [r * 0.78, 0.006], [r * 0.8, 0.02], [r, h - 0.004], [r * 0.985, h], [r * 0.955, h - 0.004], [r * 0.74, 0.024], [0, 0.02]].map(p => new T.Vector2(...p));
    const glas = new T.Mesh(new T.LatheGeometry(pr, 56), new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, roughness: 0.03, clearcoat: 1, envMapIntensity: 2.2, side: T.DoubleSide, depthWrite: false })); glas.position.y = 0.012; glas.renderOrder = 3; g.add(glas);
    const H = h * 0.8, m = new T.Mesh(new T.CylinderGeometry(r * 0.92, r * 0.73, H, 48, 6), R.mat(c, { art: 'stoff', roughness: 0.18 })); m.position.y = 0.036 + H / 2; m.castShadow = true; m.userData = { h: H, y: 0.036 + H / 2 }; g.add(m); g.userData.liquid = m;
    // Was oben schwimmt, sinkt mit dem Pegel
    const oben = new T.Group(); oben.position.y = 0.036 + H; g.add(oben); g.userData.oben = oben;
    for (let i = 0; i < 16; i++) { const a = i * 2.4, q = r * 0.8 * Math.sqrt(i / 16), b = new T.Mesh(new T.SphereGeometry(r * (0.05 + (i % 4) * 0.025), 12, 8), new T.MeshPhysicalMaterial({ color: R.lin(c).multiplyScalar(1.5), transparent: true, opacity: 0.7, roughness: 0.05, clearcoat: 1 })); b.position.set(Math.cos(a) * q, 0, Math.sin(a) * q); oben.add(b); }
    return oben;
  }
  const blattG = () => { const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.055, 0.03, 0.05, 0.11, 0, 0.17); s.bezierCurveTo(-0.05, 0.11, -0.055, 0.03, 0, 0); const g = new T.ShapeGeometry(s, 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.abs(x) * 0.35 - (y - 0.08) ** 2 * 2.2 + Math.sin(y * 70) * Math.abs(x) * 0.05); } g.computeVertexNormals(); return g; };
  function dish(kind, rng) {
    const g = new T.Group(), insekt = kind === '🪳' || kind === '🦗' || kind === '🕷️';
    const plate = new T.Mesh(new T.LatheGeometry([[0, 0], [0.15, 0], [0.165, 0.004], [0.25, 0.024], [0.262, 0.03], [0.258, 0.034], [0.17, 0.014], [0, 0.01]].map(p => new T.Vector2(...p)), 72), new T.MeshPhysicalMaterial({ color: 0xc9c4b8, roughness: 0.2, clearcoat: 0.8, side: T.DoubleSide })); plate.receiveShadow = true; g.add(plate);
    for (const [r, w] of [[0.246, 0.0035], [0.176, 0.0015]]) { const ring = new T.Mesh(new T.TorusGeometry(r, w, 8, 90), new T.MeshStandardMaterial({ color: R.lin(0xb8893a), metalness: 0.9, roughness: 0.3 })); ring.rotation.x = Math.PI / 2; ring.position.y = r > 0.2 ? 0.0285 : 0.0145; ring.scale.z = 0.5; g.add(ring); }
    const put = (m, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; }, fleck = (c, n, r0) => { const sm = new T.MeshPhysicalMaterial({ color: R.lin(c), roughness: 0.1, clearcoat: 1 }); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + 0.2, q = 0.006 + rng.next() * 0.008, m = new T.Mesh(new T.SphereGeometry(q, 20, 14), sm); m.scale.y = 0.28; put(m, Math.cos(a) * r0, 0.019, Math.sin(a) * r0); } };
    const garnitur = () => { const gm = R.mat(0x3f7a2a, { art: 'lack', roughness: 0.4, side: T.DoubleSide }), bg = blattG(); for (let i = 0; i < 3; i++) { const b = new T.Mesh(bg, gm), h = new T.Group(); b.rotation.x = -Math.PI / 2 + 0.18; b.castShadow = true; h.add(b); put(h, -0.09, 0.022, -0.09, 0.35 + i * 0.62); } const bm = R.mat(0xb02030, { art: 'lack', roughness: 0.15 }); for (let i = 0; i < 3; i++) { const m = new T.Mesh(new T.SphereGeometry(0.013, 20, 14), bm); m.castShadow = true; put(m, -0.085 + (i % 2) * 0.024, 0.032, -0.085 + (i > 1 ? 0.024 : 0)); } };
    if (kind === '🪱') { garnitur(); fleck(0x6a2a18, 11, 0.155); for (let i = 0; i < 30; i++) { const a = i * 2.4, q = 0.1 * Math.sqrt(i / 30), m = put(tier('made', 0.075 + rng.next() * 0.03), Math.cos(a) * q, 0.028 + (0.1 - q) * 0.42 + rng.next() * 0.008, Math.sin(a) * q, rng.next() * 6.28); m.rotation.x = rng.range(-0.3, 0.3); } } else if (kind === '🐌') { garnitur(); fleck(0x5a8a2a, 11, 0.155); for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.5, m = put(schnecke(0.026 + rng.next() * 0.006), Math.cos(a) * 0.085, 0.014, Math.sin(a) * 0.085, rng.next() * 6.28); m.userData.k = 1; } } else if (insekt) {
      garnitur(); fleck(0xb87a20, 13, 0.158);
      const keks = new T.Mesh(new T.CylinderGeometry(0.128, 0.135, 0.022, 48, 1), R.mat(0xb07a38, { art: 'erde', roughness: 0.6 })); keks.castShadow = keks.receiveShadow = true; put(keks, 0, 0.022, 0);
      const art = kind === '🕷️' ? 'spinne' : 'kakerlake', n = kind === '🕷️' ? 4 : 8;
      for (let i = 0; i < n; i++) { const a = i / (n - 1) * 6.283, q = i === n - 1 ? 0 : 0.082, m = tier(art, kind === '🕷️' ? 0.105 : 0.085); if (kind === '🦗') { m.material = m.material.clone(); m.material.onBeforeCompile = TI.mat({ rau: 0.24, lack: 1, schritt: 0.02 }).onBeforeCompile; m.material.color.set(0x9adf5a); } put(m, Math.cos(a) * q, 0.036, Math.sin(a) * q, rng.next() * 6.28); }
    } else if (kind === '👁️') {
      const ob = trinkglas(g, 0.088, 0.24, 0xa8342a); for (let i = 0; i < 4; i++) { const e = auge(0.027), a = i * 1.57 + 0.4; e.position.set(Math.cos(a) * 0.04, 0.008, Math.sin(a) * 0.04); e.rotation.set(rng.range(0.1, 0.9), 0, rng.range(-0.5, 0.5)); ob.add(e); }
    } else if (kind === '🟢') {
      garnitur(); fleck(0x5ab82a, 13, 0.158);
      // Götterspeise aus der Gugelhupfform: gerippt, durchscheinend, mit eingeschlossenen Maden
      const lg = new T.LatheGeometry([[0, 0], [0.105, 0], [0.116, 0.012], [0.112, 0.04], [0.096, 0.07], [0.07, 0.088], [0.04, 0.092], [0.022, 0.082], [0, 0.074]].map(p => new T.Vector2(...p)), 96), p = lg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), k = 1 + 0.06 * Math.cos(Math.atan2(z, x) * 12) * Math.min(1, r / 0.06); p.setX(i, x * k); p.setZ(i, z * k); } lg.computeVertexNormals();
      const s = new T.Mesh(lg, new T.MeshPhysicalMaterial({ color: R.lin(0x4fae22), emissive: R.lin(0x0c2a04), transparent: true, opacity: 0.8, roughness: 0.06, clearcoat: 1, envMapIntensity: 1.6 })); s.castShadow = true; s.renderOrder = 2; put(s, 0, 0.014, 0);
      for (let i = 0; i < 9; i++) { const a = i * 2.4, m = put(tier('made', 0.05), Math.cos(a) * 0.06 * (0.5 + (i % 3) * 0.3), 0.035 + (i % 4) * 0.012, Math.sin(a) * 0.06 * (0.5 + (i % 3) * 0.3), a); m.rotation.z = a; } const top = tier('made', 0.075); put(top, 0.004, 0.108, 0, 0.8);
    } else {   // Smoothie
      const ob = trinkglas(g, 0.078, 0.28, 0x8a8a2c), halm = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 0.26, 14), R.mat(0xc83a6a, { art: 'lack' })); halm.position.set(0.035, 0.05, 0); halm.rotation.z = -0.24; ob.add(halm);
      const m = tier('kakerlake', 0.08); m.position.set(-0.02, 0.006, 0.02); m.rotation.y = 0.7; ob.add(m); const bl = new T.Mesh(blattG(), R.mat(0x3f7a2a, { art: 'lack', roughness: 0.4, side: T.DoubleSide })); bl.scale.setScalar(0.6); bl.rotation.set(-0.5, 0.3, 0.5); bl.position.set(-0.03, 0, -0.04); ob.add(bl);
    }
    return g;
  }

  // Ein Happen, der auf dem Teller zappelt (wird mit der Gabel aufgespießt)
  function bite(kind) {
    const g = new T.Group(); let m;
    if (kind === '🪱') m = tier('made', 0.12); else if (kind === '🐌') m = schnecke(0.024); else if (kind === '🕷️') m = tier('spinne', 0.11); else if (kind === '🟢') { m = new T.Mesh(new T.SphereGeometry(0.03, 28, 18), new T.MeshPhysicalMaterial({ color: R.lin(0x4fae22), emissive: R.lin(0x0c2a04), transparent: true, opacity: 0.85, roughness: 0.06, clearcoat: 1 })); m.scale.y = 0.7; } else { m = tier('kakerlake', 0.095); if (kind === '🦗') { const q = m.material; m.material = q.clone(); m.material.onBeforeCompile = q.onBeforeCompile; m.material.color.set(0x9adf5a); } }
    g.add(m); return g;
  }

  UL.Trials.reg('dinner', {
    env: (theme) => theme === 'studio' ? {} : { tod: 'day', radius: 12, clear: [{ x: 0, z: 0, r: 5 }], seed: 33 },
    setup(ctx) {
      const sc = ctx.scene;
      // gedeckter Tisch mit Tischtuch, Kerzen; Moderatoren sitzen gegenüber
      const table = new T.Mesh(new T.BoxGeometry(2.6, 0.08, 1.4), R.mat(0x6b4426)); table.position.set(0, 0.85, 0); table.castShadow = table.receiveShadow = true; sc.add(table);
      const cloth = new T.Mesh(new T.BoxGeometry(2.62, 0.02, 1.0), R.mat(ctx.theme === 'studio' ? 0x2a2a44 : 0x8a3a30, { art: 'stoff' })); cloth.position.set(0, 0.9, 0); cloth.receiveShadow = true; sc.add(cloth);
      for (const x of [-1.2, 1.2]) for (const z of [-0.6, 0.6]) { const l = new T.Mesh(new T.BoxGeometry(0.08, 0.85, 0.08), R.mat(0x5a3a1e)); l.position.set(x, 0.42, z); sc.add(l); }
      if (UL.A.has('kd_candle_triple')) for (const x of [-0.9, 0.9]) { const c = UL.A.sized('kd_candle_triple', 0.3); c.position.set(x, 0.91, -0.3); sc.add(c); const f = R.fire(0.06); f.position.set(x, 1.2, -0.3); ctx.stage.add(f); }
      const cloche = new T.Mesh(new T.SphereGeometry(0.28, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), R.mat(0xe4e8ee, { art: 'metall', roughness: 0.14 })); cloche.position.set(0, 0.92, 0.2); cloche.castShadow = true; sc.add(cloche); ctx.cloche = cloche;
      const n = ctx.max;
      ctx.menu = ctx.rng.shuffle(UL.D.DISHES).slice(0, n);
      ctx.course = -1; ctx.phase = 'serve'; ctx.pt = 0; ctx.chews = 0; ctx.need = 0; ctx.bal = 0; ctx.balV = 0; ctx.swallow = 0; ctx.mk = 0; ctx.mkDir = 1; ctx.fails = 0; ctx.gag = 0;
      ctx.hostPos.set(0, 0, -1.25); ctx.hostRy = 0;
      ctx.player.root.position.set(0, 0, 1.25); ctx.player.root.rotation.y = Math.PI;
      ctx.intro = { pos: new T.Vector3(1.6, 1.8, 2.4), look: new T.Vector3(0, 1, 0) };
      // Stühle
      for (const [x, z] of [[-0.7, -1.25], [0.7, -1.25], [0, 1.25]]) { const s = UL.A.sized('kd_stool', 0.5); s.position.set(x, 0, z); sc.add(s); }
      ctx.tint = document.createElement('div'); ctx.tint.className = 'tint'; document.getElementById('ui').prepend(ctx.tint);
      // Gabel, die man selbst über den Teller führt
      const fork = ctx.fork = new T.Group(), steel = R.mat(0xd0d4da), inner = new T.Group(); inner.rotation.x = 0.85; fork.rotation.y = 0.55; fork.add(inner);
      const Q = UL.Requisiten, st = R.mat(0xe2e5ea, { art: 'metall', roughness: 0.2 }); inner.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[0, 0.05, 0], [0, 0.075, 0.004], [0, 0.13, 0.001], [0, 0.2, 0], [0, 0.235, 0.004]].map(p => new T.Vector3(...p))), 24, 0.0042, 10), st));
      const gr = new T.Mesh(new T.SphereGeometry(0.02, 20, 12), st); gr.scale.set(0.42, 1.9, 0.22); gr.position.y = 0.2; inner.add(gr); const nk = new T.Mesh(new T.SphereGeometry(0.02, 20, 12), st); nk.scale.set(0.95, 0.62, 0.2); nk.position.y = 0.048; inner.add(nk);
      for (let i = 0; i < 4; i++) { const tn = new T.Mesh(new T.ConeGeometry(0.0026, 0.05, 12), st); tn.rotation.x = Math.PI; tn.position.set(-0.0145 + i * 0.0097, 0.02, 0); inner.add(tn); } void Q;
      fork.traverse(o => { if (o.isMesh) o.castShadow = true; }); fork.visible = false; sc.add(fork);
      ctx.fp = new T.Vector2(0, 0.12); ctx.bites = [];
      ctx.cam.position.set(1.6, 1.8, 2.4); ctx.cam.lookAt(0, 1, 0);
    },
    start(ctx) { ctx.player.root.visible = false; ctx.hosts.forEach(h => { h.set('sit'); h.root.position.y = -0.02; }); ctx.crew.forEach((c, i) => { c.root.position.set(i ? -2.3 : 2.3, 0, -1.6); }); this.next(ctx); },
    next(ctx) {
      ctx.course++;
      (ctx.bites || []).forEach(b => ctx.scene.remove(b.m)); ctx.bites = [];
      if (ctx.course >= ctx.menu.length) { ctx.end('alle'); return; }
      const [name, icon, lvl] = ctx.menu[ctx.course];
      if (ctx.plate) ctx.scene.remove(ctx.plate);
      ctx.plate = dish(icon, ctx.rng); ctx.plate.position.set(0, 0.92, 0.2); ctx.scene.add(ctx.plate); ctx.plate.visible = false;
      ctx.drink = icon === '👁️' || icon === '🍈';
      ctx.phase = 'serve'; ctx.pt = 0; ctx.chews = 0; ctx.need = Math.round((2 + lvl) * (ctx.short ? 0.8 : 1)); ctx.eaten = 0; ctx.bal = 0; ctx.balV = 0; ctx.lvl = lvl; ctx.level = 1; ctx.stab = 0; ctx.held = null;
      // Happen liegen sichtbar auf dem Teller und krabbeln/zappeln – man spießt sie selbst mit der Gabel auf
      if (!ctx.drink) for (let i = 0; i < ctx.need; i++) { const a = ctx.rng.next() * 6.28, r = ctx.rng.range(0.03, 0.15); const m = bite(icon); m.visible = false; ctx.scene.add(m); ctx.bites.push({ m, x: Math.cos(a) * r, z: Math.sin(a) * r, a: ctx.rng.next() * 6.28, sp: (0.025 + lvl * 0.01) * ctx.k, run: 0, ph: ctx.rng.next() * 6 }); }
      ctx.fp.set(0, 0.12);
      ctx.hudBase = ctx.extraHud = `<span class="chip">🍽️ Gang ${ctx.course + 1}/${ctx.menu.length}: ${UL.esc(name)} ${icon}</span>`;
      ctx.cloche.position.y = 0.92; ctx.cloche.visible = true;
      UL.after(0.2, () => UL.UI.toast(['Lotte', 'Mats'][ctx.course % 2] + ': „Guten Appetit – ' + name + '!“', icon, 1800));
    },
    update(dt, ctx) {
      const I = ctx.inp, G = UL.In.glyph; ctx.pt += dt;
      const PY = 0.935, PZ = 0.2;
      if (ctx.phase === 'serve') {
        ctx.cloche.position.y = 0.92 + Math.min(1, ctx.pt / 0.8) * 0.6;
        if (ctx.pt > 0.3) { ctx.plate.visible = true; ctx.bites.forEach(b => b.m.visible = true); }
        if (ctx.pt > 1.0) { ctx.cloche.visible = false; ctx.phase = ctx.drink ? 'drink' : 'aim'; ctx.pt = 0; ctx.fork.visible = !ctx.drink; }
      } else if (ctx.phase === 'pause') { if (ctx.pt > 0.9) this.next(ctx); }
      // Würgen: wirkt beim Kauen und Trinken, Stick links/rechts gleicht aus (sichtbar als Schwanken und Grünstich)
      const eating = ctx.phase === 'chew' || ctx.phase === 'drink';
      if (eating) {
        const drinking = ctx.phase === 'drink' && (I.altD || I.okD);
        ctx.balV += (Math.random() - 0.5) * 2.4 * ctx.k * (0.6 + ctx.lvl * 0.25) * (drinking || ctx.phase === 'chew' ? 1 : 0.4) * dt + Math.sign(ctx.bal) * 0.32 * ctx.k * dt;
        ctx.balV += I.mx * 3.2 * dt; ctx.balV *= Math.pow(0.35, dt);
        ctx.bal = UL.clamp(ctx.bal + ctx.balV * dt * 1.6, -1, 1);
        if (Math.abs(ctx.bal) >= 1) { this.fail(ctx); return; }
      } else { ctx.bal *= Math.pow(0.2, dt); ctx.balV = 0; }
      ctx.gag = UL.clamp(Math.abs(ctx.bal) * 1.1 - 0.2, 0, 1);
      // Bewohner des Tellers zappeln herum, flüchten nach einem Fehlstich
      for (const b of ctx.bites) {
        if (b.held) continue;
        b.run = Math.max(0, b.run - dt); b.a += (Math.random() - 0.5) * 4 * dt;
        const sp = b.sp * (b.run > 0 ? 4 : 1); b.x += Math.cos(b.a) * sp * dt; b.z += Math.sin(b.a) * sp * dt;
        const r = Math.hypot(b.x, b.z); if (r > 0.17) { b.x *= 0.17 / r; b.z *= 0.17 / r; b.a += Math.PI; }
        b.m.position.set(b.x, PY + 0.03 + Math.abs(Math.sin(ctx.t * 9 + b.ph)) * 0.008, PZ + b.z); b.m.rotation.y = -b.a + Math.PI / 2;
      }
      // Gabel selbst führen und zustechen
      const F = ctx.fork; let near = null;
      if (ctx.phase === 'aim') {
        ctx.fp.x = UL.clamp(ctx.fp.x + I.mx * 0.42 * dt, -0.2, 0.2); ctx.fp.y = UL.clamp(ctx.fp.y + I.my * 0.42 * dt, -0.2, 0.2);
        let nd = 0.045; for (const b of ctx.bites) { const d = Math.hypot(b.x - ctx.fp.x, b.z - ctx.fp.y); if (d < nd) { nd = d; near = b; } }
        if (I.ok && ctx.stab <= 0) ctx.stab = 0.32;
        if (ctx.stab > 0) {
          const was = ctx.stab; ctx.stab -= dt;
          if (was > 0.16 && ctx.stab <= 0.16) {
            if (near) { near.held = true; ctx.held = near; UL.Audio.sfx('crunch'); ctx.player.play('use'); }
            else { UL.Audio.sfx('tick'); ctx.bites.forEach(b => { if (Math.hypot(b.x - ctx.fp.x, b.z - ctx.fp.y) < 0.12) { b.run = 0.8; b.a = Math.atan2(b.z - ctx.fp.y, b.x - ctx.fp.x); } }); if (Math.random() < 0.4) UL.Trials.shout(UL.pick(['Daneben!', 'Halt still, du!', 'Das zappelt!']), 'green'); }
          }
          if (ctx.stab <= 0 && ctx.held) { ctx.phase = 'lift'; ctx.pt = 0; }
        }
        const dip = ctx.stab > 0 ? Math.sin((1 - ctx.stab / 0.32) * Math.PI) : 0;
        F.position.set(ctx.fp.x, PY + 0.13 - dip * 0.12, PZ + ctx.fp.y);
      } else if (ctx.phase === 'lift') {
        const k = UL.smooth(Math.min(1, ctx.pt / 0.55));
        F.position.set(UL.lerp(ctx.fp.x, 0, k), UL.lerp(PY + 0.1, 1.36, k), UL.lerp(PZ + ctx.fp.y, 0.98, k));
        if (ctx.pt > 0.55) { ctx.held.m.visible = false; F.visible = false; ctx.phase = 'chew'; ctx.pt = 0; ctx.chews = 0; UL.Audio.sfx('eat'); }
      } else if (ctx.phase === 'chew') {
        // Kauen: jeder Druck ein Biss – ganz ohne Takt-Balken
        if (I.ok) { ctx.chews++; ctx.bob = 1; UL.Audio.sfx(ctx.chews % 2 ? 'crunch' : 'eat'); ctx.balV += (Math.random() < 0.5 ? -1 : 1) * 0.25 * ctx.k; if (ctx.chews >= 3) { UL.Audio.sfx('gulp'); ctx.eaten++; ctx.bites.splice(ctx.bites.indexOf(ctx.held), 1); ctx.scene.remove(ctx.held.m); ctx.held = null; if (ctx.eaten >= ctx.need) this.win(ctx); else { ctx.phase = 'aim'; F.visible = true; ctx.pt = 0; } } }
      } else if (ctx.phase === 'drink') {
        // Trinken: halten, bis das Glas leer ist – das Glas leert sich sichtbar
        if (I.altD || I.okD) { ctx.level -= dt / (2.4 + ctx.lvl * 0.5); if (Math.random() < dt * 3) UL.Audio.sfx('gulp'); }
        const liq = ctx.plate.userData.liquid; if (liq) { const H = liq.userData.h, Y = liq.userData.y, s = Math.max(0.02, ctx.level); liq.scale.y = s; liq.position.y = Y - H / 2 + H * s / 2; ctx.plate.userData.oben.position.y = Y - H / 2 + H * s; }
        if (ctx.level <= 0) this.win(ctx);
      }
      ctx.bites.forEach(b => { if (!b.held) b.m.scale.setScalar(b === near ? 1.35 + Math.sin(ctx.t * 14) * 0.1 : 1); });
      // Kamera: Ego-Sicht am Tisch; Würgen lässt das Bild kippen, Kauen wippt
      ctx.bob = Math.max(0, (ctx.bob || 0) - dt * 6);
      const sway = ctx.gag * 0.06, drinkTilt = ctx.phase === 'drink' && (I.altD || I.okD) ? 0.08 : 0;
      ctx.cam.position.set(Math.sin(ctx.t * 7) * sway + ctx.bal * 0.05, 1.45 + Math.sin(ctx.t * 5) * sway * 0.5 - ctx.bob * 0.03 - drinkTilt * 0.6, 1.15 - drinkTilt * 1.4);
      ctx.cam.lookAt(0, 1.02 - ctx.bob * 0.02, -0.05); ctx.cam.rotateZ(ctx.bal * 0.38);
      // Hinweis statt Balken
      const face = ctx.gag > 0.7 ? '🤮' : ctx.gag > 0.4 ? '🤢' : ctx.gag > 0.15 ? '😬' : '🙂';
      const lbl = ctx.phase === 'aim' ? `🍴 Gabel führen und aufspießen: ${G('ok')}` : ctx.phase === 'chew' ? `😖 Kauen: ${G('ok')} drücken (${ctx.chews}/3) · Würgen mit dem Stick ausgleichen` : ctx.phase === 'drink' ? `🥤 Trinken: ${G('alt')} oder ${G('ok')} halten · Würgen mit dem Stick ausgleichen` : '';
      ctx.overlay(lbl ? `<div class="lbl">${lbl}</div>${ctx.drink ? '' : `<div class="dots">${Array.from({ length: ctx.need }, (_, i) => `<i class="${i < ctx.eaten ? 'on' : ''}"></i>`).join('')}</div>`}` : '');
      ctx.tint.style.background = `rgba(90,200,40,${(ctx.gag * 0.28).toFixed(2)})`;
      ctx.meters = [];
      ctx.extraHud = ctx.hudBase + `<span class="chip gag ${ctx.gag > 0.6 ? 'warn' : ''}">${face}</span>`;
    },
    win(ctx) { ctx.addStar(new T.Vector3(0, 1.1, 0.2)); ctx.plate.visible = false; ctx.fork.visible = false; ctx.phase = 'pause'; ctx.pt = 0; },
    fail(ctx) {
      ctx.bad('Ausgespuckt! Kein Stern für diesen Gang.', 'yuck'); UL.Audio.sfx('slime');
      ctx.stage.parts.burst(0, 1.2, 0.6, 30, 1.5, 2, [0x6fdc3a, 0xc8a050, 0x9a7a4a]);
      ctx.phase = 'pause'; ctx.pt = 0; ctx.plate.visible = false; ctx.fork.visible = false; ctx.bites.forEach(b => b.m.visible = false); ctx.held = null; ctx.bal = 0; ctx.balV = 0; ctx.gag = 0; ctx.fails++;
    },
    finish(ctx) { if (ctx.tint) ctx.tint.remove(); ctx.player.root.visible = true; ctx.player.root.rotation.y = 0; ctx.player.root.position.set(0.9, 0, 1.6); ctx.player.play(ctx.stars >= ctx.max / 2 ? 'cheer' : 'hit'); },
    bot(dt, ctx, I) {
      if (ctx.phase === 'aim') {
        let t = null, nd = 9; for (const b of ctx.bites) { const d = Math.hypot(b.x - ctx.fp.x, b.z - ctx.fp.y); if (d < nd) { nd = d; t = b; } }
        if (t) { I.mx = UL.clamp((t.x - ctx.fp.x) * 25, -1, 1); I.my = UL.clamp((t.z - ctx.fp.y) * 25, -1, 1); if (nd < 0.025 && ctx.stab <= 0) I.ok = true; }
        return;
      }
      I.mx = UL.clamp(-ctx.bal * 3 - ctx.balV * 0.8, -1, 1);
      if (ctx.phase === 'chew') { ctx._bt = (ctx._bt || 0) - dt; if (ctx._bt <= 0) { ctx._bt = 0.25; I.ok = true; } }
      if (ctx.phase === 'drink') I.altD = Math.abs(ctx.bal) < 0.6;
    }
  });
})();
