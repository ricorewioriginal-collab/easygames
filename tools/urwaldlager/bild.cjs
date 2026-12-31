const { chromium } = require('playwright');
// node bild.cjs "query" 'js@@wait s@@shot x.png@@…' [w] [h] [qualität] [dpr]  – Logik läuft ohne Zeichnen, gezeichnet wird nur für Bilder
(async()=>{const [q='',js='',w=1280,h=720,ql='high',dpr=1]=process.argv.slice(2);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:+w,height:+h},deviceScaleFactor:+dpr});const er=new Map();const E=t=>er.set(t,(er.get(t)||0)+1);
p.on('pageerror',e=>E('SEITE '+(e.stack||e.message).slice(0,600)));p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GL Driver|GPU stall/.test(m.text()))E(m.text().slice(0,900))});
await p.addInitScript(({ql})=>{try{if(!localStorage.ul_settings)localStorage.ul_settings=JSON.stringify({quality:ql,voice:false})}catch(e){}
 window.__rAF=window.requestAnimationFrame.bind(window);window.__still=false;const Q=[];window.requestAnimationFrame=f=>{Q.push(f);return Q.length};
 setInterval(()=>{if(window.__still)return;const l=Q.splice(0);for(const f of l)f(performance.now())},33);
 const t=setInterval(()=>{if(window.UL&&UL.R&&UL.R.render){clearInterval(t);const o=UL.R.render;UL.R.render=dt=>{if(window.__bild){window.__bild=0;o(dt);window.__still=true;window.__da=1}};UL.R.adapt=()=>{};}},1)},{ql});
await p.goto('http://localhost:8080/anmacha-urwaldlager/index.html'+q);
await p.waitForFunction(()=>window.UL&&UL.A&&UL.A.ready&&!UL.A.rbAll&&UL.R.stage,null,{timeout:60000}).catch(()=>E('LADEN zu lang'));
for(const s of js.split('@@')){const t=s.trim();let m;if(!t)continue;if(m=/^wait ([\d.]+)$/.exec(t)){await p.waitForTimeout(m[1]*1000);continue}
 if(m=/^shot (\S+)$/.exec(t)){const t0=Date.now();await p.evaluate(()=>{window.__da=0;window.__bild=1});await p.waitForFunction(()=>window.__da,null,{timeout:90000,polling:100}).catch(e=>E('BILD '+e.message));await p.screenshot({path:m[1],timeout:90000}).catch(e=>E('SCHUSS '+e.message));await p.evaluate(()=>{window.__still=false});console.log(m[1],Date.now()-t0+' ms');continue}
 const r=await p.evaluate(t).catch(e=>'ERR '+e.message);if(r!==undefined&&r!==null)console.log(JSON.stringify(r)?.slice(0,3000))}
for(const [t,n] of [...er].slice(0,14))console.log(n+'× '+t);await b.close()})();
