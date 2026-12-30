/* Pufi 3D – sechs Bosse. Jeder Angriff kündigt sich an, jede Runde endet mit einer klaren Gelegenheit (benommen = verwundbar). */
(function (root) {
  'use strict';
  root.PufiBosse = function (X) {
    const { T, G, K, S, P } = X, TAU = Math.PI * 2, lerp = (a, b, f) => a + (b - a) * f, V = (x, y, z) => new T.Vector3(x, y, z);
    const B = {}, R = 11;   // nutzbarer Arenaradius
    const TIPP = { pauke: 'Lock Rumbold an den Rand: Rennt er dagegen, ist er benommen. Dann Ei oder Stampfen!', honig: 'Spring über die Wellen. Nach drei Hüpfern ist Klebora erschöpft – jetzt!', eis: 'Hol Gluteier aus den roten Nestern und schmilz Klirrs Panzer!', spore: 'Taucht Sporax auf, zieh ihm mit der Ranke (X) die Kappe ab!', nebel: 'Triff den leuchtenden Bauch mit Eiern oder stampfe, wenn er benommen ist.', final: 'Malva schwebt hoch: Wirf Eier auf ihren Kessel!' };
    B.make = function (o, add) {
      const art = o.art || 'nebel', m = G.makeBoss(o.col, art); add(m, o.x, o.y, o.z); const hp = o.hp || 3;
      return { o, art, mesh: m, hp, max: hp, name: o.name || 'Brummnebel', state: 'wait', t: 0, pos: m.position, home: V(o.x, o.y, o.z), mid: V(o.x, o.y, o.z + 2), ang: 0, waves: [], minT: 2, n: 0, phase: 1, dir: V(0, 0, 1) };
    };
    const wut = b => (b.max - b.hp) / b.max;
    const go = (b, st) => { b.state = st; b.t = 0; b.did = false; };
    const zuPufi = (b, dt, sp = 5) => { b.mesh.rotation.y += X.angDiff(b.mesh.rotation.y, Math.atan2(P.pos.x - b.pos.x, P.pos.z - b.pos.z)) * Math.min(1, dt * sp); };
    const welle = (b, x = b.pos.x, z = b.pos.z) => { b.waves.push({ x, z, r: 0.5 }); K.sfx('shock'); X.shake(0.5); X.rumble(180, 0.8); G.ringWave(x, b.home.y, z, 12, '#ffd8a0', 40); G.dust(x, b.home.y, z, 22, '#e8dcf0', 6); };
    const kern = (b, x, y, z, vx, vy, vz) => X.schuss(x, y, z, vx, vy, vz);
    const kreisSchuss = (b, n, off, y = 0.9) => { for (let i = 0; i < n; i++) { const a = off + i / n * TAU; kern(b, b.pos.x + Math.cos(a) * 1.8, b.home.y + y, b.pos.z + Math.sin(a) * 1.8, Math.cos(a) * 6.5, 0, Math.sin(a) * 6.5); } K.sfx('throw'); };
    const inArena = (b, v) => { const dx = v.x - b.mid.x, dz = v.z - b.mid.z, d = Math.hypot(dx, dz); if (d > R) { v.x = b.mid.x + dx / d * R; v.z = b.mid.z + dz / d * R; return true; } return false; };
    const dazed = (b, dur = 3.4) => { go(b, 'dazed'); b.dur = dur; K.sfx('benommen'); if (!b.tipp) { b.tipp = 1; X.toast('Jetzt! Ei werfen oder daneben stampfen.', 1.8); } };
    const A = {};
    A.nebel = function (b, dt) {
      const c = b.home, m = b.mesh, u = m.userData;
      if (b.state === 'idle') go(b, 'float');
      if (b.state === 'float') {
        b.ang += dt * (0.45 + wut(b) * 0.7); m.position.lerp(V(c.x + Math.cos(b.ang) * 7, c.y + 5 + Math.sin(b.t * 2) * 0.6, c.z + 2 + Math.sin(b.ang) * 6), Math.min(1, dt * 2)); zuPufi(b, dt, 3);
        b.minT -= dt; if (b.minT <= 0) { b.minT = 5; if (S.L.enemies.filter(e => e.alive && Math.hypot(e.pos.x - c.x, e.pos.z - c.z) < 14).length < 3) { X.spawnEnemy('muffel', { x: m.position.x, y: c.y, z: m.position.z, r: 3 }); G.burst(m.position.x, c.y + 1, m.position.z, 14, '#c9b0ff', 4, 0.6); } }
        if (b.t > 5.4 - wut(b) * 2.6) { go(b, 'dive'); b.target = V(P.pos.x, c.y, P.pos.z); inArena(b, b.target); X.H.marker(b.target.x, c.y, b.target.z, 2.4, 1); K.sfx('bossroar'); }
      } else if (b.state === 'dive') {
        if (b.t < 0.8) { m.position.lerp(V(b.target.x, c.y + 7, b.target.z), Math.min(1, dt * 5)); u.body.rotation.x = -0.3; }
        else { m.position.y -= dt * 22; if (m.position.y <= c.y) { m.position.y = c.y; welle(b); dazed(b, 3); } }
      }
    };
    A.pauke = function (b, dt) {
      const m = b.mesh, u = m.userData;
      if (b.state === 'idle') { zuPufi(b, dt); u.armL.rotation.x = Math.sin(b.t * 9) * 0.4; u.armR.rotation.x = -Math.sin(b.t * 9) * 0.4; if (b.t > 1.1 - wut(b) * 0.4) go(b, 'zielen'); }
      else if (b.state === 'zielen') { if (b.t < 0.6) zuPufi(b, dt, 8); u.body.rotation.x = -0.18; m.position.x += Math.sin(b.t * 50) * 0.03; if (!b.did) { b.did = true; K.sfx('trommel'); } if (Math.random() < 0.5) G.dust(m.position.x, m.position.y, m.position.z, 2); if (b.t > 1 - wut(b) * 0.25) { b.dir.set(Math.sin(m.rotation.y), 0, Math.cos(m.rotation.y)); u.body.rotation.x = 0.2; go(b, 'sturm'); K.sfx('bossroar'); } }
      else if (b.state === 'sturm') { m.position.addScaledVector(b.dir, dt * (13 + wut(b) * 5)); if (Math.random() < 0.7) G.dust(m.position.x, m.position.y, m.position.z, 2, '#e8dcc8', 3); if (inArena(b, m.position) || b.t > 2.4) { u.body.rotation.x = 0; K.sfx('gong'); welle(b); b.n++; dazed(b, 3.4); } }
      else if (b.state === 'rache') { zuPufi(b, dt); u.armL.rotation.x = u.armR.rotation.x = -1 + (b.t % 0.6) * 2; if (Math.floor(b.t / 0.7) > b.k) { b.k++; welle(b); } if (b.k >= 1 + Math.round(wut(b) * 2)) go(b, 'idle'); }
    };
    A.honig = function (b, dt) {
      const m = b.mesh, u = m.userData, c = b.home, gr = 1 - wut(b) * 0.28;
      if (b.state !== 'hop') u.body.scale.y = lerp(u.body.scale.y, 1, dt * 6); m.scale.setScalar(lerp(m.scale.x, gr, dt * 3));
      if (b.state === 'idle') { zuPufi(b, dt); u.body.scale.y = 1 - Math.min(0.3, b.t * 0.5); if (b.t > 0.8 - wut(b) * 0.3) { b.a = m.position.clone(); b.z = V(P.pos.x, c.y, P.pos.z); inArena(b, b.z); X.H.marker(b.z.x, c.y, b.z.z, 2.3, 1); K.sfx('spring'); go(b, 'hop'); } }
      else if (b.state === 'hop') { const f = Math.min(1, b.t / (0.95 - wut(b) * 0.15)); m.position.x = lerp(b.a.x, b.z.x, f); m.position.z = lerp(b.a.z, b.z.z, f); m.position.y = c.y + Math.sin(f * Math.PI) * 5; u.body.scale.y = 1.15; if (f >= 1) { m.position.y = c.y; u.body.scale.y = 0.6; welle(b); K.sfx('platsch'); G.burst(m.position.x, c.y + 0.4, m.position.z, 18, '#ffb52e', 6, 0.6); if (++b.n % 3 === 0) dazed(b, 3.2); else go(b, 'idle'); } }
      else if (b.state === 'rache') { for (let i = 0; i < 2; i++) if (S.L.enemies.filter(e => e.alive && Math.hypot(e.pos.x - c.x, e.pos.z - c.z) < 14).length < 4) X.spawnEnemy('hupfer', { x: m.position.x + (i ? 2 : -2), y: c.y, z: m.position.z, r: 4 }); go(b, 'idle'); }
    };
    A.eis = function (b, dt) {
      const m = b.mesh, u = m.userData, c = b.home;
      if (b.panzer === undefined) b.panzer = true; u.panzer.visible = b.panzer; u.panzer.rotation.y += dt * 0.7;
      if (b.state === 'idle') { zuPufi(b, dt, 3); const z = V(b.mid.x + Math.cos(b.n * 2.1) * 6, c.y, b.mid.z + Math.sin(b.n * 2.1) * 6); m.position.lerp(z, Math.min(1, dt * 1.4)); if (b.t > 1.5 - wut(b) * 0.5) { b.n++; go(b, b.n % 3 === 0 ? 'ring' : 'zapfen'); b.k = 0; K.sfx('eis'); } }
      else if (b.state === 'zapfen') { zuPufi(b, dt, 3); u.armL.position.y = u.armR.position.y = 3.2; const n = 3 + Math.round(wut(b) * 4); if (b.t > b.k * 0.42 && b.k < n) { b.k++; const v = V(P.pos.x + P.vel.x * 0.45, c.y, P.pos.z + P.vel.z * 0.45); inArena(b, v); X.H.fall(v.x, c.y, v.z, 0.8); } if (b.t > n * 0.42 + 0.9) { u.armL.position.y = u.armR.position.y = 1.7; go(b, 'idle'); } }
      else if (b.state === 'ring') { u.body.rotation.y += dt * 7; if (b.t > 0.9 && b.k === 0) { b.k = 1; kreisSchuss(b, 10 + Math.round(wut(b) * 4), 0, 0.55); } if (b.t > 1.7 && b.k === 1) { b.k = 2; welle(b); } if (b.t > 2.4) { u.body.rotation.y = 0; go(b, 'idle'); } }
      else if (b.state === 'rache') { b.panzer = true; K.sfx('eis'); G.burst(m.position.x, c.y + 2, m.position.z, 24, '#bfe9ff', 5, 0.6); go(b, 'idle'); }
    };
    A.spore = function (b, dt) {
      const m = b.mesh, u = m.userData, c = b.home; u.kappe.visible = b.kappe !== false;
      if (b.state === 'idle') { zuPufi(b, dt); if (b.t > 0.7) { go(b, 'ab'); K.sfx('graben'); } }
      else if (b.state === 'ab') { m.position.y = lerp(m.position.y, c.y - 4.6, dt * 5); G.dust(m.position.x, c.y, m.position.z, 2, '#a07a50', 3); if (b.t > 0.8) { b.kappe = true; go(b, 'wuehl'); } }
      else if (b.state === 'wuehl') {   // Erdhügel verfolgt Pufi
        m.position.y = c.y - 4.8; const dx = P.pos.x - m.position.x, dz = P.pos.z - m.position.z, d = Math.hypot(dx, dz) || 1, sp = 5.5 + wut(b) * 2; m.position.x += dx / d * Math.min(d, sp * dt); m.position.z += dz / d * Math.min(d, sp * dt); inArena(b, m.position);
        G.dust(m.position.x, c.y, m.position.z, 2, '#a07a50', 2.5); if (Math.floor(b.t * 5) !== Math.floor((b.t - dt) * 5)) K.sfx('graben'); if (b.t > 2.4 - wut(b) * 0.8) { go(b, 'warn'); X.H.marker(m.position.x, c.y, m.position.z, 2.2, 0.75); K.sfx('trommel'); }
      } else if (b.state === 'warn') { X.shake(0.08); if (b.t > 0.75) { go(b, 'hoch'); K.sfx('platsch'); G.burst(m.position.x, c.y + 0.5, m.position.z, 26, '#c08a50', 8, 0.7); X.shake(0.5); } }
      else if (b.state === 'hoch') { m.position.y = lerp(m.position.y, c.y, dt * 12); zuPufi(b, dt); if (!b.did && b.t > 0.7) { b.did = true; kreisSchuss(b, 8 + Math.round(wut(b) * 5), Math.random()); } if (b.t > 3.6 - wut(b)) go(b, 'ab'); }
      else if (b.state === 'rache') go(b, 'ab');
    };
    // Finale: Malva im Kessel → Nebelgestalt → Grauer Sturm
    A.final = function (b, dt) {
      const m = b.mesh, u = m.userData, c = b.home;
      if (b.state === 'wandel') {
        m.position.lerp(V(b.mid.x, c.y + 4.5, b.mid.z), Math.min(1, dt * 2.5)); m.rotation.y += dt * 6; if (Math.random() < 0.7) G.burst(m.position.x, m.position.y + 2, m.position.z, 4, b.phase === 2 ? '#a98aff' : '#8a8fa0', 6, 0.8);
        if (b.t > 1.3 && !b.did) { b.did = true; u.malva.visible = false; u.sturm.visible = true; X.flash(); K.sfx('bossroar'); u.core = u.sturm.userData.core; if (b.phase === 3) { m.scale.setScalar(1.15); S.grau = 0.12; } X.banner(b.phase === 2 ? 'PHASE 2' : 'LETZTE PHASE', b.phase === 2 ? 'Kesselnebel' : 'Der Graue Sturm'); K.playMusic(b.phase === 3 ? 'finale' : 'boss'); }
        if (b.t > 3) go(b, 'idle'); return;
      }
      if (b.phase === 1) {
        if (b.state === 'idle') go(b, 'float');
        if (b.state === 'float') {
          b.ang += dt * 0.6; m.position.lerp(V(b.mid.x + Math.cos(b.ang) * 7.5, c.y + 2.8 + Math.sin(b.t * 2) * 0.5, b.mid.z + Math.sin(b.ang) * 7.5), Math.min(1, dt * 2.4)); zuPufi(b, dt, 4); const w = u.malva.userData; w.wl.rotation.z = Math.sin(b.t * 12) * 0.3; w.wr.rotation.z = -w.wl.rotation.z; w.staff.rotation.x = b.t % 2.3 > 1.7 ? -0.7 : 0;
          if (Math.floor(b.t / 2.3) > b.n) { b.n = Math.floor(b.t / 2.3); if (b.n % 3 === 0) { for (let i = 0; i < 3; i++) { const v = V(P.pos.x + (i - 1) * 2.6, c.y, P.pos.z + (i % 2) * 2); inArena(b, v); X.H.fall(v.x, c.y, v.z, 0.9 + i * 0.15); } K.sfx('hexe'); } else { const a = Math.atan2(P.pos.x - m.position.x, P.pos.z - m.position.z); [-0.3, 0, 0.3].forEach(d => { const dist = Math.hypot(P.pos.x - m.position.x, P.pos.z - m.position.z) || 1; kern(b, m.position.x, m.position.y + 1.5, m.position.z, Math.sin(a + d) * 7.5, (P.pos.y + 0.8 - m.position.y - 1.5) / dist * 7.5, Math.cos(a + d) * 7.5); }); K.sfx('hexe'); } }
        }
      } else if (b.phase === 2) A.nebel(b, dt);
      else {
        if (b.state === 'rise') go(b, 'idle');
        if (b.state === 'idle') { zuPufi(b, dt); m.position.y = lerp(m.position.y, c.y + 0.2, dt * 5); if (b.t > 0.7) { b.a = m.position.clone(); b.z = V(P.pos.x, c.y, P.pos.z); inArena(b, b.z); X.H.marker(b.z.x, c.y, b.z.z, 2.6, 1); go(b, 'hop'); K.sfx('wind'); } }
        else if (b.state === 'hop') { const f = Math.min(1, b.t / 0.9); m.position.set(lerp(b.a.x, b.z.x, f), c.y + Math.sin(f * Math.PI) * 5.5, lerp(b.a.z, b.z.z, f)); if (f >= 1) { m.position.y = c.y; welle(b); b.n++; if (b.n % 3 === 0) dazed(b, 3.6); else if (b.n % 3 === 1) go(b, 'blitz'); else go(b, 'idle'); b.k = 0; } }
        else if (b.state === 'blitz') { zuPufi(b, dt); if (b.t > 0.5 && !b.did) { b.did = true; kreisSchuss(b, 12, b.n); } if (b.t > 0.4 + b.k * 0.35 && b.k < 3) { b.k++; const v = V(P.pos.x, c.y, P.pos.z); inArena(b, v); X.H.fall(v.x, c.y, v.z, 0.75); } if (b.t > 2.2) go(b, 'idle'); }
      }
      if (b.state === 'rache') go(b, 'idle');
    };
    B.offen = b => b.state === 'dazed' || ((b.art === 'nebel' || (b.art === 'final' && b.phase < 3)) && ['float', 'dive', 'rise'].includes(b.state));
    B.kappe = b => { if (b.art !== 'spore' || b.state !== 'hoch' || b.kappe === false) return false; b.kappe = false; K.sfx('plopp'); G.burst(b.pos.x, b.pos.y + 3, b.pos.z, 24, '#ff8a7a', 7, 0.7); X.toast('Kappe ab! Jetzt draufhauen!', 1.6); dazed(b, 4); return true; };
    // Ei trifft den Boss: 'treffer', 'ab' (abgeprallt) oder null
    B.ei = function (e) {
      const b = S.L.boss; if (!b || b.hp <= 0 || ['wait', 'intro', 'hurt', 'dead', 'gone', 'wandel', 'wuehl', 'ab', 'warn'].includes(b.state)) return null;
      const cp = V(0, 0, 0); b.mesh.userData.core.getWorldPosition(cp); if (cp.distanceTo(e.pos) > 1.45 && Math.hypot(b.pos.x - e.pos.x, b.pos.y + 1.9 - e.pos.y, b.pos.z - e.pos.z) > 2.3) return null;
      if (b.art === 'eis' && b.panzer) { if (e.el === 'glut') { b.panzer = false; b.mesh.userData.panzer.visible = false; K.sfx('glas'); X.shake(0.4); G.burst(b.pos.x, b.pos.y + 2, b.pos.z, 40, '#d8f6ff', 8, 0.7); X.toast('Der Eispanzer ist geschmolzen!', 1.6); dazed(b, 4.6); return 'treffer'; } X.toast('Der Eispanzer hält! Du brauchst ein Glutei.', 1.6); K.sfx('nein'); return 'ab'; }
      if (b.art === 'spore' && e.el === 'wind' && B.kappe(b)) return 'treffer';
      if (B.offen(b)) { B.hurt(); return 'treffer'; }
      K.sfx('bounce'); return 'ab';
    };
    B.hurt = function () {
      const b = S.L.boss; if (!b || ['hurt', 'dead', 'gone', 'wandel'].includes(b.state)) return;
      b.hp--; go(b, 'hurt'); b.waves.length = 0; K.sfx('bosshit'); X.shake(0.5); X.hitstop(0.09); X.rumble(200, 0.8); G.rainbow(b.pos.x, b.pos.y + 2.5, b.pos.z, 24, 7); X.updHud(); if (b.hp > 0) X.toast('Treffer! Noch ' + b.hp, 1.2);
    };
    B.reset = b => { if (b.hp > 0 && b.state !== 'wait') { b.waves.length = 0; b.pos.set(b.mid.x, b.home.y, b.mid.z - 4); b.kappe = undefined; go(b, 'idle'); } };
    B.update = function (dt) {
      const b = S.L.boss, m = b.mesh, u = m.userData, play = S.mode === 'play' && P.dead <= 0, c = b.home; b.t += dt;
      const flieg = b.art === 'nebel' || b.art === 'final';
      if (b.state === 'wait') { m.position.set(c.x, c.y + (flieg ? 5 + Math.sin(b.t) * 0.4 : 0), c.z); if (play && Math.hypot(P.pos.x - b.mid.x, P.pos.z - b.mid.z) < 11.8 && P.pos.y > c.y - 1.5) { go(b, 'intro'); X.bossIntro(b); } return; }
      if (b.state === 'intro') { zuPufi(b, dt, 3); u.body.rotation.z = Math.sin(b.t * 12) * 0.05; if (b.t > 3.1) { u.body.rotation.z = 0; go(b, 'idle'); X.toast('💡 ' + TIPP[b.art], 4.5); } return; }
      if (b.state === 'dazed') {
        u.body.rotation.x = lerp(u.body.rotation.x, 0.22, dt * 4); u.body.rotation.z = Math.sin(b.t * 8) * 0.08; if (Math.random() < 0.3) G.particles.emit(m.position.x + Math.cos(b.t * 6) * 1.5, m.position.y + 4, m.position.z + Math.sin(b.t * 6) * 1.5, 0, 0, 0, 0.5, 0.6, 1, 0.95, 0.4, 1, 0);
        if (b.t > b.dur) { u.body.rotation.z = 0; b.k = 0; go(b, flieg ? 'rise' : 'rache'); }
      } else if (b.state === 'rise') { m.position.y += dt * 5; if (m.position.y > c.y + 4) go(b, 'idle'); }
      else if (b.state === 'hurt') {
        if (flieg) m.position.y += dt * 4; u.body.rotation.z = Math.sin(b.t * 30) * 0.15; u.core.material.emissive.setHSL((b.t * 3) % 1, 1, 0.5);
        if (b.t > 0.9) { u.body.rotation.z = 0; u.core.material.emissive.set('#ffb636'); b.k = 0; if (b.hp <= 0) { go(b, 'dead'); K.sfx('bossroar'); K.stopMusic(); } else if (b.art === 'final' && (b.hp === 6 || b.hp === 3)) { b.phase++; b.n = 0; go(b, 'wandel'); X.toast(b.phase === 2 ? 'Malva: „Mein schöner Kessel! Nebel, hilf mir!“' : 'Malva: „Halt! Der Sturm … er gehorcht mir nicht mehr!“', 3); } else go(b, flieg ? 'idle' : 'rache'); }
      } else if (b.state === 'dead') {
        m.scale.setScalar(Math.max(0.01, m.scale.x - dt * 0.6)); m.rotation.y += dt * 8; if (Math.random() < 0.8) G.rainbow(m.position.x, m.position.y + 2, m.position.z, 6, 6);
        if (b.t > 1.8) { go(b, 'gone'); m.visible = false; S.grau = null; const g = S.L.goal; g.on = true; g.mesh.visible = true; g.mesh.scale.setScalar(0.01); X.flash(); X.farbwelle(); K.sfx('flower'); X.banner('GESCHAFFT', 'Das Farbtor öffnet sich!'); K.playMusic('titel'); S.L.enemies.forEach(e => { if (e.alive) X.killEnemy(e); }); }
      } else if (b.state !== 'gone') { u.body.rotation.x = lerp(u.body.rotation.x, 0, dt * 3); A[b.art](b, dt); }
      if (b.state === 'gone') { const g = S.L.goal.mesh; if (g.scale.x < 1) g.scale.setScalar(Math.min(1, g.scale.x + dt * 1.5)); return; }
      for (let i = b.waves.length - 1; i >= 0; i--) { const w = b.waves[i]; w.r += dt * 9.5; if (play && P.ground && Math.abs(Math.hypot(P.pos.x - w.x, P.pos.z - w.z) - w.r) < 0.6 && Math.abs(P.pos.y - c.y) < 0.6) X.hurt(V(w.x, c.y, w.z)); if (w.r > 14) b.waves.splice(i, 1); }
      if (play && !['dead', 'hurt', 'wandel', 'wuehl'].includes(b.state)) {
        const d = Math.hypot(P.pos.x - m.position.x, P.pos.z - m.position.z), dy = P.pos.y - m.position.y;
        if (b.state === 'dazed') { if (d < 2.4 && dy > 1.4 && dy < 5.2 && P.vel.y < 0) { B.hurt(); P.vel.y = 14; P.pound = 0; P.flutter = 1; } else if (d < 1.9 && dy < 3) { const q = Math.max(0.1, d); P.pos.x = m.position.x + (P.pos.x - m.position.x) / q * 1.9; P.pos.z = m.position.z + (P.pos.z - m.position.z) / q * 1.9; } }
        else if (d < (b.state === 'hoch' ? 1.7 : 2.1) * m.scale.x && dy > -1.2 && dy < 3.6) X.hurt(m.position);
      }
      if (b.art === 'nebel') { u.armL.position.y = 2 + Math.sin(b.t * 3) * 0.3; u.armR.position.y = 2 - Math.sin(b.t * 3) * 0.3; }
    };
    return B;
  };
})(window);
