// Accessoires ans Tier setzen: je Platz ein Teil, an Kopf, Gesicht, Hals, Rücken oder Pfote befestigt.
import { T } from './engine.js';
import { props } from './props.js';
export const SLOTS = { head: [2, 3, 5, 6, 8, 9, 10, 11, 13, 17, 19, 20, 21, 22, 23, 25, 26, 27], face: [4, 15, 24], neck: [1, 7, 16, 18, 28, 30], back: [12, 29, 31], hand: [14] };
export const slotOf = n => Object.keys(SLOTS).find(k => SLOTS[k].includes(n));
const FIT = { 6: [0, .05, 0, 1.08], 8: [0, .07, 0, 1.13], 11: [0, .03, .03, 1.08], 20: [0, .03, .03, 1.08], 10: [0, .02, 0, 1.04], 2: [0, -.02, .1], 5: [0, -.04, 0], 13: [0, -.02, .18], 22: [0, -.42, .04, 1.0], 26: [0, -.02, 0], 27: [0, -.10, .10] };
export function wear(pet, outfit) {
  for (const m of pet.acc) m.removeFromParent(); pet.acc = []; const F = pet.data.face, J = pet.data.joints, hp = J[2], bp = J[1], k = F.headR / .7;
  for (const n of Object.values(outfit || {})) {
    const slot = slotOf(n); if (!slot || !props.has('a' + n)) continue; const m = props.mesh('a' + n), f = FIT[n] || [0, 0, 0]; m.frustumCulled = false; let s = k;
    if (slot === 'head') { m.position.set(f[0], F.top - hp[1] + (f[1] - .05) * k, .02 + f[2] * k); s = k * (f[3] || .98); m.rotation.x = -.05; pet.B.head.add(m); }
    else if (slot === 'face') { m.position.set(0, F.eye[1] - hp[1] + .045, F.eye[2] + F.eyeR * .86); s = F.eye[0] / .305 * 1.05; pet.B.head.add(m); }
    else if (slot === 'neck') { m.position.set(0, hp[1] - bp[1] + .10, .02); s = k * (pet.species === 1 ? 1.4 : 1.26); pet.B.body.add(m); }
    else if (slot === 'back') { m.position.set(0, hp[1] - bp[1] + .05, -.10); s = k * (pet.species === 1 ? (n === 29 ? 1.12 : 1.22) : 1.18); pet.B.body.add(m); }
    else { m.position.set(-.06, -.2, .22); pet.B.armR2.add(m); m.rotation.set(.5, 0, .3); s = .9; }
    m.scale.setScalar(s); pet.acc.push(m);
  }
  if (pet.tuft) pet.tuft.visible = !(outfit && outfit.head && ![13, 26, 27].includes(outfit.head));
}
