/* RicoReWi World – flüssiges Bild. Gefundene Ursachen für Ruckler und Einfrieren und was hier dagegen passiert:
 *  1. Über 30 Punktlichter in der Stadt, und ihre Zahl änderte sich beim Betreten eines Viertels: Dann übersetzt three.js alle Materialien neu
 *     (Standbild). Jetzt leuchtet eine feste Zahl Lichter, die immer zu den nächsten Laternen wandert – gleiches Bild, keine Neuübersetzung.
 *  2. Tausende Kleinteile wurden bis zum Horizont gezeichnet. Jetzt fällt weg, was auf dem Bildschirm nur noch ein paar Pixel groß wäre.
 *  3. Shader und Texturen entstanden erst beim Hinsehen. Jetzt: Shader vor dem Start, Texturen nach und nach im Hintergrund.
 *  4. Schattenkarte nur jedes 2./3. Bild; erst sinkt der Rechenaufwand (E.last), dann in Grenzen die Auflösung (E.scale). */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {}; let C, T, E, G, S, A = null, pool = [], specs = [], items = [], cur = 0, fr = 0, scan = 0, lt = 0, texQ = null, last = 0, avg = 16, wait = 0, slow = 0, arb = 8, ruhig = 0, deckel = 2; const v = [];
  const own = l => { let q = l.parent; while (q) { if (!q.visible) return false; if (q === A.group) return true; q = q.parent; } return false; };
  function gather() {   // Lichter einsammeln: bleiben als Vorlage stehen (Farbe, Stärke, Ort), leuchten aber nicht selbst
    A.group.traverse(o => { if (o.isPointLight && !o.userData.pool && !o.userData.spec) { o.userData.spec = 1; o.visible = false; specs.push(o); } });
    specs = specs.filter(l => l.parent);
  }
  function lights(dt) {
    lt -= dt; const p = G.player.pos; if (lt <= 0) {
      lt = .3; const L = []; for (const l of specs) { if (l.intensity < .02 || !own(l)) continue; l.updateWorldMatrix(false, false); const e = l.matrixWorld.elements, d = Math.hypot(e[12] - p.x, e[14] - p.z) - (l.distance || 20) * .6; if (d < 34) L.push([d - (l.userData.first ? 60 : 0), l]); }
      L.sort((a, b) => a[0] - b[0]); const want = L.slice(0, pool.length).map(q => q[1]), free = []; for (const q of pool) { if (q.userData.to && want.includes(q.userData.to)) want.splice(want.indexOf(q.userData.to), 1); else free.push(q); } for (const q of free) q.userData.next = want.shift() || null;
    }
    for (const q of pool) { const u = q.userData; if (u.next !== undefined) { q.intensity *= Math.max(0, 1 - dt * 9); if (q.intensity < .03 || !u.to) { q.intensity = 0; u.to = u.next; u.next = undefined; if (u.to) { const e = u.to.matrixWorld.elements; q.position.set(e[12], e[13], e[14]); q.color.copy(u.to.color); q.distance = u.to.distance; q.decay = u.to.decay; } } } else if (u.to) { u.to.updateWorldMatrix(false, false); const e = u.to.matrixWorld.elements; q.position.set(e[12], e[13], e[14]); q.color.copy(u.to.color); q.intensity += (u.to.intensity - q.intensity) * Math.min(1, dt * 7); } }
  }
  /** Neue Teile der Stadt stückweise suchen (je Bild ein paar Hundert), statt alle 5 Sekunden alles auf einmal */
  let stapel = null, neuI = null; function suche() {
    if (!stapel) { stapel = [A.group]; neuI = []; } const tag = A.tagMat;
    for (let n = 500; n > 0 && stapel.length; n--) { const o = stapel.pop(); if (o.isLight || o.isInstancedMesh) o.layers.enable(5); if (o.isPointLight && !o.userData.pool && !o.userData.spec) { o.userData.spec = 1; o.visible = false; specs.push(o); } if (o.material && tag) { if (Array.isArray(o.material)) o.material.forEach(tag); else tag(o.material); } aufnehmen(o, neuI); const k = o.children; for (let i = k.length - 1; i >= 0; i--) stapel.push(k[i]); }
    if (stapel.length) return false; items = neuI; stapel = neuI = null; specs = specs.filter(l => l.parent); return true;
  }
  const aufnehmen = (o, items) => { if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && o.frustumCulled && !o.userData.keep) { const g = o.geometry; if (g && g.attributes.position && g.attributes.position.count) { if (!g.boundingSphere) g.computeBoundingSphere(); const m = o.material; o.userData.cr = Math.max(g.boundingSphere.radius, m && m.isMeshBasicMaterial ? .5 : .2); items.push(o); } } };
  function collect() { items = []; const go = o => { if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && o.frustumCulled && !o.userData.keep) { const g = o.geometry; if (g && g.attributes.position && g.attributes.position.count) { if (!g.boundingSphere) g.computeBoundingSphere(); const m = o.material; o.userData.cr = Math.max(g.boundingSphere.radius, m && m.isMeshBasicMaterial ? .5 : .2); items.push(o); } } for (const c of o.children) go(c); }; go(A.group); }
  /** Handy: Bilder nur für die Umgebung im Grafikspeicher halten. Was näher kommt, wird vorab einzeln geladen, was lange fern ist, wieder frei.
   *  (Vorher wuchs der Grafikspeicher beim Laufen auf über ein Gigabyte – dann stockt jedes Handy.) */
  const KART = ['map', 'emissiveMap', 'roughnessMap', 'aoMap', 'bumpMap', 'normalMap'], nahT = new Map(), warte = []; let kehr = 0;
  const einT = (t, z) => { if (!t || t.isVideoTexture || !t.image) return; const q = nahT.get(t); if (q) { q.z = z; if (!q.da) { q.da = 1; warte.push(t); } } else { nahT.set(t, { z, da: 1 }); warte.push(t); } };
  function nah(m, z) { if (Array.isArray(m)) { for (const q of m) nah(q, z); return; } if (!m) return; for (const k of KART) if (m[k]) einT(m[k], z); }
  function speicher(r) {
    if (fr % 2 === 0) while (warte.length) { const t = warte.shift(), i = t.image, q = nahT.get(t); if (!q || !q.da) continue; if (!i || !(i.width || i.videoWidth) || i.complete === false) { q.da = 0; continue; } try { r.initTexture(t); } catch (e) { /* egal */ } break; }
    if (++kehr % 90 === 0) { const z = performance.now(); for (const [t, q] of nahT) if (q.da && z - q.z > 14000) { q.da = 0; t.dispose(); } }
  }
  function cull(n) { const jetzt = performance.now(), K = (E.handy ? 44 : [38, 54, 80][E.q]) * [1, .86, .74, .62][E.last || 0], c = E.camera.position, c2 = E.split && RW.Zwei.da ? RW.Zwei.da.cam.position : null; for (let i = 0; i < n && items.length; i++) { cur = (cur + 1) % items.length; const o = items[cur], e = o.matrixWorld.elements, s = Math.max(e[0] * e[0] + e[1] * e[1] + e[2] * e[2], e[8] * e[8] + e[9] * e[9] + e[10] * e[10], e[4] * e[4] + e[5] * e[5] + e[6] * e[6]), r = o.userData.cr * Math.sqrt(s), b = o.geometry.boundingSphere.center; let x = e[0] * b.x + e[4] * b.y + e[8] * b.z + e[12] - c.x, y = e[1] * b.x + e[5] * b.y + e[9] * b.z + e[13] - c.y, z = e[2] * b.x + e[6] * b.y + e[10] * b.z + e[14] - c.z, d2 = x * x + y * y + z * z; if (c2) { x += c.x - c2.x; y += c.y - c2.y; z += c.z - c2.z; d2 = Math.min(d2, x * x + y * y + z * z); } const lim = r * K + 7; if (o.castShadow && r < (E.q > 1 ? .3 : E.handy ? .9 : .75)) o.castShadow = false; o.layers.mask = d2 > lim * lim ? 0 : 33 /* + Ebene 5: Spiegelbild, js/regen.js */; if (E.handy) { const w = lim * 1.25 + 6; if (d2 < w * w) nah(o.material, jetzt); } } }
  /** Bildrate beobachten. Erst feststellen, woran es hängt: Rechnet das Gerät zu lange (arb), hilft weniger Schärfe nicht – dann werden ferne
   *  Figuren seltener bewegt, Schatten seltener erneuert und weniger Kleinteile gezeichnet (E.last 0–3). Nur wenn das Zeichnen selbst
   *  bremst, sinkt die Auflösung, und nie so weit, dass das Bild matschig wird. */
  /** Handy: gleichmäßig schlägt schnell. Ziel 60 Bilder (auch auf 120-Hertz-Bildschirmen, sonst läuft das Gerät heiß und drosselt).
   *  Hält das Gerät das nicht, sinken erst Aufwand und Schärfe in kleinen Stufen; reicht auch das nicht, läuft das Spiel in festem 30er-Takt
   *  statt ständig zu schwanken. Später wird wieder vorsichtig hochgeschaltet. */
  let lang = 0, zahl = 0, ruhe = 0, pause = 45, festT = 0;
  function handyTakt() {
    const n = performance.now(), d = n - last; last = n; if (d > 400 || document.hidden || G.panel) { wait = 40; return; } avg += (d - avg) * .06; if (wait-- > 0) { lang = zahl = 0; return; }
    const fest = G.takt > 20, soll = fest ? 33.4 : 16.7; zahl++; if (d > soll * 1.35) lang++; if (zahl < 75) return;
    const s = lang / zahl; lang = zahl = 0; const k = E.scale || 1, setz = v => { E.scale = v; E.renderer.setPixelRatio(E.ratio * v); wait = 40; };
    if (s > .16) { ruhe = 0;
      if (arb > soll * .55 && E.last < 3) E.last++; else if (k > .81) setz(Math.max(.8, k - .1)); else if (E.last < 3) E.last++; else if (!fest) { G.takt = 31; festT = n; avg = 33; wait = 40; } else if (k > .61) setz(Math.max(.6, k - .1));
    } else if (s < .03 && ++ruhe > 6) { ruhe = 0;
      if (fest) { if (n - festT > pause * 1000 && arb < 11) { G.takt = 15; pause *= 2; avg = 17; wait = 40; } } else if (arb < 7 && E.last > 1) E.last--; else if (k < 1.15) { if (k < deckel) setz(Math.min(1.2, k + .1)); }
    }
    if (s > .3 && k > 1) deckel = 1;
  }
  function pace() {
    if (E.handy) return handyTakt(); const n = performance.now(), d = n - last; last = n; if (d > 400 || document.hidden || G.panel) { wait = 60; return; } avg += (d - avg) * .06; if (wait-- > 0) return;
    const k = E.scale || 1, tief = E.q > 1 ? .7 : .8, hoch = E.q === 1 ? Math.min(1.3, (root.devicePixelRatio || 1) / E.ratio) : 1, rechnet = arb > avg * .55; let to = k; wait = 45;
    if (avg > 23) { if (rechnet && E.last < 3) { E.last++; wait = 150; return; } if (!rechnet || avg > 34) { to = Math.max(tief, k - .1); if (to < k && k > 1) deckel = 1; } } else if (avg < 18 && k < Math.min(hoch, deckel)) to = Math.min(hoch, deckel, k + .1);
    if (avg < 17.5 && arb < 8 && E.last > (E.q > 1 ? 0 : 1) && ++ruhig > 40) { ruhig = 0; E.last--; }
    if (to !== k) { E.scale = to; E.renderer.setPixelRatio(E.ratio * to); wait = to > k ? 420 : 110; } else if (k <= tief + .01 && avg > 40) { if (++slow === 8 && !S.lowFx) { S.lowFx = 1; C.save(); } }
  }
  /** Figur bewegen: nahe in jedem Bild, ferne seltener (Ort und Richtung laufen trotzdem in jedem Bild weich weiter). true = bewegt */
  function fig(f, dt, d) { const l = E.q > 1 && !E.last ? 0 : E.last || 0, lim = d < 9 ? 0 : d < 18 ? .02 + l * .014 : d < 32 ? .05 + l * .02 : .11 + l * .03; f._tz = (f._tz || 0) + dt; if (f._tz < lim) return false; const t = f._tz; f._tz = 0; f.update(t); return true; }
  // Alle Figuren der Stadt: weiter weg als FERN Meter von der Kamera werden sie weder gezeichnet noch bewegt
  const FERN = [40, 56, 95], figs = []; let fi = 0; const fp = new root.THREE.Vector3(); function meld(f) { figs.push(f); RW.Ruhe.knochen(f.root); const d = f.dispose; f.dispose = () => { const i = figs.indexOf(f); if (i >= 0) figs.splice(i, 1); if (d) d.call(f); }; }
  function ferne() { const c = E.camera.position, m = FERN[E.q] - (E.last || 0) * 4; for (let i = Math.ceil(figs.length / 8); i > 0 && figs.length; i--) { fi = (fi + 1) % figs.length; const f = figs[fi], r = f.root; if (f === G.player.fig || !r.parent) continue; r.getWorldPosition(fp); const z2 = E.split && RW.Zwei.da, d = Math.min(Math.hypot(fp.x - c.x, fp.z - c.z), z2 ? Math.hypot(fp.x - z2.pos.x, fp.z - z2.pos.z) : 1e9); if (d > m + 4) RW.Ruhe.fern(r, true); else if (d < m) RW.Ruhe.fern(r, false); if (E.q === 1) { const w = d < 24 - (E.last || 0) * 3; if (f._sw !== w) { f._sw = w; r.traverse(o => { if (!o.isMesh) return; if (o._sw0 === undefined || o.castShadow) o._sw0 = o.castShadow; o.castShadow = w && o._sw0; }); } } } }
  /** Handy: Oberflächen ohne Relief-Textur – auf dem kleinen Bildschirm kaum zu sehen, spart aber je Bildpunkt Arbeit und viel Speicher */
  function glatt(g) { const weg = new Set(); g.traverse(o => { if (o.isSkinnedMesh) return; for (const m of o.material ? [].concat(o.material) : []) if (m.normalMap && m.map && m.roughness > .5 && !m.transparent) { weg.add(m.normalMap); m.normalMap = null; m.needsUpdate = true; } for (const m of o.material ? [].concat(o.material) : []) if (m.clearcoat) { m.clearcoat = 0; m.needsUpdate = true; } }); weg.forEach(t => t.dispose());
    // Große Böden und der Himmel zuletzt: Was davor steht, muss nicht doppelt gemalt werden
    g.traverse(o => { if (!o.isMesh || o.renderOrder > 0 || Array.isArray(o.material)) return; const m = o.material, q = o.geometry; if (o.userData.u && m.side === T.BackSide) { o.renderOrder = 9; return; } if (m.transparent || m.depthWrite === false || !q || !/Plane|Circle/.test(q.type)) return; if (!q.boundingSphere) q.computeBoundingSphere(); const e = o.matrixWorld.elements, r = q.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis(); if (r > 25 && Math.abs(e[9]) > .99 && e[13] < .1) o.renderOrder = 5 - e[13] * 10; }); }
  function start(a) {
    A = a; E.last = E.q > 1 ? 0 : 1; E.ratio = E.renderer.getPixelRatio(); a.group.updateMatrixWorld(true); if (E.handy) glatt(a.group); gather(); for (let i = 0; i < (E.handy ? 2 : [3, 5, 8][E.q]); i++) { const l = new T.PointLight('#ffffff', 0, 20, 2); l.userData.pool = 1; pool.push(l); a.group.add(l); } collect();
    E.renderer.shadowMap.autoUpdate = false; E.renderer.shadowMap.needsUpdate = true;
  }
  /** alle Materialien der Stadt vor dem ersten Bild übersetzen – auch die der noch unsichtbaren Viertel */
  function warm() { const r = E.renderer; try { E.fxTarget && E.fxTarget(); const add = !A.group.parent; if (add) E.scene.add(A.group); r.compile(E.scene, E.camera); if (add) E.scene.remove(A.group); r.setRenderTarget(null); } catch (e) { r.setRenderTarget(null); } texQ = []; const seen = new Set(); if (E.q) A.group.traverse(o => { for (const m of o.material ? [].concat(o.material) : []) for (const k of ['map', 'normalMap', 'emissiveMap']) { const t = m[k]; if (t && !seen.has(t)) { seen.add(t); texQ.push(t); } } }); }
  function tick(dt) {
    pace(); fr++; const out = G.area && G.area.id === 'city', r = E.renderer; r.shadowMap.autoUpdate = !out; if (out && fr % ((E.q > 1 ? 2 : 3) + (E.last || 0)) === 0) r.shadowMap.needsUpdate = true; if (!out || !A || !G.player) return;
    ferne(); lights(dt); scan -= dt; if (scan <= 0 && suche()) scan = 4; cull(Math.ceil(items.length / 9));
    if (E.handy) { if (G.started) speicher(r); } else if (texQ && texQ.length && G.started && fr % 5 === 0) { const t = texQ.shift(); const i = t.image; if (i && (i.width || i.videoWidth) && i.complete !== false) try { r.initTexture(t); } catch (e) { /* egal */ } }
  }
  /** Blick frei? Zwei Strahlen von der Figur zur Kamera: Nur was beide verdeckt (Wände, Vordächer, Schilder), holt die Kamera heran – Laternen und Palmen nicht. */
  let kand = [], kz = 0, kb = 0, grenze = 99, strahl = null, r1, r2, r3; function sicht(x, y, z, ox, oy, oz, dist, dt) {
    if (!strahl) { strahl = new T.Raycaster(); r1 = new T.Vector3(); r2 = new T.Vector3(); r3 = []; } if (!items.length) return dist;
    if ((kz -= dt) <= 0) { kz = .6; kand = []; const w = dist + 4; for (const o of items) { if (!o.layers.mask || o.material.transparent || o.material.visible === false) continue; const e = o.matrixWorld.elements, b = o.geometry.boundingSphere, c = b.center, s = Math.sqrt(Math.max(e[0] * e[0] + e[1] * e[1] + e[2] * e[2], e[4] * e[4] + e[5] * e[5] + e[6] * e[6], e[8] * e[8] + e[9] * e[9] + e[10] * e[10])), r = b.radius * s; if (r < .8) continue; if (Math.hypot(e[0] * c.x + e[4] * c.y + e[8] * c.z + e[12] - x, e[1] * c.x + e[5] * c.y + e[9] * c.z + e[13] - y, e[2] * c.x + e[6] * c.y + e[10] * c.z + e[14] - z) > r + w) continue; const g = o.geometry, n = (g.index || g.attributes.position).count; if (n > 24000) continue; let q = o, da = true; while (q) { if (!q.visible) { da = false; break; } q = q.parent; } if (da) kand.push(o); } }
    if (++kb % 6 === 0) { const l = Math.hypot(ox, oz) || 1, sx = oz / l * .36, sz = -ox / l * .36; let m = 99; const probe = v => { r1.set(x + sx * v, y, z + sz * v); r2.set(ox, oy, oz); strahl.set(r1, r2); strahl.far = dist + .3; strahl.near = .35; r3.length = 0; strahl.intersectObjects(kand, false, r3); return r3.length ? r3[0].distance : 99; }; const a = probe(1); if (a < 99) { const b = probe(-1); if (b < 99) m = Math.max(.9, Math.min(a, b) - .25); } sicht.ziel = m; }
    const zi = Math.min(sicht.ziel || 99, dist + .5); grenze = zi < grenze ? zi : Math.min(zi, grenze + dt * 5); return Math.min(dist, grenze);
  }
  RW.Tempo = { sofort: () => { if (items.length && G.area && G.area.id === 'city') cull(items.length); }, sicht, init(ctx) { C = ctx; T = root.THREE; E = RW.Engine; G = C.G; S = C.S; void v; }, start, warm, tick, fig, meld, get figs() { return figs; }, ende(ms) { arb += (ms - arb) * .06; }, get info() { return { avg, arb, last: E.last, scale: E.scale || 1, lights: specs.length, pool: pool.length, items: items.length, hidden: items.filter(o => !o.layers.mask).length, tex: texQ && texQ.length }; } };
})(typeof window !== 'undefined' ? window : globalThis);
