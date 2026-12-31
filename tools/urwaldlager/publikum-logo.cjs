const { chromium } = require('playwright'), fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:640,height:360}});p.on('pageerror',e=>console.log(e.message));
await p.addInitScript(()=>{localStorage.ul_settings=JSON.stringify({quality:'mid',voice:false});const t=setInterval(()=>{if(window.UL&&UL.R&&UL.R.render){clearInterval(t);UL.R.render=()=>{};UL.R.adapt=()=>{}}},1)});
await p.goto('http://localhost:8080/anmacha-urwaldlager/index.html');await p.waitForFunction(()=>window.UL&&UL.A&&UL.A.ready&&!UL.A.rbAll&&UL.R.stage,null,{timeout:60000});
const u=await p.evaluate(async()=>{const T=THREE,R=UL.R,W=170,H=256,cv=document.createElement('canvas');cv.width=W*12;cv.height=H*2;const c=cv.getContext('2d');const L=[...UL.D.RB_PLAYER.map(x=>({rb:x[0]})),...UL.D.CAST.slice(0,6).map(x=>({rb:x.id}))];
 const sc=new T.Scene();await new Promise(f=>R.mitHdr('dunst',e=>{sc.environment=e.env;f()}));sc.environmentIntensity=.9;const k=new T.DirectionalLight(0xffffff,2.2);k.position.set(2,4,5);sc.add(k);const cam=new T.OrthographicCamera(-.62,.62,1.96,.1,.1,20);cam.position.z=6;const rt=new T.WebGLRenderTarget(W*2,H*2,{type:T.UnsignedByteType,samples:4});
 const col=[0x2d6ac8,0xd8622d,0x2d9a52,0xe8dcb4,0x8a3dc8,0x333a48,0xc83d6a,0x3ab0c8,0xe8b030,0xffffff,0x5a7a3a,0xa03028];
 for(let i=0;i<12;i++)for(let z=0;z<2;z++){const f=UL.makeFig({rb:L[i].rb,shirt:col[i]});sc.add(f.root);f.set(z?'cheer':'klatsch',0);for(let n=0;n<(z?16+i*3:20+i*4);n++)f.update(.04);f.laune=1;for(let n=0;n<12;n++)f.update(.001);
  f.root.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&/shirt|top|oberteil/i.test(o.material.name+o.name))o.material.color.setHex(col[i])});
  R.renderer.setRenderTarget(rt);R.renderer.setClearColor(0,0);R.renderer.clear();R.renderer.render(sc,cam);const px=new Uint8Array(W*2*H*2*4);R.renderer.readRenderTargetPixels(rt,0,0,W*2,H*2,px);R.renderer.setRenderTarget(null);
  const im=new ImageData(W*2,H*2);for(let y=0;y<H*2;y++)for(let x=0;x<W*2;x++){const s=(y*W*2+x)*4,d=((H*2-1-y)*W*2+x)*4,a=px[s+3]/255||1;for(let q=0;q<3;q++)im.data[d+q]=255*Math.pow(Math.min(1,px[s+q]/255/a),1/2.2);im.data[d+3]=px[s+3]}
  const t=document.createElement('canvas');t.width=W*2;t.height=H*2;t.getContext('2d').putImageData(im,0,0);c.imageSmoothingQuality='high';c.drawImage(t,i*W,z*H,W,H);sc.remove(f.root);f.dispose()}
 return cv.toDataURL('image/png')});fs.writeFileSync('pub.png',Buffer.from(u.split(',')[1],'base64'));
// Logo
await p.setViewportSize({width:1200,height:620});await p.setContent(`<style>@font-face{font-family:U;src:url(http://localhost:8080/concrete-pulse/fonts/unbounded.woff2);font-weight:200 900}@font-face{font-family:H;src:url(http://localhost:8080/show-me-your-voice/fonts/red-hat-display.woff2);font-weight:300 900}body{margin:0;background:transparent}</style><canvas id=c width=1200 height=620></canvas>`);
await p.goto('http://localhost:8080/tools/urwaldlager/logo.html');await p.waitForFunction(()=>window.fertig);await p.screenshot({path:'logo.png',omitBackground:true});await b.close()})()
