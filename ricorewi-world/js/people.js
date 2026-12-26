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
    ['pc_c02', 'f', 'Mia', 'Grünes Shirt, Jeans', 0], ['pc_c01', 'm', 'Jonas', 'Anzug, rote Krawatte', 0], ['pc_c05', 'f', 'Samira', 'Strickkleid, Stiefel', 0], ['pc_c03', 'm', 'Kai', 'Blaues Shirt, Jeans', 0],
    ['pc_c07', 'f', 'Ella', 'Bluse, schwarzer Rock', 0], ['pc_c06', 'm', 'Luca', 'Rotes Longsleeve', 0], ['pc_c09', 'f', 'Lena', 'Top, Shorts, Stiefel', 0], ['pc_c04', 'm', 'Noah', 'Anzug, lila Hemd', 0],
    ['pc_c13', 'f', 'Kim', 'Lila Top, Leggings', 0], ['pc_c08', 'm', 'Sam', 'Kapuzenjacke, Sneaker', 0], ['pc_c14', 'f', 'Sasha', 'Weste, Jeans', 0], ['pc_c10', 'm', 'Ben', 'Hellblaues Hemd', 0], ['pc_c11', 'm', 'Malik', 'Sportjacke, Cap', 0],
    ['pc_c12', 'm', 'Holzfäller', 'Hemdjacke, Bart', 15], ['pc_yakuza', 'm', 'Tarek', 'Anzug, Tattoos', 25], ['pc_gangster', 'm', 'Street', 'Tanktop, Tuch', 20], ['pc_streetg', 'm', 'Street Ink', 'Tattoos, Tuch', 25],
    ['Chef_Female_01', 'f', 'Köchin', 'Kochjacke', 15], ['Delivery_Male_01', 'm', 'Kurier', 'Lieferdienst', 15], ['pc_medic_f', 'f', 'Ärztin', 'Kittel', 20],
    ['pc_police_f', 'f', 'Polizistin', 'Uniform', 30], ['pc_police_m', 'm', 'Polizist', 'Uniform', 30], ['pc_fire_f', 'f', 'Feuerwehrfrau', 'Einsatzkleidung', 30], ['pc_fire_m', 'm', 'Feuerwehrmann', 'Einsatzkleidung', 30],
    ['pc_rico', 'm', 'RicoReWi', 'Trainingsjacke, Kette, Bart (nur Team)', -1],
    // Weitere Menschen aus aller Welt (Microsoft Rocketbox, MIT). Reihenfolge nie ändern: die Nummern stehen in gespeicherten Figuren.
    ['pc_r13', 'f', 'Elif', 'Blazer, Jeans', 0], ['pc_r14', 'f', 'Amira', 'Kopftuch, Kaftan', 0], ['pc_r15', 'f', 'Kasia', 'Rosa Bluse, Jeans', 0], ['pc_r16', 'f', 'Naomi', 'Partykleid', 0], ['pc_r17', 'f', 'Sofia', 'Shirt, Jeans', 0], ['pc_r18', 'f', 'Olga', 'Lederjacke, Stiefel', 0], ['pc_r19', 'f', 'Grace', 'Hosenanzug', 0], ['pc_r20', 'f', 'Jo', 'Tanktop, Cargohose', 0],
    ['pc_r21', 'm', 'Emre', 'Sakko, Jeans', 0], ['pc_r22', 'm', 'Dmitri', 'Brauner Hoodie', 0], ['pc_r23', 'm', 'Samuel', 'Jeansjacke', 0], ['pc_r24', 'm', 'Khalid', 'Thawb, Kufija', 0], ['pc_r25', 'm', 'Yusuf', 'Kurta, Kappe', 0], ['pc_r26', 'm', 'Can', 'Weißes Hemd', 0], ['pc_r27', 'm', 'Diego', 'Fußballtrikot', 10], ['pc_r28', 'm', 'Piotr', 'Olives Hemd', 0], ['pc_r29', 'm', 'Alex', 'Sportdress', 10], ['pc_r30', 'm', 'Dr. Arslan', 'Arztkittel', 20], ['pc_r31', 'm', 'Kapitän', 'Pilotenuniform', 30], ['pc_r32', 'f', 'Kapitänin', 'Pilotenuniform', 30],
    ['pc_o03', 'm', 'Hiro', 'Jacke, Shirt', 0], ['pc_o14', 'f', 'Mei', 'Bluse, weiße Hose', 0], ['pc_o06', 'm', 'Jin', 'Pulli, rot', 0], ['pc_o07', 'f', 'Yuna', 'Bluse, dunkler Rock', 0],
    ['pc_marco', 'm', 'Marco', 'Team-Polo (nur Team)', -1], ['pc_andrew', 'm', 'Andrew', 'Team-Polo (nur Team)', -1], ['pc_andy', 'm', 'Andy', 'Weißes Hemd (nur Team)', -1], ['pc_teresa', 'f', 'Teresa', 'Blumenbluse (nur Team)', -1],
    // Kinder in der Stadt (Microsoft Rocketbox, MIT): nur Bewohner, nicht wählbar und immer geschützt
    ['pc_k01', 'f', 'Mila', 'Kind', -2], ['pc_k02', 'f', 'Zoe', 'Kind', -2], ['pc_k03', 'm', 'Emil', 'Kind', -2], ['pc_k04', 'm', 'Noel', 'Kind', -2]
  ];
  /** Kennung → Datei: die ersten 13 behalten ihre Kennung (Story, Spielstände), sehen aber vielfältiger aus */
  const FILE = { pc_c02: 'pc_r00', pc_c01: 'pc_r01', pc_c05: 'pc_r02', pc_c03: 'pc_r03', pc_c07: 'pc_r04', pc_c06: 'pc_r05', pc_c09: 'pc_r06', pc_c04: 'pc_r07', pc_c13: 'pc_r08', pc_c08: 'pc_r09', pc_c14: 'pc_r10', pc_c10: 'pc_r11', pc_c11: 'pc_r12', pc_o03: 'pc_c03', pc_o14: 'pc_c14', pc_o06: 'pc_c06', pc_o07: 'pc_c07' };
  /** Stadtbewohner (Nummern in MODELS), gemischt */
  const CITY = [0, 33, 2, 12, 25, 35, 27, 3, 28, 37, 29, 5, 10, 36, 26, 38, 4, 7, 31, 34, 30, 40, 6, 9, 8, 11, 32, 1, 45, 46, 47, 48], num = n => CITY[((n | 0) % CITY.length + CITY.length) % CITY.length];
  const CITIZENS = 13;   // die ersten 13 sind normale Stadtbewohner
  // Spiel-Bewegung → Rocketbox-Bewegung
  const CLIP = { idle: 'idle', walk: 'walk', run: 'run', jog: 'run', sprint: 'run', swim: 'walk', jump: 'cheer', jumpStart: 'cheer', land: 'idle', wave: 'wave', yes: 'wave', hi: 'wave', dance: 'dance1', dance1: 'dance1', dance2: 'dance2', dance3: 'dance3', arms: 'cheer', cheer: 'cheer', clap: 'clap', laugh: 'laugh', sit: 'sit', talk: 'talk', eat: 'drink', drink: 'drink', phone: 'phone', beg: 'wave', ninja: 'dance3', punch: 'dance2', roll: 'cheer', push: 'dance2', sleep: 'idle' };
  const files = {}, clips = {};
  /** Speicher sparen: Texturen je Grafikstufe verkleinern (Handy: 512 px, ohne Normalen) */
  function schlank(g) { const q = RW.Engine.q; g.scene.traverse(o => { const m = o.material; if (!o.isMesh || !m || m.userData.kl) return; m.userData.kl = 1; if (q === 0 && m.normalMap) { m.normalMap.dispose(); m.normalMap = null; } const mx = q === 0 ? 512 : q === 1 && !/head/i.test(m.name) ? 768 : 0, t = m.map; if (mx && t && t.image && t.image.width > mx) { const c = document.createElement('canvas'); c.width = c.height = mx; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(t.image, 0, 0, mx, mx); if (t.image.close) t.image.close(); t.image = c; t.needsUpdate = true; } if (/_hair$/.test(m.name)) { m.side = T.DoubleSide; m.roughness = .55; } }); }
  const load = f => files[f] || (files[f] = new Promise(res => RW.Engine.gltf.load(BASE + (FILE[f] || f) + '.glb', g => { if (g) schlank(g); res(g); }, null, () => res(null))));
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
  /** Nur zeichnen, was die Kamera sieht: Kugel um die ganze Figur, groß genug für jede Bewegung */
  const sicht = o => { o.geometry.boundingSphere = new T.Sphere(new T.Vector3(0, .95, 0), 1.7); o.frustumCulled = true; };
  // Skelett samt Haut klonen (wie ../figuren, ohne SkeletonUtils)
  function cloneRig(src) {
    const c = src.clone(true), bones = {};
    c.traverse(o => { if (o.isBone) bones[o.name] = o; });
    c.traverse(o => {
      if (!o.isSkinnedMesh) return;
      const sk = o.skeleton; o.bind(new T.Skeleton(sk.bones.map(b => bones[b.name]), sk.boneInverses.map(m => m.clone())), o.bindMatrix.clone());
      sicht(o); o.castShadow = RW.Engine.q > 0; o.receiveShadow = true;
    });
    return { scene: c, bones };
  }
  /** Kinder nutzen dieselben Bewegungen, nur sitzt die Hüfte tiefer */
  const kl = {}; function klein(c, k) { if (kl[k]) return kl[k]; const d = c.clone(); for (const t of d.tracks) if (/^Bip01\.position$/.test(t.name)) t.values = t.values.map(v => v * .77); return (kl[k] = d); }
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
  // ---------------------------------------------------------------- Eigene Figur: Körper + Gesicht + Farben + Statur
  // Kennung „pc_x“ + Körper (2 Stellen) + Gesicht (2) + Farbmaske (1, hex) + Hautton an/aus + Statur (1) – passt in das Online-Feld look.people,
  // die Farben selbst stehen in den normalen Aussehen-Feldern (top, bottom, shoes, hair.color, skin, hat). Kein Server-Umbau nötig.
  const BUILDS = [['schlank', -.008, 0], ['normal', 0, 0], ['sportlich', .004, .008], ['muskulös', .007, .017], ['kräftig', .022, .003]];
  const TUCH = [26, 36];   // Kopftuch und Kufija gehören zum Outfit: kein fremdes Gesicht darunter
  const enc = o => 'pc_x' + String(o.b).padStart(2, '0') + String(o.f).padStart(2, '0') + ((o.top ? 1 : 0) + (o.bottom ? 2 : 0) + (o.shoes ? 4 : 0) + (o.hair ? 8 : 0)).toString(16) + (o.skin ? 1 : 0) + (o.build == null ? 1 : o.build);
  const dec = id => { const m = /^pc_x(\d\d)(\d\d)([0-9a-f])([01])(\d)$/.exec(id || ''); if (!m || !MODELS[+m[1]] || !MODELS[+m[2]]) return null; const k = parseInt(m[3], 16); return { b: +m[1], f: TUCH.includes(+m[1]) ? +m[1] : +m[2], top: !!(k & 1), bottom: !!(k & 2), shoes: !!(k & 4), hair: !!(k & 8), skin: m[4] === '1', build: Math.min(4, +m[5]) }; };
  /** jede Kennung → Bauplan (normale Modelle: Körper = Gesicht, ohne Umfärben) */
  const plan = id => { const d = dec(id); if (d) return d; const i = Math.max(0, MODELS.findIndex(m => m[0] === id)); return { b: i, f: i, top: false, bottom: false, shoes: false, hair: false, skin: false, build: 1 }; };
  /** Gesichter, die auf jeden Körper passen (ohne Masken, Mützen und Helme) */
  const FACES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 18, 25, 27, 28, 29, 30, 31, 32, 33, 34, 35, 37, 38, 39, 40, 41, 42, 45, 46, 47, 48];
  const BARE = [28, 48];   // Röcke: Unterschenkel sind Haut
  const isHead = m => /head/i.test((m && m.name) || ''), isHair = m => /_ha(ir|t)$/.test((m && m.name) || '');   // Haarsträhnen, Tuch, Mütze: gehören zum Gesicht
  // Region je Eckpunkt aus den Knochengewichten: x = oben, y = Hose, z = Schuhe, w = Gesicht (Augen, Mund, Nase)
  const pix = {}; function pixels(tex) { const k = tex.uuid; if (pix[k] !== undefined) return pix[k]; try { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.drawImage(tex.image, 0, 0, 128, 128); pix[k] = g.getImageData(0, 0, 128, 128).data; } catch (e) { pix[k] = null; } return pix[k]; }
  const skinny = (r, g, b) => r > 70 && r > g * 1.08 && g > b * 1.02 && r - b > 22 && r - b < 135 && r < 252;
  function regions(o, ref, bare) {
    const geo = o.geometry; if (geo.userData.reg) return geo.userData.reg;
    const si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, uv = geo.attributes.uv, n = si.count, R = new Float32Array(n * 4), K = new Float32Array(n * 2), names = o.skeleton.bones.map(b => b.name), tex = o.material.map, P = tex && pixels(tex), head = isHead(o.material);
    const kind = names.map(q => /Foot|Toe/.test(q) ? 2 : /Pelvis|Thigh|Calf/.test(q) ? 1 : /Eye(?!brow)|Lip|Mouth|Tongue|Jaw|Caninus|Nose|Cheek/.test(q) ? 3 : 0), acc = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], hnd = names.map(q => head ? /Spine|Clavicle|UpperArm/.test(q) : /Hand|Finger|Neck/.test(q)), calf = names.map(q => /Calf|Thigh/.test(q)), hands = names.map(q => /Hand|Finger|Neck|Head|Nose|Cheek/.test(q));
    for (let i = 0; i < n; i++) {
      let h = 0, hd = 0, cf = 0; const w = [si.getX(i), si.getY(i), si.getZ(i), si.getW(i)], v = [sw.getX(i), sw.getY(i), sw.getZ(i), sw.getW(i)]; for (let k = 0; k < 4; k++) { if (v[k] > 0) { R[i * 4 + kind[w[k]]] += v[k]; if (hands[w[k]]) h += v[k]; if (hnd[w[k]]) hd += v[k]; if (bare && calf[w[k]]) cf += v[k]; } } K[i * 2 + 1] = hd;
      if (P && uv) { const x = ((uv.getX(i) % 1) + 1) % 1 * 127 | 0, y = ((uv.getY(i) % 1) + 1) % 1 * 127 | 0, q = (y * 128 + x) * 4, r = P[q], g = P[q + 1], b = P[q + 2], S3 = r + g + b + 1, sk = ref ? Math.hypot(r / S3 - ref[0], g / S3 - ref[1], b / S3 - ref[2]) < .04 && S3 > ref[3] * .45 && S3 < ref[3] * 1.65 : skinny(r, g, b); K[i * 2] = sk || cf > .75 && r > 60 && R[i * 4 + 2] < .3 || cf > .02 && r > 80 && r > g * 1.12 ? 1 : 0; let z = -1; if (sk && (h > .5 || head)) z = 3; else if (!head && !sk) z = R[i * 4 + 2] > .5 ? 2 : R[i * 4 + 1] > .5 ? 1 : 0; else if (head && !sk && R[i * 4 + 3] < .3) z = 0; if (z >= 0) { const A = acc[z]; A[0] += r; A[1] += g; A[2] += b; A[3]++; } }
    }
    { const ix = geo.index, sum = new Float32Array(n), cnt = new Float32Array(n), at = new Map(), ps = geo.attributes.position, id = new Int32Array(n); for (let i = 0; i < n; i++) { const k = [ps.getX(i), ps.getY(i), ps.getZ(i)].map(q => Math.round(q * 1e4)).join(); if (!at.has(k)) at.set(k, i); id[i] = at.get(k); } for (let it = 0; it < 2 && ix; it++) { sum.fill(0); cnt.fill(0); for (let i = 0; i < ix.count; i += 3) { const t = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)], q = (K[t[0] * 2] + K[t[1] * 2] + K[t[2] * 2]) / 3; for (const j of t) { sum[id[j]] += q; cnt[id[j]]++; } } for (let i = 0; i < n; i++) if (cnt[id[i]]) K[i * 2] = sum[id[i]] / cnt[id[i]]; } }
    const lin = v => Math.pow(v / 255, 2.2), avg = acc.map(A => A[3] ? new T.Vector3(lin(A[0] / A[3]), lin(A[1] / A[3]), lin(A[2] / A[3])) : new T.Vector3(.3, .22, .16));
    geo.setAttribute('aReg', new T.BufferAttribute(R, 4)); geo.setAttribute('aSk', new T.BufferAttribute(K, 2)); { const A = acc[3], q = A[3] ? [A[0] / A[3], A[1] / A[3], A[2] / A[3]] : [200, 150, 120], t = q[0] + q[1] + q[2] + 1; return (geo.userData.reg = { avg, ref: [q[0] / t, q[1] / t, q[2] / t, t] }); }
  }
  /** Umfärben im Shader: Falten, Nähte und Schatten der Textur bleiben, nur die Farbe wechselt. Haut wird am Farbton erkannt. */
  function dye(o, L, d, s, ref) {
    const reg = regions(o, ref, BARE.includes(d.b)), head = isHead(o.material), hk = RW.Sport && RW.Sport.haut(o, head ? /Head|Neck|Nose|Cheek/ : /Hand|Finger/, .55), m = o.material = o.material.clone(), C = (v, f) => new T.Color(/^#/.test(v || '') ? v : f).convertSRGBToLinear(), B = BUILDS[d.build] || BUILDS[1];
    const U = { uOn: { value: new T.Vector4(d.top ? 1 : 0, d.bottom ? 1 : 0, d.shoes ? 1 : 0, d.skin || d.haut ? 1 : 0) }, uHair: { value: d.hair && head ? 1 : 0 }, uC0: { value: C(L.top, '#ff3d8b') }, uC1: { value: C(L.bottom, '#161d3a') }, uC2: { value: C(L.shoes, '#f5f5ff') }, uCh: { value: C(L.hair && L.hair.color, '#3a2a1a') }, uCs: { value: d.haut ? new T.Color().fromArray(d.haut) : C(L.skin, '#e8b88a').multiply(new T.Color(.6, .5, .5)) }, uA0: { value: reg.avg[0] }, uA1: { value: reg.avg[1] }, uA2: { value: reg.avg[2] }, uAs: { value: hk ? new T.Vector3().fromArray(hk) : reg.avg[3] }, uCut: { value: 0 }, uFat: { value: new T.Vector2(head ? 0 : B[1] / s, head ? 0 : B[2] / s) } };
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = 'attribute vec4 aReg; attribute vec2 aSk; varying vec4 vReg; varying vec2 vSk; uniform vec2 uFat;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vReg = aReg; vSk = aSk; transformed += normalize(objectNormal) * (1. - clamp(aSk.y * 1.4, 0., 1.)) * (uFat.x * (1. - aReg.z) + uFat.y * aReg.x * (1. - aReg.y));');
      sh.fragmentShader = 'varying vec4 vReg; varying vec2 vSk; uniform float uCut; uniform vec4 uOn; uniform float uHair; uniform vec3 uC0, uC1, uC2, uCh, uCs, uA0, uA1, uA2, uAs;\nfloat lum_(vec3 c) { return dot(c, vec3(.3, .59, .11)); }\nvec3 dye_(vec3 c, vec3 to, vec3 av) { float k = clamp(lum_(c) / max(.012, lum_(av)), .22, 2.1); return to * mix(1., k, .82) + vec3(max(0., k - 1.5)) * .05; }\nvec3 skin_(vec3 c) { float k = clamp(lum_(c) / max(.02, lum_(uAs)), .2, 1.55); return mix(uCs * k, c * clamp(uCs / max(uAs, vec3(.03)), .1, 2.6), .35); }\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' + (head
        ? ' if (uCut > .5 && vSk.y > .66) discard; { vec3 c = diffuseColor.rgb; float l = lum_(c), ls = lum_(uAs); float wr = c.r / max(.001, c.r + c.g + c.b); float sk = smoothstep(.36, .43, wr) * smoothstep(ls * .16, ls * .4, l); float hr = (1. - sk) * (1. - smoothstep(.12, .4, vReg.w)); if (uOn.w > .5) c = mix(c, skin_(c), sk); if (uHair > .5) c = mix(c, dye_(diffuseColor.rgb, uCh, max(uA0, vec3(.02))), hr); diffuseColor.rgb = c; }'
        : ' { vec3 c = diffuseColor.rgb; float mx = max(c.r, c.g), l = lum_(c), ls = lum_(uAs); vec3 nc = c / max(.001, c.r + c.g + c.b), ns = uAs / max(.001, uAs.r + uAs.g + uAs.b); float sk = (1. - smoothstep(.09, .17, distance(nc, ns))) * smoothstep(ls * .25, ls * .5, l) * (1. - smoothstep(ls * 2.2, ls * 3., l)); sk = smoothstep(.45, .6, sk * .34 + vSk.x * .52 + clamp(vSk.y, 0., 1.) * .3); vec3 o = c; float t = step(.5, vReg.x + vReg.w), h = step(.5, vReg.y), f = step(.5, vReg.z); if (uOn.x > .5) o = mix(o, dye_(c, uC0, uA0), t); if (uOn.y > .5) o = mix(o, dye_(c, uC1, uA1), h); if (uOn.z > .5) o = mix(o, dye_(c, uC2, uA2), f); vec3 ks = uOn.w > .5 ? skin_(c) : c; diffuseColor.rgb = mix(o, ks, sk * (1. - f)); void(mx); }').replace('float mx = max(c.r, c.g), l', 'float l').replace(' void(mx);', ''));
    };
    m.customProgramCacheKey = () => 'pdye2' + (head ? 'h' : 'b'); m.userData.own = 1;
  }
  /** Haarsträhnen umfärben: Helligkeit der Strähnen bleibt */
  function farbe(o, L) { const P = o.material.map && pixels(o.material.map); let l = 0, n = 0; if (P) for (let i = 0; i < P.length; i += 4) if (P[i + 3] > 140) { l += Math.pow((P[i] * .3 + P[i + 1] * .59 + P[i + 2] * .11) / 255, 2.2); n++; } const m = o.material = o.material.clone(), U = { uCh: { value: new T.Color(L.hair && L.hair.color || '#3a2a1a').convertSRGBToLinear() }, uAv: { value: Math.max(.006, n ? l / n : .05) } }; m.userData.own = 1; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.fragmentShader = 'uniform vec3 uCh; uniform float uAv;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = uCh * clamp(dot(diffuseColor.rgb, vec3(.3, .59, .11)) / uAv, .3, 2.2);'); }; m.customProgramCacheKey = () => 'phair'; }
  /** Kopfbedeckungen, Brillen, Kopfhörer für echte Figuren – in Metern um den Kopf gebaut */
  function hat(fig, rig, h, headO, s) {
    const hd = rig.bones.Bip01_Head; if (!hd || !headO) return; rig.scene.updateMatrixWorld(true); headO.skeleton.update();
    const v = new T.Vector3(), b = new T.Box3(), pos = headO.geometry.attributes.position, nk = rig.bones.Bip01_Neck ? rig.bones.Bip01_Neck.getWorldPosition(new T.Vector3()).y : -1e9, inv0 = rig.scene.matrixWorld.clone().invert ? rig.scene.matrixWorld.clone().invert() : null; void inv0; void nk;
    const hp = hd.getWorldPosition(new T.Vector3()); for (let i = 0; i < pos.count; i += 2) { v.fromBufferAttribute(pos, i); headO.boneTransform(i, v); v.applyMatrix4(headO.matrixWorld); if (v.y > hp.y + .02 * s / s && Math.hypot(v.x - hp.x, v.z - hp.z) < .24) b.expandByPoint(v); } if (b.isEmpty()) return;
    const cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2, rx = Math.min(.105, (b.max.x - b.min.x) / 2), rz = Math.min(.125, (b.max.z - b.min.z) / 2), top = b.max.y, g = new T.Group(), lin = c => new T.Color(c).convertSRGBToLinear(), m = new T.MeshStandardMaterial({ color: lin(h.color || '#1d1d22'), roughness: .55, metalness: h.type === 'crown' ? .8 : 0 }), blk = new T.MeshStandardMaterial({ color: '#0b0b0e', roughness: .15, metalness: .4 });
    const add = (geo, mat, x, y, z, r) => { const q = new T.Mesh(geo, mat); q.position.set(x, y, z); if (r) q.rotation.set(r[0], r[1], r[2]); q.castShadow = true; g.add(q); return q; }, dome = (k, y, hh) => { const q = add(new T.SphereGeometry(1, 26, 14, 0, 6.2832, 0, 1.62), m, 0, y, 0); q.scale.set(rx * k, hh, rz * k); return q; }, ey = -.115;
    const t = h.type; if (t === 'cap') { dome(1.1, -.085, .1); const br = add(new T.CylinderGeometry(rx * 1.02, rx * 1.02, .011, 24, 1, false, -1.2, 2.4), m, 0, -.082, rz * .55, [.12, 0, 0]); br.scale.z = 1.25; add(new T.SphereGeometry(.009, 8, 6), m, 0, .016, 0); } else if (t === 'beanie') { dome(1.13, -.09, .125); add(new T.TorusGeometry(1, .16, 10, 30), m, 0, -.082, 0, [Math.PI / 2, 0, 0]).scale.set(rx * 1.09, rz * 1.09, .11); } else if (t === 'helmet') { dome(1.22, -.1, .14); add(new T.CylinderGeometry(rx * 1.4, rx * 1.5, .012, 26), m, 0, -.1, .01).scale.z = 1.2; }
    else if (t === 'band') { const q = add(new T.CylinderGeometry(1, 1, .038, 30, 1, true), m, 0, -.075, 0, [-.1, 0, 0]); q.scale.set(rx * 1.08, 1, rz * 1.08); m.side = T.DoubleSide; } else if (t === 'sunglasses') { for (const x of [-1, 1]) { add(new T.CylinderGeometry(.027, .024, .008, 20), blk, x * .034, ey, rz * .97, [Math.PI / 2, 0, 0]).scale.set(1.05, 1, .85); add(new T.BoxGeometry(.005, .007, rz * 1.05), blk, x * (rx * .93), ey + .008, rz * .42); } add(new T.BoxGeometry(.022, .005, .005), blk, 0, ey + .008, rz * 1.0); }
    else if (t === 'tophat') { add(new T.CylinderGeometry(rx * 1.02, rx * .95, .17, 26), m, 0, .02, 0).scale.z = 1.12; add(new T.CylinderGeometry(rx * 1.6, rx * 1.6, .01, 30), m, 0, -.06, 0).scale.z = 1.12; } else if (t === 'cowboy') { add(new T.CylinderGeometry(rx * .8, rx * 1.02, .12, 24), m, 0, 0, 0).scale.z = 1.15; const q = add(new T.TorusGeometry(rx * 1.45, rx * .42, 8, 34), m, 0, -.055, 0, [Math.PI / 2, 0, 0]); q.scale.set(1, 1.1, .1); add(new T.CylinderGeometry(rx * 1.04, rx * 1.04, .018, 24), blk, 0, -.045, 0).scale.z = 1.14; }
    else if (t === 'crown') { const q = add(new T.CylinderGeometry(rx * 1.02, rx * .96, .05, 26, 1, true), m, 0, -.02, 0); m.side = T.DoubleSide; q.scale.z = 1.1; for (let i = 0; i < 7; i++) { const w = i / 7 * 6.283; add(new T.ConeGeometry(.017, .045, 5), m, Math.cos(w) * rx * 1.02, .025, Math.sin(w) * rx * 1.12); } } else if (t === 'headphones') { add(new T.TorusGeometry(rx * 1.14, .012, 8, 32, Math.PI), m, 0, -.11, 0).scale.y = (.128) / (rx * 1.14); for (const x of [-1, 1]) { add(new T.CylinderGeometry(.038, .038, .032, 20), m, x * rx * 1.12, -.125, 0, [0, 0, Math.PI / 2]); add(new T.TorusGeometry(.028, .011, 8, 18), blk, x * rx * 1.0, -.125, 0, [0, Math.PI / 2, 0]); } }
    else if (t === 'party') add(new T.ConeGeometry(rx * .6, .2, 20), m, .015, .07, 0, [0, 0, -.14]); else if (t === 'bunny') for (const x of [-1, 1]) { const q = add(new T.SphereGeometry(.03, 12, 10), m, x * .04, .085, -.01, [0, 0, x * -.16]); q.scale.set(.85, 3.4, .45); } else if (t === 'flowers') { const cs = [h.color || '#ff3d8b', '#ffffff', '#ffd45a', '#ff7eb6', '#9fd4ff']; for (let i = 0; i < 13; i++) { const w = i / 13 * 6.283; add(new T.IcosahedronGeometry(.02, 1), new T.MeshStandardMaterial({ color: lin(cs[i % 5]), roughness: .8 }), Math.cos(w) * rx * 1.06, -.055, Math.sin(w) * rz * 1.06); } }
    else if (t === 'halo') add(new T.TorusGeometry(rx * .95, .009, 8, 34), new T.MeshBasicMaterial({ color: '#ffe27a', toneMapped: false }), 0, .1, 0, [Math.PI / 2, 0, 0]); else if (t === 'horns') for (const x of [-1, 1]) add(new T.ConeGeometry(.016, .07, 10), m, x * .05, .012, .03, [.15, 0, x * -.35]); else if (t === 'beret') { const q = add(new T.SphereGeometry(1, 24, 12), m, -.018, -.028, 0, [0, 0, .2]); q.scale.set(rx * 1.3, .038, rz * 1.18); } else if (t === 'santa') { add(new T.ConeGeometry(rx * 1.02, .22, 22), m, .015, .05, -.01, [.2, 0, -.3]); const w = new T.MeshStandardMaterial({ color: '#fff', roughness: .95 }); add(new T.TorusGeometry(1, .2, 10, 28), w, 0, -.055, 0, [Math.PI / 2, 0, 0]).scale.set(rx, rz, .1); add(new T.SphereGeometry(.026, 10, 8), w, .06, .15, -.03); }
    g.position.set(cx, top, cz); g.updateMatrix(); g.matrix.premultiply(new T.Matrix4().copy(hd.matrixWorld).invert()); g.matrix.decompose(g.position, g.quaternion, g.scale); hd.add(g);
  }
  /** Kopf ohne Kragen und Brust, unten waagerecht abgeschlossen (hj = Kopfgelenk in Ruhelage) */
  const teile = new Map();
  function kopfTeil(g0, hj, w) { const key = g0.uuid; let g = teile.get(key); if (g) return g; const p = g0.attributes.position, ix = g0.index, I = [], c = hj.y - .03; for (let i = 0; i < ix.count; i += 3) { const t = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; if (Math.max(p.getY(t[0]), p.getY(t[1]), p.getY(t[2])) > c) I.push(...t); } g = g0.clone(); g.userData = g0.userData; g.setIndex(I); const q = g.attributes.position; for (let i = 0; i < q.count; i++) if (q.getY(i) < c + (w ? 0 : .034)) { const x = q.getX(i) - hj.x, z = q.getZ(i) - hj.z, l = Math.hypot(x, z) || 1, k = Math.min(1, (q.getY(i) < c ? .057 : .072) / l); q.setXYZ(i, hj.x + x * k, Math.max(c, q.getY(i)), hj.z + z * k); } g.boundingSphere = new T.Sphere(new T.Vector3(0, .95, 0), 1.7); teile.set(key, g); return g; }
  /** Hals und Ausschnitt des eigenen Kopfes: bleibt am Körper, wenn ein anderes Gesicht gewählt ist */
  function halsTeil(g0, hj) { const key = 'h' + g0.uuid; let g = teile.get(key); if (g) return g; const p = g0.attributes.position, ix = g0.index, I = [], c = hj.y + .012, R = j => Math.hypot(p.getX(j) - hj.x, p.getZ(j) - hj.z); for (let i = 0; i < ix.count; i += 3) { const t = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; if (Math.min(...t.map(j => p.getY(j))) < c - .002 && t.every(j => p.getY(j) > c || p.getY(j) < hj.y - .075 || R(j) < .118)) I.push(...t); } g = g0.clone(); g.userData = g0.userData; g.setIndex(I); const q = g.attributes.position; for (let i = 0; i < q.count; i++) if (q.getY(i) > c) { const k = Math.min(1, .05 / (R(i) || 1)); q.setXYZ(i, hj.x + (p.getX(i) - hj.x) * k, c, hj.z + (p.getZ(i) - hj.z) * k); } g.boundingSphere = new T.Sphere(new T.Vector3(0, .95, 0), 1.7); teile.set(key, g); return g; }
  const gelenk = o => new T.Vector3().setFromMatrixPosition(o.skeleton.boneInverses[o.skeleton.bones.findIndex(b => /_Head$/.test(b.name))].clone().invert());
  async function make(n, opt) {
    opt = opt || {}; const L = opt.look || opt;
    const id = typeof n === 'string' ? n : MODELS[num(n)][0], d = plan(id), M = MODELS[d.b], FM = MODELS[d.f];
    const gl = await load(M[0]); if (!gl) return null; const gf = d.f === d.b ? gl : await load(FM[0]) || gl;
    if (!boneNames) { boneNames = new Set(); gl.scene.traverse(o => { if (o.name) boneNames.add(o.name); }); }
    const rig = cloneRig(gl.scene), I = measure(M[0], gl.scene);
    // Kopfknochen liegt ~0.1 m unter dem Scheitel, Fußknochen ~0.08 m über dem Boden
    const want = (opt.height || (M[1] === 'f' ? 1.66 : 1.78)) * (opt.size || L.size || 1), s = (want - 0.17) / I.h;
    // Füße genau auf den Boden: tiefsten Hautpunkt in der Stehpose einmal je Modell messen (statt Knochen-Schätzung)
    if (I.foot == null) { let c0 = await clip(M[1], 'idle'); if (c0 && /^pc_k/.test(M[0])) c0 = klein(c0, M[1] + 'idle'); I.foot = footLevel(rig.scene, c0); }
    // anderes Gesicht: Kopf des zweiten Modells an dieses Skelett binden
    let headO = null, swap = false, hairO = [], halsO = null; const bodyO = []; rig.scene.traverse(o => { if (o.isSkinnedMesh) { if (isHead(o.material)) headO = o; else if (isHair(o.material)) hairO.push(o); else bodyO.push(o); } });
    if (gf !== gl && headO) { let src = null; gf.scene.traverse(o => { if (o.isSkinnedMesh && isHead(o.material)) src = o; }); if (src && src.skeleton.bones.every(b => rig.bones[b.name])) { const c = src.clone(); c.material = src.material; c.position.copy(headO.position); c.quaternion.copy(headO.quaternion); c.scale.copy(headO.scale); c.bind(new T.Skeleton(src.skeleton.bones.map(b => rig.bones[b.name]), src.skeleton.boneInverses.map(m => m.clone())), src.bindMatrix.clone()); sicht(c); c.castShadow = headO.castShadow; c.receiveShadow = true; headO.parent.add(c); halsO = headO; const hj0 = gelenk(halsO), hj1 = gelenk(c); regions(halsO); regions(c); halsO.userData.hals = 1; halsO.geometry = halsTeil(halsO.geometry, hj0); c.geometry = kopfTeil(c.geometry, hj1, FM[1] === 'f'); if (!d.skin) d.haut = RW.Sport.haut(src, /Head|Neck|Nose|Cheek/, .55); headO = c; swap = true; for (const h of hairO) h.parent.remove(h); hairO = []; const hs = []; gf.scene.traverse(o => { if (o.isSkinnedMesh && isHair(o.material)) hs.push(o); }); for (const h of hs) { const k = h.clone(); k.material = h.material; k.bind(c.skeleton, h.bindMatrix.clone()); sicht(k); k.castShadow = c.castShadow; k.receiveShadow = true; c.parent.add(k); hairO.push(k); } } }
    if (d.top || d.bottom || d.shoes || d.hair || d.skin || d.build !== 1 || d.f !== d.b) { try { let own = null; gl.scene.traverse(o => { if (o.isSkinnedMesh && isHead(o.material)) own = o; }); const ref = own ? regions(own).ref : null; for (const o of bodyO) dye(o, L, d, s, ref); if (headO) dye(headO, L, Object.assign({}, d, { haut: null }), s); if (halsO) dye(halsO, L, Object.assign({}, d, { hair: 0, hals: 1 }), s); if (d.hair) for (const h of hairO) if (/_hair$/.test(h.material.name)) farbe(h, L); } catch (e) { /* ohne Umfärben */ } }
    const inner = new T.Group(); inner.add(rig.scene); inner.scale.setScalar(s); inner.position.y = -(I.foot * s);
    const wrap = new T.Group(); wrap.add(inner);
    if (L.hat && L.hat.type && dec(id)) { wrap.updateMatrixWorld(true); try { hat(null, rig, L.hat, headO, s); } catch (e) { /* ohne Hut */ } }
    const mixer = new T.AnimationMixer(rig.scene), acts = {}, kind = /^pc_k/.test(M[0]);
    const fig = { root: wrap, mixer, bones: { Head: rig.bones.Bip01_Head, head: rig.bones.Bip01_Head }, model: M[0], g: M[1], people: true, cur: null, curName: null, want: null };
    const start = async (name, o) => {
      const key = CLIP[name] || name; let c = await clip(M[1], key); if (kind && c) c = klein(c, M[1] + key); if (!c || fig.disposed) return;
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
    fig.dispose = () => { fig.disposed = true; mixer.stopAllAction(); mixer.uncacheRoot(rig.scene); rig.scene.traverse(o => { if (o.isMesh && o.material && o.material.userData.own) o.material.dispose(); }); if (wrap.parent) wrap.parent.remove(wrap); };
    if (RW.Tanz) RW.Tanz.wrap(fig); fig.play(opt.anim || 'idle', { fade: 0 });
    return fig;
  }
  /** Für Szenen ohne Wartezeit: Grundbewegungen beider Geschlechter vorab laden */
  function preload() { return Promise.all(['f', 'm'].flatMap(g => ['idle', 'walk'].map(k => clip(g, k))).concat([load(MODELS[0][0])])); }
    const byId = id => { const d = dec(id); return d ? MODELS[d.b] : MODELS.find(m => m[0] === id); };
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
  RW.People = { sicht, load, kopfTeil, CITY, num, FACES, clipOf: clip, BUILDS, enc, dec, plan, MODELS, CITIZENS, CLIP, make, preload, byId, thumbs, thumbCache, gender: n => (typeof n === 'string' ? (byId(n) || MODELS[0]) : MODELS[num(n)])[1],
    /** Stadtbewohner passend zum Körper (w/m) für Zufallsfiguren */
    pick: (i, body) => { const L = CITY.map(k => MODELS[k]).filter(m => !body || (body === 'w') === (m[1] === 'f')); return L[((i | 0) % L.length + L.length) % L.length][0]; } };
})(typeof window !== 'undefined' ? window : globalThis);
