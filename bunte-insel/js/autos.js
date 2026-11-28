'use strict';
/* Bunte Insel – echte Fahrzeug-Modelle 🚗 (Sketchfab, CC BY 4.0, Herkunft: models/autos/LIZENZ.md, gebaut mit bunte-insel-src/build-autos.mjs).
   Jedes Fahrzeug startet mit seiner bisherigen Form aus dem Code; sobald models/autos/<typ>.glb geladen ist (einmal je Typ, danach geteilt),
   wird die Form gegen das echte Modell getauscht – gleiche Länge, gleiche Kollision, gleiche Steuerung. Räder drehen und lenken mit,
   der Hubschrauber-Rotor dreht sich. Ohne Netz (oder mit ?autos=0) bleibt die bisherige Form. Autos in Wunschfarbe werden umgefärbt. */
BI.Autos = (function () {
  /* Typ → Datei, Umfärben (paint: Lack wird zur Wunschfarbe), Sitz für offene Fahrzeuge (Anteil der Länge: y, z), Dach-Schild */
  const SPEC = {
    car: { f: 'car', paint: true }, taxi: { f: 'taxi', paint: 0xffcf33, sign: 'TAXI' }, police: { f: 'police' }, ambulance: { f: 'ambulance' },
    bus: { f: 'bus' }, ice: { f: 'ice' }, fire: { f: 'fire' }, tractor: { f: 'tractor', seat: [.27, -.1] }, bike: { f: 'bike', seat: [.36, -.12] }, heli: { f: 'heli', len: 1, k: 1.4 },
    limo: { f: 'limo' }, mower: { f: 'mower', seat: [.36, -.12] }, scooter: { f: 'scooter', k: .6, seat: [.07, -.08] }, boat: { f: 'boat', len: 1, seat: [.12, -.15] }
  };
  const K = { SPEC, cache: {}, list: [], off: typeof location !== 'undefined' && /[?&]autos=0/.test(location.search) };
  let loaderP = null;
  const loader = () => THREE.GLTFLoader ? Promise.resolve() : loaderP || (loaderP = new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = '../vendor/three-r128-gltfloader.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s);
  }));
  /* Materialien wie der Rest der Insel (Lambert, ohne Glanz); Texturen ohne Farbraum-Umrechnung, weil der Renderer linear ausgibt */
  function prep(scene) {
    scene.traverse(o => {
      if (!o.isMesh) return; const m = o.material; if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals(); /* Modelle ohne Normalen wären mit Lambert schwarz */
      if (m.map) { m.map.encoding = THREE.LinearEncoding; m.map.anisotropy = 2; }
      o.material = new THREE.MeshLambertMaterial({ map: m.map || null, color: m.map ? 0xffffff : m.color, transparent: m.transparent, alphaTest: m.alphaTest, side: m.side });
      o.castShadow = false; o.receiveShadow = false;
    });
  }
  K.get = function (file, cb) {
    let c = K.cache[file];
    if (!c) {
      c = K.cache[file] = { st: 1, cb: [] };
      loader().then(() => new THREE.GLTFLoader().load('models/autos/' + file + '.glb', g => { prep(g.scene); c.scene = g.scene; c.st = 2; for (const f of c.cb.splice(0)) try { f(c.scene); } catch (e) { console.warn(e); } },
        undefined, () => { c.st = 3; c.cb.length = 0; })).catch(() => { c.st = 3; c.cb.length = 0; });
    }
    if (c.st === 2) cb(c.scene); else if (c.st === 1) c.cb.push(cb);
  };
  /* Lack umfärben: Pixel im Farbton der Lackierung bekommen den Farbton (und die Sättigung) der Wunschfarbe; Ergebnis je Farbe zwischengespeichert */
  const painted = new Map();
  function paintMat(mat, hex) {
    const key = mat.uuid + '|' + hex; if (painted.has(key)) return painted.get(key);
    const img = mat.map && mat.map.image; let out = mat;
    if (img && img.width) {
      const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const g = cv.getContext('2d'); g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, cv.width, cv.height), px = d.data, hsl = {}, tc = new THREE.Color(hex).getHSL({}), c = new THREE.Color(), hist = new Float32Array(36);
      for (let i = 0; i < px.length; i += 4) { c.setRGB(px[i] / 255, px[i + 1] / 255, px[i + 2] / 255).getHSL(hsl); if (hsl.s > .35 && hsl.l > .15 && hsl.l < .85) hist[Math.floor(hsl.h * 36) % 36]++; }
      let top = 0; for (let i = 1; i < 36; i++) if (hist[i] > hist[top]) top = i; const h0 = (top + .5) / 36;
      for (let i = 0; i < px.length; i += 4) {
        c.setRGB(px[i] / 255, px[i + 1] / 255, px[i + 2] / 255).getHSL(hsl); let dh = Math.abs(hsl.h - h0); dh = Math.min(dh, 1 - dh);
        if (hsl.s < .3 || dh > .09) continue;
        c.setHSL(tc.h, Math.min(1, hsl.s * (tc.s / .8)), BI.clamp(hsl.l + (tc.l - .5) * .8, .06, .94)); px[i] = c.r * 255; px[i + 1] = c.g * 255; px[i + 2] = c.b * 255;
      }
      g.putImageData(d, 0, 0); const tx = new THREE.CanvasTexture(cv); tx.flipY = mat.map.flipY; tx.encoding = THREE.LinearEncoding; tx.wrapS = mat.map.wrapS; tx.wrapT = mat.map.wrapT;
      out = mat.clone(); out.map = tx;
    }
    painted.set(key, out); return out;
  }
  function signTex(txt) {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 48; const g = cv.getContext('2d'); g.fillStyle = '#ffd23f'; g.fillRect(0, 0, 128, 48);
    g.fillStyle = '#1b1b24'; g.font = 'bold 34px Arial Black, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 64, 26); return new THREE.CanvasTexture(cv);
  }
  /* Fahrzeug bekommt sein Modell: alte Form ausblenden, Modell auf die alte Länge bringen, Räder/Rotor übernehmen */
  /* Neu lackieren (z. B. in der Farb-Waschanlage): Texturen per Farbton, einfarbige Modelle über die kräftigste Materialfarbe; vor dem Laden gemerkt */
  K.repaint = function (v, hex) {
    v.paintHex = hex; if (!v.auto) return false; const tc = new THREE.Color(hex), hsl = {};
    let best = null, bs = .35; v.auto.traverse(o => { if (!o.isMesh || o.userData.m0.map) return; o.userData.m0.color.getHSL(hsl); if (hsl.s > bs) { bs = hsl.s; best = o.userData.m0.color.getHex(); } });
    v.auto.traverse(o => {
      if (!o.isMesh || /wheel|gray/i.test(o.name)) return; const m0 = o.userData.m0;
      if (m0.map) o.material = paintMat(m0, hex);
      else if (best != null && m0.color.getHex() === best) { const k = m0.uuid + '|' + hex; o.material = painted.get(k) || painted.set(k, Object.assign(m0.clone(), {})).get(k); o.material.color.copy(tc); }
    });
    return true;
  };
  K.attach = function (v, opts) {
    const S = SPEC[v.type]; if (!S || K.off || typeof document === 'undefined') return;
    K.get(S.f, scene => {
      if (v.auto) return;
      const g = v.body.geometry; g.computeBoundingBox(); const bb = g.boundingBox.clone();
      for (const w of v.wheels) { const p = w.holder.position; bb.expandByPoint(new THREE.Vector3(p.x, 0, p.z - w.r)); bb.expandByPoint(new THREE.Vector3(p.x, 0, p.z + w.r)); }
      if (!scene.userData.w) scene.userData.w = new THREE.Box3().setFromObject(scene).getSize(new THREE.Vector3()).x; /* Breite bei Länge 1 */
      /* so lang wie die bisherige Form, aber nicht viel breiter (sonst wird z. B. der stämmige Comic-Bus riesig) */
      const L = S.len ? bb.max.z - bb.min.z : Math.min(bb.max.z - bb.min.z, 1.8 * (bb.max.x - bb.min.x) / scene.userData.w) * (S.k || 1), m = scene.clone(true); m.scale.setScalar(L); m.position.set(0, 0, (bb.max.z + bb.min.z) / 2);
      const col = opts && opts.color, paint = v.paintHex != null ? v.paintHex : S.paint === true ? col : S.paint;
      m.traverse(o => { if (o.isMesh) o.userData.m0 = o.material; }); v.auto = m; if (paint != null) K.repaint(v, paint); v.auto = null;
      v.body.visible = false; for (const l of v.lamps) l.visible = false; for (const w of v.wheels) w.holder.visible = false;
      v.tilt.add(m); m.updateMatrixWorld(true); v.tilt.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(m), inv = new THREE.Matrix4().copy(v.tilt.matrixWorld).invert(); box.applyMatrix4(inv);
      /* Räder: um ihre eigene Mitte drehen, vordere lenken */
      const wheels = [], tmp = new THREE.Box3();
      m.traverse(o => { if (o.isMesh && /wheel/i.test(o.name)) wheels.push(o); });
      v.wheels = wheels.map(o => {
        tmp.setFromObject(o).applyMatrix4(inv); const c = tmp.getCenter(new THREE.Vector3()), holder = new THREE.Group(), spin = new THREE.Group();
        holder.position.copy(c); holder.add(spin); v.tilt.add(holder); holder.updateMatrixWorld(true); spin.attach(o);
        return { holder, m: spin, r: Math.max(.1, (tmp.max.y - tmp.min.y) / 2), steer: /_F[LR]_/.test(o.name) ? 1 : 0 };
      });
      /* Hubschrauber: Haupt- und Heckrotor aus dem Modell */
      if (v.rotorMain) {
        const rot = (name, old) => { const o = m.getObjectByName(name); if (!o) return old; tmp.setFromObject(o).applyMatrix4(inv); const p = new THREE.Group(); p.position.copy(tmp.getCenter(new THREE.Vector3())); v.tilt.add(p); p.updateMatrixWorld(true); p.attach(o); old.visible = false; return p; };
        v.rotorMain = rot('Propeller_2', v.rotorMain); v.rotorTail = rot('Propeller', v.rotorTail);
      }
      /* Blaulicht: auf das Dach des neuen Modells */
      for (const bc of v.beacons) { bc.m.position.y = box.max.y + .05; bc.m.scale.setScalar(.8); }
      if (S.sign) { const sg = new THREE.Mesh(new THREE.BoxGeometry(.9, .32, .3), [0, 0, 0, 0, 1, 1].map(k => k ? new THREE.MeshBasicMaterial({ map: K.signTx || (K.signTx = signTex(S.sign)) }) : new THREE.MeshLambertMaterial({ color: 0xffd23f }))); sg.position.set(0, box.max.y + .14, (box.max.z + box.min.z) / 2 - .2); v.tilt.add(sg); }
      if (S.seat && v.seat) v.seat = [0, L * S.seat[0], (bb.max.z + bb.min.z) / 2 + L * S.seat[1]];
      v.auto = m; K.list.push(v);
    });
  };
  return K;
})();
