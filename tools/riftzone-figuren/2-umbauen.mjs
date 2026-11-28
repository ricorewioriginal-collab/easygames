import { createRequire } from 'node:module';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';
const require=createRequire(new URL('../../riftzone/x.js', import.meta.url).pathname);const {chromium}=require('playwright');
// Schritt 2: Figuren im Browser auf das Quaternius-Skelett umbauen (bake.html) → tmp/baked/.  node 2-umbauen.mjs  (Playwright + Chromium nötig)
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'../..');const types={'.js':'text/javascript','.html':'text/html','.glb':'model/gltf-binary'};
const srv=http.createServer((q,s)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(p,(e,b)=>{if(e){s.statusCode=404;return s.end();}s.setHeader('content-type',types[path.extname(p)]||'application/octet-stream');s.end(b);});}).listen(5124);
const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await b.newPage();pg.on('pageerror',e=>console.log(String(e)));pg.on('console',m=>console.log(m.text()));
await pg.goto('http://localhost:5124/tools/riftzone-figuren/bake.html');await pg.waitForFunction(()=>window.ready);
const outDir=new URL('./tmp/baked/', import.meta.url).pathname;fs.mkdirSync(outDir,{recursive:true});
const LIST='Military_Male_01:mann Military_Female_01:frau Military_Male_02:mann Construction_Male_01:mann Military_Female_02:frau Security_Male_01:mann Pilot_Female_01:frau Fire_Male_01:mann Security_Female_01:frau Pilot_Male_01:mann Police_Male_01:mann Police_Female_01:frau'.split(' ');
for (const spec of LIST) { const [n,q]=spec.split(':'); const b64=await pg.evaluate(([n,q])=>window.bake('/tools/riftzone-figuren/tmp/raw/'+n+'.glb','/figuren/'+q+'.glb'),[n,q]); fs.writeFileSync(path.join(outDir,n+'.glb'),Buffer.from(b64,'base64')); console.log(n,'ok'); }
await b.close();srv.close();
