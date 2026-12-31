'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const M=require('../mimori/model.js'),H=require('../mimori/household.js');
const epoch=Date.UTC(2026,9,15,12);
let pet=M.fresh(epoch);
assert.equal(pet.hunger,82);assert.equal(M.evolve(pet),0);
pet=M.advance(pet,epoch+6*3600000);assert.equal(pet.hunger,34);
assert(M.needs(pet).includes('hunger'),'Hunger alert still required after offline time');
let action=M.act(pet,'feed',epoch+6*3600000);
assert(action.ok);assert.equal(action.pet.hunger,64);assert.equal(action.pet.inventory.berry,6);
assert.equal(M.load(JSON.parse(JSON.stringify(action.pet)),epoch+7*3600000).hunger,56);
assert.equal(M.act({...pet,energy:0},'play',epoch+6*3600000).ok,false);
for(let i=0;i<65;i++)pet=M.act(pet,'cuddle',epoch+6*3600000+i*1000).pet;
assert(M.evolve(pet)>=1);
assert.equal(M.rename(pet,'<Mimi>').name,'Mimi');
assert.equal(M.fresh(epoch).coins,0);
assert.equal(M.load(M.fresh(epoch),epoch).accessory,0);
const earned=M.rewardMini(M.fresh(epoch),'catch',500,true,epoch);
assert(earned.ok&&earned.coins>0&&earned.xp>0);
assert.equal(earned.pet.records.catch,500);
assert.equal(M.rewardMini(earned.pet,'catch',200,false,epoch).pet.records.catch,500);
const daily=M.claimDaily(earned.pet,epoch);
assert(daily.ok);assert.equal(M.claimDaily(daily.pet,epoch).ok,false);
const purchase=M.shop({...daily.pet,coins:300},'accessory',2);
assert(purchase.ok&&purchase.pet.accessory===2);
assert.equal(M.load(purchase.pet,epoch+1000).accessory,2);
assert.equal(M.shop(M.fresh(epoch),'theme',2).ok,false);
// Classic pet-care tests: accidents, care, medicine and sleep.
let messy=M.advance(M.fresh(epoch),epoch+6*3600000);
assert(messy.mess>0&&!messy.sick,'Dreck unter acht Stunden macht noch nicht krank');
messy=M.advance(M.fresh(epoch),epoch+14*3600000);
assert(messy.mess>0,'No surprise toilet accident');
assert.equal(messy.sick,true,'Long unattended waste should cause sickness');
assert(M.needs(messy).includes('mess')&&M.needs(messy).includes('sick'));
const beforeCure=messy.health;
let treated=M.act(messy,'medicine',epoch+14*3600000);
assert(treated.ok&&!treated.pet.sick&&treated.pet.health>beforeCure);
assert(M.act(treated.pet,'medicine',epoch+14*3600000).ok!==undefined);
const removed=M.act(treated.pet,'cleanup',epoch+14*3600000);
assert(removed.ok&&removed.pet.mess===0);
assert.equal(M.act(removed.pet,'cleanup',epoch+14*3600000).ok,false);
let tired={...M.fresh(epoch),energy:22,hunger:85},withLights=M.act(tired,'sleep',epoch).pet;
assert(withLights.sleeping);
const lightOnRecovery=M.advance(withLights,epoch+3600000).energy;
let dark=M.act(withLights,'light',epoch).pet;
assert(dark.lightsOff);
const deepSleep=M.advance(dark,epoch+3600000);
assert(deepSleep.energy>lightOnRecovery+20,'Dark room did not improve sleeping recovery');
assert(M.load(JSON.parse(JSON.stringify(deepSleep)),epoch+3600000).lightsOff);
const needsToilet={...M.fresh(epoch),toiletNeed:83,nextAccident:epoch+3600000};
const bathroom=M.act(needsToilet,'toilet',epoch);
assert(bathroom.ok&&bathroom.pet.toiletNeed===0);
assert(bathroom.pet.nextAccident>epoch+3600000);
const legacy=M.load({version:1,born:epoch,updated:epoch,name:'Alt',hunger:80,energy:70,joy:70,clean:70,health:70},epoch+1);
assert.equal(legacy.mess,0);assert.equal(legacy.sick,false);assert(legacy.nextAccident>epoch);
const young={...M.fresh(epoch),hunger:90,joy:90,energy:90,clean:90,health:90,nextAccident:epoch+36000000};
const older={...young,born:epoch-7*M.DAY};
const youngLater=M.advance(young,epoch+3600000);
const oldLater=M.advance(older,epoch+3600000);
assert(oldLater.health<youngLater.health,'Ageing did not increase health vulnerability');
assert(oldLater.health>=10,'Mimori should never permanently die of age');



assert.deepEqual(M.species,['Fluffi','Nubbi','Foxi','Drachi']);
assert.equal(M.fresh(epoch).species,0);
for(let i=0;i<4;i++){
 const animal=M.changeSpecies(pet,i);assert.equal(animal.species,i);
 assert.equal(M.load(JSON.parse(JSON.stringify(animal)),epoch+6*3600000).species,i);
 for(let color=0;color<4;color++)assert.equal(M.load({...animal,color},epoch+6*3600000).color,color);
}
assert.equal(M.load({version:1,name:'Alt',born:epoch,updated:epoch,color:2,hunger:70,joy:70,energy:70,clean:70,health:70,inventory:{berry:2,soap:1}},epoch+10).species,0);

// ---------- Neubau: alte Spielstände, Kleiderschrank, Speisen, Garten, Labor, Aufgaben, Rad ----------
const alt=M.load({version:1,name:'Mimi',born:epoch-9*M.DAY,updated:epoch,hunger:70,joy:70,energy:70,clean:70,health:80,xp:200,coins:77,accessory:4,color:2,species:2,owns:{accessory:[0,4],theme:[0]},inventory:{berry:2,soap:1},records:{catch:120,memory:80}},epoch+1);
assert.equal(alt.hatched,true,'alter Spielstand darf nicht wieder als Ei beginnen');assert.equal(alt.coins,77);assert.equal(alt.records.catch,120);assert.equal(alt.records.memory,80);
assert.deepEqual(alt.outfit,{face:4},'altes Accessoire fehlt im Kleiderschrank');assert.equal(M.fresh(epoch).hatched,false);
assert.equal(M.games.length,12);assert.equal(Object.keys(M.foods).length,25);assert.equal(Object.keys(M.brews).length,15);assert.equal(M.stickers.length,46);assert.equal(M.prices.accessory.length,32);
const rund=p=>M.load(JSON.parse(JSON.stringify(p)),p.updated);
let r=M.buyFood({...M.fresh(epoch),coins:50},'pizza',1);assert(r.ok);assert.equal(r.pet.food.pizza,1);assert.equal(r.pet.coins,38);
r=M.eat({...r.pet,hunger:30},'pizza',epoch);assert(r.ok&&r.pet.hunger===68&&!r.pet.food.pizza);assert.equal(M.eat({...r.pet,hunger:30},'pizza',epoch).ok,false);
for(let i=0;i<4;i++){for(const k of M.likes[i])assert(M.taste({...M.fresh(epoch),species:i},k)>0);for(const k of M.hates[i])assert(M.taste({...M.fresh(epoch),species:i},k)<0)}
r=M.plant({...M.fresh(epoch),coins:9},0,'karotte',epoch);assert(r.ok&&r.pet.coins===6);assert.equal(M.harvest(r.pet,0,epoch+60000).ok,false);
let reif=rund(r.pet);assert(reif.garden[0],'Beet geht beim Speichern verloren');reif=M.harvest(reif,0,epoch+11*60000);assert(reif.ok&&reif.n===3&&reif.pet.garden[0]===null);
r=M.brew(M.fresh(epoch),4,1);assert(r.first&&r.effect==='helium');assert.equal(M.brew(r.pet,1,4).first,false);assert.deepEqual(rund(r.pet).brews,['1-4']);
r=M.spinWheel(M.fresh(epoch),epoch,.1);assert(r.ok);assert.equal(M.spinWheel(r.pet,epoch,.5).ok,false);
const auf=M.fresh(epoch);M.missions(auf,epoch);assert.equal(auf.missions.list.length,3);assert.equal(M.claimMission(auf,0),0,'unfertige Aufgabe darf nichts auszahlen');M.count(auf,M.tasks[auf.missions.list[0].id][1],99);assert(M.claimMission(auf,0)>0);assert.equal(M.claimMission(auf,0),0,'Aufgabe doppelt ausgezahlt');
let tage=M.claimDaily(M.fresh(epoch),epoch);assert.equal(tage.streak,1);tage=M.claimDaily(tage.pet,epoch+M.DAY);assert.equal(tage.streak,2);assert.equal(tage.coins,30);tage=M.claimDaily(tage.pet,epoch+4*M.DAY);assert.equal(tage.streak,1);
const kaputt=M.load({version:1,name:5,garden:'x',outfit:{face:99},food:{pizza:-4,quatsch:3},stats:{'<b>':1},brews:[{}],stickers:'no'},epoch);assert(kaputt.name&&!kaputt.food.quatsch&&!kaputt.food.pizza&&kaputt.garden.length===3);

// ---------- Dateien ----------
const dir=path.join(__dirname,'../mimori/'),lies=f=>fs.readFileSync(dir+f,'utf8'),html=lies('index.html'),sw=lies('sw.js');
assert(html.includes('data-prefix="easygames.mimori.v1"')&&html.includes('data-mount="#cloudMount"')&&html.includes('data-pad-labels'));assert(html.includes('mimori/cover.png')&&html.includes('<title>Plapperpfoten'));
assert(!/https?:\/\/(?!ricorewioriginal-collab)/.test(html.replace(/xmlns[^"]*"[^"]*"/g,'')),'fremde Adresse in index.html');
const imCache=[...sw.matchAll(/'(\.\.?\/[^']*)'/g)].map(m=>m[1]).filter(f=>f!=='./');for(const f of imCache)assert(fs.existsSync(path.join(dir,f)),'sw.js nennt fehlende Datei '+f);
const walk=d=>fs.readdirSync(dir+d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+e.name+'/'):[d+e.name]);
for(const f of [...walk('js/'),...walk('assets/'),...walk('vendor/')])assert(imCache.includes('./'+f),'nicht offline verfügbar: '+f);
// Gedächtnis: Eingaben werden bereinigt, Fragen und Stimmen passen zusammen, Tricks, Wünsche und Wesen rechnen richtig
const N=M.Mind,g0=N.load({you:{name:' <i>Ma\nco ',farbe:'xx',essen:'pizza',bday:'02-30'},tricks:{sitz:'500',quatsch:3},words:[{w:'<b>'},{id:7,w:'Hey'}],finds:{99:1,0:'2'},wish:{k:'constructor',t:epoch},pals:'x'},epoch);
assert.deepEqual(g0.you,{essen:'pizza',name:'iMaco'});assert.deepEqual([g0.tricks,g0.finds,g0.wish,g0.pals,g0.seq],[{sitz:100},{0:2},null,[],8]);assert.equal(N.learn(g0,'farbe','constructor'),false);assert.equal(N.learn(g0,'bday','02-29'),true);
const g1=N.fresh();assert.equal(N.visit(g1,epoch).kind,'neu');assert.equal(N.visit(g1,epoch+5*86400000).kind,'lang');for(let i=0;i<30;i++)N.act(g1,'walks',1);assert.equal(N.main(g1),'walk');assert.equal(N.train(g1,'pfote','falsch'),0);let ueb=0;while(N.train(g1,'pfote','ja')!==2)ueb++;assert(ueb<12&&N.can(g1)[0]==='pfote');
N.makeWish(g1,{fed:4},epoch,.99);assert.equal(N.wishDone(g1,{[g1.wish.k]:g1.wish.base+1}),true);N.meet(g1,{n:'Socke',s:1,c:2,r:'park'});assert.equal(N.meet(g1,{n:'Socke'}).m,2);const weg=N.forget(g1);assert.deepEqual([weg.you,weg.log,weg.tricks.pfote],[{},[],100]);assert.deepEqual(M.load({version:1,mind:g0},epoch).mind.you,g0.you);
const ton=f=>{const b=fs.readFileSync(dir+f);return JSON.parse(b.subarray(4,4+b.readUInt32LE(0)))};for(const s of ['hoch','tief']){const v=ton('assets/voice/'+s+'.bin'),k=['q_name','q_bday',...Object.keys(N.wishes).map(x=>'wu_'+x),...Object.keys(N.traits).map(x=>'t_'+x),...Object.entries(N.questions).flatMap(([q,o])=>['q_'+q,'r_'+q,...Object.keys(o[4]).map(x=>'o_'+q+'_'+x)])];assert.deepEqual(k.filter(x=>!v[x]),[],'Stimme fehlt in '+s)}
const mb=walk('').reduce((n,f)=>n+fs.statSync(dir+f).size,0)/1048576;assert(mb<33,'Spiel ist zu groß: '+mb.toFixed(1)+' MB');
console.log('PASS Plapperpfoten: Pflege, alte Spielstände, 25 Speisen, Garten, 15 Tränke, Aufgaben, Rad, Offline-Liste, '+mb.toFixed(1)+' MB');
