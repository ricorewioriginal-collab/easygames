/* Unterwasser-Stimmung (Welten 37–40 und das Meerkönigreich): wandernde Lichtmuster (Kaustik) im Material, Lichtstrahlen von oben, Blasen und Schwebeteilchen,
   Fischschwärme, die Zotik ausweichen, und größere Korallen/Muscheln/Felsen je Welt in eigenen Formen. Alles Instanzen/Punkte/Shader, kein zusätzliches echtes Licht. */
import * as T from 'three';
import { GLTFLoader } from './glb.js';
export function createTiefe(scene, touch) {
  const U = { sT: { value: 0 }, sA: { value: 0 }, sC: { value: new T.Color(.5, .85, 1) } };
  const grp = new T.Group(); grp.visible = false; grp.frustumCulled = false; scene.add(grp);
  const done = new WeakSet(); let act = false, cfg = null, scanT = -9, tm = 0, cell = [1e9, 1e9];
  const h2 = (a, b, s) => { const x = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return x - Math.floor(x) };
  const rgb = (c, k = 1) => new T.Color(Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k));

  /* ---- Kaustik: Lichtnetz auf allen nach oben zeigenden Flächen, wandert langsam ---- */
  function patch(m) {
    if (done.has(m) || !m.isMeshStandardMaterial || m.skinning || m.transparent || m.isShaderMaterial || m.userData.eyes) return; done.add(m);
    const prev = m.onBeforeCompile, pk = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : () => '';
    m.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r); Object.assign(sh.uniforms, U);
      sh.vertexShader = 'varying vec3 vCW;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
  { vec4 cw = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    cw = instanceMatrix * cw;
  #endif
    vCW = (modelMatrix * cw).xyz; }`);
      sh.fragmentShader = 'uniform float sT; uniform float sA; uniform vec3 sC; varying vec3 vCW;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  if (sA > .01) { vec3 wn = inverseTransformDirection(normal, viewMatrix); float up = smoothstep(.2, .85, wn.y);
    vec2 p = vCW.xz * .42; float t = sT * .55;
    float a = sin(p.x * 2.7 + t + 1.7 * sin(p.y * 1.9 + t * 1.2)) * sin(p.y * 2.9 - t * .8 + 1.5 * sin(p.x * 2.1 - t));
    float b = sin(p.x * 4.3 - t * 1.3 + 2.0 * sin(p.y * 3.3 + t)) * sin(p.y * 4.1 + t * 1.1 + 1.7 * sin(p.x * 3.7 + t * .7));
    float c = pow(1.0 - abs(a), 7.0) * .8 + pow(1.0 - abs(b), 9.0) * .6;
    float d = smoothstep(55.0, 8.0, length(vCW.xz - cameraPosition.xz));
    totalEmissiveRadiance += sC * c * up * sA * d * .4; }`);
    };
    m.customProgramCacheKey = () => pk() + '|sea'; m.needsUpdate = true;
  }
  function scan() { scene.traverse(o => { if (!o.isMesh || o.isPoints) return; const mt = o.material; if (Array.isArray(mt)) mt.forEach(patch); else patch(mt) }) }

  /* ---- Blasen und Schwebeteilchen: Punkte, die im Shader um Zotik herum aufsteigen/treiben ---- */
  const PC = { value: new T.Vector3() }, PT = { value: 0 };
  function points(n, box, speed, size, bubble, col) {
    const g = new T.BufferGeometry(), a = new Float32Array(n * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('a', new T.BufferAttribute(a, 4));
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { pc: PC, t: PT, box: { value: new T.Vector3(...box) }, sp: { value: speed }, sz: { value: size }, col: { value: new T.Color(col) } },
      vertexShader: `uniform vec3 pc, box; uniform float t, sp, sz; attribute vec4 a; varying float vA;
        void main() { vec3 p = a.xyz * box; p.y += t * sp * (.55 + a.w); p.x += sin(t * .6 + a.w * 30.0) * .7; p.z += cos(t * .5 + a.z * 30.0) * .7;
          p = mod(p - pc + box * .5, box) + pc - box * .5; vec4 mv = viewMatrix * vec4(p, 1.0); vA = smoothstep(0.0, 4.0, -mv.z) * smoothstep(box.x * .5, box.x * .3, length(p.xz - pc.xz));
          gl_PointSize = clamp(sz * (.5 + a.w) * 520.0 / max(.5, -mv.z), 1.5, 34.0); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 col; varying float vA; void main() { float d = length(gl_PointCoord - .5);
        ${bubble ? 'float al = smoothstep(.5, .44, d) * (.18 + .82 * smoothstep(.26, .44, d)); al += smoothstep(.12, .0, length(gl_PointCoord - vec2(.35, .65))) * .6;' : 'float al = smoothstep(.5, .0, d) * .55;'}
        gl_FragColor = vec4(col * al * vA, al * vA); }` });
    const p = new T.Points(g, m); p.frustumCulled = false; p.renderOrder = 4; grp.add(p); return p;
  }
  const bub = points(touch ? 70 : 130, [34, 16, 34], 1.1, .05, true, 0xcff4ff), snow = points(touch ? 120 : 220, [40, 16, 40], .06, .03, false, 0xaadfff);

  /* ---- Lichtstrahlen von oben ---- */
  const nS = touch ? 5 : 8, shafts = [], sg = new T.CylinderGeometry(1.4, 4.2, 38, 8, 1, true); sg.translate(0, 19, 0);
  const sm = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { col: { value: new T.Color(.6, .9, 1) }, t: PT },
    vertexShader: 'varying vec2 vU; varying float vF; void main() { vU = uv; vec3 n = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vF = pow(abs(dot(n, normalize(-mv.xyz))), 1.5); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 col; uniform float t; varying vec2 vU; varying float vF; void main() { float a = pow(vU.y, 1.6) * vF * .34 * (.7 + .3 * sin(t * .6 + vU.x * 12.0)); gl_FragColor = vec4(col * a, a); }' });
  for (let i = 0; i < nS; i++) { const m = new T.Mesh(sg, sm); m.frustumCulled = false; m.renderOrder = 3; grp.add(m); shafts.push(m) }

  /* ---- Modelle (Blender, tools/tiefe/bau.py): Fische und Bewuchs, einmal laden ---- */
  const GEO = {}; let loaded = null;
  const load = () => loaded || (loaded = new Promise(res => new GLTFLoader().load('models/tiefe/tiefe.glb', g => { g.scene.traverse(o => { if (o.isMesh) { const ge = o.geometry.clone(); if (!/^fisch/.test(o.name)) ge.rotateX(-Math.PI / 2); GEO[o.name] = ge } }); res(GEO) }, null, () => res(GEO))));
  const FT = { value: 0 };   /* Zeit für den Schwanzschlag */
  const bodyMat = (o = {}) => { const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: o.r ?? .6, metalness: o.m ?? 0, side: o.side || T.FrontSide });
    m.onBeforeCompile = sh => { sh.uniforms.sT = U.sT; sh.uniforms.sA = U.sA; sh.uniforms.sC = U.sC; sh.uniforms.ft = FT;
      if (o.fish) sh.vertexShader = 'uniform float ft;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
  { float ph = instanceMatrix[3].x * .7 + instanceMatrix[3].z * .5; float tw = 1.0 - smoothstep(-.9, .75, position.z);   /* Schwanzschlag: Körper schlängelt sich, am Schwanz am stärksten */
    transformed.x += sin(ft * 9.0 + ph - position.z * 4.5) * .16 * tw * tw; }`);
      if (o.glow) sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  totalEmissiveRadiance += vec3(1.0, .42, .08) * smoothstep(.3, .85, vColor.r - vColor.b * 1.4) * ${o.glow.toFixed(2)};`) };
    m.customProgramCacheKey = () => 'tf' + (o.fish ? 'f' : '') + (o.glow ? 'g' : ''); return m };

  /* ---- Fischschwärme: je Welt zwei bis drei Arten, kleine Körper, Schwanzschlag im Shader, weichen Zotik aus ---- */
  const SCH = {
    37: [['fisch_scheibe', 1, 1, 1], ['fisch_rund', 1, 1, 1], ['fisch_schlank', 1, .95, .8]],
    38: [['fisch_schlank', .6, .85, 1.3], ['fisch_scheibe', .55, .75, 1.5], ['fisch_schlank', 1.2, 1, 1.4]],
    39: [['fisch_rund', 1.2, .4, .3], ['fisch_schlank', .5, .42, .5], ['fisch_scheibe', 1.4, .8, .3]],
    40: [['fisch_schlank', 1.1, 1, 1.5], ['fisch_scheibe', 1.3, 1.2, 1.7], ['fisch_rund', .9, .9, 1.6]],
    23: [['fisch_rund', 1, 1, 1], ['fisch_scheibe', 1, .5, .7], ['fisch_schlank', 1, 1, 1]]
  };
  const per = touch ? 12 : 16, nSch = 3, nF = nSch * per; let schools = [];
  const fp = Array.from({ length: nF }, () => new T.Vector3()), fd = new Float32Array(nF), fsz = new Float32Array(nF).map(() => .2 + Math.random() * .13), fyaw = new Float32Array(nF);
  const eu = new T.Euler(), fq = new T.Quaternion(), fm = new T.Matrix4(), fs = new T.Vector3(), tp = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  function mkFish() {
    for (const m of schools) { grp.remove(m); m.dispose() } schools = []; const P = SCH[cfg.n]; if (!P) return;
    P.forEach((sp, k) => { const g = GEO[sp[0]]; if (!g) return; const m = new T.InstancedMesh(g, bodyMat({ fish: 1, r: .45 }), per); m.frustumCulled = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      for (let i = 0; i < per; i++) m.setColorAt(i, new T.Color(sp[1], sp[2], sp[3]).multiplyScalar(.85 + Math.random() * .3)); grp.add(m); schools.push(m) })
  }

  /* ---- Bewuchs am Wegrand: je Welt eigene Formen (Blender-Modelle) ---- */
  const PRE = {   /* tall/low: Modellname, Größe von/bis, Tönung A/B */
    37: { tall: ['schilf', .9, 1.5, [1, 1, 1], [1.1, 1, .8]], low: ['muschel', .6, 1.3, [1, 1, 1], [1, .85, .8]], dens: [.5, .3] },
    38: { tall: ['roehren', .8, 1.5, [1, 1, 1], [1.1, .9, 1.2]], low: ['faecher', .8, 1.5, [1, 1, 1], [.85, .95, 1.2]], dens: [.4, .35] },
    39: { tall: ['schlot', .6, 1.3, [1, 1, 1], [1.1, .9, .8]], low: ['lavastein', .5, 1.2, [1, 1, 1], [1, 1, 1]], dens: [.36, .3], glow: 1.4 },
    40: { tall: ['kristall', .9, 1.7, [.9, .95, 1.2], [1.2, 1, 1.4]], low: ['muschel', .7, 1.4, [.8, .85, 1.3], [1, .9, 1.4]], dens: [.4, .3], metal: .55 },
    23: { tall: ['geweih', 1.0, 1.8, [1, 1, 1], [1, .85, .85]], low: ['hirnkoralle', .7, 1.5, [1, 1, 1], [1.1, .9, .9]], dens: [.5, .35] }
  };
  const DR = 38, DC = 6.5, DN = Math.ceil(DR * 2 / DC) | 0; let tall = null, low = null;
  function mkDecor() {
    for (const o of [tall, low]) if (o) { grp.remove(o); o.dispose() } tall = low = null;
    const P = PRE[cfg.n]; if (!P || !GEO[P.tall[0]] || !GEO[P.low[0]]) return;
    const gl = P.glow, mt = P.metal || 0;
    tall = new T.InstancedMesh(GEO[P.tall[0]], bodyMat({ r: mt ? .25 : .6, m: mt, glow: gl && P.tall[0] === 'schlot' ? gl : 0, side: T.DoubleSide }), DN * DN);
    low = new T.InstancedMesh(GEO[P.low[0]], bodyMat({ r: mt ? .3 : .6, m: mt * .6, glow: gl ? gl : 0, side: T.DoubleSide }), DN * DN);
    for (const o of [tall, low]) { o.frustumCulled = false; grp.add(o) }
    cell = [1e9, 1e9];
  }
  const dq = new T.Quaternion(), dp = new T.Vector3(), ds = new T.Vector3(), dm = new T.Matrix4(), cc = new T.Color();
  function fill(pl, hgt) {
    const P = PRE[cfg.n]; if (!P || !tall) return; const ci = Math.floor(pl.x / DC), ck = Math.floor(pl.z / DC), half = DN / 2 | 0;
    const ta = new T.Color(...P.tall[3]), tb = new T.Color(...P.tall[4]), la = new T.Color(...P.low[3]), lb = new T.Color(...P.low[4]);
    for (let dx = -half; dx < half; dx++) for (let dz = -half; dz < half; dz++) {
      const cx = ci + dx, cz = ck + dz, slot = (((cx % DN) + DN) % DN) * DN + (((cz % DN) + DN) % DN), r1 = h2(cx, cz, 1), r2 = h2(cx, cz, 2), r3 = h2(cx, cz, 3), r4 = h2(cx, cz, 4), r5 = h2(cx, cz, 5);
      const x = (cx + r1) * DC, z = (cz + r2) * DC, d = Math.hypot(x - pl.x, z - pl.z), fade = d > DR * .6 ? Math.max(0, 1 - (d - DR * .6) / (DR * .4)) : (d < 3.5 ? d / 3.5 : 1), y = hgt(x, z);
      const okT = r3 < P.dens[0] && fade > 0, okL = !okT && r4 < P.dens[1] && fade > 0;
      dq.setFromAxisAngle(up, r5 * 6.283);
      const sT = (P.tall[1] + r4 * (P.tall[2] - P.tall[1])) * fade * (okT ? 1 : 0); dp.set(x, y - .05, z); ds.set(sT * (.85 + r2 * .3), sT * (.9 + r1 * .3), sT * (.85 + r1 * .3)); dm.compose(dp, dq, ds); tall.setMatrixAt(slot, dm); tall.setColorAt(slot, cc.copy(ta).lerp(tb, r5));
      const x2 = x + (r3 - .5) * 3, z2 = z + (r4 - .5) * 3, sL = (P.low[1] + r5 * (P.low[2] - P.low[1])) * fade * (okL ? 1 : 0); dp.set(x2, hgt(x2, z2) - .04, z2); ds.setScalar(sL); dm.compose(dp, dq, ds); low.setMatrixAt(slot, dm); low.setColorAt(slot, cc.copy(la).lerp(lb, r3));
    }
    for (const o of [tall, low]) { o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true }
  }

  return {
    get active() { return act },
    /** n: Weltnummer (0 = aus), a: Atmosphäre der Welt (hor/aur/gr in 0..1) */
    set(n, a) {
      act = n > 0; grp.visible = act; U.sA.value = act ? 1 : 0; if (!act) { cfg = null; return }
      cfg = { n }; if (a) { const h = a.hor || [.3, .5, .6], u = a.aur || h; U.sC.value.setRGB(Math.min(1, .35 + u[0] * 1.3), Math.min(1, .55 + u[1] * 1.1), Math.min(1, .7 + u[2] * 1.0)); sm.uniforms.col.value.copy(U.sC.value).multiplyScalar(.9);
      }
      load().then(() => { if (cfg && cfg.n === n) { mkFish(); mkDecor(); scanT = -9 } }); return
    },
    update(dt, pl, hgt, camera) {
      if (!act) return; tm += dt; U.sT.value = tm; PT.value = tm; PC.value.set(pl.x, pl.y + 3, pl.z);
      if (tm - scanT > 2.5) { scanT = tm; scan() }
      for (let j = 0; j < nS; j++) { const m = shafts[j], a = j / nS * 6.283 + Math.floor(pl.x / 40) * .7, r = 7 + h2(j, 3, 9) * 22, x = pl.x + Math.sin(a) * r, z = pl.z + Math.cos(a) * r; m.position.set(x, hgt(x, z) - .5, z); m.rotation.z = .16; m.rotation.y = a; m.scale.set(.6 + h2(j, 1, 4) * .9, 1, .6 + h2(j, 1, 4) * .9) }
      let fx = pl.x - camera.position.x, fz = pl.z - camera.position.z; const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl;   /* Schwärme bleiben vor der Kamera im Bild */
      for (let s = 0; s < nSch; s++) { const a = s * 2.1 + tm * (.1 + s * .02), r = 4.5 + s * 2.2, cx = pl.x + fx * (9 + s * 3) + Math.cos(a) * r, cz = pl.z + fz * (9 + s * 3) + Math.sin(a * 1.3) * r, cy = Math.max(hgt(cx, cz), pl.y - 2) + 2.2 + Math.sin(tm * .3 + s) * 1.3;
        const sm2 = schools[s]; for (let k = 0; k < per; k++) { const i = s * per + k, p = fp[i], ph = i * 2.1;
          tp.set(cx + Math.sin(tm * .9 + ph) * 2.8 + Math.cos(tm * .4 + k) * 1.6, cy + Math.sin(tm * 1.1 + ph * 1.3) * 1.0, cz + Math.cos(tm * .8 + ph) * 2.8);
          const dx = tp.x - pl.x, dz = tp.z - pl.z, dy = tp.y - (pl.y + 1), dd = Math.hypot(dx, dy, dz), tgt = dd < 4.2 ? (4.2 - dd) * 1.1 : 0; fd[i] += (tgt - fd[i]) * Math.min(1, dt * 5);
          if (fd[i] > .01 && dd > .01) tp.addScaledVector(fs.set(dx, dy * .5, dz).normalize(), fd[i]);
          if (p.lengthSq() === 0) p.copy(tp); const ox = p.x, oy = p.y, oz = p.z; p.lerp(tp, Math.min(1, dt * 2.6));
          const vx = p.x - ox, vz = p.z - oz, vy = p.y - oy, sp = Math.hypot(vx, vz);   /* Schwarm schaut in Bewegungsrichtung */
          if (sp > .0015) { let da = Math.atan2(vx, vz) - fyaw[i]; da = Math.atan2(Math.sin(da), Math.cos(da)); fyaw[i] += da * Math.min(1, dt * 6) }
          if (!sm2) continue; fq.setFromEuler(eu.set(-Math.atan2(vy, Math.max(.001, sp)) * .6, fyaw[i], 0, 'YXZ')); fs.setScalar(fsz[i]); fm.compose(p, fq, fs); sm2.setMatrixAt(k, fm) }
        if (sm2) sm2.instanceMatrix.needsUpdate = true }
      FT.value = tm;
      const ci = Math.floor(pl.x / DC), ck = Math.floor(pl.z / DC); if (tall && (ci !== cell[0] || ck !== cell[1])) { cell = [ci, ck]; fill(pl, hgt) }
    }
  };
}
