// Groove Arena – 3D-Bühne (three.js): Welten, Tänzer-Crew, Kamera, Licht im Takt, Konfetti und Nachbearbeitung.
// view.js lädt dieses Modul und reicht die Aufrufe des Spiels weiter. Kamera steht frontal: rechts im Bild = linke Seite der Figur (Spiegelbild).
import * as THREE from '../vendor/three/three.module.min.js';
import { GLTFLoader } from '../vendor/three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../vendor/three/addons/loaders/meshopt_decoder.module.js';
import { EffectComposer } from '../vendor/three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from '../vendor/three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '../vendor/three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '../vendor/three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from '../vendor/three/addons/postprocessing/ShaderPass.js';
import { buildArena } from './arena3d.js';
import { buildWorld, WORLDS } from './worlds3d.js';
import { buildDancers } from './dancer3d.js';

export function create(canvas, opt) {
  const low = !!opt.low, mobile = low || matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 700, FLOOR = 0.42;
  const r = new THREE.WebGLRenderer({ canvas, antialias: !low, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.keep });
  const DPR = low ? 0.7 : Math.min(devicePixelRatio || 1, mobile ? 1.6 : 1.75); r.setPixelRatio(DPR);
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.95; r.shadowMap.enabled = !mobile; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const s = new THREE.Scene(); s.background = new THREE.Color(0x05030c); s.fog = new THREE.FogExp2(0x0a0618, 0.03);
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 300), loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const arena = buildArena({ s, r, mobile, FLOOR, loader }), U = arena.U, dancers = buildDancers({ loader, mobile, U });
  // festes Licht von vorn, damit Gesicht und Pose in jeder Welt klar zu sehen sind
  const front = new THREE.DirectionalLight(0xfff0e0, 0.55); front.position.set(1.5, 3.4, 6); s.add(front);
  const rimL = new THREE.DirectionalLight(0xff3aa8, 2.6), rimR = new THREE.DirectionalLight(0x3ad8ff, 2.2); rimL.position.set(-4, 3.2, -4); rimR.position.set(4, 3, -4); s.add(rimL, rimR);

  // ---------- Welten ----------
  const worlds = {}; let world = 'arena', led = 0, hue = 0.9, hueT = 0.9;
  function setWorld(n) {
    if (!WORLDS[n]) n = 'arena'; if (n === world && (n === 'arena' || worlds[n])) return; world = n;
    if (n !== 'arena' && !worlds[n]) { worlds[n] = buildWorld(n, { U, NOISE: arena.NOISE, mobile, FLOOR }); s.add(worlds[n].G); }
    for (const k in worlds) worlds[k].G.visible = k === n; arena.root.visible = n === 'arena';
    const c = n === 'arena' ? { fog: 0x0a0618, dens: 0.03, hemi: 0x5a4080, ground: 0x08060c, hk: 0.4, led: 0 } : worlds[n].cfg; s.fog.color.set(c.fog); s.fog.density = c.dens; arena.hemi.color.set(c.hemi); arena.hemi.groundColor.set(c.ground); arena.hemi.intensity = c.hk; led = c.led;
  }

  // ---------- Funken und Konfetti ----------
  const CN = mobile ? 260 : 700, cp = new Float32Array(CN * 3).fill(-50), cc = new Float32Array(CN * 3), cv = new Float32Array(CN * 3), cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(cp, 3)); cg.setAttribute('color', new THREE.BufferAttribute(cc, 3));
  const conf = new THREE.Points(cg, new THREE.PointsMaterial({ size: 0.075, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false })); conf.frustumCulled = false; s.add(conf); let cn = 0;
  function boom(n, x, y, z, sp, cols) { for (let k = 0; k < n; k++) { const i = (cn++ % CN) * 3, c = new THREE.Color(cols[k % cols.length]); cp[i] = x; cp[i + 1] = y; cp[i + 2] = z; cv[i] = (Math.random() - 0.5) * sp; cv[i + 1] = Math.random() * sp * 0.95; cv[i + 2] = (Math.random() - 0.5) * sp * 0.6; cc[i] = c.r; cc[i + 1] = c.g; cc[i + 2] = c.b; } cg.attributes.color.needsUpdate = true; }

  // ---------- Crew ----------
  // Platz 0 = Vortänzerin in der Mitte, dahinter versetzt die Begleitung
  const SPOT = { 1: [[0, 0]], 2: [[-0.62, 0], [0.62, -0.05]], 3: [[0, 0.25], [-1.3, -0.75], [1.3, -0.75]], 4: [[0, 0.3], [-1.25, -0.6], [1.25, -0.6], [0, -1.7]] };
  const crew = []; let tok = 0, ghost = 1;
  async function setCrew(list) {   // list = Einträge aus GADancers; erst laden, dann austauschen (kein leeres Bild)
    const my = ++tok; let ok = false; settle = Math.max(settle, 2); const spots = SPOT[Math.min(4, list.length)] || SPOT[1];
    for (let i = 0; i < Math.min(4, list.length); i++) { const key = list[i].id + JSON.stringify(list[i].look || '') + list[i].glow, old = crew[i]; if (old && old.key === key) { ok = true; old.reset(); [old.x, old.z] = spots[i]; continue; }
      let m; try { m = await dancers.make(list[i]); } catch (e) { console.warn('3D-Figur', e); continue; } if (my !== tok) { m.dispose(); return true; }
      m.key = key; m.floor = FLOOR + 0.004; [m.x, m.z] = spots[i]; if (crew[i]) { s.remove(crew[i].g); crew[i].dispose(); } crew[i] = m; s.add(m.g); ok = true; if (lastJ) m.pose(lastJ, lastP, 0.016, time, beatPh); }
    while (crew.length > list.length) { const o = crew.pop(); s.remove(o.g); o.dispose(); } return ok;
  }

  // ---------- Kamera: Figur sitzt in der Mitte des freien Bildbereichs (rect in Pixeln) ----------
  let W = 1, H = 1, rect = null, zoom = 1, zoomT = 1, mode = 'menu', sway = 1; const eye = new THREE.Vector3(0, 1.9, 8), look = new THREE.Vector3(0, FLOOR + 1.05, 0); let off = null, snap = true;
  function resize(w, h, rc) { w = Math.max(2, w); h = Math.max(2, h); if (w !== W || h !== H) { W = w; H = h; r.setSize(W, H, false); if (comp) comp.setSize(W, H); cam.aspect = W / H; } rect = rc || { x: 0, y: 0, w: W, h: H }; }
  let fix = null;   // feste Kamera für gerenderte Bilder (tools/make-groove-covers.cjs)
  function camera(dt, t) {
    if (fix) { cam.clearViewOffset(); cam.position.set(...fix[0]); cam.lookAt(...fix[1]); return; }
    const n = Math.max(1, crew.length), span = (n > 2 ? 3.7 : n > 1 ? 2.9 : 1.95), tall = 2.5, R = rect || { x: 0, y: 0, w: W, h: H }, ppm = Math.min(R.h / tall, R.w / span) * zoom, d = H / (ppm * 2 * Math.tan(cam.fov * Math.PI / 360));
    const m = snap ? 1 : 1 - Math.exp(-dt * 3.2), ty = FLOOR + 1.13, ex = Math.sin(t * 0.22) * 0.55 * sway, ey = ty + 0.55 + Math.sin(t * 0.17) * 0.18 * sway; eye.x += (ex - eye.x) * m; eye.y += (ey - eye.y) * m; eye.z += (d - eye.z) * m; look.y += (ty - look.y) * m;
    const ox = W / 2 - (R.x + R.w / 2), oy = H / 2 - (R.y + R.h / 2); if (!off) off = [ox, oy]; off[0] += (ox - off[0]) * m; off[1] += (oy - off[1]) * m; snap = false;
    cam.position.copy(eye); cam.lookAt(look); cam.setViewOffset(W, H, off[0], off[1], W, H);
  }

  // ---------- Nachbearbeitung ----------
  let comp = null;
  if (!mobile) { comp = new EffectComposer(r, new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: 4 })); comp.addPass(new RenderPass(s, cam)); comp.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.36, 0.6, 0.92)); comp.addPass(new OutputPass());
    comp.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D tDiffuse;varying vec2 u;void main(){vec2 d=u-.5;vec3 c=texture2D(tDiffuse,u).rgb;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);c=mix(c,c*c*(3.-2.*c),.2);c*=1.-dot(d,d)*.6;gl_FragColor=vec4(c,1.);}' })); }

  let time = 0, beatPh = 0, energy = 0.5, enT = 0.5, gold = 0, dim = 1, dimT = 1, lastJ = null, lastP = null, settle = 5, sumT = 0, sumN = 0, fast = 0, rose = false, q = low ? 0 : 2; const PXR = [low ? 0.7 : Math.min(DPR, mobile ? 1.1 : 0.85), Math.min(DPR, mobile ? 1.35 : 1.1), DPR]; const hsl = {}; if (low) arena.low();
  return {
    WORLDS, setWorld, setCrew, resize, boom, get crew() { return crew; }, get world() { return world; }, get ready() { return !!crew[0]; }, THREE, scene: s, cam, renderer: r,
    setGlow(a, b) { new THREE.Color(a).getHSL(hsl); hueT = hsl.h; rimL.color.set(a); rimR.color.set(b || a); if (b) rimR.color.lerp(new THREE.Color(0xffffff), 0.15); },
    pose(J, P, dt) { lastJ = J; lastP = P; crew.forEach((c, i) => { if (c) c.pose(J, P, dt, time, beatPh); }); },
    beat(p) { beatPh = p; }, energy(v) { enT = v; }, text(x) { arena.text(x); }, dim(v) { dimT = v; }, zoom(v) { zoomT = v; }, shoot(a) { fix = a; }, snap() { snap = true; }, sway(v) { sway = v; }, reset() { crew.forEach(c => c && c.reset()); },
    gold() { gold = 1; boom(mobile ? 60 : 130, 0, FLOOR + 1.3, 0.2, 5, ['#ffd23a', '#fff2b0', '#ff9a1a']); },
    party(n) { for (const x of [-2.6, 0, 2.6]) boom((n || 180) / 3 | 0, x, 4.2, -0.5, 5.5, ['#ffd23a', '#ff3aa8', '#3ad8ff', '#3ae07a', '#ffffff']); },
    quality(l) { q = l; if (l < 2) { if (comp) { comp.dispose(); comp = null; } arena.low(); r.shadowMap.enabled = false; } r.setPixelRatio(PXR[q]); r.setSize(W, H, false); return q; },
    // Schärfe nach dem echten Tempo des Geräts: Mittel über 3 Sekunden, Ladepausen und einzelne Hänger zählen nicht. Läuft es wieder flüssig, wird das Bild einmal schärfer
    pace(raw) {
      if (settle > 0) { settle -= Math.min(raw, 0.1); return; } if (raw > 0.25) return; sumT += raw; sumN++; if (sumT < 3) return;
      const m = sumT / sumN; sumT = sumN = 0; if (m > 0.04 && q > 0) { fast = 0; settle = 1; this.quality(q - 1); } else if (m < 0.019 && q < 2 && !rose) { if (++fast > 5) { fast = 0; rose = true; settle = 1; this.quality(q + 1); } } else fast = 0;
    },
    render(dt, raw) {
      time += dt; const t = time; if (!low) this.pace(raw);
      energy += (enT - energy) * Math.min(1, dt * 2); gold = Math.max(0, gold - dt * 0.9); dim += (dimT - dim) * Math.min(1, dt * 4); zoom += (zoomT - zoom) * Math.min(1, dt * 1.6); let dh = hueT - hue; dh -= Math.round(dh); hue += dh * Math.min(1, dt * 2.5); U.led.value = led;
      const bt = Math.pow(1 - beatPh, 2); arena.update(t, energy, bt, hue * 360, dim); if (worlds[world] && worlds[world].tick) worlds[world].tick(t);
      crew.forEach(c => { if (c) c.u.nG.value = gold; }); front.intensity = 0.55 * (0.35 + 0.65 * dim) + gold * 0.5; rimL.intensity = (1.3 + bt * 0.7 * energy) * dim; rimR.intensity = (1.1 + bt * 0.6 * energy) * dim;
      let any = false; for (let i = 0; i < CN; i++) { const k = i * 3; if (cp[k + 1] < -5) continue; any = true; cv[k + 1] -= 5 * dt; cv[k] *= 0.985; cv[k + 2] *= 0.985; cp[k] += cv[k] * dt; cp[k + 1] += Math.max(-1.7, cv[k + 1]) * dt; cp[k + 2] += cv[k + 2] * dt; if (cp[k + 1] < FLOOR) cp[k + 1] = -50; } if (any) cg.attributes.position.needsUpdate = true;
      camera(dt, t); if (comp) comp.render(); else r.render(s, cam);
    }
  };
}
