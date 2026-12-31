#!/usr/bin/env node
// Titelbilder der Konsolen-Kacheln von SHOW ME YOUR VOICE: rendert die Figuren des Spiels (assets3d/cast) in kleinen Szenen
// und speichert sie als show-me-your-voice/img/tile-<id>.webp (512×512), dazu die Porträts aller Figuren (pics: img/pic-<id>.jpg) und das Kartenbild (card: card.jpg). Nur nötig, wenn Figuren oder Motive geändert werden.
//   npx http-server . -p 8766 &   NODE_PATH=$(npm root -g) node tools/make-smyv-covers.cjs [Basis-URL] [id …]
'use strict';
const fs = require('node:fs'), path = require('node:path'), { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:8766/', only = process.argv.slice(3), out = path.resolve(__dirname, '../show-me-your-voice/img');

const scene = async only => {
  const { THREE, makeChar, loadCast, handMic, micPose, placeMic } = window.SMYV3D.kit, S = 1024;
  await Promise.all(['rico', 'marc', 'lena', 'david', 'sophie', 'mira', 'jaxx', 'nova', 'elif', 'kofi', 'clara', 'tamo', 'jule', 'fenja', 'lio', 'yuki'].map(loadCast));
  const c = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas: c, antialias: true, preserveDrawingBuffer: true });
  r.setSize(S, S, false); r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const std = (col, o) => new THREE.MeshStandardMaterial(Object.assign({ color: col, roughness: 0.45 }, o)), lit = col => new THREE.MeshBasicMaterial({ color: col, toneMapped: false });
  const mesh = (g, m, x, y, z, par) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  // Studiolicht für echte Spiegelungen
  const es = new THREE.Scene(); es.background = new THREE.Color(0x201828); [[0xfff0e0, 8, 3, 6, 6, 6, 4], [0xffffff, 5, -8, 3, 2, 3, 8], [0xffd0f0, 5, 8, 2, -3, 3, 8], [0xffffff, 3, 0, 9, 0, 9, 9]].forEach(([c2, k, x, y, z, a, b]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(a, b), new THREE.MeshBasicMaterial({ color: new THREE.Color(c2).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); });
  const env = new THREE.PMREMGenerator(r).fromScene(es, 0.03).texture;
  // Hintergrund: dunkles Studio mit farbigem Lichtschein, Strahlen, unscharfen Lichtern und Neonform – jede Kachel hat ihre eigene Farbe
  const back = (h, h2, shape) => { const k = document.createElement('canvas'); k.width = k.height = 1024; const g = k.getContext('2d'), W = 1024; g.fillStyle = `hsl(${h},70%,7%)`; g.fillRect(0, 0, W, W);
    let r2 = g.createRadialGradient(512, 430, 20, 512, 470, 640); r2.addColorStop(0, `hsl(${h},92%,58%)`); r2.addColorStop(0.35, `hsl(${h},85%,36%)`); r2.addColorStop(0.7, `hsl(${h2},75%,17%)`); r2.addColorStop(1, `hsl(${h2},75%,7%)`); g.fillStyle = r2; g.fillRect(0, 0, W, W);
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.3, x = 512 + a * 420; g.save(); g.translate(x, -60); g.rotate(-a * 0.55); const gr = g.createLinearGradient(0, 0, 0, 1000); gr.addColorStop(0, `hsla(${i % 2 ? h : h2},95%,70%,.34)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(-14, 0); g.lineTo(14, 0); g.lineTo(120, 1000); g.lineTo(-120, 1000); g.fill(); g.restore(); }
    let q = 77; const R = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 60; i++) { g.fillStyle = `hsla(${R() < 0.5 ? h : h2 + 20},95%,72%,${0.04 + R() * 0.16})`; g.beginPath(); g.arc(R() * W, R() * W * 0.85, 8 + R() * 34, 0, 7); g.fill(); }
    if (shape) { g.lineJoin = 'round'; for (const [w, c, bl] of [[26, `hsla(${h},100%,62%,.5)`, 60], [13, `hsl(${h},100%,76%)`, 26], [6, '#fff', 8]]) { g.lineWidth = w; g.strokeStyle = c; g.shadowColor = `hsl(${h},100%,60%)`; g.shadowBlur = bl; g.beginPath(); shape(g); g.stroke(); } g.shadowBlur = 0; }
    g.globalCompositeOperation = 'source-over'; const v = g.createLinearGradient(0, 640, 0, W); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = v; g.fillRect(0, 0, W, W); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const ring = g => g.arc(512, 430, 330, 0, 7), starS = g => { for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 185 : 400; g[i ? 'lineTo' : 'moveTo'](512 + Math.cos(a) * q, 460 + Math.sin(a) * q); } g.closePath(); };
  const mk = (h, h2, shape) => { const s = new THREE.Scene(); s.background = back(h, h2, shape); s.environment = env; const c = (x, l) => new THREE.Color().setHSL(((x % 360) + 360) % 360 / 360, 1, l);
    const key = new THREE.DirectionalLight(0xffe8d2, 1.7); key.position.set(1.6, 2.8, 4); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.normalBias = 0.02; Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2.4, bottom: -0.5 }); s.add(key);
    [[h, -3], [h2, 3]].forEach(([x, px]) => { const l = new THREE.DirectionalLight(c(x, 0.6), 4.5); l.position.set(px, 2.4, -2.6); s.add(l); }); return s; };
  const who = (s, id, anim, time, x, z, ry, sing) => { const ch = makeChar({ id }); ch.play(anim, 0); ch.m.setTime(time); ch.f.position.set(x, 0, z); ch.f.rotation.y = ry || 0; s.add(ch.f); ch.smile = sing ? 0.15 : 0.45; ch.mouth = sing ? 0.5 : 0.08; ch.live(1); ch.f.updateMatrixWorld(true); if (sing) { ch.mic = handMic(); s.add(ch.mic); micPose(ch, 1, 0); placeMic(ch); } return ch; };
  const bits = (s, n, cols, seed, flake) => { let q = seed; const R = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const o = mesh(flake ? new THREE.SphereGeometry(0.006 + R() * 0.014, 12, 8) : new THREE.PlaneGeometry(0.05, 0.028), lit(cols[i % cols.length]), (R() - 0.5) * 2.6, 0.75 + R() * 1.7, (R() - 0.6) * 1.6, s); o.castShadow = false; o.rotation.set(R() * 6, R() * 6, R() * 6); } };
  // Rückgabe: Szene, Kamera-Abstand, Blickhöhe
  const P = {
    cont: () => { const s = mk(36, 14, starS); who(s, 'rico', 'Cheer', 0.75, 0, 0, 0.15); bits(s, 46, [0xffd77a, 0xffffff, 0xff9d3a], 77); return [s, 3.5, 1.42]; },
    new: () => { const s = mk(265, 230, ring); who(s, star, 'Idle', 0.6, 0, 0, 0.3, true); bits(s, 26, [0xffd77a, 0xd0b0ff], 21, true); return [s, 2.9, 1.42]; },
    free: () => { const s = mk(350, 330, null); who(s, 'marc', 'Idle', 0.2, -0.58, -0.25, 0.28); who(s, 'david', 'Idle', 0.6, 0.6, -0.25, -0.28); who(s, 'lena', 'Idle', 0.7, 0, 0.12, 0); return [s, 3.5, 1.4]; },
    sing: () => { const s = mk(322, 285, ring); who(s, 'mira', 'Idle', 1.0, 0, 0, 0.35, true); return [s, 2.5, 1.45]; },
    party: () => { const s = mk(24, 348, null); who(s, 'jaxx', 'Cheer', 0.5, -0.72, -0.35, 0.3); who(s, 'kofi', 'Cheer', 1.15, 0.74, -0.35, -0.3); who(s, 'elif', 'Cheer', 0.85, 0, 0.2, 0); bits(s, 90, [0xffffff, 0xffe04a, 0x2ad4ff, 0xff4d8d], 31); return [s, 4.0, 1.42]; },
    train: () => { const s = mk(188, 215, ring); who(s, 'sophie', 'Interact', 0.5, -0.42, 0, 0.45); who(s, 'lio', 'Idle', 1.0, 0.45, -0.1, -0.4, true); return [s, 3.4, 1.4]; },
    bonus: () => { const s = mk(206, 225, null); who(s, 'yuki', 'Cheer', 0.7, 0, 0, 0.1); bits(s, 150, [0xffffff, 0xd8f0ff], 99, true); return [s, 3.4, 1.42]; },
    arch: () => { const s = mk(155, 175, g => { g.moveTo(400, 210); g.lineTo(780, 430); g.lineTo(400, 650); g.closePath(); }); who(s, 'rico', 'Interact', 0.55, -0.3, 0, 0.35); return [s, 3.2, 1.4]; }
  };
  const star = await window.SMYV3D.kit.loadLook({ body: 'f', skin: 1, hair: 'lang', hairColor: 1, outfit: 'glitzer', outfitColor: 7, acc: 'ohrring' });
  const shot = (s, z, y) => { const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 60); cam.position.set(0, y + 0.05, z); cam.lookAt(0, y, 0); r.render(s, cam); };
  const res = {}; const small = document.createElement('canvas'); small.width = small.height = 512; const g = small.getContext('2d'); g.imageSmoothingQuality = 'high';
  for (const id of Object.keys(P)) { if (only.length && !only.includes(id)) continue; const [s, z, y] = P[id](); shot(s, z, y); g.drawImage(c, 0, 0, 512, 512); res[id] = small.toDataURL('image/webp', 0.88); }
  if (!only.length || only.includes('online')) {   // vier Bildausschnitte wie in einer Live-Schalte
    [['tamo', 'Cheer', 0.7, 215, 240], ['jule', 'Wave', 1, 335, 310], ['kofi', 'Interact', 0.5, 38, 16], ['fenja', 'Cheer', 1.1, 158, 180]].forEach(([id, an, t, a, b], i) => { const s = mk(a, b, null); who(s, id, an, t, 0, 0, i % 2 ? -0.3 : 0.3);
      const cam = new THREE.PerspectiveCamera(20, 1, 0.1, 60); cam.position.set(0, 1.5, 3.3); cam.lookAt(0, 1.42, 0); r.render(s, cam); g.drawImage(c, (i % 2) * 259, (i >> 1) * 259, 253, 253); });
    g.fillStyle = '#fff'; g.fillRect(253, 0, 6, 512); g.fillRect(0, 253, 512, 6); res.online = small.toDataURL('image/webp', 0.88);
  }
  if (!only.length || only.includes('card')) {   // Kartenbild der Spieleliste: drei Stars vor dem Neonstern, darunter der Schriftzug aus dem Logo
    const s = mk(284, 318, starS); s.background = back(284, 318, starS); who(s, 'mira', 'Idle', 0.8, -0.46, -0.3, 0.7, true); who(s, 'rico', 'Idle', 0.4, 0.48, -0.4, -0.75, true); who(s, star, 'Idle', 0.6, 0, 0.1, 0.12); bits(s, 70, [0xffd77a, 0xffffff, 0xff6cc0, 0x7aa0ff], 57);
    { const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 60); cam.position.set(0, 1.72, 2.95); cam.lookAt(0, 1.2, 0); r.render(s, cam); } const k = document.createElement('canvas'); k.width = k.height = 1024; const x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, 1024, 1024);
    const v = x.createLinearGradient(0, 480, 0, 1024); v.addColorStop(0, 'rgba(8,3,20,0)'); v.addColorStop(0.35, 'rgba(8,3,20,.72)'); v.addColorStop(1, 'rgba(8,3,20,.96)'); x.fillStyle = v; x.fillRect(0, 480, 1024, 544);
    const lg = new Image(); lg.src = 'img/logo.jpg'; await lg.decode(); const m = document.createElement('canvas'); m.width = m.height = 1024; const y = m.getContext('2d'); y.imageSmoothingQuality = 'high'; y.filter = 'blur(3px)'; y.fillStyle = '#fff'; y.beginPath();
    [[45, 192], [60, 182], [196, 160], [204, 165], [312, 165], [320, 160], [440, 178], [464, 190], [470, 236], [462, 258], [446, 264], [454, 300], [458, 374], [432, 386], [452, 436], [400, 420], [330, 409], [258, 406], [186, 409], [116, 420], [60, 436], [86, 378], [62, 288], [50, 254]].forEach(([a, b], i) => y[i ? 'lineTo' : 'moveTo'](a * 2, b * 2)); y.closePath(); y.fill(); y.filter = 'none'; y.globalCompositeOperation = 'source-in'; y.drawImage(lg, 0, 0, 1024, 1024);
    x.shadowColor = 'rgba(180,80,255,.75)'; x.shadowBlur = 46; x.drawImage(m, 0, 118); x.shadowBlur = 0; g.drawImage(k, 0, 0, 512, 512); const j = document.createElement('canvas'); j.width = j.height = 768; const z = j.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(k, 0, 0, 768, 768); res.card = j.toDataURL('image/jpeg', 0.9);
  }
  return res;
};
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 320, height: 240 } });
  p.on('pageerror', e => console.error(e.message)); await p.goto(base + 'show-me-your-voice/?3d&nobloom'); await p.waitForFunction(() => window.SMYV3D && SMYV3D.isReady(), null, { timeout: 60000 });
  const res = await p.evaluate(scene, only);
  for (const id in res) { const f = id === 'card' ? path.join(out, '../card.jpg') : path.join(out, 'tile-' + id + '.webp'); fs.writeFileSync(f, Buffer.from(res[id].split(',')[1], 'base64')); console.log(path.basename(f), fs.statSync(f).size); }
  if (!only.length || only.includes('pics')) { const ids = await p.evaluate(() => { const D = window.SMYV_DATA; return [...new Set([D.HOST.id, D.COACH.id].concat(D.JURY.map(j => j.id), D.CANDIDATES.map(c => c.id)))]; });
    for (const id of ids) { const u = await p.evaluate(i => window.SMYV3D.portrait(i, 'happy', 420, 560), id), f = path.join(out, 'pic-' + id + '.jpg'); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); console.log(path.basename(f), fs.statSync(f).size); } }
  await b.close();
})();
