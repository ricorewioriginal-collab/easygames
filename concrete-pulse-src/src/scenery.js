// Umgebung je Welt: Bebauung mit eigenem Stil, Straßenring, Autos, Hintergrund (Wasser, Tafelberge, Gleise),
// Neon-Schilder und Gebrauchsspuren auf dem Parkboden. Alles prozedural, pro Material zusammengefasst.
import { Vector3, Color3 } from '@babylonjs/core/Maths/math';
import { Mesh } from '@babylonjs/core/Meshes/mesh';
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture';
import { PointLight } from '@babylonjs/core/Lights/pointLight';
import { pbr, normalFrom, lin } from './gfx.js';

function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const pick = (r, a) => a[(r() * a.length) | 0];
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function dyn(scene, name, cv, nrm, strength = 2) {
  const t = new DynamicTexture(name, cv, scene, true); t.update(); t.anisotropicFilteringLevel = 8;
  if (nrm) t._nrm = () => normalFrom(scene, cv, strength, name + 'N');
  return t;
}
// Rauschen / Schmutz über eine Fläche
function grime(g, r, W, H, n = 220, a = 0.08) {
  for (let i = 0; i < n; i++) { g.fillStyle = `rgba(0,0,0,${r() * a})`; const x = r() * W, y = r() * H; g.fillRect(x, y, 1 + r() * 4, 1 + r() * 4); }
  for (let i = 0; i < 10; i++) { const x = r() * W, y = r() * H * 0.3, l = 40 + r() * H * 0.5; const gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, `rgba(30,20,10,${0.05 + r() * 0.12})`); gr.addColorStop(1, 'rgba(30,20,10,0)'); g.fillStyle = gr; g.fillRect(x, y, 3 + r() * 10, l); }
}

// ---------------------------------------------------------------- Fassaden (eine Kachel = 12 m × 12 m, vier Etagen)
const FACADE = {
  brick(g, r, S, night) {
    g.fillStyle = pick(r, ['#8e4a34', '#7d3f2e', '#9a5a3e', '#6f3a2c']); g.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 8) for (let x = (y / 8) % 2 ? -8 : 0; x < S; x += 16) { const v = (r() * 30 - 15) | 0; g.fillStyle = `rgba(${120 + v},${60 + v / 2},${40},.25)`; g.fillRect(x + 1, y + 1, 14, 6); }
    g.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < S; y += 8) g.fillRect(0, y, S, 1);
    for (let fl = 0; fl < 4; fl++) for (let c = 0; c < 4; c++) {
      const x = 22 + c * 128, y = 24 + fl * 128, w = 82, h = 84;
      g.fillStyle = '#d9d2c4'; g.fillRect(x - 6, y + h, w + 12, 8);                         // Fensterbank
      g.fillStyle = '#2a2420'; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + 24); g.arc(x + w / 2, y + 24, w / 2, Math.PI, 0); g.lineTo(x + w, y + h); g.fill();
      const lit = night ? r() < 0.4 : r() < 0.08; g.fillStyle = lit ? '#ffcf86' : `rgba(${110 + r() * 40},${140 + r() * 40},${170 + r() * 30},.85)`;
      g.beginPath(); g.moveTo(x + 6, y + h - 4); g.lineTo(x + 6, y + 26); g.arc(x + w / 2, y + 26, w / 2 - 6, Math.PI, 0); g.lineTo(x + w - 6, y + h - 4); g.fill();
      g.fillStyle = '#2a2420'; g.fillRect(x + w / 2 - 2, y + 4, 4, h - 6); g.fillRect(x + 4, y + 50, w - 8, 4);
    }
    g.fillStyle = 'rgba(230,220,200,.5)'; g.fillRect(0, S - 6, S, 6);
    grime(g, r, S, S, 400, 0.1);
  },
  glass(g, r, S, night) {
    const base = pick(r, [[28, 46, 66], [38, 56, 74], [22, 38, 56], [48, 60, 74]]);
    const gr = g.createLinearGradient(0, 0, S, S); gr.addColorStop(0, `rgb(${base[0] + 40},${base[1] + 50},${base[2] + 60})`); gr.addColorStop(0.5, `rgb(${base})`); gr.addColorStop(1, `rgb(${base[0] + 20},${base[1] + 25},${base[2] + 35})`);
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
    for (let fl = 0; fl < 8; fl++) for (let c = 0; c < 8; c++) { if (r() < (night ? 0.35 : 0.12)) { g.fillStyle = night ? `rgba(255,${190 + r() * 50},${120 + r() * 60},.9)` : 'rgba(255,255,255,.12)'; g.fillRect(c * 64 + 3, fl * 64 + 6, 58, 52); } }
    g.fillStyle = '#8a9098'; for (let x = 0; x <= S; x += 64) g.fillRect(x - 2, 0, 4, S); for (let y = 0; y <= S; y += 64) g.fillRect(0, y - 3, S, 6);
    g.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 6; i++) { g.save(); g.translate(r() * S, 0); g.rotate(0.5); g.fillRect(0, -S, 30 + r() * 60, S * 3); g.restore(); }
  },
  neon(g, r, S) {
    g.fillStyle = pick(r, ['#1a1c2a', '#22202e', '#161a26']); g.fillRect(0, 0, S, S);
    for (let fl = 0; fl < 6; fl++) for (let c = 0; c < 6; c++) {
      const x = 10 + c * 85, y = 12 + fl * 85, on = r() < 0.55;
      g.fillStyle = on ? pick(r, ['#ffb0f0', '#9af0ff', '#ffd08a', '#ff8ac0', '#c0a0ff']) : '#0c0d16'; g.fillRect(x, y, 62, 54);
      if (on) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y + 30, 62, 3); g.fillRect(x + 30, y, 3, 54); }
      g.fillStyle = '#3a3c4c'; g.fillRect(x - 4, y + 56, 70, 6);                             // Balkon
    }
    grime(g, r, S, S, 200, 0.2);
  },
  metal(g, r, S, night) {
    const c = pick(r, [[120, 130, 128], [150, 110, 80], [90, 110, 120], [140, 135, 120], [110, 70, 55]]);
    g.fillStyle = `rgb(${c})`; g.fillRect(0, 0, S, S);
    for (let x = 0; x < S; x += 16) { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x, 0, 3, S); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 7, 0, 2, S); }   // Wellblech
    for (let i = 0; i < 26; i++) { const x = r() * S, y = r() * S * 0.5; const gr = g.createLinearGradient(0, y, 0, y + 200); gr.addColorStop(0, 'rgba(120,60,20,.35)'); gr.addColorStop(1, 'rgba(120,60,20,0)'); g.fillStyle = gr; g.fillRect(x, y, 4 + r() * 8, 200); } // Rost
    for (let c2 = 0; c2 < 4; c2++) { const x = 24 + c2 * 128; g.fillStyle = '#2b3036'; g.fillRect(x, 40, 88, 50); g.fillStyle = night && r() < 0.5 ? '#ffc070' : 'rgba(160,190,200,.6)'; for (let k = 0; k < 4; k++) g.fillRect(x + 4 + k * 21, 44, 18, 42); }
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, S - 10, S, 10);
  },
  stucco(g, r, S) {
    const c = pick(r, [[214, 180, 140], [200, 150, 110], [226, 205, 170], [190, 130, 100], [230, 190, 150]]);
    g.fillStyle = `rgb(${c})`; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 1800; i++) { const v = r() * 30 - 15; g.fillStyle = `rgba(${c[0] + v | 0},${c[1] + v | 0},${c[2] + v | 0},.5)`; g.beginPath(); g.arc(r() * S, r() * S, 1 + r() * 4, 0, 7); g.fill(); }
    for (let fl = 0; fl < 4; fl++) for (let k = 0; k < 3; k++) {
      if (r() < 0.25) continue; const x = 40 + k * 170 + r() * 20, y = 34 + fl * 128, w = 54, h = 64;
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 4, y - 4, w + 8, h + 8);
      g.fillStyle = '#1c1612'; g.fillRect(x, y, w, h);
      g.fillStyle = pick(r, ['#2f6a7a', '#3a7a4a', '#8a4a2a', '#5a4a8a']); g.fillRect(x - 22, y, 18, h); g.fillRect(x + w + 4, y, 18, h);   // Fensterläden
      g.fillStyle = 'rgba(0,0,0,.3)'; for (let s = 0; s < h; s += 8) { g.fillRect(x - 22, y + s, 18, 2); g.fillRect(x + w + 4, y + s, 18, 2); }
    }
    grime(g, r, S, S, 300, 0.08);
  }
};
// Erdgeschoss: Läden, Rolltore, Graffiti (eine Kachel = 12 m × 4 m)
const SHOPS = ['KIOSK', 'BAR', 'DRUCK', 'IMBISS', 'SURF', 'RADIO', 'WERKSTATT', 'CAFÉ', 'HAFEN', 'NUDELN', 'ARCADE', 'SPÄTI', 'BOARDS', 'VINYL'];
function texShops(scene, seed, night, style) {
  const [cv, g] = canvas(1024, 342), r = rng(seed);
  g.fillStyle = style === 'stucco' ? '#c9a27a' : style === 'metal' ? '#5a5f64' : '#3a3634'; g.fillRect(0, 0, 1024, 342);
  for (let i = 0; i < 3; i++) {
    const x = 18 + i * 340, w = 300, kind = r();
    const col = pick(r, ['#c0392b', '#2e86c1', '#27ae60', '#f39c12', '#8e44ad', '#16a085', '#d35400', '#2c3e50']);
    if (kind < 0.35) {                                              // Rolltor mit Graffiti
      g.fillStyle = '#8a8d90'; g.fillRect(x, 60, w, 282); g.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 64; y < 342; y += 10) g.fillRect(x, y, w, 3);
      g.lineWidth = 14; g.lineCap = 'round';
      for (let k = 0; k < 5; k++) { g.strokeStyle = pick(r, ['#ff3c7a', '#3cf0ff', '#ffd43a', '#7cff6a', '#ffffff', '#ff7a2a']); g.beginPath(); let px = x + 20 + r() * 80, py = 140 + r() * 140; g.moveTo(px, py); for (let s = 0; s < 4; s++) { px += 30 + r() * 40; py += r() * 70 - 35; g.lineTo(px, py); } g.stroke(); }
    } else {                                                        // Laden mit Schaufenster, Markise, Schild
      g.fillStyle = night ? '#ffd9a0' : '#7a95a8'; g.fillRect(x + 10, 120, w - 20, 200);
      if (!night) { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x + 30, 120, 40, 200); }
      g.fillStyle = 'rgba(0,0,0,.35)'; for (let k = 0; k < 4; k++) g.fillRect(x + 20 + k * 70, 200 + r() * 40, 40, 120 - r() * 40);   // Regale/Leute
      g.fillStyle = '#222'; g.fillRect(x + 10, 116, w - 20, 6); g.fillRect(x + w / 2 - 3, 120, 6, 200);
      for (let k = 0; k < 10; k++) { g.fillStyle = k % 2 ? col : '#f4efe6'; g.beginPath(); g.moveTo(x + k * 30, 70); g.lineTo(x + k * 30 + 30, 70); g.lineTo(x + k * 30 + 34, 112); g.lineTo(x + k * 30 - 4, 112); g.fill(); }   // Markise
      g.fillStyle = col; g.fillRect(x + 30, 16, w - 60, 46); g.fillStyle = '#fff'; g.font = '900 34px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(pick(r, SHOPS), x + w / 2, 52);
    }
  }
  grime(g, r, 1024, 342, 300, 0.12);
  const t = dyn(scene, 'shops' + seed, cv, true, 1.5); return t;
}
function facadeMat(scene, style, seed, night) {
  const [cv, g] = canvas(512, 512), r = rng(seed); FACADE[style](g, r, 512, night);
  const t = dyn(scene, 'fac' + style + seed, cv, style === 'brick' || style === 'metal' || style === 'stucco', style === 'metal' ? 3 : 2);
  const m = pbr(scene, 'facM' + style + seed, { tex: t, rough: style === 'glass' ? 0.3 : 0.85, metal: style === 'glass' ? 0.25 : style === 'metal' ? 0.5 : 0, bump: 0.7 });
  if (night || style === 'neon') { m.emissiveTexture = t; m.emissiveColor = Color3.White(); m.emissiveIntensity = style === 'neon' ? 1.4 : 0.35; }
  return m;
}

// ---------------------------------------------------------------- Bausteine
class Batch {           // Meshes nach Material sammeln, am Ende zusammenfassen
  constructor(scene, parent) { this.scene = scene; this.parent = parent; this.g = new Map(); }
  add(m, mat) { let a = this.g.get(mat); if (!a) this.g.set(mat, a = []); a.push(m); return m; }
  box(mat, w, h, d, x, y, z, ry = 0, uvs) {
    const b = MeshBuilder.CreateBox('sc', { width: w, height: h, depth: d }, this.scene); b.position.set(x, y, z); b.rotation.y = ry;
    if (uvs) { const uv = b.getVerticesData('uv'); for (let k = 0; k < uv.length; k += 2) { uv[k] *= uvs[0]; uv[k + 1] *= uvs[1]; } b.setVerticesData('uv', uv); }
    return this.add(b, mat);
  }
  cyl(mat, d1, d2, h, x, y, z, tess = 12, rx = 0, rz = 0) { const c = MeshBuilder.CreateCylinder('sc', { diameterTop: d1, diameterBottom: d2, height: h, tessellation: tess }, this.scene); c.position.set(x, y, z); c.rotation.x = rx; c.rotation.z = rz; return this.add(c, mat); }
  done(shadow) {
    for (const [mat, list] of this.g) {
      for (const m of list) m.computeWorldMatrix(true);
      const m = list.length > 1 ? Mesh.MergeMeshes(list, true, true) : list[0];
      m.material = mat; m.parent = this.parent; m.isPickable = false; m.receiveShadows = true; m.freezeWorldMatrix();
    }
  }
}

function M(scene, cache, key, f) { return cache[key] || (cache[key] = f()); }

// Ein Gebäude mit Erdgeschoss, Etagen, Dachkante und Dachaufbauten
function building(B, mats, style, r, x, z, a, w, d, h, base) {
  const ry = -a + Math.PI / 2, gf = Math.min(4, h * 0.3);
  const ca = Math.cos(ry), sa = Math.sin(ry);
  const at = (lx, lz) => [x + lx * ca + lz * sa, z - lx * sa + lz * ca];
  B.box(pick(r, mats.shop), w, gf, d, x, base + gf / 2, z, ry, [w / 12, 1]);
  const fac = pick(r, mats.fac);
  if (style === 'glass' && h > 24) {               // Turm mit Rücksprüngen
    const h1 = (h - gf) * 0.6; B.box(fac, w, h1, d, x, base + gf + h1 / 2, z, ry, [w / 12, h1 / 12]);
    const w2 = w * 0.72, d2 = d * 0.72, h2 = (h - gf) - h1; B.box(fac, w2, h2, d2, x, base + gf + h1 + h2 / 2, z, ry, [w2 / 12, h2 / 12]);
    B.box(mats.roof, w + 0.4, 0.5, d + 0.4, x, base + gf + h1 + 0.25, z, ry);
    B.box(mats.trim, w2 * 0.5, 3, d2 * 0.5, x, base + h + 1.5, z, ry);
    B.cyl(mats.trim, 0.2, 0.3, 8, x, base + h + 7, z, 6);
    if (r() < 0.6) { const L = new Vector3(x, base + h + 11, z); B.add(MeshBuilder.CreateSphere('sc', { diameter: 0.6, segments: 6 }, B.scene), mats.red).position.copyFrom(L); }
    return;
  }
  B.box(fac, w, h - gf, d, x, base + gf + (h - gf) / 2, z, ry, [w / 12, (h - gf) / 12]);
  B.box(mats.trim, w + 0.4, 0.6, d + 0.4, x, base + h + 0.3, z, ry);               // Dachkante
  if (style === 'brick') {                          // Lagerhaus mit Satteldach
    const roof = MeshBuilder.CreateCylinder('sc', { diameter: d * 1.16, height: w + 0.6, tessellation: 3 }, B.scene);
    roof.rotation.set(0, ry, Math.PI / 2); roof.scaling.set(0.4, 1, 1);
    roof.position.set(x, base + h + 0.6 + d * 0.12, z); B.add(roof, mats.roofTile);
  } else if (style === 'metal') {                   // Sheddach
    const n = Math.max(2, Math.round(w / 6)); for (let k = 0; k < n; k++) {
      const [px, pz] = at(-w / 2 + (k + 0.5) * (w / n), 0);
      const rr = w / n * 0.6, s = MeshBuilder.CreateCylinder('sc', { diameter: rr * 2, height: d, tessellation: 3 }, B.scene);
      s.rotation.set(Math.PI / 2, ry, 0); s.scaling.set(1, 1, 0.6); s.position.set(px, base + h + 0.6 + 0.52 * rr, pz); B.add(s, mats.roof);
    }
    if (r() < 0.5) { const [px, pz] = at(w * 0.3, d * 0.2); B.cyl(mats.trim, 1.2, 1.6, 12, px, base + h + 6, pz, 12); }   // Schornstein
  } else {
    // Flachdach: Lüftungskästen, Wassertank, Antenne
    for (let k = 0; k < 2 + (r() * 3 | 0); k++) { const [px, pz] = at((r() - 0.5) * w * 0.7, (r() - 0.5) * d * 0.6); B.box(mats.trim, 1.5 + r() * 2, 1 + r(), 1.5 + r() * 2, px, base + h + 1, pz, ry); }
    if (style !== 'stucco' && r() < 0.55) { const [px, pz] = at(w * 0.25, -d * 0.2); for (const ox of [-1, 1]) for (const oz of [-1, 1]) B.cyl(mats.trim, 0.2, 0.2, 3, px + ox * 1.1, base + h + 1.5, pz + oz * 1.1, 5); B.cyl(mats.tank, 3.2, 3.2, 3.4, px, base + h + 4.6, pz, 14); B.cyl(mats.tank, 0.2, 3.4, 1.4, px, base + h + 7, pz, 14); }
    if (style === 'stucco') for (let k = 0; k < Math.round(w / 2.2); k++) { const [px, pz] = at(-w / 2 + 1 + k * 2.2, d / 2 + 0.4); B.box(mats.wood, 0.28, 0.28, 0.9, px, base + h - 0.6, pz, ry); }  // Dachbalken
  }
}

// Neon-Schild mit Text
function neonSign(scene, cache, B, text, col, x, y, z, ry, w) {
  const key = 'neon' + text + col;
  const mat = M(scene, cache, key, () => {
    const [cv, g] = canvas(512, 128); g.fillStyle = '#07080f'; g.fillRect(0, 0, 512, 128);
    g.font = '900 86px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = col; g.shadowBlur = 24; g.fillStyle = col; g.fillText(text, 256, 66); g.shadowBlur = 0; g.fillStyle = '#ffffff'; g.globalAlpha = 0.65; g.fillText(text, 256, 66);
    g.globalAlpha = 1; g.strokeStyle = col; g.lineWidth = 6; g.strokeRect(10, 10, 492, 108);
    const t = dyn(scene, key, cv); const m = pbr(scene, key + 'M', { tex: t, rough: 0.5 }); m.emissiveTexture = t; m.emissiveColor = Color3.White(); m.emissiveIntensity = 2.2; return m;
  });
  const p = MeshBuilder.CreatePlane('sc', { width: w, height: w / 4, sideOrientation: Mesh.DOUBLESIDE }, scene); p.position.set(x, y, z); p.rotation.y = ry; B.add(p, mat);
}

// Auto (Low-Poly): Karosserie, Kabine mit Scheiben, Räder, Lichter
function car(B, mats, r, x, z, ry) {
  const body = pick(r, mats.car), ca = Math.cos(ry), sa = Math.sin(ry), at = (lx, lz) => [x + lx * ca + lz * sa, z - lx * sa + lz * ca];
  B.box(body, 1.8, 0.7, 4.2, x, 0.6, z, ry);
  const [cx, cz] = at(0, -0.2); B.box(mats.glassCar, 1.6, 0.6, 2.2, cx, 1.25, cz, ry); B.box(body, 1.62, 0.08, 2.0, cx, 1.58, cz, ry);
  for (const lx of [-0.85, 0.85]) for (const lz of [-1.35, 1.35]) { const [wx, wz] = at(lx, lz); const w = B.cyl(mats.tire, 0.66, 0.66, 0.26, wx, 0.33, wz, 12, 0, Math.PI / 2); w.rotation.y = ry; }
  for (const lx of [-0.6, 0.6]) { const [hx, hz] = at(lx, 2.11); B.box(mats.light, 0.36, 0.14, 0.04, hx, 0.75, hz, ry); const [tx, tz] = at(lx, -2.11); B.box(mats.tail, 0.36, 0.14, 0.04, tx, 0.75, tz, ry); }
}

// ---------------------------------------------------------------- Welt aufbauen
export function buildScenery(scene, park, d, parent, shadow, night) {
  const cache = {}, r = rng(d.seed || 11), style = d.style, base = d.base || 0;
  const root = new TransformNode('scenery', scene); root.parent = parent;
  const B = new Batch(scene, root);
  const mats = {
    fac: [0, 1, 2].map(i => facadeMat(scene, style, (d.seed || 1) * 10 + i, night)),
    shop: [0, 1].map(i => { const t = texShops(scene, (d.seed || 1) * 7 + i, night, style); const m = pbr(scene, 'shopM' + i, { tex: t, rough: 0.7, bump: 0.5 }); if (night) { m.emissiveTexture = t; m.emissiveColor = Color3.White(); m.emissiveIntensity = 0.55; } return m; }),
    trim: pbr(scene, 'scTrim', { color: style === 'stucco' ? '#b89b78' : '#5c6066', rough: 0.8 }),
    roof: pbr(scene, 'scRoof', { color: style === 'metal' ? '#6d7478' : '#3c3e42', rough: 0.85, metal: style === 'metal' ? 0.5 : 0 }),
    roofTile: pbr(scene, 'scRoofT', { color: '#5a2e24', rough: 0.8 }),
    tank: pbr(scene, 'scTank', { color: '#7a5a3c', rough: 0.9 }),
    wood: pbr(scene, 'scWood', { color: '#5b4330', rough: 0.9 }),
    red: pbr(scene, 'scRed', { color: '#ff2a2a', emissive: '#ff2a2a', emI: 3 }),
    asphalt: pbr(scene, 'scAsph', { tex: texAsphalt(scene, night), rough: 0.9, bump: 0.5, clear: night ? 0.5 : 0 }),
    curb: pbr(scene, 'scCurb', { color: '#9a9890', rough: 0.85 }),
    car: ['#c0392b', '#f2f2f2', '#2c3e50', '#2e86c1', '#f1c40f', '#7f8c8d', '#16a085', '#1b1b1f'].map(c => pbr(scene, 'car' + c, { color: c, rough: 0.25, metal: 0.4, clear: 0.8 })),
    glassCar: pbr(scene, 'carGl', { color: '#1d2a36', rough: 0.05, metal: 0.6 }),
    tire: pbr(scene, 'carTire', { color: '#141414', rough: 0.9 }),
    light: pbr(scene, 'carL', { color: '#fff6dc', emissive: '#fff6dc', emI: night ? 3 : 0.6 }),
    tail: pbr(scene, 'carT', { color: '#ff2020', emissive: '#ff2020', emI: night ? 2.5 : 0.4 }),
    lamp: pbr(scene, 'scLamp', { color: '#ffe2b0', emissive: '#ffe2b0', emI: night ? 3 : 0.8 }),
    pole: pbr(scene, 'scPole', { color: '#33373d', rough: 0.6, metal: 0.6 })
  };
  const [x0, z0, x1, z1] = park.bounds, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;

  // Straßenring direkt um den Park
  const g0 = d.road ?? 7, rw = 9, ex = (x1 - x0) / 2 + g0, ez = (z1 - z0) / 2 + g0;
  if (d.road !== false) {
    for (const [w, dd, px, pz, ry] of [[2 * ex + 2 * rw, rw, cx, cz - ez - rw / 2, 0], [2 * ex + 2 * rw, rw, cx, cz + ez + rw / 2, 0], [rw, 2 * ez, cx - ex - rw / 2, cz, 0], [rw, 2 * ez, cx + ex + rw / 2, cz, 0]]) {
      B.box(mats.asphalt, w, 0.08, dd, px, base + 0.0, pz, ry, [w / 10, dd / 10]);
    }
    for (const [w, dd, px, pz] of [[2 * ex + 2 * rw + 1, 0.35, cx, cz - ez - rw - 0.2], [2 * ex + 2 * rw + 1, 0.35, cx, cz + ez + rw + 0.2], [0.35, 2 * ez + 2 * rw, cx - ex - rw - 0.2, cz], [0.35, 2 * ez + 2 * rw, cx + ex + rw + 0.2, cz]]) B.box(mats.curb, w, 0.25, dd, px, base + 0.12, pz);
    // geparkte und fahrende Autos, Straßenlaternen
    const side = [[cx - ex + 4, cz - ez - rw / 2 - 2, Math.PI / 2, 2 * ex - 8, 'x'], [cx - ex + 4, cz + ez + rw / 2 + 2, -Math.PI / 2, 2 * ex - 8, 'x'], [cx - ex - rw / 2 - 2, cz - ez + 4, 0, 2 * ez - 8, 'z'], [cx + ex + rw / 2 + 2, cz - ez + 4, Math.PI, 2 * ez - 8, 'z']];
    for (const [sx, sz, ry, len, ax] of side) {
      for (let t = 0; t < len; t += 6 + r() * 6) { if (r() < 0.45) continue; const px = ax === 'x' ? sx + t : sx, pz = ax === 'z' ? sz + t : sz; car(B, mats, r, px, pz, ry + (r() < 0.5 ? 0 : Math.PI)); }
      for (let t = 0; t < len; t += 16) { const px = ax === 'x' ? sx + t : sx, pz = ax === 'z' ? sz + t : sz; B.cyl(mats.pole, 0.14, 0.2, 6, px, base + 3, pz, 8); B.box(mats.lamp, 0.9, 0.16, 0.4, px, base + 6, pz, ry); }
    }
  }

  // Bebauung: zwei Ringe, vorne niedriger, hinten höher
  const R0 = Math.max(ex, ez) + rw + 8;
  for (let ring = 0; ring < 2; ring++) {
    const n = ring ? d.n2 || 22 : d.n || 18;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + r() * 0.12 + ring * 0.13;
      // Rechteckiger Ring entlang des Straßenrands (statt Kreis), damit die Häuser die Straße säumen
      const ca = Math.cos(a), sa = Math.sin(a), k = Math.min(Math.abs((ex + rw + 9 + ring * 22) / (ca || 1e-6)), Math.abs((ez + rw + 9 + ring * 22) / (sa || 1e-6)));
      if ((d.skip === 'n' && sa > 0.45) || (d.skip === 's' && sa < -0.45)) continue;
      const x = cx + ca * k, z = cz + sa * k;
      const w = 9 + r() * 10, dd = 9 + r() * 8;
      const h = (ring ? d.hMax : d.hMid || d.hMax * 0.55) * (0.5 + r() * 0.5) + (d.hMin || 6) * 0.4;
      building(B, mats, style, r, x, z, Math.atan2(sa, ca), w, dd, Math.max(d.hMin || 6, h), base);
      if (d.signs && r() < 0.9) neonSign(scene, cache, B, pick(r, d.signs), pick(r, ['#ff3cf0', '#3cf0ff', '#ffd43a', '#7cff6a', '#ff6a3c']), x - Math.cos(a) * (dd / 2 + 0.3), base + 6 + r() * 8, z - Math.sin(a) * (dd / 2 + 0.3), -Math.atan2(sa, ca) - Math.PI / 2, 6 + r() * 3);
    }
  }
  // Fernkulisse
  if (d.water) {
    const wm = pbr(scene, 'water', { color: night ? '#0b1430' : '#2a5878', rough: 0.08, metal: 0.3, clear: 1 });
    const sg = Math.sign(d.water), q = d.water - sg * 150;
    const wp = MeshBuilder.CreateGround('water', { width: 600, height: 300 }, scene); wp.position.set(0, base - 0.02, d.water); wp.material = wm; wp.parent = root; wp.isPickable = false;
    B.box(mats.curb, 600, 0.5, 1.2, 0, base + 0.2, q, 0);   // Kaimauer
    for (let k = -12; k <= 12; k++) B.cyl(mats.pole, 0.5, 0.6, 0.8, k * 12, base + 0.4, q - sg * 1.2, 10);   // Poller
  }
  if (d.mesas) {
    const mm = pbr(scene, 'mesa', { color: '#b97a52', rough: 0.95 }), mm2 = pbr(scene, 'mesa2', { color: '#9a6244', rough: 0.95 });
    for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2 + r() * 0.2, R = 230 + r() * 60, w = 30 + r() * 60, h = 25 + r() * 45; B.cyl(k % 2 ? mm : mm2, w * 0.8, w * 1.1, h, Math.cos(a) * R, h / 2 - 2, Math.sin(a) * R, 9); }
    for (let k = 0; k < 26; k++) { const a = r() * Math.PI * 2, R = 120 + r() * 80, x = Math.cos(a) * R, z = Math.sin(a) * R, cm = M(scene, cache, 'cactus', () => pbr(scene, 'cactus', { color: '#4f7a3a', rough: 0.8 })); const h = 2 + r() * 3; B.cyl(cm, 0.5, 0.6, h, x, h / 2, z, 8); B.cyl(cm, 0.35, 0.35, h * 0.4, x + 0.6, h * 0.6, z, 8); }
  }
  if (d.rails) {
    const sleeper = pbr(scene, 'sleeper', { color: '#4a3a2e', rough: 0.95 }), rail = pbr(scene, 'railM', { color: '#8a8e94', rough: 0.3, metal: 1 });
    for (const off of d.rails) {
      const zz = off, L = 260;
      for (let x = -L / 2; x < L / 2; x += 0.9) B.box(sleeper, 0.25, 0.12, 2.6, x, base + 0.06, zz, 0);
      for (const s of [-0.72, 0.72]) B.box(rail, L, 0.14, 0.08, 0, base + 0.18, zz + s, 0);
      for (let x = -L / 2; x < L / 2; x += 18) { B.cyl(mats.pole, 0.22, 0.3, 7, x, base + 3.5, zz + 2.2, 8); B.box(mats.pole, 0.12, 0.12, 2.6, x, base + 6.8, zz + 1.0, 0); }
      B.box(mats.pole, L, 0.04, 0.04, 0, base + 6.4, zz, 0);
      // Güterwagen
      const wc = ['#7a3a2a', '#2a4a6a', '#5a5a5a', '#8a6a2a'].map(c => M(scene, cache, 'wag' + c, () => pbr(scene, 'wag' + c, { tex: corrugated(scene, c), rough: 0.6, metal: 0.4 })));
      for (let x = -L / 2 + 10; x < L / 2 - 10; x += 15) { if (r() < 0.3) continue; if (Math.abs(x) < 50 && Math.abs(zz) < 50) continue; B.box(pick(r, wc), 14, 3.6, 3, x, base + 2.4, zz, 0, [1.2, 0.4]); for (const wx of [-4.5, 4.5]) B.box(mats.tire, 2.2, 0.7, 2.4, x + wx, base + 0.55, zz, 0); }
    }
  }
  if (d.under) {      // Haus, auf dessen Dach der Park liegt
    const fm = pick(r, mats.fac), w = x1 - x0 + 6, dd = z1 - z0 + 6, h = -base;
    B.box(fm, w, h, dd, cx, base + h / 2 - 0.15, cz, 0, [w / 12, h / 12]);
  }
  B.done(shadow);
  return root;
}

function texAsphalt(scene, night) {
  const [cv, g] = canvas(512, 512), r = rng(3);
  g.fillStyle = night ? '#1a1b22' : '#3b3c40'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { const v = r() * 50 - 25; g.fillStyle = `rgba(${70 + v},${70 + v},${74 + v},.35)`; g.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2); }
  g.fillStyle = 'rgba(240,240,230,.85)'; for (let x = 20; x < 512; x += 128) g.fillRect(x, 250, 70, 10);        // Mittellinie
  g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 8; i++) { g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 50, 10 + r() * 20, r() * 3, 0, 7); g.fill(); }
  const t = dyn(scene, 'asph', cv, true, 1.4); return t;
}
function corrugated(scene, col) {
  const [cv, g] = canvas(256, 128); g.fillStyle = col; g.fillRect(0, 0, 256, 128);
  for (let x = 0; x < 256; x += 8) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, 0, 2, 128); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 4, 0, 1, 128); }
  g.fillStyle = 'rgba(255,255,255,.75)'; g.font = '900 22px system-ui'; g.fillText('CARGO ' + (Math.random() * 900 + 100 | 0), 20, 70);
  return dyn(scene, 'corr' + col, cv, true, 2);
}

// ---------------------------------------------------------------- Gebrauchsspuren auf dem Parkboden (transparente Folie)
export function groundWear(scene, park, level, parent, night) {
  const [x0, z0, x1, z1] = park.bounds, W = x1 - x0, H = z1 - z0, px = 16;    // 16 px je Meter
  const [cv, g] = canvas(Math.min(2048, W * px), Math.min(2048, H * px)), sx = cv.width / W, sz = cv.height / H, r = rng(park.music * 13 + 5);
  const X = x => (x - x0) * sx, Z = z => (z1 - z) * sz;
  // Ölflecken, Pfützen-Ränder, Risse
  for (let i = 0; i < 40; i++) { const gx = r() * cv.width, gy = r() * cv.height, rr = 8 + r() * 40; const gr = g.createRadialGradient(gx, gy, 0, gx, gy, rr); gr.addColorStop(0, `rgba(10,8,6,${0.18 + r() * 0.2})`); gr.addColorStop(1, 'rgba(10,8,6,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(gx, gy, rr, rr * (0.5 + r() * 0.5), r() * 3, 0, 7); g.fill(); }
  g.lineCap = 'round';
  for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(0,0,0,${0.25 + r() * 0.25})`; g.lineWidth = 1 + r() * 1.5; g.beginPath(); let x = r() * cv.width, y = r() * cv.height; g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += r() * 30 - 15; y += r() * 30 - 15; g.lineTo(x, y); } g.stroke(); }
  // Rollspuren und Bremsstreifen (Urethan)
  for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(20,20,22,${0.08 + r() * 0.12})`; g.lineWidth = 2 + r() * 2; g.beginPath(); const x = r() * cv.width, y = r() * cv.height, a = r() * 6.3, l = 60 + r() * 260; g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 0.4) * l / 2, y + Math.sin(a + 0.4) * l / 2, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  // Gullydeckel, Malerei: Startfeld-Markierung, Tags
  for (let i = 0; i < 5; i++) { const gx = r() * cv.width, gy = r() * cv.height; g.fillStyle = 'rgba(40,40,44,.85)'; g.beginPath(); g.arc(gx, gy, 10, 0, 7); g.fill(); g.strokeStyle = 'rgba(120,120,120,.6)'; g.lineWidth = 1.5; for (let k = -8; k <= 8; k += 4) { g.beginPath(); g.moveTo(gx - 8, gy + k); g.lineTo(gx + 8, gy + k); g.stroke(); } }
  const tags = ['SL', 'LEGEND', 'ROLL', 'FLOW', 'LINE', 'KICK', 'B∆NK'];
  for (let i = 0; i < 7; i++) { g.save(); g.translate(r() * cv.width, r() * cv.height); g.rotate(r() * 6.3); g.font = `900 ${24 + r() * 30 | 0}px system-ui, sans-serif`; g.fillStyle = pick(r, night ? ['rgba(255,60,240,.55)', 'rgba(60,240,255,.55)'] : ['rgba(255,90,60,.5)', 'rgba(46,196,255,.45)', 'rgba(255,212,58,.5)', 'rgba(255,255,255,.4)']); g.fillText(pick(r, tags), 0, 0); g.restore(); }
  // Pools und Flächen unter Elementen freihalten
  g.globalCompositeOperation = 'destination-out';
  for (const b of level.bowls) { g.beginPath(); g.arc(X(b.x), Z(b.z), (b.R + 0.3) * sx, 0, 7); g.fill(); }
  g.globalCompositeOperation = 'source-over';
  const t = new DynamicTexture('wear', cv, scene, true); t.hasAlpha = true; t.update(); t.anisotropicFilteringLevel = 8;
  const m = pbr(scene, 'wearM', { tex: t, rough: 0.9 }); m.useAlphaFromAlbedoTexture = true; m.transparencyMode = 2; m.zOffset = -2; m.backFaceCulling = true;
  const p = MeshBuilder.CreateGround('wear', { width: W, height: H }, scene); p.position.set((x0 + x1) / 2, 0.012, (z0 + z1) / 2); p.material = m; p.parent = parent; p.isPickable = false; p.receiveShadows = true;
  return p;
}

// Wachs- und Grindspuren: dunkle, glänzende Streifen oben auf jeder Kante, auf der man grinden kann
export function grindMarks(scene, level, parent) {
  const list = [];
  for (const sg of level.segs) {
    if (sg.kind !== 'ledge' || !sg.out || sg.len < 0.6) continue;
    const mid = sg.a.add(sg.b).scale(0.5), [ox, oz] = sg.out, ol = Math.hypot(ox, oz) || 1;
    const b = MeshBuilder.CreateBox('gm', { width: 0.16, height: 0.004, depth: sg.len * 0.96 }, scene);
    b.position.set(mid.x - ox / ol * 0.09, mid.y + 0.003, mid.z - oz / ol * 0.09);
    b.rotation.y = Math.atan2(sg.dir.x, sg.dir.z); b.rotation.x = -Math.asin(Math.max(-1, Math.min(1, sg.dir.y)));
    list.push(b);
  }
  if (!list.length) return null;
  const m = Mesh.MergeMeshes(list, true, true); m.name = 'grindMarks';
  const mat = pbr(scene, 'waxM', { color: '#2e2a26', rough: 0.22, alpha: 0.55 }); mat.zOffset = -2; m.material = mat; m.parent = parent; m.isPickable = false; m.freezeWorldMatrix();
  return m;
}
