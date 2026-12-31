// Erzeugt Figuren-GLBs aus CC0-MakeHuman-Daten: node g.cjs list|- jobs.json
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('requestfailed',r=>console.log('RF',r.url()));
await p.goto('http://localhost:8790/gen.html');await p.waitForFunction('window.ok');
if(process.argv[2]==='list')console.log(JSON.stringify(await p.evaluate(()=>({p:A.PRESET_NAMES,a:A.ANIMATIONS.map(x=>x.group+'/'+x.id),e:A.EXPRESSIONS,pr:A.PROPS}))));
for(const j of JSON.parse(fs.readFileSync(process.argv[3]))){const t=Date.now();try{const r=await p.evaluate(([i,o])=>gen(i,o),[j.input,j.opt]);fs.writeFileSync('out/'+j.name+'.glb',Buffer.from(r,'base64'));console.log(j.name,(r.length*.75/1e6).toFixed(2)+'MB',Date.now()-t+'ms')}catch(e){console.log(j.name,'FAIL',e.message.slice(0,300))}}
await b.close()})()
