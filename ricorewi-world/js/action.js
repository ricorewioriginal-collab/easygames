/* RicoReWi World – Action-Modus (freiwillig, ab 18): Waffen, überfahren, Autoklau, Fahndungssterne, Polizei, Verhaftung und Klinik.
 *  - Aus, bis die Person bestätigt, volljährig zu sein (S.act18: 'blood' | 'soft' | 'off'); Blut ist getrennt abschaltbar.
 *  - Treffbar sind nur erfundene Stadtbewohner. Team, Gäste, Figuren nach echten Menschen (real: true), Kinderfiguren und andere
 *    Spieler sind geschützt: Autos bremsen vor ihnen, Schüsse gehen durch. Nur im Freien – in Clubs, Räumen und Gebäuden ist Ruhe.
 *  - Regeln wie im Gangster-Genre: Straftat → 1 bis 5 Sterne, Polizei jagt dich, Entkommen oder Umlackieren löscht die Fahndung,
 *    Verhaftung kostet Waffen und Kaution, die Klinik kostet eine Behandlung.
 * Alles läuft nur auf dem eigenen Gerät; andere Spieler sehen dich laufen und fahren, aber keine Gewalt. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {};
  const $ = id => document.getElementById(id);
  let C, T, E, G, S;
  const WEAPONS = {
    fist: { name: 'Fäuste', icon: '👊', dmg: 16, rate: .5, range: 1.7, melee: true },
    pistol: { name: 'Pistole', icon: '🔫', dmg: 28, rate: .3, range: 34, price: 60, ammo: 24, ap: 15, max: 240, len: .26, snd: 1 },
    smg: { name: 'MP „Takt 140“', icon: '🔫', dmg: 13, rate: .09, range: 30, price: 180, ammo: 90, ap: 25, max: 600, len: .42, snd: .7, auto: true },
    shotgun: { name: 'Schrotflinte', icon: '💥', dmg: 22, rate: .85, range: 15, price: 220, ammo: 16, ap: 25, max: 120, len: .78, snd: 1.5, pellets: 5 },
    plasma: { name: 'Plasmawerfer', icon: '⚡', dmg: 55, rate: .42, range: 52, price: 450, ammo: 30, ap: 40, max: 180, len: .7, snd: 1.1, neo: true }
  };
  Object.assign(WEAPONS, {
    bat: { name: 'Baseballschläger', icon: '🏏', dmg: 34, rate: .62, range: 2.2, melee: true, price: 30, wucht: 2.8 },
    katana: { name: 'Neon-Katana', icon: '⚔️', dmg: 58, rate: .46, range: 2.4, melee: true, price: 260, wucht: 1.6, neo: true },
    taser: { name: 'Taser', icon: '⚡', dmg: 3, rate: 1.1, range: 9, price: 80, ammo: 10, ap: 15, max: 40, len: .2, snd: .4, stun: 5, neo: true },
    revolver: { name: 'Revolver „Solo“', icon: '🔫', dmg: 56, rate: .62, range: 40, price: 140, ammo: 18, ap: 18, max: 120, len: .32, snd: 1.5 },
    rifle: { name: 'Sturmgewehr „Refrain“', icon: '🔫', dmg: 19, rate: .115, range: 48, price: 340, ammo: 90, ap: 30, max: 540, len: .84, snd: .95, auto: true },
    sniper: { name: 'Präzisionsgewehr „Pause“', icon: '🎯', dmg: 130, rate: 1.35, range: 78, price: 420, ammo: 10, ap: 30, max: 50, len: 1.1, snd: 1.7 },
    bass: { name: 'Bass-Bazooka', icon: '🔊', dmg: 6, rate: 1.3, range: 13, price: 300, ammo: 12, ap: 25, max: 60, len: .8, snd: .5, welle: true, neo: true },
    granate: { name: 'Handgranaten', icon: '💣', dmg: 0, rate: 1, range: 22, price: 120, ammo: 4, ap: 60, max: 16, len: .1, snd: .1, wurf: true },
    rakete: { name: 'Raketenwerfer', icon: '🚀', dmg: 0, rate: 1.9, range: 70, price: 700, ammo: 3, ap: 110, max: 12, len: 1.25, snd: 1.3, rohr: true }
  });
  const ORDER = ['fist', 'bat', 'katana', 'taser', 'pistol', 'revolver', 'smg', 'rifle', 'shotgun', 'sniper', 'granate', 'rakete', 'plasma', 'bass'];
  const HEAT = [0, 1, 25, 60, 110, 170];   // Schwellen je Stern
  const P = { hp: 100, armor: 0, hurtT: 0, fireT: 0, dead: false, bust: 0, aim: null, drawn: 'fist', shotT: 0 };
  const W = { heat: 0, stars: 0, lostT: 0, spawnT: 0, seen: false, heli: null, cars: [], callT: 0, last: { x: 0, z: 0 } };   // callT: Notruf läuft, last: letzter bekannter Ort
  let fireHeld = false, hudK = '', mapT = 0, mapBase = null, asked = false, askT = 0;
  const on = () => S.act18 === 'blood' || S.act18 === 'soft';
  const gore = () => S.act18 === 'blood';
  const outside = () => G.area && G.area.id === 'city';
  const ang = d => Math.atan2(Math.sin(d), Math.cos(d));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const inv = () => S.arms || (S.arms = { own: ['fist'], ammo: {} });

  // ---------------------------------------------------------------- Freigabe (ab 18)
  function gate(then) {
    RW.Life.choice('🔞 Action-Modus', 'Waffen, überfahren, Polizei und eine Gangster-Story – für Erwachsene ab 18. Du kannst das jederzeit in den Einstellungen ändern. Ohne Action-Modus bleibt die Welt friedlich wie bisher.', [
      { icon: '🩸', label: 'Ich bin 18 oder älter – mit Blut', primary: true, run: () => set('blood', then) },
      { icon: '💥', label: 'Ich bin 18 oder älter – ohne Blut', run: () => set('soft', then) },
      { icon: '🕊️', label: 'Friedlich weiterspielen', run: () => set('off') }]);
  }
  function set(v, then) {
    S.act18 = v; if (v === 'off') { clearWanted(); P.drawn = 'fist'; showGun(); if (RW.Story) RW.Story.quit(true); }
    if (v !== 'blood') { decals.forEach(d => { d.visible = false; }); }
    C.save(); C.openPanel(null); C.renderCmd(); hud(true);
    C.toast(v === 'off' ? '🕊️ Friedlicher Modus – Action gibt es jederzeit in den Einstellungen' : '🔫 Action-Modus an. Ausrüstung gibt es bei Eisen-Ede (siehe Karte) – ' + (G.touch ? 'Knopf 👊 schlägt/schießt' : 'F schlägt/schießt, X wechselt die Waffe'), 5200);
    if (then && v !== 'off') then();
  }
  function settings() { gate(); }

  // ---------------------------------------------------------------- Geräusche (selbst erzeugt)
  let ac = null, nb = null;
  const vol = () => (S.amb === false ? 0 : 1) * (S.vol == null ? .7 : S.vol);
  function audio() { try { ac = ac || new (root.AudioContext || root.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return ac; } catch (e) { return null; } }
  function noise(dur, freq, v, type) { const a = audio(); if (!a || !vol()) return; const s = a.createBufferSource(); s.buffer = nb; const f = a.createBiquadFilter(); f.type = type || 'lowpass'; f.frequency.setValueAtTime(freq, a.currentTime); f.frequency.exponentialRampToValueAtTime(Math.max(60, freq * .15), a.currentTime + dur); const g = a.createGain(); g.gain.setValueAtTime(v * vol(), a.currentTime); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + dur); s.connect(f); f.connect(g); g.connect(a.destination); s.start(0, Math.random() * .4, dur); }
  function zap(f0, f1, dur, v, type) { const a = audio(); if (!a || !vol()) return; const o = a.createOscillator(), g = a.createGain(); o.type = type || 'sawtooth'; o.frequency.setValueAtTime(f0, a.currentTime); o.frequency.exponentialRampToValueAtTime(f1, a.currentTime + dur); g.gain.setValueAtTime(v * vol(), a.currentTime); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + dur); o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + dur); }
  let siren = null;
  function sirenTick() { const a = audio(); if (!a) return; if (!siren) { const o = a.createOscillator(), g = a.createGain(); o.type = 'square'; const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1100; g.gain.value = 0; o.connect(f); f.connect(g); g.connect(a.destination); o.start(); siren = { o, g }; } let d = 1e9; for (const c of W.cars) d = Math.min(d, Math.hypot(c.pos.x - G.player.pos.x, c.pos.z - G.player.pos.z)); siren.o.frequency.setTargetAtTime(Math.floor(G.t * 1.6) % 2 ? 440 : 585, a.currentTime, .02); siren.g.gain.setTargetAtTime(W.stars && d < 90 ? .03 * (1 - d / 90) * vol() : 0, a.currentTime, .1); }

  // ---------------------------------------------------------------- Teilchen, Blutflecken, Leuchtspuren, Explosionen
  const decals = [], fx = []; let decI = 0, splatT = null, dotT = null;
  function tex() {
    splatT = E.canvasTex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.fillStyle = '#7a0410'; let s = 77; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; g.beginPath(); for (let i = 0; i <= 26; i++) { const q = i / 26 * 6.283, R = 52 + r() * 34; g[i ? 'lineTo' : 'moveTo'](128 + Math.cos(q) * R, 128 + Math.sin(q) * R); } g.fill(); for (let i = 0; i < 38; i++) { const q = r() * 6.28, d = 70 + r() * 52, R = 2 + r() * 8 * (1 - (d - 70) / 70); g.beginPath(); g.ellipse(128 + Math.cos(q) * d, 128 + Math.sin(q) * d, R * 1.6, R, q, 0, 7); g.fill(); } g.fillStyle = 'rgba(190,20,34,.5)'; g.beginPath(); g.ellipse(112, 112, 34, 22, .6, 0, 7); g.fill(); });
    dotT = E.canvasTex(64, 64, g => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(.4, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  }
  function puddle(x, z, size) {
    if (!gore()) return; if (!splatT) tex();
    let d = decals[decI % 48]; if (!d) { d = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ map: splatT, color: '#644', transparent: true, depthWrite: false, roughness: .55, envMapIntensity: .4, polygonOffset: true, polygonOffsetFactor: -4 })); d.rotation.x = -Math.PI / 2; decals.push(d); }
    decI++; if (d.parent !== G.area.group) G.area.group.add(d); d.visible = true; d.position.set(x, .045 + (decI % 8) * .001, z); d.rotation.z = Math.random() * 6; d.userData.s = size; d.userData.t = 0; d.scale.setScalar(.2); d.material.opacity = .92;
  }
  /** Spritzer: Punktwolke mit Schwerkraft */
  function burst(x, y, z, n, col, sp, o) {
    if (!dotT) tex(); o = o || {}; const pos = new Float32Array(n * 3), v = []; for (let i = 0; i < n; i++) { pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; const q = Math.random() * 6.28, u = Math.random(); v.push(Math.cos(q) * sp * u + (o.dx || 0) * Math.random(), Math.random() * sp * (o.up || .9), Math.sin(q) * sp * u + (o.dz || 0) * Math.random()); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); const m = new T.PointsMaterial({ map: dotT, color: new T.Color(col).multiplyScalar(o.glow || 1), size: o.size || .13, transparent: true, opacity: o.op || 1, depthWrite: false, blending: o.glow ? T.AdditiveBlending : T.NormalBlending, toneMapped: !o.glow }); const p = new T.Points(g, m); p.frustumCulled = false; G.area.group.add(p); fx.push({ o: p, v, t: 0, life: o.life || .8, op: o.op, grav: o.grav == null ? 11 : o.grav });
  }
  function blood(x, y, z, n, dx, dz) { if (gore()) { burst(x, y, z, n, '#a00814', 2.6, { dx, dz, size: .11 }); burst(x, y, z, n >> 1, '#5a0209', 1.6, { dx, dz, size: .17 }); } else burst(x, y, z, 6, '#ffffff', 1.6, { size: .1, life: .35 }); }
  function tracer(a, b, col) { const d = b.clone().sub(a), l = d.length(); if (l < .3) return; const m = new T.Mesh(new T.CylinderGeometry(.018, .018, l, 5, 1, true), new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(2.2), transparent: true, opacity: .75, depthWrite: false, toneMapped: false })); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); G.area.group.add(m); fx.push({ o: m, t: 0, life: .09 }); }
  function boom(x, y, z, r, mine) {
    burst(x, y + .5, z, 70, '#ff8a2a', 9, { glow: 2.4, size: .9, life: .9, grav: 2 }); burst(x, y + .5, z, 40, '#ffe08a', 6, { glow: 2.8, size: .6, life: .5, grav: 0 }); burst(x, y + 1, z, 34, '#222428', 3.6, { size: 1.7, life: 2.2, grav: -1.4 }); noise(1.1, 900, .7); RW.Randale.druck(x, z, r, mine);
    const p = G.player; if (!P.dead) { const d = Math.hypot(p.pos.x - x, p.y - y, p.pos.z - z); if (d < r) hurt((1 - d / r) * 95); }
    for (const n of G.area.npcs.slice()) { const d = Math.hypot(n.pos.x - x, (n.pos.y || 0) - y, n.pos.z - z); if (d < r && harmable(n)) hit(n, (1 - d / r) * 130 + 15, (n.pos.x - x) / (d || 1), (n.pos.z - z) / (d || 1), mine, 5); else if (d < 26) scare(n, x, z); }
    for (const c of G.area.cars) if (c !== G.drive) { const d = Math.hypot(c.pos.x - x, c.pos.y - y, c.pos.z - z); if (d > .5 && d < r) { carDmg(c, 60, mine); if (!c.rad && !c.panzer && !c.fly) { const q = c.m.rotation.y, ex = x - c.pos.x, ez = z - c.pos.z; RW.Wucht.beule(c, ex * Math.cos(q) - ez * Math.sin(q), ex * Math.sin(q) + ez * Math.cos(q), 1 - d / r * .7); } } }
  }
  function fxTick(dt) {
    for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.t += dt; const k = f.t / f.life; if (k >= 1) { if (f.o.parent) f.o.parent.remove(f.o); f.o.geometry.dispose(); f.o.material.dispose(); fx.splice(i, 1); continue; } f.o.material.opacity = (1 - k * k) * (f.op || 1);
      if (f.v) { const A = f.o.geometry.attributes.position.array; for (let j = 0; j < A.length; j += 3) { f.v[j + 1] -= f.grav * dt; A[j] += f.v[j] * dt; A[j + 1] = Math.max(.03, A[j + 1] + f.v[j + 1] * dt); A[j + 2] += f.v[j + 2] * dt; if (A[j + 1] <= .031) { f.v[j] *= .8; f.v[j + 2] *= .8; } } f.o.geometry.attributes.position.needsUpdate = true; } }
    for (const d of decals) if (d.visible) { d.userData.t += dt; d.scale.setScalar(Math.min(d.userData.s, .2 + d.userData.t * d.userData.s * .9)); if (d.userData.t > 40) { d.material.opacity = Math.max(0, .92 - (d.userData.t - 40) / 12); if (!d.material.opacity) d.visible = false; } }
  }

  // ---------------------------------------------------------------- Bewohner: wer ist treffbar, fliehen, fallen, aufstehen
  const harmable = n => !n.down && !n.real && !n.team && (n.kind === 'cop' || n.kind === 'gang' || n.kind === 'target' || (n.kind === 'walker' || n.kind === 'stand') && n.fig.people && /^pc_[cro]\d/.test(n.fig.model || ''));
  const isPed = n => n.kind === 'walker' || n.kind === 'stand';
  function scare(n, x, z) { if (RW.Strasse.schreck(n, x, z) || RW.Leben.onScare(n, x, z)) return; if (!isPed(n) || n.down || n.talking || !n.fig.people || Math.hypot(n.pos.x - x, n.pos.z - z) > 26) return; if (!n.flee) { n.home0 = n.home0 || { x: n.pos.x, z: n.pos.z, ry: n.ry }; if (Math.random() < .3) C.bubble(n, ['Hilfe! 😱', 'Lauft!', 'Polizei!', 'Oh nein!'][Math.random() * 4 | 0], 2); } n.flee = 6 + Math.random() * 4; n.fx = x; n.fz = z; }
  function hit(n, dmg, dx, dz, mine, push) {
    if (!harmable(n)) return; if (mine) { const nah = WEAPONS[P.drawn].melee && !G.drive; dmg *= nah ? RW.Unter.wucht() : RW.Unter.slow ? 1.5 : 1; RW.Unter.lern(nah ? 'kraft' : 'ziel', .5); } n.hp = (n.hp == null ? 45 : n.hp) - dmg; n.hurtT = .25;
    if (n.kind !== 'target') blood(n.pos.x, (n.pos.y || 0) + 1.15, n.pos.z, 12 + Math.min(26, dmg / 3 | 0), dx * 2.4, dz * 2.4); else burst(n.pos.x, (n.pos.y || 0) + 1, n.pos.z, 14, '#7fe8ff', 3, { glow: 2 });
    if (mine) { if (isPed(n)) { crime(n.hp > 0 ? 6 : 26, n.hp > 0 ? 1 : 1); scareAll(n.pos.x, n.pos.z); } else if (n.kind === 'cop') { W.gewalt = 1; crime(n.hp > 0 ? 26 : 50, n.hp > 0 ? 2 : 3); } }
    if (n.hp <= 0) down(n, dx, dz, push || 1.6, mine); else if (isPed(n) && !(mine && RW.Leben.onHit(n))) scare(n, n.pos.x - dx, n.pos.z - dz);
  }
  function scareAll(x, z) { for (const n of G.area.npcs) scare(n, x, z); }
  function down(n, dx, dz, push, mine) {
    if (mine) RW.Randale.plus(100, isPed(n) ? 'Passant umgehauen' : 'Gegner erledigt');
    n.home0 = n.home0 || { x: n.pos.x, z: n.pos.z, ry: n.ry }; n.down = { t: 0, vx: dx * push, vz: dz * push, vy: push > 3 ? 3.6 : 1.2, y: Math.max(0, n.pos.y || 0), a: 0, dir: Math.random() < .5 ? 1 : -1, puddle: false }; n.flee = 0; n.chat = null; n.talking = false; if (G.near && G.near.npc === n) G.near = null;
    n.fig.root.rotation.order = 'YXZ'; if (n.gun) n.gun.visible = false; if (n.kind === 'target') { boom(n.pos.x, n.pos.y || 0, n.pos.z, 0); n.fig.root.visible = false; }
    noise(.18, 420, .35);
    if (mine && n.kind !== 'target') { const k = n.kind === 'gang' ? 6 : 2 + (Math.random() * 3 | 0); drop(n.pos.x, n.pos.z, k, n.kind); stat(n.kind); }
    if (n.onDown) n.onDown(n);
  }
  function stat(k) { const st = S.actStat || (S.actStat = {}); st[k] = (st[k] || 0) + 1; }
  /** Bewegung für fliehende und liegende Figuren sowie Polizei/Gegner; true = Standardbewegung überspringen */
  function npc(n, dt) {
    if (n.down) { const d = n.down; d.t += dt; if (d.t < 6) { d.vy -= 13 * dt; d.y = Math.max(0, d.y + d.vy * dt); n.pos.x += d.vx * dt; n.pos.z += d.vz * dt; if (d.y <= 0) { const f = Math.max(0, 1 - dt * 5); d.vx *= f; d.vz *= f; d.vy = 0; } C.collide(G.area, n.pos, .3); d.a = Math.min(1, d.a + dt * 3.6); if (d.a >= 1 && d.y <= 0 && Math.hypot(d.vx, d.vz) < .5 && !d.puddle && n.kind !== 'target') { d.puddle = true; puddle(n.pos.x, n.pos.z, 1.7 + Math.random() * .7); } n.fig.speed(0); }
      n.fig.root.position.set(n.pos.x, d.y + .12 * d.a, n.pos.z); n.fig.root.rotation.set(-Math.PI / 2 * d.a * d.dir, n.ry, 0);
      if (d.t > 24) { if (isPed(n)) revive(n); else remove(n); } return true; }
    if (n.kind === 'cop' || n.kind === 'gang' || n.kind === 'target') { if (n.stun > 0) { n.stun -= dt; if (n.fig.curName !== 'idle') n.fig.play('idle'); n.fig.root.position.set(n.pos.x + Math.sin(G.t * 60) * .012, n.pos.y || 0, n.pos.z); return true; } foe(n, dt); return true; }
    if (RW.Leben.npc(n, dt)) return true;
    if (n.flee > 0) { n.flee -= dt; const dx = n.pos.x - n.fx, dz = n.pos.z - n.fz, want = Math.atan2(dx, dz) + Math.sin(G.t * .7 + (n.talk || 0)) * .5; n.ry += ang(want - n.ry) * Math.min(1, dt * 7); const ox = n.pos.x, oz = n.pos.z; n.pos.x += Math.sin(n.ry) * 4.6 * dt; n.pos.z += Math.cos(n.ry) * 4.6 * dt; C.collide(G.area, n.pos, .3); if (Math.hypot(n.pos.x - ox, n.pos.z - oz) < 2 * dt) n.ry += 1.7; if (n.pos.y) n.pos.y = Math.max(0, n.pos.y - dt * 2); if (n.fig.curName !== 'run') n.fig.play('run'); n.fig.root.position.copy(n.pos); n.fig.root.rotation.y = n.ry; if (n.flee <= 0) { if (n.kind === 'walker') { n.wait = 0; n.chat = null; } else n.goHome = true; } return true; }
    if (n.goHome) { const h = n.home0 || (n.home0 = { x: n.pos.x, z: n.pos.z, ry: n.ry }), dx = h.x - n.pos.x, dz = h.z - n.pos.z, d = Math.hypot(dx, dz); if (d < .4 || Math.hypot(n.pos.x - G.player.pos.x, n.pos.z - G.player.pos.z) > 60) { n.goHome = false; n.pos.set(h.x, n.pos.y, h.z); n.ry = h.ry; n.fig.play(n.anim || 'idle'); } else { n.ry = Math.atan2(dx, dz); n.pos.x += dx / d * 1.4 * dt; n.pos.z += dz / d * 1.4 * dt; if (n.fig.curName !== 'walk') n.fig.play('walk'); } n.fig.root.position.copy(n.pos); n.fig.root.rotation.y = n.ry; return true; }
    return false;
  }
  function revive(n) {   // jemand Neues kommt an einem fernen Wegpunkt dazu
    const a = G.area, p = G.player.pos; if (Math.hypot(n.pos.x - p.x, n.pos.z - p.z) < 18 && n.down.t < 45) return; n.down = null; n.hp = null; n.fig.root.rotation.set(0, n.ry, 0); n.fig.speed(1);
    if (n.kind === 'walker') { let k = 0; for (let i = 0; i < 12; i++) { k = Math.random() * a.walk.length | 0; if (Math.hypot(a.walk[k][0] - p.x, a.walk[k][1] - p.z) > 40) break; } n.at = n.to = k; n.pos.set(a.walk[k][0], 0, a.walk[k][1]); n.fig.play('walk', { restart: true }); } else { const h = n.home0; n.pos.set(h.x, n.pos.y || 0, h.z); n.ry = h.ry; n.fig.play(n.anim || 'idle', { restart: true }); n.fig.root.rotation.y = n.ry; }
    n.fig.root.position.copy(n.pos);
  }
  function remove(n) { const L = G.areas.city.npcs, i = L.indexOf(n); if (i >= 0) L.splice(i, 1); if (n.gun && n.gun.parent) n.gun.parent.remove(n.gun); n.fig.dispose(); n.gone = true; }

  // ---------------------------------------------------------------- Beute: Funken zum Aufheben
  const loot = [];
  function drop(x, z, k, kind) { if (!dotT) tex(); const s = new T.Sprite(new T.SpriteMaterial({ map: dotT, color: new T.Color(kind === 'cop' ? '#7fb4ff' : '#ffd45a').multiplyScalar(2), blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); s.scale.setScalar(.7); s.position.set(x + rnd(-.7, .7), .5, z + rnd(-.7, .7)); G.area.group.add(s); loot.push({ s, k, t: 0, ammo: kind !== 'walker' && kind !== 'stand' }); }
  function lootTick(dt) { const p = G.player.pos; for (let i = loot.length - 1; i >= 0; i--) { const l = loot[i]; l.t += dt; l.s.position.y = .5 + Math.sin(G.t * 4 + i) * .1; if (!P.dead && !G.drive && Math.hypot(l.s.position.x - p.x, l.s.position.z - p.z) < 1.2) { S.sparks += l.k; C.hud(); C.sfx(880); let t = '+' + l.k + ' ✨'; if (l.ammo) { const w = P.drawn !== 'fist' ? P.drawn : inv().own.find(x => x !== 'fist'); if (w) { addAmmo(w, 8); t += ' · +8 Munition'; } } C.toast(t, 1200); C.save(); l.t = 99; } if (l.t > 45) { l.s.parent && l.s.parent.remove(l.s); loot.splice(i, 1); } } }
  const addAmmo = (w, n) => { const a = inv().ammo; a[w] = Math.min(WEAPONS[w].max, (a[w] || 0) + n); };

  // ---------------------------------------------------------------- Fahndung
  function crime(h, min) { if (!on() || P.dead) return; const s0 = W.stars; W.heat = Math.max(W.heat + h, HEAT[min || 1]); W.stars = 0; for (let i = 1; i <= 5; i++) if (W.heat >= HEAT[i]) W.stars = i; W.lostT = 0; W.callT = 9; W.last = { x: G.player.pos.x, z: G.player.pos.z }; if (W.stars > s0) { zap(300, 700, .25, .12, 'square'); if (!s0) C.toast('🚨 Die Polizei sucht dich! Verschwinde aus ihrem Blick oder fahr zu „Lack & Weg“.', 4200); if (!s0) W.spawnT = 3; } hud(); }
  function setStars(n) { W.heat = 0; W.stars = 0; if (n) crime(HEAT[n], n); }
  function clearWanted() { W.heat = W.stars = W.lostT = 0; for (const n of G.areas.city ? G.areas.city.npcs.slice() : []) if (n.kind === 'cop' && !n.down) n.leave = true; W.cars.forEach(c => { c.leave = 12; }); if (W.heli) W.heli.leave = 1; hud(); }
  const cops = () => G.areas.city.npcs.filter(n => n.kind === 'cop' && !n.down && !n.leave);
  function sight(x, z, y) { const p = G.player.pos, dx = p.x - x, dz = p.z - z, l = Math.hypot(dx, dz); if (l > 46) return false; for (const c of G.area.colliders) { if (c.x1 - c.x0 < 4 && c.z1 - c.z0 < 4) continue; if (c.h && Math.max(y || 0, G.player.y) > c.h) continue; if (segRect(x, z, p.x, p.z, c) < 1) return false; } return true; }
  /** Schnitt einer Strecke mit einem Rechteck: Anteil 0–1, sonst 2 */
  function segRect(x0, z0, x1, z1, c) { let a = 0, b = 1; const dx = x1 - x0, dz = z1 - z0; for (const [o, d, lo, hi] of [[x0, dx, c.x0, c.x1], [z0, dz, c.z0, c.z1]]) { if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) return 2; continue; } let t0 = (lo - o) / d, t1 = (hi - o) / d; if (t0 > t1) [t0, t1] = [t1, t0]; a = Math.max(a, t0); b = Math.min(b, t1); if (a > b) return 2; } return a; }
  function spot(dmin, dmax) {   // freie Stelle außerhalb des Blickfelds, möglichst auf einem Weg
    const a = G.area, p = G.player.pos; let best = null, bs = -1e9;
    for (let i = 0; i < 40; i++) { const w = i < 26 ? a.walk[Math.random() * a.walk.length | 0] : [p.x + Math.cos(i) * rnd(dmin, dmax), p.z + Math.sin(i) * rnd(dmin, dmax)], d = Math.hypot(w[0] - p.x, w[1] - p.z); if (d < dmin || d > dmax || a.colliders.some(c => w[0] > c.x0 - 1 && w[0] < c.x1 + 1 && w[1] > c.z0 - 1 && w[1] < c.z1 + 1)) continue; const v = -Math.cos(Math.atan2(w[0] - p.x, w[1] - p.z) - (G.cam.yaw + Math.PI)) * 10 - d * .1; if (v > bs) { bs = v; best = w; } }
    return best && { x: best[0], z: best[1] };
  }
  let making = 0;
  /** Gegner/Polizist erzeugen */
  async function spawnFoe(kind, x, z, o) {
    o = o || {}; making++; const a = G.areas.city; let fig = null;
    try { fig = await RW.People.make(o.model || (kind === 'cop' && W.stars >= 5 && Math.random() < .75 ? ['pc_bw1', 'pc_bw2'][Math.random() * 2 | 0] : kind === 'cop' ? (Math.random() < .5 ? 'pc_police_m' : 'pc_police_f') : ['pc_c04', 'pc_c01', 'pc_c08'][Math.random() * 3 | 0]), { size: o.size }); } finally { making--; }
    if (!fig) return null;
    const n = Object.assign({ fig, pos: new T.Vector3(x, o.y || 0, z), ry: rnd(0, 6), kind, name: kind === 'cop' ? 'Polizei' : 'Rauschkommando', hp: kind === 'cop' ? 60 + W.stars * 10 : 70, dmg: 6, rate: 1.1, always: true, wait: 0, fireT: rnd(.6, 1.6), wp: 'pistol' }, o);
    a.group.add(fig.root); fig.root.position.copy(n.pos); n.gun = gunMesh(n.wp); hold(n); if (kind === 'gang' && !n.novisor) visor(n); a.npcs.push(n); return n;
  }
  function visor(n) { const hd = n.fig.bones && n.fig.bones.head; if (!hd) return; n.fig.root.updateMatrixWorld(true); const m = new T.Mesh(new T.BoxGeometry(.19, .045, .05), new T.MeshBasicMaterial({ color: new T.Color(n.boss ? '#ff2a4a' : '#a46cff').multiplyScalar(2.6), toneMapped: false })); const p = hd.getWorldPosition(new T.Vector3()); m.position.set(p.x + Math.sin(n.ry) * .12, p.y + .085, p.z + Math.cos(n.ry) * .12); m.rotation.y = n.ry; n.fig.root.rotation.y = n.ry; n.fig.root.updateMatrixWorld(true); const w = hd.getWorldPosition(new T.Vector3()); m.position.set(w.x + Math.sin(n.ry) * .12, w.y + .085, w.z + Math.cos(n.ry) * .12); m.updateMatrix(); m.matrix.premultiply(new T.Matrix4().copy(hd.matrixWorld).invert()); m.matrix.decompose(m.position, m.quaternion, m.scale); hd.add(m); }
  function foe(n, dt) {
    const p = G.player, blind = n.kind === 'cop' && W.lostT > 2 && !n.leave, q = blind ? W.last : p.pos, dx = q.x - n.pos.x, dz = q.z - n.pos.z, d = Math.hypot(dx, dz); if (n.hurtT > 0) n.hurtT -= dt;
    if (n.kind === 'target') { if (n.tick) n.tick(n, dt); n.fig.root.position.copy(n.pos); return; }
    if (n.leave) { n.ry = Math.atan2(-dx, -dz); step(n, 3.2, dt); if (d > 55 || (n.lt = (n.lt || 0) + dt) > 14) remove(n); return; }
    if (n.kind === 'gang' && !n.alert) { if (d < (n.see || 26) && Math.abs(p.y - n.pos.y) < 12 || n.hp < (n.hp0 || n.hp)) n.alert = true; n.hp0 = n.hp0 || n.hp; if (n.fig.curName !== 'idle') n.fig.play('idle'); n.fig.root.position.copy(n.pos); n.fig.root.rotation.y = n.ry; return; }
    n.losT = (n.losT || 0) - dt; if (n.losT <= 0) { n.losT = .35; n.los = sight(n.pos.x, n.pos.z, 1.4); } if (n.los && n.kind === 'cop') W.seen = true;
    const reden = n.kind === 'cop' && !RW.Umgang.gewalt(), arrest = reden, want = arrest ? W.flucht || G.drive ? 1.1 : 2.1 : n.near || 9; if (n.kind === 'cop') { if (reden && n.gun) { n.gun0 = n.gun; n.gun.visible = false; if (n.gun.parent) n.gun.parent.remove(n.gun); n.gun = null; } else if (!reden && n.gun0) { n.gun = n.gun0; n.gun0 = null; hold(n); n.fireT = rnd(1.6, 2.6); C.bubble(n, 'Waffe weg! Letzte Warnung!', 2); } if (reden && !P.dead && !blind) { if (d < 17) RW.Umgang.rufen(n); if (d < 3 && p.y < 1.4 && (G.drive ? Math.abs(G.drive.v) < 1.6 : true) && !W.flucht) RW.Umgang.anhalten(n); } } n.ry += ang(Math.atan2(dx, dz) - n.ry) * Math.min(1, dt * 8);
    if (P.dead) { if (n.fig.curName !== 'idle') n.fig.play('idle'); n.fig.root.position.copy(n.pos); n.fig.root.rotation.y = n.ry; return; }
    if (blind && d < 4) { if (n.fig.curName !== 'idle') n.fig.play('idle'); n.fig.root.position.copy(n.pos); }   // sucht am letzten bekannten Ort
    else if (d > want || !n.los) {
      let r0 = n.ry; if (n.det > 0) { n.det -= dt; n.ry = n.detR; } const ox = n.pos.x, oz = n.pos.z; step(n, n.speed || (arrest ? 5.2 : 4.6), dt); if (Math.hypot(n.pos.x - ox, n.pos.z - oz) < 1.5 * dt && !(n.det > 0)) { n.det = rnd(.7, 1.6); n.detR = r0 + (Math.random() < .5 ? 1.5 : -1.5); } if (n.det > 0) n.ry = n.detR; else n.ry = r0;
      if (d > 95 && n.kind === 'cop' && !blind) return remove(n);   // abgehängt
    } else { if (n.fig.curName !== 'idle') n.fig.play('idle'); n.fig.root.position.copy(n.pos); n.fig.root.rotation.y = n.ry; }
    if (n.kind === 'cop' && !blind && d < 1.9 && p.y < 1.2) { if (!G.drive || Math.abs(G.drive.v) < 1.5) { if (!RW.Umgang.redet && (W.flucht || !reden)) P.bust += dt * (G.drive ? .7 : 1); P.bustOn = .3; if (P.bust > 1.7) return busted(); } }
    if (!arrest && n.los && d < 30) { n.fireT -= dt; if (n.fireT <= 0) { n.fireT = n.rate * rnd(.7, 1.4); shootAt(n, d); } }
  }
  function step(n, sp, dt) { n.pos.x += Math.sin(n.ry) * sp * dt; n.pos.z += Math.cos(n.ry) * sp * dt; C.collide(G.area, n.pos, .35); if (n.fig.curName !== 'run') n.fig.play('run'); n.fig.root.position.copy(n.pos); n.fig.root.rotation.y = n.ry; }
  function shootAt(n, d) { const p = G.player, a = new T.Vector3(n.pos.x + Math.sin(n.ry) * .6, (n.pos.y || 0) + 1.35, n.pos.z + Math.cos(n.ry) * .6), acc = Math.max(.16, .72 - d * .016 - Math.min(.35, p.speed0 * .035)), ok = Math.random() < acc, b = new T.Vector3(p.pos.x + (ok ? 0 : rnd(-1.4, 1.4)), p.y + 1.2 + (ok ? 0 : rnd(-.4, .8)), p.pos.z + (ok ? 0 : rnd(-1.4, 1.4))); tracer(a, b, n.kind === 'gang' ? '#c08aff' : '#ffe2a0'); noise(.12, 1800, .16 * Math.max(.2, 1 - d / 40)); if (ok) { if (G.drive) { carDmg(G.drive, n.dmg * .8); if (Math.random() < .35) hurt(n.dmg * .5); } else hurt(n.dmg); } }

  // ---------------------------------------------------------------- Polizeiautos und Hubschrauber
  function copCar() {
    const s = spot(45, 95); if (!s) return; const m = E.carClone('sedan', '#dfe6f2'); m.traverse(q => { if (q.isMesh && /body/i.test(q.material.name || '')) q.material.map = null; }); const bar = new T.Group(), b1 = new T.Mesh(new T.BoxGeometry(.5, .13, .22), new T.MeshBasicMaterial({ color: '#ff2030', toneMapped: false })), b2 = new T.Mesh(new T.BoxGeometry(.5, .13, .22), new T.MeshBasicMaterial({ color: '#2a6bff', toneMapped: false })); b1.position.x = -.3; b2.position.x = .3; bar.add(b1, b2);
    const bx = new T.Box3().setFromObject(m); const g = new T.Group(); g.add(m); bar.position.y = bx.max.y + .05; g.add(bar); const str = new T.Mesh(new T.BoxGeometry(bx.max.x - bx.min.x + .03, .16, (bx.max.z - bx.min.z) * .62), new T.MeshStandardMaterial({ color: '#04145a', roughness: .5 })); str.position.y = bx.max.y * .47; g.add(str);
    g.position.set(s.x, 0, s.z); G.area.group.add(g); W.cars.push({ m: g, pos: g.position, ry: rnd(0, 6), v: 0, b1, b2, crew: 2, hp: 90, t: 0 });
  }
  function copCarTick(c, dt) {
    const blind = W.lostT > 2 && c.leave == null, p = blind ? W.last : G.player.pos, dx = p.x - c.pos.x, dz = p.z - c.pos.z, d = Math.hypot(dx, dz); c.t += dt; const fl = Math.floor(G.t * 6) % 2; c.b1.material.color.setScalar(0).r = fl ? 4 : .3; c.b2.material.color.setScalar(0).b = fl ? .4 : 5;
    if (c.leave != null) { c.leave -= dt; if (c.leave <= 0 || d > 90) { c.m.parent.remove(c.m); W.cars.splice(W.cars.indexOf(c), 1); return; } }
    let want = Math.atan2(dx, dz) + (c.leave != null ? Math.PI : 0); if (c.det > 0) { c.det -= dt; want = c.detR; } const ram = G.drive && RW.Umgang.gewalt(); const target = c.tot || c.crew <= 0 ? 0 : c.leave != null ? 14 : c.det > 0 ? (c.det > .9 ? -7 : 9) : d > (ram ? 3 : 11) ? Math.min(23, 9 + d * .3) : 0;
    c.v += (target - c.v) * Math.min(1, dt * 1.8); const dr = ang(want - c.ry); c.ry += Math.max(-1, Math.min(1, dr)) * 2.3 * dt * Math.min(1, Math.abs(c.v) / 5) * Math.sign(c.v || 1); const ox = c.pos.x, oz = c.pos.z; c.pos.x += Math.sin(c.ry) * c.v * dt; c.pos.z += Math.cos(c.ry) * c.v * dt; const bx = c.pos.x, bz = c.pos.z; C.collide(G.area, c.pos, 1.3); if (Math.hypot(bx - c.pos.x, bz - c.pos.z) > .02) { c.v *= .5; if (!(c.det > 0)) { c.det = 1.7; c.detR = c.ry + (Math.random() < .5 ? 1.2 : -1.2); } }
    c.m.rotation.y = c.ry; if (d < 60 && sight(c.pos.x, c.pos.z, 1.5)) W.seen = true;
    if (d < 3.6 && !blind && G.player.y < 1.5) { const v = Math.abs(c.v); if (G.drive) { if (v > 5 && !(c.hitT > G.t)) { c.hitT = G.t + 1; carDmg(G.drive, v * .8); if (!G.drive.rad && !G.drive.panzer && !G.drive.fly) { const q = G.drive.ry, ex = c.pos.x - G.drive.pos.x, ez = c.pos.z - G.drive.pos.z; RW.Wucht.beule(G.drive, ex * Math.cos(q) - ez * Math.sin(q), ex * Math.sin(q) + ez * Math.cos(q), Math.min(1, v / 18)); } G.drive.v *= .6; noise(.3, 500, .4); } c.v *= .3; } else if (v > 6 && d < 2.4 && !(c.hitT > G.t)) { c.hitT = G.t + 1.2; hurt(v * 1.6); G.player.vy = 4; } }
    if (c.crew > 0 && d < 16 && Math.abs(c.v) < 5 && (!G.drive || Math.abs(G.drive.v) < 4) && c.leave == null && G.player.y < 3) { for (let i = 0; i < c.crew; i++) spawnFoe('cop', c.pos.x + (i ? 1.7 : -1.7), c.pos.z + rnd(-.5, .5), copStats()); c.crew = 0; }
    if (c.crew === 0 && c.leave == null && (d > 70 || c.t > 60)) c.leave = 6;
  }
  const copStats = () => W.stars >= 5 ? { hp: 130, dmg: 10, rate: .28, wp: 'smg', armor: true, near: 11 } : W.stars >= 4 ? { hp: 100, dmg: 8, rate: .5, wp: 'smg' } : { hp: 60, dmg: 6, rate: 1 };
  function heli() { const g = new T.Group(), m = new T.MeshStandardMaterial({ color: '#16203a', metalness: .6, roughness: .35 }); const b = new T.Mesh(new T.SphereGeometry(1, 18, 12), m); b.scale.set(1.1, 1.15, 2); const t = new T.Mesh(new T.CylinderGeometry(.16, .4, 4, 10), m); t.rotation.x = Math.PI / 2; t.position.set(0, .3, -3.4); const f = new T.Mesh(new T.BoxGeometry(.1, 1.3, .7), m); f.position.set(0, .8, -5.2); const rt = new T.Mesh(new T.BoxGeometry(10, .05, .3), new T.MeshStandardMaterial({ color: '#0a0a10', transparent: true, opacity: .7 })); rt.position.y = 1.35; const gl = new T.Mesh(new T.SphereGeometry(.85, 16, 10), new T.MeshStandardMaterial({ color: '#0b1a30', metalness: .9, roughness: .05 })); gl.position.set(0, .15, 1.15); g.add(b, t, f, rt, gl); const beam = new T.Mesh(new T.ConeGeometry(4, 24, 24, 1, true), new T.MeshBasicMaterial({ color: new T.Color(1.4, 1.5, 1.8), transparent: true, opacity: .09, depthWrite: false, side: T.DoubleSide, toneMapped: false })); beam.geometry.translate(0, -12, 0); g.add(beam); const p = G.player.pos; g.position.set(p.x + 70, 30, p.z + 70); G.areas.city.group.add(g); W.heli = { g, rt, a: 0, fireT: 2 }; }
  function heliTick(dt) { const h = W.heli; if (!h) return; h.rt.rotation.y += dt * 28; h.a += dt * .35; const p = G.player.pos, r = h.leave ? 160 : 15, tx = p.x + Math.cos(h.a) * r, tz = p.z + Math.sin(h.a) * r, ty = Math.max(24, G.player.y + 14), q = h.g.position, k = Math.min(1, dt * .8); q.x += (tx - q.x) * k; q.z += (tz - q.z) * k; q.y += (ty - q.y) * k; h.g.rotation.y = Math.atan2(p.x - q.x, p.z - q.z); if (h.leave) { h.leave += dt; if (h.leave > 7) { h.g.parent.remove(h.g); W.heli = null; } return; } W.seen = true; h.fireT -= dt; if (h.fireT <= 0 && !P.dead) { h.fireT = W.stars >= 5 ? .5 : 1; const ok = Math.random() < .3; tracer(q.clone(), new T.Vector3(p.x + (ok ? 0 : rnd(-2, 2)), G.player.y + 1, p.z + (ok ? 0 : rnd(-2, 2))), '#ffe2a0'); noise(.1, 1400, .12); if (ok) { if (G.drive) carDmg(G.drive, 7); else hurt(6); } } }
  function wantedTick(dt) {
    if (W.cars.length) for (const c of W.cars.slice()) copCarTick(c, dt); heliTick(dt);
    if (P.bustOn > 0) P.bustOn -= dt; else P.bust = Math.max(0, P.bust - dt * 2);
    if (!W.stars || P.dead) return;
    W.spawnT -= dt; const L = cops(), max = [0, 2, 4, 6, 8, 10][W.stars], maxCar = [0, 1, 2, 3, 3, 4][W.stars];
    if (W.callT > 0) W.callT -= dt; if (W.spawnT <= 0 && (W.callT > 0 || W.lostT < 2)) { W.spawnT = [9, 7, 5, 4, 3, 2.4][W.stars]; if (W.cars.filter(c => c.crew > 0 && c.leave == null).length < maxCar && W.cars.length < 5 && E.carModels) copCar(); if (L.length + making < max && (W.stars > 1 || !L.length)) { const s = spot(26, 48); if (s) spawnFoe('cop', s.x, s.z, copStats()); } if (W.stars >= 4 && !W.heli) heli(); }
    if (W.seen) { W.lostT = 0; W.seen = false; W.last = { x: G.player.pos.x, z: G.player.pos.z }; } else if (W.callT <= 0) W.lostT += dt;
    if (W.lostT > 7 + W.stars * 4) { clearWanted(); C.toast('😮‍💨 Entkommen – die Polizei hat deine Spur verloren.', 3500); if (RW.Szene) RW.Szene.award('phantom'); stat('escape'); }
    const sp = RW.Future.CITY.spray, p = G.player.pos; if (G.drive && Math.hypot(p.x - sp.x, p.z - sp.z) < 3.2 && G.player.y < 1.5 && !P.sprayT) { if (S.sparks < 20) { C.toast('🎨 Umlackieren kostet 20 ✨'); P.sprayT = 6; } else { P.sprayT = 6; S.sparks -= 20; C.hud(); const c = G.drive; c.hp = 100; c.burn = 0; c.m.traverse(o => { if (o.isMesh && o.material && /body|paint|car/i.test(o.material.name || '')) { o.material = o.material.clone(); o.material.color.setHSL(Math.random(), .7, .5); } }); clearWanted(); burst(p.x, 1, p.z, 50, '#2fd3a0', 4, { glow: 1.5, size: .4 }); C.toast('🎨 Neue Farbe, neues Kennzeichen – niemand sucht dich mehr (−20 ✨)', 4000); C.save(); } }
  }

  // ---------------------------------------------------------------- Spieler: Treffer, Verhaftung, Klinik
  function hurt(d) { if (P.dead || !on() || G.panel) return; if (P.armor > 0) { const k = Math.min(P.armor, d * .7); P.armor -= k; d -= k; } P.hp -= d; P.hurtT = 9; const h = $('actHurt'); h.classList.remove('on'); void h.offsetWidth; h.classList.add('on'); if (gore() && !G.drive) blood(G.player.pos.x, G.player.y + 1.2, G.player.pos.z, 8, 0, 0); if (P.hp <= 0) wasted(); hud(); }
  function end(cls, big, small, at, after) {
    P.dead = true; fireHeld = false; P.bust = 0; if (RW.Story) RW.Story.fail(cls); const el = $('actEnd'); el.className = cls; el.innerHTML = '<b>' + big + '</b><small>' + small + '</small>'; el.hidden = false; zap(cls === 'bust' ? 500 : 200, 60, 1.2, .2); stat(cls);
    if (G.drive) G.carOut(true); RW.Future.hush(); const p = G.player; p.downT = 0;
    setTimeout(() => { $('fade').classList.add('on'); }, 2600);
    setTimeout(() => { after(); clearWanted(); G.areas.city.npcs.filter(n => n.kind === 'cop').forEach(remove); W.cars.forEach(c => c.m.parent && c.m.parent.remove(c.m)); W.cars = []; P.dead = false; P.hp = 100; P.drawn = 'fist'; showGun(); p.fig.root.rotation.set(0, at.ry, 0); p.y = 0; p.vy = 0; p.pos.set(at.x, 0, at.z); p.ry = at.ry; G.cam.yaw = at.ry + Math.PI; el.hidden = true; $('fade').classList.remove('on'); C.save(); C.hud(); C.renderCmd(); hud(true); if (RW.Story) RW.Story.after(); }, 3400);
  }
  function wasted() { P.hp = 0; const p = G.player; puddle(p.pos.x, p.pos.z, 2); const fee = Math.min(60, Math.round(S.sparks * .05)); end('wasted', 'ERLEDIGT', 'Die Klinik flickt dich zusammen' + (fee ? ' · Behandlung −' + fee + ' ✨' : ''), RW.Future.CITY.clinic, () => { S.sparks -= fee; }); }
  function busted() { if (RW.Knast.haftbar()) { const kf = 30 + W.stars * 10; return end('bust', 'VERHAFTET', 'Drei Sterne: ab in die JVA Stillwasser · Waffen beschlagnahmt', RW.Knast.ZELLE, () => { S.arms = { own: ['fist'], ammo: {} }; RW.Knast.sitzt(kf); }); } const fee = Math.min(120, Math.round(S.sparks * .1) + W.stars * 3), f = Math.min(S.sparks, fee), had = inv().own.length > 1; end('bust', 'VERHAFTET', (had ? 'Waffen beschlagnahmt · ' : '') + 'Kaution −' + f + ' ✨', RW.Future.CITY.police, () => { S.sparks -= f; S.arms = { own: ['fist'], ammo: {} }; }); }

  // ---------------------------------------------------------------- Waffe in der Hand
  function nahMesh(id) { const g = new T.Group(); g.userData.nah = 1; if (id === 'bat') { const m = new T.MeshStandardMaterial({ color: new T.Color('#b07a42').convertSRGBToLinear(), roughness: .5 }), p = [[.017, 0], [.019, .02], [.014, .05], [.016, .3], [.03, .55], [.034, .74], [.028, .82], [0, .835]].map(q => new T.Vector2(q[0], q[1])); const b = new T.Mesh(new T.LatheGeometry(p, 16), m); b.rotation.x = Math.PI / 2; b.position.z = -.12; const gr = new T.Mesh(new T.CylinderGeometry(.0185, .0185, .2, 12), new T.MeshStandardMaterial({ color: '#16161a', roughness: .9 })); gr.rotation.x = Math.PI / 2; gr.position.z = 0; g.add(b, gr); } else { const s = new T.Shape(); s.moveTo(0, -.012); s.quadraticCurveTo(.4, .02, .8, .06); s.lineTo(.74, .012); s.quadraticCurveTo(.4, -.022, 0, -.03); const ge = new T.ExtrudeGeometry(s, { depth: .004, bevelEnabled: false, curveSegments: 10 }); ge.rotateY(-Math.PI / 2); const k = new T.Mesh(ge, new T.MeshStandardMaterial({ color: '#dfe8f2', metalness: 1, roughness: .12, emissive: new T.Color(0, .9, 1), emissiveIntensity: .9 })); k.position.set(.002, .02, .12); const gr = new T.Mesh(new T.CylinderGeometry(.016, .017, .26, 12), new T.MeshStandardMaterial({ color: '#1a1220', roughness: .8 })); gr.rotation.x = Math.PI / 2; const ts = new T.Mesh(new T.CylinderGeometry(.042, .042, .01, 18), new T.MeshStandardMaterial({ color: '#d8b23a', metalness: .9, roughness: .3 })); ts.rotation.x = Math.PI / 2; ts.position.z = .125; g.add(k, gr, ts); } g.traverse(o => { if (o.isMesh) o.castShadow = E.q > 0; }); return g; }
  /** besondere Schusswaffen: Rohr, Trommel, Zielfernrohr, Lautsprecher, Granate */
  function extra(id, g, m, L) { const add = (ge, x, y, z, rx, mt) => { const o = new T.Mesh(ge, mt || m); o.position.set(x, y, z); if (rx) o.rotation.x = rx; g.add(o); return o; }, cy = (r, l) => new T.CylinderGeometry(r, r, l, 14), Q = Math.PI / 2, holz = new T.MeshStandardMaterial({ color: new T.Color('#6b4023').convertSRGBToLinear(), roughness: .55 }), hell = c => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(2), toneMapped: false }); if (id === 'revolver') { add(cy(.028, .06), 0, -.005, .06, Q); add(cy(.011, L * .8), 0, .015, L * .5, Q); } else if (id === 'rifle') { add(cy(.011, .3), 0, .01, L * .92, Q); const mg = add(new T.BoxGeometry(.03, .2, .07), 0, -.12, L * .3); mg.rotation.x = -.25; add(new T.BoxGeometry(.03, .03, .16), 0, .055, L * .3); } else if (id === 'sniper') { add(cy(.013, .55), 0, .012, L * .95, Q); add(cy(.026, .26), 0, .085, L * .25, Q); add(cy(.024, .004), 0, .085, L * .25 - .131, Q, hell('#5ab8ff')); add(new T.BoxGeometry(.04, .1, .3), 0, -.035, -.12, 0, holz); } else if (id === 'taser') { const y = add(new T.BoxGeometry(.044, .075, .12), 0, 0, .12, 0, new T.MeshStandardMaterial({ color: '#e8c21a', roughness: .5 })); void y; for (const s of [-1, 1]) add(new T.BoxGeometry(.006, .01, .03), s * .012, .01, .2, 0, hell('#7ad8ff')); } else if (id === 'rakete') { for (const c of g.children.slice()) if (c.geometry.type === 'BoxGeometry' && c.position.z !== 0) g.remove(c); add(cy(.062, L), 0, .06, .12, Q); add(new T.CylinderGeometry(.095, .062, .16, 16, 1, true), 0, .06, -.56, -Q); add(new T.ConeGeometry(.055, .2, 14), 0, .06, .82, Q, new T.MeshStandardMaterial({ color: '#c0392b', roughness: .4 })); } else if (id === 'bass') { add(new T.BoxGeometry(.2, .2, .34), 0, .05, .3); for (const y of [.1, 0]) { add(new T.TorusGeometry(.042, .01, 8, 20), 0, y, .475, 0, hell('#ff3df0')); add(cy(.034, .02), 0, y, .472, Q); } } else if (id === 'granate') { while (g.children.length) g.remove(g.children[0]); const k = add(new T.SphereGeometry(.042, 14, 10), 0, 0, .05, 0, new T.MeshStandardMaterial({ color: '#3f5a34', roughness: .7 })); k.scale.y = 1.25; add(cy(.014, .03), 0, .06, .05); } }
  function gunMesh(id) { const w = WEAPONS[id]; if (id === 'zensiert') return RW.Dumm.zensiert(); if (w && w.irre) return irrMesh(w); if (id === 'bat' || id === 'katana') return nahMesh(id); if (!w || w.melee) return null; const g = new T.Group(), m = new T.MeshStandardMaterial({ color: id === 'plasma' ? '#26304a' : '#1b1c20', metalness: .8, roughness: .35 }), L = w.len; const b = new T.Mesh(new T.BoxGeometry(.04, .07, L), m); b.position.z = L * .35; const h = new T.Mesh(new T.BoxGeometry(.036, .13, .05), m); h.position.set(0, -.07, 0); h.rotation.x = .25; g.add(b, h); if (L > .4) { const s = new T.Mesh(new T.BoxGeometry(.036, .09, .18), m); s.position.set(0, -.02, -.12); g.add(s); if (id === 'smg') { const mg = new T.Mesh(new T.BoxGeometry(.03, .18, .05), m); mg.position.set(0, -.1, L * .3); g.add(mg); } } if (id === 'plasma') { const l = new T.Mesh(new T.BoxGeometry(.046, .02, L * .8), new T.MeshBasicMaterial({ color: new T.Color(.6, 2.6, 2), toneMapped: false })); l.position.set(0, .03, L * .35); g.add(l); } extra(id, g, m, L); return g; }
  /** verrückte Waffen: bunt, damit man sie erkennt */
  function irrMesh(w) { const g = new T.Group(), k = { ente: ['#ffc400', '#ff6a00'], schrumpf: ['#dfe6ea', '#7dff5a'], konfetti: ['#ff3d8b', '#ffd45a'], loch: ['#1a1524', '#c86bff'], gel: ['#8fd8ff', '#ff4f9a'] }[w.irre], a = new T.MeshStandardMaterial({ color: k[0], roughness: .35, metalness: .2 }), b = new T.MeshBasicMaterial({ color: new T.Color(k[1]).multiplyScalar(1.6), toneMapped: false }), Q = Math.PI / 2, add = (ge, m, x, y, z, rx) => { const o = new T.Mesh(ge, m); o.position.set(x, y, z); if (rx) o.rotation.x = rx; g.add(o); }, L = w.len; add(new T.CylinderGeometry(.05, .07, L, 18), a, 0, .02, L * .4, Q); add(new T.CylinderGeometry(w.irre === 'schrumpf' ? .02 : .11, .05, .14, 18, 1, w.irre !== 'schrumpf'), a, 0, .02, L * .9, Q); for (let i = 0; i < 3; i++) add(new T.TorusGeometry(.068, .009, 6, 20), b, 0, .02, L * (.2 + i * .2)); add(new T.SphereGeometry(.055, 14, 10), b, 0, .11, L * .12); add(new T.BoxGeometry(.036, .13, .05), a, 0, -.08, 0, .25); return g; }
  const handOf = f => f._hand || (f._hand = f.root.getObjectByName('Bip01_R_Hand') || f.root.getObjectByName('hand_r') || f.root.getObjectByName('Hand_R') || null);
  const armOf = f => f._arm || (f._arm = [f.root.getObjectByName('Bip01_R_UpperArm') || f.root.getObjectByName('upperarm_r'), f.root.getObjectByName('Bip01_R_Forearm') || f.root.getObjectByName('lowerarm_r')]);
  const v1 = new T3(), v2 = new T3();
  function T3() { return root.THREE ? new root.THREE.Vector3() : null; }
  let qa, qb, qc;
  function point(b, c, dir) { if (!b || !c) return; qa = qa || new T.Quaternion(); qb = qb || new T.Quaternion(); qc = qc || new T.Quaternion(); b.getWorldPosition(v1); c.getWorldPosition(v2); v2.sub(v1).normalize(); qa.setFromUnitVectors(v2, dir); b.getWorldQuaternion(qb); qb.premultiply(qa); b.parent.getWorldQuaternion(qc); b.quaternion.copy(qc.invert().multiply(qb)); b.updateMatrixWorld(true); }
  const dirV = new T3();
  /** Arm nach vorn strecken und die Waffe in die Hand legen (nach der Animation) */
  function hold(n) { if (!n.gun) return; const f = n.fig, ar = armOf(f), h = handOf(f); if (!h) return; if (n.gun.userData.nah) { const gq = G.area && G.area.group; f.root.updateMatrixWorld(true); const hit1 = n.emote && n.emote.id === 'hit'; if (!hit1) { dirV.set(Math.sin(n.ry) * .45 - Math.cos(n.ry) * .3, -.82, Math.cos(n.ry) * .45 + Math.sin(n.ry) * .3).normalize(); point(ar[0], ar[1], dirV); dirV.set(Math.sin(n.ry) * .9, .1, Math.cos(n.ry) * .9).normalize(); point(ar[1], h, dirV); } if (n.gun.parent !== gq && gq) gq.add(n.gun); h.getWorldPosition(v1); const sw = hit1 ? Math.max(0, n.emoteT || 0) / .45 : 0; n.gun.position.copy(v1).add(dirV.set(Math.sin(n.ry) * .06, 0, Math.cos(n.ry) * .06)); n.gun.rotation.order = 'YXZ'; n.gun.rotation.set(hit1 ? -.2 - sw * 1.4 : -1.05, n.ry + (hit1 ? (sw - .5) * -2.6 : .25), 0); n.gun.visible = f.root.visible; return; } f.root.updateMatrixWorld(true); const ry = n.ry; dirV.set(Math.sin(ry) * .98, n.aimY != null ? n.aimY : -.06, Math.cos(ry) * .98).normalize(); point(ar[0], ar[1], dirV); point(ar[1], h, dirV); const gp = G.area && G.area.group; if (n.gun.parent !== gp && gp) gp.add(n.gun); h.getWorldPosition(v1); n.gun.position.copy(v1).addScaledVector(dirV, .09); n.gun.position.y += .02; n.gun.rotation.order = 'YXZ'; n.gun.rotation.set(-Math.asin(dirV.y), ry, 0); n.gun.visible = f.root.visible; }
  function showGun() { const p = G.player; if (!p) return; if (p.gun && p.gun.parent) p.gun.parent.remove(p.gun); p.gun = gunMesh(P.drawn); }
  /** nach jeder Spieler-Animation: Waffenhaltung */
  function pose(p) { if (P.dead) { p.downT = Math.min(1, (p.downT || 0) + .05); p.fig.root.rotation.order = 'YXZ'; if ($('actEnd').className === 'wasted') p.fig.root.rotation.x = -Math.PI / 2 * p.downT; if (p.gun) p.gun.visible = false; return; } if (p.gun) { const ok = outside() && !G.drive && !G.act && !p.swimming; p.gun.visible = ok; if (ok) hold(p); } }
  /** Waffenauswahl: alle eigenen Waffen auf einen Blick (Waffenname antippen, Wechselknopf halten oder V) */
  function rad() { const L = ORDER.filter(w => inv().own.includes(w)), a = inv().ammo; if (!on() || G.panel) return; RW.Life.choice('🔫 Waffe wählen', L.length < 2 ? 'Mehr Auswahl gibt es bei Eisen-Ede und Plasma & Co.' : 'Schnellwechsel: X oder der Wechselknopf.', L.map(id => ({ icon: WEAPONS[id].icon, label: WEAPONS[id].name, sub: WEAPONS[id].melee ? 'Nahkampf' : (a[id] || 0) + ' Schuss', primary: id === P.drawn, run: () => { P.drawn = id; showGun(); C.openPanel(null); C.sfx(300); hud(true); C.renderCmd(); } })), { box: 1 }); }
  function pick(d) { const L = ORDER.filter(w => inv().own.includes(w)), i = L.indexOf(P.drawn); P.drawn = L[(i + (d || 1) + L.length) % L.length]; P.hold = false; showGun(); C.sfx(300); hud(true); C.renderCmd(); }

  // ---------------------------------------------------------------- Zielen und schießen
  function target(w) {
    const a = G.area, p = G.player, yaw = G.cam.yaw + Math.PI, y0 = p.y + 1.3; let best = null, bs = 1e9;
    for (const n of a.npcs) { if (!harmable(n) || !n.fig.root.visible) continue; const dx = n.pos.x - p.pos.x, dy = (n.pos.y || 0) + 1.1 - y0, dz = n.pos.z - p.pos.z, d = Math.hypot(dx, dy, dz); if (d > w.range) continue; const an = Math.abs(ang(Math.atan2(dx, dz) - (w.melee ? p.ry : yaw))), foe1 = !isPed(n), lim = w.melee ? 1.3 : foe1 ? (G.drive ? 1.3 : .8) : RW.Unter.slow ? .5 : .2; if (an > lim && !(d < 2.2 && an < 1.2)) continue; const sc = d * (foe1 ? .5 : 1.4) + an * 22; if (sc < bs) { bs = sc; best = n; } }
    return best;
  }
  function fire() {
    const w = WEAPONS[P.drawn], p = G.player; if (!on() || P.dead || P.fireT > 0 || G.panel || G.busy || G.act || p.swimming) return;
    if (!outside()) { if (!P.noT || G.t > P.noT) { P.noT = G.t + 4; C.toast('🕊️ Drinnen gilt Hausrecht: keine Gewalt in Clubs und Gebäuden'); } return; }
    if (G.zone && /^(pride|kiez|garten)$/.test(G.zone.id) && !W.stars && !(RW.Story && RW.Story.quiet())) { if (!P.noT || G.t > P.noT) { P.noT = G.t + 4; C.toast('🕊️ ' + G.zone.name + ' ist Friedenszone – Waffen bleiben stecken'); } return; }
    if (G.drive && w.melee) { RW.Tuning.hupe(G.drive); P.fireT = .5; return; }   // Hupe
    P.fireT = w.rate; const t = target(w);
    if (w.melee) { if (RW.Wucht.nahkampf(p)) { P.fireT = .7; return; } p.fig.play(p.fig.people ? 'push' : 'punch', { once: true, restart: true, fade: .08, speed: 1.6 }); p.emote = { id: 'hit', loop: false }; p.emoteT = .45; noise(.09, 700, .2); if (w.neo) zap(900, 240, .16, .07, 'triangle'); if (t) { p.ry = Math.atan2(t.pos.x - p.pos.x, t.pos.z - p.pos.z); if (w.irre === 'zensiert') { RW.Dumm.schlag(t); crime(4, 1); } else hit(t, w.dmg, Math.sin(p.ry), Math.cos(p.ry), true, w.wucht || 1.2); } return; }
    const am = inv().ammo; if (!(am[P.drawn] > 0)) { P.fireT = .4; C.sfx(140); C.toast('Keine Munition – Nachschub bei Eisen-Ede oder Plasma & Co', 1600); return; }
    am[P.drawn]--; P.shotT = 1.2; const yaw = t ? Math.atan2(t.pos.x - p.pos.x, t.pos.z - p.pos.z) : G.cam.yaw + Math.PI; if (!G.drive) { if (p.speed0 < 1) p.ry = yaw; }
    if (w.irre) { if (!RW.Wucht.feuer(w, p, yaw, t)) zeugen(p); hud(true); return; } if (w.wurf || w.rohr || w.welle) { sonder(w, p, yaw, t); zeugen(p); hud(true); return; }
    const y0 = p.y + 1.35, from = new T.Vector3(p.pos.x + Math.sin(yaw) * .7, y0, p.pos.z + Math.cos(yaw) * .7); let dy = 0; if (t) dy = ((t.pos.y || 0) + 1.15 - y0) / Math.max(1, Math.hypot(t.pos.x - p.pos.x, t.pos.z - p.pos.z)); else if (G.drive && G.drive.air) dy = -Math.tan(Math.max(0, G.cam.pitch - .2)) * .6;
    for (let k = 0; k < (w.pellets || 1); k++) shot(from, yaw + (w.pellets ? rnd(-.09, .09) : rnd(-.012, .012)), dy + (w.pellets ? rnd(-.04, .04) : 0), w);
    if (P.drawn === 'plasma') zap(1400, 180, .22, .16); else noise(.16 * w.snd, 2600, .34 * w.snd); burst(from.x, y0, from.z, 5, P.drawn === 'plasma' ? '#6ff0d0' : '#ffd080', 1.4, { glow: 3, size: .3, life: .08, grav: 0 });
    G.cam.pitch = Math.max(-.12, G.cam.pitch - .006 * w.snd);
    zeugen(p); hud(true);
  }
  /** Granate, Rakete, Schallwelle */
  const PR = []; function sonder(w, p, yaw, t) {
    const x = p.pos.x + Math.sin(yaw) * .8, z = p.pos.z + Math.cos(yaw) * .8, y = p.y + 1.45; if (w.welle) { zap(140, 38, .5, .3, 'sine'); noise(.4, 260, .35); G.shake = .12; const r = new T.Mesh(new T.RingGeometry(.7, 1, 40), new T.MeshBasicMaterial({ color: new T.Color(2.6, .6, 2.4), transparent: true, opacity: .7, side: T.DoubleSide, depthWrite: false, toneMapped: false })); r.position.set(x, y - .3, z); r.rotation.y = yaw; G.area.group.add(r); PR.push({ m: r, welle: 1, t: 0, vx: Math.sin(yaw) * 26, vz: Math.cos(yaw) * 26 }); for (const n of G.area.npcs) { if (!harmable(n) || n.kind === 'target') continue; const dx = n.pos.x - p.pos.x, dz = n.pos.z - p.pos.z, d = Math.hypot(dx, dz); if (d < w.range && Math.abs(ang(Math.atan2(dx, dz) - yaw)) < .55) { n.stun = 3.5; n.pos.x += dx / (d || 1) * (3.4 - d * .15); n.pos.z += dz / (d || 1) * (3.4 - d * .15); C.collide(G.area, n.pos, .35); C.bubble(n, ['WUMMS!', 'Mein Trommelfell!', 'Was für ein Drop!'][Math.random() * 3 | 0], 2); hit(n, w.dmg, dx / (d || 1), dz / (d || 1), true, 1.5); } } return; }
    const m = gunMesh(w.wurf ? 'granate' : 'pistol'); if (w.rohr) { while (m.children.length) m.remove(m.children[0]); const c = new T.Mesh(new T.CylinderGeometry(.05, .05, .4, 12), new T.MeshStandardMaterial({ color: '#c0392b', roughness: .4 })); c.rotation.x = Math.PI / 2; m.add(c); } m.position.set(x, y, z); m.rotation.y = yaw; G.area.group.add(m); const v = w.wurf ? 11 : 34; let vy = w.wurf ? 5.2 : 0; if (t) { const d = Math.hypot(t.pos.x - x, t.pos.z - z); vy = w.wurf ? 5.4 : ((t.pos.y || 0) + .9 - y) / Math.max(.2, d / v); } const sp = w.wurf && t ? Math.min(15, Math.hypot(t.pos.x - x, t.pos.z - z) / 1.15) : v; PR.push({ m, t: 0, vx: Math.sin(yaw) * sp, vz: Math.cos(yaw) * sp, vy, wurf: w.wurf }); if (w.rohr) { noise(.6, 1500, .5); burst(p.pos.x - Math.sin(yaw) * .8, y, p.pos.z - Math.cos(yaw) * .8, 16, '#c8c4b8', 2.4, { size: .5, life: .8, grav: -.6 }); } else noise(.08, 900, .15); p.fig.play(p.fig.people ? 'push' : 'punch', { once: true, restart: true, fade: .08, speed: 1.4 });
  }
  function prTick(dt) { for (let i = PR.length - 1; i >= 0; i--) { const q = PR[i], o = q.m; q.t += dt; o.position.x += q.vx * dt; o.position.z += q.vz * dt; if (q.welle) { o.scale.setScalar(1 + q.t * 9); o.material.opacity = Math.max(0, .7 - q.t * 1.5); if (q.t > .5) { o.parent.remove(o); o.geometry.dispose(); o.material.dispose(); PR.splice(i, 1); } continue; } if (q.wurf) { q.vy -= 11 * dt; o.rotation.x += dt * 8; } o.position.y += (q.vy || 0) * dt; let bumm = q.wurf ? q.t > 2.1 : q.t > 2.2 || o.position.y < .1; const wand = G.area.colliders.some(c => c.y0 == null && o.position.x > c.x0 && o.position.x < c.x1 && o.position.z > c.z0 && o.position.z < c.z1 && o.position.y < (c.h || 6)); if (q.wurf) { if (o.position.y < .06) { o.position.y = .06; q.vy = Math.abs(q.vy) * .35; q.vx *= .55; q.vz *= .55; } if (wand) { o.position.x -= q.vx * dt * 1.5; o.position.z -= q.vz * dt * 1.5; q.vx *= -.3; q.vz *= -.3; } } else { if (Math.random() < .8) burst(o.position.x, o.position.y, o.position.z, 2, '#ffb060', .6, { glow: 1.8, size: .3, life: .4, grav: -1 }); if (wand || G.area.npcs.some(n => harmable(n) && Math.hypot(n.pos.x - o.position.x, n.pos.z - o.position.z) < 1 && Math.abs((n.pos.y || 0) + 1 - o.position.y) < 1.4) || G.area.cars.concat(W.cars).some(c => c !== G.drive && Math.hypot(c.pos.x - o.position.x, c.pos.z - o.position.z) < 1.7 && o.position.y < 2)) bumm = true; } if (bumm) { const P3 = o.position; o.parent.remove(o); PR.splice(i, 1); boom(P3.x, Math.max(.1, P3.y - .4), P3.z, q.wurf ? 6.5 : 8, true); crime(10, 2); for (const c of W.cars.slice()) if (Math.hypot(c.pos.x - P3.x, c.pos.z - P3.z) < 6) { c.hp -= 100; if (c.hp <= 0) { W.cars.splice(W.cars.indexOf(c), 1); c.m.parent.remove(c.m); burst(c.pos.x, 1, c.pos.z, 50, '#ff8a2a', 8, { glow: 2.2, size: .8 }); } } } } }
  function zeugen(p) {
    if (W.stars && G.area.npcs.some(n => n.kind === 'cop' && !n.down && !n.leave && Math.hypot(n.pos.x - p.pos.x, n.pos.z - p.pos.z) < 32)) { W.gewalt = 1; crime(4, 3); }
    if (!RW.Story || !RW.Story.quiet()) { let wit = 0; for (const n of G.area.npcs) if (isPed(n) && !n.down && Math.hypot(n.pos.x - p.pos.x, n.pos.z - p.pos.z) < 24) wit++; if (wit) { crime(2, 1); scareAll(p.pos.x, p.pos.z); } }
  }
  function shot(o, yaw, dy, w) {
    const dx = Math.sin(yaw), dz = Math.cos(yaw), L = Math.hypot(1, dy); let best = w.range / L, what = null; const a = G.area;
    for (const c of a.colliders) { if (c.x1 - c.x0 < 1 && c.z1 - c.z0 < 1) continue; const f = segRect(o.x, o.z, o.x + dx * best, o.z + dz * best, c); if (f <= 1 && f > 0) { const s = f * best, y = o.y + dy * s; if (y < (c.h || 6)) { best = s; what = 'wall'; } } }
    const test = (x, y, z, r, h, v) => { const s = (x - o.x) * dx + (z - o.z) * dz; if (s < .1 || s > best) return; const px = o.x + dx * s - x, pz = o.z + dz * s - z; if (Math.hypot(px, pz) > r) return; const yy = o.y + dy * s; if (yy < y - .4 || yy > y + h) return; best = s; what = v; };
    for (const n of a.npcs) if (harmable(n)) test(n.pos.x, n.pos.y || 0, n.pos.z, n.rad || .5, n.tall || 2.1, n);
    for (const c of a.cars) if (c !== G.drive) test(c.pos.x, c.pos.y, c.pos.z, 1.5, 1.7, { car: c }); for (const c of W.cars) test(c.pos.x, 0, c.pos.z, 1.5, 1.7, { cop: c }); for (const c of a.traffic || []) test(c.m.position.x, 0, c.m.position.z, 1.5, 1.6, { tr: c });
    if (RW.Randale && a.id === 'city') RW.Randale.ziele(test); if (W.heli && !W.heli.leave) { const h = W.heli.g.position; test(h.x, h.y - 1, h.z, 2, 3, { heli: 1 }); }
    const e = new T.Vector3(o.x + dx * best, o.y + dy * best, o.z + dz * best); tracer(o, e, w.neo ? '#5affd8' : '#ffe2a0');
    if (!what) return; if (what === 'wall') { burst(e.x, e.y, e.z, 5, '#c9c4b8', 1.4, { size: .08, life: .35 }); return; }
    if (what.fig) { if (w.stun && what.kind !== 'target') { what.stun = w.stun; what.flee = 0; burst(e.x, e.y, e.z, 12, '#7ad8ff', 2, { glow: 3, size: .1, life: .5 }); } hit(what, w.dmg, dx, dz, true, w.pellets ? 4 : 2); } else { burst(e.x, e.y, e.z, 7, '#ffcf7a', 2.4, { glow: 2.4, size: .09, life: .25 }); if (what.car) carDmg(what.car, w.dmg * .7, true); else if (what.cop) { what.cop.hp -= w.dmg; crime(8, 2); if (what.cop.hp <= 0) { const c = what.cop; W.cars.splice(W.cars.indexOf(c), 1); c.m.parent.remove(c.m); boom(c.pos.x, .4, c.pos.z, 7, true); } } else if (what.fass || what.hyd) RW.Randale.treffer(what); else if (what.tr) { crime(3, 1); what.tr.cur = 0; } }
  }

  // ---------------------------------------------------------------- Autos: überfahren, Schaden, Explosion, klauen
  /** Fußgänger vor dem Auto: im Action-Modus Treffer, sonst (und bei geschützten Figuren) wie bisher bremsen */
  function carHits(car, ox, oz) {
    const v = Math.abs(car.v), sx = Math.sin(car.ry), cz = Math.cos(car.ry);
    for (const n of G.area.npcs) {
      if (n.down) continue; const dx = n.pos.x - car.pos.x, dz = n.pos.z - car.pos.z; if (Math.abs(dx) > 3 || Math.abs(dz) > 3) continue; const lz = dx * sx + dz * cz, lx = dx * cz - dz * sx; if (Math.abs(lx) > 1.25 || Math.abs(lz) > 2.45 || (n.pos.y || 0) > 2) continue;
      if (on() && harmable(n) && n.kind !== 'target') { if (v > 4.5) { const s = Math.sign(car.v), side = lx * .5; noise(.22, 300, .5); hit(n, v * 9, sx * s + cz * side * .4, cz * s - sx * side * .4, true, Math.min(11, v * .75)); car.v *= .88; if (gore()) smear(car); } else { n.pos.x += (lx < 0 ? -1 : 1) * cz * .12; n.pos.z -= (lx < 0 ? -1 : 1) * sx * .12; if (isPed(n)) scare(n, car.pos.x, car.pos.z); } continue; }
      if (n.kind === 'target') continue; car.pos.x = ox; car.pos.z = oz; car.v *= .2; if (!n.honkT || G.t > n.honkT) { n.honkT = G.t + 4; C.bubble(n, 'Hey, pass auf! 😱', 2.5); C.sfx(400); } break;
    }
    if (on() && v > 7 && !car.air) for (const n of G.area.npcs) if (isPed(n) && !n.flee && !n.down) { const dx = n.pos.x - car.pos.x, dz = n.pos.z - car.pos.z, f = (dx * sx + dz * cz) * Math.sign(car.v), s = Math.abs(dx * cz - dz * sx); if (f > 2 && f < 11 && s < 2 && Math.random() < .06) scare(n, car.pos.x, car.pos.z); }
  }
  function smear(car) { if (!splatT) tex(); if (car.smears > 5) return; car.smears = (car.smears || 0) + 1; const m = new T.Mesh(new T.PlaneGeometry(.7, .5), new T.MeshStandardMaterial({ map: splatT, transparent: true, depthWrite: false, roughness: .2, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4 })); m.position.set(rnd(-.6, .6), rnd(.55, .75), car.v > 0 ? 2.2 : -2.2); m.rotation.y = car.v > 0 ? 0 : Math.PI; m.userData.smear = true; car.m.add(m); }
  function crash(car, v) { noise(.3, 600, .4); if (!car.rad && !car.panzer && !car.fly) RW.Wucht.aufprall(car, car.v || v); if (v > 9) RW.Randale.plus(50, 'Blechschaden'); if (!on()) return; carDmg(car, v * .7); if (v > 18) hurt(v * .35); }
  function carDmg(car, d, mine) { if (!on()) return; car.hp = (car.hp == null ? 100 : car.hp) - d / (1 + .7 * ((car.tu && car.tu.panzer) | 0)); if (mine && car !== G.drive) crime(2, 1); if (car.hp <= 0 && !car.burn) { car.burn = 3.2; if (mine) RW.Randale.plus(120, 'Auto zerlegt'); if (car === G.drive) C.toast('🔥 Raus da, der Wagen brennt!', 2600); } }
  function carsTick(dt) {
    for (const c of G.areas.city.cars) {
      // stehen gelassene Autos kommen an ihren Platz zurück (auf Dächern sofort, sonst nach anderthalb Minuten), sobald man weit weg ist
      if (c === G.drive || c.gone > 0) c.idle = 0; else { c.idle = (c.idle || 0) + dt; if ((c.pos.y > 1.5 && c.idle > 12 || c.idle > 90) && Math.hypot(c.pos.x - c.home.x, c.pos.z - c.home.z) > 6 && Math.hypot(c.pos.x - G.player.pos.x, c.pos.z - G.player.pos.z) > 35) { resetCar(c); c.idle = 0; } }
      if (c.gone > 0) { c.gone -= dt; if (c.gone <= 0) resetCar(c); continue; }
      if (c.hp != null && c.hp < 40 && Math.random() < dt * 7) burst(c.pos.x + Math.sin(c.ry) * 1.6, c.pos.y + 1, c.pos.z + Math.cos(c.ry) * 1.6, 2, c.burn ? '#ff8a2a' : '#4a4a50', .8, { size: .8, life: 1.1, grav: -2, glow: c.burn ? 2 : 0 });
      if (c.burn > 0) { c.burn -= dt; if (c.burn <= 0) { const x = c.pos.x, y = c.pos.y, z = c.pos.z, me = c === G.drive; if (me) { G.carOut(true); } c.m.visible = false; c.gone = 25; c.burn = 0; c.pos.set(0, -50, 0); boom(x, y, z, 7, true); if (me && !P.dead) hurt(70); } }
      if (c !== G.drive && c.fly && c.pos.y > .08) { const fl = RW.Future.floorAt(G.areas.city, c.pos.x, c.pos.z, c.pos.y); c.pos.y = Math.max(fl + .06, c.pos.y - dt * 7); }
    }
    if (P.sprayT > 0) { P.sprayT -= dt; if (P.sprayT < 0) P.sprayT = 0; }
  }
  function resetCar(c) { RW.Wucht.glatt(c); c.hp = 100; c.burn = 0; c.gone = 0; c.v = 0; c.vy = 0; c.m.visible = true; c.pos.set(c.home.x, c.fly ? .06 : 0, c.home.z); c.ry = c.home.ry; c.m.rotation.set(0, c.ry, 0); c.smears = 0; c.m.children.filter(o => o.userData.smear).forEach(o => c.m.remove(o)); }
  /** fahrendes Auto in der Nähe (zum Kapern) */
  function nearTraffic(p) { if (!on() || !outside()) return null; for (const c of G.area.traffic || []) { const d = Math.hypot(c.m.position.x - p.x, c.m.position.z - p.z); if (d < 3) return { c, d }; } return null; }
  async function jack(c) {
    const a = G.area, i = a.traffic.indexOf(c); if (i < 0) return; a.traffic.splice(i, 1); const car = { m: c.m, kind: c.m.userData.kind || 'sedan', color: c.m.userData.farbe || null, pos: c.m.position, ry: c.m.rotation.y, v: 0, home: { x: 37.2, z: -12 + (a.jacked = (a.jacked || 0) + 1) % 3 * 7, ry: Math.PI }, stolen: true }; a.cars.push(car);
    const old = a.cars.filter(x => x.stolen && x !== G.drive && x !== car); if (old.length > 3) { a.group.remove(old[0].m); a.cars.splice(a.cars.indexOf(old[0]), 1); }
    G.carIn(car); crime(8, 1); C.toast('🚗 Auto gekapert – das hat die Polizei gesehen!', 2600); stat('jack');
    setTimeout(() => { if (a.traffic.length < 6 && E.carModels) { const m = E.carClone(['sedan', 'hatchback', 'compact'][Math.random() * 3 | 0], ['#c62828', '#1565c0', '#2e7d32', '#eeeeee'][Math.random() * 4 | 0]); a.group.add(m); a.traffic.push({ m, d: Math.random() * 250, v: 8, cur: 0 }); } }, 45000);
    const s = Math.cos(car.ry), z = -Math.sin(car.ry), drv = a.npcs.find(n => n.driver && !n.down) || await RW.People.make(Math.random() * 13 | 0).then(f => { if (!f) return null; const n = { fig: f, pos: new T.Vector3(), ry: 0, kind: 'walker', name: 'Fahrer', at: 0, to: 0, wait: 0, people: true, talk: 3, driver: true }; a.group.add(f.root); a.npcs.push(n); return n; }); if (!drv) return; drv.pos.set(car.pos.x + s * 2, 0, car.pos.z + z * 2); C.bubble(drv, 'Mein Auto! 😡', 3); scare(drv, car.pos.x, car.pos.z);
  }

  // ---------------------------------------------------------------- Laden
  function shop() {
    if (!on()) return gate(shop); const a = inv(), L = [], buy = (n, f, m) => () => { if (S.sparks < n) return C.toast('Dir fehlen noch ' + (n - S.sparks) + ' ✨'); S.sparks -= n; f(); C.hud(); C.save(); C.sfx(520); C.toast(m); hud(true); shop(); };
    for (const id of ORDER.slice(1)) { const w = WEAPONS[id]; if (w.melee && a.own.includes(id)) continue; if (!a.own.includes(id)) L.push({ icon: w.icon, label: w.name + ' – ' + w.price + ' ✨', sub: w.melee ? 'Nahkampf, braucht keine Munition' : 'mit ' + w.ammo + ' Schuss', run: buy(w.price, () => { a.own.push(id); if (!w.melee) addAmmo(id, w.ammo); P.drawn = id; showGun(); }, w.icon + ' ' + w.name + ' gekauft') }); else L.push({ icon: '📦', label: w.name + ': ' + w.ammo + ' Schuss – ' + w.ap + ' ✨', sub: 'du hast ' + (a.ammo[id] || 0), run: buy(w.ap, () => addAmmo(id, w.ammo), '📦 Munition eingepackt') }); }
    L.push({ icon: '🦺', label: 'Schutzweste – 40 ✨', sub: 'Schutz ' + Math.round(P.armor) + ' von 100', dis: P.armor >= 99, run: buy(40, () => { P.armor = 100; }, '🦺 Weste angelegt') });
    RW.Life.choice('🔫 Ausrüstung', 'Alles nur für die Spielwelt. Du hast ' + S.sparks + ' ✨.', L);
  }

  // ---------------------------------------------------------------- Anzeige: Leben, Sterne, Waffe, Minikarte
  function dom() {
    const d = document.createElement('div'); d.innerHTML = '<div id="actHud" hidden><canvas id="actMap" width="432" height="288" aria-label="Minikarte"></canvas><div id="actStars"></div><div class="ab hp"><i></i></div><div class="ab ar"><i></i></div><button type="button" id="actGun" aria-label="Waffe wechseln"></button></div><div id="actHurt"></div><div id="actEnd" hidden></div><div id="actBtns"><button type="button" id="btnUp" aria-label="Steigen">▲</button><button type="button" id="btnDown" aria-label="Sinken">▼</button><button type="button" id="btnFire" aria-label="Angreifen">👊</button><button type="button" id="btnSwap" aria-label="Waffe wechseln">🔁</button></div><div id="actCross" hidden></div>';
    while (d.firstChild) document.body.appendChild(d.firstChild);
    const h = (id, f0, f1) => { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture && b.setPointerCapture(e.pointerId); f0(); }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(k, f1); };
    h('btnFire', () => { fireHeld = true; fire(); }, () => { fireHeld = false; }); h('btnUp', () => { RW.Future.held.up = true; }, () => { RW.Future.held.up = false; }); h('btnDown', () => { RW.Future.held.down = true; }, () => { RW.Future.held.down = false; });
    { let lt = 0, lang = false; const b = $('btnSwap'); b.addEventListener('pointerdown', () => { lang = false; lt = setTimeout(() => { lang = true; rad(); }, 380); }); b.addEventListener('pointerup', () => clearTimeout(lt)); b.addEventListener('pointercancel', () => clearTimeout(lt)); b.addEventListener('click', () => { if (!lang) pick(1); }); } $('actGun').addEventListener('click', () => rad());
    addEventListener('keydown', e => { if (G.panel || /^(INPUT|TEXTAREA)$/.test(e.target.tagName) || !on() || G.build) return; if (e.code === 'KeyF' && !e.repeat) { fireHeld = true; fire(); } else if (e.code === 'KeyX') pick(e.shiftKey ? -1 : 1); else if (e.code === 'KeyV' && !e.repeat) rad(); }); addEventListener('keyup', e => { if (e.code === 'KeyF') fireHeld = false; }); addEventListener('blur', () => { fireHeld = false; });
    // Maus: rechte Taste schießt (links bleibt Umsehen)
    $('scene').addEventListener('mousedown', e => { if (e.button === 2 && on() && !G.panel) { fireHeld = true; fire(); } }); addEventListener('mouseup', e => { if (e.button === 2) fireHeld = false; });
  }
  function hud(force) {
    const s = outside() && G.started, w = WEAPONS[P.drawn], k = [s, on(), Math.round(P.hp), Math.round(P.armor), W.stars, W.lostT > 1.5 ? Math.floor(G.t * 3) % 2 : 2, P.drawn, inv().ammo[P.drawn], G.drive ? (G.drive.fly ? 2 : 1) : 0].join(); if (k === hudK && !force) return; hudK = k;
    $('actHud').hidden = !s; document.documentElement.classList.toggle('act-on', !!(s && on())); document.documentElement.classList.toggle('fly-on', !!(s && G.drive && G.drive.fly)); if (!s) return;
    $('actHud').classList.toggle('peace', !on()); const f = W.lostT > 1.5 && Math.floor(G.t * 3) % 2; $('actStars').innerHTML = W.stars ? [1, 2, 3, 4, 5].map(i => '<i class="' + (i <= W.stars ? f ? 'dim' : 'on' : '') + '">★</i>').join('') : ''; const b = $('actHud').querySelectorAll('.ab i'); b[0].style.width = Math.max(0, P.hp) + '%'; b[1].style.width = P.armor + '%'; $('actHud').querySelector('.ar').hidden = P.armor < 1; $('actGun').innerHTML = '<b>' + w.icon + '</b><span>' + w.name + (w.melee ? '' : ' · ' + (inv().ammo[P.drawn] || 0)) + '</span>'; RW.UI.fire(w.melee, G.drive);
  }
  /** Grundkarte der ganzen Welt (x −400…400, z −260…340; 2 Bildpunkte je Meter), auch für die große Karte */
  const MX = -400, MZ = -900, MW = 1600, MH = 2480; let mapA = null; function mapBaseDraw() {
    if (mapBase) return mapBase; const a = mapA = G.areas.city; mapBase = document.createElement('canvas'); mapBase.width = MW; mapBase.height = MH; const m = mapBase.getContext('2d'), X = x => (x - MX) * 2, Z = z => (z - MZ) * 2, R = (x0, z0, x1, z1, c) => { m.fillStyle = c; m.fillRect(X(x0), Z(z0), (x1 - x0) * 2, (z1 - z0) * 2); };
    R(-400, -260, 400, 340, '#1b2b2a'); R(150, -260, 400, 340, '#0f4a63'); R(-66, 182, -28, 214, '#0f4a63'); R(88, -52, 150, 52, '#c8a873'); R(137, 52, 150, 139, '#c8a873'); m.fillStyle = '#c8a873'; for (const i of RW.Inseln.isles) { m.beginPath(); m.arc(X(i.x), Z(i.z), 42, 0, 7); m.fill(); } m.beginPath(); m.ellipse(X(312), Z(216), 176, 196, 0, 0, 7); m.fill(); m.fillStyle = '#4f8a4e'; m.beginPath(); m.ellipse(X(314), Z(210), 146, 160, 0, 0, 7); m.fill(); R(64, -148, 149, -74, '#4b7a45'); R(-62, -144, 62, -76, '#3c6b40'); R(-90, -75, 90, 75, '#2a2f3c'); R(-104, -100, -68, 22, '#2a2f3c'); R(-252, -248, -82, -96, '#1f2747'); R(-214, 78, -26, 216, '#3a2850'); R(-24, 126, 148, 212, '#2a2f3c'); R(48, 40, 137, 138, '#2a2f3c'); R(-398, -240, -258, 221, '#2b3036'); R(-385, -230, -370, 110, '#4a5058'); R(-345, -10, -262, 108, '#3a4048'); R(-38, 74, 38, 133, '#1f6f86');
    if (RW.Nord) nordKarte(m, X, Z, R);
    m.fillStyle = '#dfe4f0'; for (const r of [[-90, -39, 90, -29], [-90, 29, 90, 39], [-39, -29, -29, 29], [29, -29, 39, 29], [-24, 139.5, 148, 148.5], [-24, 185.5, 148, 194.5], [55.5, 40, 64.5, 144], [3.5, 144, 12.5, 190], [107.5, 144, 116.5, 190]].concat(a.roads || [])) m.fillRect(X(r[0]) + 3, Z(r[1]) + 3, (r[2] - r[0]) * 2 - 6, (r[3] - r[1]) * 2 - 6); m.strokeStyle = '#ffc23a'; m.lineWidth = 3; m.setLineDash([9, 5]); m.beginPath(); m.moveTo(X(-336), Z(231.6)); m.lineTo(X(150), Z(231.6)); m.stroke(); m.setLineDash([]);
    for (const c of a.colliders) if (!c.water && c.x1 - c.x0 > 3.5 && c.z1 - c.z0 > 3.5) { m.fillStyle = '#4a5268'; m.fillRect(X(c.x0), Z(c.z0), (c.x1 - c.x0) * 2, (c.z1 - c.z0) * 2); m.strokeStyle = 'rgba(255,255,255,.16)'; m.lineWidth = 1; m.strokeRect(X(c.x0), Z(c.z0), (c.x1 - c.x0) * 2, (c.z1 - c.z0) * 2); } return mapBase;
  }
  /** Norden: Höhenbild des Geländes mit Schummerung, Wasser, Panoramaring, Serpentine, Brücke */
  function nordKarte(m, X, Z, R) {
    const N = RW.Nord; R(-400, -900, 400, -262, '#0f4a63'); const st = 4, w = 138, h = 160, im = m.createImageData(w, h), d = im.data; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = -400 + i * st + 2, z = -900 + j * st + 2, y = N.hf(x, z), s = Math.max(-34, Math.min(34, (N.hf(x - 3, z - 3) - y) * -5)), k = (j * w + i) * 4, c = y < .1 && x > 120 ? [200, 168, 115] : y > 60 ? [122, 112, 92] : [44 + y * .8, 84 + y * .45, 52 + y * .4]; d[k] = c[0] + s; d[k + 1] = c[1] + s; d[k + 2] = c[2] + s; d[k + 3] = 255; } const q = document.createElement('canvas'); q.width = w; q.height = h; q.getContext('2d').putImageData(im, 0, 0); m.drawImage(q, X(-400), Z(-900), w * st * 2, h * st * 2);
    R(-92, -505, 150, -262, '#2a2f3c'); R(38, -712, 150, -556, '#43474f'); m.fillStyle = '#1f7f96'; m.beginPath(); m.arc(X(N.LAKE.x), Z(N.LAKE.z), (N.LAKE.r - 2) * 2, 0, 7); m.fill(); m.fillStyle = '#c8a873'; m.beginPath(); m.arc(X(N.KEY.x), Z(N.KEY.z), 118, 0, 7); m.fill(); m.fillStyle = '#4f8a4e'; m.beginPath(); m.arc(X(N.KEY.x), Z(N.KEY.z), 96, 0, 7); m.fill();
    m.strokeStyle = '#dfe4f0'; m.lineCap = m.lineJoin = 'round'; for (const s of N.strassen) { m.lineWidth = s.w * 1.5; m.beginPath(); s.o.forEach((p, i) => i ? m.lineTo(X(p[0]), Z(p[1])) : m.moveTo(X(p[0]), Z(p[1]))); m.stroke(); } m.lineWidth = 14; m.beginPath(); m.moveTo(X(141), Z(N.BR.z)); m.lineTo(X(N.BR.x1 + 14), Z(N.BR.z)); m.stroke(); m.beginPath(); m.ellipse(X(N.KEY.x), Z(N.KEY.z), 68, 60, 0, 0, 7); m.stroke(); m.lineCap = 'butt';
  }
  function mapDraw() {
    const a = G.area, cv = $('actMap'), g = cv.getContext('2d'), Wd = cv.width, Hd = cv.height, K = Wd / 288, sc = (G.drive || G.ride ? .8 : 1.35) * K, p = G.player.pos, cx = Wd / 2, cy = Hd * .6; mapBaseDraw();
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0f1620'; g.fillRect(0, 0, Wd, Hd); g.save(); g.translate(cx, cy); g.rotate(G.cam.yaw); g.scale(sc, sc); g.drawImage(mapBase, -(p.x - MX) * 2, -(p.z - MZ) * 2); if (RW.Karte) RW.Karte.mini(g, MX, MZ, p.x, p.z, sc); g.restore();
    const cs = Math.cos(G.cam.yaw), sn = Math.sin(G.cam.yaw), dot = (x, z, c, r, ic) => { const dx = (x - p.x) * 2 * sc, dz = (z - p.z) * 2 * sc; let u = cx + dx * cs - dz * sn, v = cy + dx * sn + dz * cs; const m = 13 * K; if (u < m || u > Wd - m || v < m || v > Hd - m) { if (!ic) return; const kx = u - cx, ky = v - cy, f = Math.min(kx ? (kx > 0 ? Wd - m - cx : cx - m) / Math.abs(kx) : 9, ky ? (ky > 0 ? Hd - m - cy : cy - m) / Math.abs(ky) : 9); u = cx + kx * f; v = cy + ky * f; } g.fillStyle = c; g.strokeStyle = '#05060c'; g.lineWidth = 2 * K; if (typeof ic === 'string') { g.beginPath(); g.arc(u, v, 10 * K, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#0a0a12'; g.font = '900 ' + 13 * K + 'px Saira, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ic, u, v + K); } else { g.beginPath(); g.arc(u, v, r * K, 0, 7); g.fill(); g.stroke(); } };
    for (const r of RW.Online.list()) if (r.pos) dot(r.pos.x, r.pos.z, '#6cff8a', 5); for (const c of a.cars) if (c !== G.drive && !(c.gone > 0)) dot(c.pos.x, c.pos.z, c.fly ? '#19e3ff' : '#ffffff', 3); for (const [x, z, t] of [[60, 206, 'B'], [-130, 226, 'B'], [-300, 215, 'F'], [129, 87, 'H'], [-205, -9, 'J']]) if (Math.hypot(x - p.x, z - p.z) < 130) dot(x, z, '#ffffff', 0, t); for (const s of RW.Unter._.SP) if (Math.hypot(s.p.x - p.x, s.p.z - p.z) < 110) dot(s.p.x, s.p.z, '#8affc0', 0, 'S'); if (on()) { if (RW.Unter._.hof) dot(RW.Unter._.hof.x, RW.Unter._.hof.z, '#c8a45a', 0, '€'); dot(a.gunSpot[0], a.gunSpot[1], '#ffb03a', 0, 'E'); if (W.stars) dot(RW.Future.CITY.spray.x, RW.Future.CITY.spray.z, '#19e3ff', 0, 'L'); }
    for (const n of a.npcs) if (!n.down && (n.kind === 'cop' || n.kind === 'gang' || n.kind === 'target')) dot(n.pos.x, n.pos.z, n.kind === 'cop' ? '#4a8dff' : '#ff4a5a', 5, n.kind === 'cop' ? null : true); for (const c of W.cars) dot(c.pos.x, c.pos.z, '#4a8dff', 6, true); if (RW.Story) { const m = (RW.Koop.busy && RW.Koop.marker()) || RW.Podcast.marker() || RW.Story.marker() || RW.Knast.marker() || RW.Unter.marker() || RW.Koerper.marker() || RW.Insel.marker() || RW.Star.marker() || RW.Macht.marker() || RW.Strasse.marker() || RW.Leben.marker() || RW.Pride.marker() || RW.Faden.marker(); if (m) dot(m.x, m.z, '#ff3d8b', 8.5, true); }
    if (RW.Karte && RW.Karte.ziel) dot(RW.Karte.ziel.x, RW.Karte.ziel.z, '#ff3d8b', 7, true); if (RW.Rennen && RW.Rennen.marker()) { const q = RW.Rennen.marker(); dot(q.x, q.z, '#ffd45a', 8, true); for (const o of RW.Rennen.an.geg) dot(o.g.position.x, o.g.position.z, '#ff8a3a', 5, true); }
    if (RW.Future.race) { const q = RW.Future.race.list[RW.Future.race.i]; dot(q[0], q[2], '#2fd3a0', 7, true); }
    g.save(); g.translate(cx, cy); g.rotate(G.cam.yaw + Math.PI - (G.drive ? G.drive.ry : G.player.ry)); g.scale(K, K); g.fillStyle = '#fff'; g.strokeStyle = '#05060c'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, -11); g.lineTo(8, 9); g.lineTo(0, 4.5); g.lineTo(-8, 9); g.closePath(); g.stroke(); g.fill(); g.restore(); { const nx = cx + sn * -1 * 1e3 * -1, ny = cy - cs * 1e3, kx = nx - cx, ky = ny - cy, m = 12 * K, f = Math.min(Math.abs(kx) > 1 ? (cx - m) / Math.abs(kx) : 9, Math.abs(ky) > 1 ? ((ky > 0 ? Hd - cy : cy) - m) / Math.abs(ky) : 9), u = cx + kx * f, v = cy + ky * f; g.fillStyle = '#05060c'; g.beginPath(); g.arc(u, v, 9 * K, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '800 ' + 12 * K + 'px Saira, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', u, v + K); }
    $('actHud').classList.toggle('wanted', !!W.stars && Math.floor(G.t * 4) % 2 === 0);
  }
  function cross() { const el = $('actCross'), w = WEAPONS[P.drawn], show = on() && outside() && !w.melee && !G.panel && !P.dead; let t = null; if (show) t = target(w); P.aim = t; el.hidden = !t; if (t) { v1.set(t.pos.x, (t.pos.y || 0) + 1.15, t.pos.z).project(E.camera); if (v1.z > 1) { el.hidden = true; return; } el.className = isPed(t) ? '' : 'foe'; el.style.transform = `translate(-50%,-50%) translate(${(v1.x * .5 + .5) * (E.split ? E.split.w : innerWidth)}px,${(-v1.y * .5 + .5) * (E.split ? E.split.h : innerHeight)}px)`; } }

  // ---------------------------------------------------------------- Takt
  let lx = 0, lz = 0;
  function tick(dt) {
    if (!G.player || !G.area) return; const p = G.player; p.speed0 = Math.hypot(p.pos.x - lx, p.pos.z - lz) / Math.max(.001, dt); lx = p.pos.x; lz = p.pos.z;
    if (G.started && S.act18 === undefined && !asked && outside() && !G.panel) { askT += dt; if (askT > 1.6) { asked = true; gate(); } } else if (G.panel) askT = 0;
    if (P.fireT > 0) P.fireT -= dt; const pf = G.inp.padFire; if ((fireHeld || pf) && P.fireT <= 0 && on() && (WEAPONS[P.drawn].auto || WEAPONS[P.drawn].melee || pf && !P.pfOld || WEAPONS[P.drawn].rate > .28)) fire(); P.pfOld = pf;
    if (outside()) { fxTick(dt); prTick(dt); lootTick(dt); carsTick(dt); if (on()) { wantedTick(dt); sirenTick(); cross(); } if (P.hurtT > 0) P.hurtT -= dt; else if (P.hp < 100 && !P.dead) P.hp = Math.min(100, P.hp + dt * 7); if (G.started) { mapT -= dt; if (mapT <= 0) { mapT = E.q ? .1 : .2; mapDraw(); } } }
    else { if (W.stars) clearWanted(); $('actCross').hidden = true; if (siren) siren.g.gain.value = 0; }
    if (!G.drive) RW.Future.hush(); hud();
  }
  function cmds() { if (!outside()) return []; if (!on()) return [{ icon: '🔞', label: 'Action-Modus (ab 18) …', run: () => gate() }]; const w = WEAPONS[P.drawn]; return [{ icon: w.icon, label: w.melee ? G.drive ? 'Hupen' : 'Zuschlagen' : 'Schießen', run: fire }].concat(inv().own.length > 1 ? [{ icon: '🔁', label: 'Waffe wechseln', run: () => pick(1) }] : []); }

  RW.Action = {
    init(ctx) { C = ctx; T = root.THREE; E = RW.Engine; G = C.G; S = C.S; dom(); }, tick, npc, pose, carHits, crash, carDmg, resetCar, nearTraffic, jack, cmds, gate, settings, on, fire, pick, hit, hurt, crime, setStars, clearWanted, spawnFoe, remove, burst, boom, harmable, addAmmo, gunMesh, tracer, rad, busted, hold, knall: v => noise(.16, 2600, .34 * v),
    after(n) { if (n.gun && !n.down) hold(n); },   // nach der Animation einer Figur: Waffe halten
    give(id, k) { const a = inv(); if (!a.own.includes(id)) a.own.push(id); addAmmo(id, k); P.drawn = id; showGun(); hud(true); C.renderCmd(); },
    act(it) { if (it.kind === 'gunshop') { shop(); return true; } if (it.kind === 'jack') { jack(it.c); return true; } return false; },
    state: P, wanted: W, WEAPONS, ORDER, mapBase: () => mapBaseDraw(), MAP: [MX, MZ, MW, MH], get frozen() { return P.dead; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
