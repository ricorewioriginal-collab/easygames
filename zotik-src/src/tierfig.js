// Tiere und Wesen der Märchenwelten (models/vf/tiere.glb, weich modelliert mit tools/zotik-figuren/tiere.py): Gegner und Begleittiere.
// Gleicher Aufbau wie mwfoes.js: Läufer {root, body, head, legs[4], tail}, Flieger {root, body, sh, flap}; die Bewegung in main.js dreht diese Gruppen.
import { GLTFLoader } from './glb.js';
import { detailTex, LAY } from './detail.js';
export function createTierfig({ T, TOUCH, glow, ersatz }) {
  const SCHLAG = new Set(['falke', 'rabe', 'stymphal', 'nachteule', 'wespe', 'dschinn', 'taube', 'thunfisch']);
  /* zweites Paket (wesen.glb, tools/zotik-figuren/wesen.py): Gegner und Endbosse der Kapitelwelten, wird erst geladen, wenn eines davon auftritt */
  const LAUF2 = ['moosgolem', 'schmiede', 'sandgolem', 'rostgolem', 'kristallgolem', 'pflastergolem', 'wurzelkoenigin', 'sphinx', 'luchs', 'seeschlange', 'muraene', 'drache', 'kristalldrache', 'uhrspinne', 'schwinge', 'eisvogel', 'sonnenvogel', 'alphawolf', 'dornwolf', 'krabbe', 'kaefer', 'nadler', 'meerhexe'];
  const FLUG2 = ['funke', 'falter', 'stern', 'spiegelspinne', 'scherbe', 'magnet', 'irrlicht', 'laubkoenig', 'rissling'], ZWEI = new Set([...LAUF2, ...FLUG2]), GLUT = { drache: 0xff5010, sonnenvogel: 0xffd040, uhrspinne: 0x9a6aff, meerhexe: 0x8aff4a, laubkoenig: 0xff9a30 };
  /* drittes Paket (monster.glb): die übrigen Gegner; viertes Paket (riss.glb): Orun, Superbosse, Weltenbrecher und Wächter */
  const LAUF3 = ['pilz', 'riese', 'tiger', 'ratte', 'spinne', 'skorpion', 'eisgolem', 'nullgolem', 'wasserspeier', 'affe', 'schleim', 'kettenimp', 'puglin', 'frostwolf', 'stoersender', 'rochen', 'tiefseefisch'], FLUG3 = ['hai', 'qualle', 'fledermaus', 'geist', 'steinfratze', 'pixelkaefer'];
  const RISS = ['orun', 'urwolf', 'kern', 'waechter', 'urwurzel', 'koloss', 'sandkoenig', 'abyss', 'frostherz', 'feuerkern', 'waldhueter', 'torwaechter', 'himmelsmuraene', 'aschenkoenig', 'nullschatten', 'quellecho', 'namenloser', 'tiefenwaechter'];
  const PAKET = {}; for (const k of ZWEI) PAKET[k] = 'wesen'; for (const k of [...LAUF3, ...FLUG3]) PAKET[k] = 'monster'; for (const k of RISS) PAKET[k] = 'riss';
  const OHNE = new Set(['dschinn', 'qualle', 'geist', ...FLUG2.filter(k => k !== 'falter')]);   // schweben ohne Flügel
  [...FLUG2, ...FLUG3].forEach(k => SCHLAG.add(k));
  const HEB = { taube: 1.1, falke: 1.1, thunfisch: .9, dschinn: 1.15 };   // Flughöhe, wenn sie als Person in der Welt stehen
  const HAT = new Set(['fahlhirsch', 'reiter', 'pferd', 'loewe', 'katze', 'eber', 'baer', 'mungo', 'elefant', 'kroete', 'krokodil', 'hase', 'kuerbis', 'giftapfel', 'dornling', 'polyp', 'hydra', 'schlange', 'grinsekatze', 'panther', 'wolf', 'spuerhund', 'fuchs', 'ziege', 'siebenschlaefer', 'raupe', 'grille', 'flamingo', ...SCHLAG, ...LAUF2, ...LAUF3, ...RISS]);
  const ALIAS = { rothund: 'wolf', steppenwolf: 'wolf' };
  const AUS = /[?&]notier/.test(location.search), mats = new Map(), packs = {};
  /* Oberfläche je Art wie in AERU/Aetherion: Detailschicht (Schuppen, Platte, Fell, Leder, glatt) mit Normalen, Helligkeit und Rauheit, Gold in Platten, Randlicht */
  const SCHICHT = { scale: /^(drache|kristalldrache|schlange|krokodil|seeschlange|muraene|hai|thunfisch|rochen|tiefseefisch|krabbe|kaefer|skorpion|pixelkaefer|uhrspinne|spinne|spiegelspinne|hydra|kroete|nadler|himmelsmuraene|polyp|raupe)$/, plate: /(golem|koloss|schmiede|wasserspeier|steinfratze|waechter|sphinx|^kern$|magnet|scherbe|feuerkern|urwurzel|aschenkoenig)/, leather: /^(fledermaus|stymphal|schwinge|kettenimp|puglin|riese|dschinn)$/, plain: /^(geist|irrlicht|funke|stern|qualle|schleim|falter|rissling|quellecho|nullschatten|namenloser|abyss|frostherz|laubkoenig)$/ };
  const schicht = k => SCHICHT.plate.test(k) ? LAY.plate : SCHICHT.scale.test(k) ? LAY.scale : SCHICHT.plain.test(k) ? LAY.plain : SCHICHT.leather.test(k) ? LAY.leather : LAY.hair;
  const PBR = { [LAY.plate]: [.55, .3, .35, 2.6], [LAY.scale]: [.46, .08, .2, 6], [LAY.leather]: [.62, 0, .2, 5], [LAY.hair]: [.88, 0, .3, 7], [LAY.plain]: [.4, 0, 0, 7] };   // Rauheit, Metall, Goldanteil, Muster je Meter
  /* Aussehen = feste Punktfarbe + Anteil · Gegnerfarbe; Augen und Glut leuchten */
  function mat(hex, hell = 0, lay = LAY.hair) {   // hell: Eigenlicht für dunkle Umgebungen (Schiffsflug)
    const key = hex + '/' + hell + '/' + lay; let m = mats.get(key); if (m) return m; const c = new T.Color(hex), l = c.r * .3 + c.g * .59 + c.b * .11; if (l < .16) c.lerp(new T.Color(.5, .48, .62), .24 - l); c.convertSRGBToLinear();
    const p = PBR[lay] || PBR[LAY.hair];
    m = new T.MeshStandardMaterial({ roughness: p[0], metalness: 0, vertexColors: true }); m.name = 'tier';
    m.onBeforeCompile = s => { s.uniforms.tierC = { value: c }; s.uniforms.uDet = { value: detailTex(T) }; s.uniforms.uLay = { value: lay }; s.uniforms.uPbr = { value: new T.Vector4(p[0], p[1], p[2], p[3]) };
      s.vertexShader = 'attribute vec2 tg; varying vec2 vTg; varying vec3 vO; varying vec3 vON;\n' + s.vertexShader.replace('#include <color_vertex>', 'vColor.rgb = color.rgb * color.rgb; vTg = tg;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position; vON = normal;');
      s.fragmentShader = 'precision highp sampler2DArray; uniform sampler2DArray uDet; uniform vec3 tierC; uniform vec4 uPbr; uniform float uLay; varying vec2 vTg; varying vec3 vO; varying vec3 vON; vec4 fD; vec2 dU; float dm;\n' + s.fragmentShader
        .replace('#include <color_fragment>', `vec3 aN = abs(vON); dU = (aN.x > aN.y && aN.x > aN.z ? vO.zy : aN.y > aN.z ? vO.xz : vO.xy) * uPbr.w; dm = 1.0 - smoothstep(0.05, 0.45, vTg.y); fD = texture(uDet, vec3(dU, uLay));
          diffuseColor.rgb = vColor.rgb + tierC * vTg.x; diffuseColor.rgb *= mix(1.0, fD.b * 1.45, dm); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.85, .68, .3) * (.4 + fD.b * .6), fD.a * uPbr.z * dm);`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(mix(uPbr.x, .3, fD.a * uPbr.z * dm) + (1.0 - fD.b * 1.45) * .14 * dm, .12, 1.0);')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(uPbr.y, .85, fD.a * uPbr.z * dm) * dm;')
        .replace('#include <normal_fragment_maps>', `if (dm > 0.01 && dot(normal, normal) > 0.25) { vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 s0 = dFdx(dU), s1 = dFdy(dU); vec3 N0 = normal; vec3 c1 = cross(q1, N0), c0 = cross(N0, q0); vec3 tT = c1 * s0.x + c0 * s1.x, tB = c1 * s0.y + c0 * s1.y; float dt = max(dot(tT, tT), dot(tB, tB));
          if (dt > 1e-20) { float iv = inversesqrt(dt); vec2 mp = (fD.rg * 2.0 - 1.0) * dm; normal = normalize(tT * (mp.x * iv) + tB * (mp.y * iv) + N0 * sqrt(max(0.05, 1.0 - dot(mp, mp)))); } }`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * (' + (.2 + hell).toFixed(2) + ' + vTg.y * 1.5) + vec3(.45, .55, .8) * pow(1.0 - saturate(dot(normalize(vViewPosition), normal)), 3.0) * .22 * dm;'); };
    m.customProgramCacheKey = () => 'zotik-tier' + hell + 'd' + lay; mats.set(key, m); return m;
  }
  const load = kind => { const datei = PAKET[kind] || 'tiere'; return packs[datei] || (packs[datei] = new Promise((res, rej) => new GLTFLoader().load('models/vf/' + datei + '.glb', res, null, rej)).then(g => { const P = {};
    g.scene.traverse(o => { if (!o.isMesh) return; const [art, teil] = (o.userData.name || o.name).split('|'), A = o.geometry.attributes, n = A.position.count, s = o.scale.x;
      const nimm = (a, k, F, f) => { const u = new F(n * k), get = ['getX', 'getY', 'getZ']; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) u[i * k + j] = a[get[j]](i) * f; return u; }, q = new T.BufferGeometry();
      const roh = a => (a.isInterleavedBufferAttribute ? a.data.array : a.array), nz = a => !a.normalized ? 1 : roh(a) instanceof Int16Array ? 1 / 32767 : roh(a) instanceof Int8Array ? 1 / 127 : 1;
      q.setIndex(o.geometry.index); q.setAttribute('position', new T.BufferAttribute(nimm(A.position, 3, Float32Array, s * nz(A.position)), 3)); q.setAttribute('normal', new T.BufferAttribute(nimm(A.normal, 3, Int8Array, 1), 3, true));
      q.setAttribute('color', new T.BufferAttribute(nimm(A.color, 3, Uint8Array, 1), 3, true)); q.setAttribute('tg', new T.BufferAttribute(nimm(A._tg, 2, Uint8Array, 1), 2, true)); q.computeBoundingSphere(); (P[art] = P[art] || {})[teil] = { q, p: o.position.clone() }; });
    return P; })); };
  function make(kind, col, boss, person, notfall) {
    kind = ALIAS[kind] || kind;
    if (!HAT.has(kind) || AUS) return null; if (Array.isArray(col)) col = col[0]; const root = new T.Group(), body = new T.Group(), fl = SCHLAG.has(kind), L = [], neu = p => { const g = new T.Group(); (p || body).add(g); return g; }; const halt = neu(root); halt.add(body); if (person && fl) halt.position.y = HEB[kind] || 0; let farbe = col;
    const head = neu(), tail = neu(), legs = fl ? [] : [neu(), neu(), neu(), neu()], sh = fl ? (OHNE.has(kind) ? [] : kind === 'wespe' ? [neu(), neu(), neu(), neu()] : [neu(), neu()]) : null;
    const P = { root, body, head, tail, legs, tierK: kind, tier: { fertig: false, tint(tc, k) { farbe = new T.Color(farbe).lerp(tc, Math.min(.7, k * 2)).getHex(); for (const m of L) m.material = mat(farbe, 0, schicht(kind)); } } }; if (fl) { P.sh = sh; P.flap = true; }
    load(kind).then(A => { const D = A[kind]; for (const n in D) { const g = n === 'b' ? body : n === 'k' ? head : n === 's' ? tail : n === 'r' ? neu() : n[0] === 'f' ? sh[+n[1]] : legs[+n]; if (g !== body) g.position.copy(D[n].p); const m = new T.Mesh(D[n].q, mat(farbe, 0, schicht(kind))); m.castShadow = !TOUCH; m.receiveShadow = false; g.add(m); L.push(m); if (n === 'r') m.onBeforeRender = () => { g.rotation.y = performance.now() / 1000 * 1.3; }; if (person && fl && n === 'b') m.onBeforeRender = () => { const t = performance.now() / 1000; sh.forEach((q, i) => { q.rotation.z = (i % 2 ? -1 : 1) * (.1 + Math.sin(t * (kind === 'thunfisch' ? 3 : 7)) * .4); }); halt.position.y = (HEB[kind] || 0) + Math.sin(t * 1.6) * .08; }; } P.tier.fertig = true; })
      .catch(e => { console.warn('[Zotik] Tiere', e && e.message); const q = notfall ? notfall() : ersatz && ersatz(kind, col, boss); if (q) body.add(q.root); });
    if (kind === 'dschinn') body.add(glow(col, 2.6, 0, .1, 0, .35)); if (boss) { root.add(glow(0xfff0a0, 1.2, 0, .2, 0, .25)); body.add(glow(GLUT[kind] || col, 4, 0, 1.3, 0, .25)); } else if (FLUG2.includes(kind) || kind === 'geist' || kind === 'qualle') body.add(glow(col, 2.2, 0, 0, 0, .3));
    return P;
  }
  /* ganze Figur als ein Netz (Schiffsflug: viele kleine Gegner, ein Zeichenaufruf je Gegner) */
  function netz(kind, col, f = 1, hell = 0) {
    return load(kind).then(A => { const D = Object.values(A[kind]), V = D.reduce((s, d) => s + d.q.attributes.position.count, 0), I = D.reduce((s, d) => s + d.q.index.count, 0), g = new T.BufferGeometry(), B = { position: new Float32Array(V * 3), normal: new Int8Array(V * 3), color: new Uint8Array(V * 3), tg: new Uint8Array(V * 2) }, ix = new Uint32Array(I); let v = 0, i = 0; const box = new T.Box3();
      for (const d of D) { const a = d.q.attributes, n = a.position.count, P = a.position.array; for (let k = 0; k < n; k++) { B.position[(v + k) * 3] = (P[k * 3] + d.p.x) * f; B.position[(v + k) * 3 + 1] = (P[k * 3 + 1] + d.p.y) * f; B.position[(v + k) * 3 + 2] = (P[k * 3 + 2] + d.p.z) * f; }
        B.normal.set(a.normal.array, v * 3); B.color.set(a.color.array, v * 3); B.tg.set(a.tg.array, v * 2); const q = d.q.index; for (let k = 0; k < q.count; k++) ix[i++] = q.getX(k) + v; v += n; }
      g.setIndex(new T.BufferAttribute(ix, 1)); g.setAttribute('position', new T.BufferAttribute(B.position, 3)); g.setAttribute('normal', new T.BufferAttribute(B.normal, 3, true)); g.setAttribute('color', new T.BufferAttribute(B.color, 3, true)); g.setAttribute('tg', new T.BufferAttribute(B.tg, 2, true));
      g.computeBoundingBox(); box.copy(g.boundingBox); const c = box.getCenter(new T.Vector3()); const Q = B.position; for (let k = 0; k < Q.length; k += 3) { Q[k] -= c.x; Q[k + 1] -= c.y; Q[k + 2] -= c.z; } g.computeBoundingBox(); g.computeBoundingSphere(); return { geo: g, mat: mat(col, hell, schicht(kind)) }; });
  }
  return { make, load, netz, FLUG: SCHLAG, has: k => HAT.has(ALIAS[k] || k) && !AUS };
}
