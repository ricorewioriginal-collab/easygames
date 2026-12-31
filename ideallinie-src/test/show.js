import * as THREE from 'three'; import { Gfx } from '../src/gfx.js'; import { tex, loadMany } from '../src/assets.js'; import { CarModel, shared } from '../src/carmodel.js';
const Q = new URLSearchParams(location.search), g = window.g = new Gfx(document.querySelector('canvas')); g.quality(Q.get('q') || 'hoch'); g.dyn = false;
(async () => {
  shared.tx = await loadMany({ flakes: tex('tex/flakes', { lin: 1 }), noise: tex('tex/noise', { lin: 1 }) }); const b = new THREE.DataTexture(new Uint8Array(4), 1, 1); b.needsUpdate = true; shared.tx.blank = b;
  await g.setTime(Q.get('t') || 'abend');
  const fl = new THREE.Mesh(new THREE.CircleGeometry(40, 64), new THREE.MeshStandardMaterial({ color: 0x222226, roughness: .45 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.scene.add(fl);
  const c = await CarModel.create({ car: Q.get('c') || 'gt', wing: +Q.get('w') || 0, paint: { c1: Q.get('p') ? '#' + Q.get('p') : '#0b3fae', c2: '#0a0a0b', c3: '#ffffff', fin: Q.get('f') || 'metallic', liv: +Q.get('l') || 0 } }, { lod: +Q.get('lod') || 0 }); c.state.head = 1; c.lights(); g.scene.add(c.root);
  const cam = new THREE.PerspectiveCamera(32, 1, .1, 500); const a = +(Q.get('a') || .7); cam.position.set(Math.sin(a) * 8, 1.7, Math.cos(a) * 8); cam.lookAt(0, .5, 0); window.info = null; g.render([{ cam, x: 0, y: 0, w: 1, h: 1, focus: new THREE.Vector3() }], .016); window.info = { ...g.r.info.render, gpu: g.gpu }; window.done = 1;
})().catch(e => { document.title = 'ERR ' + e.message; console.error(e); });
