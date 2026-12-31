/* Plapperpfoten – Gedächtnis: was ein Mimori über seinen Menschen weiß, was es erlebt hat und wie es dadurch wird. Jedes Mimori hat sein eigenes. */
(function(root,make){const api=make();if(typeof module!=='undefined'&&module.exports)module.exports=api;root.MimoriMind=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const HOUR=3600000,DAY=24*HOUR;
// Fragen an den Menschen: Zeichen, Überschrift, Frage, Erinnerung, Antworten [Zeichen, Wort]. Die Stimmen heißen q_, r_ und o_ (tools/mimori-studio/voices2.py).
const questions={
 farbe:['🎨','Lieblingsfarbe','Was ist deine Lieblingsfarbe?','Deine Lieblingsfarbe ist',{rot:['🔴','Rot'],blau:['🔵','Blau'],gruen:['🟢','Grün'],gelb:['🟡','Gelb'],lila:['🟣','Lila'],rosa:['🌸','Rosa'],schwarz:['⚫','Schwarz'],bunt:['🌈','Regenbogenbunt']}],
 essen:['🍽️','Lieblingsessen','Was isst du am liebsten?','Du isst am liebsten',{pizza:['🍕','Pizza'],nudeln:['🍝','Nudeln'],burger:['🍔','Burger'],sushi:['🍣','Sushi'],doener:['🥙','Döner'],kuchen:['🍰','Kuchen'],salat:['🥗','Salat'],eis:['🍨','Eiscreme']}],
 tier:['🐾','Lieblingstier','Welches Tier magst du am liebsten? Außer mir!','Dein Lieblingstier ist',{hund:['🐶','der Hund'],katze:['🐱','die Katze'],pferd:['🐴','das Pferd'],hase:['🐰','der Hase'],vogel:['🐦','der Vogel'],fisch:['🐠','der Fisch'],fuchs:['🦊','der Fuchs'],drache:['🐲','der Drache']}],
 hobby:['🎯','Das machst du gern','Was machst du gern, wenn ich schlafe?','Weißt du noch? Du magst',{zocken:['🎮','Zocken'],sport:['⚽','Sport'],musizieren:['🎸','Musik machen'],malen:['🖍️','Malen'],lesen:['📚','Lesen'],kochen:['🍳','Kochen'],draussen:['🌳','Draußen sein'],schlafen:['😴','Schlafen']}],
 musik:['🎧','Deine Musik','Welche Musik hörst du gern?','Machen wir Musik an? Du magst',{pop:['🎤','Pop'],rap:['🧢','Rap'],rock:['🤘','Rock'],techno:['🎛️','Techno'],schlager:['💃','Schlager'],klassik:['🎻','Klassik']}],
 zeit:['🍂','Liebste Jahreszeit','Welche Jahreszeit magst du?','Deine liebste Jahreszeit ist',{fruehling:['🌷','der Frühling'],sommer:['☀️','der Sommer'],herbst:['🍁','der Herbst'],winter:['⛄','der Winter']}],
 wach:['⏰','Früh oder spät','Bist du lieber morgens wach oder abends?','Ich weiß es genau. Du bist',{vogel:['🐓','ein früher Vogel'],eule:['🦉','eine Nachteule']}],
 angst:['🫣','Davor hast du Angst','Wovor hast du Angst? Ich verrate es keinem.','Keine Sorge, ich beschütze dich vor',{spinnen:['🕷️','Spinnen'],dunkel:['🌑','der Dunkelheit'],hoehe:['🗼','der Höhe'],gewitter:['⛈️','Gewitter'],zahnarzt:['🦷','dem Zahnarzt'],mathe:['🧮','Mathe']}],
 reise:['🧳','Traumreise','Wohin reisen wir zusammen?','Irgendwann fahren wir zusammen',{meer:['🏖️','ans Meer'],berge:['🏔️','in die Berge'],stadt:['🌆','in eine große Stadt'],mond:['🌙','zum Mond']}],
 kraft:['🦸','Superkraft','Welche Superkraft hättest du gern?','Mit deiner Superkraft könntest du',{fliegen:['🕊️','fliegen'],unsichtbar:['👻','unsichtbar werden'],zeitreise:['⌛','durch die Zeit reisen'],tiere:['🗣️','mit Tieren sprechen']}]
};
// Wesenszüge entstehen allein durch den Umgang: Zeichen, Name, Beschreibung, wie viel dafür nötig ist
const traits={cuddle:['💗','Verschmust','Braucht viel Nähe und schnurrt ständig',30],play:['🤸','Verspielt','Hüpft, tanzt und will immer noch eine Runde',45],feed:['🍔','Verfressen','Denkt morgens, mittags und nachts an Essen',40],wash:['🫧','Reinlich','Duftet und schüttelt jeden Krümel ab',12],walk:['🧭','Abenteuerlustig','Kennt jeden Weg und will raus',10],talk:['🗨️','Plapperig','Redet gern und merkt sich jedes Wort',25],trick:['🎓','Schlau','Lernt schnell und zeigt gern, was es kann',35]};
const from={petted:['cuddle',1],tickled:['play',.35],games:['play',1.5],danced:['play',1],fed:['feed',1],washed:['wash',1],echoed:['talk',1],calls:['talk',1.5],told:['talk',1.5],walks:['walk',1.5],found:['walk',.3],trained:['trick',1],pranks:['play',.5],plappis:['play',.3]};
// Tricks: Zeichen, Kommando, Bewegung, Dauer
const tricks={sitz:['🪑','Sitz!','sit',1.8],pfote:['🐾','Pfote geben','wave',1.6],dreh:['🌀','Dreh dich','spin',1.3],hopp:['🦘','Hopp!','jump',1.2],kuss:['😘','Küsschen','love',1.6],tot:['😵','Toter Mimori','faint',2.6],tanz:['🪩','Discotanz','dance2',2.8],flug:['🛫','Abheben','fly',2.6]};
// Wünsche: Zähler, der sich ändern muss, Zeichen, Text, passendes Wesen
const wishes={petted:['🤗','Kuscheln','cuddle'],danced:['🕺','Tanzen','play'],games:['🎮','Ein Minispiel spielen','play'],tickled:['🪶','Gekitzelt werden','play'],fed:['🍽️','Etwas Leckeres','feed'],washed:['🛁','Ein Schaumbad','wash'],walks:['🦮','Spazieren gehen','walk'],trained:['🎓','Einen Trick üben','trick'],photos:['📸','Ein Foto','talk']};
// Fundstücke: Name, Geschichte, Weg, selten
const finds=[['Kastanie','Glänzt wie frisch poliert.','park'],['Glücksklee','Vier Blätter! Heute klappt alles.','park',1],['Blaue Feder','Ein Vogel hat sie verloren. Oder verschenkt.','park'],['Ahornblatt','Der Herbst hat es unterschrieben.','wald'],['Tannenzapfen','Riecht nach Wald und klebt am Fell.','wald'],['Goldpilz','Leuchtet im Dunkeln. Nicht essen!','wald',1],['Eichel','Das Eichhörnchen sucht sie bestimmt.','wald'],['Schneckenhaus','Zu vermieten. Kleine Einliegerwohnung.','park'],['Rosa Muschel','Darin rauscht das Meer. Oder dein Ohr.','strand'],['Seestern','Winkt mit fünf Armen gleichzeitig.','strand'],['Flaschenpost','Darin steht: Hallo! Wer ist da?','strand',1],['Perle','Die Auster hat lange daran gearbeitet.','strand',1],['Rosa Knopf','Irgendwo rutscht jetzt eine Hose.','dorf'],['Alter Schlüssel','Welche Tür er wohl öffnet?','dorf'],['Glasmurmel','Eine ganze Welt in einer Kugel.','dorf'],['Glücksmünze','Mit Pfote drauf. Bringt dreifach Glück.','dorf',1]];
const pals=['Pünktchen','Krümel','Socke','Mogli','Brezel','Lotte','Keks','Flummi','Nudel','Bommel','Herr Schnute','Wuschel','Pixel','Oskar','Mimi','Karlchen'];
const clean=(v,n)=>String(v??'').replace(/[<>\u0000-\u001f]/g,'').replace(/\s+/g,' ').trim().slice(0,n),num=(v,lo,hi,d=0)=>{v=Number(v);return Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):d};
const dayOf=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function fresh(){return {you:{},acts:{},parts:[0,0,0,0],seen:0,days:0,day:'',log:[],tricks:{},words:[],pals:[],walk:{n:0,m:0,steps:0},finds:{},wish:null,seq:1}}
const okDay=v=>{const m=/^(\d\d)-(\d\d)$/.exec(v||'');return !!m&&+m[1]>=1&&+m[1]<=12&&+m[2]>=1&&+m[2]<=[31,29,31,30,31,30,31,31,30,31,30,31][+m[1]-1]};
function load(raw,now=Date.now()){
 const m=fresh();if(!raw||typeof raw!=='object')return m;const y=raw.you||{};
 for(const k in questions)if(typeof y[k]==='string'&&Object.hasOwn(questions[k][4],y[k]))m.you[k]=y[k];
 if(clean(y.name,18))m.you.name=clean(y.name,18);if(okDay(y.bday))m.you.bday=y.bday;
 for(const k in traits)if(raw.acts?.[k])m.acts[k]=Math.round(num(raw.acts[k],0,1e6)*100)/100;
 m.parts=[0,1,2,3].map(i=>Math.floor(num(raw.parts?.[i],0,1e6)));m.seen=num(raw.seen,0,now);m.days=Math.floor(num(raw.days,0,1e5));m.day=/^\d{4}-\d\d-\d\d$/.test(raw.day)?raw.day:'';
 m.log=(Array.isArray(raw.log)?raw.log:[]).filter(e=>e&&typeof e==='object'&&clean(e.x,140)).slice(-60).map(e=>({t:num(e.t,0,now),e:clean(e.e,8)||'✨',x:clean(e.x,140)}));
 for(const k in tricks)if(raw.tricks?.[k])m.tricks[k]=Math.round(num(raw.tricks[k],0,100));
 m.words=(Array.isArray(raw.words)?raw.words:[]).filter(w=>w&&clean(w.w,40)).slice(0,12).map(w=>({id:Math.floor(num(w.id,1,1e9,1)),w:clean(w.w,40),a:w.a===true}));
 m.pals=(Array.isArray(raw.pals)?raw.pals:[]).filter(p=>p&&clean(p.n,18)).slice(0,16).map(p=>({n:clean(p.n,18),s:Math.floor(num(p.s,0,3)),c:Math.floor(num(p.c,0,11)),m:Math.floor(num(p.m,1,1e5,1)),r:typeof p.r==='string'&&['park','wald','strand','dorf'].includes(p.r)?p.r:'park'}));
 m.walk={n:Math.floor(num(raw.walk?.n,0,1e6)),m:Math.floor(num(raw.walk?.m,0,1e8)),steps:Math.floor(num(raw.walk?.steps,0,1e9))};
 finds.forEach((f,i)=>{const n=Math.floor(num(raw.finds?.[i],0,9999));if(n)m.finds[i]=n});
 const w=raw.wish;if(w&&Object.hasOwn(wishes,w.k)&&num(w.t,0,now+1)>now-3*HOUR)m.wish={k:w.k,base:num(w.base,0,1e9),t:num(w.t,0,now)};
 m.seq=Math.max(Math.floor(num(raw.seq,1,1e9,1)),1+m.words.reduce((a,b)=>Math.max(a,b.id),0));return m;
}
const note=(m,e,x,now=Date.now())=>{m.log=[...m.log,{t:now,e,x:clean(x,140)}].slice(-60);return m};
// Tageszeit in vier Teilen: morgens, mittags, abends, nachts
const part=now=>{const h=new Date(now).getHours();return h>=5&&h<11?0:h>=11&&h<17?1:h>=17&&h<22?2:3};
// Besuch vermerken; liefert, was für die Begrüßung wichtig ist
function visit(m,now=Date.now()){
 const away=m.seen?now-m.seen:0,first=!m.seen,d=dayOf(now),newDay=d!==m.day,usual=habit(m),p=part(now);
 if(first||away>20*60000)m.parts[p]++;if(newDay){m.day=d;m.days++}m.seen=now;
 return {away,first,newDay,part:p,usual,birthday:!!m.you.bday&&d.slice(5)===m.you.bday,kind:first?'neu':m.you.bday&&d.slice(5)===m.you.bday?'bday':away>2.5*DAY?'lang':away>60000&&away<30*60000?'wieder':p===3?'spaet':new Date(now).getHours()<7?'frueh':usual===2&&p===2?'abend':''};
}
const habit=m=>{const s=m.parts.reduce((a,b)=>a+b,0);if(s<5)return -1;const i=m.parts.indexOf(Math.max(...m.parts));return m.parts[i]/s>.45?i:-1};
function learn(m,k,v,now=Date.now()){
 if(k==='name'){v=clean(v,18);if(!v)return false;if(m.you.name===v)return true;note(m,'💌',m.you.name?'Mein Mensch heißt jetzt '+v+'.':'Mein Mensch heißt '+v+'. Den Namen vergesse ich nie.',now);m.you.name=v;return true}
 if(k==='bday'){if(!okDay(v))return false;m.you.bday=v;return true}
 const q=questions[k];if(!q||!Object.hasOwn(q[4],v))return false;if(m.you[k]!==v)note(m,q[0],'Gelernt: '+q[3].replace(/^(Weißt du noch\? |Machen wir Musik an\? |Ich weiß es genau\. |Keine Sorge, )/,'')+' '+q[4][v][1]+'.',now);m.you[k]=v;return true;
}
const forget=(m,k)=>{if(k){delete m.you[k];return m}const f=fresh();for(const x of ['tricks','walk','finds','pals','acts','days','day','parts','seen'])f[x]=m[x];return f};   // ohne Angabe: alles über den Menschen, die gelernten Worte und das Tagebuch
const all=['name',...Object.keys(questions),'bday'],open=m=>all.filter(k=>!m.you[k]),known=m=>all.filter(k=>m.you[k]);
const recall=(m,k)=>k==='name'?'Mein Mensch heißt '+m.you.name:questions[k]&&m.you[k]?questions[k][3]+' '+questions[k][4][m.you[k]][1]:'';
function act(m,stat,n){const f=from[stat];if(f&&n>0)m.acts[f[0]]=Math.round(((m.acts[f[0]]||0)+Math.min(n,20)*f[1])*100)/100;return m}
const trait=(m,k)=>Math.round(100*(1-Math.exp(-(m.acts[k]||0)/traits[k][3]))),character=m=>Object.keys(traits).map(k=>[k,trait(m,k)]).sort((a,b)=>b[1]-a[1]),main=m=>{const c=character(m)[0];return c[1]>=15?c[0]:null};
// Vertrautheit 0 bis 100: Wissen, gemeinsame Tage und gemeinsame Zeit
const trust=m=>Math.min(100,Math.round(known(m).length*3+Math.min(25,m.days*1.5)+character(m).reduce((a,b)=>a+b[1],0)/700*39));
const trustName=t=>t>=90?'Seelenverwandt':t>=65?'Unzertrennlich':t>=40?'Beste Freunde':t>=18?'Gute Freunde':'Noch schüchtern';
// Trick üben: was: 'ja' (richtig gelobt), 'gut' (Unsinn nicht gelobt), 'falsch' (Unsinn gelobt), 'nix' (Erfolg nicht gelobt)
const chance=(m,k)=>Math.min(.97,.35+(m.tricks[k]||0)/140);
function train(m,k,was,now=Date.now()){if(!tricks[k])return 0;const a=m.tricks[k]||0,b=Math.max(0,Math.min(100,a+({ja:14,gut:5,falsch:-6,nix:3}[was]||0)));m.tricks[k]=b;if(b===100&&a<100){note(m,tricks[k][0],'Ich kann einen neuen Trick: '+tricks[k][1]+'!',now);return 2}return b>a?1:0}
const can=m=>Object.keys(tricks).filter(k=>m.tricks[k]>=100);
// Wünsche passen zum Wesen
function makeWish(m,stats,now=Date.now(),r=Math.random()){
 const L=Object.keys(wishes).map(k=>[k,1+trait(m,wishes[k][2])/22]);let x=r*L.reduce((a,b)=>a+b[1],0),k=L[0][0];for(const [n,w] of L){k=n;if((x-=w)<0)break}
 m.wish={k,base:stats?.[k]||0,t:now};return m.wish;
}
const wishDone=(m,stats)=>!!m.wish&&(stats?.[m.wish.k]||0)>m.wish.base;
function meet(m,p,now=Date.now()){const o=m.pals.find(x=>x.n===p.n);if(o){o.m++;return o}m.pals=[...m.pals,{n:p.n,s:p.s,c:p.c,m:1,r:p.r}].slice(-16);note(m,'🐾','Neue Bekanntschaft: '+p.n+'.',now);return null}
function find(m,i,now=Date.now()){if(!finds[i])return false;const neu=!m.finds[i];m.finds[i]=(m.finds[i]||0)+1;if(neu)note(m,'🧺','Gefunden: '+finds[i][0]+'.',now);return neu}
return {questions,traits,tricks,wishes,finds,pals,fresh,load,note,visit,habit,learn,forget,open,known,recall,act,trait,character,main,trust,trustName,chance,train,can,makeWish,wishDone,meet,find,okDay,part,clean};
});
