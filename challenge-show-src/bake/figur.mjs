// Die „Wummel“ – Kandidaten von KRONENSTURM: ein durchgehender, weicher Körper mit Armen, Beinen, Ohren/Hörnern/Schweif je Art.
// Region je Punkt: 0 Körper (Farbe, Muster, Gesicht im Shader), 1 Schuhe/Handschuhe, 2 Sohle, 3 Zweitfarbe (Ohren-Innen, Mähne, Kiemen)
import { ell, sph, cap, box, su, uni, mirX, sub, inter, half, pipe, cone, tor, rotX, rotZ, mov, clamp, sstep, min, PI, sin, cos } from './sdf.mjs';
export const BONES = [['body', -1, [0, .42, 0]], ['top', 0, [0, .86, 0]], ['aL1', 1, [.38, .84, 0]], ['aL2', 2, [.56, .66, .03]], ['aR1', 1, [-.38, .84, 0]], ['aR2', 4, [-.56, .66, .03]], ['lL', 0, [.19, .34, 0]], ['lR', 0, [-.19, .34, 0]], ['eL', 1, [.24, 1.32, 0]], ['eR', 1, [-.24, 1.32, 0]], ['tail', 0, [0, .5, -.4]]];
const egg = su(.24, ell(0, .66, 0, .475, .42, .44), ell(0, .98, 0, .44, .46, .415));
const armA = [.36, .85, 0], armB = [.57, .67, .03], armC = [.64, .53, .08];
const arm = su(.05, cap(...armA, ...armB, .115, .1), cap(...armB, ...armC, .1, .095)), leg = cap(.19, .36, 0, .2, .14, .01, .15, .13);
const glove = mirX(su(.05, ell(.665, .475, .1, .125, .125, .13), cap(.6, .5, .16, .585, .5, .24, .055, .05), cap(.635, .585, .08, .65, .56, .085, .105, .108)));
const shoe = mirX(inter(.03, su(.06, ell(.205, .1, .07, .15, .11, .225), cap(.195, .16, .0, .195, .12, 0, .135, .14)), half(0, -1, 0, -.035))), sole = mirX(inter(.02, ell(.205, .06, .07, .162, .095, .238), (x, y, z) => Math.abs(y - .035) - .035));
// Ohren & Co.: jeweils { b: verschmilzt mit dem Körper, s: Zweitfarbe, t: Schweif }
const E = {
  0: { b: [cap(0, 1.4, 0, .02, 1.56, -.03, .045, .03)], s: [sph(.03, 1.62, -.035, .085)] },
  1: { b: [mirX(sub(.05, sph(.31, 1.33, 0, .165), sph(.32, 1.34, .15, .11)))], s: [mirX(ell(.315, 1.335, .06, .1, .1, .055))], t: [sph(0, .5, -.47, .12)] },
  2: { b: [mirX(sub(.05, su(.1, ell(.19, 1.68, -.03, .115, .36, .085), sph(.17, 1.38, 0, .1)), ell(.195, 1.72, .07, .06, .25, .06)))], s: [mirX(ell(.195, 1.71, .0, .07, .26, .055))], t: [sph(0, .5, -.48, .14)] },
  3: { b: [mirX(sub(.04, su(.08, cap(.27, 1.3, 0, .335, 1.58, -.02, .16, .03), sph(.25, 1.28, 0, .13)), cap(.28, 1.33, .13, .33, 1.52, .06, .08, .02)))], s: [mirX(cap(.285, 1.36, .04, .325, 1.5, .02, .075, .02))], t: [pipe(Array.from({ length: 12 }, (_, i) => { const t = i / 11; return [sin(t * 2.4) * .16, .45 - sin(t * PI * 1.1) * .07 + t * t * .5, -.38 - sin(t * 2.2) * .4]; }), .072, .062)] },
  4: { b: [mirX(cap(.42, 1.16, -.04, .58, 1.26, -.1, .07, .02))], s: [mirX(pipe([[.2, 1.34, 0], [.27, 1.5, -.03], [.27, 1.64, -.1], [.22, 1.72, -.18]], .075, .02)), cap(0, 1.4, -.17, 0, 1.55, -.27, .075, .015), cap(0, 1.17, -.37, 0, 1.28, -.53, .085, .015), cap(0, .87, -.42, 0, .94, -.6, .085, .015), cap(0, .52, -.76, 0, .62, -.88, .05, .01)], t: [pipe([[0, .45, -.36], [0, .34, -.58], [.02, .38, -.78], [.05, .52, -.94]], .16, .045)] },
  5: { b: [mirX(uni(su(.05, sph(.4, 1.2, -.03, .09), cap(.42, 1.24, -.03, .62, 1.44, -.06, .05, .035), cap(.44, 1.16, -.03, .72, 1.22, -.06, .05, .035), cap(.42, 1.08, -.03, .66, 1.0, -.06, .05, .035))))], s: [mirX(uni(ell(.645, 1.47, -.065, .075, .08, .06), ell(.755, 1.23, -.065, .08, .07, .06), ell(.695, .985, -.065, .075, .07, .06)))], t: [ell(0, .48, -.6, .04, .16, .24), cap(0, .5, -.38, 0, .48, -.6, .12, .06)] },
  6: { b: [mirX(sub(.04, su(.08, cap(.3, 1.28, 0, .43, 1.66, -.03, .19, .03), sph(.26, 1.25, 0, .13)), cap(.32, 1.32, .15, .415, 1.6, .06, .1, .02)))], s: [mirX(cap(.33, 1.36, .045, .41, 1.57, .015, .095, .02)), ell(.1, .86, -.98, .09, .13, .1)], t: [su(.12, cap(0, .45, -.38, .02, .4, -.55, .09, .12), ell(.04, .55, -.74, .15, .17, .2), ell(.09, .75, -.9, .13, .17, .14))] },
  7: { b: [mirX(cap(.27, 1.3, -.02, .36, 1.5, -.05, .1, .025))], s: [su(.05, ell(0, 1.4, -.12, .11, .13, .17), ell(.03, 1.26, -.32, .11, .17, .13), ell(-.02, 1.02, -.43, .1, .17, .1)), rotX(cone(0, 1.36, .28, .075, 1.82, .008, .006), 0)], t: [su(.09, ell(0, .5, -.5, .08, .08, .14), ell(.03, .4, -.64, .1, .15, .11), ell(.05, .24, -.72, .07, .13, .08))] },
};
export function figure(k) {
  const e = E[k], base = su(.07, su(.11, egg, mirX(arm), mirX(leg)), ...e.b), tail = e.t ? uni(...e.t) : null, tail3 = k === 5;
  const skin = tail && !tail3 ? su(.08, base, tail) : base, sec = uni(...e.s, ...(tail3 ? [tail] : []));
  return { b: [-.85, -.02, -1.15, .85, 2.15, .6], parts: [{ f: skin, reg: 0 }, { f: glove, reg: 1 }, { f: shoe, reg: 1 }, { f: sole, reg: 2 }, { f: sec, reg: 3 }], earY: 1.24, ears: uni(...e.b, ...e.s), tail };
}
const seg = (p, a, b) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = d[0] ** 2 + d[1] ** 2 + d[2] ** 2; return clamp(((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / l); };
export function weights(fig, x, y, z, reg) {
  const w = new Float32Array(11), ax = Math.abs(x), L = x >= 0, dB = egg(x, y, z), dA = min(arm(ax, y, z), glove(x, y, z)), dL = min(leg(ax, y, z), shoe(x, y, z)); let r = 1;
  const nearArm = y < 1.05 && ax > .3, wa = nearArm ? sstep(-.05, .075, dB - dA) * sstep(.36, .47, ax) : 0; if (wa > 0) { const t = sstep(.3, .8, seg([ax, y, z], armA, armB) * .7 + (y < .66 ? .3 : 0)); w[L ? 3 : 5] = wa * t; w[L ? 2 : 4] = wa * (1 - t); r -= wa; }
  const wl = y < .45 && wa < .5 ? sstep(-.06, .08, dB - dL) * sstep(.44, .24, y) : 0; if (wl > 0) { w[L ? 6 : 7] = wl * r; r *= 1 - wl; }
  if (fig.tail && z < -.36 && y < 1) { const wt = sstep(-.02, .1, dB - fig.tail(x, y, z)) * sstep(.36, .5, -z) * (reg === 3 && y > .8 && z > -.6 ? 0 : 1); w[10] = wt * r; r *= 1 - wt; }
  if (y > fig.earY - .22 && dB > .015) { const we = sstep(.015, .16, dB) * (ax < .06 ? .0 : 1); w[L ? 8 : 9] = we * r; r *= 1 - we; }
  const t = sstep(.55, 1.0, y); w[1] += r * t; w[0] += r * (1 - t); return w;
}
