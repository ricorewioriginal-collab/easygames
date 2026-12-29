// Titelbild aus der echten Spielgrafik: Spielfigur, Starter und Drache im Abendlicht.
// Run: node tools/keyart.mjs <ziel.png> [region] [stunde] [breite] [höhe]
import { startSeeded } from '../tests/e2e/helpers.mjs';
const [out, region = 0, hour = 17.6, w = 1024, h = 1024] = process.argv.slice(2);
const t = await startSeeded({ width: +w, height: +h }, (s) => { for (let r = 0; r < 17; r++) { s.trainers['amb_' + r] = true; s.found['vista:' + r] = true; } });
const { page, close, errors } = t;
await page.evaluate(async ([region, hour]) => {
  const g = window.__taschi, W = g.world, T = window.THREE; g.renderer.setProfile('high'); g.quality = { ...g.quality, ...g.renderer.profile }; g.renderer.adaptive = false; g.hud.show(false); g.settings.set('dayCycle', 'day');
  await W.loadRegion(region, 'start'); W.setWeather('clear'); g.save.worldTime = hour * 60; g.tickTime = () => {}; document.getElementById('ui').style.display = 'none';
  const { createCreature, displayScale } = await import('/taschi/src/engine/creatures.js'); const { loadSpeciesModel } = await import('/taschi/src/engine/models.js'); const { glowMaterial } = await import('/taschi/src/engine/materials.js');
  const V = W.current.layout.vista, H = W.current.height; for (const n of W.npcs) n.ch.root.visible = false; for (const x of W.wild) x.c.root.visible = false; for (const b of W.beacons) b.visible = false; W.updateNPCs = () => {}; W.updateWild = () => {};
  // Standplatz vor dem Wahrzeichen, Sonne im Rücken der Kamera
  const L = W.current.layout, ry = -0.42; let spot = V, bs = -1e9;
  for (let d = 16; d < 60; d += 3) for (let a = -0.5; a <= 0.5; a += 0.12) { const x = L.landmark.x + Math.sin(ry + a) * d, z = L.landmark.z + Math.cos(ry + a) * d; let ok = Math.abs(x) < 100 && Math.abs(z) < 100; for (let q = 0; q < 6.3 && ok; q += 0.6) for (const r of [0, 1.5, 3, 5]) if (W.blocked(x + Math.sin(q) * r, z + Math.cos(q) * r)) ok = false; if (!ok) continue; const v = H(x, z) * 2 - Math.abs(d - 26) * 0.2 - Math.abs(a) * 3; if (v > bs) { bs = v; spot = { x, z }; } }
  const F = (r, f) => [spot.x + Math.cos(ry) * r + Math.sin(ry) * f, spot.z - Math.sin(ry) * r + Math.cos(ry) * f];
  W.placePlayer(...F(0, 0), ry); W.follower.c.root.visible = false; W.player.hold?.('cheer'); W.player.root.scale.setScalar(1.22); W.refreshFollower = () => {};
  window.__cast = []; const { SPECIES: SP } = await import('/taschi/src/data/species.js');
  for (const [id, r, f, s, y, turn] of [['glutzahn', -1.3, 0.7, 0.68, 0, 0.3], ['plaetscher', 1.5, 0.35, 0.72, 0, -0.4], ['samenling', 0.72, 1.45, 0.6, 0, -0.2], ['flatterling', -1.5, -0.3, 0.62, 2.0, 0.35], ['blitzi', 2.25, -1.0, 0.66, 0, -0.5], ['mondelfe', 1.65, -0.6, 0.6, 1.9, -0.4]]) {
    if (!SP[id]) { console.log('fehlt', id); continue; } await loadSpeciesModel(id).catch(() => {}); const c = createCreature(id, { outline: true }); const [x, z] = F(r, f); c.root.position.set(x, H(x, z) + y, z); c.root.rotation.y = ry + turn; c.root.scale.setScalar(displayScale(id, 'battle') * s); W.scene.add(c.root); window.__cast.push(c); c.play?.('happy', 1.2);
  }
  // 16 Lichter als Bogen
  for (let i = 0; i < 16; i++) { const a = Math.PI * (0.06 + 0.88 * i / 15), [x, z] = F(Math.cos(a) * 2.75, -1.6), m = new T.Mesh(new T.SphereGeometry(i % 5 === 0 ? 0.11 : 0.075, 14, 10), new T.MeshBasicMaterial({ color: new T.Color(3, 2.5, 1.3) })), gl = new T.Mesh(new T.SphereGeometry(0.2, 12, 8), glowMaterial(0xffd27a, 0.35)); m.add(gl); m.position.set(x, H(spot.x, spot.z) + 0.9 + Math.sin(a) * 2.35, z); W.scene.add(m); }
  { const mk = W.scene; mk.traverse(o => { if (o.isInstancedMesh && !o.castShadow && o.material?.customProgramCacheKey?.() === 'grass3false') o.visible = false; }); }
  const y = H(spot.x, spot.z); W.updateCamera = () => { const c = W.camera, [cx, cz] = F(0, 6.6); c.fov = 41; c.updateProjectionMatrix(); c.position.set(cx, y + 1.05, cz); c.lookAt(spot.x, y + 1.18, spot.z); }; W.snapCamera = W.updateCamera;
  const u = W.update.bind(W); W.update = (dt, i, a) => { u(dt, i, false); for (const c of window.__cast) c.update(dt); };
}, [+region, +hour]);
await page.waitForTimeout(6000); await page.screenshot({ path: out, timeout: 90000 }); console.log('keyart', errors); await close();
