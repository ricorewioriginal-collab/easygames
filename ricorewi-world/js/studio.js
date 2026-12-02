/* RicoReWi World – RicoReWi Music & Media Studio (neues Gebäude in der Stadt, Ostseite neben der Arena):
 * moderner Studio-Innenraum mit Release-Wand (echte Albumcover), großem „Now Playing“-Bildschirm mit mitlaufendem Songtext,
 * Mischpult mit Pegeln, Gesangskabine (ON AIR, mitsingen), Plattenspieler, Lounge, Jukebox-Terminal und dem Team.
 * Musik: RW.Music (Bibliothek aus dem Control Center „RicoReWi Music & Media“) – im Studio startet auf Wunsch automatisch die Musik. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {};
  let C, T, E, A = null;
  const glow = (c, i) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i || 2.2), toneMapped: false });
  const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.6 }, o || {}));
  const W = 30, D = 24, H = 7;
  async function build() {
    T = root.THREE; E = RW.Engine;
    const floor = new T.MeshStandardMaterial({ map: (() => { const t = E.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#3a2618'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#4a3020' : '#40291a'; g.fillRect(0, i * 32, w, 31); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, i * 32 + 31, w, 1); for (let k = 0; k < 3; k++) g.fillRect(((i * 97 + k * 83) % w), i * 32, 1, 32); } }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; })(), roughness: 0.4, metalness: 0.05 });
    const foam = E.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#17121f'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const gr = g.createLinearGradient(x * 32, y * 32, x * 32 + 32, y * 32 + 32); const on = (x + y) % 2; gr.addColorStop(0, on ? '#2a2036' : '#120e18'); gr.addColorStop(1, on ? '#120e18' : '#2a2036'); g.fillStyle = gr; g.fillRect(x * 32 + 1, y * 32 + 1, 30, 30); } });
    foam.wrapS = foam.wrapT = T.RepeatWrapping;
    const wall = new T.MeshStandardMaterial({ map: foam, roughness: 0.95 });
    const a = A = E.interior('musicstudio', W, D, H, { floor, floorRep: [5, 4], wall, hemiI: 0.55, hemiS: '#e0c8ff', hemiG: '#24160e', ceil: '#0c0a10', quiet: true });
    const G = a.group; a.bg = '#07050a'; a.fog = [34, 90]; a.quiet = true; a.studio = true;
    for (const [c, x, z, i] of [['#ffd45a', -8, 4, 1.4], ['#a46cff', 8, -4, 1.6], ['#ff3d8b', 0, -8, 1.2], ['#ffe2b8', 0, 8, 1.1]]) { const l = new T.PointLight(c, i, 22, 1.8); l.position.set(x, H - 0.6, z); G.add(l); }
    // LED-Linien an der Decke und am Boden
    for (let k = 0; k < 4; k++) { const b = E.box(W - 2, 0.05, 0.08, glow(k % 2 ? '#ffd45a' : '#a46cff', 2)); b.castShadow = false; b.position.set(0, H - 0.05, -8 + k * 5.3); G.add(b); }
    for (const sz of [-D / 2 + 0.06, D / 2 - 0.06]) { const b = E.box(W - 0.2, 0.04, 0.04, glow('#ffd45a', 1.8)); b.castShadow = false; b.position.set(0, 0.05, sz); G.add(b); }
    // Großer Schriftzug
    const nm = E.neonSign('RicoReWi Music & Media', '#ffd45a', null, 10, 1.4); nm.position.set(0, 6.1, -D / 2 + 0.08); G.add(nm);

    // ------------------------------------------------ Release-Wand (Nordwand) mit echten Covern
    a.covers = []; const loader = new T.TextureLoader(); loader.setCrossOrigin('anonymous');
    const cw = 1.55, cols = 7, rows = 2, x0 = -(cols - 1) * (cw + 0.35) / 2;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = x0 + c * (cw + 0.35), y = 2.3 + (rows - 1 - r) * (cw + 0.4), z = -D / 2 + 0.12;
      const fr = E.box(cw + 0.14, cw + 0.14, 0.06, M('#0b0b10', { metalness: 0.7, roughness: 0.3 })); fr.position.set(x, y, z); G.add(fr);
      const edge = E.box(cw + 0.2, cw + 0.2, 0.02, glow(['#ffd45a', '#a46cff', '#ff3d8b'][(r + c) % 3], 1.6)); edge.castShadow = false; edge.position.set(x, y, z - 0.03); G.add(edge);
      const m = new T.Mesh(new T.PlaneGeometry(cw, cw), new T.MeshBasicMaterial({ color: '#202030', toneMapped: false })); m.position.set(x, y, z + 0.04); G.add(m);
      a.covers.push({ m, x, y });
    }
    a.inter.push({ x: 0, z: -D / 2 + 2.2, r: 4.6, kind: 'studioWall', label: '💿 Release an der Wand abspielen' });
    RW.Music.load().then(L => {
      a.relList = L.rels.slice(0, a.covers.length);
      a.relList.forEach((r, i) => { const cv = a.covers[i]; cv.rel = r.k; if (r.c) loader.load(RW.Music.cover(r.c), tx => { tx.encoding = T.sRGBEncoding; cv.m.material.map = tx; cv.m.material.color.set('#ffffff'); cv.m.material.needsUpdate = true; }); });
    }).catch(() => { });

    // ------------------------------------------------ „Now Playing“-Bildschirm (hängt über der Mitte)
    const npT = E.canvasTex(1024, 576, () => { }); a.npT = npT;
    const np = new T.Mesh(new T.PlaneGeometry(7.2, 4.05), new T.MeshBasicMaterial({ map: npT, toneMapped: false, color: new T.Color(1.15, 1.15, 1.15) })); np.position.set(0, 4.3, -3.4); G.add(np);
    const npB = E.box(7.5, 4.3, 0.15, M('#0a0a0f', { metalness: 0.8 })); npB.position.set(0, 4.3, -3.5); G.add(npB);
    for (const sx of [-2.8, 2.8]) { const w2 = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 0.8, 4), M('#888')); w2.position.set(sx, 6.6, -3.45); G.add(w2); }
    a.coverImg = null;

    // ------------------------------------------------ Mischpult (Ost) mit Monitoren, Rack
    { const g = new T.Group(); g.position.set(9.5, 0, -2); g.rotation.y = -Math.PI / 2; G.add(g);
      const desk = E.box(5.6, 0.9, 1.6, M('#121219', { metalness: 0.5, roughness: 0.3 })); desk.position.y = 0.45; g.add(desk);
      const top = E.box(5.6, 0.12, 1.5, M('#1b1b24', { metalness: 0.6 })); top.position.set(0, 0.98, 0.05); top.rotation.x = -0.18; g.add(top);
      const fm = new T.InstancedMesh(new T.BoxGeometry(0.04, 0.05, 0.1), glow('#ffffff', 1.2), 40), m4 = new T.Matrix4();
      for (let i = 0; i < 40; i++) { m4.makeTranslation(-2.5 + (i % 20) * 0.26, 1.08, -0.3 + Math.floor(i / 20) * 0.45); fm.setMatrixAt(i, m4); } g.add(fm);
      a.meters = []; for (let i = 0; i < 16; i++) { const mb = E.box(0.08, 0.5, 0.02, glow(i % 4 === 3 ? '#ff4f6d' : '#6cff8a', 2)); mb.castShadow = false; mb.position.set(-2.2 + i * 0.29, 1.35, -0.62); mb.geometry.translate(0, 0.25, 0); mb.position.y = 1.1; g.add(mb); a.meters.push(mb); }
      for (const sx of [-1.4, 1.4]) { const scr = E.box(1.3, 0.8, 0.05, M('#050508')); scr.position.set(sx, 1.85, -0.6); g.add(scr); const wv = new T.Mesh(new T.PlaneGeometry(1.2, 0.7), new T.MeshBasicMaterial({ map: E.canvasTex(256, 150, (c2, w, h) => { c2.fillStyle = '#060a12'; c2.fillRect(0, 0, w, h); c2.strokeStyle = sx < 0 ? '#22d3ee' : '#ffd45a'; c2.lineWidth = 2; c2.beginPath(); for (let x = 0; x < w; x++) { const y = h / 2 + Math.sin(x * 0.12) * Math.sin(x * 0.021) * 50; x ? c2.lineTo(x, y) : c2.moveTo(x, y); } c2.stroke(); }), toneMapped: false })); wv.position.set(sx, 1.85, -0.57); g.add(wv); }
      for (const sx of [-3.4, 3.4]) { const st = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1.3, 8), M('#222')); st.position.set(sx, 0.65, -0.4); g.add(st); const mon = E.box(0.55, 0.85, 0.5, M('#0d0d12', { roughness: 0.5 })); mon.position.set(sx, 1.7, -0.4); g.add(mon); for (const yy of [1.85, 1.5]) { const sp = new T.Mesh(new T.CircleGeometry(yy > 1.6 ? 0.1 : 0.19, 20), M('#222', { metalness: 0.5 })); sp.position.set(sx, yy, -0.14); g.add(sp); } }
      const rack = E.box(0.9, 2, 0.8, M('#0d0d12')); rack.position.set(3.9, 1, 0.8); g.add(rack); a.leds = [];
      for (let i = 0; i < 18; i++) { const l = E.box(0.05, 0.05, 0.02, glow(['#6cff8a', '#ffd45a', '#22d3ee'][i % 3], 2.6)); l.castShadow = false; l.position.set(3.6 + (i % 6) * 0.1, 0.4 + Math.floor(i / 6) * 0.5, 1.21); g.add(l); a.leds.push(l); }
      const ch = E.box(0.7, 0.5, 0.7, M('#1a1a22')); ch.position.set(0, 0.25, 1.6); g.add(ch);
      a.colliders.push(E.rect(9.5, -2, 1.8, 6.2), E.rect(8.7, 1.9, 1, 1));
      a.inter.push({ x: 7.4, z: -2, r: 1.6, kind: 'studioMix', label: '🎚️ Ans Mischpult setzen und mixen' }); }

    // ------------------------------------------------ Gesangskabine (West) mit Glas, Mikrofon, ON AIR
    { const bx = -10.5, bz = -1.5, bw = 6, bd = 6;
      const glass = new T.MeshStandardMaterial({ color: '#9fd8ff', transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.3, depthWrite: false });
      const gw = new T.Mesh(new T.PlaneGeometry(bd, 3.4), glass); gw.rotation.y = Math.PI / 2; gw.position.set(bx + bw / 2, 1.7, bz); G.add(gw);
      const fr = E.box(0.12, 3.5, 0.12, M('#222', { metalness: 0.7 })); for (const fz of [bz - bd / 2, bz + bd / 2]) { const f2 = fr.clone(); f2.position.set(bx + bw / 2, 1.75, fz); G.add(f2); }
      const topB = E.box(0.12, 0.12, bd, M('#222', { metalness: 0.7 })); topB.position.set(bx + bw / 2, 3.45, bz); G.add(topB);
      for (const fz of [bz - bd / 2, bz + bd / 2]) { const sw = E.box(bw, 3.5, 0.15, wall); sw.position.set(bx, 1.75, fz); G.add(sw); a.colliders.push(E.rect(bx, fz, bw, 0.3)); }
      a.colliders.push(E.rect(bx + bw / 2, bz - 1.5, 0.3, 3));   // Glaswand mit Tür (unten frei)
      const ms = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 1.6, 8), M('#999', { metalness: 0.8 })); ms.position.set(bx, 0.8, bz + 1); G.add(ms);
      const mic = new T.Mesh(new T.CylinderGeometry(0.06, 0.05, 0.22, 14), M('#c0c6d8', { metalness: 0.9, roughness: 0.25 })); mic.position.set(bx, 1.62, bz + 1); G.add(mic);
      const pop = new T.Mesh(new T.CircleGeometry(0.15, 20), new T.MeshStandardMaterial({ color: '#111', transparent: true, opacity: 0.6, side: T.DoubleSide })); pop.position.set(bx + 0.22, 1.62, bz + 1); pop.rotation.y = Math.PI / 2; G.add(pop);
      const onAirM = glow('#ff2a3a', 0.4), onAir = new T.Mesh(new T.PlaneGeometry(1.4, 0.45), new T.MeshBasicMaterial({ map: E.canvasTex(256, 80, (g, w, h) => { g.fillStyle = '#300'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = E.font(48, 900); g.textAlign = 'center'; g.fillText('ON AIR', w / 2, 58); }), toneMapped: false, color: new T.Color(0.4, 0.4, 0.4) }));
      onAir.position.set(bx + bw / 2 + 0.02, 3.0, bz + 1.8); onAir.rotation.y = Math.PI / 2; G.add(onAir); a.onAir = onAir; void onAirM;
      const hp = new T.Mesh(new T.TorusGeometry(0.11, 0.025, 8, 20, Math.PI), M('#111')); hp.position.set(bx - 1.6, 1.25, bz - 2); G.add(hp);
      a.inter.push({ x: bx + 0.9, z: bz + 1, r: 1.3, kind: 'studioBooth', label: '🎤 In der Gesangskabine einsingen' });
      a.booth = { x: bx + 0.6, z: bz + 1 }; }

    // ------------------------------------------------ Lounge (Süd) mit Sofas, Plattenspieler, Jukebox, Goldene Schallplatten
    const sofa = await E.model('furn/sofa_02.glb', 2.6, { by: 'w' });
    for (const [x, z, ry] of [[-5, 7.4, Math.PI], [5, 7.4, Math.PI], [-9.5, 4, Math.PI / 2]]) { const s = sofa.clone(); s.position.set(x, 0, z); s.rotation.y = ry; G.add(s); a.colliders.push(E.rect(x, z, ry === Math.PI ? 2.6 : 1, ry === Math.PI ? 1 : 2.6)); a.inter.push({ x: x - Math.sin(ry) * 1.1, z: z - Math.cos(ry) * 1.1, r: 1.3, kind: 'venueSofa', sx: x - Math.sin(ry) * 0.2, sz: z - Math.cos(ry) * 0.2, ry: ry + Math.PI, label: '🛋️ Chillen und zuhören' }); }
    const table = E.box(2.2, 0.4, 1.1, M('#2a1a10', { roughness: 0.4 })); table.position.set(0, 0.2, 5.6); G.add(table); a.colliders.push(E.rect(0, 5.6, 2.3, 1.2));
    { const sb = E.box(3, 0.9, 0.8, M('#2a1a10', { roughness: 0.4 })); sb.position.set(11, 0.45, 8); G.add(sb); a.colliders.push(E.rect(11, 8, 3.1, 0.9));
      const deck = E.box(0.9, 0.12, 0.7, M('#0d0d12', { metalness: 0.5 })); deck.position.set(10.6, 0.96, 8); G.add(deck);
      const plat = new T.Group(); plat.position.set(10.5, 1.04, 8); G.add(plat);
      const rec = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 0.012, 40), M('#090909', { roughness: 0.25, metalness: 0.3 })); plat.add(rec); const lab = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.014, 24), M('#ffd45a')); plat.add(lab);
      const arm = E.box(0.03, 0.03, 0.42, M('#c0c6d8', { metalness: 0.9 })); arm.position.set(10.85, 1.1, 7.95); arm.rotation.y = 0.35; G.add(arm); a.platter = plat;
      a.inter.push({ x: 11, z: 6.9, r: 1.4, kind: 'studioVinyl', label: '💿 Plattenspieler: Zufallssong auflegen' }); }
    { const g = new T.Group(); g.position.set(-11.6, 0, 9.5); g.rotation.y = Math.PI / 2; G.add(g);
      const body = E.box(1.3, 1.9, 0.8, M('#2a0f3a', { metalness: 0.4, roughness: 0.3 })); body.position.y = 0.95; g.add(body);
      const scr = E.box(1.1, 0.7, 0.04, glow('#ffd45a', 1.3)); scr.position.set(0, 1.4, 0.41); g.add(scr);
      const s = E.neonSign('🎵 Jukebox', '#ffd45a', null, 1.8, 0.45); s.position.set(0, 2.25, 0.2); g.add(s);
      a.colliders.push(E.rect(-11.6, 9.5, 1, 1.5)); a.inter.push({ x: -10.4, z: 9.5, r: 1.5, kind: 'studioJukebox', label: '🎵 Jukebox: alle Releases & Songs' }); }
    for (let i = 0; i < 4; i++) { const sx = i < 2 ? -W / 2 + 0.1 : W / 2 - 0.1, z = -6 + (i % 2) * 6; const g = new T.Group(); g.position.set(sx, 3.3, z); g.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2; G.add(g);
      const fr = E.box(1.2, 1.5, 0.06, M('#0b0b10', { metalness: 0.7 })); g.add(fr); const disc = new T.Mesh(new T.CircleGeometry(0.42, 40), M('#e8b84a', { metalness: 1, roughness: 0.18 })); disc.position.set(0, 0.12, 0.04); g.add(disc);
      const lb = new T.Mesh(new T.PlaneGeometry(1, 0.22), new T.MeshBasicMaterial({ map: E.canvasTex(256, 56, (c2, w, h) => { c2.fillStyle = '#0b0b10'; c2.fillRect(0, 0, w, h); c2.fillStyle = '#ffd45a'; c2.font = E.font(22, 800); c2.textAlign = 'center'; c2.fillText(['GOLD', 'PLATIN', 'STREAMING', '100K'][i], w / 2, 36); }), toneMapped: false })); lb.position.set(0, -0.55, 0.04); g.add(lb); }
    // Pflanzen
    for (const [x, z] of [[-13.5, -10.5], [13.5, -10.5], [13.5, 10.5]]) { const pot = new T.Mesh(new T.CylinderGeometry(0.4, 0.3, 0.7, 16), M('#1a1a20')); pot.position.set(x, 0.35, z); G.add(pot); const lf = new T.Mesh(new T.IcosahedronGeometry(0.75, 1), M('#2f7a3a', { roughness: 0.9 })); lf.position.set(x, 1.3, z); lf.scale.y = 1.4; G.add(lf); a.colliders.push(E.rect(x, z, 0.9, 0.9)); }
    // EQ-Säulen am Boden entlang der Release-Wand
    a.eq = []; for (let i = 0; i < 24; i++) { const b = E.box(0.35, 1, 0.35, glow(['#a46cff', '#ff3d8b', '#ffd45a'][i % 3], 1.8)); b.castShadow = false; b.geometry.translate(0, 0.5, 0); b.position.set(-W / 2 + 1.4 + i * 1.18, 0, -D / 2 + 1); G.add(b); a.eq.push(b); }
    // Team und Gäste
    a.extraNpcs = [
      { look: { people: 'pc_rico' }, x: 2.5, z: 3.5, ry: Math.PI, kind: 'host', host: 'ricorewi', team: 'ricorewi', anim: 'talk', name: 'RicoReWi' },
      { look: { people: 'pc_c04' }, x: 9.5, z: 0.2, ry: -Math.PI / 2, kind: 'stand', anim: 'talk', name: 'Producer Noah', talk: 2 },
      { look: { people: 'pc_c14' }, x: -11, z: -2, ry: Math.PI / 2, kind: 'stand', anim: 'dance', name: 'Sängerin Sasha', talk: 5 },
      { look: { people: 'pc_c07' }, x: -5, z: 7.4, ry: Math.PI, kind: 'stand', anim: 'sit', name: 'Ella', talk: 3, y: 0 },
      { look: { people: 'pc_c08' }, x: 5.6, z: 7.4, ry: Math.PI, kind: 'stand', anim: 'sit', name: 'Sam', talk: 1, y: 0 }
    ];
    a.updates.push(tick);
    a.spawn = { x: 0, z: D / 2 - 3, ry: Math.PI };
    draw(0);
    return a;
  }
  // ------------------------------------------------ Anzeige und Animation
  let drawT = 0, coverFor = '', coverImg = null;
  function draw(t) {
    if (!A || !A.npT) return; const g = A.npT.image.getContext('2d'), w = 1024, h = 576, cur = RW.Music.current(), au = RW.Music.audio;
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1a0f2a'); gr.addColorStop(1, '#0a0610'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (!cur) { g.textAlign = 'center'; g.fillStyle = '#ffd45a'; g.font = E.font(64, 900); g.fillText('RicoReWi Music & Media', w / 2, 230); g.fillStyle = '#fff'; g.font = E.font(32, 600); g.fillText('🎵 Jukebox, Release-Wand oder Plattenspieler – leg los!', w / 2, 300); g.font = E.font(24, 500); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillText('Eigene Songs · Autoplay · Songtexte laufen mit', w / 2, 350); A.npT.needsUpdate = true; return; }
    if (coverFor !== cur.id) { coverFor = cur.id; coverImg = null; if (cur.c) { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { if (coverFor === cur.id) coverImg = im; }; im.src = RW.Music.cover(cur.c); } }
    if (coverImg) { g.save(); g.shadowColor = '#000'; g.shadowBlur = 30; g.drawImage(coverImg, 50, 70, 400, 400); g.restore(); } else { g.fillStyle = '#2a1a3a'; g.fillRect(50, 70, 400, 400); }
    g.textAlign = 'left'; g.fillStyle = '#ffd45a'; g.font = E.font(26, 800); g.fillText(au.paused ? '⏸ PAUSE' : '● NOW PLAYING', 490, 110);
    g.fillStyle = '#fff'; g.font = E.font(52, 900); g.fillText(cur.t.slice(0, 22), 490, 175); g.font = E.font(32, 600); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText((cur.a || cur.aa).slice(0, 30), 490, 222); g.font = E.font(24, 500); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillText(cur.al.slice(0, 40), 490, 258);
    const L = RW.Music.lines(), k = RW.Music.lyIdx();
    g.font = E.font(30, 800); for (let i = -1; i <= 2; i++) { const l = L[k + i]; if (!l) continue; g.fillStyle = i === 0 ? '#ffd45a' : 'rgba(255,255,255,' + (i < 0 ? 0.35 : 0.55) + ')'; g.fillText((l.x || '♪').slice(0, 34), 490, 340 + i * 42); }
    if (!L.length) { for (let i = 0; i < 26; i++) { const v = au.paused ? 0.1 : (Math.sin(t * 7 + i * 0.7) * 0.5 + 0.5) * (Math.sin(t * 2.3 + i) * 0.5 + 0.5); g.fillStyle = i % 2 ? '#a46cff' : '#ff3d8b'; g.fillRect(490 + i * 19, 420 - v * 120, 13, v * 120); } }
    const d = au.duration || cur.dur || 1, p = Math.min(1, (au.currentTime || 0) / d);
    g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(490, 470, 480, 8); g.fillStyle = '#ffd45a'; g.fillRect(490, 470, 480 * p, 8);
    const mm = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); g.font = E.font(20, 600); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillText(mm(au.currentTime || 0), 490, 505); g.textAlign = 'right'; g.fillText(mm(d), 970, 505);
    A.npT.needsUpdate = true;
  }
  function tick(dt, t) {
    if (!A || C.G.area !== A) return; const on = RW.Music.active() && !RW.Music.audio.paused;
    drawT -= dt; if (drawT <= 0) { drawT = 0.2; draw(t); }
    if (A.platter) A.platter.rotation.y += on ? dt * 3.5 : 0;
    A.eq.forEach((b, i) => { b.scale.y = on ? 0.3 + (Math.sin(t * 6 + i * 0.9) * 0.5 + 0.5) * (Math.sin(t * 2.1 + i * 0.4) * 0.5 + 0.5) * 2.6 : 0.15; });
    A.meters.forEach((b, i) => { b.scale.y = on ? 0.2 + Math.abs(Math.sin(t * (5 + i * 0.3) + i)) * 0.8 : 0.05; });
    A.leds.forEach((l, i) => { l.visible = Math.sin(t * 3 + i * 1.7) > -0.3; });
    if (A.onAir) A.onAir.material.color.setScalar(A.singing ? 1.6 + Math.sin(t * 6) * 0.3 : 0.4);
    if (A.singing) { const p = C.G.player; if (Math.hypot(p.pos.x - A.booth.x, p.pos.z - A.booth.z) > 1.3) { A.singing = false; const sec = (Date.now() - A.singFrom) / 1000; if (sec > 40 && C.S.studioDay !== C.today()) { C.S.studioDay = C.today(); C.spark(12, '🎤 Studio-Session'); C.save(); } else C.toast('🎧 Aufnahme beendet'); }
      else { const L = RW.Music.lines(), k = RW.Music.lyIdx(); if (k >= 0 && L[k] && L[k].x && A.lastLy !== k) { A.lastLy = k; C.bubble(p, '🎶 ' + L[k].x, 3); } if (p.fig.curName !== 'cheer' && p.fig.curName !== 'dance') p.fig.play(Math.floor(t / 4) % 2 ? 'dance' : 'cheer', { fade: 0.3 }); } }
  }
  RW.Studio = {
    init(ctx) { C = ctx; },
    build,
    onTrack() { drawT = 0; },
    onEnter(a) { if (a.id === 'musicstudio' && !RW.Music.active()) setTimeout(() => { if (C.G.area === a && !RW.Music.active()) { C.toast('🎵 Willkommen im RicoReWi Music & Media Studio – die neuesten Songs laufen!', 4000); RW.Music.load().then(L => RW.Music.playList(L.rels.flatMap(r => r.tracks).slice(0, 60), 0)).catch(() => C.toast('🎵 Die Musik ist gerade nicht erreichbar.')); } }, 1800); },
    act(it) {
      const a = C.G.area; if (!a || a.id !== 'musicstudio') return false;
      if (it.kind === 'studioJukebox') { RW.Music.open('rel'); return true; }
      if (it.kind === 'studioVinyl') { RW.Music.shuffleAll(); C.sfx(500); return true; }
      if (it.kind === 'studioWall') { const p = C.G.player, cv = (a.covers || []).filter(c => c.rel).sort((c1, c2) => Math.abs(c1.x - p.pos.x) - Math.abs(c2.x - p.pos.x))[0]; if (!cv) { RW.Music.open('rel'); return true; } RW.Music.load().then(L => RW.Music.playList(L.rel[cv.rel].tracks, 0)); return true; }
      if (it.kind === 'studioMix') { RW.Life.seat(7.6, -2, Math.PI / 2, 0.45, 'Am Mischpult', '🎚️', {}); if (!RW.Music.active()) RW.Music.shuffleAll(); C.toast('🎚️ Du mixt den Track – die Pegel tanzen!', 3000); RW.Life.effect && RW.Life.effect({ fun: 5 }); return true; }
      if (it.kind === 'studioBooth') { const p = C.G.player; p.pos.set(a.booth.x, 0, a.booth.z); p.ry = Math.PI / 2; a.singing = true; a.singFrom = Date.now(); a.lastLy = -1; if (!RW.Music.active()) RW.Music.shuffleAll(); C.toast('🔴 ON AIR – sing mit! (Laufen beendet die Aufnahme)', 3500); return true; }
      return false;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
