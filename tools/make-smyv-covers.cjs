#!/usr/bin/env node
// Titelbilder der Konsolen-Kacheln von SHOW ME YOUR VOICE: rendert die KayKit-Figuren des Spiels (assets3d/) in kleinen Szenen
// und speichert sie als show-me-your-voice/img/tile-<id>.webp (512×512). Nur nötig, wenn Figuren oder Motive geändert werden.
//   npx http-server . -p 8766 &   NODE_PATH=$(npm root -g) node tools/make-smyv-covers.cjs [Basis-URL] [id …]
'use strict';
const fs = require('node:fs'), path = require('node:path'), { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:8766/', only = process.argv.slice(3), out = path.resolve(__dirname, '../show-me-your-voice/img');

const scene = async only => {
  const { THREE, makeChar, specFor } = window.SMYV3D.kit, S = 640;
  const c = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas: c, antialias: true, preserveDrawingBuffer: true });
  r.setSize(S, S, false); r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const D = window.SMYV_DATA, lk = id => (D.CANDIDATES.find(x => x.id === id) || {}).look;
  const std = (col, o) => new THREE.MeshStandardMaterial(Object.assign({ color: col, roughness: 0.45 }, o)), lit = col => new THREE.MeshBasicMaterial({ color: col, toneMapped: false });
  const mesh = (g, m, x, y, z, par) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  // Hintergrund: satter Farbverlauf mit Lichtscheibe – jede Kachel hat ihre eigene Farbe
  const back = (a, b, disc) => { const k = document.createElement('canvas'); k.width = k.height = 512; const g = k.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    g.fillStyle = disc; g.beginPath(); g.arc(256, 236, 190, 0, 7); g.fill(); g.globalAlpha = 0.5; g.beginPath(); g.arc(256, 236, 232, 0, 7); g.lineWidth = 6; g.strokeStyle = disc; g.stroke(); g.globalAlpha = 1; const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const mk = (a, b, disc, floor, rim) => { const s = new THREE.Scene(); s.background = back(a, b, disc);
    const key = new THREE.DirectionalLight(0xfff3e4, 3); key.position.set(2.5, 5, 5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); s.add(key);
    const l = new THREE.DirectionalLight(rim, 4); l.position.set(-4, 3, -3); s.add(l); const l2 = l.clone(); l2.position.set(4, 2, -3); s.add(l2); s.add(new THREE.HemisphereLight(0xffffff, floor, 1.1));
    const f = mesh(new THREE.CylinderGeometry(3.4, 3.5, 0.3, 64), std(floor, { roughness: 0.3 }), 0, -0.15, 0, s); f.castShadow = false; mesh(new THREE.TorusGeometry(3.42, 0.035, 8, 96), lit(rim), 0, 0, 0, s).rotation.x = Math.PI / 2; return s; };
  const who = (s, sp, anim, time, x, z, ry, y) => { const ch = makeChar(typeof sp === 'string' ? specFor(sp, lk(sp)) : sp); ch.play(anim, 0); ch.m.setTime(time); ch.f.position.set(x, y || 0, z); ch.f.rotation.y = ry || 0; s.add(ch.f); return ch; };
  const mic = (s, x, y, z, k, rx, rz) => { const g = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.1, 0.07, 0.62, 24), std(0x16161f, { metalness: 0.6, roughness: 0.3 }), 0, 0, 0, g); mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.08, 24), std(0xffc93c, { metalness: 0.8, roughness: 0.25 }), 0, 0.33, 0, g);
    mesh(new THREE.SphereGeometry(0.19, 28, 20), std(0xd9dbe6, { metalness: 0.7, roughness: 0.35 }), 0, 0.5, 0, g); g.position.set(x, y, z); g.scale.setScalar(k); g.rotation.set(rx || 0, 0, rz || 0); s.add(g); };
  const star = (s, x, y, z, k, col) => { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 0.45 : 1; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } sh.closePath();
    const o = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.22, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3 }), std(col, { metalness: 0.35, roughness: 0.25 }), x, y, z, s); o.scale.setScalar(k); return o; };
  const bits = (s, n, cols, seed, flake) => { let q = seed; const R = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const o = mesh(flake ? new THREE.IcosahedronGeometry(0.03 + R() * 0.05, 0) : new THREE.BoxGeometry(0.11, 0.06, 0.015), lit(cols[i % cols.length]), (R() - 0.5) * 5, 0.3 + R() * 3.2, (R() - 0.7) * 3, s); o.castShadow = false; o.rotation.set(R() * 6, R() * 6, R() * 6); } };
  const P = {
    cont: () => { const s = mk('#ff9d1f', '#b01f5c', '#ffc94a', 0x3a0f3f, 0xffd77a); who(s, 'rico', 'Cheer', 0.75, 0, 0, 0.1); star(s, 0, 1.75, -1.6, 1.45, 0xfff0b8); mic(s, 0.98, 0.75, 0.9, 1.3, 0.1, -0.3); bits(s, 26, [0xffffff, 0xff4d8d, 0xffe08a], 77); return [s, 1.02]; },
    new: () => { const s = mk('#6a35ff', '#1c0f63', '#8d63ff', 0x1a0f52, 0xb79bff); who(s, 'nova', 'Walking_A', 0.3, 0, 0.4, 0.35); star(s, 0, 1.65, -1.4, 1.3, 0xffc93c); [-1.7, 1.7].forEach(x => star(s, x, 0.75, -0.9, 0.36, 0xff5fa2)); return [s, 1.0]; },
    free: () => { const s = mk('#ff3b5c', '#5a0a2e', '#ff6a78', 0x2c0718, 0xffb0a0); who(s, 'marc', 'Idle', 0.2, -1.15, -0.25, 0.25); who(s, 'lena', 'Cheer', 0.7, 0, -0.45, 0); who(s, 'david', 'Idle', 0.6, 1.15, -0.25, -0.25); mesh(new THREE.BoxGeometry(4.2, 0.72, 0.6), std(0x1b0a1c, { roughness: 0.25 }), 0, 0.36, 0.75, s); mesh(new THREE.BoxGeometry(4.2, 0.05, 0.02), lit(0xffc93c), 0, 0.68, 1.06, s); [-1.15, 0, 1.15].forEach(x => { mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.12, 28), std(0xff1f3d, { emissive: 0xff1f3d, emissiveIntensity: 0.7 }), x, 0.79, 0.75, s); }); return [s, 1.08]; },
    sing: () => { const s = mk('#ff2f9e', '#4a0f7a', '#ff70bf', 0x2a0a4a, 0xffa8e0); who(s, 'mira', 'Spellcast_Raise', 1.0, -0.25, 0, 0.35); mic(s, 0.82, 0.85, 1.1, 1.75, 0.12, -0.3); return [s, 0.98]; },
    party: () => { const s = mk('#ff8a1f', '#c2260f', '#ffb347', 0x4a130a, 0xffe08a); who(s, 'jaxx', 'Cheer', 0.5, -1.15, -0.1, 0.3); who(s, 'elif', 'Cheer', 0.85, 0, 0.35, 0); who(s, 'kofi', 'Cheer', 1.15, 1.15, -0.1, -0.3); bits(s, 60, [0xffffff, 0xffe04a, 0x2ad4ff, 0xff4d8d], 31); return [s, 1.05]; },
    train: () => { const s = mk('#12b8c9', '#0b3a7a', '#4fdfe6', 0x0a2550, 0xa8f6ff); who(s, 'sophie', 'Interact', 0.5, -0.75, 0, 0.45); who(s, 'nova', 'Spellcast_Raise', 1.0, 0.8, 0.1, -0.35); [-1.9, 1.9].forEach(x => { mesh(new THREE.BoxGeometry(0.75, 1.3, 0.6), std(0x101a30), x, 0.65, -0.9, s); [0.4, 0.95].forEach((y, i) => { mesh(new THREE.CylinderGeometry(i ? 0.15 : 0.25, i ? 0.15 : 0.25, 0.05, 28), lit(0x7ff3ff), x, y, -0.58, s).rotation.x = Math.PI / 2; }); }); return [s, 1.02]; },
    bonus: () => { const s = mk('#9adcff', '#2a5fd0', '#d8f2ff', 0xdcefff, 0xffffff); who(s, Object.assign({}, specFor('clara', lk('clara')), { hat: 'mage', cape: 'mage', c1: 0x5fb8ff, c2: 0xffffff }), 'Cheer', 0.7, 0, 0.2, 0); [[-1.7, -0.7, 1], [1.7, -0.8, 1.15], [-1.05, -1.6, 1.3], [1.0, -1.7, 1.2]].forEach(([x, z, k]) => { for (let i = 0; i < 3; i++) mesh(new THREE.ConeGeometry((0.6 - i * 0.14) * k, 0.75 * k, 7), std(i === 2 ? 0xffffff : 0x3aa58c, { flatShading: true }), x, (0.45 + i * 0.45) * k, z, s); }); bits(s, 70, [0xffffff], 99, true); return [s, 1.05]; },
    arch: () => { const s = mk('#23c98a', '#0c4a5a', '#5fe8b0', 0x08303c, 0xb8ffdf); mesh(new THREE.BoxGeometry(3.5, 2.35, 0.3), std(0x0d1420, { roughness: 0.3 }), 0, 1.55, -0.9, s); mesh(new THREE.PlaneGeometry(3.25, 2.1), new THREE.MeshBasicMaterial({ color: 0xff2f6d, toneMapped: false }), 0, 1.55, -0.74, s).castShadow = false; const tr = new THREE.Shape(); tr.moveTo(-0.34, -0.42); tr.lineTo(0.46, 0); tr.lineTo(-0.34, 0.42); tr.closePath(); mesh(new THREE.ExtrudeGeometry(tr, { depth: 0.08, bevelEnabled: false }), lit(0xffffff), 0.75, 1.75, -0.7, s); who(s, 'rico', 'Interact', 0.55, -0.85, 0.35, 0.35); return [s, 1.05]; }
  };
  const shot = (s, k) => { const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 60); cam.position.set(0, 1.75, 6.5 * k); cam.lookAt(0, 1.08, 0); r.render(s, cam); };
  const res = {}; const small = document.createElement('canvas'); small.width = small.height = 512; const g = small.getContext('2d'); g.imageSmoothingQuality = 'high';
  for (const id of Object.keys(P)) { if (only.length && !only.includes(id)) continue; const [s, k] = P[id](); shot(s, k); g.drawImage(c, 0, 0, 512, 512); res[id] = small.toDataURL('image/webp', 0.84); }
  if (!only.length || only.includes('online')) {   // vier Bildausschnitte wie in einer Live-Schalte
    [['tamo', 'Cheer', 0.7, '#2f7bff', '#123a9e'], ['jule', 'Spellcast_Raise', 1, '#ff4d8d', '#8a1450'], ['kofi', 'Interact', 0.5, '#ffb300', '#b34a00'], ['fenja', 'Cheer', 1.1, '#19c37d', '#0a5a4a']].forEach(([id, an, t, a, b], i) => { const s = mk(a, b, a, 0x101020, 0xffffff); who(s, id, an, t, 0, 0, i % 2 ? -0.3 : 0.3);
      const cam = new THREE.PerspectiveCamera(20, 1, 0.1, 60); cam.position.set(0, 1.6, 5.4); cam.lookAt(0, 1.18, 0); r.render(s, cam); g.drawImage(c, (i % 2) * 259, (i >> 1) * 259, 253, 253); });
    g.fillStyle = '#fff'; g.fillRect(253, 0, 6, 512); g.fillRect(0, 253, 512, 6); res.online = small.toDataURL('image/webp', 0.84);
  }
  return res;
};
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 320, height: 240 } });
  p.on('pageerror', e => console.error(e.message)); await p.goto(base + 'show-me-your-voice/?3d&nobloom'); await p.waitForFunction(() => window.SMYV3D && SMYV3D.isReady(), null, { timeout: 60000 });
  const res = await p.evaluate(scene, only);
  for (const id in res) { const f = path.join(out, 'tile-' + id + '.webp'); fs.writeFileSync(f, Buffer.from(res[id].split(',')[1], 'base64')); console.log(path.basename(f), fs.statSync(f).size); }
  await b.close();
})();
