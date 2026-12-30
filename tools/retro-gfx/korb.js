/* HINTERHOFKÖRBE – acht Mannschaften mit je zwei Leuten */
const { koerper, T0, seq, hut } = require('./figurenbau.js'), { sin, cos, abs, max, PI } = Math;
const lauf = (n, d) => seq(8, a => T0({ hy: abs(sin(a)) * 1.6, lean: .3, f1: [sin(a) * 8, max(0, cos(a)) * 6], f2: [-sin(a) * 8, max(0, -cos(a)) * 6], h1: d ? [9, -6 + sin(a * 2) * 3] : [2 - sin(a) * 8, -3], h2: [-1 + sin(a) * 8, -3], sc: sin(a * 2) }));
const A = { steh: seq(4, a => T0({ hy: -1.6 + sin(a) * .6, h1: [7, -3 + sin(a)], h2: [3, -3 - sin(a)], f1: [5, 0], f2: [-5, 0] })), prell: seq(4, a => T0({ hy: -1.6, h1: [9, -5 + sin(a) * 3], h2: [-3, -4], f1: [5, 0], f2: [-5, 0] })), lauf: lauf(8, 0), dribbel: lauf(8, 1), wurf: [T0({ hy: 1, h1: [6, 14], h2: [4, 13], f1: [2, 1], f2: [-3, 1] }), T0({ hy: 2, h1: [10, 13], h2: [5, 12], f1: [1, 2], f2: [-4, 2] })], dunk: [T0({ hy: 3, h1: [3, 17], h2: [-6, 4], f1: [6, 7], f2: [-7, 3], mo: 1.2 }), T0({ hy: 3, h1: [11, 8], h2: [-6, 6], lean: .3, f1: [5, 5], f2: [-6, 4], mo: 1.6 })], block: [T0({ hy: 2, h1: [5, 17], h2: [2, 16], f1: [2, 3], f2: [-4, 2], mo: 1 })], klau: [T0({ lean: .7, hy: -2, h1: [13, -2], h2: [-6, -4], f1: [8, 0], f2: [-8, 0] })], fall: [(() => { const a = T0({ lid: 1, h1: [2, 9], h2: [-4, 9], mo: 1 }); a[18] = 1.4; return a; })()], jubel: seq(4, a => T0({ hy: 1 + abs(sin(a)) * 3, h1: [2, 14 + sin(a) * 2], h2: [-2, 14 - sin(a) * 2], mo: 1.6 })) };
const irok = c => `for(int j=0;j<5;j++){float f=float(j);k=U_(k,M(cp(h,vec3(5.-f*3.,6.,0),vec3(4.5-f*3.4,12.5-f*.5+U[15]*.4,0),2.,1.2),${c},.3,.6),.6);}`, afro = c => `k=U_(k,M(max(length(h-vec3(-2.,4.,0))-10.6,h.x-3.5-h.y*.2),${c},.1,1.),.6);`, zopf = c => `k=U_(k,M(max(el(h,vec3(-1.,1.2,0),vec3(8.9,8.9,8.7)),1.-h.y+max(0.,h.x-2.)*1.2),${c},.4,1.),.5);k=U_(k,M(cp(h,vec3(-7.,5.,0),vec3(-14.,-3.+U[15]*2.,0),3.,1.6),${c},.4,1.),.8);`, band = c => `k=u_(k,M(max(el(h,vec3(0),vec3(9.,8.9,8.7)),abs(h.y-3.6)-1.2),${c},.3,0.));`, glatt = '';
const nr = `m.c=mix(m.c,vec3(1.),step(abs(q.y-ch.y-6.)-.7,0.)*step(length(q.xz-ch.xz),8.)*.8);`;
const p = (id, t, h, haut, haar, kopf, breit = 1) => ({ id, w: 92, h: 92, ox: 42, oy: 6, yaw: -.62, pit: .12, map: koerper({ hemd: t, hose: h, haut, haar, schuh: '#f0ece8', breit, koerper: nr, ...(kopf ? { kopf } : {}) }, 1.22), anim: A });
const S = ['#8a5a3a', '#f0c098', '#c88a5a', '#5a3824', '#e8b088', '#a87048'];
module.exports = { dir: 'korb', sprites: [
  p('k0a', '#e87a2a', '#2a3a5a', S[0], '#201418', afro('vec3(.10,.06,.06)')), p('k0b', '#e87a2a', '#2a3a5a', S[1], '#d8602a', zopf('vec3(.80,.28,.08)')),
  p('k1a', '#3a9a5a', '#f0e8d0', S[4], '#e8c860', '' , 1.18), p('k1b', '#3a9a5a', '#f0e8d0', S[3], '#201418', band('vec3(.95)')),
  p('k2a', '#4a6ad8', '#e8c83a', S[2], '#201418', irok('vec3(.95,.75,.1)')), p('k2b', '#4a6ad8', '#e8c83a', S[1], '#3a2418', hut('#e8c83a', 3, 0)),
  p('k3a', '#d83a4a', '#f0ece8', S[3], '#201418', zopf('vec3(.08,.05,.06)')), p('k3b', '#d83a4a', '#f0ece8', S[4], '#8a4a20', '', 1.25),
  p('k4a', '#8a4ac8', '#2a2038', S[5], '#201418', irok('vec3(.3,.9,.8)')), p('k4b', '#8a4ac8', '#2a2038', S[1], '#e8e0f0', zopf('vec3(.85,.80,.92)')),
  p('k5a', '#38b0c8', '#d84a8a', S[1], '#201418', band('vec3(.9,.15,.45)')), p('k5b', '#38b0c8', '#d84a8a', S[0], '#201418', afro('vec3(.30,.10,.06)')),
  p('k6a', '#e8c83a', '#2a2a2a', S[2], '#201418', hut('#2a2a2a', 4, 11), 1.2), p('k6b', '#e8c83a', '#2a2a2a', S[3], '#201418', irok('vec3(.85,.1,.1)')),
  p('k7a', '#2a2438', '#d8a83a', S[5], '#201418', band('vec3(.95,.7,.1)'), 1.15), p('k7b', '#2a2438', '#d8a83a', S[4], '#e8e0d0', afro('vec3(.88,.85,.80)'))
] };
