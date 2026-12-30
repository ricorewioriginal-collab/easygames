'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const M=require('../mimori/model.js'),H=require('../mimori/household.js');
const Radio=require('../mimori/radio.js');
const now=Date.UTC(2026,9,15,12);
const original=M.fresh(now),house=H.restore(null,original,M,now);
assert.equal(house.members.length,1);assert.equal(house.rooms.length,5);assert.equal(house.room,0);
assert.equal(M.load(M.changeAppearance(original,0),now).appearance,0);
assert.equal(M.load(M.changeAppearance(original,1),now).appearance,1);
assert.equal(M.load(M.changeAppearance(original,2),now).appearance,2);
assert.equal(H.rooms.length,12);assert.equal(H.decorations.length,24);
assert.equal(Radio.stations.length,13);
const expected=['ricorewi','yourtime-fm','rapradio24','schlagerpop24','chartradio24','clubradio24','anmacha24',
'radiofloh','rockradio24','christmasradio24','kultradio24','zockerfm','special-radio'];
assert.deepEqual(Radio.stations.map(s=>s.slug),expected);
for(const station of Radio.stations){
 assert.equal(station.url,'https://stream.laut.fm/'+station.slug);
 assert(station.fantasy&&station.name&&station.fantasy!==station.name);
}
const settings=[['Mimora',1,0],['Nubina',2,1],['Sterni',3,2]];
for(const [name,species,look] of settings){
 const p=H.create(house,M,name,species,look,now);
 assert(p.ok);assert.equal(p.pet.name,name);assert.equal(p.pet.appearance,look);
}
assert.equal(house.members.length,4);
assert.equal(H.create(house,M,'Zuviel',1,1,now).ok,false);
const selected=H.select(house,2,original,M,now);
assert.equal(selected.name,'Nubina');assert.equal(selected.appearance,1);
let active=H.select(house,0,selected,M,now);
assert.equal(active.name,'Mimori');
const alice=house.members[0].memberId,partners=house.members.slice(1).map(p=>p.memberId);
assert.equal(H.marry(house,alice,partners,now).ok,false);
for(const p of partners)assert.equal(H.addBond(house,alice,p,35),35);
for(const p of partners)assert.equal(H.addBond(house,alice,p,35),70);
const wedding=H.marry(house,alice,partners,now);
assert(wedding.ok);assert.equal(wedding.ids.length,4);
assert.equal(H.marry(house,alice,partners,now).ok,false);
assert.equal(house.weddings.length,1);
// Inclusive marriages never depend on appearance: man-man, woman-woman, other combinations all allowed.
for(const [a,b] of [[0,1],[1,2],[0,3]]){
 const h=H.restore(null,{...M.fresh(now),appearance:a%3},M,now);
 const created=H.create(h,M,'Partner',1,b%3,now);
 H.addBond(h,'m1',created.pet.memberId,65);
 assert(H.marry(h,'m1',[created.pet.memberId],now).ok);
}
const wallet={...active,coins:500};
assert.equal(H.buyRoom(house,wallet,8).ok,true);
assert.equal(house.room,8);assert(house.rooms.includes(8));
// Each resident remembers their own room; first visit to another pet defaults to the living room.
const other=H.select(house,1,wallet,M,now);
assert.equal(house.room,0);
const back=H.select(house,0,other,M,now);
assert.equal(house.room,8);

assert.equal(wallet.coins,375);
assert.equal(H.buyDecor(house,wallet,4).ok,true);
assert(house.decor[8].includes(4));assert.equal(wallet.coins,305);
assert.equal(H.buyDecor(house,wallet,4).ok,false);
assert.equal(H.buyRoom(house,{coins:0},11).ok,false);
const saved=H.persist(house,wallet);
assert.equal(saved.household.members.length,4);
assert.equal(saved.household.room,8);
assert.equal(saved.coins,305);
const restored=H.restore(JSON.parse(JSON.stringify(saved)),M.load(saved,now),M,now);
assert.equal(restored.members.length,4);
assert.equal(restored.weddings.length,1);assert(restored.decor[8].includes(4));
assert.equal(restored.members[0].coins,305);
const care=H.careAll(restored,restored.members[0],M,'cuddle',now);
assert.equal(care.helped,4);
assert(care.pet.joy>=80);
// Jeder Raum hat Modell, Licht für Tag und Nacht und Umgebungsbild.
for(let i=0;i<12;i++)for(const f of ['room'+i+'.bin','room'+i+'d.webp','room'+i+'n.webp','env'+i+'d.webp','env'+i+'n.webp'])assert(fs.statSync(path.join(__dirname,'../mimori/assets/rooms',f)).size>500,'fehlt: '+f);
// Gemeinsame Kasse: Sterne alter Spielstände werden zusammengezählt, nichts geht verloren.
const alt=H.restore({...M.fresh(now),coins:40,household:{members:[{...M.fresh(now),memberId:'m1',coins:40},{...M.fresh(now),memberId:'m2',coins:60}],active:0,rooms:[0,1,2,3,4,6],decor:{0:[1]}}},{...M.fresh(now),coins:40},M,now);
assert.equal(alt.members[0].coins,100);assert.equal(H.restore(JSON.parse(JSON.stringify(H.persist(alt,alt.members[0]))),alt.members[0],M,now).members[0].coins,100,'Sterne dürfen beim zweiten Laden nicht noch einmal zusammengezählt werden');assert(alt.rooms.includes(6)&&alt.decor[0].includes(1));
console.log('PASS Plapperpfoten Familie: 12 Räume, 24 Möbel, vier Mimoris, Hochzeiten zu zweit bis zu viert, gemeinsame Kasse, 13 Sender');
