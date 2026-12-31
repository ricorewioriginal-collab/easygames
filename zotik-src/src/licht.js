/* Licht & Tiefe ohne Nachbearbeitung (läuft auf Handy und PC): Gegenlicht (Rim) aus der Horizontfarbe der Welt und weiche Kontaktschatten unter Zotik und Gegnern. */
import * as T from 'three';
export function createLicht(scene, touch) {
  const rim = new T.DirectionalLight(0xffffff, 0); scene.add(rim, rim.target);
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  gr.addColorStop(0, 'rgba(0,0,0,.8)'); gr.addColorStop(.55, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const tex = new T.CanvasTexture(cv), geo = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mat = new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, fog: false });
  const N = touch ? 8 : 14, pool = []; for (let i = 0; i < N; i++) { const m = new T.Mesh(geo, mat); m.visible = false; m.renderOrder = 2; m.frustumCulled = false; scene.add(m); pool.push(m); }
  /* Stimmung: Lichtinseln (warmer Schein am Boden unter Lampen, Brunnen, Pilzen), Lichtkegel durch die Baumkronen, Farbflecken im Boden – alles flache, billige Flächen */
  const rtex = (st) => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), q = x.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [o, a] of st) q.addColorStop(o, `rgba(255,255,255,${a})`); x.fillStyle = q; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c) };
  const tIs = rtex([[0, .9], [.35, .5], [.7, .16], [1, 0]]), tFl = rtex([[0, .5], [.6, .25], [1, 0]]);
  const sk = document.createElement('canvas'); sk.width = 16; sk.height = 128; { const x = sk.getContext('2d'), q = x.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.25, 'rgba(255,255,255,.7)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 16, 128); const h = x.createLinearGradient(0, 0, 16, 0); h.addColorStop(0, 'rgba(0,0,0,1)'); h.addColorStop(.5, 'rgba(0,0,0,0)'); h.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = h; x.fillRect(0, 0, 16, 128) }
  const tSk = new T.CanvasTexture(sk);
  const addM = (tex, col, op) => new T.MeshBasicMaterial({ map: tex, color: col, transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -3, side: T.DoubleSide });
  const nI = touch ? 6 : 10, isl = [], nK = touch ? 5 : 9, kg = [], nF = touch ? 18 : 27, fl = [];
  for (let i = 0; i < nI; i++) { const m = new T.Mesh(geo, addM(tIs, 0xffc070, .8)); m.visible = false; m.renderOrder = 3; m.frustumCulled = false; scene.add(m); isl.push(m) }
  const kgeo = new T.PlaneGeometry(1, 1); kgeo.translate(0, .5, 0);
  for (let i = 0; i < nK; i++) { const m = new T.Mesh(kgeo, addM(tSk, 0xfff0c0, .0)); m.visible = false; m.renderOrder = 3; m.frustumCulled = false; scene.add(m); kg.push(m) }
  const fgeo = geo;
  for (let i = 0; i < nF; i++) { const m = new T.Mesh(fgeo, new T.MeshBasicMaterial({ map: tFl, color: 0x000000, transparent: true, opacity: .0, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -1.5 })); m.visible = false; m.renderOrder = 1; m.frustumCulled = false; scene.add(m); fl.push(m) }
  let lamps = [], scanT = -9, tm = 0, mood = { warm: 0xffc070, patch: [0x0d3a22, 0x8acb60], k: 1 }; const wp = new T.Vector3();
  const rnd = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x) };
  /* Stoffe: Wasser, Metall, Glas und Stein bekommen klar verschiedene Oberflächen (nur Materialwerte, keine zusätzlichen Zeichenaufrufe). Jedes Material wird einmal eingestuft. */
  const done = new WeakSet(), wat = [], hsl = {}; let nSt = { wasser: 0, metall: 0, glas: 0, stein: 0 };
  function stoff(m) {
    if (!m || done.has(m) || !m.isMeshStandardMaterial || m.skinning || m.isShaderMaterial || m.userData.eyes) return; done.add(m);
    const c = m.color; if (!c) return; c.getHSL(hsl); const op = m.transparent ? m.opacity : 1, blue = c.b >= c.r * 1.15 && c.b > .25;
    if (m.metalness >= .5 && op > .9) { m.envMapIntensity = Math.max(m.envMapIntensity, 1.4); m.roughness = Math.min(.45, Math.max(.16, m.roughness)); nSt.metall++ }
    else if (m.transparent && op >= .5 && op <= .92 && blue) { m.roughness = .05; m.metalness = Math.max(m.metalness, .35); m.envMapIntensity = 1.9; if (m.emissiveIntensity > 0) wat.push([m, m.emissiveIntensity]); nSt.wasser++ }
    else if (m.transparent && op < .6 && !m.map && m.blending === T.NormalBlending && m.depthWrite !== false && m.roughness <= .4) { m.roughness = .04; m.envMapIntensity = 1.7; nSt.glas++ }
    else if (!m.transparent && m.metalness < .2 && m.roughness >= .7 && (m.map || m.vertexColors || (hsl.s < .22 && hsl.l > .25 && hsl.l < .85)) && m.emissive.getHex() === 0) { m.roughness = .96; m.envMapIntensity = Math.min(m.envMapIntensity, .25); nSt.stein++ }
  }
  function scan() { lamps = []; scene.traverse(o => { if (o.isMesh) { const mt = o.material; if (Array.isArray(mt)) mt.forEach(stoff); else stoff(mt) } if (!o.isSprite || !o.visible || !o.material || o.material.blending !== T.AdditiveBlending || o.material.opacity < .25) return; const sc = o.scale.x; if (sc < .8 || sc > 7) return; o.getWorldPosition(wp); lamps.push({ x: wp.x, y: wp.y, z: wp.z, c: o.material.color.getHex(), s: sc }) }) }
  const v = new T.Vector3(); let on = true, rk = .5;
  return {
    pool,
    mood(m) { Object.assign(mood, m) },
    rescan() { scanT = -9 },
    stoffe: nSt, wasserTick(t) { for (let i = 0; i < wat.length; i++) wat[i][0].emissiveIntensity = wat[i][1] * (.88 + .12 * Math.sin(t * 1.4 + i * 1.7)) },
    atmos(a) { const h = a.hor || [.5, .5, .5]; rim.color.setRGB(Math.min(1, .35 + h[0] * 1.2), Math.min(1, .35 + h[1] * 1.2), Math.min(1, .4 + h[2] * 1.2)); rk = a.rim != null ? a.rim : 1.5; if (a.hemi) { mood.patch = [new T.Color(a.hemi[1]).multiplyScalar(.7).getHex(), new T.Color(a.hemi[0]).lerp(new T.Color(0xcfe890), .5).getHex()] } scanT = -9 },
    set on(x) { on = x; if (!x) { rim.intensity = 0; pool.concat(isl, kg, fl).forEach(m => m.visible = false) } },
    update(camera, pl, hgt, list) {
      if (!on) return;
      v.set(pl.x - camera.position.x, 0, pl.z - camera.position.z).normalize();
      rim.position.set(pl.x + v.x * 40, pl.y + 26, pl.z + v.z * 40); rim.target.position.set(pl.x, pl.y + 1, pl.z); rim.intensity = rk * (touch ? .9 : 1);
      let i = 0;
      const put = (x, z, r, y0) => { if (i >= N) return; const m = pool[i++], gy = hgt(x, z), h = Math.max(0, (y0 == null ? gy : y0) - gy); m.visible = true; m.position.set(x, gy + .04, z); const s = r * 2.3 * (1 + h * .08); m.scale.set(s, 1, s); m.material.opacity = 1 };
      put(pl.x, pl.z, 1.0, pl.y);
      if (list) { const c = []; for (const e of list) { if (e.dead || !e.m.root.visible) continue; const d = (e.x - pl.x) ** 2 + (e.z - pl.z) ** 2; if (d < 900) c.push([d, e]) } c.sort((a, b) => a[0] - b[0]); for (const [, e] of c) put(e.x, e.z, (e.rad || .6) * (e.d && e.d.sc ? 1 : 1), e.m.root.position.y) }
      for (; i < N; i++) pool[i].visible = false;
      tm += .016; if (tm - scanT > 4) { scanT = tm; scan() } if (wat.length) this.wasserTick(tm)
      /* Lichtinseln: die nächsten Lichtquellen bekommen einen warmen Fleck am Boden */
      const near = lamps.filter(l => (l.x - pl.x) ** 2 + (l.z - pl.z) ** 2 < 1600 && l.y - hgt(l.x, l.z) > .4).sort((a, b) => ((a.x - pl.x) ** 2 + (a.z - pl.z) ** 2) - ((b.x - pl.x) ** 2 + (b.z - pl.z) ** 2));
      for (let j = 0; j < nI; j++) { const m = isl[j], l = near[j]; if (!l) { m.visible = false; continue } m.visible = true; const r = Math.max(3, l.s * 1.5) * mood.k; m.position.set(l.x, hgt(l.x, l.z) + .06, l.z); m.scale.set(r * 2, 1, r * 2); m.material.color.setHex(mood.warm); m.material.opacity = .5 }
      /* Lichtkegel: schräge, ganz zarte Schäfte um Zotik herum, atmen langsam */
      const ld = mood.dir || [-.4, .5, -.7];
      for (let j = 0; j < nK; j++) { const m = kg[j], a = j / nK * 6.283 + Math.floor(pl.x / 40) * .7, r = 9 + rnd(j, 3) * 16, x = pl.x + Math.sin(a) * r, z = pl.z + Math.cos(a) * r; m.visible = true; const gy = hgt(x, z); m.position.set(x, gy, z); const h = 9 + rnd(j, 5) * 6; m.scale.set(1.6 + rnd(j, 7) * 1.4, h, 1); m.rotation.set(0, Math.atan2(camera.position.x - x, camera.position.z - z), -ld[0] * .6); m.material.opacity = (.10 + .07 * Math.sin(tm * .6 + j * 2)) * mood.k }
      /* Farbflecken im Boden: tiefes Grün und warme Lichtungen wechseln sich ab, damit die Wiese nicht eine Fläche ist */
      const pc = nF / 9 | 0, ci = Math.floor(pl.x / 20), ck = Math.floor(pl.z / 20);
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { const cx = ci + dx, cz = ck + dz, slot = (((cx % 3) + 3) % 3) * 3 + (((cz % 3) + 3) % 3);
        for (let k2 = 0; k2 < pc; k2++) { const m = fl[slot * pc + k2]; if (!m) continue; const x = (cx + rnd(cx * 7 + k2, cz)) * 20, z = (cz + rnd(cx, cz * 5 + k2 + 1)) * 20, k = rnd(cx + k2 * 3, cz * 2 - k2); m.visible = true; m.position.set(x, hgt(x, z) + .03, z); const s2 = 6 + k * 9; m.scale.set(s2, 1, s2); m.material.color.setHex(k > .5 ? mood.patch[1] : mood.patch[0]); m.material.opacity = k > .5 ? .13 : .24 } }
    }
  };
}
