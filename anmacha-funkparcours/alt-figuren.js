/* Titanparcours – Gaststars aus anderen easygames in ihrem Original-Look (../figuren, EASYCLASH-Wesen, Zotik). Wird erst geladen, wenn einer gewählt wird.
   attach(arena, r, ci, farbe, geist) → r.old { pose(st, sim, dt, vx, vy, view), dispose() } */
import { charLook } from './chars.js';
import { loadScript } from './pair.js';
import { PH, PH_DUCK } from './engine.js';
const T = window.THREE; let baseP = null, toonP = null, kit = null;
const base = () => baseP || (baseP = Promise.all(['../figuren/figuren.js', '../anmacha-podcast-tycoon/src/people.js'].map(u => loadScript(u))).then(() => { kit = window.EasyFiguren.create({ THREE: T, base: '../figuren/', srgb: true }); }).catch(e => { baseP = null; throw e; }));
const toon = () => toonP || (toonP = (window.ECModel ? Promise.resolve() : loadScript('../easyclash/js/model.js')).then(() => { window.ECModel.setup({ low: matchMedia('(pointer:coarse)').matches }); return window.ECModel; }).catch(e => { toonP = null; throw e; }));
const fade = m => { m.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.38; o.material.depthWrite = false; o.castShadow = false; } }); };
const MAP = { bars: 'hang', slant: 'hang', rope: 'hang', ring: 'hang', glide: 'hang', chim: 'ladder', hang: 'ledge' }, HANG = s => s === 'hang' || s === 'ledge' || s === 'ladder';

/** Figur bauen, ohne sie an eine Szene zu binden → { root, kind, … } */
export async function build(ci, color, ghost) {
  let L = charLook(ci, color); if (!L.toon || (L.toon.look && (!L.toon.look.kind || L.toon.look.kind === 'human'))) { await base(); L = charLook(ci, color, kit.fromRoster); }
  if (L.look) { const P = !ghost && window.AMC && window.AMC.People, f = await (P ? P.make(kit, L.look) : kit.make(L.look)); if (ghost) f.ghost(0.38, 0x2a8aa8); else f.root.traverse(o => { o.castShadow = !!o.isMesh; }); return { kind: 'fig', f, root: f.root }; }
  if (L.toon && L.toon.id === 'zo-zotik') { const { makeZotik, animZotik } = await import('./zotikfig.js'), z = makeZotik(T, matchMedia('(pointer:coarse)').matches), m = z.root; m.updateMatrixWorld(true); const h = new T.Box3().setFromObject(m).getSize(new T.Vector3()).y, s = Math.min(1, 1.85 / h); m.scale.setScalar(s); m.traverse(o => { if (o.isMesh) o.castShadow = !o.isInstancedMesh; }); if (ghost) fade(m); return { kind: 'zotik', root: m, s, P: z.P, anim: animZotik }; }
  const M = await toon(), m = M.build(L.toon); m.scale.setScalar(1.12); M.apply(m, { state: 'idle' }, 1, 0); m.updateMatrixWorld(true); const h = new T.Box3().setFromObject(m).getSize(new T.Vector3()).y; if (h > 2.05) m.scale.multiplyScalar(1.85 / h);
  m.traverse(o => { if (!o.isMesh) return; o.castShadow = true; [].concat(o.material).forEach(mt => { if (mt.color && !mt.userData.lin) { mt.color.convertSRGBToLinear(); if (mt.emissive) mt.emissive.convertSRGBToLinear(); mt.userData.lin = true; } }); }); if (ghost) fade(m); return { kind: 'toon', root: m, s: m.scale.x, M, F: { state: 'idle' } };
}
/** Haltung einer Figur setzen; liefert die Höhenkorrektur */
export function animate(b, st0, sim, dt, vx, vy) {
  const st = MAP[st0] || st0, spd = Math.abs(vx || 0); b.t = (b.t || 0) + dt; let oy = 0;
  if (b.kind === 'fig') {
    const f = b.f; let clip = 'idle', sp = 1, once = false, reach = 0;
    if (st === 'run') { if (spd > 3.4) { clip = 'sprint'; sp = Math.min(1.45, Math.max(0.75, spd / 5.2)); } else { clip = 'jog'; sp = Math.min(1.3, Math.max(0.6, spd / 2.8)); } }
    else if (st === 'wall') { const v = sim && sim.wall ? sim.wall.v || 0 : 0; if (v > 0.6) { clip = 'sprint'; sp = 1.4; } else if (v < -0.6) clip = 'slide'; else { clip = 'jump'; reach = 1; } }
    else if (st === 'pull') { clip = 'climb'; sp = 1.25; once = true; } else if (st === 'air') clip = vy < -2 ? 'ninja' : 'jump'; else if (st === 'slide') clip = 'slide'; else if (st === 'duck') { clip = 'crouch'; sp = 0.6 + spd * 0.4; }
    else if (HANG(st)) { clip = 'jump'; reach = 1; sp = 0.4; oy = PH - 2.18 * (f.root.scale.y || 1); } else if (st === 'win') clip = 'dance'; else if (st === 'fall') { clip = 'swim'; } else if (st === 'stun') { clip = 'knock'; once = true; }
    if (clip !== b.clip) { f.play(clip, { once, fade: 0.16 }); b.clip = clip; } f.speed(sp); f.reach(reach); f.update(dt);
  } else if (b.kind === 'zotik') { b.anim(b.P, st === 'run' && spd < 0.3 ? 'idle' : st, b.t, Math.min(1, spd / 6)); if (HANG(st)) oy = PH - 1.55 * b.s; b.root.scale.y = b.s * (st === 'duck' || st === 'slide' ? PH_DUCK / PH + 0.08 : 1); }
  else { b.F.state = { run: 'walk', wall: 'dash', pull: 'finale', air: 'air', hang: 'finale', ledge: 'finale', ladder: 'finale', win: 'win', fall: 'thrown', stun: 'hit', duck: 'block', slide: 'block' }[st] || 'idle'; b.tt = (b.tt || 0) + dt * (st === 'run' ? Math.max(0.6, spd / 3.2) : 1); b.M.apply(b.root, b.F, dt, b.tt); if (HANG(st)) oy = PH - 2.05; b.root.scale.y = b.s * (st === 'duck' || st === 'slide' ? PH_DUCK / PH + 0.08 : 1); }
  return oy;
}
export const free = b => { if (b.kind === 'fig') b.f.dispose(); if (b.root.parent) b.root.parent.remove(b.root); };
export async function attach(arena, r, ci, color, ghost) {
  const b = await build(ci, color, ghost); if (!r.alive) return free(b); r.body.add(b.root);
  r.old = { b, dispose: () => free(b), pose(st, sim, dt, vx, vy, view) { const back = view === 'back', s = MAP[st] || st, face = r.face, yaw = st === 'win' ? (back ? -1.4 : 0.25) : s === 'ladder' || s === 'ledge' ? (back ? Math.PI / 2 : 0) : face > 0 ? 1.3 : -1.3; r.yaw = r.yaw == null ? yaw : r.yaw + (yaw - r.yaw) * Math.min(1, dt * 14); r.body.rotation.set(0, r.yaw, 0); const oy = animate(b, st, sim, dt, vx, vy), a = sim && sim.rope ? sim.rope.a || 0 : sim && sim.wall && sim.wall.m === 'run' ? -(sim.wall.tilt || 0) * 0.42 : 0; r.g.rotation.z = a; r.g.position.y += oy; if (sim && sim.rope) { const v = oy - PH; r.g.position.x -= v * Math.sin(a); r.g.position.y += v * Math.cos(a) - v; } } };
}
