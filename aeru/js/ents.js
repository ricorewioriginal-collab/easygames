/* AERU – Spielobjekte: Edelsteine, Funkel, Lichtfalter, Körbe/Krüge/Truhen, Gegner, Wollis, Eierdiebe, Drachenstatuen, Portale,
   Sprungpilze, Leuchtpfeile (Superansturm), Aufwinde, Flugziele. Jede Art hat ihre Schwäche: Panzer nur Ansturm, Riesen nur Feuer. */
import { zeitring } from './uhr.js'; import { stifthuelle } from './stift.js';
import * as T from 'three';
import { kiste, fass, truhe } from './kleinod.js'; import { Creature } from './mon.js';
import { mat, tex, uTime } from './kit.js'; import { feindWerte, schaden, staerke } from './feind.js';
const { sin, cos, abs, min, max, atan2, hypot, PI, sqrt, floor, round } = Math, clamp = (x, a = 0, b = 1) => min(b, max(a, x)), wrap = a => atan2(sin(a), cos(a)), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const GEM = { 1: ['#ff2a44', 'Rot'], 2: ['#2aff6a', 'Grün'], 5: ['#3a7aff', 'Blau'], 10: ['#ffc82a', 'Gold'], 25: ['#e04aff', 'Violett'] };
// Gegnerarten: m Modell, s Größe, weak both|charge|flame, ai walk|rush|turret|fly|big, hp, sp Tempo, r Wahrnehmung, tint
export const FOE = {
  schnapp: { m: 'schnapp', s: 0.8, weak: 'flame', ai: 'turret', sp: 0, r: 12, n: 'Schnappmaul' },
  dornigel: { m: 'dornigel', s: 0.8, weak: 'flame', ai: 'rush', sp: 7.5, r: 11, n: 'Dornigel' },
  obsidian: { m: 'ur_lava', s: 0.8, weak: 'charge', ai: 'big', sp: 2, r: 12, n: 'Obsidian', hp: 3 },
  lanzer: { m: 'lanzer', s: 0.85, weak: 'both', ai: 'walk', sp: 3, r: 11, n: 'Lanzenkobold' },
  hornisse: { m: 'hornisse', s: 0.75, weak: 'both', ai: 'fly', sp: 5, r: 13, n: 'Brummhornisse' },
  speier: { m: 'speier', s: 0.75, weak: 'charge', ai: 'fly', sp: 3.6, r: 12, n: 'Glutspeier' },
  panzerhorn: { m: 'panzerhorn', s: 0.8, weak: 'charge', ai: 'rush', sp: 8, r: 12, n: 'Panzerhorn', metal: 1 },
  eiskoloss: { m: 'eiskoloss', s: 0.85, weak: 'flame', ai: 'big', sp: 1.5, r: 10, n: 'Eiskoloss', hp: 1 },
  schlacke: { m: 'schlacke', s: 0.85, weak: 'charge', ai: 'big', sp: 1.5, r: 10, n: 'Schlackenriese', hp: 1 },
  glotzauge: { m: 'glotzauge', s: 0.85, weak: 'both', ai: 'fly', sp: 3.4, r: 12, n: 'Glotzauge', tief: 1 },
  kutte: { m: 'kutte', s: 0.9, weak: 'both', ai: 'fly', sp: 3, r: 12, n: 'Leere Kutte' },
  kobold: { m: 'imp', s: 0.62, weak: 'both', ai: 'walk', sp: 2.4, r: 9, n: 'Krawallkobold' },
  eber: { m: 'boar', s: 0.72, weak: 'both', ai: 'rush', sp: 9, r: 12, n: 'Rempeleber' },
  panzer: { m: 'beetle', s: 0.75, weak: 'charge', ai: 'walk', sp: 2, r: 8, tint: '#9ab0c8', n: 'Blechkäfer', metal: 1 },
  krabbe: { m: 'crab', s: 0.9, weak: 'charge', ai: 'walk', sp: 2.6, r: 8, tint: '#c8d0e0', n: 'Zangenritter', metal: 1 },
  ritter: { m: 'lizard', s: 0.7, weak: 'charge', ai: 'walk', sp: 2.6, r: 9, tint: '#a8b4c8', n: 'Schuppenwache', metal: 1 },
  mimik: { m: 'mimic', s: 0.9, weak: 'both', ai: 'rush', sp: 7, r: 12, n: 'Truhenschnapper', hp: 1 },
  oger: { m: 'ogre', s: 0.95, weak: 'flame', ai: 'big', sp: 1.6, r: 9, n: 'Rumpelriese', hp: 1 },
  golem: { m: 'golem', s: 0.9, weak: 'flame', ai: 'big', sp: 1.4, r: 9, n: 'Steinbrummer', hp: 1 },
  baum: { m: 'treant', s: 0.75, weak: 'flame', ai: 'big', sp: 1.3, r: 9, n: 'Knorzel', hp: 1 },
  pilz: { m: 'shroom', s: 0.85, weak: 'both', ai: 'turret', sp: 0, r: 13, n: 'Sporenspucker' },
  frosch: { m: 'frog', s: 0.7, weak: 'both', ai: 'walk', sp: 3.2, r: 8, n: 'Quaker' },
  fleder: { m: 'bat', s: 0.6, weak: 'both', ai: 'fly', sp: 4, r: 12, n: 'Flatterbeutel' },
  spinne: { m: 'spider', s: 0.7, weak: 'both', ai: 'walk', sp: 3.4, r: 9, n: 'Ranknetzer' },
  schleim: { m: 'slime', s: 0.7, weak: 'both', ai: 'walk', sp: 1.8, r: 8, n: 'Wabbel' },
  frost: { m: 'frostling', s: 0.65, weak: 'flame', ai: 'big', sp: 2, r: 10, n: 'Frostbold', hp: 1 },
  harpye: { m: 'harpy', s: 0.65, weak: 'both', ai: 'fly', sp: 5, r: 14, n: 'Sturmkreischer' },
  skorpion: { m: 'scorpion', s: 0.65, weak: 'charge', ai: 'walk', sp: 2.8, r: 9, tint: '#c8c0e0', n: 'Kristallstachel', metal: 1 },
  zahnfisch: { m: 'zahn', s: 0.85, weak: 'both', ai: 'fly', sp: 5, r: 13, n: 'Schnappzahn', tief: 1 },
  finsterling: { m: 'finster', s: 0.95, weak: 'both', ai: 'fly', sp: 4, r: 12, n: 'Finsterling', tief: 1 },
  kugelfisch: { m: 'kugel', s: 0.85, weak: 'flame', ai: 'fly', sp: 3, r: 10, n: 'Stachelkugel', tief: 1 },
  qualle: { m: 'qualle', s: 1, weak: 'flame', ai: 'fly', sp: 2, r: 8, n: 'Blitzqualle', tief: 1 },
  weckling: { m: 'weckling', s: 0.8, weak: 'both', ai: 'walk', sp: 3.4, r: 11, n: 'Weckling' },
  ritzel: { m: 'ritzel', s: 0.85, weak: 'charge', ai: 'walk', sp: 2.6, r: 9, n: 'Ritzelkäfer', metal: 1 },
  kesselchen: { m: 'kesselchen', s: 0.8, weak: 'flame', ai: 'fly', sp: 3.6, r: 12, n: 'Kesselchen' },
  stempler: { m: 'stempler', s: 0.95, weak: 'flame', ai: 'big', sp: 1.5, r: 9, n: 'Stempler', hp: 1 },
  radierling: { m: 'radierling', s: 0.9, weak: 'both', ai: 'walk', sp: 2.8, r: 9, n: 'Radierling', radiert: 1 },
  fussel: { m: 'fusselchen', s: 0.9, weak: 'flame', ai: 'fly', sp: 3.6, r: 12, n: 'Fussel' },
  tintenteufel: { m: 'tintenteufel', s: 0.85, weak: 'charge', ai: 'rush', sp: 8, r: 11, n: 'Tintenteufel', metal: 1 },
  lochmaul: { m: 'lochmaul', s: 0.95, weak: 'flame', ai: 'big', sp: 1.5, r: 9, n: 'Lochmaul', hp: 1, radiert: 1 },
  irrlicht: { m: 'wisp', s: 0.7, weak: 'charge', ai: 'fly', sp: 3, r: 12, n: 'Grauschimmer' },
};
const NAMEN = { wimbel: 'Kapitänin Wimbel', layla: 'Layla', gero: 'Gero', minka: 'Minka', korallina: 'Korallina', abyssa: 'Abyssa' };
const V = new T.Vector3(), V2 = new T.Vector3(), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), S1 = new T.Vector3(1, 1, 1);

/* ---------- Geometrien */
function gemGeo() { const p = [[0, -0.42], [0.3, 0.02], [0.33, 0.1], [0.2, 0.26], [0, 0.27]].map(q => new T.Vector2(q[0], q[1])); const g = new T.LatheGeometry(p, 8).toNonIndexed(); g.computeVertexNormals(); return g; }
function basketGeo() { const g = new T.CylinderGeometry(0.42, 0.32, 0.6, 14, 3, true); g.translate(0, 0.3, 0); return g; }
function vaseGeo() { const p = [[0, 0], [0.28, 0.02], [0.4, 0.3], [0.34, 0.62], [0.16, 0.78], [0.2, 0.9], [0.16, 0.92]].map(q => new T.Vector2(q[0], q[1])); return new T.LatheGeometry(p, 16); }
export function crystalMat(col = '#bfe8ff') { const m = new T.MeshStandardMaterial({ color: col, roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.55, emissive: col, emissiveIntensity: 0.25, envMapIntensity: 2.2, flatShading: true, depthWrite: false }); return m; }

// Schweigeblase: schillernde Kugel um einen Zeugen des Meeres
let sbM = null; function schweigeblase() { sbM ||= new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: uTime }, vertexShader: 'varying vec3 n,e,o; void main(){ o=position; vec4 q=modelViewMatrix*vec4(position,1.0); n=normalize(normalMatrix*normal); e=normalize(-q.xyz); gl_Position=projectionMatrix*q; }', fragmentShader: 'uniform float t; varying vec3 n,e,o; void main(){ float f=pow(1.0-abs(dot(n,e)),1.8); float s=sin(o.y*5.0+t+sin(o.x*4.0+t*0.7)*1.5); vec3 c=0.6+0.4*cos(vec3(0.0,2.1,4.2)+s*1.6+f*4.0); float g=smoothstep(0.94,0.99,dot(n,normalize(vec3(-0.5,0.62,0.6)))); gl_FragColor=vec4(mix(c,vec3(1.0),g),0.16+f*0.75+g*0.7); }' }); const m = new T.Mesh(new T.SphereGeometry(1.5, 32, 22), sbM); m.renderOrder = 6; return m; }
export class Ents {
  constructor(G, W, L, P, fx) {
    this.G = G; this.W = W; this.L = L; this.P = P; this.fx = fx; this.g = new T.Group(); this.t = 0;
    this.gems = []; this.breaks = []; this.foes = []; this.fodder = []; this.flies = []; this.thieves = []; this.dragons = []; this.portals = []; this.strips = []; this.winds = []; this.shots = []; this.eggs = []; this.targets = []; this.npcs = []; this.doors = [];
    this.gemG = gemGeo(); this.gemM = {}; for (const [v, [c]] of Object.entries(GEM)) { const m = new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.45, roughness: 0.12, metalness: 0.35, envMapIntensity: 1.6, flatShading: true }); this.gemM[v] = m; }
  }
  pos(p, dy = 0) { // [x, z] oder ['knoten', dx, dz]; Höhe vom Boden
    if (typeof p === 'string') p = [p]; let x, z; if (typeof p[0] === 'string') { const n = this.W.nodes[p[0]]; if (!n) throw new Error('Knoten fehlt: ' + p[0]); x = n.x + (p[1] || 0); z = n.z + (p[2] || 0); } else { x = p[0]; z = p[1]; } const y = p.y ?? this.W.ground(x, z, 1e9); if (p.y == null) { const q = this.neben(x, z, y); if (q) return q.setY(q.y + dy); } return new T.Vector3(x, y + dy, z);
  }
  neben(x, z, y) { // liegt der Punkt auf einem hohen Haus oder Turm? → nächster freier Fleck am Boden daneben
    const W = this.W, t = W.terrain(x, z); if (y - t < 2.2 || !W.nah(x, z).some(c => !c.fest && !c.bounce && (c.da || c.top - t > 4) && (c.bot ?? c.top - (c.th || 0.6)) < t + 1 && W.inside(c, x, z, 0))) return null;
    for (let d = 0.8; d < 14; d += 0.7) for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2 + atan2(x, z), nx = x + sin(a) * d, nz = z + cos(a) * d, h = W.terrain(nx, nz); if (abs(h - t) < 1.6 && W.ground(nx, nz, 1e9) - h < 0.8 && !W.blocked(nx, nz, h, 1, 0.3)) return new T.Vector3(nx, h, nz); } return null;
  }
  platzFrei(p, rad = 1) { const W = this.W; if (!W.blocked(p.x, p.z, p.y, rad, 0.9)) return p; for (let d = 1; d < 9; d += 0.6) for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, x = p.x + sin(a) * d, z = p.z + cos(a) * d, h = W.terrain(x, z); if (abs(h - p.y) < 2 && !W.blocked(x, z, h, rad, 0.9)) return p.set(x, h, z); } return p; }
  /* ---------- Edelsteine */
  gem(x, y, z, v = 1, o = {}) { const id = o.id ?? this.gems.length; const g = { id, x, y, z, v, taken: false, fly: 0, vy: 0, by: y, ph: Math.random() * 6, loose: o.loose, home: o.home }; this.gems.push(g); return g; }
  gemsDone() { // Instanzen bauen (je Farbe eine)
    this.gemI = {}; for (const v of Object.keys(GEM)) { const list = this.gems.filter(g => g.v == v); const I = new T.InstancedMesh(this.gemG, this.gemM[v], max(1, list.length + 40)); I.count = 0; I.frustumCulled = false; I.castShadow = true; this.gemI[v] = { I, list }; this.g.add(I); }
  }
  spill(x, y, z, val, prefix) { // Wert in Edelsteine zerlegen und verstreuen
    const out = []; for (const v of [25, 10, 5, 2, 1]) while (val >= v) { val -= v; out.push(v); } out.forEach((v, i) => { if (this.G.known(prefix + ':' + i)) return; const a = i / out.length * PI * 2 + Math.random(), s = 1.6 + Math.random() * 1.6, g = this.gem(x, y + 0.4, z, v, { loose: 1, id: prefix + ':' + i }); g.vx = cos(a) * s; g.vz = sin(a) * s; g.vy = 6 + Math.random() * 2; g.fly = 0; g.drop = 1; this.gemI[v].list.push(g); });
  }
  /* ---------- Funkel (Begleiter) und Lichtfalter */
  funkel(scene) { const c = this.fk = new Creature('funkel'); c.g.scale.setScalar(1.25); scene.add(c.g); const glow = this.fkGlow = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: '#ffd84a', blending: T.AdditiveBlending, depthWrite: false, transparent: true })); glow.scale.setScalar(0.62); c.g.add(glow); this.fkL = new T.PointLight('#ffd84a', 3, 6, 1.8); c.g.add(this.fkL); this.fp = new T.Vector3(); this.hint = 0; }
  /* ---------- Aufbau aus den Leveldaten */
  build(scene) {
    const L = this.L, W = this.W, P = this.P;
    // Edelsteine: einzeln, Spur, Ring, Bogen
    let n = 0; const id = () => n++;
    for (const q of L.gems || []) { const k = q[0];
      if (k === 'at') { const p = this.pos(q[1]), v = q[2] || 1, t = q[3] != null && p.y - W.terrain(p.x, p.z) > 0.9 ? q[3] : -1e9; this.gem(p.x, max(t, p.y) + 0.75, p.z, v, { id: id() }); }
      else if (k === 'line') { const a = this.pos(q[1]), b = this.pos(q[2]), c = q[3] || 6, v = q[4] || 1; for (let i = 0; i < c; i++) { const u = (i + 0.5) / c, x = a.x + (b.x - a.x) * u, z = a.z + (b.z - a.z) * u; let y = q[5] === 'air' ? a.y + (b.y - a.y) * u + 1.2 : W.ground(x, z, max(W.terrain(x, z), q[5] === 'weg' ? a.y + (b.y - a.y) * u + 2.4 : 0) + 0.6); const f = q[5] !== 'air' && this.neben(x, z, W.ground(x, z, 1e9)); if (f) this.gem(f.x, f.y + 0.75, f.z, v, { id: id() }); else this.gem(x, y + 0.75, z, v, { id: id() }); } }
      else if (k === 'ring') { const c = this.pos(q[1]), r = q[2] || 3, cnt = q[3] || 6, v = q[4] || 1; for (let i = 0; i < cnt; i++) { const a = i / cnt * PI * 2, x = c.x + cos(a) * r, z = c.z + sin(a) * r, f = q[5] == null && this.neben(x, z, W.ground(x, z, 1e9)); if (f) this.gem(f.x, f.y + 0.75, f.z, v, { id: id() }); else this.gem(x, (q[5] ?? W.ground(x, z, c.y + 1)) + 0.75, z, v, { id: id() }); } }
      else if (k === 'arc') { const a = this.pos(q[1]), b = this.pos(q[2]), c = q[3] || 6, v = q[4] || 1, h = q[5] || 4, D = hypot(b.x - a.x, b.z - a.z), rk = (W.nodes[(a.y > b.y ? q[1] : q[2])]?.r || 0) * 0.8; for (let i = 0; i < c; i++) { const u = (i + 0.5) / c; if (D > 14) { /* lange Bögen folgen dem Gleitflug vom höheren Ort hinab */ const x = a.x + (b.x - a.x) * u, z = a.z + (b.z - a.z) * u, d = max(0, (a.y > b.y ? u : 1 - u) * D - rk); this.gem(x, max(max(a.y, b.y) + 2 - d * 0.262, min(a.y, b.y) + 1.4, W.ground(x, z, 1e9) + 0.75), z, v, { id: id() }); continue; } this.gem(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u + sin(u * PI) * h + 0.8, a.z + (b.z - a.z) * u, v, { id: id() }); } }
      // freie Bahn im Wasser oder in der Luft: Punkte [knoten, dx, dz, Höhe] oder [x, z, Höhe]; rad = stehender Ring
      else if (k === 'bahn') { const K = q[1].map(w => { const h = w[w.length - 1], p = this.pos(w.slice(0, -1)); return p.setY(W.terrain(p.x, p.z) + h); }), c = q[2] || 1, v = q[3] || 1, f = K.length > 1 && new T.CatmullRomCurve3(K, false, 'centripetal'); for (let i = 0; i < c; i++) { const p = f ? f.getPointAt(c > 1 ? i / (c - 1) : 0.5) : K[0]; this.gem(p.x, max(p.y, W.terrain(p.x, p.z) + 0.8), p.z, v, { id: id() }); } }
      else if (k === 'rad') { const p = this.pos(q[1]), y = W.terrain(p.x, p.z) + q[2], a = q[6] || 0; for (let i = 0; i < q[4]; i++) { const w = i / q[4] * PI * 2; this.gem(p.x + cos(a) * cos(w) * q[3], y + sin(w) * q[3], p.z - sin(a) * cos(w) * q[3], q[5] || 1, { id: id() }); } } }
    // Gegner tragen ihren Stein (erster Sieg)
    // Körbe (Feuer/Ansturm), Krüge (Ansturm), Truhen (3 Ansturm), Eisentruhen (Kopfstoß)
    for (const [i, q] of (L.breaks || []).entries()) { const k = q[0], p = L.tauch ? this.platzFrei(this.pos(q[1]), 0.7) : this.pos(q[1]), val = q[2] || (k === 'korb' ? 6 : k === 'krug' ? 8 : k === 'truhe' ? 25 : 50); let o;
      if (k === 'korb') { o = new T.Mesh(basketGeo(), new T.MeshStandardMaterial({ map: tex('wood_d'), color: '#d8a868', roughness: 0.9, side: T.DoubleSide })); const lid = new T.Mesh(new T.CircleGeometry(0.42, 14).rotateX(-PI / 2), o.material); lid.position.y = 0.6; o.add(lid); }
      else if (k === 'krug') { o = new T.Mesh(vaseGeo(), new T.MeshStandardMaterial({ map: tex('plaster_d'), color: '#d89060', roughness: 0.55 })); }
      else if (k === 'kiste' || k === 'fass') o = k === 'kiste' ? kiste() : fass();
      else { const q = truhe(k); o = new T.Group(); o.add(q.g); o.userData.lid = q.d; }
      o.position.copy(p); o.rotation.y = (i * 1.7) % 6; o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); this.g.add(o); this.breaks.push({ id: 'b' + i, k, o, p, val, hp: k === 'truhe' ? 3 : 1, dead: false, wob: 0 }); }
    // Gegner
    for (const [i, q] of (L.foes || []).entries()) this.gegner(i, q, scene);
    // Wollis
    for (const [i, q] of (L.fodder || []).entries()) { const p = this.pos(q); const c = new Creature('wolli', { scale: 1.2 }); c.g.position.copy(p); scene.add(c.g); this.fodder.push({ c, p: c.g.position, home: p.clone(), yaw: Math.random() * 6, t: Math.random() * 4, dead: false, run: 0 }); }
    // Eierdiebe (laufen eine Runde, sobald Aeru nahe kommt)
    for (const [i, q] of (L.thieves || []).entries()) { const pts = q.path.map(p => this.pos(p)), c = new Creature('dieb', { scale: 1.15 }); c.g.position.copy(pts[0]); scene.add(c.g); const egg = L.menschen ? schildMesh(q.egg) : eggMesh(q.egg || '#7ad0ff'); egg.position.set(0, 0.62, -0.32); egg.scale.setScalar(0.6); c.g.add(egg); this.thieves.push({ id: 'e' + i, c, pts, k: 0, p: c.g.position, yaw: 0, run: 0, sp: q.sp || 9.2, egg, col: q.egg || '#7ad0ff', name: q.name || 'Ei', done: false, laugh: 0 }); }
    // Drachenstatuen
    const B = this.G.bau; for (const [i, q] of (L.dragons || []).entries()) { const p = L.zeugen || L.zappel || L.halb ? this.platzFrei(this.pos(q.at)) : this.pos(q.at), me = L.menschen, ze = L.zeugen, y = me || ze || L.zappel || L.halb ? p.y : B.plinth(p.x, p.z, 1.5), c = new Creature(q.m || 'alt_sonne', { scale: me ? 1.2 : 1, tint: me ? '#8c8ca4' : L.halb ? '#d8d8e6' : undefined }); c.g.position.set(p.x, y, p.z); c.g.rotation.y = q.ry ?? atan2(-p.x, -p.z); scene.add(c.g); c.update(0.5); const shell = me ? vergessen() : L.halb ? stifthuelle() : L.zappel ? zeitring() : ze ? schweigeblase() : new T.Mesh(new T.IcosahedronGeometry(1, 1), crystalMat(q.cc || '#bfe4ff')); if (me) this.W.addCyl(p.x, p.z, 0.5, p.y + 1.7); else if (L.zappel || L.halb) c.g.rotation.y = q.ry ?? atan2(-p.x, -p.z); else if (ze) shell.position.y = 1.15; else { shell.scale.set(1.25, 1.7, 1.25); shell.position.y = 1.35; } c.g.add(shell); this.dragons.push({ id: 'd' + i, q, c, p: c.g.position, shell, mensch: me, free: false, name: q.n, line: q.say }); }
    // Portale (Heimatwelt) und Ausgang
    for (const q of L.portals || []) this.portal(q, scene);
    // Sonderflächen
    for (const q of L.strips || []) { const a = this.pos(q[0]), b = this.pos(q[1]); this.strip(a, b, scene); }
    for (const q of L.winds || []) { const p = this.pos(q[0]); this.wind(p, q[1] || 12, q[2] || 5, scene); }
    for (const q of L.pads || []) { const p = this.pos(q[0]); B.shroom(p.x, p.z, q[1] || 1, q[2] || '#e0582a'); }
    for (const q of L.npcs || []) { const p = this.pos(q.at), c = new Creature(q.m, { scale: q.s || 1 }); c.g.position.copy(p); c.g.rotation.y = q.ry ?? 0; scene.add(c.g); this.npcs.push({ q, c, p: c.g.position, talked: 0 }); }
    for (const q of L.doors || []) { const p = this.pos(q[0]), ang = q[1] || 0, o = new T.Mesh(new T.BoxGeometry(q[2] || 4, 4, 0.5), new T.MeshStandardMaterial({ color: '#7a828c', metalness: 0.9, roughness: 0.4 })); o.position.set(p.x, p.y + 2, p.z); o.rotation.y = ang; o.castShadow = true; scene.add(o); const c = this.W.addBox(p.x, p.z, (q[2] || 4) / 2, 0.35, p.y + 4, ang, { th: 4.2 }); this.doors.push({ o, c, p, dead: false, id: 'tor' + this.doors.length }); }
    this.gemsDone(); scene.add(this.g);
  }
  // Kampfwerte beim ersten Näherkommen, passend zur Stufe der Gruppe; wer weglief, trifft später auf ausgeruhte Gegner
  werte(e) { if (e.max) return e; Object.assign(e, feindWerte(this.G, e.k, e.d, e.plus, e.na)); if (e.zart) e.max = round(e.max * 0.62); e.brr = e.wall; e.hp = e.max; return e; }
  gegner(i, q, scene, id) { const d = FOE[q[0]]; if (!d) return; const p = q[1].isVector3 ? q[1].clone() : this.pos(q[1]); if (d.tief) p.y += (i * 1.7) % 4; const c = new Creature(d.m, { tint: d.tint, scale: d.s }); c.g.position.copy(p); c.g.rotation.y = Math.random() * 6; scene.add(c.g); this.foes.push({ i, id: id || 'f' + i, k: q[0], plus: 0, d, c, home: p.clone(), p: c.g.position, yaw: c.g.rotation.y, st: 'idle', t: Math.random() * 3, cd: 1 + Math.random(), r: q[2] ?? 4, hp: 1, dead: false, val: q[3] ?? (d.weak === 'both' ? 1 : 2), fy: d.ai === 'fly' && !d.tief ? 2.6 : 0, fixed: q[4] }); }
  portal(q, scene) {
    const p = this.pos(q.at), ry = q.ry ?? 0, G = new T.Group(); G.position.copy(p); G.rotation.y = ry;
    const ring = new T.Mesh(new T.TorusGeometry(2.4, 0.42, 10, 32), new T.MeshStandardMaterial({ map: tex('stone_d'), normalMap: tex('stone_n', false), color: '#e8dcc8', roughness: 0.8 })); ring.position.y = 2.6; ring.castShadow = true; G.add(ring);
    for (const s of [-1, 1]) { const pil = new T.Mesh(new T.BoxGeometry(1, 2.8, 1), ring.material); pil.position.set(s * 2.5, 1.2, 0); pil.castShadow = true; G.add(pil); const cap = new T.Mesh(new T.ConeGeometry(0.7, 1.2, 4), new T.MeshStandardMaterial({ color: q.col || '#ffd060', metalness: 0.6, roughness: 0.3, emissive: q.col || '#ffd060', emissiveIntensity: 0.2 })); cap.position.set(s * 2.5, 3.2, 0); cap.rotation.y = PI / 4; G.add(cap); this.W.addBox(p.x + cos(ry) * s * 2.5, p.z - sin(ry) * s * 2.5, 0.55, 0.55, p.y + 2.6, ry, { th: 3 }); }
    const disc = new T.Mesh(new T.CircleGeometry(2.05, 40), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { t: uTime, a: { value: new T.Color(q.col || '#ffd060') }, b: { value: new T.Color(q.col2 || '#ff7a40') }, on: { value: q.locked ? 0.15 : 1 } }, vertexShader: 'varying vec2 u; void main(){ u=uv*2.0-1.0; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }', fragmentShader: 'uniform float t,on; uniform vec3 a,b; varying vec2 u; void main(){ float r=length(u), an=atan(u.y,u.x); float s=sin(an*3.0+r*9.0-t*3.0)*0.5+0.5; float s2=sin(an*5.0-r*14.0+t*2.0)*0.5+0.5; vec3 c=mix(a,b,s)*(0.7+s2*0.6); c+=vec3(1.0)*smoothstep(0.35,0.0,r)*0.8; float al=smoothstep(1.0,0.85,r)*(0.55+0.35*s)*on+0.08; gl_FragColor=vec4(c*(0.4+on*1.4),al);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
    disc.position.y = 2.6; G.add(disc); scene.add(G);
    const label = { name: q.name, sub: q.sub };
    this.portals.push({ q, G, p, disc, label, locked: !!q.locked, ry });
  }
  strip(a, b, scene) { const len = a.distanceTo(b), ang = atan2(b.x - a.x, b.z - a.z), n = Math.round(len / 2.2), I = new T.InstancedMesh(arrowGeo(), new T.MeshBasicMaterial({ color: '#ffb03a', transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false }), n); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = a.x + (b.x - a.x) * u, z = a.z + (b.z - a.z) * u, y = this.W.ground(x, z, 1e9) + 0.08; M.compose(V.set(x, y, z), Q.setFromEuler(E.set(0, ang, 0)), S1); I.setMatrixAt(i, M); } I.renderOrder = 3; scene.add(I); this.strips.push({ a, b, I, ang, len }); }
  wind(p, h, r, scene) { const m = new T.Mesh(new T.CylinderGeometry(r, r * 0.7, h, 24, 1, true), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { t: uTime }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }', fragmentShader: 'uniform float t; varying vec2 u; void main(){ float s=sin(u.x*31.4+u.y*6.0-t*5.0)*0.5+0.5; float a=s*smoothstep(0.0,0.2,u.y)*smoothstep(1.0,0.6,u.y)*0.22; gl_FragColor=vec4(vec3(0.75,0.95,1.0),a); }' })); m.position.set(p.x, p.y + h / 2, p.z); scene.add(m); this.winds.push({ p, h, r }); }
  /* ---------- Laufzeit */
  update(dt, h, cam, zl = 1) {
    this.t += dt; const t = this.t, G = this.G, hp = h.pos, f = this.fx;
    // Edelsteine
    const fkR = (G.health > 0 ? 3.4 : 1.6) + (G.tasche?.w('magnet') || 0) + (G.tasche?.mag > 0 ? 9 : 0);
    for (const v in this.gemI) { const { I, list } = this.gemI[v]; let k = 0;
      for (const g of list) { if (g.taken) continue; if (abs(g.x - hp.x) + abs(g.z - hp.z) > 150) continue;
        if (g.drop) { g.vy -= 22 * dt; g.x += g.vx * dt; g.z += g.vz * dt; g.y += g.vy * dt; const gy = this.W.ground(g.x, g.z, g.y + 1) + 0.6; if (g.y < gy) { g.y = gy; g.vy *= -0.35; g.vx *= 0.6; g.vz *= 0.6; if (abs(g.vy) < 1) { g.drop = 0; g.by = gy + 0.15; } } }
        const dx = hp.x - g.x, dy = hp.y + 0.5 - g.y, dz = hp.z - g.z, d = sqrt(dx * dx + dy * dy + dz * dz);
        if (!g.drop && (d < fkR || g.fly)) { g.fly = min(1, (g.fly || 0) + dt * 3.5); const s = 6 + g.fly * 14; g.x += dx / (d || 1) * s * dt; g.y += dy / (d || 1) * s * dt; g.z += dz / (d || 1) * s * dt; }
        if (d < 0.9) { g.taken = true; G.gem(g); f.spark(g.x, g.y, g.z, GEM[g.v][0], 6, 3.5); continue; }
        const by = g.drop ? g.y : (g.fly ? g.y : g.by + sin(t * 2.2 + g.ph) * 0.12); if (!g.fly && !g.drop) g.y = by;
        M.compose(V.set(g.x, by, g.z), Q.setFromEuler(E.set(0, t * 2 + g.ph, 0)), V2.setScalar(0.85 + (g.v >= 10 ? 0.25 : g.v >= 5 ? 0.12 : 0))); I.setMatrixAt(k++, M); }
      I.count = k; I.instanceMatrix.needsUpdate = true; }
    // Funkel folgt, frisst Falter, zeigt zum nächsten Stein
    if (this.fk) { const c = this.fk, hl = G.health; c.g.visible = hl > 0; const col = ['#000', '#7aff6a', '#5ab8ff', '#ffd84a'][clamp(hl, 0, 3)]; this.fkGlow.material.color.set(col); this.fkL.color.set(col);
      let tx = hp.x - sin(h.yaw + 0.9) * 0.9, ty = hp.y + 1.35 + sin(t * 3) * 0.15, tz = hp.z - cos(h.yaw + 0.9) * 0.9; const fly = this.flies.find(b => !b.got && b.y > 0 && hypot(b.x - hp.x, b.z - hp.z) < 9);
      if (fly) { tx = fly.x; ty = fly.y; tz = fly.z; if (this.fp.distanceTo(V.set(fly.x, fly.y, fly.z)) < 0.5) { fly.got = 1; G.heal(); f.spark(fly.x, fly.y, fly.z, '#fff6a0', 10, 3); } }
      else if (this.hint > 0) { this.hint -= dt; const g = this.nearestGem(hp); if (g) { const u = clamp(1 - this.hint / 2.4) * 1.4, k = min(1, u); tx = hp.x + (g.x - hp.x) * min(1, k * 0.5); ty = hp.y + 1.4 + (g.y - hp.y) * k * 0.5; tz = hp.z + (g.z - hp.z) * min(1, k * 0.5); f.p(0, this.fp.x, this.fp.y, this.fp.z, 0, 0, 0, 0.6, 0.12, col, 0.8); } }
      const fk = h.flying ? 14 : 5; this.fp.x = damp(this.fp.x, tx, fk, dt); this.fp.y = damp(this.fp.y, ty, fk, dt); this.fp.z = damp(this.fp.z, tz, fk, dt); c.g.position.copy(this.fp); c.g.rotation.y = h.yaw + sin(t * 1.3) * 0.6; c.update(dt); this.fkL.intensity = 2.5 + sin(t * 9) * 0.4; }
    // Lichtfalter
    for (const b of this.flies) { if (b.got) { if (b.o.visible) { b.o.visible = false; } continue; } b.t += dt; b.y += dt * (b.t < 1 ? 1.4 : 0.3); b.x += sin(b.t * 2.1 + b.ph) * dt * 1.2; b.z += cos(b.t * 1.7 + b.ph) * dt * 1.2; b.o.position.set(b.x, b.y, b.z); b.o.children[0].rotation.y = sin(t * 18) * 0.9; b.o.children[1].rotation.y = -sin(t * 18) * 0.9; if (G.health >= 3 && hypot(b.x - hp.x, b.z - hp.z) < 1.4 && abs(b.y - hp.y - 0.8) < 1.6) { b.got = 1; G.gemValue(1, b); } if (b.t > 40) b.got = 1; }
    // Körbe wackeln
    // Truhen gehen auch mit der Aktionstaste auf; der Deckel klappt hoch und die Truhe bleibt stehen
    for (const b of this.breaks) { if (b.k !== 'truhe' && b.k !== 'eisen') continue; if (b.dead) { if (b.auf > 0 && b.auf < 1) { b.auf = min(1, b.auf + dt * 2.2); const l = b.o.userData.lid; l.rotation.x = -1.6 * b.auf; } continue; } if (!G.selbst && !h.charging && !h.flying && hypot(b.p.x - hp.x, b.p.z - hp.z) < 1.9 && abs(b.p.y - hp.y) < 1.3) G.sprich(b, b.p, b.k === 'eisen' ? 'Eisentruhe' : 'Holztruhe', 'Öffnen', () => this.smash(b, 1)); }
    for (const b of this.breaks) if (!b.dead && b.wob > 0) { b.wob -= dt; b.o.rotation.z = sin(b.wob * 40) * b.wob * 0.3; }
    // Gegner
    const fern = (p, c, r = 72) => { const w = abs(p.x - hp.x) + abs(p.z - hp.z) > r * 1.3 * max(0.62, this.G.Q?.weit || 1); if (w !== c.fern) { c.fern = w; c.g.visible = !w; } return w; }; for (const e of this.foes) if (e.st === 'gone' || !fern(e.p, e.c)) this.foe(e, dt * zl, h);
    for (const w of this.fodder) if (!w.dead && !fern(w.p, w.c, 60)) this.wolli(w, dt, h);
    for (const s of this.thieves) this.thief(s, dt * (G.uhr?.stop ? 0.0001 : 1), h);
    for (const s of this.shots) { if (!s.on) continue; const d = dt * zl; s.t += d; s.p.addScaledVector(s.v, d); s.v.y -= s.g * d; s.o.position.copy(s.p); if (s.p.distanceTo(V.set(hp.x, hp.y + 0.5, hp.z)) < 0.75) { s.on = false; s.o.visible = false; G.hit(s.p); } if (s.t > 4 || s.p.y < this.W.terrain(s.p.x, s.p.z)) { s.on = false; s.o.visible = false; f.dust(s.p.x, s.p.y, s.p.z, 3, 0.5, s.col); } }
    // Drachen: Berührung befreit
    for (const d of this.dragons) { if (fern(d.p, d.c, 100)) continue; if (d.free) d.c.update(dt); if (!d.free && hypot(hp.x - d.p.x, hp.z - d.p.z) < 2.3 && abs(hp.y - d.p.y) < 2.5 && (!this.L.zappel || G.uhr.stop) && (!this.L.halb || G.stift.an)) G.freeDragon(d); if (!d.free) { if (this.L.zappel || this.L.halb) { /* uhr.js, stift.js */ } else if (d.mensch) { d.shell.children.forEach((s, i) => { if (!i) s.position.y = 2.95 + sin(t * 2.2 + d.p.x) * 0.12; else { const a = t * 0.5 + i * 1.57; s.position.set(sin(a) * 0.75, 0.5 + (i % 2) * 0.9 + sin(t + i) * 0.15, cos(a) * 0.75); } }); d.c.update(dt * 0.25); } else if (this.L.zeugen) { d.shell.scale.set(1 + sin(t * 1.7 + d.p.x) * 0.04, 1 + cos(t * 1.9 + d.p.x) * 0.04, 1 + sin(t * 2.1) * 0.04); d.c.update(dt * 0.3); } else d.shell.material.emissiveIntensity = 0.25 + sin(t * 2 + d.p.x) * 0.1; } }
    for (const n of this.npcs) { n.c.update(dt); const d = hypot(hp.x - n.p.x, hp.z - n.p.z); if (d < 2.6 && abs(hp.y - n.p.y) < 2) G.sprich(n, n.p, NAMEN[n.q.id.replace(/\d+$/, '')] || '', 'Ansprechen', () => G.npc(n)); else if (d > 4) n.nah = 0; n.c.g.rotation.y = damp(n.c.g.rotation.y, d < 8 ? atan2(hp.x - n.p.x, hp.z - n.p.z) : n.q.ry ?? 0, 3, dt); }
    // Portale
    for (const p of this.portals) { const d = hypot(hp.x - p.p.x, hp.z - p.p.z); if (d < 2.2 && abs(hp.y - p.p.y) < 2.5) { if (!p.in) { p.in = 1; G.portal(p); } } else if (d > 3.5) p.in = 0; p.near = d < 14; }
    // Leuchtpfeile → Superansturm
    for (const s of this.strips) { const [d, u] = segD(hp.x, hp.z, s.a.x, s.a.z, s.b.x, s.b.z); if (d < 1.6 && h.charging && h.on) { if (h.superT <= 0) G.sfx('super'); h.superT = 2.6; } s.I.material.opacity = 0.55 + sin(t * 8) * 0.35; }
    for (const w of this.winds) if (hypot(hp.x - w.p.x, hp.z - w.p.z) < w.r && hp.y < w.p.y + w.h + 4 && hp.y > w.p.y - 1) { if (h.st === 'glide') h.wind = 7; else if (h.st === 'air') h.vel.y = max(h.vel.y, 5); if (Math.random() < 0.4) f.p(0, hp.x + (Math.random() - 0.5) * 2, hp.y, hp.z + (Math.random() - 0.5) * 2, 0, 9, 0, 0.5, 0.1, '#e8fbff', 0.7); }
  }
  nearestGem(p) { const z = this.G.karte?.zielPos() || this.G.abent?.ziel(p) || this.G.auf?.ziel(p) || (this.G.chronik?.R?.ph === 'tu' ? this.G.chronik.ziel() : null) || this.G.hort?.ziel(); if (z) return z; let b = null, bd = 1e9; for (const g of this.gems) { if (g.taken) continue; const d = hypot(g.x - p.x, g.z - p.z) + abs(g.y - p.y) * 0.5; if (d < bd) { bd = d; b = g; } } return b; }
  /* ---------- Gegnerverhalten */
  foe(e, dt, h) {
    const c = e.c, d = e.d, G = this.G; if (e.dead) { if (e.st !== 'gone') { e.t += dt; c.update(dt); if (e.t > 1.1) { c.g.visible = false; e.st = 'gone'; } } return; }
    if (e.eis > 0) { e.eis -= dt; c.mat.userData.u.uTint.value.set(e.eis > 0 ? '#9ad8ff' : d.tint || '#ffffff'); return; } e.t += dt; e.cd -= dt; if (e.bruch > 0) { e.bruch -= dt; if (e.bruch <= 0) e.brr = e.wall; }
    if (e.taumel > 0 || e.bruch > 0) { e.taumel -= dt; e.atk = 0; if (e.stoss > 0.2) { e.stoss *= Math.exp(-7 * dt); const nx = e.p.x + e.sx * e.stoss * dt, nz = e.p.z + e.sz * e.stoss * dt, y = e.d.ai === 'fly' ? e.p.y : this.W.ground(nx, nz, e.p.y + 1); if (abs(y - e.p.y) < 0.9 && !this.W.blocked(nx, nz, e.p.y, 0.5, 0.7)) e.p.set(nx, y, nz); else e.stoss = 0; } c.want = 0; c.update(dt); return; }
    if (e.hp < e.max && e.zuletzt < this.t - 9) { e.hp = e.max; e.brr = e.wall; } const dx = h.pos.x - e.p.x, dz = h.pos.z - e.p.z, dist = hypot(dx, dz), dy = h.pos.y - e.p.y, see = dist < d.r && abs(dy) < 4.5 && G.alive, face = atan2(dx, dz);
    let want = 0, sp = d.sp;
    if (d.ai === 'turret') { e.yaw = damp(e.yaw, see ? face : e.yaw, 4, dt); if (see && e.cd <= 0) { e.cd = 2.4; c.play('attack'); setTimeout(() => { if (!e.dead) this.shoot(V.set(e.p.x, e.p.y + 0.9 * d.s, e.p.z), h.pos, '#c8ff6a'); }, 380); } }
    else if (d.ai === 'fly') { const a = e.t * 0.6 + e.i; let tx = e.home.x + cos(a) * e.r, tz = e.home.z + sin(a) * e.r, ty = e.home.y + 2.6 + sin(e.t * 1.3) * 0.5; if (see && e.st !== 'back') { e.st = 'swoop'; tx = h.pos.x; tz = h.pos.z; ty = h.pos.y + 0.8; if (dist < 1.2 && abs(dy) < 1.4) { G.hit(e.p); e.st = 'back'; e.cd = 2.5; } } if (e.st === 'back' && e.cd <= 0) e.st = 'idle'; if (e.st === 'back') ty += 3; e.p.x = damp(e.p.x, tx, 1.2, dt); e.p.z = damp(e.p.z, tz, 1.2, dt); e.p.y = damp(e.p.y, ty, 1.5, dt); e.yaw = atan2(tx - e.p.x, tz - e.p.z); want = 1; }
    else if (d.ai === 'rush') { // sieht → scharrt → stürmt geradeaus
      if (e.st === 'idle' || e.st === 'walk') { this.wander(e, dt); want = e.mv; if (see && e.cd <= 0) { e.st = 'aim'; e.at = 0; G.sfx('schnauben'); } }
      else if (e.st === 'aim') { e.at += dt; e.yaw = damp(e.yaw, face, 8, dt); c.g.position.y = e.home.y + abs(sin(e.at * 30)) * 0.04; if (e.at > 0.7) { e.st = 'rush'; e.at = 0; } }
      else if (e.st === 'rush') { e.at += dt; want = 1.4; sp = d.sp; const nx = e.p.x + sin(e.yaw) * sp * dt, nz = e.p.z + cos(e.yaw) * sp * dt; if (this.W.blocked(nx, nz, e.p.y, 0.6, 0.8) || e.at > 1.6 || hypot(nx - e.home.x, nz - e.home.z) > e.r + 10) { e.st = 'walk'; e.cd = 1.4; } else { e.p.x = nx; e.p.z = nz; e.p.y = this.W.ground(nx, nz, e.p.y + 1); if (Math.random() < 0.5) this.fx.dust(e.p.x, e.p.y, e.p.z, 1, 0.6); } if (dist < 1.3 && abs(dy) < 1.2) { G.hit(e.p); e.st = 'walk'; e.cd = 1.6; } }
    } else { // walk / big: wandern, bei Sicht nähern und zuschlagen
      if (see && dist < (d.ai === 'big' ? 2.6 : 1.9) && e.cd <= 0) { e.cd = d.ai === 'big' ? 2.2 : 1.5; c.play('attack'); e.atk = 0.35; e.yaw = face; }
      else if (see && dist > 1.4 && !e.fixed) { e.yaw = damp(e.yaw, face, 5, dt); want = 1; sp = d.sp * 1.3; const nx = e.p.x + sin(e.yaw) * sp * dt, nz = e.p.z + cos(e.yaw) * sp * dt; if (hypot(nx - e.home.x, nz - e.home.z) < e.r + 6 && !this.W.blocked(nx, nz, e.p.y, 0.5, 0.7)) { e.p.x = nx; e.p.z = nz; e.p.y = this.W.ground(nx, nz, e.p.y + 1); } else want = 0; }
      else { this.wander(e, dt); want = e.mv; }
      if (e.atk > 0) { e.atk -= dt; if (e.atk <= 0 && dist < (d.ai === 'big' ? 3 : 2.1) && abs(dy) < 1.6) G.hit(e.p); if (e.atk <= 0 && d.ai === 'big') { this.fx.ring(e.p.x + sin(e.yaw) * 1.5, e.p.y, e.p.z + cos(e.yaw) * 1.5, 2.5, '#d8c8a8', { d: 0.4 }); G.shake(0.15); } }
    }
    c.want = want; c.g.rotation.y = e.yaw; c.update(dt);
  }
  wander(e, dt) { if (e.fixed || e.r <= 0) { e.mv = 0; return; } e.wt = (e.wt ?? 0) - dt; if (e.wt <= 0) { e.wt = 1.5 + Math.random() * 3; const a = Math.random() * PI * 2, r = Math.random() * e.r; e.tx = e.home.x + cos(a) * r; e.tz = e.home.z + sin(a) * r; e.go = Math.random() < 0.7; } const dx = e.tx - e.p.x, dz = e.tz - e.p.z, d = hypot(dx, dz); if (!e.go || d < 0.5) { e.mv = 0; return; } e.yaw = damp(e.yaw, atan2(dx, dz), 4, dt); const sp = e.d.sp * 0.5, nx = e.p.x + sin(e.yaw) * sp * dt, nz = e.p.z + cos(e.yaw) * sp * dt; if (this.W.blocked(nx, nz, e.p.y, 0.5, 0.7)) { e.wt = 0; e.mv = 0; return; } e.p.x = nx; e.p.z = nz; e.p.y = this.W.ground(nx, nz, e.p.y + 1); e.mv = 0.6; }
  shoot(from, to, col) { let s = this.shots.find(q => !q.on); if (!s) { const o = new T.Mesh(new T.SphereGeometry(0.22, 10, 8), new T.MeshBasicMaterial({ color: col })); this.g.add(o); s = { o, p: new T.Vector3(), v: new T.Vector3() }; this.shots.push(s); } s.on = true; s.t = 0; s.col = col; s.g = 9; s.o.material.color.set(col); s.o.visible = true; s.p.copy(from); const dx = to.x - from.x, dz = to.z - from.z, d = hypot(dx, dz) || 1, tt = min(1.4, d / 9); s.v.set(dx / tt, (to.y + 0.5 - from.y) / tt + 0.5 * s.g * tt, dz / tt); }
  wolli(w, dt, h) { if (w.dead) return; w.t += dt; const dx = w.p.x - h.pos.x, dz = w.p.z - h.pos.z, d = hypot(dx, dz); let mv = 0; if (d < 5) { w.yaw = atan2(dx, dz); mv = 1; } else { w.wt = (w.wt ?? 0) - dt; if (w.wt <= 0) { w.wt = 1 + Math.random() * 3; w.yaw += (Math.random() - 0.5) * 3; w.go = Math.random() < 0.6; } mv = w.go ? 0.5 : 0; if (hypot(w.p.x - w.home.x, w.p.z - w.home.z) > 6) w.yaw = atan2(w.home.x - w.p.x, w.home.z - w.p.z); } if (mv) { const sp = 3.2 * mv, nx = w.p.x + sin(w.yaw) * sp * dt, nz = w.p.z + cos(w.yaw) * sp * dt; if (!this.W.blocked(nx, nz, w.p.y, 0.3, 0.6)) { w.p.x = nx; w.p.z = nz; w.p.y = this.W.ground(nx, nz, w.p.y + 1); } else w.yaw += 2; } w.c.want = mv; w.c.g.rotation.y = w.yaw; w.c.update(dt); }
  thief(s, dt, h) {
    if (s.done) { if (s.c.g.visible) { s.fade = (s.fade || 0) + dt; s.c.g.position.y += dt * 6; s.c.g.rotation.y += dt * 12; if (s.fade > 0.8) s.c.g.visible = false; } return; }
    const d = hypot(h.pos.x - s.p.x, h.pos.z - s.p.z); s.laugh -= dt; if (d < 11 && !s.run) { s.run = 1; this.G.sfx('kichern'); this.G.toast(s.name ? `Ein Krümeldieb mit dem ${s.name}! Hinterher!` : 'Ein Krümeldieb! Hinterher!'); }
    if (s.run) { const tgt = s.pts[(s.k + 1) % s.pts.length], dx = tgt.x - s.p.x, dz = tgt.z - s.p.z, dd = hypot(dx, dz); if (dd < 0.8) s.k = (s.k + 1) % s.pts.length; s.yaw = atan2(dx, dz); const sp = d > 22 ? s.sp * 0.5 : s.sp; s.p.x += dx / (dd || 1) * sp * dt; s.p.z += dz / (dd || 1) * sp * dt; s.p.y = this.W.ground(s.p.x, s.p.z, s.p.y + 2); if (d > 40) s.run = 0; if (s.laugh <= 0 && d < 16) { s.laugh = 3 + Math.random() * 2; this.G.sfx('kichern'); } }
    s.c.want = s.run ? 1.6 : 0; s.c.g.rotation.y = s.yaw; s.c.update(dt * (s.run ? 1.6 : 1)); s.egg.rotation.z = sin(this.t * 10) * 0.2;
    if (d < 1.4 && abs(h.pos.y - s.p.y) < 1.6) this.G.catchThief(s);
  }
  /* ---------- Angriffe von Aeru */
  flame(from, dir, range = 3.7) { // Kegel ~35°
    const G = this.G, hitIn = (p, y0, rr = 0.6) => { V.set(p.x - from.x, 0, p.z - from.z); const d = V.length(); if (d > range + rr || abs((y0 ?? p.y) + 0.5 - from.y) > (G.H.st === 'swim' ? 3.2 : 1.8)) return false; V.normalize(); return V.dot(dir) > 0.78 || d < 0.9; };
    for (const e of this.foes) if (!e.dead && hitIn(e.p, e.p.y + e.fy)) { if (e.d.weak === 'charge' && !G.H.superF) { if (!e.ping || this.t - e.ping > 0.6) { e.ping = this.t; this.fx.spark(e.p.x, e.p.y + 0.8, e.p.z, '#ffffff', 10, 5); G.sfx('pling'); G.toast(`${e.d.n}: Feuer prallt ab – nimm Anlauf mit dem Ansturm!`, 'tip-' + e.d.m); } } else this.schlag(e, 1, G.H.fig === 'nadim' ? 'light' : 'fire', 'flame', from); }
    for (const w of this.fodder) if (!w.dead && hitIn(w.p)) this.roast(w);
    for (const b of this.breaks) if (!b.dead && (b.k === 'korb' || b.k === 'kiste' || b.k === 'fass') && hitIn(b.p)) this.smash(b);
    for (const s of this.thieves) if (!s.done && hitIn(s.p, s.p.y, 0.4)) G.catchThief(s);
    for (const t of this.targets) if (!t.done && t.kind === 'flame' && hitIn(t.p, t.p.y - 0.5)) G.target(t);
  }
  charge(h, superOn) { // vorne an den Hörnern
    const G = this.G, fx = h.pos.x + sin(h.yaw) * 0.7, fz = h.pos.z + cos(h.yaw) * 0.7, near = (p, r = 1.1, y) => hypot(p.x - fx, p.z - fz) < r && abs((y ?? p.y) - h.pos.y) < (h.st === 'swim' ? 2.3 : 1.6);
    for (const e of this.foes) if (!e.dead && near(e.p, 1.1 + e.d.s * 0.4, e.p.y + e.fy * 0.6)) { if (e.d.weak === 'flame' && !superOn) { G.bounce(e); } else this.schlag(e, superOn ? 2.4 : 1.25, 'stoss', 'charge', h.pos); }
    for (const w of this.fodder) if (!w.dead && near(w.p)) this.roast(w);
    for (const b of this.breaks) if (!b.dead && near(b.p, 1.3)) { if (b.k === 'eisen' && !superOn && h.st !== 'swim') { if (!b.ping || this.t - b.ping > 1) { b.ping = this.t; b.wob = 0.4; G.sfx('pling'); G.toast('Eisentruhe: zu fest für den Ansturm. Spring hoch und mach einen Kopfstoß!', 'tip-eisen'); } } else if (b.k === 'truhe' && !superOn) { if (!b.last || this.t - b.last > 0.5) { b.last = this.t; b.hp--; b.wob = 0.5; G.sfx('holz'); G.shake(0.15); if (b.hp <= 0) this.smash(b); else G.bonk?.(h.pos, h.yaw, 1); } } else this.smash(b); }
    for (const d of this.doors) if (!d.dead && superOn && near(d.p, 2.6)) { d.dead = true; d.o.visible = false; d.c.top = -99; G.sfx('bruch'); G.shake(0.6); this.fx.spark(d.p.x, d.p.y + 2, d.p.z, '#e8e8f0', 30, 9); }
    for (const s of this.thieves) if (!s.done && near(s.p, 1.3)) G.catchThief(s);
  }
  bash(p) { const G = this.G; for (const b of this.breaks) if (!b.dead && hypot(b.p.x - p.x, b.p.z - p.z) < 1.9 && abs(b.p.y - p.y) < 1.5) this.smash(b); for (const e of this.foes) if (!e.dead && hypot(e.p.x - p.x, e.p.z - p.z) < 2 && abs(e.p.y - p.y) < 1.5) this.schlag(e, 1.5, 'stoss', 'bash', p); }
  // Treffer mit denselben Werten wie im Rundenkampf: pw = Stärke, el = Element, how = Angriff, von = Ort des Angreifers, wer = Figur (sonst die gespielte)
  schlag(e, pw, el, how = 'zauber', von, wer) {
    const G = this.G, t = this.t, K = G.kampf; if (e.dead || (e.kt?.[how] ?? -9) > t) return; if (!e.boss && K?.statt(e, how)) return; (e.kt ||= {})[how] = t + 0.5; this.werte(e); const id = wer || G.H.fig, schwach = e.schw.includes(el) || e.d.weak === 'charge' && el === 'stoss' || e.d.weak === 'flame' && how === 'flame', perfekt = !wer && this.G.lupe > 0;
    const s = schaden(e, staerke(G.gruppe.profil(id), el, how === 'zauber') * pw * (!wer && G.tasche.form ? 1.4 : 1), perfekt ? 1.5 : 1.25, schwach); e.hp -= s; e.zuletzt = t; G.anz.zahl(e, s, schwach ? '#ffd23a' : '#fff', schwach || perfekt); e.c.flash(1); this.fx.spark(e.p.x, e.p.y + 0.9, e.p.z, schwach ? '#ffd23a' : '#fff2c0', schwach ? 18 : 10, 6);
    if (schwach && e.schw.includes(el)) { const L = (G.S.kennt ||= {})[e.k] ||= []; if (!L.includes(el)) L.push(el); } if (e.hp <= 0) { if (e.duell || e.wache) G.shake(0.35); e.boss = 0; e.rund = e.rund || 0; this.kill(e, how === 'flame' ? 'flame' : 'bash', 1); return; }
    e.c.play('hit'); G.sfx(schwach ? 'k_krit' : 'k_wucht'); G.shake(0.15); if (schwach && !(e.bruch > 0) && --e.brr <= 0) { e.bruch = 2.6; G.anz.zahl(e, 'Haltung gebrochen!', '#ffb03a', 1); G.sfx('bruch'); G.shake(0.3); }
    const gross = e.d.ai === 'big'; e.cd = max(e.cd, gross ? 0.4 : 0.9); if (!gross || e.bruch > 0) { e.taumel = 0.38; e.atk = 0; if (e.st === 'rush' || e.st === 'aim') e.st = 'walk'; if (von && !e.fixed && e.d.sp) { const x = e.p.x - von.x, z = e.p.z - von.z, l = hypot(x, z) || 1; e.sx = x / l; e.sz = z / l; e.stoss = { charge: 13, bash: 9 }[how] || 5; } }
  }
  kill(e, how, sicher) { if (e.dead || !sicher && !e.boss && this.G.kampf?.statt(e, how)) return; this.werte(e); e.boss = 0; e.hp = 0; e.dead = true; e.t = 0; e.c.play('die'); this.G.sfx(how === 'flame' ? 'verkohlt' : 'rums'); this.fx.spark(e.p.x, e.p.y + 0.8, e.p.z, how === 'flame' ? '#ff8a30' : '#fff2c0', 14, 6); if (how === 'flame') e.c.mat.userData.u.uTint.value.set('#3a2a24'); this.fx.dust(e.p.x, e.p.y, e.p.z, 6, 1); this.G.foeDown(e); this.spill(e.p.x, e.p.y + e.fy, e.p.z, e.val, e.id); }
  roast(w) { this.G.mehr?.zaehl('wolli'); w.dead = true; w.c.g.visible = false; this.G.sfx('puff'); this.fx.dust(w.p.x, w.p.y + 0.2, w.p.z, 8, 0.7, '#ffffff'); const o = flyMesh(); o.position.copy(w.p); this.g.add(o); this.flies.push({ o, x: w.p.x, y: w.p.y + 0.4, z: w.p.z, t: 0, ph: Math.random() * 6, got: 0 }); }
  smash(b, sanft) { b.dead = true; if (sanft) { b.auf = 0.01; b.o.rotation.z = 0; } else b.o.visible = false; this.G.sfx(b.k === 'krug' ? 'scherben' : b.k === 'korb' ? 'korb' : b.k === 'kiste' || b.k === 'fass' ? 'holz' : 'truhe'); this.fx.spark(b.p.x, b.p.y + 0.4, b.p.z, '#ffe8b0', 12, 5); this.fx.dust(b.p.x, b.p.y, b.p.z, 6, 0.9, b.k === 'krug' ? '#d89060' : '#c8a070'); this.spill(b.p.x, b.p.y, b.p.z, b.val, b.id); this.G.broke(b); if (b.k === 'truhe' || b.k === 'eisen') this.G.tasche.zugabe(b); if (b.k === 'fass') this.knall(b); }
  // Pulverfass: reißt Gegner, Kisten und weitere Fässer im Umkreis mit
  knall(b) { const G = this.G, p = b.p; G.sfx('explosion-1'); G.shake(0.5); this.fx.element('fire', p.x, p.y, p.z, 4.5, 1); this.fx.ring(p.x, p.y + 0.4, p.z, 5.5, '#ffb040', { d: 0.5 }); this.fx.spark(p.x, p.y + 0.8, p.z, '#ff8a30', 40, 10); G.eff?.treffer('fire', p, 1); for (const e of this.foes) if (!e.dead && hypot(e.p.x - p.x, e.p.z - p.z) < 5.5 && abs(e.p.y - p.y) < 4) this.schlag(e, 2.4, 'fire', 'zauber', p); for (const q of this.breaks) if (!q.dead && q !== b && hypot(q.p.x - p.x, q.p.z - p.z) < 5 && q.k !== 'eisen' && q.k !== 'truhe') { q.dead = true; setTimeout(() => { if (G.E === this) this.smash(q); }, 140); } const h = G.H; if (hypot(h.pos.x - p.x, h.pos.z - p.z) < 1.6 && !h.charging) G.hit?.(p); }
  // Spielstand anwenden: genommene Steine/befreite Drachen/gefangene Diebe ausblenden
  apply(pr) { const g = new Set(pr.g), d = new Set(pr.d), e = new Set(pr.e); for (const q of this.gems) if (g.has(q.id)) q.taken = true; for (const q of this.dragons) if (d.has(q.id)) { q.free = true; q.shell.visible = false; if (q.mensch) q.c.mat.userData.u.uTint.value.set('#ffffff'); } for (const s of this.thieves) if (e.has(s.id)) { s.done = true; s.c.g.visible = false; } }
  dispose() { this.g.traverse(o => { if (o.isMesh && o.geometry !== this.gemG) o.geometry?.dispose?.(); }); }
}
function segD(px, pz, ax, az, bx, bz) { const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1, t = clamp(((px - ax) * dx + (pz - az) * dz) / L2); return [hypot(ax + dx * t - px, az + dz * t - pz), t]; }
let gT = null; export function glowTex() { if (gT) return gT; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); gT = new T.CanvasTexture(c); return gT; }
// Vergessene Menschen: graue Nebelschwaden und ein Fragezeichen über dem Kopf
let frT = null; function frage() { if (frT) return frT; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.font = '900 112px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 14; x.strokeStyle = '#4a3a6a'; x.fillStyle = '#ffe08a'; x.strokeText('?', 64, 68); x.fillText('?', 64, 68); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return (frT = t); }
function vergessen() { const g = new T.Group(), s = new T.Sprite(new T.SpriteMaterial({ map: frage(), depthWrite: false, transparent: true })); s.scale.setScalar(0.95); s.position.y = 2.95; g.add(s); for (let i = 0; i < 4; i++) { const w = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: '#b0b0d0', transparent: true, opacity: 0.34, depthWrite: false })); w.scale.set(1.9, 1.2, 1); g.add(w); } return g; }
function schildMesh(col = '#ffc83a') { const g = new T.Group(), m = new T.MeshStandardMaterial({ color: '#9a6238', roughness: 0.8 }), n = new T.MeshStandardMaterial({ color: col, roughness: 0.45, metalness: 0.2 }), a = new T.Mesh(new T.BoxGeometry(1.15, 0.72, 0.1), m), b = new T.Mesh(new T.BoxGeometry(0.98, 0.54, 0.13), n); g.add(a, b); for (let i = 0; i < 3; i++) { const z = new T.Mesh(new T.BoxGeometry(0.7 - i * 0.14, 0.06, 0.15), m); z.position.y = 0.14 - i * 0.14; g.add(z); } return g; }
export function eggMesh(col) { const p = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * PI, r = sin(a) * (0.32 - cos(a) * 0.06); p.push(new T.Vector2(r, -cos(a) * 0.42)); } const g = new T.LatheGeometry(p, 18); const cv = document.createElement('canvas'); cv.width = 128; cv.height = 64; const x = cv.getContext('2d'); x.fillStyle = '#fff8ec'; x.fillRect(0, 0, 128, 64); x.fillStyle = col; for (let i = 0; i < 26; i++) { x.beginPath(); x.arc((i * 37) % 128, (i * 23) % 64, 3 + (i % 4) * 2, 0, 7); x.fill(); } const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: t, roughness: 0.4 })); m.castShadow = true; return m; }
let fG = null; function flyMesh() { if (!fG) { fG = new T.PlaneGeometry(0.28, 0.24).translate(0.14, 0, 0); } const m = new T.MeshBasicMaterial({ color: '#fff3a0', side: T.DoubleSide, transparent: true, opacity: 0.95, blending: T.AdditiveBlending }), o = new T.Group(); const a = new T.Mesh(fG, m), b = new T.Mesh(fG, m); b.scale.x = -1; o.add(a, b); const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: '#fff0a0', blending: T.AdditiveBlending, depthWrite: false })); s.scale.setScalar(0.7); o.add(s); return o; }
let aG = null; function arrowGeo() { if (aG) return aG; const s = new T.Shape(); s.moveTo(-0.7, -0.4); s.lineTo(0, 0.3); s.lineTo(0.7, -0.4); s.lineTo(0.7, -0.05); s.lineTo(0, 0.65); s.lineTo(-0.7, -0.05); s.lineTo(-0.7, -0.4); aG = new T.ShapeGeometry(s).rotateX(-PI / 2); aG.rotateY(PI); return aG; }
