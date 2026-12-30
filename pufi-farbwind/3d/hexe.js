/* Pufi 3D – Malvas Zauberzelt: sechs Hexen-Minispiele mit Bronze/Silber/Gold und Belohnungen für den Zauberbeutel. */
(function (root) {
  'use strict';
  root.PufiHexe = function (X) {
    const { T, G, K, S, P, W } = X, TAU = Math.PI * 2, M = {}, V = (x, y, z) => new T.Vector3(x, y, z);
    const FARBEN = ['#ff5a7a', '#ffd24a', '#5ad07a', '#5aa8ff'], NOTE = [64, 67, 71, 76];
    const isl = (x, z, r, y = 0, h = 5) => ({ k: 'insel', x, y, z, r, h }), nest = (x, y, z) => ({ k: 'eiblock', x, y, z });
    const DEF = {
      kacheln: () => { const it = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) it.push({ k: 'plat', x: (i - 2.5) * 2.7, y: 0, z: (j - 2.5) * 2.7, w: 2.5, d: 2.5, h: 0.6, mat: 'kristall', kachel: true }); return { items: it, start: [1.35, 0, 1.35] }; },
      folge: () => ({ items: [isl(0, 0, 8.5), ...[0, 1, 2, 3].map(i => ({ k: 'plat', x: Math.sin(i * Math.PI / 2) * 5, y: 0.35, z: -Math.cos(i * Math.PI / 2) * 5, w: 2.9, d: 2.9, h: 0.5, mat: 'stein', feld: i }))], start: [0, 0, 0] }),
      blasen: () => ({ items: [isl(0, 0, 7)], start: [0, 0, 2] }),
      regen: () => ({ items: [isl(0, 0, 8.5)], start: [0, 0, 2] }),
      kessel: () => ({ items: [isl(0, 0, 8.5)], start: [0, 0, 4] }),
      besen: () => ({ items: [isl(0, 0, 4)], start: [0, 0, 0] })
    };
    const add = (o, x, y, z) => { o.position.set(x, y, z); S.L.group.add(o); return o; };
    const MEDAL = ['–', '🥉 Bronze', '🥈 Silber', '🥇 Gold'];
    M.stufe = (d, sc) => d.ziel.filter(z => sc >= z).length;
    M.start = function (i) {
      const d = W.MINIS[i], b = DEF[d.art](); X.startLevel({ id: 'Zelt', name: d.name, welt: d.welt, theme: d.theme, start: b.start, startYaw: Math.PI, tipp: d.text, items: b.items, mini: d.art });
      const s = S.mini = { i, d, art: d.art, t: 0, zeit: { kacheln: 90, blasen: 45, regen: 45 }[d.art] || 0, score: 0, st: 'start', wait: 3, o: [], n: 0 };
      const malva = s.malva = G.makeMalva(); add(malva, -6.5, 1.5, -8); s.kess = add(G.makeKessel(1.1), -9, 0.4, -9.5); if (d.art === 'besen') malva.visible = s.kess.visible = false;
      if (d.art === 'folge') { s.felder = S.L.solids.filter(q => q.ref.o && q.ref.o.feld !== undefined).sort((a, b) => a.ref.o.feld - b.ref.o.feld); s.felder.forEach((q, k) => { q.ref.mesh.material = new T.MeshStandardMaterial({ color: FARBEN[k], emissive: FARBEN[k], emissiveIntensity: 0.12, roughness: 0.4 }); }); s.seq = []; }
      if (d.art === 'kacheln') S.L.solids.forEach(q => { q.fall = -1; q.weg = 0; q.home = q.ref.mesh.position.clone(); q.ref.mesh.material = G.mats.kristall.clone(); });
      if (d.art === 'kessel') { for (let k = 0; k < 3; k++) { const m = add(G.makeKessel(1, ['#ff8ac0', '#8ad0ff', '#a8f08a'][k]), (k - 1) * 4, 0, -2); s.o.push({ m, x: (k - 1) * 4, z: -2 }); } s.stern = add(G.makeStar(), 0, 3, -2); s.stern.scale.setScalar(2); s.fehl = 0; s.ph = ''; }
      if (d.art === 'besen') M.strecke(s);
      if (d.art === 'blasen') for (let k = 0; k < 6; k++) X.addEgg();
      S.hudText = ''; X.banner('MALVAS ZAUBERZELT', d.name); K.playMusic('hexe');
    };
    M.strecke = function (s) {
      let x = 0, y = 6; s.ringe = []; s.wolken = [];
      for (let i = 0; i < 30; i++) { x = Math.max(-8, Math.min(8, x + Math.sin(i * 1.7) * 4.6)); y = Math.max(3, Math.min(11, y + Math.cos(i * 1.3) * 2.7)); const c = '#' + new T.Color().setHSL(i / 30 * 3 % 1, 0.9, 0.62).getHexString(), m = new T.Mesh(new T.TorusGeometry(1.75, 0.16, 12, 36), new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.8 })); add(m, x, y, -26 - i * 14); s.ringe.push({ m, da: false }); if (i % 3 === 2) { const n = G.makeNebli(); n.scale.setScalar(1.8); add(n, x + (i % 2 ? 3.2 : -3.2), y - 0.6, -33 - i * 14); s.wolken.push(n); } }
      const st = new T.Group(), a = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 2.4, 8), G.toon('#8a5a3a')), b = new T.Mesh(new T.ConeGeometry(0.3, 0.8, 10), G.toon('#e8c060')); a.rotation.x = b.rotation.x = Math.PI / 2; b.position.z = 1.3; st.add(a, b); s.besen = add(st, 0, 5, 0); s.vx = s.vy = 0; P.pos.set(0, 6, 0);
    };
    // Eigene Steuerung im Besenritt; true = normale Steuerung aus
    M.control = function (dt) {
      const s = S.mini; if (!s) return false; if (s.st === 'ende') { P.vel.set(0, P.vel.y, 0); return s.art === 'besen'; } if (s.art !== 'besen') { return false; }
      const IN = X.IN, sp = s.st === 'start' ? 0 : 13 + Math.min(5, s.t * 0.12); s.vx += (IN.mx * 10 - s.vx) * Math.min(1, dt * 6); s.vy += (-IN.my * 9 + (IN.jump ? 6 : 0) - s.vy) * Math.min(1, dt * 6);
      P.pos.x = Math.max(-11, Math.min(11, P.pos.x + s.vx * dt)); P.pos.y = Math.max(1.5, Math.min(13, P.pos.y + s.vy * dt)); P.pos.z -= sp * dt; P.vel.set(0, 0, 0); P.face = Math.PI - s.vx * 0.05; P.ground = null; P.inv = Math.max(0, P.inv - dt);
      s.besen.position.set(P.pos.x, P.pos.y + 0.1, P.pos.z); s.besen.rotation.set(s.vy * 0.04, 0, -s.vx * 0.05); if (Math.random() < 0.6) { const c = new T.Color().setHSL(Math.random(), 0.9, 0.7); G.particles.emit(P.pos.x, P.pos.y + 0.1, P.pos.z + 1.6, 0, 0, 2, 0.8, 0.5, c.r, c.g, c.b, 1, 0); }
      const cam = X.cam; cam.yaw = 0; cam.pitch = 0.16; cam.manual = 0; return true;
    };
    const plus = (n, x, y, z) => { const s = S.mini; s.score = Math.max(0, s.score + n); s.n++; K.sfx(n > 0 ? 'combo' : 'nein', s.score); G.burst(x, y, z, 16, n > 0 ? '#fff07a' : '#7a5aa0', 5, 0.5); };
    const RUN = {
      kacheln(s, dt) {
        s.score = Math.floor(s.t); const tempo = Math.max(0.35, 0.85 - s.t * 0.008);
        for (const q of S.L.solids) { if (q.fall === undefined) continue; if (P.ground === q && q.fall < 0) { q.fall = tempo; q.ref.mesh.material.color.set('#8a8a96'); q.ref.mesh.material.emissiveIntensity = 0; K.sfx('swtick'); } if (q.fall > 0) { q.fall -= dt; q.ref.mesh.position.x = q.home.x + (Math.random() - 0.5) * 0.08; if (q.fall <= 0) { q.fall = 0; q.on = false; q.weg = 5 + s.t * 0.09; K.sfx('crumble'); } } else if (q.weg > 0) { q.weg -= dt; q.ref.mesh.position.y -= dt * 12; q.ref.mesh.visible = q.ref.mesh.position.y > -14; if (q.weg <= 0) { q.on = true; q.fall = -1; q.ref.mesh.position.copy(q.home); q.ref.mesh.visible = true; q.ref.mesh.material.color.copy(G.mats.kristall.color); q.ref.mesh.material.emissiveIntensity = 0.35; } } }
        if (P.pos.y < -1.5) M.ende();
      },
      folge(s, dt) {
        const leucht = (k, on) => { s.felder[k].ref.mesh.material.emissiveIntensity = on ? 1.5 : 0.12; }, auf = s.felder.indexOf(P.ground); s.pt = (s.pt || 0) - dt; s.felder.forEach((q, k) => { const m = q.ref.mesh.material; m.emissiveIntensity += (0.12 - m.emissiveIntensity) * Math.min(1, dt * 4); });
        if (!s.ph) { s.seq.push(Math.floor(Math.random() * 4)); s.ph = 'zeigen'; s.k = 0; s.pt = 0.8; X.toast('Schau genau zu …', 1.4); }
        else if (s.ph === 'zeigen') { if (s.pt <= 0) { if (s.k < s.seq.length) { leucht(s.seq[s.k], true); K.note(NOTE[s.seq[s.k]]); s.k++; s.pt = Math.max(0.36, 0.72 - s.seq.length * 0.04); } else { s.ph = 'spielen'; s.k = 0; s.alt = auf; X.toast('Du bist dran!', 1.2); } } }
        else { if (auf >= 0 && auf !== s.alt) { leucht(auf, true); if (auf === s.seq[s.k]) { K.note(NOTE[auf]); s.k++; if (s.k >= s.seq.length) { s.score++; s.ph = ''; K.sfx('ring'); G.rainbow(P.pos.x, P.pos.y + 1, P.pos.z, 20, 5); if (s.score >= 12) M.ende(); } } else { K.sfx('nein'); M.ende(); } } if (auf !== s.alt) s.alt = auf; if (s.k > 0 && auf < 0) s.alt = -1; }
      },
      blasen(s, dt) {
        while (P.eggs.length < 6) X.addEgg(); s.pt = (s.pt || 0) - dt;
        if (s.pt <= 0 && s.o.length < 7) { s.pt = 0.6; const a = Math.random() * TAU, r = 9 + Math.random() * 6, c = '#' + new T.Color().setHSL(Math.random(), 0.9, 0.7).getHexString(), gold = Math.random() < 0.15, m = new T.Mesh(G.sph(gold ? 0.6 : 0.95), new T.MeshStandardMaterial({ color: gold ? '#ffd24a' : c, emissive: gold ? '#ffb000' : c, emissiveIntensity: 0.5, transparent: true, opacity: 0.75, roughness: 0.05 })); add(m, Math.cos(a) * r, 0.5, Math.sin(a) * r); s.o.push({ m, a, r, gold, sp: (0.3 + Math.random() * 0.4) * (Math.random() < 0.5 ? -1 : 1), y: 1.6 + Math.random() * 4 }); }
        for (let i = s.o.length - 1; i >= 0; i--) { const o = s.o[i]; o.a += o.sp * dt * (o.gold ? 1.7 : 1); o.m.position.set(Math.cos(o.a) * o.r, o.m.position.y + (o.y + Math.sin(s.t * 2 + i) * 0.4 - o.m.position.y) * dt * 2, Math.sin(o.a) * o.r); for (const e of S.L.eggs) if (e.pos.distanceTo(o.m.position) < 1.5) { plus(o.gold ? 3 : 1, o.m.position.x, o.m.position.y, o.m.position.z); S.L.group.remove(o.m); s.o.splice(i, 1); e.life = 0; break; } }
      },
      regen(s, dt) {
        s.pt = (s.pt || 0) - dt; if (s.pt <= 0) { s.pt = Math.max(0.28, 0.62 - s.t * 0.007); const boese = Math.random() < 0.3, a = Math.random() * TAU, r = Math.sqrt(Math.random()) * 7.4, m = boese ? new T.Mesh(G.sph(0.5), G.toon('#5a3a7a', { emissive: '#3a0a5a', emissiveIntensity: 0.6 })) : G.makeStar(); add(m, Math.cos(a) * r, 13, Math.sin(a) * r); if (!boese) m.scale.setScalar(1.35); const sh = new T.Mesh(new T.CircleGeometry(0.6, 18), new T.MeshBasicMaterial({ color: boese ? '#ff3a6a' : '#fff07a', transparent: true, opacity: 0.45, depthWrite: false })); sh.rotation.x = -Math.PI / 2; add(sh, m.position.x, 0.06, m.position.z); s.o.push({ m, sh, boese }); }
        for (let i = s.o.length - 1; i >= 0; i--) { const o = s.o[i], p = o.m.position; p.y -= dt * (6 + s.t * 0.07); o.m.rotation.y += dt * 4; const hit = Math.hypot(p.x - P.pos.x, p.y - P.pos.y - 0.8, p.z - P.pos.z) < 1.25; if (hit) plus(o.boese ? -2 : 1, p.x, p.y, p.z); if (hit || p.y < 0.2) { if (!hit) G.dust(p.x, 0.1, p.z, 4); S.L.group.remove(o.m); S.L.group.remove(o.sh); s.o.splice(i, 1); } }
      },
      kessel(s, dt) {
        s.pt = (s.pt || 0) - dt; s.o.forEach(o => { o.m.position.x += (o.x - o.m.position.x) * Math.min(1, dt * (7 + s.score * 1.6)); o.m.position.z += ((o.zz !== undefined ? o.zz : o.z) - o.m.position.z) * Math.min(1, dt * 9); });
        if (!s.ph) { s.ziel = Math.floor(Math.random() * 3); s.ph = 'rein'; s.pt = 1.5; s.stern.visible = true; X.toast('Merk dir den Kessel mit dem Stern!', 1.6); }
        else if (s.ph === 'rein') { const o = s.o[s.ziel].m.position; s.stern.position.set(o.x, 1.3 + Math.max(0, s.pt) * 2, o.z); s.stern.rotation.y += dt * 5; if (s.pt <= 0) { s.stern.visible = false; s.ph = 'misch'; s.k = 3 + s.score; s.pt = 0.2; K.sfx('egg'); } }
        else if (s.ph === 'misch') { if (s.pt <= 0) { s.o.forEach(o => { delete o.zz; }); if (s.k-- <= 0) { s.ph = 'wahl'; X.toast('Wo ist der Stern? Berühre den Kessel!', 2); } else { const a = Math.floor(Math.random() * 3), b = (a + 1 + Math.floor(Math.random() * 2)) % 3, x = s.o[a].x; s.o[a].x = s.o[b].x; s.o[b].x = x; s.o[a].zz = -3.6; s.o[b].zz = -0.6; s.pt = Math.max(0.3, 0.75 - s.score * 0.07); K.sfx('schwung'); } } }
        else if (s.ph === 'wahl') { s.o.forEach((o, k) => { if (s.ph === 'wahl' && Math.hypot(P.pos.x - o.m.position.x, P.pos.z - o.m.position.z) < 1.75) { const ok = k === s.ziel; s.ph = 'zeig'; s.pt = 1.4; s.stern.visible = true; const p = s.o[s.ziel].m.position; s.stern.position.set(p.x, 3, p.z); if (ok) plus(1, p.x, 3, p.z); else { s.fehl++; K.sfx('nein'); X.toast(s.fehl < 2 ? 'Daneben! Ein Versuch bleibt noch.' : 'Daneben!', 1.4); } } }); }
        else if (s.pt <= 0) { if (s.fehl >= 2 || s.score >= 9) M.ende(); else { P.pos.set(0, 0.1, 4); P.vel.set(0, 0, 0); s.ph = ''; } }
        if (s.ph !== 'wahl' && s.ph !== 'zeig' && P.pos.z < 0.6) P.pos.z = 0.6;
      },
      besen(s) {
        for (const r of s.ringe) if (!r.da && P.pos.z < r.m.position.z) { r.da = true; const d = Math.hypot(P.pos.x - r.m.position.x, P.pos.y + 0.6 - r.m.position.y); if (d < 2) { plus(1, r.m.position.x, r.m.position.y, r.m.position.z); r.m.scale.setScalar(1.35); } else r.m.material.color.set('#777'); }
        for (const w of s.wolken) if (w.visible && w.position.distanceTo(P.pos) < 1.7) { w.visible = false; plus(-1, w.position.x, w.position.y, w.position.z); X.shake(0.3); }
        if (P.pos.z < s.ringe[29].m.position.z - 8) M.ende();
      }
    };
    M.update = function (dt) {
      const s = S.mini; if (!s) return; if (S.mode !== 'play') return; const w = s.malva.userData; w.wl.rotation.z = Math.sin(S.time * 9) * 0.25; w.wr.rotation.z = -w.wl.rotation.z; s.malva.position.y = 1.5 + Math.sin(S.time * 2) * 0.2; s.malva.rotation.y = Math.atan2(P.pos.x - s.malva.position.x, P.pos.z - s.malva.position.z);
      if (s.st === 'start') { const v = Math.ceil(s.wait); s.wait -= dt; if (Math.ceil(s.wait) !== v) K.sfx(s.wait <= 0 ? 'start' : 'swtick'); S.hudText = s.wait > 0 ? 'Los in ' + Math.ceil(s.wait) : ''; if (s.wait <= 0) s.st = 'lauf'; return; }
      if (s.st === 'lauf') { s.t += dt; RUN[s.art](s, dt); if (s.st === 'lauf' && s.zeit && s.t >= s.zeit) M.ende(); S.hudText = s.d.name + ' · ' + s.score + s.d.einheit + (s.zeit ? ' · ⏱ ' + Math.max(0, Math.ceil(s.zeit - s.t)) : '') + (s.art === 'kessel' ? ' · ' + '♥'.repeat(2 - s.fehl) : ''); }
      else { s.wait -= dt; if (s.wait <= 0) M.ergebnis(); }
    };
    M.ende = function () { const s = S.mini; if (s.st === 'ende') return; s.st = 'ende'; s.wait = 1.1; K.jingle(M.stufe(s.d, s.score) ? 'clear' : 'over'); if (s.art === 'kacheln') { P.pos.set(0, 0.2, 0); P.vel.set(0, 0, 0); S.L.solids.forEach(q => { q.on = true; q.ref.mesh.visible = true; q.ref.mesh.position.copy(q.home); q.fall = -1; q.weg = 0; }); } };
    M.ergebnis = function () {
      const s = S.mini, d = s.d, st = M.stufe(d, s.score), sv = X.save, alt = sv.mini[d.id] || 0, rec = s.score > alt; S.mini = null; S.hudText = ''; S.mode = 'clear';
      const LOHN = [[], ['herz'], ['herz', 'feder'], ['herz', 'magnet', 'regen']][st], N = { herz: '♥ Herzfrucht', feder: '🪶 Flatterfeder', magnet: '🧲 Münzmagnet', regen: '🌈 Regenbogenstern' };
      LOHN.forEach(k => { sv.beutel[k] = Math.min(9, (sv.beutel[k] || 0) + 1); }); sv.mini[d.id] = Math.max(alt, s.score); X.store();
      const spruch = ['„Na, das üben wir noch mal, Schätzchen.“', '„Gar nicht übel für ein Wolkenhäschen!“', '„Du hast Talent. Ärgerlich viel Talent.“', '„Potz Mottenstaub! So gut war ich nie!“'][st];
      X.showScreen('clear', `<div class="panel"><h2>${d.name}</h2><p>Malva: ${spruch}</p><div class="tally"><span>Ergebnis</span><b>${s.score}${d.einheit}</b><span>Medaille</span><b>${MEDAL[st]}</b><span>Bestwert</span><b>${sv.mini[d.id]}${d.einheit}</b>${LOHN.length ? '<span class="rec">In den Zauberbeutel: ' + LOHN.map(k => N[k]).join(' · ') + '</span>' : '<span class="rec">Bronze ab ' + d.ziel[0] + d.einheit + '</span>'}${rec ? '<span class="rec">✨ Neuer Bestwert!</span>' : ''}</div><div class="btns two"><button class="btn primary" data-a="again" data-pad-first>↻ Nochmal</button><button class="btn" data-a="zelt">🔮 Zauberzelt</button><button class="btn" data-a="map">🗺️ Inselkarte</button><button class="btn" data-a="title">⌂ Hauptmenü</button></div></div>`, { again: () => X.gotoMini(s.i), zelt: X.openZelt, map: X.openMap, title: X.toTitle });
    };
    return M;
  };
})(window);
