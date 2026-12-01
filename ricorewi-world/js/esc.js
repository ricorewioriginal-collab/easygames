/* RicoReWi World – Douze Points Arena: Song-Contest-Eventhalle von RicoReWi Radio, YourTime-FM und AnMaCha24.
 * Große Bühne mit LED-Wand, Laufsteg und B-Bühne, Lichtrig mit Moving Heads, Tribünen voller Fans, Flaggen, Laufband mit
 * aktuellen ESC-Nachrichten (Server: world_esc sammelt Fan-Blogs), Sender-Pult für die drei Sender, News- und Insight-Terminal,
 * ESC-Quiz und eigener Auftritt auf der Bühne. Keine Logos/Grafiken der Veranstalter – nur eigenes Design. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {};
  const $ = id => document.getElementById(id);
  let C, T, E, D;
  const S = () => C.S;
  const STATIONS = ['ricorewi', 'yourtime-fm', 'anmacha24'];
  // ---------------------------------------------------------------- Fakten (Stand Dezember 2026)
  const NEXT = { no: 71, year: 2027, city: 'Burgas', country: 'Bulgarien', venue: 'Arena Burgas',
    shows: [['1. Halbfinale', '2027-05-11T21:00:00+02:00'], ['2. Halbfinale', '2027-05-13T21:00:00+02:00'], ['Großes Finale', '2027-05-15T21:00:00+02:00']] };
  const INSIGHTS = [
    ['🏁', 'Der erste Song Contest fand 1956 in Lugano statt – mit sieben Ländern. Es gewann Lys Assia für die Schweiz mit „Refrain“.'],
    ['🏆', 'Rekordsieger sind Irland und Schweden mit je sieben Siegen. Irland gewann sogar dreimal hintereinander (1992, 1993, 1994).'],
    ['🇩🇪', 'Deutschland hat zweimal gewonnen: 1982 Nicole mit „Ein bisschen Frieden“ und 2010 Lena mit „Satellite“.'],
    ['👑', 'Johnny Logan gewann für Irland zweimal als Sänger (1980, 1987) und einmal als Songschreiber (1992). Loreen holte 2012 und 2023 als erste Frau zwei Siege.'],
    ['🖐️', 'Die „Big Five“ – Deutschland, Frankreich, Italien, Spanien und Großbritannien – stehen wie das Gastgeberland automatisch im Finale.'],
    ['🔢', 'Jury und Publikum vergeben je 1 bis 8, 10 und 12 Punkte – die berühmten „douze points“. Seit 2016 werden Jury- und Publikumspunkte getrennt verkündet.'],
    ['⏱️', 'Ein Song darf höchstens drei Minuten lang sein, und es dürfen höchstens sechs Personen auf der Bühne stehen. Gesungen wird live.'],
    ['🎸', 'Große Siege: ABBA 1974 mit „Waterloo“, Céline Dion 1988 für die Schweiz, Lordi 2006 mit Hardrock für Finnland, Måneskin 2021 für Italien.'],
    ['🌏', 'Australien ist seit 2015 dabei. Seit 2023 darf auch das Publikum aus Ländern ohne eigenen Beitrag („Rest der Welt“) online abstimmen.'],
    ['🎫', 'Halbfinale gibt es seit 2004, zwei Halbfinale seit 2008. Nur die besten zehn jedes Halbfinales kommen ins Finale.'],
    ['🇦🇹', 'Österreich gewann 2014 mit Conchita Wurst und 2025 mit JJ („Wasted Love“) – deshalb fand der 70. Song Contest 2026 in Wien statt.'],
    ['🇧🇬', 'Den 70. Song Contest 2026 gewann DARA mit „Bangaranga“ – der erste Sieg für Bulgarien. Deshalb geht es 2027 nach Burgas ans Schwarze Meer.'],
    ['📺', 'Der Song Contest ist eine der meistgesehenen Musiksendungen der Welt – jedes Jahr schalten weit über hundert Millionen Menschen ein.'],
    ['🎤', 'Viele Länder suchen ihren Beitrag in großen Vorentscheiden: Melodifestivalen in Schweden, Sanremo in Italien, Benidorm Fest in Spanien – und in Deutschland eine Vorentscheid-Show.'],
    ['🧒', 'Seit 2003 gibt es auch einen Junior Song Contest für Kinder und Jugendliche.']
  ];
  const QUIZ = [
    ['Wo fand der allererste Song Contest 1956 statt?', ['Lugano', 'London', 'Paris', 'Wien'], 0],
    ['Welche zwei Länder haben am häufigsten gewonnen?', ['Irland und Schweden', 'Frankreich und Italien', 'Norwegen und Dänemark', 'Deutschland und Österreich'], 0],
    ['Mit welchem Song gewann Lena 2010 für Deutschland?', ['Satellite', 'Taken by a Stranger', 'Euphoria', 'Waterloo'], 0],
    ['Wer gewann 1982 für Deutschland?', ['Nicole', 'Lena', 'Nena', 'Vicky Leandros'], 0],
    ['Wie viele Punkte gibt es für den Lieblingsbeitrag?', ['12', '10', '15', '20'], 0],
    ['Wie lang darf ein Song beim Song Contest höchstens sein?', ['3 Minuten', '4 Minuten', '5 Minuten', '2 Minuten'], 0],
    ['Welche Band gewann 1974 mit „Waterloo“?', ['ABBA', 'Lordi', 'Måneskin', 'Roxette'], 0],
    ['Für welches Land gewann Céline Dion 1988?', ['Schweiz', 'Frankreich', 'Kanada', 'Belgien'], 0],
    ['Welches Land ist seit 2015 dabei, obwohl es nicht in Europa liegt?', ['Australien', 'Japan', 'USA', 'Brasilien'], 0],
    ['Wer gehört NICHT zu den „Big Five“?', ['Schweden', 'Spanien', 'Italien', 'Frankreich'], 0],
    ['Wer gewann den 70. Song Contest 2026 in Wien?', ['DARA (Bulgarien)', 'JJ (Österreich)', 'Loreen (Schweden)', 'Nemo (Schweiz)'], 0],
    ['In welcher Stadt findet der Song Contest 2027 statt?', ['Burgas', 'Sofia', 'Wien', 'Basel'], 0],
    ['Wie viele Personen dürfen höchstens gleichzeitig auf der Bühne stehen?', ['6', '4', '8', '10'], 0],
    ['Seit wann gibt es zwei Halbfinale?', ['2008', '2004', '1996', '2015'], 0],
    ['Wie heißt der große schwedische Vorentscheid?', ['Melodifestivalen', 'Sanremo', 'Eesti Laul', 'Dora'], 0],
    ['Wer gewann für Finnland 2006 mit „Hard Rock Hallelujah“?', ['Lordi', 'Käärijä', 'The Rasmus', 'Nightwish'], 0]
  ];
  const FLAGS = { de: ['h', '#000', '#dd0000', '#ffce00'], fr: ['v', '#0055a4', '#fff', '#ef4135'], it: ['v', '#009246', '#fff', '#ce2b37'], at: ['h', '#ed2939', '#fff', '#ed2939'], nl: ['h', '#ae1c28', '#fff', '#21468b'],
    bg: ['h', '#fff', '#00966e', '#d62612'], se: ['n', '#006aa7', '#fecc00'], fi: ['n', '#fff', '#002f6c'], dk: ['n', '#c8102e', '#fff'], ie: ['v', '#169b62', '#fff', '#ff883e'], be: ['v', '#000', '#fdda24', '#ef3340'],
    lu: ['h', '#ed2939', '#fff', '#00a1de'], ua: ['h2', '#0057b7', '#ffd700'], pl: ['h2', '#fff', '#dc143c'], lt: ['h', '#fdb913', '#006a44', '#c1272d'], ee: ['h', '#0072ce', '#000', '#fff'], es: ['es', '#aa151b', '#f1bf00'],
    hu: ['h', '#ce2939', '#fff', '#477050'], ro: ['v', '#002b7f', '#fcd116', '#ce1126'], ch: ['ch', '#d52b1e', '#fff'], is: ['n', '#02529c', '#fff', '#dc1e35'], no: ['n', '#ba0c2f', '#fff', '#00205b'], hr: ['h', '#ff0000', '#fff', '#171796'], cy: ['h', '#fff', '#d57800', '#fff'] };
  const flagTex = {};
  function flag(k) {
    if (flagTex[k]) return flagTex[k];
    const f = FLAGS[k];
    return flagTex[k] = E.canvasTex(96, 64, (g, w, h) => {
      if (f[0] === 'h' || f[0] === 'h2') { const n = f.length - 1; for (let i = 0; i < n; i++) { g.fillStyle = f[i + 1]; g.fillRect(0, i * h / n, w, h / n + 1); } }
      else if (f[0] === 'v') { for (let i = 0; i < 3; i++) { g.fillStyle = f[i + 1]; g.fillRect(i * w / 3, 0, w / 3 + 1, h); } }
      else if (f[0] === 'es') { g.fillStyle = f[1]; g.fillRect(0, 0, w, h); g.fillStyle = f[2]; g.fillRect(0, h / 4, w, h / 2); }
      else if (f[0] === 'ch') { g.fillStyle = f[1]; g.fillRect(0, 0, w, h); g.fillStyle = f[2]; g.fillRect(w / 2 - 6, h / 2 - 20, 12, 40); g.fillRect(w / 2 - 20, h / 2 - 6, 40, 12); }
      else { g.fillStyle = f[1]; g.fillRect(0, 0, w, h); if (f[3]) { g.fillStyle = f[2]; g.fillRect(26, 0, 18, h); g.fillRect(0, 23, w, 18); g.fillStyle = f[3]; g.fillRect(30, 0, 10, h); g.fillRect(0, 27, w, 10); } else { g.fillStyle = f[2]; g.fillRect(28, 0, 12, h); g.fillRect(0, 26, w, 12); } }
    });
  }

  // ---------------------------------------------------------------- Nachrichten vom Server
  let news = null, newsAt = 0, newsLoading = null;
  function loadNews(force) {
    if (newsLoading) return newsLoading;
    if (news && !force && Date.now() - newsAt < 600000) return Promise.resolve(news);
    newsLoading = RW.Online.call('world_esc', null, 15000).then(j => { if (j && j.status === 'ok') { news = j; newsAt = Date.now(); } return news; }).catch(() => news).finally(() => { newsLoading = null; tickerDraw(); });
    return newsLoading;
  }
  const ago = ts => { if (!ts) return ''; const m = Math.round((Date.now() / 1000 - ts) / 60); return m < 60 ? 'vor ' + Math.max(1, m) + ' Min.' : m < 1440 ? 'vor ' + Math.round(m / 60) + ' Std.' : m < 2880 ? 'gestern' : 'vor ' + Math.round(m / 1440) + ' Tagen'; };
  function nextShow() { const now = Date.now(); for (const [n, d] of NEXT.shows) { const t = Date.parse(d); if (t + 4 * 3600000 > now) return { n, t }; } return null; }
  function countdown() { const s = nextShow(); if (!s) return null; const ms = s.t - Date.now(); if (ms < 0) return { n: s.n, live: true }; const d = Math.floor(ms / 86400000); return { n: s.n, d, h: Math.floor(ms / 3600000) % 24 }; }

  // ---------------------------------------------------------------- Bau der Halle
  let A = null, led = null, ticker = null, beams = [], crowd = null, show = { t: 0, slot: -1 }, pyro = [], confetti = null;
  const glowM = (c, k) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k || 2), toneMapped: false });
  const STAGE = { x0: -14, x1: 14, z0: -28, z1: -17, h: 1.1 }, WALK = { x0: -1.6, x1: 1.6, z0: -17, z1: -5 }, BST = { x: 0, z: -2.5, r: 3.6 };
  function groundAt(x, z) {
    const h = STAGE.h;
    if (x > STAGE.x0 && x < STAGE.x1 && z > STAGE.z0 && z < STAGE.z1) return h;
    if (x > WALK.x0 && x < WALK.x1 && z >= WALK.z0 && z < WALK.z1) return h;
    if (Math.hypot(x - BST.x, z - BST.z) < BST.r) return h;
    // Treppen links und rechts vorne an der Bühne
    for (const sx of [-12, 12]) if (Math.abs(x - sx) < 1.6 && z >= -17 && z < -14) return h * (-14 - z) / 3;
    return 0;
  }
  async function build() {
    const W = 56, Dp = 64, H = 22;
    const floor = E.pbr('marble', 6, { rough: 0.3, color: '#121119', envI: 0.35 });
    const wall = new T.MeshStandardMaterial({ color: '#0b0b14', roughness: 0.9 });
    const a = E.interior('esc', W, Dp, H, { floor, wall, hemiI: 0.32, hemiS: '#6a5aa0', hemiG: '#140a20', ceil: '#05050a', station: S().escSt || 'ricorewi' });
    A = a; const G = a.group; a.fog = [30, 90]; a.bg = '#030208'; a.groundAt = groundAt; a.quiet = false;
    a.spawn = { x: 0, z: 27, ry: Math.PI };
    const metal = new T.MeshStandardMaterial({ color: '#1b1c24', metalness: 0.85, roughness: 0.3 });
    const black = new T.MeshStandardMaterial({ color: '#0a0a10', metalness: 0.3, roughness: 0.5, envMapIntensity: 0.5 });
    // Bühne, Laufsteg, B-Bühne mit Leuchtkanten
    const st = E.box(STAGE.x1 - STAGE.x0, STAGE.h, STAGE.z1 - STAGE.z0, black); st.position.set(0, STAGE.h / 2, (STAGE.z0 + STAGE.z1) / 2); G.add(st);
    const wk = E.box(WALK.x1 - WALK.x0, STAGE.h, WALK.z1 - WALK.z0, black); wk.position.set(0, STAGE.h / 2, (WALK.z0 + WALK.z1) / 2); G.add(wk);
    const bs = new T.Mesh(new T.CylinderGeometry(BST.r, BST.r, STAGE.h, 48), black); bs.position.set(BST.x, STAGE.h / 2, BST.z); G.add(bs);
    const edgeA = glowM('#ff3df0', 2.6), edgeB = glowM('#22d3ee', 2.6);
    const strip = (w, d, x, z, m) => { const s = E.box(w, 0.06, d, m); s.position.set(x, STAGE.h + 0.01, z); s.castShadow = false; G.add(s); };
    strip(28, 0.12, 0, -17.05, edgeA); strip(0.12, 12, -1.6, -11, edgeB); strip(0.12, 12, 1.6, -11, edgeB);
    const ring = new T.Mesh(new T.TorusGeometry(BST.r - 0.06, 0.06, 6, 64), edgeA); ring.rotation.x = Math.PI / 2; ring.position.set(BST.x, STAGE.h + 0.02, BST.z); G.add(ring);
    // LED-Bodenplatten auf der Bühne (pulsieren)
    const nT = 14, tiles = new T.InstancedMesh(new T.BoxGeometry(1.9, 0.04, 1.4), new T.MeshBasicMaterial({ toneMapped: false }), nT * 6), m4 = new T.Matrix4(), col = new T.Color();
    for (let i = 0; i < nT * 6; i++) { m4.makeTranslation(-13 + (i % nT) * 2, STAGE.h + 0.02, -26.5 + Math.floor(i / nT) * 1.5 + 0.7); tiles.setMatrixAt(i, m4); tiles.setColorAt(i, col.set('#111')); }
    G.add(tiles);
    // Treppen
    for (const sx of [-12, 12]) for (let k = 0; k < 4; k++) { const s = E.box(3.2, STAGE.h * (k + 1) / 4, 0.75, black); s.position.set(sx, STAGE.h * (k + 1) / 8, -14.4 - k * 0.75); G.add(s); }
    // LED-Wand und Seitenbildschirme
    const ledTex = E.canvasTex(1024, 384, () => { }); led = { tex: ledTex, mode: 0, t: 0, logo: null };
    const ledM = new T.MeshBasicMaterial({ map: ledTex, toneMapped: false, color: new T.Color(1.12, 1.12, 1.12) });
    const wallLed = new T.Mesh(new T.PlaneGeometry(34, 12.75), ledM); wallLed.position.set(0, STAGE.h + 7, -30.6); G.add(wallLed);
    const frame = E.box(35, 13.6, 0.5, metal); frame.position.set(0, STAGE.h + 7, -31); G.add(frame);
    for (const sx of [-1, 1]) { const sc = new T.Mesh(new T.PlaneGeometry(7, 10), ledM.clone()); sc.material.map = ledTex; sc.position.set(sx * 22.5, 9.5, -27); sc.rotation.y = -sx * 0.45; G.add(sc); sc.material.map = ledTex; }
    // Lichtrig mit Moving Heads und Lichtkegeln
    for (const [w, d, x, y, z] of [[34, 0.6, 0, 17, -27], [34, 0.6, 0, 17, -18], [0.6, 9.6, -16.7, 17, -22.5], [0.6, 9.6, 16.7, 17, -22.5], [30, 0.5, 0, 15, -6]]) { const tr = E.box(w, 0.6, d, metal); tr.position.set(x, y, z); G.add(tr); }
    const cone = new T.CylinderGeometry(0.12, 2.6, 1, 20, 1, true); cone.translate(0, -0.5, 0);
    const heads = [];
    for (let i = 0; i < 9; i++) heads.push([-16 + i * 4, 16.6, -18]);
    for (let i = 0; i < 6; i++) heads.push([-15 + i * 6, 16.6, -27]);
    for (let i = 0; i < 6; i++) heads.push([-12.5 + i * 5, 14.6, -6]);
    heads.forEach(([x, y, z], i) => {
      const pivot = new T.Group(); pivot.position.set(x, y, z); G.add(pivot);
      const hd = E.box(0.5, 0.6, 0.5, metal); hd.castShadow = false; pivot.add(hd);
      const m = new T.MeshBasicMaterial({ color: new T.Color('#ff3df0'), transparent: true, opacity: 0.16, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false });
      const b = new T.Mesh(cone, m); b.scale.set(1, y + 0.5, 1); pivot.add(b);
      const lens = new T.Mesh(new T.CircleGeometry(0.2, 12), glowM('#ffffff', 3)); lens.rotation.x = Math.PI / 2; lens.position.y = -0.31; pivot.add(lens);
      beams.push({ pivot, m, i, ph: i * 0.7, row: i < 9 ? 0 : i < 15 ? 1 : 2 });
    });
    const keyL = new T.SpotLight('#ffe8ff', 1.8, 60, 0.36, 0.6, 1.2); keyL.position.set(0, 16, -4); keyL.target.position.set(0, 0, -20); G.add(keyL, keyL.target);
    const keyL2 = new T.SpotLight('#9fe8ff', 1.5, 50, 0.3, 0.6, 1.2); keyL2.position.set(0, 15, 8); keyL2.target.position.set(0, 0, -2); G.add(keyL2, keyL2.target);
    a.keyL = keyL2;
    // Tribünen links und rechts (Stufen), Balkon hinten über dem Eingang
    const seatM = new T.MeshStandardMaterial({ color: '#1d1a2c', roughness: 0.8 });
    const tiers = [];
    for (const sx of [-1, 1]) {
      for (let k = 0; k < 6; k++) { const x = sx * (17.5 + k * 1.8), hh = 0.6 + k * 1.05; const s = E.box(1.8, hh, 40, seatM); s.position.set(x, hh / 2, 2); G.add(s); tiers.push({ x, y: hh, z0: -17.5, z1: 21.5, sx }); }
      a.colliders.push(E.rect(sx * 22, 2, 11.5, 40));
      // Geländer mit Laufband (Nachrichten)
      const rail = E.box(0.2, 1.1, 40, metal); rail.position.set(sx * 16.5, 0.55, 2); G.add(rail);
    }
    const balc = E.box(40, 0.6, 7, seatM); balc.position.set(0, 7, 28.4); G.add(balc);
    for (let k = 0; k < 3; k++) { const s = E.box(40, 0.9, 2, seatM); s.position.set(0, 7.3 + k * 0.9, 26.2 + k * 2.1); G.add(s); tiers.push({ x0: -19.5, x1: 19.5, y: 7.6 + k * 0.9, z: 26.2 + k * 2.1, back: true }); }
    // Laufband mit Schlagzeilen an beiden Tribünen und am Balkon
    const tTex = E.canvasTex(4096, 64, () => { }); tTex.wrapS = T.RepeatWrapping; ticker = { tex: tTex };
    const tM = new T.MeshBasicMaterial({ map: tTex, toneMapped: false, color: new T.Color(1.5, 1.5, 1.5) });
    for (const sx of [-1, 1]) { const p = new T.Mesh(new T.PlaneGeometry(40, 0.8), tM); p.position.set(sx * 16.38, 0.7, 2); p.rotation.y = -sx * Math.PI / 2; G.add(p); }
    { const p = new T.Mesh(new T.PlaneGeometry(40, 0.6), tM); p.position.set(0, 6.6, 24.88); p.rotation.y = Math.PI; G.add(p); }
    tickerDraw();
    // Fahnen an den Tribünen und unter dem Dach
    const fk = Object.keys(FLAGS), fg = new T.PlaneGeometry(1.5, 1);
    let fi = 0;
    for (const sx of [-1, 1]) for (let z = -15; z <= 20; z += 2.6) { const t = tiers[(sx < 0 ? 0 : 6) + 5]; const fl = new T.Mesh(fg, new T.MeshStandardMaterial({ map: flag(fk[fi++ % fk.length]), side: T.DoubleSide, roughness: 0.8 })); fl.position.set(t.x + sx * 0.3, t.y + 1.6, z); fl.rotation.y = sx * Math.PI / 2; G.add(fl); }
    const bunting = [];
    for (let i = 0; i < 26; i++) { const fl = new T.Mesh(new T.PlaneGeometry(1.2, 0.8), new T.MeshStandardMaterial({ map: flag(fk[(i * 7) % fk.length]), side: T.DoubleSide, roughness: 0.8 })); const t = i / 25; fl.position.set(-25 + t * 50, 19 - Math.sin(t * Math.PI) * 2.5, 6); G.add(fl); bunting.push(fl); }
    // Publikum (instanziert): Körper, Köpfe und Leuchtstäbe/Handylichter
    const spots = [];
    const dens = [0.95, 0.8, 0.7][E.q];
    for (const t of tiers) {
      if (t.back) for (let x = t.x0 + 0.4; x < t.x1; x += dens) spots.push([x + (Math.random() - 0.5) * 0.2, t.y, t.z, 0]);
      else for (let z = t.z0 + 0.4; z < t.z1; z += dens) spots.push([t.x + (Math.random() - 0.5) * 0.3, t.y, z + (Math.random() - 0.5) * 0.2, t.sx < 0 ? Math.PI / 2 : -Math.PI / 2]);
    }
    // Stehplätze im Innenraum (hinter dem Laufsteg-Bereich, Gänge frei)
    for (let i = 0; i < [40, 80, 120][E.q]; i++) { const x = (Math.random() - 0.5) * 26, z = -15 + Math.random() * 6; if (Math.abs(x) < 3 || Math.abs(Math.abs(x) - 12) < 2.2) continue; spots.push([x, 0, z, Math.PI]); }
    const n = spots.length, bodyG = new T.CylinderGeometry(0.27, 0.16, 1.05, 8); bodyG.translate(0, 0.52, 0);
    const headG = new T.SphereGeometry(0.15, 8, 6), lightG = new T.BoxGeometry(0.06, 0.32, 0.06);
    const bodies = new T.InstancedMesh(bodyG, new T.MeshStandardMaterial({ roughness: 0.8 }), n);
    const headsI = new T.InstancedMesh(headG, new T.MeshStandardMaterial({ roughness: 0.7 }), n);
    const lights = new T.InstancedMesh(lightG, new T.MeshBasicMaterial({ toneMapped: false }), n);
    const tops = ['#ff3d8b', '#22d3ee', '#ffd45a', '#a46cff', '#f5f5ff', '#2fd3a0', '#ff7a3a', '#1d1d22', '#3a6fd8'], skins = ['#f3d2b3', '#e8b88a', '#c88a5a', '#8a5a3a', '#f0c8a8'], lc = ['#ff3df0', '#22d3ee', '#ffd45a', '#6cff8a', '#ffffff'];
    const people = spots.map((p, i) => { bodies.setColorAt(i, col.set(tops[i % tops.length])); headsI.setColorAt(i, col.set(skins[(i * 3) % skins.length])); lights.setColorAt(i, col.set(lc[(i * 7) % lc.length]).multiplyScalar(2.5)); return { x: p[0], y: p[1], z: p[2], ry: p[3], ph: Math.random() * 6.28, hand: Math.random() < 0.6 }; });
    G.add(bodies, headsI, lights); crowd = { bodies, headsI, lights, people };
    // Pyro-Säulen vorne an der Bühne, Konfetti von oben
    const sparkTex = E.canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,190,90,.9)'); gr.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
    for (const x of [-13, -8, 8, 13]) {
      const k = 60, pos = new Float32Array(k * 3), vel = new Float32Array(k);
      for (let i = 0; i < k; i++) { pos[i * 3] = x; pos[i * 3 + 1] = -10; pos[i * 3 + 2] = -17.6; vel[i] = Math.random(); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
      const pts = new T.Points(g, new T.PointsMaterial({ size: 0.55, map: sparkTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, color: new T.Color(3, 2.2, 1.2) })); pts.frustumCulled = false; G.add(pts);
      pyro.push({ pts, x, vel });
    }
    {
      const k = [250, 500, 800][E.q], g = new T.BufferGeometry(), pos = new Float32Array(k * 3), cc = new Float32Array(k * 3);
      for (let i = 0; i < k; i++) { pos[i * 3] = (Math.random() - 0.5) * 34; pos[i * 3 + 1] = -5; pos[i * 3 + 2] = -24 + Math.random() * 36; col.set(lc[i % lc.length]); cc[i * 3] = col.r * 1.6; cc[i * 3 + 1] = col.g * 1.6; cc[i * 3 + 2] = col.b * 1.6; }
      g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(cc, 3));
      confetti = new T.Points(g, new T.PointsMaterial({ size: 0.16, vertexColors: true, toneMapped: false })); confetti.frustumCulled = false; G.add(confetti);
    }
    // Eingangsbereich: Sender-Pult, News-Terminal, Quiz-Säule
    const desk = (x, z, ry, title, c, it) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; G.add(g);
      const body = E.box(2.6, 1.1, 1.1, black); body.position.y = 0.55; g.add(body);
      const top = E.box(2.7, 0.06, 1.2, glowM(c, 1.6)); top.position.y = 1.12; g.add(top);
      const sign = E.neonSign(title, c, null, 3, 0.7); sign.position.set(0, 2.3, 0); g.add(sign);
      a.colliders.push(E.rect(x, z, 2.4, 2.4));
      a.inter.push(Object.assign({ x: x + Math.sin(ry) * 1.6, z: z + Math.cos(ry) * 1.6, r: 1.8 }, it));
      return g;
    };
    const dj = desk(-9, 14, Math.PI / 2, 'Sender-Pult', '#22d3ee', { kind: 'escRadio', label: '🎧 Sender wählen: RicoReWi Radio · YourTime-FM · AnMaCha24' });
    for (let k = 0; k < 2; k++) { const tt = new T.Mesh(new T.CylinderGeometry(0.4, 0.4, 0.05, 24), metal); tt.position.set(0, 1.17, k ? 0.7 : -0.7); dj.add(tt); }
    desk(9, 14, -Math.PI / 2, 'ESC-News & Insights', '#ff3df0', { kind: 'escNews', label: '📰 ESC-News, Termine & Insights' });
    desk(9, 4, -Math.PI / 2, 'ESC-Quiz', '#ffd45a', { kind: 'escQuiz', label: '🧠 ESC-Quiz (5 Fragen am Tag)' });
    a.inter.push({ x: BST.x, z: BST.z, r: 2.2, kind: 'escStage', label: '🎤 Auftritt auf der B-Bühne' });
    // großer Schriftzug über dem Eingang innen und Willkommens-Säule
    const wel = E.neonSign('DOUZE POINTS ARENA', '#ff3df0', null, 14, 2); wel.position.set(0, 14, 31.8); wel.rotation.y = Math.PI; G.add(wel);
    // Figuren: ricorewi am Sender-Pult, Andrew am News-Terminal, Fans im Innenraum
    a.extraNpcs = [
      { look: D.TEAM.ricorewi.look, x: -10.6, z: 14, ry: Math.PI / 2, kind: 'team', team: 'ricorewi', anim: 'idle', name: 'ricorewi' },
      { look: D.TEAM.andrew.look, x: 10.6, z: 11.5, ry: -Math.PI / 2, kind: 'team', team: 'andrew', anim: 'idle', name: 'Andrew' }
    ];
    for (let i = 0; i < [3, 6, 8][E.q]; i++) a.extraNpcs.push({ seed: 900 + i, x: -7 + (i % 4) * 4.6 + (i > 3 ? 2 : 0), z: 1 + Math.floor(i / 4) * 3.5, ry: Math.PI, kind: 'stand', anim: i % 2 ? 'arms' : 'dance', name: D.NAMES[(i * 3 + 5) % D.NAMES.length], talk: i });
    a.updates.push(tick);
    a.danceFloor = E.rect(0, -6, 26, 20);
    loadNews();
    E.logo(a.station).then(img => { led.logo = img; });
    return a;
  }

  // ---------------------------------------------------------------- LED-Wand und Laufband
  function ledDraw(t) {
    const g = led.tex.userData.g, w = 1024, h = 384, hot = show.t > 0;
    const hue = (t * 0.03) % 1;
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, `hsl(${(hue * 360) | 0},90%,${hot ? 45 : 22}%)`); gr.addColorStop(1, `hsl(${((hue + 0.35) * 360) | 0},90%,${hot ? 40 : 16}%)`);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // Wellen aus Lichtpunkten
    g.fillStyle = 'rgba(255,255,255,.18)';
    for (let x = 0; x < w; x += 16) for (let k = 0; k < 3; k++) { const y = h / 2 + Math.sin(x * 0.012 + t * (1.5 + k * 0.4) + k * 2) * (60 + k * 40); g.fillRect(x, y, 6, 6); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const mode = hot ? 3 : Math.floor(t / 7) % 3;
    if (mode === 0) { g.font = E.font(92, 900); g.fillStyle = '#fff'; g.shadowColor = '#ff3df0'; g.shadowBlur = 30; g.fillText('DOUZE POINTS', w / 2, h / 2 - 30); g.shadowBlur = 0; g.font = E.font(34, 700); g.fillText('RicoReWi Radio · YourTime-FM · AnMaCha24', w / 2, h / 2 + 60); }
    else if (mode === 1) { const c = countdown(); g.font = E.font(40, 700); g.fillStyle = '#ffd45a'; g.fillText(NEXT.city + ' ' + NEXT.year, w / 2, 70); g.font = E.font(84, 900); g.fillStyle = '#fff';
      if (c && c.live) g.fillText(c.n + ' – LIVE!', w / 2, h / 2 + 10); else if (c) g.fillText('noch ' + c.d + (c.d === 1 ? ' Tag' : ' Tage'), w / 2, h / 2 + 10); else g.fillText('Bis zum nächsten Mal!', w / 2, h / 2 + 10);
      g.font = E.font(34, 700); g.fillStyle = '#fff'; g.fillText(c ? 'bis zum ' + c.n : 'Neue Termine in den News', w / 2, h - 60); }
    else { const st = D.station(A.station), nw = C.G.now; if (led.logo) g.drawImage(led.logo, 60, 72, 240, 240); g.textAlign = 'left'; g.font = E.font(30, 700); g.fillStyle = '#ffd45a'; g.fillText('JETZT LÄUFT', 340, 110); g.font = E.font(56, 900); g.fillStyle = '#fff'; g.fillText(st.name, 340, 175);
      g.font = E.font(34, 600); g.fillText(nw && nw.title ? (nw.artist + ' – ' + nw.title).slice(0, 44) : st.desc, 340, 245); }
    if (mode === 3) { g.font = E.font(150, 900); g.fillStyle = '#fff'; g.shadowColor = '#ffd45a'; g.shadowBlur = 40; g.fillText('12', w / 2, h / 2 - 20); g.shadowBlur = 0; g.font = E.font(60, 900); g.fillText('POINTS!', w / 2, h / 2 + 100); }
    led.tex.needsUpdate = true;
  }
  function tickerDraw() {
    if (!ticker) return;
    const g = ticker.tex.userData.g, w = 4096, h = 64;
    g.fillStyle = '#05030c'; g.fillRect(0, 0, w, h); g.font = E.font(34, 700); g.textBaseline = 'middle';
    const items = news && news.items && news.items.length ? news.items.slice(0, 12).map(i => (i.f ? i.f + ' ' : '') + i.t.replace(/^[\u{1F1E6}-\u{1F1FF}]{2}\s*/u, '') + '  (' + i.s + ')') : ['Douze Points Arena – das Song-Contest-Haus von RicoReWi Radio, YourTime-FM und AnMaCha24', NEXT.city + ' ' + NEXT.year + ': Halbfinale am 11. und 13. Mai, Finale am 15. Mai'];
    let x = 20, k = 0;
    while (x < w && k < 40) { const s = items[k % items.length]; g.fillStyle = ['#ffd45a', '#22d3ee', '#ff3df0'][k % 3]; g.fillText('★', x, h / 2); x += 44; g.fillStyle = '#fff'; g.fillText(s, x, h / 2); x += g.measureText(s).width + 50; k++; }
    ticker.tex.needsUpdate = true;
  }

  // ---------------------------------------------------------------- Animation: Licht, Publikum, Show-Momente
  const SHOW_LEN = 75000;
  let tmpM, tmpQ, tmpV, tmpS, ledT = 0;
  function tick(dt, t) {
    if (!tmpM) { tmpM = new T.Matrix4(); tmpQ = new T.Quaternion(); tmpV = new T.Vector3(); tmpS = new T.Vector3(1, 1, 1); }
    // Show-Moment alle 75 s (für alle gleichzeitig) oder nach eigenem Auftritt
    const slot = Math.floor(Date.now() / SHOW_LEN);
    if (slot !== show.slot) { if (show.slot >= 0) startShow(false); show.slot = slot; }
    if (show.t > 0) show.t -= dt;
    const hot = show.t > 0, beat = t * (hot ? 2.6 : 2.1);
    // Moving Heads
    for (const b of beams) {
      const sp = hot ? 1.8 : 0.6;
      if (show.me && hot) { const p = C.G.player.pos; const dx = p.x - b.pivot.position.x, dz = p.z - b.pivot.position.z, dy = b.pivot.position.y - 1.2; b.pivot.rotation.set(Math.atan2(dz, dy) * 0.9, 0, -Math.atan2(dx, dy) * 0.9); }
      else if (b.row === 2) b.pivot.rotation.set(0.25 + Math.sin(t * sp + b.ph) * 0.35, 0, Math.sin(t * sp * 0.8 + b.ph * 2) * 0.5);
      else b.pivot.rotation.set(Math.sin(t * sp + b.ph) * 0.55 - (b.row ? 0 : 0.2), 0, Math.cos(t * sp * 0.7 + b.ph) * 0.6);
      const hue = ((hot ? t * 0.4 : t * 0.05) + b.i * (hot ? 0.11 : 0.02)) % 1; b.m.color.setHSL(hue, 1, 0.55); b.m.opacity = hot ? (Math.sin(beat * Math.PI + b.i) > 0 ? 0.17 : 0.06) : 0.075;
    }
    // Publikum: wippen, bei Show-Momenten springen, Lichter schwenken
    const P = crowd.people, cam = E.camera.position;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], ph = p.ph, jump = hot ? Math.max(0, Math.sin(beat * Math.PI + ph)) * 0.35 : Math.max(0, Math.sin(beat * Math.PI + ph)) * 0.06;
      tmpV.set(p.x, p.y + jump, p.z); tmpQ.setFromAxisAngle(T.Object3D.DefaultUp, p.ry); tmpS.set(1, 1, 1); tmpM.compose(tmpV, tmpQ, tmpS); crowd.bodies.setMatrixAt(i, tmpM);
      tmpV.y += 1.2; tmpM.compose(tmpV, tmpQ, tmpS); crowd.headsI.setMatrixAt(i, tmpM);
      if (p.hand) { const sw = Math.sin(t * (hot ? 5 : 1.6) + ph) * 0.5; tmpV.set(p.x + Math.cos(p.ry) * 0.28 * Math.cos(sw), p.y + jump + 1.55, p.z - Math.sin(p.ry) * 0.28); tmpQ.setFromAxisAngle(new T.Vector3(Math.sin(p.ry), 0, Math.cos(p.ry)), sw); tmpM.compose(tmpV, tmpQ, tmpS); }
      else { tmpS.set(0, 0, 0); tmpM.compose(tmpV, tmpQ, tmpS); }
      crowd.lights.setMatrixAt(i, tmpM);
    }
    crowd.bodies.instanceMatrix.needsUpdate = crowd.headsI.instanceMatrix.needsUpdate = crowd.lights.instanceMatrix.needsUpdate = true;
    void cam;
    // Pyro
    for (const f of pyro) { const A2 = f.pts.geometry.attributes.position.array; for (let i = 0; i < f.vel.length; i++) { if (hot && A2[i * 3 + 1] < 0) { A2[i * 3 + 1] = STAGE.h; f.vel[i] = 6 + Math.random() * 5; A2[i * 3] = f.x + (Math.random() - 0.5) * 0.3; } if (A2[i * 3 + 1] >= 0) { A2[i * 3 + 1] += f.vel[i] * dt; f.vel[i] -= 9 * dt; A2[i * 3] += (Math.random() - 0.5) * dt; if (A2[i * 3 + 1] < STAGE.h - 0.1 && f.vel[i] < 0) A2[i * 3 + 1] = -10; } } f.pts.geometry.attributes.position.needsUpdate = true; }
    // Konfetti
    { const A2 = confetti.geometry.attributes.position.array; for (let i = 0; i < A2.length; i += 3) { if (A2[i + 1] > 0) { A2[i + 1] -= dt * (1.2 + (i % 7) * 0.1); A2[i] += Math.sin(t * 2 + i) * dt * 0.5; if (A2[i + 1] <= 0.05) A2[i + 1] = 0.02; } } confetti.geometry.attributes.position.needsUpdate = true; }
    // LED-Wand (gedrosselt), Laufband, Bodenplatten
    ledT -= dt; if (ledT <= 0) { ledT = 0.1; ledDraw(t); }
    ticker.tex.offset.x = (t * 0.018) % 1;
    if (A.keyL) A.keyL.intensity = hot ? 1.8 + Math.sin(t * 20) * 0.6 : 1.5;
  }
  function startShow(me) {
    show.t = me ? 20 : 12; show.me = !!me;
    const A2 = confetti.geometry.attributes.position.array; for (let i = 0; i < A2.length; i += 3) A2[i + 1] = 17 + Math.random() * 4;
    if (C.G.area === A) { cheer(); if (!me) C.toast('🎆 Show-Moment in der Arena!', 2200); }
  }
  function cheer() {
    try {
      if (S().amb === false) return; const ac = cheer.ac = cheer.ac || new (root.AudioContext || root.webkitAudioContext)(), len = 2.6;
      const b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.sin(i / ac.sampleRate * 9 * Math.PI));
      const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 0.6; const g = ac.createGain(), t0 = ac.currentTime, v = (S().vol == null ? 0.7 : S().vol) * 0.22;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t0 + len); s.connect(f); f.connect(g); g.connect(ac.destination); s.start();
    } catch (e) { }
  }

  // ---------------------------------------------------------------- Aktionen
  function chooseStation() {
    RW.Life.choice('🎧 Sender-Pult', 'Alle drei Sender sind große Song-Contest-Fans. Welcher soll in der Arena laufen?', STATIONS.map(slug => { const st = D.station(slug); return { label: (A.station === slug ? '▶ ' : '') + st.name + ' – ' + st.desc, run: () => { C.openPanel(null); A.station = slug; S().escSt = slug; C.save(); C.setRadio(slug); led.logo = null; E.logo(slug).then(img => { led.logo = img; }); C.toast('🎧 In der Arena läuft jetzt ' + st.name + (S().music ? '' : ' – Radio-Musik ist in den Einstellungen aus')); } }; }));
  }
  function stage() {
    const p = C.G.player; C.emote('dance'); startShow(true);
    const d = C.today(); if (S().escStage !== d) { S().escStage = d; C.spark(20, 'Auftritt in der Douze Points Arena!'); RW.Life && RW.Life.addMood('partyfun'); C.save(); }
    C.bubble(p, '🎤✨', 3);
  }
  function quiz() {
    const d = C.today(), s = S(); if (s.escQuiz && s.escQuiz.d === d && s.escQuiz.i >= 5) return C.toast('🧠 Das Quiz für heute ist geschafft – morgen gibt es neue Fragen!');
    if (!s.escQuiz || s.escQuiz.d !== d) s.escQuiz = { d, i: 0, ok: 0 };
    const seed = d.split('').reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7), order = QUIZ.map((q, i) => i).sort((a, b) => ((a * 9301 + seed) % 233) - ((b * 9301 + seed) % 233)).slice(0, 5);
    const ask = () => {
      if (s.escQuiz.i >= 5) return; let used = false;
      const q = QUIZ[order[s.escQuiz.i]], shuf = q[1].map((t, i) => ({ t, ok: i === q[2] })).sort((a, b) => ((a.t.length * 7 + seed) % 11) - ((b.t.length * 7 + seed) % 11));
      RW.Life.choice('🧠 ESC-Quiz · Frage ' + (s.escQuiz.i + 1) + '/5', q[0], shuf.map(o => ({ label: o.t, run: () => {
        if (used) return; used = true;
        s.escQuiz.i++; if (o.ok) { s.escQuiz.ok++; C.spark(3, 'Richtig! 🎉'); } else C.toast('Leider falsch – richtig ist: ' + q[1][q[2]]);
        C.save();
        if (s.escQuiz.i < 5) setTimeout(ask, 400); else { C.openPanel(null); if (s.escQuiz.ok === 5) C.spark(10, 'Alle fünf richtig – echter Song-Contest-Profi! 🏆'); else C.toast('🧠 ' + s.escQuiz.ok + ' von 5 richtig. Morgen gibt es neue Fragen!'); C.quest('esc', 1); }
      } })));
    };
    ask();
  }
  // ---------------------------------------------------------------- News- und Insight-Terminal
  const TABS = [['all', '📰 Aktuell'], ['vorentscheid', '🗳️ Vorentscheide'], ['shows', '🎤 Halbfinale & Finale'], ['acts', '⭐ Acts & Kandidaten'], ['dates', '📅 Termine'], ['insights', '💡 Insights']];
  let tab = 'all';
  function openNews() { C.openPanel('pEsc'); render(); loadNews().then(render); }
  function render() {
    const esc = C.esc;
    $('escTabs').innerHTML = TABS.map(([k, n]) => `<button type="button" data-t="${k}" class="${tab === k ? 'on' : ''}">${n}</button>`).join('');
    let h = '';
    if (tab === 'dates') {
      const c = countdown();
      h += `<div class="escCard"><b>🎤 Song Contest ${NEXT.year} in ${NEXT.city} (${NEXT.country})</b><p>${NEXT.no}. Song Contest in der ${NEXT.venue}.</p><ul>${NEXT.shows.map(([n, dd]) => { const t = new Date(dd); return `<li>${n}: ${t.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}, ${t.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} Uhr</li>`; }).join('')}</ul>${c ? `<p class="escCd">${c.live ? '🔴 ' + c.n + ' läuft gerade!' : '⏳ Noch ' + c.d + ' Tage und ' + c.h + ' Stunden bis zum ' + c.n + '.'}</p>` : '<p>Die Shows sind vorbei – die nächsten Termine stehen in den News.</p>'}</div>`;
      h += `<div class="escCard"><b>🇩🇪 Deutschland</b><p>Deutschland gehört zu den „Big Five“ und steht automatisch im Finale. Der deutsche Beitrag wird Anfang ${NEXT.year} in einer Vorentscheid-Show gesucht – Termin und Kandidaten stehen in den Vorentscheid-News.</p></div>`;
      const ve = (news && news.items || []).filter(i => i.c === 'vorentscheid').slice(0, 5);
      if (ve.length) h += `<div class="escCard"><b>🗳️ Gerade aktuell bei den Vorentscheiden</b><ul>${ve.map(i => `<li><a href="${esc(i.u)}" target="_blank" rel="noopener">${esc(i.t)}</a> <small>${esc(i.s)}, ${ago(i.d)}</small></li>`).join('')}</ul></div>`;
      h += '<p class="hint">Stand der festen Termine: Dezember 2026 (Angaben der Veranstalter).</p>';
    } else if (tab === 'insights') {
      h += INSIGHTS.map(([i, t]) => `<div class="escCard ins"><span>${i}</span><p>${esc(t)}</p></div>`).join('');
      h += '<p class="hint">Mehr Wissen? Am Quiz-Pult gibt es jeden Tag fünf Fragen.</p>';
    } else {
      if (!news && newsLoading) h = '<p class="hint">Nachrichten werden geladen …</p>';
      else if (!news || !news.items || !news.items.length) h = '<p class="hint">Gerade keine Verbindung zu den Nachrichtenquellen – schau gleich noch einmal vorbei.</p>';
      else {
        const list = news.items.filter(i => tab === 'all' || i.c === tab).slice(0, 30);
        h = list.length ? list.map(i => `<a class="escItem" href="${esc(i.u)}" target="_blank" rel="noopener"><b>${esc(i.t)}</b>${i.x ? `<span>${esc(i.x)}</span>` : ''}<small>${esc(i.s)}${i.l === 'en' ? ' · englisch' : ''} · ${ago(i.d)}</small></a>`).join('') : '<p class="hint">Dazu gibt es gerade keine Meldungen.</p>';
        h += `<p class="hint">Automatisch aus ESC-Fanblogs: ${news.sources.map(s => `<a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.n)}</a>`).join(', ')}${news.stale ? ' (letzter Stand)' : ''}. Ein Klick öffnet den ganzen Beitrag beim Blog.</p>`;
      }
    }
    $('escBody').innerHTML = h;
  }
  function bindUi() { $('escTabs').addEventListener('click', e => { const b = e.target.closest('button[data-t]'); if (!b) return; tab = b.dataset.t; render(); }); }

  RW.Esc = {
    init(ctx) { C = ctx; T = root.THREE; E = RW.Engine; D = RW.Data; bindUi(); },
    build,
    act(it) {
      if (it.kind === 'escRadio') { chooseStation(); return true; }
      if (it.kind === 'escNews') { openNews(); return true; }
      if (it.kind === 'escQuiz') { quiz(); return true; }
      if (it.kind === 'escStage') { stage(); return true; }
      return false;
    },
    onEnter(a) { if (a.id === 'esc') { a.station = S().escSt || a.station; E.bloomTh = 0.85; E.bloomK = 0.85; loadNews().then(tickerDraw); } },
    _show: () => startShow(false), _news: () => news, QUIZ, INSIGHTS, NEXT
  };
})(typeof window !== 'undefined' ? window : globalThis);
