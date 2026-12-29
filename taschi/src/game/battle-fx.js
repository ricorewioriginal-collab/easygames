// Attacken-Effekte: Strahlen, Blitze, Stoßwellen, Flammen, Eiszapfen, Felsen,
// Blätterwirbel, Windklingen. Jeder Typ hat eine eigene Inszenierung, starke
// Attacken (special) eine größere. Regeln stehen in logic/battle.js, hier nur Bilder.
import { THREE } from '../engine/three.js';
import { globalUniforms } from '../engine/materials.js';
import { particleTexture, rippleTexture } from '../engine/textures.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const HOT = { normal: 0xfff2d0, feuer: 0xff6a1a, wasser: 0x3aa4ff, pflanze: 0x6ae04a, elektro: 0xffe63a, gestein: 0xc8a068, flug: 0xbfe6ff, geist: 0x9a5cff, eis: 0x8ff0ff, erde: 0xd89a50 };
const glow = (c, k = 1.6, o = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, ...o });

// Strahl mit fließender Struktur, heißem Kern und weichen Rändern
const BEAM_V = 'varying vec2 vU; varying vec3 vN; varying vec3 vP; void main() { vU = uv; vN = normalize(normalMatrix * normal); vec4 m = modelViewMatrix * vec4(position, 1.0); vP = m.xyz; gl_Position = projectionMatrix * m; }';
const BEAM_F = `uniform vec3 color; uniform float time; uniform float alpha; uniform float head; uniform sampler2D tRip; varying vec2 vU; varying vec3 vN; varying vec3 vP;
  void main() { float f = abs(dot(normalize(vN), normalize(-vP))); float n = texture2D(tRip, vec2(vU.x * 2.0, vU.y * 1.6 - time * 2.6)).b * 0.6 + texture2D(tRip, vec2(vU.x * 3.0 + 0.4, vU.y * 3.2 - time * 4.0)).b * 0.4;
    float a = pow(f, 1.5) * (0.35 + n * 1.1) * smoothstep(head, head - 0.12, vU.y) * smoothstep(0.0, 0.08, vU.y); vec3 c = mix(color * 1.5, vec3(2.6), smoothstep(0.55, 1.0, f) * smoothstep(0.35, 0.7, n)); gl_FragColor = vec4(c, a * alpha); }`;
const RING_F = `uniform vec3 color; uniform float alpha; uniform float time; uniform sampler2D tRip; varying vec2 vU;
  void main() { vec2 q = vU * 2.0 - 1.0; float r = length(q), a = atan(q.y, q.x) / 6.2832; float n = texture2D(tRip, vec2(a * 3.0, r * 0.5 - time * 0.4)).b; float w = smoothstep(0.62, 0.92, r) * (1.0 - smoothstep(0.94, 1.0, r)); gl_FragColor = vec4(color * 1.9 * (0.6 + n), w * alpha * (0.5 + n * 0.8)); }`;

export class BattleFX {
  constructor(scene) { this.s = scene; this.list = []; }
  get root() { return this.s.root; }
  add(obj, ms, step, end) { this.root.add(obj); const a = { obj, t: 0, life: ms / 1000, step, end }; this.list.push(a); step(0, 0); return new Promise(r => { a.done = r; }); }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const a = this.list[i]; a.t += dt; const u = Math.min(1, a.t / a.life); a.step(u, dt);
      if (u >= 1) { this.free(a); this.list.splice(i, 1); a.end?.(); a.done(); }
    }
  }
  free(a) { a.obj.parent?.remove(a.obj); a.obj.traverse(o => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
  clear() { for (const a of this.list) { this.free(a); a.done(); } this.list = []; }
  flash(color = '#ffffff', k = 0.5) { const e = this.s.hudEl; if (!e) return; const f = document.createElement('div'); f.className = 'bflash'; f.style.background = color; f.style.setProperty('--k', k); e.prepend(f); setTimeout(() => f.remove(), 420); }
  // flach am Boden oder senkrecht zur Kamera
  wave(pos, color, size = 3, ms = 520, flat = true) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { color: { value: new THREE.Color(color) }, alpha: { value: 1 }, time: globalUniforms.uTime, tRip: { value: rippleTexture() } }, vertexShader: BEAM_V, fragmentShader: RING_F }));
    m.position.copy(pos); if (flat) m.rotation.x = -Math.PI / 2;
    return this.add(m, ms, (u) => { m.scale.setScalar(0.2 + size * (1 - Math.pow(1 - u, 2.4))); m.material.uniforms.alpha.value = 1 - u * u; if (!flat) this.face(m); });
  }
  face(m) { m.quaternion.copy(this.s.camera.quaternion); if (this.s.inWorld) { const q = this.root.getWorldQuaternion(new THREE.Quaternion()).invert(); m.quaternion.premultiply(q); } }
  // Lichtkugel, die kurz aufblitzt
  pop(pos, color, size = 1, ms = 300, k = 2.2) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: particleTexture('soft'), color: new THREE.Color(color).multiplyScalar(k), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    m.position.copy(pos); return this.add(m, ms, (u) => { m.scale.setScalar(size * (0.5 + Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5) * 2.4)); m.material.opacity = 1 - u * u; });
  }
  beam(from, to, color, width = 0.35, ms = 620) {
    const d = to.clone().sub(from), len = d.length(), g = new THREE.CylinderGeometry(width, width * 0.72, len, 18, 8, true).translate(0, len / 2, 0);
    const mk = (w, al) => { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { color: { value: new THREE.Color(color) }, alpha: { value: al }, head: { value: 0 }, time: globalUniforms.uTime, tRip: { value: rippleTexture() } }, vertexShader: BEAM_V, fragmentShader: BEAM_F })); m.scale.set(w, 1, w); return m; };
    const G = new THREE.Group(), a = mk(1, 1), b = mk(1.9, 0.35); G.add(a, b); G.position.copy(from); G.quaternion.setFromUnitVectors(UP, d.normalize());
    return this.add(G, ms, (u) => { const h = Math.min(1.15, u * 4.2), o = u > 0.72 ? (1 - u) / 0.28 : 1; for (const [m, k] of [[a, 1], [b, 0.35]]) { m.material.uniforms.head.value = h; m.material.uniforms.alpha.value = k * o; } const w = 1 + Math.sin(u * 60) * 0.07; a.scale.set(w * o + 0.02, 1, w * o + 0.02); });
  }
  bolt(from, to, color, ms = 260, w = 0.07, jag = 0.55) {
    const G = new THREE.Group(), mat = glow(color, 2.6), core = glow(0xffffff, 3);
    const build = () => {
      const pts = [], n = 9; for (let i = 0; i <= n; i++) { const p = from.clone().lerp(to, i / n), k = i && i < n ? jag : 0; pts.push(p.add(V((Math.random() - 0.5) * k * 2, (Math.random() - 0.5) * k * 1.4, (Math.random() - 0.5) * k * 2))); }
      const pos = [], branch = (P, ww) => { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; for (const s of [V(1, 0, 0), V(0, 0, 1), V(0, 1, 0)]) { const q = s.multiplyScalar(ww); pos.push(a.x - q.x, a.y - q.y, a.z - q.z, a.x + q.x, a.y + q.y, a.z + q.z, b.x + q.x, b.y + q.y, b.z + q.z, a.x - q.x, a.y - q.y, a.z - q.z, b.x + q.x, b.y + q.y, b.z + q.z, b.x - q.x, b.y - q.y, b.z - q.z); } } };
      branch(pts, w); for (const i of [3, 6]) { const P = [pts[i]]; for (let k = 1; k < 4; k++) P.push(P[k - 1].clone().add(V((Math.random() - 0.5) * 0.9, -0.25 - Math.random() * 0.3, (Math.random() - 0.5) * 0.9))); branch(P, w * 0.5); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); return g;
    };
    const a = new THREE.Mesh(build(), mat), b = new THREE.Mesh(a.geometry, core); b.scale.setScalar(1); G.add(a, b); let next = 0.06, t = 0;
    return this.add(G, ms, (u, dt) => { t += dt; if (t > next) { next = t + 0.05; a.geometry.dispose(); a.geometry = b.geometry = build(); } mat.opacity = core.opacity = (1 - u) * (Math.random() < 0.15 ? 0.3 : 1); });
  }
  // Teilchenstrom von A nach B (Flammen, Wasser, Frostatem, Schatten)
  stream(from, to, color, color2, { ms = 700, n = 90, spread = 0.5, size = 0.55, arc = 0, kind = 'soft', add = true, k = 1.6 } = {}) {
    n = Math.round(n * Math.max(0.4, this.s.game.quality.particles));
    const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), c = new Float32Array(n * 3), S = []; const A = new THREE.Color(color).multiplyScalar(k), B = new THREE.Color(color2).multiplyScalar(k), C = new THREE.Color();
    for (let i = 0; i < n; i++) S.push({ d: i / n * 0.55, o: V((Math.random() - 0.5), (Math.random() - 0.5) * 0.8, (Math.random() - 0.5)).multiplyScalar(spread * 2), r: Math.random() * 6 });
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    const m = new THREE.Points(g, new THREE.PointsMaterial({ size, map: particleTexture(kind), vertexColors: true, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false })); m.frustumCulled = false; const q = V();
    return this.add(m, ms, (u) => { for (let i = 0; i < n; i++) { const s = S[i], t = (u - s.d) / 0.45; if (t <= 0 || t >= 1) { p[i * 3 + 1] = -999; continue; } q.lerpVectors(from, to, t).addScaledVector(s.o, t * (0.5 + t * 0.5)); q.y += Math.sin(t * Math.PI) * arc + Math.sin(t * 9 + s.r) * 0.06; p[i * 3] = q.x; p[i * 3 + 1] = q.y; p[i * 3 + 2] = q.z; C.copy(A).lerp(B, t); const f = Math.sin(t * Math.PI) * 0.8 + 0.2; c[i * 3] = C.r * f; c[i * 3 + 1] = C.g * f; c[i * 3 + 2] = C.b * f; } g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; });
  }
  // Kristalle/Dornen/Felsspitzen schießen rund um das Ziel aus dem Boden
  spikes(at, color, { n = 9, r = 1.1, h = 1.7, ms = 900, glowK = 1.15, sides = 5 } = {}) {
    const G = new THREE.Group(), list = [];
    for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random() * 0.4, d = r * (0.55 + Math.random() * 0.6), H = h * (0.6 + Math.random() * 0.6), g = new THREE.ConeGeometry(0.2 + Math.random() * 0.12, H, sides).toNonIndexed(); g.computeVertexNormals(); g.translate(0, H / 2, 0); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: new THREE.Color(color).multiplyScalar(0.9 + Math.random() * 0.3), emissive: new THREE.Color(color).multiplyScalar((glowK - 1) * 1.4 + 0.12) })); m.castShadow = true; m.position.set(at.x + Math.cos(a) * d, this.s.floorAt(at.x + Math.cos(a) * d, at.z + Math.sin(a) * d) - 0.05, at.z + Math.sin(a) * d); m.rotation.set(Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35); G.add(m); list.push([m, i / n * 0.22]); }
    return this.add(G, ms, (u) => { for (const [m, d] of list) { const t = Math.max(0, (u - d) / 0.18), k = t < 1 ? 1 - Math.pow(1 - Math.min(1, t), 3) : u > 0.75 ? Math.max(0.001, 1 - (u - 0.75) / 0.25) : 1; m.scale.set(0.6 + k * 0.4, Math.max(0.001, k), 0.6 + k * 0.4); } });
  }
  rocks(at, color, { n = 5, ms = 760, size = 0.42 } = {}) {
    const G = new THREE.Group(), L = [];
    for (let i = 0; i < n; i++) { const g = new THREE.DodecahedronGeometry(size * (0.6 + Math.random() * 0.8), 0), m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: new THREE.Color(color).multiplyScalar(0.7 + Math.random() * 0.5) })); m.castShadow = true; const x = at.x + (Math.random() - 0.5) * 1.6, z = at.z + (Math.random() - 0.5) * 1.6, y = this.s.floorAt(x, z); G.add(m); L.push({ m, x, z, y, d: i / n * 0.4, s: V((Math.random() - 0.5) * 2, 0, (Math.random() - 0.5) * 2), hit: false }); }
    return this.add(G, ms, (u, dt) => { for (const r of L) { const t = (u - r.d) / 0.4; r.m.visible = t > 0; if (t <= 0) continue; if (t < 1) r.m.position.set(r.x, r.y + 7 * (1 - t * t) + 0.2, r.z); else { if (!r.hit) { r.hit = true; this.s.burst(V(r.x, r.y + 0.2, r.z), 0xc8b090, 8, 0.9, 'soft', 0.5); this.s.cameraShake(0.22); } const k = t - 1; r.m.position.set(r.x + r.s.x * k, r.y + 0.2 + Math.sin(Math.min(1, k * 1.4) * Math.PI) * 0.6, r.z + r.s.z * k); r.m.scale.setScalar(Math.max(0.001, 1 - k * 0.7)); } r.m.rotation.x += dt * 7; r.m.rotation.z += dt * 5; } });
  }
  // Wirbel aus Blättern oder Federn um das Ziel
  swirl(at, colors, { n = 46, r = 1.4, h = 2.6, ms = 950, size = 0.2, turns = 3 } = {}) {
    n = Math.round(n * Math.max(0.5, this.s.game.quality.particles));
    const m = new THREE.InstancedMesh(new THREE.CircleGeometry(size, 5).scale(1, 0.5, 1), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, fog: false }), n), M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), P = V(), S = V(), C = new THREE.Color(); m.frustumCulled = false;
    for (let i = 0; i < n; i++) m.setColorAt(i, C.set(colors[i % colors.length]));
    return this.add(m, ms, (u) => { for (let i = 0; i < n; i++) { const o = i / n, a = o * 6.283 * 2 + u * turns * 6.283, rr = r * (0.55 + 0.5 * Math.sin(o * 40)) * (1 - u * 0.25); P.set(at.x + Math.cos(a) * rr, at.y - 0.8 + ((o + u * 0.8) % 1) * h, at.z + Math.sin(a) * rr); E.set(a * 2, a, o * 9 + u * 12); M.compose(P, Q.setFromEuler(E), S.setScalar(u < 0.12 ? u / 0.12 : 1)); m.setMatrixAt(i, M); } m.instanceMatrix.needsUpdate = true; m.material.opacity = u > 0.75 ? (1 - u) * 4 : 1; });
  }
  // sichelförmige Klingen, die durchs Ziel schneiden
  slash(at, color, ms = 300, size = 1.5, roll = 0) {
    const s = new THREE.Shape(); s.absarc(0, 0, 1, -1.15, 1.15, false); s.absarc(-0.42, 0, 1.06, 0.92, -0.92, true);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 18), glow(color, 2)); m.position.copy(at);
    return this.add(m, ms, (u) => { this.face(m); m.rotateZ(roll - 1.4 + u * 2.6); m.scale.set(size * (0.8 + u * 0.5), size * (1 + u * 0.3), 1); m.material.opacity = Math.sin(Math.min(1, u * 1.15) * Math.PI); });
  }
  orb(from, to, color, ms = 460, size = 0.42, arc = 0.8) {
    const G = new THREE.Group(), a = new THREE.Mesh(new THREE.SphereGeometry(size * 0.55, 14, 10), glow(0xffffff, 2.4)), b = new THREE.Sprite(new THREE.SpriteMaterial({ map: particleTexture('soft'), color: new THREE.Color(color).multiplyScalar(2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); b.scale.setScalar(size * 5); G.add(a, b); let acc = 0;
    return this.add(G, ms, (u, dt) => { G.position.lerpVectors(from, to, u); G.position.y += Math.sin(u * Math.PI) * arc; b.scale.setScalar(size * (4.6 + Math.sin(u * 50) * 0.6)); if ((acc += dt) > 0.03) { acc = 0; this.s.burst(G.position.clone(), color, 2, 0.25, 'soft', 0.35); } });
  }
  charge(at, color, ms = 420) { this.wave(V(at.x, this.s.floorAt(at.x, at.z) + 0.08, at.z), color, 1.9, ms); return this.pop(at, color, 0.8, ms, 1.8); }
  impact(at, color, big = false) {
    this.pop(at, color, big ? 1.8 : 1, big ? 420 : 280); this.wave(at, color, big ? 2.6 : 1.5, big ? 520 : 340, false); this.s.burst(at, color, big ? 46 : 22, big ? 1.5 : 1.1, 'star', big ? 0.8 : 0.5);
    if (big) { this.wave(V(at.x, this.s.floorAt(at.x, at.z) + 0.08, at.z), color, 4.6, 640); this.flash('#' + new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.55).getHexString(), 0.42); this.s.cameraShake(0.5); }
  }

  // ---- Inszenierung je Attackenart; type bestimmt die Farbe, fx die Form
  async play(fx, type, a, t, big) {
    const c = HOT[type] || HOT.normal, foot = V(t.x, this.s.floorAt(t.x, t.z) + 0.08, t.z);
    switch (fx) {
      case 'flame': await this.stream(a, t, 0xffa030, 0xe82a08, { ms: big ? 950 : 640, n: big ? 130 : 70, spread: big ? 0.8 : 0.5, size: big ? 0.85 : 0.62, k: 0.62 }); this.impact(t, c, big); if (big) { this.stream(foot, foot.clone().add(V(0, 3.4, 0)), 0xff9a28, 0xe02206, { ms: 700, n: 80, spread: 0.7, size: 0.85, k: 0.62 }); await wait(260); } break;
      case 'water': await this.stream(a, t, 0x6ac0ff, 0x1a70f0, { ms: big ? 900 : 620, n: big ? 170 : 90, spread: 0.3, size: big ? 0.62 : 0.46, arc: big ? 0.5 : 0.9, k: 0.6 }); this.impact(t, c, big); this.s.burst(t, 0xbfe8ff, big ? 60 : 28, 1.6, 'drop', 0.7, 1.6); break;
      case 'leaf': this.swirl(t, [0x6ad04a, 0xa8e85a, 0x3f9a3c, 0xf0ff9a], { n: big ? 90 : 44, ms: big ? 1100 : 760, r: big ? 1.7 : 1.2 }); await wait(big ? 620 : 380); if (big) this.spikes(t, 0x5fae3e, { n: 11, h: 1.8, glowK: 1.05 }); this.slash(t, c, 260, 1.5, 0.4); await wait(120); this.slash(t, c, 260, 1.5, 2.6); this.impact(t, c, big); break;
      case 'spark': for (let i = 0; i < (big ? 4 : 2); i++) { this.bolt(big ? t.clone().add(V((Math.random() - 0.5) * 1.6, 7, (Math.random() - 0.5) * 1.6)) : a, t, c, 240, big ? 0.1 : 0.06, big ? 0.7 : 0.5); if (big) { this.flash('#fff6b0', 0.3); this.s.cameraShake(0.3); } await wait(big ? 150 : 130); } this.impact(t, c, big); break;
      case 'ice': if (big) { await this.stream(a, t, 0xffffff, 0x8fe8ff, { ms: 520, n: 90, spread: 0.6, kind: 'star', size: 0.34 }); } else await this.orb(a, t, c, 360, 0.32, 0.4); this.spikes(t, 0xa8ecff, { n: big ? 13 : 7, h: big ? 2.2 : 1.3, r: big ? 1.4 : 1, glowK: 1.35 }); this.impact(t, c, big); break;
      case 'shadow': this.wave(foot, c, 2.6, 700); if (big) { for (let i = 0; i < 5; i++) { this.orb(a.clone().add(V((Math.random() - 0.5) * 2.4, Math.random() * 1.6, (Math.random() - 0.5) * 2.4)), t, c, 460, 0.3, 1); await wait(80); } await wait(360); } else await this.orb(a, t, c, 480, 0.4, 0.5); this.impact(t, c, big); break;
      case 'beam': await this.charge(a, c, big ? 420 : 240); this.beam(a, t, c, big ? 0.62 : 0.3, big ? 900 : 560); await wait(big ? 260 : 170); this.impact(t, c, big); await wait(big ? 360 : 160); break;
      case 'rock': this.rocks(t, 0x9a8468, { n: big ? 9 : 5, size: big ? 0.6 : 0.4, ms: big ? 1000 : 740 }); await wait(big ? 460 : 320); this.impact(t, c, big); break;
      case 'quake': this.s.cameraShake(big ? 0.9 : 0.55); this.wave(foot, c, big ? 6.5 : 4.2, 700); this.spikes(t, 0x9a7a58, { n: big ? 14 : 8, h: big ? 1.5 : 0.95, r: big ? 1.7 : 1.25, glowK: 1, sides: 4 }); this.s.burst(foot, 0xc8a878, big ? 60 : 34, 2, 'soft', 0.9, 0.7); await wait(320); if (big) this.impact(t, c, true); break;
      case 'wind': if (big) this.swirl(t, [0xffffff, 0xd8f0ff, 0xbfe0ff], { n: 70, r: 1.9, h: 3.6, ms: 1100, size: 0.14, turns: 5 }); for (let i = 0; i < (big ? 6 : 3); i++) { this.slash(t.clone().add(V((Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 0.7, 0)), 0xd8f4ff, 250, 1.4 + Math.random() * 0.6, Math.random() * 6); await wait(95); } this.impact(t, c, big); break;
      default: this.slash(t, 0xffffff, 230, 1.3, Math.random() * 6); await wait(90); this.impact(t, c, big);
    }
  }
}
