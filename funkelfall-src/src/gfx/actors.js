// Lebendige Figuren: alles prozedural bewegt (Laufen, Springen, Strecken, Blinzeln, Staunen).
import * as THREE from 'three';
import { rig, geo, has } from './assets.js';
import { angDiff, clamp } from '../core/solids.js';
const { sin, cos, abs, max, min, PI, exp } = Math;
const HUE = `vec3 hs(vec3 c,float h,float s,float v){const vec3 k=vec3(.57735);float a=cos(h*6.2832),b=sin(h*6.2832);c=c*a+cross(k,c)*b+k*dot(k,c)*(1.-a);float l=dot(c,vec3(.3,.59,.11));return max(mix(vec3(l),c,s)*v,0.);}`;
/** nur kraeftige Farben werden umgefaerbt: Haut, Weiss und Schwarz bleiben */
export function heroRig(id, skin, lod) {
  const u = { uSkin: { value: new THREE.Vector4(skin?.h || 0, skin?.s ?? 1, skin?.v ?? 1, skin?.gold || 0) } };
  const m = rig(lod && has(id + '~') ? id + '~' : id, { extra: { key: 'hero', uniforms: u, pars: 'uniform vec4 uSkin;' + HUE, frag: `{float mx=max(base.r,max(base.g,base.b)),mn=min(base.r,min(base.g,base.b));float st=(mx-mn)/(mx+.001);float w=smoothstep(.35,.6,st)*step(mt,.505);vec3 cc=hs(base,uSkin.x,uSkin.y,uSkin.z);if(uSkin.w>.5){float l=dot(base,vec3(.35,.55,.1));cc=vec3(1.,.66,.16)*(.35+1.1*l);mt=mix(mt,.42,w);}base=mix(base,cc,w);}` } }); m.uSkin = u.uSkin; return m;
}
const spring = (o, k, tgt, dt, st = 180, dp = 14) => { const v = o[k + 'V'] || 0; const a = (tgt - o[k]) * st - v * dp; o[k + 'V'] = v + a * dt; o[k] += o[k + 'V'] * dt; };
export class HeroActor {
  constructor(id, skin, lod) { this.id = id; this.m = heroRig(id, skin, lod); this.g = new THREE.Group(); this.g.add(this.m); this.t = 0; this.run = 0; this.sq = 1; this.lean = 0; this.roll = 0; this.blink = 2; this.f = 0; this.win = 0; this.look = 0; this.spin = 0; this.arm = 0; this.ear = 0; }
  update(p, dt, w) {
    dt = min(dt, .05); const b = this.m.bones, R = this.m.bones, rest = k => R[k].userData.rest; this.t += dt; const t = this.t; const g = this.g; g.position.set(p.x, p.y, p.z);
    const df = angDiff(p.face, this.f); this.f += df * (1 - exp(-dt * 18)); const ground = !!p.on, sp = p.speed || 0, v = min(1.3, sp / 6.6);
    this.run += dt * (6 + sp * 1.75) * (sp > .3 ? 1 : 0); const ph = this.run, s = sin(ph), c = cos(ph);
    // Strecken und Stauchen
    let tq = ground ? 1 : clamp(1 + p.vy * .018, .86, 1.2); if (p.pound) tq = p.poundT > 0 ? .85 : 1.22; if (ground && this.was === false) { this.sqV = -min(5.5, 1.5 + abs(this.vy || 0) * .22); } if (!ground && this.was) this.sqV = 3; this.was = ground; this.vy = p.vy; spring(this, 'sq', tq, dt); const q = clamp(this.sq, .55, 1.45), iq = 1 / Math.sqrt(q);
    this.m.scale.set(iq, q, iq);
    spring(this, 'roll', clamp(-df * 3 * v, -.4, .4), dt, 120, 14); this.lean += ((ground ? v * .20 : p.dash > 0 ? .75 : p.glide ? .5 : clamp(-p.vy * .012, -.12, .2)) - this.lean) * min(1, dt * 12);
    this.spin = p.pound ? this.spin + dt * (p.poundT > 0 ? 34 : 0) : 0; const flip = !ground && p.airJ < 1 && p.vy > 0 && !p.pound && this.id !== 'mira' ? clamp(1 - p.vy / 9.4, 0, 1) * PI * 2 : 0;
    g.rotation.set(0, this.f, 0); this.m.rotation.set((p.pound && p.poundT > 0 ? this.spin * .6 : this.lean + flip), 0, this.roll); this.m.position.y = flip || (p.pound && p.poundT > 0) ? .5 - cos(this.m.rotation.x) * .5 : 0; this.m.position.z = flip ? -sin(flip) * .5 : 0;
    const idle = ground && sp < .3, br = sin(t * 2.2); const W = this.win ? min(1, this.win * 3) : 0; if (this.win) this.win += dt;
    b.body.position.y = rest('body').y + (idle ? br * .008 : ground ? abs(c) * .07 * v : 0) + W * abs(sin(t * 7)) * .16; b.body.rotation.y = ground ? s * .16 * v : 0; b.body.rotation.z = idle ? sin(t * 1.1) * .02 : 0;
    b.head.rotation.x = -this.lean * .55 + (idle ? br * .025 : c * .03 * v) + (ground ? 0 : clamp(p.vy * .02, -.25, .25)); b.head.rotation.y = -b.body.rotation.y * .7 + (idle ? sin(t * .55) * .3 * max(0, sin(t * .23)) : 0); b.head.rotation.z = idle ? sin(t * .9) * .035 : 0;
    // Fuesse
    const F = (k, a) => { const o = R[k], r = rest(k); if (ground && !idle) { o.position.set(r.x, r.y + max(0, cos(a)) * .15 * v, r.z + sin(a) * .24 * v); o.rotation.x = -sin(a) * .5 * v + max(0, cos(a)) * .5 * v; } else if (ground) { o.position.lerp(r, .4); o.rotation.x *= .7; } else { const u = clamp(p.vy * .03, -.2, .25); o.position.set(r.x * 1.1, r.y + (k === 'footL' ? .1 : .02) + max(0, u) * .2, r.z + (k === 'footL' ? .1 : -.12)); o.rotation.x = k === 'footL' ? -.3 : .7; } }; F('footL', ph); F('footR', ph + PI);
    // Arme
    const A = (k, sg, a) => { const o = R[k]; let x = 0, z = 0; if (W) { z = sg * (2.2 + sin(t * 9 + sg) * .25); } else if (p.glide) { z = sg * 1.45; x = sin(t * 9) * .1; } else if (p.pound) { z = sg * (p.poundT > 0 ? .4 : 2.3); } else if (p.dash > 0) { x = 1.1; z = sg * .5; } else if (!ground) { z = sg * (p.vy > 0 ? 1.9 : 1.25 + sin(t * 16) * .2); } else if (idle) { z = sg * (.12 + br * .04); } else { x = -sin(a) * 1.0 * v; z = sg * .3; } if (this.arm > 0) { x = -1.9 * sin(min(1, this.arm * 3) * PI * .5); z = sg * .2; } o.rotation.x += (x - o.rotation.x) * min(1, dt * 18); o.rotation.z += (z - o.rotation.z) * min(1, dt * 18); }; this.arm = max(0, this.arm - dt); A('armL', 1, ph); A('armR', -1, ph + PI);
    // Ohren, Schweif, Gesicht
    spring(this, 'ear', clamp(-p.vy * .05 - (ground ? v * .22 : 0), -.7, .8) * (this.id === 'mira' ? 1.2 : 1), dt, 90, 8); const e = this.ear; if (p.glide) { b.exL.rotation.z = -.9 + sin(t * 20) * .3; b.exR.rotation.z = .9 - sin(t * 20) * .3; } else { b.exL.rotation.z = -e * .5 + sin(t * 1.7) * .03; b.exR.rotation.z = e * .5 - sin(t * 1.7) * .03; } b.exL.rotation.x = b.exR.rotation.x = -abs(e) * .3 - v * .12;
    b.tail.rotation.y = sin(ground && !idle ? ph : t * 2) * (idle ? .22 : .35); b.tail.rotation.x = -e * .5;
    this.blink -= dt; if (this.blink < -.12) this.blink = 1.6 + (sin(t * 13) + 1) * 1.8; const hurt = p.inv > 1.2 && w; const by = W || hurt ? .25 : this.blink < 0 ? .1 : 1; b.eyes.scale.y += (by - b.eyes.scale.y) * min(1, dt * 40); b.mouth.scale.setScalar(W ? 1.45 : !ground && p.vy > 2 ? 1.25 : hurt ? .7 : 1);
    this.m.visible = !(p.inv > 0 && p.inv < 1.75 && sin(p.inv * 34) > .45) && !p.out; if (p.fly) { this.m.rotation.x = t * 9; this.m.position.y = .4; }
  }
}
/** Gegner: 6 Knochen root/body/L/R/eyes/ex */
export class FoeActor {
  constructor(f, lod) { this.f = f; this.m = rig(lod && has(f.type + '~') ? f.type + '~' : f.type); this.g = new THREE.Group(); this.g.add(this.m); this.t = f.ph || 0; this.sq = 1; if (f.mini) this.g.scale.setScalar(.9); }
  update(dt, w, near) {
    const f = this.f, b = this.m.bones, g = this.g; this.t += dt; const t = this.t; g.visible = !f.hidden && !(f.dead > .5) && near; if (!g.visible) return; g.position.set(f.x, f.y, f.z); g.rotation.y = f.a; const m = this.m, st = f.stun > 0; let sy = 1, sx = 1; m.position.set(0, 0, 0); m.rotation.set(0, 0, 0);
    if (f.dead) { const k = min(1, f.dead / .4); m.scale.set(1 + k * .6, max(.08, 1 - k * 1.1), 1 + k * .6); m.material.flash.value.set(1, 1, 1, k * .8); if (k >= 1) g.visible = false; return; }
    const R = k => b[k]?.rotation, dz = st ? sin(t * 26) * .1 : 0;
    switch (f.type) {
      case 'hopsa': sy = f.jy > 0 ? 1 + clamp(f.vy * .035, -.12, .22) : 1 - .22 * max(0, sin(clamp(1 - f.tm / .85, 0, 1) * PI)); sx = 1 / Math.sqrt(sy); if (b.ex) R('ex').z = sin(t * 5) * .15; break;
      case 'flatter': { const a = sin(t * (st ? 4 : 17)) * .75; R('L').z = a; R('R').z = -a; m.position.y = sin(t * 3) * .05; break; }
      case 'dornling': R('L').x = sin(t * 9) * .6; R('R').x = -sin(t * 9) * .6; m.rotation.z = sin(t * 9) * .05; break;
      case 'rollo': if (f.st === 'run') { b.body.rotation.x = (b.body.rotation.x + dt * 15) % (PI * 2); } else { b.body.rotation.x = 0; if (f.st === 'ready') { m.position.x = sin(t * 60) * .04; sy = .9; } if (f.st === 'dizzy') m.rotation.z = sin(t * 7) * .18; } break;
      case 'spucker': { const k = f.spit > 0 ? sin(f.spit / .3 * PI) : 0, c = f.tm < .5 && f.tm > 0 ? (1 - f.tm / .5) : 0; sy = 1 - c * .18 + k * .3; sx = 1 + c * .14 - k * .1; b.body.rotation.x = -c * .25 + k * .3; b.body.rotation.z = sin(t * 1.8) * .06; break; }
      case 'zwick': R('L').x = sin(t * 8) * .35; R('R').x = -sin(t * 8) * .35; m.position.y = abs(sin(t * 12)) * .04; m.rotation.z = sin(t * 12) * .05; break;
      case 'glutling': sy = 1 + clamp(cos(t * 6) * .1, -.1, .1); g.visible = f.jy > -.8; break;
      case 'frosti': m.rotation.z = sin(t * 4) * .1; m.rotation.x = min(.3, Math.hypot(f.vx, f.vz) * .06); break;
    }
    m.scale.set(sx, sy, sx); m.rotation.z += dz; m.material.flash.value.set(.55, .85, 1, st ? .35 + .15 * sin(t * 20) : 0); if (b.eyes) b.eyes.scale.y = st ? .25 : sin(t * .9 + f.ph) > .985 ? .1 : 1;
  }
}
export class BossActor {
  constructor(B, lod) { this.B = B; this.m = rig(lod && has(B.id + '~') ? B.id + '~' : B.id); this.g = new THREE.Group(); this.g.add(this.m); this.t = 0; this.sq = 1; this.nod = 0; this.a = B.a; this.L = 0; this.R = 0; }
  update(dt, w) {
    const B = this.B, b = this.m.bones, m = this.m; this.t += dt; const t = this.t, T = B.tm, md = B.mode; this.g.position.set(B.x, B.y, B.z); this.a += angDiff(B.a, this.a) * min(1, dt * 14); this.g.rotation.y = this.a; let sq = 1 + sin(t * 2.4) * .02, L = sin(t * 2) * .08, R = -L, lean = 0, tw = 0, y = 0, sh = 0, mouth = 1; const wu = k => clamp(T / k, 0, 1);
    const fl = B.id === 'nox' || B.id === 'spora'; if (fl) y = .18 + sin(t * 1.8) * .16;
    switch (md) {
      case 'sleep': sq = .94 + sin(t * 1.4) * .03; lean = .18; break;
      case 'roar': lean = -.3 * sin(min(1, T / .4) * PI / 2); L = -1.2; R = 1.2; sh = .04; mouth = 1.5; break;
      case 'leap': { const W = B.act[1]; if (T < W) { sq = 1 - .25 * wu(W); L = .5; R = -.5; } else if (T < W + .8) { sq = 1.18; L = -1.5; R = 1.5; } else { sq = 1 - .3 * exp(-(T - W - .8) * 5); } break; }
      case 'ringx': { const k = (T - .95) / 1.15, f = k < 0 ? wu(.95) : (k % 1); L = -1.7 * f; R = -L; if (k >= 0 && f < .2) { L = .4; R = -.4; sq = .8; } y += k < 0 || f > .2 ? f * .6 : 0; break; }
      case 'beam': tw = T > 1 ? sin(t * 3) * .1 : 0; L = -1; R = 1; sh = T < 1 ? .03 : 0; break;
      case 'spores': case 'bombs': case 'shards': L = -1.1 - sin(t * 12) * .4; R = 1.1 + sin(t * 12) * .4; lean = -.15; mouth = 1.4; break;
      case 'bubbles': case 'snow': lean = T < .5 ? -.25 * wu(.5) : .2 * exp(-(T - .5) * 3); L = -.6; R = .6; mouth = 1.6; break;
      case 'charge': if (T < 1) { sh = .06; lean = -.2; L = -.8; R = .8; sq = .92; } else { lean = .35; L = sin(t * 26) * .5; R = sin(t * 26) * .5; y = abs(sin(t * 22)) * .1; } break;
      case 'bite': lean = T < B.act[1] ? -.5 * wu(B.act[1]) : .9; mouth = 1.8; break;
      case 'minis': L = R = 0; sq = 1 + .12 * sin(T * 10); break;
      case 'weak': lean = .22 + sin(t * 5) * .06; tw = sin(t * 3.4) * .25; L = .35; R = -.35; sq = .92; y *= .2; break;
      case 'ouch': sq = 1 - .45 * exp(-T * 4) * cos(T * 18); sh = .05; L = -1.5; R = 1.5; break;
    }
    if (B.dead) { const k = clamp(B.tm / 2.2, 0, 1); sh = .08 * (1 - k); this.g.scale.setScalar(max(.01, 1 - k * k)); tw = B.tm * B.tm * 6; y = k * 1.2; m.material.flash.value.set(1, 1, 1, k); if (k >= 1) this.g.visible = false; } else { const h = B.hitT > 0 ? .8 * abs(sin(B.hitT * 25)) : 0; m.material.flash.value.set(h ? 1 : .35, h ? 1 : .7, 1, h || (B.weak ? .22 + .12 * sin(t * 6) : 0)); }
    spring(this, 'sq', sq, dt, 260, 18); const k = min(1, dt * 14); this.nod += (lean - this.nod) * k; this.L += (L - this.L) * k; this.R += (R - this.R) * k; const iq = 1 / Math.sqrt(max(.3, this.sq)); m.scale.set(iq, this.sq, iq); m.position.set(sin(t * 70) * sh, y, cos(t * 57) * sh); m.rotation.set(0, tw, 0); b.body.rotation.x = this.nod; b.L.rotation.z = this.L; b.R.rotation.z = this.R; b.eyes.scale.y = md === 'sleep' ? .08 : B.weak ? .35 : sin(t * .8) > .985 ? .1 : 1; if (b.ex) { if (B.id === 'nox') b.ex.rotation.y = t * 1.2; else { b.ex.rotation.z = sin(t * 2.1) * .05; } }
  }
}
