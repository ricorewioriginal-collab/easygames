import * as THREE from 'three';
import { loadModels, prop, rig } from '../src/gfx/assets.js';
import { U } from '../src/gfx/material.js';
const q = new URLSearchParams(location.search), names = q.get('n').split(','), cols = +(q.get('c') || 4), back = q.get('back');
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(innerWidth, innerHeight); document.body.append(r.domElement); r.shadowMap.enabled = true;
const s = new THREE.Scene(); s.background = new THREE.Color(0x8fcdf0);
U.uFogR.value.set(200, 400, -50, -40); U.uSky.value.set(.52, .62, .82); U.uGnd.value.set(.42, .42, .38); U.uSunCol.value.set(1.0, .9, .72);U.uSun.value.set(-.4,.75,.6).normalize();
const sun = new THREE.DirectionalLight(0xffffff, 1); sun.position.copy(U.uSun.value).multiplyScalar(40); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, far: 90 }); sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.002; s.add(sun);
(async () => {
  await loadModels('./assets/');
  const rows = Math.ceil(names.length / cols), cell = +(q.get('s') || 1.6);
  names.forEach((n, i) => { let m; try { m = rig(n); } catch { m = prop(n); } m.position.set((i % cols - (cols - 1) / 2) * cell, -Math.floor(i / cols) * cell * 1.05, 0); m.rotation.y = back ? Math.PI + .5 : .35; s.add(m); });
  const H = rows * cell * 1.05, cam = new THREE.PerspectiveCamera(24, innerWidth / innerHeight, .1, 300), d = Math.max(H, cols * cell / cam.aspect) / 2 / Math.tan(.2094) * 1.03;
  const cy = -H / 2 + cell * 1.0; cam.position.set(0, cy + d * .16, d); cam.lookAt(0, cy, 0); r.render(s, cam); document.title = 'ok';
})().catch(e => { console.error(e.stack); document.title = 'err'; });
