/* RicoReWi World – ESC-Museum & Kino (hinter der Douze Points Arena).
 * Kinosaal mit großer Leinwand: Videos vom offiziellen YouTube-Kanal „Eurovision Song Contest“ laufen über
 * youtube-nocookie.com direkt im Raum (das Video liegt als iframe hinter der WebGL-Szene und wird per CSS-3D genau
 * auf die Leinwand gelegt; die Leinwand ist ein „Loch“ in der Szene) – man kann weiter herumlaufen, sitzen und spielen.
 * Museum: Zeitstrahl aller Ausgaben 1956–2026 mit Gastgeberstadt, Siegerland, Interpret und Song, Länder-Wand,
 * Siegerhalle mit Kristall-Mikrofon, Mediathek mit neuesten Uploads, Playlist aller Uploads und freier Suche im Kanal. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {};
  const $ = id => document.getElementById(id);
  let C, T, E, D;
  const S = () => C.S;
  const CHANNEL = 'UCRpjHHu8ivVWs73uxHlWwFA', UPLOADS = 'UU' + CHANNEL.slice(2);
  const SOURCE = 'YouTube – offizieller Kanal „Eurovision Song Contest“ (EBU)';

  // ---------------------------------------------------------------- Länder (Name, Flagge, Farben für die Tafeln)
  const LAND = {
    ch: ['Schweiz', '🇨🇭', 'ch', '#d52b1e', '#fff'], nl: ['Niederlande', '🇳🇱', 'h', '#ae1c28', '#fff', '#21468b'], fr: ['Frankreich', '🇫🇷', 'v', '#0055a4', '#fff', '#ef4135'],
    lu: ['Luxemburg', '🇱🇺', 'h', '#ed2939', '#fff', '#00a1de'], dk: ['Dänemark', '🇩🇰', 'n', '#c8102e', '#fff'], it: ['Italien', '🇮🇹', 'v', '#009246', '#fff', '#ce2b37'],
    at: ['Österreich', '🇦🇹', 'h', '#ed2939', '#fff', '#ed2939'], gb: ['Vereinigtes Königreich', '🇬🇧', 'x', '#012169', '#c8102e', '#fff'], es: ['Spanien', '🇪🇸', 'h', '#aa151b', '#f1bf00', '#f1bf00', '#aa151b'],
    ie: ['Irland', '🇮🇪', 'v', '#169b62', '#fff', '#ff883e'], mc: ['Monaco', '🇲🇨', 'h', '#ce1126', '#fff'], se: ['Schweden', '🇸🇪', 'n', '#006aa7', '#fecc00'],
    il: ['Israel', '🇮🇱', 'h', '#fff', '#0038b8', '#fff', '#fff', '#0038b8', '#fff'], de: ['Deutschland', '🇩🇪', 'h', '#000', '#dd0000', '#ffce00'], no: ['Norwegen', '🇳🇴', 'n', '#ba0c2f', '#fff', '#00205b'],
    be: ['Belgien', '🇧🇪', 'v', '#000', '#fdda24', '#ef3340'], yu: ['Jugoslawien', '⭐', 'h', '#0c4076', '#fff', '#c6363c'], ee: ['Estland', '🇪🇪', 'h', '#0072ce', '#000', '#fff'],
    lv: ['Lettland', '🇱🇻', 'h', '#9e3039', '#9e3039', '#fff', '#9e3039', '#9e3039'], tr: ['Türkei', '🇹🇷', 'h', '#e30a17'], ua: ['Ukraine', '🇺🇦', 'h', '#0057b7', '#ffd700'],
    gr: ['Griechenland', '🇬🇷', 'h', '#0d5eaf', '#fff', '#0d5eaf', '#fff', '#0d5eaf', '#fff', '#0d5eaf', '#fff', '#0d5eaf'], fi: ['Finnland', '🇫🇮', 'n', '#fff', '#002f6c'],
    rs: ['Serbien', '🇷🇸', 'h', '#c6363c', '#0c4076', '#fff'], ru: ['Russland', '🇷🇺', 'h', '#fff', '#0039a6', '#d52b1e'], az: ['Aserbaidschan', '🇦🇿', 'h', '#0092bc', '#e4002b', '#00af66'],
    pt: ['Portugal', '🇵🇹', 'v', '#006600', '#ff0000', '#ff0000'], bg: ['Bulgarien', '🇧🇬', 'h', '#fff', '#00966e', '#d62612']
  };
  // ---------------------------------------------------------------- alle Ausgaben: [Jahr, Gastgeberstadt, Gastgeberland, [[Sieger, Interpret, Song], …]]
  const ED = [
    [1956, 'Lugano', 'ch', [['ch', 'Lys Assia', 'Refrain']]], [1957, 'Frankfurt am Main', 'de', [['nl', 'Corry Brokken', 'Net als toen']]], [1958, 'Hilversum', 'nl', [['fr', 'André Claveau', 'Dors, mon amour']]],
    [1959, 'Cannes', 'fr', [['nl', 'Teddy Scholten', 'Een beetje']]], [1960, 'London', 'gb', [['fr', 'Jacqueline Boyer', 'Tom Pillibi']]], [1961, 'Cannes', 'fr', [['lu', 'Jean-Claude Pascal', 'Nous les amoureux']]],
    [1962, 'Luxemburg', 'lu', [['fr', 'Isabelle Aubret', 'Un premier amour']]], [1963, 'London', 'gb', [['dk', 'Grethe & Jørgen Ingmann', 'Dansevise']]], [1964, 'Kopenhagen', 'dk', [['it', 'Gigliola Cinquetti', "Non ho l'età"]]],
    [1965, 'Neapel', 'it', [['lu', 'France Gall', 'Poupée de cire, poupée de son']]], [1966, 'Luxemburg', 'lu', [['at', 'Udo Jürgens', 'Merci, Chérie']]], [1967, 'Wien', 'at', [['gb', 'Sandie Shaw', 'Puppet on a String']]],
    [1968, 'London', 'gb', [['es', 'Massiel', 'La, la, la']]], [1969, 'Madrid', 'es', [['es', 'Salomé', 'Vivo cantando'], ['gb', 'Lulu', 'Boom Bang-a-Bang'], ['nl', 'Lenny Kuhr', 'De troubadour'], ['fr', 'Frida Boccara', 'Un jour, un enfant']]],
    [1970, 'Amsterdam', 'nl', [['ie', 'Dana', 'All Kinds of Everything']]], [1971, 'Dublin', 'ie', [['mc', 'Séverine', 'Un banc, un arbre, une rue']]], [1972, 'Edinburgh', 'gb', [['lu', 'Vicky Leandros', 'Après toi']]],
    [1973, 'Luxemburg', 'lu', [['lu', 'Anne-Marie David', 'Tu te reconnaîtras']]], [1974, 'Brighton', 'gb', [['se', 'ABBA', 'Waterloo']]], [1975, 'Stockholm', 'se', [['nl', 'Teach-In', 'Ding-a-dong']]],
    [1976, 'Den Haag', 'nl', [['gb', 'Brotherhood of Man', 'Save Your Kisses for Me']]], [1977, 'London', 'gb', [['fr', 'Marie Myriam', "L'oiseau et l'enfant"]]], [1978, 'Paris', 'fr', [['il', 'Izhar Cohen & Alphabeta', 'A-Ba-Ni-Bi']]],
    [1979, 'Jerusalem', 'il', [['il', 'Milk and Honey', 'Hallelujah']]], [1980, 'Den Haag', 'nl', [['ie', 'Johnny Logan', "What's Another Year"]]], [1981, 'Dublin', 'ie', [['gb', 'Bucks Fizz', 'Making Your Mind Up']]],
    [1982, 'Harrogate', 'gb', [['de', 'Nicole', 'Ein bißchen Frieden']]], [1983, 'München', 'de', [['lu', 'Corinne Hermès', 'Si la vie est cadeau']]], [1984, 'Luxemburg', 'lu', [['se', 'Herreys', 'Diggi-Loo Diggi-Ley']]],
    [1985, 'Göteborg', 'se', [['no', 'Bobbysocks!', 'La det swinge']]], [1986, 'Bergen', 'no', [['be', 'Sandra Kim', "J'aime la vie"]]], [1987, 'Brüssel', 'be', [['ie', 'Johnny Logan', 'Hold Me Now']]],
    [1988, 'Dublin', 'ie', [['ch', 'Céline Dion', 'Ne partez pas sans moi']]], [1989, 'Lausanne', 'ch', [['yu', 'Riva', 'Rock Me']]], [1990, 'Zagreb', 'yu', [['it', 'Toto Cutugno', 'Insieme: 1992']]],
    [1991, 'Rom', 'it', [['se', 'Carola', 'Fångad av en stormvind']]], [1992, 'Malmö', 'se', [['ie', 'Linda Martin', 'Why Me?']]], [1993, 'Millstreet', 'ie', [['ie', 'Niamh Kavanagh', 'In Your Eyes']]],
    [1994, 'Dublin', 'ie', [['ie', 'Paul Harrington & Charlie McGettigan', "Rock 'n' Roll Kids"]]], [1995, 'Dublin', 'ie', [['no', 'Secret Garden', 'Nocturne']]], [1996, 'Oslo', 'no', [['ie', 'Eimear Quinn', 'The Voice']]],
    [1997, 'Dublin', 'ie', [['gb', 'Katrina and the Waves', 'Love Shine a Light']]], [1998, 'Birmingham', 'gb', [['il', 'Dana International', 'Diva']]], [1999, 'Jerusalem', 'il', [['se', 'Charlotte Nilsson', 'Take Me to Your Heaven']]],
    [2000, 'Stockholm', 'se', [['dk', 'Olsen Brothers', 'Fly on the Wings of Love']]], [2001, 'Kopenhagen', 'dk', [['ee', 'Tanel Padar, Dave Benton & 2XL', 'Everybody']]], [2002, 'Tallinn', 'ee', [['lv', 'Marie N', 'I Wanna']]],
    [2003, 'Riga', 'lv', [['tr', 'Sertab Erener', 'Everyway That I Can']]], [2004, 'Istanbul', 'tr', [['ua', 'Ruslana', 'Wild Dances']]], [2005, 'Kiew', 'ua', [['gr', 'Helena Paparizou', 'My Number One']]],
    [2006, 'Athen', 'gr', [['fi', 'Lordi', 'Hard Rock Hallelujah']]], [2007, 'Helsinki', 'fi', [['rs', 'Marija Šerifović', 'Molitva']]], [2008, 'Belgrad', 'rs', [['ru', 'Dima Bilan', 'Believe']]],
    [2009, 'Moskau', 'ru', [['no', 'Alexander Rybak', 'Fairytale']]], [2010, 'Oslo', 'no', [['de', 'Lena', 'Satellite']]], [2011, 'Düsseldorf', 'de', [['az', 'Ell & Nikki', 'Running Scared']]],
    [2012, 'Baku', 'az', [['se', 'Loreen', 'Euphoria']]], [2013, 'Malmö', 'se', [['dk', 'Emmelie de Forest', 'Only Teardrops']]], [2014, 'Kopenhagen', 'dk', [['at', 'Conchita Wurst', 'Rise Like a Phoenix']]],
    [2015, 'Wien', 'at', [['se', 'Måns Zelmerlöw', 'Heroes']]], [2016, 'Stockholm', 'se', [['ua', 'Jamala', '1944']]], [2017, 'Kiew', 'ua', [['pt', 'Salvador Sobral', 'Amar pelos dois']]],
    [2018, 'Lissabon', 'pt', [['il', 'Netta', 'Toy']]], [2019, 'Tel Aviv', 'il', [['nl', 'Duncan Laurence', 'Arcade']]], [2020, 'Rotterdam', 'nl', []],
    [2021, 'Rotterdam', 'nl', [['it', 'Måneskin', 'Zitti e buoni']]], [2022, 'Turin', 'it', [['ua', 'Kalush Orchestra', 'Stefania']]], [2023, 'Liverpool', 'gb', [['se', 'Loreen', 'Tattoo']]],
    [2024, 'Malmö', 'se', [['ch', 'Nemo', 'The Code']]], [2025, 'Basel', 'ch', [['at', 'JJ', 'Wasted Love']]], [2026, 'Wien', 'at', [['bg', 'DARA', 'Bangaranga']]]
  ];
  const land = k => LAND[k] || [k, '', 'h', '#888'];
  const edNote = e => e[0] === 2020 ? 'abgesagt (Corona-Pandemie)' : e[0] === 2023 ? 'ausgerichtet vom Vereinigten Königreich für die Ukraine' : e[3].length > 1 ? 'vier Länder punktgleich auf Platz 1' : '';
  function stats() {
    const m = {};
    for (const e of ED) { (m[e[2]] = m[e[2]] || { w: [], h: [] }).h.push(e[0]); for (const w of e[3]) (m[w[0]] = m[w[0]] || { w: [], h: [] }).w.push(e[0]); }
    return Object.entries(m).sort((a, b) => b[1].w.length - a[1].w.length || b[1].h.length - a[1].h.length || land(a[0])[0].localeCompare(land(b[0])[0], 'de'));
  }
  function drawFlag(g, k, x, y, w, h) {
    const f = land(k), t = f[2], c = f.slice(3);
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    if (t === 'v') c.forEach((col, i) => { g.fillStyle = col; g.fillRect(x + i * w / c.length, y, w / c.length + 1, h); });
    else if (t === 'h') c.forEach((col, i) => { g.fillStyle = col; g.fillRect(x, y + i * h / c.length, w, h / c.length + 1); });
    else if (t === 'ch') { g.fillStyle = c[0]; g.fillRect(x, y, w, h); g.fillStyle = c[1]; g.fillRect(x + w / 2 - h * 0.1, y + h * 0.2, h * 0.2, h * 0.6); g.fillRect(x + w / 2 - h * 0.3, y + h * 0.4, h * 0.6, h * 0.2); }
    else if (t === 'x') { g.fillStyle = c[0]; g.fillRect(x, y, w, h); g.strokeStyle = c[2]; g.lineWidth = h * 0.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y + h); g.moveTo(x + w, y); g.lineTo(x, y + h); g.stroke(); g.fillStyle = c[2]; g.fillRect(x, y + h * 0.35, w, h * 0.3); g.fillRect(x + w / 2 - h * 0.15, y, h * 0.3, h); g.fillStyle = c[1]; g.fillRect(x, y + h * 0.4, w, h * 0.2); g.fillRect(x + w / 2 - h * 0.1, y, h * 0.2, h); }
    else { g.fillStyle = c[0]; g.fillRect(x, y, w, h); const cx = x + w * 0.36; if (c[2]) { g.fillStyle = c[1]; g.fillRect(cx - h * 0.14, y, h * 0.28, h); g.fillRect(x, y + h * 0.36, w, h * 0.28); g.fillStyle = c[2]; g.fillRect(cx - h * 0.07, y, h * 0.14, h); g.fillRect(x, y + h * 0.43, w, h * 0.14); } else { g.fillStyle = c[1]; g.fillRect(cx - h * 0.1, y, h * 0.2, h); g.fillRect(x, y + h * 0.4, w, h * 0.2); } }
    g.restore(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  }
  const _ft = {};
  function flagTex(k) { return _ft[k] || (_ft[k] = E.canvasTex(96, 64, (g) => drawFlag(g, k, 0, 0, 96, 64))); }
  function fit(g, s, max, px, wgt) { let p = px; g.font = E.font(p, wgt); while (g.measureText(s).width > max && p > 10) { p -= 1; g.font = E.font(p, wgt); } return s; }

  // ---------------------------------------------------------------- Kino: Video hinter der Szene, per CSS-3D auf die Leinwand gelegt
  const V = { on: false, id: '', list: '', title: '', paused: false, view: null, cam: null, el: null, frame: null, obj: null, hole: null, poster: null, volT: 0, ready: false, err: false };
  const SCR = { x: 0, y: 6.2, z: -31.75, w: 16, h: 9 };
  function cssSetup() {
    if (V.view) return;
    const view = V.view = document.createElement('div'); view.id = 'cssView'; view.setAttribute('aria-hidden', 'true');
    const cam = V.cam = document.createElement('div'); cam.style.cssText = 'position:absolute;inset:0;transform-style:preserve-3d;pointer-events:none';
    const el = V.el = document.createElement('div'); el.style.cssText = 'position:absolute;width:1280px;height:720px;background:#000;pointer-events:none;backface-visibility:hidden';
    cam.appendChild(el); view.appendChild(cam);
    const sc = $('scene'); sc.parentNode.insertBefore(view, sc);
    addEventListener('message', onMsg);
  }
  const eps = v => Math.abs(v) < 1e-10 ? 0 : v;
  const camCss = e => 'matrix3d(' + [e[0], -e[1], e[2], e[3], e[4], -e[5], e[6], e[7], e[8], -e[9], e[10], e[11], e[12], -e[13], e[14], e[15]].map(eps).join(',') + ')';
  const objCss = e => 'matrix3d(' + [e[0], e[1], e[2], e[3], -e[4], -e[5], -e[6], -e[7], e[8], e[9], e[10], e[11], e[12], e[13], e[14], e[15]].map(eps).join(',') + ')';
  let tmpV = null;
  function post() {
    if (!V.on || !V.view) return;
    const a = C.G.area, here = a && a.id === 'escmuseum';
    const cam = E.camera; tmpV = tmpV || new T.Vector3();
    tmpV.set(SCR.x, SCR.y, SCR.z).applyMatrix4(cam.matrixWorldInverse);
    const vis = here && tmpV.z < -0.3;
    V.view.style.visibility = vis ? 'visible' : 'hidden';
    if (!vis) return;
    const w = innerWidth, h = innerHeight, fov = cam.projectionMatrix.elements[5] * h / 2;
    V.view.style.perspective = fov + 'px';
    V.cam.style.transform = 'translateZ(' + fov + 'px)' + camCss(cam.matrixWorldInverse.elements) + 'translate(' + w / 2 + 'px,' + h / 2 + 'px)';
    V.el.style.transform = 'translate(-50%,-50%)' + objCss(V.obj.matrixWorld.elements);
  }
  const ytOrigin = 'https://www.youtube-nocookie.com';
  function send(func, args) { try { V.frame && V.frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args: args || [] }), ytOrigin); } catch (e) { } }
  function onMsg(e) {
    if (e.origin !== ytOrigin || !V.frame || e.source !== V.frame.contentWindow) return;
    let d; try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch (x) { return; }
    if (!d) return;
    if (d.event === 'onReady' || d.event === 'initialDelivery') V.ready = true;
    if (d.event === 'onError') { V.err = true; C.toast('📺 Dieses Video gibt der Kanal nicht zum Einbetten frei – bitte ein anderes auswählen.', 6000); bar(); }
    if (d.event === 'infoDelivery' && d.info) {
      if (d.info.playerState != null) { V.paused = d.info.playerState === 2; if (d.info.playerState === 0 && !V.list) C.toast('🎬 Video zu Ende – am Mediathek-Terminal wartet noch mehr.'); bar(); }
      if (d.info.videoData && d.info.videoData.title && V.list) { V.title = d.info.videoData.title; V.id = d.info.videoData.video_id || V.id; bar(); }
    }
  }
  function consent(go) {
    if (S().ytOk) return go();
    RW.Life.choice('📺 Videos von YouTube', 'Die Videos kommen direkt vom offiziellen YouTube-Kanal „Eurovision Song Contest“ und laufen im erweiterten Datenschutzmodus (youtube-nocookie.com). Beim Abspielen werden trotzdem Daten wie deine IP-Adresse an YouTube/Google übertragen.', [
      { label: '▶ Einverstanden – abspielen', primary: true, run: () => { S().ytOk = true; C.save(); C.openPanel(null); go(); } },
      { label: 'Lieber nicht', run: () => C.openPanel(null) }]);
  }
  function play(id, title, list) {
    if (C.G.area && C.G.area.id !== 'escmuseum') return C.toast('🎬 Videos laufen im ESC-Kino hinter der Arena');
    consent(() => {
      cssSetup(); stop(true);
      const o = /^https?:/.test(location.origin) ? '&origin=' + encodeURIComponent(location.origin) : '';
      const src = list ? ytOrigin + '/embed/videoseries?list=' + list + '&autoplay=1&enablejsapi=1&rel=0&playsinline=1' + o : ytOrigin + '/embed/' + id + '?autoplay=1&enablejsapi=1&rel=0&playsinline=1' + o;
      const f = V.frame = document.createElement('iframe');
      f.src = src; f.title = title || 'Video'; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.style.cssText = 'width:100%;height:100%;border:0;display:block;pointer-events:none';
      f.addEventListener('load', () => { try { f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 'rrw', channel: 'widget' }), ytOrigin); } catch (e) { } setTimeout(volume, 1500); });
      V.el.appendChild(f);
      Object.assign(V, { on: true, id: id || '', list: list || '', title: title || 'Video', paused: false, ready: false, err: false, volT: 0 });
      V.hole.visible = true; V.poster.visible = false; V.light.intensity = 0.35;
      bar(); C.toast('🎬 Läuft auf der Leinwand – du kannst weiter herumlaufen. Setz dich in eine Reihe, wenn du magst! 🍿', 4500);
    });
  }
  function stop(quiet) {
    if (V.frame) { V.frame.remove(); V.frame = null; }
    V.on = false; if (V.view) V.view.style.visibility = 'hidden';
    if (V.hole) { V.hole.visible = false; V.poster.visible = true; V.light.intensity = 1.1; }
    bar(); if (!quiet) C.toast('⏹ Video gestoppt');
  }
  function volume() {
    if (!V.on || !V.frame) return;
    const p = C.G.player.pos, d = Math.hypot(p.x - SCR.x, p.z - SCR.z), base = (S().vol == null ? 0.7 : S().vol);
    send('setVolume', [Math.round(Math.max(8, Math.min(100, 112 - d * 2.6)) * base)]);
  }
  function bar() {
    const b = $('cinemaBar'); if (!b) return;
    if (!V.on) { b.hidden = true; return; }
    b.hidden = !(C.G.area && C.G.area.id === 'escmuseum');
    b.innerHTML = `<div><b>${V.paused ? '⏸' : '▶'} ${C.esc(V.title)}</b><small>Quelle: ${C.esc(SOURCE)}</small></div><span>${V.list ? '<button type="button" data-c="next" aria-label="Nächstes Video">⏭</button>' : ''}<button type="button" data-c="pause" aria-label="Pause oder weiter">${V.paused ? '▶' : '⏸'}</button><button type="button" data-c="stop" aria-label="Stopp">⏹</button></span>`;
  }

  // ---------------------------------------------------------------- Bau
  let A = null;
  async function build() {
    const W = 36, Dp = 64, H = 12;
    const floor = E.pbr('marble', 5, { rough: 0.35, color: '#1b1826', envI: 0.4 });
    const wall = new T.MeshStandardMaterial({ color: '#141226', roughness: 0.85, envMapIntensity: 0.15 });
    const a = E.interior('escmuseum', W, Dp, H, { floor, wall, hemiI: 0.3, hemiS: '#8a7ab8', hemiG: '#1a1024', ceil: '#07060d', quiet: true });
    A = a; const G = a.group; a.bg = '#05040a'; a.quiet = true; a.fog = [40, 120];
    a.fog = [40, 120]; const ex = a.inter.find(i => i.kind === 'exit'); if (ex) { ex.kind = 'escBack'; ex.label = 'Zurück in die Douze Points Arena'; }
    const glowM = (c, k) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k || 2), toneMapped: false });
    const metal = new T.MeshStandardMaterial({ color: '#202232', metalness: 0.8, roughness: 0.3 });
    // Kino: Teppich, Leinwand mit Leuchtrahmen, Vorhänge, Sitzreihen
    const carpet = new T.Mesh(new T.PlaneGeometry(W, 30), new T.MeshStandardMaterial({ color: '#3a0d1c', roughness: 0.95, envMapIntensity: 0.2 })); carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, 0.01, -17); G.add(carpet);
    const frame = E.box(SCR.w + 0.8, SCR.h + 0.8, 0.3, metal); frame.position.set(SCR.x, SCR.y, SCR.z - 0.2); G.add(frame);
    for (const [w, h, x, y] of [[SCR.w + 0.9, 0.1, 0, SCR.h / 2 + 0.42], [SCR.w + 0.9, 0.1, 0, -SCR.h / 2 - 0.42], [0.1, SCR.h + 0.9, SCR.w / 2 + 0.42, 0], [0.1, SCR.h + 0.9, -SCR.w / 2 - 0.42, 0]]) { const s = E.box(w, h, 0.05, glowM('#ff3df0', 2.2)); s.castShadow = false; s.position.set(SCR.x + x, SCR.y + y, SCR.z - 0.02); G.add(s); }
    const curtain = new T.MeshStandardMaterial({ color: '#7a0f2a', roughness: 0.9, envMapIntensity: 0.3 });
    for (const sx of [-1, 1]) for (let k = 0; k < 6; k++) { const c = new T.Mesh(new T.CylinderGeometry(0.35, 0.35, 11, 10), curtain); c.position.set(sx * (SCR.w / 2 + 1.3 + k * 0.55), 5.5, SCR.z + 0.2); G.add(c); }
    const posterTex = E.canvasTex(1280, 720, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1a0630'); gr.addColorStop(1, '#3a0a3a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.textAlign = 'center'; g.fillStyle = '#ffd45a'; g.font = E.font(44, 700); g.fillText('DOUZE POINTS KINO', w / 2, 180);
      g.fillStyle = '#fff'; g.font = E.font(86, 900); g.fillText('ESC-Museum & Kino', w / 2, 320);
      g.font = E.font(40, 600); g.fillText('Am Mediathek-Terminal einen Film auswählen 🎬', w / 2, 430);
      g.font = E.font(28, 500); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText('Videos: ' + SOURCE, w / 2, 620);
    });
    V.poster = new T.Mesh(new T.PlaneGeometry(SCR.w, SCR.h), new T.MeshBasicMaterial({ map: posterTex, toneMapped: false })); V.poster.position.set(SCR.x, SCR.y, SCR.z); G.add(V.poster);
    V.hole = new T.Mesh(new T.PlaneGeometry(SCR.w, SCR.h), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, blending: T.NoBlending, depthWrite: true }));
    V.hole.position.set(SCR.x, SCR.y, SCR.z + 0.01); V.hole.renderOrder = 10; V.hole.visible = false; G.add(V.hole);
    V.obj = new T.Object3D(); V.obj.position.set(SCR.x, SCR.y, SCR.z + 0.01); V.obj.scale.setScalar(SCR.w / 1280); G.add(V.obj);
    V.light = new T.PointLight('#c8b8ff', 1.1, 26, 1.6); V.light.position.set(0, 6, -26); G.add(V.light);
    const src = E.canvasTex(1024, 64, (g, w, h) => { g.fillStyle = '#0a0812'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = E.font(28, 600); g.fillText('Quelle der Videos: ' + SOURCE, w / 2, h / 2); });
    const srcP = new T.Mesh(new T.PlaneGeometry(9, 0.56), new T.MeshBasicMaterial({ map: src, toneMapped: false })); srcP.position.set(0, 1.05, SCR.z + 0.05); G.add(srcP);
    // Kinosaal mit ansteigenden Reihen (Stadion-Bestuhlung), oben eine Galerie, Treppe hinunter ins Museum
    const ROWS = 7, RZ0 = -21.5, RDZ = 1.9, RH = 0.3, rows = [], perSide = 13, SX0 = 1.7, SDX = 0.86;
    for (let r = 0; r < ROWS; r++) rows.push({ z: RZ0 + r * RDZ, h: r * RH });
    const topH = (ROWS - 1) * RH, landZ1 = -5, stairZ1 = -2;
    a.groundAt = (x, z) => {
      if (Math.abs(x) > 17.5) return 0;
      if (z < RZ0 - RDZ / 2 || z >= stairZ1) return 0;
      if (z >= landZ1) return topH * (stairZ1 - z) / (stairZ1 - landZ1);
      const r = Math.max(0, Math.min(ROWS - 1, Math.round((z - RZ0) / RDZ)));
      return z > rows[ROWS - 1].z + RDZ / 2 ? topH : rows[r].h;
    };
    const stepM = new T.MeshStandardMaterial({ color: '#1d0a18', roughness: 0.9, envMapIntensity: 0.15 });
    for (let r = 1; r < ROWS; r++) { const b = E.box(35.4, rows[r].h, RDZ, stepM); b.position.set(0, rows[r].h / 2, rows[r].z); G.add(b); }
    { const top = rows[ROWS - 1]; const lz0 = top.z + RDZ / 2, b = E.box(35.4, topH, landZ1 - lz0, stepM); b.position.set(0, topH / 2, (lz0 + landZ1) / 2); G.add(b); }
    for (let k = 0; k < 6; k++) { const h2 = topH * (6 - k) / 6, z = landZ1 + k * 0.5 + 0.25, b = E.box(35.4, h2, 0.5, stepM); b.position.set(0, h2 / 2, z); G.add(b);
      const st = E.box(35.4, 0.03, 0.04, glowM(k % 2 ? '#22d3ee' : '#ff3df0', 1.6)); st.castShadow = false; st.position.set(0, h2 + 0.01, z - 0.24); G.add(st); }
    for (let r = 1; r < ROWS; r++) for (const x of [-15.4, 0, 15.4]) { const st = E.box(1.6, 0.03, 0.04, glowM('#ffd45a', 1.8)); st.castShadow = false; st.position.set(x, rows[r].h + 0.01, rows[r].z - RDZ / 2 + 0.02); G.add(st); }
    // Sessel mit Armlehnen und Becherhaltern
    const seatM = new T.MeshStandardMaterial({ color: '#8a0e26', roughness: 0.85, envMapIntensity: 0.3 });
    const seatG = new T.BoxGeometry(0.7, 0.45, 0.62); seatG.translate(0, 0.25, 0); const backG = new T.BoxGeometry(0.72, 0.85, 0.14); backG.translate(0, 0.85, 0.33);
    const armG = new T.BoxGeometry(0.12, 0.08, 0.6); armG.translate(0, 0.66, 0); const cupG = new T.CylinderGeometry(0.05, 0.05, 0.03, 10); cupG.translate(0, 0.71, -0.2);
    const nS = ROWS * perSide * 2, seats = new T.InstancedMesh(seatG, seatM, nS), backs = new T.InstancedMesh(backG, seatM, nS);
    const arms = new T.InstancedMesh(armG, metal, ROWS * (perSide + 1) * 2), cups = new T.InstancedMesh(cupG, glowM('#22d3ee', 1.2), ROWS * (perSide + 1) * 2), m4 = new T.Matrix4();
    const seatList = []; let k = 0, ka = 0;
    rows.forEach((row, r) => {
      for (const sx of [-1, 1]) {
        for (let i = 0; i < perSide; i++) { const x = sx * (SX0 + i * SDX); m4.makeTranslation(x, row.h, row.z); seats.setMatrixAt(k, m4); backs.setMatrixAt(k, m4); k++; seatList.push({ x, z: row.z, y: row.h, r, shelf: { x: x + 0.43, y: row.h + 0.72, z: row.z - 0.2 }, busy: false }); }
        for (let i = 0; i <= perSide; i++) { const x = sx * (SX0 - SDX / 2 + i * SDX); m4.makeTranslation(x, row.h, row.z); arms.setMatrixAt(ka, m4); cups.setMatrixAt(ka, m4); ka++; }
        { const rc = E.rect(sx * (SX0 + (perSide - 1) * SDX / 2), row.z + 0.1, perSide * SDX, 0.85); rc.nocam = true; a.colliders.push(rc); }
      }
      for (const x of [0, -14.6, 14.6]) a.inter.push({ x, z: row.z, r: 1.1, kind: 'cinemaSeat', row: r, label: '🍿 Platz nehmen (Reihe ' + (r + 1) + ')' });
    });
    seats.castShadow = backs.castShadow = arms.castShadow = false; G.add(seats, backs, arms, cups); a.rows = rows.map(x => x.z); a.seatList = seatList;
    // Fans aus aller Welt auf den Plätzen (sitzend, mit Popcorn & Getränk; von vorn und hinten)
    const fanSeats = seatList.filter((s2, i) => (i * 7919) % 100 < 58);
    fanSeats.forEach(s2 => { s2.busy = true; });
    const bk = await RW.Crowd.bake({ n: [6, 10, 14][E.q], sit: true, seed: 2100 });
    V.fans = RW.Crowd.cards(bk, fanSeats.map(s2 => ({ x: s2.x, y: s2.y, z: s2.z, ry: Math.PI })), { sit: true, tint: '#d8d0e8' }); G.add(V.fans.mesh);
    // Sternenhimmel, Fahnen-Girlanden unter der Decke, Wandplakate der Gastgeberstädte
    { const n = 320, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 34; pos[i * 3 + 1] = 11.6; pos[i * 3 + 2] = -31 + Math.random() * 62; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); const st = new T.Points(g, new T.PointsMaterial({ size: 0.06, color: new T.Color(2, 2, 2.4), toneMapped: false })); G.add(st); }
    { const codes = Object.keys(LAND); for (let line = 0; line < 4; line++) { const z = -26 + line * 5.5; for (let i = 0; i < 22; i++) { const t2 = i / 21, f = new T.Mesh(new T.PlaneGeometry(0.9, 0.6), new T.MeshBasicMaterial({ map: flagTex(codes[(i + line * 5) % codes.length]), side: T.DoubleSide })); f.position.set(-16 + t2 * 32, 10.9 - Math.sin(t2 * Math.PI) * 0.9, z); G.add(f); } } }
    const POST = [[1956, 'Lugano', 'ch'], [1974, 'Brighton', 'gb'], [1994, 'Dublin', 'ie'], [2014, 'Kopenhagen', 'dk'], [2016, 'Stockholm', 'se'], [2018, 'Lissabon', 'pt'], [2022, 'Turin', 'it'], [2023, 'Liverpool', 'gb'], [2024, 'Malmö', 'se'], [2025, 'Basel', 'ch'], [2026, 'Wien', 'at'], [2027, 'Burgas', 'bg']];
    POST.forEach(([y, city, cc2], i) => {
      const tex = E.canvasTex(256, 384, (g) => { const gr = g.createLinearGradient(0, 0, 256, 384); gr.addColorStop(0, ['#ff3df0', '#22d3ee', '#ffd45a', '#a46cff'][i % 4]); gr.addColorStop(1, '#14061f'); g.fillStyle = gr; g.fillRect(0, 0, 256, 384);
        g.fillStyle = 'rgba(255,255,255,.15)'; for (let s3 = 0; s3 < 30; s3++) { g.beginPath(); g.arc((s3 * 73) % 256, (s3 * 131) % 384, 2 + (s3 % 4), 0, 7); g.fill(); }
        drawFlag(g, cc2, 78, 60, 100, 64); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = E.font(72, 900); g.fillText(String(y), 128, 220); fit(g, city, 230, 40, 800); g.fillText(city, 128, 275); g.font = E.font(18, 600); g.fillText(y === 2027 ? 'NÄCHSTER HALT' : 'SONG CONTEST', 128, 330); });
      const sx = i < 6 ? -1 : 1, j2 = i % 6, pl = new T.Mesh(new T.PlaneGeometry(1.8, 2.7), new T.MeshBasicMaterial({ map: tex, toneMapped: false, color: new T.Color(0.9, 0.9, 0.9) }));
      const z = -27 + j2 * 3.6; pl.position.set(sx * 17.9, 5.2, z); pl.rotation.y = -sx * Math.PI / 2; G.add(pl);
      const fr = E.box(0.06, 2.9, 2.0, glowM('#ffd45a', 1.3)); fr.castShadow = false; fr.position.set(sx * 17.95, 5.2, z); G.add(fr);
    });
    { const sign = E.neonSign('DOUZE POINTS KINO', '#ff3df0', null, 7, 0.9); sign.position.set(0, 11.3, SCR.z + 0.15); G.add(sign); }
    // Snack-Theke und Mediathek-Terminals am Übergang zum Museum
    { const g = new T.Group(); g.position.set(-14, 0, 1); G.add(g); const b = E.box(3, 1.1, 1.1, new T.MeshStandardMaterial({ color: '#c8102e', roughness: 0.6 })); b.position.y = 0.55; g.add(b);
      const glass = new T.Mesh(new T.BoxGeometry(1.2, 0.9, 0.8), new T.MeshStandardMaterial({ color: '#fff6c8', transparent: true, opacity: 0.45, roughness: 0.1 })); glass.position.set(-0.6, 1.55, 0); g.add(glass);
      const pop = RW.Snacks.model('popcorn'); pop.scale.setScalar(2.2); pop.position.set(-0.6, 1.1, 0); g.add(pop);
      for (const [kd, x] of [['nachos', 0.4], ['drink', 0.9], ['hotdog', 0.6]]) { const m = RW.Snacks.model(kd); m.scale.setScalar(1.6); m.position.set(x, 1.12, kd === 'hotdog' ? -0.3 : 0.2); g.add(m); }
      const sign = E.neonSign('Snacks & Drinks', '#ffd45a', null, 3, 0.6); sign.position.set(0, 2.6, 0.1); g.add(sign);
      a.colliders.push(E.rect(-14, 1, 3.2, 1.4)); a.inter.push({ x: -14, z: 2.4, r: 1.6, kind: 'snackShop', title: '🍿 Kino-Snacks', kinds: ['popcorn', 'nachos', 'drink', 'hotdog', 'icecream'], label: '🍿 Snacks & Getränke kaufen' }); }
    const desk = (x, z, ry) => { const g = new T.Group(); g.position.set(x, a.groundAt(x, z), z); g.rotation.y = ry; G.add(g);
      const b = E.box(1.4, 1.05, 0.7, metal); b.position.y = 0.52; g.add(b); const sc = E.box(1.3, 0.8, 0.06, glowM('#22d3ee', 1.3)); sc.position.set(0, 1.5, -0.1); sc.rotation.x = -0.25; g.add(sc);
      const s = E.neonSign('Mediathek', '#22d3ee', null, 2, 0.45); s.position.set(0, 2.3, 0); g.add(s);
      a.colliders.push(E.rect(x, z, 1.5, 1.5)); a.inter.push({ x: x + Math.sin(ry) * 1.2, z: z + Math.cos(ry) * 1.2, r: 1.5, kind: 'mediathek', label: '🎬 Mediathek: Videos, Suche, alle Ausgaben' }); };
    desk(14, 1, 0); desk(-6, 28.5, Math.PI); desk(6, 28.5, Math.PI); desk(-10, -6.4, Math.PI);
    // Museum: Zeitstrahl-Tafeln aus einem Texturatlas (8 × 9 Kacheln)
    const TW = 256, TH = 227, atlas = E.canvasTex(2048, 2048, (g) => {
      ED.forEach((e, i) => {
        const x = (i % 8) * TW, y = Math.floor(i / 8) * TH, win = e[3];
        const gr = g.createLinearGradient(x, y, x, y + TH); gr.addColorStop(0, '#2a1450'); gr.addColorStop(1, '#120a24'); g.fillStyle = gr; g.fillRect(x + 4, y + 4, TW - 8, TH - 8);
        g.strokeStyle = win.length ? '#ffd45a' : '#777'; g.lineWidth = 3; g.strokeRect(x + 6, y + 6, TW - 12, TH - 12);
        g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = E.font(52, 900); g.fillText(String(e[0]), x + TW / 2, y + 60);
        g.fillStyle = '#ffd45a'; fit(g, e[1], TW - 30, 20, 700); g.fillText(e[1], x + TW / 2, y + 88);
        if (!win.length) { g.fillStyle = '#ccc'; g.font = E.font(22, 700); g.fillText('abgesagt', x + TW / 2, y + 140); g.font = E.font(16, 500); g.fillText('(Corona-Pandemie)', x + TW / 2, y + 166); return; }
        if (win.length > 1) { win.forEach((w2, j) => drawFlag(g, w2[0], x + 22 + j * 54, y + 104, 46, 30)); g.fillStyle = '#fff'; g.font = E.font(19, 700); g.fillText('4 Siegerländer!', x + TW / 2, y + 168); g.font = E.font(15, 500); g.fillText('Salomé · Lulu · Lenny Kuhr · Frida Boccara', x + TW / 2, y + 196); return; }
        const w1 = win[0]; drawFlag(g, w1[0], x + TW / 2 - 30, y + 102, 60, 38);
        g.fillStyle = '#fff'; fit(g, w1[1], TW - 26, 22, 800); g.fillText(w1[1], x + TW / 2, y + 168);
        g.fillStyle = 'rgba(255,255,255,.85)'; const s2 = '„' + w1[2] + '“'; fit(g, s2, TW - 26, 18, 500); g.fillText(s2, x + TW / 2, y + 196);
      });
    });
    const plq = [], cols = 18, z0 = 0, dz = 1.72;
    ED.forEach((e, i) => {
      const wallI = i < 36 ? 0 : 1, j = i % 36, col = Math.floor(j / 2), row = j % 2, sx = wallI ? 1 : -1;
      const g = new T.PlaneGeometry(1.5, 1.33), uv = g.attributes.uv, u0 = (i % 8) * TW / 2048, v0 = 1 - (Math.floor(i / 8) + 1) * TH / 2048;
      for (let q = 0; q < uv.count; q++) uv.setXY(q, u0 + uv.getX(q) * TW / 2048, v0 + uv.getY(q) * TH / 2048);
      const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: atlas, toneMapped: false, color: new T.Color(0.95, 0.95, 0.95) }));
      const z = z0 + (wallI ? col : col) * dz; m.position.set(sx * 17.86, row ? 1.75 : 3.25, z); m.rotation.y = -sx * Math.PI / 2; G.add(m); plq.push(m);
      if (row === 0) a.inter.push({ x: sx * 16.6, z, r: 0.85, kind: 'plaque', eds: [e, ED[i + 1]].filter(Boolean), label: '🏆 ' + e[0] + (ED[i + 1] ? ' / ' + ED[i + 1][0] : '') + ' – Ausgaben ansehen' });
    });
    for (const sx of [-1, 1]) { const strip = E.box(0.08, 0.06, cols * dz, glowM('#ffd45a', 1.6)); strip.castShadow = false; strip.position.set(sx * 17.8, 4.15, z0 + (cols - 1) * dz / 2); G.add(strip);
      const t = E.neonSign(sx < 0 ? '1956 – 1991' : '1992 – 2026', '#ff3df0', null, 4, 0.8); t.position.set(sx * 17.85, 5, z0 + (cols - 1) * dz / 2); t.rotation.y = -sx * Math.PI / 2; G.add(t); }
    // Länder-Wand am Eingang
    const st = stats(), cw = E.canvasTex(1024, 640, (g, w, h) => {
      g.fillStyle = '#100a20'; g.fillRect(0, 0, w, h); g.textAlign = 'left'; g.fillStyle = '#ffd45a'; g.font = E.font(40, 900); g.fillText('Siege nach Ländern', 30, 56);
      st.filter(x => x[1].w.length).slice(0, 27).forEach(([k2, v], i) => { const c = Math.floor(i / 9), r = i % 9, x = 30 + c * 330, y = 90 + r * 58; drawFlag(g, k2, x, y, 54, 36); g.fillStyle = '#fff'; fit(g, land(k2)[0], 200, 24, 700); g.fillText(land(k2)[0], x + 66, y + 27); g.fillStyle = '#ffd45a'; g.font = E.font(28, 900); g.fillText('× ' + v.w.length, x + 268, y + 28); });
    });
    const cwM = new T.Mesh(new T.PlaneGeometry(12, 7.5), new T.MeshBasicMaterial({ map: cw, toneMapped: false })); cwM.position.set(-10.5, 4.6, 31.85); cwM.rotation.y = Math.PI; G.add(cwM);
    a.inter.push({ x: -10.5, z: 30.4, r: 2, kind: 'countries', label: '🌍 Länder & Siege ansehen' });
    const info = E.canvasTex(1024, 640, (g, w, h) => { g.fillStyle = '#100a20'; g.fillRect(0, 0, w, h); g.textAlign = 'left'; g.fillStyle = '#22d3ee'; g.font = E.font(40, 900); g.fillText('70 Jahre Song Contest', 30, 56);
      const L = ['1956 Lugano: 7 Länder, eine Siegerin', '1969: vier Länder punktgleich vorn', 'Irland & Schweden: je 7 Siege', 'Irland: drei Siege hintereinander (1992–94)', 'Johnny Logan & Loreen: je 2 Siege', '2020 abgesagt – 2021 Neustart in Rotterdam', '2026 Wien: 70. Ausgabe, Sieg für Bulgarien', '2027: Burgas am Schwarzen Meer'];
      g.fillStyle = '#fff'; g.font = E.font(30, 600); L.forEach((s, i) => g.fillText('★ ' + s, 30, 120 + i * 62)); });
    const inM = new T.Mesh(new T.PlaneGeometry(12, 7.5), new T.MeshBasicMaterial({ map: info, toneMapped: false })); inM.position.set(10.5, 4.6, 31.85); inM.rotation.y = Math.PI; G.add(inM);
    // Siegerhalle: Kristall-Mikrofon auf Sockel (eigenes Design)
    { const g = new T.Group(); g.position.set(0, 0, 14); G.add(g);
      const ped = new T.Mesh(new T.CylinderGeometry(1.2, 1.4, 1.1, 32), metal); ped.position.y = 0.55; g.add(ped);
      const ring = new T.Mesh(new T.TorusGeometry(1.25, 0.05, 6, 48), glowM('#ffd45a', 2.4)); ring.rotation.x = Math.PI / 2; ring.position.y = 1.12; g.add(ring);
      const cry = new T.MeshStandardMaterial({ color: '#cfe8ff', metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.72, emissive: new T.Color('#3a6aa0'), envMapIntensity: 2 });
      const mic = new T.Group(); mic.position.y = 1.15; g.add(mic);
      const body = new T.Mesh(new T.CylinderGeometry(0.12, 0.05, 1.2, 6), cry); body.position.y = 0.6; mic.add(body);
      const head = new T.Mesh(new T.IcosahedronGeometry(0.26, 1), cry); head.position.y = 1.35; mic.add(head);
      const base = new T.Mesh(new T.CylinderGeometry(0.35, 0.4, 0.1, 6), cry); base.position.y = 0.05; mic.add(base);
      const sp = new T.PointLight('#a8d4ff', 1.2, 8, 2); sp.position.set(0, 3.4, 0); g.add(sp);
      a.colliders.push(E.rect(0, 14, 2.8, 2.8)); a.inter.push({ x: 0, z: 16, r: 1.8, kind: 'winners', label: '🏆 Siegerhalle: alle Gewinner 1956–2026' });
      a.updates.push((dt, t) => { mic.rotation.y = t * 0.6; head.position.y = 1.35 + Math.sin(t * 2) * 0.03; }); }
    a.updates.push(tick);
    a.spawn = { x: 0, z: 27, ry: Math.PI };
    return a;
  }
  function tick(dt, t) {
    if (V.fans) V.fans.update(t || performance.now() / 1000);
    if (!V.on) return;
    V.volT -= dt; if (V.volT <= 0) { V.volT = 0.5; volume(); }
  }

  // ---------------------------------------------------------------- Mediathek (Panel)
  let tab = 'kino', latest = null, results = null, query = '', filter = '';
  const vcall = q => RW.Online.call('world_esc_videos' + (q ? '&q=' + encodeURIComponent(q) : ''), null, 15000).catch(() => null);
  function open(t, q) {
    tab = t || tab; C.openPanel('pMuseum'); render();
    if (tab === 'kino' && !latest) vcall('').then(j => { latest = j && j.status === 'ok' ? j : { items: [], fail: true }; render(); });
    if (q != null) search(q);
  }
  function search(q) {
    query = q.trim(); tab = 'suche'; results = query ? { loading: true } : null; render();
    if (!query) return;
    vcall(query).then(j => { if (query !== q.trim()) return; results = j && j.status === 'ok' ? j : { items: [], fail: true }; render(); });
  }
  const dateStr = ts => ts ? new Date(ts * 1000).toLocaleDateString('de-DE', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  const vidList = items => items.map(v => `<button type="button" class="vid" data-v="${C.esc(v.id)}" data-t="${C.esc(v.t)}"><img src="https://i.ytimg.com/vi/${C.esc(v.id)}/mqdefault.jpg" alt="" loading="lazy" referrerpolicy="no-referrer"><span><b>${C.esc(v.t)}</b><small>${dateStr(v.d)}</small></span></button>`).join('');
  function edRow(e) {
    const n = edNote(e), w = e[3].map(x => `${land(x[0])[1]} <b>${C.esc(x[1])}</b> – „${C.esc(x[2])}“ <small>(${land(x[0])[0]})</small>`).join('<br>');
    return `<div class="edRow"><div class="edY">${e[0]}</div><div class="edI"><small>${C.esc(e[1])} ${land(e[2])[1]}${n ? ' · ' + C.esc(n) : ''}</small>${w || '<i>kein Wettbewerb</i>'}</div><div class="edB">${e[3].length ? `<button type="button" data-q="${C.esc(e[0] + ' Grand Final Full Show')}">🎬 Show</button><button type="button" data-q="${C.esc(e[3][0][1] + ' ' + e[3][0][2])}">🎵 Siegersong</button>` : `<button type="button" data-q="Europe Shine A Light">🎬 Ersatzshow</button>`}</div></div>`;
  }
  function render() {
    const TABS = [['kino', '🎬 Kino'], ['suche', '🔎 Suche'], ['jahre', '📅 Alle Ausgaben'], ['laender', '🌍 Länder']];
    $('musTabs').innerHTML = TABS.map(([k2, n]) => `<button type="button" data-tab="${k2}" class="${tab === k2 ? 'on' : ''}">${n}</button>`).join('');
    let h = '';
    if (tab === 'kino') {
      h += `<div class="musCard"><b>📺 Alle Uploads des offiziellen Kanals</b><p>Läuft als Playlist auf der großen Leinwand – mit Weiter-Taste im Player-Balken oben.</p><button type="button" class="primary" data-list="${UPLOADS}">▶ Playlist starten</button></div>`;
      h += '<h3>Neueste Uploads</h3>';
      if (!latest) h += '<p class="hint">Wird geladen …</p>';
      else if (!latest.items || !latest.items.length) h += '<p class="hint">Die neuesten Videos sind gerade nicht erreichbar – die Playlist oben funktioniert trotzdem.</p>';
      else h += `<div class="vids">${vidList(latest.items.slice(0, 15))}</div>`;
    } else if (tab === 'suche') {
      h += `<form class="musSearch" data-form="1"><input type="search" id="musQ" placeholder="z. B. ABBA, Lena, 2010, Grand Final, Melodifestivalen" value="${C.esc(query)}" maxlength="80" aria-label="Videos und Ausgaben suchen"><button type="submit" class="primary">Suchen</button></form>`;
      if (query) {
        const re = new RegExp('(^|[^\\p{L}])' + query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'iu'), m2 = s2 => re.test(s2), hits = ED.filter(e => String(e[0]) === query || m2(e[1]) || m2(land(e[2])[0]) || e[3].some(w => m2(w[1]) || m2(w[2]) || m2(land(w[0])[0])));
        if (results && results.loading) h += '<p class="hint">Suche im offiziellen Kanal …</p>';
        else if (results && results.items && results.items.length) h += `<h3>Videos vom offiziellen Kanal</h3><div class="vids">${vidList(results.items)}</div>`;
        else if (results) h += `<p class="hint">${results.limit ? 'Für heute sind genug neue Suchen gelaufen – morgen geht es weiter.' : results.fail || results.error ? 'Die freien Such-Server antworten gerade nicht – gleich noch einmal versuchen oder im Kino die Playlist aller Uploads starten.' : 'Dazu gibt es im offiziellen Kanal kein Video.'}</p>`;
        if (hits.length) h += `<h3>Im Museum gefunden</h3>${hits.slice(0, 20).map(edRow).join('')}`;
      } else h += '<p class="hint">Suche frei nach Interpreten, Songs, Ländern, Jahren oder Shows. Gesucht wird nur im offiziellen Kanal „Eurovision Song Contest“ (über freie Such-Server, ohne YouTube-Konto) – dazu passende Einträge aus dem Museum.</p>';
    } else if (tab === 'jahre') {
      const list = filter ? ED.filter(e => e[2] === filter || e[3].some(w => w[0] === filter)) : ED;
      if (filter) h += `<p class="hint">${land(filter)[1]} ${land(filter)[0]}: Siege und Gastgeber-Jahre · <button type="button" data-filter="">alle zeigen</button></p>`;
      h += list.slice().reverse().map(edRow).join('');
    } else {
      h += '<p class="hint">Alle Länder mit Sieg oder als Gastgeber. Antippen zeigt ihre Jahre.</p>';
      h += stats().map(([k2, v]) => `<button type="button" class="landRow" data-filter="${k2}"><span>${land(k2)[1]}</span><b>${C.esc(land(k2)[0])}</b><small>${v.w.length ? '🏆 ' + v.w.length + '× (' + v.w.join(', ') + ')' : 'kein Sieg'}${v.h.length ? ' · 🏟️ Gastgeber ' + v.h.length + '×' : ''}</small></button>`).join('');
    }
    $('musBody').innerHTML = h;
  }
  function bindUi() {
    $('musTabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b) return; filter = ''; open(b.dataset.tab); });
    $('musBody').addEventListener('click', e => {
      const v = e.target.closest('[data-v]'); if (v) { C.openPanel(null); return play(v.dataset.v, v.dataset.t); }
      const l = e.target.closest('[data-list]'); if (l) { C.openPanel(null); return play('', 'Alle Uploads – Eurovision Song Contest', l.dataset.list); }
      const q = e.target.closest('[data-q]'); if (q) return search(q.dataset.q);
      const f = e.target.closest('[data-filter]'); if (f) { filter = f.dataset.filter; tab = 'jahre'; render(); }
    });
    $('musBody').addEventListener('submit', e => { e.preventDefault(); const i = $('musQ'); if (i) search(i.value); });
    $('cinemaBar').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; if (b.dataset.c === 'stop') stop(); else if (b.dataset.c === 'next') send('nextVideo'); else { send(V.paused ? 'playVideo' : 'pauseVideo'); V.paused = !V.paused; bar(); } });
  }

  RW.EscMuseum = {
    init(ctx) { C = ctx; T = root.THREE; E = RW.Engine; D = RW.Data; bindUi(); },
    winners: () => ED, consent: go => consent(go), vsearch: q => vcall(q), land: k => land(k),
    build, post,
    act(it) {
      if (it.kind === 'escBack') { C.enter('esc', { x: -21, z: 28.6, ry: Math.PI }); return true; }
      if (it.kind === 'mediathek') { open(); return true; }
      if (it.kind === 'winners') { filter = ''; open('jahre'); return true; }
      if (it.kind === 'countries') { open('laender'); return true; }
      if (it.kind === 'plaque') { RW.Life.choice('🏆 Zeitstrahl', 'Welche Ausgabe möchtest du ansehen?', it.eds.map(e => ({ label: e[0] + ' · ' + e[1] + (e[3].length ? ' – ' + e[3].map(w => land(w[0])[1] + ' ' + w[1]).join(', ') : ' – abgesagt'), run: () => { query = String(e[0]); open('suche'); search(e[3].length ? e[0] + ' Grand Final Full Show' : 'Europe Shine A Light'); } }))); return true; }
      if (it.kind === 'cinemaSeat') {
        const p = C.G.player, free = A.seatList.filter(s2 => s2.r === it.row && !s2.busy).sort((x1, x2) => Math.abs(x1.x - p.pos.x) - Math.abs(x2.x - p.pos.x))[0];
        if (!free) { C.toast('Reihe ' + (it.row + 1) + ' ist voll – versuch eine andere!'); return true; }
        if (A.mySeat) A.mySeat.busy = false; free.busy = true; A.mySeat = free;
        RW.Life.seat(free.x, free.z + 0.05, Math.PI, free.y + 0.45, 'Im Kino', '🍿', { shelf: free.shelf, screen: SCR });
        C.G.cinemaFree = false;
        C.toast(V.on ? '🍿 Gemütlich! Snacks kannst du auf die Ablage stellen.' : '🍿 Gemütlich! Am Terminal hinter dir oder an der Mediathek startest du einen Film.'); return true; }
      if (it.kind === 'popcorn') { if (C.S.sparks < 2) { C.toast('Das kostet 2 Funken'); return true; } C.S.sparks -= 2; C.hud(); RW.Life && RW.Life.effect({ hunger: 15, fun: 12 }, 'fullbelly'); C.bubble(C.G.player, '🍿 Mmh!', 2.5); C.save(); return true; }
      return false;
    },
    onEnter(a) { if (a.id !== 'escmuseum' && V.on) stop(true); bar(); if (a.id === 'escmuseum') { E.bloomTh = 0.95; E.bloomK = 0.6; } },
    /** Video im Kino zeigen – von überall im Spiel (geht bei Bedarf erst ins Kino) */
    async watch(id, title) { if (!C.G.area || C.G.area.id !== 'escmuseum') { await C.enter('escmuseum', { x: 0, z: -2, ry: Math.PI }); } play(id, title || 'Video'); },
    ED, LAND, stats, _v: V, _play: (id, t, l) => play(id, t, l)
  };
})(typeof window !== 'undefined' ? window : globalThis);
