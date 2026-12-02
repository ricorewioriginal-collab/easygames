/* RicoReWi World – lebendige Stadt: Wetter und Jahreszeit (Schnee, Regen), Weihnachtszeit mit Baum, Markt und Lichterketten,
 * Tauben auf dem Platz, Geräusche (Stadt, Schritte, Vögel), Stadt-Ereignisse im Takt für alle gleichzeitig (Funkenregen, Flashmob,
 * Schatzsuche, Feuerwerk), versteckte goldene Schallplatten zum Sammeln und Schneeballschlachten im Winter. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {};
  const $ = id => document.getElementById(id);
  let C, T, E, D, ON;
  const S = () => C.S;
  const now = () => Date.now();
  const month = () => new Date().getMonth();
  const winter = () => [11, 0, 1].includes(month());
  const xmas = () => month() === 11 || (month() === 0 && new Date().getDate() <= 6);
  // alles, was zur Stadt gehört, hängt hier dran (wird einmal gebaut)
  const city = { built: false };

  // ---------------------------------------------------------------- freie Plätze finden (ohne Hindernisse)
  function free(a, x, z, r, tries) {
    for (let i = 0; i < (tries || 60); i++) {
      const ang = i * 2.39996, d = i === 0 ? 0 : 1.2 * Math.sqrt(i);
      const px = x + Math.cos(ang) * d, pz = z + Math.sin(ang) * d;
      if (!a.colliders.some(c => px > c.x0 - r && px < c.x1 + r && pz > c.z0 - r && pz < c.z1 + r)) return { x: px, z: pz };
    }
    return null;
  }
  const rng = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const glow = (c, i) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i || 2.2), toneMapped: false });

  // ---------------------------------------------------------------- Weihnachtszeit: Baum, Markt, Lichterketten
  function buildXmas(a) {
    const G = a.group, g = new T.Group(); G.add(g); city.xmas = g;
    // großer geschmückter Baum am Platz
    const p = free(a, -13, 14, 2.6) || { x: -13, z: 14 };
    const tree = new T.Group(); tree.position.set(p.x, 0, p.z); g.add(tree);
    const green = new T.MeshStandardMaterial({ color: '#1f6b3a', roughness: 0.85 });
    const trunk = new T.Mesh(new T.CylinderGeometry(0.35, 0.45, 1.6, 10), new T.MeshStandardMaterial({ color: '#5a3a26' })); trunk.position.y = 0.8; tree.add(trunk);
    [[3.4, 3.2, 1.6], [2.7, 2.8, 3.6], [2, 2.4, 5.4], [1.2, 2, 7]].forEach(([r, h, y]) => { const c = new T.Mesh(new T.ConeGeometry(r, h, 18), green); c.position.y = y; c.castShadow = E.q > 0; tree.add(c); });
    const cols = ['#ff3d8b', '#ffd45a', '#22d3ee', '#2fd3a0', '#a46cff', '#ff7a3a'], bulbs = [];
    const bg = new T.SphereGeometry(0.11, 10, 8);
    for (let i = 0; i < 70; i++) { const t = i / 70, y = 1.4 + t * 6.2, r = (3.3 - t * 3) * 0.98, an = i * 2.4; const b = new T.Mesh(bg, glow(cols[i % cols.length], 2)); b.position.set(Math.cos(an) * r, y - (r * 0.18), Math.sin(an) * r); tree.add(b); bulbs.push(b); }
    const star = new T.Mesh(new T.OctahedronGeometry(0.45, 0), glow('#ffd45a', 3)); star.position.y = 8.7; tree.add(star);
    a.colliders.push(E.rect(p.x, p.z, 3.6, 3.6));
    a.updates.push((dt, t) => { star.rotation.y = t; bulbs.forEach((b, i) => { b.visible = Math.sin(t * 2 + i) > -0.6; }); });
    a.inter.push({ x: p.x, z: p.z + 2.6, r: 2, kind: 'xtree', label: '🎄 Wunsch an den Weihnachtsbaum hängen' });
    // Weihnachtsmarkt: Buden mit Lichtern
    const STALLS = [['☕ Kinderpunsch', 'Heißer Kinderpunsch mit Zimt – wärmt die Hände!', { hunger: 10, fun: 10, comfort: 12 }], ['🍪 Lebkuchen', 'Ein Lebkuchenherz mit „RicoReWi“ in Zuckerschrift.', { hunger: 22, fun: 6 }], ['🥞 Crêpes', 'Crêpe mit Schokolade, noch warm.', { hunger: 30, fun: 8 }], ['🍎 Liebesäpfel', 'Rot glänzend und knackig.', { hunger: 15, fun: 10 }], ['🌰 Maronen', 'Heiße Maronen in der Tüte.', { hunger: 18, comfort: 8 }]];
    const wood = E.pbr('wood', 1, { rough: 0.6, color: '#8a5a3a' }), roofM = new T.MeshStandardMaterial({ color: '#f4f8ff', roughness: 0.9 });
    const spots = [[-20, 22], [-6, 24], [8, 24], [20, 22], [22, 12]];
    STALLS.forEach((s, i) => {
      const q = free(a, spots[i][0], spots[i][1], 1.8); if (!q) return;
      const h = new T.Group(); h.position.set(q.x, 0, q.z); h.rotation.y = Math.atan2(-q.x, 6 - q.z); g.add(h);
      const body = E.box(2.6, 2, 1.6, wood); body.position.y = 1; h.add(body);
      const roof = new T.Mesh(new T.ConeGeometry(2.3, 1, 4), roofM); roof.rotation.y = Math.PI / 4; roof.position.y = 2.5; roof.scale.set(1, 1, 0.75); h.add(roof);
      const counter = E.box(2.7, 0.12, 0.5, wood); counter.position.set(0, 1.05, 0.95); h.add(counter);
      for (let k = 0; k < 9; k++) { const b = new T.Mesh(bg, glow(['#ffd45a', '#ff7a3a', '#ff3d8b'][k % 3], 2.4)); b.position.set(-1.2 + k * 0.3, 2.05 - Math.sin(k / 8 * Math.PI) * 0.12, 0.85); h.add(b); }
      const sign = E.neonSign(s[0], '#ffd45a', null, 2.2, 0.55); sign.position.set(0, 2.25, 0.86); h.add(sign);
      a.colliders.push(E.rect(q.x, q.z, 2.4, 2.4));
      const fx = Math.sin(h.rotation.y), fz = Math.cos(h.rotation.y);
      a.inter.push({ x: q.x + fx * 1.8, z: q.z + fz * 1.8, r: 1.7, kind: 'stall', stall: s, label: s[0] + ' (2 ✨)' });
    });
  }
  // Lichterketten zwischen den Laternen (ganzjährig, im Winter bunter)
  function buildLights(a) {
    const g = new T.Group(); a.group.add(g); const bg = new T.SphereGeometry(0.07, 8, 6);
    const pairs = [];
    for (let z = -26; z < 26; z += 13) for (const x of [-27.8, 27.8]) pairs.push([[x, z], [x, z + 13]]);
    for (let x = -77; x < 77 - 22; x += 22) pairs.push([[x, -40.2], [x + 22, -40.2]]);
    for (let x = -66; x < 66; x += 22) pairs.push([[x, 40.2], [x + 22, 40.2]]);
    const cols = winter() ? ['#ff3d8b', '#ffd45a', '#22d3ee', '#2fd3a0', '#ff7a3a'] : ['#ffe2a8'];
    let k = 0;
    for (const [p0, p1] of pairs) { const n = 14; for (let i = 1; i < n; i++) { const t = i / n, sag = Math.sin(t * Math.PI) * 0.9; const b = new T.Mesh(bg, glow(cols[k++ % cols.length], 2.4)); b.position.set(p0[0] + (p1[0] - p0[0]) * t, 4.6 - sag, p0[1] + (p1[1] - p0[1]) * t); g.add(b); } }
    city.lights = g;
  }

  // ---------------------------------------------------------------- Wetter (Schnee/Regen) als Teilchen um die Kamera
  let wx = null, wxKind = 'clear', wxT = 0;
  function weatherFor() {
    const slot = Math.floor(now() / 480000), r = rng(slot * 7 + 3)();   // alle 8 Minuten neu, für alle gleich
    if (winter()) return r < 0.65 ? 'snow' : 'clear';
    if (month() >= 5 && month() <= 7) return r < 0.12 ? 'rain' : 'clear';
    return r < 0.3 ? 'rain' : 'clear';
  }
  function setWeather(kind) {
    if (wx) { wx.parent && wx.parent.remove(wx); wx = null; }
    wxKind = kind; if (kind === 'clear') return;
    const n = kind === 'snow' ? [400, 900, 1500][E.q] : [500, 1100, 1800][E.q], pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 50; pos[i * 3 + 1] = Math.random() * 22; pos[i * 3 + 2] = (Math.random() - 0.5) * 50; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
    const tex = E.canvasTex(32, 32, (c, w, h) => { const gr = c.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; if (kind === 'rain') c.fillRect(14, 0, 4, 32); else c.fillRect(0, 0, 32, 32); });
    const m = new T.PointsMaterial({ size: kind === 'snow' ? 0.14 : 0.3, map: tex, transparent: true, opacity: kind === 'snow' ? 0.9 : 0.55, depthWrite: false, color: kind === 'snow' ? '#ffffff' : '#bcd4f0' });
    wx = new T.Points(g, m); wx.frustumCulled = false; wx.userData.kind = kind;
  }
  function weatherTick(dt) {
    const a = C.G.area; if (!a) return;
    wxT -= dt; if (wxT <= 0) { wxT = 20; const k = weatherFor(); if (k !== wxKind) { setWeather(k); if (k !== 'clear') C.toast(k === 'snow' ? '❄️ Es fängt an zu schneien!' : '🌧️ Es regnet – such dir ein Dach (oder tanz im Regen)!', 3500); } }
    if (!wx) return;
    if (wx.parent !== a.group) { if (wx.parent) wx.parent.remove(wx); if (a.sky) a.group.add(wx); }
    if (!a.sky) return;
    const cam = E.camera.position, p = wx.geometry.attributes.position, A = p.array, snow = wx.userData.kind === 'snow', t = C.G.t;
    for (let i = 0; i < A.length; i += 3) {
      A[i + 1] -= dt * (snow ? 1.6 : 16); if (snow) A[i] += Math.sin(t + i) * dt * 0.4;
      if (A[i + 1] < 0) A[i + 1] += 22;
    }
    p.needsUpdate = true; wx.position.set(Math.round(cam.x / 10) * 10, 0, Math.round(cam.z / 10) * 10);
  }
  /** Winterlook: Rasen schneebedeckt, Bäume bepudert (nur Farbe, keine neuen Modelle) */
  function frost(a) {
    if (!winter()) return;
    a.group.traverse(o => { if (!o.isMesh || !o.material || o.userData.frosted) return; const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const m of ms) { const src = m.map && (m.map.name || (m.map.image && m.map.image.src) || ''); if (/grass/i.test(src) && !m.userData.frost) { m.userData.frost = true; m.color.lerp(new T.Color('#ffffff'), 0.82); m.roughness = 0.95; } } o.userData.frosted = true; });
  }

  // ---------------------------------------------------------------- Tauben auf dem Platz
  const birds = [];
  function buildBirds(a) {
    const grey = new T.MeshStandardMaterial({ color: '#8a8f9a', roughness: 0.8 }), neck = new T.MeshStandardMaterial({ color: '#4f7a6a', roughness: 0.6, metalness: 0.2 }), beak = new T.MeshStandardMaterial({ color: '#ffb02a' });
    const sg = new T.SphereGeometry(1, 10, 8), cg = new T.ConeGeometry(1, 1, 6);
    const flock = (x, z, n) => { for (let i = 0; i < n; i++) {
      const b = new T.Group(); const body = new T.Mesh(sg, grey); body.scale.set(0.09, 0.08, 0.13); body.position.y = 0.1; b.add(body);
      const head = new T.Mesh(sg, neck); head.scale.setScalar(0.05); head.position.set(0, 0.18, 0.1); b.add(head);
      const bk = new T.Mesh(cg, beak); bk.scale.set(0.012, 0.035, 0.012); bk.rotation.x = Math.PI / 2; bk.position.set(0, 0.17, 0.155); b.add(bk);
      const wings = [-1, 1].map(sx => { const w = new T.Mesh(sg, grey); w.scale.set(0.02, 0.05, 0.1); w.position.set(sx * 0.08, 0.13, 0); b.add(w); return w; });
      const px = x + (Math.random() - 0.5) * 3, pz = z + (Math.random() - 0.5) * 3; b.position.set(px, 0, pz); b.rotation.y = Math.random() * 6; a.group.add(b);
      birds.push({ g: b, head, wings, home: { x: px, z: pz }, fly: 0, vx: 0, vz: 0, y: 0, ph: Math.random() * 6 });
    } };
    for (const [x, z] of [[4, 16], [-6, -2], [12, 2], [-16, 26]]) { const q = free(a, x, z, 0.6); if (q) flock(q.x, q.z, 5); }
  }
  function birdsTick(dt) {
    if (!birds.length || !C.G.area || C.G.area.id !== 'city') return;
    const p = C.G.player.pos, t = C.G.t;
    for (const b of birds) {
      const d = Math.hypot(b.g.position.x - p.x, b.g.position.z - p.z);
      if (!b.fly && d < 2.6) { b.fly = 6 + Math.random() * 3; const an = Math.atan2(b.g.position.x - p.x, b.g.position.z - p.z) + (Math.random() - 0.5); b.vx = Math.sin(an) * 6; b.vz = Math.cos(an) * 6; b.g.rotation.y = an; if (Math.random() < 0.3) chirp(); }
      if (b.fly > 0) {
        b.fly -= dt; b.y = Math.min(9, b.y + dt * 5); b.g.position.x += b.vx * dt; b.g.position.z += b.vz * dt;
        b.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * Math.sin(t * 30) * 0.9; });
        if (b.fly <= 0) { b.g.position.set(b.home.x + (Math.random() - 0.5) * 3, 0, b.home.z + (Math.random() - 0.5) * 3); b.y = 6; b.landing = true; }
      } else if (b.landing) { b.y = Math.max(0, b.y - dt * 4); b.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * Math.sin(t * 25) * 0.7; }); if (!b.y) b.landing = false; }
      else { b.head.position.y = 0.18 - Math.max(0, Math.sin(t * 3 + b.ph)) * 0.08; b.wings.forEach(w => { w.rotation.z = 0; }); if (Math.sin(t * 0.7 + b.ph) > 0.98) b.g.rotation.y += dt * 3; }
      b.g.position.y = b.y;
    }
  }

  // ---------------------------------------------------------------- Geräusche (selbst erzeugt, leise; Einstellung „Umgebungsgeräusche“)
  let ac = null, amb = null, stepT = 0;
  const vol = () => (S().amb === false ? 0 : 1) * (S().vol == null ? 0.7 : S().vol);
  function audio() { try { ac = ac || new (root.AudioContext || root.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } }
  function noiseBuf(a, sec, brown) { const b = a.createBuffer(1, a.sampleRate * sec, a.sampleRate), d = b.getChannelData(0); let last = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w; } return b; }
  function ambience() {
    const a = audio(); if (!a || amb) return;
    const src = a.createBufferSource(); src.buffer = noiseBuf(a, 4, true); src.loop = true;
    const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; const g = a.createGain(); g.gain.value = 0;
    src.connect(f); f.connect(g); g.connect(a.destination); src.start(); amb = { g, f };
  }
  function ambTick(dt) {
    if (!C.G.started) return;
    if (!amb) ambience(); if (!amb) return;
    const a = C.G.area, out = a && a.sky, want = vol() * (out ? (wxKind === 'rain' ? 0.12 : 0.05) : 0.015);
    amb.g.gain.value += (want - amb.g.gain.value) * Math.min(1, dt * 2); amb.f.frequency.value = wxKind === 'rain' ? 2400 : 700;
    // Schritte
    const p = C.G.player; if (!p || !p.fig) return; const n = p.fig.curName, rate = n === 'walk' ? 0.5 : n === 'jog' ? 0.36 : n === 'sprint' ? 0.29 : 0;
    if (rate && p.y < 0.05 && !C.G.drive) { stepT -= dt; if (stepT <= 0) { stepT = rate; step(); if (n === 'sprint' && out) puff(p.pos); } } else stepT = 0;
    if (out && a.id === 'city' && Math.random() < dt * 0.05 && month() >= 2 && month() <= 9) chirp();
  }
  function step() {
    const a = audio(); if (!a || !vol()) return;
    const s = a.createBufferSource(); s.buffer = s.buffer || noiseBuf(a, 0.08); const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = winter() && C.G.area.sky ? 900 : 1600 + Math.random() * 500; f.Q.value = 1.2;
    const g = a.createGain(); g.gain.setValueAtTime(0.0001, a.currentTime); g.gain.exponentialRampToValueAtTime(0.06 * vol(), a.currentTime + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.07);
    s.connect(f); f.connect(g); g.connect(a.destination); s.start();
  }
  function chirp() {
    const a = audio(); if (!a || !vol()) return;
    for (let k = 0; k < 2; k++) { const o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + k * 0.12; o.frequency.setValueAtTime(2600 + Math.random() * 900, t0); o.frequency.exponentialRampToValueAtTime(3800, t0 + 0.08); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.025 * vol(), t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.09); o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + 0.1); }
  }
  // Staub/Schnee unter den Füßen beim Rennen
  const puffs = [];
  function puff(pos) {
    const a = C.G.area; if (!a) return;
    const m = new T.Mesh(new T.SphereGeometry(0.12, 6, 5), new T.MeshBasicMaterial({ color: winter() ? '#ffffff' : '#cfc8bc', transparent: true, opacity: 0.5, depthWrite: false }));
    m.position.set(pos.x + (Math.random() - 0.5) * 0.3, 0.08, pos.z + (Math.random() - 0.5) * 0.3); a.group.add(m); puffs.push({ m, t: 0 });
  }
  function puffTick(dt) { for (let i = puffs.length - 1; i >= 0; i--) { const q = puffs[i]; q.t += dt; q.m.scale.setScalar(1 + q.t * 4); q.m.material.opacity = 0.5 * (1 - q.t / 0.6); q.m.position.y += dt * 0.3; if (q.t > 0.6) { q.m.parent && q.m.parent.remove(q.m); q.m.geometry.dispose(); puffs.splice(i, 1); } } }

  // ---------------------------------------------------------------- Stadt-Ereignisse (alle 6 Minuten, für alle gleich)
  const EV_LEN = 360000;
  const EVENTS = [
    { id: 'sparkrain', icon: '✨', name: 'Funkenregen am Brunnen', dur: 70, hint: 'Lauf zum Brunnen und sammle die fallenden Funken!' },
    { id: 'flashmob', icon: '💃', name: 'Flashmob am Brunnen', dur: 60, hint: 'Stell dich zu den Tänzern am Brunnen und tanz mit (Emotes → Tanzen)!' },
    { id: 'hunt', icon: '🔎', name: 'Schatzsuche: 5 goldene Schallplatten', dur: 180, hint: 'Folge den Lichtsäulen und sammle alle fünf Platten ein!' },
    { id: 'fireworks', icon: '🎆', name: 'Feuerwerk über dem Funkturm', dur: 50, hint: 'Schau nach oben zum Funkturm!' }
  ];
  let ev = null, evSlot = -1;
  function evTick(dt) {
    const a = C.G.area; if (!C.G.started) return;
    const slot = Math.floor(now() / EV_LEN), into = (now() % EV_LEN) / 1000, def = EVENTS[slot % EVENTS.length], startAt = 30;
    if (slot !== evSlot && into >= startAt && into < startAt + def.dur) { evSlot = slot; startEvent(def, startAt + def.dur - into); }
    const bar = $('eventBar');
    if (!ev) { const next = EVENTS[(into < startAt ? slot : slot + 1) % EVENTS.length], left = into < startAt ? startAt - into : EV_LEN / 1000 - into + startAt; bar.hidden = !(left < 45 && a && a.id === 'city'); if (!bar.hidden) bar.innerHTML = `<b>${next.icon} Gleich: ${next.name}</b><small>in ${Math.ceil(left)} s am Platz</small>`; return; }
    ev.left -= dt;
    bar.hidden = !(a && a.id === 'city'); bar.innerHTML = `<b>${ev.def.icon} ${ev.def.name}</b><small>${ev.def.hint} · noch ${Math.max(0, Math.ceil(ev.left))} s${ev.def.id === 'hunt' ? ' · ' + ev.got + '/5' : ''}</small>`;
    if (a && a.id === 'city') ev.tick(dt);
    if (ev.left <= 0) endEvent();
  }
  function startEvent(def, left) {
    const a = C.G.areas.city; if (!a) return;
    ev = { def, left, got: 0, objs: [], tick: () => {} };
    if (C.G.area && C.G.area.id === 'city') { C.toast(def.icon + ' ' + def.name + ' – ' + def.hint, 5000); C.sfx(880); } else C.toast(def.icon + ' In der Stadt: ' + def.name, 3500);
    const fountain = { x: 0, z: 6 }, tex = E.canvasTex(64, 64, (c, w, h) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,215,90,.9)'); gr.addColorStop(1, 'rgba(255,215,90,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
    if (def.id === 'sparkrain') {
      const mat = new T.SpriteMaterial({ map: tex, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, color: new T.Color(2.5, 2, 1.2) });
      ev.tick = dt => {
        if (ev.objs.length < 26 && Math.random() < dt * 4) { const an = Math.random() * 6.28, r = 3 + Math.random() * 9; const s = new T.Sprite(mat); s.scale.setScalar(0.8); s.position.set(fountain.x + Math.cos(an) * r, 9, fountain.z + Math.sin(an) * r); a.group.add(s); ev.objs.push(s); }
        const p = C.G.player.pos;
        for (let i = ev.objs.length - 1; i >= 0; i--) { const s = ev.objs[i]; s.position.y = Math.max(0.9, s.position.y - dt * 2.2); s.material.rotation += dt; if (Math.hypot(s.position.x - p.x, s.position.z - p.z) < 1.2 && s.position.y < 2.2) { a.group.remove(s); ev.objs.splice(i, 1); C.S.sparks++; C.hud(); C.sfx(990 + Math.random() * 200); ev.got++; } }
      };
    } else if (def.id === 'flashmob') {
      ev.dancers = []; ev.danceT = 0;
      (async () => { for (let i = 0; i < [5, 8, 12][E.q]; i++) { const an = i / [5, 8, 12][E.q] * 6.28, r = 9.5; const f = await E.kit.make(C.randLook(700 + i)); if (!ev || ev.def.id !== 'flashmob') { f.dispose(); return; } f.root.position.set(fountain.x + Math.cos(an) * r, 0, fountain.z + Math.sin(an) * r); f.root.rotation.y = Math.atan2(-Math.cos(an), -Math.sin(an)) + Math.PI; a.group.add(f.root); f.play('dance'); ev.dancers.push(f); } })();
      ev.objs = []; ev.tick = dt => {
        ev.dancers.forEach((f, i) => { f.play(Math.floor(C.G.t / 4) % 2 ? 'arms' : 'dance'); f.update(dt); });
        const p = C.G.player; if (p.emote && p.emote.loop && Math.hypot(p.pos.x - fountain.x, p.pos.z - fountain.z) < 13) { ev.danceT += dt; if (ev.danceT > 15 && !ev.rewarded) { ev.rewarded = true; C.spark(15, 'Flashmob mitgetanzt!'); RW.Life && RW.Life.addMood('partyfun'); } }
      };
    } else if (def.id === 'hunt') {
      const r = rng(evSlot * 13 + 5), mat = new T.MeshStandardMaterial({ color: '#d4af37', metalness: 1, roughness: 0.25, emissive: new T.Color('#5a4410') });
      const disc = new T.CylinderGeometry(0.35, 0.35, 0.04, 28);
      for (let i = 0; i < 5; i++) {
        const q = free(a, (r() - 0.5) * 100, (r() - 0.5) * 66, 0.8); if (!q) continue;
        const g = new T.Group(); g.position.set(q.x, 1.1, q.z); const d = new T.Mesh(disc, mat); d.rotation.x = Math.PI / 2; g.add(d);
        const beam = new T.Mesh(new T.CylinderGeometry(0.25, 0.25, 30, 12, 1, true), new T.MeshBasicMaterial({ color: new T.Color(2.4, 1.9, 0.6), transparent: true, opacity: 0.35, depthWrite: false, side: T.DoubleSide, toneMapped: false })); beam.position.y = 14; g.add(beam);
        a.group.add(g); ev.objs.push(g);
      }
      ev.tick = dt => { const p = C.G.player.pos; for (let i = ev.objs.length - 1; i >= 0; i--) { const g = ev.objs[i]; g.children[0].rotation.z += dt * 2; if (Math.hypot(g.position.x - p.x, g.position.z - p.z) < 1.3) { a.group.remove(g); ev.objs.splice(i, 1); ev.got++; C.spark(5, 'Goldene Schallplatte ' + ev.got + '/5'); if (ev.got === 5) C.spark(15, 'Alle fünf gefunden!'); } } };
    } else if (def.id === 'fireworks') {
      const parts = []; ev.tick = dt => {
        if (Math.random() < dt * 1.6) { const n = 90, pos = new Float32Array(n * 3), vel = []; const cx = (Math.random() - 0.5) * 30, cy = 26 + Math.random() * 14, cz = -12 + (Math.random() - 0.5) * 20; for (let i = 0; i < n; i++) { pos[i * 3] = cx; pos[i * 3 + 1] = cy; pos[i * 3 + 2] = cz; const u = Math.random() * 2 - 1, th = Math.random() * 6.28, s = Math.sqrt(1 - u * u), sp = 7 + Math.random() * 3; vel.push(s * Math.cos(th) * sp, u * sp, s * Math.sin(th) * sp); }
          const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); const c = new T.Color().setHSL(Math.random(), 1, 0.6).multiplyScalar(3);
          const pts = new T.Points(g, new T.PointsMaterial({ size: 0.7, map: tex, color: c, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); pts.frustumCulled = false; a.group.add(pts); parts.push({ pts, vel, t: 0 }); if (Math.random() < 0.5) boom(); }
        for (let i = parts.length - 1; i >= 0; i--) { const f = parts[i]; f.t += dt; const A = f.pts.geometry.attributes.position.array; for (let k = 0; k < f.vel.length; k += 3) { f.vel[k + 1] -= 6 * dt; A[k] += f.vel[k] * dt; A[k + 1] += f.vel[k + 1] * dt; A[k + 2] += f.vel[k + 2] * dt; f.vel[k] *= 0.985; f.vel[k + 2] *= 0.985; } f.pts.geometry.attributes.position.needsUpdate = true; f.pts.material.opacity = Math.max(0, 1 - f.t / 2.2); if (f.t > 2.2) { a.group.remove(f.pts); f.pts.geometry.dispose(); parts.splice(i, 1); } }
      };
      ev.cleanup = () => parts.forEach(f => a.group.remove(f.pts));
    }
  }
  function boom() { const a = audio(); if (!a || !vol()) return; const s = a.createBufferSource(); s.buffer = noiseBuf(a, 0.6, true); const g = a.createGain(), t0 = a.currentTime; g.gain.setValueAtTime(0.25 * vol(), t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.6); s.connect(g); g.connect(a.destination); s.start(t0); }
  function endEvent() {
    const a = C.G.areas.city;
    if (ev) { ev.objs.forEach(o => a && a.group.remove(o)); if (ev.dancers) ev.dancers.forEach(f => f.dispose()); if (ev.cleanup) ev.cleanup(); if (ev.def.id === 'sparkrain' && ev.got) C.toast('✨ ' + ev.got + ' Funken beim Funkenregen gesammelt!'); C.quest('event', 1); }
    ev = null; $('eventBar').hidden = true;
  }

  // ---------------------------------------------------------------- Sammeln: 20 goldene Schallplatten in der Stadt (bleiben gesammelt)
  function buildRecords(a) {
    const r = rng(4242), mat = new T.MeshStandardMaterial({ color: '#d4af37', metalness: 1, roughness: 0.2, emissive: new T.Color('#3a2c08') }), lab = new T.MeshBasicMaterial({ color: new T.Color(2.2, 0.4, 0.9), toneMapped: false });
    const disc = new T.CylinderGeometry(0.3, 0.3, 0.03, 28), dot = new T.CylinderGeometry(0.1, 0.1, 0.035, 16);
    city.records = [];
    for (let i = 0; i < 20; i++) {
      const q = free(a, (r() - 0.5) * 150, (r() - 0.5) * 120, 0.7); if (!q || S().records && S().records.includes(i)) continue;
      const g = new T.Group(); g.position.set(q.x, 0.7, q.z); const d = new T.Mesh(disc, mat); d.rotation.x = Math.PI / 2; g.add(d); const l = new T.Mesh(dot, lab); l.rotation.x = Math.PI / 2; g.add(l); a.group.add(g);
      city.records.push({ g, i });
    }
  }
  function recTick(dt) {
    if (!city.records || !C.G.area || C.G.area.id !== 'city') return; const p = C.G.player.pos;
    for (let k = city.records.length - 1; k >= 0; k--) { const r = city.records[k]; r.g.rotation.y += dt * 1.5; r.g.position.y = 0.7 + Math.sin(C.G.t * 2 + r.i) * 0.08;
      if (Math.hypot(r.g.position.x - p.x, r.g.position.z - p.z) < 1.1) { const s = S(); s.records = s.records || []; s.records.push(r.i); C.G.areas.city.group.remove(r.g); city.records.splice(k, 1); C.spark(8, '💿 Goldene Schallplatte ' + s.records.length + '/20'); if (s.records.length === 20) { C.spark(100, 'Alle 20 goldenen Schallplatten gefunden! 🏆'); if (!s.owned.includes('hat-crown')) s.owned.push('hat-crown'); } C.save(); } }
  }

  // ---------------------------------------------------------------- Schneebälle (Winter)
  const balls = [];
  function throwSnow() {
    const p = C.G.player, a = C.G.area; if (!a || !a.sky) return;
    const m = new T.Mesh(new T.SphereGeometry(0.11, 10, 8), new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }));
    m.position.set(p.pos.x, 1.45, p.pos.z); a.group.add(m);
    balls.push({ m, vx: Math.sin(p.ry) * 13, vy: 4.5, vz: Math.cos(p.ry) * 13, mine: true, t: 0 });
    p.fig.play('punch', { once: true, restart: true }); C.sfx(300);
  }
  function snowTick(dt) {
    const a = C.G.area; if (!a) return;
    for (let i = balls.length - 1; i >= 0; i--) {
      const b = balls[i]; b.t += dt; b.vy -= 12 * dt; b.m.position.x += b.vx * dt; b.m.position.y += b.vy * dt; b.m.position.z += b.vz * dt;
      let hit = null;
      if (b.mine) { for (const n of a.npcs) if (n.fig && Math.hypot(n.pos.x - b.m.position.x, n.pos.z - b.m.position.z) < 0.6 && b.m.position.y < 2) { hit = n; break; }
        for (const r of ON.list()) if (r.fig && Math.hypot(r.pos.x - b.m.position.x, r.pos.z - b.m.position.z) < 0.6 && b.m.position.y < 2) { hit = r; ON.event('social', 'snow:' + r.id); break; } }
      else if (Math.hypot(C.G.player.pos.x - b.m.position.x, C.G.player.pos.z - b.m.position.z) < 0.6 && b.m.position.y < 2) { splat(b.from); hit = C.G.player; }
      if (hit || b.m.position.y < 0 || b.t > 3) {
        a.group.remove(b.m); balls.splice(i, 1);
        if (hit && b.mine && hit.kind) { C.bubble(hit, ['Hey! ❄️😂', 'Na warte! ☃️', 'Treffer! 😆'][Math.floor(Math.random() * 3)], 2.5); if (hit.fig.play) hit.fig.play('yes', { once: true }); C.quest('emote', 1); if (Math.random() < 0.45) setTimeout(() => throwBack(hit), 900); }
        if (hit && b.mine && !hit.kind) C.toast('❄️ Treffer bei ' + hit.name + '!');
      }
    }
  }
  function throwBack(n) {
    const a = C.G.area, p = C.G.player.pos; if (!a || !n.pos) return;
    const dx = p.x - n.pos.x, dz = p.z - n.pos.z, d = Math.hypot(dx, dz); if (d > 16) return;
    const m = new T.Mesh(new T.SphereGeometry(0.11, 10, 8), new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 })); m.position.set(n.pos.x, 1.45, n.pos.z); a.group.add(m);
    const tt = d / 12; balls.push({ m, vx: dx / tt, vy: 6 * tt, vz: dz / tt, mine: false, t: 0, from: n.name }); if (n.fig.play) n.fig.play('punch', { once: true, restart: true });
  }
  function splat(who) { const s = $('splat'); s.hidden = false; s.classList.remove('on'); void s.offsetWidth; s.classList.add('on'); clearTimeout(s.t); s.t = setTimeout(() => { s.hidden = true; }, 1600); if (who) C.toast('❄️ ' + who + ' hat dich getroffen!'); C.sfx(200); }
  function onSocial(r, v) { const m = /^snow:([a-f0-9]{10})$/.exec(v); if (!m) return false; if (m[1] === ON.id) splat(r.name); else C.bubble(r, '❄️', 1.5); return true; }

  // ---------------------------------------------------------------- Anbindung
  function onEnter(a) {
    if (a.id === 'city' && !city.built) { city.built = true; buildLights(a); if (xmas()) buildXmas(a); buildBirds(a); buildRecords(a); frost(a); }
    else if (a.sky) frost(a);
    if (!a.light) { const club = a.id.startsWith('club:'); E.bloomTh = club ? 0.75 : 1.25; E.bloomK = club ? 1 : 0.55; }
    else E.applyDay(a, E.dayFactor(new Date()));
    wxT = 0;
  }
  function act(it) {
    if (it.kind === 'stall') { const s = it.stall; if (C.S.sparks < 2) return C.toast('Das kostet 2 Funken'); C.S.sparks -= 2; C.hud(); RW.Life && RW.Life.effect(s[2], 'fullbelly'); C.bubble(C.G.player, s[0].split(' ')[0] + ' Mmh!', 2.5); C.toast(s[1]); C.save(); return true; }
    if (it.kind === 'xtree') { RW.Life.choice('🎄 Wunsch an den Baum', 'Häng einen Wunschzettel an den Weihnachtsbaum – vielleicht erfüllt ihn der Radio-Weihnachtsmann.', ['🎧 Neue Kopfhörer', '🎁 Ganz viele Funken', '🐶 Ein Haustier', '🎶 Mein Lieblingslied im Radio', '❤️ Frieden und Freundschaft'].map(w => ({ label: w, run: () => { C.openPanel(null); const d = C.today(); if (S().xwish === d) return C.toast('Heute hängt schon dein Wunsch am Baum 🎄'); S().xwish = d; C.spark(10, 'Wunsch aufgehängt: ' + w); RW.Life && RW.Life.addMood('giftreceived'); C.save(); } }))); return true; }
    return false;
  }
  function cmds() { const a = C.G.area; return winter() && a && a.sky && !C.G.drive ? [{ icon: '❄️', label: 'Schneeball werfen', run: throwSnow }] : []; }

  RW.LiveCity = {
    init(ctx) { C = ctx; T = root.THREE; E = RW.Engine; D = RW.Data; ON = RW.Online; },
    onEnter, act, cmds, onSocial,
    tick(dt) { weatherTick(dt); birdsTick(dt); ambTick(dt); puffTick(dt); evTick(dt); recTick(dt); snowTick(dt); },
    records: () => (S().records || []).length,
    // für Tests: Ereignis/Wetter sofort auslösen
    _event(id) { if (ev) endEvent(); const d = EVENTS.find(e => e.id === id); if (d) { evSlot = Math.floor(now() / EV_LEN); startEvent(d, d.dur); } },
    _weather(k) { setWeather(k); wxT = 1e9; },
    get weather() { return wxKind; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
