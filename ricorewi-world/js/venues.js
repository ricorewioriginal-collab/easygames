/* RicoReWi World – RicoReWi Kino (moderner Kinopalast mit Foyer, Snack-Theke, Programm und großem Saal) und
 * Karaoke-Bar „Mic Drop“ (Bühne, Mikrofon, Bar, Lounge, Portal zu SHOW ME YOUR VOICE) – Filme und Karaoke-Songs von
 * lizenzierten YouTube-Kanälen (Netzkino, Moviedome, weloadtv, Dzango, KinoCheck, Sing King, KaraFun) laufen über
 * youtube-nocookie auf echten Leinwänden im Raum (RW.Screen3D). Dazu: Visual Radio auf der Leinwand in jedem Radio-Club. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {};
  const $ = id => document.getElementById(id);
  let C, T, E, D, S3;
  const S = () => C.S;
  const PORTAL = 'https://www.ricorewi-radio.de';
  const glowM = (c, k) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k || 2), toneMapped: false });
  const LIB = {
    kino: { title: '🎬 RicoReWi Kino', what: 'Film', cats: [['', '🍿 Neu im Programm'], ['action', '💥 Action'], ['komoedie', '😂 Komödie'], ['horror', '👻 Horror'], ['thriller', '🔪 Thriller & Krimi'], ['drama', '🎭 Drama'], ['scifi', '🚀 Sci-Fi & Fantasy'], ['familie', '👨‍👩‍👧 Familie & Kinder'], ['liebe', '💘 Liebe'], ['western', '🤠 Western & Abenteuer'], ['doku', '🌍 Doku'], ['trailer', '🎞️ Trailer'], ['sonstige', '🎬 Weitere Filme']] },
    karaoke: { title: '🎤 Karaoke-Bar „Mic Drop“', what: 'Song', cats: [['', '🎶 Neue Songs'], ['deutsch', '🇩🇪 Deutsch'], ['pop', '⭐ Pop & Hits'], ['ballade', '🎹 Balladen'], ['duett', '👯 Duette'], ['disney', '🏰 Film & Musical'], ['weihnacht', '🎄 Weihnachten']] }
  };
  // ---------------------------------------------------------------- Server-Bibliothek
  const cache = {};
  function libCall(lib, cat, q) {
    const k = lib + '|' + (cat || '') + '|' + (q || ''); if (cache[k] && Date.now() - cache[k].at < 300000) return Promise.resolve(cache[k].j);
    return RW.Online.call('world_yt_lib&lib=' + lib + '&cat=' + encodeURIComponent(cat || '') + '&q=' + encodeURIComponent(q || ''), null, 20000).then(j => { if (j && j.status === 'ok') cache[k] = { j, at: Date.now() }; return j; }).catch(() => null);
  }
  // ---------------------------------------------------------------- Sitzreihen (Stadion-Bestuhlung) – wie im ESC-Kino
  function seating(a, o) {
    const G = a.group, rows = [];
    for (let r = 0; r < o.rows; r++) rows.push({ z: o.z0 + r * o.dz, h: r * o.rh });
    const topH = (o.rows - 1) * o.rh, lz0 = rows[o.rows - 1].z + o.dz / 2;
    a.groundAt = (x, z) => { if (Math.abs(x) > o.halfW) return 0; if (z < o.z0 - o.dz / 2 || z >= o.rampZ1) return 0; if (z >= o.rampZ0) return topH * (o.rampZ1 - z) / (o.rampZ1 - o.rampZ0); if (z >= lz0) return topH; return rows[Math.max(0, Math.min(o.rows - 1, Math.round((z - o.z0) / o.dz)))].h; };
    const stepM = new T.MeshStandardMaterial({ color: o.step || '#14161f', roughness: 0.9, envMapIntensity: 0.15 });
    for (let r = 1; r < o.rows; r++) { const b = E.box(o.halfW * 2, rows[r].h, o.dz, stepM); b.position.set(0, rows[r].h / 2, rows[r].z); G.add(b); }
    { const b = E.box(o.halfW * 2, topH, o.rampZ0 - lz0, stepM); b.position.set(0, topH / 2, (lz0 + o.rampZ0) / 2); G.add(b); }
    const nSt = Math.max(3, Math.round((o.rampZ1 - o.rampZ0) / 0.5));
    for (let k = 0; k < nSt; k++) { const h2 = topH * (nSt - k) / nSt, z = o.rampZ0 + (k + 0.5) * (o.rampZ1 - o.rampZ0) / nSt, b = E.box(o.halfW * 2, h2, (o.rampZ1 - o.rampZ0) / nSt, stepM); b.position.set(0, h2 / 2, z); G.add(b);
      const st = E.box(o.halfW * 2, 0.03, 0.04, glowM(o.glow || '#22d3ee', 1.6)); st.castShadow = false; st.position.set(0, h2 + 0.01, z - (o.rampZ1 - o.rampZ0) / nSt / 2); G.add(st); }
    for (let r = 1; r < o.rows; r++) for (const x of [-o.halfW + 1.2, 0, o.halfW - 1.2]) { const st = E.box(1.4, 0.03, 0.04, glowM(o.glow2 || '#ffd45a', 1.8)); st.castShadow = false; st.position.set(x, rows[r].h + 0.01, rows[r].z - o.dz / 2 + 0.02); G.add(st); }
    const seatM = new T.MeshStandardMaterial({ color: o.seat || '#2a3140', roughness: 0.8, envMapIntensity: 0.3 }), metal = new T.MeshStandardMaterial({ color: '#202232', metalness: 0.8, roughness: 0.3 });
    const seatG = new T.BoxGeometry(0.72, 0.45, 0.66); seatG.translate(0, 0.25, 0); const backG = new T.BoxGeometry(0.74, 0.95, 0.16); backG.translate(0, 0.9, 0.35);
    const armG = new T.BoxGeometry(0.13, 0.09, 0.66); armG.translate(0, 0.66, 0); const cupG = new T.CylinderGeometry(0.05, 0.05, 0.03, 10); cupG.translate(0, 0.71, -0.22);
    const per = o.perSide, nS = o.rows * per * 2, nA = o.rows * (per + 1) * 2;
    const seats = new T.InstancedMesh(seatG, seatM, nS), backs = new T.InstancedMesh(backG, seatM, nS), arms = new T.InstancedMesh(armG, metal, nA), cups = new T.InstancedMesh(cupG, glowM(o.glow || '#22d3ee', 1.2), nA), m4 = new T.Matrix4();
    const list = []; let k = 0, ka = 0;
    rows.forEach((row, r) => {
      for (const sx of [-1, 1]) {
        for (let i = 0; i < per; i++) { const x = sx * (o.sx0 + i * o.sdx); m4.makeTranslation(x, row.h, row.z); seats.setMatrixAt(k, m4); backs.setMatrixAt(k, m4); k++; list.push({ x, z: row.z, y: row.h, r, shelf: { x: x + o.sdx / 2, y: row.h + 0.72, z: row.z - 0.22 }, busy: false }); }
        for (let i = 0; i <= per; i++) { m4.makeTranslation(sx * (o.sx0 - o.sdx / 2 + i * o.sdx), row.h, row.z); arms.setMatrixAt(ka, m4); cups.setMatrixAt(ka, m4); ka++; }
        { const rc = E.rect(sx * (o.sx0 + (per - 1) * o.sdx / 2), row.z + 0.1, per * o.sdx, 0.85); rc.nocam = true; a.colliders.push(rc); }
      }
      for (const x of [0, -o.halfW + 1.2, o.halfW - 1.2]) a.inter.push({ x, z: row.z, r: 1.1, kind: 'venueSeat', row: r, label: '🍿 Platz nehmen (Reihe ' + (r + 1) + ')' });
    });
    seats.castShadow = backs.castShadow = arms.castShadow = false; G.add(seats, backs, arms, cups);
    a.seatList = list;
    return list;
  }
  async function fans(a, list, share, seed) {
    const chosen = list.filter((s, i) => (i * 7919 + seed) % 100 < share * 100); chosen.forEach(s => { s.busy = true; });
    const bk = await RW.Crowd.bake({ n: [6, 9, 12][E.q], sit: true, seed });
    const cc = RW.Crowd.cards(bk, chosen.map(s => ({ x: s.x, y: s.y, z: s.z, ry: Math.PI })), { sit: true, tint: '#d8d4e6' });
    a.group.add(cc.mesh); a.updates.push((dt, t) => cc.update(t));
  }
  function sit(a, it) {
    const p = C.G.player, free = a.seatList.filter(s => s.r === it.row && !s.busy).sort((x1, x2) => Math.abs(x1.x - p.pos.x) - Math.abs(x2.x - p.pos.x))[0];
    if (!free) { C.toast('Reihe ' + (it.row + 1) + ' ist voll – versuch eine andere!'); return; }
    if (a.mySeat) a.mySeat.busy = false; free.busy = true; a.mySeat = free;
    RW.Life.seat(free.x, free.z + 0.05, Math.PI, free.y + 0.45, a.id === 'kino' ? 'Im Kino' : 'Platz', '🍿', { shelf: free.shelf, screen: a.scrInfo });
    C.G.cinemaFree = false; C.G.cam.yaw = 0; C.G.cam.pitch = 0.32; C.G.cam.dist = 1.9;
    C.toast(a.screen3d && a.screen3d.on ? '🍿 Viel Spaß! Snacks kannst du auf die Ablage stellen.' : '🍿 Gemütlich! Am Programm-Terminal startest du einen ' + LIB[a.lib].what + '.');
  }
  function posterTex(title, sub, c1, c2) {
    return E.canvasTex(256, 384, (g) => { const gr = g.createLinearGradient(0, 0, 256, 384); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, 256, 384);
      g.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 24; i++) { g.beginPath(); g.arc((i * 73) % 256, (i * 131) % 384, 2 + (i % 4), 0, 7); g.fill(); }
      g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = E.font(34, 900); wrap(g, title, 128, 170, 220, 38); g.font = E.font(18, 600); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillText(sub, 128, 350); });
  }
  function wrap(g, s, x, y, max, lh) { const words = String(s).split(' '); let line = '', yy = y, n = 0; for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > max && line) { g.fillText(line, x, yy); yy += lh; line = w; if (++n > 3) return; } else line = t; } g.fillText(line, x, yy); }
  /** Vorschaubild des Videos als Plakat (falls das Bild nicht geladen werden darf, bleibt das gemalte Plakat) */
  function thumbOnto(mesh, id) {
    new T.TextureLoader().setCrossOrigin('anonymous').load('https://i.ytimg.com/vi/' + id + '/hqdefault.jpg', tex => { tex.encoding = T.sRGBEncoding; mesh.material.map = tex; mesh.material.needsUpdate = true; }, undefined, () => { });
  }
  const shortTitle = t => String(t).replace(/\s*[\(\[|].*$/, '').replace(/\s*-\s*(ganzer film|full movie).*$/i, '').trim().slice(0, 60) || t;

  // ---------------------------------------------------------------- RicoReWi Kino
  async function buildKino() {
    const W = 40, Dp = 64, H = 14;
    const floor = E.pbr('marble', 5, { rough: 0.25, color: '#15171f', envI: 0.4 });
    const wall = new T.MeshStandardMaterial({ color: '#10131c', roughness: 0.85, envMapIntensity: 0.15 });
    const a = E.interior('kino', W, Dp, H, { floor, wall, hemiI: 0.32, hemiS: '#9ab8ff', hemiG: '#141826', ceil: '#07080d', quiet: true });
    const G = a.group; a.bg = '#04050a'; a.fog = [50, 130]; a.quiet = true; a.lib = 'kino';
    // Saal: Leinwand 20 × 11,25, Leuchtrahmen, Akustik-Paneele, LED-Linien, Stadion-Bestuhlung, Sternenhimmel
    const scr = { x: 0, y: 7.4, z: -31.7, w: 20, h: 11.25 };
    const poster = E.canvasTex(1280, 720, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#051a2e'); gr.addColorStop(1, '#1d0b33'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#22d3ee'; g.font = E.font(48, 800); g.fillText('RICOREWI KINO · SAAL 1', w / 2, 220); g.fillStyle = '#fff'; g.font = E.font(92, 900); g.fillText('Gleich geht’s los 🍿', w / 2, 360); g.font = E.font(38, 600); g.fillText('Film am Programm-Terminal auswählen', w / 2, 460); g.font = E.font(26, 500); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillText('Filme von Netzkino, Moviedome, weloadtv, Dzango und KinoCheck – über YouTube', w / 2, 620); });
    a.screen3d = S3.create(a, Object.assign({ poster, px: 1280 }, scr)); a.scrInfo = scr;
    const metal = new T.MeshStandardMaterial({ color: '#1b1e2a', metalness: 0.8, roughness: 0.3 });
    const fr = E.box(scr.w + 0.6, scr.h + 0.6, 0.3, metal); fr.position.set(0, scr.y, scr.z - 0.2); G.add(fr);
    for (const [w, h, x, y] of [[scr.w + 0.7, 0.08, 0, scr.h / 2 + 0.32], [scr.w + 0.7, 0.08, 0, -scr.h / 2 - 0.32]]) { const s = E.box(w, h, 0.05, glowM('#22d3ee', 2)); s.castShadow = false; s.position.set(0, scr.y + y, scr.z - 0.02); G.add(s); }
    const panelM = [new T.MeshStandardMaterial({ color: '#1a2233', roughness: 0.95, envMapIntensity: 0.1 }), new T.MeshStandardMaterial({ color: '#232b3f', roughness: 0.95, envMapIntensity: 0.1 })];
    for (const sx of [-1, 1]) for (let i = 0; i < 12; i++) { const p = E.box(0.25, 6, 2.6, panelM[i % 2]); p.position.set(sx * 19.8, 5.5, -30 + i * 3.2); G.add(p);
      const l = E.box(0.06, 0.06, 2.6, glowM(i % 3 ? '#22d3ee' : '#ff3df0', 1.6)); l.castShadow = false; l.position.set(sx * 19.6, 2.3, -30 + i * 3.2); G.add(l); }
    seating(a, { rows: 8, z0: -22, dz: 2.0, rh: 0.32, perSide: 14, sx0: 1.7, sdx: 0.9, halfW: 19.6, rampZ0: -3, rampZ1: 1, seat: '#2b3346', glow: '#22d3ee' });
    { const n = 360, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 38; pos[i * 3 + 1] = 13.6; pos[i * 3 + 2] = -31 + Math.random() * 32; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); G.add(new T.Points(g, new T.PointsMaterial({ size: 0.06, color: new T.Color(2, 2.2, 2.6), toneMapped: false }))); }
    // Trennwand zum Foyer mit zwei Durchgängen und „Saal 1“
    for (const [x, w] of [[-14.5, 11], [0, 12], [14.5, 11]]) { if (x === 0) continue; const b = E.box(w, H, 0.4, wall); b.position.set(x, H / 2, 3.2); G.add(b); a.colliders.push(E.rect(x, 3.2, w, 0.6)); }
    { const b = E.box(12, H - 5, 0.4, wall); b.position.set(0, H - (H - 5) / 2, 3.2); G.add(b); }
    for (const x of [-7.5, 7.5]) { const f = E.box(3.2, 0.1, 0.1, glowM('#22d3ee', 2)); f.position.set(x, 4.6, 3.45); G.add(f); }
    { const s = E.neonSign('SAAL 1', '#22d3ee', null, 4, 0.8); s.position.set(0, 7, 3.45); G.add(s); }
    // Foyer: Snack-Theke, Programm-Terminals, Plakatwand „Jetzt im Kino“, Sitzgruppen, großes Neon
    { const g = new T.Group(); g.position.set(-13, 0, 16); G.add(g); const b = E.box(6, 1.1, 1.3, new T.MeshStandardMaterial({ color: '#0e1622', metalness: 0.4, roughness: 0.3 })); b.position.y = 0.55; g.add(b);
      const t = E.box(6.1, 0.06, 1.4, glowM('#22d3ee', 1.4)); t.position.y = 1.12; g.add(t);
      const pop = RW.Snacks.model('popcorn'); pop.scale.setScalar(2.4); pop.position.set(-2, 1.15, 0); g.add(pop);
      for (const [kd, x] of [['nachos', -0.6], ['drink', 0.5], ['hotdog', 1.4], ['icecream', 2.3]]) { const m = RW.Snacks.model(kd); m.scale.setScalar(1.8); m.position.set(x, 1.15, 0); g.add(m); }
      const s = E.neonSign('Snacks & Drinks', '#ffd45a', null, 4, 0.7); s.position.set(0, 3.2, 0); g.add(s);
      a.colliders.push(E.rect(-13, 16, 6.2, 1.6)); a.inter.push({ x: -13, z: 17.6, r: 2, kind: 'snackShop', title: '🍿 Kino-Snacks', kinds: ['popcorn', 'nachos', 'drink', 'hotdog', 'icecream'], label: '🍿 Snacks & Getränke kaufen' }); }
    const term = (x, z, ry) => { const g = new T.Group(); g.position.set(x, a.groundAt ? a.groundAt(x, z) : 0, z); g.rotation.y = ry; G.add(g);
      const b = E.box(1.3, 1.1, 0.6, metal); b.position.y = 0.55; g.add(b); const sc = E.box(1.2, 0.75, 0.05, glowM('#22d3ee', 1.2)); sc.position.set(0, 1.5, -0.05); sc.rotation.x = -0.25; g.add(sc);
      const s = E.neonSign('Programm', '#22d3ee', null, 2, 0.45); s.position.set(0, 2.3, 0); g.add(s);
      a.colliders.push(E.rect(x, z, 1.4, 1.4)); a.inter.push({ x: x + Math.sin(ry) * 1.2, z: z + Math.cos(ry) * 1.2, r: 1.5, kind: 'venueLib', label: '🎬 Programm: Filme nach Kategorien, Suche' }); };
    term(13, 16, 0); term(-6, 6, 0); term(6, 6, 0);
    // Kinokasse: Karten fürs heutige Programm kaufen – beim Betreten von Saal 1 startet der Film automatisch
    { const g = new T.Group(); g.position.set(14.2, 0, 10.5); g.rotation.y = -Math.PI / 2; G.add(g);
      const desk = E.box(4.4, 1.15, 1.1, new T.MeshStandardMaterial({ color: '#141a2a', metalness: 0.5, roughness: 0.3 })); desk.position.y = 0.58; g.add(desk);
      const top = E.box(4.5, 0.06, 1.2, glowM('#ffd45a', 1.5)); top.position.y = 1.18; g.add(top);
      const glass = new T.Mesh(new T.PlaneGeometry(4.2, 1.1), new T.MeshStandardMaterial({ color: '#9fe8ff', transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.4 })); glass.position.set(0, 1.8, 0.45); g.add(glass);
      const tix = E.box(0.5, 0.02, 0.25, new T.MeshStandardMaterial({ color: '#ffd45a' })); for (let i = 0; i < 4; i++) { const tt = tix.clone(); tt.position.set(-1.4 + i * 0.12, 1.22 + i * 0.02, 0.2); tt.rotation.y = i * 0.2; g.add(tt); }
      const s2 = E.neonSign('🎟️ Kinokasse', '#ffd45a', null, 3.6, 0.8); s2.position.set(0, 3.3, 0.1); g.add(s2);
      a.progTex = E.canvasTex(512, 320, () => {}); const pb = new T.Mesh(new T.PlaneGeometry(4.2, 2.6), new T.MeshBasicMaterial({ map: a.progTex, toneMapped: false })); pb.position.set(0, 5.1, -0.2); g.add(pb);
      a.colliders.push(E.rect(14.2, 10.5, 1.4, 4.6)); a.inter.push({ x: 12.6, z: 10.5, r: 1.8, kind: 'kinoKasse', label: '🎟️ Kinokarten kaufen (Film startet in Saal 1)' });
      a.extraNpcs = (a.extraNpcs || []).concat([{ look: { people: 'pc_c09' }, x: 15.0, z: 10.5, ry: -Math.PI / 2, kind: 'stand', anim: 'talk', name: 'Kassiererin Lena', talk: 3 }]); }
    a.posters = [];
    for (let i = 0; i < 8; i++) { const sx = i < 4 ? -1 : 1, j = i % 4, m = new T.Mesh(new T.PlaneGeometry(2.2, 3.3), new T.MeshBasicMaterial({ map: posterTex('Bald im Kino', 'RICOREWI KINO', ['#22d3ee', '#ff3df0', '#ffd45a', '#a46cff'][i % 4], '#0a0d18'), toneMapped: false, color: new T.Color(0.95, 0.95, 0.95) }));
      const z = 9 + j * 5; m.position.set(sx * 19.85, 3.4, z); m.rotation.y = -sx * Math.PI / 2; G.add(m);
      const f = E.box(0.06, 3.5, 2.4, glowM('#22d3ee', 1.3)); f.castShadow = false; f.position.set(sx * 19.9, 3.4, z); G.add(f); a.posters.push(m);
      a.inter.push({ x: sx * 18.6, z, r: 1.4, kind: 'venuePoster', idx: i, label: '🎞️ Plakat ansehen' }); }
    { const s = E.neonSign('RICOREWI KINO', '#22d3ee', null, 12, 1.8); s.position.set(0, 10, 31.8); s.rotation.y = Math.PI; G.add(s); }
    const sofa = await E.model('furn/sofa_02.glb', 2.6, { by: 'w' });
    for (const [x, z, ry] of [[6, 22, Math.PI], [-6, 22, Math.PI], [13, 26, -Math.PI / 2]]) { const s = sofa.clone(); s.position.set(x, 0, z); s.rotation.y = ry; G.add(s); a.colliders.push(E.rect(x, z, ry === Math.PI ? 2.6 : 1, ry === Math.PI ? 1 : 2.6)); a.inter.push({ x: x - Math.sin(ry) * 1.1, z: z - Math.cos(ry) * 1.1, r: 1.2, kind: 'venueSofa', sx: x, sz: z, ry: ry + Math.PI, label: '🛋️ Hinsetzen und chillen' }); }
    const lightL = new T.PointLight('#9fe8ff', 0.8, 30, 1.6); lightL.position.set(0, 8, 18); G.add(lightL);
    await fans(a, a.seatList, 0.45, 3100);
    a.updates.push(tick);
    a.spawn = { x: 0, z: 27, ry: Math.PI };
    refreshPosters(a);
    return a;
  }
  // ---------------------------------------------------------------- Kinokasse und Tagesprogramm
  const dayNum = () => Math.floor((Date.now() / 864e5) + 1 / 24);
  async function program() {
    const j = await libCall('kino', '', ''); if (!j || !j.items || !j.items.length) return [];
    const it = j.items.slice(), out = []; let r = dayNum() * 7919;
    while (out.length < Math.min(5, it.length)) { r = (r * 16807) % 2147483647; out.push(it.splice(r % it.length, 1)[0]); }
    return out;
  }
  function drawProgram(a, list) {
    if (!a.progTex) return; const g = a.progTex.image.getContext('2d'), w = 512, h = 320;
    g.fillStyle = '#0a0d18'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd45a'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#ffd45a'; g.font = E.font(30, 900); g.textAlign = 'center'; g.fillText('HEUTE IM PROGRAMM', w / 2, 44);
    g.textAlign = 'left'; g.font = E.font(21, 700);
    list.slice(0, 5).forEach((v, i) => { g.fillStyle = ['#22d3ee', '#ff3df0', '#ffd45a', '#a46cff', '#6cff8a'][i]; g.fillText('🎬 ' + String(18 + i) + ':' + (i % 2 ? '30' : '00'), 20, 92 + i * 46); g.fillStyle = '#fff'; g.fillText(shortTitle(v.t).slice(0, 30), 132, 92 + i * 46); });
    g.fillStyle = 'rgba(255,255,255,.7)'; g.font = E.font(17, 600); g.textAlign = 'center'; g.fillText('Karte 3 ✨ · Film startet beim Betreten von Saal 1', w / 2, h - 18);
    a.progTex.needsUpdate = true;
  }
  async function kasse(a) {
    const list = await program(); drawProgram(a, list);
    if (!list.length) return C.toast('🎟️ Das Programm wird gerade geladen – gleich noch einmal versuchen.');
    const t = S().kinoTicket;
    const head = t && t.day === dayNum() && !t.used ? 'Du hast schon eine Karte für „' + shortTitle(t.t) + '“. Neue Karte kaufen?' : 'Welchen Film möchtest du sehen? Die Karte kostet 3 Funken – der Film startet automatisch, sobald du Saal 1 betrittst.';
    RW.Life.choice('🎟️ Kinokasse – heute im Programm', head, list.map((v, i) => ({ label: '🎬 ' + (18 + i) + ':' + (i % 2 ? '30' : '00') + ' · ' + shortTitle(v.t).slice(0, 40) + ' – 3 ✨', primary: i === 0, run: () => {
      if (S().sparks < 3) { C.toast('Dir fehlen ' + (3 - S().sparks) + ' Funken ✨'); return; }
      S().sparks -= 3; S().kinoTicket = { id: v.id, t: v.t, s: v.s, day: dayNum() }; C.hud(); C.save(); C.openPanel(null); C.sfx(760);
      C.toast('🎟️ Karte für „' + shortTitle(v.t) + '“ – ab in Saal 1, der Film startet beim Betreten. Popcorn nicht vergessen! 🍿', 5000);
      kinoChat('Kassiererin Lena', 'Viel Spaß im Saal 1! 🍿');
    } })).concat([{ label: 'Lieber selbst einen Film aussuchen', run: () => { C.openPanel(null); openLib('kino'); } }]));
  }
  function ticketCheck(a) {
    const t = S().kinoTicket, p = C.G.player; if (!t || t.used || t.day !== dayNum() || !a.screen3d) return;
    if (p.pos.z > 2.6 || Math.abs(p.pos.x) > 19) return;
    t.used = true; C.save();
    C.toast('🎟️ Karte gescannt – „' + shortTitle(t.t) + '“ beginnt! Such dir einen Platz 🍿', 5000);
    play(a, { id: t.id, t: t.t, s: t.s });
    setTimeout(() => kinoChat(pickName(), 'Endlich geht\'s los! 🎬'), 2500);
  }
  // ---------------------------------------------------------------- Kino-Chat: echte Spieler schreiben (Y), die Zuschauer reagieren
  const NPC_IDLE = { kino: ['Psst, gleich kommt die beste Szene 🤫', 'Wie gut ist das bitte 😍', 'Hat jemand Taschentücher? 🥲', 'Ich liebe dieses Kino ❤️', 'Wer hat das Popcorn geklaut? 🍿😄', 'Die Musik ist so stark 🎶', 'Uff, spannend! 😬', 'Den muss ich nochmal sehen 🔁'],
    karaoke: ['Zugabe! 👏', 'Wer singt als Nächstes? 🎤', 'Den Song liebe ich! 🎶', 'Lauter! 🔊', 'Gänsehaut 😍', 'Alle zusammen! 🙌'] };
  const REPLIES = [[/popcorn|nacho|snack|hunger|essen/i, ['Ich hol gleich Nachschub 🍿', 'Teilst du? 😄', 'Popcorn ist Pflicht im Kino! 🍿']], [/geil|cool|super|toll|mega|krass|liebe|schön|nice|stark|wow/i, ['Finde ich auch! 🔥', 'Absolut! 😍', 'Bester Abend heute ✨']],
    [/langweilig|öde|doof|schlecht|müde/i, ['Gib ihm noch 10 Minuten 😅', 'Ich find\'s spannend!', 'Warte ab, gleich kommt\'s! 👀']], [/hallo|hi\b|hey|moin|servus|grüß/i, ['Hey! 👋 Gute Plätze hast du!', 'Hi! Schön, dass du da bist 🍿', 'Moin! 😊']],
    [/haha|lol|😂|🤣|witzig|lustig/i, ['😂😂', 'Ich lach mich weg!', 'Haha, genau! 😆']], [/angst|gruselig|horror|creepy/i, ['Ich halt mir die Augen zu 🙈', 'Bloß nicht hinsehen 😱']], [/psst|leise|ruhe/i, ['Pssst 🤫', '🤐']],
    [/sing|song|lied|zugabe/i, ['Zugabe! 👏', 'Du singst super! 🎤']], [/\?/, ['Gute Frage – ich glaub, das kommt gleich 👀', 'Keine Ahnung, aber ich bin gespannt!', 'Frag mich nach dem Film nochmal 😄']]];
  const KC = { t: 20, busy: 0 };
  const pickName = () => { const N = (RW.Data && RW.Data.NAMES) || ['Lena', 'Kai']; return N[(Math.random() * N.length) | 0]; };
  function kinoChat(name, text) { C.chatLine && C.chatLine((C.G.area && C.G.area.lib === 'karaoke' ? '🎤 ' : '🍿 ') + name, text); }
  function onChat(name, text, me) {
    const a = C.G.area; if (!a || !a.lib || KC.busy > 2) return;
    const rule = REPLIES.find(r => r[0].test(text)), L = rule ? rule[1] : NPC_IDLE[a.lib] || NPC_IDLE.kino, n = 1 + (Math.random() < 0.35 ? 1 : 0);
    for (let i = 0; i < n; i++) { KC.busy++; setTimeout(() => { KC.busy--; if (C.G.area === a) kinoChat(pickName(), (me ? '' : '@' + name + ' ') + L[(Math.random() * L.length) | 0]); }, 1600 + i * 2200 + Math.random() * 1500); }
  }
  function chatTick(dt, a) {
    if (!a.lib || !a.screen3d || !a.screen3d.on) return;
    KC.t -= dt; if (KC.t > 0) return; KC.t = 30 + Math.random() * 45;
    const L = NPC_IDLE[a.lib] || NPC_IDLE.kino; kinoChat(pickName(), L[(Math.random() * L.length) | 0]);
  }
  function refreshPosters(a) {
    libCall('kino', '', '').then(j => {
      if (!j || !j.items) return;
      j.items.slice(0, a.posters.length).forEach((v, i) => { const m = a.posters[i]; m.material.map = posterTex(shortTitle(v.t), 'JETZT IM KINO', ['#22d3ee', '#ff3df0', '#ffd45a', '#a46cff'][i % 4], '#0a0d18'); m.material.needsUpdate = true; m.userData.v = v; thumbOnto(m, v.id); });
      if (C.G.areas.city && C.G.areas.city.kinoMarquee && j.items[0]) marquee(C.G.areas.city.kinoMarquee, j.items.slice(0, 3));
    });
  }
  function marquee(tex, list) {
    const g = tex.userData.g, w = tex.image.width, h = tex.image.height; g.fillStyle = '#050810'; g.fillRect(0, 0, w, h);
    g.textAlign = 'center'; g.fillStyle = '#22d3ee'; g.font = E.font(30, 800); g.fillText('HEUTE IM KINO', w / 2, 44);
    g.fillStyle = '#fff'; list.forEach((v, i) => { g.font = E.font(i ? 24 : 34, i ? 600 : 900); g.fillText(shortTitle(v.t).slice(0, 34), w / 2, 92 + i * 40); }); tex.needsUpdate = true;
  }

  // ---------------------------------------------------------------- Karaoke-Bar „Mic Drop“
  async function buildKaraoke() {
    const W = 28, Dp = 26, H = 7.5;
    const floor = E.pbr('marble', 3, { rough: 0.3, color: '#1c1424', envI: 0.4 });
    const wall = new T.MeshStandardMaterial({ color: '#1a0f26', roughness: 0.9, envMapIntensity: 0.15 });
    const a = E.interior('karaoke', W, Dp, H, { floor, wall, hemiI: 0.38, hemiS: '#d0a0ff', hemiG: '#1a0a20', ceil: '#0a0610', quiet: true });
    const G = a.group; a.bg = '#06040a'; a.fog = [30, 80]; a.quiet = true; a.lib = 'karaoke';
    // Bühne mit Mikrofon, Leinwand dahinter
    const stageM = new T.MeshStandardMaterial({ color: '#120c1c', metalness: 0.4, roughness: 0.35 });
    const st = E.box(12, 0.5, 4.5, stageM); st.position.set(0, 0.25, -10.2); G.add(st);
    const edge = E.box(12.05, 0.06, 0.08, glowM('#ff3df0', 2.4)); edge.castShadow = false; edge.position.set(0, 0.5, -7.95); G.add(edge);
    a.groundAt = (x, z) => Math.abs(x) < 6 && z > -12.45 && z < -7.95 ? 0.5 : 0;
    const scr = { x: 0, y: 4.25, z: -12.75, w: 8.8, h: 4.95 };
    const poster = E.canvasTex(1280, 720, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#2a0a3a'); gr.addColorStop(1, '#0a1a3a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#ff3df0'; g.font = E.font(64, 900); g.fillText('MIC DROP KARAOKE', w / 2, 260); g.fillStyle = '#fff'; g.font = E.font(42, 700); g.fillText('Song an der Jukebox auswählen 🎤', w / 2, 380); g.font = E.font(28, 500); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText('Karaoke-Videos von Sing King und KaraFun – über YouTube', w / 2, 560); });
    a.screen3d = S3.create(a, Object.assign({ poster, px: 1280 }, scr)); a.scrInfo = scr;
    { const f = E.box(scr.w + 0.4, scr.h + 0.4, 0.2, new T.MeshStandardMaterial({ color: '#111', metalness: 0.7 })); f.position.set(0, scr.y, scr.z - 0.12); G.add(f); }
    const micM = new T.MeshStandardMaterial({ color: '#cfd3da', metalness: 0.9, roughness: 0.25 });
    const mic = new T.Group(); mic.position.set(0, 0.5, -9); G.add(mic);
    const pole = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 1.45, 8), micM); pole.position.y = 0.72; mic.add(pole);
    const base = new T.Mesh(new T.CylinderGeometry(0.22, 0.25, 0.04, 16), micM); base.position.y = 0.02; mic.add(base);
    const head = new T.Mesh(new T.SphereGeometry(0.06, 12, 10), new T.MeshStandardMaterial({ color: '#333', metalness: 0.6, roughness: 0.6 })); head.position.y = 1.5; mic.add(head);
    a.inter.push({ x: 0, z: -8.3, r: 1.6, kind: 'karaokeSing', label: '🎤 Ans Mikro – mitsingen!' });
    // Diskokugel, Lichter
    const ball = new T.Mesh(new T.IcosahedronGeometry(0.55, 2), new T.MeshStandardMaterial({ color: '#ffffff', metalness: 1, roughness: 0.15, flatShading: true, envMapIntensity: 2.5 })); ball.position.set(0, H - 1.2, -2); G.add(ball);
    const beams = [];
    for (let i = 0; i < 8; i++) { const geo = new T.ConeGeometry(0.9, 6.5, 18, 1, true); geo.translate(0, -3.25, 0); const m = new T.MeshBasicMaterial({ color: new T.Color(['#ff3df0', '#22d3ee', '#ffd45a', '#a46cff'][i % 4]), transparent: true, opacity: 0.1, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false }); RW.Echt.strahl(m); const b = new T.Mesh(geo, m); b.position.set(-9 + i * 2.6, H - 0.2, -6 + (i % 2) * 6); G.add(b); beams.push(b); }
    const spot = new T.SpotLight('#ffe8ff', 1.6, 18, 0.3, 0.5, 1.5); spot.position.set(0, H - 0.3, -4); spot.target.position.set(0, 0.5, -9); G.add(spot, spot.target); a.spot = spot;
    a.updates.push((dt, t) => { ball.rotation.y = t * 0.6; beams.forEach((b, i) => { b.rotation.z = Math.sin(t * 0.8 + i) * 0.5; b.rotation.x = Math.cos(t * 0.6 + i * 1.3) * 0.4; }); spot.intensity = a.singing ? 2.6 + Math.sin(t * 6) * 0.4 : 1.4; });
    // Neon, Bar mit Hockern, Lounge, Jukebox
    { const s = E.neonSign('MIC DROP', '#ff3df0', null, 7, 1.4); s.position.set(-8.5, 5.3, -12.85); G.add(s); const s2 = E.neonSign('KARAOKE', '#22d3ee', null, 6, 1.1); s2.position.set(8.5, 5.4, -12.85); G.add(s2); }
    const wood = E.pbr('wood', 2, { rough: 0.45, color: '#3a2a3a' });
    { const bar = E.box(1.4, 1.15, 9, wood); bar.position.set(12.3, 0.58, 3); G.add(bar); a.colliders.push(E.rect(12.3, 3, 1.6, 9.2));
      const top = E.box(1.6, 0.08, 9.2, new T.MeshStandardMaterial({ color: '#111', metalness: 0.4, roughness: 0.15 })); top.position.set(12.3, 1.2, 3); G.add(top);
      const gl = E.box(0.05, 0.06, 9, glowM('#ff3df0', 2)); gl.position.set(11.56, 0.1, 3); G.add(gl);
      for (let i = 0; i < 3; i++) { const m = RW.Snacks.model('drink'); m.position.set(12.3, 1.24, 0 + i * 2.5); G.add(m); }
      a.inter.push({ x: 10.6, z: 3, r: 2, kind: 'snackShop', title: '🍹 Bar', kinds: ['drink', 'nachos', 'popcorn', 'icecream'], label: '🍹 An der Bar bestellen' });
      const s = E.neonSign('BAR', '#ffd45a', null, 2.4, 0.7); s.position.set(13.85, 3.4, 3); s.rotation.y = -Math.PI / 2; G.add(s); }
    const sofa = await E.model('furn/sofa_02.glb', 2.6, { by: 'w' }), tbl = await E.model('furn/modern_coffee_table_01.glb', 1.2, { by: 'w' });
    for (const z of [-3, 3, 9]) { const s = sofa.clone(); s.position.set(-12.4, 0, z); s.rotation.y = Math.PI / 2; G.add(s); const t = tbl.clone(); t.position.set(-10.6, 0, z); G.add(t); a.colliders.push(E.rect(-12.4, z, 1.1, 2.6), E.rect(-10.6, z, 1.2, 1.2));
      a.inter.push({ x: -11.2, z: z + 1.6, r: 1.2, kind: 'venueSofa', sx: -12.2, sz: z, ry: Math.PI / 2, label: '🛋️ In die Lounge setzen' }); }
    { const jb = new T.Group(); jb.position.set(6.5, 0, -6.2); G.add(jb); const b = E.box(1.4, 1.9, 0.8, new T.MeshStandardMaterial({ color: '#2a0a3a', metalness: 0.4, roughness: 0.3 })); b.position.y = 0.95; jb.add(b);
      const arc = new T.Mesh(new T.TorusGeometry(0.55, 0.06, 8, 32, Math.PI), glowM('#ffd45a', 2.2)); arc.position.set(0, 1.6, 0.41); jb.add(arc); const sc = E.box(0.9, 0.5, 0.04, glowM('#22d3ee', 1.2)); sc.position.set(0, 1.25, 0.41); jb.add(sc);
      const s = E.neonSign('Jukebox', '#ffd45a', null, 1.8, 0.45); s.position.set(0, 2.5, 0); jb.add(s);
      a.colliders.push(E.rect(6.5, -6.2, 1.6, 1.2)); a.inter.push({ x: 6.5, z: -5, r: 1.5, kind: 'venueLib', label: '🎶 Jukebox: Karaoke-Song auswählen' }); }
    // Portal zu SHOW ME YOUR VOICE
    { const pg = new T.Group(); pg.position.set(-8, 0, -6); pg.rotation.y = Math.PI / 4; G.add(pg);
      const ring = new T.Mesh(new T.TorusGeometry(1.3, 0.12, 12, 48), glowM('#ffc93c', 2.6)); ring.position.y = 1.6; pg.add(ring);
      const disc = new T.Mesh(new T.CircleGeometry(1.2, 48), new T.MeshBasicMaterial({ map: E.canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, '#fff'); gr.addColorStop(0.3, '#ff8bd8'); gr.addColorStop(0.7, '#7a2bd6'); gr.addColorStop(1, '#140a3a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }), transparent: true, opacity: 0.9, toneMapped: false, side: T.DoubleSide }));
      disc.position.y = 1.6; pg.add(disc);
      const sign = E.neonSign('SHOW ME YOUR VOICE', '#ffc93c', null, 3.6, 0.6); sign.position.set(0, 3.35, 0); pg.add(sign);
      const hint = E.canvasTex(512, 256, (g) => { g.fillStyle = '#140a3a'; g.fillRect(0, 0, 512, 256); g.textAlign = 'center'; g.fillStyle = '#ffc93c'; g.font = E.font(34, 900); g.fillText('Bereit für die große Bühne?', 256, 70); g.fillStyle = '#fff'; g.font = E.font(24, 600); g.fillText('SHOW ME YOUR VOICE – das Castingshow-Spiel', 256, 120); g.fillText('Avatar bauen · vor der Jury singen', 256, 160); g.fillText('Votes sammeln · Staffel gewinnen', 256, 196); });
      const hp = new T.Mesh(new T.PlaneGeometry(2.4, 1.2), new T.MeshBasicMaterial({ map: hint, toneMapped: false })); hp.position.set(2.4, 1.5, 0); pg.add(hp);
      a.inter.push({ x: -7.2, z: -5.2, r: 1.6, kind: 'smyvPortal', label: '🌀 Portal: SHOW ME YOUR VOICE spielen' });
      a.updates.push((dt, t) => { disc.rotation.z = t * 1.5; ring.scale.setScalar(1 + Math.sin(t * 3) * 0.03); }); }
    // Gäste: an Tischen sitzend (Bildkarten) und vor der Bühne stehend
    const tables = [];
    for (const [x, z] of [[-3, 1], [3, 1], [-3, 6], [3, 6], [0, 10]]) { const t = tbl.clone(); t.position.set(x, 0, z); G.add(t); a.colliders.push(E.rect(x, z, 1.2, 1.2)); for (const [dx, dz, ry] of [[0, -1.1, 0], [0, 1.1, Math.PI]]) tables.push({ x: x + dx, z: z + dz, y: 0, ry: ry + Math.PI, r: 0 }); }
    const chair = await E.model('furn/dining_chair_02.glb', 1.0);
    for (const t of tables) { const c = chair.clone(); c.position.set(t.x, 0, t.z); c.rotation.y = t.ry; G.add(c); }
    const bk = await RW.Crowd.bake({ n: [6, 9, 12][E.q], sit: true, seed: 4100 });
    const cc = RW.Crowd.cards(bk, tables.filter((_, i) => i % 3 !== 2), { sit: true, tint: '#e6dcf0' }); G.add(cc.mesh);
    const bk2 = await RW.Crowd.bake({ n: [4, 6, 8][E.q], seed: 4300 });
    const stand = []; for (let i = 0; i < [6, 10, 14][E.q]; i++) stand.push({ x: -5 + (i % 7) * 1.6 + (Math.floor(i / 7) ? 0.8 : 0), z: -5.6 + Math.floor(i / 7) * 1.1, ry: Math.PI });
    const cc2 = RW.Crowd.cards(bk2, stand, { tint: '#efe6ff' }); G.add(cc2.mesh);
    a.updates.push((dt, t) => { cc.update(t); cc2.update(t, a.singing, t * 2.4); });
    a.updates.push(tick);
    a.spawn = { x: 0, z: 10.5, ry: Math.PI };
    return a;
  }

  // ---------------------------------------------------------------- Abspielen, Balken, Panel
  function play(a, v, list) {
    const go = () => {
      const s = a.screen3d; S3.load(s, S3.ytSrc(v && v.id, list), 'yt', v ? v.t : 'Playlist');
      s.vid = v && v.id; s.srcName = v ? srcName(a.lib, v.s) : (list && list.n) || '';
      s.onState = () => bar(); s.onErr = () => C.toast('📺 Dieses Video gibt der Kanal nicht zum Einbetten frei – bitte ein anderes auswählen.', 5000);
      s.onEnd = () => { if (a.singing) endSing(a, true); };
      bar(); C.toast(a.lib === 'kino' ? '🎬 Film läuft – setz dich in eine Reihe, hol dir Popcorn 🍿' : '🎤 Song läuft – ab ans Mikro auf der Bühne!', 4000);
    };
    if (S().ytOk) go(); else RW.Life.choice('📺 Videos von YouTube', 'Filme und Karaoke-Songs kommen direkt von den YouTube-Kanälen der Anbieter und laufen im erweiterten Datenschutzmodus (youtube-nocookie.com). Beim Abspielen werden trotzdem Daten wie deine IP-Adresse an YouTube/Google übertragen.', [
      { label: '▶ Einverstanden – abspielen', primary: true, run: () => { S().ytOk = true; C.save(); C.openPanel(null); go(); } }, { label: 'Lieber nicht', run: () => C.openPanel(null) }]);
  }
  let lastSources = {};
  const srcName = (lib, id) => { const s = (lastSources[lib] || []).find(x => x.id === id); return s ? s.n : id || ''; };
  function bar() {
    const b = $('venueBar'); const a = C.G.area; if (!b) return;
    const s = a && a.screen3d; if (!s || !s.on) { b.hidden = true; return; }
    b.hidden = false;
    b.innerHTML = `<div><b>${s.paused ? '⏸' : '▶'} ${C.esc(s.title || '')}</b><small>Quelle: YouTube${s.srcName ? ' – ' + C.esc(s.srcName) : ''}</small></div><span>${s.vid ? '' : '<button type="button" data-v="next" aria-label="Nächstes Video">⏭</button>'}<button type="button" data-v="pause" aria-label="Pause oder weiter">${s.paused ? '▶' : '⏸'}</button><button type="button" data-v="stop" aria-label="Stopp">⏹</button></span>`;
  }
  let state = { lib: 'kino', cat: '', q: '', data: null, loading: false };
  function openLib(lib) { state = { lib, cat: state.lib === lib ? state.cat : '', q: '', data: null, loading: true }; $('libTitle').textContent = LIB[lib].title; C.openPanel('pLib'); render(); load(); }
  function load() { state.loading = true; render(); const s0 = state; libCall(s0.lib, s0.cat, s0.q).then(j => { if (state !== s0 && (state.cat !== s0.cat || state.q !== s0.q)) return; state.data = j; state.loading = false; if (j && j.sources) lastSources[s0.lib] = j.sources; render(); }); }
  function render() {
    const L = LIB[state.lib], esc = C.esc, d = state.data;
    $('libTabs').innerHTML = L.cats.map(([k, n]) => `<button type="button" data-cat="${k}" class="${state.cat === k && !state.q ? 'on' : ''}">${n}${d && d.count && k && d.count[k] ? ' <small>' + d.count[k] + '</small>' : ''}</button>`).join('');
    let h = `<form class="musSearch" data-form="1"><input type="search" id="libQ" placeholder="${state.lib === 'kino' ? 'Film suchen …' : 'Song oder Interpret suchen …'}" value="${esc(state.q)}" maxlength="80" aria-label="Suchen"><button type="submit" class="primary">Suchen</button></form>`;
    if (state.loading) h += '<p class="hint">Wird geladen …</p>';
    else if (!d || d.status !== 'ok') h += '<p class="hint">Das Programm ist gerade nicht erreichbar – gleich noch einmal versuchen.</p>';
    else {
      if (d.items.length) h += `<div class="vids">${d.items.map(v => `<button type="button" class="vid" data-v="${esc(v.id)}"><img src="https://i.ytimg.com/vi/${esc(v.id)}/mqdefault.jpg" alt="" loading="lazy" referrerpolicy="no-referrer"><span><b>${esc(v.t)}</b><small>${esc(srcName(state.lib, v.s))}</small></span></button>`).join('')}</div>`;
      else h += `<p class="hint">${state.q ? 'Dazu gibt es gerade nichts.' : 'In dieser Kategorie ist gerade noch nichts im Programm – das Programm wächst jede Stunde.'} Alles von einem Anbieter kannst du unten als Endlos-Programm starten.</p>`;
      const srcs = (d.sources || []).filter(s => s.list);
      if (srcs.length) h += `<h3>${state.lib === 'kino' ? 'Ganzes Programm eines Anbieters' : 'Alle Songs eines Kanals'}</h3><div class="srcs">${srcs.map(s => `<button type="button" data-list="${esc(s.list)}" data-n="${esc(s.n)}">▶ ${esc(s.n)}</button>`).join('')}</div>`;
      h += `<p class="hint">${d.total} ${state.lib === 'kino' ? 'Filme' : 'Songs'} im Programm. Quellen: ${(d.sources || []).map(s => esc(s.n)).join(', ')} – kostenlos und legal auf YouTube.</p>`;
    }
    $('libBody').innerHTML = h;
  }
  function bindUi() {
    $('libTabs').addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (!b) return; state.cat = b.dataset.cat; state.q = ''; load(); });
    $('libBody').addEventListener('submit', e => { e.preventDefault(); state.q = ($('libQ').value || '').trim(); load(); });
    $('libBody').addEventListener('click', e => {
      const a = C.G.area; if (!a || !a.screen3d) return;
      const v = e.target.closest('[data-v]'); if (v && state.data) { const it = state.data.items.find(x => x.id === v.dataset.v); C.openPanel(null); play(a, it); return; }
      const l = e.target.closest('[data-list]'); if (l) { C.openPanel(null); play(a, null, { list: l.dataset.list, n: l.dataset.n }); }
    });
    $('venueBar').addEventListener('click', e => { const b = e.target.closest('[data-v]'); const a = C.G.area, s = a && a.screen3d; if (!b || !s) return;
      if (b.dataset.v === 'stop') { if (a.singing) endSing(a); S3.unload(s); bar(); } else if (b.dataset.v === 'next') S3.send(s, 'nextVideo'); else { S3.send(s, s.paused ? 'playVideo' : 'pauseVideo'); s.paused = !s.paused; bar(); } });
  }
  // Karaoke: mitsingen auf der Bühne
  function sing(a) {
    const s = a.screen3d; if (!s.on) { openLib('karaoke'); return; }
    if (a.singing) return endSing(a);
    const p = C.G.player; p.pos.set(0, 0, -9.6); p.ry = 0; p.y = 0.5; a.singing = true; p.fig.play('t_s_sing'); a.mic = a.mic || RW.Show.micHand(); a.group.add(a.mic); a.mic.visible = true; C.renderCmd();
    C.bubble(p, '🎤🎶', 3); C.toast('🎤 Du stehst auf der Bühne – sing mit! (Laufen beendet den Auftritt)', 3500);
    a.singFrom = Date.now();
  }
  function endSing(a, done) {
    a.singing = false; if (a.mic) a.mic.visible = false; C.G.player.fig.play('idle'); const sec = (Date.now() - (a.singFrom || Date.now())) / 1000;
    if (sec > 40) { const d = C.today(); if (S().karaokeDay !== d) { S().karaokeDay = d; C.spark(15, 'Karaoke-Auftritt! 🎤'); RW.Life && RW.Life.addMood('partyfun'); C.save(); } else C.toast('👏 Applaus für deinen Auftritt!'); }
    if (done) C.toast('🎶 Song zu Ende – Applaus! 👏');
  }

  // ---------------------------------------------------------------- Visual Radio in den Clubs
  function visualRadio(a) {
    if (!a.vrScreen) return;
    const slug = a.station; if (a.vrScreen.on && a.vrScreen.slug === slug) return;
    S3.load(a.vrScreen, PORTAL + '/visual-radio-tv.html?station=' + encodeURIComponent(slug) + '&embed=1&app=1&layout=full', 'page', 'Visual Radio');
    a.vrScreen.slug = slug;
  }

  function tick(dt) {
    const a = C.G.area; if (!a) return;
    if (a.lib === 'kino') ticketCheck(a);
    chatTick(dt, a);
    if (a.singing) { const p = C.G.player; if (Math.hypot(p.pos.x, p.pos.z + 9.6) > 1.2) endSing(a); else { if (p.fig.curName !== 't_s_sing') p.fig.play('t_s_sing'); p.fig.root.updateMatrixWorld(true); RW.Show.mikro(p.fig, a.mic, a.group); } }
  }

  RW.Venues = {
    init(ctx) { C = ctx; T = root.THREE; E = RW.Engine; D = RW.Data; S3 = RW.Screen3D; bindUi(); },
    buildKino, buildKaraoke, marquee: tex => libCall('kino', '', '').then(j => { if (j && j.items && j.items.length) marquee(tex, j.items.slice(0, 3)); }),
    act(it) {
      const a = C.G.area;
      if (it.kind === 'venueLib') { openLib(a.lib); return true; }
      if (it.kind === 'kinoKasse') { kasse(a); return true; }
      if (it.kind === 'venueSeat') { sit(a, it); return true; }
      if (it.kind === 'venueSofa') { RW.Life.seat(it.sx, it.sz, it.ry, 0.45, 'Chillen', '🛋️', {}); C.G.player.poseVar = 'chill'; return true; }
      if (it.kind === 'venuePoster') { const v = a.posters[it.idx].userData.v; if (!v) { openLib('kino'); return true; } RW.Life.choice('🎞️ ' + shortTitle(v.t), v.t + ' – Quelle: YouTube, ' + srcName('kino', v.s), [{ label: '▶ Im Saal 1 zeigen', primary: true, run: () => { C.openPanel(null); play(a, v); } }, { label: '🎬 Ganzes Programm', run: () => openLib('kino') }]); return true; }
      if (it.kind === 'karaokeSing') { sing(a); return true; }
      if (it.kind === 'smyvPortal') { RW.Life.choice('🌀 SHOW ME YOUR VOICE', 'Das Castingshow-Spiel von RicoReWi: Avatar bauen, vor der Jury singen, Votes sammeln und eine ganze Staffel vom Casting bis zum Finale spielen. Durch das Portal geht es direkt ins Spiel.', [{ label: '🎤 Ab ins Casting!', primary: true, run: () => { C.openPanel(null); C.launchGame({ title: 'SHOW ME YOUR VOICE', eg: 'show-me-your-voice', rr: 'show-me-your-voice' }); } }, { label: 'Später', run: () => C.openPanel(null) }]); return true; }
      return false;
    },
    onEnter(a) { S3.onEnter(a); if (a.vrScreen) visualRadio(a); if (a.lib === 'kino') { refreshPosters(a); program().then(l => drawProgram(a, l)); } if (a.lib) { KC.t = 15; setTimeout(() => { if (C.G.area === a) C.toast('💬 ' + (a.lib === 'kino' ? 'Kino' : 'Karaoke') + '-Chat: Schreib mit Y (Chat) – andere Spieler und die Zuschauer reagieren', 4500); }, 3500); } bar(); },
    onChat,
    bar,
    cmds() { const x = C.G.act && C.G.act.extra && C.G.act.extra.screen; return x ? [{ icon: '🎥', label: C.G.cinemaFree ? 'Kino-Ansicht (ganze Leinwand)' : 'Kamera frei drehen', run: () => { C.G.cinemaFree = !C.G.cinemaFree; C.renderCmd(); } }] : []; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
