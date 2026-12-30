/* Pufi 3D – Hindernisse, Zauberziele, Höhlentüren, fallende Zapfen und Warnkreise. */
(function (root) {
  'use strict';
  root.PufiHindernisse = function (X) {
    const { T, G, K, S, P } = X, TAU = Math.PI * 2, lerp = (a, b, f) => a + (b - a) * f;
    const H = {};
    // ---------- Aufbau ----------
    H.build = function (o, L, add) {
      switch (o.k) {
        case 'greif': { const m = G.makeGreif(); add(m, o.x, o.y, o.z); L.greifs.push({ o, mesh: m, pos: m.position, cd: 0 }); return true; }
        case 'kiste': { const m = G.makeKiste(); add(m, o.x, o.y + 1.2, o.z); const s = X.solidBox(o.x, o.y + 1.2, o.z, 1.2, 1.2, 1.2, 'kiste', { o, mesh: m }); L.solids.push(s); return true; }
        case 'pendel': { const m = G.makePendel(o.len); add(m, o.x, o.y, o.z); if (o.ax[2]) m.rotation.y = -Math.PI / 2; L.haz.push({ k: 'pendel', o, mesh: m, t: 0, p: new T.Vector3() }); return true; }
        case 'balken': { const m = G.makeBalken(o.r); add(m, o.x, o.y, o.z); L.haz.push({ k: 'balken', o, mesh: m, a: 1.2 }); L.solids.push(X.solidCyl(o.x, o.y + 1.3, o.z, 0.42, 1.3, 'deko', {})); return true; }
        case 'stachel': { const m = G.makeStachel(o.w, o.d); add(m, o.x, o.y, o.z); L.haz.push({ k: 'stachel', o, mesh: m, up: 0 }); return true; }
        case 'zapfen': { const m = G.makeZapfen(); add(m, o.x, o.y, o.z); L.haz.push({ k: 'zapfen', o, mesh: m, st: 'hang', t: 0, vy: 0 }); return true; }
        case 'zauber': { const m = G.makeZauber(o.el); add(m, o.x, o.y, o.z); const z = { o, mesh: m, pos: m.position, done: false, extra: [] }; o.extra.forEach(e => z.extra.push(X.mkPlat(e, true))); L.zauber.push(z); return true; }
        case 'tuer': {
          const m = G.makeTuer(o.typ); add(m, o.x, o.y, o.z); m.rotation.y = o.yaw; const t = { o, mesh: m, pos: m.position, zu: !!o.zu, dorn: null, solid: null };
          if (o.zu) { t.dorn = G.makeDornen(); t.dorn.position.set(o.x, o.y, o.z + 0.5); L.group.add(t.dorn); t.solid = X.solidBox(o.x, o.y + 3, o.z + 0.2, 3.4, 3, 1.4, 'dornen', {}); L.solids.push(t.solid); }
          L.tueren.push(t); return true;
        }
        case 'hoehle': { const m = G.makeHoehle(o.r, o.len, L.def.theme); add(m, o.x, o.y, o.z); L.hoehlen.push(o); return true; }
      }
      return false;
    };
    H.inCave = p => { const L = S.L; return !!L && L.hoehlen.some(h => Math.abs(p.x - h.x) < h.r + 3 && Math.abs(p.z - h.z) < h.len / 2 + 3); };
    // ---------- Warnkreis und Fallobjekte (Höhle, Bosse) ----------
    H.marker = function (x, y, z, r, dur) { const m = new T.Mesh(new T.RingGeometry(r * 0.72, r, 32), new T.MeshBasicMaterial({ color: '#ff3a6a', transparent: true, opacity: 0.85, depthWrite: false, side: T.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.set(x, y + 0.06, z); S.L.group.add(m); S.L.marks.push({ mesh: m, t: 0, dur }); return m; };
    H.fall = function (x, y, z, delay = 0.9) { H.marker(x, y, z, 1.1, delay + 0.35); const m = G.makeZapfen(); m.position.set(x, y + 11, z); m.visible = false; S.L.group.add(m); S.L.falls.push({ mesh: m, pos: m.position, g: y, t: delay, vy: 0 }); };
    // ---------- Eiwirkung ----------
    H.eiTrifft = function (e, pos) {   // Ziele, die nur auf ein bestimmtes Ei reagieren; gibt true zurück, wenn das Ei verbraucht ist
      const L = S.L;
      for (const z of L.zauber) if (!z.done && z.pos.distanceTo(pos) < 1.3) { if (e.el === z.o.el) H.wecke(z); else { X.toast('Hier hilft nur ein ' + G.EIER[z.o.el].n + '!', 1.8); K.sfx('nein'); } return true; }
      for (const t of L.tueren) if (t.zu && Math.hypot(t.pos.x - pos.x, t.pos.z - pos.z) < 2 && Math.abs(pos.y - t.pos.y - 1.4) < 2) { if (e.el === 'glut') H.brenne(t); else { X.toast('Dornen! Die brennen nur bei einem Glutei.', 1.8); K.sfx('nein'); } return true; }
      for (const s of L.solids) if (s.kind === 'kiste' && s.on && Math.hypot(s.ref.o.x - pos.x, s.ref.o.y + 0.6 - pos.y, s.ref.o.z - pos.z) < 1.15) { H.brich(s); return true; }
      return false;
    };
    H.wecke = function (z) {
      z.done = true; K.sfx('zauber'); X.shake(0.15); G.rainbow(z.pos.x, z.pos.y, z.pos.z, 26, 6);
      if (z.o.weckt) { let best = null; S.L.winds.forEach(w => { if (w.aus && (!best || Math.hypot(w.x - z.o.x, w.z - z.o.z) < Math.hypot(best.x - z.o.x, best.z - z.o.z))) best = w; }); if (best) { best.aus = false; best.on = true; best.mesh.visible = true; } X.toast('Das Windrad dreht sich – der Farbwind weht!', 1.8); }
      else { z.extra.forEach((s, k) => { s.on = true; s.ref.mesh.visible = true; s.ref.mesh.scale.setScalar(0.01); s.ref.grow = -k * 0.2; G.burst(s.ref.o.x, s.ref.o.y, s.ref.o.z, 14, '#aef0ff', 4, 0.6); }); X.toast('Eine Eisbrücke wächst!', 1.6); }
    };
    H.brenne = function (t) { t.zu = false; t.solid.on = false; t.dorn.visible = false; K.sfx('feuer'); for (let i = 0; i < 4; i++) G.burst(t.pos.x + (i - 1.5), t.pos.y + 1 + (i % 2), t.pos.z + 0.4, 14, i % 2 ? '#ff7a2a' : '#ffd24a', 4, 0.7); X.toast('Die Höhle ist frei!', 1.5); };
    H.brich = function (s) {
      s.on = false; s.ref.mesh.visible = false; const o = s.ref.o; K.sfx('kiste'); X.rumble(60, 0.4); G.burst(o.x, o.y + 0.6, o.z, 16, '#d8a468', 5, 0.45); G.dust(o.x, o.y + 0.3, o.z, 8);
      for (let i = 0; i < 3; i++) X.drop(i === 2 ? 'stern' : 'muenze', o.x, o.y + 0.8, o.z);
    };
    H.wirkung = function (e) {   // beim Zerplatzen
      const L = S.L, p = e.pos, el = e.el; if (!el || el === 'normal') return;
      if (el === 'glut') { K.sfx('feuer'); G.burst(p.x, p.y, p.z, 26, '#ff8a2a', 7, 0.8); G.ringWave(p.x, p.y, p.z, 8, '#ffb040'); X.shake(0.2); for (const en of L.enemies) if (en.alive && en.pos.distanceTo(p) < 3) X.killEnemy(en); for (const s of L.solids) if (s.kind === 'kiste' && s.on && Math.hypot(s.ref.o.x - p.x, s.ref.o.z - p.z) < 2.4 && Math.abs(s.ref.o.y - p.y) < 2.4) H.brich(s); }
      if (el === 'frost') {
        K.sfx('eis'); G.burst(p.x, p.y, p.z, 24, '#bff2ff', 5, 0.7); for (const en of L.enemies) if (en.alive && en.pos.distanceTo(p) < 3.4) X.frier(en, 6);
        if (p.y < G.theme.fluidY + 0.5) { const y = Math.round((G.theme.fluidY + 0.45) * 10) / 10, s = X.mkPlat({ k: 'plat', x: p.x, y, z: p.z, w: 3, d: 3, h: 0.6, mat: 'eis' }); s.ref.grow = 0.01; s.ref.mesh.scale.setScalar(0.01); L.schollen.push({ s, t: 10 }); }
      }
      if (el === 'wind') { K.sfx('wind'); const g = X.topBelow(p.x, p.y + 0.5, p.z, 0.2); const y = g ? g.y1 : p.y - 1, w = { k: 'wind', x: p.x, z: p.z, r: 1.7, y, h: 6, on: true, leben: 5 }; w.mesh = G.makeWindColumn(1.7, 6); w.mesh.position.set(w.x, w.y, w.z); L.group.add(w.mesh); L.winds.push(w); }
    };
    // ---------- Takt ----------
    H.update = function (dt) {
      const L = S.L, t = L.time, px = P.pos.x, py = P.pos.y, pz = P.pos.z, play = S.mode === 'play' && P.dead <= 0;
      for (const g of L.greifs) { g.cd = Math.max(0, g.cd - dt); g.mesh.rotation.y = Math.atan2(px - g.pos.x, pz - g.pos.z); g.mesh.userData.p.rotation.z = t * 1.2; g.mesh.scale.setScalar((g.cd > 0 ? 0.7 : 1) + Math.sin(t * 4) * 0.05); }
      for (const z of L.zauber) z.mesh.userData.r.rotation.z += dt * (z.done ? 9 : 0.8);
      for (const h of L.haz) {
        const o = h.o;
        if (h.k === 'pendel') {
          const a = Math.sin(t * TAU / o.per) * 0.95; h.mesh.userData.arm.rotation.z = a; const l = o.len + 0.05; h.p.set(o.x + Math.sin(a) * l * o.ax[0], o.y - Math.cos(a) * l, o.z + Math.sin(a) * l * (o.ax[2] || 0));
          if (Math.abs(a) < 0.1 && !h.sw && Math.hypot(px - o.x, pz - o.z) < 14) { h.sw = 1; K.sfx('schwung'); } if (Math.abs(a) > 0.5) h.sw = 0;
          if (play && Math.hypot(px - h.p.x, py + 0.7 - h.p.y, pz - h.p.z) < 1.3) X.hurt(h.p);
        } else if (h.k === 'balken') {
          h.a += dt * o.sp; h.mesh.userData.rot.rotation.y = h.a; const dx = px - o.x, dz = pz - o.z, d = Math.hypot(dx, dz);
          if (play && P.roll <= 0 && d > 0.6 && d < o.r + 0.3 && py < o.y + 0.55 && py > o.y - 0.5) { const b = Math.atan2(-dz, dx), q = Math.abs(((h.a - b) % TAU + TAU * 1.5) % TAU - Math.PI); if (q * d < 0.45) X.hurt(new T.Vector3(px + Math.sin(h.a) * Math.sign(o.sp), py, pz + Math.cos(h.a) * Math.sign(o.sp))); }
        } else if (h.k === 'stachel') {
          const f = ((t / o.per + o.ph / o.per) % 1 + 1) % 1, up = f > 0.55 ? 1 : f > 0.42 ? 0.22 : 0; if (up === 1 && h.up < 0.9 && Math.hypot(px - o.x, pz - o.z) < 9) K.sfx('stachel'); h.up = lerp(h.up, up, Math.min(1, dt * 22)); h.mesh.userData.sp.position.y = -0.8 + h.up * 0.8;
          if (play && up === 1 && h.up > 0.7 && Math.abs(px - o.x) < o.w / 2 + 0.2 && Math.abs(pz - o.z) < o.d / 2 + 0.2 && py < o.y + 0.75 && py > o.y - 0.5) X.hurt(new T.Vector3(px - Math.sin(P.face) * -0.5, py, pz - Math.cos(P.face) * -0.5));
        } else if (h.k === 'zapfen') {
          const m = h.mesh, d = Math.hypot(px - o.x, pz - o.z);
          if (h.st === 'hang') { m.position.set(o.x, o.y, o.z); if (play && d < 2.6 && py < o.y) { h.st = 'wackel'; h.t = 0.65; const g = X.topBelow(o.x, o.y - 1, o.z, 0.3); if (g) H.marker(o.x, g.y1, o.z, 1.1, 1); K.sfx('knirsch'); } }
          else if (h.st === 'wackel') { h.t -= dt; m.position.x = o.x + Math.sin(t * 60) * 0.08; if (h.t <= 0) { h.st = 'fall'; h.vy = 0; } }
          else if (h.st === 'fall') { h.vy -= 34 * dt; m.position.y += h.vy * dt; const g = X.topBelow(o.x, m.position.y + 0.5, o.z, 0.3); if (play && d < 0.95 && Math.abs(m.position.y - 0.6 - py) < 1.3) X.hurt(m.position); if ((g && m.position.y - 0.9 <= g.y1) || m.position.y < G.theme.fluidY) { h.st = 'weg'; h.t = 4; m.visible = false; K.sfx('kiste'); G.burst(o.x, m.position.y, o.z, 14, '#b8b4e8', 4, 0.5); } }
          else { h.t -= dt; if (h.t <= 0) { h.st = 'hang'; m.visible = true; m.scale.setScalar(0.1); } }
          if (m.scale.x < 1) m.scale.setScalar(Math.min(1, m.scale.x + dt * 1.5));
        }
      }
      for (let i = L.falls.length - 1; i >= 0; i--) {
        const f = L.falls[i]; f.t -= dt; if (f.t > 0) continue; f.mesh.visible = true; f.vy -= 40 * dt; f.pos.y += f.vy * dt; if (play && Math.hypot(px - f.pos.x, pz - f.pos.z) < 1 && Math.abs(f.pos.y - 0.6 - py) < 1.4) X.hurt(f.pos);
        if (f.pos.y - 0.9 <= f.g) { G.burst(f.pos.x, f.g + 0.3, f.pos.z, 14, '#cfeeff', 4, 0.5); K.sfx('kiste'); L.group.remove(f.mesh); X.disposeGroup(f.mesh); L.falls.splice(i, 1); }
      }
      for (let i = L.marks.length - 1; i >= 0; i--) { const m = L.marks[i]; m.t += dt; m.mesh.material.opacity = 0.45 + 0.4 * Math.sin(m.t * 18); m.mesh.scale.setScalar(1.25 - 0.25 * Math.min(1, m.t / m.dur)); if (m.t > m.dur) { L.group.remove(m.mesh); X.disposeGroup(m.mesh); L.marks.splice(i, 1); } }
      for (let i = L.schollen.length - 1; i >= 0; i--) { const s = L.schollen[i]; s.t -= dt; if (s.t < 2) s.s.ref.mesh.visible = Math.floor(s.t * 8) % 2 === 0; if (s.t <= 0) { s.s.on = false; L.group.remove(s.s.ref.mesh); X.disposeGroup(s.s.ref.mesh); L.solids.splice(L.solids.indexOf(s.s), 1); L.schollen.splice(i, 1); } }
      for (let i = L.winds.length - 1; i >= 0; i--) { const w = L.winds[i]; if (w.leben === undefined) continue; w.leben -= dt; if (w.leben <= 0) { L.group.remove(w.mesh); X.disposeGroup(w.mesh); L.winds.splice(i, 1); } }
      // Türen: hineinlaufen
      if (play && !S.wechsel) for (const d of L.tueren) if (!d.zu && Math.hypot(px - d.pos.x, pz - d.pos.z) < 1.15 && Math.abs(py - d.pos.y) < 1.2) { X.durchTuer(d.o); break; }
    };
    return H;
  };
})(window);
