// SHOW ME YOUR VOICE – 3D-Studio (three.js). Liegt hinter der Oberfläche, ersetzt das Hintergrundbild
// und zeichnet beim Auftritt die Notenbahn als 3D-Highway auf dem Bühnenboden. Spiellogik bleibt in stage.js.
// Fällt der 3D-Teil aus (altes Gerät, kein WebGL), bleibt einfach das Hintergrundbild stehen.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SU from 'three/addons/utils/SkeletonUtils.js';
import { MeshoptDecoder } from 'three/addons/loaders/meshopt_decoder.module.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { buildArena } from './arena3d.js';
import { buildAvatars, furBeard, curls } from './avatar3d.js';
import { cvTex, buildJury, buildLoft, buildZitter } from './sets3d.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const q = new URLSearchParams(location.search);
const sysReduced = matchMedia('(prefers-reduced-motion: reduce)').matches; let reduced = sysReduced;   // dazu „Weniger Bewegung“ in den Spiel-Einstellungen (siehe frame)
const mobile = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 700;
const cv = document.createElement('canvas'); cv.id = 'c3d'; cv.setAttribute('aria-hidden', 'true');
let r;
try { r = new THREE.WebGLRenderer({ canvas: cv, antialias: !mobile, powerPreference: 'high-performance', preserveDrawingBuffer: q.has('cap') }); }
catch (e) { throw new Error('3D nicht verfügbar'); }
document.getElementById('bg').after(cv); document.body.classList.add('has3d');
r.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.6 : 1.75));   // Handy: schärfer als vorher (1.25 sah pixelig aus)
r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.9;
r.shadowMap.enabled = !mobile; r.shadowMap.type = THREE.PCFSoftShadowMap;

const s = new THREE.Scene(); s.background = new THREE.Color(0x05030c); s.fog = new THREE.FogExp2(0x0a0618, 0.03);
const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
const FLOOR = 0.42;

const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);

// ---------- Show-Arena (arena3d.js) ----------
const arena = buildArena({ s, r, mobile, FLOOR, loader });
let ledText = '', ledHue = 320;

const jury = buildJury({ s });   // Pult, Sessel, Buzzer (sets3d.js)

// Konfetti / Funken
const NP = mobile ? 500 : 1400, pp = new Float32Array(NP * 3), pv = new Float32Array(NP * 3);
for (let i = 0; i < NP; i++) { pp[i * 3] = (Math.random() - 0.5) * 22; pp[i * 3 + 1] = Math.random() * 11; pp[i * 3 + 2] = (Math.random() - 0.5) * 16; }
const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
const dust = new THREE.Points(pg, new THREE.PointsMaterial({ map: cvTex(32, 32, g => { const q2 = g.createRadialGradient(16, 16, 0, 16, 16, 16); q2.addColorStop(0, 'rgba(255,255,255,1)'); q2.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q2; g.fillRect(0, 0, 32, 32); }), color: 0xffd9f0, size: 0.03, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false })); s.add(dust);
const CN = 600, cp = new Float32Array(CN * 3), cc = new Float32Array(CN * 3), cvel = new Float32Array(CN * 3);
const cgeo = new THREE.BufferGeometry(); cgeo.setAttribute('position', new THREE.BufferAttribute(cp, 3)); cgeo.setAttribute('color', new THREE.BufferAttribute(cc, 3));
const confetti = new THREE.Points(cgeo, new THREE.PointsMaterial({ size: 0.12, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false })); s.add(confetti);
for (let i = 0; i < CN; i++) cp[i * 3 + 1] = -50;
let confN = 0;
function boom(n, x, y, z, spread, cols) {
  for (let k = 0; k < n; k++) { const i = (confN++) % CN, c = new THREE.Color(cols[k % cols.length]);
    cp[i * 3] = x; cp[i * 3 + 1] = y; cp[i * 3 + 2] = z; cvel[i * 3] = (Math.random() - 0.5) * spread; cvel[i * 3 + 1] = Math.random() * spread * 0.9; cvel[i * 3 + 2] = (Math.random() - 0.5) * spread;
    cc[i * 3] = c.r; cc[i * 3 + 1] = c.g; cc[i * 3 + 2] = c.b; }
}

// ---------- Figuren: realistische Menschen (MakeHuman-Daten, CC0), erzeugt mit tools/smyv-cast ----------
const CAST = {}, MOVES = { m: {}, f: {} };   // geladene Figuren und Bewegungen
let singer = null, mix = null, judges = [], figReady = false;
const FEM = /^(lena|sophie|nina|jule|greta|mira|nova|elif|clara|yuki|fenja|pf)/;
const MOVE = { Idle: 'Idle', Cheer: 'Cheer', Interact: 'Talk with gestures', Sit_Chair_Idle: 'Sit idle (chair)', Spellcast_Raise: 'Dance (groove)', Running_A: 'Run', Walking_A: 'Walk', Clap: 'Clap', Dance: 'Dance (party bounce)', Bow: 'Bow', Wave: 'Wave', Look: 'Look around', Talk: 'Talk' };
const castLoad = {}, BEARD = { rico: 0.012, david: 0.006, benno: 0.007, tarik: 0.004, ruben: 0.006, kofi: 0.007 };   // Bartlänge in Metern
function loadCast(id) { return castLoad[id] || (castLoad[id] = loader.loadAsync('assets3d/cast/' + id + '.glb').then(g => { tuneMats(g.scene); if (BEARD[id]) furBeard(g.scene, BEARD[id], mobile ? 6 : 10); if (id === 'mira') { let h; g.scene.traverse(o => { if (o.isSkinnedMesh && o.material.name === 'Hair') h = o; }); if (h) curls(h, 0.04, mobile ? 9 : 16, new THREE.Color(0x2a1a14)); } CAST[id] = g; return g; })); }
// Haut, Stoff, Haare: Werte für echtes Bühnenlicht
function tuneMats(root) {
  root.traverse(o => { if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = !mobile; o.frustumCulled = false; const m = o.material, n = m.name;
    if (m.map) m.map.anisotropy = 4;
    if (n === 'Skin') { const k = m.clone(); const p = new THREE.MeshPhysicalMaterial(); THREE.MeshStandardMaterial.prototype.copy.call(p, k); p.roughness = 0.52; p.sheen = 0.35; p.sheenRoughness = 0.5; p.sheenColor = new THREE.Color(0xff9a80); p.specularIntensity = 0.55; p.name = n; o.material = p; skinDetail(p); }
    else if (/^Hair|Beard/.test(n)) { m.roughness = 0.42; m.alphaTest = 0.4; m.side = THREE.DoubleSide; }
    else if (/^Eyes/.test(n)) { m.roughness = 0.06; m.envMapIntensity = 1.6; }
  });
}
// Poren und feine Farbunterschiede, damit Haut in der Nahaufnahme nicht wie Plastik aussieht
function skinDetail(m) {
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nfloat sh1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sh1(i),sh1(i+vec2(1,0)),f.x),mix(sh1(i+vec2(0,1)),sh1(i+vec2(1,1)),f.x),f.y);}')
    .replace('#include <map_fragment>', '#include <map_fragment>\nfloat pore=sn(vMapUv*900.)*.6+sn(vMapUv*1900.)*.4;{float bl=sn(vMapUv*22.)*.6+sn(vMapUv*61.)*.4;diffuseColor.rgb*=mix(vec3(1.),vec3(1.07,.9,.88),(bl-.35)*.9);diffuseColor.rgb*=.94+.1*pore;}')
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(pore-.5)*.28,.2,1.);'); };
  m.customProgramCacheKey = () => 'smyv-skin';
}
function makeChar(sp) {
  const src = CAST[sp.id] || CAST.player, base = SU.clone(src.scene), g = new THREE.Group(); g.add(base);
  const m = new THREE.AnimationMixer(base), lib = MOVES[src.fem || FEM.test(sp.id) ? 'f' : 'm'], face = [], bone = {};
  base.traverse(o => { if (o.isBone) bone[o.name] = o; if (o.isMesh && o.morphTargetDictionary) face.push(o); });
  // Schultern etwas schmaler, Kopf etwas größer: natürlichere Bühnen-Proportionen
  if (lib === MOVES.m) ['LeftArm', 'RightArm'].forEach(n => { if (bone[n]) bone[n].position.multiplyScalar(0.86); }); if (bone.Head) bone.Head.scale.setScalar(lib === MOVES.m ? 1.07 : 1.04);
  const c = { f: g, m, base, face, bone, ph: Math.random() * 9, mouth: 0, smile: 0.35,
    play(name, fade) { const cl = lib[MOVE[name] || name]; if (!cl) return; const a = m.clipAction(cl); if (this.cur === a) return; a.reset().play(); if (this.cur && fade !== 0) a.crossFadeFrom(this.cur, fade || 0.3, false); else if (this.cur) this.cur.stop(); this.cur = a; },
    // Mimik: Blinzeln, Lächeln, Mund beim Singen
    live(t) { const b = (t + this.ph) % 4.3, bl = b < 0.16 ? Math.sin(b / 0.16 * Math.PI) : 0; face.forEach(o => { const d = o.morphTargetDictionary, w = o.morphTargetInfluences, set = (k, v) => { if (d[k] != null) w[d[k]] = v; }; set('eyeBlinkLeft', bl); set('eyeBlinkRight', bl); set('mouthSmile', this.smile); set('jawOpen', this.mouth); set('browInnerUp', this.mouth * 0.5); }); } };
  c.live(1); return c;
}
// Sitzfläche treffen: die Sitzbewegung hat einen eigenen Versatz, Hüfte genau über den Platz schieben
function seat(c, x, y, z) { c.play('Sit_Chair_Idle', 0); c.m.update(0.01); c.f.position.set(x, y, z); c.f.updateMatrixWorld(true); const h = c.bone.Hips.getWorldPosition(new THREE.Vector3()), q = c.f.parent ? c.f.parent.worldToLocal(h) : h; c.f.position.x += x - q.x; c.f.position.z += z - q.z; c.f.position.y += y + 0.12 - q.y; }
// Mikrofon in der rechten Hand: Arm per Zwei-Knochen-IK zum Mund führen (amt 0..1)
const ikA = new THREE.Vector3(), ikB = new THREE.Vector3(), ikC = new THREE.Vector3(), ikT = new THREE.Vector3(), ikP = new THREE.Vector3(), ikQ = new THREE.Quaternion(), ikR = new THREE.Quaternion(), ikD = new THREE.Vector3(), ikE = new THREE.Vector3();
function turnTo(b, from, to) { ikQ.setFromUnitVectors(from.normalize(), to.normalize()); b.getWorldQuaternion(ikR); ikQ.multiply(ikR); b.parent.getWorldQuaternion(ikR).invert(); b.quaternion.copy(ikR.multiply(ikQ)); b.updateWorldMatrix(false, true); }
function micPose(c, amt, t) {
  const B = c.bone, A = B.RightArm, F = B.RightForeArm, H = B.RightHand; if (!A || !F || !H || amt <= 0.01) return;
  const sv = [A, F, H].map(b => b.quaternion.clone());
  c.f.updateWorldMatrix(true, true); c.f.getWorldQuaternion(ikR); const fw = ikD.set(0, 0, 1).applyQuaternion(ikR).clone(), rt = new THREE.Vector3(-1, 0, 0).applyQuaternion(ikR);
  B.Head.getWorldPosition(ikT).addScaledVector(fw, 0.2).addScaledVector(rt, 0.045); ikT.y += -0.135 + Math.sin(t * 2.1) * 0.006;
  A.getWorldPosition(ikA); F.getWorldPosition(ikB); H.getWorldPosition(ikC); const a = ikA.distanceTo(ikB), b = ikB.distanceTo(ikC); let d = ikT.distanceTo(ikA); d = Math.min(d, a + b - 0.01);
  const dir = ikE.copy(ikT).sub(ikA).normalize().clone(), ca = (a * a + d * d - b * b) / (2 * a * d); ikP.copy(rt).multiplyScalar(0.55).addScaledVector(fw, 0.1); ikP.y -= 1; ikP.addScaledVector(dir, -ikP.dot(dir)).normalize();
  const el = ikA.clone().addScaledVector(dir, a * ca).addScaledVector(ikP, a * Math.sqrt(Math.max(0, 1 - ca * ca)));
  turnTo(A, ikB.clone().sub(ikA), el.clone().sub(ikA)); F.getWorldPosition(ikB); H.getWorldPosition(ikC); turnTo(F, ikC.clone().sub(ikB), ikT.clone().sub(ikB));
  [A, F].forEach((bn, i) => { const g = bn.quaternion.clone(); bn.quaternion.copy(sv[i]).slerp(g, amt); });
  if (B.RightHandMiddle1) FING.forEach(n => { const f = B['RightHand' + n]; if (f) { if (!f.userData.r) f.userData.r = f.quaternion.clone(); f.quaternion.copy(f.userData.r).multiply(GRIP); } });
}
const GRIP = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.85, 0, 0)), FING = ['Index', 'Middle', 'Ring', 'Pinky'].flatMap(n => [1, 2, 3].map(i => n + i));
function handMic() { const g = new THREE.Group(), bd = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.012, 0.17, 20), new THREE.MeshStandardMaterial({ color: 0x0d0d10, metalness: 0.7, roughness: 0.35 })), hd = new THREE.Mesh(new THREE.SphereGeometry(0.027, 24, 18), new THREE.MeshStandardMaterial({ color: 0xc9ccd4, metalness: 1, roughness: 0.32 })), rg = new THREE.Mesh(new THREE.TorusGeometry(0.0195, 0.004, 8, 24), new THREE.MeshBasicMaterial({ color: 0xff2f8e, toneMapped: false })); hd.position.y = 0.1; rg.position.y = 0.078; rg.rotation.x = Math.PI / 2; g.add(bd, hd, rg); return g; }
// Mikro liegt in der Faust und zeigt zum Mund
function placeMic(c) { if (!c.mic) return; const H = c.bone.RightHand, K = c.bone.RightHandMiddle1; H.getWorldPosition(ikA); K.getWorldPosition(ikB); ikC.copy(ikA).lerp(ikB, 0.85); const fw = ikD.set(0, 0, 1).applyQuaternion(c.f.getWorldQuaternion(ikR)); c.bone.Head.getWorldPosition(ikT).addScaledVector(fw, 0.115); ikT.y += 0.03; ikP.copy(ikT).sub(ikC).normalize(); ikC.addScaledVector(fw, 0.03); c.mic.position.copy(ikC); c.mic.quaternion.setFromUnitVectors(ikE.set(0, 1, 0), ikP); }
// Eigene Figur und Online-Mitspieler: Aussehen aus dem Avatar-Editor, wird bei Bedarf zusammengebaut
const avatars = buildAvatars({ loader, tuneMats, mobile });
function loadLook(lk) { const id = avatars.keyOf(lk); return avatars.load(lk).then(g => { CAST[id] = g; return id; }); }
const STAR = { body: 'f', skin: 1, hair: 'lang', hairColor: 1, outfit: 'glitzer', outfitColor: 7, acc: 'ohrring' };   // steht auf der Bühne, solange es noch keine eigene Figur gibt
let pSpec = null, pWant = '';
function playerSpec() { return pSpec || { id: avatars.keyOf(STAR) }; }
// Porträt: eigener kleiner Renderer mit Studiolicht, nacheinander, damit nichts ruckelt
let pr = null, prQ = Promise.resolve();
const FACES = { happy: [0.42, 0.06, 0], neutral: [0.15, 0, 0], shock: [0, 0.55, 0], sad: [0, 0, 0.9] };
function shoot(id, w, h, ex, view) {
  if (!pr) { pr = { r: new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }), s: new THREE.Scene(), cam: new THREE.PerspectiveCamera(20, 0.75, 0.1, 50) };
    pr.r.toneMapping = THREE.ACESFilmicToneMapping; pr.r.toneMappingExposure = 0.95; const es = new THREE.Scene(); es.background = new THREE.Color(0x14101c);
    [[0xfff0e0, 9, 2, 6, 6, 5, 3], [0xff3aa8, 6, -8, 2, -3, 3, 7], [0x4a7cff, 6, 8, 2, -3, 3, 7], [0xb060ff, 2.6, 0, 3, -9, 14, 5]].forEach(([c, k, x, y, z, a, b]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(a, b), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); });
    pr.s.environment = new THREE.PMREMGenerator(pr.r).fromScene(es, 0.03).texture; pr.s.environmentIntensity = 0.6;
    pr.s.background = cvTex(384, 512, (g, W, H) => { const gr = g.createRadialGradient(W / 2, H * 0.4, 10, W / 2, H * 0.5, H * 0.75); gr.addColorStop(0, '#4b2a78'); gr.addColorStop(0.5, '#1f1236'); gr.addColorStop(1, '#080510'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      const cs = ['255,80,170', '90,130,255', '255,190,90', '170,100,255']; for (let i = 0; i < 34; i++) { const x = (i * 97.3) % W, y = (i * 61.7) % (H * 0.8), rr = 5 + (i * 13) % 20, a = 0.05 + (i % 5) * 0.025, g2 = g.createRadialGradient(x, y, 0, x, y, rr); g2.addColorStop(0, `rgba(${cs[i % 4]},${a})`); g2.addColorStop(0.8, `rgba(${cs[i % 4]},${a * 1.3})`); g2.addColorStop(1, `rgba(${cs[i % 4]},0)`); g.fillStyle = g2; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); } });
    const L = (c, k, x, y, z) => { const l = new THREE.DirectionalLight(c, k); l.position.set(x, y, z); pr.s.add(l); }; L(0xffe6cc, 1.55, 1.6, 2.4, 4); L(0xff2aa0, 2.8, -3, 2.5, -2.5); L(0x5a7cff, 2.8, 3, 2.5, -2.5); }
  pr.r.setPixelRatio(1); pr.r.setSize(w, h, false); pr.cam.aspect = w / h;
  const c = makeChar({ id }), f = FACES[ex] || FACES.neutral; c.play('Idle', 0); c.m.update(0.6); c.smile = f[0]; c.mouth = f[1]; c.live(1);
  if (f[2]) c.face.forEach(o => { const k = o.morphTargetDictionary.mouthFrown; if (k != null) o.morphTargetInfluences[k] = f[2]; });
  pr.s.add(c.f); c.f.rotation.y = -0.22; c.f.updateMatrixWorld(true); const hp = c.bone.Head.getWorldPosition(new THREE.Vector3());
  pr.cam.fov = view === 'full' ? 26 : 20; pr.cam.updateProjectionMatrix(); if (view === 'full') { pr.cam.position.set(0.2, 1.15, 4.4); pr.cam.lookAt(0, 0.92, 0); } else { pr.cam.position.set(hp.x + 0.1, hp.y + 0.02, hp.z + 2.05); pr.cam.lookAt(hp.x, hp.y - 0.08, hp.z); }
  pr.r.render(pr.s, pr.cam); const url = pr.r.domElement.toDataURL('image/jpeg', 0.9); pr.s.remove(c.f); return url;
}
function portrait(lk, ex, w, h, view) { const job = prQ.then(() => typeof lk === 'string' ? loadCast(lk).then(() => lk) : loadLook(lk)).then(id => shoot(id, w || 300, h || 400, ex, view)); prQ = job.catch(() => {}); return job; }
let singerMic = null;
function buildStageFigures() {
  if (singer) { s.remove(singer.f); }
  singer = makeChar(playerSpec()); singer.f.position.set(0, FLOOR, 0); s.add(singer.f); singer.play('Idle', 0); mix = singer.m; if (singerMic) s.remove(singerMic); singer.mic = singerMic = handMic(); s.add(singerMic);
}
// Jury sitzt in den Sesseln und schaut zur Bühne; es sitzen immer die Jurorinnen und Juroren der laufenden Runde
let panel = ['marc', 'lena', 'david'], panelOn = '';
function seatJury() {
  const key = panel.join(); if (!figReady || panelOn === key) return; panelOn = key;
  Promise.all(panel.map(loadCast)).then(() => { if (panel.join() !== key) return; judges.forEach(x => s.remove(x.j));
    judges = panel.map((id, i) => { const j = makeChar({ id }), sx = jury.X[i]; j.f.rotation.y = Math.PI + (i === 0 ? 0.12 : i === 2 ? -0.12 : 0); s.add(j.f); seat(j, sx, jury.seatY, jury.seatZ); j.m.update(i * 0.6); return { j: j.f, jm: j.m, c: j }; }); }).catch(e => { panelOn = ''; console.warn('3D-Jury', e); });
}
const LOFT = [['rico', 'Idle', 2.7, -4.3, -0.2], ['mira', 'Idle', -2.9, 1.1, 0.6], ['jaxx', 'Cheer', -2.0, 1.9, -0.9], ['lio', 'Interact', -3.4, 2.2, 1.2], ['sophie', 'Interact', -7.2, -0.3, 1.4], ['nova', 'Sit_Chair_Idle', 3.9, -1.62, 0.1], ['tamo', 'Sit_Chair_Idle', 5.3, -1.62, -0.15], ['elif', 'Spellcast_Raise', -5.4, -3.6, 0.2]];
// Zuerst nur die eigene Figur, alles andere nach und nach: das Spiel startet auch am Handy schnell
Promise.all(['m', 'f'].map(k => loader.loadAsync('assets3d/cast/moves-' + k + '.glb').then(g => g.animations.forEach(a => { MOVES[k][a.name] = a; }))).concat([loadLook(STAR)]))
  .then(() => { figReady = true; buildStageFigures(); window.dispatchEvent(new Event('smyv3d-ready')); if (/^(backstage|zitter)/.test(shotName)) buildFigures(); setTimeout(() => { seatJury(); if (!mobile) buildFigures(); }, 1500); }).catch(e => console.warn('3D-Figuren', e));

// ---------- Notenbahn (3D-Highway) ----------
const HW = new THREE.Group(); s.add(HW); HW.visible = false;
const LANES_STD = [0x2f7bff, 0x22c55e, 0xf4b400, 0xff3d8b], LANES_CB = [0x0072b2, 0x009e73, 0xe69f00, 0xcc79a7]; let LANE_COL = LANES_STD;
const laneMeshes = [], ringsM = [], noteMeshes = [];
const noteGeo = new THREE.SphereGeometry(1, 24, 16); noteGeo.scale(1, 0.55, 1);
for (let i = 0; i < 4; i++) {
  const lm = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: LANE_COL[i], transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  lm.rotation.x = -Math.PI / 2; HW.add(lm); laneMeshes.push(lm);
  const rg = new THREE.Mesh(new THREE.TorusGeometry(1, 0.12, 10, 40), new THREE.MeshBasicMaterial({ color: LANE_COL[i], toneMapped: false })); rg.rotation.x = -Math.PI / 2; HW.add(rg); ringsM.push(rg);
}
const hitBar = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.03), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, toneMapped: false })); hitBar.rotation.x = -Math.PI / 2; HW.add(hitBar);
const noteMat = LANE_COL.map(c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.6, metalness: 0.3, roughness: 0.2 }));
function laneColors(cb) { LANE_COL = cb ? LANES_CB : LANES_STD; LANE_COL.forEach((c, i) => { laneMeshes[i].material.color.set(c); ringsM[i].material.color.set(c); noteMat[i].color.set(c); noteMat[i].emissive.set(c); }); }   // Farbenblind-Modus gilt auch für die 3D-Bahn
const missMat = new THREE.MeshStandardMaterial({ color: 0x333344, transparent: true, opacity: 0.4 });
function noteMesh(k) { while (noteMeshes.length <= k) { const m = new THREE.Mesh(noteGeo, noteMat[0]); HW.add(m); noteMeshes.push(m); } return noteMeshes[k]; }
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -FLOOR - 0.02), tmpV = new THREE.Vector3();
function screenToFloor(px, py, W, H) { ray.setFromCamera(new THREE.Vector2(px / W * 2 - 1, -(py / H) * 2 + 1), cam); return ray.ray.intersectPlane(plane, tmpV) ? tmpV.clone() : null; }

const VX = 80, ZX = -80;   // Villa und Zitterraum liegen neben dem Studio
// ---------- Kamera-Einstellungen je Bildschirm ----------
const SHOTS = {
  stage: { p: [0, 3.9, 14.5], t: [0, 1.5, 0], fov: 30, hue: 320, orbit: 0.35 },
  title: { p: [-2.2, 2.3, 9.5], t: [-2.1, 1.55, 0], fov: 34, hue: 300, orbit: 0.3 },   // Figur rechts, Logo links
  titleP: { p: [0, 2.6, 10.5], t: [0, 0.9, 0], fov: 40, hue: 300, orbit: 0.3 },
  menu: { p: [-3.4, 2.2, 8.6], t: [-1.7, 0.75, 0], fov: 32, hue: 280, orbit: 0.3 },   // Figur rechts oben, Kacheln darunter
  menuP: { p: [-1.6, 2.4, 9.6], t: [0, 1.35, 0], fov: 36, hue: 280, orbit: 0.3, up: 0.31 },   // up: im Hochformat Bild nach oben schieben, unten liegen die Kacheln
  backstage: { p: [VX + 7, 6.5, 10], t: [VX, 0.8, 0], fov: 46, hue: 30, orbit: 0.2, dim: 0.75 },
  zitter: { p: [ZX, 1.8, 6.6], t: [ZX, 1.4, 0], fov: 34, hue: 230, orbit: 0.25, dim: 1 },
  chairs: { p: [0.3, 1.95, 3.5], t: [0, 1.2, 7.8], fov: 38, hue: 200, orbit: 0.15 },
  chairsP: { p: [0, 2.6, 0.2], t: [0, 0.9, 7.8], fov: 50, hue: 200, orbit: 0.1 },
  arena: { p: [0, 4.8, 16], t: [0, 2.4, 0], fov: 34, hue: 215, orbit: 0.5 },
  win: { p: [0.5, 1.75, 5.2], t: [0, 1.5, 0], fov: 36, hue: 338, orbit: 0.9 },
  out: { p: [3, 1.5, 7], t: [0, 1.4, 0], fov: 34, hue: 230, orbit: 0.15, dim: 0.35 },
  play: { p: [0, 3.6, 12.5], t: [0, 1.0, 0], fov: 38, hue: 320, orbit: 0 },
  playP: { p: [0, 5.2, 13.5], t: [0, 0.6, 1.5], fov: 52, hue: 320, orbit: 0 }
};
let shot = SHOTS.title, shotName = 'title', blend = 1;
const camP = new THREE.Vector3(...shot.p), camT = new THREE.Vector3(...shot.t); let camFov = shot.fov, dim = 1, camUp = 0, camUpSet = 0;
function setShot(name) { const up = innerHeight > innerWidth * 1.15 && SHOTS[name + 'P'], n = up ? name + 'P' : SHOTS[name] ? name : 'stage'; if (n === shotName) return; shotName = n; shot = SHOTS[n]; blend = 0; if (n === 'win') boom(240, 0, 9, 0, 6, [0xffd23f, 0xff4d8d, 0x3a86ff, 0xffffff]); }

// ---------- Nachbearbeitung ----------
let comp = null;
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform sampler2D tDiffuse;uniform float t;varying vec2 u;void main(){vec2 d=u-.5;float r=dot(d,d);vec3 c=vec3(texture2D(tDiffuse,u+d*r*.006).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u-d*r*.006).b);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.1);c=mix(c,c*c*(3.-2.*c),.22);c*=1.-r*.75;float g=fract(sin(dot(u*vec2(917.,613.)+t,vec2(12.9898,78.233)))*43758.5453);c+=(g-.5)*.014;gl_FragColor=vec4(c,1.);}' });
if (!mobile && !reduced && !q.has('nobloom')) { comp = new EffectComposer(r, new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, samples: 4 })); comp.addPass(new RenderPass(s, cam)); comp.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.42, 0.6, 0.9)); comp.addPass(new OutputPass()); comp.addPass(grade); }
function resize() { const w = innerWidth, h = innerHeight; if (/^(menu|title|play)P?$/.test(shotName)) setShot(shotName.replace(/P$/, ''));   // Drehen: passende Einstellung fürs Format
  r.setSize(w, h, false); cam.aspect = w / h; camUpSet = -1; cam.updateProjectionMatrix(); if (comp) comp.setSize(w, h); }
addEventListener('resize', resize); resize();

// ---------- Auftritt ----------
let st = null, seen = new WeakSet(), flash = [0, 0, 0, 0];
const API = window.SMYV3D = {
  mode(name) { if (!st) ledText = ''; setShot(name); },
  text(t) { if (t) ledText = String(t).toUpperCase().slice(0, 40); },
  bind(stage) { st = stage; laneColors(document.body.classList.contains('cb')); seen = new WeakSet(); setShot('play'); },
  unbind() { st = null; HW.visible = false; },
  jury(i, on) { jury.buzz(i, on); },
  panel(ids) { const l = (ids || []).filter(x => typeof x === 'string').slice(0, 3); if (l.length !== 3) return; panel = l; seatJury(); },   // wer am Pult sitzt
  cheer(n) { boom(n || 160, 0, 8.5, 0, 5, [0xffd23f, 0xff4d8d, 0x3a86ff, 0x22c55e, 0xffffff]); },
  ready: true,
  snap(n) { setShot(n); if (/^(backstage|zitter)/.test(n)) buildFigures(); camP.set(...shot.p); camT.set(...shot.t); camFov = shot.fov; blend = 1; },   // Kamera sofort setzen (Bilder und Tests)
  portrait, lookKey: avatars.keyOf, isReady() { return figReady; },
  kit: { THREE, makeChar, loadCast, loadLook, seat, handMic, micPose, placeMic },   // für tools/make-smyv-covers.cjs (Kachelbilder)
  player(lk) { lk = lk || STAR; const id = pWant = avatars.keyOf(lk); if (!figReady || (pSpec && pSpec.id === id)) return; loadLook(lk).then(() => { if (pWant !== id) return; pSpec = { id }; buildStageFigures(); putPlayer(); }).catch(e => console.warn('3D-Figur', e)); },
  dbg() { return { cam: cam.position.toArray().map(v => +v.toFixed(2)), walk: walkSt.on, x: walkSt.x, z: walkSt.z, player: !!player, moves: Object.keys(MOVES.m).length }; }
};
window.dispatchEvent(new Event('smyv3d'));

function drawHighway() {
  const p = st && st.part; const on = !!(p && p.type === 'rhythm' && st.cv && !st.done);
  const hideJ = on || /^(menu|title|backstage|zitter)/.test(shotName); HW.visible = on; jury.G.visible = !hideJ; judges.forEach(x => { x.j.visible = !hideJ; }); if (!on) return;
  const W = innerWidth, H = innerHeight, rc = st.cv.getBoundingClientRect(), g = st.laneGeo();
  const yHit = rc.top + g.hitY, xs = [0, 1, 2, 3].map(i => rc.left + g.x0 + (i + 0.5) * g.lw);
  const pts = xs.map(x => screenToFloor(x, yHit, W, H)); if (pts.some(v => !v)) { HW.visible = false; return; }
  const hitZ = pts[0].z, lw = Math.abs(pts[1].x - pts[0].x), L = 26, far = hitZ - L, t = st.now - (st.offset || 0), trav = st.travel || 2;
  pts.forEach((v, i) => {
    const lm = laneMeshes[i]; lm.scale.set(lw * 0.9, L + 0.6, 1); lm.position.set(v.x, FLOOR + 0.01, hitZ - L / 2 + 0.3); lm.material.opacity = (st.held && st.held[i] ? 0.32 : 0.14) + flash[i] * 0.3;
    const rg = ringsM[i]; const rs = lw * 0.36 * (1 + flash[i] * 0.35); rg.scale.set(rs, rs, rs); rg.position.set(v.x, FLOOR + 0.03, hitZ);
  });
  hitBar.scale.set(lw * 4.2, 1, 1); hitBar.position.set((pts[0].x + pts[3].x) / 2, FLOOR + 0.02, hitZ);
  let k = 0;
  for (const n of st.notes) {
    const dt = n.t - t; if (dt > trav) break;
    if (n.st && n.st !== 4) { if (!seen.has(n)) { seen.add(n); flash[n.lane] = 1; boom(n.st === 1 ? 16 : 8, pts[n.lane].x, FLOOR + 0.2, hitZ, 2.2, [LANE_COL[n.lane], 0xffffff]); } continue; }
    if (dt < -0.12) continue;
    const m = noteMesh(k++), z = hitZ - dt / trav * L, rs = lw * 0.3;
    m.visible = true; m.material = n.st === 4 ? missMat : noteMat[n.lane]; m.scale.set(rs, rs, rs); m.position.set(pts[n.lane].x, FLOOR + rs * 0.6, Math.min(z, hitZ + 0.5));
  }
  for (; k < noteMeshes.length; k++) noteMeshes[k].visible = false;
}


// ---------- Kandidaten-Loft (begehbar) und Zitterraum: Kulissen in sets3d.js ----------
const VW = 18, VD = 13, { V } = buildLoft({ s, VX, VW, VD, mobile }), zit = buildZitter({ s, ZX, mobile }), Z = zit.Z;
V.visible = Z.visible = false;

// Figuren in Villa und Zitterraum (aus dem Sänger-Modell, mit echten Bewegungen)
let player = null, pMix = null, pAct = {}, npcs = [], zitFig = [];
const walkSt = { on: false, spots: [], onUse: null, x: 0, z: 2.5, rot: Math.PI, target: null, keys: {}, near: null, labels: null };
const SPOTS = { stage: [0, -5.2, '🎤 Zur Bühne'], train: [-5.4, -3, '🏋️ Proberaum'], comm: [4.5, -0.6, '📱 Community-Ecke'], cands: [-2.6, 1.6, '👥 Kandidaten'], prof: [6.6, 4.1, '👤 Schminktisch'],
  coach: [-7.2, -0.8, '🎓 Vocal-Coach'], host: [2.4, -3.6, '🎙️ Rico'], menu: [-8.1, 2, '🏠 Menü'] };
function figure(id, anim, x, z, ry, par, y) { const c = makeChar({ id }); c.f.position.set(x, 0, z); c.f.rotation.y = ry || 0; (par || V).add(c.f); if (anim === 'Sit_Chair_Idle') seat(c, x, y || 0.5, z); else c.play(anim, 0); c.m.update(Math.random() * 2); return c; }
function putPlayer() { const old = player; const p = makeChar(playerSpec()); p.f.position.copy(old ? old.position : tmpV.set(walkSt.x, 0, walkSt.z)); p.f.rotation.y = old ? old.rotation.y : walkSt.rot; if (old) V.remove(old); V.add(p.f); player = p.f; pMix = p.m; p.play('Idle', 0); pAct = p; }
let built = false;
function buildFigures() {
  if (!figReady || built) return; built = true; if (!player) putPlayer();
  LOFT.forEach(a => loadCast(a[0]).then(() => npcs.push(figure(...a))).catch(() => {}));
  ['clara', 'benno', 'ruben'].forEach((id, i) => loadCast(id).then(() => { zitFig.push(figure(id, 'Sit_Chair_Idle', zit.X[i], -0.45, 0, Z, zit.seatY)); }).catch(() => {}));
}
function walkLabels() {
  const box = document.getElementById('walkSpots'); if (!box) return null;
  box.innerHTML = walkSt.spots.map(k => `<button type="button" class="wSpot" data-w="${k}">${SPOTS[k][2]}</button>`).join('');
  box.onclick = e => { const b = e.target.closest('[data-w]'); if (!b) return; walkSt.target = b.dataset.w; };
  return [...box.querySelectorAll('[data-w]')];
}
function useSpot(k) { walkSt.target = null; if (walkSt.onUse) walkSt.onUse(k); }
addEventListener('keydown', e => { if (!walkSt.on) return; walkSt.keys[e.code] = true; if (/^(Enter|Space|KeyF|NumpadEnter)$/.test(e.code) && walkSt.near && !e.repeat) { e.preventDefault(); useSpot(walkSt.near); } });
addEventListener('keyup', e => { walkSt.keys[e.code] = false; });
function stepWalk(dt) {
  if (!walkSt.on || !player) return;
  let ix = 0, iz = 0; const K = walkSt.keys;
  if (K.ArrowLeft || K.KeyA) ix -= 1; if (K.ArrowRight || K.KeyD) ix += 1; if (K.ArrowUp || K.KeyW) iz -= 1; if (K.ArrowDown || K.KeyS) iz += 1;
  const gp = navigator.getGamepads ? [...navigator.getGamepads()].find(g => g && g.axes && g.axes.length >= 2) : null;
  if (gp && Math.hypot(gp.axes[0], gp.axes[1]) > 0.25) { ix += gp.axes[0]; iz += gp.axes[1]; }
  if (walkSt.joy) { ix += walkSt.joy.x; iz += walkSt.joy.y; }
  if (ix || iz) walkSt.target = null;
  if (walkSt.target) { const sp = SPOTS[walkSt.target], dx = sp[0] - walkSt.x, dz = sp[1] - walkSt.z, d = Math.hypot(dx, dz); if (d < 0.5) useSpot(walkSt.target); else { ix = dx / d; iz = dz / d; } }
  const mag = Math.min(1, Math.hypot(ix, iz)), spd = 3.4 * mag;
  if (mag > 0.05) { walkSt.x = Math.max(-VW / 2 + 0.6, Math.min(VW / 2 - 0.6, walkSt.x + ix / Math.hypot(ix, iz) * spd * dt)); walkSt.z = Math.max(-VD / 2 + 0.7, Math.min(VD / 2 - 0.5, walkSt.z + iz / Math.hypot(ix, iz) * spd * dt));
    const want = Math.atan2(ix, iz); let d = want - walkSt.rot; d = Math.atan2(Math.sin(d), Math.cos(d)); walkSt.rot += d * Math.min(1, dt * 10); }
  player.position.set(walkSt.x, 0, walkSt.z); player.rotation.y = walkSt.rot;
  const moving = mag > 0.05; pAct.play(moving ? (mag > 0.8 ? 'Running_A' : 'Walking_A') : 'Idle', 0.2);
  // nächster Punkt
  let near = null, nd = 1.6; for (const k of walkSt.spots) { const sp = SPOTS[k], d = Math.hypot(sp[0] - walkSt.x, sp[1] - walkSt.z); if (d < nd) { nd = d; near = k; } }
  walkSt.near = near;
  // Beschriftungen über den Orten
  if (walkSt.labels) walkSt.labels.forEach(b => { const sp = SPOTS[b.dataset.w]; tmpV.set(VX + sp[0], 2.3, sp[1]).project(cam); const vis = tmpV.z < 1 && Math.abs(tmpV.x) < 0.97 && Math.abs(tmpV.y) < 0.97;
    b.style.transform = `translate(-50%,-50%) translate(${(tmpV.x * 0.5 + 0.5) * innerWidth}px,${(-tmpV.y * 0.5 + 0.5) * innerHeight}px)`; b.style.opacity = vis ? 1 : 0; b.style.visibility = vis ? '' : 'hidden'; b.classList.toggle('near', b.dataset.w === near); });
  // Kamera folgt
  const tp = new THREE.Vector3(VX + walkSt.x * 0.8, 5.2, walkSt.z + 7.5); camP.lerp(tp, Math.min(1, dt * 3)); camT.lerp(new THREE.Vector3(VX + walkSt.x, 1.1, walkSt.z - 1), Math.min(1, dt * 4));
}
Object.assign(API, {
  walk(spots, onUse) { walkSt.on = true; walkSt.spots = spots.filter(k => SPOTS[k]); walkSt.onUse = onUse; walkSt.keys = {}; walkSt.target = null; setShot('backstage'); walkSt.labels = walkLabels(); buildFigures(); camP.set(VX + walkSt.x * 0.8, 5.2, walkSt.z + 7.5); camT.set(VX + walkSt.x, 1.1, walkSt.z - 1); document.body.classList.add('walking'); },
  walkEnd() { const hud = document.getElementById('walkHud'), jy = document.getElementById('walkJoy'); if (hud) hud.hidden = true; if (jy) jy.hidden = true; walkSt.on = false; walkSt.keys = {}; walkSt.target = null; document.body.classList.remove('walking'); const box = document.getElementById('walkSpots'); if (box) box.innerHTML = ''; walkSt.labels = null; },
  joy(x, y) { walkSt.joy = x == null ? null : { x, y }; },
  zitter() { setShot('zitter'); buildFigures(); }
});

// ---------- Schleife ----------
const clock = new THREE.Clock(); let slowT = 0, quality = 2, tAcc = 0, lastE = 0.4, raf = 0;
function frame() {
  raf = requestAnimationFrame(frame);
  if (document.hidden) return;
  reduced = sysReduced || document.body.classList.contains('reduced');
  const rawDt = clock.getDelta(), dt = Math.min(0.05, rawDt); tAcc += dt;
  slowT = rawDt > 0.045 ? slowT + rawDt : Math.max(0, slowT - rawDt * 0.5);   // langsames Gerät: Qualität automatisch senken
  if (slowT > 2.5 && quality > 0) { quality--; slowT = 0; if (quality === 1) { comp = null; arena.low(); r.shadowMap.enabled = false; } else { r.setPixelRatio(0.7); s.fog.density = 0.03; } } const t = reduced ? 1 : tAcc;
  const e = st ? (st.energy != null ? st.energy : 0.5) : 0.45; lastE += (e - lastE) * 0.05;
  const beat = st && st.part && st.part.bpm ? 1 - ((st.now * st.part.bpm / 60) % 1) : 0.5 + 0.5 * Math.sin(t * 2);
  // Kamera
  blend = Math.min(1, blend + dt * 0.9); const k = reduced ? 1 : 1 - Math.pow(1 - blend, 3);
  const orb = shot.orbit * Math.sin(t * 0.15);
  const tp = new THREE.Vector3(...shot.p); tp.x += orb * 3; tp.y += Math.sin(t * 0.3) * 0.1 * shot.orbit;
  if (!walkSt.on) camP.lerp(tp, reduced ? 1 : 0.02 + k * 0.06); if (!walkSt.on) camT.lerp(new THREE.Vector3(...shot.t), reduced ? 1 : 0.04 + k * 0.06); camFov += (shot.fov - camFov) * 0.06;
  const upT = innerHeight > innerWidth * 1.15 ? (shot.up || (walkSt.on ? 0.16 : 0)) : 0; camUp += (upT - camUp) * (reduced ? 1 : 0.08); if (Math.abs(camUp - upT) < 0.002) camUp = upT;
  cam.position.copy(camP); cam.lookAt(camT);
  if (Math.abs(cam.fov - camFov) > 0.01 || camUp !== camUpSet) { cam.fov = camFov; camUpSet = camUp; if (camUp) cam.setViewOffset(innerWidth, innerHeight, 0, innerHeight * camUp, innerWidth, innerHeight); else cam.clearViewOffset(); cam.updateProjectionMatrix(); }
  dim += ((shot.dim || 1) - dim) * 0.05; s.fog.density += ((walkSt.on || shotName === 'backstage' ? 0.006 : shotName === 'zitter' ? 0.02 : 0.03) - s.fog.density) * 0.1; r.toneMappingExposure = 0.55 + 0.4 * dim;
  ledHue += ((shot.hue) - ledHue) * 0.03;
  const inV = /^backstage/.test(shotName), inZ = /^zitter/.test(shotName), inJ = /^chairs/.test(shotName); V.visible = inV; Z.visible = inZ; jury.wall.visible = inJ; arena.visible(!inV && !inZ); jury.light.intensity += ((inJ ? 95 : 12) - jury.light.intensity) * 0.1; arena.text(ledText); arena.update(t, lastE, beat, ledHue, dim);
  if (singer) { singer.play(st ? lastE > 0.6 ? 'Dance' : 'Spellcast_Raise' : 'Idle', 0.5); singer.m.update(reduced ? 0 : dt); singer.mouth = st ? Math.max(0, Math.sin(t * 7) * 0.4 + Math.sin(t * 11.3) * 0.25) * (0.4 + lastE) : 0; micPose(singer, 1, t); placeMic(singer); }
  if (jury.G.visible) judges.forEach(j => j.jm.update(dt));
  [singer].concat(inV ? npcs.concat(pAct) : [], inZ ? zitFig : [], judges.map(x => x.c)).forEach(c => { if (c && c.live) c.live(t); });
  if (inV && pMix) pMix.update(dt); (inV ? npcs : inZ ? zitFig : []).forEach(n => n.m.update(dt)); stepWalk(dt);
  if (shotName === 'zitter') zitFig.forEach((n, i) => { zit.spots[i].L.intensity = 40 + 30 * Math.max(0, Math.sin(t * 3 + i * 2.1)); });
  dust.rotation.y = t * 0.02;
  // Konfetti
  for (let i = 0; i < CN; i++) { if (cp[i * 3 + 1] < -5) continue; cvel[i * 3 + 1] -= 4.5 * dt; cvel[i * 3] *= 0.99; cvel[i * 3 + 2] *= 0.99; cp[i * 3] += cvel[i * 3] * dt; cp[i * 3 + 1] += Math.max(-2.2, cvel[i * 3 + 1]) * dt; cp[i * 3 + 2] += cvel[i * 3 + 2] * dt; if (cp[i * 3 + 1] < 0) cp[i * 3 + 1] = -50; }
  cgeo.attributes.position.needsUpdate = true;
  for (let i = 0; i < 4; i++) flash[i] = Math.max(0, flash[i] - dt * 4);
  if (st) { if (st.combo && st.combo > 0 && st.combo % 25 === 0 && st._c3 !== st.combo) { st._c3 = st.combo; API.cheer(120); } }
  drawHighway();
  if (comp) comp.render(); else r.render(s, cam);
}
frame();
