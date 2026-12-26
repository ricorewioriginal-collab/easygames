/* RicoReWi World – flüssiges Bild. Gefundene Ursachen für Ruckler und Einfrieren und was hier dagegen passiert:
 *  1. Über 30 Punktlichter in der Stadt, und ihre Zahl änderte sich beim Betreten eines Viertels: Dann übersetzt three.js alle Materialien neu
 *     (Standbild). Jetzt leuchtet eine feste Zahl Lichter, die immer zu den nächsten Laternen wandert – gleiches Bild, keine Neuübersetzung.
 *  2. Tausende Kleinteile wurden bis zum Horizont gezeichnet. Jetzt fällt weg, was auf dem Bildschirm nur noch ein paar Pixel groß wäre.
 *  3. Shader und Texturen entstanden erst beim Hinsehen. Jetzt: Shader vor dem Start, Texturen nach und nach im Hintergrund.
 *  4. Schattenkarte nur jedes 2./3. Bild; die Auflösung passt sich dem Gerät an (E.scale), wenn die Bildrate nicht reicht. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {}; let C, T, E, G, S, A = null, pool = [], specs = [], items = [], cur = 0, fr = 0, scan = 0, lt = 0, texQ = null, last = 0, avg = 16, wait = 0, slow = 0; const v = [];
  const own = l => { let q = l.parent; while (q) { if (!q.visible) return false; if (q === A.group) return true; q = q.parent; } return false; };
  function gather() {   // Lichter einsammeln: bleiben als Vorlage stehen (Farbe, Stärke, Ort), leuchten aber nicht selbst
    A.group.traverse(o => { if (o.isPointLight && !o.userData.pool && !o.userData.spec) { o.userData.spec = 1; o.visible = false; specs.push(o); } });
    specs = specs.filter(l => l.parent);
  }
  function lights(dt) {
    lt -= dt; const p = G.player.pos; if (lt <= 0) {
      lt = .3; const L = []; for (const l of specs) { if (l.intensity < .02 || !own(l)) continue; const e = l.matrixWorld.elements, d = Math.hypot(e[12] - p.x, e[14] - p.z) - (l.distance || 20) * .6; if (d < 34) L.push([d - (l.userData.first ? 60 : 0), l]); }
      L.sort((a, b) => a[0] - b[0]); const want = L.slice(0, pool.length).map(q => q[1]), free = []; for (const q of pool) { if (q.userData.to && want.includes(q.userData.to)) want.splice(want.indexOf(q.userData.to), 1); else free.push(q); } for (const q of free) q.userData.next = want.shift() || null;
    }
    for (const q of pool) { const u = q.userData; if (u.next !== undefined) { q.intensity *= Math.max(0, 1 - dt * 9); if (q.intensity < .03 || !u.to) { q.intensity = 0; u.to = u.next; u.next = undefined; if (u.to) { const e = u.to.matrixWorld.elements; q.position.set(e[12], e[13], e[14]); q.color.copy(u.to.color); q.distance = u.to.distance; q.decay = u.to.decay; } } } else if (u.to) { const e = u.to.matrixWorld.elements; q.position.set(e[12], e[13], e[14]); q.color.copy(u.to.color); q.intensity += (u.to.intensity - q.intensity) * Math.min(1, dt * 7); } }
  }
  function collect() { items = []; const go = o => { if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && o.frustumCulled && !o.userData.keep) { const g = o.geometry; if (g && g.attributes.position && g.attributes.position.count) { if (!g.boundingSphere) g.computeBoundingSphere(); const m = o.material; o.userData.cr = Math.max(g.boundingSphere.radius, m && m.isMeshBasicMaterial ? .5 : .2); items.push(o); } } for (const c of o.children) go(c); }; go(A.group); }
  function cull(n) { const K = [38, 54, 80][E.q], c = E.camera.position; for (let i = 0; i < n && items.length; i++) { cur = (cur + 1) % items.length; const o = items[cur], e = o.matrixWorld.elements, s = Math.max(e[0] * e[0] + e[1] * e[1] + e[2] * e[2], e[8] * e[8] + e[9] * e[9] + e[10] * e[10], e[4] * e[4] + e[5] * e[5] + e[6] * e[6]), r = o.userData.cr * Math.sqrt(s), b = o.geometry.boundingSphere.center; const x = e[0] * b.x + e[4] * b.y + e[8] * b.z + e[12] - c.x, y = e[1] * b.x + e[5] * b.y + e[9] * b.z + e[13] - c.y, z = e[2] * b.x + e[6] * b.y + e[10] * b.z + e[14] - c.z, d2 = x * x + y * y + z * z, lim = r * K + 7; if (r < .3 && o.castShadow) o.castShadow = false; o.layers.mask = d2 > lim * lim ? 0 : 1; } }
  /** Bildrate beobachten und die Auflösung in kleinen Stufen anpassen (nie während Fenster offen sind) */
  function pace() {
    const n = performance.now(), d = n - last; last = n; if (d > 400 || document.hidden || G.panel) { wait = 60; return; } avg += (d - avg) * .06; if (wait-- > 0) return;
    const k = E.scale || 1; let to = k; if (avg > 29) to = Math.max(.55, k - .15); else if (avg > 23) to = Math.max(.7, k - .08); else if (avg < 14 && k < 1) to = Math.min(1, k + .05); if (to !== k) { E.scale = to; E.renderer.setPixelRatio(E.ratio * to); wait = to > k ? 420 : 110; } else { wait = 45; if (k <= .56 && avg > 40) { if (++slow === 6 && !S.lowFx) { S.lowFx = 1; C.save(); } } }
  }
  function start(a) {
    A = a; E.ratio = E.renderer.getPixelRatio(); a.group.updateMatrixWorld(true); gather(); for (let i = 0; i < [3, 5, 8][E.q]; i++) { const l = new T.PointLight('#ffffff', 0, 20, 2); l.userData.pool = 1; pool.push(l); a.group.add(l); } collect();
    E.renderer.shadowMap.autoUpdate = false; E.renderer.shadowMap.needsUpdate = true;
  }
  /** alle Materialien der Stadt vor dem ersten Bild übersetzen – auch die der noch unsichtbaren Viertel */
  function warm() { const r = E.renderer; try { E.fxTarget && E.fxTarget(); const add = !A.group.parent; if (add) E.scene.add(A.group); r.compile(E.scene, E.camera); if (add) E.scene.remove(A.group); r.setRenderTarget(null); } catch (e) { r.setRenderTarget(null); } texQ = []; const seen = new Set(); if (E.q) A.group.traverse(o => { for (const m of o.material ? [].concat(o.material) : []) for (const k of ['map', 'normalMap', 'emissiveMap']) { const t = m[k]; if (t && !seen.has(t)) { seen.add(t); texQ.push(t); } } }); }
  function tick(dt) {
    pace(); fr++; const out = G.area && G.area.id === 'city', r = E.renderer; r.shadowMap.autoUpdate = !out; if (out && fr % (E.q > 1 ? 2 : 3) === 0) r.shadowMap.needsUpdate = true; if (!out || !A || !G.player) return;
    lights(dt); scan -= dt; if (scan <= 0) { scan = 5; gather(); collect(); } cull(Math.ceil(items.length / 9));
    if (texQ && texQ.length && G.started && fr % 5 === 0) { const t = texQ.shift(); const i = t.image; if (i && (i.width || i.videoWidth) && i.complete !== false) try { r.initTexture(t); } catch (e) { /* egal */ } }
  }
  RW.Tempo = { init(ctx) { C = ctx; T = root.THREE; E = RW.Engine; G = C.G; S = C.S; void v; }, start, warm, tick, get info() { return { avg, scale: E.scale || 1, lights: specs.length, pool: pool.length, items: items.length, hidden: items.filter(o => !o.layers.mask).length, tex: texQ && texQ.length }; } };
})(typeof window !== 'undefined' ? window : globalThis);
