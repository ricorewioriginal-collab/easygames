/* AERU – Kulisse und Leben: ferne Bergketten und schwebende Inseln hinter dem Bergring, Vogelschwärme,
   Blütenfalter über den Wiesen, springende Fische. Nur Schmuck – keine Kollision, kein Einfluss auf Spielstand. */
import * as T from 'three';
import { fbm, rng, uTime } from './kit.js';
const { sin, cos, abs, min, max, hypot, atan2, PI, floor } = Math;
const mixC = (a, b, t) => new T.Color(a).lerp(new T.Color(b), t);

export class Leben {
  constructor(G, W, th, L, parent) {
    this.G = G; this.W = W; this.th = th; this.g = new T.Group(); this.g.name = 'leben'; parent.add(this.g); this.r = rng((L.seed || 7) * 31 + 5); this.t = 0;
    const Q = G.Q, lowQ = !Q.shadow; this.kulisse(L, lowQ); this.inseln(L, lowQ); if (L.theme !== 'zitadelle') this.wolken(L, lowQ);
    if (!(th.stars >= 1) && L.theme !== 'zitadelle') this.voegel(lowQ ? 8 : 16);
    if (th.grass && L.kind !== 'flight') this.falter(lowQ ? 14 : 30);
    if (W.waterY > -90 && th.waterK !== 'gift' && th.waterK !== 'eis' && th.waterK !== 'lava') this.fische();
  }
  /* ---------- Ferne Bergketten: drei Lagen, je weiter desto blasser (Luftperspektive), Schneekappen in kalten Welten */
  kulisse(L, lowQ) {
    const th = this.th, R = this.W.S / 2, fog = th.fog[0], hor = th.sky[1], base = th.stone || '#a09080', green = th.leaf || '#5a8a3a', snow = th.snow || 0, y0 = (L.sea ? (L.seaY ?? -14) : (this.W.waterY > -90 ? this.W.waterY : (L.base?.h ?? 0))) - 30;
    const lagen = lowQ ? 2 : 3, segs = lowQ ? 160 : 260;
    for (let li = 0; li < lagen; li++) {
      const rad = R * (1.45 + li * 0.75), hiB = (L.sea ? 24 : 34) + li * 14, amp = 30 + li * 16, f = 5 + li * 2, off = li * 13.7 + (L.seed || 1);
      const near = mixC(mixC(base, green, 0.35).getHex(), fog, 0.28 + li * 0.2), far = mixC(near.getHex(), hor, 0.35), top = mixC(snow > 0.2 ? '#f4f8ff' : mixC(base, hor, 0.3).getHex(), fog, 0.2 + li * 0.18);
      const P = [], C = [], I = []; const rows = 3;
      for (let i = 0; i <= segs; i++) {
        const a = i / segs * PI * 2, ca = cos(a), sa = sin(a), rid = 1 - abs(fbm(ca * f + off, sa * f - off) * 2 - 1), rid2 = 1 - abs(fbm(ca * f * 3.1 + off * 2, sa * f * 3.1) * 2 - 1);
        const h = y0 + 30 + hiB + amp * (rid * rid * 0.85 + rid2 * 0.2) + 14 * fbm(ca * 1.3 + off, sa * 1.3);
        const rr = rad * (1 + (fbm(ca * 2 + off, sa * 2) - 0.5) * 0.18);
        for (let k = 0; k < rows; k++) { const u = k / (rows - 1), y = y0 + (h - y0) * u, rk = rr - u * 8; P.push(ca * rk, y, sa * rk); const c = u > 0.82 && (snow > 0.2 || li === lagen - 1 && h - y0 > hiB + amp * 0.6) ? top : mixC(far.getHex(), near.getHex(), u); C.push(c.r, c.g, c.b); }
      }
      for (let i = 0; i < segs; i++) for (let k = 0; k < rows - 1; k++) { const a = i * rows + k, b = a + rows; I.push(a, b, a + 1, a + 1, b, b + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I);
      const m = new T.MeshBasicMaterial({ vertexColors: true, fog: false, side: T.DoubleSide, depthWrite: true }); const me = new T.Mesh(g, m); me.userData.own = 1; me.userData.ownMat = 1; me.renderOrder = -5 + li; me.frustumCulled = false; this.g.add(me);
    }
  }
  /* ---------- Quellwolken: hohe Türme aus weichen Ballen am Horizont, oben sonnig, unten kühl */
  wolken(L, lowQ) {
    const th = this.th, r = this.r, R = this.W.S / 2, n = lowQ ? 8 : 15, B = [], y0 = (L.sea ? (L.seaY ?? -14) : 0) + 34; const g = new T.IcosahedronGeometry(1, lowQ ? 2 : 3);
    for (let i = 0; i < n; i++) { const a = (i + r() * 0.7) / n * PI * 2, d = R * (2.1 + r() * 1.1), w = 60 + r() * 80, h = 34 + r() * 62, k = 11 + (r() * 9 | 0), y = y0 + r() * 46; for (let j = 0; j < k; j++) { const u = (r() + r()) - 1, t = r() * (1 - abs(u)) , s = (0.2 + 0.2 * (1 - abs(u)) * (1 - t * 0.55) + r() * 0.07) * w * 0.62; B.push([cos(a) * d - sin(a) * u * w, y + t * h, sin(a) * d + cos(a) * u * w, s]); } }
    const dunkel = th.stars >= 0.6, hell = dunkel ? mixC(th.sky[1], '#ffffff', 0.45) : mixC(th.sun[0], '#ffffff', 0.55), sch = mixC(mixC(th.sky[0], th.sky[1], 0.55), '#ffffff', dunkel ? 0.05 : 0.3);
    const m = new T.ShaderMaterial({ fog: false, uniforms: { uS: { value: this.G.sunDir.clone().normalize() }, cL: { value: hell }, cD: { value: sch }, cH: { value: new T.Color(th.sky[1]) } }, vertexShader: 'varying vec3 vN,vP; varying float vF; void main(){ vec4 w=instanceMatrix*vec4(position,1.0); vec3 q=w.xyz*0.11; float d=sin(q.x+sin(q.y*1.3))*sin(q.y*1.1+q.z)*0.5+sin(q.x*2.3+q.z*1.7)*sin(q.y*2.1)*0.25; w.xyz+=normalize(mat3(instanceMatrix)*normal)*d*length(instanceMatrix[0].xyz)*0.2; vN=normalize(mat3(instanceMatrix)*normal+vec3(0.0,0.15,0.0)); vP=w.xyz; w=modelMatrix*w; vF=pow(1.0-abs(dot(normalize(cameraPosition-w.xyz),vN)),2.5); gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: 'uniform vec3 uS,cL,cD,cH; varying vec3 vN,vP; varying float vF; void main(){ vec3 n=normalize(vN); float l=smoothstep(-0.35,0.85,dot(n,uS)*0.6+n.y*0.55); vec3 c=mix(cD,cL,l); c=mix(c,cH,clamp(vF*0.55+smoothstep(70.0,10.0,vP.y)*0.5,0.0,0.85)); gl_FragColor=vec4(c,1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    const I = this.wolk = new T.InstancedMesh(g, m, B.length), M = new T.Matrix4(); B.forEach((b, i) => { M.makeScale(b[3], b[3] * 0.82, b[3]).setPosition(b[0], b[1], b[2]); I.setMatrixAt(i, M); }); I.frustumCulled = false; I.renderOrder = -4; I.userData.own = 1; I.userData.ownMat = 1; this.g.add(I);
  }
  /* ---------- Schwebende Inseln am Himmel (Fels unten, Wiese und Bäume oben), wiegen sich sacht */
  inseln(L, lowQ) {
    const th = this.th, r = this.r, R = this.W.S / 2, fog = th.fog[0], n = lowQ ? 4 : 7, rock = new T.ConeGeometry(1, 1.8, 9, 3), top = new T.CylinderGeometry(1.04, 1, 0.22, 10), tree = new T.IcosahedronGeometry(0.3, 1), fall = new T.PlaneGeometry(0.18, 2.4);
    const mr = new T.MeshLambertMaterial({ color: mixC(th.stone || '#a09080', fog, 0.45), fog: false, flatShading: true }), mg = new T.MeshLambertMaterial({ color: mixC(th.grass || th.leaf || '#6aa040', fog, 0.3), fog: false }), mt = new T.MeshLambertMaterial({ color: mixC(th.leaf || '#4a8a3a', fog, 0.32), fog: false, flatShading: true }), mw = new T.MeshBasicMaterial({ color: '#e8f8ff', transparent: true, opacity: 0.55, fog: false, depthWrite: false });
    for (const m of [mr, mg, mt]) { m.emissive = m.color.clone().multiplyScalar(0.45); } for (const m of [mr, mg, mt, mw]) m.userData.leben = 1;
    this.isl = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2 + r() * 0.6, d = R * (1.35 + r() * 0.7), s = 12 + r() * 16, y = 62 + r() * 46 + (L.sea ? (L.seaY ?? -14) + 14 : 0), g = new T.Group();
      const k = new T.Mesh(rock, mr); k.rotation.x = PI; k.position.y = -0.9; g.add(k); const t = new T.Mesh(top, mg); t.position.y = 0.05; g.add(t);
      for (let j = 0; j < 3 + (r() * 4 | 0); j++) { const b = new T.Mesh(tree, mt), q = r() * PI * 2, e = r() * 0.7; b.position.set(cos(q) * e, 0.5, sin(q) * e); b.scale.setScalar(0.7 + r() * 0.6); g.add(b); }
      if (r() < 0.5 && !th.snow) { const w = new T.Mesh(fall, mw); w.position.set(0.9, -1.1, 0); w.rotation.y = PI / 2; g.add(w); }
      g.scale.setScalar(s); g.position.set(cos(a) * d, y, sin(a) * d); g.rotation.y = r() * 6; this.g.add(g); this.isl.push({ g, y, ph: r() * 6 });
    }
    for (const geo of [rock, top, tree, fall]) this.g.userData['geo' + geo.uuid] = geo; this.geos = [rock, top, tree, fall]; this.mats = [mr, mg, mt, mw];
  }
  /* ---------- Vogelschwärme: kreisen in kleinen Gruppen über der Welt, Flügel schlagen im Shader */
  voegel(n) {
    const r = this.r, R = this.W.S / 2, P = new Float32Array([0, 0, 0.18, -0.7, 0.08, -0.1, 0, 0, -0.12, 0, 0, 0.18, 0.7, 0.08, -0.1, 0, 0, -0.12]), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.computeVertexNormals();
    const m = new T.MeshBasicMaterial({ color: this.th.stars ? '#3a3050' : '#2a2a30', side: T.DoubleSide }); m.onBeforeCompile = s => { s.uniforms.uT = uTime; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y += abs(position.x) * sin(uT * 11.0 + float(gl_InstanceID) * 1.7) * 0.75;'); }; m.customProgramCacheKey = () => 'ae-vogel';
    const I = this.birds = new T.InstancedMesh(g, m, n); I.frustumCulled = false; I.userData.own = 1; I.userData.ownMat = 1; this.g.add(I); this.bl = [];
    const groups = max(2, floor(n / 4)); const cs = []; for (let k = 0; k < groups; k++) cs.push({ x: (r() * 2 - 1) * R * 0.6, z: (r() * 2 - 1) * R * 0.6, rad: 18 + r() * 30, h: 22 + r() * 22 + (this.W.waterY > -90 ? this.W.waterY : 0), sp: (0.12 + r() * 0.1) * (r() < 0.5 ? -1 : 1), ph: r() * 6 });
    for (let i = 0; i < n; i++) { const c = cs[i % groups]; this.bl.push({ c, o: (i / groups | 0) * 0.09 + r() * 0.03, dy: (r() - 0.5) * 3, dr: (r() - 0.5) * 4, s: 0.9 + r() * 0.5 }); }
  }
  /* ---------- Blütenfalter: flattern dicht über Blumenwiesen, fliehen vor Aeru */
  falter(n) {
    const r = this.r, W = this.W, R = W.S / 2, spots = [];
    for (let i = 0; i < 400 && spots.length < n; i++) { const x = (r() * 2 - 1) * R * 0.75, z = (r() * 2 - 1) * R * 0.75, N = W.N, gi = min(N - 1, max(0, floor((x - W.o) / W.res))) + min(N - 1, max(0, floor((z - W.o) / W.res))) * N; if (W.W[gi * 4] > 0.2 || W.W[gi * 4 + 1] > 0.2) continue; const h = W.terrain(x, z); if (h < W.waterY + 0.4) continue; spots.push([x, h, z]); }
    if (!spots.length) return;
    const P = new Float32Array([0, 0, 0, -0.16, 0, 0.1, -0.14, 0, -0.12, 0, 0, 0, 0.16, 0, 0.1, 0.14, 0, -0.12]), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setIndex([0, 1, 2, 3, 5, 4]);
    const m = new T.MeshBasicMaterial({ side: T.DoubleSide }); m.onBeforeCompile = s => { s.uniforms.uT = uTime; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat fl = sin(uT * 18.0 + float(gl_InstanceID) * 2.3); transformed.y += abs(position.x) * fl * 0.9; transformed.x *= 0.55 + 0.45 * abs(cos(uT * 18.0 + float(gl_InstanceID) * 2.3));'); }; m.customProgramCacheKey = () => 'ae-falter';
    const I = this.fl = new T.InstancedMesh(g, m, spots.length), pal = ['#ff7ab8', '#7ac8ff', '#ffb040', '#ffffff', '#c890ff', '#ffe060'], c = new T.Color(); I.frustumCulled = false; I.userData.own = 1; I.userData.ownMat = 1; this.g.add(I);
    this.fls = spots.map((p, i) => { I.setColorAt(i, c.set(pal[(r() * pal.length) | 0])); return { hx: p[0], hz: p[2], x: p[0], z: p[2], y: p[1] + 0.6, ph: r() * 6, sp: 0.6 + r() * 0.6, flee: 0, ax: 0, az: 0 }; }); I.instanceColor.needsUpdate = true;
  }
  /* ---------- Fische: springen ab und zu im Bogen aus dem Wasser */
  fische() {
    const r = this.r, W = this.W, R = W.S / 2, spots = []; for (let i = 0; i < 600 && spots.length < 24; i++) { const x = (r() * 2 - 1) * R * 0.85, z = (r() * 2 - 1) * R * 0.85; if (W.terrain(x, z) < W.waterY - 0.8 && W.terrain(x + 2, z) < W.waterY - 0.5 && W.terrain(x, z + 2) < W.waterY - 0.5) spots.push([x, z]); }
    if (!spots.length) return; this.fspots = spots;
    const g = new T.SphereGeometry(0.25, 8, 6); g.scale(0.55, 0.6, 1.5); const tail = new T.ConeGeometry(0.18, 0.3, 4); tail.rotateX(-PI / 2); tail.translate(0, 0, -0.45);
    const m = new T.MeshStandardMaterial({ color: '#f0a040', roughness: 0.35, metalness: 0.3 }); this.fish = [];
    for (let i = 0; i < 2; i++) { const f = new T.Group(), a = new T.Mesh(g, m), b = new T.Mesh(tail, m); f.add(a, b); f.visible = false; this.g.add(f); this.fish.push({ f, t: -1 - r() * 4, d: 1 }); }
    this.geos = (this.geos || []).concat([g, tail]); this.mats = (this.mats || []).concat([m]);
  }
  update(dt, cam, hero) { if (this.wolk) this.wolk.rotation.y += dt * 0.0012;
    const t = this.t += dt, M = new T.Matrix4(), Qn = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), S = new T.Vector3();
    if (this.isl) for (const s of this.isl) { s.g.position.y = s.y + sin(t * 0.3 + s.ph) * 1.2; s.g.rotation.y += dt * 0.01; }
    if (this.birds) { const I = this.birds; this.bl.forEach((b, i) => { const c = b.c, a = c.ph + t * c.sp - b.o * Math.sign(c.sp) * 6, rr = c.rad + b.dr; V.set(c.x + cos(a) * rr, c.h + b.dy + sin(t * 0.7 + i) * 0.8, c.z + sin(a) * rr); const yaw = atan2(-sin(a), cos(a)) * 1 + (c.sp > 0 ? 0 : PI); M.compose(V, Qn.setFromEuler(E.set(0, yaw, sin(t + i) * 0.15)), S.setScalar(b.s * 1.6)); I.setMatrixAt(i, M); }); I.instanceMatrix.needsUpdate = true; }
    if (this.fl && hero) { const I = this.fl, W = this.W, hp = hero.pos; this.fls.forEach((f, i) => { const dx = f.x - hp.x, dz = f.z - hp.z, d = hypot(dx, dz); if (d < 3.5) { f.flee = 1.4; f.ax = dx / (d || 1); f.az = dz / (d || 1); } if (f.flee > 0) { f.flee -= dt; f.x += f.ax * dt * 4; f.z += f.az * dt * 4; } else { f.x += (f.hx + sin(t * f.sp + f.ph) * 2.2 - f.x) * min(1, dt * 0.8); f.z += (f.hz + cos(t * f.sp * 0.8 + f.ph) * 2.2 - f.z) * min(1, dt * 0.8); } const gy = W.terrain(f.x, f.z), ty = gy + 0.5 + (f.flee > 0 ? 1.6 : 0.3) + sin(t * 2.2 + f.ph) * 0.25; f.y += (ty - f.y) * min(1, dt * 3); const yaw = t * f.sp + f.ph; M.compose(V.set(f.x, f.y, f.z), Qn.setFromEuler(E.set(0.2, yaw, 0)), S.setScalar(1.3)); I.setMatrixAt(i, M); }); I.instanceMatrix.needsUpdate = true; }
    if (this.fish) for (const k of this.fish) { k.t += dt; if (k.t < 0) continue; if (!k.s) { const p = this.fspots[(this.r() * this.fspots.length) | 0], a = this.r() * 6; k.s = { x: p[0], z: p[1], a, L: 2.2 + this.r() * 1.5, H: 1.1 + this.r() * 0.8 }; k.t = 0; k.f.visible = true; this.splash(k.s.x, k.s.z, hero); }
      const u = k.t / 1.0, s = k.s; if (u >= 1) { this.splash(s.x + sin(s.a) * s.L, s.z + cos(s.a) * s.L, hero); k.f.visible = false; k.s = null; k.t = -2 - this.r() * 6; continue; }
      const x = s.x + sin(s.a) * s.L * u, z = s.z + cos(s.a) * s.L * u, y = this.W.waterY + 4 * s.H * u * (1 - u) - 0.2; k.f.position.set(x, y, z); k.f.rotation.set(-(1 - 2 * u) * 1.1, s.a, 0); }
  }
  splash(x, z, hero) { const G = this.G, y = this.W.waterY + 0.05; G.fx.ring(x, y, z, 1.1, '#e8fbff', { d: 0.5, a: 0.6 }); G.fx.dust(x, y, z, 5, 0.6, '#e8f8ff'); if (hero && hypot(hero.pos.x - x, hero.pos.z - z) < 22) G.sfx('platsch', 0.15); }
  dispose() { for (const g of this.geos || []) g.dispose(); for (const m of this.mats || []) m.dispose(); }
}
