// Plapperpfoten – Teilchen: Herzen, Sterne, Blasen, Noten, Konfetti, Regen … alles in einem Zeichenaufruf.
import { T, rnd } from './engine.js';
const CELL = { dot: 0, heart: 1, star: 2, bubble: 3, note: 4, z: 5, drop: 6, conf: 7, spark: 8, puff: 9, snow: 10, anger: 11, bang: 12, ask: 13, leaf: 14, rain: 15 };
function atlas() {
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S * 4; const x = c.getContext('2d');
  const at = (i, f) => { x.save(); x.translate((i % 4 + .5) * S, (Math.floor(i / 4) + .5) * S); x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round'; f(); x.restore(); };
  const rad = (r, a) => { const g = x.createRadialGradient(0, 0, 0, 0, 0, r); a.forEach(([p, c]) => g.addColorStop(p, c)); return g; }, shade = () => { x.globalCompositeOperation = 'source-atop'; x.fillStyle = rad(70, [[0, 'rgba(255,255,255,.0)'], [1, 'rgba(90,30,90,.35)']]); x.fillRect(-64, -64, 128, 128); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(-16, -20, 13, 8, -.6, 0, 7); x.fill(); };
  at(0, () => { x.fillStyle = rad(56, [[0, '#fff'], [.35, 'rgba(255,255,255,.8)'], [1, 'rgba(255,255,255,0)']]); x.fillRect(-60, -60, 120, 120); });
  at(1, () => { x.beginPath(); x.moveTo(0, 44); x.bezierCurveTo(-70, -6, -44, -54, 0, -22); x.bezierCurveTo(44, -54, 70, -6, 0, 44); x.fill(); shade(); });
  at(2, () => { x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 24 : 50, a = i * Math.PI / 5 - Math.PI / 2; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.lineWidth = 8; x.stroke(); x.fill(); shade(); });
  at(3, () => { x.fillStyle = rad(48, [[0, 'rgba(255,255,255,.04)'], [.75, 'rgba(255,255,255,.16)'], [.93, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]); x.beginPath(); x.arc(0, 0, 50, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(-20, -22, 11, 7, -.7, 0, 7); x.fill(); });
  at(4, () => { x.beginPath(); x.ellipse(-20, 32, 17, 13, -.4, 0, 7); x.ellipse(28, 22, 17, 13, -.4, 0, 7); x.fill(); x.lineWidth = 8; x.beginPath(); x.moveTo(-6, 30); x.lineTo(-6, -34); x.lineTo(42, -44); x.lineTo(42, 20); x.stroke(); x.lineWidth = 16; x.beginPath(); x.moveTo(-3, -28); x.lineTo(39, -37); x.stroke(); });
  at(5, () => { x.lineWidth = 17; x.beginPath(); x.moveTo(-26, -30); x.lineTo(28, -30); x.lineTo(-28, 32); x.lineTo(30, 32); x.stroke(); });
  at(6, () => { x.beginPath(); x.moveTo(0, -46); x.bezierCurveTo(12, -14, 32, 4, 30, 20); x.arc(0, 18, 30, 0, Math.PI); x.bezierCurveTo(-32, 4, -12, -14, 0, -46); x.fill(); shade(); });
  at(7, () => { x.fillRect(-26, -38, 52, 76); }); at(8, () => { x.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 9 : 56, a = i * Math.PI / 4; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); });
  at(9, () => { for (const [a, b, r] of [[-14, 6, 34], [16, 4, 32], [0, -16, 32]]) { x.fillStyle = `rgba(255,255,255,.6)`; const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-64, -64, 128, 128); } });
  at(10, () => { x.lineWidth = 7; for (let i = 0; i < 3; i++) { x.rotate(Math.PI / 3); x.beginPath(); x.moveTo(-46, 0); x.lineTo(46, 0); x.moveTo(30, -12); x.lineTo(40, 0); x.lineTo(30, 12); x.moveTo(-30, -12); x.lineTo(-40, 0); x.lineTo(-30, 12); x.stroke(); } });
  at(11, () => { x.lineWidth = 13; for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 2); x.beginPath(); x.arc(38, 38, 28, Math.PI, Math.PI * 1.5); x.stroke(); } });
  for (const [i, t] of [[12, '!'], [13, '?']]) at(i, () => { x.font = '900 112px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 0, 6); });
  at(14, () => { x.rotate(.6); x.beginPath(); x.moveTo(0, -48); x.quadraticCurveTo(42, -4, 0, 48); x.quadraticCurveTo(-42, -4, 0, -48); x.fill(); shade(); }); at(15, () => { const g = x.createLinearGradient(0, -60, 0, 60); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.9)'); x.fillStyle = g; x.fillRect(-2.5, -60, 5, 120); });
  const t = new T.CanvasTexture(c); t.flipY = false; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; return t;
}
const PARTY = ['#ff5f8f', '#ffd24a', '#58d7ff', '#8bea6a', '#c08bff', '#ff9a4a'].map(c => new T.Color(c)), tmp = new T.Color();
export class Fx {
  constructor(parent, max = 420) {
    this.max = max; this.n = 0; this.p = []; const g = this.g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const A = (n, s) => { const a = new T.InstancedBufferAttribute(new Float32Array(max * s), s); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); return a; }; this.aP = A('ip', 4); this.aC = A('ic', 4); this.aR = A('ir', 3); g.instanceCount = 0;
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: atlas() } }, vertexShader: `attribute vec4 ip,ic;attribute vec3 ir;varying vec2 u;varying vec4 c;void main(){float s=sin(ir.x),k=cos(ir.x);vec2 q=position.xy*vec2(ir.z,1.);q=vec2(q.x*k-q.y*s,q.x*s+q.y*k)*ip.w;vec4 v=viewMatrix*vec4(ip.xyz,1.);v.xy+=q;gl_Position=projectionMatrix*v;c=ic;u=(vec2(mod(ir.y,4.),floor(ir.y/4.))+vec2(position.x+.5,.5-position.y))/4.;}`,
      fragmentShader: `uniform sampler2D t;varying vec2 u;varying vec4 c;void main(){vec4 q=texture2D(t,u);gl_FragColor=vec4(q.rgb*c.rgb,q.a*c.a);if(gl_FragColor.a<.01)discard;}` });
    this.mesh = new T.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 8; parent.add(this.mesh); this.k = 1;
  }
  // o: {n, c Farbe|'party', s Größe, v Tempo, up, g Schwerkraft, life, spread, spin, wob, fade}
  emit(kind, pos, o = {}) {
    let n = Math.max(1, Math.round((o.n || 1) * (o.n > 3 ? this.k : 1))); const cell = CELL[kind] || 0;
    while (n-- > 0) { if (this.p.length >= this.max) this.p.shift(); const sp = o.spread ?? .15, a = rnd(6.283), v = (o.v ?? .5) * rnd(.4, 1), col = o.c === 'party' ? PARTY[Math.floor(rnd(6))] : tmp.set(o.c || '#ffffff');
      this.p.push({ cell, x: pos.x + rnd(-sp, sp), y: pos.y + rnd(-sp, sp) * .6, z: pos.z + rnd(-sp, sp), vx: Math.cos(a) * v + (o.dx || 0), vy: (o.up ?? .6) * rnd(.6, 1.2) + Math.sin(a) * v * .4 + (o.dy || 0), vz: Math.sin(a) * v * .5 + (o.dz || 0), g: o.g ?? 0, s: (o.s ?? .22) * rnd(.7, 1.25), life: (o.life ?? 1.4) * rnd(.75, 1.2), t: 0, r: o.rot ?? rnd(-.4, .4), vr: (o.spin ?? 0) * rnd(-1, 1), wob: o.wob || 0, cr: col.r * (o.hot || 1), cg: col.g * (o.hot || 1), cb: col.b * (o.hot || 1), a: o.a ?? 1, grow: o.grow || 0, floor: o.floor, flip: kind === 'conf' }); }
  }
  hearts(p, n = 6) { this.emit('heart', p, { n, c: '#ff5a86', up: 1, v: .6, s: .26, life: 1.5, wob: 1, spread: .4 }); }
  stars(p, n = 10) { this.emit('star', p, { n, c: '#ffd447', up: 1.6, v: 1.6, g: -3, s: .22, spin: 4, spread: .3, hot: 1.3 }); }
  confetti(p, n = 60) { this.emit('conf', p, { n, c: 'party', up: 4.4, v: 2.6, g: -4.5, s: .13, spin: 8, life: 2.6, spread: .5 }); }
  puff(p, c = '#ffffff', n = 8, o = {}) { this.emit('puff', p, { n, c, up: .5, v: .9, s: .5, life: .9, grow: 1.2, a: .7, ...o }); }
  update(dt) {
    const P = this.p; let j = 0; const a = this.aP.array, c = this.aC.array, r = this.aR.array;
    for (let i = 0; i < P.length; i++) { const p = P[i]; p.t += dt; if (p.t >= p.life) continue; p.vy += p.g * dt; const d = p.g ? .6 : 1.2; p.vx *= 1 - d * dt; p.vz *= 1 - d * dt; if (!p.g) p.vy *= 1 - .5 * dt; p.x += (p.vx + (p.wob ? Math.sin(p.t * 4 + i) * .35 * p.wob : 0)) * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.floor !== undefined && p.y < p.floor) { p.y = p.floor; p.vy *= -.35; p.vx *= .6; p.vz *= .6; } p.r += p.vr * dt; P[j] = p; const k = p.t / p.life, o = j * 4, s = Math.min(1, p.t * 9) * p.s * (1 + p.grow * k); a[o] = p.x; a[o + 1] = p.y; a[o + 2] = p.z; a[o + 3] = s; c[o] = p.cr; c[o + 1] = p.cg; c[o + 2] = p.cb; c[o + 3] = p.a * Math.min(1, (1 - k) * 3); r[j * 3] = p.r; r[j * 3 + 1] = p.cell; r[j * 3 + 2] = p.flip ? Math.abs(Math.cos(p.t * 9 + i)) + .1 : 1; j++; }
    P.length = j; this.g.instanceCount = j; this.mesh.visible = j > 0; if (j) { this.aP.needsUpdate = this.aC.needsUpdate = this.aR.needsUpdate = true; }
  }
  clear() { this.p.length = 0; }
}
