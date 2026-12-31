'use strict';
/* Rounded, smooth-shaded character parts. World batches keep their existing art style.
   Geometry is merged into the same body/head/limb meshes: no per-eye draw calls. */
(function () {
  const T = THREE, cache = new Map(), matrix = new T.Matrix4(), normals = new T.Matrix3(),
    pos = new T.Vector3(), normal = new T.Vector3(), scale = new T.Vector3(), quat = new T.Quaternion(), euler = new T.Euler();
  function geometry(key, make) { if (!cache.has(key)) { const source = make(); const g = source.index ? source.toNonIndexed() : source; if (g !== source) source.dispose(); cache.set(key, g); } return cache.get(key); }
  BI.CharacterBatch = class extends BI.Batch {
    add(g, x, y, z, sx, sy, sz, color, rx = 0, ry = 0, rz = 0) {
      matrix.compose(pos.set(x, y, z), quat.setFromEuler(euler.set(rx, ry, rz, 'YXZ')), scale.set(sx, sy, sz)); normals.getNormalMatrix(matrix);
      /* Rechnung direkt auf den Zahlen statt über Vector3 – gleiche Werte, deutlich schnellerer Figurenbau beim Laden */
      const c = new T.Color(color), pa = g.attributes.position.array, na = g.attributes.normal.array, e = matrix.elements, m = normals.elements, P = this.p, N = this.n, C = this.c, cr = c.r, cg = c.g, cb = c.b;
      for (let i = 0; i < pa.length; i += 3) {
        const x = pa[i], y = pa[i + 1], z = pa[i + 2], a = na[i], b = na[i + 1], d = na[i + 2];
        P.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
        const nx = m[0] * a + m[3] * b + m[6] * d, ny = m[1] * a + m[4] * b + m[7] * d, nz = m[2] * a + m[5] * b + m[8] * d, l = Math.hypot(nx, ny, nz) || 1;
        N.push(nx / l, ny / l, nz / l); C.push(cr, cg, cb);
      }
    }
    sph(x, y, z, r, c, detail = 1, sx = 1, sy = 1, sz = 1) {
      /* detail 2 = große, nah gesehene Kugel (Kopf): feinere Rundung für eine glatte Silhouette */
      /* detail 3 = kleine, aber gut sichtbare Teile (Augen): rund statt achteckig */
      const mid = detail === 3 || (detail === 1 && r < .08), small = detail === 0 || r < .08, w = detail === 2 ? 24 : mid ? 12 : small ? 8 : 16, h = detail === 2 ? 16 : mid ? 8 : small ? 6 : 10;
      this.add(geometry('sphere' + w, () => new T.SphereGeometry(1, w, h)), x, y, z, r * sx, r * sy, r * sz, c);
    }
    cyl(x, y, z, rt, rb, h, c, seg = 8, rx = 0, ry = 0, rz = 0) {
      seg = Math.max(12, seg); this.add(geometry(['c', rt, rb, seg].join(':'), () => new T.CylinderGeometry(rt, rb, 1, seg)), x, y + h / 2, z, 1, h, 1, c, rx, ry, rz);
    }
    /* gedrehte, gestauchte Kugel (Flügel, Hasenohren, Krempen-Rollen) */
    ell(x, y, z, r, c, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) { this.add(geometry('sphere16', () => new T.SphereGeometry(1, 16, 10)), x, y, z, r * sx, r * sy, r * sz, c, rx, ry, rz); }
    box(x, y, z, w, h, d, c, ry = 0, rx = 0, rz = 0) {
      // Tiny badges stay flat. Major clothing forms get softened corners.
      const radius = Math.min(w, h, d) * .22;
      if (radius < .012) { super.box(x, y, z, w, h, d, c, ry, rx, rz); return; }
      const g = geometry(['round', w, h, d].join(':'), () => {
        const b = new T.BoxGeometry(w, h, d, 3, 3, 3), p = b.attributes.position, n = b.attributes.normal;
        const core = new T.Vector3(), v = new T.Vector3();
        for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); core.set(BI.clamp(v.x, -w/2+radius, w/2-radius), BI.clamp(v.y, -h/2+radius, h/2-radius), BI.clamp(v.z, -d/2+radius, d/2-radius)); v.sub(core).normalize(); n.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(radius).add(core); p.setXYZ(i, v.x, v.y, v.z); }
        return b;
      });
      this.add(g, x, y + h/2, z, 1, 1, 1, c, rx, ry, rz);
    }
    arc(cx, cy, cz, rx, ry, radius, color, start, end, segments = 10) {
      /* gleiche Bögen (Mund, Brauen) nur einmal berechnen – vorher bei jeder Figur neu, das war ein großer Teil der Bauzeit */
      const g = geometry(['arc', cx, cy, cz, rx, ry, radius, start, end, segments].join(':'), () => {
        const points = []; for (let i = 0; i <= segments; i++) { const a = start + (end-start)*i/segments; points.push(new T.Vector3(cx+Math.cos(a)*rx, cy+Math.sin(a)*ry, cz)); }
        return new T.TubeGeometry(new T.CatmullRomCurve3(points), segments, radius, 5, false);
      });
      this.add(g,0,0,0,1,1,1,color);
    }
    profile(x,y,z,points,depth,color){
      const key='profile:'+JSON.stringify(points);const g=geometry(key,()=>new T.LatheGeometry(points.map(p=>new T.Vector2(p[0],p[1])),20));this.add(g,x,y,z,1,1,depth,color);
    }
    /* ---- Neue Figuren (Next-Gen): glatte Hüllen aus Ringen. ring = [y, rx, rz, Farbe, cx, cz]; Farbwechsel = zwei Ringe auf gleicher Höhe ---- */
    hull(rings, seg = 18, pow = 2.3) {
      const R = rings.length, X = [], Y = [], Z = [];
      for (const r of rings) for (let k = 0; k < seg; k++) { const a = k / seg * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), e = 2 / pow; X.push((r[4] || 0) + Math.sign(s) * Math.pow(Math.abs(s), e) * r[1]); Y.push(r[0]); Z.push((r[5] || 0) + Math.sign(c) * Math.pow(Math.abs(c), e) * r[2]); }
      this.grid(X, Y, Z, R, seg, rings.map(r => r[3]));
    }
    /* Locke/Strähne: Weg aus Punkten [x,y,z], Breite w und Dicke d je Punkt, Außenrichtung o je Punkt; Farbe läuft von c0 (Ansatz) nach c1 (Spitze) */
    strand(pts, outs, w, d, c0, c1, seg = 7) {
      const X = [], Y = [], Z = [], n = pts.length, cols = [], A = new T.Color(c0), B = new T.Color(c1), dir = new T.Vector3(), out = new T.Vector3(), side = new T.Vector3();
      for (let i = 0; i < n; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; dir.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); out.set(outs[i][0], outs[i][1], outs[i][2]); side.crossVectors(dir, out).normalize(); out.crossVectors(side, dir).normalize();
        for (let k = 0; k < seg; k++) { const g = k / seg * Math.PI * 2, s = Math.sin(g) * w[i], c = Math.cos(g) * d[i]; X.push(pts[i][0] + side.x * s + out.x * c); Y.push(pts[i][1] + side.y * s + out.y * c); Z.push(pts[i][2] + side.z * s + out.z * c); }
        cols.push(A.clone().lerp(B, i / (n - 1)).getHex());
      }
      this.grid(X, Y, Z, n, seg, cols, true);
    }
    /* Gitter aus Ringen → Dreiecke mit weichen Normalen */
    grid(X, Y, Z, R, S, cols, cap) {
      const N = new Float32Array(R * S * 3), id = (r, k) => r * S + ((k + S) % S), P = this.p, NN = this.n, C = this.c;
      const same = (a, b) => Math.abs(X[a] - X[b]) + Math.abs(Y[a] - Y[b]) + Math.abs(Z[a] - Z[b]) < 1e-6;
      for (let r = 0; r < R; r++) { let cx = 0, cy = 0, cz = 0; for (let k = 0; k < S; k++) { cx += X[id(r, k)]; cy += Y[id(r, k)]; cz += Z[id(r, k)]; } cx /= S; cy /= S; cz /= S;
        for (let k = 0; k < S; k++) {
          const i = id(r, k); let u = r, v = r; while (v < R - 1 && same(id(v, k), i)) v++; while (u > 0 && same(id(u, k), i)) u--;
          const a = id(r, k - 1), b = id(r, k + 1), p = id(u, k), q = id(v, k), ux = X[b] - X[a], uy = Y[b] - Y[a], uz = Z[b] - Z[a], vx = X[q] - X[p], vy = Y[q] - Y[p], vz = Z[q] - Z[p];
          let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz); if (l < 1e-9) { nx = vx; ny = vy; nz = vz; l = Math.hypot(nx, ny, nz) || 1; }
          if (nx * (X[i] - cx) + ny * (Y[i] - cy) + nz * (Z[i] - cz) < 0) l = -l; N[i * 3] = nx / l; N[i * 3 + 1] = ny / l; N[i * 3 + 2] = nz / l;
        } }
      const cc = cols.map(h => new T.Color(h)), put = (i, r) => { P.push(X[i], Y[i], Z[i]); NN.push(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]); C.push(cc[r].r, cc[r].g, cc[r].b); };
      const tri = (a, ra, b, rb, c, rc) => { const e1x = X[b] - X[a], e1y = Y[b] - Y[a], e1z = Z[b] - Z[a], e2x = X[c] - X[a], e2y = Y[c] - Y[a], e2z = Z[c] - Z[a], nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x; if (nx * nx + ny * ny + nz * nz < 1e-14) return;
        const f = nx * (N[a * 3] + N[b * 3] + N[c * 3]) + ny * (N[a * 3 + 1] + N[b * 3 + 1] + N[c * 3 + 1]) + nz * (N[a * 3 + 2] + N[b * 3 + 2] + N[c * 3 + 2]); put(a, ra); if (f >= 0) { put(b, rb); put(c, rc); } else { put(c, rc); put(b, rb); } };
      for (let r = 0; r < R - 1; r++) for (let k = 0; k < S; k++) { const a = id(r, k), b = id(r, k + 1), c = id(r + 1, k), d = id(r + 1, k + 1); if (same(a, c) && same(b, d)) continue; tri(a, r, b, r, d, r + 1); tri(a, r, d, r + 1, c, r + 1); }
      if (cap) for (let k = 1; k < S - 1; k++) tri(id(R - 1, 0), R - 1, id(R - 1, k), R - 1, id(R - 1, k + 1), R - 1);
    }
    scalp(x,y,z,rx,ry,rz,color) {
      // Upper hemisphere: hair never forms a solid ball in front of the face.
      this.add(geometry('scalp',()=>new T.SphereGeometry(1,24,10,0,Math.PI*2,0,Math.PI*.52)),x,y,z,rx,ry,rz,color);
    }
  };
  /* Figuren-Material: Licht pro Bildpunkt (Phong) statt pro Ecke – keine sichtbaren Kanten auf Kopf und Körper –, ein zarter Glanz und
     ein weiches Randlicht (heller Saum an den Konturen) für den modernen Trickfilm-Look. Ein gemeinsames Material für alle Figuren (ein Shader). */
  let charMat = null;
  BI.charMat = () => charMat || (charMat = (() => {
    const m = new T.MeshPhongMaterial({ vertexColors: true, shininess: 26, specular: 0x1c1c1c });
    if (!(BI.NG && BI.NG.on)) m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',
      'float biRim = 1.0 - clamp( dot( normal, normalize( vViewPosition ) ), 0.0, 1.0 ); outgoingLight *= 1.0 + 0.5 * biRim * biRim * biRim; gl_FragColor = vec4( outgoingLight, diffuseColor.a );'); };
    return m;
  })());
  const shade = (c, k) => new T.Color(c).multiplyScalar(k).getHex(), tint = (c, w, t) => new T.Color(c).lerp(new T.Color(w), t).getHex();
  /* Rumpf: Hose bis zur Hüfte, Oberteil mit Saum, weichen Schultern und Kragen */
  BI.bodyHull = function (b, o, shirt, pants, skin) {
    const S = shirt, D = shade(shirt, .84), W = shade(pants, .86);
    b.hull([[.462, .01, .01, pants], [.475, .12, .10, pants], [.51, .195, .142, pants], [.58, .222, .158, pants], [.63, .226, .160, pants], [.63, .226, .160, W], [.70, .226, .160, W]]);
    b.hull([[.655, .205, .145, D], [.650, .238, .168, D], [.672, .247, .175, D], [.690, .246, .174, D], [.690, .246, .174, S], [.76, .240, .169, S], [.86, .236, .163, S], [.96, .236, .160, S], [1.04, .234, .156, S], [1.095, .218, .146, S], [1.135, .180, .128, S], [1.160, .135, .108, S], [1.160, .135, .108, D], [1.185, .112, .100, D], [1.190, .096, .090, D], [1.170, .080, .076, D]]);
    b.hull([[1.09, .074, .072, skin], [1.22, .070, .068, skin]], 12, 2);
    if (o.rainbow) { const RB = [0x9b4de0, 0x3f8cff, 0x4cd07d, 0xffd23f, 0xff8a1f, 0xe8453c]; if ((o.ctype | 0) === 3) for (let k = 0; k < 6; k++) b.box(0, .70 + k * .052, .165, .27, .052, .02, RB[k]); else { const r = []; for (let k = 0; k < 6; k++) r.push([.715 + k * .052, .246 - k * .001, .172 - k * .0012, RB[k]], [.767 + k * .052, .245 - k * .001, .171 - k * .0012, RB[k]]); b.hull(r); } }
    if (o.preset !== 'jannis' && !o.overall && o.logo == null && !o.rainbow) b.sph(-.12, .98, .148, .03, tint(shirt, 0xffffff, .45), 3, 1, 1, .35);
  };
  /* Arm (Schulter = Drehpunkt): Ärmel mit Saum, Unterarm, Hand mit Daumen und Fingern. side −1 links, 1 rechts */
  BI.armHull = function (b, o, sleeve, skin, side) {
    const sl = o.sleeve | 0, A = sl === 2 ? skin : sleeve, F = sl === 1 ? sleeve : skin, D = shade(A, .84), i = -side, G = o.gloves || skin, r = [];
    r.push([.050, .012, .012, A, i * .085], [.038, .058, .058, A, i * .075], [0, .092, .090, A, i * .052], [-.07, .092, .090, A, i * .022], [-.16, .084, .084, A, i * .006]);
    if (sl === 2) r.push([-.26, .066, .066, A]); else if (sl === 1) r.push([-.26, .074, .074, A], [-.36, .068, .068, A], [-.400, .070, .070, A], [-.400, .073, .073, D], [-.430, .071, .071, D], [-.432, .052, .052, D]);
    else r.push([-.215, .084, .084, A], [-.215, .088, .088, D], [-.245, .088, .088, D], [-.247, .062, .062, D], [-.247, .062, .062, F], [-.32, .061, .061, F], [-.40, .052, .052, F]);
    r.push([-.432, .047, .047, G], [-.455, .052, .048, G], [-.490, .064, .050, G, 0, .006], [-.525, .064, .048, G, 0, .012], [-.555, .050, .040, G, 0, .018], [-.572, .024, .022, G, 0, .020], [-.575, .004, .004, G, 0, .020]);
    b.hull(r, 14, 2.1); b.ell(i * .052, -.482, .038, .028, G, .82, 1.45, .85, -.35, 0, i * .5); /* Daumen */
    for (const z of [-.020, .012, .044]) b.ell(-i * .004, -.558, z, .021, G, 1.35, 1.25, .80); /* Finger */
  };
  /* Bein (Hüfte = Drehpunkt, Sohle bei −.62): Hose mit Saum, Socke, Schuh */
  BI.legHull = function (b, o, pant, shoe, skin) {
    const bt = o.bot | 0, st = o.shoeT | 0, D = shade(pant, .84), r = [], bare = st === 2 || st === 3;
    if (bt >= 2) r.push([.04, .02, .02, skin], [.02, .080, .080, skin], [-.10, .086, .086, skin], [-.28, .078, .080, skin], [-.40, .072, .076, skin], [-.52, .056, .058, skin]);
    else if (bt === 1) r.push([.06, .02, .02, pant], [.045, .080, .080, pant], [0, .108, .110, pant], [-.16, .110, .112, pant], [-.27, .110, .112, pant], [-.27, .114, .116, D], [-.30, .114, .116, D], [-.302, .080, .082, D], [-.302, .080, .082, skin], [-.40, .073, .077, skin], [-.52, .056, .058, skin]);
    else r.push([.06, .02, .02, pant], [.045, .080, .080, pant], [0, .108, .110, pant], [-.16, .108, .110, pant], [-.30, .098, .102, pant], [-.42, .094, .098, pant], [-.47, .097, .101, pant], [-.47, .101, .105, D], [-.505, .101, .105, D], [-.507, .062, .066, D]);
    if (!bare) { const s = shade(0xffffff, .94); r.push([-.505, .060, .062, s], [-.56, .060, .062, s]); } else r.push([-.56, .056, .060, skin]);
    b.hull(r, 16, 2.1);
    if (bare) { b.hull([[-.620, .066, .120, skin, 0, .042], [-.600, .078, .134, skin, 0, .046], [-.570, .072, .112, skin, 0, .034], [-.535, .058, .070, skin, 0, .006]], 16, 2.2); if (st === 2) { b.hull([[-.622, .086, .150, shoe, 0, .046], [-.604, .086, .150, shoe, 0, .046], [-.603, .02, .04, shoe, 0, .046]], 16, 2.3); b.ell(0, -.572, .098, .083, shoe, 1, .30, .30); b.ell(0, -.545, .010, .076, shoe, 1, .30, .30); } return; }
    const sole = tint(shoe, 0xffffff, .9), hi = st === 1, T0 = tint(shoe, 0xffffff, .22);
    b.hull([[-.624, .060, .120, sole, 0, .050], [-.620, .090, .158, sole, 0, .050], [-.592, .094, .163, sole, 0, .050], [-.584, .088, .156, sole, 0, .050], [-.584, .085, .152, shoe, 0, .050], [-.555, .085, .140, shoe, 0, .043], [-.525, .079, .112, shoe, 0, .022], [-.495, .072, .086, shoe, 0, .002]].concat(hi ? [[-.40, .078, .084, shoe], [-.36, .084, .090, shoe], [-.36, .088, .094, T0], [-.335, .088, .094, T0], [-.334, .06, .06, T0]] : [[-.478, .070, .078, shoe, 0, -.004], [-.476, .056, .060, shoe, 0, -.004]]), 18, 2.3);
    b.ell(0, -.560, .158, .050, T0, 1.25, .62, .80); /* Zehenkappe */ if (!hi) for (const q of [[-.532, .092], [-.512, .066]]) b.ell(0, q[0], q[1], .036, sole, 1.15, .22, .24, .5);
  };
  BI.characterFace = function (b, o, skin, hair, faceScale, isJannis) {
    const color = (a,c,t)=>new T.Color(a).lerp(new T.Color(c),t).getHex();
    const surface=(x,y)=>.285*faceScale[2]*Math.sqrt(Math.max(.1,1-(x/(.285*faceScale[0]))**2-((y-1.42)/(.285*faceScale[1]))**2));
    const eye=o.eye==null?(isJannis?0x52759a:0x654b36):o.eye, expression=o.eyeS|0, lip=o.lip==null?color(skin,0x743c3a,.72):o.lip;
    /* große, glänzende Trickfilm-Augen: weiß, farbige Iris, dunkle Pupille, zwei Lichtpunkte */
    const ey=1.458, ex=.108, eyeSize=expression===1?.066:.058;
    for(const sign of [-1,1]) {
      const x=sign*ex,z=surface(x,ey)+.006, sy=expression===2?.48:expression===3?.72:1.18;
      b.sph(x,ey,z,eyeSize,0xfffbef,3,1,sy,.36);
      b.sph(x,ey-.002,z+.016,eyeSize*.72,eye,3,.92,sy,.32);
      b.sph(x,ey-.004,z+.024,eyeSize*.4,0x1d2433,0,.86,sy,.32);
      b.sph(x-.016,ey+.018,z+.031,.0115,0xffffff,0,1,1,.45);
      b.sph(x+.012,ey-.016,z+.030,.006,0xffffff,0,1,1,.5);
      const brow=o.brow==null?1:o.brow|0;
      if(brow)b.arc(x,1.533,surface(x,1.555)+.005,.06,.022,brow===2?.012:.008,color(hair,0x372c2d,.25),brow===3?.12:.15,Math.PI-.15,6);
      if(o.blush!==false)b.sph(sign*.161,1.369,surface(sign*.161,1.369)+.003,.045,color(skin,0xe8807d,.27),0,1,.53,.13);
      if(o.freckles)for(let j=0;j<3;j++){const fx=sign*(.13+j*.021),fy=1.39+(j%2)*.012;b.sph(fx,fy,surface(fx,fy)+.008,.006,color(skin,0x805238,.65),0,1,1,.45);}
    }
    const nose=[.029,.042,.031,.039][(o.nose|0)&3];b.sph(0,1.398,.288,nose,color(skin,0xd69a7b,.12),0,(o.nose|0)===3?1.3:1,.78,1);
    const mouth=o.mouth||'smile', mz=surface(0,1.326)+.01+((o.beard|0)>=5||(o.beard|0)===1?.035:0);
    if(mouth==='smile'||mouth==='grin'||isJannis){b.arc(0,1.35,mz,mouth==='grin'?.081:.064,.032,.009,lip,Math.PI*1.08,Math.PI*1.92,10);if(mouth==='grin')b.sph(0,1.331,mz+.004,.05,0xfffbef,0,1,.20,.15);}
    else if(mouth==='open'||mouth==='tongue'){b.sph(0,1.328,mz,.043,0x763b3e,0,1,.8,.23);b.sph(.008,1.310,mz+.01,.024,0xe88e98,0,1,mouth==='tongue'?1:.45,.23);}
    else if(mouth==='pout')b.sph(0,1.326,mz,.027,lip,0,1,.6,.25);
    else if(mouth==='flat')b.box(0,1.322,mz,.095,.009,.008,lip);
    else if(mouth==='sad')b.arc(0,1.304,mz,.061,.024,.008,lip,.15,Math.PI-.15,8);
    if(o.wrink)for(const sign of [-1,1])b.arc(sign*.162,1.445,surface(sign*.162,1.445)+.004,.016,.02,.003,color(skin,0x8b6556,.25),Math.PI*1.1,Math.PI*1.8,4);
    if(o.scar)b.box(.166,1.39,surface(.166,1.42)+.01,.009,.055,.005,color(skin,0xa96664,.4),0,0,.35);
  };
  BI.characterHair = function(b,o,hair,isJannis){
    const st=isJannis?'bowl':o.style||'short', shade=new T.Color(hair).multiplyScalar(.85).getHex(), band=o.headband||o.clip||0xec8fa5;
    if(st==='bald'){for(const sign of [-1,1])b.sph(sign*.26,1.49,-.055,.07,hair,0,.5,1.4,1.8);return;}
    b.scalp(0,1.50,-.022,.297,.236,.293,shade);
    const lock=(x,y,z,r=.075,sx=1,sy=1,sz=1)=>b.sph(x,y,z,r,hair,1,sx,sy,sz);
    /* Strähnen vom Wirbel aus über den Kopf: a = Richtung (0 = Gesicht), end = Winkel am Kopf (1.1 Stirn, 1.6 Ohr, 2.1 Nacken), drop = hängt danach gerade herunter */
    const lite=new T.Color(hair).lerp(new T.Color(0xffffff),.16).getHex(), root=new T.Color(hair).multiplyScalar(.80).getHex();
    const strand=(a,end,drop,w,lift,sweep,flare)=>{ const P=[],O=[],W=[],D=[],n=drop?9:7,ph0=.10; for(let i=0;i<n;i++){ const t=i/(n-1), arc=drop?Math.min(1,t/.6):t, ph=ph0+(end-ph0)*arc, az=a+(sweep||0)*t*t, R=.300+.020*Math.sin(Math.min(1,t*1.2)*Math.PI)+(lift||0)*t*t, dn=drop?Math.max(0,(t-.6)/.4)*drop:0, sx=Math.sin(az)*Math.sin(ph), cz=Math.cos(az)*Math.sin(ph), f=1+(flare||0)*Math.max(0,(t-.6)/.4);
      P.push([sx*R*f,1.462+Math.cos(ph)*R*.93-dn,cz*R*f-.016]); O.push([sx,Math.cos(ph)*(1-dn*2)+.001,cz]); const k=Math.sin(Math.min(1,.18+t*1.02)*Math.PI*.86); W.push(Math.max(.004,w*(.45+.75*k)*(t>.82?(1-t)/.18*.9+.1:1))); D.push(Math.max(.003,.036*(.5+.6*k)*(t>.82?(1-t)/.18*.9+.1:1))); }
      b.strand(P,O,W,D,root,lite); };
    const LEN={bowl:[1.20,1.66,2.02,0],fringe:[1.24,1.60,2.0,0],short:[1.02,1.50,1.95,0],pixie:[1.10,1.70,1.95,0],side:[1.02,1.52,1.95,0],curtain:[1.05,1.72,2.05,0],long:[1.08,1.72,1.85,.52],wavy:[1.10,1.72,1.85,.46],bob:[1.18,1.74,1.88,.17],mullet:[1.05,1.50,1.9,.30],shaggy:[1.18,1.70,2.05,.03],spiky:[.98,1.40,1.9,0],bun:[.92,1.45,1.85,0],topknot:[.92,1.45,1.85,0],twinbuns:[1.10,1.50,1.85,0],pig:[1.12,1.50,1.85,0],braids:[1.10,1.50,1.85,0],ponytail:[1.0,1.50,1.85,0],dreads:[1.0,1.45,1.8,0],mohawk:[.85,1.30,1.7,0]}[st];
    if(LEN&&BI.NG&&BI.NG.on){ const n=17,h1=(k)=>{const q=Math.sin(k*91.7+st.length*13.1)*4371.3;return q-Math.floor(q);};
      for(let k=0;k<n;k++){ const a=(k+.5)/n*Math.PI*2-Math.PI, f=Math.abs(a), r=h1(k); let end=f<.95?LEN[0]:f<1.55?LEN[0]+(LEN[1]-LEN[0])*(f-.95)/.6:f<2.2?LEN[1]+(LEN[2]-LEN[1])*(f-1.55)/.65:LEN[2]; end+=(r-.5)*.10;
        const back=f>1.35, drop=LEN[3]&&back?LEN[3]*(.86+r*.28):0; let sweep=st==='side'||st==='pixie'?.42:st==='curtain'||st==='long'||st==='wavy'?(f<1?Math.sign(a)*.55:0):f<1?(r-.5)*.30:0;
        strand(a,end,drop,.062+r*.012,st==='spiky'?.10+r*.05:st==='shaggy'?.05*r:st==='wavy'&&back?.02:0,sweep,st==='wavy'?.22:st==='mullet'?.12:drop?.05:0); } }
    else { for(let j=0;j<4;j++){const x=-.18+j*.12;lock(x,1.605+Math.abs(x)*.05,.166,.075,1.18,.6,.67);} }
    if(st==='wavy')for(const sign of [-1,1])for(let j=0;j<3;j++)lock(sign*(.262+j*.008),1.27-j*.11,-.07,.055,.85,1.15,1.1);
    if(['curly','afro','shaggy'].includes(st)){const radius=st==='afro'?.325:.27;for(let j=0;j<10;j++){const a=j/10*Math.PI*2,x=Math.sin(a)*radius,z=Math.cos(a)*radius-.045;lock(x,z>.08?1.66:1.52+(j%2)*.065,z,.09,1,1,1);}if(st==='afro')for(let j=0;j<5;j++)lock((j-2)*.11,1.77,-.03,.09);}
    if(st==='spiky'||st==='mohawk')for(let j=0;j<5;j++){const x=st==='mohawk'?0:(j-2)*.075,z=st==='mohawk'?.15-j*.085:.02;b.cone(x,1.69,z,.07,.16+((j+1)%2)*.035,hair,6);}
    if(st==='bun'||st==='topknot')lock(0,st==='topknot'?1.82:1.72,st==='topknot'?-.05:-.19,.12,1,1,.95);
    if(st==='twinbuns')for(const sign of [-1,1]){lock(sign*.22,1.73,-.08,.115);b.sph(sign*.22,1.69,.013,.03,band,0);}
    if(st==='pig'||st==='braids')for(const sign of [-1,1]){const count=st==='braids'?5:3;for(let j=0;j<count;j++)lock(sign*(.30+.025*Math.sin(j*1.2)),1.51-j*.09,-.07,.077-j*.007,.85,1.2,1);b.sph(sign*.293,1.53,-.02,.035,band,0);}
    if(st==='ponytail'){lock(0,1.52,-.325,.095,.9,2,1);b.sph(0,1.67,-.30,.045,band,0);}
    if(st==='dreads')for(let j=0;j<8;j++){const a=.65+j/7*5.0,x=Math.sin(a)*.28,z=Math.cos(a)*-.27-.04;lock(x,1.43,z,.052,.85,3,1);}
    if(o.hair2!=null)for(const x of [-.1,.06])b.sph(x,1.721,.05,.027,o.hair2,0,.65,.4,3);
    // Subtle parting and separated locks add readability without a texture download.
    if(!(BI.NG && BI.NG.on)&&['short','side','pixie','bowl'].includes(st))b.arc(-.015,1.62,-.025,.11,.12,.008,shade,.15,Math.PI-.15,8);
  };
})();
