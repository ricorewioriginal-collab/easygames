/* Flattersturm – Figuren: Rico, die fremden Vögel, Bosse, Fans, Noten, Power-up-Blasen. Alles aus eigenen Formen gebaut. */
(function () {
  'use strict';
  var FS = window.FS, T = window.THREE; if (!T || !FS.welt.scene) return;
  var Bau = FS.Bau, C = FS.C, scene = FS.welt.scene, clamp = FS.clamp;
  var kugel = new T.SphereGeometry(1, 22, 16), grob = new T.SphereGeometry(1, 12, 9), box = new T.BoxGeometry(1, 1, 1);

  // Weiches Randlicht: macht Federn flauschig und hebt Figuren vom Hintergrund ab
  function flausch(mat, farbe, st) { mat.onBeforeCompile = function (s) { s.uniforms.rf = { value: C(farbe) }; s.uniforms.rs = { value: st }; mat.userData.rs = s.uniforms.rs; s.fragmentShader = 'uniform vec3 rf;uniform float rs;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=rf*rs*pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.6);'); }; mat.customProgramCacheKey = function () { return 'flausch'; }; return mat; }
  function matt(rand, st) { return flausch(new T.MeshStandardMaterial({ vertexColors: true, roughness: .78, envMapIntensity: .75, side: T.DoubleSide }), rand || '#fff2c8', st == null ? .4 : st); }
  function glanz() { return new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .16, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: .55 }); }

  // Feder: flaches, leicht gewölbtes Blatt, Wurzel im Nullpunkt, Spitze Richtung -x
  function feder(l, b) { var g = new T.SphereGeometry(1, 10, 8), p = g.attributes.position; for (var i = 0; i < p.count; i++) { var x = p.getX(i), k = 1 - Math.pow(Math.abs(x * .5 + .5 - .55), 2) * .9; p.setXYZ(i, (x - 1) * l / 2, p.getY(i) * .032 * k - x * x * .03, p.getZ(i) * b * k * (x < -.5 ? 1 - (-.5 - x) * 1.1 : 1)); } g.computeVertexNormals(); return g; }

  /* Bausatz Vogel. o: koerper, kopf, bauch, haube, schnabel, iris, fluegel, spitze … Blick nach +x, Kamera bei +z */
  function vogelBauen(o) {
    var m = new Bau(), g = new Bau(), i, s;
    var kx = o.kx || .2, ky = o.ky == null ? .24 : o.ky, kr = o.kr || .37;
    // Körper
    m.add(kugel, o.koerper, { x: -.06, y: -.09, s: [.52, .43, .43], rz: .16, f2: o.oben || o.koerper });
    if (o.bauch) m.add(kugel, o.bauch, { x: .07, y: -.16, s: [.42, .375, .4], rz: .3 });
    m.add(kugel, o.kopf || o.koerper, { x: kx, y: ky, s: [kr, kr * .97, kr * .98], f2: o.kopf2 || o.kopf || o.koerper, f2a: .45 });
    if (o.wangen) for (s = -1; s < 2; s += 2) m.add(grob, o.wangen, { x: kx + kr * .56, y: ky - kr * .36, z: s * kr * .67, s: [.075, .055, .05] });
    // Schopf
    (o.schopf || []).forEach(function (f) { m.add(feder(f[0], f[1] || .07), f[4] || o.schopfFarbe || o.koerper, { x: kx + (f[3] || -.03), y: ky + kr * .9, z: f[5] || 0, rz: f[2], rx: 1.45 }); });
    // Schwanz: Fächer
    for (i = -2; i < 3; i++) m.add(feder(o.schwanz || .5, .095), o.schwanzFarbe || o.fluegel, { x: -.46, y: .0 - Math.abs(i) * .015, z: i * .045, ry: i * .2, rz: .22 - (o.schwanzTief || 0), f2: o.spitze, ax: 'x', f2a: .7, f2b: .1 });
    // Füße
    for (s = -1; s < 2; s += 2) { m.add(grob, o.schnabel, { x: -.13, y: -.49, z: s * .13, s: [.12, .045, .065], rz: .3 }); for (i = -1; i < 2; i++) m.add(grob, o.schnabel, { x: -.22, y: -.52, z: s * .13 + i * .045, s: [.07, .022, .022], rz: .3 }); }
    // Schnabel
    var sl = o.schnabelL || .3, sb = o.schnabelB || .15, sx = kx + kr * .84, sy = ky - kr * .16;
    var ob = new T.ConeGeometry(1, 1, 18, 5), p = ob.attributes.position; for (i = 0; i < p.count; i++) { var h = p.getY(i) + .5; p.setX(i, p.getX(i) + h * h * (o.haken == null ? .35 : o.haken)); } ob.computeVertexNormals();
    g.add(ob, o.schnabel, { x: sx + sl / 2, y: sy + .015, s: [sb * .72, sl, sb], rz: -Math.PI / 2 });
    g.add(new T.ConeGeometry(1, 1, 14), o.schnabel2 || o.schnabel, { x: sx + sl * .34, y: sy - sb * .5, s: [sb * .36, sl * .74, sb * .74], rz: -Math.PI / 2 - .2, k: .8 });
    // Augen
    var ax = kx + kr * .52, ay = ky + kr * .22, ar = o.auge || .15;
    for (s = -1; s < 2; s += 2) {
      var az = s * kr * .7; if (o.augenring) g.add(kugel, o.augenring, { x: ax - .015, y: ay, z: az * .96, s: [ar * 1.18, ar * 1.18, ar * .9] });
      g.add(kugel, o.weiss || '#ffffff', { x: ax, y: ay, z: az, s: [ar, ar * 1.06, ar * .86] });
      var ix = ax + ar * .42, iy = ay + ar * .02, iz = az + s * ar * .56;
      g.add(kugel, o.iris, { x: ix, y: iy, z: iz, s: [ar * .6, ar * .64, ar * .42], ry: -s * .6 });
      g.add(grob, '#07060c', { x: ix + ar * .16, y: iy, z: iz + s * ar * .17, s: [ar * .4, ar * .46, ar * .3], ry: -s * .6 });
      g.add(grob, '#ffffff', { x: ix + ar * .26, y: iy + ar * .28, z: iz + s * ar * .36, s: ar * .16, k: 1.8 });
      if (o.boese) m.add(box, o.braue || o.koerper, { x: ax + .05, y: ay + ar * .78, z: az + s * .05, s: [ar * 2, ar * .42, ar * .9], rz: -o.boese, ry: -s * .3 });
    }
    (o.extra || function () {})(m, g, { kx: kx, ky: ky, kr: kr, ax: ax, ay: ay, ar: ar });
    // Flügel: Ärmel, Deckfedern, Schwungfedern
    var fl = function () { var b = new Bau(), L = o.flL || .62; b.add(kugel, o.fluegel, { x: -.05, z: L * .28, s: [.2, .065, L * .42], f2: o.fluegel2 || o.fluegel, ax: 'z' });
      for (var i = 0; i < 6; i++) { var q = i / 5; b.add(feder(.34 + q * L * .42, .085), o.fluegel2 || o.fluegel, { x: .03 - q * .05, y: -.012 * i, z: L * (.16 + q * .52), ry: .12 + q * 1.12, f2: o.spitze, ax: q > .6 ? 'z' : 'x', f2a: q > .6 ? .45 : .5, f2b: q > .6 ? .75 : .1 }); }
      return b.fertig(); };
    return { matt: m.fertig(), glanz: g.fertig(), fluegel: fl() };
  }
  function vogel(teile, mm, mg) {
    var g = new T.Group(), kipp = new T.Group(); g.add(kipp); g.kipp = kipp;
    var a = new T.Mesh(teile.matt, mm), b = new T.Mesh(teile.glanz, mg); kipp.add(a, b); g.netz = a;
    g.fl = [1, -1].map(function (s) { var p = new T.Group(); p.position.set(-.05, .04, .33 * s); p.scale.z = s; var f = new T.Mesh(teile.fluegel, mm); p.add(f); kipp.add(p); return p; });
    g.traverse(function (o) { if (o.isMesh) o.castShadow = true; }); kipp.rotation.y = 0; return g;
  }
  FS.schlag = function (v, w) { v.fl[0].rotation.x = -w; v.fl[1].rotation.x = w; };

  // ---------- Rico ----------
  var RICO = { koerper: '#ffb414', oben: '#ffc62e', kopf: '#ffa90a', kopf2: '#ffc62e', iris: '#8a4512', schnabel: '#ff7a1a', schnabel2: '#e35d12', wangen: '#ff8f6b', fluegel: '#4a2386', fluegel2: '#5b2fa0', spitze: '#ffc21f', auge: .155, schnabelL: .3,
    schopf: [[.36, .07, -1.05, -.02, '#ffdc55'], [.3, .065, -.62, -.08, '#ffc21f'], [.24, .06, -1.5, .05, '#ffe98a']], schwanzFarbe: '#e79a0c',
    extra: function (m, g, k) {
      // Hoodie: Rumpf, Saum, Kapuze im Nacken, Kordeln, Tasche
      m.add(kugel, '#43207c', { x: -.055, y: -.11, s: [.545, .445, .455], rz: .16, f2: '#5a2ea3' });
      m.add(new T.TorusGeometry(.3, .075, 10, 30), '#5a2ea3', { x: .06, y: .05, rx: Math.PI / 2, ry: .42, s: [1.08, 1, 1] });
      m.add(new T.TorusGeometry(.305, .022, 8, 30), '#ff4fa3', { x: .075, y: .115, rx: Math.PI / 2, ry: .42, s: [1.05, 1, 1] });
      m.add(kugel, '#4a2386', { x: -.24, y: .12, s: [.2, .17, .25] });
      m.add(new T.TorusGeometry(.2, .05, 8, 22), '#36186a', { x: -.47, y: -.08, ry: 1.45, s: [1.1, 1, 1] });
      for (var s = -1; s < 2; s += 2) { m.add(new T.CylinderGeometry(.014, .014, .2, 6), '#ffffff', { x: .42, y: -.06, z: s * .1, rz: .3 }); g.add(grob, '#c8f55a', { x: .455, y: -.165, z: s * .1, s: .026 }); }
      // Kopfhörer
      g.add(new T.TorusGeometry(k.kr + .035, .032, 10, 36, Math.PI), '#1a1626', { x: k.kx - .06, y: k.ky + .02, ry: Math.PI / 2 });
      m.add(new T.TorusGeometry(k.kr + .035, .045, 8, 20, 1.1), '#ff4fa3', { x: k.kx - .06, y: k.ky + .025, ry: Math.PI / 2, rx: 0, ord: 'YXZ', rz: 1.02 });
      for (s = -1; s < 2; s += 2) { var z = s * (k.kr + .02); g.add(new T.CylinderGeometry(.135, .15, .09, 26), '#ff4fa3', { x: k.kx - .08, y: k.ky, z: z, rx: s * Math.PI / 2 }); g.add(new T.CylinderGeometry(.085, .1, .03, 24), '#1a1626', { x: k.kx - .08, y: k.ky, z: z + s * .055, rx: s * Math.PI / 2 }); g.add(new T.TorusGeometry(.088, .013, 8, 26), '#c8f55a', { x: k.kx - .08, y: k.ky, z: z + s * .066, k: 2.2 }); }
    } };
  var rTeile = vogelBauen(RICO), rm = matt('#ffd98a', .22), rg = glanz(), rico = FS.rico = vogel(rTeile, rm, rg);
  // Emblem auf der Brust
  var ec = FS.leinwand(256, 256, function () {}), et = new T.CanvasTexture(ec); et.encoding = T.sRGBEncoding; et.anisotropy = 4;
  function emblem(img) { var x = ec.getContext('2d'); x.clearRect(0, 0, 256, 256); x.save(); x.beginPath(); x.arc(128, 128, 118, 0, 7); x.clip(); x.fillStyle = '#1d0f3a'; x.fillRect(0, 0, 256, 256); if (img) x.drawImage(img, 16, 16, 224, 224); x.restore(); x.lineWidth = 11; x.strokeStyle = '#ff4fa3'; x.beginPath(); x.arc(128, 128, 118, 0, 7); x.stroke(); et.needsUpdate = true; }
  emblem(null); var ei = new Image(); ei.onload = function () { emblem(ei); }; ei.src = './emblem.jpg';
  var patch = new T.Mesh(new T.SphereGeometry(1, 20, 16, Math.PI / 2 - .55 + .32, 1.1, Math.PI / 2 - .52, 1.04), new T.MeshStandardMaterial({ map: et, transparent: true, roughness: .55, polygonOffset: true, polygonOffsetFactor: -2 }));
  patch.position.set(-.055, -.115, 0); patch.scale.set(.553, .453, .463); patch.rotation.z = .1; rico.kipp.add(patch);
  // Lider zum Blinzeln
  var lid = new T.MeshStandardMaterial({ color: C('#f59a00'), roughness: .7 }), lider = [1, -1].map(function (s) { var l = new T.Mesh(new T.SphereGeometry(1, 18, 10, 0, 6.29, 0, 1.85), lid); l.position.set(.2 + .37 * .52 + .012, .24 + .37 * .22, s * .37 * .7); l.scale.set(.172, .182, .15); l.s = s; rico.kipp.add(l); return l; });
  var ldir = new T.Vector3(), lauf = new T.Vector3(0, 1, 0);
  rico.lid = function (z) { lider.forEach(function (l) { ldir.set(FS.mix(-.5, 1, z), FS.mix(1, .12, z), l.s * FS.mix(-.1, 1, z)).normalize(); l.quaternion.setFromUnitVectors(lauf, ldir); l.visible = z > .04; }); }; rico.lid(0);
  // Schutzblase
  var blase = rico.blase = new T.Mesh(new T.SphereGeometry(.92, 32, 24), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: 0 }, f: { value: C('#6fe9ff') } }, vertexShader: 'varying vec3 n,v,o;void main(){n=normalize(normalMatrix*normal);o=normal;vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec3 n,v,o;uniform float t;uniform vec3 f;void main(){float r=pow(1.-abs(dot(n,v)),2.4);float w=smoothstep(.75,1.,sin(o.y*9.-t*5.+sin(o.x*5.+t)*1.2));gl_FragColor=vec4(f*(r*1.9+w*.28*r+.035),1.);}' })); blase.visible = false; rico.add(blase);
  rico.kipp.scale.setScalar(1.24); scene.add(rico);

  // ---------- Fremde Vögel ----------
  var ARTEN = FS.ARTEN = {
    kraehe: { name: 'Krähe', hp: 1, pkt: 10, r: .46, gr: 1.05, o: { koerper: '#28323f', oben: '#3d4b5e', kopf: '#28323f', kopf2: '#465870', iris: '#ff8a1f', weiss: '#ffe9c4', schnabel: '#f2a33a', fluegel: '#1d2530', spitze: '#5a6f8a', boese: .42, braue: '#141a22', schnabelL: .36, haken: .55, schopf: [[.26, .06, -.7], [.22, .06, -1.1, -.09]] } },
    taucher: { name: 'Sturzpieper', hp: 1, pkt: 15, r: .42, gr: .95, o: { koerper: '#0f8f98', oben: '#25b8b4', kopf: '#0f8f98', kopf2: '#54d6c8', bauch: '#e8f6e8', iris: '#d32f45', schnabel: '#ff9a3d', fluegel: '#0b6b78', spitze: '#8df0dc', boese: .35, braue: '#06434c', schnabelL: .55, schnabelB: .1, haken: 0, schopf: [[.42, .05, -.35], [.34, .05, -.6]] } },
    eule: { name: 'Nachteule', hp: 2, pkt: 25, r: .52, gr: 1.18, o: { koerper: '#7a4a2a', oben: '#99623a', kopf: '#7a4a2a', kopf2: '#b27a48', bauch: '#ecd2a4', iris: '#ffb400', weiss: '#fff3c0', augenring: '#f3dfb5', auge: .185, schnabel: '#e8902c', fluegel: '#5d3620', spitze: '#d9a869', boese: .3, braue: '#4a2a18', kr: .42, schnabelL: .18, haken: .8, schopf: [[.3, .075, -1.9, .05, '#5d3620', .24], [.3, .075, -1.9, .05, '#5d3620', -.24]] } },
    panzer: { name: 'Panzergeier', hp: 4, pkt: 40, r: .6, gr: 1.4, o: { koerper: '#6d5a52', oben: '#8a7468', kopf: '#d98d7a', kopf2: '#e8a490', iris: '#d32f45', schnabel: '#f0d08a', fluegel: '#4d3f3a', spitze: '#a08a7c', boese: .45, braue: '#6b3c34', haken: 1, schnabelL: .34, extra: function (m, g, k) {
      g.add(new T.SphereGeometry(1, 24, 12, 0, 6.29, 0, 1.45), '#6f8296', { x: k.kx - .05, y: k.ky + .07, s: [k.kr + .05, k.kr + .06, k.kr + .05], rz: .25 }); g.add(new T.TorusGeometry(k.kr + .045, .03, 8, 30), '#44525f', { x: k.kx - .07, y: k.ky + .1, rx: Math.PI / 2, ry: -.25 }); g.add(new T.ConeGeometry(.06, .22, 12), '#ffc53d', { x: k.kx - .13, y: k.ky + k.kr + .2, rz: .25 });
      g.add(kugel, '#6f8296', { x: .1, y: -.17, s: [.44, .36, .43], rz: .3 }); for (var i = -2; i < 3; i++) for (var s = -1; s < 2; s += 2) g.add(grob, '#ffc53d', { x: .12 + i * .14, y: -.12 - Math.abs(i) * .015, z: s * (.43 - Math.abs(i - .2) * .045), s: .032 }); } } },
    blitz: { name: 'Blitzfalke', hp: 1, pkt: 20, r: .42, gr: .98, o: { koerper: '#d9302b', oben: '#ff5a3c', kopf: '#d9302b', kopf2: '#ff7a4a', bauch: '#ffd9a8', iris: '#0b6b78', schnabel: '#ffd23c', fluegel: '#a81d24', spitze: '#ffd23c', flL: .7, schnabelL: .3, haken: .5, schopf: [[.4, .05, -.2], [.32, .05, -.45]], extra: function (m, g, k) { for (var s = -1; s < 2; s += 2) { g.add(new T.TorusGeometry(k.ar * 1.15, .035, 8, 24), '#2b2f38', { x: k.ax + .05, y: k.ay, z: s * k.kr * .84, ry: s * .5 }); } g.add(new T.TorusGeometry(k.kr + .01, .03, 8, 30), '#5a3a24', { x: k.kx - .02, y: k.ky + .08, rx: Math.PI / 2, ry: -.1 }); } } }
  };
  var BOSSE = FS.BOSSE = [
    { name: 'Kapitän Krah', o: { koerper: '#1c2836', oben: '#33475c', kopf: '#1c2836', kopf2: '#3d546c', bauch: '#e9e3d2', iris: '#ff8a1f', weiss: '#ffeccb', schnabel: '#ffae3a', fluegel: '#141d28', spitze: '#ffc53d', boese: .45, braue: '#0b1119', schnabelL: .4, haken: .6, flL: .8, extra: hut('#f4efe2', '#14202e', '#ffc53d') } },
    { name: 'Eulenkönig', o: { koerper: '#4d6b34', oben: '#6d9146', kopf: '#4d6b34', kopf2: '#8bb158', bauch: '#efe3b2', iris: '#ffb400', weiss: '#fff3c0', augenring: '#f6eec2', auge: .19, kr: .42, schnabel: '#e8902c', fluegel: '#36501f', spitze: '#c9dc7a', boese: .32, braue: '#263a14', schnabelL: .18, haken: .8, flL: .8, extra: krone } },
    { name: 'Sandgeier Sirocco', o: { koerper: '#8c4a2c', oben: '#b0633a', kopf: '#e39a78', kopf2: '#efb394', bauch: '#f3d9a8', iris: '#0d8a88', schnabel: '#f5d584', fluegel: '#6a321d', spitze: '#f0b252', boese: .45, braue: '#5a2616', haken: 1, schnabelL: .4, flL: .85, extra: tuch('#1e8c8a') } },
    { name: 'Frostfalke', o: { koerper: '#8fc3e6', oben: '#dff3ff', kopf: '#a9d5f0', kopf2: '#ffffff', bauch: '#ffffff', iris: '#1557c0', schnabel: '#3a5f86', fluegel: '#5b98c8', spitze: '#ffffff', boese: .42, braue: '#4a7fa8', schnabelL: .34, haken: .7, flL: .85, schopf: [[.5, .07, -.3, -.05, '#ffffff'], [.44, .07, -.65, -.1, '#cfeaff'], [.36, .07, -1, -.12, '#ffffff']], extra: tuch('#1d4f9c') } },
    { name: 'Turbo-Krah X', o: { koerper: '#1a1f2b', oben: '#2e3647', kopf: '#1a1f2b', kopf2: '#3a4458', iris: '#2ff3e0', weiss: '#0c1a20', schnabel: '#ff3d6e', fluegel: '#10141d', spitze: '#ff3d6e', boese: .45, braue: '#ff3d6e', schnabelL: .42, haken: .5, flL: .85, extra: function (m, g, k) { for (var i = 0; i < 3; i++) g.add(new T.TorusGeometry(.4 - i * .05, .018, 6, 30), i % 2 ? '#ff3d6e' : '#2ff3e0', { x: -.02 - i * .16, y: -.1, ry: Math.PI / 2, k: 2.4 }); for (i = 0; i < 4; i++) g.add(new T.ConeGeometry(.045, .3, 8), '#ff3d6e', { x: k.kx - .16 + i * .09, y: k.ky + k.kr + .08, rz: .5 - i * .1, k: 1.8 }); } } }
  ];
  function hut(a, b, c) { return function (m, g, k) { var x = k.kx - .06, y = k.ky + k.kr * .86; m.add(new T.CylinderGeometry(.36, .27, .14, 28), a, { x: x, y: y + .1, rz: .14 }); g.add(new T.CylinderGeometry(.28, .28, .09, 28), b, { x: x + .01, y: y + .01, rz: .14 }); g.add(new T.CylinderGeometry(.29, .29, .025, 28), c, { x: x + .01, y: y + .045, rz: .14 }); g.add(kugel, b, { x: x + .24, y: y - .06, s: [.18, .025, .2], rz: -.22 }); g.add(new T.SphereGeometry(.05, 12, 10), c, { x: x + .27, y: y + .08 }); tuch('#d9302b')(m, g, k); }; }
  function tuch(f) { return function (m, g, k) { m.add(new T.TorusGeometry(.33, .07, 9, 28), f, { x: .07, y: .02, rx: Math.PI / 2, ry: .4 }); for (var i = 0; i < 2; i++) m.add(feder(.75 - i * .16, .1), f, { x: -.2, y: .1 - i * .06, z: .22, ry: -.25, rz: -.18 + i * .3 }); }; }
  function krone(m, g, k) { var y = k.ky + k.kr * .84; g.add(new T.CylinderGeometry(.25, .22, .12, 24, 1, false), '#ffc53d', { x: k.kx - .05, y: y + .05, rz: .1 }); for (var i = 0; i < 7; i++) { var a = i / 7 * 6.283; g.add(new T.ConeGeometry(.055, .17, 8), '#ffc53d', { x: k.kx - .06 + Math.cos(a) * .21, y: y + .18, z: Math.sin(a) * .21 }); g.add(grob, i % 2 ? '#d9302b' : '#2ff3e0', { x: k.kx - .06 + Math.cos(a) * .21, y: y + .28, z: Math.sin(a) * .21, s: .032, k: 1.4 }); } }

  var teile = {}, lager = {}, gg = glanz();
  function holen(art, o, rand) { if (!teile[art]) teile[art] = vogelBauen(o); var l = lager[art] || (lager[art] = []), v = l.pop(); if (!v) { v = vogel(teile[art], matt(rand || '#bfe4ff', .45), gg); v.art = art; } v.visible = true; v.netz.material.emissive.setRGB(0, 0, 0); scene.add(v); return v; }
  FS.gegnerNetz = function (art) { var v = holen(art, ARTEN[art].o); v.kipp.scale.setScalar(ARTEN[art].gr * 1.12); v.kipp.rotation.set(0, Math.PI + .5, 0); return v; };
  FS.bossNetz = function (n) { var v = holen('boss' + n, BOSSE[n].o); v.kipp.scale.setScalar(3.1); v.kipp.rotation.set(0, Math.PI + .5, 0); return v; };
  FS.zurueck = function (v) { v.visible = false; scene.remove(v); lager[v.art].push(v); };
  // Fans: kleine Vögel in den Farben der Zuschauer
  var FANFARBEN = ['#ff5a7a', '#25d6e4', '#8fd14f', '#ff9a3d', '#f4f4f0', '#5aa2ff', '#ffd23c', '#e06bd0'];
  FS.fanNetz = function (n) { var f = FANFARBEN[n % 8], v = holen('fan' + n % 8, { koerper: f, kopf: f, bauch: '#fff6e2', iris: '#2a1a12', schnabel: '#ff9a3d', fluegel: f, spitze: '#ffffff', auge: .16, schopf: [[.24, .06, -.8]] }, '#ffffff'); v.kipp.scale.setScalar(.62); v.kipp.rotation.set(0, -.4, 0); return v; };

  // ---------- Noten zum Sammeln ----------
  var nb = new Bau(), sh = new T.Shape(); sh.moveTo(.05, .34); sh.quadraticCurveTo(.3, .22, .22, -.06); sh.quadraticCurveTo(.2, .1, .05, .14); sh.lineTo(.05, .34);
  nb.add(kugel, '#ffb000', { x: -.07, y: -.2, s: [.16, .12, .1], rz: .35 }).add(new T.CylinderGeometry(.03, .03, .54, 10), '#ffb000', { x: .06, y: .07 }).add(new T.ExtrudeGeometry(sh, { depth: .05, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2, curveSegments: 10 }), '#ffc933', { z: -.025 });
  var noteGeo = nb.fertig(), noteMat = new T.MeshPhysicalMaterial({ vertexColors: true, metalness: .85, roughness: .2, clearcoat: 1, emissive: C('#ff9a00'), emissiveIntensity: .42, envMapIntensity: 1.6 });
  FS.notenNetz = function () { var m = new T.Mesh(noteGeo, noteMat); m.castShadow = true; m.scale.setScalar(1.35); m.visible = false; scene.add(m); return m; };

  // ---------- Power-ups: Symbole als Zeichnung, im Spiel in einer Glasblase, in der Anzeige als Bild ----------
  var PU = FS.POWERUPS = {
    drei: { name: 'Dreifachschuss', farbe: '#ffc53d', zeit: 10 }, schnell: { name: 'Schnellfeuer', farbe: '#ff5a3c', zeit: 9 }, laser: { name: 'Durchschuss', farbe: '#2ff3e0', zeit: 9 }, schild: { name: 'Schutzschild', farbe: '#6fb8ff', zeit: 0 },
    herz: { name: 'Extra-Leben', farbe: '#ff4f7b', zeit: 0 }, magnet: { name: 'Magnet', farbe: '#ff8a5c', zeit: 12 }, bombe: { name: 'Bassbombe', farbe: '#ffe27a', zeit: 0 }, zeit: { name: 'Zeitlupe', farbe: '#9ff07a', zeit: 6 } };
  function symbol(x, art) {
    x.lineCap = x.lineJoin = 'round'; x.lineWidth = 11; x.beginPath();
    if (art === 'drei') { [-.5, 0, .5].forEach(function (a) { x.moveTo(-30, 0); x.lineTo(-30 + Math.cos(a) * 62, Math.sin(a) * 62); }); x.stroke(); x.beginPath(); [-.5, 0, .5].forEach(function (a) { x.moveTo(-30 + Math.cos(a) * 62, Math.sin(a) * 62); x.arc(-30 + Math.cos(a) * 62, Math.sin(a) * 62, 9, 0, 7); }); x.fill(); }
    if (art === 'schnell') { [-26, 2].forEach(function (d) { x.moveTo(d, -30); x.lineTo(d + 28, 0); x.lineTo(d, 30); }); x.stroke(); }
    if (art === 'laser') { x.moveTo(-40, 0); x.lineTo(40, 0); x.stroke(); x.beginPath(); x.lineWidth = 9; x.ellipse(0, 0, 13, 32, 0, 0, 7); x.stroke(); }
    if (art === 'schild') { x.moveTo(0, -38); x.quadraticCurveTo(18, -26, 34, -26); x.quadraticCurveTo(34, 22, 0, 40); x.quadraticCurveTo(-34, 22, -34, -26); x.quadraticCurveTo(-18, -26, 0, -38); x.fill(); }
    if (art === 'herz') { x.moveTo(0, 36); x.bezierCurveTo(-66, -8, -32, -52, 0, -20); x.bezierCurveTo(32, -52, 66, -8, 0, 36); x.fill(); }
    if (art === 'magnet') { x.lineWidth = 17; x.lineCap = 'butt'; x.moveTo(-24, 34); x.lineTo(-24, -6); x.arc(0, -6, 24, Math.PI, 0); x.lineTo(24, 34); x.stroke(); x.clearRect(-36, 12, 72, 6); }
    if (art === 'bombe') { x.arc(-4, 8, 28, 0, 7); x.fill(); x.beginPath(); x.moveTo(14, -14); x.quadraticCurveTo(22, -34, 38, -28); x.stroke(); }
    if (art === 'zeit') { x.lineWidth = 9; x.arc(0, 0, 32, 0, 7); x.moveTo(0, -17); x.lineTo(0, 2); x.lineTo(13, 10); x.stroke(); }
  }
  var bGeo = new T.SphereGeometry(.5, 26, 20), pTex = {};
  Object.keys(PU).forEach(function (a) { var c = FS.leinwand(128, 128, function (x) { x.translate(64, 64); x.fillStyle = x.strokeStyle = '#ffffff'; symbol(x, a); }); PU[a].bild = c.toDataURL(); var t = new T.CanvasTexture(c); pTex[a] = t; });
  FS.powerNetz = function (art) {
    var g = new T.Group(), f = C(PU[art].farbe), b = new T.Mesh(bGeo, new T.MeshPhysicalMaterial({ color: f, roughness: .06, clearcoat: 1, transparent: true, opacity: .8, emissive: f, emissiveIntensity: .12, envMapIntensity: .9 })), s = new T.Sprite(new T.SpriteMaterial({ map: pTex[art], depthTest: false, transparent: true, color: C('#071722') })), r = new T.Mesh(new T.TorusGeometry(.58, .035, 8, 40), new T.MeshBasicMaterial({ color: C(PU[art].farbe, 1.5) }));
    s.scale.setScalar(.74); s.renderOrder = 5; g.add(b, s, r); g.ring = r; scene.add(g); return g;
  };

  // ---------- Schüsse ----------
  var SMAX = 70, sGeo = new T.SphereGeometry(1, 12, 8), dummy = new T.Object3D(), farbe = new T.Color();
  var sm = new T.InstancedMesh(sGeo, new T.MeshBasicMaterial({ color: '#fff' }), SMAX); sm.frustumCulled = false; scene.add(sm); for (var i = 0; i < SMAX; i++) sm.setColorAt(i, farbe);
  FS.schuesse = function (l) { for (var i = 0; i < SMAX; i++) { var b = l[i]; if (b) { dummy.position.set(b.x, b.y, 0); dummy.rotation.set(0, 0, Math.atan2(b.vy, b.vx)); if (b.feind) dummy.scale.setScalar(b.r * (1 + Math.sin(b.t * 20) * .12)); else dummy.scale.set(b.stark ? .62 : .36, .085, .085); farbe.copy(b.c); sm.setColorAt(i, farbe); } else { dummy.position.y = -900; dummy.scale.setScalar(.001); } dummy.updateMatrix(); sm.setMatrixAt(i, dummy.matrix); } sm.instanceMatrix.needsUpdate = true; sm.instanceColor.needsUpdate = true; };

  // Zielring
  var ziel = FS.ziel = new T.Group(); var zr = new T.Mesh(new T.TorusGeometry(2.3, .17, 14, 60), new T.MeshBasicMaterial({ color: C('#ffc53d', 2.4) })), zr2 = new T.Mesh(new T.TorusGeometry(2.65, .06, 10, 60), new T.MeshBasicMaterial({ color: C('#ff5a3c', 2.2) })); ziel.add(zr, zr2); ziel.rotation.y = 1.05; ziel.visible = false; scene.add(ziel);
})();
