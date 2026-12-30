'use strict';
// Plapperpfoten × TikTok LIVE: Belegung, Aktionen und Eintrag in der Übersicht passen zusammen
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const R=path.join(__dirname,'..'),lies=f=>fs.readFileSync(path.join(R,f),'utf8'),calls=[],win={PLAPPER:{live:{run:(...a)=>{calls.push(a);return true},event:()=>true}}};
vm.runInNewContext(lies('mimori/tiktok.js'),{window:win});const S=win.EasyGamesStream,ids=S.actions.map(a=>a.id);
const live=[...lies('mimori/js/live.js').matchAll(/^  \{ id: '(\w+)'/gm)].map(m=>m[1]);assert.deepEqual([...ids].sort(),[...live].sort(),'tiktok.js und js/live.js kennen verschiedene Aktionen');
assert(ids.length>=24&&new Set(ids).size===ids.length);for(const a of S.actions)assert(a.icon&&a.label&&a.run('Mia',{handle:'mia'}));assert.equal(calls.length,ids.length);
const katalog=new Set(JSON.parse(lies('tiktok-gifts.json')).map?.(g=>g.name)||[]);const gifts=katalog.size?katalog:new Set(JSON.parse(lies('tiktok-gifts.json')).gifts.map(g=>g.name));
for(const g of S.defaults.gifts){assert(gifts.has(g.gift),'Geschenk gibt es bei TikTok nicht: '+g.gift);assert(ids.includes(g.action.replace('game:',''))&&g.label)}
for(const [w,a] of S.defaults.commands)assert(w&&ids.includes(a.replace('game:','')));delete win.PLAPPER;assert.equal(S.actions[0].run('Mia'),false,'ohne laufendes Spiel darf nichts passieren');assert.equal(S.onEvent({type:'chat'}),false);
const uebersicht=lies('tiktok-live.js');assert(uebersicht.includes("id: 'mimori'"));for(const n of ['quer','hoch'])assert(fs.existsSync(path.join(R,'shots/tiktok/plapperpfoten-'+n+'.webp')));
console.log('PASS Plapperpfoten TikTok LIVE: '+ids.length+' Aktionen, '+S.defaults.gifts.length+' Geschenke, '+S.defaults.commands.length+' Befehle');
