(function(root,make){const node=typeof module!=='undefined'&&module.exports,api=make(node?require('./mind.js'):root.MimoriMind);if(node)module.exports=api;root.MimoriModel=api;})(typeof globalThis!=='undefined'?globalThis:this,function(Mind){
'use strict';
const VERSION=1,DAY=86400000,stages=['Baby','Jungtier','Freund','Sternenwesen'];
const species=['Fluffi','Nubbi','Foxi','Drachi'];
// ---------- Inhalte: Essen, Garten, Tränke, Tagesaufgaben, Sticker ----------
// Essen: Name, Zeichen, Preis, satt, Freude, sauber, Energie, Art (scharf|trinken|suess|gesund|'')
const foods={beere:['Beeren','🍓',0,30,5,-5,0,'suess'],apfel:['Apfel','🍎',4,18,3,0,2,'gesund'],banane:['Banane','🍌',4,18,4,0,6,'gesund'],karotte:['Karotte','🥕',4,16,3,0,3,'gesund'],brokkoli:['Brokkoli','🥦',5,20,-2,0,4,'gesund'],kiwi:['Kiwi','🥝',5,14,5,0,4,'gesund'],melone:['Melone','🍉',7,22,8,-3,3,'gesund'],keks:['Keks','🍪',5,12,9,-3,4,'suess'],lolli:['Lolli','🍭',5,6,12,-4,8,'suess'],donut:['Donut','🍩',7,18,12,-5,6,'suess'],kuchen:['Kuchen','🍰',12,28,18,-6,6,'suess'],eis:['Eis','🍦',8,12,16,-6,2,'suess'],ei:['Spiegelei','🍳',7,26,5,-3,6,''],brezel:['Brezel','🥨',6,22,6,-1,4,''],kaese:['Käse','🧀',7,24,6,0,3,''],fisch:['Fisch','🐟',9,32,5,-6,6,''],sushi:['Sushi','🍣',12,28,12,0,6,''],pizza:['Pizza','🍕',12,38,14,-7,5,''],burger:['Burger','🍔',12,42,13,-8,4,''],doener:['Döner','🥙',13,46,14,-9,5,''],currywurst:['Currywurst','🌭',11,36,13,-8,5,'scharf'],chili:['Chili','🌶️',4,8,2,0,14,'scharf'],milch:['Milch','🥛',4,12,4,0,4,'trinken'],saft:['Saft','🧃',5,8,8,-1,7,'trinken'],bubbletea:['Bubble Tea','🧋',9,10,16,-1,10,'trinken']};
const likes=[['karotte','eis','lolli'],['fisch','kuchen','keks'],['burger','ei','sushi'],['chili','currywurst','kaese']],hates=[['fisch','chili'],['brokkoli','kiwi'],['karotte','brokkoli'],['eis','brokkoli']];
// Garten: Minuten bis zur Ernte, Saatpreis, Ertrag
const seeds={beere:[4,0,3],karotte:[10,3,3],brokkoli:[25,4,4],chili:[40,4,4],melone:[90,8,3],kiwi:[180,8,5]};
// Tränke: zwei Zutaten (0 Glutrot, 1 Sonnengelb, 2 Meerblau, 3 Giftgrün, 4 Bonbonrosa) ergeben eine Wirkung
const brews={'0-0':['riese','Riesentrank','🦖'],'0-1':['disco','Discotrank','🪩'],'0-2':['kopf','Dickkopftrank','🎈'],'0-3':['pups','Pupskanone','💨'],'0-4':['herz','Liebestrank','💘'],'1-1':['blitz','Turbotrank','⚡'],'1-2':['regenbogen','Regenbogentrank','🌈'],'1-3':['klein','Schrumpftrank','🐜'],'1-4':['helium','Heliumtrank','🎙️'],'2-2':['schweben','Schwebetrank','🛸'],'2-3':['tief','Brummbärtrank','🐻'],'2-4':['galaxie','Galaxietrank','🌌'],'3-3':['kugel','Kugelbauchtrank','🏀'],'3-4':['klone','Doppelgängertrank','👯'],'4-4':['spiegel','Kopfstandtrank','🙃']};
// Tagesaufgaben: Text, Zähler, Anzahl, Sterne
const tasks=[['Füttere dein Mimori 3-mal','fed',3,20],['Bade dein Mimori gründlich','washed',1,20],['Kitzle dein Mimori 10-mal','tickled',10,20],['Spiele 3 Minispiele','games',3,30],['Gewinne ein Minispiel','won',1,25],['Mach ein Foto','photos',1,20],['Rufe dein Mimori an','calls',1,20],['Ernte etwas im Garten','harvested',1,25],['Braue einen Trank','brewed',1,25],['Bring dein Mimori rechtzeitig aufs Klo','toilet',1,20],['Lass dein Mimori 5 Sätze nachplappern','echoed',5,25],['Tanze mit deinem Mimori','danced',2,20],['Besuche 6 Räume','visited',6,20],['Koste 3 verschiedene Speisen','tasted',3,25],['Kuschle 5-mal','petted',5,20],['Schieße 5 Tore im Garten','goals',5,25],['Geh mit deinem Mimori spazieren','walks',1,25],['Finde 3 Dinge beim Spazieren','found',3,25],['Erfülle deinem Mimori einen Wunsch','granted',1,20],['Übe 5-mal einen Trick','trained',5,20],['Mach 3-mal Quatsch aus der Quatschkiste','pranks',3,20]];
// Sticker: Zeichen, Name, Beschreibung, Zähler, Schwelle
const stickers=[['🐣','Geschlüpft','Dein Mimori ist da','hatched',1],['🍽️','Vielfraß','50-mal gefüttert','fed',50],['👨‍🍳','Feinschmecker','15 verschiedene Speisen gekostet','foods',15],['🌶️','Feuerzunge','10-mal Scharfes gegessen','spicy',10],['🛁','Saubertier','20-mal gebadet','washed',20],['🚽','Klokönig','25-mal rechtzeitig aufs Klo','toilet',25],['💨','Pupskanone','30 Pupse gezählt','farts',30],['😂','Kitzelmonster','100-mal gekitzelt','tickled',100],['💞','Kuschelprofi','100-mal gekuschelt','petted',100],['😵','Schwindelig','10-mal umgekippt','fainted',10],['🎙️','Plappermaul','50 Sätze nachgeplappert','echoed',50],['📞','Dauerquassler','25 Anrufe','calls',25],['📸','Paparazzi','20 Fotos','photos',20],['🎮','Zocker','50 Minispiele gespielt','games',50],['🏆','Seriensieger','40 Minispiele gewonnen','won',40],['🎖️','Alleskönner','Alle zwölf Minispiele gewonnen','allwon',12],['🥕','Grüner Daumen','30-mal geerntet','harvested',30],['🧪','Alchemist','Alle 15 Tränke entdeckt','brews',15],['🕺','Tanzbein','40-mal getanzt','danced',40],['🏠','Hausbesitzer','Alle zwölf Räume freigeschaltet','rooms',12],['🪑','Innenarchitekt','12 Möbel aufgestellt','decor',12],['👗','Modezar','12 Accessoires gesammelt','wardrobe',12],['🎨','Farbenfroh','6 Fellfarben gesammelt','colors',6],['👪','Großfamilie','Vier Mimoris im Haushalt','family',4],['💍','Ja, ich will','Hochzeit gefeiert','weddings',1],['📅','Treue Pfote','7 Tage in Folge da gewesen','bestStreak',7],['🗓️','Unzertrennlich','30 Tage in Folge da gewesen','bestStreak',30],['⭐','Sternensammler','1000 Sterne verdient','earned',1000],['💊','Doktor Pfote','10-mal geheilt','healed',10],['🧹','Putzteufel','25-mal aufgewischt','cleaned',25],['⚽','Torjäger','50 Tore im Garten','goals',50],['📻','Radiohörer','Alle 13 Sender gehört','stations',13],['🌠','Wunscherfüller','10 Sternschnuppen gefangen','wishes',10],['❄️','Schneeballschlacht','30 Schneebälle geworfen','snow',30],['🎵','Livestar','Erste TikTok-LIVE-Show','live',1],['🌟','Sternenwesen','Letzte Entwicklungsstufe erreicht','stage',3],['🦮','Frischluftfan','10-mal spazieren gewesen','walks',10],['👟','Kilometerfresser','3000 Meter zusammen gelaufen','metres',3000],['🧺','Schatzsucher','Alle 16 Fundstücke gefunden','finds',16],['🐾','Beliebte Pfote','8 Mimoris unterwegs kennengelernt','pals',8],['🎓','Zirkusreif','Ein Mimori kann alle 8 Tricks','tricks',8],['🧠','Kennt dich auswendig','Dein Mimori weiß alles über dich','facts',12],['💭','Gedankenleser','25 Wünsche erfüllt','granted',25],['🤪','Quatschkopf','60-mal Quatsch gemacht','pranks',60],['🎂','Volltreffer','5-mal die Rache deines Mimoris abbekommen','splat',5],['🫧','Plappi-Kumpel','30 Plappis durchgekitzelt','plappis',30]];
const slots={head:[2,3,5,6,8,9,10,11,13,17,19,20,21,22,23,25,26,27],face:[4,15,24],neck:[1,7,16,18,28,30],back:[12,29,31],hand:[14]};
const slotOf=n=>Object.keys(slots).find(k=>slots[k].includes(n))||null;
const games=['catch','memory','rhythm','runner','bubbles','jumper','match','echo','cups','stack','mole','kick'];
const bound=(x,lo=0,hi=100)=>Math.max(lo,Math.min(hi,Number.isFinite(x)?x:lo));
const HOUR=3600000;
// An unannounced accident happens at reproducible, irregular intervals even while offline.
// Stable time-based scheduling avoids duplicate incidents after a cloud restore.
function accidentInterval(seed,index){const n=(Math.sin(seed/1231+index*71.13)*43758.5453)%1;
 return (1.5+Math.abs(n)*2.2)*HOUR;
}
function fresh(now=Date.now()){
 return {version:VERSION,name:'Mimori',born:now,updated:now,hunger:82,joy:82,energy:82,clean:88,health:92,xp:0,care:0,color:0,species:0,appearance:2,coins:0,records:{},lastDaily:'',accessory:0,theme:0,owns:{accessory:[0],theme:[0],color:[0,1,2,3],pattern:[0],eyes:[0]},lastAction:'Willkommen zu Hause!',hatched:false,pattern:0,eyes:0,outfit:{},food:{apfel:2,keks:2,karotte:1},stats:{},tasted:[],brews:[],heard:[],wonGames:[],stickers:[],garden:[null,null,null],mind:Mind.fresh(),missions:null,streak:0,lastWheel:'',lv:1,toiletNeed:12,mess:0,messSince:0,accidents:0,
 nextAccident:now+accidentInterval(now,0),sick:false,sleeping:false,lightsOff:false,
 inventory:{berry:7,soap:5}};
}
function evolve(p){
const age=Math.max(0,(p.updated-p.born)/DAY);
return p.xp>=390&&age>=2?3:p.xp>=145&&age>=.5?2:p.xp>=35?1:0;
}
function advance(raw,now=Date.now()){
 const p={...raw},end=Math.max(Number(p.updated)||0,Number(now)||0);
 const start=Math.max(0,Number(p.updated)||end),hours=Math.min(14*24,Math.max(0,(end-start)/HOUR));
 if(hours===0)return p;
 const until=start+hours*HOUR;
 // Wer im Dunkeln schläft, verbraucht weniger und macht nichts auf den Boden.
 const night=p.sleeping&&p.lightsOff,rest=night?.45:1;
 p.hunger=bound(p.hunger-hours*8*rest);p.joy=bound(p.joy-hours*4.5*rest);
 // The animal only regenerates meaningfully when both sleeping and in darkness.
 p.energy=bound(p.energy+hours*(p.sleeping?(p.lightsOff?27:1):-5.5));
 p.clean=bound(p.clean-hours*(5+Math.min(3,p.mess||0)*3.8));
 p.toiletNeed=bound((p.toiletNeed||0)+hours*(night?9:24));
 let next=Number(p.nextAccident)||start+accidentInterval(p.born||start,p.accidents||0),events=0;
 if(night)next=Math.max(next,until+HOUR/2);
 while(next<=until&&events<15){
  p.mess=Math.min(4,(p.mess||0)+1);
  if(!p.messSince)p.messSince=next;
  p.accidents=(p.accidents||0)+1;
  p.toiletNeed=0;
  p.clean=bound(p.clean-9);
  p.joy=bound(p.joy-4);
  next+=accidentInterval(p.born||start,p.accidents);
  events++;
 }
 p.nextAccident=next;
 const dirtyHours=p.mess?Math.max(0,(until-Math.max(start,p.messSince||start))/HOUR):0;
 const distressed=[p.hunger,p.joy,p.energy,p.clean].filter(v=>v<20).length;
 const hygienePenalty=p.mess?Math.min(3,p.mess)*1.8*dirtyHours:0;
 // From six days of age, older pets become gradually more fragile.
 // Medical care restores health and remains available without payment or game over.
 const ageingHours=Math.max(0,(until-Math.max(start,(p.born||start)+6*DAY))/HOUR);
 p.health=bound(p.health+hours*(distressed?-1.4*distressed:.3)-hygienePenalty-ageingHours*.65,10,100);
 p.sick=Boolean(p.sick||p.health<42||(p.mess>0&&dirtyHours>=8));
 if(p.sick)p.joy=bound(p.joy-hours*1.7);
 p.updated=end;
 return p;
}
function load(raw,now=Date.now()){
if(!raw||raw.version!==VERSION||typeof raw!=='object')return fresh(now);
const p=fresh(now);
p.name=String(raw.name||'Mimori').replace(/[<>]/g,'').trim().slice(0,18)||'Mimori';
p.born=bound(Number(raw.born),0,now)||now;
p.updated=bound(Number(raw.updated),0,now)||now;
for(const k of ['hunger','joy','energy','clean','health'])p[k]=bound(Number(raw[k]),0,100);
p.xp=bound(Number(raw.xp),0,100000);p.care=bound(Number(raw.care),0,100000);
p.color=Math.floor(bound(Number(raw.color),0,prices.color.length-1));
p.species=Math.floor(bound(Number(raw.species??0),0,3));
p.appearance=Math.floor(bound(Number(raw.appearance??2),0,2));
p.toiletNeed=bound(Number(raw.toiletNeed??12));
p.mess=Math.floor(bound(Number(raw.mess??0),0,4));
p.accidents=Math.floor(bound(Number(raw.accidents??0),0,100000));
p.messSince=p.mess?bound(Number(raw.messSince??p.updated),0,now):0;
p.nextAccident=bound(Number(raw.nextAccident??(p.updated+accidentInterval(p.born,p.accidents))),0,now+7*DAY);
p.sick=raw.sick===true;
p.sleeping=raw.sleeping===true;
p.lightsOff=raw.lightsOff===true;
p.coins=Math.floor(bound(Number(raw.coins??0),0,1000000));
p.records={};for(const id of games)p.records[id]=Math.floor(bound(Number(raw.records?.[id]??0),0,1000000));
p.lastDaily=typeof raw.lastDaily==='string'?raw.lastDaily.slice(0,12):'';
p.accessory=Math.floor(bound(Number(raw.accessory??0),0,prices.accessory.length-1));
p.pattern=Math.floor(bound(Number(raw.pattern??0),0,prices.pattern.length-1));p.eyes=Math.floor(bound(Number(raw.eyes??0),0,prices.eyes.length-1));
p.theme=Math.floor(bound(Number(raw.theme??0),0,2));
p.owns={accessory:[0],theme:[0],color:[0,1,2,3],pattern:[0],eyes:[0]};
for(const kind of Object.keys(p.owns))for(const value of Array.isArray(raw.owns?.[kind])?raw.owns[kind]:[]){
 const id=Math.floor(Number(value));
 if(Number.isFinite(id)&&id>=0&&id<prices[kind].length&&!p.owns[kind].includes(id))p.owns[kind].push(id);
}
for(const kind of ['accessory','theme','color','pattern','eyes'])if(!p.owns[kind].includes(p[kind]))p[kind]=0;
// Neuer Kleiderschrank: ein Teil je Platz. Alte Spielstände bringen ihr einzelnes Accessoire mit.
p.outfit={};if(raw.outfit&&typeof raw.outfit==='object'){for(const k in slots){const n=Number(raw.outfit[k]);if(slots[k].includes(n)&&p.owns.accessory.includes(n))p.outfit[k]=n}}
else if(p.accessory)p.outfit[slotOf(p.accessory)]=p.accessory;
p.hatched=raw.hatched===undefined?true:raw.hatched===true;
p.food={};for(const k in foods)if(k!=='beere'){const n=Math.floor(bound(Number(raw.food?.[k]??(raw.food?0:p.food[k]??0)),0,999));if(n)p.food[k]=n}
if(!raw.food)p.food={apfel:2,keks:2,karotte:1};
p.stats={};for(const [k,v] of Object.entries(raw.stats&&typeof raw.stats==='object'?raw.stats:{}).slice(0,60))if(/^[a-zA-Z]{2,14}$/.test(k))p.stats[k]=Math.floor(bound(Number(v),0,1e9));
const list=(v,ok,max)=>Array.from(new Set((Array.isArray(v)?v:[]).filter(ok))).slice(0,max);
p.tasted=list(raw.tasted,x=>Object.hasOwn(foods,x),99);p.brews=list(raw.brews,x=>Object.hasOwn(brews,x),99);p.heard=list(raw.heard,x=>typeof x==='string'&&/^[a-z0-9-]{2,30}$/.test(x),30);
p.wonGames=list(raw.wonGames,x=>games.includes(x),30);p.stickers=list(raw.stickers,x=>Number.isInteger(x)&&x>=0&&x<stickers.length,99);
p.garden=[0,1,2].map(i=>{const g=raw.garden?.[i];return g&&Object.hasOwn(seeds,g.c)?{c:g.c,t:bound(Number(g.t),0,now),w:g.w===true}:null});
p.missions=raw.missions&&typeof raw.missions.day==='string'&&Array.isArray(raw.missions.list)?{day:raw.missions.day.slice(0,12),list:raw.missions.list.slice(0,3).filter(m=>m&&tasks[m.id]).map(m=>({id:m.id,base:Math.floor(bound(Number(m.base),0,1e9)),got:m.got===true}))}:null;
p.streak=Math.floor(bound(Number(raw.streak??0),0,9999));p.lastWheel=typeof raw.lastWheel==='string'?raw.lastWheel.slice(0,12):'';
p.lv=raw.lv===undefined?level(p):Math.floor(bound(Number(raw.lv),1,999));
p.mind=Mind.load(raw.mind,now);
p.lastAction=String(raw.lastAction||p.lastAction).slice(0,100);
p.inventory={berry:Math.floor(bound(Number(raw.inventory?.berry),0,999)),soap:Math.floor(bound(Number(raw.inventory?.soap),0,999))};
return advance(p,now);
}
function act(raw,kind,now=Date.now()){
const p=advance(raw,now),old=evolve(p);let reward=0,message='';
const boost=(k,d)=>p[k]=bound(p[k]+d);
switch(kind){
case 'toilet':
 if(p.toiletNeed<30){return {ok:false,pet:p,reason:'Mimori muss gerade nicht aufs Klo.'}}
 p.toiletNeed=0;p.nextAccident=now+accidentInterval(p.born,p.accidents);
 boost('joy',4);reward=4;message='Geschafft! Rechtzeitig auf die Toilette! 🚽';break;
case 'cleanup':
 if(p.mess<1)return {ok:false,pet:p,reason:'Der Boden ist bereits sauber!'};
 p.mess=0;p.messSince=0;boost('clean',30);boost('joy',4);reward=8;message='Alles blitzblank! Danke fürs Saubermachen! 🧹';break;
case 'medicine':
 if(!p.sick&&p.health>=70)return {ok:false,pet:p,reason:'Mimori ist gesund und braucht keine Medizin.'};
 p.sick=false;boost('health',48);boost('joy',6);reward=5;
 message=p.mess>0?'Medizin hilft – aber räume bitte auch den Dreck weg!':'Puh! Die Medizin tut mir gut! 💊';break;
case 'light':
 p.lightsOff=!p.lightsOff;
 reward=0;message=p.lightsOff?'Licht aus – gute Nacht! 🌙':'Licht an – guten Morgen! ☀️';break;
case 'feed':
 if(p.inventory.berry<1)return {ok:false,pet:p,reason:'Keine Beeren mehr! Gewinne beim Spielen neue.'};p.stats={...p.stats,fed:(p.stats?.fed||0)+1};if(!(p.tasted||[]).includes('beere'))p.tasted=[...(p.tasted||[]),'beere'];
 p.inventory={...p.inventory,berry:p.inventory.berry-1};boost('hunger',30);boost('joy',5);boost('clean',-5);reward=8;message='Mmmh! Das schmeckt!';break;
case 'play':
 if(p.energy<9)return {ok:false,pet:p,reason:'Zu müde zum Spielen!'};
 boost('joy',25);boost('energy',-15);boost('hunger',-7);reward=10;message='Juhu! Noch eine Runde!';break;
case 'wash':
 if(p.inventory.soap<1)return {ok:false,pet:p,reason:'Keine Seife! Spiele, um neue zu bekommen.'};
 p.inventory={...p.inventory,soap:p.inventory.soap-1};boost('clean',38);boost('joy',4);reward=7;message='Frisch gebadet!';break;
case 'sleep':
 p.sleeping=!p.sleeping;
 if(p.sleeping){boost('energy',2);reward=3;
  message=p.lightsOff?'Mimori schläft jetzt. Gute Nacht! 💤':'Mimori möchte schlafen – mach bitte das Licht aus! 💡'}
 else{reward=1;message='Mimori ist wieder wach! ☀️'}
 break;
case 'cuddle':
 boost('joy',14);boost('health',3);reward=4;message='Ich hab dich lieb!';break;
case 'minigame':
 boost('joy',13);boost('energy',-10);boost('hunger',-4);
 p.inventory={berry:Math.min(999,p.inventory.berry+2),soap:Math.min(999,p.inventory.soap+1)};
 reward=18;message='Spiel gewonnen – neue Vorräte!';break;
default:return {ok:false,pet:p,reason:'Unbekannte Aktion'};
}
p.xp+=reward;p.care++;p.lastAction=message;return {ok:true,pet:p,reward,evolved:evolve(p)>old};
}
const prices={accessory:[0,60,110,180,90,95,120,145,170,190,210,230,255,280,315,350,380,410,445,480,130,160,420,260,150,120,300,330,70,360,240,200],theme:[0,80,140],color:[0,0,0,0,40,60,80,100,120,140,160,200],pattern:[0,90,90,130,220,320],eyes:[0,30,30,30,60,90]};
function rewardMini(raw,id,score,won,now=Date.now()){
 if(!games.includes(id))return {ok:false,pet:raw};
 const p=advance(raw,now),old=evolve(p);
 const points=Math.floor(bound(Number(score),0,5000)),win=won===true;
 const coinReward=Math.min(65,Math.floor(points/25)+(win?14:0));
 const xpReward=Math.min(35,Math.floor(points/40)+(win?12:0));
 p.coins=Math.floor(bound(p.coins+coinReward,0,1000000));
 p.stats={...p.stats,games:(p.stats?.games||0)+1,won:(p.stats?.won||0)+(win?1:0),earned:(p.stats?.earned||0)+coinReward};
 if(win&&!(p.wonGames||[]).includes(id))p.wonGames=[...(p.wonGames||[]),id];
 p.xp=bound(p.xp+xpReward,0,100000);
 p.joy=bound(p.joy+(win?15:5),0,100);
 p.energy=bound(p.energy-6,0,100);
 p.records={...p.records,[id]:Math.max(p.records?.[id]||0,points)};
 p.lastAction='Minispiel: '+coinReward+' Sterne gesammelt!';
 return {ok:true,pet:p,coins:coinReward,xp:xpReward,record:p.records[id],evolved:evolve(p)>old};
}
const dayOf=now=>new Date(now-new Date(now).getTimezoneOffset()*60000).toISOString().slice(0,10);
function claimDaily(raw,now=Date.now()){
 const p=advance(raw,now),date=dayOf(now);
 if(p.lastDaily===date)return {ok:false,pet:p,reason:'Den Tagesbonus hast du bereits abgeholt.'};
 p.streak=p.lastDaily===dayOf(now-DAY)?(p.streak||0)+1:1;
 const coins=25+5*Math.min(6,p.streak-1);p.lastDaily=date;earn(p,coins);
 p.stats={...p.stats,bestStreak:Math.max(p.stats?.bestStreak||0,p.streak)};
 p.inventory={...p.inventory,berry:Math.min(999,p.inventory.berry+3),soap:Math.min(999,p.inventory.soap+2)};
 p.lastAction='Dein tägliches Geschenk: '+coins+' Sterne, 3 Beeren und 2 Seifen!';
 return {ok:true,pet:p,coins,streak:p.streak};
}
function earn(p,n){p.coins=Math.floor(bound(p.coins+n,0,1000000));p.stats={...p.stats,earned:(p.stats?.earned||0)+n};return p}
// ---------- Stufen, Zähler, Aufgaben, Sticker ----------
const level=p=>1+Math.floor(Math.sqrt(Math.max(0,p.xp||0)/9)),levelXp=l=>9*(l-1)*(l-1);
function levelUp(p){const l=level(p);if(l<=(p.lv||1))return 0;let c=0;for(let i=(p.lv||1)+1;i<=l;i++)c+=Math.min(60,8+i*2);p.lv=l;earn(p,c);return c}
function count(p,key,n=1){p.stats={...p.stats,[key]:Math.min(1e9,(p.stats?.[key]||0)+n)};return p}
function missions(p,now=Date.now()){
 const day=dayOf(now);if(p.missions?.day===day&&p.missions.list.length===3)return p.missions;
 let s=0;for(const c of day+(p.born||''))s=(s*31+c.charCodeAt(0))>>>0;const ids=[];while(ids.length<3){s=(s*1103515245+12345)>>>0;const i=(s>>>8)%tasks.length;if(!ids.includes(i))ids.push(i)}
 return p.missions={day,list:ids.map(id=>({id,base:p.stats?.[tasks[id][1]]||0,got:false}))};
}
const missionDone=(p,m)=>Math.min(tasks[m.id][2],Math.max(0,(p.stats?.[tasks[m.id][1]]||0)-m.base));
function claimMission(p,i){const m=p.missions?.list[i];if(!m||m.got||missionDone(p,m)<tasks[m.id][2])return 0;const list=p.missions.list.map((x,j)=>j===i?{...x,got:true}:x);p.missions={...p.missions,list};const n=tasks[m.id][3];earn(p,n);p.xp+=8;return n}
function stickerValue(p,key,house){
 return key==='hatched'?(p.hatched?1:0):key==='foods'?(p.tasted||[]).length:key==='brews'?(p.brews||[]).length:key==='allwon'?(p.wonGames||[]).length:key==='stations'?(p.heard||[]).length:key==='wardrobe'?p.owns.accessory.length-1:key==='colors'?p.owns.color.length:key==='stage'?evolve(p):key==='finds'?Object.keys(p.mind?.finds||{}).length:key==='pals'?p.mind?.pals.length||0:key==='tricks'?Mind.can(p.mind||Mind.fresh()).length:key==='facts'?Object.keys(p.mind?.you||{}).length:
 key==='rooms'?house?.rooms?.length||0:key==='decor'?Object.values(house?.decor||{}).reduce((a,b)=>a+b.length,0):key==='family'?house?.members?.length||0:key==='weddings'?house?.weddings?.length||0:p.stats?.[key]||0;
}
function newStickers(p,house){const out=[];stickers.forEach((s,i)=>{if(!(p.stickers||[]).includes(i)&&stickerValue(p,s[3],house)>=s[4]){p.stickers=[...(p.stickers||[]),i];earn(p,15);out.push(i)}});return out}
// ---------- Essen, Garten, Labor, Glücksrad ----------
const stock=(p,id)=>id==='beere'?p.inventory.berry:p.food?.[id]||0;
function give(p,id,n=1){if(id==='beere')p.inventory={...p.inventory,berry:Math.min(999,p.inventory.berry+n)};else if(id==='seife')p.inventory={...p.inventory,soap:Math.min(999,p.inventory.soap+n)};else if(foods[id])p.food={...p.food,[id]:Math.min(999,(p.food?.[id]||0)+n)};return p}
function buyFood(raw,id,n=1){const p={...raw},f=foods[id];if(id==='seife'){if(p.coins<5*n)return {ok:false,pet:p,reason:'Dafür fehlen dir noch Sterne.'};p.coins-=5*n;return {ok:true,pet:give(p,id,n)}}if(!f)return {ok:false,pet:p,reason:'Das gibt es nicht.'};const c=(f[2]||3)*n;if(p.coins<c)return {ok:false,pet:p,reason:'Dafür fehlen dir noch Sterne.'};p.coins-=c;return {ok:true,pet:give(p,id,n)}}
const taste=(p,id)=>likes[p.species]?.includes(id)?1:hates[p.species]?.includes(id)?-1:0;
function eat(raw,id,now=Date.now(),free){
 const p=advance(raw,now),f=foods[id];if(!f)return {ok:false,pet:p,reason:'Das kann man nicht essen.'};
 if(!free&&stock(p,id)<1)return {ok:false,pet:p,reason:f[0]+' ist leer.',empty:true};
 if(!free&&p.hunger>=97&&f[7]!=='trinken'&&f[7]!=='scharf')return {ok:false,pet:p,reason:'Pappsatt!',full:true};
 const old=evolve(p),t=taste(p,id);if(!free)give(p,id,-1);
 p.hunger=bound(p.hunger+f[3]);p.joy=bound(p.joy+f[4]+t*10);p.clean=bound(p.clean+f[5]);p.energy=bound(p.energy+f[6]);p.toiletNeed=bound(p.toiletNeed+(f[7]==='trinken'?16:7));if(f[7]==='gesund')p.health=bound(p.health+3);
 p.xp+=8+(t>0?4:0);p.care++;count(p,'fed');if(f[7]==='scharf')count(p,'spicy');const first=!(p.tasted||[]).includes(id);if(first){p.tasted=[...(p.tasted||[]),id];count(p,'tasted')}
 p.lastAction=f[0]+' gegessen';return {ok:true,pet:p,taste:t,kind:f[7],first,evolved:evolve(p)>old};
}
function plant(raw,bed,c,now=Date.now()){const p={...raw},s=seeds[c];if(!s||!(bed>=0&&bed<3)||p.garden[bed])return {ok:false,pet:p,reason:'Hier wächst schon etwas.'};if(p.coins<s[1])return {ok:false,pet:p,reason:'Für die Saat fehlen Sterne.'};p.coins-=s[1];p.garden=p.garden.map((g,i)=>i===bed?{c,t:now,w:false}:g);return {ok:true,pet:p}}
function growth(g,now=Date.now()){return g?bound((now-g.t)/60000/seeds[g.c][0]*(g.w?1.5:1),0,1):0}
function water(raw,bed,now=Date.now()){const p={...raw},g=p.garden[bed];if(!g||g.w||growth(g,now)>=1)return {ok:false,pet:p,reason:'Schon gegossen.'};const k=growth(g,now);p.garden=p.garden.map((x,i)=>i===bed?{...x,w:true,t:now-k*seeds[g.c][0]*60000/1.5}:x);return {ok:true,pet:p}}
function harvest(raw,bed,now=Date.now()){const p={...raw},g=p.garden[bed];if(!g||growth(g,now)<1)return {ok:false,pet:p,reason:'Noch nicht reif.'};give(p,g.c,seeds[g.c][2]);p.garden=p.garden.map((x,i)=>i===bed?null:x);count(p,'harvested');p.xp+=6;return {ok:true,pet:p,crop:g.c,n:seeds[g.c][2]}}
function brew(raw,a,b){const p={...raw},key=[a,b].sort((x,y)=>x-y).join('-'),r=brews[key];if(!r)return {ok:false,pet:p};const first=!(p.brews||[]).includes(key);if(first){p.brews=[...(p.brews||[]),key];earn(p,10);p.xp+=6}count(p,'brewed');return {ok:true,pet:p,key,effect:r[0],name:r[1],icon:r[2],first}}
const wheel=[['25 Sterne','⭐',{coins:25}],['3 Pizzen','🍕',{food:['pizza',3]}],['60 Sterne','🌟',{coins:60}],['5 Seifen','🧼',{food:['seife',5]}],['10 Beeren','🍓',{food:['beere',10]}],['150 Sterne','💰',{coins:150}],['3 Bubble Tea','🧋',{food:['bubbletea',3]}],['Konfetti','🎉',{coins:10}]];
function spinWheel(raw,now=Date.now(),r=Math.random()){const p={...raw},day=dayOf(now);if(p.lastWheel===day)return {ok:false,pet:p,reason:'Morgen dreht sich das Rad wieder.'};const w=[22,14,14,14,14,4,14,4];let x=r*100,i=0;while(x>=w[i]&&i<7){x-=w[i];i++}p.lastWheel=day;const g=wheel[i][2];if(g.coins)earn(p,g.coins);if(g.food)give(p,...g.food);return {ok:true,pet:p,index:i}}
function wear(raw,n){const p={...raw},k=slotOf(n);if(!k||!p.owns.accessory.includes(n))return p;p.outfit={...p.outfit};if(p.outfit[k]===n)delete p.outfit[k];else p.outfit[k]=n;p.accessory=Object.values(p.outfit)[0]||0;return p}
function shop(raw,kind,id){
 const p={...raw};
 if(!Object.hasOwn(prices,kind))return {ok:false,pet:p,reason:'Unbekannter Artikel'};
 const n=Math.floor(Number(id)),cost=prices[kind][n];
 if(!Number.isFinite(n)||cost===undefined)return {ok:false,pet:p,reason:'Artikel nicht vorhanden'};
 const owns={};for(const k in prices)owns[k]=[...(p.owns?.[k]||[0])];
 const owned=owns[kind].includes(n);
 if(!owned&&p.coins<cost)return {ok:false,pet:p,reason:'Dafür fehlen dir noch Sterne.'};
 if(!owned){p.coins-=cost;owns[kind].push(n)}
 p.owns=owns;p[kind]=n;
 if(kind==='accessory'){if(n)p.outfit={...p.outfit,[slotOf(n)]:n};else p.outfit={}}
 return {ok:true,pet:p,purchased:!owned};
}
function mood(p){
const min=Math.min(p.hunger,p.joy,p.clean,p.energy);
return p.sick?'Krank – Medizin benötigt':p.mess>0?'Boden verschmutzt':p.sleeping?(p.lightsOff?'Schläft friedlich':'Licht aus!'):p.toiletNeed>=70?'Muss aufs Klo':p.health<25||min<25?'Braucht dich':p.energy<35?'Schläfrig':p.joy>75&&min>55?'Überglücklich':'Zufrieden';
}
function needs(p,threshold=35){
 const basic=['hunger','joy','energy','clean'].filter(k=>p[k]<=threshold);
 if(p.mess>0)basic.unshift('mess');if(p.sick)basic.unshift('sick');
 if(p.toiletNeed>=75)basic.unshift('toilet');
 if(p.sleeping&&!p.lightsOff)basic.unshift('light');
 return basic;
}
function changeAppearance(p,id){const next=Math.floor(Number(id));if(!Number.isInteger(next)||next<0||next>2)return p;return {...p,appearance:next}}
function changeSpecies(p,id){const next=Math.floor(Number(id));if(!Number.isInteger(next)||next<0||next>=species.length)return p;return {...p,species:next}}
function rename(p,name){const safe=String(name||'').replace(/[<>]/g,'').trim().slice(0,18);return {...p,name:safe||p.name}}
return {Mind,VERSION,DAY,stages,species,fresh,load,advance,act,evolve,mood,needs,rename,changeSpecies,changeAppearance,rewardMini,claimDaily,shop,prices,foods,likes,hates,seeds,brews,tasks,stickers,slots,slotOf,games,wheel,dayOf,earn,level,levelXp,levelUp,count,missions,missionDone,claimMission,stickerValue,newStickers,stock,give,buyFood,taste,eat,plant,growth,water,harvest,brew,spinWheel,wear};
});