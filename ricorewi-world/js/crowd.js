/* RicoReWi World – Publikum aus echten Figuren: jede Figur (Fan-Outfit, Fahne, Leuchtstab oder Snack) wird einmal von vorn
 * und von hinten in je zwei Haltungen auf eine Bildkarten-Textur gerendert und dann hundertfach als Karte gezeigt
 * (je nach Blickwinkel Vorder- oder Rückansicht). So wirkt eine volle Halle echt und bleibt auch auf dem Handy flüssig. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {};
  let C, T, E;
  const TW = 128, TH = 256, COLS = 8;
  const TOPS = ['#ff3d8b', '#22d3ee', '#ffd45a', '#a46cff', '#f5f5ff', '#2fd3a0', '#ff7a3a', '#ff3df0', '#3a6fd8', '#ffffff', '#c0c6d8', '#111111', '#e0203a', '#0057b7'];
  const HATS = [null, { type: 'party', color: '#ffd45a' }, { type: 'crown', color: '#ffd45a' }, { type: 'flowers', color: '#ff3d8b' }, null, { type: 'sunglasses', color: '#111' }, { type: 'band', color: '#ff3df0' }, { type: 'cap', color: '#22d3ee' }];
  /** opts: { n, sit, seed, flag(i) → Textur|null } – gibt { tex, cols, rows, n } zurück; Kachel = i*4 + (hinten ? 2 : 0) + Haltung */
  async function bake(opts) {
    const R = E.renderer, n = opts.n, rows = Math.ceil(n * 4 / COLS);
    const rt = new T.WebGLRenderTarget(TW * COLS, TH * rows, { format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false });
    const sc = new T.Scene(); sc.add(new T.HemisphereLight('#ffffff', '#5a4a70', 1.15)); const dl = new T.DirectionalLight('#ffffff', 1.0); dl.position.set(1, 3, 4); sc.add(dl); const dl2 = new T.DirectionalLight('#c8b8ff', 0.6); dl2.position.set(-1, 3, -4); sc.add(dl2);
    const cam = new T.OrthographicCamera(-0.55, 0.55, 1.1, -1.1, 0.1, 20);
    const figs = [];
    for (let i = 0; i < n; i++) {
      const l = C.randLook((opts.seed || 1300) + i * 7); l.top = TOPS[i % TOPS.length]; l.topStyle = ['tank', 'tee', 'long'][i % 3]; l.hat = HATS[i % HATS.length];
      try { figs.push(await E.kit.make(l)); } catch (e) { figs.push(null); }
    }
    const prevRT = R.getRenderTarget(), prevTM = R.toneMapping;
    R.toneMapping = T.NoToneMapping; R.setRenderTarget(rt); R.setClearColor(0x000000, 0); R.clear(); rt.scissorTest = true;
    const v = new T.Vector3(), stickM = new T.MeshStandardMaterial({ color: '#dddddd' });
    figs.forEach((f, i) => {
      if (!f) return; sc.add(f.root); f.root.position.set(0, 0, 0); f.root.rotation.set(0, 0, 0);
      const anim = opts.sit ? 'idle' : ['arms', 'jump', 'yes', 'dance'][i % 4];
      const p = { fig: f, pos: f.root.position, ry: 0, pose: opts.sit ? 'sit' : null, poseY: opts.sit ? 0.45 : 0, poseVar: null, hold: opts.sit && i % 2 === 0 ? ['popcorn', 'drink', 'nachos'][i % 3] : '', eatT: 0, ph: i };
      for (let fr = 0; fr < 2; fr++) {
        f.play(anim, { fade: 0 }); for (let s2 = 0; s2 < 6; s2++) f.update(fr ? 0.07 : 0.03);
        p.eatT = opts.sit && fr ? 0.45 : 0;
        if (opts.sit && fr && !p.hold) p.poseVar = 'chill'; else p.poseVar = null;
        if (opts.sit || p.hold) RW.Life.pose(p);
        f.root.updateMatrixWorld(true);
        const extra = new T.Group(), hand = f.root.getObjectByName('hand_r');
        if (hand) { hand.getWorldPosition(v);
          if (p.hold && RW.Snacks) { const m = RW.Snacks.model(p.hold); m.position.set(v.x, v.y - 0.05, v.z + 0.04); extra.add(m); }
          else if (!opts.sit && i % 2 === 0 && opts.flag) { const st = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.75, 5), stickM); st.position.set(v.x, v.y + 0.3, v.z); extra.add(st); const fl = new T.Mesh(new T.PlaneGeometry(0.5, 0.33), new T.MeshBasicMaterial({ map: opts.flag(i), side: T.DoubleSide })); fl.position.set(v.x + 0.26, v.y + 0.5, v.z); fl.rotation.y = 0.2; extra.add(fl); }
          else if (!opts.sit) { const g2 = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.3, 6), new T.MeshBasicMaterial({ color: ['#ff3df0', '#22d3ee', '#ffd45a'][i % 3] })); g2.position.set(v.x, v.y + 0.12, v.z); extra.add(g2); } }
        sc.add(extra);
        for (let view = 0; view < 2; view++) {
          cam.position.set(0, 0.97, view ? -5 : 5); cam.lookAt(0, 0.97, 0); cam.updateMatrixWorld();
          const k = i * 4 + view * 2 + fr, x = (k % COLS) * TW, y = Math.floor(k / COLS) * TH;
          rt.viewport.set(x, y, TW, TH); rt.scissor.set(x, y, TW, TH); R.setRenderTarget(rt); R.render(sc, cam);
        }
        sc.remove(extra);
      }
      sc.remove(f.root); f.dispose();
    });
    rt.scissorTest = false; R.setRenderTarget(prevRT); R.toneMapping = prevTM; R.setClearColor(0x000000, 1);
    return { tex: rt.texture, rt, cols: COLS, rows, n };
  }
  /** Karten für Plätze [{x, y, z, ry}] anlegen; update(t, hot, beat) dreht sie zur Kamera und wählt Ansicht und Haltung */
  function cards(bk, spots, opts) {
    opts = opts || {};
    const n = spots.length, g = new T.PlaneGeometry(0.95, 1.9); g.translate(0, 0.95, 0);
    const tileA = new T.InstancedBufferAttribute(new Float32Array(n), 1); tileA.setUsage(T.DynamicDrawUsage); g.setAttribute('tile', tileA);
    const m = new T.MeshBasicMaterial({ map: bk.tex, alphaTest: 0.45, side: T.DoubleSide, color: new T.Color(opts.tint || '#ffffff') });
    m.onBeforeCompile = sh => { sh.vertexShader = 'attribute float tile;\n' + sh.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
      vUv = (uv + vec2(mod(tile, ${bk.cols}.0), floor(tile / ${bk.cols}.0))) / vec2(${bk.cols}.0, ${bk.rows}.0);`); };
    m.customProgramCacheKey = () => 'crowd' + bk.cols + 'x' + bk.rows;   // sonst teilen sich Karten mit anderem Atlas dasselbe Shader-Programm
    const mesh = new T.InstancedMesh(g, m, n); mesh.frustumCulled = false;
    const P = spots.map((s, i) => ({ x: s.x, y: s.y || 0, z: s.z, ry: s.ry || 0, ph: Math.random() * 6.28, v: s.v != null ? s.v : Math.floor(Math.random() * bk.n), react: s.react || 0 }));
    const M4 = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), S1 = new T.Vector3(1, 1, 1), UP = new T.Vector3(0, 1, 0);
    function update(t, hot, beat) {
      const cam = E.camera.position, A = tileA.array;
      for (let i = 0; i < n; i++) {
        const p = P[i], up = Math.sin((beat || t * 2) * Math.PI + p.ph), jump = opts.sit ? 0 : Math.max(0, up) * (hot ? 0.3 : 0.05);
        const dx = cam.x - p.x, dz = cam.z - p.z, back = Math.sin(p.ry) * dx + Math.cos(p.ry) * dz < 0;
        V.set(p.x, p.y + jump, p.z); Q.setFromAxisAngle(UP, Math.atan2(dx, dz)); M4.compose(V, Q, S1); mesh.setMatrixAt(i, M4);
        const fr = opts.sit ? (Math.sin(t * 0.5 + p.ph * 5) > 0.55 ? 1 : 0) : (hot ? up > 0 : Math.sin(t * 1.3 + p.ph * 3) > 0.2) ? 1 : 0;
        A[i] = p.v * 4 + (back ? 2 : 0) + fr;
      }
      mesh.instanceMatrix.needsUpdate = true; tileA.needsUpdate = true;
    }
    return { mesh, update, people: P };
  }
  RW.Crowd = { init(ctx) { C = ctx; T = root.THREE; E = RW.Engine; }, bake, cards };
})(typeof window !== 'undefined' ? window : globalThis);
