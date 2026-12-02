/* RicoReWi World – echte Menschen für die Bewohner der Stadt: 13 Stadtbewohner (Anzug, Bluse, Rock, Pulli, Jacke …) mit
 * Rocketbox-Skelett und echten Bewegungen (Stehen, Gehen, Laufen, Winken, Tanzen, Jubeln, Klatschen, Lachen, Sitzen, Reden).
 * Herkunft wie in Pride City (CREDITS.md): Figuren „Citizen NPC Pack“ von 00amza (CC BY 4.0), Bewegungen Microsoft Rocketbox (MIT).
 * RW.People.make(nr) liefert eine Figur mit derselben Schnittstelle wie ../figuren (root, play, update, mixer, curName, dispose). */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {};
  const T = root.THREE, BASE = 'assets/people/';
  // Modell, Geschlecht (für die Bewegungen), Outfit-Name, Beschreibung, Preis im Kleiderschrank (0 = gratis)
  const MODELS = [
    ['pc_c02', 'f', 'Mia', 'Bluse, Blumenrock', 0], ['pc_c01', 'm', 'Jonas', 'Anzug, grau', 0], ['pc_c05', 'f', 'Samira', 'Kostüm, grau', 0], ['pc_c03', 'm', 'Kai', 'Jacke, Shirt', 0],
    ['pc_c07', 'f', 'Ella', 'Bluse, dunkler Rock', 0], ['pc_c06', 'm', 'Luca', 'Pulli, rot', 0], ['pc_c09', 'f', 'Lena', 'Shirt, oranger Rock', 0], ['pc_c04', 'm', 'Noah', 'Anzug, Krawatte', 0],
    ['pc_c13', 'f', 'Kim', 'Strickjacke, Rock', 0], ['pc_c08', 'm', 'Sam', 'Sakko, kariert', 0], ['pc_c14', 'f', 'Sasha', 'Bluse, weiße Hose', 0], ['pc_c10', 'm', 'Ben', 'Hemd, grün', 0], ['pc_c11', 'm', 'Malik', 'Hemd, blau', 0],
    ['pc_c12', 'm', 'Holzfäller', 'Hemdjacke, Bart', 15], ['pc_yakuza', 'm', 'Tarek', 'Anzug, Tattoos', 25], ['pc_gangster', 'm', 'Street', 'Tanktop, Tuch', 20], ['pc_streetg', 'm', 'Street Ink', 'Tattoos, Tuch', 25],
    ['Chef_Female_01', 'f', 'Köchin', 'Kochjacke', 15], ['Delivery_Male_01', 'm', 'Kurier', 'Lieferdienst', 15], ['pc_medic_f', 'f', 'Ärztin', 'Kittel', 20],
    ['pc_police_f', 'f', 'Polizistin', 'Uniform', 30], ['pc_police_m', 'm', 'Polizist', 'Uniform', 30], ['pc_fire_f', 'f', 'Feuerwehrfrau', 'Einsatzkleidung', 30], ['pc_fire_m', 'm', 'Feuerwehrmann', 'Einsatzkleidung', 30],
    ['pc_rico', 'm', 'RicoReWi', 'Trainingsjacke, Kette (nur Team)', -1]
  ];
  const CITIZENS = 13;   // die ersten 13 sind normale Stadtbewohner
  // Spiel-Bewegung → Rocketbox-Bewegung
  const CLIP = { idle: 'idle', walk: 'walk', run: 'run', jog: 'run', sprint: 'run', swim: 'walk', jump: 'cheer', jumpStart: 'cheer', land: 'idle', wave: 'wave', yes: 'wave', hi: 'wave', dance: 'dance1', dance1: 'dance1', dance2: 'dance2', dance3: 'dance3', arms: 'cheer', cheer: 'cheer', clap: 'clap', laugh: 'laugh', sit: 'sit', talk: 'talk', eat: 'drink', drink: 'drink', phone: 'phone', beg: 'wave', ninja: 'dance3', punch: 'dance2', roll: 'cheer', push: 'dance2', sleep: 'idle' };
  const files = {}, clips = {};
  const load = f => files[f] || (files[f] = new Promise(res => RW.Engine.gltf.load(BASE + f + '.glb', g => res(g), null, () => res(null))));
  let boneNames = null;
  /** Bewegung laden: Spur auf vorhandene Knochen beschränken, Vorwärtsdrift der Hüfte herausrechnen (das Spiel bewegt die Figur selbst) */
  function clip(g, key) {
    const k = g + '_' + key; if (clips[k]) return clips[k];
    return (clips[k] = load(k).then(gl => {
      const c = gl && gl.animations && gl.animations[0]; if (!c) return null;
      c.tracks = c.tracks.filter(t => { const n = t.name.slice(0, t.name.lastIndexOf('.')); return !boneNames || boneNames.has(n); });
      for (const t of c.tracks) {
        if (!/^Bip01\.position$/.test(t.name)) continue;
        const v = t.values, n = v.length / 3; if (n < 2) continue;
        // Vorwärtsdrift (in welcher Achse auch immer – Rocketbox ist Z-oben exportiert): Differenz erstes → letztes Bild gleichmäßig
        // abziehen. Das Auf und Ab beim Gehen bleibt, weil es über eine Schleife keine Netto-Änderung hat.
        const d = [0, 1, 2].map(k => v[(n - 1) * 3 + k] - v[k]);
        for (let i = 0; i < n; i++) { const f = i / (n - 1); for (let k = 0; k < 3; k++) v[i * 3 + k] -= d[k] * f; }
      }
      c.name = key; return c;
    }));
  }
  // Skelett samt Haut klonen (wie ../figuren, ohne SkeletonUtils)
  function cloneRig(src) {
    const c = src.clone(true), bones = {};
    c.traverse(o => { if (o.isBone) bones[o.name] = o; });
    c.traverse(o => {
      if (!o.isSkinnedMesh) return;
      const sk = o.skeleton; o.bind(new T.Skeleton(sk.bones.map(b => bones[b.name]), sk.boneInverses.map(m => m.clone())), o.bindMatrix.clone());
      o.frustumCulled = false; o.castShadow = RW.Engine.q > 0; o.receiveShadow = true;
    });
    return { scene: c, bones };
  }
  const info = {};
  /** Ruhepose vermessen: Höhe (über die Kopf- und Fußknochen) für den Maßstab */
  function measure(file, scene) {
    if (info[file]) return info[file];
    scene.updateMatrixWorld(true);
    let top = -1e9, bot = 1e9;
    scene.traverse(o => { if (o.isBone) { const y = o.getWorldPosition(new T.Vector3()).y; top = Math.max(top, y); bot = Math.min(bot, y); } });
    return (info[file] = { h: Math.max(0.01, top - bot), bot });
  }
  /** tiefster Hautpunkt (Modell-Einheiten) in Bild 0 der Stehpose – CPU-Skinning über eine Stichprobe der Eckpunkte */
  function footLevel(scene, c0) {
    const mx = new T.AnimationMixer(scene); if (c0) { const ac = mx.clipAction(c0); ac.play(); mx.update(0.0001); }
    scene.updateMatrixWorld(true); let min = 1e9; const v = new T.Vector3();
    scene.traverse(o => { if (!o.isSkinnedMesh) return; o.skeleton.update(); const pos = o.geometry.attributes.position, st = Math.max(1, Math.floor(pos.count / 2500));
      for (let i = 0; i < pos.count; i += st) { v.fromBufferAttribute(pos, i); o.boneTransform(i, v); v.applyMatrix4(o.matrixWorld); if (v.y < min) min = v.y; } });
    mx.stopAllAction(); mx.uncacheRoot(scene);
    // zurück in die Ruhepose, Messung relativ zum Modell-Ursprung
    return min === 1e9 ? 0 : min;
  }
  async function make(n, opt) {
    opt = opt || {};
    const M = typeof n === 'string' ? MODELS.find(m => m[0] === n) || MODELS[0] : MODELS[((n | 0) % CITIZENS + CITIZENS) % CITIZENS];
    const gl = await load(M[0]); if (!gl) return null;
    if (!boneNames) { boneNames = new Set(); gl.scene.traverse(o => { if (o.name) boneNames.add(o.name); }); }
    const rig = cloneRig(gl.scene), I = measure(M[0], gl.scene);
    // Kopfknochen liegt ~0.1 m unter dem Scheitel, Fußknochen ~0.08 m über dem Boden
    const want = (opt.height || (M[1] === 'f' ? 1.66 : 1.78)) * (opt.size || 1), s = (want - 0.17) / I.h;
    // Füße genau auf den Boden: tiefsten Hautpunkt in der Stehpose einmal je Modell messen (statt Knochen-Schätzung)
    if (I.foot == null) { const c0 = await clip(M[1], 'idle'); I.foot = footLevel(rig.scene, c0); }
    const inner = new T.Group(); inner.add(rig.scene); inner.scale.setScalar(s); inner.position.y = -(I.foot * s);
    const wrap = new T.Group(); wrap.add(inner);
    const mixer = new T.AnimationMixer(rig.scene), acts = {};
    const fig = { root: wrap, mixer, bones: { Head: rig.bones.Bip01_Head, head: rig.bones.Bip01_Head }, model: M[0], g: M[1], people: true, cur: null, curName: null, want: null };
    const start = async (name, o) => {
      const key = CLIP[name] || name, c = await clip(M[1], key); if (!c || fig.disposed) return;
      if (fig.want !== name) return;   // inzwischen etwas anderes gewünscht
      const a = acts[key] || (acts[key] = mixer.clipAction(c)); const fade = o.fade == null ? 0.25 : o.fade;
      a.timeScale = o.speed || 1;
      if (fig.cur === a && !o.restart) { fig.curName = name; return; }
      a.reset(); a.setLoop(o.once ? T.LoopOnce : T.LoopRepeat, Infinity); a.clampWhenFinished = !!o.once; a.enabled = true; a.setEffectiveWeight(1);
      if (fig.cur && fade > 0) a.crossFadeFrom(fig.cur, fade, false); else if (fig.cur) fig.cur.stop();
      a.play(); fig.cur = a; fig.curName = name;
      if (o.once) { const back = e => { if (e.action === a) { mixer.removeEventListener('finished', back); if (fig.cur === a) fig.play('idle'); } }; mixer.addEventListener('finished', back); }
    };
    fig.play = (name, o = {}) => { if (fig.want === name && !o.restart) return; fig.want = name; fig.curName = name; start(name, o); };
    fig.speed = sp => { if (fig.cur) fig.cur.timeScale = sp; };
    fig.update = dt => mixer.update(dt);
    fig.reach = () => {}; fig.aimArm = () => {};
    fig.dispose = () => { fig.disposed = true; mixer.stopAllAction(); mixer.uncacheRoot(rig.scene); if (wrap.parent) wrap.parent.remove(wrap); };
    fig.play(opt.anim || 'idle', { fade: 0 });
    return fig;
  }
  /** Für Szenen ohne Wartezeit: Grundbewegungen beider Geschlechter vorab laden */
  function preload() { return Promise.all(['f', 'm'].flatMap(g => ['idle', 'walk'].map(k => clip(g, k))).concat([load(MODELS[0][0])])); }
    const byId = id => MODELS.find(m => m[0] === id);
  // Vorschaubilder für den Kleiderschrank: eigener kleiner Renderer, Ganzkörper im Studio-Licht, einmal pro Sitzung
  const thumbCache = {}; let tr = null, tq = Promise.resolve();
  function thumbs(ids, cb) {
    for (const id of ids) {
      if (thumbCache[id]) { cb(id, thumbCache[id]); continue; }
      tq = tq.then(async () => {
        if (thumbCache[id]) return cb(id, thumbCache[id]);
        try {
          if (!tr) { const cv = document.createElement('canvas'); cv.width = 180; cv.height = 240; tr = { r: new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, preserveDrawingBuffer: true }), sc: new T.Scene(), cam: new T.PerspectiveCamera(26, 0.75, 0.1, 20) }; tr.r.outputEncoding = T.sRGBEncoding; tr.r.setClearColor(0, 0); tr.sc.add(new T.HemisphereLight('#ffffff', '#4a3a60', 1.25)); const d = new T.DirectionalLight('#ffffff', 1.3); d.position.set(1.2, 2.5, 3); tr.sc.add(d); const d2 = new T.DirectionalLight('#ff8ad0', 0.6); d2.position.set(-2, 1.5, -1); tr.sc.add(d2); tr.cam.position.set(0, 1.0, 4.3); tr.cam.lookAt(0, 0.9, 0); }
          const M = byId(id); if (M) await clip(M[1], 'idle'); const f = await make(id, { anim: 'idle' }); if (!f) return; await new Promise(r => setTimeout(r, 40));
          tr.sc.add(f.root); f.root.rotation.y = 0.35; f.mixer.update(0.6); f.root.updateMatrixWorld(true); tr.r.render(tr.sc, tr.cam);
          thumbCache[id] = tr.r.domElement.toDataURL('image/png'); tr.sc.remove(f.root); f.dispose(); cb(id, thumbCache[id]);
        } catch (e) { /* ohne Vorschaubild weiter */ }
      });
    }
  }
  RW.People = { MODELS, CITIZENS, CLIP, make, preload, byId, thumbs, thumbCache, gender: n => (typeof n === 'string' ? (byId(n) || MODELS[0]) : MODELS[((n | 0) % CITIZENS + CITIZENS) % CITIZENS])[1],
    /** Stadtbewohner passend zum Körper (w/m) für Zufallsfiguren */
    pick: (i, body) => { const L = MODELS.slice(0, CITIZENS).filter(m => !body || (body === 'w') === (m[1] === 'f')); return L[((i | 0) % L.length + L.length) % L.length][0]; } };
})(typeof window !== 'undefined' ? window : globalThis);
