/* RicoReWi World – Fotomodus (wie bei IMVU/Club Cooee): Oberfläche ausblenden, Pose und Kamera wählen, Bild einfrieren,
 * Foto im Hochformat (4:5) mit RicoReWi-World-Rahmen speichern oder teilen. Alles bleibt im Spiel. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {};
  let C, E, bar = null, pi = 0, ci = 0, frozen = false;
  const POSES_REAL = [['t_babydoll', 'Babydoll'], ['t_gangnam', 'Gangnam'], ['t_callme', 'Call Me'], ['t_s_flex', 'Muskeln zeigen'], ['idle', '🧍 Stehen'], ['wave', '👋 Winken'], ['cheer', '🙌 Jubeln'], ['dance', '💃 Tanzen'], ['dance2', '🕺 Shuffle'], ['dance3', '🪩 Disco'], ['phone', '🤳 Selfie'], ['laugh', '😂 Lachen'], ['clap', '👏 Klatschen'], ['talk', '🗣️ Erzählen']];
  const POSES_KIT = [['idle', '🧍 Stehen'], ['yes', '👋 Winken'], ['arms', '🙌 Jubeln'], ['dance', '💃 Tanzen'], ['ninja', '🥷 Ninja']];
  const CAMS = [{ n: 'Porträt', d: 2.4, p: 0.06, h: 0.25 }, { n: 'Ganzkörper', d: 4.2, p: 0.12, h: 0 }, { n: 'Von oben', d: 5.5, p: 0.75, h: 0 }, { n: 'Weit', d: 9, p: 0.22, h: 0 }];
  const $ = id => document.getElementById(id);
  function ui() {
    if (bar) return bar;
    bar = document.createElement('div'); bar.id = 'photoBar'; bar.hidden = true;
    bar.innerHTML = '<button type="button" data-p="shot" class="shot">📸 Foto</button><button type="button" data-p="pose">🔄 Pose</button><button type="button" data-p="cam">🎥 Kamera</button><button type="button" data-p="freeze">❄️ Einfrieren</button><button type="button" data-p="turn">↻</button><button type="button" data-p="end">✖</button><small id="photoInfo"></small>';
    document.body.appendChild(bar);
    bar.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; const k = b.dataset.p;
      if (k === 'shot') shot(); else if (k === 'pose') pose(1); else if (k === 'cam') cam(1); else if (k === 'freeze') freeze(!frozen); else if (k === 'turn') { C.G.cam.yaw += Math.PI / 4; } else close(); });
    return bar;
  }
  const poses = () => C.G.player.fig.people ? POSES_REAL : POSES_KIT;
  function info() { const P = poses()[pi % poses().length]; $('photoInfo').textContent = P[1] + ' · ' + CAMS[ci].n + (frozen ? ' · ❄️' : ''); }
  function pose(d) { pi = (pi + d + poses().length) % poses().length; const p = C.G.player; p.emote = { id: 'photo', loop: true }; p.emoteT = 1e9; freeze(false); p.fig.play(poses()[pi][0], { restart: true, fade: 0.2 }); info(); }
  function cam(d) { ci = (ci + d + CAMS.length) % CAMS.length; const c = C.G.cam, k = CAMS[ci]; c.dist = k.d; c.pitch = k.p; c.yaw = C.G.player.ry; info(); }
  function freeze(on) { frozen = on; const f = C.G.player.fig; if (f.mixer) f.mixer.timeScale = on ? 0 : 1; info(); }
  function open() {
    if (C.G.drive || C.G.build) return C.toast('📸 Erst aussteigen bzw. den Baumodus beenden');
    C.openPanel(null); ui().hidden = false; document.documentElement.classList.add('photo'); C.G.photo = true;
    pi = 0; ci = 0; cam(0); pose(0); C.toast('📸 Fotomodus: Pose und Kamera wählen, mit dem Finger/der Maus drehen, dann „Foto“', 4000);
  }
  function close() {
    freeze(false); bar.hidden = true; document.documentElement.classList.remove('photo'); C.G.photo = false;
    const p = C.G.player; if (p.emote && p.emote.id === 'photo') { p.emote = null; p.fig.play('idle'); }
    const prev = document.getElementById('photoPrev'); if (prev) prev.remove();
  }
  function shot() {
    E.render(); const src = E.renderer.domElement, W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'), sr = src.width / src.height, tr = W / H;
    let sw = src.width, sh = src.height, sx = 0, sy = 0; if (sr > tr) { sw = sh * tr; sx = (src.width - sw) / 2; } else { sh = sw / tr; sy = (src.height - sh) / 2; }
    g.fillStyle = '#05060e'; g.fillRect(0, 0, W, H); g.drawImage(src, sx, sy, sw, sh, 0, 0, W, H);
    const gr = g.createLinearGradient(0, H - 260, 0, H); gr.addColorStop(0, 'rgba(5,6,14,0)'); gr.addColorStop(1, 'rgba(5,6,14,.85)'); g.fillStyle = gr; g.fillRect(0, H - 260, W, 260);
    g.strokeStyle = 'rgba(255,212,90,.9)'; g.lineWidth = 10; g.strokeRect(18, 18, W - 36, H - 36);
    g.textAlign = 'left'; g.fillStyle = '#ffd45a'; g.font = E.font(40, 700); g.fillText('RicoReWi', 54, H - 120);
    const wg = g.createLinearGradient(54, 0, 420, 0); wg.addColorStop(0, '#ff3d8b'); wg.addColorStop(0.5, '#ffb347'); wg.addColorStop(1, '#22d3ee'); g.fillStyle = wg; g.font = E.font(84, 900); g.fillText('World', 54, H - 52);
    g.textAlign = 'right'; g.fillStyle = '#fff'; g.font = E.font(36, 700); g.fillText(C.S.name || 'Gast', W - 54, H - 110);
    g.font = E.font(26, 500); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillText(new Date().toLocaleDateString('de-DE') + ' · ricorewi-radio.de', W - 54, H - 64);
    const fl = document.createElement('div'); fl.className = 'photoFlash'; document.body.appendChild(fl); setTimeout(() => fl.remove(), 450); C.sfx(1200);
    cv.toBlob(blob => {
      if (!blob) return; const url = URL.createObjectURL(blob), name = 'RicoReWi-World-' + Date.now() + '.png';
      let prev = document.getElementById('photoPrev'); if (prev) prev.remove();
      prev = document.createElement('div'); prev.id = 'photoPrev';
      prev.innerHTML = `<img alt="Dein Foto" src="${url}"><div><a class="pbtn" download="${name}" href="${url}">💾 Speichern</a>${navigator.canShare ? '<button type="button" class="pbtn" data-share="1">📤 Teilen</button>' : ''}<button type="button" class="pbtn" data-x="1">✖</button></div>`;
      document.body.appendChild(prev);
      prev.addEventListener('click', e => {
        if (e.target.closest('[data-x]')) prev.remove();
        if (e.target.closest('[data-share]')) { try { const f = new File([blob], name, { type: 'image/png' }); if (navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: 'RicoReWi World' }).catch(() => { }); } catch (x) { } }
      });
      C.quest && C.quest('photo', 1);
    }, 'image/png');
  }
  // Pose-Punkte in den Clubs (wie die Pose-Kugeln bei Club Cooee): drauflaufen, Pose/Tanz läuft in Schleife, Laufen beendet sie
  const PP = [['dance2', '🕺', 'Shuffle-Spot'], ['dance3', '🪩', 'Disco-Podest'], ['phone', '🤳', 'Selfie-Spot'], ['cheer', '🙌', 'Party-Spot'], ['talk', '🗣️', 'Lästerecke']];
  function posePoints(a) {
    if (a.posePts || !a.danceFloor) return; a.posePts = [];
    const T = root.THREE, f = a.danceFloor, cx = (f.x0 + f.x1) / 2, cz = (f.z0 + f.z1) / 2, rx = (f.x1 - f.x0) / 2 + 1.6, rz = (f.z1 - f.z0) / 2 + 1.6;
    const spots = [[cx - rx, cz - rz * 0.4], [cx + rx, cz - rz * 0.4], [cx - rx, cz + rz * 0.6], [cx + rx, cz + rz * 0.6], [cx, cz + rz]];
    spots.forEach(([x, z], i) => {
      const k = PP[i % PP.length], col = ['#ff3df0', '#22d3ee', '#ffd45a', '#6cff8a', '#a46cff'][i % 5];
      const ring = new T.Mesh(new T.TorusGeometry(0.55, 0.05, 8, 40), new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(2.2), toneMapped: false })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.06, z); a.group.add(ring);
      const orb = new T.Mesh(new T.SphereGeometry(0.16, 16, 12), new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(2.6), toneMapped: false, transparent: true, opacity: 0.85 })); orb.position.set(x, 2.3, z); a.group.add(orb);
      a.posePts.push({ ring, orb, ph: i });
      a.inter.push({ x, z, r: 1.1, kind: 'posePt', anim: k[0], label: k[1] + ' ' + k[2] + ' – Pose' });
    });
    a.updates.push((dt, t) => { for (const o of a.posePts) { o.orb.position.y = 2.3 + Math.sin(t * 2 + o.ph) * 0.15; o.ring.scale.setScalar(1 + Math.sin(t * 3 + o.ph) * 0.08); } });
  }
  function act(it) {
    if (it.kind !== 'posePt') return false;
    const p = C.G.player; if (!p.fig.people && /dance2|dance3|phone|talk/.test(it.anim)) { p.emote = { id: 'pose', loop: true }; p.emoteT = 1e9; p.fig.play('dance', { restart: true }); return true; }
    p.pos.set(it.x, 0, it.z); p.emote = { id: 'pose', loop: true }; p.emoteT = 1e9; p.fig.play(it.anim, { restart: true, fade: 0.2 }); C.quest && C.quest('emote', 1); return true;
  }
  RW.Photo = { init(ctx) { C = ctx; E = RW.Engine; }, open, close, posePoints, act, active: () => !!(C && C.G.photo) };
})(typeof window !== 'undefined' ? window : globalThis);
