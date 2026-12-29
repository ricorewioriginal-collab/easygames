/* Handy-Test: schafft ein Mensch mit Stick und EINEM Daumen auf „Springen“ jedes Hindernis? Einfache Regeln statt Planer, zufällige Reaktion 0,1–0,35 s,
   nie die Greifen-Taste (griff.js packt zu). Aufruf: node tests/handy.test.mjs */
const E = '../';const {Sim,makeCourse,MODULES}=await import(E + 'engine.js'), { policy } = await import(E + 'bot.js');const {griff}=await import(E+'griff.js');
let sd=1;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
// einfache Regeln + zufällige Reaktion 0,1–0,35 s
function go(mod,d,seed){const c=makeCourse(d,seed,[mod]),s=new Sim(c),h=griff(),end=c.o.find(o=>o.look==='runway').x+.3;s.t=0;const wait0=rnd()*3;let jT=-1,ready=null;
 const press=w=>{if(w&&ready==null&&s.t>jT+.35)ready=s.t+.1+rnd()*.25};
 while(!s.dead&&s.t<60&&s.x<end){let r=0,L=0,duck=0;const g=s.ground;
  if(mod==='slider'){const o=c.o.find(q=>q.k==='move'),p=o.x+0,m=c.o.indexOf(o),sol=s.solids.find(q=>q.i===m);
   if(s.onGround&&g&&g.i!==m&&s.x<o.x-1){ if(s.x<g.x1-.6)r=1; else press(sol.x0-g.x1<1.9&&sol.vx<0) }
   else if(s.onGround&&g&&g.i===m){ const n=c.o.filter(q=>q.k==='plat'&&q.x>o.x)[0]; if(s.x<g.x1-.7)r=1; else press(n.x-g.x1<1.9&&g.vx>0) } else {const T=s.x<o.x-1.2||jT<0||s.x<sol.x1&&!s.brd?sol:null;if(T){const mid=(T.x0+T.x1)/2;r=s.x+s.vx*.15<mid?1:0;if(s.x+s.vx*.15>mid+.3)L=1}else r=1} if(s.onGround&&g&&g.i===m)s.brd=1}
  else if(mod==='rings'||mod==='rope'){ if(s.rope)press(s.rope.a>(mod==='rope'?.05:-.2)&&s.rope.da>0); else {r=1; if(s.onGround&&g&&g.x1-s.x<1.4&&g.x1<c.o.find(q=>q.k==='rope').px)press(1)} }
  else if(mod==='orbs'){ const O=s.solids.filter(q=>q.orb||(q.x1-q.x0>2.5&&!q.wall)).sort((a,b)=>a.x0-b.x0); if(s.onGround&&g){ s.gi=g.i; const e=g.orb?(g.x0+g.x1)/2:g.x1-.5; if(g.x1-s.x>6||(!O.some(q=>q.orb&&q.x0>s.x)&&!g.orb))r=1; else {if(s.x<e-.12)r=1;else if(s.x>e+.12)L=1; else press(1)} if(ready!=null&&ready-s.t<.1)r=1}
   else {const n=O.find(q=>q.i!==s.gi&&q.x1>s.x-.1); if(n){const mid=n.orb?(n.x0+n.x1)/2:n.x0+1; r=s.x+s.vx*.12<mid-.1?1:0; if(s.x+s.vx*.12>mid+.2)L=1}} }
  else { const p=policy(s); r=p.r||0; if(s.ladder||s.chim){ if(p.j||s.chim)press(1) } else if(p.j)press(1); duck=p.d||0; if(s.onGround&&p.j&&ready!=null)ready=Math.min(ready,s.t) }
  if(ready!=null&&s.t>=ready){jT=s.t;ready=null} const j=s.t<jT+.3&&jT>=0?1:0; s.step(h(s,{l:L,r,j,d:duck}))}
 return s.x>=end}
let bad = 0; for (const m of Object.keys(MODULES)) { const r = [0, 1, 2].map(d => { let ok = 0; for (let k = 0; k < 60; k++) ok += go(m, d, k + 1); return Math.round(ok / 60 * 100); }), gut = Math.min(...r) >= 50; if (!gut) bad++; console.log((gut ? '✓ ' : '✗ ') + m.padEnd(10) + r.map(v => String(v).padStart(4) + ' %').join('')); }
console.log(bad ? bad + ' Hindernisse zu schwer' : 'Am Handy sind alle Hindernisse schaffbar'); process.exit(bad ? 1 : 0);
