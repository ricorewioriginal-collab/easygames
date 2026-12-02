/* RicoReWi World – echte Menschen für die Bewohner der Stadt: 13 Stadtbewohner (Anzug, Bluse, Rock, Pulli, Jacke …) mit
 * Rocketbox-Skelett und echten Bewegungen (Stehen, Gehen, Laufen, Winken, Tanzen, Jubeln, Klatschen, Lachen, Sitzen, Reden).
 * Herkunft wie in Pride City (CREDITS.md): Figuren „Citizen NPC Pack“ von 00amza (CC BY 4.0), Bewegungen Microsoft Rocketbox (MIT).
 * RW.People.make(nr) liefert eine Figur mit derselben Schnittstelle wie ../figuren (root, play, update, mixer, curName, dispose). */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {};
  const T = root.THREE, BASE = 'assets/people/';
  // Modell, Geschlecht (für die Bewegungen), Kleidung
  const MODELS = [
    ['pc_c02', 'f', 'Bluse, Blumenrock'], ['pc_c01', 'm', 'Anzug'], ['pc_c05', 'f', 'Kostüm'], ['pc_c03', 'm', 'Jacke, Shirt'],
    ['pc_c07', 'f', 'Bluse, dunkler Rock'], ['pc_c06', 'm', 'Pulli'], ['pc_c09', 'f', 'Shirt, Rock'], ['pc_c04', 'm', 'Anzug, Krawatte'],
    ['pc_c13', 'f', 'Strickjacke'], ['pc_c08', 'm', 'Sakko'], ['pc_c14', 'f', 'Bluse, weiße Hose'], ['pc_c10', 'm', 'Hemd'], ['pc_c11', 'm', 'Hemd, blau']
  ];
  // Spiel-Bewegung → Rocketbox-Bewegung
  const CLIP = { idle: 'idle', walk: 'walk', run: 'run', jog: 'run', sprint: 'run', wave: 'wave', yes: 'wave', hi: 'wave', dance: 'dance1', arms: 'cheer', cheer: 'cheer', clap: 'clap', laugh: 'laugh', sit: 'sit', talk: 'talk', eat: 'talk', beg: 'wave' };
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
        // Drift: Differenz erstes → letztes Bild gleichmäßig abziehen; danach waagerecht zur Mitte zentrieren
        const d = [v[(n - 1) * 3] - v[0], 0, v[(n - 1) * 3 + 2] - v[2]];
        for (let i = 0; i < n; i++) { const f = i / (n - 1); v[i * 3] -= d[0] * f; v[i * 3 + 2] -= d[2] * f; }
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
  async function make(n, opt) {
    opt = opt || {};
    const M = typeof n === 'string' ? MODELS.find(m => m[0] === n) || MODELS[0] : MODELS[((n | 0) % MODELS.length + MODELS.length) % MODELS.length];
    const gl = await load(M[0]); if (!gl) return null;
    if (!boneNames) { boneNames = new Set(); gl.scene.traverse(o => { if (o.name) boneNames.add(o.name); }); }
    const rig = cloneRig(gl.scene), I = measure(M[0], gl.scene);
    // Kopfknochen liegt ~0.1 m unter dem Scheitel, Fußknochen ~0.08 m über dem Boden
    const want = (opt.height || (M[1] === 'f' ? 1.66 : 1.78)) * (opt.size || 1), s = (want - 0.17) / I.h;
    const inner = new T.Group(); inner.add(rig.scene); inner.scale.setScalar(s); inner.position.y = -(I.bot * s) + 0.075;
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
  RW.People = { MODELS, make, preload, gender: n => MODELS[((n | 0) % MODELS.length + MODELS.length) % MODELS.length][1] };
})(typeof window !== 'undefined' ? window : globalThis);
