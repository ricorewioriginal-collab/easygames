// Lebendige Ringer: Posen, Schritte mit festen Fuessen, Federn fuer Bauch, Ohren und Schweif, Gesicht und Fellschwung.
import * as THREE from 'three';
import { figur as bauFigur, ding } from './modell.js';
import { figur, LOOKS } from '../data/daten.js';
import { decal } from './fx.js';
import { U } from './material.js';
const { sin, cos, abs, max, min, PI, exp, hypot, atan2, floor } = Math, D0 = new THREE.Vector3(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler();
const wi = (a, b) => { let d = (a - b) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; }, cl = (x, a, b) => max(a, min(b, x));
const feder = (o, k, ziel, dt, st = 160, dp = 12) => { const v = (o[k + '_'] || 0) + ((ziel - (o[k] || 0)) * st - (o[k + '_'] || 0) * dp) * dt; o[k + '_'] = v; o[k] = (o[k] || 0) + v * dt; return o[k]; };
// h Hocke, l Beugung vor, d Drehung, r Neigung, c Brust, k Kopf, aL/aR Oberarm (x,y,z), uL/uR Unterarm, s Beinabstand, m Maul, w Lider
const P = (o = {}) => Object.assign({ h: .05, l: .10, d: 0, r: 0, c: [.05, 0, 0], k: [-.10, 0, 0], a: null, aL: [-.5, 0, .35], aR: [-.5, 0, -.35], u: null, uL: [-.7, 0, 0], uR: [-.7, 0, 0], s: .40, m: 0, w: 0, y: 0, zL: 0, zR: 0, hL: 0, hR: 0 }, o);
const beide = (x, z, y = 0) => ({ aL: [x, y, z], aR: [x, -y, -z] }), unter = (x, z = 0, y = 0) => ({ uL: [x, y, z], uR: [x, -y, -z] });
export class Ringer {
  constructor(fid, look = 0, o = {}) {
    this.fid = fid; const f = this.fd = figur(fid), L = LOOKS[look] || LOOKS[0], m = this.m = bauFigur(fid, { lod: o.lod || 0, schalen: o.schalen ?? 14 }); m.U.uStoff.value.set(o.stoff || L.f || f.f); if (L.h != null) m.U.uFarb.value.set(L.h, L.s, L.v, 0); if (L.gold) m.U.uFarb.value.set(0, 1, 1, 1);
    this.g = new THREE.Group(); this.h = new THREE.Group(); this.h.add(m); this.g.add(this.h); this.t = Math.random() * 9; this.lauf = 0; this.rot = 0; this.p = P(); this.zwinkern = 2; this.vx = this.vz = 0; this.blitz = 0; this.gr = 1; this.art = 'steh'; this.sq = 1; this.o = o;
    if (o.boden !== false) { this.sch = decal('shadow'); this.ringel = decal('target', o.ring || '#ffffff'); this.ringel.material.uniforms.k.value = o.matt ? .32 : .9; this.sch.position.y = .02; this.ringel.position.y = .025; this.g.add(this.sch, this.ringel); }
    if (o.krone) { this.kr = ding('krone', { lod: 0 }); this.kr.scale.setScalar(.8); m.bones.head.add(this.kr); this.kr.position.set(0, .62, 0); }
  }
  farbe(c) { this.ringel?.material.uniforms.c.value.set(c); }
  weg() { this.m.weg(); this.schild?.material.dispose(); }
  treffer(k = 1) { this.blitz = max(this.blitz, .75 * k); this.sq_ = (this.sq_ || 0) - 5 * k; this.bauch_ = (this.bauch_ || 0) + 4 * k; }
  /** Pose waehlen. f = Kaempfer aus kampf.js, W = Runde (oder null im Menue; dann this.szene = 'steh'|'jubel'|'drohen'|'shiko'...) */
  pose(f, W) {
    const t = this.t, s = sin, br = s(t * 2.1), art = this.art, S = this.stufe || 0; this.spin = 0; this.kippX = 0;
    switch (art) {
      case 'jubel': { const j = abs(s(t * 5.5)); return P({ y: j * .22, h: .10 * (1 - j), l: -.08, ...beide(-.2, 2.5 + s(t * 11) * .18), ...unter(-.3, .35), k: [-.25, s(t * 2.7) * .2, s(t * 5.5) * .1], m: .55, w: .35, s: .38, r: s(t * 5.5) * .07 }); }
      case 'kraft': return P({ h: .12, l: -.05, ...beide(-.2, 1.45), ...unter(-1.7, 1.0), k: [-.12, s(t * .9) * .15, 0], m: .25 + .1 * br, s: .5, c: [-.12, 0, 0] });
      case 'trauer': return P({ h: .22, l: .55, ...beide(-.1, .1), ...unter(-.2), k: [.55, s(t * 1.3) * .12, 0], w: .8, s: .3 });
      case 'shiko': { const z = t * 1.15 % 2, L = z < 1, k = min(1, max(0, s((z % 1) * PI) * 1.35)); return P({ h: .20 - .1 * k, l: .35, r: (L ? -1 : 1) * k * .42, ...beide(-.75, .15), ...unter(-.5), hL: L ? k * .55 : 0, zL: 0, hR: L ? 0 : k * .55, s: .5, k: [-.35, 0, (L ? 1 : -1) * k * .22] }); }
      case 'bereit': return P({ h: .30, l: .72, ...beide(-.75, .12), ...unter(-.25), k: [-.72, 0, 0], s: .48, c: [.15, 0, 0] });
      case 'dash': return P({ h: .12, l: .62, ...beide(-1.95, .10), ...unter(-.15), k: [-.55, 0, 0], m: .35, zL: .30, zR: -.42, s: .3 });
      case 'griff': return P({ h: .16, l: .45, ...beide(-1.45, .75), ...unter(-.4, -.5), k: [-.35, 0, 0], m: .3, zL: .2, zR: -.25, s: .42 });
      case 'haelt': return P({ h: .16, l: -.05 + s(t * 14) * .03, ...beide(-1.75, .30), ...unter(-.55, -.35), k: [-.12, 0, 0], m: .25, w: .25, s: .52 });
      case 'gepackt': return P({ y: .28, l: -.15, r: s(t * 17) * .16, ...beide(-.6 + s(t * 21) * .7, 1.1), ...unter(-.4), k: [-.2, s(t * 13) * .3, 0], m: .5, zL: s(t * 19) * .3, zR: -s(t * 19) * .3, s: .3 });
      case 'sprung': { const ab = f && f.vy < 0; return ab ? P({ l: -.12, ...beide(-.3, 1.0), ...unter(-.6), hL: .22, hR: .22, zL: .28, zR: .28, s: .52, m: .4, k: [.15, 0, 0] }) : P({ l: .15, ...beide(-.4, 2.3), ...unter(-.3), hL: .25, hR: .15, zL: .05, zR: -.1, s: .36, m: .3 }); }
      case 'rettung': this.kippX = 1; return P({ l: .3, ...beide(-1.6, .8), hL: .3, hR: .3, s: .3, m: .4 });
      case 'fall': return P({ l: -.25, ...beide(-.3 + s(t * 19) * .5, 1.9 + s(t * 23) * .5), ...unter(-.3), zL: s(t * 17) * .35, zR: -s(t * 17) * .35, hL: .1, hR: .1, m: .75, k: [-.3, 0, 0], s: .36 });
      case 'land': return P({ l: -.05, ...beide(-.2, 1.7), hL: .15, hR: .15, s: .5, m: .2 });
      case 'stern': return P({ h: .06, l: .1, r: s(t * 5) * .16, ...beide(0, .35 + s(t * 5) * .15), ...unter(-.3), k: [.12 + cos(t * 5) * .14, 0, s(t * 5) * .28], w: .55, m: .25, s: .36 });
      case 'weggestossen': return P({ l: -.34, ...beide(-.7, 1.2), ...unter(-.5), k: [.22, 0, 0], m: .45, w: .5, zL: .25, zR: .10, s: .44 });
      case 'eis': return P({ l: -.05, ...beide(-.5, 1.0), ...unter(-.7), m: .4, s: .4, still: 1 });
      case 'beben': return S > .5 ? P({ y: .1, l: -.35, ...beide(-2.9, .25), ...unter(-.2), m: .6, s: .5 }) : P({ h: .32, l: .95, ...beide(-1.15, .15), ...unter(-.1), k: [-.6, 0, 0], m: .5, s: .56 });
      case 'mond': return f && f.vy > 0 ? P({ l: .1, ...beide(.4, .6), hL: .1, hR: .3, zR: .15, zL: -.1, s: .3, m: .3 }) : P({ l: .25, ...beide(-.3, 1.7), hL: .3, hR: .3, zL: .2, zR: .2, s: .45 });
      case 'zunge': return P({ h: .14, l: .42, ...beide(.5, .6), k: [-.45, 0, 0], m: 1, s: .5 });
      case 'sturm': { const q = floor(t * 6) % 2; return P({ h: .12, l: .6, d: q ? .5 : -.5, aL: q ? [-.3, 0, .5] : [-1.95, 0, .05], aR: q ? [-1.95, 0, -.05] : [-.3, 0, -.5], ...unter(-.2), k: [-.5, 0, 0], m: .7, zL: .3, zR: -.4, s: .34 }); }
      case 'rutsch': this.kippX = -1; return P({ l: 0, ...beide(-2.6, .5), ...unter(-.2), k: [-.9, 0, 0], zL: -.1, zR: -.1, m: .3, s: .3 });
      case 'wirbel': this.spin = 19; return P({ h: .08, l: .12, ...beide(0, 1.5), ...unter(-.1), m: .4, s: .32, k: [0, 0, s(t * 9) * .1] });
      case 'kreisel': this.spin = 26; this.kippX = -.25; return P({ h: .26, l: 1.1, ...beide(-.2, .1), ...unter(-1.6), hL: .22, hR: .22, k: [.35, 0, 0], s: .26, w: 1 });
      case 'kranz': return S > .25 ? P({ y: .24 + s(t * 6) * .05, l: -.2, ...beide(-.3, 1.75 + s(t * 8) * .1), ...unter(-.2, .3), k: [-.35, 0, 0], w: .9, s: .32 }) : P({ h: .2, l: .3, ...beide(-1.2, 1.3), ...unter(0), m: .5, s: .5 });
      case 'frost': return P({ h: .10, l: .42, ...beide(.35, .8), k: [-.35, s(t * 10) * .2, 0], m: 1, s: .5 });
      case 'eruption': return P({ h: .14, l: -.3, ...beide(-2.6, .6), ...unter(-.3), k: [-.5, 0, 0], m: .8, s: .56 });
      case 'emp': return P({ h: .06, l: -.1, ...beide(-.1, 1.55), ...unter(-.2), k: [-.2, 0, s(t * 40) * .05], m: .3, s: .5, r: s(t * 60) * .03 });
      case 'bruellen': return S > .4 ? P({ h: .2, l: -.4, ...beide(.4, .7), k: [-.4, 0, 0], w: .6, s: .5 }) : P({ h: .14, l: .4, ...beide(.5, .95), ...unter(-.5), k: [-.45, s(t * 30) * .05, 0], m: 1, s: .58 });
    }
    // Stehen und Laufen
    const v = this.v; if (v < .06) return P({ h: .10 + br * .012, l: .16, d: s(t * .7) * .06, r: s(t * 1.05) * .035, aL: [-.85 + br * .05, 0, .50], aR: [-.80 - br * .05, 0, -.50], ...unter(-.85, -.1), k: [-.16 + br * .02, s(t * .6) * .22, 0], s: .44, c: [.04 + br * .02, 0, 0] });
    const ph = this.lauf; return P({ h: .08, l: .16 + v * .22, d: s(ph) * .16 * v, r: cos(ph) * .10 * v, aL: [-.75 - s(ph) * .55 * v, 0, .5], aR: [-.75 + s(ph) * .55 * v, 0, -.5], ...unter(-.8), k: [-.20 - v * .12, -s(ph) * .1 * v, -cos(ph) * .07 * v], zL: s(ph) * .34 * v, zR: -s(ph) * .34 * v, hL: max(0, cos(ph)) * .20 * v, hR: max(0, -cos(ph)) * .20 * v, s: .40, y: abs(s(ph)) * .03 * v });
  }
  waehle(f, W) {
    if (!f) return this.szene || 'steh'; if (f.falling) return 'fall'; if (f.landet) return 'land'; if (W.phase === 'end') return f.team === W.winner ? (this.fd.spd < 1 ? 'kraft' : 'jubel') : 'trauer'; if (W.phase === 'count') return W.t < 1.9 ? 'shiko' : 'bereit';
    if (f.eis > 0) return 'eis'; if (f.vonWem >= 0) return 'gepackt'; if (f.haelt >= 0) return 'haelt'; if (f.sp) { this.stufe = f.sp.t / ({ beben: .5, kranz: 1.15, bruellen: .75 }[f.sp.k] || 1); if (f.sp.k === 'kranz') this.stufe = f.sp.t; return f.sp.k; }
    if (f.rettF) return 'rettung'; if (f.slamT > 0) return 'sprung'; if (f.dashT > 0) return 'dash'; if (f.griffT > 0) return 'griff'; if (f.stun > .12) return 'stern'; if (f.hitT > .05) return 'weggestossen'; return 'geh';
  }
  schritt(f, W, dt) {
    dt = min(dt, .05); const m = this.m, b = m.bones, u = m.U; const art = this.waehle(f, W), neu = art !== this.art; this.alt = this.art; this.art = art; if (art !== 'eis') this.t += dt * (this.fd.id === 'golem' ? .85 : 1);
    if (f) { this.g.position.set(f.x, f.y, f.z); const z = PI / 2 - f.face; this.rot += wi(z, this.rot) * (1 - exp(-dt * (f.dashT > 0 ? 30 : 15))); this.gr += (f.gr * (f.boss ? 1 : 1) - this.gr) * min(1, dt * 8); this.h.scale.setScalar(this.gr); this.g.visible = f.alive || f.falling; const sp = hypot(f.vx, f.vz), fahrt = art === 'geh' ? sp : 0; this.v += (min(1.25, fahrt / 5.2) - this.v) * min(1, dt * 14); this.lauf += dt * (3.5 + sp * 1.75) * (fahrt > .2 ? 1 : 0); } else this.v = 0; if (this.v !== this.v) this.v = 0;
    const T = this.pose(f, W), p = this.p, k = 1 - exp(-dt * ({ dash: 32, griff: 26, geh: 14, steh: 9, eis: 40, beben: 30, bruellen: 22 }[art] || 18)), mi = (a, c) => a + (c - a) * k; for (const q in T) { const c = T[q]; if (c == null) continue; if (Array.isArray(c)) { const o = p[q] || (p[q] = [...c]); for (let i = 0; i < 3; i++) o[i] = mi(o[i], c[i]); } else p[q] = mi(p[q] || 0, c); }
    // Landung und Stauchung
    if (this.alt !== art && f && (this.alt === 'sprung' || this.alt === 'mond' || this.alt === 'land' || this.alt === 'rettung')) this.sq_ = -7; if (neu && (art === 'sprung' || art === 'mond')) this.sq_ = 4.5; const q = cl(feder(this, 'sq', 1, dt, 210, 13), .68, 1.3), iq = 1 / Math.sqrt(q); this.m.scale.set(iq, q, iq);
    this.dreh = this.spin ? (this.dreh || 0) + this.spin * dt : (this.dreh || 0) * 0; let kx = 0, ky = 0; if (this.kippX === 1) { const s = f ? cl(1 - f.slamT / .5, 0, 1) : 0; kx = -s * 2 * PI; ky = .75; } else if (this.kippX === -1) { kx = 1.35; ky = .30; } else if (this.kippX) kx = 0; if (art === 'fall') { this.fw = (this.fw || 0) + dt * (this.fd.mass < 1.05 ? 5 : 3.2); kx = -this.fw; ky = .8; } else this.fw = 0; this.kx = art === 'rettung' || art === 'fall' ? kx : (abs(this.kx || 0) > 3 ? 0 : (this.kx || 0)) + (kx - (abs(this.kx || 0) > 3 ? 0 : (this.kx || 0))) * min(1, dt * 14);
    this.h.rotation.set(0, this.rot + this.dreh, 0); m.rotation.x = this.kx; m.position.set(0, this.kx ? ky * (1 - cos(this.kx)) + (this.kippX === -1 ? .25 : 0) : 0, this.kx ? -ky * sin(this.kx) : 0);
    // Koerper
    const R = n => b[n].userData.rest; b.hips.position.set(0, R('hips').y - p.h + p.y, 0); b.hips.rotation.set(p.l * .55, p.d, p.r); b.chest.rotation.set(p.l * .45 + p.c[0], p.c[1] + p.d * .4, p.c[2] - p.r * .35); b.head.rotation.set(p.k[0], p.k[1] - p.d * .8, p.k[2] - p.r * .4); b.armL.rotation.set(...p.aL); b.armR.rotation.set(...p.aR); b.foreL.rotation.set(...p.uL); b.foreR.rotation.set(...p.uR); b.jaw.rotation.x = p.m * .55; b.jaw.position.y = R('jaw').y - p.m * .02;
    // Fuesse bleiben am Boden: Bein zeigt zum Ziel und wird leicht gestreckt
    E.set(p.l * .55, p.d, p.r); Q.setFromEuler(E).invert(); for (const s of ['L', 'R']) { const sg = s === 'L' ? 1 : -1, leg = b['leg' + s], fo = b['foot' + s], r = fo.userData.rest; V.set(sg * p.s * .82, .17 + p['h' + s] + p.y, .03 + p['z' + s]); V.y -= b.hips.position.y; V.applyQuaternion(Q); V.sub(leg.userData.rest); D0.copy(r).normalize(); const l = cl(V.length(), .16, .52); V.normalize(); leg.quaternion.setFromUnitVectors(D0, V); fo.position.copy(D0).multiplyScalar(l); fo.quaternion.copy(leg.quaternion).invert().multiply(Q); fo.rotateX(p['h' + s] > .04 ? -.35 * p['h' + s] / .2 + p['z' + s] * .6 : 0); }
    // Federn
    const ax = f ? f.vx : 0, az = f ? f.vz : 0, cf = cos(this.rot), sf = sin(this.rot), vor = ax * sf + az * cf, seit = ax * cf - az * sf; feder(this, 'bauch', cl((f ? -f.vy * .006 : 0) + sin(this.lauf * 2) * .02 * this.v, -.09, .09), dt, 190, 7); b.belly.position.y = R('belly').y + cl(this.bauch, -.1, .1); b.belly.position.z = R('belly').z + abs(this.bauch) * .2; b.belly.scale.setScalar(1 + sin(this.t * 2.1) * .012 + cl(this.bauch, -.1, .1) * .35);
    feder(this, 'ohr', cl(vor * .045 + (f ? f.vy * .02 : 0), -.5, .6), dt, 120, 8); const z = sin(this.t * 1.9), zu = max(0, sin(this.t * .83) - .93) * 6; b.earL.rotation.set(-this.ohr, 0, -.05 * z + zu * sin(this.t * 30) * .3); b.earR.rotation.set(-this.ohr, 0, -.05 * z); feder(this, 'schw', cl(seit * .06 + this.spin * .02, -.8, .8), dt, 70, 6); b.tail.rotation.set(-cl(vor * .03, -.4, .4) + sin(this.t * 1.7) * .08, sin(this.t * 2.6) * .22 - this.schw, 0);
    // Gesicht
    this.zwinkern -= dt; if (this.zwinkern < -.13) this.zwinkern = 1.4 + Math.random() * 3; b.lids.rotation.x = max(this.zwinkern < 0 ? 1.2 : 0, p.w * 1.2) + (art === 'dash' ? .22 : 0);
    // Fell und Farben
    u.uWeh.value.set(-seit * .05 + this.spin * .03, cl(f ? -f.vy * .05 : 0, -.5, .8), -vor * .05); this.blitz = max(0, this.blitz - dt * 6); u.uBlitz.value.w = min(.4, this.blitz * this.blitz * .7); u.uEis.value += ((f && f.eis > 0 ? .85 : 0) - u.uEis.value) * min(1, dt * 14);
    let g = [0, 0, 0]; if (f) { const pu = .5 + .5 * sin(this.t * 7); if (f.wucht >= 100) g = [.55 * pu, .34 * pu, .05]; if (f.pu.mega > 0) g = [.7 * pu + .2, .12, .05]; if (f.pu.turbo > 0) g = [.45, .42 * pu + .1, .02]; if (f.unver > 0 && !f.landet) g = [.35 * pu, .35 * pu, .45 * pu]; if (f.sp) g = [.6, .4, .1]; if (f.fid === 'golem' || f.fid === 'robot') u.uPuls.value = 1 + pu * (f.wucht / 60); } u.uGlueh.value.setRGB(...(this.gl = (this.gl || [0, 0, 0]).map((x, i) => x + (g[i] - x) * min(1, dt * 12))));
    if (f && this.sch) { const lu = max(0, f.y), aus = f.falling || f.y < -.05; this.sch.visible = !aus && this.schattenArt !== 0; this.sch.position.y = .02 - f.y; this.ringel.position.y = .028 - f.y; this.sch.scale.setScalar(.95 * this.gr * (1 + lu * .12)); this.sch.k.value = .75 / (1 + lu * .3); this.ringel.visible = !aus; this.ringel.scale.setScalar(.92 * this.gr); }
    const sd = f && f.pu.schild > 0; if (sd && !this.schild) { this.schild = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25, 5), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: U.uZeit, k: { value: 1 }, tx: U.uDetail }, vertexShader: 'varying vec3 n,v,o;void main(){o=position;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec3 n,v,o;uniform float t,k;uniform sampler2D tx;void main(){float f=pow(1.-max(dot(n,v),0.),2.6);float b=texture2D(tx,o.xy*.5+t*.05).b;float w=smoothstep(.9,1.,sin(o.y*5.-t*4.));gl_FragColor=vec4(vec3(.25,.75,1.7)*(f*1.6+b*.10+w*.14)*k,1.);}' })); this.schild.position.y = .95; this.schild.renderOrder = 7; this.h.add(this.schild); } if (this.schild) { this.schild.visible = !!sd; if (sd) this.schild.material.uniforms.k.value = f.pu.schild < 1 ? .5 + .5 * sin(this.t * 25) : 1; }
  }
  kopf(v) { return this.m.bones.head.getWorldPosition(v); }
}
