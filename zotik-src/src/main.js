import {createPolish,createAmbient,createRays,PROFILES,loadProfile,saveProfile} from './polish.js';
import * as THREE from 'three';
import { GLTFLoader } from './glb.js';
import { createZFig } from './zfig.js';
import { createPost } from './post.js';
import { createWucht } from './wucht.js';
import { createLicht } from './licht.js';
import { createTiefe } from './tiefe.js';
import { createBWorld } from './bworld.js';
import { createExtra } from './extra.js';
import { createOnline } from './online.js';
import { createHdri } from './hdri.js';
import { createHalle } from './halle.js';
import { geoSet, propSet, makeEnv, makeT, addDetail, setFurLevel } from './gfx.js';
import { buildFox, coat } from './fox.js';
import { createCreatures } from './creatures.js';
import { createTierfig } from './tierfig.js';
import { createFlight } from './flight.js';
import { createAniFig } from './anifig.js';
import { createRooms } from './rooms.js';
import { createWorldPuzzle } from './wpuz.js';
import { dunStil } from './dunstil.js';
import { arealMask, arealHeight, arealCutDepth, arealDress } from './mwareal.js';
import { createNautZone } from './nautzone.js';
import { createNautModel } from './nautmodel.js';
import { createEtappen, ETAP } from './etappen.js';
import { createTown } from './town.js';
import { createWeltkit, WELTKITS } from './weltkit.js';
import { createQuests } from './quests.js';
import { createLufia, LCUT, SOUL_LV } from './lufia.js';
import { createPixel } from './snes.js';
import { furMat } from './gfx.js';
import { createFX } from './fx.js';
import { createTex } from './tex.js';
import { createInput } from './input.js';
import { createDungeon } from './dungeon.js';
import { createMaerchen, MW, MW_FIRST, MW_LAST } from './maerchen.js';
import { LOOK } from './mwlook.js';
const LOOKN=Object.fromEntries(MW.map(w=>[w.n,LOOK[w.id]]));
import { createNat } from './nat.js';
import { RISSBILD } from './storyx.js';
import { createWorldPlus } from './worldplus.js';
import { createFlow } from './flow.js';
import { createEmbleme, embWorlds } from './embleme.js';
import { createFoto } from './foto.js';
import { createWeapons } from './weapons.js';
import { createGearVis } from './gearvis.js';
import { createGefWaffen } from './gefwaffen.js';
import { createKayKit } from './kaykit.js';
import { createSpellFX } from './spellfx.js';
import { createMinis, ISLE } from './minis.js';
import { createOverworld, OWN, OW_WL } from './overworld.js';
import { createSeaBattle } from './seabattle.js';
import { PORTRAITS } from './portraits.js';
import { BEI, bOn, bLock } from './beistand.js';
import { createRide, RIDES } from './ride.js';
import { createRadio } from './radio.js';
import { createArena } from './arena.js';
import { createFernsicht, zusammen } from './fernsicht.js';
const T=makeT(THREE,.5),$=id=>document.getElementById(id);
const TOUCH=matchMedia('(pointer:coarse)').matches||'ontouchstart' in window;
/* Eingabe-Schicht: Tastatur frei belegbar, Hinweise passend zu Controller/Tastatur/Touch (input.js) */
const INP=createInput({touchDev:TOUCH,toast:(...a)=>toast(...a)}),KH=id=>INP.hint(id);
if(TOUCH)document.body.classList.add('touch');
T.Object3D.prototype.addm=function(m){this.add(m);return m};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
function mul32(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const WR=mul32(20261011),wr=(a,b)=>a+WR()*(b-a);
const ang=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};

/* ================= Welt-Geometrie ================= */
const ARENA={x:0,z:-182};
const PATHX=z=>(Math.sin(z*.045)*12+Math.sin(z*.013)*8)*sm(-150,-110,z)*(1-sm(0,30,z));
let WLD=null;
let EID=1;const MP={role:'',on:false,rp:null,net:null,quiet:false,applying:false,ghost:false,wait:false,trav:false,tgt:false,aoe:[],newE:[],sq:[],pendEl:null,hb:null,hbOld:null,base:{},name:'Zotik',hname:'',code:'',qr:'',t:0,pa:0,sa:0,ea:0,ha:0,lastNeed:-9,rf:null,tag:null,rn:null,rnSpin:null,rnEx:null,busy:false,auto:0,joinT:0};
/* Bauplätze großer Gebäude am Stadtrand (Kirche, Wirtshaus, Casino): dort ist der Boden so eben wie auf dem Marktplatz */
const bflat=(x,z,P)=>{let f=0;for(const [px,pz,r] of P){const k=1-sm(r,r+7,Math.hypot(x-px,z-pz));if(k>f)f=k}return f},LPADS=[[17,30,10],[-16,28,7],[-30,4,12]];
function hgt(x,z){if(z>300)return 0;return WLD?(WLD.hm?WLD.hm(x,z):WLD.h(x,z)):hgtLG(x,z)}
/* Lunaris: Höhe genau wie das sichtbare Gelände-Gitter (sonst sinkt man an Hängen ein) */
let HGL=null;function hgtLG(x,z){const NX=135,NZ=160,gx=TW/NX,gz=TD/NZ,x0=TCX-TW/2,z0=TCZ-TD/2;
  if(!HGL){HGL=new Float32Array((NX+1)*(NZ+1));for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++)HGL[j*(NX+1)+i]=hgtL(x0+i*gx,z0+j*gz)}
  const fx=(x-x0)/gx,fz=(z-z0)/gz;if(fx<0||fz<0||fx>=NX||fz>=NZ)return hgtL(x,z);const i=fx|0,j=fz|0,u=fx-i,v=fz-j,a=HGL[j*(NX+1)+i],b=HGL[j*(NX+1)+i+1],c=HGL[(j+1)*(NX+1)+i],d=HGL[(j+1)*(NX+1)+i+1];
  return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)}
let LAM=null,LAH=null,LCW=null;   /* Lunaris als Areal (Maske, Höhen, Weltdaten) */
function hgtL(x,z){
  let n=Math.sin(x*.045+1.3)*Math.cos(z*.04)*3.2+Math.sin(x*.12+z*.09)*.9+Math.sin(z*.02+x*.015)*4;
  const dv=Math.hypot(x,z),da=Math.hypot(x-ARENA.x,z-ARENA.z);
  const flat=Math.max(1-sm(26,46,dv),1-sm(26,36,da),bflat(x,z,LPADS));
  const pf=(1-sm(2,7,Math.abs(x-PATHX(z))))*(z<40&&z>-160?1:0);
  n=n*(1-flat*.93)*(1-pf*.72);
  let ring=sm(30,38,da)*(1-sm(64,92,da))*17;
  if(z>ARENA.z)ring*=sm(8,15,Math.abs(x-ARENA.x));
  if(LAM)ring*=sm(.5,6,LAM.E(x,z));
  n+=ring;if(LAH)n=LAH(x,z,n);   /* KH-Areal: Mondwald-Wände, Plateaus */
  const ex=Math.max(0,Math.abs(x)-116,z-64,-220-z);   /* Weltrand: sichtbarer Wall statt abfallender Kante mit unsichtbarer Sperre */
  return n+ex*ex*.12;
}
const blocked=(x,z)=>obBlk(x,z)||(z>300?(WLD&&WLD.story?WLD.blocked(x,z):ruinOut(x,z)):WLD?WLD.blocked(x,z):(hgtL(x,z)>8.5&&tooSteep(hgtLG,x,z))||(LAM&&LAM.E(x,z)>1.2)||x<-128||x>128||z>76||z<-232||(z<-148&&!lunOpen()));
/* Oberhalb der Hügelgrenze ist nur gesperrt, was sichtbar steil ist (Hang > ~48°) – sanfte Hänge und Hochebenen bleiben begehbar, statt mitten am Hang eine unsichtbare Wand zu ziehen. Darunter bleibt alles wie bisher frei. */
function tooSteep(h,x,z){const a=h(x+.6,z)-h(x-.6,z),b=h(x,z+.6)-h(x,z-.6);return a*a+b*b>1.74}
const zoneAt=(x,z)=>z>300?'ruin':WLD?WLD.zone(x,z):z<-146?'cave':(z<-44?'forest':'village');
/* Kreis-Kollider */
const COL=[];
function addCol(x,z,r,t){COL.push(t==null?{x,z,r}:{x,z,r,t})}
/* Kisten, Fässer und Kistenstapel (KayKit) lassen sich überall zerschlagen: Splitter, manchmal Trank, Äther oder Gefährten-Ausrüstung */
const BRK=[],BRKRE=/barrel|box_|crate/i;
/* Echte Physik (Havok über Babylon, bphys.js): Trümmer fliegen, prallen ab und lassen sich wegkicken. Lädt erst, wenn es Zerschlagbares gibt. */
let PHY=null,PHYP=null;const frameNo=()=>Math.round(time*1000);function phyLoad(){if(!PHYP&&BJS_ON)PHYP=import('./bphys.js').then(q=>q.createBPhys({T,scene3:scene,hgt:(x,z)=>hgt(x,z),COL,HOUSES,max:TOUCH?16:28})).then(q=>(PHY=q)).catch(e=>{console.warn('[Zotik] Physik nicht geladen',e);return null});return PHYP}
function phyBurst(x,y,z,ax,az,rund,col,n,gr){const go=q=>q&&(col!=null?q.burst(x,y,z,ax,az,col,n,'brocken',gr):q.burst(x,y,z,ax,az,rund?0x7a4a22:0x8a5a2c,TOUCH?5:8,rund?'daube':'brett'));if(PHY)go(PHY);else{const q=phyLoad();q&&q.then(go)}}
function brkAdd(L){if(!PHYP&&!brkAdd.t)brkAdd.t=setTimeout(phyLoad,6000);   /* Physik im Hintergrund vorladen, damit der erste Schlag nicht wartet */for(const q of L){if(!BRKRE.test(q.k))continue;let c=COL.find(o=>Math.abs(o.x-q.x)<.01&&Math.abs(o.z-q.z)<.01);if(!c){c={x:q.x,z:q.z,r:.6};COL.push(c)}BRK.push({q,c,hp:1})}}
function placeBrk(par,L,f){KK.place(par,L,f);brkAdd(L)}
function brkSmash(px,pz,ax,az){let hit=false;for(const b of BRK){if(!b.hp)continue;const dx=b.q.x-px,dz=b.q.z-pz,d=Math.hypot(dx,dz);if(d>2.5||(d>.6&&(dx*ax+dz*az)/d<.2))continue;b.hp=0;hit=true;KK.hideQ(b.q);const i=COL.indexOf(b.c);if(i>=0)COL.splice(i,1);
  const x=b.q.x,z=b.q.z,y=(b.q.y||hgt(x,z));emit(x,y+.6,z,0xb08050,18,4.5,.8,.3,9,3);FXH.impact(x,y+.7,z,0xffe0a0,false);sfx('chest');phyBurst(x,y,z,ax,az,/barrel/.test(b.q.k));camShake=Math.max(camShake,.12);XT.count&&XT.count('box');
  const r=Math.random(),n=chNow()||1;if(r<.12){S.potions++;dnum(x,y+1.4,z,'🧪 +1','h')}else if(r<.18){cgGive(cgDrop(n<12?n:6))}else if(r<.22){S.items=S.items||{};S.items.ether=(S.items.ether||0)+1;dnum(x,y+1.4,z,'🔷 +1','x')}else{const sh=2+(Math.random()*5|0)+Math.min(10,n);S.shards+=sh;dnum(x,y+1.4,z,'💎 +'+sh,'x')}}return hit}
/* in jeder Welt ein paar Kistenstapel und Fässer am Weg (auch Lunaris und Märchenwelten) */
function brkScatter(n){if(WLD&&WLD.mw&&WLD.mw.tiefe)return;const R=mul32(n*3301+7),K=['barrel_large','box_large','box_stacked','crates_stacked','barrel_small_stack'],L=[];
  const disc=n>=MW_FIRST||!WLD;for(let t=0,c=0;c<14&&t<600;t++){let x,z;if(disc){const a=R()*6.283,r=8+R()*(n===1?40:75);x=Math.sin(a)*r;z=Math.cos(a)*r-10}else{z=6-R()*150;x=(WLD.path?WLD.path(z):0)+(R()<.5?-1:1)*(4+R()*16)}if(blocked(x,z)||(WLD&&WLD.reach&&!WLD.reach(x,z))||!colFree(x,z,1.6)||Math.hypot(x,z-9)<5)continue;
    const k=K[R()*K.length|0],y=hgt(x,z);L.push({k,x,y,z,ry:R()*6.28});if(R()<.5){const a=R()*6.28;L.push({k:K[R()*2|0],x:x+Math.cos(a)*1.3,y,z:z+Math.sin(a)*1.3,ry:R()*6.28})}c++}
  placeBrk(scene,L)}
/* Platzierung: frei von Kollisionen, Häusern und Sprungplatten (samt Rand), damit keine Deko, Figur oder Requisite auf Platten steht */
const colFree=(x,z,r)=>colFree0(x,z,r)&&!PLAT.some(p=>Math.abs(x-p.x)<p.hx+r+1&&Math.abs(z-p.z)<p.hz+r+1);
const colFree0=(x,z,r)=>!(WLD&&WLD.n===11&&Math.hypot(x-HALL.x,z-HALL.z)<17+r)&&!COL.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+r)&&!HOUSES.some(H=>Math.hypot(H.x-x,H.z-z)<H.R+r);   /* kein Baum, Fels oder Haus im Weg */
const CAMCOL=[],HOUSES=[];let inH=null,camInOff=0;
/* Springen und Plattformen: PLAT = schwebende Platten {x,z,hx,hz,top,th}; man landet von oben darauf, von der Seite sind sie eine Wand, hohe Platten unterläuft man */
const PLAT=[],GRAV=26,JUMPV=10;
function platTop(x,z,y,st){st=st||.4;let t=-1e9,P=null;for(const p of PLAT)if(Math.abs(x-p.x)<p.hx&&Math.abs(z-p.z)<p.hz&&y>=p.top-st&&p.top>t){t=p.top;P=p}return P}
/* Klettern: CLB = besteigbare Bauten {x,z,c,s,hx,hz,y(Traufe),f(lx,lz)=Dachhöhe darüber,rd(rund)}; Zotik greift die Kante, zieht sich hoch und läuft oben weiter */
const CLB=[];
function clbY(x,z,y,tol){tol=tol||.45;let b=-1e9;for(const B of CLB){const dx=x-B.x,dz=z-B.z;if(Math.abs(dx)>B.R||Math.abs(dz)>B.R)continue;let lx,lz;if(B.rd){if(dx*dx+dz*dz>B.hx*B.hx)continue;lx=dx;lz=dz}else{lx=dx*B.c-dz*B.s;lz=dx*B.s+dz*B.c;if(Math.abs(lx)>B.hx||Math.abs(lz)>B.hz)continue}
  const v=B.y+(B.f?B.f(lx,lz):0);if(v<=y+tol&&v>b)b=v}return b}
/* Haus samt Platz vor der Tür (dort keine Requisiten) */
function inHouseR(x,z,r){return HOUSES.some(H=>{const dx=x-H.x,dz=z-H.z,lx=dx*H.c-dz*H.s,lz=dx*H.s+dz*H.c;return (Math.abs(lx)<H.w/2+r&&Math.abs(lz)<H.d/2+r)||(Math.abs(lx)<1.6+r&&lz>0&&lz<H.d/2+3+r)})}
function clbAdd(o){o.c=o.c??1;o.s=o.s??0;o.R=Math.hypot(o.hx,o.hz)+.5;CLB.push(o);return o}
/* Baumkronen, Pilzhüte, Felsen: begehbare Kuppel (Rand packen, oben stehen) bzw. flache Scheibe */
function clbDome(x,z,y,rx,ry){const k=rx*rx;return clbAdd({x,z,rd:1,hx:rx*.82,hz:rx*.82,y,f:(lx,lz)=>ry*Math.sqrt(Math.max(0,1-(lx*lx+lz*lz)/k))})}
function clbDisc(x,z,y,r){return clbAdd({x,z,rd:1,hx:r,hz:r,y})}
function clbTry(ix,iy){if(pl.clbC>0||!(ix||iy)||naut.on||pl.wat||pl.atk>=0||pl.dash>0||!CLB.length)return;const fx=Math.sin(pl.face),fz=Math.cos(pl.face),lim=pl.y+(pl.air?2.3:1.05);let ye=-1e9,de=0;
  for(const q of [.6,.85,1.1]){const v=clbY(pl.x+fx*q,pl.z+fz*q,lim);if(v>hgt(pl.x+fx*q,pl.z+fz*q)+.5){ye=v;de=q;break}}const r=ye-pl.y;
  if(r<.55||(pl.air&&pl.vy>5))return;let x1=pl.x+fx*(de+.6),z1=pl.z+fz*(de+.6),y1=clbY(x1,z1,ye+1.2);if(y1<ye-.3){x1=pl.x+fx*de;z1=pl.z+fz*de;y1=ye}pl.clb={t:0,T:r>1.3?.7:.42,x0:pl.x,z0:pl.z,y0:pl.y,xw:pl.x+fx*.12,zw:pl.z+fz*.12,x1,z1,y1,hang:r>1.3};pl.air=false;pl.vy=0;pl.on=null;sfx('ui');emit(pl.x+fx*.5,y1,pl.z+fz*.5,0xe8dcc0,6,1.5,.3,.4,0)}
function clbStep(dt){const c=pl.clb;c.t+=dt;const p=Math.min(1,c.t/c.T),k=c.hang?.42:.15,yh=c.y1-1.75;pl.vx=pl.vz=pl.vy=pl.kx=pl.kz=0;pl.air=false;pl.mv=0;
  if(p<k){const q=sm(0,1,p/k);pl.x=lerp(c.x0,c.xw,q);pl.z=lerp(c.z0,c.zw,q);pl.y=lerp(c.y0,c.hang?yh:c.y0,q)}
  else{const q=(p-k)/(1-k),e=q*q*(3-2*q);if(!c.s2){c.s2=1;sfx('jump');emit(c.x1,c.y1+.1,c.z1,0xd8d0c0,8,2,.4,.5,0)}pl.x=lerp(c.xw,c.x1,sm(.35,1,q));pl.z=lerp(c.zw,c.z1,sm(.35,1,q));pl.y=lerp(c.hang?yh:c.y0,c.y1,Math.min(1,e*1.3))}
  if(p>=1){pl.clb=null;pl.y=c.y1;pl.clbC=.35;if(!S.fl.clb1){S.fl.clb1=1;toast('🧗 Kante gepackt: Lauf gegen eine Kante und spring – Zotik zieht sich hoch')}}}
function platWall(x,z,y,gr){const st=gr?1.25:.4;for(const p of PLAT)if(Math.abs(x-p.x)<p.hx+.3&&Math.abs(z-p.z)<p.hz+.3&&y<p.top-st&&y+1.5>p.top-p.th)return true;return false}
let BWD=null;   /* Babylon-Kollisionswelt (Phase 2): jeder Schritt des Spielers läuft über Babylon (gleitet an Hindernissen entlang), pushOut bleibt als Absicherung */
const _bo={x:0,z:0,y:0};const inCol=(x,z,r,y)=>{for(let i=0;i<COL.length;i++){const c=COL[i],ex=x-c.x,ez=z-c.z,q=r+c.r;if(ex*ex+ez*ez<q*q&&!(c.t!=null&&y>c.t-.5))return true}return false};
const BST={bjs:0,alt:0};   /* Zähler: Schritte über Babylon / über den alten Weg */
const BJS_ON=!/[?&]nobjs\b/.test(location.search);   /* Notschalter: ?nobjs = Schritte ohne Babylon */
function bStep(dx,dz){if(!BJS_ON){_bo.x=pl.x+dx;_bo.z=pl.z+dz;return _bo}if(!BWD)BWD=createBWorld({COL,HOUSES});_bo.x=pl.x;_bo.z=pl.z;_bo.y=pl.y;pushOut1(_bo,.5);if(_bo.x!==pl.x||_bo.z!==pl.z||inCol(pl.x,pl.z,.5,pl.y)){BST.alt++;_bo.x=pl.x+dx;_bo.z=pl.z+dz;return _bo}   /* steckt Zotik schon in einem Hindernis (Sprung, Versetzen), gilt der alte Schritt: Babylon käme von innen nicht heraus */BST.bjs++;try{BWD.move(_bo,dx,dz,.5)}catch(e){_bo.x=pl.x+dx;_bo.z=pl.z+dz}return _bo}
function pushOut(o,r){for(let ps=0;ps<2;ps++){const x0=o.x,z0=o.z;pushOut1(o,r);if(o.x===x0&&o.z===z0)break}}
function pushOut1(o,r){
  for(let k=0;k<HOUSES.length;k++){const H=HOUSES[k],ex0=o.x-H.x,ez0=o.z-H.z,lim=H.R+r+1;if(ex0*ex0+ez0*ez0>lim*lim||(o.y!=null&&H.top!=null&&o.y>H.top-.5))continue;
    for(let i=0;i<H.segs.length;i++){const q=H.segs[i],dx=o.x-q.wx,dz=o.z-q.wz,lx=dx*H.c-dz*H.s,lz=dx*H.s+dz*H.c,cx=lx<-q.hx?-q.hx:lx>q.hx?q.hx:lx,cz=lz<-q.hz?-q.hz:lz>q.hz?q.hz:lz,ex=lx-cx,ez=lz-cz,d2=ex*ex+ez*ez;
      if(d2<r*r){let nx,nz;if(d2>1e-6){const d=Math.sqrt(d2),k2=(r-d)/d;nx=ex*k2;nz=ez*k2}else{const px=q.hx-Math.abs(lx),pz=q.hz-Math.abs(lz);if(px<pz){nx=(lx<0?-1:1)*(px+r);nz=0}else{nz=(lz<0?-1:1)*(pz+r);nx=0}}
        o.x+=nx*H.c+nz*H.s;o.z+=-nx*H.s+nz*H.c}}}
  for(let i=0;i<COL.length;i++){const c=COL[i],dx=o.x-c.x,dz=o.z-c.z,m=r+c.r;if(c.t!=null&&o.y!=null&&o.y>c.t-.5)continue;if(dx*dx+dz*dz<m*m){const d=Math.hypot(dx,dz)||.001;o.x=c.x+dx/d*m;o.z=c.z+dz/d*m}}
}

/* ================= Renderer ================= */
const cv=$('cv');
const renderer=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
const TX=createTex({T,renderer,hi:!TOUCH});
let _dg=null;const DG=()=>_dg||(_dg=createDungeon({T,TX,M,mk,G,glow,scene}));
/* Bodentextur je Kapitelwelt (CC0, public/tex) */
const WGTEX={2:'forest',3:'cobble',4:'sand',5:'sand',6:'snow',7:'mud',8:'cobble',9:'snow',10:'snow',11:'rock'};
const PR0=Math.min(devicePixelRatio||1,TOUCH?1.75:2);renderer.setPixelRatio(PR0);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=TOUCH?T.PCFShadowMap:T.PCFSoftShadowMap;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const scene=new T.Scene();scene.environment=makeEnv(renderer);const HD=createHdri(renderer,scene,scene.environment);
const FOG=new T.Color(0x2a3a86);
scene.fog=new T.FogExp2(FOG,.0037);
const camera=new T.PerspectiveCamera(58,1,.2,1800);
const WX=createWucht(camera);const post=createPost(renderer,scene,camera,{touch:TOUCH});if(TOUCH){post.setLevel(2);setFurLevel(0)}
/* Automatische Qualität: bricht die Bildrate ein, sinken Auflösung und Schatten-Takt schrittweise; läuft es wieder rund, geht es zurück. */
const QPR=TOUCH?[1,1,.88,.76]:[1,1,.86,.72],   /* Schärfe zuerst halten: Stufe 1 spart nur Schatten-Takt, Fell und Bloom, erst danach sinkt die Auflösung (wie Aetherion) */
  QSH=[1,2,3,3];let qLv=0,qEma=16.7,qBad=0,qGood=0,qUp=20,qLastUp=-99,shN=0,qDowns=0;
renderer.shadowMap.autoUpdate=false;
let GFX=loadProfile();
function setQ(l){l=Math.max(PROFILES[GFX].lo,Math.min(PROFILES[GFX].hi,l));qLv=l;renderer.setPixelRatio(PR0*QPR[l]);renderer.setSize(innerWidth,innerHeight,false);post.setLevel(TOUCH?2:Math.min(l,2));post.resize();setFurLevel(TOUCH?0:[1,.6,.34,0][l]);const sh=l<3;if(moonL.castShadow!==sh)moonL.castShadow=sh}
function qualityTick(rdt){
  if(mode!=='play'||menuOpen||rdt>.25||rdt<=0)return;
  qEma+=(rdt*1000-qEma)*.08;
  if(qEma>27){qBad+=rdt;qGood=0}else if(qEma<19){qGood+=rdt;qBad=0}else{qBad=qGood=0}
  if(qBad>2.5&&qLv<PROFILES[GFX].hi){if(time-qLastUp<60)qUp=Math.min(qUp*3,600);setQ(qLv+1);qBad=0;qEma=20;qDowns++}
  else if(qGood>qUp&&qLv>PROFILES[GFX].lo&&qDowns<3){setQ(qLv-1);qGood=0;qEma=20;qLastUp=time}}
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w/h<.8?70:58;camera.updateProjectionMatrix();post.resize()}
addEventListener('resize',resize);resize();

/* Materialien (gecacht) */
const MC=new Map();
function M(color,o){o=o||{};const k=color+'|'+(o.r??.8)+'|'+(o.m??0)+'|'+(o.e??0)+'|'+(o.ei??1)+'|'+(o.t?1:0)+'|'+(o.f?1:0);let m=MC.get(k);
  if(!m){m=new T.MeshStandardMaterial({color,roughness:o.r??.8,metalness:o.m??0,flatShading:!!o.f});if(o.e!==undefined){m.emissive=new T.Color(o.e);m.emissiveIntensity=o.ei??1}if(o.t){m.transparent=true;m.opacity=o.t}MC.set(k,m)}return m}
const BAS=(c,o)=>new T.MeshBasicMaterial(Object.assign({color:c,fog:false},o||{}));
const G=geoSet(TOUCH);
function mk(g,mat,x,y,z,sx,sy,sz,cast){const m=new T.Mesh(g,mat);m.position.set(x||0,y||0,z||0);m.scale.set(sx??1,sy??sx??1,sz??sx??1);if(cast!==false)m.castShadow=true;return m}

/* Statische Teile einer Gruppe je Material zu einem Mesh verschmelzen (weniger Draw-Calls). skip: Objekte, die einzeln bleiben müssen (ein-/ausblendbar). */
function mergeStatic(root,skip){root.updateMatrixWorld(true);const inv=new T.Matrix4().copy(root.matrixWorld).invert(),by=new Map();
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.visible||Array.isArray(o.material))return;for(let p=o;p&&p!==root;p=p.parent)if(skip&&skip.has(p))return;
    const g=o.geometry;if(!g.attributes.position||!g.attributes.normal)return;let L=by.get(o.material);if(!L)by.set(o.material,L=[]);L.push(o)});
  for(const [mat,L] of by){if(L.length<2)continue;let n=0;const parts=L.map(o=>{const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));n+=g.attributes.position.count;return g});
    const P=new Float32Array(n*3),N=new Float32Array(n*3);let k=0;for(const g of parts){P.set(g.attributes.position.array,k*3);N.set(g.attributes.normal.array,k*3);k+=g.attributes.position.count;g.dispose()}
    const mg=new T.BufferGeometry();mg.setAttribute('position',new T.BufferAttribute(P,3));mg.setAttribute('normal',new T.BufferAttribute(N,3));mg.computeBoundingSphere();
    const me=new T.Mesh(mg,mat);me.castShadow=L.some(o=>o.castShadow);root.add(me);for(const o of L)o.parent.remove(o)}
  return root}
function mergeChar(P,bodySkip,headSkip){if(P.head)mergeStatic(P.head,new Set((headSkip||[]).filter(Boolean)));mergeStatic(P.body,new Set([...(P.legs||[]),...(P.arms||[]),P.head,...(bodySkip||[])].filter(Boolean)));return P}
/* Anime-Look für Figuren: Cel-Shading in drei Stufen und eine dunkle Konturlinie (wie bei Kingdom Hearts), statt matter Klötzchen-Optik */
const TOONG=(()=>{const t=new T.DataTexture(new Uint8Array([110,110,110,255,185,185,185,255,255,255,255,255]),3,1,T.RGBAFormat);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t})();
const TOONC=new Map();
function toonOf(m){if(!m||!m.isMeshStandardMaterial)return m;let t=TOONC.get(m);if(!t){const hc=m.color.clone(),hs={};hc.getHSL(hs);if(hs.s>.7&&hs.l>.28&&!m.map&&!m.vertexColors){hc.setHSL(hs.h,hs.s*.78,hs.l*.66)}   /* grelle Vollfarben (z. B. orange Haare) dämpfen */
    t=new T.MeshToonMaterial({color:hc,vertexColors:m.vertexColors,map:m.map,gradientMap:TOONG,emissive:m.emissive,emissiveIntensity:m.emissiveIntensity,transparent:m.transparent,opacity:m.opacity});TOONC.set(m,t)}return t}
const OUTM=(()=>{const m=new T.MeshBasicMaterial({color:0x1c1622,side:T.BackSide});m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n  transformed += normal * 0.016;')};return m})();
const AF=createAniFig({T,G:TOONG,TOUCH});
const KK=createKayKit({T,G:TOONG,TOUCH}),FSI=TOUCH&&!/[?&]nofern/.test(location.search)?createFernsicht({T,scene,camera}):null;
/* Echte Bäume, Felsen und Pflanzen (Poly Haven, CC0): ersetzen die Kegel- und Kugelbäume; NOP verbraucht dieselben Zufallszahlen wie vorher, damit jede Welt gleich bleibt */
const NAT=createNat({T,TOUCH,hi:!TOUCH}),NOP=()=>{};KK.setSwap(m=>NAT.swapProps(m));
/* Gebäude-Bausatz (models/kb: Burgen, Mühlen, Türme, Mauern) hatte nur Farbflächen – jetzt echte Stein-, Holz-, Putz- und Dachtexturen (Dreiseiten-Projektion) */
{const KBM={Stone:['stone',0xb6b2aa,.45,1.7],StoneDark:['stone',0x86848a,.45,1.6],White:['plaster',0xe6e0d4,.5,1.4],Beige:['plaster',0xd8b888,.5,1.4],Brown:['wood',0x9a6844,.7,1.5],BrownDark:['wood',0x6e4630,.7,1.5],WoodDark:['wood',0x4a3c34,.7,1.5],Red:['roof',0xb4483a,.45,1.5]};
  KK.setMat((nm,mat,f)=>{const d=f==='kb'&&KBM[nm];return d?TX.tri(d[0],d[1],{s:d[2],gain:d[3]}):null})}
function anime(root){const add=[];root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.material===OUTM)return;if(o.material&&o.material.isMeshStandardMaterial){o.material=toonOf(o.material);if(!o.material.transparent&&o.geometry.attributes.normal&&o.geometry.attributes.position.count>40)add.push(o)}});
  for(const o of add){const l=new T.Mesh(o.geometry,OUTM);l.raycast=()=>{};o.add(l)}return root}
/* Glow-Sprites */
function glowTex(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)}
const GT=glowTex();
function glow(color,size,x,y,z,op){const s=new T.Sprite(new T.SpriteMaterial({map:GT,color,transparent:true,opacity:op??.8,blending:T.AdditiveBlending,depthWrite:false}));s.scale.set(size,size,1);s.position.set(x||0,y||0,z||0);return s}

/* ================= Himmel ================= */
let MOONM=null,MOONGL=[],STARS=null;
const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{uT:{value:new T.Color(.015,.035,.17)},uM:{value:new T.Color(.09,.17,.52)},uH:{value:new T.Color(.36,.30,.68)},uA:{value:new T.Color(.2,.9,.9)},uS:{value:new T.Color(.35,.5,.95)},uG:{value:new T.Color(.08,.1,.3)},uTm:{value:0}},vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 p;uniform vec3 uT,uM,uH,uA,uS,uG;uniform float uTm;float hs(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}float fb(vec2 q){return vn(q)*.5+vn(q*2.03)*.25+vn(q*4.1)*.125+vn(q*8.3)*.0625;}void main(){float h=clamp(p.y,-.2,1.);vec3 top=uT,mid=uM,hor=uH;vec3 c=mix(hor,mid,smoothstep(0.,.22,h));c=mix(c,top,smoothstep(.2,.85,h));vec3 md=normalize(vec3(-.42,.5,-.76));float d=max(dot(p,md),0.);c+=uS*pow(d,18.)*.55;c+=uA*exp(-pow((p.y-.12)*5.,2.))*.12*smoothstep(-.6,.2,p.x);float nt=1.-clamp(dot(uT,vec3(.33))*3.,0.,1.);vec2 cu=p.xz/(p.y+.28)*1.5+vec2(uTm*.006,uTm*.002);float cd=fb(cu),cl=smoothstep(.48,.82,cd)*smoothstep(.0,.22,p.y);vec3 cc=uH*.8+uM*.6+uS*pow(d,6.)*.9;c=mix(c,cc,cl*.55);float au=fb(vec2(p.x*2.6+uTm*.02,p.y*7.+fb(p.xz*3.)*1.5));c+=uA*pow(au,3.)*smoothstep(.08,.3,p.y)*smoothstep(.85,.35,p.y)*.55*nt;c=mix(c,uG,smoothstep(0.,-.2,p.y));gl_FragColor=vec4(c,1.);}'});
const sky=new T.Mesh(new T.SphereGeometry(1000,32,16),skyMat);sky.renderOrder=-10;scene.add(sky);
{ // Sterne
  const n=1400,pa=new Float32Array(n*3),ca=new Float32Array(n*3);
  for(let i=0;i<n;i++){const u=WR()*2-1,t=WR()*Math.PI*2,r=Math.sqrt(1-u*u),y=Math.abs(u)*.95+.03;pa[i*3]=Math.cos(t)*r*950;pa[i*3+1]=y*950;pa[i*3+2]=Math.sin(t)*r*950;const b=.5+WR()*.5,w=WR();ca[i*3]=b*(.8+w*.2);ca[i*3+1]=b*.9;ca[i*3+2]=b}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pa,3));g.setAttribute('color',new T.BufferAttribute(ca,3));
  const st=new T.Points(g,new T.PointsMaterial({size:2.2,vertexColors:true,sizeAttenuation:false,fog:false,transparent:true,depthWrite:false}));scene.add(st);STARS=st;
}
const MOON_DIR=new T.Vector3(-.42,.5,-.76).normalize();const LDIR=MOON_DIR.clone();
{ const moon=MOONM=new T.Mesh(new T.SphereGeometry(62,32,20),BAS(0xdde8ff));moon.position.copy(MOON_DIR).multiplyScalar(850);scene.add(moon);
  const gl=glow(0x7fa8ff,520,0,0,0,.55);gl.material.fog=false;gl.position.copy(moon.position).multiplyScalar(.99);scene.add(gl);
  const gl2=glow(0xbfd6ff,300,0,0,0,.5);gl2.material.fog=false;gl2.position.copy(moon.position).multiplyScalar(.985);scene.add(gl2);MOONGL=[gl,gl2];
  for(let i=0;i<6;i++){const cr=new T.Mesh(new T.CircleGeometry(wr(6,14),12),BAS(0xb4c6ee));const a=wr(0,6.28),r=wr(0,40);cr.position.copy(moon.position).multiplyScalar(.97);cr.position.x+=Math.cos(a)*r;cr.position.y+=Math.sin(a)*r;cr.lookAt(0,0,0);scene.add(cr)}
}

/* ================= Licht ================= */
const hemi=new T.HemisphereLight(0x849de9,0x244348,.64);scene.add(hemi);
const moonL=new T.DirectionalLight(0xc4d4ff,1.15);moonL.castShadow=true;
const SH=TOUCH?1024:3072;moonL.shadow.mapSize.set(SH,SH);const sc=moonL.shadow.camera;sc.left=-34;sc.right=34;sc.top=34;sc.bottom=-34;sc.near=1;sc.far=190;moonL.shadow.bias=-.0006;moonL.shadow.normalBias=.04;
scene.add(moonL,moonL.target);
const auraL=new T.PointLight(0xffd6a0,1.1,15,1.5);scene.add(auraL);const LI=createLicht(scene,TOUCH);const TF=createTiefe(scene,TOUCH);
const KEEP=new Set(scene.children);

/* ================= Terrain ================= */
const TW=270,TD=320,TCX=0,TCZ=-76;
const terrain=(()=>{
  const g=new T.PlaneGeometry(TW,TD,135,160);g.rotateX(-Math.PI/2);g.translate(TCX,0,TCZ);
  const p=g.attributes.position,col=new Float32Array(p.count*3),c=new T.Color();
  const cG=new T.Color(0x2f9a4a),cF=new T.Color(0x14634a),cP=new T.Color(0x8a7650),cC=new T.Color(0x3d3c78),cR=new T.Color(0x55507a),cV=new T.Color(0x3a9a50);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),h=hgt(x,z);p.setY(i,h);
    const dv=Math.hypot(x,z),da=Math.hypot(x-ARENA.x,z-ARENA.z);
    c.copy(cF).lerp(cV,1-sm(10,50,dv)).lerp(cG,(1-sm(0,24,dv))*.4);
    const nz=Math.sin(x*.7)*Math.cos(z*.63)*.5+.5,detail=Math.sin(x*.29+z*.23)*Math.cos(z*.34-x*.13);
    c.offsetHSL(0,0,(nz-.5)*.055+detail*.016);
    const pd=Math.abs(x-PATHX(z));if(z<42&&z>-158){c.lerp(cP,(1-sm(1.6,4.2,pd))*.9);c.lerp(cP,sm(3.2,4.1,pd)*(1-sm(4.1,5.3,pd))*.24)}
    c.lerp(cC,(1-sm(26,36,da))*.9);
    if(h>5)c.lerp(cR,sm(5,12,h));
    col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;
  }
  g.setAttribute('color',new T.BufferAttribute(col,3));g.computeVertexNormals();
  const m=new T.Mesh(g,TX.tri('grass',0xffffff,{vc:1,s:.22,gain:3.3,n:.8,r:.95}));m.receiveShadow=true;scene.add(m);return m;
})();

/* ================= Props (instanziert) ================= */
const _m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_p=new T.Vector3(),_s=new T.Vector3(),_c=new T.Color();
function inst(geo,mat,n,cast){const im=new T.InstancedMesh(geo,mat,n);im.castShadow=!!cast;scene.add(im);im.userData.n=0;INST.push(im);return im}
const INST=[];
/* Instanzen in Raster-Zellen teilen: so schneidet die Kamera (und die Schattenkarte) alles Entfernte weg, statt jedes Mal ganz Lunaris zu zeichnen. */
function chunkInst(list){
  const CS=40,out=[];
  for(const im of list.slice()){
    const n=im.userData.n,A=im.instanceMatrix.array,K=im.instanceColor&&im.instanceColor.array,g0=im.geometry;
    if(!g0.boundingSphere)g0.computeBoundingSphere();const gr=g0.boundingSphere.radius,bins=new Map;
    for(let i=0;i<n;i++){const k=Math.floor(A[i*16+12]/CS)+','+Math.floor(A[i*16+14]/CS);let b=bins.get(k);if(!b)bins.set(k,b=[]);b.push(i)}
    for(const b of bins.values()){
      const g=new T.BufferGeometry();g.index=g0.index;for(const nm in g0.attributes)g.setAttribute(nm,g0.attributes[nm]);
      const c=new T.InstancedMesh(g,im.material,b.length);c.castShadow=im.castShadow;c.receiveShadow=im.receiveShadow;c.frustumCulled=true;
      let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9,ms=0;
      b.forEach((si,j)=>{c.instanceMatrix.array.set(A.subarray(si*16,si*16+16),j*16);
        const x=A[si*16+12],y=A[si*16+13],z=A[si*16+14];x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);z0=Math.min(z0,z);z1=Math.max(z1,z);
        ms=Math.max(ms,Math.hypot(A[si*16],A[si*16+1],A[si*16+2]),Math.hypot(A[si*16+4],A[si*16+5],A[si*16+6]),Math.hypot(A[si*16+8],A[si*16+9],A[si*16+10]))});
      if(K){c.instanceColor=new T.InstancedBufferAttribute(new Float32Array(b.length*3),3);b.forEach((si,j)=>c.instanceColor.array.set(K.subarray(si*3,si*3+3),j*3))}
      const cx=(x0+x1)/2,cy=(y0+y1)/2,cz=(z0+z1)/2;
      g.boundingSphere=new T.Sphere(new T.Vector3(cx,cy,cz),Math.hypot(x1-x0,y1-y0,z1-z0)/2+gr*ms+.5);
      c.userData.n=b.length;scene.add(c);INST.push(c);out.push(c)}
    scene.remove(im);const ix=INST.indexOf(im);if(ix>=0)INST.splice(ix,1);im.dispose()}
  return out}
function put(im,x,y,z,sx,sy,sz,ry,col,rx,rz){_e.set(rx||0,ry||0,rz||0);_q.setFromEuler(_e);_m.compose(_p.set(x,y,z),_q,_s.set(sx,sy,sz));const i=im.userData.n++;im.setMatrixAt(i,_m);if(col!==undefined)im.setColorAt(i,_c.set(col))}
const PG=propSet(TOUCH),TRUNK=PG.trunk,CAN=PG.canopy,PINE=PG.pine;
const iTrunk=inst(TRUNK,TX.tri('bark',0xffffff,{s:.9,gain:2}),520,true);
const iCan=inst(CAN,new T.MeshStandardMaterial({vertexColors:true,color:0xffffff,roughness:.7,emissive:0x0a3a40,emissiveIntensity:.6}),1100,true);
const iPine=inst(PINE,new T.MeshStandardMaterial({vertexColors:true,color:0xffffff,roughness:.75,emissive:0x0a2a40,emissiveIntensity:.5}),1100,true);
const iGrass=inst(PG.grass,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,color:0xffffff,roughness:1}),5200,false);
const iRock=inst(PG.rock,TX.tri('rock',0xffffff,{s:.6,gain:2}),220,true);
const iShroom=inst(PG.cap,new T.MeshBasicMaterial({color:0xffffff}),260,false);
const iStem=inst(PG.stem,new T.MeshStandardMaterial({color:0xcfd8ee,roughness:.9}),260,false);
const iCrys=inst(PG.crystal,new T.MeshStandardMaterial({color:0xffffff,emissive:0x2a6cff,emissiveIntensity:1.6,roughness:.25}),240,false);
const iFlower=inst(PG.flower,new T.MeshBasicMaterial({color:0xffffff}),900,false);
const iPave=inst(PG.pave,TX.tri('cobble',0xffffff,{s:.5,gain:1.8,r:1}),200,false);
const LEAF=[0x2fae8e,0x3ab59a,0x2a8fb0,0x6a58c8,0x45b86a],FOL=[0x1e7a5c,0x2a8c64,0x1c6a78];
function nearPath(x,z,d){return z<44&&z>-160&&Math.abs(x-PATHX(z))<d}
(function scatter(){
  let n=0,tries=0;const NL1=[],NF1=[];
  while(n<430&&tries++<9000){
    const x=wr(-122,122),z=wr(-228,66);
    const dv=Math.hypot(x,z),da=Math.hypot(x-ARENA.x,z-ARENA.z);
    if(dv<(z>-10?30:36)||da<38||nearPath(x,z,6.5)||hgt(x,z)>6.5)continue;
    if(z>-40&&WR()>.35)continue;           /* Dorfrand lichter */
    const h=hgt(x,z),s=wr(.9,1.7),pine=WR()<.45,col=pick(LEAF);
    if(pine){for(let k=0;k<3;k++)NOP(WR()*6)}else{NOP(WR()*6,WR()*6,pick(LEAF),WR()*6,pick(LEAF))}
    if(pine)NF1.push({k:'tanne',x,y:h-.1,z,ry:n*2.4,h:s*6.3});else NL1.push({k:['laub2','laub1','laub4','laub5'][n%4],x,y:h-.1,z,ry:n*2.4,h:s*5.8,w:s*6,tint:col});
    if(pine){clbDisc(x,z,h+s*2.9,s*.95);clbDisc(x,z,h+s*4.2,s*.6);clbDisc(x,z,h+s*5.5,s*.3)}else{clbDome(x+s*.9,z+s*.4,h+s*2.8,s*1.5,s*1.2);clbDome(x-s*.7,z-s*.6,h+s*3,s*1.4,s*1.1);clbDome(x,z,h+s*3.6,s*2.4,s*1.9);clbDome(x+s*.15,z-s*.15,h+s*4.35,s*1.15,s*.82)}
    addCol(x,z,.75*s,h+s*2.6);n++;
  }
  for(let i=0;i<5200;i++){
    const x=wr(-125,125),z=wr(-230,70),da=Math.hypot(x-ARENA.x,z-ARENA.z),h=hgt(x,z);
    if(h>7||nearPath(x,z,2.2)||(da<30&&WR()>.15))continue;
    const dv=Math.hypot(x,z),s=wr(.7,1.6);
    (dv<12.4?NOP:put)(iGrass,x,h+.02*s,z,s*.55,s*.38*(.7+WR()*.7),s*.55,WR()*6,dv<45?pick([0x6ae08a,0x58d47c,0x7aea9a]):pick([0x3aaa80,0x2c9a70,0x48b890]),(WR()-.5)*.3,(WR()-.5)*.3);
  }
  for(let i=0;i<900;i++){
    const x=wr(-120,120),z=wr(-60,66),h=hgt(x,z);if(Math.hypot(x,z)<8||nearPath(x,z,2)||h>5)continue;
    (Math.hypot(x,z)<12.4?NOP:put)(iFlower,x,h+.17,z,.06,.05,.06,0,pick([0xffd45a,0xff8fc8,0xffffff,0x9ad0ff,0xff9a5a]));
  }
  let r=0;tries=0;
  while(r<200&&tries++<4000){
    const x=wr(-120,120),z=wr(-226,60),h=hgt(x,z),da=Math.hypot(x-ARENA.x,z-ARENA.z);
    if(Math.hypot(x,z)<30||nearPath(x,z,3.5)||(da<31&&da>14))continue;
    const s=wr(.5,2.4),rx=s*wr(.8,1.4),rz=s*wr(.8,1.4),ry=WR()*6;NOP(pick([0x6a6b86,0x7a7794,0x585a78]),WR(),WR());NL1.push({k:'moosfels'+(1+r%4),x,y:h-.12*s,z,ry,box:[(rx+rz)*1.05,s*1.2],tint:0xb4bcdc,tintAll:1,mix:0});if(s>.8)addCol(x,z,s*.85);r++;
  }
  let sh=0;tries=0;
  while(sh<260&&tries++<4000){
    const x=wr(-120,120),z=wr(-226,-30),h=hgt(x,z);if(nearPath(x,z,3)||h>6.5||Math.hypot(x-ARENA.x,z-ARENA.z)<30)continue;
    const s=wr(.35,.9),c=pick([0x4dfff0,0xff5ad8,0x7aa8ff,0xb06cff]);
    put(iStem,x,h+s*.35,z,s,s*.7,s,0,0xcfd8ee);put(iShroom,x,h+s*.65,z,s*1.1,s*.8,s*1.1,0,c);sh++;
  }
  for(let k=0;k<60;k++){ /* Rissscherben im Wald */
    const x=wr(-100,100),z=wr(-215,-45),h=hgt(x,z);if(nearPath(x,z,3)||Math.hypot(x-ARENA.x,z-ARENA.z)<30||h>6.5)continue;
    const s=wr(.4,1.1);put(iCrys,x,h+s,z,s*.4,s*1.4,s*.4,WR()*6,pick([0x6ab0ff,0x9a7aff,0x58e6ff]),(WR()-.5)*.5,(WR()-.5)*.5);if(s>.7)addCol(x,z,s*.45);
  }
  /* Kristallkranz um die Arena */
  for(let k=0;k<26;k++){const a=k/26*Math.PI*2,rr=wr(25,30),x=ARENA.x+Math.cos(a)*rr,z=ARENA.z+Math.sin(a)*rr;if(z>ARENA.z+10&&Math.abs(x-ARENA.x)<10)continue;const s=wr(1.4,3.2),h=hgt(x,z);put(iCrys,x,h+s*.9,z,s*.45,s*1.5,s*.45,WR()*6,pick([0x5aa6ff,0x8a6cff,0x58d6ff]),(WR()-.5)*.4,(WR()-.5)*.4);addCol(x,z,s*.45)}
  NAT.place(scene,NL1,{mix:.7,glow:.7,gain:1.5});if(NF1.length)KK.place(scene,NF1,'sf');
})();
for(const im of INST){im.count=im.userData.n;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true}
chunkInst(INST);

/* ================= Dorf, Tore, schwebende Inseln ================= */
const A=(g,m)=>(g.add(m),m);
const animObjs=[];       /* {o,fn(t,dt)} */
const lightsP=[];
function colRect(x,z,w,d,ry){const L=Math.max(w,d),n=Math.max(1,Math.round(L/2.6)),r=Math.min(w,d)/2*.95+.4;for(let i=0;i<n;i++){const u=(n===1?0:(i/(n-1)-.5)*(L-r*1.4)),lx=w>=d?u:0,lz=w>=d?0:u;CAMCOL.push({x:x+lx*Math.cos(ry)+lz*Math.sin(ry),z:z-lx*Math.sin(ry)+lz*Math.cos(ry),r})}}
const WARM=0xffc46a;
const chests=[],herbs=[];
const houseL=new T.PointLight(0xffb060,0,15,1.6);scene.add(houseL);
/* Städte: Einrichtung, Personen und Läden der Gebäude (town.js); alles Spätere wird erst beim Aufruf nachgeschlagen */
const LAGER=createWeltkit({T,TX,M,hgt},'lager'),KITS={},kitOf=n=>WELTKITS[n]?KITS[n]||(KITS[n]=createWeltkit({T,TX,M,hgt},WELTKITS[n])):null,LUNA=kitOf(1);var KT=null;   /* Bauteile der Mondstadt, nur für Lunaris – andere Welten haben ihre eigenen */
const TOWN=createTown({folk:(n,o)=>folkNpc(n,o),T,mk,G,M,glow,scene,S:()=>S,INT:()=>INT,CMP:()=>CMP,GEAR:()=>GEAR,XT:()=>XT,time:()=>time,tier:()=>Math.min(10,Math.max(1,curCh===11?10:curCh)),anim:fn=>animObjs.push({fn}),say:(...a)=>say(...a),toast:(...a)=>toast(...a),sfx:(...a)=>sfx(...a),emit:(...a)=>emit(...a),addNpc:(...a)=>addNpc(...a),makeVillager:o=>makeVillager(o),openShop:(n,k)=>openShop(n,k),maxHp:()=>maxHp(),maxMp:()=>maxMp(),cmax:id=>cmax(id),cAtk:id=>cAtk(id),cg:(id,k)=>cg(id,k),cgDrop:n=>{const k=cgDrop(n);cgGive(k,true);return CG[k].s==='w'?CG[k].t+'-Waffe':CG[k].n},cmpRevive:(a,f)=>cmpRevive(a,f),saveGame:q=>saveGame(q),giveGear:id=>giveGear(id),statLine:d=>statLine(d),Q:()=>NQ});
/* Nebenquest-Ketten der Städte (quests.js) */
const nqEmo={};
function nqMarker(x,z,em){const g=new T.Group(),y=hgt(x,z);g.position.set(x,y,z);let tx=nqEmo[em];if(!tx){const cv=document.createElement('canvas');cv.width=cv.height=96;const c=cv.getContext('2d');c.font='70px serif';c.textAlign='center';c.textBaseline='middle';c.fillText(em,48,54);tx=nqEmo[em]=new T.CanvasTexture(cv)}
  const sp=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true}));sp.position.y=1.3;sp.scale.set(1.1,1.1,1);g.add(sp);g.add(glow(0xffe08a,3.2,0,1.2,0,.7));g.add(mk(G.cyl0,M(0xffe08a,{e:0xffc040,ei:1.6,t:1}),0,.05,0,.7,.06,.7,false));scene.add(g);animObjs.push({fn(t){sp.position.y=1.3+Math.sin(t*2.4)*.15;g.visible=!g.userData.on||g.userData.on()}});return g}
function nqSpot(k){const px=z=>WLD?WLD.path(z):PATHX(z);for(let t=0;t<80;t++){const z=-36-((k*23+t*7)%88),x=px(z)+((k+t)%2?1:-1)*(7+((k*5+t*3)%7));if(!pBlocked(x,z)&&colFree(x,z,1.6)&&(!WLD||!WLD.reach||WLD.reach(x,z))&&Math.abs(hgt(x+1,z)-hgt(x-1,z))<1.2)return[x,z]}return null}
/* ---------------- Weltregeln: jede Welt 2–10 hat in ihrer Wildnis eine eigene Besonderheit, die es nur dort gibt ----------------
   2 Sporenwolken (bremsen; Funkenwirbel brennt sie weg) · 3 Dampfschächte (Einschläge im Takt) · 4 Sandböen (schieben zur Seite) · 5 Luftblasen (schleudern hoch zu Korallenplatten)
   6 Glatteis (Zotik rutscht nach) · 7 Lavabecken (Schaden, solange man drinsteht) · 8 Erinnerungsfallen (verborgen, lösen beim Betreten aus) · 9 geringe Schwerkraft · 10 Echo (Zauber hallen nach) */
const WRN={2:['🍄 Sporenwolken','Die grünen Wolken machen dich langsam. Ein Funkenwirbel brennt sie weg.'],3:['♨️ Dampfschächte','Aus den Gittern schießt im Takt heißer Dampf. Warte den Stoß ab und lauf dann hinüber.'],4:['🌬️ Sandböen','Alle paar Sekunden schiebt dich eine Böe zur Seite. Halte dagegen oder weich aus.'],5:['🫧 Luftblasen','Die Blasen am Boden schleudern dich hoch – zu Korallenplatten mit Truhen.'],6:['🧊 Glatteis','Auf den blanken Flächen rutschst du nach. Bremse früh.'],7:['🌋 Lavabecken','Die glühenden Becken verbrennen dich, solange du darin stehst. Spring hinüber.'],8:['🕳️ Erinnerungsfallen','Verborgene Fallen zeigen sich erst aus der Nähe. Betrittst du eine, schlägt sie zu.'],9:['🌌 Leichte Welt','Zwischen den Schwebeinseln ist die Schwerkraft schwach: Du springst fast doppelt so hoch und schwebst langsam hinab.'],10:['🔁 Echo','Im Weltenkern hallt jeder Zauber nach und trifft kurz darauf noch einmal.']};
let WRU=null;
function worldRule(n){WRU=null;if(!WRN[n])return;const W={n,sp:[],t:0,slow:false,ice:false,g:1,gust:0,gd:1,hot:0},col=CHP[n].glowc[0],hz=n<9&&n!==4?5:0;
  for(let i=0;i<hz+8&&(i<hz||W.sp.length<3);i++){const q=nqSpot(40+i*3);   /* mindestens 3 Stellen, auch wenn Bäume und Felsen einzelne Plätze belegen */if(!q||W.sp.some(o=>Math.hypot(o.x-q[0],o.z-q[1])<9)||(WLD&&WLD.jp&&(()=>{const j=WLD.jp,sx=Math.sin(j.dir),sz=Math.cos(j.dir),t=Math.max(0,Math.min(22,(q[0]-j.q[0])*sx+(q[1]-j.q[1])*sz));return Math.hypot(q[0]-j.q[0]-sx*t,q[1]-j.q[1]-sz*t)<7})()))continue;   /* keine Weltregel-Falle auf dem Sprungpfad */const y=hgt(q[0],q[1]),g=new T.Group();g.position.set(q[0],y,q[1]);const o={x:q[0],z:q[1],y,g,on:true,t:i*1.3};
    if(n===2){g.add(mk(G.cyl,M(0x1c5a2c,{e:0x1a7a34,ei:.15,t:1}),0,.05,0,4,.04,4,false));for(let k=0;k<5;k++)g.add(glow(0x6aff8a,3.2,Math.cos(k*1.26)*2,1+k%2*.6,Math.sin(k*1.26)*2,.35))}
    else if(n===3){g.add(mk(G.cyl,M(0x3a3a48,{m:.6,r:.5}),0,.05,0,2.4,.08,2.4,false));for(let k=-2;k<=2;k++)g.add(mk(G.box,M(0x15151c),k*.8,.1,0,.25,.04,4,false))}
    else if(n===5){g.add(mk(G.sph,M(0x9ae8ff,{e:0x6ad0ff,ei:1.2,t:1,r:.1}),0,.45,0,1.1,.5,1.1,false));g.add(glow(0x9ae8ff,3.5,0,.8,0,.5));const px=q[0],pz=q[1]-3.2,top=y+5.2,m=new T.Group();m.position.set(px,top,pz);m.add(mk(G.cyl,M(0xff8a9a,{r:.6}),0,-.15,0,1.9,.3,1.9));m.add(mk(G.cyl,M(col,{e:col,ei:1.2}),0,-.31,0,1.5,.05,1.5,false));scene.add(m);PLAT.unshift({x:px,z:pz,hx:1.65,hz:1.65,top,th:.34});
      const c={id:n+'wb'+i,x:px,z:pz-.6,m:makeChest(),reward:{shards:30+n*6},pr:'Truhe öffnen',py:top};c.m.position.set(c.x,top,c.z);if(S.chests[c.id])c.m.visible=false;scene.add(c.m);chests.push(c)}
    else if(n===6){g.add(mk(G.cyl,M(0xcfeaff,{r:.05,m:.3,e:0x6ab0e0,ei:.25}),0,.04,0,5,.04,5,false))}
    else if(n===7){g.add(mk(G.cyl,lavaMat(),0,.05,0,2.6,.06,2.6,false));for(let k=0;k<11;k++){const a=k*.571;g.add(mk(G.ico,plMat(7),Math.cos(a)*2.65,.02,Math.sin(a)*2.65,.42+k%3*.1,.2+k%2*.1,.38))}g.add(glow(0xff5a1a,4,0,.6,0,.22))}
    else if(n===8){g.add(mk(G.cyl,M(0x7a4aff,{e:0x5a2aff,ei:1.6,t:1}),0,.05,0,1.5,.04,1.5,false));g.visible=false}
    scene.add(g);W.sp.push(o)}
  if(n===9)W.g=.55;WRU=W}
/* Leichte Welt: schwächere Schwerkraft – in der Luft entsprechend langsamer, damit die Sprungweite (und jeder Sprungpfad) gleich bleibt */
function wrG(){return WRU&&WLD&&WLD.n===WRU.n&&!WLD.cave&&pl.z<-28?WRU.g:1}
function wrFire(x,z){if(!WRU||WRU.n!==2)return;for(const o of WRU.sp)if(o.on&&Math.hypot(o.x-x,o.z-z)<8){o.on=false;o.g.visible=false;emit(o.x,o.y+1,o.z,0xffa040,40,6,.8,.8,2);toast('🔥 Die Sporenwolke verbrennt')}}
function wrEcho(){if(!WRU||WRU.n!==10)return;const x=pl.x,z=pl.z;setTimeout(()=>{if(!WRU||WRU.n!==10||pl.dead)return;sfx('skill2');fxRing(x,z,0xbfa8ff,5.5,.5);emit(x,pl.y+1,z,0xbfa8ff,30,6,.6,.7,0);for(const e of E){if(e.dead)continue;if(Math.hypot(e.x-x,e.z-z)<5.5+e.rad){hurtE(e,atkV()*.8*magV(),0,0,false,'light');extOnHit(e,0)}}},1100)}
function worldRuleUpd(dt){const W=WRU;if(!W||!WLD||WLD.cave||WLD.n!==W.n||mode!=='play'||dlg.on||menuOpen)return;const n=W.n,wild=pl.z<-28&&pl.z>-150&&!inH,gy=hgt(pl.x,pl.z);W.t+=dt;W.slow=W.ice=false;
  if(wild&&!S.fl['wr'+n]){S.fl['wr'+n]=1;banner('Weltregel',WRN[n][0]);say([['Zotik',WRN[n][0].slice(3)+' … das gibt es nur hier.'],['Weltregel',WRN[n][0]+': '+WRN[n][1]]])}
  if(n===4&&wild){W.gust-=dt;if(W.gust<=-5){W.gust=2.2;W.gd=Math.random()<.5?1:-1;sfx('dodge');toast(W.gd>0?'🌬️ Böe von links!':'🌬️ Böe von rechts!')}if(W.gust>0&&!naut.on&&!pl.on){pl.kx+=W.gd*46*dt;if(Math.random()<.5)emit(pl.x-W.gd*6,pl.y+1+Math.random()*2,pl.z+(Math.random()-.5)*8,0xf0d8a0,2,10,.5,.5,0)}}
  for(const o of W.sp){const d=Math.hypot(pl.x-o.x,pl.z-o.z),low=pl.y<gy+.5;
    if(n===2){if(o.on&&d<4){W.slow=true}}
    else if(n===3){o.t+=dt;if(o.t>=4.4){o.t=0;zone(o.x,o.z,2.6,1.0,Math.max(6,maxHp()*.07),0xffffff)}}
    else if(n===5){if(d<1.2&&!pl.air&&!naut.on){pl.air=true;pl.dj=false;pl.vy=17.5;sfx('quest');emit(o.x,o.y+.5,o.z,0x9ae8ff,24,6,.6,.7,2)}}
    else if(n===6){if(d<5&&low)W.ice=true}
    else if(n===7){if(d<2.6&&low&&!naut.on){W.hot-=dt;if(W.hot<=0){W.hot=.5;hurtP(Math.max(3,maxHp()*.04),o.x,o.z);emit(pl.x,pl.y+.3,pl.z,0xff6a1a,10,3,.5,.6,2)}}}
    else if(n===8){if(o.on){o.g.visible=d<6.5;if(d<1.6&&low){o.on=false;o.g.visible=false;o.t=0;sfx('hurt');zone(o.x,o.z,3,.7,Math.max(8,maxHp()*.1),0x7a4aff)}}else{o.t+=dt;if(o.t>9)o.on=true}}}
  if(W.ice&&!naut.on){pl.kx+=pl.vx*dt*5.5;pl.kz+=pl.vz*dt*5.5}}
/* Kapitelwelten: der bekannte Sprungpfad und ein zweiter, längerer mit bewegten Platten weiter draußen */
function jumpPaths(n){const j=jumpPath(n),k=PLAT.length;jumpPath(n,{k0:70,k1:120,id:n+'jp2',steps:6,mov:1,reward:{shards:120+30*n,potions:1}});if(j)PLAT.push(...PLAT.splice(k-5,5));return j}   /* Platten des Hauptpfads bleiben am Ende der Liste */
/* Sprungpfad: schwebende Platten führen abseits des Weges hinauf zu einer Schatzplattform (ab Welt 4 bewegt sich eine Platte) */
/* Sprungpfad: schwebende Platten hinauf zu einer goldenen Truhe. o: col, k0/k1 (Suchbereich), id, steps, mov (bewegte Platten), ring (Splitterringe über den Platten) */
/* Sprungplatten als schwebende Felsinseln (models/hs/pl.glb, Sketchfab CC BY); die Steinscheibe bleibt bis zum Laden und als Ersatz, Kollision unverändert */
/* Sammelring über Sprungfeldern: schmaler Goldreif mit Zierkugeln und Funkelstein */
let _rgeo=null;function sammelring(x,y,z){if(!_rgeo){const L=[new T.TorusGeometry(.62,.055,8,28)];for(let i=0;i<6;i++){const a=i*Math.PI/3+.52,q=new T.SphereGeometry(.1,8,6);q.translate(Math.cos(a)*.62,Math.sin(a)*.62,0);L.push(q)}
  let nv=0,ni=0;for(const g of L){nv+=g.attributes.position.count;ni+=g.index.count}const p=new Float32Array(nv*3),n=new Float32Array(nv*3),ix=new Uint16Array(ni);let v=0,k=0;for(const g of L){p.set(g.attributes.position.array,v*3);n.set(g.attributes.normal.array,v*3);for(const i of g.index.array)ix[k++]=i+v;v+=g.attributes.position.count}
  _rgeo=new T.BufferGeometry();_rgeo.setAttribute('position',new T.BufferAttribute(p,3));_rgeo.setAttribute('normal',new T.BufferAttribute(n,3));_rgeo.setIndex(new T.BufferAttribute(ix,1))}
  const r=mk(_rgeo,M(0xffc850,{m:.75,r:.25,e:0x8a5208,ei:.7}),x,y,z,1,1,1,false);r.add(mk(G.oct,M(0xfff0b0,{e:0xffc040,ei:1.4}),0,0,0,.13,.2,.13,false));return r}
/* Farbe und Gestein der Sprungplatten je Kapitelwelt */
const PLM={1:['rock',0xb4b2dc,2.2],2:['forest',0xa8cc78,1.9],3:['stone',0xc8a8b8,1.8],4:['stone',0xffd8a4,1.9],5:['coral',0xc8b8f0,2.1],6:['snow',0xc8dcff,1.25],7:['rock',0xa08078,1.7],8:['slate',0xb898e8,1.9],9:['marble',0xc4ccff,1.5],10:['marble',0xb8c4f4,1.5]},plMat=n=>{const q=PLM[n]||(LOOKN[n]||{}).jp;return q&&TX.tri(q[0],q[1],{s:1.4,gain:q[2],r:.9,obj:1,n:1})};
function platSkin(m,r,n,mt){if(/[?&]noskin/.test(location.search))return;try{HSK('pl').then(M=>{const src=M.k1;if(!src)return;const c=src.clone(true),sz=src.userData.size||[1,.77,1],s=2*r*1.08,sy=s*.55,pm=mt||plMat(n);if(pm)c.traverse(o=>{if(o.isMesh)o.material=pm});
  c.scale.set(s,sy,s);c.position.y=-sz[1]*sy;c.rotation.y=(m.position.x*3.7+m.position.z*1.3)%6.28;m.add(c);m.children[0].visible=false;renderer.shadowMap.needsUpdate=true}).catch(()=>{})}catch(e){}}
function jumpPath(n,o){o=o||{};const col=o.col??(n===1?0x7ab0ff:CHP[n].glowc[0]),NS=o.steps||4;let q=null,dir=0;
  const lineOk=(c,d,pass)=>{const y0=hgt(c[0],c[1]);for(let i=1;i<=(NS+4)*4/3;i++){const x=c[0]+Math.sin(d)*3*i,z=c[1]+Math.cos(d)*3*i,dh=hgt(x,z)-y0;if(dh>(pass?.5:.25)*i+(pass?.2:.3)||dh<(pass?-4:-2)||pBlocked(x,z)||!colFree(x,z,2))return false}return true};
  /* Areal-Kapitelwelten: zuerst vom Weg durch die Gasse auf einen Platz (dort ist Raum für die Platten) */
  const CWJ=WLD?WLD.cw:LCW,PXJ=WLD?WLD.path:PATHX;
  if(CWJ&&!o.k0)for(let pass=0;pass<2&&!q;pass++)for(const z0 of CWJ.zones.filter(zq=>zq[0][0]==='p').map(zq=>zq[4])){const zq=CWJ.zones.find(v=>v[4]===z0),px=PXJ(z0),c=[px+Math.sign(zq[3]-px)*4,z0],d=zq[3]>px?Math.PI/2:-Math.PI/2;if(((WLD&&WLD._jp)||[]).some(p=>Math.hypot(p[0]-c[0],p[1]-c[1])<30))continue;if(lineOk(c,d,pass)){q=c;dir=d;break}}
  for(let pass=0;pass<2&&!q;pass++)for(let k=o.k0||20;k<(o.k1||70)&&!q;k++){const c=nqSpot(k);if(!c||(WLD&&WLD._jp||[]).some(p=>Math.hypot(p[0]-c[0],p[1]-c[1])<30)||(WLD&&WLD.mw&&WLD.mw.key&&Math.hypot(WLD.mw.key[0]-c[0],WLD.mw.key[1]-c[1])<12))continue;   /* nicht ans Schlüsselloch */for(const d of CWJ?[Math.PI,0,Math.PI/2,-Math.PI/2,Math.PI*.75,-Math.PI*.75,Math.PI*.25,-Math.PI*.25]:[Math.PI,0,Math.PI/2,-Math.PI/2]){let ok=true;const y0=hgt(c[0],c[1]);for(let i=1;i<=(NS+4)*4/3&&ok;i++){const x=c[0]+Math.sin(d)*3*i,z=c[1]+Math.cos(d)*3*i,dh=hgt(x,z)-y0;if(dh>(pass?.5:.25)*i+(pass?.2:.3)||dh<(pass?-4:-2)||pBlocked(x,z)||!colFree(x,z,2))ok=false}if(ok){q=c;dir=d;break}}}
  if(!q)return null;const y0=hgt(q[0],q[1]),sx=Math.sin(dir),sz=Math.cos(dir),g=new T.Group();scene.add(g);
  const slab=(x,z,top,r,mov)=>{const m=new T.Group();m.position.set(x,top,z);platSkin(m,r,n);m.add(mk(G.cyl,mov?TX.tri('stone',0xb4b8d0,{s:1.6,gain:1.9,n:.9,obj:1}):TX.tri('stone',0xb4b8d0,{s:.6,gain:1.9,n:.9}),0,-.15,0,r,.3,r));m.add(mk(G.cyl,M(col,{e:col,ei:.6,r:.2}),0,-.31,0,r*.82,.05,r*.82,false));m.add(mk(G.cyl,M(col,{e:col,ei:.3}),0,.01,0,r*.5,.02,r*.5,false));m.add(glow(col,r*2.6,0,-.5,0,.35));g.add(m);
    const p={x,z,hx:mov?r*.86:Math.max(r*.86,Math.min(2.2,r*1.3)),hz:mov?r*.86:Math.max(r*.86,Math.min(2.2,r*1.3)),top,th:.34};PLAT.push(p);
    if(mov){const bx=x,bz=z;animObjs.push({fn(t){const o=Math.sin(t*.9)*1.2,nx=bx-sz*o,nz=bz+sx*o;if(pl.on===p){pl.x+=nx-p.x;pl.z+=nz-p.z}p.x=nx;p.z=nz;m.position.x=nx;m.position.z=nz}})}return p};
  for(let i=0;i<NS;i++)slab(q[0]+sx*4*(i+1),q[1]+sz*4*(i+1),y0+1.15*(i+1),1.6,(o.mov?i%3===2:i===2&&n>=4));   /* Abstand 4 m: ein Sprung aus vollem Lauf trägt genau zur nächsten Platte */
  const L=4*NS+4.4,gx=q[0]+sx*L,gz=q[1]+sz*L,gt=y0+1.15*NS+1;slab(gx,gz,gt,2.8);if(WLD)(WLD._jp=WLD._jp||[]).push(q,[gx,gz]);
  const jo=o;o={id:jo.id||(n===1?'jp1':n+'jp'),x:gx+sx*.9,z:gz+sz*.9,m:makeChest(true),reward:jo.reward||{shards:80+40*n,potions:1},pr:'Truhe öffnen',py:gt};o.m.position.set(o.x,gt,o.z);o.m.rotation.y=dir+Math.PI;if(S&&S.chests&&S.chests[o.id])o.m.visible=false;scene.add(o.m);chests.push(o);
  g.add(mk(G.box,M(0x8d93b0,{r:.7}),q[0]-sz*1.6,y0+.6,q[1]+sx*1.6,.9,1.2,.25));g.add(glow(col,2.2,q[0]-sz*1.6,y0+1.3,q[1]+sx*1.6,.5));
  INT.push({x:q[0]-sz*1.6,z:q[1]+sx*1.6,name:'Wegstein',pr:'Lesen',rad:2.2,vis:()=>true,talk(){say([['Wegstein','Wer hoch hinaus will, springt von Platte zu Platte. Springen: '+(TOUCH?'der Knopf ⤴ neben dem Angriff':REMOTE?'„Springen“ im Kommandomenü – der Sprung trägt dich nach vorn':'„'+KH('jump')+'“')+'. Oben wartet eine Truhe.']])}});
  return {q,dir,goal:[gx,gz,gt]}}
/* Wahrzeichen je Kapitelwelt (2–10): eigenes begehbares Bauwerk in der Wildnis mit Prüfung in drei Runden (erstmals große Belohnung, danach wiederholbar) */
const WMK={2:['🌳','Baum der Erinnerung','Seine Wurzeln wissen, was der Wald vergessen hat.'],3:['🕰️','Uhrturm der Gilde','Jede Stunde schlägt er für eine andere Gilde.'],4:['☀️','Sonnenobelisk','Die Spiegel ringsum fangen das Licht der Sonnenhalle.'],
  5:['🐚','Perlmuttbogen','Unter ihm schläft eine Perle so groß wie ein Haus.'],6:['❄️','Eisthron','Kein König saß je darauf – nur der Winter.'],7:['⚒️','Schmiede der Tiefe','Hier wurde das erste Schwert aus Lava gegossen.'],
  8:['🔔','Traumglocken','Sie läuten nur für den, der schläft.'],9:['🔭','Sternwarte','Von hier aus wurden die Sterne gezählt – alle bis auf einen.'],10:['🎼','Lichtharfe','Ihre Saiten sind aus Morgenlicht gespannt.']};
const WM={run:null,x:0,z:0,n:0};
function wmAbort(){for(const e of E)if(e.wm&&!e.dead){e.dead=true;e.m.root.visible=false;if(e.tel)e.tel.visible=false}WM.run=null}
function worldMark(n){WM.run=null;const d=WMK[n];if(!d||!WLD||WLD.cave||WLD.story)return;const C=CHP[n],c0=C.glowc[0],c1=C.glowc[1]||c0;let q=null;
  for(let pass=0;pass<3&&!q;pass++)for(let k=60;k<200&&!q;k++){const c=nqSpot(k);if(!c||c[1]>-46)continue;if(pass<2&&WLD.jp&&Math.hypot(c[0]-WLD.jp.q[0],c[1]-WLD.jp.q[1])<24)continue;let ok=true;const rr=pass?5:7,dh=pass?3.4:2.4;
    for(let a=0;a<8&&ok;a++){const x=c[0]+Math.cos(a*.785)*rr,z=c[1]+Math.sin(a*.785)*rr;if(pBlocked(x,z)||Math.abs(hgt(x,z)-hgt(c[0],c[1]))>dh)ok=false}if(ok)q=c}
  if(!q)return;const [x,z]=q,y=hgt(x,z),g=new T.Group();g.position.set(x,y,z);WM.x=x;WM.z=z;WM.n=n;
  const A=(m)=>{g.add(m);return m},stone=M(C.pal.rock,{r:.85}),gl=M(c0,{e:c0,ei:1.8,r:.2}),gl1=M(c1,{e:c1,ei:1.6,r:.2});
  A(mk(G.cyl,M(0x8d93b0,{r:.6}),0,.15,0,4.6,.3,4.6));A(mk(G.cyl,gl,0,.32,0,4.2,.04,4.2,false));
  switch(n){
    case 2:A(mk(G.cyl,M(C.trunk,{r:.95}),0,4,0,1.6,8,1.6));for(let i=0;i<6;i++){const r=A(mk(G.cyl0,M(C.trunk),Math.cos(i)*1.8,.5,Math.sin(i)*1.8,.4,2.2,.4));r.rotation.set(Math.sin(i)*.9,0,-Math.cos(i)*.9)}
      for(let i=0;i<5;i++)A(mk(G.ico,M(C.leaf[i%C.leaf.length],{e:C.emis,ei:.9}),Math.cos(i*1.26)*2.4,8.6+(i%2)*1.2,Math.sin(i*1.26)*2.4,3.4,2.4,3.4));for(let i=0;i<8;i++)A(mk(G.oct,gl1,Math.cos(i*.785)*3.2,.9,Math.sin(i*.785)*3.2,.18,.4,.18,false));break;
    case 3:A(mk(G.box,TX.tri('brick',0xb08870,{s:.6}),0,6,0,3.2,12,3.2));A(mk(G.cone,TX.tri('slate',0x4a4a5a,{s:.6}),0,13.6,0,2.6,3.2,2.6)).rotation.y=Math.PI/4;
      for(const r of [0,1.5708,3.1416,4.712]){const f=A(mk(G.cyl,M(0xf0e8d0,{e:0xffe0a0,ei:.9}),Math.sin(r)*1.62,10,Math.cos(r)*1.62,.95,.06,.95,false));f.rotation.set(1.5708,0,r)}A(mk(G.oct,gl,0,15.6,0,.35,.6,.35,false));break;
    case 4:A(mk(G.cone0,M(0xd8b878,{r:.8}),0,5,0,1.3,10,1.3)).rotation.y=Math.PI/4;A(mk(G.oct,M(0xffd860,{e:0xffb020,ei:2.2,m:.6}),0,10.6,0,.7,1.2,.7,false));
      for(let i=0;i<6;i++){const a=i*1.047,m=A(mk(G.box,M(0xe8f0ff,{m:.95,r:.05,e:0xffd27a,ei:.4}),Math.cos(a)*3.6,1.4,Math.sin(a)*3.6,1.4,2,.1));m.rotation.y=-a+1.5708;A(mk(G.cyl0,M(0x8a6a3a),Math.cos(a)*3.6,.2,Math.sin(a)*3.6,.08,.6,.08))}break;
    case 5:{const ar=A(mk(G.tor,M(0xf0d8e8,{m:.4,r:.25,e:0xff9ad0,ei:.35}),0,0,0,4.2,4.2,2.2));ar.rotation.y=0;A(mk(G.sph,M(0xf8f0ff,{m:.5,r:.08,e:0xb0d8ff,ei:.7}),0,1.4,0,1.3,1.3,1.3));
      for(let i=0;i<5;i++)A(mk(G.cyl0,M([0xff6aa8,0xff9a6a,0x6affd8,0xb06aff,0xff6aa8][i],{e:[0xff2a78,0xff6a2a,0x2affb8,0x802aff,0xff2a78][i],ei:.6}),Math.cos(i*1.26)*3.4,1.2,Math.sin(i*1.26)*3.4,.22,2.4,.22));break}
    case 6:A(mk(G.box,M(0xd8f0ff,{r:.1,m:.3,e:0x4aa0e0,ei:.5}),0,1,0,2.2,2,1.6));A(mk(G.box,M(0xd8f0ff,{r:.1,m:.3,e:0x4aa0e0,ei:.5}),0,3,-.7,2.2,2.4,.4));
      for(let i=0;i<7;i++){const a=i*.9+.3,h=2.6+(i%3)*1.4,c=A(mk(G.oct,M(0xcfeaff,{r:.08,m:.2,e:0x6ab0e0,ei:.8}),Math.cos(a)*3.6,h/2,Math.sin(a)*3.6,.6,h,.6));c.rotation.z=Math.sin(a)*.15}break;
    case 7:A(mk(G.box,M(0x2a2a30,{m:.8,r:.4}),0,1,0,2.2,1,1.2));A(mk(G.box,M(0x2a2a30,{m:.8,r:.4}),1.3,1.3,0,.8,.4,.8));A(mk(G.box,M(0x3a3438),0,.25,0,1.4,.5,.8));
      A(mk(G.cyl,M(0xff5a10,{e:0xff4000,ei:2.4}),2.6,.36,2,1.1,.08,1.1,false));for(const s of [-1,1]){A(mk(G.cyl0,M(0x1a1416),s*3,2.5,-1.6,.35,5,.35));A(mk(G.box,M(0x1a1416),0,4.9,-1.6,6.6,.5,.6))}break;
    case 8:for(let i=0;i<3;i++){const b=A(mk(G.cone,M(0x9a8ab8,{m:.85,r:.3,e:0x6a4aff,ei:.5}),Math.cos(i*2.09)*2,4+i*1.6,Math.sin(i*2.09)*2,.8,1.4,.8,false));b.userData.bob=i}
      A(mk(G.ico,M(0x3a2a5a,{r:.9,e:0x2a1060,ei:.6}),0,1.4,0,1.4,1.4,1.4));break;
    case 9:A(mk(G.cyl,M(0xe8e4f0,{r:.6}),0,1.3,0,2.6,2.6,2.6));A(mk(new T.SphereGeometry(1,20,10,0,6.283,0,1.5708),M(0xc8d0f0,{m:.6,r:.3}),0,2.6,0,2.6,2.2,2.6));
      {const t=A(mk(G.cyl0,M(0xd8b040,{m:.9,r:.3}),1.2,4.4,0,.3,3.6,.3));t.rotation.z=-.9}for(let i=0;i<6;i++)A(mk(G.oct,gl1,Math.cos(i)*3.6,3.4+Math.sin(i*2)*.6,Math.sin(i)*3.6,.14,.24,.14,false));break;
    case 10:{for(const s of [-1,1])A(mk(G.cyl0,M(0xfff0c0,{m:.7,r:.3}),s*2.4,3,0,.3,6,.3));const top=A(mk(G.tor,M(0xfff0c0,{m:.7,r:.3}),0,6,0,2.4,1.2,.3));top.rotation.x=0;
      for(let i=0;i<7;i++)A(mk(G.cyl0,M(c0,{e:c0,ei:2.2,t:.8}),-1.8+i*.6,3,0,.03,5.4-Math.abs(i-3)*.4,.03,false));break}
  }
  if(kitOf(n))kitOf(n).fit(g,'wahrzeichen',{hide:g.children.filter(m=>m.isMesh)});g.add(glow(c0,10,0,3,0,.35));scene.add(g);addCol(x,z,2.2);
  const bells=g.children.filter(m=>m.userData&&m.userData.bob!==undefined);if(bells.length)animObjs.push({fn(t){for(const b of bells){b.position.y=4+b.userData.bob*1.6+Math.sin(t*1.3+b.userData.bob)*.25;b.rotation.z=Math.sin(t*1.7+b.userData.bob)*.2}}});
  INT.push({x,z:z+3.2,name:d[0]+' '+d[1],pr:'Prüfung',rad:2.6,vis:()=>WLD&&WLD.n===n&&!WLD.cave,talk(){const first=!S.fl['wm'+n];
    say([[d[1],d[2]],['Zotik',first?'Eine Prüfung in drei Runden. Wer sie besteht, bekommt den Schatz des Wahrzeichens.':'Noch eine Runde? Splitter gibt es immer.']],()=>wmStart(n))}})}
function wmStart(n){if(MP.role==='guest'){toast('Nur der Gastgeber startet die Prüfung.');return}if(WM.run||!WLD||WLD.n!==n)return;WM.run={n,wave:0,left:0};wmWave()}
function wmWave(){const r=WM.run,n=r.n,W=[['a','a','a','b'],['b','b','a','a','b'],['m','a','b','b']][r.wave],mult=1.15+r.wave*.1;r.left=0;
  W.forEach((k,i)=>{const key=ED[k+n]?k+n:'a'+n;let x,z,t=0;do{const a=i/W.length*6.283+r.wave,rad=7+Math.random()*2;x=WM.x+Math.cos(a)*rad;z=WM.z+Math.sin(a)*rad}while(blocked(x,z)&&t++<20);
    const e=spawnEnemy(key,x,z);e.wm=1;e.summoned=true;e.st='chase';e.hp=e.max=Math.round(e.max*mult);r.left++});
  banner(WMK[n][1],'Runde '+(r.wave+1)+' von 3');sfx('roar');fxRing(WM.x,WM.z,CHP[n].glowc[0],9,.6)}
function wmKill(e){const r=WM.run;if(!r)return;r.left--;if(r.left>0)return;r.wave++;if(r.wave<3){setTimeout(()=>{if(WM.run===r)wmWave()},1400);toast('✔ Runde '+r.wave+' geschafft');return}
  WM.run=null;const n=r.n,first=!S.fl['wm'+n],g=first?200+n*60:40+n*10;S.fl['wm'+n]=1;S.shards+=g;if(first)S.potions+=2;gainXp(first?80+n*20:20+n*5);sfx('level');
  banner(WMK[n][1]+' bezwungen',first?`💎 +${g} · 2 Tränke`:`💎 +${g}`);saveGame(true)}
const NQ=createQuests({S:()=>S,CHP:()=>CHP,INT:()=>INT,world:()=>WLD?(WLD.cave?12:WLD.n):1,spot:k=>nqSpot(k),marker:(x,z,em)=>nqMarker(x,z,em),say:(...a)=>say(...a),toast:(...a)=>toast(...a),sfx:(...a)=>sfx(...a),banner:(...a)=>banner(...a),gainXp:n=>gainXp(n),saveGame:q=>saveGame(q),spawnEnemy:(k,x,z)=>spawnEnemy(k,x,z),refresh:()=>refreshQuest()});
/* Baustil je Welt: Wandtextur, Dachform (gable Satteldach, pyr Zeltdach, dome Kuppel, flat Flachdach mit Brüstung, spire Turmspitze), Dachtextur, Fensterlicht, Schnee */
const HSTY={1:{w:'plaster',r:'roof',f:'gable'},2:{w:'wood',r:'roof',f:'gable',moss:1},3:{w:'brick',r:'slate',f:'spire'},4:{w:'plaster',r:'sand',f:'dome',win:0xffb050},5:{w:'coral',r:'marble',f:'dome',win:0x8ae8ff},6:{w:'wood',r:'snow',f:'gable',snow:1},
  7:{w:'rock',r:'slate',f:'flat',win:0xff5a1a},8:{w:'stone',r:'slate',f:'spire',win:0xb070ff},9:{w:'marble',r:'marble',f:'dome',win:0xffe8a0},10:{w:'marble',r:'marble',f:'spire',win:0xc8a0ff},11:{w:'rock',r:'slate',f:'spire',win:0xc84aff}};
let HST=HSTY[1];
const PRISM=(()=>{const g=new T.CylinderGeometry(1,1,1,3,1);g.rotateZ(Math.PI/2);g.rotateX(-Math.PI/2);g.computeBoundingBox();const b=g.boundingBox;g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);g.scale(1/(b.max.x-b.min.x),1/(b.max.y-b.min.y),1/(b.max.z-b.min.z));g.computeVertexNormals();return g})();
const DOME=new T.SphereGeometry(1,TOUCH?16:28,TOUCH?8:14,0,Math.PI*2,0,Math.PI/2);
/* Lunaris-Häuser als echte Modelle (Sketchfab CC BY, models/hs, nach Master Sheet 2.0 Nr. 9: Fachwerk, blaue Dächer): Außenhülle über dem begehbaren Haus.
   Draußen sieht man das Modell, drinnen (H.f) den bisherigen Innenraum; Kollision, Tür, Dachklettern und Einrichtung bleiben unverändert. */
const _hsP={};const HSK=(f='hs')=>_hsP[f]||(_hsP[f]=new Promise((res,rej)=>new GLTFLoader().load('models/hs/'+f+'.glb',res,null,rej)).then(g=>{const m={};
  for(const c of [...g.scene.children])if(/^p_?[a-z]+\d/.test(c.name)){c.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;const mt=o.material;if(mt.map)mt.map.anisotropy=TOUCH?4:8;mt.envMapIntensity=.7});zusammen(T,c);m[c.name.replace(/^p_?/,'')]=c}return m}));
const HSKIN_OK=new Set(['home','potions','magic','smith','tavern','church','hall']);
/* Hausmodelle je Welt nach WORLDS_MASTER (models/hs/hs<welt>.glb): Elaris Baum-/Elfenhäuser, Valdoria Fachwerk-Stadt, Solmera Lehmhäuser, Frosthain Schneehütten, Ignara Steintürme/Schmiede, Noctaris Gotik, Astralis/Elyndra/Welt 11 Türme (hs9) */
const WSK={1:{f:'hs',pick:{church:'hs4',tavern:'hs2',smith:'hs3'},home:['hs1','hs3','hs2']},2:{f:'hs2',home:['e1','e2','e3']},3:{f:'hs3',pick:{smith:'v3'},home:['v1','v1','v3']},4:{f:'hs4',home:['s1','s2']},
  6:{f:'hs6',home:['f1','f2'],base:{f2:.4}},7:{f:'hs7',pick:{smith:'i1'},home:['i2','i3','i1'],base:{i3:.5}},8:{f:'hs8',home:['n1','n2']},9:{f:'hs9',home:['t1'],base:{t1:.42}},10:{f:'hs9',home:['t2']},11:{f:'hs9',home:['t3']}};
const hsWorld=HS=>{for(const k in WSK)if(HSTY[k]===HS)return(+k===1||!(WLD&&WLD.mw))&&(+k!==1||HS.f==='gable')?+k:0;return 0};
function houseSkin(H0,g,w,d,h,rh,kind,wn=1,ton,HS){const W=WSK[wn],k=W.pick&&W.pick[kind]||W.home[(Math.abs(Math.round(H0.x*7+H0.z*13)))%W.home.length];const bf=W.base&&W.base[k]||1;
  H0.wm.visible=false;H0.roof.visible=H0.ceil.visible=false;for(const m of H0.wins)m.visible=false;
  const sk=new T.Group();H0.sk=sk;g.add(sk);
  /* Eingang vorn mittig (wie die Kollision): dunkle Türöffnung mit Holzrahmen vor der Fassade */
  const fz=(d+.5)/2+.02,dark=M(0x0c0806,{r:1}),fr=M(0x4a2e1c,{r:.8});sk.add(mk(G.box,dark,0,1.2,fz,1.5,2.4,.06,false));
  for(const sd of [-1,1])sk.add(mk(G.box,fr,sd*.8,1.25,fz+.03,.16,2.55,.12,false));sk.add(mk(G.box,fr,0,2.52,fz+.03,1.76,.16,.12,false));
  /* Märchenwelt mit eigenem Bausatz: das Haus der Welt als Außenhülle (HS.teile, Grundmaß HS.mass) */
  const KB=HS&&HS.teile&&WLD&&kitOf(WLD.n);if(KB){const n=HS.teile[Math.abs(Math.round(H0.x*7+H0.z*13))%HS.teile.length],sx=(w+.5)/HS.mass[0],sz=(d+.5)/HS.mass[1],c=new T.Group();c.position.y=.15;c.scale.set(sx,(sx+sz)/2*(HS.mass[2]||.9),sz);sk.add(c);KB.fit(c,n);renderer.shadowMap.needsUpdate=true;return}
  HSK(W.f).then(m=>{const src=m[k];if(!src||!H0.sk)return;if(wn===10)src.traverse(o=>{if(!o.isMesh||o.material.userData.ig)return;const m=o.material=o.material.clone();m.userData.ig=1;m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{vec3 q=diffuseColor.rgb;float l=dot(q,vec3(.33));diffuseColor.rgb=mix(vec3(pow(l,.5)),pow(q,vec3(.5)),.3)*vec3(1.75,1.8,1.95);}')};m.customProgramCacheKey=()=>'elyndra'});if(wn===8)src.traverse(o=>{if(o.isMesh&&!o.material.userData.ig){o.material.userData.ig=1;o.material.color.setRGB(2.6,2.2,3.2);o.material.emissive.setHex(0x0c0818)}});if(wn===7)src.traverse(o=>{if(!o.isMesh||o.material.userData.ig)return;o.material.userData.ig=1;if(o.material.name!=='Crystal'){o.material.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{vec3 q=diffuseColor.rgb;float d=smoothstep(.02,.22,max(q.g-q.r,(q.b-q.r)*.6)/(max(q.g,q.b)+.004)),l=dot(q,vec3(.35,.5,.35));diffuseColor.rgb=mix(q,l*(q.b>q.g?vec3(2.4,.62,.42):vec3(1.25,.82,.68)),d);}')};o.material.customProgramCacheKey=()=>'ignara';o.material.needsUpdate=true;return}{o.material.map=o.material.emissiveMap=null;o.material.color.setHex(0xff7a30);o.material.emissive.setHex(0xff4a10);o.material.emissiveIntensity=.8;o.material.needsUpdate=true}});const c=src.clone(true),sz=src.userData.size||[1,1,1];if(ton){const tk='ton'+ton;c.traverse(o=>{if(!o.isMesh)return;const u=o.material.userData;if(!u[tk]){const q=u[tk]=o.material.clone();q.userData={ig:1};q.onBeforeCompile=o.material.onBeforeCompile;q.customProgramCacheKey=o.material.customProgramCacheKey;q.color.r*=ton[0];q.color.g*=ton[1];q.color.b*=ton[2]}o.material=u[tk]})}
    const sx=(w+.5)/(sz[0]*bf),sz2=(d+.5)/(sz[2]*bf),sy0=(h+rh+.8)/sz[1],sy=k==='hs4'||sz[1]>1.2?(sx+sz2)/2*.9:Math.max(sy0*.85,Math.min(sy0*1.3,(sx+sz2)/2));
    c.position.set(0,.15,0);c.scale.set(sx,sy,sz2);sk.add(c);renderer.shadowMap.needsUpdate=true}).catch(()=>{H0.wm.visible=true;H0.roof.visible=H0.ceil.visible=true;for(const m of H0.wins)m.visible=true;g.remove(sk);H0.sk=null})}
function house(x,z,w,d,h,wall,roof,ry,opt){
  opt=opt||{};if(opt.grow){w*=1.2;d*=1.2}   /* innen größer als gedacht: Läden bekommen mehr Platz für Einrichtung und Kamera */
  if(opt.kind&&opt.kind!=='home'&&opt.kind!=='casino'&&opt.kind!=='church'&&h<4.8)h+=.9;   /* Läden etwas höher: Platz für die Kamera drinnen */
  const g=new T.Group(),y=hgt(x,z),c=Math.cos(ry),sn=Math.sin(ry);g.position.set(x,y-.2,z);g.rotation.y=ry;
  const HS=opt.hs||(opt.sty&&WLD&&WLD.mw?HSTY[opt.sty]:HST),wm=TX.tri(HS.w,wall,{s:.45,gain:HS.w==='plaster'?1.7:1.5,n:.8,r:.85,e:WLD&&WLD.n===8&&!WLD.mw?0x181030:0x3a2c1e,ei:1,fresh:1}),segs=[],t=.4,H=h+.4,dw=.75;
  const H0={x,z,y,w,d,h,c,s:sn,R:Math.hypot(w,d)/2+1,segs,wm,f:0,roof:null,ceil:null};
  const W2=(lx,lz)=>[x+lx*c+lz*sn,z-lx*sn+lz*c];
  const solid=(lx,lz,hx,hz)=>{const q=W2(lx,lz);segs.push({wx:q[0],wz:q[1],hx,hz})};
  const wallBox=(lx,lz,sx,sz,hy,y0)=>{g.add(mk(G.box,wm,lx,y0+hy/2,lz,sx,hy,sz))};
  /* Wände: hinten, links, rechts, vorn mit Türöffnung (Tür vorn, +z) */
  wallBox(0,-d/2+t/2,w,t,H,0);solid(0,-d/2+t/2,w/2,t/2);
  for(const sd of [-1,1]){wallBox(sd*(w/2-t/2),0,t,d,H,0);solid(sd*(w/2-t/2),0,t/2,d/2)}
  for(const sd of [-1,1]){const cx=sd*(w/2+dw)/2,hx=(w/2-dw)/2;wallBox(cx,d/2-t/2,hx*2,t,H,0);solid(cx,d/2-t/2,hx,t/2)}
  wallBox(0,d/2-t/2,dw*2,t,H-2.4,2.4);
  const stone=TX.tri('stone',0xb2a8a2,{s:.5,gain:2}),trim=TX.tri('wood',0xf2dfba,{s:.8,gain:1.6});
  g.add(mk(G.box,stone,0,.03,0,w+.22,.22,d+.22,false));
  for(const sx of [-1,1])for(const sz of [-1,1])g.add(mk(G.box,trim,sx*(w/2-.14),H*.5,sz*(d/2-.14),.2,H-.28,.2,false));
  /* Türrahmen und offenes Türblatt */
  const wd=M(0x4a2e1c).clone();H0.fm=wd;for(const sd of [-1,1])g.add(mk(G.box,wd,sd*(dw+.05),1.2,d/2-t/2,.12,2.4,t+.06,false));g.add(mk(G.box,wd,0,2.45,d/2-t/2,dw*2+.2,.12,t+.06,false));
  const leaf=mk(G.box,wd,-dw-.1,1.2,d/2+.4,.1,2.3,.8,false);g.add(leaf);const wins=[];
  g.add(mk(G.box,stone,0,.08,d/2+.43,dw*2.35,.16,.9,false));
  /* Boden, Decke, Dach */
  g.add(mk(G.box,M(0x7a5a3a,{r:.9,e:0x2a1a0c,ei:1}),0,.17,0,w-.2,.1,d-.2,false));
  const ceil=mk(G.box,M(0x5a4636,{r:.9}),0,h+.15,0,w-.2,.12,d-.2,false);g.add(ceil);H0.ceil=ceil;
  const roofGroup=new T.Group(),rmat=TX.tri(HS.r,HS.snow?0xf4f8ff:roof,{s:.6,gain:HS.snow?1.2:1.9,r:.7,e:0x14142a,ei:1});
  if(HS.f==='gable'){const rh=Math.min(w,d)*.42+.6,ax=w>=d;const rf=mk(PRISM,rmat,0,h+.2,0,ax?w+.9:d+.9,rh,ax?d+.9:w+.9);if(!ax)rf.rotation.y=Math.PI/2;roofGroup.add(rf);
    if(HS.moss)roofGroup.add(mk(PRISM,M(0x3a6a2a,{r:1}),0,h+.2+rh*.02,0,ax?w+.95:d+.95,rh*.35,ax?d+.98:w+.98,false));
    const gw=TX.tri(HS.w,wall,{s:.45,gain:1.5,n:.8,r:.85});const ge=mk(PRISM,gw,0,h+.2,0,ax?w-.05:d-.05,rh-.25,ax?d-.05:w-.05,false);if(!ax)ge.rotation.y=Math.PI/2;roofGroup.add(ge);
    if(HS.snow)for(let k=0;k<5;k++)roofGroup.add(mk(G.box,M(0xf4f8ff,{r:.9}),(k-2)*(w/5),h+.15,d/2+.45,w/5-.1,.16-.03*(k%2),.2,false));}
  else if(HS.f==='dome'){roofGroup.add(mk(G.box,rmat,0,h+.3,0,w+.5,.25,d+.5));const r0=Math.min(w,d)*.42;roofGroup.add(mk(DOME,rmat,0,h+.42,0,r0,r0*.9,r0));roofGroup.add(mk(G.cone,M(0xd8b040,{m:.8,r:.3}),0,h+.42+r0*.9,0,.15,.9,.15,false));}
  else if(HS.f==='flat'){roofGroup.add(mk(G.box,rmat,0,h+.3,0,w+.4,.3,d+.4));for(const sx of [-1,1])roofGroup.add(mk(G.box,rmat,sx*(w/2+.1),h+.75,0,.3,.7,d+.4));for(const sz of [-1,1])roofGroup.add(mk(G.box,rmat,0,h+.75,sz*(d/2+.1),w+.4,.7,.3));}
  else{const sp=HS.f==='spire',rf=mk(G.cone,rmat,0,h+.2+h*(sp?.6:.28),0,(w/Math.SQRT2)*1.22,h*(sp?1.2:.56),(d/Math.SQRT2)*1.22);rf.rotation.y=Math.PI/4;roofGroup.add(rf);}
  const fascia=M(0xd0b899,{r:.9});
  for(const sx of [-1,1])roofGroup.add(mk(G.box,fascia,sx*(w/2+.16),h+.23,0,.12,.13,d+.58,false));
  for(const sz of [-1,1])roofGroup.add(mk(G.box,fascia,0,h+.23,sz*(d/2+.16),w+.58,.13,.12,false));
  if(HS.f==='pyr'||HS.f==='spire')roofGroup.add(mk(G.oct,M(0xe4c594,{m:.35,r:.4}),0,h+h*(HS.f==='spire'?1.2:.56)+.27,0,.22,.35,.22,false));
  g.add(roofGroup);H0.roof=roofGroup;
  /* Fenster */
  for(const sd of [-1,1])for(const m of [mk(G.box,M(HS.win||WARM,{e:HS.win||WARM,ei:1.1}),sd*w*.32,h*.62,d/2+.04,.8,.9,.05,false),mk(G.box,M(0x5a3a26),sd*w*.32,h*.62,d/2+.02,1.05,1.15,.04,false),mk(G.box,M(0xf4dec0),sd*w*.32,h*.62-.61,d/2+.1,1.2,.12,.25,false)]){g.add(m);wins.push(m)}
  const frame=M(0xf4dec0,{r:.86}),shutter=M(0x5a6a79,{r:.85});
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const y=h*.62,z=sz*d*.25,x=sx*(w/2+.06);
    for(const m of [mk(G.box,frame,x,y,z,.07,1.15,1.06,false),mk(G.box,M(WARM,{e:WARM,ei:.7}),x+sx*.045,y,z,.08,.82,.83,false),mk(G.box,frame,x+sx*.1,y,z,.1,.055,.85,false),mk(G.box,frame,x+sx*.09,y-.61,z,.25,.12,1.22,false),mk(G.box,shutter,x+sx*.02,y,z+sz*.68,.11,1.05,.22,false)]){g.add(m);wins.push(m)}
  }
  const winG=new T.Group();for(const m of wins){g.remove(m);winG.add(m)}g.add(winG);mergeStatic(winG);H0.wins=[winG];
  if(opt.chimney){const cm=mk(G.box,M(0x5a5a6a),w*.25,h+.9,-d*.2,.9,2,.9);g.add(cm);g.add(glow(0xff7a2a,3.4,w*.25,h+2.1,-d*.2,.7))}
  /* Einrichtung */
  const Y=.22,wood=M(0x6a4a30,{r:.85}),wood2=M(0x4a3020,{r:.9}),cloth=M(opt.cloth||0xb84a4a,{r:.95}),sheet=M(0xe8e0d0,{r:.95});
  const box=(m,lx,ly,lz,sx,sy,sz)=>g.add(mk(G.box,m,lx,Y+ly+sy/2,lz,sx,sy,sz));
  const table=(lx,lz,tw,td)=>{box(wood,lx,.75,lz,tw,.1,td);for(const a of [-1,1])for(const b of [-1,1])box(wood2,lx+a*(tw/2-.1),0,lz+b*(td/2-.1),.1,.75,.1);solid(lx,lz,tw/2,td/2)};
  const stool=(lx,lz)=>{box(wood,lx,.3,lz,.45,.08,.45);box(wood2,lx,0,lz,.12,.3,.12)};
  const barrel=(lx,lz)=>{g.add(mk(G.cyl,M(0x7a5232,{r:.8}),lx,Y+.5,lz,.42,1,.42));g.add(mk(G.cyl,M(0x3a2a22,{m:.5,r:.5}),lx,Y+.5,lz,.44,.12,.44,false));solid(lx,lz,.42,.42)};
  const lamp=(lx,ly,lz,sz)=>{g.add(mk(G.sph0,M(0xffd890,{e:0xffc060,ei:2}),lx,ly,lz,.12,.15,.12,false));g.add(glow(0xffc060,sz||2.4,lx,ly,lz,.7*(opt.dim||1)))};
  const bed=(lx,lz)=>{box(wood2,lx,0,lz,1.1,.35,2.0);box(cloth,lx,.35,lz+.1,1.0,.18,1.7);box(sheet,lx,.35,lz-.8,.8,.16,.38);solid(lx,lz,.55,1.0)};
  const rug=(lx,lz,col)=>g.add(mk(G.cyl,M(col,{r:1}),lx,Y+.02,lz,1.3,.03,1.3,false));
  const cup=(lx,lz,cw)=>{box(wood2,lx,0,lz,cw,1.9,.5);for(let k=0;k<4;k++)box(M([0xb84a4a,0x4a7ab8,0x4aa86a,0xd8b04a][k]),lx-cw*.3+k*cw*.2,.95,lz+.26,.14,.4,.05);solid(lx,lz,cw/2,.25)};
  const kind=opt.kind||'home';
  if(kind==='tavern'){
    box(wood2,-.6,0,-d/2+t+.45,w-3.2,1.1,.8);box(M(0x8a6a44),-.6,1.1,-d/2+t+.45,w-3,.1,.95);solid(-.6,-d/2+t+.45,(w-3)/2,.5);
    barrel(w/2-t-.6,-d/2+t+.6);barrel(w/2-t-1.55,-d/2+t+.6);barrel(w/2-t-.6,-d/2+t+1.6);
    table(-w/2+t+1.4,.5,1.5,.9);stool(-w/2+t+.7,1.4);stool(-w/2+t+2.1,1.4);stool(-w/2+t+1.4,-.4);
    table(w/2-t-1.8,.9,1.5,.9);stool(w/2-t-2.5,1.8);stool(w/2-t-1.1,1.8);
    for(let k=0;k<3;k++)g.add(mk(G.cyl,M(0xd8c8a8),-2.2+k*1.4,Y+1.2,-d/2+t+.45,.09,.18,.09,false));
    lamp(-w/4,h-.3,0,3);lamp(w/4,h-.3,.6,3);rug(0,.9,0x7a2f3a);
  }else if(kind==='smith'){
    const fx=w/2-t-.55;box(M(0x6a6a72,{r:.9}),fx,0,-.9,1.0,1.0,1.7);solid(fx,-.9,.5,.85);
    box(M(0xff6a2a,{e:0xff5a1a,ei:1.8}),fx,1.0,-.9,.8,.1,1.4);g.add(glow(0xff7a2a,3.2,fx,Y+1.35,-.9,.8));
    box(M(0x2a2a30,{m:.6,r:.4}),fx-1.5,0,.4,.5,.5,.8);box(M(0x2a2a30,{m:.6,r:.4}),fx-1.5,.5,.4,.7,.18,1.0);solid(fx-1.5,.4,.4,.55);
    box(wood2,-w/2+t+.2,.9,-d/2+t+.15,w*.35,.12,.18);for(let k=0;k<4;k++)box(M(0xb8c0d0,{m:.8,r:.3}),-w/2+t+1+k*.55,1.0,-d/2+t+.15,.07,.8,.05);
    bed(-w/2+t+.85,-d/2+t+1.2);table(-w/2+t+1.7,1.0,1.3,.8);stool(-w/2+t+1.7,1.9);lamp(0,h-.3,0,2.8);rug(-.4,.5,0x4a4a6a);
  }else if(kind==='home'&&opt.moebel){
    /* Zuhause: echte Möbelmodelle (KayKit) statt Kisten */
    const fp=(nm,lx,lz,ry2,want,sol)=>{const pr=KK.prop(nm);if(!pr)return;pr.visible=false;g.add(pr);if(sol)solid(lx,lz,sol[0],sol[1]);const f=()=>{const b=new T.Box3().setFromObject(pr);if(b.isEmpty())return setTimeout(f,250);const sz=b.getSize(new T.Vector3());pr.scale.multiplyScalar(want/Math.max(.1,sz.x,sz.z));pr.position.set(lx,.22,lz);pr.rotation.y=ry2;pr.visible=true};f()};
    rug(-.2,.6,opt.rug||0x8a2f3a);lamp(0,h-.3,0,2.4);
    fp('bed_floor',-w/2+t+1.1,-d/2+t+1.4,0,2.1,[.9,1.1]);fp('table_medium_decorated_A',w/2-t-1.5,.3,Math.PI/2,1.7,[.9,.9]);fp('chair',w/2-t-2.6,.3,-Math.PI/2,.8);fp('chair',w/2-t-.5,.3,Math.PI/2,.8);
    fp('shelves',w/2-t-.45,-d/2+t+1.3,-Math.PI/2,1.4,[.4,.8]);fp('candle_triple',w/2-t-1.5,.3,0,.3);
  }else if(kind==='home'){
    bed(-w/2+t+.7,-d/2+t+1.15);table(w/2-t-1.2,.4,1.3,.85);stool(w/2-t-1.9,1.3);stool(w/2-t-.5,1.3);cup(w/2-t-1.4,-d/2+t+.3,1.4);
    rug(-.2,.6,opt.rug||0x8a2f3a);lamp(0,h-.3,0,2.4);
  }
  if(TOWN.has(kind))TOWN.build(kind,{g,roofGroup,box,table,stool,barrel,lamp,rug,cup,solid,W2,w,d,h,t,Y,x,y,z,ry,H0,roof,wm});
  if(opt.chest){const q=W2(-w/2+t+.7,d/2-t-.8),o={id:opt.chest.id,x:q[0],z:q[1],m:makeChest(),reward:opt.chest.reward,pr:'Truhe öffnen'};o.m.position.set(q[0],y+.02,q[1]);o.m.rotation.y=ry+.4;scene.add(o.m);chests.push(o);solid(-w/2+t+.7,d/2-t-.8,.5,.4)}
  mergeStatic(roofGroup);mergeStatic(g,new Set([roofGroup,ceil,winG]));scene.add(g);colRect(x,z,w,d,ry);HOUSES.push(H0);if(opt.ar)H0.ar=1;houseClimb(H0,HS.f,w,d,h,y);
  {const wn=HS.skin||hsWorld(HS);if(wn&&(!opt.ar||HS.teile)&&!opt.noSkin&&HSKIN_OK.has(opt.kind||'home')&&!/[?&]noskin/.test(location.search))houseSkin(H0,g,w,d,h,Math.min(w,d)*.42+.6,opt.kind||'home',wn,HS.ton,HS)}
  const gl=glow(WARM,5,x+Math.sin(ry)*d/2,y+1.6,z+Math.cos(ry)*d/2,.35*(opt.dim||1));scene.add(gl);return g;
}
/* Aussichtsturm je Welt: innen eine Wendeltreppe bis zur Plattform (Truhe oben), Form und Dach je Welt verschieden */
const TWR=[];const TWS={1:{w:0x6a6c8c,t:'stone',r:'cone',rc:0x4a5ac8,gl:0x8ab0ff},2:{w:0x8a7458,t:'wood',r:'cone',rc:0x3a6a3a,gl:0xa0ff8a,moss:1},3:{w:0x9a9aa8,t:'brick',r:'spire',rc:0x3a3e4e,gl:0xffd890},4:{w:0xd8b880,t:'plaster',r:'dome',rc:0xd8a040,gl:0xffb050},
  5:{w:0x70c8c0,t:'coral',r:'shell',rc:0xf0e8e0,gl:0x8ae8ff},6:{w:0xc8d8e8,t:'stone',r:'cone',rc:0xf4f8ff,gl:0x9ae0ff,ice:1},7:{w:0x3a3030,t:'rock',r:'forge',rc:0x2a2020,gl:0xff5a1a},8:{w:0x4a4258,t:'stone',r:'spire',rc:0x2a1e3a,gl:0xb070ff},
  9:{w:0xe8e0f0,t:'marble',r:'ring',rc:0xd8c8ff,gl:0xffe8a0},10:{w:0xd0c8f0,t:'marble',r:'crystal',rc:0xc8a0ff,gl:0xc8a0ff}};
/* Skyline-Türme (Valdoria): fünf Bauarten statt gleicher Kästen – Stufenturm, Rundturm, Giebelhaus mit Turmspitze, Uhrturm, Zwillingsturm */
const SKYM={};function skyTower(bg,k,w,d,hb,C){const wc=[0xc8687a,0xb8606a,0x8a5888,0x7a6a5a,0xd87868][k],wm=SKYM[wc]||(SKYM[wc]=TX.tri(k===3?'plaster':'brick',wc,{s:.5,gain:k===3?2.6:8})),rm=SKYM.r||(SKYM.r=TX.tri('slate',0x5a6a92,{s:.6,gain:2.2})),lit=SKYM.l||(SKYM.l=M(0xffc060,{e:0xffa030,ei:1.1})),trim=M(C.hub[2]);
  const win=(y0,ww,dd,h)=>{for(let j=0;j<Math.floor(h/3);j++)bg.add(mk(G.box,lit,0,y0+2+j*3,dd/2+.03,ww*.6,.7,.05,false))};
  if(k===0){let y=0,ww=w,dd=d;for(let i=0;i<3;i++){const hh=hb*[.5,.3,.2][i];bg.add(mk(G.box,wm,0,y+hh/2,0,ww,hh,dd));win(y,ww,dd,hh);bg.add(mk(G.box,trim,0,y+hh+.2,0,ww+.4,.4,dd+.4));y+=hh+.4;ww*=.72;dd*=.72}bg.add(mk(G.cone,rm,0,y+1.5,0,ww*.6,3,dd*.6))}
  else if(k===1){const r=Math.min(w,d)/2;bg.add(mk(G.cyl,wm,0,hb/2,0,r,hb,r));win(0,r*1.4,r*2,hb);bg.add(mk(G.cyl,trim,0,hb+.3,0,r+.35,.6,r+.35));bg.add(mk(G.cone,rm,0,hb+.6+r*1.1,0,r+.5,r*2.2,r+.5))}
  else if(k===2){bg.add(mk(G.box,wm,0,hb*.3,0,w,hb*.6,d));win(0,w,d,hb*.6);bg.add(mk(G.cone,rm,0,hb*.6+1.6,0,w*.72,3.2,d*.72));const tw=Math.min(w,d)*.35;bg.add(mk(G.box,wm,w*.3,hb*.6+hb*.2,d*.3,tw,hb*.4,tw));bg.add(mk(G.cone,rm,w*.3,hb+1.8,d*.3,tw*.75,3.6,tw*.75))}
  else if(k===3){bg.add(mk(G.box,wm,0,hb/2,0,w*.8,hb,d*.8));win(0,w*.8,d*.8,hb*.7);{const c=mk(G.cyl,M(0xf4ead0,{e:0xffe0a0,ei:.9}),0,hb-1.6,d*.4+.05,1.3,.12,1.3,false);c.rotation.x=Math.PI/2;bg.add(c)}bg.add(mk(G.box,wm,0,hb+1.4,0,w*.55,2.8,d*.55));bg.add(mk(G.cone,rm,0,hb+4.2,0,w*.5,3,d*.5))}
  else{const tw=w*.38;for(const s of [-1,1]){const hh=hb*(s<0?1:.82);bg.add(mk(G.box,wm,s*w*.3,hh/2,0,tw,hh,d*.7));win(0,tw,d*.7,hh);bg.add(mk(G.cone,rm,s*w*.3,hh+1.6,0,tw*.7,3.2,d*.5))}bg.add(mk(G.box,trim,0,hb*.55,0,w*.3,.6,d*.4))}}
function lookTower(n,x,z,face){const TQ={n,x,z,face};TWR.push(TQ);const S0=TWS[n]||TWS[1],y=hgt(x,z),g=new T.Group(),R=3.6,Ht=11.2,th=.5,wm=TX.tri(S0.t,n===8?0xb0a0d0:S0.w,{s:.45,gain:1.7,n:.7,e:n===8?0x181030:0x2a2018,ei:1}),st=TX.tri('stone',0xb8b0a4,{s:.6,gain:1.8});
  g.position.set(x,y,z);scene.add(g);TQ.g=g;const NS=20,gap=.34;
  for(let i=0;i<NS;i++){const a=i/NS*6.283,da=Math.abs(Math.atan2(Math.sin(a-face),Math.cos(a-face)));const sx=Math.sin(a)*R,sz=Math.cos(a)*R,seg=2*R*Math.sin(Math.PI/NS)+.08;
    const hb=da<gap?Ht+1.2-2.8:Ht+1.2,yb=da<gap?2.8:0;const m=mk(G.box,wm,sx,yb+hb/2,sz,seg,hb,th);m.rotation.y=a;g.add(m);
    if(da>=gap)addCol(x+sx,z+sz,.55);if(i%2&&da>.6){const wy=3.2+(i%4)*2.2;const wn=mk(G.box,M(S0.gl,{e:S0.gl,ei:1.2}),sx*1.01,wy,sz*1.01,.5,.9,th+.06,false);wn.rotation.y=a;g.add(wn)}
    if(i%2===0){const c=mk(G.box,wm,sx,Ht+1.75,sz,seg*.7,.9,th+.1);c.rotation.y=a;g.add(c)}}
  g.add(mk(G.box,st,0,.04,0,R*2,.12,R*2,false));
  /* Wendeltreppe: Stufen zu Fuß begehbar (0,4 m), letzte Stufe knapp unter der Plattform */
  const N=Math.ceil((Ht-.4)/.4),a0=face+1.1,rs=2.25;for(let k=0;k<N;k++){const a=a0+k*.42,yy=.4*(k+1),sx=Math.sin(a)*rs,sz=Math.cos(a)*rs;const m=mk(G.box,st,sx,yy-.16,sz,1.7,.32,1.05);m.rotation.y=a+Math.PI/2;g.add(m);clbDisc(x+sx,z+sz,y+yy,.85)}
  const aEnd=a0+(N-1)*.42,hole=2.1,hc=aEnd-.6;{const fm=new T.Mesh(new T.CylinderGeometry(R-.1,R-.1,.3,28,1,false,hc+hole*.5,6.283-hole),st);fm.position.set(0,Ht-.05,0);g.add(fm)}clbAdd({x,z,rd:1,hx:R-.35,hz:R-.35,y:y+.4*(N+1),f:(lx,lz)=>{const a=Math.atan2(lx,lz),d=Math.atan2(Math.sin(a-hc),Math.cos(a-hc));return Math.abs(d)<hole*.5&&Math.hypot(lx,lz)>1.3?-50:0}});
  g.add(mk(G.cyl,st,0,Ht/2,0,.45,Ht,.45));addCol(x,z,.5);addCol(x,z,R-.2,-1e9);   /* Innenraum frei halten (spätere Deko/Gegner nicht hinein, Zotik läuft durch) */   /* Mittelsäule */
  /* Dach je Welt (über vier Pfeilern) */
  const rm=TX.tri(S0.r==='dome'||S0.r==='ring'?'marble':'slate',S0.rc,{s:.6,gain:1.6}),top=Ht+2.2;for(const q of [.785,2.356,3.927,5.498])g.add(mk(G.cyl,wm,Math.sin(q)*(R-.4),top+1.4,Math.cos(q)*(R-.4),.22,2.8,.22));
  const roofY=top+2.8;
  if(S0.r==='cone')g.add(mk(G.cone,rm,0,roofY+2.2,0,R+.6,4.4,R+.6));
  else if(S0.r==='spire'){g.add(mk(G.cone,rm,0,roofY+3.4,0,R+.3,6.8,R+.3));g.add(mk(G.cyl,M(0xd8c070,{m:.6,r:.3}),0,roofY+7.3,0,.06,1.2,.06,false))}
  else if(S0.r==='dome'){g.add(mk(G.sph,rm,0,roofY,0,R+.4,R*.9,R+.4));g.add(mk(G.cone,M(0xd8a040,{m:.6,r:.3}),0,roofY+R*.9+.5,0,.3,1.2,.3,false))}
  else if(S0.r==='shell'){for(let i=0;i<7;i++){const a=i/7*6.283,m=mk(G.sph,rm,Math.sin(a)*1.4,roofY+.6,Math.cos(a)*1.4,1.3,2.6,.5);m.rotation.y=a;m.rotation.x=-.5;g.add(m)}g.add(mk(G.sph,M(0xffe0f0,{e:0x804060,ei:.6}),0,roofY+2,0,.7,.7,.7,false))}
  else if(S0.r==='forge'){g.add(mk(G.box,rm,0,roofY+.3,0,R*2,.6,R*2));g.add(mk(G.cyl,rm,1.6,roofY+2,1.6,.6,3.4,.6));g.add(glow(0xff5a1a,6,1.6,roofY+4,1.6,.7))}
  else if(S0.r==='ring'){const rg=new T.Mesh(new T.TorusGeometry(R+.6,.22,8,40),M(S0.rc,{e:S0.gl,ei:1.4}));rg.rotation.x=Math.PI/2;rg.position.y=roofY+1;g.add(rg);g.add(mk(G.sph,M(0xffffff,{e:S0.gl,ei:2}),0,roofY+1.6,0,.8,.8,.8,false))}
  else if(S0.r==='crystal'){for(let i=0;i<5;i++){const a=i/5*6.283;g.add(mk(G.cone,M(S0.rc,{e:S0.gl,ei:1.2,r:.2}),Math.sin(a)*1.3*(i?1:0),roofY+2.6+(i?0:1.6),Math.cos(a)*1.3*(i?1:0),.7,i?4:6.5,.7))}}
  else g.add(mk(G.box,rm,0,roofY+.2,0,R*2,.4,R*2));
  if(S0.moss)for(let i=0;i<6;i++){const a=i*1.05;g.add(mk(G.sph,M(0x3a6a2a),Math.sin(a)*R,Ht*.3+i*1.3,Math.cos(a)*R,.9,.5,.9,false))}
  if(S0.ice)for(let i=0;i<10;i++){const a=i*.63;g.add(mk(G.cone,M(0xe8f8ff,{e:0x6ab0d0,ei:.4,r:.2}),Math.sin(a)*(R+.1),Ht+.6,Math.cos(a)*(R+.1),.14,-1.2,.14,false))}
  g.add(glow(S0.gl,5,0,Ht+1.2,0,.45));
  mergeStatic(g);
  const id='tw'+n,o={id,x,z:z,m:makeChest(true),reward:{shards:60+12*n,potions:2},pr:'Truhe öffnen',py:y+.4*(N+1)};o.m.position.set(x+Math.sin(aEnd+3.14)*1.9,y+.4*(N+1)+.05,z+Math.cos(aEnd+3.14)*1.9);o.x=o.m.position.x;o.z=o.m.position.z;if(S.chests[id])o.m.visible=false;scene.add(o.m);chests.push(o);
  return g}
function towerSpot(n,blk,h,cands){for(const [cx,cz] of cands)for(let t=0;t<30;t++){const a=t*.9,r=t?3+t*.5:0,x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r,y=h(x,z);let ok=colFree(x,z,5.2);
    for(let k=0;k<36&&ok;k++){const q=k/12*6.283,rq=[4.6,3,1.5][k/12|0],qx=x+Math.sin(q)*rq,qz=z+Math.cos(q)*rq;if(blk(qx,qz)||Math.abs(h(qx,qz)-y)>.5)ok=false}if(!ok)continue;
    const pa=Math.atan2(cx-x,cz-z);for(let j=0;j<8;j++){const f=pa+(j%2?1:-1)*Math.ceil(j/2)*.785;let fo=true;for(const d of [5,6.5,8]){const qx=x+Math.sin(f)*d,qz=z+Math.cos(f)*d;if(blk(qx,qz)||!colFree(qx,qz,.9)||Math.abs(h(qx,qz)-y)>.7)fo=false}if(fo)return [x,z,f]}}return null}
function houseClimb(H0,f,w,d,h,y){if(f==='spire')return;const B={x:H0.x,z:H0.z,c:H0.c,s:H0.s,hx:w/2+.4,hz:d/2+.4,y:y+h};H0.top=y+h+.2;
  if(f==='gable'){const rh=Math.min(w,d)*.42+.6,ax=w>=d,hw=(ax?d:w)/2+.45;B.f=(lx,lz)=>Math.max(0,rh*(1-Math.abs(ax?lz:lx)/hw))}
  else if(f==='flat'){B.y=y+h+.25}else if(f==='dome'){const r0=Math.min(w,d)*.42;B.y=y+h+.22;B.f=(lx,lz)=>{const q=(lx*lx+lz*lz)/(r0*r0);return q<1?.9*r0*Math.sqrt(1-q):0}}
  else{const hh=h*.56;B.f=(lx,lz)=>hh*Math.max(0,1-Math.max(Math.abs(lx)/(w/2+.4),Math.abs(lz)/(d/2+.4)))}clbAdd(B)}
function updHouses(dt){let cur=null;
  for(const H of HOUSES){const dx=pl.x-H.x,dz=pl.z-H.z,lx=dx*H.c-dz*H.s,lz=dx*H.s+dz*H.c;H.in=Math.abs(lx)<H.w/2-.2&&Math.abs(lz)<H.d/2-.2&&!(H.top!=null&&pl.y>H.top-.5);if(H.in)cur=H;if(H.sk){const iv=H.f>0||H.in;if(H.iv!==iv){H.iv=iv;for(const o of H.sk.parent.children)if(o!==H.sk&&o!==H.roof&&o!==H.ceil&&!H.wins.includes(o))o.visible=iv}}
    /* Drinnen bleibt der Raum geschlossen: Wände, Decke und Fenster stehen undurchsichtig, die Kamera bleibt im Raum (siehe camIn unten) */
    const tg=H.in?1:0;if(H.f!==tg){H.f=tg;if(H.sk){H.sk.visible=!tg;H.wm.visible=!!tg;H.roof.visible=H.ceil.visible=!!tg&&false;H.ceil.visible=!!tg}else{for(const m of H.wins)m.visible=true;H.roof.visible=true;H.ceil.visible=true}}}
  inH=cur;houseL.intensity+=((cur?1.0:0)-houseL.intensity)*Math.min(1,dt*7);if(cur)houseL.position.set(cur.x,cur.y+cur.h-.5,cur.z)}
function lantern(x,z){const y=hgt(x,z),g=new T.Group();g.position.set(x,y,z);g.add(mk(G.cyl0,M(0x3a2a22),0,1.1,0,.07,2.2,.07));g.add(mk(G.sph0,M(0xffd890,{e:0xffc060,ei:2}),0,2.3,0,.22,.28,.22,false));const gl=glow(0xffc060,3.2,0,2.3,0,.75);g.add(gl);scene.add(g);addCol(x,z,.2);
  const K=WLD?KT:LUNA;if(K){const ry=x>(WLD?0:PATHX(z))?Math.PI:0;K.fit(g,'laterne',{s:1.2,ry,hide:[g.children[0],g.children[1]]});gl.position.set(Math.cos(ry)*.79,2.42,0);gl.scale.set(2.6,2.6,1);gl.material.opacity=.6}}
const fountain=(function(){
  const g=new T.Group();g.position.set(0,hgt(0,0),0);
  g.add(mk(G.cyl,M(0x8d93b0,{r:.6}),0,.3,0,3.2,.6,3.2));g.add(mk(G.cyl,M(0x2aa8c4,{e:0x1a90b8,ei:.35,r:.15,t:.85}),0,.6,0,2.8,.06,2.8,false));
  g.add(mk(G.cyl,M(0x9aa0be),0,1.1,0,.45,1.2,.45));
  const cr=mk(G.oct,M(0x6ad0ff,{e:0x2a8cff,ei:1.8,r:.2}),0,2.5,0,.42,.8,.42);g.add(cr);g.add(glow(0x5ad0ff,4,0,2.5,0,.45));
  const L=new T.PointLight(0x58c8ff,.4,26,1.5);L.position.set(0,3,0);g.add(L);scene.add(g);addCol(0,0,2.8);
  LUNA.fit(g,'brunnen',{hide:g.children.filter(m=>m.isMesh)});LUNA.platz(scene,0,0,3.1,11.5);LUNA.weg(scene,PATHX,10.9,42,2.1);LUNA.weg(scene,PATHX,-146,-10.9,2.1);
  animObjs.push({fn(t){cr.rotation.y=t*.8;cr.position.y=2.5+Math.sin(t*1.6)*.12}});return g;
})();
house(-13,9,7,6,3.6,0xe9d6b8,0x5a6ec8,.35,{chest:{id:'h1',reward:{shards:15}}});
house(15,10,8,6,3.8,0xd9c1a0,0x6a58c0,-.3,{kind:'potions',grow:1});
house(-17,-10,7,6,3.6,0xe4cdb0,0x2a9a9a,.5,{kind:'magic',grow:1,chest:{id:'h2',reward:{potions:1,shards:10}}});
house(18,-10,8,7,3.8,0xc9b8a0,0x7a4a4a,-.45,{chimney:1,kind:'smith',grow:1});   /* Boros Schmiede */
house(-16,28,9,6,3.8,0xe9d6b8,0x4aa88a,.35,{kind:'tavern',grow:1,chest:{id:'h3',reward:{shards:25}}});house(17,30,8,13,5.2,0xe8e2d8,0x5a6ec8,-.4,{kind:'church'});                  /* Taverne */
const WORKSHOP=(function(){ /* Professoriums Werkstatt: Kuppel */
  const x=-27,z=-16,y=hgt(x,z),g=new T.Group();g.position.set(x,y,z);
  g.add(mk(G.cyl,M(0xd8cfc0),0,1.8,0,4.4,3.6,4.4));g.add(mk(G.sph,M(0xb98a4a,{m:.8,r:.35}),0,3.6,0,4.5,2.6,4.5));
  g.add(mk(G.cyl,M(0xb98a4a,{m:.8,r:.35}),3.2,2.2,0,.3,4.4,.3));
  g.add(mk(G.box,M(0x4fe8ff,{e:0x2ad8f0,ei:1.6}),0,1.6,4.37,1.3,2.2,.1,false));g.add(glow(0x4fe8ff,7,0,2.6,5,.65));
  g.add(mk(G.sph,M(0x4fe8ff,{e:0x2ad8f0,ei:1.4}),0,5.8,0,.55,.55,.55,false));g.add(glow(0x4fe8ff,5,0,7.9,0,.8));LUNA.fit(g,'werkstatt',{hide:g.children.filter(m=>m.isMesh)});
  scene.add(g);addCol(x,z,4.4);return g})();
/* Luftschiff Nautilux */
const airship=(function(){
  const g=new T.Group();g.position.set(-46,26,-34);
  g.add(mk(G.sph,M(0xe9e0cc,{r:.6}),0,6,0,9,3.6,3.6));g.add(mk(G.box,M(0x6a4a30),0,1.2,0,6.5,1.2,2.2));
  g.add(mk(G.sph,M(0xb98a4a,{m:.8,r:.3}),0,3.2,0,.35,2.6,.35));
  A(g,mk(G.cone,M(0x3b6ee0),-9.4,6,0,1.2,3,1.2)).rotation.z=Math.PI/2;
  const sail=mk(G.box,M(0x3fc8ff,{e:0x2090d0,ei:.7}),5.8,3.2,0,.15,3,3.8,false);sail.rotation.z=.3;g.add(sail);
  g.add(glow(0x4fe8ff,6,0,.4,0,.7));LUNA.fit(g,'luftschiff',{hide:g.children.filter(m=>m.isMesh)});
  scene.add(g);animObjs.push({fn(t){g.position.y=26+Math.sin(t*.5)*1.4;g.rotation.y=-.5+Math.sin(t*.2)*.1;g.rotation.z=Math.sin(t*.45)*.03}});return g})();
for(const [x,z] of [[-5,10],[5,10],[-6,-5],[6,-6],[-4,-30],[4,-33],[-6,-70]]){lantern(x+PATHX(z)*(z<-20?1:0),z)}
/* Marktplatz: Stände, Mondbanner, Bänke, Blumenkübel (Kollision passend, Wege und Türen bleiben frei) */
for(const [n,x,z,ry,cr,sc] of [['stand',-8.6,5.2,1.05,1.5],['stand',9.4,-6.6,-.95,1.5],['banner',-3.4,-14.2,0,.3],['banner',3.4,-14.2,Math.PI,.3],['banner',-4.4,13.2,0,.3],['banner',4.4,13.2,Math.PI,.3],['bank',-9.6,-4.6,Math.PI/2+.45,.7],['bank',7.6,8.4,-2.4,.7],['kuebel',-4.9,-9.4,0,.5],['kuebel',4.9,-9.4,0,.5],['kuebel',-9.9,.6,0,.5],['kuebel',9.9,.2,0,.5],['kuebel',2.6,10.6,0,.5]]){
  const g=new T.Group();g.position.set(x,hgt(x,z),z);g.rotation.y=ry;scene.add(g);LUNA.fit(g,n,{s:sc||1});addCol(x,z,cr)}
/* Mondtor am Waldrand */
(function(){const z=-46,x=PATHX(z),y=hgt(x,z),g=new T.Group();g.position.set(x,y,z);
  for(const s of [-1,1]){g.add(mk(G.cyl0,M(0x8e93ae),s*4,3,0,.9,6,.9));g.add(mk(G.oct,M(0x6ad0ff,{e:0x2a8cff,ei:1.6}),s*4,6.6,0,.5,.8,.5));addCol(x+s*4,z,1)}
  g.add(mk(G.box,M(0x8e93ae),0,6.2,0,9.4,.8,1.1));LUNA.fit(g,'tor',{s:1.7,y:-.55,hide:g.children.filter(m=>m.isMesh)});g.add(mk(G.torus||G.tor,M(0xc8e4ff,{e:0x6ab0ff,ei:1.5}),0,7.4,0,1.3,1.3,1.3,false));g.add(glow(0x7ab8ff,9,0,7.4,0,.55));scene.add(g)})();
/* Risstor zur Höhle */
const RIFT=(function(){const z=-150,x=0,y=hgt(x,z),g=new T.Group();g.position.set(x,y,z);
  for(const s of [-1,1]){const p=mk(G.cone0,M(0x55507a,{f:1}),s*6.5,5,0,2.6,10,2.6);p.rotation.z=-s*.12;g.add(p);addCol(x+s*6.5,z,1.5)}
  const ring=mk(G.tor,M(0xa66cff,{e:0x8a4cff,ei:2}),0,5.4,0,5.2,5.6,5.2,false);g.add(ring);
  const sw=mk(new T.CircleGeometry(1,28),new T.MeshBasicMaterial({color:0x9a6cff,transparent:true,opacity:.45,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}),0,5.4,0,4.6,5,1,false);g.add(sw);g.add(glow(0xa070ff,12,0,5.4,-1.5,.4));
  const L=new T.PointLight(0xa070ff,1.1,30,1.6);L.position.set(0,5,3);g.add(L);scene.add(g);
  animObjs.push({fn(t){ring.rotation.z=t*.4;sw.material.opacity=.35+Math.sin(t*2)*.1}});return g})();
{ const L=new T.PointLight(0x5a8cff,1.8,60,1.3);L.position.set(ARENA.x,6,ARENA.z);scene.add(L);}
/* schwebende Inseln + Schloss + Lichtsäule */
function island(x,y,z,r,opt){opt=opt||{};const g=new T.Group();g.position.set(x,y,z);
  A(g,mk(G.cone0,M(0x6d6a86,{f:1}),0,-r*.7,0,r,r*1.5,r)).rotation.x=Math.PI;
  g.add(mk(G.cyl,M(0x3f9d70),0,.3,0,r*1.02,.8,r*1.02));g.add(mk(G.cyl,M(0x7d6a52),0,-.2,0,r*1.0,.5,r*1.0));
  for(let i=0;i<(opt.trees??4);i++){const a=WR()*6.28,d=WR()*r*.7;g.add(mk(G.cyl0,M(0x4a3328),Math.cos(a)*d,1.4,Math.sin(a)*d,.3,2,.3));g.add(mk(G.ico,M(pick(LEAF),{e:0x0a3a40,ei:.5}),Math.cos(a)*d,3,Math.sin(a)*d,1.5,1.2,1.5))}
  for(let i=0;i<5;i++){const a=WR()*6.28;A(g,mk(G.oct,M(0x6ab0ff,{e:0x2a6cff,ei:1.5}),Math.cos(a)*r*.2,-r*(.6+WR()*.8),Math.sin(a)*r*.2,.5,1.2,.5,false)).position.x*=3}
  mergeStatic(g);LUNA.fit(g,'insel',{s:r,hide:[...g.children]});scene.add(g);const ph=WR()*6.28;animObjs.push({fn(t){g.position.y=y+Math.sin(t*.35+ph)*1.2;g.rotation.y=t*.02}});return g}
for(const [x,y,z,r] of [[-120,52,-250,22],[110,70,-300,28],[-60,95,-360,18],[190,58,-170,20],[-190,64,-120,24],[40,120,-420,30],[150,95,-380,16],[-230,80,-260,20],[0,48,-330,14]])island(x,y,z,r);
(function castle(){const g=island(72,80,-330,40,{trees:6});
  LUNA.fit(g,'schloss',{s:.86,y:1});g.add(glow(0xffc46a,60,0,34,3,.3));return g})();
{ const beam=new T.Mesh(new T.CylinderGeometry(4,9,1200,18,1,true),new T.MeshBasicMaterial({color:0x4aa8ff,transparent:true,opacity:.28,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));beam.position.set(-90,500,-420);scene.add(beam);
  const gr=new T.Group();gr.position.set(-90,120,-420);for(let i=0;i<22;i++){const a=WR()*6.28,d=wr(18,52),s=wr(3,9);const m=mk(G.box,M(0x6a6c8c,{f:1}),Math.cos(a)*d,wr(-30,60),Math.sin(a)*d,s,s*wr(.6,1.4),s,false);m.rotation.set(WR()*3,WR()*3,WR()*3);gr.add(m)}gr.add(glow(0x7ac4ff,120,0,0,0,.6));mergeStatic(gr);scene.add(gr);
  animObjs.push({fn(t){gr.rotation.y=t*.03;beam.material.opacity=.24+Math.sin(t*.7)*.05}});}

/* ================= Partikel ================= */
const PMAX=700;
const pGeo=new T.BufferGeometry(),pPos=new Float32Array(PMAX*3),pCol=new Float32Array(PMAX*4),pSize=new Float32Array(PMAX);
pGeo.setAttribute('position',new T.BufferAttribute(pPos,3));pGeo.setAttribute('col',new T.BufferAttribute(pCol,4));pGeo.setAttribute('size',new T.BufferAttribute(pSize,1));
const pMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{k:{value:400}},
  vertexShader:'attribute vec4 col;attribute float size;varying vec4 c;uniform float k;void main(){c=col;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*k/-mv.z;gl_Position=projectionMatrix*mv;}',
  fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,d);gl_FragColor=vec4(c.rgb,c.a*a);}'});
const pts=new T.Points(pGeo,pMat);pts.frustumCulled=false;scene.add(pts);
const PA=[];let pHead=0;
for(let i=0;i<PMAX;i++){PA.push({l:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,ml:1,r:1,g:1,b:1,s:1,g0:0})}
function emit(x,y,z,color,n,spd,life,size,grav,up){_c.set(color);for(let i=0;i<n;i++){const p=PA[pHead];pHead=(pHead+1)%PMAX;const a=Math.random()*6.283,e=Math.random()*2-1,q=Math.sqrt(1-e*e),v=spd*(.4+Math.random()*.6);
  p.x=x;p.y=y;p.z=z;p.vx=Math.cos(a)*q*v;p.vz=Math.sin(a)*q*v;p.vy=e*v+(up||0);p.l=p.ml=life*(.6+Math.random()*.6);p.r=_c.r;p.g=_c.g;p.b=_c.b;p.s=size*(.6+Math.random()*.8);p.g0=grav||0}}
function updParticles(dt){for(let i=0;i<PMAX;i++){const p=PA[i];if(p.l>0){p.l-=dt;p.vy-=p.g0*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const k=Math.max(p.l/p.ml,0);pPos[i*3]=p.x;pPos[i*3+1]=p.y;pPos[i*3+2]=p.z;pCol[i*4]=p.r;pCol[i*4+1]=p.g;pCol[i*4+2]=p.b;pCol[i*4+3]=k;pSize[i]=p.s*(.4+k*.6)}else{pSize[i]=0;pCol[i*4+3]=0}}
  pGeo.attributes.position.needsUpdate=pGeo.attributes.col.needsUpdate=pGeo.attributes.size.needsUpdate=true;pMat.uniforms.k.value=innerHeight*.62}

/* Glühwürmchen (GPU, wrap-around um den Spieler) */
const FF=TOUCH?220:420,ffGeo=new T.BufferGeometry(),ffP=new Float32Array(FF*3),ffC=new Float32Array(FF*3);
for(let i=0;i<FF;i++){ffP[i*3]=WR()*100;ffP[i*3+1]=WR()*14;ffP[i*3+2]=WR()*100;const c=_c.set(pick([0x6affd8,0xffe27a,0x8ac8ff,0xffa8f0]));ffC[i*3]=c.r;ffC[i*3+1]=c.g;ffC[i*3+2]=c.b}
ffGeo.setAttribute('position',new T.BufferAttribute(ffP,3));ffGeo.setAttribute('col',new T.BufferAttribute(ffC,3));
const ffMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},cen:{value:new T.Vector3()},k:{value:400}},
  vertexShader:'attribute vec3 col;varying vec3 c;varying float f;uniform float t;uniform vec3 cen;uniform float k;void main(){vec3 p=position;p.x+=sin(t*.5+p.y*3.)*1.5;p.z+=cos(t*.43+p.x)*1.5;p.y+=sin(t*.8+p.x*2.)*.8;vec3 w=vec3(100.,14.,100.);p=mod(p-cen+w*.5,w)-w*.5+cen;p.y=cen.y-1.+mod(position.y+sin(t*.3+position.x)*2.,14.);c=col;f=.55+.45*sin(t*2.+position.x*7.);vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=min((.5+f*.4)*k/-mv.z,k*.024);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'varying vec3 c;varying float f;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,d);gl_FragColor=vec4(c*1.4,a*f);}'});
const fireflies=new T.Points(ffGeo,ffMat);fireflies.frustumCulled=false;scene.add(fireflies);
const POL=createPolish({scene,TOUCH,curCh:()=>curCh}),AMB=createAmbient(),RAYU=createRays({scene,TOUCH,curCh:()=>curCh});

/* ================= Figuren (nach Master-Sheets) ================= */
const SMILE=new T.TorusGeometry(1,.14,6,12,Math.PI);
function makeSword(len){len=len||1;const g=new T.Group();
  g.add(mk(G.cyl0,M(0x4a2e1c,{r:.6}),0,.08,0,.032,.17,.032));
  g.add(mk(G.box,M(0xb98a4a,{m:.8,r:.35}),0,.17,0,.22,.04,.06));
  g.add(mk(G.oct,M(0x3a8cff,{e:0x2a7cff,ei:2.2,r:.2}),0,.17,.035,.045,.06,.03,false));
  const bl=mk(G.box,M(0xaab6c8,{m:.85,r:.28}),0,.52*len,0,.08,.7*len,.024);g.add(bl);
  g.add(mk(G.cone0,M(0xaab6c8,{m:.85,r:.28}),0,.52*len+.35*len+.06,0,.058,.14,.02));
  g.add(mk(G.box,M(0x5ab0ff,{e:0x3a9cff,ei:1.4}),0,.52*len,.013,.022,.62*len,.01,false));
  return g}
const WPNS=createWeapons({T,M,mk,G,glow});
function makeFox(){return buildFox({T,M,glow,makeSword,mergeChar,mergeStatic,TOUCH})}

function makeMira(){
  const root=new T.Group(),body=new T.Group();root.add(body);
  const SK=M(0xf6d5c4,{r:.7}),HR=M(0x3f86f0,{r:.55}),HD=M(0x1f4fb8,{r:.55}),NV=M(0x1d2a6a,{r:.7}),WT=M(0xf4f6ff,{r:.7}),BR=M(0x5a3a26,{r:.7}),GD=M(0xe8c060,{r:.3,m:.8,e:0xe8c060,ei:.4});
  const P={root,body,legs:[],arms:[]};
  for(const s of [-1,1]){const l=new T.Group();l.position.set(s*.1,.56,0);l.add(mk(G.cyl,WT,0,-.14,0,.075,.3,.075));l.add(mk(G.cyl,BR,0,-.4,0,.09,.2,.09));l.add(mk(G.sph,BR,0,-.5,.05,.095,.07,.15));body.add(l);P.legs.push(l)}
  body.add(mk(G.cone,NV,0,.58,0,.36,.46,.36));body.addm(mk(G.tor,WT,0,.36,0,.36,.36,.36)).rotation.x=Math.PI/2;
  body.add(mk(G.sph,WT,0,.92,0,.17,.2,.13));body.add(mk(G.sph,NV,0,.82,.01,.18,.12,.14));
  body.add(mk(G.sph,GD,0,.99,.115,.03,.03,.02,false));
  for(const s of [-1,1]){const a=new T.Group();a.position.set(s*.2,1.02,0);a.add(mk(G.sph,WT,0,0,0,.075,.075,.075));a.add(mk(G.cyl,SK,0,-.17,0,.045,.3,.045));a.add(mk(G.sph,SK,0,-.33,0,.05,.05,.05));body.add(a);P.arms.push(a)}
  const cape=mk(G.box,NV,0,.82,-.17,.44,.78,.03);cape.rotation.x=.06;body.add(cape);const em=mk(G.tor,GD,0,.92,-.19,.07,.07,.07,false);body.add(em);
  const head=new T.Group();head.position.set(0,1.28,0);body.add(head);P.head=head;
  head.add(mk(G.sph,SK,0,0,0,.2,.215,.2));
  for(const s of [-1,1]){head.add(mk(G.sph,M(0xffffff),s*.075,-.005,.17,.05,.062,.03,false));head.add(mk(G.sph,M(0x3a8cff,{e:0x2a6cff,ei:.9}),s*.075,-.005,.185,.036,.052,.02,false));head.add(mk(G.sph,M(0xffffff,{e:0xffffff}),s*.068,.015,.2,.01,.01,.008,false));
    head.add(mk(G.sph,M(0xffa8b0,{t:.6}),s*.12,-.07,.15,.04,.025,.02,false));const sd=mk(G.cone,HR,s*.19,-.16,.02,.07,.55,.07);sd.rotation.z=s*.05;head.add(sd)}
  head.add(mk(G.sph,DK2(),0,-.09,.19,.02,.01,.01,false));
  head.add(mk(G.sph,HR,0,.03,-.05,.25,.26,.23));
  for(let i=0;i<5;i++){const a=(i-2)*.38;const b=mk(G.sph,HR,Math.sin(a)*.14,.14,Math.cos(a)*.13+.02,.085,.1,.06);b.rotation.z=-a;head.add(b)}
  const back=mk(G.cone,HD,0,-.35,-.1,.27,.95,.2);head.add(back);P.hairBack=back;
  const hp=mk(G.tor,GD,.17,.17,.13,.07,.07,.07,false);head.add(hp);head.add(mk(G.oct,M(0xb06cff,{e:0x9a4cff,ei:1.8}),.2,.17,.15,.04,.055,.03,false));head.add(glow(0xb08cff,.6,.2,.17,.15,.8));
  const staff=new T.Group();staff.position.set(.0,-.3,.06);staff.add(mk(G.cyl0,BR,0,.3,0,.022,1.5,.022));staff.add(mk(G.sph,M(0x58b8ff,{e:0x2a8cff,ei:2.2}),0,1.08,0,.1,.1,.1,false));staff.add(glow(0x58b8ff,1.4,0,1.08,0,.9));staff.add(mk(G.tor,GD,0,.98,0,.11,.11,.11,false));P.arms[1].add(staff);
  root.scale.setScalar(1.08);mergeChar(P);anime(root);return AF.dress(P,'mira',{cast:1})}
function DK2(){return M(0x2a1c16)}

function makeProf(){
  const root=new T.Group(),body=new T.Group();root.add(body);
  const SK=M(0xe9b89c,{r:.75}),WH=M(0xf2efe6,{r:.9}),CT=M(0xe6e0d0,{r:.8}),BR=M(0x5a3a26,{r:.7}),BZ=M(0xb98a4a,{r:.35,m:.8}),CY=M(0x4fe8ff,{e:0x2ad8f0,ei:1.7});
  const P={root,body,legs:[],arms:[]};
  for(const s of [-1,1]){const l=new T.Group();l.position.set(s*.13,.6,0);l.add(mk(G.cyl,M(0x3a3a50),0,-.2,0,.1,.42,.1));l.add(mk(G.cyl,BR,0,-.46,0,.12,.2,.12));l.add(mk(G.sph,BR,0,-.56,.06,.125,.08,.19));body.add(l);P.legs.push(l)}
  body.add(mk(G.cyl,CT,0,.8,0,.28,.98,.24));const c2=mk(G.cyl,CT,0,.5,0,.36,.5,.3);body.add(c2);
  body.addm(mk(G.tor,BR,0,.78,0,.3,.3,.26)).rotation.x=Math.PI/2;body.add(mk(G.box,BZ,0,.78,.27,.08,.08,.03,false));
  body.add(mk(G.sph,CT,0,1.14,0,.31,.14,.26));
  for(const s of [-1,1]){const a=new T.Group();a.position.set(s*.34,1.08,0);a.add(mk(G.cyl,CT,0,-.2,0,.09,.4,.09));a.add(mk(G.cyl,BZ,0,-.4,0,.1,.1,.1));a.add(mk(G.sph,BR,0,-.48,0,.08,.08,.08));body.add(a);P.arms.push(a)}
  const bp=new T.Group();bp.position.set(0,.95,-.3);bp.add(mk(G.cyl,BZ,0,0,0,.2,.5,.16));bp.add(mk(G.sph,CY,0,0,-.14,.1,.1,.07,false));bp.add(glow(0x4fe8ff,1.3,0,0,-.2,.9));bp.add(mk(G.cyl0,BZ,.18,.15,0,.04,.5,.04));body.add(bp);
  const head=new T.Group();head.position.set(0,1.42,0);body.add(head);P.head=head;
  head.add(mk(G.sph,SK,0,0,0,.2,.22,.19));head.add(mk(G.sph,M(0xd9a088),0,-.02,.18,.045,.05,.04,false));
  for(const s of [-1,1]){head.add(mk(G.sph,M(0xffffff),s*.07,.02,.16,.04,.04,.025,false));head.add(mk(G.sph,M(0x3a2a22),s*.07,.02,.18,.02,.025,.015,false));const b=mk(G.box,WH,s*.07,.09,.17,.08,.02,.03,false);b.rotation.z=s*.25;head.add(b)}
  head.add(mk(G.sph,WH,0,-.15,.1,.17,.14,.12));head.add(mk(G.sph,WH,-.07,-.07,.18,.08,.035,.04,false));head.add(mk(G.sph,WH,.07,-.07,.18,.08,.035,.04,false));
  for(let i=0;i<9;i++){const a=i/9*6.28;head.add(mk(G.sph,WH,Math.cos(a)*.17,.1+Math.sin(i*1.7)*.05,Math.sin(a)*.14-.05,.1,.1,.1))}
  head.add(mk(G.sph,WH,0,.2,0,.17,.1,.15));
  const gg=new T.Group();gg.position.set(0,.16,.13);gg.rotation.x=-.2;for(const s of [-1,1]){gg.add(mk(G.tor,BZ,s*.085,0,0,.075,.075,.075));gg.add(mk(new T.CircleGeometry(1,16),CY,s*.085,0,.01,.062,.062,1,false))}head.add(gg);
  head.addm(mk(G.tor,BR,0,.12,-.02,.2,.2,.2)).rotation.x=Math.PI/2;
  root.scale.setScalar(1.12);mergeChar(P);anime(root);return AF.dress(P,'prof',{cast:1})}

/* Begleiter als KayKit-Figuren, Farben nach Master-Sheet (Rollen siehe KK.recolor) */
/* RiCARDO (RicoReWi) nach Foto: nach oben gestylte braune Haare, Vollbart, Septum, Kreuz-Ohrring links, lila Shirt, Kopfhörer um den Hals */
function ricoDeco(P) { const hb = P.bones.head; if (!hb) return; const g = new T.Group(); hb.add(g);
  const col = h => new T.Color(h).convertSRGBToLinear(), M = h => new T.MeshToonMaterial({ color: col(h) });
  const HAIR = M(0x4a2a12), BEARD = M(0x3e2412), BK = M(0x1a171c), PU = M(0x8a40c8), MET = new T.MeshStandardMaterial({ color: col(0xe0e4ec), metalness: .9, roughness: .25 });
  const add = (geo, m, x, y, z, rx, ry, rz, sx, sy, sz) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx || 0, ry || 0, rz || 0); if (sx) o.scale.set(sx, sy, sz); g.add(o); return o; };
  const cone = new T.ConeGeometry(1, 1, 5), ball = new T.SphereGeometry(1, 12, 8);
  // nach oben gestylte Haare: Spitzen auf dem Oberkopf, vorn höher
  for (const [x, z, h, r, rx, rz] of [[0, .36, .3, .1, .45, 0], [-.14, .32, .26, .09, .4, .3], [.14, .32, .26, .09, .4, -.3], [-.06, .18, .3, .1, .2, .12], [.07, .18, .3, .1, .2, -.12], [-.2, .14, .22, .09, .15, .45], [.2, .14, .22, .09, .15, -.45], [0, .02, .26, .1, 0, 0], [-.12, -.08, .2, .09, -.15, .25], [.12, -.08, .2, .09, -.15, -.25]])
    add(cone, HAIR, x, .84 + h * .4, z, rx, 0, rz, r * 1.15, h * 1.3, r * 1.15);
  // Vollbart: Kinn und Kieferlinie bis zu den Ohren
  add(ball, BEARD, 0, .13, .45, -.25, 0, 0, .17, .1, .065);
  for (const s of [-1, 1]) { add(ball, BEARD, s * .19, .16, .42, -.15, s * .55, 0, .12, .09, .06); add(ball, BEARD, s * .27, .18, .38, -.1, s * .8, 0, .1, .1, .06); add(ball, BEARD, s * .1, .14, .45, -.2, s * .3, 0, .12, .09, .06); add(ball, BEARD, s * .33, .23, .31, 0, s * 1.05, 0, .09, .11, .06); add(ball, BEARD, s * .37, .27, .25, 0, s * 1.2, 0, .07, .1, .055); add(ball, BEARD, s * .4, .3, .18, 0, s * 1.35, 0, .06, .1, .05); }
  // Septum-Piercing unter der Nase
  add(new T.TorusGeometry(.028, .008, 6, 14), MET, 0, .27, .58, .2, 0, 0);
  // Kreuz-Ohrring am linken Ohr
  const ear = new T.Group(); ear.position.set(.47, .32, .04); g.add(ear); const bx = new T.BoxGeometry(1, 1, 1);
  { const r = new T.Mesh(new T.TorusGeometry(.022, .006, 5, 10), BK); r.position.y = -.01; ear.add(r); }
  for (const [w, h, y] of [[.024, .13, -.1], [.075, .024, -.07]]) { const m = new T.Mesh(bx, BK); m.scale.set(w, h, .018); m.position.y = y; ear.add(m); }
  // Kopfhörer um den Hals (Radiomacher)
  add(new T.TorusGeometry(.36, .03, 6, 22, Math.PI), BK, 0, -.02, .02, Math.PI * .5 + .25, 0, 0);
  for (const s of [-1, 1]) add(new T.CylinderGeometry(.11, .11, .08, 14), PU, s * .36, -.02, .06, 0, 0, Math.PI / 2);
  P.deco = g; }
const CAST_KK={mira:['ad_ma',/Hat/,{r:'staff'},{hair:0x4a86f0,top:0xc8d8ff,top2:0x22336e,pants:0x22336e,eye:0x6a9af0},1.62],
  lyra:['ad_ma',/Hat/,{r:'staff'},{hair:0xff9ad0,top:0x2e2c4a,top2:0x6a2aa8,pants:0x2a2638,eye:0x8a4ac8},1.6],
  nia:['ad_ro',/^$/,{l:'bow_withString'},{hair:0x6ac05a,top:0xa8c878,top2:0x4a6a2a,pants:0x4a6a2a,eye:0x3a8a3a},1.56],
  rovan:['ad_kn',/Helmet|Visor/,{r:'sword_1handed',l:'shield_badge_color'},{hair:0x7a4a2a,top:0x5a78b0,top2:0x2a3a5a,pants:0x4a3424,eye:0x6a4a2a},1.82],
  prof:['ad_ra',/Quiver/,{r:'crossbow_1handed'},{hair:0xf4f4f4,top:0xefe4c8,top2:0xb98a4a,pants:0x5a4030},1.74],
  kael:['ad_rh',/Mask/,{r:'dagger',l:'dagger'}],mirael:['ad_ma',/Hat/,{r:'staff'}],toren:['ad_kn',/Helmet|Visor/,{r:'hammer_A'}],eryn:['ad_ma',/Hat/,{r:'spellbook_open'}],aera:['ad_ro',/^$/,{r:'staff_A'}],
  rico:['ad_ra',/Cape|Quiver/,{deco:P=>ricoDeco(P)},{hair:0x3a2414,shirt:0x6a34a8,top:0x3a2a22,top2:0x2a2232,pants:0x2a3040,eye:0x4a3020},1.78]};
/* Nebenrollen aus dem Figuren-Baukasten: Typ (vk_*), Höhe, Breite, Waffen, Farben (Haut, Haar, Oberteil, Unterkleid, Hose/Rock, Borte) */
const VK_CAST={garrik:['m2',1.88,1.14,{r:'hammer_B'},[0xd99a70,0x8a3a1c,0xa03a2a,0xd8c0a0,0x3a2a2a,0xd8a050]],little:['m2',2,1.18,{r:'staff'},[0xe0a880,0x5a3a22,0x4a6a3a,0xd8c8a0,0x4a3a2a,0xb09050]],
  stella:['f3',1.62,1,{},[0xf6d0b0,0xe8b050,0xc83a7a,0xfff0f4,0x7a2a6a,0xf0c850]],dame:['f6',1.66,1,{},[0xf6d8c2,0xa8c8e8,0x3a8ac0,0xeaf6ff,0x3a8ac0,0xd8e8f8]],schatzmeister:['m3',1.72,1,{},[0xecbb92,0x9a9288,0x3a5a4a,0xf0eadc,0x2a2a34,0xe8c050]]};
/* Gefährten nach Master Sheet (models/vf, vfig.js, tools/zotik-figuren); Kleidung, Umhang und Ausrüstung stecken im Modell */
const VF_CAST={mira:1,lyra:1,nia:1,rovan:1,prof:1,kael:1,toren:1,mirael:1,eryn:1,aera:1,rico:1};
const VKP=c=>Object.fromEntries(['skin','hair','top','top2','pants','trim'].map((k,i)=>[k,c[i]])),VKB=t=>t[0]==='f'?['ad_ma',/Hat|Cape/]:['ad_ba',/^$/],NOVF=/[?&]novf/.test(location.search);
function vkChar(t,h,wide,hold,col){const q=VKB(t),P=KK.char(q[0],{h,hide:q[1],tint:col[2],tk:.22,...hold,...(NOVF?{}:{vf:'vk_'+t,vfPal:VKP(col),vfHand:1,vfWide:wide})});return{root:P.root,kk:P}}
function kkCast(id){if(VK_CAST[id])return vkChar(...VK_CAST[id]);const c=CAST_KK[id]||CAST_KK.rovan,g=c[3]?null:GLOOK[id],pal=c[3]||{hair:g.hair,top:g.cloth,top2:g.cape||g.cloth2,pants:g.cloth2,eye:g.eye};
  const P=KK.char(c[0],{h:c[4]||1.66*(g&&g.sc||1),hide:c[1],pal,...c[2],...(VF_CAST[id]&&!NOVF?{vf:id,vfDeco:null,deco:null}:{})});return{root:P.root,kk:P}}
function makeVillager(o){
  // Stilisierte Figuren passend zu Zotik: großer Kopf mit Augen, Brauen, Mund und Wangen, Frisuren, Gürtel, Stiefel
  const root=new T.Group(),body=new T.Group();root.add(body);
  const hs=o.hs??(((o.cloth*7+(o.hair||0)*3+(o.cloth2||0))>>>0)%5);
  const SK=M(o.skin||0xeab898,{r:.7}),CL=M(o.cloth,{r:.8}),CL2=M(o.cloth2||0x5a3a26,{r:.85}),HR=M(o.hair||0x5a3a26,{r:.75}),BT=M(0x4a3426,{r:.7}),BELT=M(0x3a2a1e,{r:.6,m:.2});
  const P={root,body,legs:[],arms:[]},w=o.wide||1;
  for(const s of [-1,1]){const l=new T.Group();l.position.set(s*.12,.55,0);l.add(mk(G.cyl,CL2,0,-.2,0,.11,.42,.11));l.add(mk(G.cyl,BT,0,-.42,.01,.12,.16,.12));l.add(mk(G.sph,BT,0,-.5,.06,.13,.07,.18));body.add(l);P.legs.push(l)}
  body.add(mk(G.sph,CL2,0,.66,0,.25*w,.17,.21*w));                                  // Hüfte
  body.add(mk(G.sph,CL,0,.9,0,.27*w,.3,.22*w));                                     // Oberkörper
  body.add(mk(G.cyl,BELT,0,.7,0,.27*w,.06,.22*w));body.add(mk(G.box,M(0xd8b860,{m:.6,r:.3}),0,.7,.215*w,.07,.06,.02));
  {const k=mk(G.tor,CL2,0,1.13,0,.13,.13,.08);k.rotation.x=Math.PI/2;body.add(k)}     // Kragen
  if(o.apron)body.add(mk(G.box,M(o.apron),0,.74,.2*w,.3*w,.46,.03));
  if(o.cape)body.add(mk(G.box,M(o.cape,{r:.8}),0,.82,-.2*w,.42*w,.62,.03));
  for(const s of [-1,1]){const a=new T.Group();a.position.set(s*.3*w,1.04,0);a.add(mk(G.sph,CL,0,0,0,.1,.1,.1));a.add(mk(G.cyl,CL,0,-.16,0,.075,.3,.075));a.add(mk(G.cyl,CL2,0,-.3,0,.08,.05,.08));a.add(mk(G.sph,SK,0,-.37,0,.07,.075,.07));body.add(a);P.arms.push(a)}
  const head=new T.Group();head.position.set(0,1.42,0);body.add(head);P.head=head;
  head.add(mk(G.sph,SK,0,0,0,.25,.25,.23));head.add(mk(G.cyl,SK,0,-.2,0,.07,.1,.07));
  const EYE=M(o.eye||[0x3a6ac8,0x4a8a3a,0x7a4a22,0x5a3a8a][hs%4],{r:.3});
  for(const s of [-1,1]){
    head.add(mk(G.sph,M(0xffffff,{r:.3}),s*.09,.01,.2,.055,.07,.03,false));
    head.add(mk(G.sph,EYE,s*.09,0,.222,.038,.05,.02,false));
    head.add(mk(G.sph,M(0x161018),s*.09,0,.232,.02,.028,.012,false));
    head.add(mk(G.sph,M(0xffffff,{e:0xffffff,ei:.6}),s*.08,.025,.24,.012,.012,.008,false));
    const br=mk(G.box,HR,s*.09,.1,.215,.07,.014,.012,false);br.rotation.z=s*(o.stern?-.25:.12);head.add(br);
    head.add(mk(G.sph,M(0xf09a9a,{r:.9}),s*.15,-.07,.18,.04,.022,.01,false))}
  head.add(mk(G.sph,M(0xe0a088,{r:.7}),0,-.04,.235,.022,.02,.02,false));
  head.add(mk(G.sph,M(0x7a2e34),0,-.105,.212,.04,.016,.012,false));
  if(o.beard)head.add(mk(G.sph,HR,0,-.16,.12,.17,.14,.11));
  if(o.hood){head.add(mk(G.sph,CL,0,.06,-.03,.29,.28,.27));head.add(mk(G.sph,HR,0,.12,.14,.2,.08,.1))}
  else if(!o.bald){head.add(mk(G.sph,HR,0,.08,-.03,.265,.23,.25));head.add(mk(G.sph,HR,0,.15,.12,.2,.08,.13));   // Haar + Pony
    if(hs===1)head.add(mk(G.sph,HR,0,.02,-.27,.09,.12,.09));                                                   // Zopfansatz
    if(hs===1)head.add(mk(G.cone,HR,0,-.18,-.3,.07,.3,.07));                                                   // Pferdeschwanz
    if(hs===2)for(const s of [-1,1])head.add(mk(G.sph,HR,s*.22,-.12,-.04,.08,.24,.1));                         // lange Strähnen
    if(hs===3)head.add(mk(G.sph,HR,0,.26,-.1,.12,.11,.12));                                                     // Dutt
    if(hs===4)for(let i=0;i<5;i++){const c=mk(G.cone,HR,(i-2)*.09,.25,-.02,.06,.16,.06);c.rotation.z=(i-2)*-.3;head.add(c)}}  // Stachelhaare
  if(o.hat){head.add(mk(G.cyl,CL2,0,.2,0,.32,.03,.32));head.add(mk(G.cone,CL2,0,.36,0,.2,.3,.2))}
  if(o.pack){const pk=mk(G.box,M(0x7a5a30),0,.95,-.28,.4,.5,.22);body.add(pk)}
  root.scale.setScalar(o.sc||1);mergeChar(P);anime(root);return o.look?AF.dress(P,o.look,{cast:1}):P}

function makeFelli(){
  const root=new T.Group(),b=new T.Group();root.add(b);
  const GL=M(0x9be05a,{r:.9,e:0x1a3a08,ei:.3}),G2=M(0xd0f08a,{r:.9,e:0x2a3a10,ei:.3}),DKG=M(0x4a8a2a,{r:.9}),LF=M(0x5cc04a,{r:.6,e:0x14400e,ei:.4}),LF2=M(0x86e060,{r:.6,e:0x1a5010,ei:.4});
  b.add(mk(G.sph,GL,0,.32,0,.34,.3,.3));b.add(mk(G.sph,G2,0,.26,.18,.2,.17,.14));
  /* Gesicht: große glänzende Augen mit Lichtpunkten, rosa Wangen, kleines Lächeln */
  for(const s of [-1,1]){b.add(mk(G.sph,M(0x16200f,{r:.2}),s*.12,.4,.27,.065,.08,.04,false));b.add(mk(G.sph,M(0xffffff,{e:0xffffff,ei:1}),s*.105,.425,.305,.02,.02,.012,false));b.add(mk(G.sph,M(0xffffff,{e:0xffffff,ei:1}),s*.135,.38,.3,.01,.01,.008,false));
    b.add(mk(G.sph,M(0xff9a8a,{r:.9,e:0x802a20,ei:.25}),s*.2,.31,.25,.05,.03,.02,false));
    b.add(mk(G.sph,DKG,s*.14,.03,.07,.1,.06,.14));
    const ar=mk(G.sph,GL,s*.34,.27,.06,.07,.1,.07);ar.rotation.z=-s*.6;b.add(ar);   /* Ärmchen */
    const ear=mk(G.cone0,LF,s*.2,.58,-.02,.1,.3,.05);ear.rotation.z=-s*.75;b.add(ear);const ev=mk(G.cone0,LF2,s*.2,.58,.0,.04,.22,.03);ev.rotation.z=-s*.75;b.add(ev)}   /* Blatt-Ohren */
  b.add(mk(G.sph,M(0x16200f,{r:.5}),0,.31,.29,.028,.012,.012,false));   /* Nase */
  const sm=mk(G.cyl0,M(0x16200f,{r:.5}),0,.275,.285,.05,.012,.012,false);sm.rotation.z=Math.PI/2;b.add(sm);
  /* Blattschopf mit roter Beere und Schwanzblatt */
  for(let i=0;i<5;i++){if(i==2){b.add(mk(G.sph0,M(0xe0382b,{r:.3,e:0x601010,ei:1}),0,.67,0,.09,.09,.09));continue}const l=mk(G.cone0,i%2?LF:LF2,(i-2)*.1,.62,0,.06,.3,.04);l.rotation.z=(2-i)*.45;b.add(l)}
  const tl=mk(G.cone0,LF,0,.18,-.36,.1,.32,.04);tl.rotation.x=-1.9;b.add(tl);
  b.add(glow(0xb8ff7a,.5,0,.4,0,.35));mergeStatic(b);coat(T,root,[[GL,furMat(T,0x9be05a,{len:.05,dens:64,root:.8,tip:.95})],[G2,furMat(T,0xd0f08a,{len:.05,dens:64,root:.85,tip:.95})]],TOUCH?4:6);return {root,body:b}}

/* ---------- Gegner ---------- */
function makeRiftling(){const neu=TFX().make('rissling',0x6a4ad0,false);if(neu)return neu;const root=new T.Group(),b=new T.Group();root.add(b);
  b.add(mk(G.oct,M(0x9a5cff,{e:0x7a3cff,ei:1.7,r:.2}),0,0,0,.5,.7,.5));b.add(mk(G.oct,M(0xffffff,{e:0xd0b0ff,ei:2}),0,0,0,.2,.28,.2,false));
  for(const s of [-1,1])b.add(mk(G.sph0,M(0xffffff,{e:0xffffff,ei:2}),s*.17,.08,.34,.07,.09,.04,false));
  const sh=[];for(let i=0;i<4;i++){const m=mk(G.oct,M(0x6a3cff,{e:0x5a2cff,ei:1.3}),0,0,0,.14,.26,.14,false);b.add(m);sh.push(m)}
  b.add(glow(0xa070ff,2.6,0,0,0,.7));mergeStatic(b,new Set(sh));return {root,body:b,sh}}
function makeWolf(boss){const neu=TFX().make(boss?'alphawolf':'dornwolf',boss?0xc4d0f0:0x6a7a9c,boss);if(neu)return neu;
  const root=new T.Group(),b=new T.Group();root.add(b);
  const FR=M(boss?0xc4d0f0:0x6a7a9c,{r:.9,e:boss?0x2a3450:0x1a2236,ei:1}),FL=M(boss?0xf0f6ff:0xa8b6d4,{r:.9,e:0x2a3040,ei:1}),EY=M(boss?0x6af0ff:0xffd86a,{e:boss?0x40e0ff:0xffc030,ei:2.4});
  b.add(mk(G.sph,FR,0,.78,-.05,.4,.38,.78));b.add(mk(G.sph,FL,0,.8,.55,.36,.36,.4));
  for(let i=0;i<5;i++){const c=mk(G.cone0,FL,0,1.14-i*.02,.2+i*.14,.09,.3,.09);c.rotation.x=-.5;b.add(c)}
  const head=new T.Group();head.position.set(0,.96,.95);b.add(head);
  head.add(mk(G.sph,FR,0,0,0,.25,.23,.3));head.add(mk(G.sph,FL,0,-.07,.27,.13,.11,.24));head.add(mk(G.sph,M(0x111118),0,-.03,.5,.05,.04,.04,false));
  for(const s of [-1,1]){const e=mk(G.cone0,FR,s*.14,.24,-.06,.09,.3,.07);e.rotation.z=-s*.18;head.add(e);head.add(mk(G.sph,EY,s*.12,.06,.22,.045,.04,.03,false));head.addm(mk(G.cone0,M(0xffffff),s*.06,-.15,.4,.02,.07,.02,false)).rotation.x=Math.PI}
  if(boss){head.addm(mk(G.tor,M(0xc8f4ff,{e:0x6ae0ff,ei:2}),0,.14,.2,.09,.09,.09,false));head.add(glow(0x6af0ff,.9,0,.14,.25,.9))}
  const legs=[];for(const [x,z] of [[-.22,.55],[.22,.55],[-.22,-.4],[.22,-.4]]){const l=new T.Group();l.position.set(x,.6,z);l.add(mk(G.cyl,FR,0,-.3,0,.09,.6,.09));l.add(mk(G.sph,FL,0,-.62,.05,.1,.07,.14));b.add(l);legs.push(l)}
  const tail=new T.Group();tail.position.set(0,.85,-.78);tail.rotation.x=-.9;b.add(tail);tail.addm(mk(G.cone0,FR,0,-.3,0,.12,.7,.12)).rotation.x=Math.PI;
  mergeStatic(head);mergeStatic(b,new Set([head,...legs,tail]));coat(T,root,[[FR,furMat(T,FR.color.getHex(),{len:boss?.1:.075,dens:boss?34:42,root:.7,tip:1.05})],[FL,furMat(T,FL.color.getHex(),{len:boss?.1:.075,dens:boss?34:42,root:.8,tip:1.04})]],TOUCH?4:7);return {root,body:b,head,legs,tail}}
let _cr=null;function CR(){return _cr||(_cr=createCreatures({T,mk,G,M,glow,mergeStatic,SK:TX.skin,TF:(k,c,b,f)=>k&&TFX().make(k,c,b,false,f),FL:k=>TFX().FLUG.has(k),VG:(k,c,b)=>vgMon(k,c,b)}))}
let _tfx=null;function TFX(){return _tfx||(_tfx=createTierfig({T,TOUCH,glow}))}
function makeHerb(){const g=new T.Group();for(let i=0;i<5;i++){const l=mk(G.cone0,M(0x6aff9a,{e:0x2ad060,ei:1.4}),0,.28,0,.07,.55,.04,false);l.rotation.set(.5,i*1.256,0);l.position.set(Math.sin(i*1.256)*.1,.28,Math.cos(i*1.256)*.1);g.add(l)}g.add(mk(G.sph0,M(0xd8ffe8,{e:0x8affc0,ei:2}),0,.6,0,.09,.09,.09,false));g.add(glow(0x6affb0,1.8,0,.5,0,.8));return g}
/* Truhen: KayKit-Truhe (CC0) mit beweglichem Deckel, goldene Variante für besondere Funde; Lichtsäule und Funkeln zeigen sie von Weitem. Bis das Modell geladen ist, steht eine einfache Truhe da. */
function makeChest(gold){const g=new T.Group(),tmp=new T.Group();tmp.add(mk(G.box,M(0x6a4428),0,.3,0,.9,.6,.6));tmp.add(mk(G.box,M(0xe8c060,{m:.8,r:.3}),0,.62,0,.92,.08,.62,false));g.add(tmp);
  const c=gold?0xffd060:0x9ad8ff;g.add(glow(c,2.6,0,.6,0,.55));const ring=mk(G.cyl0,BAS(c),0,.03,0,.85,.02,.85,false);ring.material=ring.material.clone();ring.material.transparent=true;ring.material.opacity=.35;ring.material.blending=T.AdditiveBlending;ring.material.depthWrite=false;g.add(ring);
  g.userData.chest={lid:null,ring,t:0};let pr=null;
  const fit=()=>{if(!pr){pr=KK.prop(gold?'chest_gold':'chest');g.add(pr)}const b=new T.Box3().setFromObject(pr);if(b.isEmpty())return setTimeout(fit,250);const sz=b.getSize(new T.Vector3()),k=1.05/Math.max(.1,sz.x,sz.z);pr.scale.setScalar(k);tmp.visible=false;pr.traverse(o=>{if(/lid/i.test(o.name)&&!g.userData.chest.lid)g.userData.chest.lid=o})};
  /* echte Holztruhe (Poly Haven); fehlt sie, bleibt die KayKit-Truhe */
  NAT.chest(gold).then(c=>{if(!c)return fit();c.scale.setScalar(1.05/c.userData.w);g.add(c);tmp.visible=false;g.userData.chest.lid=c.getObjectByName('lid')}).catch(()=>fit());
  animObjs.push({fn(t){if(!g.parent||!g.visible)return;ring.scale.setScalar(1+Math.sin(t*2.4)*.08);ring.material.opacity=.25+Math.sin(t*2.4)*.12}});return g}
/* Deckel klappt auf, Licht strömt heraus, dann verschwindet die Truhe */
function chestOpen(m){const C=m.userData.chest;if(!C){m.visible=false;return}let t=0;const L=C.lid,r0=L?L.rotation.x:0;animObjs.push({fn(_,dt){if(t>1.6)return;t+=dt||.016;const k=Math.min(1,t/.5);if(L)L.rotation.x=r0-k*k*(3-2*k)*1.9;if(t>.25&&t<.9&&Math.random()<.5)emit(m.position.x,m.position.y+.7,m.position.z,0xffe08a,2,1.5,.6,.25,-3);if(t>1.6)m.visible=false}})}

/* Animation */
const stepPh=(f,t,mv,a,b)=>{const d=Math.min(.1,Math.max(0,t-(f._lt??t)));f._lt=t;return f._ph=(f._ph||0)+d*(a+mv*b)};
function animFox(f,t,mv,atk){const s=Math.sin(stepPh(f,t,mv,6,12))*Math.min(mv,1);
  f.arms[0].rotation.z=0;f.head.rotation.y=0;f.body.rotation.z=0;
  f.legs[0].rotation.x=s*.9;f.legs[1].rotation.x=-s*.9;f.arms[0].rotation.x=-s*.8;if(atk<0)f.arms[1].rotation.x=s*.8;f.body.position.y=Math.abs(s)*.07;
  for(let i=0;i<f.tail.length;i++){f.tail[i].rotation.y=Math.sin(t*2.2-i*.75)*(.14+mv*.1);}
  f.scarf.rotation.x=.25+Math.sin(t*3)*.12+mv*.5;f.scarf.rotation.z=Math.sin(t*2.3)*.12;
  if(f.ears){f.ears[0].rotation.x=-.05+Math.sin(t*1.3)*.04;f.ears[1].rotation.x=-.05+Math.sin(t*1.3+1)*.04}
  f.head.rotation.z=Math.sin(t*1.1)*.03;
  if(TF.active){for(let i=0;i<f.tail.length;i++){f.tail[i].rotation.y+=Math.sin(t*1.1-i*.9)*.22;f.tail[i].rotation.x=(f.tail[i].rotation.x||0)+Math.sin(t*.9-i*.7)*.12}f.scarf.rotation.x+=.18+Math.sin(t*1.7)*.2;f.scarf.rotation.z+=Math.sin(t*1.3+1)*.22;f.head.rotation.z+=Math.sin(t*.9)*.05;f.body.position.y+=Math.sin(t*1.2)*.05}   /* unter Wasser: Schal, Schweif und Fell treiben sanft */
}
function animHuman(f,t,mv){if(f.kk){if(f.hit>0){f.hit=0;KK.once(f.kk,'Throw')}return KK.walk(f.kk,mv)}if(f.fig&&f.fig.root.visible)return AF.animate(f,t,mv);const s=Math.sin(stepPh(f,t,mv,6,10))*Math.min(mv,1);f.legs[0].rotation.x=s*.8;f.legs[1].rotation.x=-s*.8;f.arms[0].rotation.x=-s*.7;f.body.position.y=Math.abs(s)*.05+Math.sin(t*1.6)*.01;f.head.rotation.z=Math.sin(t*.9)*.03}

/* ================= Audio ================= */
let AC=null,master=null,musGain=null,sndOn=true;
function initAudio(){
  if(AC){if(AC.state==='suspended')AC.resume();return}
  try{AC=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'playback'});master=AC.createGain();master.gain.value=sndOn?.7:0;const cmp=AC.createDynamicsCompressor();cmp.threshold.value=-14;cmp.knee.value=18;cmp.ratio.value=5;cmp.attack.value=.004;cmp.release.value=.25;master.connect(cmp);cmp.connect(AC.destination);
    musGain=AC.createGain();musGain.gain.value=.2;musGain.connect(master);
    const dl=AC.createDelay(1);dl.delayTime.value=.46;const fb=AC.createGain();fb.gain.value=.3;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1400;dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(musGain);
    for(const f of [110,164.81,220,277.18]){const o=AC.createOscillator(),g=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain();o.type='sine';o.frequency.value=f;g.gain.value=.09;l.frequency.value=.05+Math.random()*.08;lg.gain.value=.1;l.connect(lg);lg.connect(g.gain);o.connect(g);g.connect(musGain);o.start();l.start()}
    const note=()=>{const r=XT.radioScale(),sc=r[2];if(AC&&AC.state==='running'&&sc&&Math.random()>=.2){const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type='triangle';o.frequency.value=pick(sc);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.34,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+2.6);o.connect(g);g.connect(musGain);g.connect(dl);o.start(t);o.stop(t+2.7)}setTimeout(note,r[3]||1900)};note();
  }catch(e){AC=null}
}
function tone(f,d,type,v,to,delay){if(!AC||!sndOn)return;const t=AC.currentTime+(delay||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v||.3,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.02)}
let NB=null;
function noise(d,v,f,delay){if(!AC||!sndOn)return;if(!NB){NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const a=NB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const t=AC.currentTime+(delay||0),s=AC.createBufferSource(),g=AC.createGain(),fl=AC.createBiquadFilter();s.buffer=NB;fl.type='bandpass';fl.Q.value=1.8;fl.frequency.value=f||1500;g.gain.setValueAtTime(v||.3,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl);fl.connect(g);g.connect(master);s.start(t,Math.random()*.5,d+.05)}
function sfx(n){if(FXH){if(n==='heal'&&mode==='play')FXH.circle(pl.x,pl.y,pl.z,0x7dffb2,2,.8);if(FXH.snd(n))return}switch(n){
  case'slash':noise(.18,.25,2200);tone(420,.14,'sawtooth',.06,160);break;
  case'hit':noise(.1,.35,900);tone(180,.12,'square',.14,70);break;
  case'crit':noise(.14,.4,1400);tone(520,.2,'square',.16,200);tone(780,.2,'triangle',.12,300);break;
  case'hurt':tone(240,.25,'sawtooth',.2,90);noise(.15,.3,500);break;
  case'dodge':noise(.22,.18,3200);break;
  case'pick':tone(880,.1,'triangle',.2);tone(1320,.18,'triangle',.18,null,.07);break;
  case'shard':tone(1200,.08,'sine',.12);tone(1800,.1,'sine',.1,null,.05);break;
  case'level':for(let i=0;i<5;i++)tone([523,659,784,1047,1319][i],.35,'triangle',.22,null,i*.09);break;
  case'skill1':noise(.4,.3,1200);tone(300,.4,'sawtooth',.1,900);break;
  case'skill2':tone(900,.3,'sine',.25,400);tone(1400,.25,'triangle',.12,600);break;
  case'heal':for(let i=0;i<3;i++)tone([523,659,880][i],.25,'sine',.2,null,i*.08);break;
  case'ui':tone(660,.07,'triangle',.15);break;
  case'talk':tone(300+Math.random()*120,.05,'square',.04);break;
  case'roar':tone(110,.9,'sawtooth',.3,50);noise(.8,.3,300);break;
  case'die':tone(300,.4,'sawtooth',.18,60);noise(.3,.25,700);break;
  case'quest':tone(523,.2,'triangle',.2);tone(784,.3,'triangle',.2,null,.12);break;
  case'shot':tone(600,.18,'sine',.12,200);break;
}}

/* ================= Spielstand ================= */
let KEY='zotik2_save_slot1';const slotKey=n=>'zotik2_save_slot'+n;
const DEF=()=>({v:1,combat:'',ch:1,cd:{},x:0,z:13,ry:Math.PI,hp:100,mp:40,lvl:1,xp:0,shards:0,potions:2,herbs:0,stage:0,kr:0,kw:0,boss:false,got:{},side:0,sideK:0,blade:false,blade2:false,party:[],fl:{},pz:{},orun:0,end:{s:[0,0,0,0,0,0,0],ess:0},ending:'',ng:0,hall:0,sq:{},mem:0,trk:[],cas:{n:0,best:0,off:true},gear:{w:'',a:'',c:''},inv:{},felli:{lv:1,xp:0,on:1},tools:[],tool:0,cave:{best:0,f:1,seed:1},items:{ether:0,fruit:0,phoenix:0},up:{},mag:0,sk:{},bstR:{},ip:0,rg:0,tg:0,fk:0,obst:{},chests:{},t:0,snd:true,cos:{fur:0,scarf:2,outfit:0},bst:{},ach:{},cnt:{brk:0,pd:0,rx:0,cmb:0,sharp:0,rad:0},mat:{},sharp:0,dif:1,chx:{},chk:0,rad:0,rev:{},home:{t:0,acc:'open',inc:0},emb:{},foto:0,lens:0,emo:{},gc:{},gim:{},titles:[],ev:{},seen:{},ar:{pts:0,cup:{},best:{},rev:{},sup:{},met:0,runs:0}});
let S=DEF();
function loadSave(k){try{const j=localStorage.getItem(k||KEY);if(!j)return null;const o=JSON.parse(j);if(!o||o.v!==1)return null;const d=DEF();for(const k in d){const v=d[k];if(v&&typeof v==='object'&&!Array.isArray(v)){const q=o[k];o[k]=q&&typeof q==='object'&&!Array.isArray(q)?Object.assign(v,q):v}}return Object.assign(d,o)}catch(e){return null}}
function slotInfo(n){try{const j=localStorage.getItem(slotKey(n));if(!j)return null;const o=JSON.parse(j);return o&&o.v===1?o:null}catch(e){return null}}
function anySave(){return [1,2,3].some(n=>slotInfo(n))}
const COS={fur:{n:'Fellton',o:[['Sonnenorange',0xff8a22],['Kupferorange',0xd0661e],['Aprikose',0xf5a860]]},scarf:{n:'Schal',o:[['Rot',0xb82a2a],['Mondblau',0x3a5fb0],['Waldgrün',0x2f9a45]]},outfit:{n:'Kleidung',o:[['Abenteurerkluft',0x7e4e2c],['Reisemantel',0x4d5a6e]]}};
function applyCos(c){applyCosF(fox,c)}
function applyCosF(f,c){c=c||{};const m=f.mats,g=(k,d)=>{const o=COS[k].o,i=c[k];return o[i>=0&&i<o.length?i:d][1]};
  m.O.color.setHex(g('fur',0));m.OD.color.setHex(g('fur',0)).multiplyScalar(.82);m.GR.color.setHex(g('scarf',2));m.BR.color.setHex(g('outfit',0));m.PT.color.setHex(g('outfit',0)).multiplyScalar(.72);const fm=f.furMats;if(fm){for(const x of fm.O)x.color.copy(m.O.color);for(const x of fm.OD)x.color.copy(m.OD.color)}}
let lastSave=0;
function saveGame(quiet){if(MP.role==='guest'){if(!quiet)toast('Als Gast wird nicht gespeichert');return}try{if(X.dun){S.x=X.dun.ex;S.z=X.dun.ez}else{S.x=pl.x;S.z=pl.z}S.ry=pl.face;S.snd=sndOn;S.ts=Date.now();localStorage.setItem(KEY,JSON.stringify(S));lastSave=performance.now();if(!quiet)toast('💾 Gespeichert')}catch(e){if(!quiet)toast('Speichern nicht möglich')}}
const maxHp=()=>Math.round((100+22*(S.lvl-1)+gsum('hp'))*(1+.06*skR('vit'))),maxMp=()=>Math.round((40+8*(S.lvl-1)+gsum('mp'))*(1+.08*skR('mind'))),atkV=()=>(1+.04*skR('str'))*(12+3.2*(S.lvl-1)+(inCave()?0:(S.blade?10:0)+(S.blade2?8:0)+(S.trk?S.trk.length*1.5:0))+gsum('atk'))*formAtk()*XT.atk()*(X.tmulT>0?X.tmul:1),xpNeed=()=>Math.round(40+S.lvl*S.lvl*12);

/* ================= UI-Helfer ================= */
function toast(t){const d=document.createElement('div');d.className='glass';d.textContent=t;$('toast').appendChild(d);setTimeout(()=>d.remove(),4000);if($('toast').children.length>2)$('toast').firstChild.remove()}
let bannerT=0;
function banner(h,p){$('bh').textContent=h;$('bp').textContent=p||'';$('banner').classList.add('on');clearTimeout(bannerT);bannerT=setTimeout(()=>$('banner').classList.remove('on'),3600)}
const fxL=$('fx'),_v=new T.Vector3();
function toScreen(x,y,z){_v.set(x,y,z).project(camera);if(_v.z>1)return null;return [(_v.x*.5+.5)*innerWidth,(-_v.y*.5+.5)*innerHeight]}
function dnum(x,y,z,txt,cls){const s=toScreen(x,y,z);if(!s)return;const d=document.createElement('div');d.className='dn '+(cls||'');d.textContent=txt;d.style.left=s[0]+(Math.random()*20-10)+'px';d.style.top=s[1]+'px';fxL.appendChild(d);setTimeout(()=>d.remove(),950)}
let hurtT=0;function hurtFlash(){$('hurt').style.opacity=1;clearTimeout(hurtT);hurtT=setTimeout(()=>$('hurt').style.opacity=0,120)}

/* ================= Dialog ================= */
const FACE={"zotik": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBAUEBAYFBQUGBgYHCQ4JCQgICRINDQoOFRIWFhUSFBQXGiEcFxgfGRQUHScdHyIjJSUlFhwpLCgkKyEkJST/2wBDAQYGBgkICREJCREkGBQYJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCT/wAARCABwAHADASIAAhEBAxEB/8QAHAAAAwEAAwEBAAAAAAAAAAAABQYHBAIDCAEA/8QAPBAAAQMCBQIEBAUDAwIHAAAAAQIDBAURAAYSITFBUQcTInEUMmGBI0JSkaEVM7EWwdFi4SRDU3KC8PH/xAAaAQADAQEBAQAAAAAAAAAAAAADBAUGAgEA/8QAMhEAAQIDBQcEAQMFAAAAAAAAAQIDAAQRBRIhMUETUWFxkaHwIoHB0bEGFCMyQkPh8f/aAAwDAQACEQMRAD8ASfCvJ4zLmHU+CY0dN1XGylnYDf7k+2GLN2S41LiQqnSJLc6BMKkodZWFpJF+CPY7HfY450CQ5ljwjq1TWlDb7sZ95o6dzqToTf3xM/CTOLmVKgliptqfodTsy+ys+kOJPpWD+VQuRfkar4fmJ1UqoClRSp3+3T3hdiSEyCa0NaDdpn1hiU2gJum46WxyY0JV+IkqHdJtbDnXMilimqq9IkJqNK1keagetn/pcT+UjcdtsLDcJRcCSkkk2AA3w9LzDUwgLbNRCr8s4yq6sYw4UNn4nLqGrApWVhBVvtfa498LbzKmlFsixBscOMSZQqbSGVMySkgaVsqSdYV1OMjlHZm1Ft9tYWy+sHbe1+QcNsOppdrCj7akqrGHK0V8TkyPKQWhdJKhwbdPrhtjympK30IUNTSgCP8AjHexTWorPlMo0ouTjLT6UpidJeGyFHcdycdlQOMBoTHUJyVZip9PSRZesrseDpNgcGQ0ki6yNPcYSK0X4GZi+m6CSlQKRyLWw7laX2kFCC2kpHptxgBvX+FIOQnZjfWBzyiparCwvtjp8snpgh8Ko8DHKSmJR4D1TrD/AMJCaGyiPU8vo22PzKPP0G5sMdOTKGklSzgIE3LrdUEoGJgatttiNIlyX2o0WM2XXn3laUNpHUn32A5JNhhPy141mbn6m0ylREIociSmJrkJHxD+s6fMJ/8ALSOiRuRe57LebM3TPF7McfK9DbMKiIe8xTYN72H9xw9bC9um+2NE7KdPy5Oyy5DH4TdYYQVk+t6yhdW316drDGUtW2FOfxIqB5n9RrbJsUIBeXQkeYffSKP40Qo1M8KK0kNhsBpppCQNknzEWH8YhVIorE/JqI7xGmQLpct/bX+VX+x+l8ehfHqU3I8I6wtCUrLgYCkgglF3Em59sT2DQY0PKzCE+tJZSoE9dhgVpTF9QMM2ZKhAUmMHglnSoxq47S5T4Yf/ALUhpzduRaybqHFyBYnrsepvfHsk0msBh6G23AltEDy0/KbEi6SeCOx7Wx51aoZFVZrtNlJVIbUG5LSk2Ug/lVfsRdNxfcC+LVQa65MS08h0+cGx57R2CwBYqHZVrftjLTc85JzG0ZOBzGkXW5BT7OOYwr9wtVTJFVFXciKZCZBUpQCjYLN+QeN8a8sZOzCmYgqjuRoqVha1u2Qk2Njz1w6nNoRGbXOZMtLSylD42Um/G/1F/wBsFcytNqifEtLD7SEpUskE2SQbKI9xjSWf+pf3RDdKH5iBOWIGfWsUz5Riq0FiltQ2pa0MNvrUhqSd0BfOlXa4vY9x9ccJNJbjOtw4zK3AG9anuQ4ScJ1Tp9TkUmRBfWt9l1PmMOJVqRrHqTbtcXHTnGXw08RJEZ/+jVJ1TjDgCUEn1C/T/I9/fHs1bLshMUV621YgjSufPHTTtHTFjNzsqVtelxOBG+mI7daQbrGUH6hUqfLS2pTZJCiBcEJ3wcjUR2Sq2nSkEBSrbJw304RKe2w1GXdKxqaHIII5GFXxJz2vLpp0WGhhyQHVuOpSPShSUkJBA5IJvbuBh+bt4IaK0Y7uNYnSdhl90NjykZaoIGWYip8xSFvEKMWK5y6e6gOEj+emPP8A4oZkq+YpXxVSeLi1KKIsVsWQ2DtpSn/6ThwqE+XVpC5Ul1x+Q5upTit7/wCwxpy9ldiozUVWagLTFV+CFJ21jr9ufe2Mq/bDsy+FKy0HncxsmrDZlJZQGep+oBZRykvJtCbSSlqr1L8SQSLqQjeyB25ufrhmzJR/NpOX4yWwkpq0Q6/zJu4Bt9cclMSF1puZMaMVl2/wzbu7jiBtrI/KknYD/O5wyzIK6i7QGGr6jU2HV9wEXXYduBvgTqiV0JhhCEol6pHgiT1apv1TIdapytSnnGdaVfrIWk2/zg2y2/U8tQHGlBKlNJbUhXpsoDSRvxuLY7KFJo1NjVJhVQZlxnIyy4lDLvot+f1JAsLi+/Htg4803NpCG44R60WuCAL26/xixabiRM7NIphWIFiNKEvfJ1pGDKmWolSYeRKZeiVSPdl5KklPmJ6X79Prtttj8ou0ecWVkhSDyD8w7jDvkqDX2IAYrbLLoQLNSAv8TR2UCNx7H/nATP1PaYtLWhaNHzKRvt9R/wAYkWlLB1u9qItWdNbN4pORjbTq/RYVPfS+8hxCfUEKHzgepN+xHHukffblvP1Ji5Xfn1Z5pLctaiW1qP8AZvpSDbewAufviLTJq1vDyHGnWzex1gageOecLVWfqEmlvxWYslZjagoBBsUXvYHi/wBMSJSWWFpUk0I7Q/OstKSoKqa484szfijGjMfFQYseK44fQG7lAB/KATdRO3P12GA6Kg01MTLTQYDDyjcLQxdY9rmwwoUCnFC48qTCcfWloKQVOFKU3/SOp6XwWrMyWxTkyqaoNaCTID4Li0o/Um3Ix66FKXdvE1rrvhtltttFQikUeLn2XBjSZrsRx3ym0NtNkKutZVcFRAvYAHYWGEZVYmvXnVJuUglSiENNHWbm9yTx/OMlGqzsjR5a3lx1JKXGBZKHQedQ/kdrC2D0OEmQtAeVPjIB5ZV8w+uF7+zF1UEQwgErbFKwMpumctpqFHLfmK0pQVlazc8kn99his0CC0000w03qQyNKbDknlX3OAUGDX6eFyafVETmEgBLbbXlONXPK0m5Nh1BIJ7YbqIzIcQhx5a9Z3JKbAq+uHrOqXb8S7TdvNXQcBzrXiKQs5ko0dqqpcdXImVCSQVuFOlqK0OED6ntcm3vgxDabafjOPelLDbzy12J0jTp6f8Aux9nsyZNVR59URNCVG7UZsJabI5udRJVxsbWxqrbsmBRXn2UtpDqkMNk7lKQSVKt3JAH0timUX3hTeO2MS3pnZylFbj3w4RD/DWj1CoVpmRFiiU02vRIavfU2pJCkkdiLgdL2HbFFeyrT4zJbiFyOuOSnybn0j9JT27dv4xN8hVpyh1xp5uUiKlxJbW8tSglF+CdO9gbYrS6t8RKDFSWkS3kaippxLusd7je3uBipax/nTfHI/HP7hKywQ0dmeY+eUK+Xq4uhy34MybO+HcuptoxyW0W50r1X+wTj5mJtqrNqXGqKnS4Lp31A9r/APfGTOcBr4lK2n5rDoUClYWFggG5BTewuNsZaW6Eq+IeYW02T6G91rcPdR6D6YgTs1/ZStN8aCSlf8taV5RhTlVpbCXKwhgrQm6ktX0j3O18B58n+opkMQnVNR4ZCdCeEm1/lHWw4J6jbDDUDMzS+qHFdVFg8OyAbLfV1CeyfrjC4mmUSiVBNPSkmOtSSeQXAkDn3I/Y4mpJHE9hFTThC/leoTWG1xZADrAfWlhKfmQAd0g9SD0O++3bDxTqSieUOBwNtlVitQNm7/qHNu4wt5Oyp8JQ3Ys8kokrMhKlH1JKgL797hKsF4GZnaJN/olX3W4gralKF0vJBAOoj5VC4v0N77HHb9FOEoxp381jhpSktgKwJ7eaQJfy9T8u1iXHlxgIDY81uQhRKQjrxuADfvtbDXQnqTIiE0epCQr9CXwtKh9N+caIsdqrueWp4B9samUKsQ6nqm/XaxHtbriYzaPQst5okU9+G2iM8fNbWoWS2Fb2KhwL3APAtvbHiAHwa1rTnz1zj5ai0QnCnTl7RWWs4qy+8lRmMMm1i06oKv325GDdP8TaVVXtK21QZJFkPoSVslXQqTsq3scSSTkhLQTJpkhbI5Uy6Ase4PUffDvkPJjFdjuNyC9HkpTdHl28tw8WueN7fuO98ASdkRsVYnTz7jh+Xl1JLr4pTUeY+4h/o1Iiwm/i0sR0F8lS1RVakKN+U829r/thf8Y8yU6BRlxITC01JbMcrUtJUlpgrVpAPGom5uN+53wyZXyfFpYXLL86MhvZfmP+lVubi1rdLEHEt8bJk1yrVVMqMGi2IwbWhxS0uIKlWIvsOosLccY1diJU4tJWmkYy2lpIUEKrTymsb4Pg7UDJU+2w3MgFPmMLbeCUOjawUrlO3O33HOOGbKRU6cY05MiKH21gy4dPk6lFlNgE3sQgdOe3XGqmRa+umfDUma4X2GtYW0s+U43bhRuAlSeN7X/yOZkUht11FczAqW9oUh6JEdKU6rG11G2sC97ja464UnZp1w3HAPTkfmn5zMWZCWQgbRKs9AMff4yEAP7zi5EtxLLrxBWlKxqsPbBKNKQtKmWhpbSBpNjqP1JOMET4B+KtqkIVCdUdDjiWg64PrdXQ9DgtAoYacGh9a0qAuV3N/wDvjPuKrUqOMaNAAAAGEdnlupi/+HQharbAr0D97bYByZUZTEWBNpgpiPiEMlJXqQ71BSR09+vvgNXP9bqrFYYjS6fGpVJiic9LUkn8FRISLA3KrpIA7j64T67myvxIcWDmelI+GnJLjLzTmpZANibBRsR9rYqy9lPLbCxQg44ZxFmbbl0OlpRIIrnl5xj0VUslShTFSULQhpDYXbqkW49rfxibZllKQ2xJSx5j1NcKnGlfMpsiygO9xuD1KR1vjdkDx1kUymsQK+yajTlBLMaawLqAsBpcSev1x3OmNW0y5LZCVoUUpINxze3tgMywhhSSn3+YZlJhx9KgvTI/iAUlEuOlibRXvMiOpCwyT6b83SeUm3bHKdUqfmeO3NLYFQgqLUhtR3cbPII62O/3Vjqpa3KeHYqx+AhzW0j/ANM8lPt1H3wXpOWac9Ek1Fx5thS1qLatdvUSf5v0wNtBK7oz0P3B3lhKAs5eZQp0apVei1JVM81ZjJUFxSs3sk7hN/bb7YsGS/ESNTi81NieQ6+AQ4hP4ZWP1JHAI2uO/GJFWq0K802mkx0FbK/LXIWkttkDcKT33uP2xToEuKMnUie5GZec+JMaW2pN0qOm4I6i++43GBzd5JC6UOv3HCA28jYqBUDke+ftyitpzVSo0lppxSW2prYebcXYtu35F+hG303xNfGesiq0B6MKC5AS1KZcEhaU/j3K+Cm4I684YKnRYkSnCI2PwhqkQ1TEFSWCUgqSbfMOPY8jEyrc6oO0uqR5E52Qy25H0p4bSrUr5UjYfbF6w3HXH01yEY+1GWUNEt1x8/7x4QUrGZKqmIG4LMV2nJAWWIzZaAB4KkDfcdd/fC3Uc8x6qW482NDittn8JptGkIJ2uLi5J73Jx20iqKmPxlvy1QvQlvzkoKtKRsCQNzjuzvJpcD4d6mRFOyEpJdnrY0h43+ZKQbJHS43PXCk7IFg1Kia9euUXLMtITHpSgCm6lOm+MIqEeNLZS7HcaWN0uttG+k88f77Yei07BiRpRWy/HkC7chlV0k9QexxLsr19dRq7fxbVTLQWAJFObLhaP1HP7HHoBmO1NpqYjo+NbWAS95YbcJ6EgW3+tsLJs4rSQcDpDr1pBtQ1TrE7nU7VGqaGwHE1CIYj6P1JCw4g79UrHHUKUObYnL/hzT6pm0Vqk1p6HIWA7/R2oziZqHQAkoTtYp66ux7b49BvZQjFpKGZJbUNjqTcEf7HHUjIL7h9MuK6kfLqTfb26YIyJ5miQDQYYEZHTGv+ok2jKSM6ovBy6o8M4jmUvCh/L9UlUOc8hbpp6Ki60lQIjuFa06B9ko36kG22GRmkinMBtpvQgdAOcPNQylHy6X58WM0J0psNPOxmtKnEjgKOFh5951KmlOltYFrEcYBabhU9WhEVrHbuMBIUCBhWE6tMCKwhSAAr5ipXXe9jiUZhzAXKu3EZlJbIfCC68oqRHVsCoIA6d9+tsWiZS6zUGZDceKZnkIKwsDdNu/cYW6BkaIRHddo0GRLYT+FKdeIUkk3OpFgFkG9ibYPZzzbYLixXTTvWErd/ckBuXSTvppCqjJ1W/wBIS81RK09IdjTfgtNrokHWgJCQQCL6ht9Di6ZbpM5jw2owmsF9b1R89TDI9WySDuf/AMwMh0t59ynQPJ+FgU5S3mWQoK8x9YOt91WwUqxVpSBZN+T0qBYYl5JZTGivuNtuJQylglJ1dyr8oB5OPLSmUTBuNDIVw/HKAyLT8m2hT5NVEa5Z48yfxDAxrSxpmMsvRAkuhUtQ1M7bg7EWG+99hiJZtzY3m6RWocENMUmGpj4dplISlZ1qBcIHJPT6WwM8Qs41GJBdo0QS2WFKLb77oUkvnnSnVuED91cnoMLeQmHHGaup3VpU0woXHPrVi3YjK6oW50jK2u6EO7FGO85R2ys1RMsrVDRQKe4nQkply1LW6u6QdQBOgbk7adsYz4m5hdBTS6qYaNPl6PIYcSE9h+GCBvxvg74yu5XzRDiPZaqVPE9sqacbSlaW9HIVcJte9xYd8SZNHqVPjJEYR3pJHrWpz03+m2GbynkhRFOBhMubFRAXDJPqtVYkGoUmW/GlaRrVHCGg6rr6EAJ/jDTkXxaqTQKM1V6NGeN0tJeZU0sgdVLto+wxL4AzGw8VylpCAd0BAWCP/jgxGzTSJajBkG2rZTb7Vkk/fHyWAgUGMENsuk+oA03R6JpGcolScSFymShXCkOBYV7G+GUx3Y0iNVKZM1MJVaVGcSFa2yPmSeUqSbG3BF/pjzFAgsUsqchLfjJP5Wl7A+xw15X8WZlAlpYqiVuxNX99A3Hun/jHJaIxEOy1qsTGAVQ7o9IxpLctGv0kH1d74jnjo3VsryI2YKW2hNHUkNy1MlPmNvFVkkhQI0kW4tuD9MNUOtN1VlE2h1Rltl4aglSPMbv3FiCPbcYx196syYTsVUmhTmXQUOMOLWnzEnkbpI474GpKFf1pB5xSbUtGLaiOUKPgP4kTK5mr+mSqe4/HWg65TTYCGt+XVarC9rAAXJ6YpmfolIo0yLoDYVNCloZSkXBTbUq/Qbj74Sms2QI8b+n0+kmlsNWQUNMpQhPtp2PvjrcqzWd6pHiRZrbqw2W47SHQtQCb8kbaib8kbnthVwMNJIugCDIL61hy8SdY4yYztQkpaiOPJSrbSjf73w9UubSomWn6Oa9IgSWUFSqkFBSVrtc2/VYDpva9sKjMhjL8hDMuHKQhSyw6uUxoLSim6VaT86djt/09b4kmccy1KsVNbipb3lJIKGkKIbbVaytCRsBe9vphWWlNq7VtISOIz+o9n7RAZurUVcjkfmOGbpkqrVZSXKu5V/L9DcgqWQpN77a97bnnDP4fNvmn1aK7IU4022wpCFG+m6zx2FjxhDpqVulSX3EstKIu6v8AKP8AJxYcmwqHAocgQKmZ0l1thx1PkBCUJKiQQeT9zi42sNPtt013cO0Y10lxZXWP/9k=", "mira": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBAUEBAYFBQUGBgYHCQ4JCQgICRINDQoOFRIWFhUSFBQXGiEcFxgfGRQUHScdHyIjJSUlFhwpLCgkKyEkJST/2wBDAQYGBgkICREJCREkGBQYJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCT/wAARCABeAHADASIAAhEBAxEB/8QAHAAAAwEBAAMBAAAAAAAAAAAABQYHBAMAAggB/8QANxAAAQMDAgQDBgYCAQUAAAAAAQIDBAAFEQYSEyExQQdRYRQVIjJCcRYjYoGRoQhSMyRDVLHR/8QAGwEAAgMBAQEAAAAAAAAAAAAABQYCAwQBBwD/xAApEQACAgIBBAIBAwUAAAAAAAABAgADBBESBSExURNBImGx0SMyUnGh/9oADAMBAAIRAxEAPwAEQokBI3KJwE+Z8q0XC/8A4ahLttt/Mu8gYee7MA/QPWtUFpqOzKuklQTHgozzHzrPIAfbrQC2p4jhnvI3KWoltKhzUs9VGmTDQFSxgHNc7CieibHIS3HtaUH2ZR9onrJ/5ldkmnG3wHRswzhO4JaYHbsBXmnpsBiMtM5sLwvduI+ZVN9rudqbupS2kKdiR1SFKI6qxyxWy1yo7CYkHLyYha58S1eHkj3NaA2/fSgKlSlc0wwfoT+qs1p8bZ1407Ks+pFqedxxIU9A+NDo6BVJkHRUrVd6nXa4vKUqXJU6QOpyapunPCS3spDslBIHyppWbPrDFnGzGxOm2lAq9hEMzVJcE+XIK3nD/wBS8ftTDa0CZATMhKEyIOWe6vQ033jw/hPMlIjowOwHWhehbGjTkyfbcEtO/mtIUMgHPP8Aqt+H1ZbX4EamHN6O9NfyA79wdH0gbs6ZdlUpqY0Svhk/1R7TV7XbpSnXIbi5CTtkxSPLuB1py09DtDchydAfbUFq2uIB+VXb7Vw1hZlFxrUtsTiVHUEydifnHnRB71ZuDDsYLSlgOY+o6aSvdrvkAuWtZG3/AJIquS2z9jzrB4hWyDqCwO2ua+3HW6cxXXDjhvDpz9TXOzi16iiNXSMgw7gEgFxgbVpPkofUKV/F2V720VdYQmQ3p0La7wd4bdTg/MB1oJofJ27Q4pPDvEFq13CPpyVaJ7TqZbcxHEQSMKOfnHoa/NWsIZ1BIZQClLaGxjyO2sOkNSzLppGJOlPrlPJloZW+psklGeh+1F9QwJs/VkxliK668sIIShHbbW8r25GbsjFC4yWIPMG3RpNyuDOmm1j2aBmTcXAeSnP9f4oM7cmnZDslsbGmRsaR+ntXeIVWfTtxdeUTMlKDTi+5X3/qgCiVMJSk/OvH7CiSaVdD6ifYebbP3DUeWVJab3clHcRRXTl041zkv7s8Ulkc+2KV0ulCXHR9KTj0xRLTbS2YrXXdniH9zVOTfx4r7l+Jjc+Teo8aRtaYxPIYCjin6OrCQKX7EwEspUO/OmJlGBSJZ/eZ6ImuA/1O/DCx8VLGpoBY2zGOTjRycdx3prQk7axXGJxmlIVzChiu1sVYMJBwGUqfBknsr7lh1QouOKTDlryQDyVu6fxVysJS6pxhSQrcgEJzkLTipquwCWhUd1HyEhK+QKM9DTXo+ZIWldtQ6n3lBALZJ+dNHDmm8cW8iLzYAoPNfBh22OsWWc7bpDXDaUd7L6PqHlU+/wAibRaF6dY1AzHUblHeSgux8gOt55pcxVCvzy5USJeIra0KUrhPM4H5a/OhUmeLjFkRpEBx1l5Cm5DCwnCjjqKgrkHlOFRrUkdtudquenpDmi7c5HhxeG5cYThyW1DqtJ8qe7Hq5LFvmXOcxmQ8lAhOIGCcDGDSomB+ArraNE6aaK7ndnzLmvOY3FkHKWvtjlTrcXYOo7AubCaLSWXihbGACytJwa1i0MvGGUvL4fxhe4kZ1a8plDEQfMBxF+qzyoQyPy0AfT8I+5orqVsyLs+583xYTz61iab2SUxxz4CeI6f1HoKOcdACefltkmdFRi4hMdI5uKCAPPzpusNqC5UZlwFKXknd8P7AUiz5s72pDUBKkqSgqDm3Px+VFffGpIk+3Kjvp3Ib2qLg+o+lAs+0M50fEZOnVlKx+O9ywWBpxlox3R+YyrYeXUedMLaghOTyA61N9J366R5JZvLoccWBheMU9KlcVo4xgj+aXLmAcmM9akoBqCr94o6d08pTa3XJL6eXDaHf70ov+Kup9QqLFgsSY6F8kuvdR6101LbocZxcluA2t0q5Jx86qmmrrvfGpLsJM5yLHjYEpyMnAQT9II74q2g82CoO/wCsovTgpew9v0lDasjzO5d61NvmvZLjbb4SPtWzT2/Tupo1xiTFPxshDoWdysGoPG045qC+Ro1qmz5XtjwaadeBCgfqUfQUwWXTeqvxObRb7g/KVGe2lW4lKgk4NarKbqGDWN5mam6jIRkRD29Hc+vpTKLnbZ7TG0+0tcZsAcisDIqXWjxo05OUiFqCE/bZzC1NKcQklKlJ8gKfNBXBci1DfniMjPPry5FNJ2r9H2bTupZd9ERL4uCd6GzzS253UBULb+CM/qVUYpttWr3FzWjNxGtYnibAYQq22wshxvBDim+6sVSIjFinJnTrI6haLsgSHmQccz3SPOk2dap0bgT0XBE5ie2GHY4VhJbI54HmK88L5TIYmWGXEW0zHUpUWajqEZ5hRqOHktkISexE1ZuMuG6/G21bf/JN7tNZafkPgZ4atrSPNVDWwphhW85cUS6+r18v2rQq3rZeQt4gvgYCeoaHmfWht/dMazPhoHe6NifPb3P706WNxBb6EQq6+RCDyYAF3vd4mR7fGe9lalOltkhPzDPM5rpqPR1zj3l6FbpU6cmOkKdeKyMKohaWVXGwRWoykomQXA7EcA+UjqDVDg2ibdF+0TZXDW9gvoZGAo4pYOTWjfnG9cC61f6Z/iKmj06kgSmrddXfaEFAW0sHJR6E1ctMK9tYCHDzAx9jQWJaYsGIpCGgDgFSjzPKjGlGFqWtY5JJ5epoRl2I7ckGhDeHRZXXxsOzNd0soDqXNgXtzjI74pdh6cQ1ZVWx6E24tyQZDy1JzxlHzNUhxlp+KpRcHFR8yTQZSsdhiqUtao7WXGpLl4uPESIGiXba+49CDUYuKUrIHNBP+vlTBpvTrNjkIUwjDil7lKx8Siev80RckFvnmsUuZIWlCY52ubwdw61HIyntblYdzTjYiVIUqUAGH4TYtV6u7ASUtlIdAH05oX4h3Rtpi2MBClrfKknanPUYFFGUOyZl0ec5rUhLZ9ABkmsrr8Z6M24FsKRg8NxfMA9+dTttBQr7mDFq1ctn+P8AET32XbLpZ6VKcLfutl1TRUBjeroB61s8K5CZzTDpGG7nHKykjluzzpS1hqRjU1wVp2A6F22MhTryx/3nv/gNMfgmAvTEYqxxIMpSSPIHNEsHDaigs/lv2gvqeeuTeFTwNxDXGZC3UIUeEhRUpxR5qAHU0ipviLpepDDpCIzp2RlHoMef3oxqq7uphvRY+UJfONw6hA7UiLP5SnAk4TggU1Zh+ReAMUsJvicWa3HDTcZVvvbtuWkp3jiISf7qs2pva2nHKoncLrdbE/CeiuB5xttLyFuJydvdOat2mJse8WqJcIxHCkI3gf6nuD++aUupUWVsGaPfR8um1GWs+O/eFlBSo6kjPMdPOulm1BEtziWSshw/CUdNp866oSE1lme7YykyJYZbx0Uo4zQxgSIVVhvuIzIvyJ764gt7ra0jcH/pVXqvl1oTbtcafyY7lybQegJ5CvZ/VljdlIjR5wkOuHCUtDP81DXufFWU64kCaJBzXluaK5jasZ2nI+9ey2ipWKK2OAp13ckZIOE/eq2GzLDaFQ7gzxO1GnRPh1cJzSsS5ixGZPdS1Hmf4NTTw1Zu1yvM+2zTIdtLEQJKN3IKV3/usP8AkBraNqO+w9N2t8PQrN8TzqflXI9PPFM2gUSbi2xdok5EeIuImNNSo7fjRzzRkYrDHDkeYr15oN7IDFDSVkMXUUuIBlLRdbHPPKm7wyuHuS/OQXjtizVKQrPRK+xrHo5KHNT3BaCHG0lw7gOue9dnrcr3vPjMc3WCHcDqM0yuoYFW9RZRiv5D2f3k1usVMpohQ5K5g+tLUiAW4ikYG4ggeppzkICmz2Bzj0oJGiidMXHKikpSVg+WK2sm5hV9d51vFqbXpO3XpSmy0GFxzhXxcXPIV18MNes6XfNnuyyi2Sl7mnv/ABnD5/pNAZ61KjCPxF8Fsl0N5+EKHegEpIcZUo8956GsOZSLUKPCODkPQ4dDPqzjfKQUqSQClSTlKh5g0oak0gi6yzPcnSHHAfhaJ+BPpUe074k3/SERkMPJlwOnssj4ggfpNW7Quqo2u7Mq5sRHInDVtW2tQUCfMUqZGLZT3PiO2H1Cq8jXYzNbbOHShr3UysgjKlCqDAt8aHGTwYkdtWOZSgZ/mscRtKSMUZYIKCeyRk+tYhCWTe9mgZxYadkO7EIyfXkB6muWotRIt+lL0m0SAp2NEWVyUdEK8gfOka8a1mahlP26FugQGllDoSfzHT6nyojdShnw+u7DKOG2IS+Qrij8gJU9RNZZp89WpkyGuJk5JKyT1USckmq94U2ePqF682+Qp7h+zAtobUQAs9zUs04yDp56cpRw2rASOtUbwou1zYvIZtrzbAuqS08VpyQgDt60+BSaiF+p5spAu233Grw/s7lqbnypoQjYsoXg8ghHInNYdH3RU7Vcy5OH8uQ4Un0bHIH/ANV18S76uzo/DVvQWoicKkuE/mPFXbPl51i0iwEocWk43kJA8hirFUsjWH7kSwVwi/U//9k=", "prof": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBAUEBAYFBQUGBgYHCQ4JCQgICRINDQoOFRIWFhUSFBQXGiEcFxgfGRQUHScdHyIjJSUlFhwpLCgkKyEkJST/2wBDAQYGBgkICREJCREkGBQYJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCT/wAARCABeAHADASIAAhEBAxEB/8QAHAAAAgIDAQEAAAAAAAAAAAAABQYEBwIDCAAB/8QAOBAAAQMDAwIFAgUCBAcAAAAAAQIDBAAFEQYSITFBBxMiUWEUcRUyM0JSIyQIFnKBQ0RTYqLB0f/EABoBAAMBAQEBAAAAAAAAAAAAAAMEBQIBAAb/xAAnEQACAgEEAQQBBQAAAAAAAAABAgADEQQSITEFEyJBURRhcZGh8P/aAAwDAQACEQMRAD8Ag5rEjNZ7a8EmvTc+JCR1Ipn05bYF9s8+0uLbi3FSg5GlE/8AjihdqfgtpcauMQvMq9QUnhSP96drGu0QIaJtstRU6s4ZU+ck/P2r2MzogqJ4dpjpfkzitYdSEJZSdqf9XNbIWkLbb0hDTJVjOFrPKffFFJbkmU5502W44s9Ep4SPgVDl3eNblvxlLTKubUdchNvQf6hSB39q2Dj5nCufiYXowLLaX7jPdLMaOncCT+of4j3NULqfUzmuULadm/RwI6PMMdI4PPc+9aNUeJ9w1RabhKvC0pcS75cKGgYQzjuR3PzVfi6Sw240tHlxXlBbyUp/NWvaF/WAJffjoD+5Z9ssadTwoiLItT0OAnKmyeULPc012rT1wtE6MZiVguLT/USRtA+9Vzo293PSjyr7b2kyLOfS+1nG8eyvmnuV4x2nUzrMNtIt0VBSoJd5GfvVvw/kqkUUtxjsz53z/jNRY5tr5B+JafidpFu3WpGsrCF2++WkIcDyf+YRxlJz7016X1szfoEJ119mPOkMhxyIpQyOOa541D4ny725DtMvUZVbCQh5aOwzgD5oFO0lq+BfHpFlh3ackgqiTAlQCm8dMV8/5MeowWtskfP3PpPEeyom1NoOMD6nXz8eIi0TZdqixPODC/JTv4LpHQ/eqO1YyE2+2RXYAF6AU5PeaOUjnhIpatE+6a+afblXS4Wj8OaR9SGklKMpHRQ96kPeEOo1WhdyZ1JPZfX6mUPAgOJPcntXtLprrRnia1WppobDE4MJtsqcUlCRlS1BKfualN219yWYgRl5LnlKSOx7n7VkwnCgocFJyD7GnG2/hl2QJrkVSJrY2OlB5UD3rs2IsQLIzNuDrJdKoUQ5fd6FRHVIokL2mTJBZR6PyMto/iKKNR7VAaVC9bbSiVAr6ZPuai3OyokRFMWma3bXFniQgZKR3xWhOwZrDU9407ptc+y2d2fPJ2AAbvpv+7Heq/0V4U6x1RLkaovl2k2RyUClTix/cPoPUAdhVy6UsaNPwyyi4SJq1Hcp+QRk/GKNuAOEqU/uP+oemsEzpXPJleNeF+k7DaFwmbWh5o+p2RKVlSjjk89KoXU2knrVNeFhaduFtJ3HKclBzyK6E1XDdu0/6dy5ebb0cqjsHqr5NR27e00gJQhLLY4xgYNLPqWQkKI3XoUsAZjObW2IhjyGHk3WEpZJDTaCUKPyKYtCeEydR2Gfqi+zJNvsMI+WlbTW96S52ShJ61f8GGFuFLbEdSyP3tpOR8USu/lR4sC2NtlEdslxaAkBIWfisPq22khcQtXj13hd2ZUnhN4a6Sc1Cmc7MfnpjJ8xuBJZCMnPBVXQy7upKEttOJbS2cpCeAkD9tJK7cyw557DSGZBHLiABmoNz1h+EsrXIiPPKQCQloZKqwmsBGG7hbvHHO6vqTrrB01Eb1JqG4zGIBuLaUhjfsQ6tPx7mo3iH4htO6ctdvtydiprKEuPZyhKEgDAPY8UH0PqfS/iwxNseo7YC/HV5rTbvBSnuoY7iqe12qX4f6hetVjvSbxZH8qaSs7hjPKCeowae0WoFdg3Do5xI/kdIbKyFOOMZl2We0tXKIPJmCPMSshSHknYpPuDR6NZ4liaU4/cEuSHEjIaHGKS7PqdLUGMxKjqTJCyEpWrAdHvjtRdySp3KVLSEkZ3g9B7V3OeoQADsTK76ghMNqS2yp7OdiSMlRoBC1FPRfGof18WK3JztacGRvxwg+1DolxE66ugtOBDSipKyrjj2ofNjxrJFeuE1KZVznuFTCFHhkfzzSN9zqwAMq6PS1uhLiH4Wo77cZr0abaZrc1t0IEdo4QpOeoNHLvbrpEZYbH9BUhRBVnKkp7g1M8P7i/Os7Uh3eoIAbW+4fU6B3SazuE83m8KUnPlt/02hnr81tnwm49mCSrNuwdCD0totsMpZQXEt8gEZKjSxKVfbnueEd9RB9CCdjaB85607y7W+pJS2+G3M5S51GfbFIGq9OammwZEtu7PvSGDzDaO3en4pUP7uTHWrwmQMzCPq+bZ5KWLiy9G2n0OZyEH4PtT9aZ6dTx/7Oay/MOCtpZ5WPcVUdz0lqay6eg3u4SvNEt3Ybc4dzjaT0UfapNgsk5y4pMJ12OEkLDiVYKT7UR2XGDAVJYW3Lx+8uRSnWsRnk7HMcp64ofNjgJKUjJ5wSO1DY0t2MVLmPk+n1uuK6c9ayka602/iKbgcjI8wJ9Ofk1NYE5xLQIXG6Z6D05Ch6iuV1aYSlamClXp7Ec0ks/4b7xfLjIuSZ8dqxreU8VEZWQTyB/vVo2J6LFtEqQ1LZfMgBKFtLyOexp/tUHyNFutpTlwsFWB1BzTNDNnj6knWlcZHWZzHoSbqO87Y9xgLcbQT5MxxGCkY6U+T3U2kRYMiM47KlJACiMAp75pof8ApIjL70lxpiKxlSyr0hAqE/qbR8+yGa5PZnRE4GWv1QfYVRe4VDAk1KjYQTFKUW24riWmtiWyQkADj3+9a79Ymr1AiOtqUHUgbF4H5e4NaJl5t9yaXItza2mk5DbbgO5Q96HWTWDFjl/ht2SXLY8rc08Acsq+fih3VlkDxrR3Cuwp8SwrFcpDkVq3Liojw4TQbbQgcqP8qByZ7ttlugZ8xCjtOKIabvlovs2SbVJ+p+nSEuOEEA169RmlKCykFQJSTih2AmoEw1JUXlVHEIWaebuwtxz0uoIz7dKymRPqBgLU25jAUKixEs2iG2AN5VztT+ZVTI0uZL/ShKSk/uWOlT3OTiWKlwMwYjS7QcU666/IWc5U4c4+1bmLe1CWUtoCQrHQc5962364rszaPPlttuLOAD0rVFS642HFrDgXgoWO9dzgTSjd1AniVZptwlQY8IENJZ8xYHAXjtVY26NqGXGmTfw1LlljqIlDYMN5469c10xNsf4jaYUqMErcbT6fk9xQm2aVTNS/bDhFulObnmAkgKVWVuKHbjMUsqFg3hsY7iT4dWNqKwJNmXJkw5u3ykLT+kR14q8zdpls0+mQ1EQ8+2jb5GeFnPeoCIMbSelrlMgMNIVFaLbG1PCDjrVVO6muTNrfgtylLEwhx1ZJyk/FOaalz7ie5L1dyE7QOBEzxK1d/mb8VscJwiKloLQrOCtQ5INUja7xLtEpEiK6ppaVAlOfScdiKcmLgqVPcmDhbjh4x8dKHp0mxd9RNtMOFtl9YU4jHKSeoqiqckN8ye7HAKcYjC34wPPW0tfhkdNwUgpL/wC0D4Hao865OP2+J5wC3nj+bPpXn2pUktsm8zoH05ZbbCmmkY5Ch/8AaIaOXJvVztsB31Mw15B29AO1EesKhg6rC1o+5feh49vstmahxGFNkgLdcA5Kj2Jo06WpCnXHdyecJH/ugEK9C1SEtKAS07ggEcZpiZuMV1BdcASP3cfn+1Kt70AEp1n0nORCVgitoQ5MlIB8tJXuUc7EgVs03rGyaoSpMWQlmSlRSYsj0KOD1Getei7rxCkNsNqZYUnGccmhEnSlsuEZCJMXDjXpS816HEn7jmhMRUAMQqK17E5xGO/WK23OKtidES6CCORgp+QaQItl1JY7uiDYCLnHdUMNOH9IVvd/GbE59PG1Al5sZCWJg9R+Ao1MsevZGn7l5lys6iQQlb7CspQD80BrKrODG6676eRzHOTGvWmtLtPzFIXhze4lv/hfFes+qTJkBmG3w4MuFR4ZH3qY9qS3ap0dOVbHFLDnpDak5VvzSVqNp3Slki2MO/30xIfnrSMHb+1IP3pb8YvaBUeMTx1SrSxvX3Z/38Sxb/folsfjWGU1vhT4yvqXt36eRwqqZusaDHkrZgzTMaSSEubduR2rU9OlS1BUmQ66QkJG9WcJHateB2AA9hVuuvbPnXfMqS3twnpTin2nIgVwkDkZqf8AhMmJNanxnESEpwFKQecUvwNTkDyXY4UE9h0phjKBabkxStnfzjNZJK9wq4PUjeIFqTKQxqWEkJWMNygnseyq9om+29t6NBWw3FeLm4u/9U0yWOSzPU5FlNb2Xf6TyB0WD3+9I8/TCY2orjYUPkuw8uNvn+PUD70VQL1NR7gwx0zi1epcV2iInxFI6LxkH2NAtM6jVbrqiBeFEsBW1CldAaFeH2qpN1bctEweY9FRuS/n8yfY1t1VGbdbD+MKPQ+xqbhqH2NLYK6mv1FnQNlnx5KU+WUBXHoB4xXyZGC5mGFABY9XxVDaG1ZcG5iITjy1hJ9Ks81fNgH1DO8qVuSAF5/dTJK2DBiHupOQYA1BoiHd1NrefWh9JPlqT3Pap8LTryNH3LTqFp+pk4SJKhknPzRlvbIvDDashG/akex96Zr8tjT9mud2DXmmEwp0t9lkCk304ydvEc/Obaofn5iSzEh6C0620kJckISNhPClu/yPxVfT5sm5y3Jcx5Tz7pytZ7mqvmeNGp3J8ly5qYnpcWVBDg4bTngJpv0pqljVjEh1mK5GXHAKwpWUqz7e1NabbSu0juKaoPexcHOIbSms8V9QOBWwAU7J0//Z", "felli": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBAUEBAYFBQUGBgYHCQ4JCQgICRINDQoOFRIWFhUSFBQXGiEcFxgfGRQUHScdHyIjJSUlFhwpLCgkKyEkJST/2wBDAQYGBgkICREJCREkGBQYJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCT/wAARCABbAHADASIAAhEBAxEB/8QAHAAAAgMAAwEAAAAAAAAAAAAABgcDBAUAAggB/8QAPRAAAgEDAwIEBAIHBwQDAAAAAQIDBAURAAYhEjEHE0FRFCJhcYGRFSMkMkJioRYzgrHB0dIIUpLCJnLw/8QAGgEAAgMBAQAAAAAAAAAAAAAABAUBAgMGAP/EACsRAAICAQMCBAYDAQAAAAAAAAECAAMRBBIhEzEFQVFxFDKRsdHwIiOB4f/aAAwDAQACEQMRAD8ARdN4cbsdSY9vXA+h+QD/ADOpW8ON3DP/AMer+3/av++s2CnZ6WN2RMkZPA1ItJGT/dp/4jQLO+e4+n/ZfpCXB4a7vbk7frcfZf8Alri+Fm7pm6RYKz8Sg/8AbVcUsYH90hz/ACjjU1stUdfdKWmMKdEkqhz0j93uf6A6jq2ev79ZU1gDMP8AYuzv7L02a6DouMzn4hHPKKDxHx+ZI9/powtsCQVcDDkeaMk+3tnQ5NUToQy4EZyGHqAR6fbUsm4o7TRu4+eqdDHBH3zIe5x7AYJ/Aeuk96vYxz3MCD5bMaVy8K9neI97r54rnWTrVWyCkLQKsscLwsvTIJPSTpHT055DMdee99eDG49s7suFrprZV1NIkrNSTZU+bAT8rZJGfYnHcHtp37c8XrmtBTR1NNSJUQxiJTCnQirxlugcBjgduPpoe/6qKyir9s7Vqa+3SQXuZpSjeUMCBR8ysx5ySysF+pzorR6k7vh/TsYe6hl3iJB/DfdCnH6Eqs/dP+WiLZvhbJLXGbdNJPTQoA0NKSB8Sc85IJwgxzjkk/Q6XVHRrXXKmpWARZpUjJAHygkDXoa008FFHCERIYoFCqowAqgY/wDx1vrr3qrwp5MxAAjE2eaeiuMNxnkEaU6/q4IlCqqjAAAHAUf6caSvjf4X3G1eJFxNhts0lvrwtfEF6VVGkyXUZIyAwb7Z+mj2betPbKRp4Y4Sywhoo3cgzlR2AHuT39NDv/UfU23dmzNnbupArVIMtuqulMeW3SJBG2cnIPVjnBBz66V+Ci1XcN2P3m7lSnHeKqPw73NNIvXaZlx6l0/5a5UbEv1MCv6NkZj6iRD/AO2hbyl7hF/Iaj6AG4VfyGuh2uT8379YNgQts5hACTRmRSCAFOCDjg/bOteSxlIIJRgh0yfmB5z2+/01k0SCNlKj5wwOfTGi1Yfk/DQOoYqciMqxxgzC+B6eCNW7X5dHXwyyA9Kk5PtkEZ/ros29sC+7rWaS20LusSdfXIDHG4+khHTn6EjUNXs240LOj08cskaeY6wzxysq+pwrH+mdDdWVdQQQYPXrc81JPJR0sReVApeXKlVJ9MHvxj7aypdubovV6t9fZo6u5NUQ9ZFHA7fDEHDxuq56RnnJ4YMDrvvLbk8bwfAyx1E9SvmT0sBy0OP3eojjJH8PccZ7677Ism5kaWkipqqGlqJEMrSSGNSoBB7HLHngEEd+2mY2rXvHfEXVoqHEYG1ahqGtxUoaSop5hExqIyvlyD94AMMZHvjjvov8atkbt8SWiagtjzUVrpIzbmimj/a5pSpnZwxyoVVx6cgd88VttbIs1oC1tbTCujc9JhmndSf5gqtkEe/bn10WXe+VNu8sWaadaF4BTPHJKWMYzw6uOT0n7Hgg5zrnPiOjabE594eiqF2mIl/ATe9vrLWos00c5xPUTTvHHSwYYFUEvV8zYHP1IAzg6LN62m82e3VMIoGrqlo/MWnpA8xILAKG6Rxknt6gHTKiv/7aslymnrZAOzPwfv8AT6DW4N10t+HwVfFEaNiPNTzZBkA5xkEe3b10Pf42HcM64Al00qsOJ5isln3l5slVuS0XCjppshaielMeGHIXGAQp9M+vbVrfc602zKO2N1Zra81aqewSKMp1AfVpMf4Tpv762Bt6O5UV3k3tc6UVksjQ0Vbl6RFUfMqsoCxhR2LZ/wAzrz3u+9ybgu0lSyxxwwgU9PDG/WsUSk4GfUk5Yt6lidPNOetYLVwBjPEFevZmCkwA4GqxBGdaMkeTyONQSxjqJCkAnTdTMiIz4tj3VCBJSrT+vVUTJGuPuW0bUL2rbsUSxJTXm5BADO6Zp4G/kRv7xh/3MAPZfXX3xHtVjtddVSwVoeZ36poowAiMeTz35bJCjt/TS6FyrBUho+vyhk4cYJGPf00nB6gy0a3U2MdtUZ923lc7uIo6+vlMcaeWIY3ITjuSBwSfU/btofr6qIxloo0fpPzBmAx9fvpdtdLzVSPHBKoLR8seBGO5bJ7d/X31s7Ts9eaxaaqrZZw3SxRl4Q4zz78eh7euoXSgc5gF2nsX5zDLbm1f0hJJUpBDTq3T1O3Ax9B/to1akt23J1CotVNHGAEZuOo9ywHb7ZJ1j1FwWjoIIKSpk81iHZsAfLjj7E8fhqez2xZ3EtS5kZvmCZP9ffVNS2wcmZnapwvecN9NbNIskVPGRIT1RxhD25Ax3H3zz661DGzxAA5/11vW+07eqoDT1FBTh27krgk/Q986z5aCO3ztSQMXhh+RCfbSfU4KhhNNrAZJgrU2ioStE0VVMq9IUx5+XA9dMrZ9vio5hJDWRmjESfELUoGUTYJOPbjByPtzocnhV17D76lo7Odyxy2uorJ6Wg4ebyG6GcDjGfQfXS5jvYZ8oZQfKNqqoeuxSPbwjSGMyxKFEiMcZGA3v6ffSvn2nszxftJobjSU9svkWVhrIIFhkB9MgcOM91P4Y0zNoPQw21KOgeV4YOA0jl2I98nSwvTW2yeKdZS11Z+j0k6Z4ZoQCA74ZWZSCFCkNk9jgcd9PEYqqX6f2I8pZKWsc1n3iB8QPB3dnh/HJU3S3xmgWURJXQyq0UhJ+XAz1AnHYjjS7nLu5yAPoBxpm+K943VV7lqLVuaSXqpWBhjMnmIyHJWVXwOtWDEg/XGBjGgyhsNVdapKejiMjsVXOOBk4H5k4AHJPA10NbnGWGIucDdtXmMOO2Z/W1cjTSN2HoPw18q7VA0bkoxYr0qo+url0VLXbbZWUlxkllqY2aSCTpYwlWK845GcZAPv66zp/hbnbv2w1kciufNkjmIV1J4ZgOR6Lxxg599LAhxv8p1Taysf1qOTMmCez0dPM8Dx11QjN1QxcsCnrz6Dvn8tatoukk1IrCFIZZk/WdPpn0Hr2wM6qvsOgp7S9yt9dMVeQU2EHS0ZKlsMezIQp5GD6Ea0rPZKhab4go/QmPTgL757e330dQFYbh2iDXhlbDHmT1d1p7HQvW1jkQxDOB+8x9APqdUrot6+Gppr5crrBXVsXxVJY7S6wmng9HmlIJGfYAn7a1btY1vVnlpQI/MOHiZhkK6nIP8Aofoddd7bdi3nVzXF5moKuspYIY0mJHkSxrhkJHBU9wRkEH3GNSr1Al2GYsZtq5EobW3tdrL+i6i8VFVPZLo7R001ZKsssZVuksHXBZAcAhgCMgjjTVirhI2BknPOdJnbPhH8NKhqq6OonijlmnSHLRqPLYJGp/idmK8enc8DTVtMb01FTtVKyzGNOtT3VukZz+OdJfGUqJD1zel9w7zUL4yOcD11j7t3XFtTb9RX9LTyP+qip0JBmc5OCR6AAkn2GiGgpzdpvhaVA8pBIH++l/4mbF3DcrhDSQVMtuqKeCYxHrKJK7npdC47ZQ/iG9tJ9HUj3qtvC+f4hbk1ruku1t0eINNt5d/W6vWrpaNDPPZ6qjSNZKMN0vLTsrEkKQVOcMMZ57aYHipRQX+47d3DQHMdbRKRL6FScpk/4yPx0vvDLZ9Vt2kraUVbVtZU2mptfkQv1xedOR0ovphQGdj2AGe5Gm74kW6r2xsa1tYbTSVcVshFJIjAhY4ekDIUEZHUB9sg66O9KrK2rowD+DCfDtV0bFvsHHMWV72r/a+xmx1YNPcLYrPQ1cq4EA/ihlb0jY4wf4W57Z0M+E1okO+LVRTIkSW6Z6yskZQSDGDnJ57HCj759dVb7vfce7lWC6Vn7HEB+zwp5cZx2LAfvH/7E6PfCOCit1ruNXWCmD3MimpSSwZWjyxywwAMkHHc4HpqBv02mO85Mrqr69VfvrTbnvAW+bcqaCkhqHMbRzEKrpIrBuMjGO4I9e3pqqLdLDC3TKuJY2UhTkgEdj7aK9sX3bFzVaC7g0NEgMgQTFolfqwFQclFKknA7togvG1dqyw+ZbLuaBkYq0U361cg8HI5AORhskHI1mniSqenYCP84mrIlh3JFFLVXH4eeqpbe8tNTL5kxUgkAnHVjv39u2tS2XiWtgp6VwYURPliGSU9fw51Ws1yssd0hS7NX/AySP8AFw0x8tguTgZ7kg4yAOPqdVdwUdRtmaOropYpqOqbMeJs4XPoSAWAB7kDTH+QGzHtF1685Bz6wytwmikADIyE89QwR+XGiKlKjB6s/TuNLu3bhttUqiOtjmdGx0yMVwPfHroqob9FIAOoYA44xpNrFcHiSrgrib10votNIJWpp5owwDeTGSI1JwWbHoPXWhSSwVKhwUkDcgjkHWPT3mHOFkVmHfB7a4aaiqHMhp4utu/cA/cA4OlbjjB4l0UGQR7eoKC+xi2X6tpZGDzSRpMGkTkco3deSe+caaN83RZqq20gedP0nOfKWFsFpSqkk49gBnPbnS4a3wTkK9HRCMHI6YQD+fcfnqWM0NuQpBCileA/dv8AyOT/AF1lfbldrHOf3MZlScD0hvad10tthkElLBDMq4EiQAFh7HA+2tiu3ZS0mxKu+XmKeqonCRyU9MwOFLdJdSCCODkgkdvTQRYbdNfnElSr09IHUee/yrLlsFVJ/i9gM57aDd7bmpbvDbrfZZ62lpqAzqyOFDTs5wXJX3XKlSOPronwem17t2eAPvBtUQq4PeDcFbbZNxVUFDaBXUNQ7w0tKjvEeTiMg5LZHsSfXRPBsvflt21J8JYHpp1njnWoFZ5cgKHuYixVjjKjgHn10IbbuVut95ppAHTyp4itYFyIWVwWbpHcY4/DT23Vf5a+e122jqswNVQVb1UURYPGhL4AH72SFAHrxp9qD0yE8j6wWisFSfOedzv+3zxRrLbKGWqxh55omfq+pWPpwfuW1Y3P4qT08NElhpaK1Bk8qVIsVMVT/MfNUlQO3T9dL/qKk9Jx9tUJVE9KskvzuxYlj3PA0wGjpB4WQtxIIEIZ94i6v5lXb7ZSzoxZpqSDyRIP5kB6f8QAPodX7PeqP46N50jnikBBVsfMcHpP5478e+lz5jq+A7YXsM9tH/hNQUtVfrq9TTRT/A22eqp1lUOiSr09LdJ4OMnggjRLKAJkqmxwJlXi5GsnSSmt9FTvG5JRFYN1fUk5yMfTGqNvul7p6tIkmqEjZv3S/bPsTqzXSPd62avrnaeqncvJKx+Zj78a6UzEVpizlFGQDz/nocsNvIzGnwSO2O3tDWle/JErJL1soHUpTDff660v7RXe2MRUhHYrkAZGB76lpqeOg2pb7pTBo6uWukgd+okNGEBA6SenufbRRTxx1VCss0Ubv04yUHbSa0I3cTZdDs84LXPfV8pduy3inoYzSxyLD1uzck55HuBjk/Uajp/Eu311O8EDyxVDKnRVPGshRv4h5R4wTgA5J+nOtO8UsM9praeSMGGGCTy4xwq/IewGrngRtu0VVjkv1RQQzXOB/LiqJMsUA7YB4B+uM/XQ5TTpSbWTkH79oXTUwsCHBBmfUbm3Tti9LDc6+apDwwM8MmOiSH99B0kfIRnOcBgfXWbWbjnEc6q0BNUpYmFF/VknsDjOccfjo08W7ZSUW4Yq6CIrUTxpNI5Ytlwi4OCcDt2HGlxWzvNapZH6S5rFPUFAPKNkcen07aY6K9bFUhZzuqG1yoPHMhoYqiYTLC4RYojUEF+nKDuQP4j6474B9tMHau96xdptSO5aSnnQRyFjgIxyRj6YPPsdLqinkhKTRuyyIcqwPIx20W70q5LZtbbtwoVhpaqtk8yoeGJE81kAKkgDHBJ1vqQHwpE9ps5yJ//Z"};
for(const k in PORTRAITS)if(!FACE[k])FACE[k]=PORTRAITS[k];$('face').style.backgroundImage='url('+FACE.zotik+')';document.querySelectorAll('#mates i').forEach(i=>i.style.backgroundImage='url('+FACE[i.dataset.f]+')');
const PORT={Zotik:['🦊','#e8731c','zotik'],Mira:['💙','#3b82f0','mira'],Professorium:['🥽','#4fe8ff','prof'],Felli:['🌿','#9be05a','felli'],Boro:['🔨','#c0603a'],Finn:['🎒','#5a9a50'],Elwen:['🌸','#e07ab0'],Sari:['🍞','#d9a050'],Mondwolf:['🐺','#8aa8e8'],'???':['❔','#8a8aa8'],Vexa:['😨','#b03aff'],Korrod:['⏳','#9aba5a'],Mirrel:['🪞','#3ad8d8'],Ashen:['🌑','#aaaaba']};
/* Geräte-Sprachausgabe für Dialoge: Browser-TTS und nativer Android-TTS-Shim der RicoReWi-App. */
const ZOTIK_SPEECH_KEY='zotik_device_speech';
let zotikSpeechOn=true;
try{zotikSpeechOn=localStorage.getItem(ZOTIK_SPEECH_KEY)!=='0'}catch(e){}
/* Echte Sprecher: je Dialogzeile ein kleiner MP3-Clip in voice/ (Schlüssel = Hash aus „Wer|Text“, Liste voice/index.json, Erzeugung: tools/zotik-voice/). Clips laden erst bei Bedarf, die nächste Zeile wird vorgeladen. Ohne Clip spricht wie bisher die Gerätestimme. */
let ZV=null,ZVA=null;
function zvKey(w,t){let h=0x811c9dc5;const s=w+'|'+t;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h.toString(36)}
function zvLoad(){if(ZV===null){ZV={};fetch('voice/index.json').then(r=>r.ok?r.json():{}).then(j=>{ZV=j}).catch(()=>{})}}
function zvFile(w,t){return ZV&&ZV[zvKey(w,t)]}
function zvPreload(w,t){const f=zvFile(w,t);if(f){try{fetch('voice/'+f).catch(()=>{})}catch(e){}}}
function zvPlay(w,t,onEnd){const f=zvFile(w,t);if(!f){if(ZV&&window.__zotik&&Object.keys(ZV).length)console.log('ZVMISS\t'+w+'\t'+t);return false}try{const a=new Audio('voice/'+f);a.volume=.95;ZVA=a;a.onended=()=>{if(ZVA===a)onEnd&&onEnd()};const p=a.play();if(p&&p.catch)p.catch(()=>{});return true}catch(e){return false}}
function zotikStopVoice(){try{if(ZVA){ZVA.onended=null;ZVA.pause();ZVA=null}if(window.speechSynthesis)window.speechSynthesis.cancel()}catch(e){}}
/* Eigene Stimme je Figur: Geschlecht (w/m) wählt eine passende Gerätestimme, Tonhöhe und Tempo machen sie unverwechselbar. Unbekannte Namen bekommen eine feste Stimme aus dem Namen. */
const VOX={Zotik:['m',1.18,1.06],RiCARDO:['m',.95,1.04],Lyra:['w',1.12,1],Mira:['w',1.25,1.02],Professorium:['m',.78,.9],Felli:['w',1.7,1.15],Nia:['w',1.35,1.08],Rovan:['m',.85,.96],Erzähler:['m',.95,.92],Eryn:['w',1.05,1],Veyra:['w',.9,.94],Aera:['w',1.3,1],Vexa:['w',.8,.95],Nerea:['w',1.2,.96],Kael:['m',.92,1.04],Falk:['m',.75,.92],Nuri:['w',1.45,1.1],Harlan:['m',.7,.9],Brenna:['w',1,1.04],Toren:['m',.82,.95],Mirrel:['w',1.1,.98],Mara:['w',1.05,1],Korrod:['m',.6,.86],Boro:['m',.68,.92],Ashen:['m',.72,.88],Sela:['w',1.2,1],Hanno:['m',.9,.98],Mirael:['w',1.15,.95],Bruno:['m',.7,.95],Finn:['m',1.3,1.1],Elwen:['w',1.35,1],Sari:['w',1.1,1.05],Mondwolf:['m',.5,.82],Grauwächter:['m',.45,.8],Moosling:['m',1.6,1.15],Kind:['w',1.5,1.06],Großmutter:['w',.86,.86],Merle:['w',1.15,1.02],Pia:['w',1.25,1.04],Tomi:['m',1.4,1.1],Ilse:['w',.95,.92],'???':['m',.6,.85]};
function voxOf(who){let v=VOX[who];if(!v){let h=0;for(const c of String(who||''))h=(h*31+c.charCodeAt(0))>>>0;v=[h&1?'w':'m',.8+(h%9)*.06,.92+(h>>4)%5*.04]}return v}
function zotikSpeak(text,who,onEnd){
  if(!zotikSpeechOn||!text)return false;
  zotikStopVoice();zvLoad();return !!(who&&zvPlay(who,text,onEnd))
}
/* Zeilen ohne Sprachclip: Tiergebrabbel (Animal-Crossing-Art) – kurze Töne je Buchstabe, Tonlage je Figur aus VOX */
function dlgBlip(){
  if(!zotikSpeechOn){sfx('talk');return}
  if(dlg.cl)return;
  const c=dlg.txt.charCodeAt(dlg.pos-1);if(!(c>64))return;
  const v=voxOf(dlg.who),base=(v[0]==='w'?330:210)*Math.min(1.9,Math.max(.6,v[1])),k=(c*7+dlg.pos)%11;
  tone(base*(1+(k-5)*.045),.055,'triangle',.05)
}
function zotikSpeechUi(){const b=document.getElementById('mSpeech');if(b){b.textContent=zotikSpeechOn?'🗣️ Sprachausgabe: an':'🗣️ Sprachausgabe: aus';b.setAttribute('aria-pressed',String(zotikSpeechOn))}}
document.getElementById('mSpeech').onclick=()=>{
  zotikSpeechOn=!zotikSpeechOn;
  try{localStorage.setItem(ZOTIK_SPEECH_KEY,zotikSpeechOn?'1':'0')}catch(e){}
  zotikSpeechUi();
  if(zotikSpeechOn)zotikSpeak('Sprachausgabe eingeschaltet.');else zotikStopVoice();
};
zotikSpeechUi();
document.addEventListener('visibilitychange',()=>{if(document.hidden)zotikStopVoice()});
const dlg={on:false,lines:[],i:0,cb:null,opts:null,txt:'',pos:0,tm:0};
const dlgQ=[];function dlgNext(){if(!dlg.on&&dlgQ.length)say(...dlgQ.shift())}
function say(lines,cb,opts){if(dlg.on){dlgQ.push([lines,cb,opts]);return}dlg.on=true;dlg.lines=lines;dlg.i=0;dlg.cb=cb||null;dlg.opts=opts||null;$('dlg').hidden=false;showLine();pl.vx=pl.vz=0}
const pfid=n=>{for(const id in PARTY)if(PARTY[id].n===n&&FACE[id])return id};
function showLine(){const l=dlg.lines[dlg.i],p=PORT[l[0]]||PORT['???'],fk=p[2]||pfid(l[0]);$('dName').textContent=l[0];$('dName').style.color=p[1];$('dPort').textContent=fk?'':p[0];$('dPort').style.backgroundImage=fk?'url('+FACE[fk]+')':'';$('dPort').style.borderColor=p[1];dlg.txt=l[1];dlg.pos=0;{const k=dlg.i,cu=document.body.classList.contains('cut');dlg.who=l[0];dlg.cl=zotikSpeak(dlg.txt,l[0],cu?()=>setTimeout(()=>{if(dlg.on&&dlg.i===k&&dlg.lines[k]===l&&!dlg.opts&&dlg.pos>=dlg.txt.length)dlgAdvance()},650):null);const n=dlg.lines[dlg.i+1];if(n)zvPreload(n[0],n[1])}if(document.body.classList.contains('cut'))cineShot(l[0],dlg.i);$('dText').textContent='';$('dOpts').hidden=true;$('dNext').hidden=false;dlg.tm=0}
function cutSkip(){if(!dlg.on||!document.body.classList.contains('cut'))return;const cb=dlg.cb;dlg.on=false;zotikStopVoice();$('dlg').hidden=true;if(cb)cb();dlgNext()}
function dlgAdvance(){
  if(!dlg.on)return;
  if(dlg.pos<dlg.txt.length){dlg.pos=dlg.txt.length;$('dText').textContent=dlg.txt;if(dlg.i===dlg.lines.length-1&&dlg.opts)showOpts();return}
  if(dlg.opts&&dlg.i===dlg.lines.length-1)return;
  if(++dlg.i<dlg.lines.length){showLine();sfx('ui');return}
  const cb=dlg.cb;dlg.on=false;zotikStopVoice();$('dlg').hidden=true;if(cb)cb();dlgNext()
}
function optSel(i){const bs=[...$('dOpts').children];if(!bs.length)return;dlg.sel=(i+bs.length)%bs.length;bs.forEach((b,k)=>b.classList.toggle('sel',k===dlg.sel));const op=dlg.opts&&dlg.opts[dlg.sel];if(op){if(op.h)op.h();if(op.d)$('dText').textContent=op.d}}
function showOpts(){const o=$('dOpts');o.innerHTML='';dlg.optT=performance.now();for(const [oi,op] of dlg.opts.entries()){const b=document.createElement('button');b.textContent=(TOUCH?'':(oi+1)+' · ')+op.t;b.onclick=e=>{e.stopPropagation();dlg.on=false;zotikStopVoice();$('dlg').hidden=true;sfx('ui');op.fn&&op.fn();dlgNext()};if(!TOUCH)b.onmouseenter=()=>optSel(oi);o.appendChild(b)}o.hidden=false;$('dNext').hidden=true;if(!TOUCH)optSel(0)}
function dlgTick(dt){if(!dlg.on)return;if(dlg.pos<dlg.txt.length){dlg.tm+=dt;while(dlg.tm>.022&&dlg.pos<dlg.txt.length){dlg.tm-=.022;dlg.pos++;if(dlg.pos%2===0)dlgBlip()}$('dText').textContent=dlg.txt.slice(0,dlg.pos);if(dlg.pos>=dlg.txt.length&&dlg.i===dlg.lines.length-1&&dlg.opts)showOpts()}}
$('dlg').addEventListener('pointerdown',e=>{e.stopPropagation();dlgAdvance()});
$('dSkip').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();cutSkip()});
addEventListener('keydown',e=>{if(e.code==='Escape'&&dlg.on&&document.body.classList.contains('cut')){e.preventDefault();cutSkip()}});

/* ================= Quests ================= */
const STG=['Sprich mit Mira beim Brunnen.','Sammle 3 Mondkräuter im Mondwald (im Norden).','Bring die Mondkräuter zu Mira.','Besiege 5 Riftlinge im Mondwald.','Sprich mit Professorium in seiner Werkstatt (Westen).','Betritt die Risshöhle am Ende des Weges.','Besiege den Mondwolf-Alpha.','Kehre zu Mira ins Dorf zurück.','Kapitel 1 geschafft! Erkunde Lunaris frei.'];
function objective(){const s=S.stage;let t=STG[s];if(s===1)t+=` (${Math.min(S.herbs,3)}/3)`;if(s===3)t+=` (${Math.min(S.kr,5)}/5)`;
  if(s===5&&!lunOpen())t=S.pz.LUN_MOONGATE?'Stimme die Resonanzkristalle ab (weiter im Norden am Weg).':'Löse das Mondtor-Rätsel (Mondtor-Scheiben am Weg im Norden).';
  if(s===6&&S.boss&&!S.orun)t='Besiege Orun, den Hüter des Risses.';return t}
function setStage(n,silent){if(n===1&&S.herbs>=3)n=2;S.stage=n;if(n===3)S.kr=0;if(!silent){sfx('quest');toast('📜 '+STG[n].replace(/ \(.*$/,''))}refreshQuest();saveGame(true)}
function nqHud(){const n=WLD?(WLD.cave?0:WLD.n):1,t=n?NQ.hud(n):'';if(t){$('qo').textContent+='\n'+t;$('qo').style.whiteSpace='pre-line'}}
function refreshQuest(){setTimeout(artAnnounce,2500);if(WLD){WLD.refresh();nqHud();return}const mm=document.querySelector('#mates .m'),mp=document.querySelector('#mates .p');if(mm)mm.hidden=S.stage<1;if(mp)mp.hidden=S.stage<5;const done=S.stage>=8;$('qt').textContent=done?'Kapitel 1 – Lunaris':'Der erste Riss';$('qo').textContent=objective()+(S.side===1?`\n⚔ Wolfsplage: ${Math.min(S.sideK,4)}/4 Dornenwölfe`:S.side===2?'\n⚔ Wolfsplage: Zu Boro zurückkehren':'');$('qo').style.whiteSpace='pre-line';nqHud()}
function giveHerb(){if(S.stage>=3){S.potions++;sfx('pick');toast('🌿 Mondkraut → 🧪 +1 Heiltrank');return}S.herbs++;sfx('pick');toast('🌿 Mondkraut ('+S.herbs+')');if(S.stage===1&&S.herbs>=3)setStage(2);else refreshQuest()}

function talkMira(){const st=S.stage;
  if(st===0)return say([['Mira','Zotik! Du hast es auch gehört, oder? Dieses Summen im Boden. Es kommt aus dem Mondwald.'],['Zotik','Seit Tagen schon. Als würde die Welt atmen ... oder etwas anderes.'],['Mira','Der Riss wächst. Ich brauche drei Mondkräuter für einen Schutztrank. Sie leuchten grünlich zwischen den Bäumen, nördlich vom Mondtor.'],['Zotik','Drei Mondkräuter. Wird erledigt!'],['Mira','Und Zotik: Die Riftlinge sind unruhig. Zieh die Klinge, bevor du sie brauchst.']],()=>setStage(1));
  if(st===1)return say([['Mira','Drei Mondkräuter, Zotik. Sie leuchten grünlich zwischen den Bäumen. Folge dem Weg nach Norden.']]);
  if(st===2)return say([['Mira','Wunderbar, sie sind frisch! Damit halte ich das Summen im Dorf zurück.'],['Mira','Aber die Riftlinge im Wald müssen weichen, sonst reißt der Riss weiter auf. Besiege fünf von ihnen.'],['Zotik','Fünf Riftlinge. Und der Lichtstoß?'],['Mira','Genau. Er zerreißt ihre Hülle. Hier, nimm zwei Heiltränke mit.']],()=>{const ex=Math.max(0,S.herbs-3);S.herbs=0;S.potions+=2+ex;toast('🧪 +'+(2+ex)+' Heiltränke'+(ex?' (auch aus deinen übrigen Mondkräutern)':''));setStage(3)});
  if(st===3)return say([['Mira','Fünf Riftlinge, Zotik. Sie schweben im Mondwald und schießen aus der Ferne. Weich aus ('+KH('dodge')+'), dann schlag zu!']]);
  if(st===4)return say([['Mira','Professorium wartet in seiner Werkstatt im Westen. Er hat die Quelle des Summens gemessen.']]);
  if(st===5||st===6)return say([['Mira','Der Weg endet am Risstor. Dahinter liegt die Höhle. Pass auf dich auf, ja?']]);
  if(st===7)return say([['Mira','Du hast es geschafft ... Das Summen ist leiser geworden.'],['Zotik','Orun wollte nur hüten, was hinter dem Tor liegt.'],['Mira','Du hörst mehr als alle anderen, Zotik. Es gibt Dinge, die ich dir noch nicht gesagt habe. Aber bald.'],['Mira','Und Professorium hat schon Koordinaten gefunden: Das nächste Weltentor führt nach Elaris!']],()=>{gainXp(120);setStage(8,true);if(!S.fl.naut){S.fl.naut=1;toast('🚤 Nautilux erhalten – Professorium hat sie startklar gemacht')}sfx('level');banner('Kapitel 1 geschafft','Das Weltentor führt nach Elaris');toast('🏆 Kapitel 1: Lunaris abgeschlossen');refreshQuest();saveGame(true);setTimeout(()=>lyraBridge(()=>setTimeout(profJoin,800)),1800)});
  say([[ 'Mira',pick(['Das Dorf ist wieder ruhig. Danke, Zotik.','Hörst du das? Nichts. Zum ersten Mal seit Wochen.','Elaris liegt hinter dem nächsten Tor. Aber erst ruhst du dich aus.'])]])}
function talkProf(){const st=S.stage;
  if((st>=5)&&!S.fl.naut)return say([['Professorium','Zotik! Die Nautilux ist fertig. Messing, Kristall und ein bisschen Wahnsinn.'],['Zotik','Sie schwebt?'],['Professorium','Sie schwebt, rammt und ist erstaunlich schnell. Mit V steigst du ein und aus.'],['Professorium','Wenn du Solmera geschafft hast, baue ich ihr ein Tauchmodul ein.']],()=>{S.fl.naut=1;sfx('level');toast('🚤 Nautilux erhalten (V = ein-/aussteigen)');saveGame(true)});
  if(st<4)return say([['Professorium','Aha! Der Weltenhörer! Meine Instrumente schlagen aus, sobald du näher kommst. Faszinierend!'],...(S.fl.naut?[]:[['Professorium','Und das hier ist meine Nautilux! Messing, Kristall und ein bisschen Wahnsinn. Sie schwebt, rammt und ist erstaunlich schnell – nimm sie mit.'],['Zotik','Wirklich? Danke!'],['Professorium','Einsteigen über das Kommando-Menü (Rufen) oder die Aktionstaste. Später baue ich ihr ein Tauchmodul und Flügel ein.']]),['Professorium','Komm wieder, wenn Mira dich zum Riss schickt. Ich bereite derweil die Klinge vor.']],()=>{if(!S.fl.naut){S.fl.naut=1;sfx('level');toast('🚤 Nautilux erhalten!');saveGame(true)}});
  if(st===4)return say([['Professorium','Da bist du! Mein Resonator hat die Quelle geortet: die Risshöhle, am Ende des Weges im Norden.'],['Zotik','Und was ist da drin?'],['Professorium','Ein Mondwolf, der den Riss bewacht. Hier, ich habe deiner Reiseklinge einen Mondkristall eingesetzt. Sie schneidet jetzt deutlich schärfer!'],['Zotik','Sie leuchtet. Danke, Professorium!'],['Professorium','Der Wolf heult, bevor er zuschlägt, und springt dich an. Weich dem Ring aus!']],()=>{S.blade=true;toast('⚔ Reiseklinge verbessert (+10 Angriff)');setStage(5)});
  if(st===5||st===6)return say([['Professorium','Denk dran: Lichtstoß für die Ferne, Funkenwirbel, wenn er dich umzingelt. Und trinke rechtzeitig!']]);
  if(profArc())return;
  say([['Professorium',pick(['Die Nautilux ist startklar. Naja, fast. Sie hat noch keinen Namen ... ach doch, den hat sie ja.','Weltenreisen sind eine Frage der Resonanz, mein Freund!','Ich habe den Mondkristall noch einmal vermessen. Er singt!'])]],null,S.fl.naut?[{t:'🔧 Nautilux-Werkstatt',fn:()=>setTimeout(nautShop,80)},{t:'Weiter',fn:()=>{}}]:undefined)}
function talkBoro(){
  if(S.side===0)return say([['Boro','Zotik! Gut, dass du da bist. Die Dornenwölfe aus dem Wald reißen mir die Zäune ein.'],['Boro','Erledige vier von ihnen, dann schmiede ich dir etwas Ordentliches.']],()=>{S.side=1;S.sideK=0;sfx('quest');toast('📜 Nebenaufgabe: Wolfsplage');refreshQuest();saveGame(true)});
  if(S.side===1)return say([['Boro',`Noch ${Math.max(0,4-S.sideK)} Dornenwölfe, Zotik. Sie lauern im Wald, nördlich vom Dorf.`]]);
  if(S.side===2)return say([['Boro','Vier Wölfe weniger! Hier, 60 Splitter und ein Heiltrank. Das Dorf schuldet dir was.']],()=>{S.side=3;S.shards+=60;S.potions++;toast('💎 +60 Splitter · 🧪 +1');gainXp(40);refreshQuest();saveGame(true)});
  say([['Boro',pick(['Hammer, Amboss, Funken. Was für ein Leben!','Wenn du neue Bretter brauchst, sag Bescheid.'])]])}
function talkFinn(){say([['Finn','Frisch aus dem Rucksack! Heiltränke, so gut wie der Mondschein.']],null,[{t:'Handeln',fn:openShop},{t:'Später',fn:()=>{}}])}
function talkVill(n,lines){return()=>say([[n,pick(lines)]])}
function openShop(nm,kind){menuOpen=true;for(const k in keys)keys[k]=false;$('menu').hidden=false;mState.shop=true;mState.shopKind=typeof kind==='string'?kind:'';mState.shopName=typeof nm==='string'?nm:'';renderMenu('shop');MN.zone='content';MN.i=0;MN.on=document.documentElement.classList.contains('eg-pad')||REMOTE;mnMark()}
function buy(n,c){if(S.shards<c){toast('Nicht genug Splitter');return}S.shards-=c;S.potions+=n;sfx('pick');toast('🧪 +'+n+' Heiltrank');renderMenu('shop');saveGame(true)}

/* ================= XP ================= */
function gainXp(n){if((S.fl.bless||0)>(S.t||0))n=Math.round(n*1.25);S.xp+=n;cGain(n);dnum(pl.x,pl.y+2.4,pl.z,'+'+n+' EP','x');let up=0;while(S.xp>=xpNeed()&&S.lvl<XT.LVCAP){S.xp-=xpNeed();S.lvl++;up++}
  if(up){S.hp=maxHp();S.mp=maxMp();sfx('level');FXH.pillar(pl.x,pl.y,pl.z,0xffd45a,1.2,7,1.6,pl);banner('Stufe '+S.lvl,'Neue Kraft erwacht');emit(pl.x,pl.y+1,pl.z,0xffe08a,60,6,1.4,.9,-2,3);fxRing(pl.x,pl.z,0xffd45a,6,.9);for(const m of [10,20,30])if(S.lvl>=m&&CUT['MEM_LV'+m]&&!S.fl['mlv'+m]){S.fl['mlv'+m]=1;cutLater('MEM_LV'+m)}}}

/* ================= Spieler & Welt-Akteure ================= */
const pl={x:0,z:13,y:0,vx:0,vz:0,face:Math.PI,atk:-1,atkT:0,combo:0,comboT:0,buf:0,hit:false,dash:0,dx:0,dz:1,iframes:0,dead:false,spin:0,kx:0,kz:0,mv:0,cd:{s1:0,s2:0,s3:0,dg:0},sheath:0,hurtCd:0};
const fox=makeFox();scene.add(fox.root);
/* Zotik als animiertes Modell nach dem Master Sheet (zfig.js); das Gerüst bleibt unsichtbar für Posen und Kampf. ?nozf = altes Aussehen */
/* Sichtbare Ausrüstung (gearvis.js): Zotik trägt Kopf, Rüstung, Hände und Schmuck; Gefährten Rüstung, Schmuck und Waffenschimmer nach Stufe */
const GV=createGearVis({T,M,glow}),GW=createGefWaffen({T,M,glow,WPNS}),GVZ={},_gy=new T.Vector3(0,1,0),_gp=new T.Vector3(),_gq=new T.Vector3();
function gvItems(){const g=gearSet(),o={w:g.w,k:g.k,a:g.a,h:g.h,c:g.c,d:g.d};if(menuOpen&&mState.tab==='equip'&&mState.ep&&GEAR[mState.ep]){const s=mState.es||GEAR[mState.ep].s;o[s]=mState.ep}return o}
function gvFrame(root,bone,sz){const put=(slot,obj,off,kind)=>{const b=bone(slot);if(!b)return;root.updateMatrixWorld(true);b.getWorldPosition(_gp);root.worldToLocal(_gp);off=off||[0,0,0];
    if(kind==='hand'||kind==='wr'){const fa=bone(slot+'f');let up=_gq.set(0,1,0);if(fa){fa.getWorldPosition(_gq);root.worldToLocal(_gq);up=_gq.sub(_gp).normalize()}obj.quaternion.setFromUnitVectors(_gy,up);_gp.addScaledVector(up,kind==='hand'?sz.wrist*1.5:off[1])}
    else _gp.add(_gq.set(off[0],off[1],off[2]));
    root.add(obj);obj.position.copy(_gp);root.updateMatrixWorld(true);b.attach(obj)};
  return Object.assign({fr:{put}},sz)}
function gvSyncZ(){const z=fox&&fox.zf;if(!z||!z.on)return;const B=z.bones;if(!GVZ.s){const nm={head:'Head',chest:'Spine2',lsh:'LeftArm',rsh:'RightArm',lh:'LeftHand',rh:'RightHand',lhf:'LeftForeArm',rhf:'RightForeArm'};
    GVZ.s=gvFrame(fox.body,k=>B[nm[k]],{headR:.24,headC:.2,chR:.21,chY:-.1,padX:.02,padY:.03,wrist:.06});GVZ.st={}}
  GV.zotik(GVZ.s,GVZ.st,gvItems())}
function gvSyncC(a){const P=a.P&&a.P.kk,V=P&&P.vfV;if(!V||V.first||!S.cl||!S.cl[a.id])return;const st=a.gv||(a.gv={});if(!st.s){const db=V.db,nm={head:'head',chest:'chest',lsh:'leftarm',rsh:'rightarm',lh:'leftwrist',rh:'rightwrist',lhf:'leftelbow',rhf:'rightelbow'};
    const ra=db.leftarm,rb=db.rightarm;let kz=1;if(ra&&rb){a.P.root.updateMatrixWorld(true);ra.getWorldPosition(_gp);rb.getWorldPosition(_gq);kz=Math.max(.62,Math.min(1.25,_gp.distanceTo(_gq)/.27))}
    st.s=gvFrame(a.P.root,k=>db[nm[k]],{headR:.12,headC:.1,chR:.15*kz,chY:-.05*kz,padX:.03*kz,padY:.03*kz,wrist:.032*Math.max(.8,kz)});st.st={}}
  const g=S.cl[a.id].g||{},w=CG[g.w],ws=(w?w.tier:1)+'|'+a.id;if(st.ws!==ws){st.ws=ws;for(const o of st.wp||[])o.parent&&o.parent.remove(o);st.wp=GW.anlegen(V,a.id,w?w.tier:1)}
  GV.gefaehrte(st.s,st.st,g,CG)}
const ZF=createZFig({T});function zfTick(dt){if(fox.zf){const z=mode==='play'&&fox.zst?fox.zst:{mv:0,pose:false,legs:false};if(!z.pose)gvSyncZ();ZF.tick(fox,dt,z.mv,z.pose,z.legs,z.st)}}if(!/[?&]nozf/.test(location.search)){fox.root.updateMatrixWorld(true);const hb=new T.Box3();for(const o of [fox.head,...fox.legs])hb.expandByObject(o);ZF.attach(fox,Math.max(1.2,hb.max.y-fox.root.position.y)*1.02).catch(e=>console.warn('[Zotik] Figur',e))}
const felli=makeFelli();scene.add(felli.root);const fel={x:2,z:17,t:0,joy:0,idle:0};
/* Felli als richtiges Modell (tools/felli/bau.py): weiche Form, Blatt-Ohren, Skelett, Animationen stehen/huepfen/freude; bis es geladen ist bleibt die einfache Figur */
if(!/[?&]nofelli/.test(location.search))import('./glb.js').then(({GLTFLoader:L})=>new L().load('models/felli/felli.glb',g=>{const m=g.scene;m.scale.setScalar(.95);m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false}});for(const c of felli.body.children)c.visible=false;felli.body.add(m);
  const mx=new T.AnimationMixer(m),A={};for(const a of g.animations){A[a.name]=mx.clipAction(a)}A.stehen.play();felli.mx=mx;felli.A=A;felli.cur='stehen';felli.model=m}));
function felliAnim(dt,moving){if(!felli.mx)return;fel.idle=moving||pl.mv>.1?0:fel.idle+dt;if(!fel.joy&&fel.idle>7&&!pl.air){fel.joy=1.7;fel.idle=0}fel.joy=Math.max(0,fel.joy-dt);
  const want=fel.joy>0?'freude':moving?'huepfen':'stehen',A=felli.A;if(want!==felli.cur){const a=A[want],b=A[felli.cur];a.reset().setEffectiveWeight(1).play();if(want==='freude'){a.setLoop(T.LoopOnce,1);a.clampWhenFinished=false}else a.setLoop(T.LoopRepeat,Infinity);b.crossFadeTo(a,.18,false);felli.cur=want}
  felli.mx.timeScale=want==='huepfen'?1.15:1;felli.mx.update(dt)}
var FXH=null,MFX=null;
const slashG=new T.Group(),slashM=new T.Mesh((()=>{const g=new T.RingGeometry(1,2.7,36,6,-Math.PI/2-1.15,2.3),P=g.attributes.position,c=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),r=(Math.hypot(x,y)-1)/1.7,w=Math.abs(Math.atan2(x,-y))/1.15,v=Math.max(0,1-w*w)*Math.pow(Math.max(0,r),2.2)*(r>.97?.35:1);c[i*3]=c[i*3+1]=c[i*3+2]=v}g.setAttribute('color',new T.BufferAttribute(c,3));return g})(),new T.MeshBasicMaterial({vertexColors:true,color:0xbfe4ff,transparent:true,opacity:0,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false}));
FXH=createFX({T,scene,emit,audio:()=>({AC,master}),sndOn:()=>sndOn});MFX=createSpellFX({T,scene});
slashM.rotation.x=-Math.PI/2;slashG.add(slashM);scene.add(slashG);
const MARK=(function(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#ffc861';x.beginPath();x.arc(32,32,26,0,7);x.fill();x.lineWidth=4;x.strokeStyle='#fff';x.stroke();x.fillStyle='#3a2200';x.font='bold 40px Fredoka,sans-serif';x.textAlign='center';x.fillText('!',32,46);return new T.CanvasTexture(c)})();
const NPC=[];
function addNpc(id,name,x,z,P,talk,face,mark){P.root.position.set(x,hgt(x,z),z);P.root.rotation.y=face;scene.add(P.root);
  const o={id,name,x,z,P,talk,face,base:face,t:Math.random()*9,mark:mark||(()=>false),spr:null,pr:'Sprechen'};
  const sp=new T.Sprite(new T.SpriteMaterial({map:MARK,transparent:true,depthTest:false}));sp.scale.set(.7,.7,1);sp.position.set(x,hgt(x,z)+2.7,z);sp.renderOrder=5;sp.visible=false;scene.add(sp);o.spr=sp;NPC.push(o);addCol(x,z,.5);o.col=COL[COL.length-1];return o}
addNpc('mira','Mira',5,5,kkCast('mira'),talkMira,-2.2,()=>[0,2,7].includes(S.stage));
addNpc('prof','Professorium',-23,-9,kkCast('prof'),talkProf,.9,()=>S.stage===4);
addNpc('boro','Boro',14,-4,folkNpc('Boro',{cloth:0xb85a3a,cloth2:0x3a2a22,apron:0x4a3a30,hair:0x5a3a26,beard:1,bald:1,wide:1.25,sc:1.1,skin:0xe0a888}),talkBoro,-1.4,()=>S.side===0||S.side===2);
addNpc('finn','Finn',-8,13,folkNpc('Finn',{cloth:0x4a8a50,cloth2:0x2a4a30,hood:1,pack:1,sc:.95}),talkFinn,.6);
addNpc('elwen','Elwen',-7,-2,folkNpc('Elwen',{cloth:0xe07ab0,cloth2:0x7a3a6a,hair:0xf0c060,sc:.9}),talkVill('Elwen',['Die Blumen leuchten heute so hell. Das ist doch ein gutes Zeichen!','Mira sagt, der Riss wächst. Aber Zotik wird das schon richten.','Hast du die Glühwürmchen gesehen? Sie werden immer mehr!']),.8);
addNpc('sari','Sari',-10,24,folkNpc('Sari',{cloth:0xd9a050,cloth2:0x6a4a28,apron:0xffffff,hair:0x2a1c16,hat:1,sc:.92}),talkVill('Sari',['Frisches Mondbrot! ... leider schon aufgegessen.','Wenn du aus dem Wald zurückkommst, hab ich Tee für dich.','Wölfe im Wald? Ich bleibe lieber beim Teig.']),3.1);
addNpc('kid','Pip',10,2,folkNpc('Pip',{cloth:0x4a6ae0,cloth2:0x2a3a8a,hair:0x8a4a2a,sc:.62}),talkVill('Pip',['Ich will auch mal ein Abenteurer werden!','Zotik! Zeig mir deinen Schwanz-Trick!','Felli ist mein Lieblingsmoosling!']),-1.8);
const XO=createOnline({T,mk,G,M,glow,hgt,scene,COL,house:(...a)=>house(...a),S:()=>S,pl,blocked,addNpc,toast,banner,sfx,emit:(...a)=>emit(...a),fxRing:(...a)=>fxRing(...a),saveGame:q=>saveGame(q),chDone:n=>chDone(n),toggleMenu:(o,t)=>toggleMenu(o,t),get MP(){return MP},dlgOn:()=>dlg.on,inLunaris:()=>curCh===1&&!WLD,playing:()=>mode==='play'&&!(MP.role==='guest'),anim:fn=>animObjs.push({fn})});XO.initHome();
/* Truhen & Kräuter */
function chestAt(id,z,off,reward){const x=PATHX(z)+off,o={id,x,z,m:makeChest(),reward,pr:'Truhe öffnen'};o.m.position.set(x,hgt(x,z),z);o.m.rotation.y=wr(0,6);if(S.chests[id])o.m.visible=false;scene.add(o.m);chests.push(o);addCol(x,z,.7)}
chestAt('c1',-72,11,{shards:25,potions:1});chestAt('c2',-112,-12,{shards:40});chestAt('c3',-138,9,{shards:50,potions:2});
[[-62,6],[-88,-9],[-110,8],[-76,-14],[-126,10]].forEach((p,i)=>{const x=PATHX(p[0])+p[1],z=p[0],g=makeHerb();g.position.set(x,hgt(x,z),z);scene.add(g);herbs.push({id:'h'+i,x,z,m:g})});
/* Pickups */
const DROP_R=10;const drops=[];const shMat=M(0x6ab0ff,{e:0x2a8cff,ei:2}),poMat=M(0xff6a9a,{e:0xff3a7a,ei:1.4});const hpMat=M(0x7dff9a,{e:0x2ee06a,ei:2.2}),mpMat=M(0xc9a0ff,{e:0x9a5cff,ei:2.2});   /* Beute-Kugeln: grün = Leben, violett = Magie */
function drop(x,z,type,n){for(let i=0;i<n;i++){const orb=type==='hp'||type==='mp',m=orb?mk(G.sph0,type==='hp'?hpMat:mpMat,x,hgt(x,z)+1,z,.16,.16,.16,false):mk(type==='shard'?G.oct:G.sph0,type==='shard'?shMat:poMat,x,hgt(x,z)+1,z,type==='shard'?.14:.2,type==='shard'?.22:.28,type==='shard'?.14:.2,false);scene.add(m);const a=Math.random()*6.28,v=rnd(2,5);drops.push({m,type,x,z,y:hgt(x,z)+1,vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:rnd(4,7),t:0})}}
/* Projektile */
const projs=[];
function proj(x,y,z,vx,vz,dmg,hostile,color,life,el){const m=new T.Group();m.add(mk(G.sph0,BAS(color),0,0,0,hostile?.24:.3,hostile?.24:.3,hostile?.24:.45,false));m.add(glow(color,hostile?1.6:2.4,0,0,0,.9));m.position.set(x,y,z);m.rotation.y=Math.atan2(vx,vz);scene.add(m);projs.push({m,x,y,z,vx,vz,dmg,hostile,life:life||2,hit:new Set(),ghost:MP.ghost,el,col:color});
  if(MP.on&&!MP.applying&&!MP.ghost){const o={x:r2(x),y:r2(y),z:r2(z),vx:r2(vx),vz:r2(vz),c:color,l:life||2};if(hostile){if(MP.role==='host'){o.t='pr';o.d=dmg;mpSend(o)}}else{o.t='gp';mpSend(o)}}}
const ringG=new T.RingGeometry(.88,1,44);ringG.rotateX(-Math.PI/2);const rings=[];
function fxRing(x,z,color,R,time){const m=new T.Mesh(ringG,new T.MeshBasicMaterial({color,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));m.position.set(x,hgt(x,z)+.25,z);m.scale.setScalar(.2);scene.add(m);rings.push({m,R,t:0,T:time||.5})}

/* ================= Gegner ================= */
const ED={
  rift:{name:'Riftling',hp:34,dmg:7,spd:3.4,xp:14,aggro:17,rng:9,ranged:true,wind:.8,cool:2.4,make:makeRiftling,sc:1,sh:[1,3],hov:1.3},
  wolf:{name:'Dornenwolf',hp:64,dmg:11,spd:5.6,xp:24,aggro:15,rng:2.5,wind:.6,cool:1.3,make:()=>makeWolf(false),sc:1,sh:[2,4]},
  boss:{name:'Mondwolf-Alpha',hp:560,dmg:18,spd:5.4,xp:260,aggro:60,rng:4.6,wind:.7,cool:1.1,make:()=>makeWolf(true),sc:1.9,sh:[34,44],boss:true}
};
ED.rift.base='rift';ED.wolf.base='wolf';
/* Skelette (vg_skelett, tools/zotik-figuren/gegner.py): Krieger mit Klinge und Schild, flinker Schurke mit Axt, Magier mit Stab (Fernkampf), kleiner Knochenwicht – Werte folgen der Weltstufe */
const vgFoe=k=>()=>vgMon(k,VG_MON[k][3][2]);
Object.assign(ED,{
  skw:{name:'Skelettkrieger',hp:70,dmg:12,spd:4.4,xp:26,aggro:15,rng:2.6,wind:.7,cool:1.4,make:vgFoe('skw'),sc:1,sh:[2,4],base:'wolf',col:0xd8d0b8,weak:'light'},
  skr:{name:'Skelettschurke',hp:48,dmg:9,spd:6,xp:22,aggro:16,rng:2.3,wind:.45,cool:1,make:vgFoe('skr'),sc:1,sh:[2,3],base:'wolf',col:0xc8c0a8,leap:1,weak:'light'},
  skm:{name:'Skelettmagier',hp:36,dmg:8,spd:3.4,xp:20,aggro:18,rng:9,ranged:true,wind:.9,cool:2.4,make:vgFoe('skm'),sc:1,sh:[1,3],base:'rift',col:0x9a7aff,weak:'light'},
  skn:{name:'Knochenwicht',hp:28,dmg:6,spd:5,xp:12,aggro:14,rng:2.2,wind:.55,cool:1.2,make:vgFoe('skn'),sc:1,sh:[1,2],base:'wolf',col:0xd0c8b0,weak:'light'}});
/* Bestien (Quaternius Bestiary): Imp mit Streitkolben (zäh, harte Schläge), Puglin mit Knüppel (flink, springt an) – Farbvariante je Welt */
/* Zweibeinige Gegner der Märchenwelten aus dem Figuren-Baukasten (models/vf/vg_*.glb, tools/zotik-figuren/gegner.py; Piraten, Wachen, Königinnen aus volk.py):
   [Modell, Höhe, Breite, Farben (Glut bzw. Haut, Haar, Hauptfarbe, Stoff, Beine, Borte), Leuchtkraft der Augen, Waffe]; 0 bei einer Farbe = Farbe des Gegners aus den Weltdaten */
const VG_MON={ritter:['vg_ritter',2.1,1.14,[0xffd060,0xc82a3a,0,0x2a3a7a,0x2a2a34,0xe8c050],1.1],echo:['vg_ritter',2,1.05,[0x7af0ff,0x60d8ff,0,0x3a2a6a,0x2a2a40,0xd8e8ff],1.2],tempel:['vg_ritter',2.05,1.12,[0xffe080,0xffd060,0,0xe8e4f0,0x3a3a5a,0xe8c050],1.1],vergessen:['vg_schatten',2,1.05,[0x9a7aff,0x3a2a5a,0,0x2a2040,0x1a1428,0x9a7aff],1.2],archiv:['vg_ritter',2.05,1.12,[0x60ffe0,0x40c0b0,0,0x1a4a5a,0x1a2a34,0xd8b050],1.1],
  schattenritter:['vg_ritter',2.05,1.1,[0xff4a3a,0xc02a3a,0,0x5a1a2a,0x20202c,0xc89a4a],1.1],sheriff_s:['vg_ritter',2.1,1.14,[0xffb040,0x3a6a3a,0,0x2a4a2a,0x2a2a30,0xd8b050],.9],karte:['vg_karte',1.95,1,[0xffe070,0xffffff,0,0xf4f0e6,0x1a1a24,0xd8b050],.8],
  marionette:['vg_marionette',1.75,.95,[0xffd040,0x6a3a1c,0xc83a2a,0xe8dcc0,0x3a5a3a,0xd8b050],.9],scheuche:['vg_scheuche',2,1,[0xffa020,0,0x6a4028,0x8a3a24,0x3a4456,0xc08a3a],1.1],jaeger:['vg_schatten',2,1.05,[0xff5040,0x3a2a4a,0x2c2244,0x3a2a3a,0x18141f,0x8a6ab8],1.1],
  kopflos:['vg_kopflos',2.1,1.12,[0xff9a2a,0xff7a1a,0x2a2a3a,0x5a1a1a,0x1c1c26,0xb08a4a],.9],wache:['vk_m6',1.9,1.12,[0xd9a27c,0x3a2418,0x7a2a2a,0,0x34343e,0xd8b050],0,{r:'sword_1handed',l:'shield_badge_color'}],pirat:['vk_m9',1.85,1.05,[0xd09a74,0x241610,0,0xe8e0d0,0x2a2a38,0xd0a040],0,{r:'cutlass'}],
  hook:['vk_m9',2.05,1.06,[0xe0b090,0x120c10,0,0xf4f0e8,0x1a1a24,0xf0c850],0,{r:'cutlass'}],zauberer:['vk_m7',1.95,1.05,[0xa87048,0x120c10,0,0x6a3a8a,0x2a1a3a,0xe8b830],0,{r:'staff'}],koenigin_s:['vk_f6',2,1.04,[0xe8d8e4,0x14101c,0,0x241630,0x3a1a54,0xe0b850],0,{r:'staff'}],
  herzkoenigin:['vk_f6',2,1.2,[0xf4d8c8,0x5a1a14,0,0xf8f0e6,0xb0182a,0xe8c050],0,{r:'staff'}],spartoi:['vg_skelett',1.95,1.06,[0xffb040,0x8a2a2a,0xe6d8b0,0xa83a2a,0x3a2e2a,0xe0b050],1.3,{r:'sword_1handed',l:'Skeleton_Shield_Small_A'}],
  skw:['vg_skelett',1.95,1.06,[0x60d0ff,0x8a3a3a,0xe6dcc4,0x3a4a8a,0x3a2e2a,0xc89a4a],1.3,{r:'sword_1handed',l:'Skeleton_Shield_Small_A'}],skr:['vg_skelett',1.8,.96,[0xff6040,0x8a3a3a,0xd8ccb0,0x5a2a3a,0x3a2e2a,0x9a8a6a],1.3,{r:'axe_2handed'}],
  skm:['vg_skelett',1.9,1,[0xb080ff,0x8a3a3a,0xded4e0,0x5a3a9a,0x3a2e2a,0xb09ad8],1.5,{r:'staff'}],skn:['vg_skelett',1.45,1.05,[0x9aff80,0x8a3a3a,0xe0dcc0,0x4a6a3a,0x3a2e2a,0x9a8a5a],1.3],
  smf:['vg_magier',1.95,1.02,[0xff8a30,0xf0e8d8,0x9a2c2c,0x3a1c28,0x201820,0xe8b040],1.4],smi:['vg_magier',1.95,1.02,[0x7ae0ff,0xf0e8d8,0x3a6ab8,0xc8dcf0,0x202838,0xd8e8ff],1.4],
  smg:['vg_magier',2.05,1.12,[0xa0ff50,0xf0e8d8,0x4a7a34,0x3a3450,0x1c2418,0xc8b040],1.4],sms:['vg_magier',1.85,.96,[0xc88aff,0xf0e8d8,0x4a3a78,0x201830,0x181424,0x9a7ad8],1.4],
  /* die Vier Gesichter des Risses und die Gegner der persönlichen Kapitel (lufia.js) */
  vexa:['vk_f6',2.05,1.02,[0xd8c4ec,0x1c1028,0x7a2ab0,0x241038,0x3a1660,0xc890ff],0,{r:'staff'}],korrod:['vg_ritter',2.15,1.2,[0xb8ff40,0x5a7a2a,0x6a6a44,0x4a5a24,0x2c2c20,0xa86a34],1.2],
  mirrel:['vk_f5',2,1,[0xc0ece8,0x103a44,0x20a8a8,0xe0fffa,0x187078,0xe8f8ff],0,{r:'staff'}],ashen:['vg_schatten',2.1,1.05,[0xffffff,0x9a9aa4,0x8a8a96,0x5a5a66,0x3a3a42,0xd0d0d8],1.4],
  pq_lyra:['vg_magier',2,1,[0xe0c8ff,0xf0e8ff,0x7a6ad0,0x3a2a6a,0x1c1830,0xd8c8ff],1.5],pq_nia:['vg_scheuche',2,1.02,[0xffd060,0xe8c88a,0xb88a4a,0xd8b070,0x7a5a34,0xf0d890],1.2],pq_rovan:['vg_ritter',2.1,1.12,[0xa8f0ff,0xa0d8f0,0x9ac8e8,0x4a7ab0,0x2a3a50,0xe8f8ff],1.4]};
const vgMon=(kind,col,boss)=>{const c=VG_MON[kind];if(!c)return null;
  /* sehr dunkle Farben anheben, sonst verschwinden Falten und Rüstungsteile */
  const hell=x=>{const q=new T.Color(x),l=q.r*.3+q.g*.59+q.b*.11;return l<.24?q.lerp(new T.Color(.62,.6,.74),.24-l+.06).getHex():x},v=c[3].map((x,i)=>i<1?x:hell(x||col)),pal=Object.assign(VKP(v),{glut:c[4]}),fr=c[0].startsWith('vk_f'),P=KK.char(fr?'ad_ma':'ad_ba',{h:c[1],hide:fr?/Hat|Cape/:/^$/,tint:v[2],tk:.22,...c[5],vf:c[0],vfPal:pal,vfHand:!!c[5],vfWide:c[2]});if(boss)P.root.add(glow(v[5],3.6,0,1.3,0,.28));return{root:P.root,kk:P,vkPal:pal}};
const tfFoe=(k,cols)=>()=>TFX().make(k,cols[(chNow()||1)%cols.length],false)||makeWolf(false);
Object.assign(ED,{
  qimp:{name:'Kettenimp',hp:90,dmg:14,spd:3.8,xp:30,aggro:15,rng:2.8,wind:.85,cool:1.6,make:tfFoe('kettenimp',[0xc8523a,0x4a7ab0,0x8a4aa0]),sc:1,sh:[2,5],base:'wolf',col:0xff7a3a,weak:'ice'},
  qpug:{name:'Puglin',hp:44,dmg:8,spd:6.2,xp:20,aggro:16,rng:2.3,wind:.5,cool:1.1,make:tfFoe('puglin',[0xe89a8a,0x8ab05a,0xb08ad0]),sc:1,sh:[1,3],base:'wolf',col:0x8ac04a,leap:1,weak:'fire'},
  /* Rissmagier (vg_magier), je Art eingefärbt und mit eigenem Verhalten */
  smf:{name:'Flammenmagier',hp:70,dmg:16,spd:3.4,xp:34,aggro:17,rng:8,wind:.9,cool:2.2,make:vgFoe('smf'),sc:1,sh:[2,5],base:'wolf',col:0xff6a3a,weak:'ice'},
  smi:{name:'Frostmagier',hp:64,dmg:13,spd:3.2,xp:34,aggro:17,rng:8,wind:1,cool:2.4,make:vgFoe('smi'),sc:1,sh:[2,5],base:'wolf',col:0x6ac8ff,weak:'fire'},
  smg:{name:'Giftmagier',hp:82,dmg:12,spd:3,xp:38,aggro:16,rng:7,wind:1,cool:2,make:vgFoe('smg'),sc:1,sh:[2,6],base:'wolf',col:0x7ae03a,weak:'fire'},
  sms:{name:'Schattenmagier',hp:58,dmg:20,spd:3.8,xp:40,aggro:19,rng:8,wind:.8,cool:2.6,make:vgFoe('sms'),sc:1,sh:[3,6],base:'wolf',col:0xa070ff,weak:'fire'}});
const SKEL=['skw','skw','skr','skm','skn','qimp','qpug','qpug','smf','smi','smg','sms'],skelKey=()=>SKEL[Math.random()*SKEL.length|0];Object.assign(ED.boss,{base:'wolf',sub:'Hüter des Risses',p2t:'Der Mondwolf heult auf!',minion:'rift'});
const E=[],telGeo=new T.CircleGeometry(1,40);telGeo.rotateX(-Math.PI/2);
/* Gegnerstufen: jede Welt hat einen Stufenbereich (Welt 1 schwach), Werte folgen der Stufe. Wer weit über dem Bereich liegt, trifft auf etwas stärkere Gegner (halber Abstand), bekommt aber weniger EP – Leveln lohnt sich, bleibt machbar. */
const WLV=[0,1,5,8,10,12,14,16,18,20,22,24],RHP={A:1,B:1.35,M:3.2,X:8},RDM={A:.9,B:1.1,M:1.3,X:1.5},RXP={A:1,B:1.3,M:4,X:10};
const eRole=d=>d.boss?'X':d.mini?'M':d.base==='wolf'?'B':'A',eHp=lv=>20+7*lv+.35*lv*lv,eDm=lv=>3+1.1*lv;
/* eine gemeinsame Stärkeformel für alle Kampfsysteme (Echtzeit, Rundenkampf, Auto): LP, Schaden und EP je Stufe und Gegnerart */
const foeStat=(r,lv)=>({lv,hp:Math.round(eHp(lv)*RHP[r]*(1+.5*(S.ng||0))*XO.ev('hp')),dmg:Math.round(eDm(lv)*RDM[r]),xp:Math.round((6+4*lv)*RXP[r])});
const chNow=()=>{try{return WLD?WLD.n:curCh}catch(e){return 1}};   // beim Weltaufbau gilt schon die neue Welt   // Lunaris-Gegner entstehen schon beim Laden
function eLevel(d,bonus){const b=(WLD&&WLD.lv?WLD.lv:WLV[Math.min(11,Math.max(1,chNow()))])+(bonus||0),r=eRole(d);let lv=b+(r==='X'?4:r==='M'?3:Math.random()*2.99|0);if(S.lvl>b+5)lv+=Math.round((S.lvl-b-5)*.5);return Math.min(100,lv)}
function spawnEnemy(k,x,z,bonus){if(MP.role==='guest'&&!MP.applying)return dummyE(k,x,z);for(const q of TWR){const dx=x-q.x,dz=z-q.z,d=Math.hypot(dx,dz);if(d<10){const f=10/(d||1);x=q.x+(d?dx:1)*f;z=q.z+(d?dz:0)*f}}const d=ED[k],m=d.make(),sc=d.sc;m.root.scale.setScalar(sc);scene.add(m.root);
  const tel=new T.Mesh(telGeo,new T.MeshBasicMaterial({color:0xff3050,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));tel.visible=false;scene.add(tel);
  const fl=glow(0xffffff,3.2*sc,0,.9*sc,0,0);m.root.add(fl);
  const e={id:EID++,born:performance.now(),k,d,m,x,z,hx:x,hz:z,y:hgt(x,z),hp:Math.round(d.hp*(1+.5*(S.ng||0))*XO.ev('hp')),max:Math.round(d.hp*(1+.5*(S.ng||0))*XO.ev('hp')),st:'idle',t:Math.random()*6,face:Math.random()*6,flash:0,dead:false,dt:0,cd:rnd(.3,1.5),wt:0,tx:x,tz:z,kx:0,kz:0,barT:0,tel,fl,atk:null,rt:0,dash:null,boss:!!d.boss,awake:false,p2:false,howl:5,sp:0,rad:.7*sc};
  if(chNow()!==12&&!d.fixed){const r=eRole(d),fs=foeStat(r,eLevel(d,bonus));e.lv=fs.lv;e.hp=e.max=fs.hp;e.dmg=fs.dmg;e.xp=fs.xp}
  /* Neues Spiel+: ein Teil der Gegner tritt verändert auf (schneller, zäher oder mit schnelleren Angriffen), bringt mehr Erfahrung und zählt als eigene Art im Bestiarium */
  if((S.ng||0)>0&&!d.boss&&!d.mini&&!d.fixed&&chNow()!==12&&Math.random()<Math.min(.7,.3+.1*S.ng)){const a=Math.random()*3|0,nd=Object.assign({},d,{name:['Sturm-','Fels-','Wut-'][a]+d.name,sc:d.sc*1.12});if(a===0)nd.spd=(d.spd||3.4)*1.35;else if(a===1)e.hp=e.max=Math.round(e.max*1.6);else{nd.cool=(d.cool||2)*.65;nd.wind=(d.wind||.7)*.8}e.d=nd;e.ngx=a+1;e.xp=Math.round((e.xp||d.xp)*1.4);m.root.scale.setScalar(nd.sc)}
  E.push(e);if(MP.role==='host'&&!MP.quiet)MP.newE.push(e);return e}
function resetEnemy(e){e.dead=false;e.dt=0;e.soul=0;e.ay=0;e.avy=0;e.jg=0;e.m.root.rotation.x=0;e.hp=e.max;e.x=e.hx;e.z=e.hz;e.st='idle';e.m.root.visible=true;e.m.root.scale.setScalar(e.d.sc);e.atk=null;e.dash=null;e.cd=1}
(function(){ /* Verteilung */
  {const q0=CR().makeExtra(1,0),q1=CR().makeExtra(1,1);ED.c1=Object.assign({},ED.rift,{name:q0.name,make:q0.make,col:q0.col});ED.d1=Object.assign({},ED.wolf,{name:q1.name,make:q1.make,col:q1.col,sc:.95})}
  let n=0,tries=0;while(n<17&&tries++<500){const z=wr(-58,-142),x=PATHX(z)+wr(-30,30);if(blocked(x,z)||Math.hypot(x-ARENA.x,z-ARENA.z)<36)continue;spawnEnemy(n<12?'rift':'c1',x,z);n++}
  n=0;tries=0;while(n<15&&tries++<500){const z=wr(-52,-146),x=PATHX(z)+wr(-34,34);if(blocked(x,z)||Math.hypot(x-ARENA.x,z-ARENA.z)<36)continue;spawnEnemy(n<10||z>-95?'wolf':'d1',x,z);n++}
})();
let boss=null;
function ensureBoss(){if(S.boss||boss)return;boss=spawnEnemy('boss',ARENA.x,ARENA.z-6);boss.face=0}
/* ---- Kampf-Verfeinerung: Schwächen & Bruch (Lufia/FF), Treffergefühl & Kombo (KH), Perfektes Ausweichen ---- */
const EL={fire:['🔥','Feuer'],light:['✨','Licht'],nature:['🌿','Natur'],ice:['❄️','Eis'],storm:['⚡','Sturm']};
const weakOf=e=>e.d.weak||(e.d.base==='rift'?'light':'fire');
let _mw=null;const MWX=()=>_mw||(_mw=createMaerchen({TF:()=>TFX(),ringe:(x,y,z)=>sammelring(x,y,z),vista:(col,n,snow,cx,cz)=>vista(col,n,snow,cx,cz),sfPlace:(g,l)=>KK.place(g,l,'sf'),sfMon:(k,n,c,b)=>vgMon(k,c,b),kkCast:id=>kkCast(id),onSeal:w=>{if(w.id==='ricorewi')recruit('rico')},jumpPath:(n,o)=>jumpPath(n,o),bounce:v=>{pl.vy=v;pl.air=true;pl.dj=false},tint:(m,c,k)=>tintModel(m,c,k),house:(...a)=>house(...a),kit:n=>kitOf(n),lager:LAGER,inHouse:(x,z,r)=>inHouseR(x,z,r),climb:o=>clbAdd(o),climbDome:(...a)=>clbDome(...a),climbDisc:(...a)=>clbDisc(...a),folk:(n,o,w)=>folkNpc(n,o,w),NAT,T,G,PG,M,mk,glow,mergeStatic,scene,keyHint:KH,inMode:()=>INP.mode(),S:()=>S,MP:()=>MP,CHP,setWLD:w=>{WLD=w},W:()=>WLD,setAtmos,tooSteep,addCol,colFree,rng:mul32,animObjs,emit,pl,addNpc,CR:()=>CR(),makeVillager,ED,spawnEnemy,INT,say:(...a)=>say(...a),travel:n=>travel(n),$,sfx:n=>sfx(n),banner:(...a)=>banner(...a),toast:(...a)=>toast(...a),saveGame:q=>saveGame(q),
  setBoss:e=>{boss=e},clearBoss:()=>{$('boss').hidden=true;boss=null},FX:()=>FXH,gainXp:x=>gainXp(x),giveGear:id=>giveGear(id),time:()=>time,setMBG:c=>{MBG=c},
  TX,PLAT,TOUCH,KK,makeChest:g=>makeChest(g),chests,CMP,PARTY,PORT,setCam:o=>setCam(o),snapCam:()=>snapCam(),hurtE:(...a)=>hurtE(...a),shake:v=>{camShake=Math.max(camShake,v)},makeNaut:()=>makeNaut(),chDone:n=>chDone(n),openTravel:()=>toggleMenu(true,'travel'),E:()=>E,dlgOn:()=>dlg.on}));
/* Kampfsystem einheitlich im ganzen Spiel: auto (Welten Echtzeit, Weltkarte/Meer rundenbasiert), real (überall Echtzeit), turn (überall rundenbasiert) */
const COMBATS={auto:'Auto',real:'Echtzeit',turn:'Rundenbasiert'};
function combatMode(){let c=S&&S.combat;if(!c)try{c=localStorage.getItem('zotik.combat')}catch(e){}return COMBATS[c]?c:'auto'}
const turnFor=kind=>{const c=combatMode();return c==='turn'||(c==='auto'&&kind!=='world')};
function setCombat(c){S.combat=c;try{localStorage.setItem('zotik.combat',c)}catch(e){}const b=$('mCombat');if(b)b.textContent='⚔️ Kampf: '+COMBATS[c]}
const seaFightOn=()=>naut.on&&!nAir()&&!nSub()&&E.some(e=>e.sea&&!e.dead);
const tbOk=e=>{const d=e.d;return !e.boss&&!d.mini&&!e.rw&&!e.wm&&!e.hall&&!e.summoned&&!e.stn&&!e.dead&&!MP.role&&turnFor('world')&&!(WLD&&(WLD.dun||WLD.cave||WLD.n===15))&&!X.sea};
/* Rundenkampf mit einem Weltgegner starten (pre: 'p' = Spieler schlug zuerst, 'f' = Gegner erwischte die Gruppe); Sieg entfernt ihn samt Beute-/Questzählung, Flucht schickt ihn weg */
function tbGo(e,pre){const d=e.d;if(SBX().cool||SBX().on||dlg.on||mode!=='play'||pl.dead)return false;const hue=['fire','ice','storm','light','nature'][(e.k||'').length*3%5],def={st:e.lv?{lv:e.lv,hp:e.max,dmg:e.dmg,xp:e.xp}:null,n:d.name,mk:()=>d.make(),weak:hue,sc:Math.min(2.2,(d.sc||1)*1.7),hov:!!d.ranged,col:d.col||0xff7a7a},
 ref={x:e.x,z:e.z,def,pre,hide(){e.m.root.visible=false;e.tel.visible=false},show(){e.m.root.visible=true},fled(){const a=Math.atan2(e.x-pl.x,e.z-pl.z)||0;e.x+=Math.sin(a)*7;e.z+=Math.cos(a)*7;e.st='idle';e.cd=6},
  set gone(v){if(v){e.dead=true;e.dt=1;e.m.root.visible=false;e.tel.visible=false;e.atk=null;try{LF().kill(e);sqKill(e);NQ.kill(e);XT.kill(e);XO.kill(e);extKill(e,false)}catch(_){}}}};
 e.cd=8;SBX().start(chNow(),ref,'land');return true}
let _sb=null;const SBX=()=>_sb||(_sb=createSeaBattle({cycleCombat:()=>cycleCombat(),cmp:id=>cMp(id),cmpSet:(id,v)=>cMpSet(id,v),cmpMax:id=>cMaxMp(id),cel:id=>CEL[id],ether:()=>S.items.ether|0,useEth:()=>{S.items.ether--},face:id=>FACE[id]||'',cinfo:id=>id==='zotik'?{lv:S.lvl,xp:S.xp,need:xpNeed()}:{lv:cLv(id),xp:cSt(id).xp,need:cXpNeed(cLv(id))},gAdd:(k,v)=>gAdd(k,v),clv:id=>id==='zotik'?S.lvl:cSt(id).lv,T,scene,camera,say:(...a)=>say(...a),sfx:(...a)=>sfx(...a),toast:(...a)=>toast(...a),banner:(...a)=>banner(...a),dnum:(...a)=>dnum(...a),emit:(...a)=>emit(...a),S:()=>S,pl,wl:OW_WL,CMP:()=>CMP,PARTY,cmax:id=>cmax(id),maxHp:()=>maxHp(),atkV:()=>atkV(),gainXp:n=>gainXp(n),foeStat:(r,lv)=>foeStat(r,lv),dmgIn:d=>XT.dmgIn(extDmgIn(Math.max(1,Math.round(d*(1+.35*(S.ng||0)))))),makeKind:(k,c)=>CR().makeKind(k,c,false),makeCreature:(k,sl,c)=>CR().makeCreature(k,sl,c),makeExtra:(k,i)=>CR().makeExtra(k,i),ED,CHP,WLV,eHp,eDm,maxMp:()=>maxMp(),KK,fox,naut:()=>naut,hgt:(x,z)=>hgt(x,z),$,FXH:()=>FXH,MFX:()=>MFX,tone:(...a)=>tone(...a),noise:(...a)=>noise(...a),hitStop:v=>{hitStop=Math.max(hitStop,v)},animHuman:(P,t,mv)=>animHuman(P,t,mv),foxAnim:(mv,ap)=>{animFox(fox,time,mv,ap>=0?0:-1);fox.body.rotation.set(0,0,0);if(ap>=0)atkPose(fox,ap,0)},water:(x,z)=>!WLD||!WLD.water||WLD.water(x,z),cAtk:id=>cAtk(id),cg:(id,k)=>cg(id,k),cgDrop:n=>cgDrop(n),setOn:v=>{X.sea=v;if(v&&WLD&&WLD.clearTrees)X.trees=WLD.clearTrees(pl.x,pl.z,24);else if(!v&&X.trees){X.trees();X.trees=null}},lose:()=>{const d=WLD&&WLD.docks&&WLD.docks.slice().sort((a,b)=>Math.hypot(a.x-pl.x,a.z-pl.z)-Math.hypot(b.x-pl.x,b.z-pl.z))[0];if(d){pl.x=d.x;pl.z=d.z}}}));
let _rd=null;const RIDEX=()=>_rd||(_rd=createRide({S:()=>S,sfx:(...a)=>sfx(...a),saveGame:q=>saveGame(q),toast:(...a)=>toast(...a),time:()=>time,setMode:m=>{mode=m;$('hud').hidden=m==='ride'}}));
let _fl=null;const FLX=()=>_fl||(_fl=createFlow({T,mk,G,M,glow,scene,pl,keys,S:()=>S,CLB,COL,HOUSES,spot:k=>nqSpot(k),pBlocked:(x,z)=>pBlocked(x,z),colFree:(x,z,r)=>colFree(x,z,r),hgt:(x,z)=>hgt(x,z),addCol:(x,z,r)=>addCol(x,z,r),inputVec:()=>inputVec(),worldDir:(x,y)=>worldDir(x,y),art:()=>artOn('flow'),can:()=>mode==='play'&&!naut.on&&!pl.wat&&!pl.dead&&!pl.clb&&!dlg.on&&!menuOpen&&pl.atk<0&&!pl.slam,busy:()=>dlg.on||menuOpen||mode!=='play',col:n=>{n=n??curCh;return n>=MW_FIRST?(MWX().W(n)||{}).col||0x9ad0ff:(CHP[n]&&CHP[n].glowc[0])||0x9ad0ff},KH:id=>KH(id),toast:(...a)=>toast(...a),sfx:n=>sfx(n),emit:(...a)=>emit(...a),time:()=>time,anim:fn=>animObjs.push({fn}),clbTry:(a,b)=>clbTry(a,b),JUMPV}));
let _ar=null;const AR=()=>_ar||(_ar=createArena({kit:()=>kitOf(3),S:()=>S,ED,CHP,WLV,BKIT,MKIT,T,mk,G,M,glow,scene,pl,INT,E:()=>E,WLD:()=>WLD,MP:()=>MP,$,hgt:(x,z)=>hgt(x,z),blocked:(x,z)=>blocked(x,z),colFree:(x,z,r)=>colFree(x,z,r),addCol:(x,z,r)=>addCol(x,z,r),addNpc:(...a)=>addNpc(...a),folk:(n,v)=>folkNpc(n,v),V,anim:fn=>animObjs.push({fn}),playing:()=>mode==='play'&&!dlg.on,
  spawn:(k,x,z,b)=>spawnEnemy(k,x,z,b),setBoss:e=>{boss=e},hasBoss:()=>!!boss&&!boss.dead,hideBoss:()=>{$('boss').hidden=true},tint:(m,col,k)=>tintModel(m,col,k),makeRiftling:()=>makeRiftling(),makeWolf:b=>makeWolf(b),fig:(k,c)=>TFX().make(k,c,true),schwebt:k=>CR().schwebt(k),makeCreature:(k,sl,col)=>CR().makeCreature(k,sl,col),
  openPanel:(...a)=>openPanel(...a),rePanel:()=>rePanel(),closePuzzle:()=>closePuzzle(),pBtn:(...a)=>pBtn(...a),pRow:(...a)=>pRow(...a),say:(...a)=>say(...a),toast:(...a)=>toast(...a),banner:(...a)=>banner(...a),sfx:(...a)=>sfx(...a),shake:v=>{camShake=Math.max(camShake,v)},giveGear:id=>giveGear(id),gainXp:n=>gainXp(n),saveGame:q=>saveGame(q)}));
let _wp=null;const WPX=()=>_wp||(_wp=createWorldPlus({ringe:(x,y,z)=>sammelring(x,y,z),teil:(g,n)=>{const K=kitOf(curCh);if(K)K.fit(g,n,{hide:g.children.filter(m=>m.isMesh)})},folk:(n,o)=>folkNpc(n,o),T,mk,G,M,glow,scene,pl,S:()=>S,pBlocked:(x,z)=>pBlocked(x,z),colFree:(x,z,r)=>colFree(x,z,r),hgt:(x,z)=>hgt(x,z),time:()=>time,anim:fn=>animObjs.push({fn}),say:(...a)=>say(...a),toast:(...a)=>toast(...a),sfx:(...a)=>sfx(...a),emit:(...a)=>emit(...a),saveGame:q=>saveGame(q),gainXp:v=>gainXp(v),addNpc:(...a)=>addNpc(...a),makeVillager:o=>makeVillager(o),
  addChest:(id,x,y,z,reward)=>{const o={id,x,z,m:makeChest(),reward,pr:'Truhe öffnen'};o.m.position.set(x,y,z);o.m.rotation.y=Math.random()*6;if(S.chests[id])o.m.visible=false;scene.add(o.m);chests.push(o);addCol(x,z,.7)},
  bounce:v=>{pl.vy=v;pl.air=true;pl.dj=false},ride:n=>RIDEX().open(n),RIDES}));
let _lf=null;const LF=()=>_lf||(_lf=createLufia({fig:k=>VG_MON[k]&&vgMon(k,VG_MON[k][3][2],true),S:()=>S,X,T,pl,ED,E,INT:()=>INT,WLD:()=>WLD,say:(...a)=>say(...a),cutscene:(...a)=>cutscene(...a),toast:(...a)=>toast(...a),banner:(...a)=>banner(...a),sfx:(...a)=>sfx(...a),tone:(...a)=>tone(...a),dnum:(...a)=>dnum(...a),saveGame:q=>saveGame(q),gainXp:n=>gainXp(n),chDone:n=>chDone(n),maxHp:()=>maxHp(),nqSpot:k=>nqSpot(k),nqMarker:(x,z,em)=>nqMarker(x,z,em),spawnEnemy:(k,x,z)=>spawnEnemy(k,x,z),tint:(m,c,k)=>tintModel(m,c,k),felli:()=>felli,felliStages:a=>felliStages(a),closeMenu:()=>{if(menuOpen)toggleMenu(false)},menuOpen:()=>menuOpen,dlgOn:()=>dlg.on,hideBoss:()=>{$('boss').hidden=true},inCamp:()=>!!(WLD&&WLD.camp),travel:n=>travel(n),guest:()=>MP.role==='guest'}));
const XT=createExtra({$,S:()=>S,E,pl,fox:()=>fox,toast,banner,sfx,dnum,emit,fxRing,maxHp:()=>maxHp(),maxMp:()=>maxMp(),hurtE:(...a)=>hurtE(...a),weakOf,EL,chDone:n=>chDone(n),formOn:()=>X.form.on>0,menuOpen:()=>menuOpen,saveGame:q=>saveGame(q),radioChanged:()=>{},matMul:()=>XO.ev('mat'),gimBig:()=>XO.gimBig()});
/* Forscherzeichen (je Welt 5, davon 1 Echo nur durch die Linse) und Erinnerungslinse (Fotomodus), siehe embleme.js und foto.js */
const EMW=embWorlds(MW_FIRST,MW_LAST),embName=n=>n>=MW_FIRST?((MW.find(w=>w.n===n)||{}).name||'Welt '+n):((CHP[n]&&CHP[n].name)||'Welt '+n);
let _emb=null;const EMB=()=>_emb||(_emb=createEmbleme({T,scene,G,M,glow,S:()=>S,pl,pBlocked:(x,z)=>pBlocked(x,z),colFree:(x,z,r)=>colFree(x,z,r),hgt:(x,z)=>hgt(x,z),anim:fn=>animObjs.push({fn}),toast:(...a)=>toast(...a),banner:(...a)=>banner(...a),sfx:(...a)=>sfx(...a),emit:(...a)=>emit(...a),gainXp:v=>gainXp(v),saveGame:q=>saveGame(q),chDone:n=>chDone(n),names:embName,mode:()=>mode,photoOn:()=>!!(_fo&&_fo.on)}));
let _fo=null;const FOTO=()=>_fo||(_fo=createFoto({T,cv,camera,pl,S:()=>S,hgt:(x,z)=>hgt(x,z),toast:(...a)=>toast(...a),sfx:(...a)=>sfx(...a),saveGame:q=>saveGame(q),closeMenu:()=>{if(menuOpen)toggleMenu(false)},camYaw:()=>camYaw,snapCam:()=>snapCam(),render:()=>post.render(0),
  canOpen:()=>{if(MP.on){toast('Im Koop nicht möglich');return false}if(mode!=='play'||dlg.on||puzOpen||X.sea||naut.on||pl.dead||pl.atk>=0||pl.dash>0||CAMO){toast('Jetzt nicht möglich');return false}return true},
  pose:id=>XO.pose(id),poses:()=>XO.poses(),worldName:()=>embName(curCh),shot:cam=>EMB().shot(cam),
  animate:dt=>{KK.update(dt,camera.position);NAT.update(dt,camera.position);animPlayer(dt);updateNpcs(dt);updParticles(dt);FXH.update(dt)}}));
let hitStop=0,slowT=0;const CB={n:0,t:0};
const comboEl=document.createElement('div');comboEl.id='combo';comboEl.hidden=true;comboEl.innerHTML='<b></b><small></small>';$('hud').appendChild(comboEl);
const CBN=[[30,'Legendär!'],[20,'Grandios!'],[10,'Stark!'],[5,'Gut']];
function comboHit(){CB.n++;XT.count('cmb',CB.n);CB.t=2.6;const w=CBN.find(a=>CB.n>=a[0]);comboEl.hidden=false;comboEl.firstChild.textContent='×'+CB.n;comboEl.lastChild.textContent='Kombo'+(w?' · '+w[1]:'');comboEl.classList.remove('pop');void comboEl.offsetWidth;comboEl.classList.add('pop');
  if(CB.n%5===0){S.mp=Math.min(maxMp(),S.mp+4);gAdd('ip',3)}}
function comboEnd(){CB.n=0;CB.t=0;comboEl.hidden=true}
function enterBreak(e){XT.count('brk');e.bg=0;e.brk=e.boss?2.4:3.4;e.st='rec';e.rt=Math.max(e.rt||0,e.brk);e.atk=null;e.dash=null;e.tel.visible=false;
  dnum(e.x,e.m.root.position.y+2.5*e.d.sc,e.z,'BRUCH!','b');sfx('crit');camShake=Math.max(camShake,.35);if(!MP.on)hitStop=Math.max(hitStop,.12);fxRing(e.x,e.z,0xffe08a,4,.5);emit(e.x,e.m.root.position.y+1.2,e.z,0xffe08a,26,6,.7,.7,2,2)}
function perfectDodge(){if(pl.pdCd>0)return;XT.count('pd');pl.pdCd=1.2;pl.cd.dg=0;slowT=.55;S.mp=Math.min(maxMp(),S.mp+8);gAdd('ip',6);gAdd('tg',8);gAdd('rg',3);pl.iframes=Math.max(pl.iframes,.5);WX.hit(1.4,true);
  dnum(pl.x,pl.y+2.5,pl.z,'Perfekt!','b');sfx('crit');fxRing(pl.x,pl.z,0x9fe8ff,3.2,.5);emit(pl.x,pl.y+1,pl.z,0x9fe8ff,24,5,.6,.6,0,1)}
/* Hochschleudern wie im Vorbild: der Schlusshieb einer Kombo wirft kleine und mittlere Gegner in die Luft. In der Luft sind sie wehrlos;
   jeder weitere Treffer hält sie oben (Luftkombo, höchstens 4 Treffer), danach fallen sie und brauchen einen Moment zum Aufstehen. Nicht bei Bossen, im Wasser, im Koop. */
const eWt=e=>e.boss?3:(e.mini||(e.d.sc||1)>1.35)?2.2:1;   /* Gewicht: leichte Gegner fliegen weg, schwere wanken nur */
function launchOk(e){return !e.dead&&!e.boss&&!e.mini&&!e.sea&&!e.dummy&&!X.sea&&!MP.on&&(e.d.sc||1)<=1.7&&!(e.rootU>time)}
function launchE(e,vy){if(!launchOk(e))return false;if(!(e.ay>0)){e.ay=.01;e.jg=0}e.avy=Math.max(e.avy||0,vy||8.5);e.atk=null;e.tel.visible=false;e.st='rec';e.rt=.5;return true}
function airE(e,dt){e.avy-=20*dt;e.ay+=e.avy*dt;if(e.ay<=0){e.ay=0;e.avy=0;e.jg=0;e.st='rec';e.rt=.45;emit(e.x,(e.y||hgt(e.x,e.z))+.15,e.z,0xd8d0c0,10,2.5,.4,.5,0);sfx('hit');e.m.root.rotation.x=0;return false}return true}
function eHid(e){const k=e.m&&e.m.kk;return !!k&&(!k.ready||k.vfWait)&&performance.now()-e.born<7000}   /* Modell noch nicht geladen: Gegner unsichtbar, greift nicht an, ist nicht treffbar (nach 7 s trotzdem da) */
function hurtE(e,dmg,kx,kz,crit,el){if(e.dead||eHid(e))return;if(tbOk(e)&&tbGo(e,'p'))return;if(el==='ice')e.slowU=time+4;if(e.first){e.first=false;dmg*=2;dnum(e.x,(e.m.root.position.y||0)+2.6,e.z,'Erstschlag!','c')}
  /* Schildträger: Klingenhiebe von vorn prallen ab – von hinten, mit Zaubern, im Bruch oder während er ausholt/taumelt trifft man voll */
  if(e.d.shield&&!el&&!(e.brk>0)&&e.st!=='wind'&&e.st!=='rec'&&!(e.rootU>time)&&Math.cos(ang(e.face,Math.atan2(pl.x-e.x,pl.z-e.z)))>.3){dmg*=.15;if(!e.shT||time-e.shT>1.2){e.shT=time;dnum(e.x,e.m.root.position.y+2.2*e.d.sc,e.z,'🛡️ Schild','b');sfx('hit')}}
  const wk=!!el&&el===weakOf(e);if(wk)dmg*=1.5;const lbl=Math.round(dmg)+(wk?' '+EL[el][0]:''),cls=wk?'w':crit?'c':'';
  if(MP.role==='guest'){if(MP.wait||e.dummy)return;e.flash=.14;e.barT=4;e.hitT=time;dnum(e.x,e.m.root.position.y+1.8*e.d.sc,e.z,lbl,cls);sfx(crit?'crit':'hit');emit(e.x,e.m.root.position.y+1,e.z,crit?0xffe08a:0xffffff,crit?16:8,4,.5,.5,6);comboHit();mpSend({t:'hit',i:e.id,d:r2(dmg),kx:r2(kx),kz:r2(kz),c:crit?1:0});return}
  if(e.brk>0)dmg*=1.35;
  e.hp-=dmg;e.flash=.14;e.barT=4;e.hitT=time;
  if(e.ay>0&&(e.jg||0)<4){e.jg=(e.jg||0)+1;e.avy=Math.max(e.avy,5.2)}   /* Luftkombo: Treffer halten den Gegner oben */
  dnum(e.x,e.m.root.position.y+1.8*e.d.sc,e.z,Math.round(dmg)+(wk?' '+EL[el][0]:''),cls);sfx(crit?'crit':'hit');emit(e.x,e.m.root.position.y+1,e.z,crit?0xffe08a:wk?0xffb060:0xffffff,crit||wk?18:8,4,.5,.5,6);FXH.impact(e.x-(kx||0)*e.rad*.8,e.m.root.position.y+1*e.d.sc,e.z-(kz||0)*e.rad*.8,crit?0xffe08a:wk?0xffb060:0xfff4e0,crit||wk);
  if(!MP.on)hitStop=Math.max(hitStop,pl.atk>=0&&pl.combo>=2?.1:crit||wk?.075:.045);{const fin=pl.atk>=0&&pl.combo>=2;WX.hit(fin?1:crit||wk?.8:.4,false);hitFx(e,fin,crit||wk)}if(pl.atk>=0&&pl.combo>=2)camShake=Math.max(camShake,.16);if(crit||wk)camShake=Math.max(camShake,.2);comboHit();
  const ew=eWt(e);if(!e.boss){const km=ew<1.5?1.6:ew>=2?.4:1;e.kx+=kx*(e.d.ranged?3:5)*km;e.kz+=kz*(e.d.ranged?3:5)*km;if(e.st==='wind'&&dmg>atkV()*1.2){e.st='rec';e.rt=.5;e.atk=null;e.tel.visible=false}}
  if(e.st==='idle')e.st='chase';
  if(e.hp<=0){killE(e);return}
  if(el)XT.reaction(e,el,dmg);
  if(!(e.brk>0)){e.bg=(e.bg||0)+dmg/e.max*100*(wk?1.8:1)*(crit?1.4:1)*(e.boss?1.6:1.1);if(e.bg>=100)enterBreak(e)}}
function hitFx(e,fin,big){const x=e.x,z=e.z,y=e.m.root.position.y+1*(e.d.sc||1),c=big?0xffe08a:0xfff4e0;emit(x,y,z,0xffffff,fin?26:big?16:8,fin?9:6,.35,.6,3);if(big||fin){fxRing(x,z,c,fin?3.4:2.2,fin?.45:.3);MFX.circle(x,hgt(x,z),z,c,fin?2.2:1.4,.35)}if(fin)setTimeout(()=>{if(!e.dead)FXH.impact(x,y+.2,z,0xffffff,true)},60)}
function killE(e,remote){LF().kill(e);if(e.rw)ruinKill(e);e.dead=true;e.dt=0;e.tel.visible=false;e.atk=null;sfx('die');if(!e.sea&&!X.sea&&mode==='play'&&phyBurst.f!==frameNo()){phyBurst.f=frameNo();const dx=e.x-pl.x,dz=e.z-pl.z,d=Math.hypot(dx,dz)||1,sc=Math.min(2.2,e.d.sc||1);phyBurst(e.x,e.m.root.position.y||hgt(e.x,e.z),e.z,dx/d,dz/d,false,e.d.col||(e.k==='rift'?0xa070ff:0x9ab0ff),Math.round((TOUCH?4:7)*(e.boss?1.8:1)),sc)}   /* Gegner zerfällt in echte Brocken, die vom Schlag wegfliegen – nicht im Runden-/Seekampf, höchstens ein Zerfall je Bild */FXH.soul(e.x,e.m.root.position.y+1.2*e.d.sc,e.z,e.d.col||0xbfd8ff);emit(e.x,e.m.root.position.y+1,e.z,e.d.col||(e.k==='rift'?0xa070ff:0x9ab0ff),30,6,.9,.8,4);
  gainXp(Math.round((e.xp?e.xp*Math.max(.2,Math.min(1.3,1-(S.lvl-e.lv)*.12)):e.d.xp)*XT.rew()*XO.ev('xp',e)));extKill(e,remote);if(!remote){XT.kill(e);XO.kill(e)}drop(e.x,e.z,'shard',Math.round((e.d.sh[0]+(Math.random()*(e.d.sh[1]-e.d.sh[0]+1)|0))*XO.ev('sh')));if(Math.random()<(e.boss?1:.12))drop(e.x,e.z,'potion',e.boss?2:1);if(!e.sea&&!X.sea){drop(e.x,e.z,'hp',e.boss?8:S.hp<maxHp()?2:1);drop(e.x,e.z,'mp',e.boss?6:1)}   /* Lebens- und Magiekugeln wie im Vorbild (je Kugel 3 % Leben bzw. 2 MP) */
  if(remote){if(e.boss)$('boss').hidden=true;return}
  if(MP.role==='host')mpSend({t:'k',i:e.id});
  sqKill(e);NQ.kill(e);
  if(WLD){WLD.kill(e);return}
  if(e.k==='rift'&&S.stage===3){S.kr++;if(S.kr>=5)setStage(4);else refreshQuest()}
  if(e.k==='wolf'){S.kw++;if(S.side===1){S.sideK++;if(S.sideK>=4){S.side=2;sfx('quest');toast('✔ Wolfsplage: Kehre zu Boro zurück')}refreshQuest()}}
  if(e.k==='orun'){S.orun=1;setTimeout(()=>{toast('⟡ Rissform freigeschaltet: Rissleiste füllen, dann G');X.deck.dirty=true},4200);S.boss=true;$('boss').hidden=true;banner('Orun besiegt','Der Riss beruhigt sich');S.blade2=true;toast('⚔ Weltenklinge erhalten (+8 Angriff)');if(S.stage<=6)setStage(7);for(const o of E)if(o.k==='rift'&&o.summoned&&!o.dead){o.hp=0;killE(o)}saveGame(true)}
  else if(e.boss){S.boss=true;$('boss').hidden=true;banner('Mondwolf besiegt','Ein Wächter erhebt sich');refreshQuest();for(const o of E)if(o.k==='rift'&&o.summoned&&!o.dead){o.hp=0;killE(o)}saveGame(true);setTimeout(()=>cutscene('LUN_RIFT_VISION',spawnOrun),1500)}}
function hurtP(dmg,fx,fz){if(X.unwin&&!CTGT&&!MP.tgt){dmg=Math.min(dmg,maxHp()*.1);if(S.hp-dmg*2.6<maxHp()*.2){LF().unwinEnd();return}}if(CTGT){cmpHurt(CTGT,dmg);return}if(MP.tgt){mpHurt(dmg,fx,fz);return}if(pl.dash>0&&pl.iframes>0&&!pl.dead&&!MP.on)perfectDodge();if(pl.dead||pl.iframes>0||pl.hurtCd>0||XT.god())return;comboEnd();dmg=Math.max(1,Math.round(dmg*(1+.35*(S.ng||0))*(naut.on&&S.fl.naut2?NF[naut.f].dm:1)));dmg=extDmgIn(dmg);dmg=XT.dmgIn(dmg);if(X.guardU>time)dmg=Math.max(1,Math.round(dmg/2));S.hp-=dmg;extHurt(dmg);pl.hurtCd=.25;hurtFlash();WX.hit(.7,false);sfx('hurt');dnum(pl.x,pl.y+2.3,pl.z,dmg,'p');camShake=.35;
  const d=Math.hypot(pl.x-fx,pl.z-fz)||1;pl.kx+=(pl.x-fx)/d*5;pl.kz+=(pl.z-fz)/d*5;emit(pl.x,pl.y+1,pl.z,0xff6a7a,10,3,.5,.5,5);
  if(S.hp<=0&&rescueP()){return}
  if(S.hp<=0){S.hp=0;pl.dead=true;pl.atk=-1;sfx('die');$('fade').style.opacity=1;setTimeout(respawn,1600)}}
/* Rettung in letzter Sekunde (wie die Rettungen bei Kingdom Hearts, eigene Umsetzung): ein Gefährte der Gruppe fängt den tödlichen Treffer ab, höchstens alle 90 s */
function rescueP(){if(X.rescT>time||naut.on||inCave()||MP.on||!S.party||!S.party.length)return false;const id=S.party[Math.floor(Math.random()*S.party.length)],pi=PARTY[id];if(!pi)return false;X.rescT=time+90;
  S.hp=Math.max(1,Math.round(maxHp()*.3));pl.iframes=Math.max(pl.iframes,2.5);pl.dead=false;sfx('level');camShake=.6;if(!MP.on)slowT=Math.max(slowT,.9);
  banner('💫 '+pi.n+' rettet Zotik!','Zusammen schaffen wir das');setTimeout(()=>$('banner').classList.remove('on'),1600);
  fxRing(pl.x,pl.z,pi.col,10,.8);fxRing(pl.x,pl.z,0xffffff,5,.5);emit(pl.x,pl.y+1,pl.z,pi.col,50,9,1,.9,-2,3);dnum(pl.x,pl.y+2.3,pl.z,'+'+S.hp,'h');
  for(const e of E){if(e.dead)continue;const dx=e.x-pl.x,dz=e.z-pl.z,d=Math.hypot(dx,dz);if(d<9+e.rad){hurtE(e,atkV()*1.3,dx/(d||1)*1.6,dz/(d||1)*1.6,false)}}
  X.deck.dirty=true;return true}
function respawn(){if(caveDeath()||dunDeath())return;const pal=MP.on&&MP.rp&&MP.rp.on&&!MP.rp.dead;if(MP.role!=='guest'&&!pal){hallAbort();AR().abort()}if(!pal)wmAbort();S.hp=maxHp();S.mp=maxMp();const lost=Math.floor(S.shards*.1);S.shards-=lost;pl.x=0;pl.z=WLD?9:8;pl.dead=false;pl.vx=pl.vz=0;pl.iframes=1.5;if(boss&&!boss.dead&&!boss.dummy&&MP.role!=='guest'&&!pal){boss.hp=boss.max;boss.awake=false;boss.st='idle';boss.x=boss.wake?boss.wake[0]:ARENA.x;boss.z=boss.wake?boss.wake[1]-6:ARENA.z-6;$('boss').hidden=true}
  for(const e of E){if(!e.dead&&!e.boss&&Math.hypot(e.x-pl.x,e.z-pl.z)<30){e.st='idle'}}
  $('fade').style.opacity=0;toast(lost?`Du erwachst ${WLD?'im Dorf':'am Brunnen'} (−${lost} Splitter)`:'Du erwachst '+(WLD?'im Dorf':'am Brunnen'));saveGame(true)}
function moveE(e,dx,dz,sp,dt){if(e.sea){if(e.rootU>time&&!e.boss)return;const d=Math.hypot(dx,dz)||1;e.x+=dx/d*sp*dt;e.z+=dz/d*sp*dt;return}if(e.rootU>time&&!e.boss)return;if(e.slowU>time)sp*=e.boss?.75:.5;const d=Math.hypot(dx,dz)||1,nx=e.x+dx/d*sp*dt,nz=e.z+dz/d*sp*dt;if(!blocked(nx,nz)){e.x=nx;e.z=nz}else if(!blocked(nx,e.z))e.x=nx;else if(!blocked(e.x,nz))e.z=nz;pushOut(e,e.rad)}
/* Angekündigte Einschläge am Boden (Boss-Angriffe): roter Kreis füllt sich, dann Treffer. root = hält Zotik kurz fest. */
const ZON=[];
function zone(x,z,r,delay,dmg,col){const m=new T.Mesh(telGeo,new T.MeshBasicMaterial({color:col||0xff3050,transparent:true,opacity:.12,depthWrite:false,blending:T.AdditiveBlending}));m.position.set(x,hgt(x,z)+.14,z);m.scale.setScalar(r);scene.add(m);ZON.push({x,z,r,t:0,delay,dmg,m,col:col||0xff3050})}
function zonesUpd(dt){for(let i=ZON.length-1;i>=0;i--){const q=ZON[i];q.t+=dt;q.m.material.opacity=.12+.5*Math.min(1,q.t/q.delay);if(q.t>=q.delay){scene.remove(q.m);q.m.material.dispose();ZON.splice(i,1);fxRing(q.x,q.z,q.col,q.r,.4);emit(q.x,hgt(q.x,q.z)+.5,q.z,q.col,18,6,.5,.7,3);if(MP.on)MP.aoe.push({x:q.x,z:q.z,r:q.r,d:q.dmg});else if(Math.hypot(pl.x-q.x,pl.z-q.z)<q.r&&pl.y<hgt(q.x,q.z)+1.2)hurtP(q.dmg,q.x,q.z)}}}
/* Eigene Angriffe der Weltenbosse und Zwischengegner (zusätzlich zu Biss, Sprung und Heulen), passend zur Welt */
const BKIT={2:['rain','summon'],3:['nova','tri'],4:['rain','nova'],5:['wave','summon'],6:['nova','tri'],7:['rain','wave'],8:['blink','nova'],9:['rain','blink'],10:['blink','wave','nova','tri']},MKIT={2:['summon'],3:['tri'],4:['nova'],5:['wave'],6:['tri'],7:['rain'],8:['blink'],9:['nova'],10:['wave']};
const KITN={rain:'lässt Einschläge regnen',nova:'schleudert Geschosse in alle Richtungen',wave:'schickt eine Welle auf dich zu',blink:'verschwindet …',summon:'ruft Verstärkung',tri:'setzt zu drei Sprüngen an'};
function startAtk(e,type,dur,r){e.st='wind';e.atk={type,t:0,dur,r,tx:pl.x,tz:pl.z};e.tel.visible=true}
function strike(e){const a=e.atk,d=e.d,dp=Math.hypot(pl.x-e.x,pl.z-e.z),sc=d.sc;e.tel.visible=false;e.atk=null;e.st='rec';e.rt=.5;e.cd=d.cool*(e.p2?.65:1)*(e.p3?.7:1)*(.8+Math.random()*.5);
  const ax=Math.sin(e.face),az=Math.cos(e.face);
  const bd=(e.dmg||d.dmg),kc=d.col||0xff5a7a;
  switch(a.type){
    case'shot':sfx('shot');for(const o of d.burst?[-.3,0,.3]:[0])proj(e.x,e.m.root.position.y+.2,e.z,Math.sin(e.face+o)*12,Math.cos(e.face+o)*12,bd*(d.burst?.75:1),true,0xb070ff,2.4);break;
    case'nova':{sfx('roar');const n=e.p2?14:10,o=Math.random();for(let i=0;i<n;i++){const an=o+i*6.2832/n;proj(e.x,e.m.root.position.y+.6,e.z,Math.sin(an)*11,Math.cos(an)*11,bd*.8,true,kc,2.6)}fxRing(e.x,e.z,kc,3,.4);break}
    case'rain':{sfx('roar');const n=e.p2?7:5;for(let i=0;i<n;i++){const an=Math.random()*6.2832,rr=i?2.5+Math.random()*5:0,x=pl.x+Math.sin(an)*rr,z=pl.z+Math.cos(an)*rr;if(!blocked(x,z))zone(x,z,2.5,.95+i*.2,bd*1.1)}break}
    case'wave':{sfx('roar');const dx=pl.x-e.x,dz=pl.z-e.z,l=Math.hypot(dx,dz)||1;for(let i=1;i<=7;i++){const x=e.x+dx/l*i*3,z=e.z+dz/l*i*3;if(!blocked(x,z))zone(x,z,2.3,.45+i*.17,bd*1.1)}break}
    case'blink':{const bx=pl.x-Math.sin(pl.face)*3,bz=pl.z-Math.cos(pl.face)*3;emit(e.x,e.m.root.position.y+1,e.z,kc,30,5,.6,.7,0);if(!blocked(bx,bz)){e.x=bx;e.z=bz}e.face=Math.atan2(pl.x-e.x,pl.z-e.z);emit(e.x,e.m.root.position.y+1,e.z,kc,30,5,.6,.7,0);sfx('dodge');startAtk(e,'bite',.5,d.rng+.9);return}
    case'summon':{sfx('roar');let live=0;for(const o of E)if(!o.dead&&o.summoned&&!o.boss&&!o.mini)live++;for(let i=0;i<2&&live<4;i++,live++){const an=i*3.1+Math.random(),x=e.x+Math.cos(an)*5,z=e.z+Math.sin(an)*5,r=spawnEnemy(d.minion||('a'+chNow()),blocked(x,z)?e.x:x,blocked(x,z)?e.z:z);r.summoned=true;r.st='chase';r.hx=e.x;r.hz=e.z}fxRing(e.x,e.z,kc,5,.5);break}
    case'bite':{e.dash={vx:ax,vz:az,t:.16,sp:10,hit:true};const ok=dp<a.r&&Math.cos(ang(e.face,Math.atan2(pl.x-e.x,pl.z-e.z)))>.2;if(ok)hurtP((e.dmg||d.dmg),e.x,e.z);emit(e.x+ax*1.5*sc,.8,e.z+az*1.5*sc,0xffffff,6,3,.3,.4);if(!MP.on&&!e.boss&&d.base==='wolf'){if(e.chain)e.chain=0;else if(Math.random()<.38){e.chain=1;e.rt=.2;e.cd=0}}break}
    case'lunge':{const dx=a.tx-e.x,dz=a.tz-e.z,l=Math.hypot(dx,dz)||1;e.dash={vx:dx/l,vz:dz/l,t:.5,sp:22,hit:false,dmg:(e.dmg||d.dmg)*1.25};e.face=Math.atan2(dx,dz);sfx('roar');if(e.tri>0){e.tri--;e.reL=1;e.rt=.35;e.cd=0}break}
    case'howl':sfx('roar');fxRing(e.x,e.z,0x9ad0ff,a.r,.7);emit(e.x,1,e.z,0x9ad0ff,50,10,.8,.8,0);camShake=.5;if(MP.on)MP.aoe.push({x:e.x,z:e.z,r:a.r,d:(e.dmg||d.dmg)*1.1});else if(dp<a.r)hurtP((e.dmg||d.dmg)*1.1,e.x,e.z);break;
  }}
function updEnemy(e,dt){
  if(MP.role==='guest'){puppetEnemy(e,dt);return}
  if(!e.dead&&eHid(e)){e.cd=Math.max(e.cd,.6);e.st='idle';return}
  const dp=Math.hypot(pl.x-e.x,pl.z-e.z),root=e.m.root,d=e.d;
  if(e.dead){e.dt+=dt;const dl=e.m.kk?1.1:0;if(dl){KK.drive(e.m.kk,e,0);if(e.dt>dl&&!e.soul){e.soul=1;FXH.soul(e.x,root.position.y+.6*d.sc,e.z,d.col||0xbfd8ff)}}const k=Math.max(0,1-Math.max(0,e.dt-dl)/.8);root.scale.setScalar(Math.max(.001,k)*d.sc);if(dl)root.position.y=(e.y||0)+(1-k)*.5*d.sc;if(e.dt>.8+dl)root.visible=false;if(!e.boss&&!e.summoned&&e.dt>75&&dp>48)resetEnemy(e);return}
  const vis=dp<85||e.boss;if(root.visible!==vis&&e.dt<.8)root.visible=vis;if(!vis&&e.st==='idle')return;
  e.flash=Math.max(0,e.flash-dt);e.barT=Math.max(0,e.barT-dt);e.t+=dt;e.cd-=dt;e.howl-=dt;e.kitCd=(e.kitCd||0)-dt;
  if(e.brk>0){e.brk-=dt;e.flash=Math.max(e.flash,.06+Math.abs(Math.sin(time*9))*.06);e.fl.material.color.setHex(0xffd45a);if(e.brk<=0){e.brk=0;e.bg=0;e.fl.material.color.setHex(0xffffff)}}else if(e.bg>0)e.bg=Math.max(0,e.bg-dt*(e.boss?2.5:6));
  e.fl.material.opacity=e.flash*(e.brk>0?6:2.2);
  if(e.kx||e.kz){e.x+=e.kx*dt;e.z+=e.kz*dt;if(blocked(e.x,e.z)){e.x-=e.kx*dt;e.z-=e.kz*dt;const sp=Math.hypot(e.kx,e.kz);if(sp>4&&launchOk(e)&&!(e.wbT>time)){e.wbT=time+.8;e.kx*=-.45;e.kz*=-.45;e.st='rec';e.rt=Math.max(e.rt||0,.7);hurtE(e,atkV()*.6,0,0,true);dnum(e.x,e.m.root.position.y+2.4*(e.d.sc||1),e.z,'Aufprall!','b');camShake=Math.max(camShake,.3);WX.hit(1.2,true);FXH.impact(e.x,e.m.root.position.y+1,e.z,0xffe08a,true)}}e.kx*=Math.exp(-9*dt);e.kz*=Math.exp(-9*dt);if(Math.abs(e.kx)+Math.abs(e.kz)<.05)e.kx=e.kz=0}
  if(e.ay>0&&airE(e,dt)){animE(e,0);return}
  const toP=Math.atan2(pl.x-e.x,pl.z-e.z);let spd=0;
  if(e.boss&&!e.awake){if(!pl.dead&&Math.hypot(pl.x-(e.wake?e.wake[0]:ARENA.x),pl.z-(e.wake?e.wake[1]:ARENA.z))<22){e.awake=true;e.st='chase';if(MP.role==='host'&&MP.rp)mpSend({t:'wk',i:e.id});sfx('roar');$('boss').hidden=false;$('bossn').textContent=d.name+(e.lv?' · Lv. '+e.lv:'');banner(d.name,d.sub||'');camShake=.6;WX.kino(2.6);X.bi={e,t:0};WX.hit(1,true);if(!MP.on)slowT=Math.max(slowT,.6);if(d.intro)d.intro()}else{root.position.set(e.x,e.y,e.z);return}}
  if(e.boss&&!e.p2&&e.hp<e.max*.5){e.p2=true;sfx('roar');toast(d.p2t||'');camShake=.7;for(let i=0;i<2;i++){const a=i*3.1+Math.random(),r=spawnEnemy(d.minion||'rift',e.x+Math.cos(a)*6,e.z+Math.sin(a)*6);r.summoned=true;r.st='chase';r.hx=ARENA.x;r.hz=ARENA.z;r.hp=r.max=Math.round(r.max*.65)}}
  if(S.ng&&e.boss&&!e.p3&&e.hp<e.max*.25){e.p3=true;sfx('roar');toast('🔥 '+d.name+' rast vor Wut!');camShake=.7}
  if(e.dash){const q=e.dash;q.t-=dt;const nx=e.x+q.vx*q.sp*dt,nz=e.z+q.vz*q.sp*dt;if(!blocked(nx,nz)){e.x=nx;e.z=nz}if(q.sp>15)emit(e.x,.6,e.z,0x9ab0ff,1,1,.3,.6);if(!q.hit&&Math.hypot(pl.x-e.x,pl.z-e.z)<2.8*d.sc/1.5){q.hit=true;hurtP(q.dmg||(e.dmg||d.dmg),e.x,e.z)}if(q.t<=0)e.dash=null}
  switch(e.st){
    case'idle':{if(WLD&&(WLD.dun||e.z>300)&&!e.boss&&!X.pmove){if(!pl.dead&&dp<d.aggro*.55)e.st='chase';break}   /* Lufia-Takt: stehst du still, steht auch die Patrouille */
      e.wt-=dt;if(e.wt<=0){e.tx=e.hx+rnd(-6,6);e.tz=e.hz+rnd(-6,6);e.wt=rnd(2,5)}const dx=e.tx-e.x,dz=e.tz-e.z;if(Math.hypot(dx,dz)>.6){moveE(e,dx,dz,d.spd*.3,dt);e.face+=ang(e.face,Math.atan2(dx,dz))*Math.min(1,dt*5);spd=.4}
      if(!pl.dead&&dp<d.aggro)e.st='chase';break}
    case'chase':{
      if(tbOk(e)){   /* rundenbasiert: Berührung löst den Kampf aus */
        if(pl.dead||dp>d.aggro*2.1){e.st='idle';break}e.face+=ang(e.face,toP)*Math.min(1,dt*9);if(dp>1.8)moveE(e,pl.x-e.x,pl.z-e.z,d.spd,dt);spd=1;
        if(dp<(d.ranged?6:2.6)&&(e.cd||0)<=0)tbGo(e,'f');
        break}
      if(pl.dead||dp>d.aggro*2.1||Math.hypot(e.x-e.hx,e.z-e.hz)>70&&!e.boss){e.st='idle';e.hp=Math.min(e.max,e.hp+e.max*.3);break}
      e.face+=ang(e.face,toP)*Math.min(1,dt*(e.boss?7:9));
      const sm=e.boss?(e.p2?1.28:1):1;
      if(d.ranged){if(dp>8.6)moveE(e,pl.x-e.x,pl.z-e.z,d.spd,dt);else if(dp<5)moveE(e,e.x-pl.x,e.z-pl.z,d.spd*.8,dt);else moveE(e,Math.cos(toP)*Math.sin(e.t*.9),-Math.sin(toP)*Math.sin(e.t*.9),d.spd*.6,dt);spd=1;if(e.cd<=0&&dp<13)startAtk(e,'shot',d.wind,1.2)}
      else if(e.boss){if(dp>3.6)moveE(e,pl.x-e.x,pl.z-e.z,d.spd*sm,dt);spd=1;
        if(e.reL&&e.st==='chase'){e.reL=0;startAtk(e,'lunge',.5,3)}
        else if(d.kit&&e.cd<=0&&(e.kitCd||0)<=0&&dp<18){e.kitCd=e.p2?6.5:9.5;const k=d.kit[e.kitI=((e.kitI??-1)+1)%d.kit.length];if(!e.kitT||e.kitT[k]!==1){(e.kitT=e.kitT||{})[k]=1;toast('⚠️ '+d.name+' '+((d.kitN&&d.kitN[k])||KITN[k]))}if(k==='tri'){e.tri=2;startAtk(e,'lunge',.85,3)}else startAtk(e,k,k==='blink'?.6:1.1,3)}
        else if(e.cd<=0){if(e.howl<=0&&dp<16){e.howl=e.p2?7:11;startAtk(e,'howl',1.3,13)}else if(dp>8&&Math.random()<.55)startAtk(e,'lunge',.85,3);else if(dp<d.rng+.4)startAtk(e,'bite',.65,d.rng);else e.cd=.2}}
      else{let busy=0;for(const o of E)if(o!==e&&!o.dead&&o.st==='wind'&&!o.d.ranged&&!o.boss)busy++;
        if(busy>=2&&!e.chain&&dp<d.rng+5){const sg=e.orb||(e.orb=Math.random()<.5?1:-1),dx=pl.x-e.x,dz=pl.z-e.z,l=Math.hypot(dx,dz)||1,rd=clamp((dp-(d.rng+2.4))*.5,-1,1)*.6;moveE(e,(dx*rd-dz*sg)/l,(dz*rd+dx*sg)/l,d.spd*.55,dt);spd=.8;if(e.cd<=0)e.cd=.3}
        else if(d.leap&&e.cd<=0&&dp>6&&dp<13&&!e.chain){startAtk(e,'lunge',.7,3)}   /* Springer: setzt aus der Entfernung zum Sprung an */
        else{if(dp>d.rng-.4)moveE(e,pl.x-e.x,pl.z-e.z,d.spd,dt);spd=1;if(e.cd<=0&&dp<d.rng+.2)startAtk(e,'bite',e.chain?d.wind*.6:d.wind,d.rng+.6)}}
      break}
    case'wind':{const a=e.atk;a.t+=dt;const pr=Math.min(1,a.t/a.dur);
      if(!(a.type==='lunge'&&pr>.55)){e.face+=ang(e.face,toP)*Math.min(1,dt*(pr<.7?10:2))}
      if(a.type==='lunge'&&pr<.55){a.tx=pl.x;a.tz=pl.z}
      e.tel.visible=a.type!=='shot';let cx=e.x,cz=e.z,rr=a.r;
      if(a.type==='howl')rr=a.r*pr;else if(a.type==='lunge'){cx=a.tx;cz=a.tz;rr=2.6}else if(a.type==='bite'){rr=a.r*Math.min(1,.5+pr)}
      e.tel.position.set(cx,hgt(cx,cz)+.12,cz);e.tel.scale.setScalar(Math.max(.1,rr));e.tel.material.opacity=.14+.4*pr;
      if(e.d.base==='rift'){e.flash=.05+pr*.1}
      if(a.t>=a.dur)strike(e);break}
    case'rec':{e.rt-=dt;if(e.rt<=0)e.st='chase';break}
  }
  animE(e,spd)
}
function animE(e,spd){const d=e.d,root=e.m.root;
  e.y=e.sea?OW_WL:hgt(e.x,e.z);const hov=d.hov?e.y+d.hov+Math.sin(e.t*2.2)*.22:e.y;
  root.position.set(e.x,hov+(e.ay||0),e.z);root.rotation.y=e.face;if(e.ay>0)root.rotation.x=-.5-Math.sin(e.ay*1.4)*.5;else if(!e.dead){const w=eWt(e),q=Math.max(0,1-(time-(e.hitT||-9))/(w>1.5?.4:.3));root.rotation.x=-q*(w>1.5?.1:.42);root.rotation.z=Math.sin((time-(e.hitT||0))*(w>1.5?16:22))*q*(w>1.5?.1:.12)}   /* Treffer: leichte kippen nach hinten, schwere wanken */
  if(!e.dead){const k=Math.max(0,1-(time-(e.hitT||-9))/.2),sc=d.sc;root.scale.set(sc*(1+.1*k),sc*(1-.14*k),sc*(1+.1*k))}
  const m=e.m;
  if(m.kk){KK.drive(m.kk,e,spd);return}
  if(m.flap){for(let i=0;i<m.sh.length;i++)m.sh[i].rotation.z=(i%2?-1:1)*(.25+Math.sin(e.t*11+i)*.55);m.body.position.y=Math.sin(e.t*2)*.12}
  else if(e.d.base==='rift'&&m.sh){for(let i=0;i<m.sh.length;i++){const a=e.t*1.8+i*1.57;m.sh[i].position.set(Math.cos(a)*.8,Math.sin(a*1.3)*.3,Math.sin(a)*.8);m.sh[i].rotation.y=a}m.body.rotation.y=e.t}
  else{const s=Math.sin(stepPh(e,e.t,spd,7,6))*spd*.7;m.legs[0].rotation.x=s;m.legs[3].rotation.x=s;m.legs[1].rotation.x=-s;m.legs[2].rotation.x=-s;m.body.position.y=Math.abs(s)*.06;m.tail.rotation.z=Math.sin(e.t*3)*.3;m.head.rotation.x=e.st==='wind'?.3:Math.sin(e.t*1.5)*.04;if(e.st==='wind'&&e.atk&&e.atk.type==='howl'){m.head.rotation.x=-.5}}
}

/* ================= Eingabe ================= */
const CAMQ=[[0,0],[.7,0],[-.7,0],[0,.7],[0,-.7]];const keys={};let camFight=0,camYaw=0,camPitch=.42,camDist=7.6,camShake=0,camIn=-9,camRecT=0,lkFl=0,lkPad=0;const joy={x:0,y:0,id:-1};
let mode='title',menuOpen=false,mState={tab:'quest',shop:false};
/* Fernbedienung (TV): nur Pfeile + OK + Zurück. ↑↓ laufen, ←→ drehen, OK = Angriff/Aktion, Zurück = Kommandomenü (dort ↑↓ wählen, OK ausführen) */
const TVDEV=/[?&](tv=1|device=tv)\b/.test(location.search)||/SmartTV|Smart-TV|Tizen|Web0S|WebOS|NetCast|HbbTV|AFT[SMBTN]|Android TV|GoogleTV|AppleTV|BRAVIA|CrKey|Viera|Roku|VIDAA|PhilipsTV|Hisense|Fire ?TV/i.test(navigator.userAgent);
let REMOTE=TVDEV;try{const v=localStorage.getItem('zotik.remote');if(v!==null)REMOTE=v==='1'}catch(e){}if(REMOTE)document.body.classList.add('remote');
const isBack=e=>e.code==='BrowserBack'||e.key==='GoBack'||e.keyCode===461||e.keyCode===10009;
function setRemote(on,keep){REMOTE=!!on;document.body.classList.toggle('remote',REMOTE);X.deck.nav=false;X.deck.sub=null;X.deck.sel=0;X.deck.dirty=true;if(keep)try{localStorage.setItem('zotik.remote',REMOTE?'1':'0')}catch(e){}}
addEventListener('easygames:pad',e=>{if(REMOTE&&e.detail&&e.detail.on)setRemote(false)});
function remoteKey(e){const k=e.code,ok=k==='Enter'||k==='NumpadEnter',back=k==='Backspace'||k==='Escape'||isBack(e);
  if(/^Key[WASD]$/.test(k)){setRemote(false);return false}
  if(!/^Arrow/.test(k)&&!ok&&!back)return false;e.preventDefault();
  if(X.deck.nav){if(k==='ArrowUp')deckMove(-1);else if(k==='ArrowDown')deckMove(1);else if(ok){if(e.repeat)return true;const it=deckItems()[X.deck.sel];deckExec();if(it&&it.f&&!it.off&&!it.keep&&X.deck.sub!=='tool')X.deck.nav=false;X.deck.dirty=true}else if(back||k==='ArrowLeft'){if(e.repeat)return true;if(X.deck.sub)deckBack();else{X.deck.nav=false;X.deck.sel=0;X.deck.dirty=true;sfx('ui')}}return true}
  if(back){if(!e.repeat){X.deck.nav=true;X.deck.sel=0;X.deck.dirty=true;sfx('ui')}return true}
  if(ok){if(e.repeat)return true;if(X.rx)doReaction();else if(nearI&&!E.some(q=>!q.dead&&q.st!=='idle'&&Math.hypot(q.x-pl.x,q.z-pl.z)<7))interact();else actPrimary()}
  return true}
addEventListener('keydown',e=>{if(mode==='play'&&e.code==='KeyP'&&!e.repeat&&!menuOpen&&!dlg.on&&!puzOpen&&!(_fo&&_fo.on)&&!/INPUT|TEXTAREA/.test((e.target&&e.target.tagName)||'')){FOTO().open();return}if(mode==='flight'){keys[e.code]=true;if(REMOTE&&/^Arrow/.test(e.code))e.preventDefault();return}if(mode!=='play')return;keys[e.code]=true;if(e.code==='KeyB'&&!menuOpen&&!dlg.on&&!naut.on)XT.setBlock(true);
  if(puzOpen){if(e.code==='Escape'){e.preventDefault();closePuzzle()}return}
  if(menuOpen){if(e.code==='Tab'){e.preventDefault();toggleMenu(false);return}menuKey(e);return}
  if(dlg.on){if(!$('dOpts').hidden){const bs=[...$('dOpts').children],dg=/^(?:Digit|Numpad)([1-9])$/.exec(e.code),ready=!e.repeat&&performance.now()-(dlg.optT||0)>350;
      if(dg&&bs[+dg[1]-1]){e.preventDefault();if(ready)bs[+dg[1]-1].click();return}
      const mv={ArrowLeft:-1,ArrowUp:-1,KeyA:-1,KeyW:-1,ArrowRight:1,ArrowDown:1,KeyD:1,KeyS:1}[e.code];if(mv){e.preventDefault();optSel((dlg.sel||0)+mv);return}
      if(['KeyE','Space','Enter','NumpadEnter'].includes(e.code)){e.preventDefault();if(ready&&bs[dlg.sel||0])bs[dlg.sel||0].click()}return}
    if(['KeyE','Space','Enter'].includes(e.code)){e.preventDefault();dlgAdvance()}return}
  if(REMOTE&&remoteKey(e))return;
  if(/^(Key[JKEQFTGCXRVBIL]|Digit[1-6]|Space|Arrow(Up|Down|Left|Right)|Enter|NumpadEnter|Backspace)$/.test(e.code))e.preventDefault();/* verarbeitet: Controller (gamepad.js) springt dann nicht zu Bildschirm-Knöpfen */
  switch(e.code){case'KeyJ':case'KeyK':actPrimary();break;case'ShiftLeft':case'ShiftRight':e.preventDefault();dodge();break;case'Space':e.preventDefault();if(!(e.repeat&&pl.flow))jump();break;case'Digit1':skill1();break;case'Digit2':skill2();break;case'Digit3':case'KeyR':skill3();break;case'KeyE':interact();break;case'KeyQ':lockCycle();break;case'KeyF':doReaction();break;case'KeyT':deckOpen('spec');break;case'KeyG':formStart();break;case'KeyC':useTool();break;case'KeyX':if(X.deck.sub)deckBack();else toolNext();break;case'Digit4':ipUse(0);break;case'Digit5':ipUse(1);break;case'Digit6':ipUse(2);break;case'ArrowUp':e.preventDefault();deckMove(-1);break;case'ArrowDown':e.preventDefault();deckMove(1);break;case'Enter':case'NumpadEnter':actPrimary();break;case'Backspace':deckBack();break;case'KeyV':toggleNaut();break;case'KeyB':if(naut.on)cycleNaut();break;case'Escape':case'Tab':e.preventDefault();toggleMenu(true);break;case'KeyI':toggleMenu(true,'inv');break;case'KeyM':toggleMenu(true,S.stage>=8?'travel':'quest');break;case'KeyL':toggleMenu(true,'quest');break}});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='KeyB')XT.setBlock(false)});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;XT.setBlock(false)});
cv.addEventListener('contextmenu',e=>e.preventDefault());
let drag=null;
cv.addEventListener('pointerdown',e=>{initAudio();if(mode!=='play'||menuOpen)return;if(REMOTE)setRemote(false);if(dlg.on){return}
  if(e.pointerType==='mouse'){if(e.button===0)startAttack();else{drag={id:e.pointerId,x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId)}}
  else{const left=steer==='swipe'?true:(e.clientX<innerWidth*.5&&e.clientY>innerHeight*.22);
    if(left&&joy.id<0){floatStart(e);try{cv.setPointerCapture(e.pointerId)}catch(_){}}
    else if(!drag){drag={id:e.pointerId,x:e.clientX,y:e.clientY,t0:performance.now(),x0:e.clientX,y0:e.clientY,moved:0};try{cv.setPointerCapture(e.pointerId)}catch(_){}}}});
cv.addEventListener('pointermove',e=>{if(fs.id===e.pointerId){fs.moved+=Math.abs(e.clientX-fs.x0)+Math.abs(e.clientY-fs.y0);joyMove(e);return}if(!drag||drag.id!==e.pointerId)return;drag.moved+=Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y);camIn=time;if(X.lock){lkFl+=e.clientX-drag.x;if(Math.abs(lkFl)>70){lockSide(Math.sign(lkFl));lkFl=0}}else camYaw-=(e.clientX-drag.x)*.0058;camPitch=clamp(camPitch+(e.clientY-drag.y)*.0045,.08,1.1);drag.x=e.clientX;drag.y=e.clientY});
const endDrag=e=>{if(fs.id===e.pointerId){const tap=e.type==='pointerup'&&fs.moved<12&&performance.now()-fs.t0<260;floatEnd();if(tap)tapGo(e.clientX,e.clientY);return}if(drag&&drag.id===e.pointerId){const tap=e.type==='pointerup'&&drag.moved<12&&performance.now()-drag.t0<260;drag=null;if(tap)tapGo(e.clientX,e.clientY)}};cv.addEventListener('pointerup',endDrag);cv.addEventListener('pointercancel',endDrag);cv.addEventListener('lostpointercapture',e=>{if(fs.id===e.pointerId)floatEnd()});
/* Touch-Steuerung: schwebender Stick (linke Hälfte; im Wisch-Modus überall), kurz tippen = dorthin gehen, zweiter Finger = Kamera */
let steer='stick';try{if(localStorage.getItem('zotik.steer')==='swipe')steer='swipe'}catch(e){}const fs={id:-1,t0:0,x0:0,y0:0,moved:0};let goTo=null;
function floatStart(e){joyEl.style.transform='';const r=joyEl.getBoundingClientRect(),w=r.width,cx=Math.min(Math.max(e.clientX,w/2+6),innerWidth-w/2-6),cy=Math.min(Math.max(e.clientY,w/2+6),innerHeight-w/2-6);joyEl.style.transform=`translate(${cx-(r.left+w/2)}px,${cy-(r.top+w/2)}px)`;joyEl.classList.add('on');joy.id=e.pointerId;fs.id=e.pointerId;fs.t0=performance.now();fs.x0=e.clientX;fs.y0=e.clientY;fs.moved=0;goTo=null;joyMove(e)}
function floatEnd(){fs.id=-1;joy.id=-1;joy.x=joy.y=0;knob.style.transform='';joyEl.style.transform='';joyEl.classList.remove('on')}
const tapMark=document.createElement('div');tapMark.id='tapMark';document.body.appendChild(tapMark);
function tapGo(cx,cy){if(mode!=='play'||menuOpen||dlg.on||pl.dead||naut.on)return;const v=new T.Vector3(cx/innerWidth*2-1,-(cy/innerHeight)*2+1,.5).unproject(camera).sub(camera.position).normalize();if(v.y>=-.02)return;const k=(pl.y-camera.position.y)/v.y,x=camera.position.x+v.x*k,z=camera.position.z+v.z*k;if(Math.hypot(x-pl.x,z-pl.z)>70)return;goTo={x,z,t:performance.now()};tapMark.style.left=cx+'px';tapMark.style.top=cy+'px';tapMark.classList.add('on');setTimeout(()=>tapMark.classList.remove('on'),900)}
{const b=$('steerBtn'),up=()=>{b.textContent=steer==='swipe'?'👆':'🕹️';b.title=steer==='swipe'?'Wischen: Finger irgendwo auflegen und ziehen':'Stick links'};up();b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();steer=steer==='swipe'?'stick':'swipe';try{localStorage.setItem('zotik.steer',steer)}catch(e){}up();toast(steer==='swipe'?'👆 Wischen: Finger irgendwo auflegen und ziehen = laufen · kurz tippen = dorthin gehen · zweiter Finger = Kamera':'🕹️ Stick: links ziehen = laufen · rechts wischen = Kamera · tippen = dorthin gehen')})}
cv.addEventListener('wheel',e=>{camIn=time;camDist=clamp(camDist+e.deltaY*.004,4.5,13)},{passive:true});
/* Joystick */
const joyEl=$('joy'),knob=joyEl.firstElementChild;
function joyMove(e){const r=joyEl.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=(e.clientX-cx)/(r.width/2),dy=(e.clientY-cy)/(r.height/2);const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}joy.x=dx;joy.y=dy;const tr=(r.width-knob.offsetWidth)/2;knob.style.transform=`translate(${dx*tr}px,${dy*tr}px)`}
joyEl.addEventListener('pointerdown',e=>{initAudio();joy.id=e.pointerId;joyEl.setPointerCapture(e.pointerId);joyMove(e)});
joyEl.addEventListener('pointermove',e=>{if(e.pointerId===joy.id)joyMove(e)});
const joyEnd=e=>{if(e.pointerId===joy.id){joy.id=-1;joy.x=joy.y=0;knob.style.transform=''}};joyEl.addEventListener('pointerup',joyEnd);joyEl.addEventListener('pointercancel',joyEnd);
function btn(id,fn){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();initAudio();if(mode==='play'&&!menuOpen&&!dlg.on)fn()})}
/* Handy: Halten öffnet eine Auswahl (Fähigkeit bzw. Fahrzeug), Antippen löst aus */
function holdBtn(id,tap,hold,rel){const b=$(id);let tm=0,held=false;
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();initAudio();if(mode!=='play'||menuOpen||dlg.on)return;held=false;closePop();tm=setTimeout(()=>{held=true;hold()},380);if(rel)rel(true)});
  const up=e=>{clearTimeout(tm);if(rel)rel(false);if(e.type==='pointerup'&&!held&&mode==='play'&&!menuOpen&&!dlg.on)tap()};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',()=>{clearTimeout(tm)})}
let popEl=null,popT=0;
function closePop(){if(popEl){popEl.remove();popEl=null}clearTimeout(popT)}
function openPop(anchor,items){closePop();const r=anchor.getBoundingClientRect(),d=document.createElement('div');d.className='pop pi';
  for(const it of items){const b=document.createElement('button');b.innerHTML=`<i>${it.em}</i>${it.t}`;b.disabled=!!it.off;b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation()});b.addEventListener('pointerup',e=>{e.stopPropagation();closePop();it.fn()});d.appendChild(b)}
  $('hud').appendChild(d);const w=d.offsetWidth,h=d.offsetHeight;d.style.left=Math.max(6,Math.min(innerWidth-w-6,r.right-w))+'px';d.style.top=Math.max(6,r.top-h-8)+'px';popEl=d;popT=setTimeout(closePop,5000)}
document.addEventListener('pointerdown',e=>{if(popEl&&!popEl.contains(e.target))closePop()},true);
const SKS=[{em:'🌀',n:'Funkenwirbel',s:'Wirbel',f:()=>skill1(),cd:'s1',cdt:2.6,mp:18},{em:'✨',n:'Lichtstoß',s:'Lichtstoß',f:()=>skill2(),cd:'s2',cdt:2.8,mp:22},{em:'🧪',n:'Heiltrank',s:'Trank',f:()=>skill3(),cd:'s3',cdt:1.5,mp:0}];
const selSk=()=>Math.min(SKS.length-1,Math.max(0,S.fl.sk|0));
function skillPop(){openPop($('bSkill'),SKS.map((k,i)=>({em:k.em,t:k.n+(k.mp?` · ${formMp(k.mp)} MP`:` · ${k.cnt?k.cnt():S.potions}`),fn:()=>{S.fl.sk=i;k.f()}})))}
function nautTo(k){if(!S.fl.naut||!NF[k]||!NF[k].ok())return;if(naut.f===1||naut.f===2)landSafe();if(!naut.on)mount();nForm(k,true)}
function vehiclePop(){if(!S.fl.naut)return;const it=NF.map((f,i)=>({em:f.em,t:f.n,off:!f.ok(),fn:()=>nautTo(i)}));if(naut.on)it.push({em:'🚪',t:'Aussteigen',fn:()=>toggleNaut()});openPop($('bUse'),it)}
holdBtn('bSkill',()=>SKS[selSk()].f(),skillPop);
holdBtn('bUse',()=>{if(X.rx)doReaction();else if(nearI)interact();else if(S.fl.naut)toggleNaut()},vehiclePop);
$('quest').addEventListener('pointerdown',()=>{if(TOUCH)$('quest').classList.toggle('open')});   /* Handy: Auftragsfeld ist zweizeilig, Antippen zeigt alles */
{const j=$('bJump');j.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();initAudio();if(mode!=='play'||menuOpen||dlg.on)return;closePop();keys.Space=true;jump()});const up=()=>{keys.Space=false};j.addEventListener('pointerup',up);j.addEventListener('pointercancel',up)}
{const b=$('bDodge');let bt=0;const end=()=>{keys.ShiftLeft=false;clearTimeout(bt);XT.setBlock(false)};b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();initAudio();if(mode!=='play'||menuOpen||dlg.on)return;closePop();if(naut.on)keys.ShiftLeft=true;else{dodge();clearTimeout(bt);bt=setTimeout(()=>XT.setBlock(true),420)}});b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end)}
btn('bAtk',()=>actPrimary());{const b=$('bAtk'),off=()=>{X.upHold=false};b.addEventListener('pointerdown',()=>{X.upHold=true});for(const ev of ['pointerup','pointercancel','pointerleave'])b.addEventListener(ev,off)}btn('sk1',()=>skill1());btn('sk2',()=>skill2());btn('sk3',()=>skill3());
/* Beschriftung der Aktionstaste und der Fähigkeit */
let luI='',luL='',lsI='';
function useShort(o){const t=(o.pr||'Sprechen');return /Truhe/.test(t)?'Öffnen':/Rätsel/.test(t)?'Rätsel':/Weltentor|Bunte Insel/.test(t)?'Reisen':/Siegel/.test(t)?'Siegel':/Prüfung/.test(t)?'Antreten':/Kristallslots|Casino/.test(t)?'Spielen':t.split(' ')[0].slice(0,9)}
let nwT=0,nwV=false;
/* Einsteigen-Knopf nur, wo die Nautilux etwas kann: am Wasser (12 m) oder mit Flugform */
function nearWater(){if(NF[3]&&NF[3].ok())return true;const t=performance.now();if(t-nwT<400)return nwV;nwT=t;nwV=false;try{for(const [dx,dz] of [[0,0],[8,0],[-8,0],[0,8],[0,-8],[12,12],[-12,12],[12,-12],[-12,-12]])if(NZ().lakeAt(pl.x+dx,pl.z+dz)||owLake(pl.x+dx,pl.z+dz)){nwV=true;break}}catch(e){nwV=true}return nwV}
function updTouchBtns(){if(!TOUCH)return;let i='✋',l='Aktion',idle=false;
  if(X.rx&&!dlg.on&&!pl.dead){i='▲';l=X.rx.n}else if(nearI&&!dlg.on&&!pl.dead){i=/Truhe/.test(nearI.pr||'')?'📦':/Schiff|Steg|Boot|Nautilux/.test(nearI.pr||'')?'🚤':'💬';l=useShort(nearI)}
  else if(S.fl.naut&&(naut.on||nearWater())){if(naut.on){i=NF[naut.f].em;l='Aussteigen'}else{i='🚤';l='Einsteigen'}}else idle=true;
  if(i!==luI){luI=i;$('bUseI').textContent=i}if(l!==luL){luL=l;$('bUseL').textContent=l;$('bUse').classList.toggle('idle',idle)}
  const k=SKS[selSk()],t=k.em+'|'+(k.cd?S.potions:'');if(t!==lsI){lsI=t;$('bSkI').textContent=k.em;$('bSkL').textContent=k.s;const n=$('bSkN');n.hidden=selSk()!==2;n.textContent=S.potions}
  {const it=X.deck.nav?deckItems()[X.deck.sel]:null,al=naut.on&&(nAir()||nSub())?'Steigen':X.deck.sub?(it?it.t.replace(/^\S+\s/,'').slice(0,12):'OK'):(it?it.t:'Angriff'),ab=$('bAtk').querySelector('.bl');if(ab&&ab.textContent!==al)ab.textContent=al}   // Aktionstaste zeigt den markierten Befehl (wie bei Kingdom Hearts)
  const dl=naut.on?(nAir()||nSub()?'Sinken':'Turbo'):'Ausweichen';if($('bDodge').lastChild.textContent!==dl)$('bDodge').lastChild.textContent=dl;
  const c=SKS[selSk()],v=pl.cd[c.cd]>0?Math.round(pl.cd[c.cd]/c.cdt*50)/50:0;if(v!==lsCd){lsCd=v;$('bSkill').querySelector('.cd').style.transform=`scaleY(${v})`}const op=(c.mp&&S.mp<c.mp)?.55:1;if(op!==lsOp){lsOp=op;$('bSkill').style.opacity=op}}
let lsCd=-1,lsOp=-1;
$('menuBtn').addEventListener('pointerdown',e=>{e.stopPropagation();initAudio();if(mode==='play'&&!dlg.on)toggleMenu(true)});

/* ================= Kampf des Spielers ================= */
function nearestEnemy(range,cone){let b=null,bd=range;for(const e of E){if(e.dead||eHid(e)||(e.boss&&!e.awake&&false))continue;const d=Math.hypot(e.x-pl.x,e.z-pl.z)-e.rad;if(d<bd&&(!cone||Math.cos(ang(pl.face,Math.atan2(e.x-pl.x,e.z-pl.z)))>cone)){bd=d;b=e}}return b}
function inputVec(){if(menuOpen)return[0,0];let x=(keys.KeyD?1:0)-(keys.KeyA?1:0),y=(keys.KeyW?1:0)-(keys.KeyS?1:0);if(REMOTE&&!X.deck.nav){y+=(keys.ArrowUp?1:0)-(keys.ArrowDown?1:0);if(mode==='flight')x+=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0)}if(!x&&!y){x=joy.x;y=-joy.y}if(x||y||joy.id>=0)goTo=null;else if(goTo){const dx=goTo.x-pl.x,dz=goTo.z-pl.z,d=Math.hypot(dx,dz);if(d<.9||performance.now()-goTo.t>9000)goTo=null;else{const s=Math.sin(camYaw),c=Math.cos(camYaw),wx=dx/d,wz=dz/d;x=c*wx-s*wz;y=-s*wx-c*wz}}const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}if(l<.12)return[0,0];return[x,y]}
function worldDir(ix,iy){const s=Math.sin(camYaw),c=Math.cos(camYaw);return[-s*iy+c*ix,-c*iy-s*ix]}
/* Gegner in der Luft vor Zotik (für die Luftkombo): solange einer da ist und noch Hiebe frei sind, schlägt Zotik weiter statt herabzustürzen */
function airTgt(){if((pl.ah||0)>=4)return null;for(const e of E)if(!e.dead&&e.ay>0&&Math.hypot(e.x-pl.x,e.z-pl.z)<4.8+e.rad)return e;return null}
function startAttack(){if(pl.dead||dlg.on||pl.dash>0||pl.flow||(naut.on&&!seaFightOn()))return;if(pl.air&&artOn('slam')&&!pl.slam&&pl.y>hgt(pl.x,pl.z)+.9&&!airTgt()){pl.slam=true;pl.vy=-24;pl.atk=-1;sfx('slash');return}if(pl.atk>=0){pl.buf=.32;return}
  pl.combo=pl.comboT>0?(pl.combo+1)%(artOn('blade')?4:3):0;if(pl.combo===0&&!pl.air)pl.vg=((pl.vg||0)+1)%2;pl.vr=pl.air&&!naut.on&&!SWIM()?2:(pl.vg||0);pl.atk=0;pl.atkT=0;pl.hit=false;pl.sheath=1.6;if(pl.air&&!naut.on&&!SWIM()&&(pl.ah||0)<4){pl.ah=(pl.ah||0)+1;pl.vy=Math.min(Math.max(pl.vy,1.2),2.4);pl.hovT=.34}   /* Luftkombo: jeder Hieb in der Luft hält Zotik kurz in der Schwebe (höchstens 4 je Sprung) */
  const LR=leadRanged(),[ix,iy]=inputVec(),t=LR?lockTgt(LR.rng+3)||nearestEnemy(LR.rng+1,.1):lockTgt(7)||nearestEnemy(4.6,.1);if(t){pl.face=Math.atan2(t.x-pl.x,t.z-pl.z);const dx=t.x-pl.x,dz=t.z-pl.z,dd=Math.hypot(dx,dz)||1,st=LR?0:Math.min(Math.max(dd-t.rad-1.3,0),X.lock===t?4.4:3);if(st>.1){pl.kx+=dx/dd*st*9;pl.kz+=dz/dd*st*9}}else if(ix||iy){const w=worldDir(ix,iy);pl.face=Math.atan2(w[0],w[1])}
  if(pl.vr===1&&pl.combo===2){pl.kx+=Math.sin(pl.face)*14;pl.kz+=Math.cos(pl.face)*14}   /* Stoß: Ausfallschritt nach vorn */
  sfx(pl.combo>=2?'heavy':'slash')}
const ATD=[.34,.34,.5,.62];
const SLT=[[0,0,0,0],[-1,1.5708,0,0],[.65,-.65,1.5708,0]];   /* Neigung des Schwungbogens je Hiebvariante (Boden B: Aufwärts, Überkopf, Stoß; Luft: schräg, schräg, Sturz) */
function doHit(){let any=false;const mult=[1,1,1.55,2.2][pl.combo]*(1+Math.min(.2,CB.n*.01)),ax=Math.sin(pl.face),az=Math.cos(pl.face);const LR=leadRanged();if(LR){const crit=Math.random()<.14+gsum('crit'),el=CEL[S.lead],dmg=atkV()*mult*.85*cwMul(S.lead)*(crit?1.8:1),c=el?elCol(el):LR.col;proj(pl.x+ax*.6,pl.y+1.2,pl.z+az*.6,ax*24,az*24,dmg,false,c,1.1,el);if(pl.combo>=2)for(const o of [-.25,.25])proj(pl.x+ax*.6,pl.y+1.2,pl.z+az*.6,Math.sin(pl.face+o)*22,Math.cos(pl.face+o)*22,dmg*.6,false,c,1,el);S.mp=Math.min(maxMp(),S.mp+2);return}
  if(WPX().W)WPX().smash(pl.x,pl.z,ax,az);brkSmash(pl.x,pl.z,ax,az);if(PHY&&PHY.count())PHY.blast(pl.x+ax*1.3,pl.y+.6,pl.z+az*1.3,2.4,5);   /* Schläge fegen liegende Trümmer weg */
  for(const e of E){if(e.dead)continue;const dx=e.x-pl.x,dz=e.z-pl.z,d=Math.hypot(dx,dz);if(d>(pl.combo===3?4.6:2.9)+e.rad)continue;if(pl.combo!==3&&d>.8&&(dx*ax+dz*az)/d<.35)continue;if((e.ay||0)>pl.y-(e.y||0)+2.6)continue;   /* zu hoch in der Luft: nur im Sprung erreichbar */
    const crit=Math.random()<.14+gsum('crit')+.02*skR('prec');const dmg=atkV()*mult*(.9+Math.random()*.2)*(crit?1.8:1);hurtE(e,dmg,dx/d,dz/d,crit);extOnHit(e,dmg);any=true;if(pl.combo>=2&&!pl.air&&!(e.ay>0))launchE(e,8.5)}
  const tl=SLT[pl.vr||0][pl.combo]||0;slashG.position.set(pl.x,pl.y+(tl?1.15:.9),pl.z);slashG.rotation.order='YXZ';slashG.rotation.set(0,pl.face,tl);slashM.scale.setScalar(1);slashM.material.opacity=.7;slashM.rotation.z=pl.combo===1&&!pl.vr?3.1416:0;pl.slashT=.18;
  if(any){S.mp=Math.min(maxMp(),S.mp+3);pl.vx+=ax*2;pl.vz+=az*2}}
/* ---------------- Riss-Künste: jede abgeschlossene Welt schenkt Zotik eine neue Fähigkeit ----------------
   Zauber stehen im Kommandomenü unter Magie (und im Fähigkeiten-Knopf auf dem Handy), passive Künste wirken von selbst. */
const ARTS=[
 {id:'thorn',ch:2,em:'🌿',n:'Dornenranke',mp:20,cd:4,d:'Zauber (Natur): Ranken treffen alle Gegner ringsum und halten sie 2,5 Sekunden fest.'},
 {id:'slam',ch:3,em:'💥',n:'Sturzschlag',d:'Angriff in der Luft: Zotik stürzt herab und trifft alle Gegner am Aufschlagpunkt.'},
 {id:'gust',ch:4,em:'🌪️',n:'Wirbelwind',mp:24,cd:5,d:'Zauber (Sturm): zieht Gegner im weiten Umkreis vor Zotik zusammen und trifft sie.'},
 {id:'frost',ch:5,em:'❄️',n:'Frostnadeln',mp:22,cd:3.5,d:'Zauber (Eis): fünf Nadeln im Fächer; Getroffene sind 4 Sekunden lang verlangsamt.'},
 {id:'glide',ch:6,em:'🪶',n:'Gleiten',d:'Sprungtaste in der Luft halten: Zotik segelt langsam abwärts und kommt viel weiter.'},
 {id:'hijump',ch:3,em:'🦘',n:'Hochsprung',d:'Bewegung: Zotik springt deutlich höher – hohe Kanten, Dächer und Plattformen sind erreichbar.'},
 {id:'airdash',ch:5,em:'💨',n:'Luftsprint',d:'Bewegung: Ausweichen in der Luft – Zotik schießt einmal pro Sprung waagerecht nach vorn.'},
 {id:'flow',ch:4,em:'🌀',n:'Rissfluss',d:'Bewegung: Zotik läuft an Wänden entlang (in der Luft gegen eine Wand springen, Sprungtaste halten), gleitet auf Rissschienen und schwingt an Rissstangen. Erneut springen schleudert ihn weg. Schienen und Stangen stehen in jeder Welt.'},
 {id:'wall',ch:7,em:'🧗',n:'Wandsprung',d:'Bewegung: In der Luft an einer Wand springen – Zotik stößt sich ab und kommt Stück für Stück höher.'},
 {id:'bolt',ch:7,em:'⚡',n:'Kettenblitz',mp:28,cd:4,d:'Zauber (Sturm): springt vom nächsten Gegner auf bis zu drei weitere über.'},
 {id:'shade',ch:8,em:'🌑',n:'Schattenschritt',d:'Ausweichen führt durch Gegner hindurch und trifft jeden, den Zotik dabei streift.'},
 {id:'star',ch:9,em:'🌠',n:'Sternenfall',mp:45,cd:10,d:'Zauber (Licht): Sterne schlagen auf alle Gegner im Umkreis ein.'},
 {id:'blade',ch:10,em:'🗡️',n:'Weltenklinge',d:'Die Klingenkombo bekommt einen vierten, weiten Hieb mit gut doppeltem Schaden.'}];
const artOn=id=>{const a=ARTS.find(x=>x.id===id);return !!a&&!inCave()&&chDone(a.ch)};
function artCast(id){const a=ARTS.find(x=>x.id===id);if(!a||pl.dead||dlg.on||naut.on)return false;if(!artOn(id)){toast('🔒 '+a.n+': noch nicht gelernt (Kapitel '+a.ch+')');return false}if(pl.cd[id]>0)return false;const c=formMp(a.mp);if(S.mp<c){toast('Zu wenig Mana');return false}S.mp-=c;pl.cd[id]=a.cd;pl.sheath=1.2;wrEcho();{const c={thorn:0x6aff8a,gust:0xbfe8ff,frost:0x9ae8ff,bolt:0xfff27a,star:0xffe27a}[id]||0xc0a0ff;MFX.circle(pl.x,pl.y,pl.z,c,3.2,1);MFX.flare(pl.x,pl.y+1.4,pl.z,c,2.6,.35)}return true}
function artThorn(){if(!artCast('thorn'))return;sfx('skill1');MFX.thorns(pl.x,pl.y,pl.z,3);MFX.thorns(pl.x,pl.y,pl.z,5.6);fxRing(pl.x,pl.z,0x6aff8a,6.5,.6);emit(pl.x,pl.y+.4,pl.z,0x4adf6a,40,6,.8,.7,1);for(const e of E){if(e.dead)continue;const dx=e.x-pl.x,dz=e.z-pl.z,d=Math.hypot(dx,dz);if(d<6.5+e.rad){e.rootU=time+2.5;hurtE(e,atkV()*1.3*magV()*(.9+Math.random()*.2),0,0,false,'nature');extOnHit(e,0);emit(e.x,e.m.root.position.y+.3,e.z,0x4adf6a,10,2,.8,.6,0)}}}
function artGust(){if(!artCast('gust'))return;sfx('skill2');const cx=pl.x+Math.sin(pl.face)*3,cz=pl.z+Math.cos(pl.face)*3;fxRing(cx,cz,0xbfe8ff,9,.7);MFX.swirl(cx,hgt(cx,cz),cz,0xbfe8ff,3.4,4,.85);MFX.swirl(cx,hgt(cx,cz),cz,0xffffff,2,5,.7);emit(cx,pl.y+1,cz,0xbfe8ff,50,9,.7,.7,0,2);for(const e of E){if(e.dead)continue;const d=Math.hypot(e.x-pl.x,e.z-pl.z);if(d<10+e.rad){if(!e.boss){const a=Math.random()*6.28,r=.8+Math.random()*1.4,nx=cx+Math.sin(a)*r,nz=cz+Math.cos(a)*r;if(!blocked(nx,nz)){e.x=nx;e.z=nz}}hurtE(e,atkV()*1.1*magV()*(.9+Math.random()*.2),0,0,false,'storm');extOnHit(e,0)}}}
function artFrost(){if(!artCast('frost'))return;sfx('skill2');MFX.burstShards(pl.x+Math.sin(pl.face)*1.2,pl.y+1.1,pl.z+Math.cos(pl.face)*1.2,0x6ac8ff,.6);MFX.ring(pl.x+Math.sin(pl.face)*1.2,pl.y+1.1,pl.z+Math.cos(pl.face)*1.2,0x9ae8ff,1.6,.4);for(const o of [-.5,-.25,0,.25,.5]){const a=pl.face+o;proj(pl.x+Math.sin(a)*.8,pl.y+1.1,pl.z+Math.cos(a)*.8,Math.sin(a)*26,Math.cos(a)*26,atkV()*.8*magV(),false,0x9ae8ff,1.1,'ice')}}
function artBolt(){if(!artCast('bolt'))return;let cur={x:pl.x,z:pl.z},dmg=atkV()*1.5*magV(),n=0;const hit=new Set();sfx('thunder');for(let k=0;k<4;k++){let best=null,bd=k?7.5:12;for(const e of E){if(e.dead||hit.has(e))continue;const d=Math.hypot(e.x-cur.x,e.z-cur.z)-e.rad;if(d<bd){bd=d;best=e}}if(!best)break;hit.add(best);{const by=hgt(best.x,best.z)+1;MFX.bolt(cur.x,k?hgt(cur.x,cur.z)+1:pl.y+1.3,cur.z,best.x,by,best.z,0xfff27a,.35);MFX.bolt(cur.x,k?hgt(cur.x,cur.z)+1:pl.y+1.3,cur.z,best.x,by,best.z,0xffffff,.2);emit(best.x,by,best.z,0xfff27a,8,3,.3,.5,0)}fxRing(best.x,best.z,0xfff27a,2,.3);hurtE(best,dmg*(.9+Math.random()*.2),0,0,false,'storm');extOnHit(best,0);cur=best;dmg*=.8;n++}if(!n)toast('Kein Gegner in Reichweite');camShake=Math.max(camShake,.2)}
function artStar(){if(!artCast('star'))return;sfx('light');const T0=E.filter(e=>!e.dead&&Math.hypot(e.x-pl.x,e.z-pl.z)<13+e.rad);fxRing(pl.x,pl.z,0xffe27a,13,.9);T0.forEach((e,i)=>setTimeout(()=>{if(e.dead)return;MFX.starfall(e.x,e.m.root.position.y,e.z,0xffe27a,.35,()=>{if(e.dead)return;emit(e.x,e.m.root.position.y+1,e.z,0xffe27a,16,4,.5,.6,0);fxRing(e.x,e.z,0xffe27a,3,.4);hurtE(e,atkV()*2.2*magV()*(.9+Math.random()*.2),0,0,false,'light');extOnHit(e,0);camShake=Math.max(camShake,.25)})},60+i*120));if(!T0.length)toast('Kein Gegner in Reichweite')}
function artSlamLand(){pl.slam=false;sfx('crit');camShake=Math.max(camShake,.45);fxRing(pl.x,pl.z,0xffb060,4.4,.5);emit(pl.x,pl.y+.3,pl.z,0xffc080,36,8,.6,.7,2);for(const e of E){if(e.dead)continue;const dx=e.x-pl.x,dz=e.z-pl.z,d=Math.hypot(dx,dz);if(d<4.4+e.rad){if(!e.boss&&e.st!=='wind'){e.st='rec';e.rt=Math.max(e.rt||0,1.1);e.atk=null;e.tel.visible=false}hurtE(e,atkV()*1.9*(.9+Math.random()*.2),dx/(d||1),dz/(d||1),false);extOnHit(e,0)}}}
function artHTML(){let h='<h3>🌌 Riss-Künste</h3><p style="color:var(--dim);font-size:13px">Jede Welt, deren Riss du schließt, schenkt dir eine neue Fähigkeit.</p>';for(const a of ARTS){const on=chDone(a.ch);h+=`<div class="row"><span>${on?a.em:'🔒'} ${a.n}${a.mp?' <small style="color:var(--dim)">· '+a.mp+' Mana</small>':''}<br><small style="color:var(--dim)">${on?a.d:'Schließe Kapitel '+a.ch+' ('+CHP[a.ch].name+') ab.'}</small></span><span>${on?(a.mp?'Zauber':'passiv'):''}</span></div>`}return h}
function artAnnounce(){if(mode!=='play')return;for(const a of ARTS){if(chDone(a.ch)&&!S.fl['art_'+a.id]){S.fl['art_'+a.id]=1;sfx('level');banner('Neue Riss-Kunst',a.em+' '+a.n);say([['Zotik','Der geschlossene Riss hat etwas in mir geweckt: '+a.n+'!'],['Riss-Kunst',a.em+' '+a.n+' – '+a.d+(a.mp?' Du findest sie im Kommandomenü unter Magie.':'')]]);saveGame(true);return}}}
const SWIM=()=>!!(WLD&&WLD.mw&&WLD.mw.under&&!naut.on);   /* Unterwasserwelt: Sprungtaste = Schwimmzug, langsames Sinken */
/* Schwimmen und Tauchen in den Seen der Welten: hineinlaufen, an der Oberfläche schwimmen, Ausweichen = abtauchen, Springen = auftauchen (unten Luft beachten) */
const LAKEW=(x,z)=>{if(naut.on)return null;const L=NZ().lakeAt(x,z);return L&&L.kind==='water'?L:null};
function swimTick(dt){const L=LAKEW(pl.x,pl.z),off=()=>{if(pl.wat){pl.wat=0;pl.dv=0}return null};if(!L)return off();const bot=hgt(pl.x,pl.z),surf=L.wl-1.05;if(bot>surf-.35)return off();
  if(pl.air&&(pl.vy>0||pl.y>surf+.05))return null;
  if(!pl.wat){pl.wat=1;pl.dv=0;pl.wvy=pl.air?Math.min(0,pl.vy)*.4:0;pl.br=12;sfx('dodge');emit(pl.x,surf+1,pl.z,0xd8f8ff,24,4,.8,.4,-6);MFX.ring(pl.x,surf+1.05,pl.z,0xd8f8ff,2.4,.6,0);if(!S.fl.swimTip){S.fl.swimTip=1;toast('🌊 Schwimmen: '+KH('dodge')+' abtauchen · '+KH('jump')+' auftauchen')}}
  pl.wvy+=((pl.dv?.8:0)-pl.wvy*1.8)*dt;let y=pl.y+pl.wvy*dt;pl.vy=0;
  if(y>=surf){y=surf;if(pl.dv){pl.dv=0;emit(pl.x,surf+1,pl.z,0xd8f8ff,12,2.5,.6,.3,-6)}}
  if(y<bot+.3){y=bot+.3;pl.wvy=Math.max(0,pl.wvy)}if(y<surf-.4)pl.dv=1;
  if(pl.dv){pl.br-=dt;if(pl.br<4&&!pl.brT){pl.brT=1;toast('🫧 Die Luft wird knapp – auftauchen!')}if(pl.br<=0){pl.br=1;hurtP(Math.round(maxHp()*.06))}if((pl.bub=(pl.bub||0)+dt)>.22){pl.bub=0;emit(pl.x,y+1.1,pl.z,0xd8f8ff,1,.4,1.2,.22,-3)}}else{pl.br=Math.min(12,(pl.br||12)+dt*3);pl.brT=0}
  if(pl.mv>.1&&!pl.dv&&(pl.rip=(pl.rip||0)+dt)>.4){pl.rip=0;MFX.ring(pl.x,surf+1.08,pl.z,0xd8f8ff,1.3,.7,0)}
  return y}
function swimStroke(){if(pl.swc>0||pl.y>hgt(pl.x,pl.z)+15)return;pl.swc=.24;pl.air=true;pl.vy=Math.max(pl.vy||0,JUMPV*.55);sfx('ui');emit(pl.x,pl.y+.4,pl.z,0xd8f8ff,10,1.6,.9,.3,-3)}
function jump(){if(naut.on||pl.dead||dlg.on||menuOpen||mode!=='play')return;if(pl.flow){_fl.jump();return}if(_fl&&!pl.air&&_fl.grabPole())return;if(pl.wat&&pl.dv){pl.wvy=5.5;sfx('ui');return}if(SWIM()&&pl.air)return swimStroke();const lp=skR('leap');if(pl.air&&artOn('wall')&&wallNear()){const fx=Math.sin(pl.face),fz=Math.cos(pl.face);pl.face=Math.atan2(-fx,-fz);pl.dx=-fx;pl.dz=-fz;pl.dash=.18;pl.vy=JUMPV*.95;pl.dj=false;pl.ad=0;sfx('jump');emit(pl.x+fx*.5,pl.y+.8,pl.z+fz*.5,0xffe8b0,14,3,.4,.4,0);return}if(pl.air&&!(pl.coy>0&&pl.vy<=0&&!pl.dj)){if(lp<3||pl.dj){pl.jb=.16;return}pl.dj=true;pl.vy=JUMPV*.85;sfx('ui');emit(pl.x,pl.y+.1,pl.z,0xb0ffd8,12,3,.4,.5,0);return}pl.dj=false;pl.coy=0;pl.air=true;pl.vy=JUMPV*Math.sqrt(1+.05*lp)*(X.form&&X.form.on>0?1.12:1)*(artOn('hijump')?1.25:1);pl.jfw=REMOTE?.75:0;sfx('jump');emit(pl.x,pl.y+.1,pl.z,0xcfe0ff,10,3,.4,.5,0)}
/* Wand direkt vor oder neben Zotik (für den Wandsprung) */
function wallNear(){for(const a of [0,.6,-.6,1.2,-1.2]){const f=pl.face+a,x=pl.x+Math.sin(f)*.9,z=pl.z+Math.cos(f)*.9;if(pBlocked(x,z)||!colFree0(x,z,.15)||hgt(x,z)>pl.y+.8){pl.face=f;return true}}return false}
function dodge(){if(naut.on||pl.dead||dlg.on)return;if(pl.flow){_fl.drop();return}if(pl.wat){pl.wvy=-5.5;pl.dv=1;sfx('dodge');emit(pl.x,pl.y+1,pl.z,0xd8f8ff,8,2,.5,.3,-4);return}if(pl.cd.dg>0||pl.dash>0)return;if(pl.air){if(!artOn('airdash')||pl.ad)return;pl.ad=1;pl.vy=Math.max(pl.vy,1.2)}const [ix,iy]=inputVec();let dx=Math.sin(pl.face),dz=Math.cos(pl.face);if(ix||iy){const w=worldDir(ix,iy);dx=w[0];dz=w[1]}
  pl.dx=dx;pl.dz=dz;pl.dash=.34;pl.iframes=artOn('shade')?.56:.42;pl.shH=artOn('shade')?new Set():null;pl.cd.dg=.8;pl.atk=-1;pl.face=Math.atan2(dx,dz);sfx('dodge');emit(pl.x,pl.y+.3,pl.z,0xcfe8ff,8,2,.4,.5)}
function skill1(){if(naut.on)return;if(S.lead&&CSK[S.lead])return cmpSkill(S.lead);if(pl.dead||dlg.on||pl.cd.s1>0)return;if(S.mp<formMp(18)){toast('Zu wenig Mana');return}S.mp-=formMp(18);pl.cd.s1=2.6;pl.spin=.55;pl.atk=-1;mpSend({t:'sk',k:1,x:r2(pl.x),z:r2(pl.z)});sfx('skill1');wrFire(pl.x,pl.z);wrEcho();fxRing(pl.x,pl.z,0xffa040,5,.5);MFX.swirl(pl.x,pl.y,pl.z,0xffa040,2.3,2.2,.6);MFX.circle(pl.x,pl.y,pl.z,0xff8a30,2.6,.7);emit(pl.x,pl.y+1,pl.z,0xffb050,40,8,.6,.7,0);camShake=.2;
  for(const e of E){if(e.dead)continue;const dx=e.x-pl.x,dz=e.z-pl.z,d=Math.hypot(dx,dz);if(d<4.8+e.rad){hurtE(e,atkV()*1.7*magV()*(.9+Math.random()*.2),dx/(d||1),dz/(d||1),false,'fire');extOnHit(e,0)}}}
function skill2(){if(naut.on)return;if(S.lead&&CSK2[S.lead])return leadSkill2();if(pl.dead||dlg.on||pl.cd.s2>0)return;if(S.mp<formMp(22)){toast('Zu wenig Mana');return}S.mp-=formMp(22);pl.cd.s2=2.8;sfx('skill2');wrEcho();
  const t=lockTgt(30)||nearestEnemy(24,.5);if(t)pl.face=Math.atan2(t.x-pl.x,t.z-pl.z);const vx=Math.sin(pl.face)*28,vz=Math.cos(pl.face)*28;MFX.circle(pl.x,pl.y,pl.z,0x6ac8ff,1.8,.6);MFX.flare(pl.x+Math.sin(pl.face)*.9,pl.y+1.1,pl.z+Math.cos(pl.face)*.9,0x9ad8ff,2.6,.3);proj(pl.x+Math.sin(pl.face)*.8,pl.y+1.1,pl.z+Math.cos(pl.face)*.8,vx,vz,atkV()*2.2,false,0x6ac8ff,1.1,'light');if(X.form.on>0&&X.form.k===1)for(const o of [-.28,.28]){const a=pl.face+o;proj(pl.x+Math.sin(a)*.8,pl.y+1.1,pl.z+Math.cos(a)*.8,Math.sin(a)*28,Math.cos(a)*28,atkV()*1.6*magV(),false,0xffe27a,1.1,'light')}pl.sheath=1.2}
function skill3(){if(pl.dead||dlg.on||pl.cd.s3>0)return;if(S.potions<=0){toast('Keine Heiltränke');return}if(S.hp>=maxHp()){toast('Du bist schon fit');return}S.potions--;pl.cd.s3=1.5;mpSend({t:'sk',k:3,x:r2(pl.x),z:r2(pl.z)});const h=Math.round(maxHp()*.6);S.hp=Math.min(maxHp(),S.hp+h);sfx('heal');dnum(pl.x,pl.y+2.3,pl.z,'+'+h,'h');emit(pl.x,pl.y+.5,pl.z,0x7dffb2,30,3,1,.7,-3,2);MFX.ring(pl.x,pl.y+.3,pl.z,0x7dffb2,1,.7,1.8)}
let nearI=null;
function interact(){if(!nearI||dlg.on||pl.dead)return;const o=nearI;sfx('ui');
  if(o.talk){pl.face=Math.atan2(o.x-pl.x,o.z-pl.z);o.talk()}
  else if(o.reward){if(S.chests[o.id])return;S.chests[o.id]=1;chestOpen(o.m);sfx('chest');if(WLD&&WLD.n>1&&WLD.n<11&&/^\d+[cx]\d$/.test(o.id))setTimeout(()=>toast('🧰 Truhen '+WPX().count(WLD.n)+'/12'),900);FXH.pillar(o.x,hgt(o.x,o.z),o.z,0xffe08a,.8,5,1.3);const r=o.reward;let t=[];if(r.shards){S.shards+=r.shards;t.push('💎 +'+r.shards)}if(r.potions){S.potions+=r.potions;t.push('🧪 +'+r.potions)}extChest(o,r,t);sfx('pick');toast(t.join('  '));emit(o.x,hgt(o.x,o.z)+1,o.z,0xffe08a,30,5,.8,.7,2);saveGame(true)}}

/* ================= Menü ================= */
function toggleMenu(on,tab){menuOpen=on;$('menu').hidden=!on;if(on){mState.shop=false;renderMenu(tab||'start');sfx('ui');MN.zone='tabs';MN.on=document.documentElement.classList.contains('eg-pad')||REMOTE;MN.i=Math.max(0,mnItems().findIndex(b=>b.classList.contains('on')));mnMark()}else{saveGame(true);X.course=0}if(!on)for(const k in keys)keys[k]=false}
const TABS=[['start','🏠','Start'],['quest','📜','Aufgaben'],['travel','🌍','Weltreise'],['chron','📖','Chronik'],['mem','🎞️','Erinnerungen'],['events','🎉','Events'],['equip','🛡️','Ausrüstung'],['party','🧑‍🤝‍🧑','Gruppe'],['inv','🎒','Inventar'],['skills','✨','Fähigkeiten'],['felli','🌿','Felli'],['camp','⛺','Camp'],['home','🏡','Zuhause'],['lens','📷','Linse'],['opts','⚙️','Optionen'],['coop','👥','Koop'],['help','🎮','Steuerung']];
/* Hauptpunkte wie bei Kingdom Hearts: links wenige große Punkte, oben im Inhalt die Untermenüs */
const MAING=[['start','🏠','Start',['start']],['adv','📜','Abenteuer',['quest','travel','chron','mem','events']],['hero','🛡️','Held',['equip','party','inv','skills','felli']],['world','🌍','Welt',['camp','home','lens']],['sys','⚙️','System',['opts','coop','help']]];
const mainOf=t=>MAING.find(g=>g[3].includes(t))||MAING[0];
function subHTML(tab){const g=mainOf(tab),vis=g[3].filter(k=>k!=='travel'||S.stage>=8);if(vis.length<2)return'';return '<div class="stab">'+vis.map(k=>{const q=TABS.find(x=>x[0]===k);return `<button class="${k===tab?'on':''}" data-st="${k}"><em>${q[1]}</em><span>${q[2]}</span></button>`}).join('')+'</div>'}
function optsBack(){const mb=document.querySelector('#mbox .mb'),og=$('optg');if(og&&mb)for(const b of [...og.children]){b.classList.remove('cpb','optb');mb.appendChild(b)}}
function optsHTML(){return '<h3>⚙️ Optionen</h3><p style="color:var(--dim);font-size:13px;margin:2px 0 8px">Grafik, Kampfsystem, Ton, Radio und Sprachausgabe. Das Abenteurer-Radio läuft weiter, auch wenn du das Menü schließt.</p><div id="optg" class="optg"></div>'}
function optsFill(){const mb=document.querySelector('#mbox .mb'),og=$('optg');if(!og||!mb)return;for(const b of [...mb.children])if(!['mResume','saveBtn','mMore'].includes(b.id)){if(b.tagName==='BUTTON')b.classList.add('cpb','optb');og.appendChild(b)}}
function startHTML(){const w=wInfo(curCh),mem=[{n:'Zotik',em:'🦊',css:'#ffd45a',lv:S.lvl,hp:S.hp,mh:maxHp(),mp:S.mp,mm:maxMp(),face:FACE.zotik}];
  for(const id of (S.party||[])){if(!PARTY[id])continue;const a=CMP.find(q=>q.id===id);mem.push({n:PARTY[id].n,em:PARTY[id].em,css:PARTY[id].css,lv:cLv(id),hp:a?a.hp:cmax(id),mh:cmax(id),mp:cMp(id),mm:cMaxMp(id),face:FACE[id]||''})}
  let h=`<div class="st-top"><div class="st-loc"><small>${w.kind}</small><b>${w.em} ${w.name}</b></div><div class="st-info"><span>💎 ${S.shards}</span><span>🧪 ${S.potions}</span><span>⏱ ${fmtPT()}</span></div></div><div class="st-party">`;
  for(const m of mem)h+=`<div class="st-m" style="--c:${m.css}"><i style="${m.face?'background-image:url('+m.face+')':''}">${m.face?'':m.em}</i><b>${m.n} <small>Stufe ${m.lv}</small></b><div class="mc-b hp"><i style="width:${Math.max(0,m.hp/m.mh)*100}%"></i><span>LP ${Math.ceil(m.hp)} / ${m.mh}</span></div>${m.mm?`<div class="mc-b mp"><i style="width:${Math.max(0,m.mp/m.mm)*100}%"></i><span>MP ${Math.floor(m.mp)} / ${m.mm}</span></div>`:''}</div>`;
  h+='</div><div class="st-tiles">';
  for(const [k,ic,n,d] of [['quest','📜','Aufgaben','Ziele und Nebenaufgaben'],['equip','🛡️','Ausrüstung','Auto-Ausrüsten, Sets, Vorlagen'],['party','🧑‍🤝‍🧑','Gruppe','Gefährten und ihre Ausrüstung'],['skills','✨','Fähigkeiten','Punkte, Künste, Kampf'],['inv','🎒','Inventar','Werte und Gegenstände'],[S.stage>=8?'travel':'chron',S.stage>=8?'🌍':'📖',S.stage>=8?'Weltreise':'Chronik',S.stage>=8?'Sternenkarte':'Geschichte'],['camp','⛺','Camp','Lagerfeuer der Reisenden'],['opts','⚙️','Optionen','Grafik, Ton, Radio, Sprache']])h+=`<button class="sttile" data-go="${k}"><em>${ic}</em><b>${n}</b><small>${d}</small></button>`;
  return h+'</div>'}
/* Zotik als drehbare 3D-Figur: das echte Modell kurz in eine eigene Szene stellen, rendern, zurückstellen */
let FG=null;
function figRender(cv,ang){if(!cv||!fox||!fox.root)return;try{gvSyncZ();const W=cv.width,H=cv.height;if(!FG){const sc=new T.Scene(),cam=new T.PerspectiveCamera(26,W/H,.1,60);sc.add(new T.AmbientLight(0xffffff,.8));const d=new T.DirectionalLight(0xfff0d8,1.5);d.position.set(2,3,4);sc.add(d);const r2=new T.DirectionalLight(0x8aa8ff,.8);r2.position.set(-3,1,-2);sc.add(r2);FG={sc,cam,rt:new T.WebGLRenderTarget(W,H),px:new Uint8Array(W*H*4),box:null}}
  const r=fox.root,par=r.parent,pos=r.position.clone(),rot=r.rotation.clone(),vis=r.visible;FG.sc.add(r);r.position.set(0,0,0);r.rotation.set(0,ang,0);r.visible=true;r.updateMatrixWorld(true);
  if(!FG.box){const b=new T.Box3().setFromObject(r),sz=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());FG.box={h:Math.max(1,sz.y),cy:c.y}}
  const dist=FG.box.h*.62/Math.tan(13*Math.PI/180);FG.cam.position.set(0,FG.box.cy+FG.box.h*.05,dist);FG.cam.lookAt(0,FG.box.cy,0);
  const pv=renderer.getRenderTarget(),pc=renderer.getClearColor(new T.Color()).getHex(),pa=renderer.getClearAlpha();renderer.setRenderTarget(FG.rt);renderer.setClearColor(0,0);renderer.clear();renderer.render(FG.sc,FG.cam);renderer.readRenderTargetPixels(FG.rt,0,0,W,H,FG.px);renderer.setRenderTarget(pv);renderer.setClearColor(pc,pa);
  FG.sc.remove(r);(par||scene).add(r);r.position.copy(pos);r.rotation.copy(rot);r.visible=vis;
  const x=cv.getContext('2d'),im=x.createImageData(W,H);for(let y=0;y<H;y++)im.data.set(FG.px.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);x.putImageData(im,0,0)}catch(e){}}
let figT=0;
function figBind(c){const cv=c.querySelector('#eqfig');if(!cv)return;clearInterval(figT);let last=-9;mState.ang=mState.ang==null?.5:mState.ang;let drag=null;const draw=()=>{if(mState.ang!==last){last=mState.ang;figRender(cv,mState.ang)}};draw();
  figT=setInterval(()=>{if(!document.body.contains(cv)||!menuOpen){clearInterval(figT);return}if(!drag&&!mState.still){mState.ang+=.035}draw()},90);
  cv.onpointerdown=e=>{drag=e.clientX;mState.still=1;try{cv.setPointerCapture(e.pointerId)}catch(_){}};cv.onpointermove=e=>{if(drag==null)return;mState.ang+=(e.clientX-drag)*.012;drag=e.clientX;draw()};cv.onpointerup=cv.onpointercancel=()=>{drag=null};
  c.querySelectorAll('[data-rot]').forEach(b=>b.onclick=()=>{mState.still=1;mState.ang+=.6*+b.dataset.rot;sfx('ui');draw()})}
/* Menü wie an der Konsole (Controller, Tastatur, Fernbedienung): links die Reiter, rechts der Inhalt.
   ↑↓ Reiter wählen (Inhalt wechselt sofort) · → bzw. A in den Inhalt · im Inhalt Steuerkreuz wählt, A bestätigt/rüstet aus,
   ← am linken Rand oder B zurück zu den Reitern · B auf den Reitern schließt · LB/RB (Q/E) Reiter vor/zurück. Maus und Touch bleiben, wie sie sind. */
const MN={zone:'tabs',i:0,on:false};
function mnVis(el){if(!el||el.disabled||el.hidden)return false;const r=el.getBoundingClientRect();if(r.width<4||r.height<4)return false;const cs=getComputedStyle(el);return cs.visibility!=='hidden'&&cs.display!=='none'}
function mnItems(){if(MN.zone==='tabs')return[...$('tabs').querySelectorAll('button')].filter(mnVis);
  return[...$('mcont').querySelectorAll('button,select,input,textarea,a[href],[data-nav]'),...document.querySelectorAll('#mbox .mb button')].filter(mnVis)}
function mnMark(){document.querySelectorAll('#menu .pfoc').forEach(x=>x.classList.remove('pfoc'));if(!menuOpen||!MN.on)return;let l=mnItems();
  if(MN.zone==='content'&&!l.length){MN.zone='tabs';l=mnItems()}if(MN.zone==='tabs'&&!l.length){MN.zone='content';MN.i=0;l=mnItems()}if(!l.length)return;MN.i=clamp(MN.i,0,l.length-1);const el=l[MN.i];el.classList.add('pfoc');try{el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'})}catch(e){}try{el.focus({preventScroll:true})}catch(e){}}
function mnTabs(){return TABS.filter(q=>q[0]!=='travel'||S.stage>=8)}
function mnTab(d){if(mState.shop)return;const l=mnTabs(),k=l.findIndex(q=>q[0]===mState.tab),n=l[(k+d+l.length)%l.length];sfx('ui');renderMenu(n[0]);if(MN.zone==='tabs')MN.i=mnItems().findIndex(b=>b.classList.contains('on'));else MN.i=0;mnMark()}
function mnMove(dx,dy){const l=mnItems();if(!l.length)return;const cur=l[MN.i]||l[0];
  if(MN.zone==='tabs'){if(dx>0){mnEnter();return}if(dy){const t=$('tabs').querySelectorAll('button').length?l:[];MN.i=clamp(MN.i+dy,0,t.length-1);const b=t[MN.i];if(b&&!b.classList.contains('on'))b.click();MN.i=mnItems().findIndex(x=>x.classList.contains('on'));if(MN.i<0)MN.i=0;mnMark()}return}
  // Inhalt: nächstes Element in Blickrichtung (Raster, Zeilen mit mehreren Knöpfen); nichts links davon → zurück zu den Reitern
  const c=cur.getBoundingClientRect(),cx=c.left+c.width/2,cy=c.top+c.height/2;let best=-1,bs=1e9;
  l.forEach((el,i)=>{if(el===cur)return;const r=el.getBoundingClientRect(),x=r.left+r.width/2-cx,y=r.top+r.height/2-cy,along=dx?x*dx:y*dy;if(along<=4)return;
    if(dx&&(r.bottom<=c.top+2||r.top>=c.bottom-2))return;const sc=along+(dx?Math.abs(y):Math.abs(x))*2.2;if(sc<bs){bs=sc;best=i}});
  if(best<0&&dy)best=clamp(MN.i+dy,0,l.length-1);
  if(best<0||best===MN.i){if(dx<0&&!mState.shop&&$('tabs').querySelector('button')){MN.zone='tabs';MN.i=mnItems().findIndex(b=>b.classList.contains('on'));sfx('ui')}mnMark();return}
  MN.i=best;sfx('ui');mnMark()}
function mnEnter(){const save=MN.i;MN.zone='content';MN.i=0;{const l=mnItems(),k=l.findIndex(b=>b.classList.contains('eqslot')&&b.classList.contains('on'));if(k>0)MN.i=k}if(!mnItems().length){MN.zone='tabs';MN.i=save}else sfx('ui');mnMark()}
function mnOk(){const el=mnItems()[MN.i];if(!el)return;if(MN.zone==='tabs'){mnEnter();return}
  if(el.tagName==='SELECT'){el.selectedIndex=(el.selectedIndex+1)%el.options.length;el.dispatchEvent(new Event('change',{bubbles:true}));return}
  if(el.tagName==='INPUT'&&/^(text|search|number)$/.test(el.type||'text')){el.focus();return}
  const z=MN.zone,i=MN.i;el.click();setTimeout(()=>{if(!menuOpen)return;MN.zone=z;MN.i=i;mnMark()},40)}
function mnBack(){if(MN.zone==='content'&&!mState.shop&&$('tabs').querySelector('button')){MN.zone='tabs';MN.i=mnItems().findIndex(b=>b.classList.contains('on'));sfx('ui');mnMark();return}toggleMenu(false)}
function menuKey(e){const k=e.code;if(MNP.on&&!e.isTrusted&&e.keyCode){e.preventDefault();return true}if(document.activeElement&&/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)&&!/^(Escape|Enter|NumpadEnter|ArrowUp|ArrowDown)$/.test(k))return false;
  const mv={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[k];
  if(mv){e.preventDefault();if(!MN.on){MN.on=true;mnMark();return true}mnMove(mv[0],mv[1]);return true}
  if(k==='Enter'||k==='NumpadEnter'||k==='KeyJ'){e.preventDefault();if(e.repeat)return true;if(!MN.on){MN.on=true;mnMark();return true}mnOk();return true}
  if(k==='Space'||k==='Backspace'||k==='Escape'||isBack(e)){e.preventDefault();if(e.repeat)return true;if(!MN.on&&k!=='Escape'){MN.on=true;mnMark();return true}mnBack();return true}
  if(k==='KeyQ'||k==='KeyB'||k==='PageUp'){e.preventDefault();MN.on=true;mnTab(-1);return true}
  if(k==='KeyE'||k==='Digit2'||k==='PageDown'){e.preventDefault();MN.on=true;mnTab(1);return true}
  return false}
addEventListener('pointerdown',e=>{if(menuOpen&&e.isTrusted&&MN.on){MN.on=false;mnMark()}},true);
/* Controller im Menü direkt abfragen: Steuerkreuz und linker Stick in alle vier Richtungen, ruhige Wiederholung beim Halten,
   A bestätigt, B zurück, LB/RB Reiter, Start schließt, rechter Stick scrollt weich. Die von gamepad.js nachgeahmten Tasten werden im Menü dann verschluckt,
   sonst wären ← → im Menü „Zurück“ und „Bestätigen“ und die Auswahl springt. */
const MNP={on:false,prev:null,dir:-1,t:0,esc:0};addEventListener('keydown',e=>{if(!e.isTrusted&&e.code==='Escape'&&performance.now()<MNP.esc){e.preventDefault();e.stopImmediatePropagation()}},true);   /* Start schließt das Menü: das gleichzeitig nachgeahmte Esc öffnet es nicht gleich wieder */
function mnPad(now){if(!menuOpen||!navigator.getGamepads||!document.documentElement.classList.contains('eg-pad')){MNP.on=false;MNP.prev=null;return}
  let gs;try{gs=[...navigator.getGamepads()].filter(Boolean)}catch(e){return}if(!gs.length){MNP.on=false;return}
  const b=[],d=[0,0,0,0];let ry=0;for(const g of gs){for(let i=0;i<16;i++){const x=g.buttons[i];if(x&&(x.pressed||x.value>.5))b[i]=1}const ax=g.axes[0]||0,ay=g.axes[1]||0;if(ay<-.5)d[0]=1;if(ay>.5)d[1]=1;if(ax<-.5)d[2]=1;if(ax>.5)d[3]=1;if(Math.abs(g.axes[3]||0)>Math.abs(ry))ry=g.axes[3]||0}
  for(let i=0;i<4;i++)if(b[12+i])d[i]=1;
  const p=MNP.prev;MNP.prev={b,d};MNP.on=true;if(!p)return;   /* erstes Bild nach dem Öffnen: nur merken (Start ist noch gedrückt) */
  const hit=i=>b[i]&&!p.b[i];
  const cur=d.indexOf(1),MV=[[0,-1],[0,1],[-1,0],[1,0]];
  if(cur<0)MNP.dir=-1;else if(cur!==MNP.dir){MNP.dir=cur;MNP.t=now+340;if(!MN.on){MN.on=true;mnMark()}else mnMove(...MV[cur])}
  else if(now>=MNP.t){MNP.t=now+120;mnMove(...MV[cur])}
  if(hit(0)){if(!MN.on){MN.on=true;mnMark()}else mnOk()}
  else if(hit(1)){if(!MN.on){MN.on=true;mnMark()}else mnBack()}
  else if(hit(4)){MN.on=true;mnTab(-1)}else if(hit(5)){MN.on=true;mnTab(1)}
  else if(hit(9)){MNP.esc=performance.now()+350;toggleMenu(false)}
  if(Math.abs(ry)>.2){const c=$('mcont');if(c)c.scrollTop+=ry*14}}
/* Kamera mit dem rechten Stick (gamepad.js liefert jedes Pad im Standard-Layout) */
function padCam(dt){if(mode!=='play'||menuOpen||!navigator.getGamepads)return;let rx=0,ry=0;try{for(const g of navigator.getGamepads()){if(!g)continue;const x=g.axes[2]||0,y=g.axes[3]||0;if(Math.abs(x)>Math.abs(rx))rx=x;if(Math.abs(y)>Math.abs(ry))ry=y}}catch(e){return}
  const dz=v=>Math.abs(v)<.18?0:(v-Math.sign(v)*.18)/.82;rx=dz(rx);ry=dz(ry);if(rx||ry)camIn=time;if(X.lock){if(Math.abs(rx)>.7){if(!lkPad){lkPad=1;lockSide(Math.sign(rx))}}else if(Math.abs(rx)<.3)lkPad=0}else if(rx)camYaw-=rx*2.6*dt;if(ry)camPitch=clamp(camPitch+ry*1.5*dt,.08,1.1)}   /* Zielerfassung: rechten Stick zur Seite schnippen = Ziel auf dieser Seite */
/* Controller-Schicht: LT halten + Knopf = weitere Befehle (jede Taste des Spiels ist so per Controller erreichbar), LT kurz = Heiltrank.
   LT+A Funkenwirbel · LT+B Lichtstoß · LT+X Heiltrank · LT+Y Rissform · LT+Steuerkreuz: ↑ Werkzeug benutzen · → Werkzeug wechseln · ↓ Nautilux · ← Rufen
   LT+LB/RB/RT IP-Technik 1/2/3 · LT+R3 Fotomodus. Select = Karte. Die von gamepad.js nachgeahmten Tasten werden solange verschluckt. */
const PLY={on:false,used:false,t:0,p:[],fire:false};
const PLK=['KeyJ','Enter','NumpadEnter','Space','ShiftLeft','KeyE','ArrowUp','ArrowDown','Backspace','KeyB','Digit2','KeyF','KeyQ','KeyG','KeyM'];
const PLF=[[0,'Digit1'],[1,'Digit2'],[2,'KeyR'],[3,'KeyG'],[12,'KeyC'],[15,'KeyX'],[13,'KeyV'],[14,'KeyT'],[4,'Digit4'],[5,'Digit5'],[7,'Digit6'],[11,'KeyP']];
for(const t of['keydown','keyup'])addEventListener(t,e=>{if(PLY.on&&!PLY.fire&&!e.isTrusted&&PLK.includes(e.code)){e.preventDefault();e.stopImmediatePropagation()}},true);
function padLayer(now){if(!navigator.getGamepads)return;const b=[];try{for(const g of navigator.getGamepads()){if(!g)continue;for(let i=0;i<16;i++){const x=g.buttons[i];if(x&&(x.pressed||x.value>.5))b[i]=1}}}catch(e){return}
  const p=PLY.p;PLY.p=b;const act=mode==='play'&&!menuOpen&&!dlg.on&&!puzOpen&&!(_fo&&_fo.on)&&document.documentElement.classList.contains('eg-pad');
  if(!act||!b[6]){if(PLY.on){PLY.on=false;if(act&&!PLY.used&&now-PLY.t<600)skill3()}return}
  if(!PLY.on){PLY.on=true;PLY.used=false;PLY.t=now;for(const k of['KeyB'])keys[k]=false;XT.setBlock(false)}
  for(const[i,c]of PLF)if(b[i]&&!p[i]){PLY.used=true;PLY.fire=true;try{for(const t of['keydown','keyup'])window.dispatchEvent(new KeyboardEvent(t,{code:c,key:c,bubbles:true,cancelable:true}))}finally{PLY.fire=false}}}
function controlsHTML(){const K=(a,b)=>`<div><b>${a}</b><span>${b}</span></div>`;
  if(REMOTE)return '<div class="ctl">'+K('↑ ↓','Laufen (vor / zurück)')+K('← →','Drehen')+K('OK','Angriff · Sprechen / Öffnen, wenn etwas in der Nähe ist')+K('Zurück','Kommandomenü: ↑↓ wählen, OK ausführen, Zurück schließen')+K('☰','Menü: letzter Eintrag im Kommandomenü')+K('OK halten','Nautilux: steigen (Sinken im Kommandomenü)')+'</div>';
  if(document.documentElement.classList.contains('eg-pad')&&window.EasyGamesPad&&EasyGamesPad.legend)return '<div class="ctl">'+EasyGamesPad.legend().map(l=>K('🎮 '+l[0],l[1])).join('')+(()=>{const g=n=>EasyGamesPad.glyph(n),L=g('lt')+' + ';return K(L+g('a')+' / '+g('b'),'Funkenwirbel / Lichtstoß')+K(L+g('x')+' / '+g('y'),'Heiltrank / Rissform')+K(L+'✚',' ↑ Werkzeug benutzen · → wechseln · ↓ Nautilux · ← Rufen')+K(L+g('lb')+' '+g('rb')+' '+g('rt'),'IP-Techniken 1 2 3')+K(L+g('r3'),'Fotomodus')})()+K('🎮 Select + Start','Belegung einblenden')+'</div>';
  return '<div class="ctl">'+(TOUCH?K('🕹','Stick links: Bewegen (kurz tippen = dorthin gehen)')+K('👆','Rechts wischen: Kamera (folgt beim Laufen von selbst) · mit Ziel: zur Seite wischen = Ziel wechseln')+K('⚔️','Angriff: führt den markierten Befehl aus')+K('📋','„☰ Befehle“ antippen klappt das Kommandomenü auf: Spezialangriff, Magie, Item, Rufen')+K('⤴','Springen antippen (auf schwebende Platten)')+K('💨','Ausweichen antippen, halten = Block (Nautilux: Turbo halten)')+K('✋','Aktion: Sprechen, Öffnen, Einsteigen; halten = Nautilux-Form')+K('🎯','Ziel: tippen = erfassen/wechseln, halten = aus, ohne Gegner = Kamera hinter Zotik')+K('▲','Reaktion: Aktion-Taste, wenn ▲ erscheint')+K('☰','Menü (oben links)'):K(['up','left','down','right'].map(c=>INP.keyName(INP.code(c))).join(' '),'Bewegen')+K('Maus','Kamera (ziehen, folgt beim Laufen von selbst) · mit Ziel: seitlich ziehen = Ziel wechseln')+K(KH('atk')+' / Klick','Angriff · Befehl ausführen · in der Nähe: Sprechen / Öffnen')+K(KH('jump'),'Springen')+K(KH('dodge'),'Ausweichen')+K(KH('block'),'Block halten (kostet Mana)')+K(KH('sk1')+' '+KH('sk2'),'Fähigkeiten')+K(KH('potion'),'Heiltrank')+K(KH('use'),'Sprechen / Öffnen')+K(KH('lock'),'Ziel erfassen / wechseln')+K(KH('react'),'Reaktion (wenn ▲ erscheint)')+K('↑ ↓ ⏎','Befehlsleiste (⌫ zurück)')+K(KH('call'),'Rufen: Gefährten, Nautilux')+K(KH('form'),'Rissform')+K('4 5 6','IP-Techniken')+K(KH('tool')+' / '+KH('toolnext'),'Werkzeug benutzen / wechseln')+K(KH('naut'),'Nautilux')+K(KH('menu'),'Menü')+K('⚙️','Tasten frei belegen: unten unter ⌨️ Tastatur'))+'</div>'}
function renderMenu(tab){mState.tab=tab;const t=$('tabs'),c=$('mcont');optsBack();menuChrome();
  if(mState.shop){if(mState.shopKind){TOWN.shop(c,t,mState.shopKind,mState.shopName,()=>renderMenu('shop'));return}t.innerHTML='<b style="color:var(--gold)">🎒 '+(mState.shopName||'Finns Laden')+'</b>';c.innerHTML=`<div class="row"><span>Deine Splitter</span><span>💎 ${S.shards}</span></div><div class="row"><span>Heiltränke</span><span>🧪 ${S.potions}</span></div><div id="shopl"><button data-n="1" data-c="20"><span>🧪 Heiltrank</span><span>20 💎</span></button><button data-n="3" data-c="55"><span>🧪🧪🧪 3 Heiltränke</span><span>55 💎</span></button></div>`;
    c.querySelectorAll('#shopl button').forEach(b=>{b.disabled=S.shards<+b.dataset.c;b.onclick=()=>buy(+b.dataset.n,+b.dataset.c)});extShop(c);return}
  optsBack();t.innerHTML='';mState.gl=mState.gl||{};mState.gl[mainOf(tab)[0]]=tab;for(const g of MAING){const b=document.createElement('button');b.innerHTML='<em>'+g[1]+'</em><span>'+g[2]+'</span>';if(g===mainOf(tab))b.className='on';b.onclick=()=>{sfx('ui');renderMenu(mState.gl[g[0]]||g[3][0])};t.appendChild(b)}{const on=t.querySelector('.on');if(on&&on.scrollIntoView)try{on.scrollIntoView({block:'nearest',inline:'nearest'})}catch(e){}}
  let h='';
  if(tab==='quest'&&WLD)h+=WLD.menuQuest();
  else if(tab==='quest'){h+='<h3>Hauptgeschichte: Der erste Riss</h3>';STG.forEach((s,i)=>{const st=i<S.stage?'✅':i===S.stage?'👉':'▫️';if(i<=S.stage)h+=`<div class="row"><span>${st} ${i===S.stage?objective():s}</span></div>`});
    h+='<h3>Nebenaufgabe: Wolfsplage</h3><div class="row"><span>'+(S.side===0?'Sprich mit Boro im Dorf.':S.side===1?`Besiege 4 Dornenwölfe (${Math.min(S.sideK,4)}/4).`:S.side===2?'Kehre zu Boro zurück.':'✅ Erledigt')+'</span></div>'}
  if(tab==='quest')h+=NQ.html()+sqHTML();
  if(tab==='inv'){h+=`<h3>Zotik · Stufe ${S.lvl}</h3><div class="row"><span>Erfahrung</span><span>${S.xp} / ${xpNeed()}</span></div><div class="row"><span>Leben</span><span>${Math.ceil(S.hp)} / ${maxHp()}</span></div><div class="row"><span>Mana</span><span>${Math.floor(S.mp)} / ${maxMp()}</span></div><div class="row"><span>Angriff</span><span>${Math.round(atkV())}</span></div>
    ${partyBrief()}${extraHTML()}${extInvHTML()}<h3>Gegenstände</h3><div class="row"><span>⚔ ${S.blade2?'Weltenklinge (Echo des Kerns)':S.blade?'Reiseklinge (Mondkristall)':'Reiseklinge'}</span><span>Waffe</span></div><div class="row"><span>🧪 Heiltrank</span><span>× ${S.potions}</span></div><div class="row"><span>💎 Rissplitter</span><span>× ${S.shards}</span></div><div class="row"><span>🌿 Mondkraut</span><span>× ${S.herbs}</span></div>`}
  if(tab==='skills')h+=`<div class="row"><span>⚔ Klingenkombo (${KH('atk')})</span><span>3 Hiebe</span></div><div class="row"><span>💨 Ausweichen (${KH('dodge')})</span><span>Unverwundbar</span></div><div class="row"><span>⤴ Springen (${KH('jump')})</span><span>Auf Platten und über Hindernisse</span></div><div class="row"><span>🌀 Funkenwirbel (1)</span><span>18 Mana</span></div><div class="row"><span>✨ Lichtstoß (2)</span><span>22 Mana</span></div><div class="row"><span>🧪 Heiltrank (3 / R)</span><span>+60 % Leben</span></div><p style="color:var(--dim);font-size:13px">Treffer laden Mana auf. Rote Kreise am Boden zeigen Angriffe an: rechtzeitig ausweichen!</p>`;
  if(tab==='help')h+=controlsHTML()+INP.optionsHTML()+`<h3>Optionen</h3><div class="row"><span>🆘 Feststecken? Befreit dich an einen freien Ort</span><span><button class="cpb" id="optFree">Befreien</button></span></div><div class="row"><span>📺 Fernbedienung (nur Pfeile, OK und Zurück)</span><span><button class="cpb" id="optRem">${REMOTE?'an – ausschalten':'aus – einschalten'}</button></span></div><div class="row"><span>🎰 Casino (Kristallslots, nur Spiel-Splitter)</span><span><button class="cpb" id="optCas">${S.cas&&S.cas.off?'aus – einschalten':'an – ausschalten'}</button></span></div>`;
  if(tab==='travel')h+=travelHTML();
  if(tab==='party')h+=partyHTML();if(tab==='events')h+=XO.eventsHTML();if(tab==='home')h+=XO.homeHTML();if(tab==='lens')h+=EMB().html(EMW);if(tab==='chron')h+=XT.chronHTML();if(tab==='mem')h+=memHTML();if(tab==='camp')h+=LF().campHTML()+XT.campHTML();if(tab==='coop')h+=coopHTML();if(tab==='equip')h+=equipHTML();if(tab==='felli')h+=felliHTML()+LF().soulHTML();if(tab==='skills')h=skHTML()+artHTML()+h+extSkillsHTML();
  if(tab==='start')h=startHTML();if(tab==='opts')h=optsHTML();c.innerHTML=subHTML(tab)+h;if(tab==='opts')optsFill();c.querySelectorAll('[data-st],[data-go]').forEach(b=>b.onclick=()=>{sfx('ui');renderMenu(b.dataset.st||b.dataset.go)});if(tab==='equip')figBind(c);if(tab==='mem')c.querySelectorAll('[data-mem]').forEach(b=>b.onclick=()=>{sfx('ui');replayCut(b.dataset.mem)});if(tab==='party')partyBind(c);c.querySelectorAll('.trv').forEach(b=>b.onclick=()=>travel(+b.dataset.n));
  c.querySelectorAll('[data-tw]').forEach(b=>b.onclick=()=>{sfx('ui');mState.tw=+b.dataset.tw;renderMenu('travel')});{const o=c.querySelector('.wn.on');if(o)try{o.scrollIntoView({block:'nearest',inline:'center'})}catch(e){}}
  c.querySelectorAll('[data-es]').forEach(b=>b.onclick=()=>{sfx('ui');mState.es=b.dataset.es;mState.ep='';renderMenu('equip')});c.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{const id=b.dataset.pick;if(mState.ep===id&&gearSet()[mState.es||GEAR[id].s]!==id){equip(id,mState.es);renderMenu('equip');return}sfx('ui');mState.ep=id;renderMenu('equip')});{const gc=c.querySelector('#goCas');if(gc)gc.onclick=()=>travel(3)}if(tab==='coop')coopBind();if(tab==='lens'){const g=$('fotoGo');if(g)g.onclick=()=>FOTO().open()}extBind(c,tab);LF().bind(c,tab,()=>renderMenu(tab));if(tab==='camp')XT.bind(c,()=>renderMenu('camp'));XO.bind(c,tab,()=>renderMenu(tab));if(tab==='help')INP.bindOptions(c,()=>renderMenu('help'));{const or=$('optRem');if(or)or.onclick=()=>{setRemote(!REMOTE,true);sfx('ui');toast(REMOTE?'📺 Fernbedienung an: ↑↓ laufen · ←→ drehen · OK Angriff/Aktion · Zurück Befehle':'📺 Fernbedienung aus');renderMenu('help')}}{const of=$('optFree');if(of)of.onclick=()=>{unstuck()}}const oc=$('optCas');if(oc)oc.onclick=()=>{S.cas.off=!S.cas.off;sfx('ui');toast(S.cas.off?'🎰 Casino ausgeschaltet':'🎰 Casino eingeschaltet');saveGame(true);renderMenu('help')}}
$('mResume').onclick=()=>toggleMenu(false);$('saveBtn').onclick=()=>saveGame();
{const R=createRadio({ducking:()=>dlg.on||document.body.classList.contains('cut'),muteMusic:m=>{if(musGain&&m&&musGain.gain.value)musGain.gain.value=0;if(musGain&&!m&&mode!=='pix')musGain.gain.value=.2},getVolOk:()=>{try{const a=new Audio();a.volume=.5;return a.volume===.5}catch(e){return false}}});window.ZotikRadio=R;$('mRadio').onclick=()=>{initAudio();R.open()}}
$('mGfx').onclick=()=>{const k=Object.keys(PROFILES);GFX=k[(k.indexOf(GFX)+1)%k.length];saveProfile(GFX);$('mGfx').textContent='🖼️ Grafik: '+PROFILES[GFX].name;setQ(qLv);qBad=qGood=0};$('mGfx').textContent='🖼️ Grafik: '+PROFILES[GFX].name;
function cycleCombat(){const k=Object.keys(COMBATS);setCombat(k[(k.indexOf(combatMode())+1)%k.length]);sfx('ui');if(X.deck)X.deck.dirty=true;toast('⚔️ Kampfsystem: '+({auto:'Auto – Welten in Echtzeit, Weltkarte und Meer rundenbasiert',real:'Echtzeit im ganzen Spiel',turn:'Rundenbasiert im ganzen Spiel'})[combatMode()]);return COMBATS[combatMode()]}
$('mCombat').onclick=cycleCombat;$('mCalm').onclick=()=>{WX.setCalm(!WX.calm);$('mCalm').textContent=WX.calm?'🌿 Wucht-Effekte: aus':'💥 Wucht-Effekte: an'};$('mCalm').textContent=WX.calm?'🌿 Wucht-Effekte: aus':'💥 Wucht-Effekte: an';$('mSound').onclick=()=>{sndOn=!sndOn;if(master)master.gain.value=sndOn?.85:0;$('mSound').textContent=sndOn?'🔊 Ton an':'🔇 Ton aus';initAudio()};

/* ================= Spielschleife ================= */
let time=0,curZone='',autoT=0;
const _cp=new T.Vector3(),_ct=new T.Vector3();let camPos=new T.Vector3(0,6,30);
function updatePlayer(dt){
  S.pt=(S.pt||0)+dt;
  {const mv=Math.hypot(pl.x-(X.ppx??pl.x),pl.z-(X.ppz??pl.z));X.pmove=mv>dt*.4||!!X.hook||pl.air;X.ppx=pl.x;X.ppz=pl.z}
  pl.hurtCd=Math.max(0,pl.hurtCd-dt);pl.pdCd=Math.max(0,(pl.pdCd||0)-dt);pl.iframes=Math.max(0,pl.iframes-dt);pl.comboT=Math.max(0,pl.comboT-dt);pl.sheath=Math.max(0,pl.sheath-dt);
  for(const k in pl.cd)pl.cd[k]=Math.max(0,pl.cd[k]-dt);
  if(pl.dead){return}
  if(pl.clbC>0)pl.clbC-=dt;if(pl.clb){clbStep(dt);return}
  if(_fl){_fl.scan(dt);if(pl.flow){_fl.step(dt);return}}   /* Rissfluss: Wandlauf, Schiene, Stange */
  if(!(REMOTE&&X.deck.nav)){if(keys.ArrowLeft)camYaw+=dt*2.2;if(keys.ArrowRight)camYaw-=dt*2.2;if(keys.ArrowLeft||keys.ArrowRight)camIn=time}
  let [ix,iy]=dlg.on?[0,0]:inputVec();let tx=0,tz=0,sp=6.4*navM()*formSpd()*XT.spd()*(WRU&&WRU.slow?.55:1)*(pl.air?wrG():1);
  if(ix||iy){const w=worldDir(ix,iy);tx=w[0]*sp*Math.hypot(ix,iy);tz=w[1]*sp*Math.hypot(ix,iy)}
  if(pl.atk>=0){const p=pl.atkT/ATD[pl.combo],m=p<.6?.25:lerp(.25,.85,(p-.6)/.4);tx*=m;tz*=m}   /* aus dem Nachschwung geht es fließend weiter */
  if(pl.dash>0){pl.dash-=dt;tx=pl.dx*13.5;tz=pl.dz*13.5;pl.vx=tx;pl.vz=tz;if(pl.shH)for(const e of E){if(e.dead||pl.shH.has(e))continue;if(Math.hypot(e.x-pl.x,e.z-pl.z)<1.7+e.rad){pl.shH.add(e);hurtE(e,atkV()*.9*(.9+Math.random()*.2),0,0,false);extOnHit(e,0);emit(e.x,e.m.root.position.y+1,e.z,0x6a4aff,14,4,.5,.6,0)}}}
  else{const k=1-Math.exp(-(pl.air?9:ix||iy?17:11)*dt);pl.vx+=(tx-pl.vx)*k;pl.vz+=(tz-pl.vz)*k}   /* zügig antreten, weich ausrollen, in der Luft träger */
  pl.mv=clamp(Math.hypot(pl.vx,pl.vz)/6.4,0,1.3);
  if((ix||iy)&&pl.atk<0&&pl.dash<=0){const want=Math.atan2(pl.vx,pl.vz),d=ang(pl.face,want),q=d*(1-Math.exp(-15*dt));pl.face+=q;pl.leanT=clamp(q/Math.max(dt,.004)*.07,-.42,.42)*Math.min(1,pl.mv)}else pl.leanT=0;pl.lean=(pl.lean||0)+((pl.leanT||0)-(pl.lean||0))*(1-Math.exp(-9*dt));pl.land=Math.max(0,(pl.land||0)-dt);pl.jb=Math.max(0,(pl.jb||0)-dt);pl.coy=pl.air?Math.max(0,(pl.coy||0)-dt):.12
  let mvx=(pl.vx+pl.kx)*dt*(pl.wat?.62:1),mvz=(pl.vz+pl.kz)*dt*(pl.wat?.62:1),ns=Math.min(10,Math.max(1,Math.ceil(Math.hypot(mvx,mvz)/.3)));pl.kx*=Math.exp(-9*dt);pl.kz*=Math.exp(-9*dt);
  {const pb=(x,z)=>(pBlocked(x,z)&&!(PLAT.length&&platTop(x,z,pl.y,pl.air?0:1.25))&&!(pl.y>hgt(x,z)+.9&&clbY(x,z,pl.y)>hgt(x,z)+.9))||(PLAT.length&&platWall(x,z,pl.y,!pl.air));   /* Brücken und Platten tragen auch über Schluchten */if(pl.air&&pl.jfw>0){pl.jfw-=dt;mvx+=Math.sin(pl.face)*6*dt;mvz+=Math.cos(pl.face)*6*dt}if(pl.fvx||pl.fvz){if(pl.air){mvx+=pl.fvx*dt;mvz+=pl.fvz*dt;const d=Math.exp(-1.5*dt);pl.fvx*=d;pl.fvz*=d}else pl.fvx=pl.fvz=0}   /* Schwung aus dem Rissfluss */   /* Fernbedienung: der Sprung trägt nach vorn */
  for(let q=0;q<ns;q++){const bo=bStep(mvx/ns,mvz/ns),nx=bo.x,nz=bo.z;if(!pb(nx,nz)){pl.x=nx;pl.z=nz}else if(!pb(nx,pl.z))pl.x=nx;else if(!pb(pl.x,nz))pl.z=nz;pushOut(pl,.5)}}
  if(!naut.on&&(ix||iy)&&pBlocked(pl.x,pl.z)&&!pl.on&&pl.y<hgt(pl.x,pl.z)+.9){pl.stk=(pl.stk||0)+dt;if(pl.stk>.6){pl.stk=0;landSafe()}}else pl.stk=0;   /* steckt Zotik in gesperrtem Gelände fest, kommt er an der nächsten freien Stelle heraus */
  let ty=hgt(pl.x,pl.z)+naut.lift;{const gh=hgt(pl.x,pl.z),LK=naut.on&&!nAir()?NZ().lakeAt(pl.x,pl.z)||owLake(pl.x,pl.z):null;
    if(nAir()||(nSub()&&curCh===5)){naut.alt=Math.max(gh+(nAir()?3:.6),Math.min(80,(naut.alt??gh+6)+(nUp()?11:nDn()?-11:0)*dt));ty=naut.alt}
    else if(LK){if(nSub()&&LK.kind==='water'){naut.dep=Math.max(gh+1,Math.min(LK.wl+.1,(naut.dep??LK.wl-2.5)+(nUp()?5:nDn()?-5:0)*dt));ty=naut.dep}else ty=LK.wl+.1}
    else naut.dep=null;nMedHint()}
  let SWY=null;if(!naut.on&&(SWY=swimTick(dt))!==null){ty=pl.y=SWY;pl.air=false;pl.on=null}else if(!naut.on){const P=PLAT.length?platTop(pl.x,pl.z,pl.y,pl.air?0:1.25):null,sup=Math.max(P?Math.max(ty,P.top):ty,CLB.length?clbY(pl.x,pl.z,pl.y,pl.air&&pl.vy<=0?1.1:0):-1e9);pl.on=P&&P.top>=ty?P:null;
    if(pl.air){if(pl.hovT>0){pl.hovT-=dt;pl.vy-=GRAV*.18*dt}else pl.vy-=GRAV*wrG()*(WLD&&WLD.grav||1)*dt;if(SWIM()){pl.swc=(pl.swc||0)-dt;pl.vy=Math.max(pl.vy,-2.6);if((pl.bub=(pl.bub||0)+dt)>.18){pl.bub=0;emit(pl.x,pl.y+.9,pl.z,0xd8f8ff,1,.4,1.2,.22,-3)}}pl.y+=pl.vy*dt;if(pl.gl=(pl.vy<0&&!pl.slam&&keys.Space&&artOn('glide')))pl.vy=Math.max(pl.vy,-1.6);   /* Gleiten: Sprungtaste halten */
      if(pl.vy<=0&&pl.y<=sup){pl.y=ty=sup;pl.air=false;pl.ah=0;pl.hovT=0;if(pl.vy<-9)sfx('land');pl.land=pl.vy<-5?.17:.09;pl.vy=0;if(pl.slam)artSlamLand();emit(pl.x,pl.y+.1,pl.z,0xcfe0ff,8,2,.4,.5,0)}}
    else if(pl.y>sup+.7){pl.air=true;pl.vy=0}   /* über die Kante gelaufen: fallen */
    else ty=sup}else pl.air=false;
  if(!pl.air){pl.ad=0;pl.y+=(ty-pl.y)*Math.min(1,dt*18);if(Math.abs(pl.y-ty)>1.5)pl.y=ty}
  if(!pl.air&&pl.jb>0&&!naut.on){pl.jb=0;jump()}   /* Sprungtaste kurz vor der Landung gedrückt: springt sofort wieder ab */
  clbTry(ix,iy);
  if(pl.atk>=0){pl.atkT+=dt*formSpd();const du=ATD[pl.combo];if(!pl.hit&&pl.atkT>du*.42){pl.hit=true;doHit()}if(pl.atkT>=du){pl.atk=-1;pl.comboT=.55;if(pl.buf>0){pl.buf=0;startAttack()}}}
  pl.buf=Math.max(0,pl.buf-dt);
  S.mp=Math.min(maxMp(),S.mp+dt*(1.6+(X.buff.mana>0?12:0)+(X.form.on>0&&X.form.k===1?6:0)));for(const a of CMP)if(!a.ko&&!a.guest&&PARTY[a.id])cMpSet(a.id,cMp(a.id)+dt*cMaxMp(a.id)*.012*(1+(X.buff.mana>0?3:0)));if(S.hp<maxHp()&&zoneAt(pl.x,pl.z)==='village')S.hp=Math.min(maxHp(),S.hp+dt*1.2);
  if(pl.slashT>0){pl.slashT-=dt;slashM.material.opacity=Math.max(0,pl.slashT/.18)*.7;slashM.scale.setScalar(1+(1-pl.slashT/.18)*.35)}
}
function animPlayer(dt){
  const f=fox;if(S.lead)f.root.visible=false;f.root.position.set(pl.x,pl.y,pl.z);f.root.rotation.y=pl.face;
  animFox(f,time,pl.dash>0?0:pl.mv,pl.atk);if(pl.air&&!naut.on){const u=Math.max(-1,Math.min(1,(pl.vy||0)/JUMPV)),up=Math.max(0,u),dn=Math.max(0,-u);f.legs[0].rotation.x=.9*up-.5*dn;f.legs[1].rotation.x=.5*up+.35*dn;f.arms[0].rotation.x=-2.3*up-1.1*dn;if(pl.atk<0)f.arms[1].rotation.x=-2.3*up-1.1*dn;f.body.position.y=0}   /* Sprunghaltung: Arme hoch beim Absprung, Beine vor beim Fallen */
  f.body.rotation.set(0,0,0);
  if(pl.flow)_fl.pose(f);
  if(pl.clb){const c=pl.clb,p=Math.min(1,c.t/c.T),k=c.hang?.42:.15,q=p<k?0:(p-k)/(1-k);f.arms[0].rotation.x=f.arms[1].rotation.x=lerp(-2.95,-.5,sm(.2,.9,q));f.body.rotation.x=Math.sin(q*Math.PI)*.55;f.legs[0].rotation.x=p<k?Math.sin(time*9)*.25:-1.3*Math.sin(q*Math.PI);f.legs[1].rotation.x=p<k?-Math.sin(time*9)*.25:.35;f.body.position.y=0}   /* Klettern: Hände an die Kante, hochziehen, Knie aufs Dach */
  else if(((pl.air&&SWIM())||pl.wat)&&pl.atk<0){const k=Math.sin(time*8);f.body.rotation.x=.45+Math.min(.5,pl.mv*.45);f.legs[0].rotation.x=k*.7;f.legs[1].rotation.x=-k*.7;f.arms[0].rotation.x=f.arms[1].rotation.x=-2.4+Math.sin(time*4)*.7}   /* Schwimmhaltung */
  if(pl.atk>=0){const p=Math.min(1,pl.atkT/ATD[pl.combo]);atkPose(f,p,pl.combo)}
  else{f.arms[1].rotation.z=0}
  {const sw=((pl.air&&SWIM())||pl.wat)&&pl.atk<0;f.zst={mv:pl.dash>0?0:pl.mv,pose:pl.atk>=0||pl.air||!!pl.clb||sw||!!pl.flow,legs:pl.air||!!pl.clb||sw||!!pl.flow||pl.atk>=0,
    st:sw||pl.clb||pl.flow||naut.on||pl.dead||S.lead?null:{atk:pl.atk>=0?Math.min(1,pl.atkT/ATD[pl.combo]):-1,cm:pl.combo,vr:pl.vr||0,air:pl.air,vy:clamp((pl.vy||0)/JUMPV,-1,1),dash:pl.dash>0?clamp(1-pl.dash/.34,.01,1):0,land:pl.land>0?Math.min(1,pl.land/.09):0,lean:pl.lean||0,stand:pl.sheath>0}}}
  poseBlend(f,dt);
  FXH.trail(f.handSword,!S.lead&&pl.atk>=0&&pl.atkT/ATD[pl.combo]>.24&&pl.atkT/ATD[pl.combo]<.72||pl.spin>0,X.form&&X.form.on>0?0xffd870:0xbfe4ff,dt);
  if(pl.dash>0){const a=(1-pl.dash/.34)*Math.PI*2,h=.58;f.body.rotation.x=a;f.body.position.y=h-h*Math.cos(a)-.1*Math.sin(a/2);f.body.position.z=-h*Math.sin(a)}else f.body.position.z=0   /* Rolle dreht um die Körpermitte statt um die Füße */
  if(pl.spin>0){pl.spin-=dt;f.body.rotation.y=(1-pl.spin/.55)*Math.PI*2;f.arms[1].rotation.x=-1.6;f.arms[0].rotation.x=-1.6}
  if(pl.dead){f.body.rotation.z=1.3;f.body.position.y=.2}
  if(!pl.air&&!naut.on&&!pl.dead&&pl.mv>.45&&pl.atk<0){pl.stT=(pl.stT||0)-dt*Math.min(1.4,pl.mv);if(pl.stT<=0){pl.stT=.34;sfx('step');if(pl.mv>.85&&!inH)emit(pl.x,pl.y+.06,pl.z,0xd8d0c0,2,1,.3,.22,0)}}   /* Schritte: leise Tritte und etwas Staub */
  {const wid=gvItems().w||'';if(f.handSword.userData.wid!==wid){WPNS.swap(f.handSword,wid);WPNS.swap(f.backSword,wid)}}
  const draw=pl.atk>=0||pl.spin>0||pl.sheath>0;f.handSword.visible=draw;f.backSword.visible=!draw;XO.player(f,dt,pl);
  auraL.position.set(pl.x,pl.y+2.2,pl.z);
}
/* Weiche Übergänge: wechselt der Zustand (Boden, Sprung, Hieb 1–4, Rolle, Sonderhaltung), blendet das Gerüst vom letzten Ausgabewert in die neue Pose (kurz in den Hieb, länger heraus).
   Die Rolle dreht den Körper ganz herum und wird nicht verblendet. */
function poseBlend(f,dt){if(window.__noPB)return;const st=naut.on||pl.dead||S.lead?'x':pl.dash>0?'d':pl.spin>0?'s':pl.atk>=0?'a'+pl.combo+(pl.vr||0):pl.clb||pl.flow||(pl.air&&SWIM())||pl.wat?'o':pl.air?'j':'g';
  const cur={a0:f.arms[0].rotation.toArray(),a1:f.arms[1].rotation.toArray(),l0:f.legs[0].rotation.toArray(),l1:f.legs[1].rotation.toArray(),b:f.body.rotation.toArray(),h:f.head.rotation.toArray(),by:f.body.position.y};
  const pb=f.pb||(f.pb={st,t:1,T:.12,out:cur});
  if(pb.st!==st){const hard=st==='d'||pb.st==='d'||st==='s'||pb.st==='s'||st==='x'||pb.st==='x';const old=pb.st;pb.from=hard?null:pb.out;pb.st=st;pb.t=0;pb.T=st[0]==='a'?.06:old[0]==='a'?.14:st==='g'?.12:.1}
  if(pb.from&&pb.t<pb.T){pb.t=Math.min(pb.T,pb.t+dt);const k=sm(0,1,pb.t/pb.T),L=(x,y)=>[lerp(x[0],y[0],k),lerp(x[1],y[1],k),lerp(x[2],y[2],k)];
    const o=pb.from;f.arms[0].rotation.set(...L(o.a0,cur.a0));f.arms[1].rotation.set(...L(o.a1,cur.a1));f.legs[0].rotation.set(...L(o.l0,cur.l0));f.legs[1].rotation.set(...L(o.l1,cur.l1));f.body.rotation.set(...L(o.b,cur.b));f.head.rotation.set(...L(o.h,cur.h));f.body.position.y=lerp(o.by,cur.by,k)}
  pb.out={a0:f.arms[0].rotation.toArray(),a1:f.arms[1].rotation.toArray(),l0:f.legs[0].rotation.toArray(),l1:f.legs[1].rotation.toArray(),b:f.body.rotation.toArray(),h:f.head.rotation.toArray(),by:f.body.position.y}}
/* Schwerthiebe in drei Phasen wie im Kampfsport: Ausholen (Gewicht nach hinten), schneller Schlag mit Ausfallschritt und Hüftdrehung, Nachschwung und Fangen.
   Pose = [Arm hoch/runter, Arm seitlich, Hüftdrehung, Oberkörper vor/zurück] für Ausholen (W), Treffer (S) und Ende (R) */
const APOSE=[[[-.4,0,0,0],[-2.7,-.9,.75,-.1],[.75,.85,-.85,.3],[-.3,.25,-.2,.06]],
  [[-.6,.3,-.3,0],[-1.7,1.15,-.9,-.05],[-1.35,-1.35,.95,.18],[-.45,-.25,.25,.05]],
  [[-1.2,0,0,0],[-1.7,.5,-.6,-.05],[-1.6,-.4,0,.12],[-.4,0,0,.04]],
  [[-.6,0,0,0],[-3.2,0,0,-.28],[1.05,0,0,.5],[.2,0,0,.18]]];
const APOSEV=[[[[-.4,0,0,0],[.5,.5,.5,.25],[-2.9,.2,-.7,-.25],[-.3,.2,-.2,.05]],[[-.6,.3,-.3,0],[-3,0,0,-.2],[.2,0,0,.5],[-.4,0,0,.1]],[[-1.2,0,0,0],[-1.2,.9,.9,.05],[-1.6,-.1,-.5,.3],[-.4,0,0,.06]]],
  [[[-.6,0,0,0],[-2.3,-.8,.7,-.15],[.5,.9,-.9,.3],[-.3,.2,-.2,.05]],[[-.6,.3,-.3,0],[-2,1,-.8,-.1],[-1.2,-1.2,.9,.2],[-.4,-.2,.2,.05]],[[-1.2,0,0,0],[-3,0,0,-.35],[.9,0,0,.7],[.1,0,0,.2]]]];
function atkPose(f,p,cm){const vr=pl.vr||0,P=(vr&&APOSEV[vr-1][cm])||APOSE[cm]||APOSE[0],a=.3,s2=.55,eo=t=>1-(1-t)*(1-t),io=t=>t*t*(3-2*t);let A,B,k;
  if(p<a){A=P[0];B=P[1];k=eo(p/a)}else if(p<s2){A=P[1];B=P[2];k=io((p-a)/(s2-a))}else{A=P[2];B=P[3];k=eo((p-s2)/(1-s2))}
  const L=i=>A[i]+(B[i]-A[i])*k,lunge=p<a?0:p<s2?k:1-k*.7;
  f.arms[1].rotation.x=L(0);f.arms[1].rotation.z=L(1);const zk=f.zf&&f.zf.bones.Spine1?.35:1;f.body.rotation.y=L(2)*zk;f.body.rotation.x=L(3)*zk;
  f.head.rotation.y=-L(2)*.55;f.arms[0].rotation.x=-.5-.5*lunge;f.arms[0].rotation.z=-.35*lunge;
  f.legs[0].rotation.x=-.75*lunge;f.legs[1].rotation.x=.55*lunge;f.body.position.y=-.07*lunge;
  if(cm===2&&!vr){const sp=p<a?0:p<.8?io((p-a)/.5):1;f.body.rotation.y=sp*Math.PI*2+L(2);f.body.position.y=Math.sin(Math.min(1,p*1.25)*Math.PI)*.32}
  if(cm===3&&p>=a&&p<s2+.08)f.body.position.y=-.16*lunge}
let lastPr='';
function updateNpcs(dt){
  nearI=null;let nd=3.9;const hiP=CLB.length&&!naut.on&&!SWIM()&&pl.y>hgt(pl.x,pl.z)+1.6;   /* auf dem Dach: nichts im Haus darunter ansprechen (unter Wasser schwebt Zotik ständig über den Dingen – dort gilt das nicht) */
  for(const n of NPC){n.t+=dt;let dx=pl.x-n.x,dz=pl.z-n.z,d=Math.hypot(dx,dz);XO.npc(n,dt,d);dx=pl.x-n.x;dz=pl.z-n.z;
    if(n.mv)n.face+=ang(n.face,n.mf)*Math.min(1,dt*6);else if(d<8)n.face+=ang(n.face,Math.atan2(dx,dz))*Math.min(1,dt*3);else n.face+=ang(n.face,n.base)*Math.min(1,dt*2);
    const vv=d<90&&!n.P.hid;if(n.col)n.col.r=n.P.hid?0:.5;if(n.P.root.visible!==vv)n.P.root.visible=vv;if(!vv){n.spr.visible=false;continue}if(n.P.fig){const nr=d<(TOUCH?34:52);if(n.P.fig.root.visible!==nr){n.P.fig.root.visible=nr;n.P.body.visible=!nr}}n.P.root.rotation.y=n.face;animHuman(n.P,n.t,n.mv||0);
    n.spr.visible=n.mark();if(n.spr.visible)n.spr.position.y=hgt(n.x,n.z)+2.7+Math.sin(time*3)*.12;
    if(d<nd&&!dlg.on&&!hiP&&!n.P.hid){nd=d;nearI=n}}
  for(const c of chests){if(S.chests[c.id]||(c.py!==undefined?Math.abs(pl.y-c.py)>1:hiP))continue;const d=Math.hypot(pl.x-c.x,pl.z-c.z);if(d<nd&&d<2.8){nd=d;nearI=c}}
  for(const c of INT){if((c.vis&&!c.vis())||(hiP&&!c.hi))continue;const d=Math.hypot(pl.x-c.x,pl.z-c.z);if(d<nd&&d<(c.rad||3)){nd=d;nearI=c}}
  if(!nearI&&WLD&&WLD.over)nearI=WLD.near(pl.x,pl.z);
  const pr=$('prompt');
  const pm=INP.mode();if(nearI&&!dlg.on&&!pl.dead&&pm!=='touch'){const h=`${INP.badge(pm==='pad'?'atk':'use')}${nearI.pr||'Sprechen'}${nearI.name?': '+nearI.name:''}`;if(h!==lastPr){lastPr=h;pr.innerHTML=h}if(pr.hidden)pr.hidden=false}else if(!pr.hidden){pr.hidden=true}updTouchBtns();
  /* Kräuter & Drops */
  for(const h of herbs){if(S.got[h.id]){h.m.visible=false;continue}h.m.rotation.y=time*.5;h.m.children[h.m.children.length-1].material.opacity=.6+Math.sin(time*3)*.2;if(Math.hypot(pl.x-h.x,pl.z-h.z)<1.6&&!pl.dead){S.got[h.id]=1;h.m.visible=false;emit(h.x,hgt(h.x,h.z)+.6,h.z,0x8affc0,20,3,.8,.6,-2);giveHerb()}}
  for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.t+=dt;const gy=hgt(d.x,d.z)+.35;
    if(d.t<.7||Math.hypot(pl.x-d.x,pl.z-d.z)>DROP_R||pl.dead){d.hm=0;d.vy-=16*dt;d.y+=d.vy*dt;if(d.y<gy){d.y=gy;d.vy=Math.abs(d.vy)*.35;d.vx*=.6;d.vz*=.6}d.x+=d.vx*dt;d.z+=d.vz*dt;d.vx*=Math.exp(-2*dt);d.vz*=Math.exp(-2*dt)}
    else{d.hm=(d.hm||0)+dt;const dx=pl.x-d.x,dz=pl.z-d.z,l=Math.hypot(dx,dz)||1,sp=Math.min(l/dt,9+d.hm*34);d.x+=dx/l*sp*dt;d.z+=dz/l*sp*dt;d.y+=((pl.y+1)-d.y)*Math.min(1,dt*(6+d.hm*14))}   /* Beute fliegt aus bis zu 10 m immer schneller auf Zotik zu */
    d.m.position.set(d.x,d.y,d.z);d.m.rotation.y+=dt*3;
    if(d.t>.5&&Math.hypot(pl.x-d.x,pl.z-d.z)<1&&!pl.dead){if(d.type==='shard'){S.shards++;sfx('shard')}else if(d.type==='hp'){S.hp=Math.min(maxHp(),S.hp+Math.max(1,Math.round(maxHp()*.03)));sfx('shard')}else if(d.type==='mp'){S.mp=Math.min(maxMp(),S.mp+2);sfx('shard')}else{S.potions++;sfx('pick');toast('🧪 Heiltrank gefunden')}scene.remove(d.m);drops.splice(i,1)}}
}
function updateProjs(dt){
  for(let i=projs.length-1;i>=0;i--){const p=projs[i];p.life-=dt;if(p.tg&&!p.tg.dead&&!p.hit.has(p.tg)){const dx=p.tg.x-p.x,dz=p.tg.z-p.z,l=Math.hypot(dx,dz)||1,v=Math.hypot(p.vx,p.vz);p.vx=dx/l*v;p.vz=dz/l*v}p.x+=p.vx*dt;p.z+=p.vz*dt;p.y=Math.max(p.y,hgt(p.x,p.z)+.5);p.m.position.set(p.x,p.y,p.z);let dead=p.life<=0||blocked(p.x,p.z);
    if(!p.hostile)emit(p.x,p.y,p.z,p.col||0x6ac8ff,2,.5,.35,.55);else emit(p.x,p.y,p.z,0xb070ff,1,.3,.3,.4);
    if(p.hostile){if(Math.hypot(pl.x-p.x,pl.z-p.z)<.95&&Math.abs(pl.y+1-p.y)<1.8){hurtP(p.dmg,p.x-p.vx,p.z-p.vz);dead=true}else for(const c of CMP){if(!c.ko&&Math.hypot(c.x-p.x,c.z-p.z)<.9){cmpHurt(c,p.dmg);dead=true;break}}}
    else if(!p.ghost)for(const e of E){if(e.dead||p.hit.has(e))continue;if(Math.hypot(e.x-p.x,e.z-p.z)<e.rad+.7){p.hit.add(e);hurtE(e,p.dmg*(.92+Math.random()*.16),p.vx/28,p.vz/28,false,p.el);emit(p.x,p.y,p.z,p.col||0x9ae0ff,14,5,.5,.6);MFX.flare(p.x,p.y,p.z,p.col||0x9ae0ff,2.2,.25);if(p.el==='ice')MFX.burstShards(p.x,p.y,p.z,0xbfefff,.5)}}
    if(dead){dropProj(p);projs.splice(i,1)}}
  for(let i=rings.length-1;i>=0;i--){const r=rings[i];r.t+=dt;const k=r.t/r.T;r.m.scale.setScalar(.2+(r.R)*Math.min(1,k));r.m.material.opacity=.9*(1-k);if(k>=1){scene.remove(r.m);r.m.material.dispose();rings.splice(i,1)}}
}
let camCalm=0,camCalmT=0,camTarget=new T.Vector3(),camK=1,camAir=0,camInK=0,camBigK=0,camInR=6.2,camYv=0,camFz=0;
/* Kamera-Regie (Kingdom-Hearts-Szenen): {p,l} feste Einstellung (dlg: solange das Gespräch läuft, d: Dauer), {from,to:'player',d} Kameraflug zur Spielerkamera */
let CAMO=null;const _co=new T.Vector3(),_cl=new T.Vector3();
function setCam(o){CAMO=Object.assign({t:0},o);if(o.from){camPos.set(...o.from.p);camTarget.set(...o.from.l)}}
function snapCam(){CAMO=null;camTarget.set(pl.x,pl.y+1.55,pl.z);camPos.set(pl.x+Math.sin(camYaw)*camDist,pl.y+4,pl.z+Math.cos(camYaw)*camDist)}
function updateCamera(dt){
  if(CAMO){const o=CAMO;o.t+=dt;if((o.dlg&&!dlg.on&&o.t>.3)||(o.d&&o.t>=o.d&&!(o.hold&&dlg.on)))CAMO=null;else if(!o.from){if(o.drift){o.p[0]+=o.drift[0]*dt;o.p[1]+=o.drift[1]*dt;o.p[2]+=o.drift[2]*dt}_co.set(...o.p);_cl.set(...o.l);const k=1-Math.exp(-4*dt);camPos.lerp(_co,k);camTarget.lerp(_cl,k);camera.position.copy(camPos);camera.lookAt(camTarget);return}
    else{const k=Math.min(1,o.t/o.d),e=k*k*(3-2*k),cp=Math.cos(camPitch),dist=camDist;_co.set(pl.x+Math.sin(camYaw)*cp*dist,pl.y+1.55+Math.sin(camPitch)*dist,pl.z+Math.cos(camYaw)*cp*dist);_cl.set(pl.x,pl.y+1.55,pl.z);
      camPos.set(...o.from.p).lerp(_co,e);camTarget.set(...o.from.l).lerp(_cl,e);camera.position.copy(camPos);camera.lookAt(camTarget);return}}
  /* Verfolgerkamera wie Kingdom Hearts: ohne Kamera-Eingabe dreht sie sich beim Laufen sanft hinter Zotik (nicht beim Zurücklaufen),
     Zielerfassung rahmt Zotik und Ziel gemeinsam ein, Ziel-Taste ohne Gegner setzt die Kamera hinter Zotik zurück */
  const LK=X.lock&&!X.lock.dead?X.lock:null;
  /* Innenräume wie bei KH (Häuser, Vorhallen, Höhlen, Ruinen): Kamera näher und steiler, richtet sich an den Raumachsen aus, Blick leicht zur Raummitte */
  const IN=mode==='play'&&!naut.on&&(inH||X.dun||(WLD&&WLD.cave)||pl.z>300)?(inH?{a:Math.atan2(inH.s,inH.c),x:inH.x,z:inH.z,r:Math.max(inH.w,inH.d)}:{a:0,x:null,z:null,r:12}):null;
  camInK+=((IN?1:0)-camInK)*Math.min(1,dt*3);const inPit=.42+(inH?.4:.26)*camInK,axis=y=>IN?IN.a+Math.round((y-IN.a)/(Math.PI/2))*(Math.PI/2):y;
  if(camRecT>time){camYaw+=ang(camYaw,pl.face+Math.PI)*Math.min(1,dt*10);camPitch+=(inPit-camPitch)*Math.min(1,dt*8)}
  let yv=0;if(camRecT>time);
  else if(!LK&&mode==='play'&&!drag&&!menuOpen&&!dlg.on&&time-camIn>.9&&!pl.clb&&!pl.flow&&!naut.on){
    if(pl.mv>.3){const d=ang(camYaw,axis(Math.atan2(-pl.vx,-pl.vz)));
      if(Math.abs(d)<2.3)yv=d*(IN?1.3:.75)*Math.min(1,pl.mv)*(.3+Math.min(1,Math.abs(Math.sin(d))*1.5))}
    else if(IN&&time-camIn>1.6)camYaw+=ang(camYaw,axis(camYaw))*Math.min(1,dt*1.2);   /* im Stand: sanft auf die nächste Raumachse */
    if(time-camIn>2.2||(IN&&camPitch<inPit-.05))camPitch+=(inPit-camPitch)*Math.min(1,dt*(IN?2:.7))}
  camYv+=(yv-camYv)*(1-Math.exp(-5*dt));if(LK||drag||time-camIn<.05)camYv=0;camYaw+=camYv*dt;   /* Nachführung läuft weich an und aus */
  /* Große Bosse wie bei KH: Kamera geht tief und blickt nach oben, damit der ganze Gegner ins Bild passt */
  {const calm=mode==='play'&&!LK&&!pl.air&&pl.mv<.05&&pl.atk<0&&!menuOpen&&!dlg.on&&!X.bi&&!(boss&&boss.awake&&!boss.dead)&&!E.some(e=>!e.dead&&e.st==='chase'&&Math.hypot(e.x-pl.x,e.z-pl.z)<20)&&!IN?1:0;camCalm+=((calm&&time-camCalmT>2.5?1:0)-camCalm)*Math.min(1,dt*(calm?.7:4));if(!calm)camCalmT=time}   /* ruhige Szene: nach 2,5 s im Stand sinkt die Kamera sanft etwas ab und rückt heran – mehr Tiefe, sobald es losgeht sofort wieder normal */
  let ibk=0,ibp=0;if(X.bi){const bi=X.bi;bi.t+=dt;if(bi.e.dead||bi.t>2.6||mode!=='play')X.bi=null;else{const pr=bi.t/2.6;ibk=Math.sin(Math.PI*Math.min(1,pr)),ibk=Math.min(1,ibk*1.6);ibp=-.2+.35*pr}}   /* Boss-Auftritt: Fahrt von unten nach oben, Boss ganz im Bild, danach weich zurück */
  const BG=X.bi?X.bi.e:LK||(boss&&boss.awake&&!boss.dead&&Math.hypot(boss.x-pl.x,boss.z-pl.z)<26?boss:null),bh=BG?tallOf(BG):0,big=bh>3.4||ibk>0;
  camBigK+=((ibk>0?1:big?(LK?1:.6):0)-camBigK)*Math.min(1,dt*(ibk>0?5:2.5));
  let ty=pl.y+1.55,tx=pl.x,tz=pl.z,lkD=0,lkP=0;
  if(LK){const ex=LK.x-pl.x,ez=LK.z-pl.z,ed=Math.hypot(ex,ez),k=Math.min(.4,ed*.05);tx+=ex*k;tz+=ez*k;{const so=1.1*clamp((7-ed)/4,0,1)/(ed||1);tx+=-ez*so;tz+=ex*so}   /* Ziel nah: Blick leicht seitlich, damit Zotik und Gegner nebeneinander im Bild stehen */
    ty=lerp(ty,LK.m.root.position.y+1.2*(LK.d.sc||1),k*.7);lkD=clamp((ed-4)*.28,0,5)+Math.max(0,(LK.d.sc||1)-1.4)*1.6;lkP=.05}
  {let n=0,cx=0,cz=0;if(mode==='play'&&!IN&&!naut.on&&!dlg.on)for(const e of E){if(e.dead||e.boss||e.fixed)continue;if(Math.hypot(e.x-pl.x,e.z-pl.z)<12&&(e.st==='chase'||e.st==='wind'||e.st==='rec')){n++;cx+=e.x;cz+=e.z}}
    camFight+=((n?1:0)-camFight)*Math.min(1,dt*(n?2.2:1.1));if(n&&camFight>.01&&!LK&&!camBigK){tx=lerp(tx,cx/n,.14*camFight);tz=lerp(tz,cz/n,.14*camFight)}
    ty+=camFight*(innerHeight>innerWidth?.75:.25)}   /* Kampf: Kamera näher und tiefer, Gegnergruppe im Bild, im Hochformat Zotik über den Tasten */
  if(camBigK>.01&&BG){const top=BG.m.root.position.y+bh*.62;ty=lerp(ty,Math.max(ty,top),.6*camBigK);lkD+=Math.min(6,bh*.45)*camBigK}
  if(ibk>0&&BG)camYaw+=ang(camYaw,Math.atan2(pl.x-BG.x,pl.z-BG.z))*Math.min(1,dt*5*ibk);
  if(ibk>0&&BG){tx=lerp(tx,(tx+BG.x)/2,ibk*.8);tz=lerp(tz,(tz+BG.z)/2,ibk*.8);ty=lerp(ty,BG.m.root.position.y+bh*.5,ibk);lkD+=Math.min(9,bh*.9+2)*ibk}
  if(IN&&IN.x!=null){tx=lerp(tx,IN.x,.22*camInK);tz=lerp(tz,IN.z,.22*camInK)}
  {const k=1-Math.exp(-(LK?8:14)*dt),ky=1-Math.exp(-(LK?8:pl.air&&!pl.flow&&!naut.on?(pl.vy>0?3.2:7):10)*dt);camTarget.x+=(tx-camTarget.x)*k;camTarget.z+=(tz-camTarget.z)*k;camTarget.y+=(ty-camTarget.y)*ky}   /* Sprünge und Stufen: Kamera hüpft nicht mit */
  {const fz=(pl.dash>0?5:0)+Math.max(0,pl.mv-1)*6+(naut.on?Math.min(8,Math.hypot(pl.vx,pl.vz)*.4):0);WX.update(dt);camFz+=(fz-camFz)*(1-Math.exp(-(fz>camFz?14:5)*dt));const fv=(camera.aspect<.8?70:58)+camFz-WX.fov+((inH||mwRoom())?11+Math.max(0,.7-camK)*14:0);if(Math.abs(camera.fov-fv)>.03){camera.fov=fv;camera.updateProjectionMatrix()}}
  const MR=mode==='play'?mwRoom():null,cpt=lerp(Math.max(.04,(X.dun&&WLD&&WLD.hall?Math.max(camPitch,.74):MR?Math.max(.3,Math.min(camPitch,.36)):camPitch)+lkP),-.12+ibp*ibk,camBigK)-.07*camCalm-.05*camFight,cp=Math.cos(cpt),dist=lerp(camDist,Math.min(MR?4.4:camDist,camInR=IN?(inH?clamp(IN.r*.6,4.6,6.2):6.2):camInR),camInK)+lkD+(WLD&&WLD.mw&&WLD.mw.camAdd?WLD.mw.camAdd(pl.x,pl.z):0)+pl.mv*.5-.5*camCalm-1.5*camFight+(boss&&boss.awake&&!boss.dead?2.5:0)+(naut.on&&nAir()?9:0);   /* Luftschiff: Kamera weiter weg, sonst verdeckt der Ballon die Sicht */
  _cp.set(camTarget.x+Math.sin(camYaw)*cp*dist,camTarget.y+Math.sin(cpt)*dist,camTarget.z+Math.cos(camYaw)*cp*dist);
  let kFree=X.dun?.22:1;for(let k=1;k>=.22;k-=.13){const px=lerp(camTarget.x,_cp.x,k),pz=lerp(camTarget.z,_cp.z,k),py=lerp(camTarget.y,_cp.y,k);let hit=false;if(py<hgt(px,pz)+6.5){for(let i=0;i<COL.length;i++){const c=COL[i],dx=px-c.x,dz=pz-c.z,m=c.r+.7;if(dx*dx+dz*dz<m*m){hit=true;break}}if(!hit&&!inH)for(let i=0;i<CAMCOL.length;i++){const c=CAMCOL[i],dx=px-c.x,dz=pz-c.z,m=c.r+.7;if(dx*dx+dz*dz<m*m){hit=true;break}}}if(!hit&&X.dun)for(const q of CAMQ)if(WLD.blocked(px+q[0],pz+q[1])){hit=true;break}if(!hit){kFree=k;break}}
  camK+=(kFree-camK)*(kFree<camK?1-Math.exp(-18*dt):1-Math.exp(-2.5*dt));
  {const k=camK;_cp.set(lerp(camTarget.x,_cp.x,k),lerp(camTarget.y,_cp.y,k)+(1-k)*1.2,lerp(camTarget.z,_cp.z,k))}
  /* Im Haus bleibt die Kamera im Raum (wie bei Kingdom Hearts): Strecke zum Spieler kürzen, bis sie innerhalb der Wände und unter der Decke liegt */
  const RH=inH||mwRoom();if(RH&&mode==='play'&&!naut.on){const H=RH,hx=H.w/2-.4,hz=H.d/2-.4,top=H.y+H.h-.35,tx0=camTarget.x,ty0=camTarget.y,tz0=camTarget.z,ex0=_cp.x-tx0,ez0=_cp.z-tz0;
    const reach=o=>{const c=Math.cos(o),sn=Math.sin(o),ex=tx0+ex0*c-ez0*sn,ez=tz0+ex0*sn+ez0*c;for(let k=1;k>=0;k-=.05){const px=tx0+(ex-tx0)*k,pz=tz0+(ez-tz0)*k,py=ty0+(_cp.y-ty0)*k,dx=px-H.x,dz=pz-H.z,lx=dx*H.c-dz*H.s,lz=dx*H.s+dz*H.c;if(Math.abs(lx)<hx&&Math.abs(lz)<hz&&py<top)return[k,ex,ez]}return[0,ex,ez]};
    /* ist hinter dem Spieler zu wenig Platz, schwenkt die Kamera weich zur Seite, wo mehr Raum ist */
    let bo=0,bk=reach(0)[0];if(bk<.75)for(const o of [.45,-.45,.9,-.9,1.35,-1.35]){const r=reach(o)[0];if(r>bk+.12){bk=r;bo=o}}
    camInOff+=(bo-camInOff)*Math.min(1,dt*3);const [kk,ex,ez]=reach(camInOff);
    _cp.set(tx0+(ex-tx0)*kk,Math.min(top,ty0+(_cp.y-ty0)*kk+.25*(1-kk)),tz0+(ez-tz0)*kk)}
  else camInOff*=.9;
  const gh=hgt(_cp.x,_cp.z)+1.1;if(_cp.y<gh)_cp.y=gh;
  camPos.lerp(_cp,1-Math.exp(-16*dt));camera.position.copy(camPos);
  {const nr=mode==='play'&&!IN&&!naut.on&&!dlg.on?1:.2;if(camera.near!==nr){camera.near=nr;camera.updateProjectionMatrix()}}   /* Laternen und Schilder direkt vor der Linse verdecken nichts */
  if(window.__camHook)window.__camHook(camera);   /* nur für Tests/Fotos (?debug) */
  if(camShake>0){camShake=Math.max(0,camShake-dt*1.8);if(!WX.calm){camera.position.x+=(Math.random()-.5)*camShake*.5;camera.position.y+=(Math.random()-.5)*camShake*.5}}
  camAir+=((naut.on&&nAir()?6:0)-camAir)*(1-Math.exp(-4*dt));camera.lookAt(camTarget.x,camTarget.y+camAir,camTarget.z);if(window.__camLook)camera.lookAt(...window.__camLook);   /* Luftschiff sitzt im unteren Bilddrittel, der Blick nach vorn bleibt frei */
}
/* HUD */
let lh=-1,lm=-1,lx=-1,ll=-1,lp=-1,lc=[];
const eb=[];for(let i=0;i<6;i++){const d=document.createElement('div');d.className='eb';d.hidden=true;d.innerHTML='<i></i><u></u><span class="ew"></span>';fxL.appendChild(d);eb.push(d)}
let lo1=-1,lo2=-1;
function updateHud(){
  const h=Math.round(S.hp),m=Math.floor(S.mp);
  if(h!==lh){lh=h;$('hpb').style.width=(S.hp/maxHp()*100)+'%';$('hpt').textContent=h+' / '+maxHp()}
  if(m!==lm){lm=m;$('mpb').style.width=(S.mp/maxMp()*100)+'%';$('mpt').textContent=m+' / '+maxMp()}
  if(S.xp!==lx||S.lvl!==ll){lx=S.xp;ll=S.lvl;$('xpb').style.width=(S.xp/xpNeed()*100)+'%';$('plv').textContent='Lv. '+S.lvl}
  if(S.potions!==lp){lp=S.potions;$('potn').textContent=S.potions}
  const cds=[['sk1',pl.cd.s1,2.6],['sk2',pl.cd.s2,2.8],['sk3',pl.cd.s3,1.5]];
  cds.forEach((c,i)=>{const v=c[1]>0?c[1]/c[2]:0;if(Math.abs((lc[i]||0)-v)>.01){lc[i]=v;$(c[0]).querySelector('.cd').style.transform=`scaleY(${v})`}});
  const o1=S.mp<18?.55:1,o2=S.mp<22?.55:1;if(o1!==lo1){lo1=o1;$('sk1').style.opacity=o1}if(o2!==lo2){lo2=o2;$('sk2').style.opacity=o2}
  let k=0;
  for(const e of E){if(k>=eb.length)break;if(e.dead||e.boss||(e.barT<=0&&e!==X.lock))continue;const s=toScreen(e.x,e.m.root.position.y+1.9*e.d.sc,e.z);if(!s)continue;const d=eb[k++];d.hidden=false;d.style.left=s[0]+'px';d.style.top=s[1]+'px';d.firstChild.style.width=Math.max(0,e.hp/e.max*100)+'%';d.children[1].style.width=(e.brk>0?100:Math.min(100,e.bg||0))+'%';d.classList.toggle('brk',e.brk>0);const w=(e.lv?'Lv.'+e.lv+' ':'')+EL[weakOf(e)][0];if(d.lastChild.textContent!==w)d.lastChild.textContent=w}
  for(;k<eb.length;k++)eb[k].hidden=true;KZ.update();
  if(boss&&boss.awake&&!boss.dead){$('bossb').style.width=Math.max(0,boss.hp/boss.max*100)+'%';$('bossk').style.width=(boss.brk>0?100:Math.min(100,boss.bg||0))+'%';$('boss').classList.toggle('brk',boss.brk>0);const w='Schwäche: '+EL[weakOf(boss)].join(' ');if($('bossw').textContent!==w)$('bossw').textContent=w}
}
/* Kampf lesbar machen: Rolle über dem Gegner (Stürmer, Schütze, Brocken), Ansage vor dem Schlag mit ablaufendem Ring, Taumeln, Zielmarkierung */
const KZ=(()=>{const st=document.createElement('style');st.textContent='.kz{position:absolute;transform:translate(-50%,-100%);pointer-events:none;text-align:center;font-size:17px;line-height:1;text-shadow:0 1px 3px #000;z-index:3}.kz b{display:block;font:800 12px/1.1 system-ui;color:#fff;opacity:.92;letter-spacing:.03em;margin-top:1px}.kz .w{display:none;width:32px;height:32px;margin:0 auto 2px;border-radius:50%;color:#fff;font:900 20px/32px system-ui;background:conic-gradient(#ff3050 var(--p,0%),rgba(255,48,80,.28) 0);box-shadow:0 0 14px #ff3050;animation:kzp .26s infinite alternate}.kz.wn .w{display:block}.kz.wn .i{display:none}@keyframes kzp{to{transform:scale(1.2)}}.kzl{position:absolute;width:58px;height:58px;margin:-29px 0 0 -29px;border-radius:50%;border:3px dashed #ffe27a;box-shadow:0 0 12px #ffcf4a;pointer-events:none;animation:kzr 3.2s linear infinite;z-index:2}.kzl:after{content:"";position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px;border-radius:50%;background:#ffe27a}@keyframes kzr{to{transform:rotate(360deg)}}';document.head.appendChild(st);
  const L=document.createElement('div');L.className='kzl';L.hidden=true;fxL.appendChild(L);const P=[];for(let i=0;i<8;i++){const d=document.createElement('div');d.className='kz';d.hidden=true;d.innerHTML='<div class="w">!</div><span class="i"></span><b></b>';fxL.appendChild(d);P.push(d)}
  const role=e=>e.d.ranged?['🏹','Schütze']:(e.d.sc>1.35||e.d.mini)?['🛡️','Brocken']:['⚔️','Stürmer'];
  return{seen:{},update(){let k=0;const lk=X.lock&&!X.lock.dead?X.lock:null;
    if(mode==='play'&&!menuOpen&&!dlg.on)for(const e of E){if(k>=P.length)break;if(e.dead||e.boss||e.fixed||e.st==='idle'&&e!==lk)continue;if(Math.hypot(e.x-pl.x,e.z-pl.z)>16)continue;const sc=e.d.sc||1,s=toScreen(e.x,e.m.root.position.y+2.15*sc,e.z);if(!s)continue;const d=P[k++],r=role(e),wn=e.st==='wind'&&e.atk,br=e.brk>0;d.hidden=false;d.style.left=s[0]+'px';d.style.top=s[1]+'px';d.classList.toggle('wn',!!wn);if(wn)d.firstChild.style.setProperty('--p',Math.min(100,e.atk.t/Math.max(.1,e.atk.dur)*100)+'%');
      const ic=d.children[1],tx=br?'💫':r[0];if(ic.textContent!==tx)ic.textContent=tx;if(!KZ.seen[e.k])KZ.seen[e.k]=time;const lb=br?'Taumelt':(time-KZ.seen[e.k]<4?r[1]:'');if(d.lastChild.textContent!==lb)d.lastChild.textContent=lb}
    for(;k<P.length;k++)P[k].hidden=true;
    if(lk&&mode==='play'&&!menuOpen&&!dlg.on){const s=toScreen(lk.x,lk.m.root.position.y+1.45*(lk.d.sc||1),lk.z);if(s){L.hidden=false;L.style.left=s[0]+'px';L.style.top=s[1]+'px';const z=Math.max(.55,Math.min(1.2,(lk.d.sc||1)*.7));L.style.width=L.style.height=58*z+'px';L.style.margin=-29*z+'px 0 0 '+-29*z+'px'}else L.hidden=true}else L.hidden=true}}})();
/* Gegner halten Körperabstand zu Zotik (sonst stehen sie im Bild in ihm) */
function sepE(){if(mode!=='play')return;for(const e of E){if(e.dead||e.boss||e.ay>0||e.brk>0||e.st==='rec')continue;const dx=e.x-pl.x,dz=e.z-pl.z,d=Math.hypot(dx,dz),m=.8*(e.d.sc||1)+.55;if(d<m&&d>.01){const f=(m-d)*.18;e.x+=dx/d*f;e.z+=dz/d*f}}}
/* Minimap */
const mm=$('mm'),mx=mm.getContext('2d');let MBG=(function(){const c=document.createElement('canvas');c.width=260;c.height=310;const x=c.getContext('2d'),im=x.createImageData(260,310);
  for(let j=0;j<310;j++)for(let i=0;i<260;i++){const wx=i-130,wz=j-234,h=hgt(wx,wz),dv=Math.hypot(wx,wz),da=Math.hypot(wx-ARENA.x,wz-ARENA.z);let r=40,g=110,b=90;
    if(dv<42){r=70;g=150;b=100}if(nearPath(wx,wz,2.4)){r=170;g=150;b=105}if(da<32){r=80;g=80;b=140}if(h>6.5){r=95;g=95;b=120}if(wx<-126||wx>126||wz>74||wz<-230){r=10;g=14;b=36}
    const o=(j*260+i)*4;im.data[o]=r;im.data[o+1]=g;im.data[o+2]=b;im.data[o+3]=255}
  x.putImageData(im,0,0);return c})();
function drawMap(){
  const W=256,K=1.7;mx.clearRect(0,0,W,W);mx.save();mx.beginPath();mx.arc(128,128,126,0,7);mx.clip();mx.fillStyle='#0a1230';mx.fillRect(0,0,W,W);
  mx.translate(128,128);mx.rotate(camYaw);mx.scale(K,K);mx.translate(-pl.x,-pl.z);
  if(MBG.ow)mx.drawImage(MBG,...MBG.ow);else mx.drawImage(MBG,-130,-234);drawOb(mx);
  mx.fillStyle='#ffc861';for(const n of NPC){mx.beginPath();mx.arc(n.x,n.z,n.spr.visible?3:1.8,0,7);mx.fill()}
  mx.fillStyle='#6aff9a';for(const h of herbs){if(!S.got[h.id]){mx.beginPath();mx.arc(h.x,h.z,1.8,0,7);mx.fill()}}
  mx.fillStyle='#ff5a6e';for(const e of E){if(e.dead||Math.hypot(e.x-pl.x,e.z-pl.z)>60||(e.boss&&!e.awake&&Math.hypot(e.x-pl.x,e.z-pl.z)>40))continue;mx.beginPath();mx.arc(e.x,e.z,e.boss?4:2,0,7);mx.fill()}
  mx.fillStyle='#c8a0ff';mx.beginPath();mx.arc(0,-150,3,0,7);mx.fill();
  if(MP.on&&MP.rp&&MP.rp.on){mx.fillStyle='#8fd4ff';mx.strokeStyle='#fff';mx.lineWidth=1;mx.beginPath();mx.arc(MP.rp.x,MP.rp.z,3.4,0,7);mx.fill();mx.stroke()}
  mx.translate(pl.x,pl.z);mx.rotate(Math.PI-pl.face);mx.scale(1/K,1/K);mx.fillStyle='#fff';mx.strokeStyle='#e8731c';mx.lineWidth=2;mx.beginPath();mx.moveTo(0,-11);mx.lineTo(7,8);mx.lineTo(0,4);mx.lineTo(-7,8);mx.closePath();mx.fill();mx.stroke();
  mx.restore();
  mx.fillStyle='#fff';mx.font='bold 17px Fredoka,sans-serif';mx.textAlign='center';mx.fillText('N',128+Math.sin(camYaw)*112,134-Math.cos(camYaw)*112+0);
}
const ZN={village:['Lunaris','Dorf am Mondblick'],forest:['Mondwald','Hier summt der Boden'],cave:['Risshöhle','Hüter des Risses'],ruin:['Werkzeug-Ruine','Ein Rätsel aus alter Zeit']};
function checkZone(){const z=zoneAt(pl.x,pl.z);if(z!==curZone){const first=!curZone;curZone=z;const zt=(WLD?WLD.zn:ZN)[z]||(WLD&&WLD.zn.wild)||ZN.village;$('zone').textContent=zt[0];banner(zt[0],zt[1]);
  if(MP.role==='guest')mpSend({t:'zn',z});else zoneEvent(z);if(!first)saveGame(true)}}
/* Innenräume der Märchenwelten (Türme, Hallen, Kajüten, Salons bei z≈330): wie ein Haus behandeln, damit Kamera und Felli im Raum bleiben */
let _rmO=null;function mwRoom(){if(pl.z<300||!_mw||!_mw.cur||!_mw.cur.rooms)return null;for(const r of _mw.cur.rooms)if(Math.abs(pl.x-r.x)<r.hw+.6&&Math.abs(pl.z-r.z)<r.hd+.6){const o=_rmO&&_rmO.r===r?_rmO:(_rmO={r,x:r.x,z:r.z,w:2*(r.hw+.45),d:2*(r.hd+.45),c:1,s:0,y:0,h:r.H||4});return o}return null}
function updateFelli(dt){fel.t+=dt;const tx=pl.x-Math.sin(pl.face)*2.2+Math.cos(pl.face)*1.4,tz=pl.z-Math.cos(pl.face)*2.2-Math.sin(pl.face)*1.4,d=Math.hypot(tx-fel.x,tz-fel.z);
  if(d>.4){const sp=Math.min(d*3,9);fel.x+=(tx-fel.x)/d*sp*dt;fel.z+=(tz-fel.z)/d*sp*dt}if(d>14){fel.x=tx;fel.z=tz}{const R=mwRoom();if(R){const lx=R.w/2-.8,lz=R.d/2-.8;fel.x=Math.max(R.x-lx,Math.min(R.x+lx,fel.x));fel.z=Math.max(R.z-lz,Math.min(R.z+lz,fel.z))}}
  const hop=d>.6?Math.abs(Math.sin(fel.t*9))*.35:Math.sin(fel.t*2)*.03;felli.root.position.set(fel.x,hgt(fel.x,fel.z)+hop,fel.z);felli.root.rotation.y=Math.atan2(pl.x-fel.x,pl.z-fel.z);if(felli.mx){felli.root.position.y=hgt(fel.x,fel.z);felliAnim(dt,d>.6)}else felli.body.scale.set(1+hop*.2,1-hop*.15,1+hop*.2)}

function update(dt){KK.update(dt,camera.position);NAT.update(dt,camera.position);if(mode==='play'&&!inH&&!X.dun&&!naut.on){const tp={x:pl.x,y:pl.y+1.2,z:pl.z};NAT.occlude(dt,camera.position,tp);const kt=KITS[curCh];if(kt)kt.occlude(dt,camera.position,tp)}if(PHY)PHY.step(dt,pl);if(X.sea){SBX().update(dt);dlgTick(dt);return}LF().update(dt);owEdge(dt);if(curCh===1&&!WLD&&!X.owSign1&&mode==='play'){X.owSign1=1;owSign(1,3.2,13)}if(WLD&&WLD.tick&&mode==='play')WLD.tick(dt);
  updNaut(dt);if(mode==='play'&&!dlg.on){NZ().update(dt,time);EPX().update(dt,time)}const frozen=dlg.on;S.t=(S.t||0)+dt;
  updatePlayer(dt);updHouses(dt);zonesUpd(dt);worldRuleUpd(dt);
  if(MP.on){
    if(MP.role==='host'){const r=MP.rp,rOn=!!(r&&r.on);for(const e of E){const dd=Math.abs(e.x-pl.x)+Math.abs(e.z-pl.z);if(dd<160||e.boss||(rOn&&Math.abs(e.x-r.x)+Math.abs(e.z-r.z)<160))updEnemyMP(e,dt)}updateProjs(dt);if(!frozen)updCmp(dt);mpAoe()}
    else{for(const e of E)updEnemy(e,dt);updateProjs(dt);if(!frozen)updCmp(dt);if(boss&&boss.dummy)boss=MP.hb||null}}
  else if(!frozen){for(const e of E){const dd=Math.abs(e.x-pl.x)+Math.abs(e.z-pl.z);if(dd<160||e.boss)updEnemyC(e,dt)}updateProjs(dt);updCmp(dt)}
  extUpdate(dt,frozen);if(CB.n){CB.t-=dt;if(CB.t<=0)comboEnd()}updateNpcs(dt);sepE();extFelli(dt,frozen);if(acN>0&&(acT-=dt)<=0){acN--;acT=5;autoCol()}animPlayer(dt);dlgTick(dt);updateCamera(dt);
  moonL.position.set(pl.x+LDIR.x*100,pl.y+LDIR.y*100,pl.z+LDIR.z*100);moonL.target.position.set(pl.x,pl.y,pl.z);LI.on=mode==='play'&&!inH&&!X.sea&&!naut.on;LI.update(camera,pl,hgt,E);TF.update(dt,pl,hgt,camera);
  updateHud();extHud(dt);checkZone();drawMapT+=dt;if(drawMapT>(TOUCH?.1:.05)){drawMapT=0;drawMap()}
  autoT+=dt;if(autoT>25){autoT=0;if(!pl.dead)saveGame(true)}
}
let drawMapT=0;
/* Titelbild: Kamera kreist um Zotik */
function titleCam(dt){const a=Math.sin(time*.1)*.7;fox.root.position.set(0,hgt(0,12),12);fox.root.rotation.y=a+.45;animFox(fox,time,0,-1);fox.backSword.visible=true;
  camera.position.set(Math.sin(a)*6.2,hgt(0,12)+1.9,12+Math.cos(a)*6.2);camera.lookAt(0,hgt(0,12)+1.5,12);if(innerWidth/innerHeight>1.3)camera.translateX(2.2);moonL.position.set(MOON_DIR.x*100,MOON_DIR.y*100,12+MOON_DIR.z*100);moonL.target.position.set(0,0,12);auraL.position.set(0,2.5,12);
  felli.root.position.set(1.6,hgt(1.6,13),13);felli.root.rotation.y=-.8;
  for(const n of NPC){n.P.root.rotation.y=n.face;animHuman(n.P,time+n.t,0)}}
function creatorCam(dt){const y=hgt(0,12);fox.root.position.set(0,y,12);fox.root.rotation.y=cr.rot;animFox(fox,time,0,-1);fox.backSword.visible=true;
  const asp=innerWidth/innerHeight;camera.position.set(0,y+1.15,12+(asp<.8?4.6:3.5));camera.lookAt(0,y+.95,12);if(asp>1.3)camera.translateX(1.1);else camera.translateY(-.55);moonL.position.set(MOON_DIR.x*100,MOON_DIR.y*100,12+MOON_DIR.z*100);moonL.target.position.set(0,0,12);auraL.position.set(0,2.5,12);felli.root.position.set(1.4,hgt(1.4,11),11);felli.root.rotation.y=-.5;for(const n of NPC){n.P.root.rotation.y=n.face;animHuman(n.P,time+n.t,0)}}
function bootDone(){const L=$('load');if(!L)return;setTimeout(()=>{L.classList.add('done');setTimeout(()=>L.remove(),650)},Math.max(0,1500-performance.now()))}
/* Titel: Uhrzeit und Controller-Anzeige wie auf einer Konsole */
{const tick=()=>{const c=$('tclk');if(c){const d=new Date();c.textContent=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}const g=$('tpad');if(g){let on=false;try{on=[...navigator.getGamepads()].some(Boolean)}catch(e){}g.hidden=!on}};tick();setInterval(tick,15000);addEventListener('gamepadconnected',tick);addEventListener('gamepaddisconnected',tick)}
function frame(now){
  requestAnimationFrame(frame);skyMat.uniforms.uTm.value=now/1000;const rdt=(now-lastT)/1000;let dt=Math.min(rdt,.05);lastT=now;
  if(!MP.on){if(hitStop>0){hitStop-=rdt;dt*=.04}else if(slowT>0){slowT-=rdt;dt*=.4}}
  time+=dt;qualityTick(rdt);if(menuOpen)mnPad(now);
  for(const o of animObjs)o.fn(time,dt);
  if(mode==='flight'){FL.update(dt);FL.render();if(first){first=false;bootDone()}return}
  if(mode==='pix'){PX().frame(rdt);return}if(mode==='ride'){RIDEX().frame(rdt);return}
  if(mode==='title')titleCam(dt);else if(mode==='creator')creatorCam(dt);else if(_fo&&_fo.on){try{_fo.tick(dt)}catch(e){console.error('[Zotik]',e)}}else if(!menuOpen||MP.on){try{update(dt)}catch(e){if(!frame.err||time-frame.err>5){frame.err=time;console.error('[Zotik]',e)}}}
  if(MP.net)mpTick(dt);
  ffMat.uniforms.t.value=time;ffMat.uniforms.cen.value.set(camTarget.x||0,(camTarget.y||2)-1.5,camTarget.z||12);ffMat.uniforms.k.value=innerHeight*.6;
  if(AC&&sndOn)AMB(AC,master,curCh,mode==='play'&&!WLD?.cave);else if(AC)AMB(AC,master,curCh,false);
  {const a=PROFILES[GFX].amb,sc=mode==='play'||mode==='title'?(a<0?[1,.8,.5,.25][qLv]:a):0;RAYU(time,camTarget.x||0,(camTarget.y||2)-1.5,camTarget.z||12,sc)}
  {const a=PROFILES[GFX].amb;POL.update(time,camTarget.x||0,(camTarget.y||2)-1.5,camTarget.z||12,innerHeight,mode==='play'||mode==='title'?(a<0?[1,.8,.5,.25][qLv]:a):0)}
  if((!menuOpen||MP.on)&&!(_fo&&_fo.on)){updParticles(dt);FXH.update(dt);MFX.update(dt)}
  if(++shN>=QSH[qLv]){shN=0;renderer.shadowMap.needsUpdate=true}
  zfTick(dt);if(FSI)FSI.tick(time,[75,65,55,45][qLv]);
  if(!frame.off)post.render(dt);   /* frame.off: nur für automatische Tests (?debug) */
  if(first){first=false;bootDone()}
}
let lastT=performance.now(),first=true;

/* ================= Start ================= */
function begin(isNew){autoColNow();if(!WLD){if(!JP1)JP1=jumpPath(1);NQ.enter(1)}for(const c of chests)if(c.py!==undefined)c.m.visible=!S.chests[c.id];
  initAudio();mode='play';$('title').hidden=true;$('hud').hidden=false;
  $('creator').hidden=true;applyCos(S.cos);
  if(S.stage>=8&&!S.fl.naut)S.fl.naut=1;   /* ältere Spielstände: Nautilux nachreichen */
  sx();switchWorld(S.ch||1);if(!WLD)ensureBoss2();if(!BRK.length&&(S.ch||1)===1)brkScatter(1);
  pl.x=S.x;pl.z=S.z;pl.y=hgt(pl.x,pl.z);pl.face=S.ry;pl.dead=false;pl.vx=pl.vz=0;camYaw=pl.face+Math.PI;camTarget.set(pl.x,pl.y+1.5,pl.z);camPos.set(pl.x,pl.y+4,pl.z+8);sndOn=S.snd!==false;if(master)master.gain.value=sndOn?.85:0;$('mSound').textContent=sndOn?'🔊 Ton an':'🔇 Ton aus';
  fel.x=pl.x+2;fel.z=pl.z+2;syncParty();if(S.ng)for(const e of E)e.hp=e.max=Math.round(e.d.hp*(1+.5*S.ng));
  if(FROM_BUNT&&!isNew){FROM_BUNT=false;if((S.ch||1)===1){pl.x=-8;pl.z=-15.5;pl.y=hgt(pl.x,pl.z);pl.face=Math.PI;camYaw=pl.face+Math.PI;camTarget.set(pl.x,pl.y+1.5,pl.z);camPos.set(pl.x,pl.y+4,pl.z+8);setTimeout(()=>toast('🏝️ Willkommen zurück aus der Bunten Insel!'),700)}else setTimeout(()=>toast('🏝️ Willkommen zurück! Das grüne Tor zur Bunten Insel steht in Lunaris.'),700)}else FROM_BUNT=false;
  /* Weltzustand laden */
  for(const c of chests)c.m.visible=!S.chests[c.id];
  if(S.boss&&boss&&boss.k!=='orun'){boss.dead=true;boss.m.root.visible=false;boss.tel.visible=false}
  curZone='';refreshQuest();updateHud();
  $('fade').style.opacity=1;setTimeout(()=>{$('fade').style.opacity=0},60);
  if(isNew){setTimeout(()=>{banner('Kapitel 1','Lunaris · Der erste Riss');setTimeout(()=>cutscene('LUN_FUTURE',()=>cutscene('LUN_DREAM',()=>say([['Zotik','Dieser Ort ... er fühlt sich anders an. Als würde die Welt atmen ... oder etwas anderes.'],['Felli','Pip! Pip pip!'],['Zotik','Hörst du es auch, Felli? Da ist ein leises Summen im Boden. Ich frage Mira, sie weiß bestimmt mehr.']]))),2400)},500)}
  saveGame(true);
}
function ensureBoss2(){if(S.stage>=6&&!S.boss)ensureBoss();else if(S.boss&&!S.orun&&S.stage<=6)spawnOrun()}
/* ================= Kapitel 2–10: Daten ================= */
/* sky: [oben, mitte, Horizont, Polarlicht, Mondglanz] · fog:[Farbe,Dichte] · pal: Boden-Farben · A/B/M/X: Gegner (Name, LP, Schaden, Farbe) */
const V=(cloth,cloth2,hair,o)=>Object.assign({cloth,cloth2,hair,sc:1},o||{});
const CHP={
2:{name:'Elaris',sub:'Der Wald, der sich erinnert',at:'im Forschungsviertel',hubN:'Forschungsviertel',wildN:'Der lebende Wald',depthN:'Turm der Erinnerung',
  sky:[[.02,.1,.14],[.08,.4,.38],[.62,.9,.7],[.3,.9,.5],[.35,.9,.6]],moon:0xe0ffd8,fog:[0x3a9a86,.0058],hemi:[0xa8f0c8,0x1a4a34,.78],lite:[0xe6ffe0,1.25],stars:1,expo:1.05,
  pal:{g1:0x3aa050,g2:0x1c6a48,path:0x8a7a50,arena:0x2a5a4a,rock:0x5a6a5a},hub:[0xd8e8c0,0xc0d8a8,0x3a8a50,0x5a7a40],
  trees:['broad','broad','mush'],leaf:[0x4adf8a,0x2fae7e,0x8aef6a,0x4ab8c8],trunk:0x4a3a2a,emis:0x0a4a30,grass:[0x4adf8a,0x2fb070,0x6aef9a],glowc:[0x7affc8,0x4adfa0],flow:[0xff8ac8,0xffe27a,0x9ad0ff],rift:0x66ffaa,land:'worldtree',
  elder:['Mara',V(0x7a4ac8,0x3a2a6a,0xf0d0a0)],bk:'Erinnerungsblüten',bkp:'Blüte wecken',ord:0,
  A:['Pilzling',35,7,0xff7ac8],B:['Dornenwolf',60,10,0x4a8a3a],M:['Wurzelkriecher',160,13,0x7a5a2a,'Wächter der Wurzeln'],X:['Wurzelkönigin',520,15,0x3aff7a,'Herz des lebenden Waldes'],
  d:{intro:[['Mara','Willkommen in Elaris, Zotik. Der Wald hier erinnert sich an alles, was in ihm geschieht. Und seit dem Riss in Lunaris erinnert er sich auch an Dinge, die nie passiert sind.'],['Zotik','Das Summen ... es ist auch hier. Nur viel lauter.'],['Mara','Im Wald steht der Turm der Erinnerung. Vertreibe die Gegner auf dem Weg und löse das Rätsel am Turm der Erinnerung, dann öffnet sich der Weg zur Wurzelkönigin.']],
   hint:'Der lebende Wald liegt nördlich der Stadt. Folge dem Pfad bis zum Turm der Erinnerung.',gate:[['Zotik','Der Turm leuchtet auf. Aber etwas Großes bewegt sich zwischen den Wurzeln ...'],['Felli','Pip! Pip pip!']],
   ret:[['Mara','Die Wurzelkönigin schläft wieder. Der Wald atmet ruhig. Danke, Zotik.'],['Zotik','Sie trug eine Erinnerung an den Großen Bruch, oder?'],['Mara','Ja. Und sie führt weiter: nach Valdoria, der Stadt, die niemals schläft.']],
   after:['Der Wald flüstert wieder friedlich.','Nia kommt gleich mit frischem Pilztee vorbei.'],
   folk:[['Sela',V(0xd9a050,0x6a4a28,0x2a1c16,{apron:0xffffff,hat:1,sc:.95}),['Frische Tränke! Der Wald liefert die besten Zutaten.','Bleib nicht zu lange im Dunkeln.']],['Elio',V(0x4a8ae0,0x2a3a8a,0x8a4a2a,{sc:.9}),['Pilze, die sprechen? Ich habe schon alles gesehen.','Im Turm sollen alte Erinnerungen wohnen.']],['Nia',V(0xe07ab0,0x7a3a6a,0xf0c060,{look:'nia',sc:.9}),['Ich schreibe alles auf, was der Wald erzählt.','Rovan streift draußen umher. Er kennt jeden Pfad.']]]}},
3:{name:'Valdoria',sub:'Die Stadt, die niemals schläft',at:'in der Gildenhalle',hubN:'Marktplatz',wildN:'Vergessene Kanäle',depthN:'Zisterne',
  sky:[[.03,.03,.12],[.12,.1,.32],[.8,.45,.35],[1,.6,.3],[.9,.6,.4]],moon:0xffe8d0,fog:[0x4a2a50,.0058],hemi:[0xe0b8a0,0x3a2040,.72],lite:[0xffc890,1.1],rim:.5,stars:.8,expo:1.05,
  pal:{g1:0x6a6a74,g2:0x4a4a58,path:0x9a8a6a,arena:0x3a3a5a,rock:0x5a5a6a},hub:[0xcbb8a0,0xb8a490,0xa04a3a,0x4a5a8a],
  trees:['broad','dead','tower'],leaf:[0x6a8a5a,0x4a6a4a,0x8a9a5a],trunk:0x3a2a22,emis:0x101810,grass:[0x5a7a5a,0x4a6a4a],glowc:[0xffb04a,0xff8a3a],flow:[0xffd45a,0xff8a5a],rift:0xffa040,land:'skyline',tn:60,
  elder:['Harlan',V(0x3a5a8a,0x2a2a3a,0x8a8a8a,{beard:1,wide:1.15,sc:1.05})],bk:'Schleusenventile',bkp:'Ventil öffnen',ord:0,
  A:['Kanalschleim',45,11,0x7aff4a],B:['Schleusenkrabbe',70,13,0xe0703a],M:['Rostgolem',220,16,0xb0653a,'Wächter der Zisterne'],X:['Kanalwächter',640,17,0x5ac8e0,'Hüter der Zisterne'],
  d:{intro:[['Harlan','Zotik! Die Gilde hat von dir gehört. Unter Valdoria laufen vergessene Kanäle, und seit dem Beben steigt dort das Wasser.'],['Zotik','Und dahinter wartet etwas, richtig?'],['Harlan','Ein Kanalwächter, der die Stadt vor sich selbst beschützt. Schalte die Schleusenventile richtig, dann kommst du zur Zisterne.']],
   hint:'Die vergessenen Kanäle liegen hinter dem Stadttor im Norden. Dort steht die Schleusensteuerung.',gate:[['Zotik','Das Wasser fließt ab. Der Weg zur Zisterne ist frei.'],['Felli','Pip!']],
   ret:[['Harlan','Das Wasser steht still, die Stadt ist sicher. Die Gilde schuldet dir etwas.'],['Zotik','Der Wächter wollte nur die Stadt bewahren.'],['Harlan','Weise Worte. Der nächste Riss summt im Süden: Solmera erwartet dich, die Stadt im Sand.']],
   after:['Valdoria schläft nie. Aber heute Nacht schlafen wir ruhig.','Die Gilde hat dein Wappen an die Wand gehängt.'],
   folk:[['Haldor',V(0xb85a3a,0x3a2a22,0x5a3a26,{apron:0x4a3a30,beard:1,bald:1,wide:1.25,sc:1.1,skin:0xe0a888}),['Gute Ware zu fairen Preisen, mein Freund!','Ein Heiltrank wärmt den Magen und rettet das Leben.']],['Tibor',V(0x4a6a50,0x2a3a30,0x3a2a1a,{hood:1}),['Am Kanaltor wird gemunkelt, es gäbe Schätze.','Die Kanalratten werden immer frecher.']],['Lotte',V(0xe0a0b8,0x7a4a5a,0x8a3a2a,{apron:0xffffff,sc:.9}),['Ich backe die besten Brezeln der Stadt.','Hör auf Harlan, er kennt jeden Winkel.']]]}},
4:{name:'Solmera',sub:'Wo der Sand sich erinnert',at:'in der Oase',hubN:'Oase',wildN:'Dünenmeer',depthN:'Sonnenhalle',amp:1.5,
  sky:[[.08,.06,.2],[.55,.3,.35],[1,.62,.3],[1,.7,.2],[1,.8,.4]],moon:0xfff0c0,fog:[0xc07840,.0046],hemi:[0xffd090,0x7a4a20,.88],lite:[0xffd890,1.25],rim:.8,stars:.5,expo:1.1,
  pal:{g1:0xd9b36a,g2:0xc4954a,path:0xe8d09a,arena:0xa8743a,rock:0x9a6a3a},hub:[0xf0d8a8,0xe0c088,0xc4703a,0x2a8a9a],
  trees:['cactus','cactus','palm','spire'],leaf:[0x5aa04a,0x6ab05a,0x3a8a40],trunk:0x6a4a2a,emis:0x000000,grass:[0xc8a050,0xd8b060,0xb89040],glowc:[0xffd25a,0xffa030],flow:[0xff8a4a,0xffe27a],rift:0xffc040,land:'pyramid',
  elder:['Nuri',V(0xe0a050,0x7a4a20,0x2a1c16,{hat:1,sc:.95})],bk:'Sonnenspiegel',bkp:'Spiegel ausrichten',ord:0,
  A:['Sandgeist',60,16,0xffd27a],B:['Sandskorpion',85,15,0xd0a050],M:['Sandwächter',260,19,0xc08a40,'Wächter der Sonnenhalle'],X:['Kharos',780,19,0xffa030,'Der Sandkoloss'],
  d:{intro:[['Nuri','Willkommen an der Oase, Zotik. Der Sand hier erinnert sich an alles. Hinter den Dünen liegt eine versunkene Stadt.'],['Zotik','Wird sie bewacht?'],['Nuri','Von einem Sandwächter und von Kharos, dem Sandkoloss. Stelle die Sonnenspiegel richtig ein, dann öffnet sich die Sonnenhalle.']],
   hint:'Das Dünenmeer liegt nördlich der Oase. Dort stehen die Sonnenspiegel.',gate:[['Zotik','Alle Spiegel leuchten. Die Sonnenhalle öffnet sich.'],['Felli','Pip pip!']],
   ret:[['Nuri','Kharos ruht wieder im Sand. Die Oase ist sicher.'],['Zotik','Unter seinem Sand liegen tausend Jahre Erinnerung. Jetzt darf er sie ruhen lassen.'],['Nuri','Und eine davon führt unter das Meer: nach Aqualis.']],
   after:['Die Oase blüht wieder. Kharos schläft tief unter den Dünen.','Heute Nacht zählen wir die Sterne über der Wüste.'],
   folk:[['Amani',V(0x4aa88a,0x2a5a4a,0x2a1c16,{sc:.95}),['Ich handle mit den besten Kräutern der Wüste.','Pass auf die Skorpione auf.']],['Zeyd',V(0xe0e0d0,0x8a7a5a,0x3a2a1a,{hood:1,beard:1}),['Der Sand singt, wenn der Wind weht.','Trink genug, Wanderer!']],['Jabir',V(0xc0603a,0x5a2a1a,0x5a3a26,{sc:.92,hat:1}),['Die Nächte sind kalt, die Tage heiß.','Alte Karten zeigen die Stadt unter den Dünen.']]]}},
5:{name:'Aqualis',sub:'Die Stadt unter dem Meer',at:'am Korallentor',hubN:'Kuppelstadt',wildN:'Korallenhöhlen',depthN:'Weltenarchiv',
  sky:[[0,.05,.15],[0,.2,.4],[.1,.55,.7],[.2,1,.9],[.3,.8,.9]],moon:0xc8fff8,fog:[0x0a5a7a,.0072],hemi:[0x70e0ff,0x0a3050,.9],lite:[0xb0f0ff,1.1],stars:.15,expo:1.05,
  pal:{g1:0x2a8a9a,g2:0x1a5a7a,path:0xcaa870,arena:0x1a3a6a,rock:0x3a6a8a},hub:[0xcfe8f0,0xb0d4e0,0x2a8aa8,0x3a5ab8],
  trees:['coral','coral','mush','crystal'],leaf:[0xff6aa8,0xff9a6a,0x6affd8,0xb06aff],trunk:0x6a4a5a,emis:0x1a2a4a,grass:[0x3affc0,0x2ad0a0,0x6affd8],glowc:[0x5affd8,0x6ab0ff],flow:[0xff8ac8,0x9affea,0xffe27a],rift:0x5affd8,land:'dome',
  elder:['Nerea',V(0x3ab0c0,0x1a5a6a,0x4affc0,{sc:.95})],bk:'Strömungskristalle',bkp:'Kristall stimmen',ord:0,
  A:['Leuchtqualle',65,18,0x5affd8],B:['Riffkrabbe',95,17,0xff7a6a],M:['Archivwächter',300,21,0x6a8ae0,'Wächter des Gewölbes'],X:['Neryx',860,21,0x3a7aff,'Wächter des Abgrunds'],
  d:{intro:[['Nerea','Willkommen in Aqualis, Zotik. Die Kuppel hält das Meer zurück, aber das Weltenarchiv hinter den Korallenhöhlen gerät außer Kontrolle.'],['Zotik','Was ist da passiert?'],['Nerea','Die Strömungen sind durcheinander. Bring die Strömungen in Ordnung, dann öffnet sich das Gewölbe. Dort wartet Neryx.']],
   hint:'Die Korallenhöhlen liegen nördlich der Kuppel. Dort glimmen die Strömungskristalle.',gate:[['Zotik','Die Strömungen laufen wieder ruhig. Das Gewölbe öffnet sich.'],['Felli','Pip!']],
   ret:[['Nerea','Das Archiv ist ruhig. Neryx hat endlich losgelassen.'],['Zotik','Er hat nur auf jemanden gewartet, der zuhört.'],['Nerea','Dann hör weiter zu: Im Norden liegt Frosthain, der Winter, der nichts vergisst.']],
   after:['Unter Wasser klingen alle Geräusche anders.','Das Archiv singt manchmal nachts.'],
   folk:[['Oriel',V(0x4a7ae0,0x2a3a8a,0xe0e0f0,{sc:.95,beard:1}),['Mein Laden hat alles, was du brauchst.','Unter Wasser klingen alle Geräusche anders.']],['Doran',V(0x5ab0a0,0x2a5a50,0x3a2a1a,{wide:1.2}),['Ich zähle die Fische. Es werden weniger.','Hast du die Leuchtquallen gesehen?']],['Perla',V(0xe08aa8,0x7a3a5a,0xf0e0c0,{sc:.88}),['Perlen sammeln ist mein Leben!','Das Archiv singt manchmal nachts.']]]}},
6:{name:'Frosthain',sub:'Der Winter, der nichts vergisst',at:'im Dorf Hjalm',hubN:'Dorf Hjalm',wildN:'Eiswald',depthN:'Eistempel',
  sky:[[.02,.06,.2],[.2,.35,.65],[.7,.82,.95],[.5,.9,1],[.6,.8,1]],moon:0xeaf4ff,fog:[0x8ab0d8,.0062],hemi:[0xd8ecff,0x5070a0,.74],lite:[0xe0f0ff,1.0],rim:.8,stars:1,expo:.98,
  pal:{g1:0xe8f0f8,g2:0xc4d8ea,path:0x9aaabc,arena:0x6a90b8,rock:0x7a90a8},hub:[0xe8d8c0,0xd0c0a8,0x6a4a3a,0x8a3a3a],
  trees:['pine','pine','crystal'],leaf:[0xdcecff,0xbcd8f0,0x9cc0e0],trunk:0x4a3a30,emis:0x103050,grass:[0xd0e8ff,0xe8f4ff],glowc:[0x8ad8ff,0xb0f0ff],flow:[0xffffff,0xaaddff],rift:0x8ad8ff,land:'glacier',
  elder:['Falk',V(0x3a6a9a,0x2a3a5a,0xc0c0c0,{hood:1,beard:1,wide:1.2,sc:1.05})],bk:'Erinnerungseis',bkp:'Eis lösen',ord:1,
  A:['Eisgeist',80,21,0xaae8ff],B:['Frostwolf',120,20,0xcfe8ff],M:['Eiswächter',340,24,0x8ac0e0,'Wächter des Tempels'],X:['Avarn',980,23,0x6ac8ff,'Der Eiskern'],
  d:{intro:[['Falk','Zotik! Gut, dass du kommst. Der Winter bleibt, seit die Gefrorene Stadt erwacht ist.'],['Zotik','Und das Eis erinnert sich?'],['Falk','An jede Sekunde. Löse das Erinnerungseis in der richtigen Reihenfolge, dann öffnet sich der Eistempel. Dahinter wartet Avarn.']],
   hint:'Der Eiswald liegt nördlich von Hjalm. Am Erinnerungseis wartet ein Rätsel.',gate:[['Zotik','Das Eis gibt nach. Der Tempel ist offen.'],['Felli','Pip pip!']],
   ret:[['Falk','Der Frost lässt nach, Zotik. Das Dorf atmet auf.'],['Zotik','Avarn trug den Winter wie eine Last.'],['Falk','Jetzt trägt ihn niemand mehr. Im Süden brennt Ignara, das Feuer unter der Welt.']],
   after:['Heißer Met gegen die Kälte, Wanderer!','Hast du schon die Nordlichter gesehen?'],
   folk:[['Ysa',V(0xc0504a,0x5a2a2a,0xe0b060,{apron:0xffffff,sc:.92}),['Heißer Met gegen die Kälte, Wanderer!','Die Frostwölfe heulen heute besonders laut.']],['Tormund',V(0x5a6a7a,0x2a3a4a,0x8a4a2a,{beard:1,wide:1.25,sc:1.1}),['Meine Axt ist schärfer als der Wind.','Im Eiswald liegen alte Geschichten begraben.']],['Brisa',V(0x6ab0e0,0x2a5a8a,0xf0f0f0,{hood:1,sc:.85}),['Lass die Mütze auf, das Eis kennt keine Gnade.','Hast du schon die Nordlichter gesehen?']]]}},
7:{name:'Ignara',sub:'Das Feuer unter der Welt',at:'in Kaldera',hubN:'Kaldera',wildN:'Aschefelder',depthN:'Vulkanherz',amp:1.2,
  sky:[[.10,.05,.16],[.42,.14,.16],[1,.5,.2],[1,.4,.1],[1,.55,.25]],moon:0xffc890,fog:[0x8a3a20,.0058],hemi:[0xffb080,0x8a3a30,1.1],lite:[0xffc890,1.5],rim:.7,stars:.2,expo:1.05,
  pal:{g1:0x7e625c,g2:0x54403e,path:0xa88874,arena:0x702c20,rock:0x74544e},hub:[0x6a5a58,0x5a4a48,0xa03a20,0x3a3038],
  trees:['spire','dead','crystal'],leaf:[0x3a2a28,0x4a3030,0x5a3a30],trunk:0x2a1a18,emis:0x601808,grass:[0x5a3a30,0x3a2a28],glowc:[0xff6a1a,0xffa030],flow:[0xff6a2a,0xffb03a],rift:0xff6a1a,land:'volcano',
  elder:['Brenna',V(0xc0402a,0x3a1a1a,0xe05a2a,{apron:0x2a2a2a,wide:1.1,sc:1})],bk:'Druckventile',bkp:'Ventil öffnen',ord:1,
  A:['Funkengeist',90,23,0xff8a2a],B:['Aschekäfer',135,22,0x5a4a4a],M:['Schmiedegolem',380,27,0x8a3a2a,'Wächter der Magmakammer'],X:['Magmarion',1060,26,0xff4a1a,'Herz des Vulkans'],
  d:{intro:[['Brenna','Willkommen in Kaldera, Zotik. Unter uns kocht der Berg, und die Minen hinter den Aschefeldern wanken.'],['Zotik','Magmarion?'],['Brenna','Ja. Stelle die Druckventile richtig ein, sonst fliegt uns die Kammer um die Ohren. Dann stehst du vor dem Vulkanherz.']],
   hint:'Die Aschefelder liegen nördlich von Kaldera. Dort steht die Drucksteuerung.',gate:[['Zotik','Der Druck ist raus. Das Vulkanherz liegt offen vor mir.'],['Felli','Pip!']],
   ret:[['Brenna','Der Berg ist ruhig, die Esse brennt wieder gleichmäßig.'],['Zotik','Magmarion hat gebrüllt, weil seit Jahrhunderten niemand mehr zu ihm hinabgestiegen ist.'],['Brenna','Dann hör weiter: Noctaris, die Stadt, die sich erinnert, ruft nach dir.']],
   after:['Hammer und Amboss, das ist mein Leben!','Die Minen sind sicher. Fürs Erste.'],
   folk:[['Orsk',V(0x8a4a2a,0x2a2a2a,0x1a1a1a,{apron:0x3a3a3a,bald:1,beard:1,wide:1.3,sc:1.12}),['Hammer und Amboss, das ist mein Leben!','Die Schmiedegolems laufen leider Amok.']],['Varek',V(0x5a5a6a,0x2a2a3a,0x3a2a1a,{sc:1}),['Vorsicht vor der Glut!','Meine Waffen halten jedem Feuer stand.']],['Zinna',V(0xe0902a,0x7a3a1a,0xc0301a,{sc:.88}),['Funken sprühen überall, wunderschön, oder?','Die Minen sind gefährlicher als sie aussehen.']]]}},
8:{name:'Noctaris',sub:'Die Stadt, die sich erinnert',at:'in Nocturna',hubN:'Nocturna',wildN:'Vergessene Gassen',depthN:'Erinnerungsherz',
  sky:[[.03,.02,.12],[.17,.08,.32],[.62,.28,.56],[.7,.3,1],[.6,.3,.9]],moon:0xffd8ec,fog:[0x5a3a90,.0056],hemi:[0xd0b8ff,0x5a3a90,1.1],lite:[0xffdcf0,1.5],stars:1,expo:1.05,
  pal:{g1:0x6c6090,g2:0x483c70,path:0x9c8cb8,arena:0x4a3478,rock:0x7a6ca0},hub:[0x4a4068,0x3a3458,0x6a3a9a,0x2a5a8a],
  trees:['dead','crystal','mush'],leaf:[0x6a3aaa,0x4a2a8a,0x8a5acf],trunk:0x1a1428,emis:0x2a1060,grass:[0x5a3a9a,0x7a4acf,0x3a2a6a],glowc:[0xc84aff,0x6a8aff],flow:[0xc84aff,0x6affea],rift:0xc84aff,land:'moonclock',
  elder:['Eryn',V(0x6a4a9a,0x2a1a4a,0xb0a0e0,{hood:1,sc:.95})],bk:'Erinnerungen',bkp:'Erinnerung wecken',ord:1,
  A:['Schattenfalter',112,24,0x6a4aff],B:['Vergessener',150,25,0x3a3a5a],M:['Nullwächter',420,29,0x6a3a9a,'Wächter der Leeren Kammer'],X:['Erinnerungshüter',1150,28,0xc84aff,'Hüter des Erinnerungsherzens'],
  d:{intro:[['Eryn','Zotik, du bist da. Nocturna vergisst nichts, und das ist unser Problem.'],['Zotik','Die Vergessenen Gassen?'],['Eryn','Dahinter liegt der Nullkern. Wecke die Erinnerungen in der richtigen Reihenfolge, dann öffnet sich die Leere Kammer.']],
   hint:'Die Vergessenen Gassen liegen nördlich von Nocturna. Dort warten die Erinnerungen.',gate:[['Zotik','Die Erinnerungen sind wach. Die Leere Kammer öffnet sich.'],['Felli','Pip pip!']],
   ret:[['Eryn','Der Erinnerungshüter ruht. Nocturna darf endlich vergessen, was vergessen werden soll.'],['Zotik','Und behalten, was zählt.'],['Eryn','Genau. Die Sterne rufen dich: nach Astralis, wo die Sterne wandern.']],
   after:['Die Schatten flüstern heute leise.','Ich erinnere mich an alles, außer an gestern.'],
   folk:[['Vael',V(0x3a3a8a,0x1a1a4a,0x8a8ae0,{sc:.95,apron:0x2a2a5a}),['Handel im Dunkeln hat seinen Reiz.','Meine Tränke wirken, ich verspreche es.']],['Ossian',V(0x5a5a6a,0x2a2a3a,0xe0e0e0,{beard:1,bald:1,sc:1}),['Ich erinnere mich an alles, außer an gestern.','Die Schatten flüstern heute leise.']],['Nyx',V(0x2a2a3a,0x6a3a9a,0x1a1a2a,{hood:1,sc:.88}),['Die Nacht ist mein Zuhause.','Wer die Gassen nachts betritt, kehrt nicht unverändert zurück.']]]}},
9:{name:'Astralis',sub:'Wenn die Sterne wandern',at:'im Wolkenhafen',hubN:'Wolkenhafen',wildN:'Schwebeinseln',depthN:'Sternentempel',amp:1.3,
  sky:[[.10,.17,.52],[.36,.42,.86],[.92,.56,.62],[.55,.4,.45],[.9,.75,.9]],moon:0xfff0e0,fog:[0xc0a0e0,.0046],hemi:[0xe8e0ff,0x9a88c8,.82],lite:[0xffe0c8,1.15],rim:.8,stars:.8,expo:.94,
  pal:{g1:0x34847e,g2:0x4a78a4,path:0x9484bc,arena:0x605c98,rock:0x6c64a0},hub:[0xe8e8f8,0xd0d4ee,0x6a70d8,0xc08ad8],
  trees:['crystal','palm','broad'],leaf:[0xd8a0ff,0x9ab0ff,0xffc0e0],trunk:0x8a7aa0,emis:0x2a2a70,grass:[0xb0b8ff,0xd0b0ff,0x90a0f0],glowc:[0xffe27a,0xaad0ff],flow:[0xffe27a,0xffa0d8],rift:0xffe27a,land:'ring',
  elder:['Aera',V(0x7aa0e8,0x3a4a8a,0xfff0c0,{sc:.95})],bk:'Sternenscheiben',bkp:'Scheibe einstellen',ord:1,
  A:['Sternenwächter',165,27,0xffe27a],B:['Wolkenschwinge',125,26,0xaad0ff],M:['Tempelwächter',460,31,0x8a90e0,'Wächter des Sternentempels'],X:['Solyra',1250,30,0xffd0ff,'Astralgeist auf dem Sternengipfel'],
  d:{intro:[['Aera','Willkommen im Wolkenhafen, Zotik. Die Sterne wandern, und die Sternenruinen hinter den Schwebeinseln sind erwacht.'],['Zotik','Solyra?'],['Aera','Stelle die Sternenscheiben richtig ein, dann öffnet sich der Sternentempel.']],
   hint:'Die Schwebeinseln liegen nördlich des Hafens. Dort warten die Sternenscheiben.',gate:[['Zotik','Die Scheiben stehen richtig. Der Sternentempel öffnet sich.'],['Felli','Pip!']],
   ret:[['Aera','Solyra strahlt wieder ruhig. Die Sterne ziehen ihre Bahnen.'],['Zotik','Ihr Licht hatte sich zwischen den Sternen verirrt. Jetzt kennt es den Weg wieder.'],['Aera','Es bleibt nur noch eine Welt: Elyndra, der Weltenkern. Dort entscheidet sich alles.']],
   after:['Die Wolken tragen uns überall hin.','Die Sterne verraten mir viele Geheimnisse.'],
   folk:[['Sora',V(0xe0c0ff,0x7a4a9a,0x4a2a6a,{sc:.9}),['Meine Sternenkarten sind die besten.','Die Sterne verraten mir viele Geheimnisse.']],['Ilvo',V(0x6ab0e0,0x2a5a8a,0xf0d080,{pack:1,sc:.95}),['Die Wolken tragen uns überall hin.','Pass auf, dass dich kein Windstoß erwischt!']],['Pim',V(0xff9ac0,0x8a4a6a,0x8a4a2a,{sc:.62}),['Ich fliege später mal ein eigenes Luftschiff!','Hast du Felli mitgebracht? Er ist so süß!']]]}},
10:{name:'Elyndra',sub:'Der Weltenkern',at:'in Elyndra',hubN:'Elyndra',wildN:'Realitätsebenen',depthN:'Weltenkern',
  sky:[[.01,.07,.13],[.05,.29,.36],[.86,.66,.36],[.6,.48,.26],[.5,.85,.8]],moon:0xfff4d8,fog:[0x58a0a0,.0046],hemi:[0xd0f8f8,0x6c6890,.92],lite:[0xffe4b8,1.35],stars:1,expo:1.02,
  pal:{g1:0x1c5c64,g2:0x34487c,path:0xc09850,arena:0x3c4478,rock:0x3c5c74},hub:[0xf0e8d0,0xe0d4b0,0xc8a050,0x8a8ac8],
  trees:['crystal','spire','broad'],leaf:[0xf0b850,0xf098b8,0x58c8b8],trunk:0xc8a060,emis:0x403020,grass:[0xe0a848,0x48b0a0],glowc:[0xfff0a0,0xc8e0ff],flow:[0xffffff,0xffe27a],rift:0xffe890,land:'core',
  elder:['Veyra',V(0xe0e0f0,0x8a8ab0,0xffffff,{sc:1,wide:1.05})],bk:'Spiegel',bkp:'Spiegel wecken',ord:1,
  A:['Spiegelspinne',140,28,0xe8f0ff],B:['Echokrieger',185,29,0xffd8a0],M:['Weltenwächter',520,33,0xc8c8f0,'Wächter des Wächtertors'],X:['Elyon',1450,32,0xfff0b0,'Wächter des Weltenkerns'],
  d:{intro:[['Veyra','Zotik. Wir haben gewartet. Elyndra ist der Weltenkern, der Punkt, an dem alle Welten zusammenlaufen.'],['Zotik','Und der Weltenspalt?'],['Veyra','Wecke die Spiegel in der richtigen Reihenfolge, dann öffnet sich das Wächtertor. Dahinter wartet Elyon im Weltenkern.']],
   hint:'Die Realitätsebenen liegen nördlich von Elyndra. Dort warten die Spiegel.',gate:[['Zotik','Die Spiegel strahlen. Das Wächtertor öffnet sich.'],['Felli','Pip pip pip!']],
   ret:[['Veyra','Es ist vollbracht. Der Weltenkern ruht, und alle Welten atmen im Gleichklang.'],['Zotik','Lunaris, Elaris, alle ... sie sind wieder verbunden.'],['Veyra','Dank dir, Weltenhörer. Deine Reise war nie nur eine Reise. Sie war die Heilung der Welten.']],
   after:['Der Weltenkern singt. Hörst du es?','Alle Welten stehen dir offen, Weltenhörer.'],
   folk:[['Tavis',V(0xc0a060,0x5a4a2a,0x3a2a1a,{apron:0xffffff,sc:.98}),['Hier trifft alles zusammen: Vergangenheit, Gegenwart, Zukunft.','Die Spiegelspinnen sind harmlos, solange man sie nicht anstarrt.']],['Kael',V(0x8a8aa8,0x3a3a5a,0xe0e0e0,{beard:1,wide:1.2,sc:1.08}),['Ich bewache das Tor schon seit tausend Jahren.','Der Weltenkern singt, hörst du es?']],['Lio',V(0xffd08a,0x8a5a2a,0x6a3a1a,{sc:.65}),['Ich helfe, wo ich kann!','Felli ist mein neuer Lieblingsmoosling.']]]}}
};

/* ================= Kapitel 2–10: Welten-Baukasten ================= */
const INT=[];let curCh=1,LS=null,GTEX=null;
const hubSpots=[[5,5,-2.2],[-8,13,.6],[-7,-2,.8],[-10,24,3.1],[10,2,-1.8],[14,-4,-1.4]];
Object.assign(PORT,{Mara:['🔬','#7a4ac8'],Sela:['🧪','#d9a050'],Elio:['📖','#4a8ae0'],Nia:['✍️','#e07ab0'],Harlan:['🛡️','#3a5a8a'],Haldor:['💼','#b85a3a'],Tibor:['🗝️','#4a6a50'],Lotte:['🥨','#e0a0b8'],
  Nuri:['🏜️','#e0a050'],Amani:['🌿','#4aa88a'],Zeyd:['🧣','#c0b090'],Jabir:['🧭','#c0603a'],Nerea:['🌊','#3ab0c0'],Oriel:['🐚','#4a7ae0'],Doran:['🎣','#5ab0a0'],Perla:['🦪','#e08aa8'],
  Falk:['❄️','#3a6a9a'],Ysa:['🍯','#c0504a'],Tormund:['🪓','#5a6a7a'],Brisa:['🧤','#6ab0e0'],Brenna:['🔥','#c0402a'],Orsk:['🔨','#8a4a2a'],Varek:['⚔️','#5a5a6a'],Zinna:['✨','#e0902a'],
  Eryn:['🌙','#6a4a9a'],Vael:['🧴','#3a3a8a'],Ossian:['📜','#5a5a6a'],Nyx:['🦇','#6a3a9a'],Aera:['☁️','#7aa0e8'],Sora:['⭐','#e0c0ff'],Ilvo:['🎒','#6ab0e0'],Pim:['🎈','#ff9ac0'],
  Veyra:['🔮','#c8c8f0'],Tavis:['🍵','#c0a060'],Kael:['🗡️','#8a8aa8'],Lio:['🌟','#ffd08a']});
/* ---- Himmel & Licht je Welt ---- */
const ATM0={top:[.015,.035,.17],mid:[.09,.17,.52],hor:[.36,.30,.68],aur:[.2,.9,.9],ms:[.35,.5,.95],gr:[.08,.1,.3],moon:0xdde8ff,mg:[0x7fa8ff,0xbfd6ff],fog:0x2a3a86,fd:.0037,hemi:[0x93a8f2,0x33506a,.98],lite:[0xcfdcff,1.5],stars:1,expo:1.1};
function setAtmos(a){const u=skyMat.uniforms;u.uT.value.setRGB(...a.top);u.uM.value.setRGB(...a.mid);u.uH.value.setRGB(...a.hor);u.uA.value.setRGB(...a.aur);u.uS.value.setRGB(...a.ms);u.uG.value.setRGB(...a.gr);
  scene.fog.color.setHex(a.fog);scene.fog.density=a.fd;hemi.color.setHex(a.hemi[0]);hemi.groundColor.setHex(a.hemi[1]);hemi.intensity=a.hemi[2];moonL.color.setHex(a.lite[0]);moonL.intensity=a.lite[1];
  if(MOONM)MOONM.material.color.setHex(a.moon);MOONGL.forEach((g,i)=>g.material.color.setHex(a.mg[i]));if(STARS)STARS.material.opacity=a.stars;renderer.toneMappingExposure=a.expo;if(a.sun)LDIR.set(...a.sun).normalize();else LDIR.copy(MOON_DIR);renderer.domElement.style.filter=a.bw?'grayscale(1) contrast(1.06) brightness(1.08) sepia(.08)':'';document.body.classList.toggle('bwfilm',!!a.bw);HD.apply(a,GFX==='niedrig'?0:1);LI.atmos(a)}
function atmOf(C){const s=C.sky;return{top:s[0],mid:s[1],hor:s[2],aur:s[3],ms:s[4],gr:s[2].map(v=>v*.3),moon:C.moon,mg:[C.rift,C.moon],fog:C.fog[0],fd:C.fog[1],hemi:C.hemi,lite:C.lite,rim:C.rim,stars:C.stars,expo:C.expo}}
/* ---- Gegner einfärben (Material-Kopien) ---- */
function tintModel(m,hex,k){k=k??.5;const tc=new T.Color(hex),seen=new Map();if(m.tier){m.tier.tint(tc,k);return m}if(m.vkPal)for(const q of['top','top2','trim'])m.vkPal[q]=new T.Color(m.vkPal[q]).lerp(tc,Math.min(.6,k*1.6)).getHex();   // Baukasten-Figuren laden später: Farbe schon in der Palette
 
  m.root.traverse(o=>{if(!o.material)return;const one=!Array.isArray(o.material),L=one?[o.material]:o.material;
    const nl=L.map(mt=>{let c=seen.get(mt);if(!c){c=mt.clone();if(c.color)c.color.lerp(tc,k);if(c.emissive&&c.emissive.getHex()>0)c.emissive.lerp(tc.clone().multiplyScalar(Math.max(c.emissive.r,c.emissive.g,c.emissive.b)),k);seen.set(mt,c)}return c});o.material=one?nl[0]:nl});return m}
/* ---- Fortschritt je Kapitel ---- */
const chCs=n=>S.cd[n]||(S.cd[n]={st:0,k:0,b:[0,0,0],ord:0,bd:0,fin:0});
const chDone=n=>n===1?S.stage>=8:!!(S.cd[n]&&S.cd[n].fin);
/* Flug-Thema je Welt: Himmel, Nebel, Hindernisse und Planet passend zur Welt (Übergang alte → neue Welt) */
const FLY={1:{bg:0x141c44,fog:0x1e2a5a,obst:['rock','crystal'],deco:'trees'},2:{obst:['leaf','log'],deco:'trees'},3:{obst:['crate','banner'],deco:'towers'},4:{obst:['sandstone','column'],deco:'dunes'},5:{obst:['bubble','fish'],deco:'water'},6:{obst:['ice'],deco:'snow'},7:{obst:['ember','rock'],deco:'lava'},8:{obst:['lantern','crystal'],deco:'towers'},9:{obst:['crystal'],deco:'crystal'},10:{obst:['crystal','ember'],deco:'crystal'},11:{obst:['crystal'],deco:'crystal'},13:{obst:['leaf'],deco:'trees'}};
function flyTheme(n){if(n>=MW_FIRST)return MWX().flyTheme(n);const t=Object.assign({},FLY[n]||FLY[1]),C=CHP[n];if(C&&C.sky&&C.fog){const v=C.sky[1];t.bg=new T.Color(v[0],v[1],v[2]).getHex();t.fog=C.fog[0]}return t}
const chOpen=n=>n>=MW_FIRST?MWX().open(n):n===15?(S.stage>=8&&!MP.on):n===14?(chDone(2)&&!MP.on):n===13?!MP.on:n===12?(S.stage>=8&&!MP.on):n===1||(n===11&&S.ng>0)||chDone(n-1);
const MAXCH=11;
/* ---- Welt wechseln ---- */
TOWN.flush(1);
let JP1=null;   /* Sprungpfad von Lunaris: entsteht beim ersten Spielstart (braucht die fertig geladene Welt) */
const ARR=()=>({E,NPC,chests,herbs,COL,CAMCOL,HOUSES,animObjs,INT,OB,PLAT,CLB,TWR});
/* Ressourcen, die das ganze Spiel über bestehen (Lunaris, geteilte Geometrien, Material-Cache): werden beim Weltwechsel nie freigegeben */
let PERSIST=null;
function persistSnap(){if(PERSIST)return;PERSIST=new Set([...Object.values(G),...Object.values(PG),SMILE,ringG,telGeo]);scene.traverse(o=>{if(o.geometry)PERSIST.add(o.geometry);const m=o.material;if(m)(Array.isArray(m)?m:[m]).forEach(x=>PERSIST.add(x))})}
function disposeTree(root){if(!PERSIST)return;const mc=new Set(MC.values());root.traverse(o=>{if(o.isSkinnedMesh&&o.skeleton)o.skeleton.dispose();   /* Knochen-Textur je Figur, sonst bleiben je Weltwechsel rund 100 liegen */
  if(o.geometry&&!PERSIST.has(o.geometry))o.geometry.dispose();const m=o.material;if(m)(Array.isArray(m)?m:[m]).forEach(x=>{if(!PERSIST.has(x)&&!mc.has(x))x.dispose()})})}
function dropProj(p){scene.remove(p.m);p.m.traverse(o=>{if(o.material)o.material.dispose()})}
function clearRuntime(keepTel){for(const q of ZON){scene.remove(q.m);q.m.material.dispose()}ZON.length=0;for(const p of projs)dropProj(p);projs.length=0;for(const r of rings){scene.remove(r.m);r.m.material.dispose()}rings.length=0;for(const d of drops)scene.remove(d.m);drops.length=0;
  if(!keepTel)for(const e of E){scene.remove(e.tel);e.tel.material.dispose()}}
function leaveLunaris(){
  persistSnap();
  const vis=new Map();for(const c of scene.children){if(isKeep(c))continue;vis.set(c,c.visible);c.visible=false}
  const a=ARR(),sv={};for(const k in a){sv[k]=a[k].slice();a[k].length=0}
  LS={vis,sv,boss,ax:ARENA.x,az:ARENA.z,mbg:MBG,zone:curZone};boss=null;clearRuntime(true);inH=null;$('boss').hidden=true}
function isKeep(c){return KEEP.has(c)||c===houseL||c===pts||c===fireflies||c===fox.root||c===felli.root||c===slashG||KEEPX.has(c)||FXH.keep.has(c)}
function destroyWorld(){
  if(!WLD)return;clearRuntime();
  for(const c of scene.children.slice()){if(isKeep(c)||(LS&&LS.vis.has(c)))continue;scene.remove(c);disposeTree(c)}
  for(const im of WLD.ims){const i=INST.indexOf(im);if(i>=0)INST.splice(i,1);im.dispose();im.material.dispose()}
  WLD.terr.geometry.dispose();WLD.terr.material.dispose();
  for(const k of WLD.edKeys)delete ED[k];NZ().clear(WLD.n);EPX().stop();
  const a=ARR();for(const k in a)a[k].length=0;boss=null;inH=null;if(WLD.story&&_mw)_mw.leave();WLD=null;$('boss').hidden=true}
function restoreLunaris(){
  for(const [c,v] of LS.vis){c.visible=v}
  const a=ARR();for(const k in a){a[k].length=0;a[k].push(...LS.sv[k])}
  boss=LS.boss;MBG=LS.mbg;ARENA.x=LS.ax;ARENA.z=LS.az;setAtmos(ATM0);LS=null}
/* Automatische Kollision für freistehende feste Teile (Felsen, Säulen, Statuen, Blöcke ≈ 1,2–4,5 m breit, ≥ 1,2 m hoch), die sichtbar stehen, aber keinen Kollisionskreis haben (Bausatzteile).
   Kreis eingeschrieben (Durchgänge bleiben frei), mit Oberkante t: von oben betretbar wie bei den anderen Bauten. Läuft nach dem Laden einer Welt dreimal (Modelle laden nach). */
let acN=0,acT=0;const AC_B=new T.Box3(),AC_SK=new Set();
function autoCol(){if(mode!=='play'||X.dun||(WLD&&WLD.cave)||pl.z>300)return;AC_SK.clear();const skip=r=>{if(r&&r.traverse)r.traverse(o=>AC_SK.add(o));else if(r&&r.root)r.root.traverse(o=>AC_SK.add(o))};
  skip(fox.root);skip(felli.root);if(naut.g)skip(naut.g);for(const e of E)skip(e.m);for(const c of CMP)skip(c.P);for(const n of NPC)skip(n.P||n.m||n.g);for(const i of INT)if(i.m)skip(i.m);for(const c of chests)skip(c.m||c.g);for(const h of herbs)skip(h.m||h.g);for(const d of drops)skip(d.m||d.g);if(boss&&boss.m)skip(boss.m);
  let n=0;scene.traverseVisible(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.userData.acol||AC_SK.has(o)||!o.geometry)return;o.userData.acol=1;const m=Array.isArray(o.material)?o.material[0]:o.material;if(!m||m.transparent||m.depthWrite===false||m.isShaderMaterial)return;
    if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();o.updateWorldMatrix(true,false);AC_B.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
    const w=AC_B.max.x-AC_B.min.x,d=AC_B.max.z-AC_B.min.z,h=AC_B.max.y-AC_B.min.y;
    if((w>4.5||d>4.5)&&Math.min(w,d)>=.5&&Math.min(w,d)<=3.6&&Math.max(w,d)<=22&&h>=1.8&&h<=12&&/holz|stein|ziegel|marmor|bruch|kreide/i.test(o.name||m.name||'')&&!/tor|bogen|bruecke|brücke|steg|treppe|stufe|boden|platte/i.test(o.name||m.name||'')){   /* lange, dünne Mauern und Wände: Kreiskette entlang der langen Seite (Tore und Bögen bleiben offen) */
      const cx=(AC_B.min.x+AC_B.max.x)/2,cz=(AC_B.min.z+AC_B.max.z)/2,g=hgt(cx,cz),L=Math.max(w,d);if(AC_B.min.y>g+.5||AC_B.max.y<g+1.8||HOUSES.some(H=>Math.hypot(H.x-cx,H.z-cz)<H.R+L/2)||INT.some(i=>Math.hypot(i.x-cx,i.z-cz)<L/2+1.5))return;
      const along=w>=d,r=Math.max(.35,Math.min(.6,Math.min(w,d)/2+.1)),half=L/2-r*.8,k=Math.max(2,Math.ceil(half*2/.9)+1);for(let i=0;i<k;i++){const t=-half+i/(k-1)*half*2,x=cx+(along?t:0),z=cz+(along?0:t);if(!COL.some(c=>Math.hypot(c.x-x,c.z-z)<c.r*.5))addCol(x,z,r,AC_B.max.y)}n++;return}
    if(w>4.5||d>4.5){   /* große Felsbrocken (Bausatzteile „fels“, „hexfels“, „riesenstein“, „basalt“): Kreiskette entlang der Ellipse, nur kompakte Formen (Tore und Bögen bleiben offen) */
      if(!(Math.min(w,d)>=3&&Math.max(w,d)<=(/riesenstein/i.test(o.name||m.name||'')?24:14)&&h>=1.5&&h<=(/riesenstein/i.test(o.name||m.name||'')?60:16)&&Math.max(w,d)<=Math.min(w,d)*1.8&&(/fels|riesenstein|basalt|erzbrocken/i.test(o.name||m.name||'')||(h>=5&&/sand|stein|marmor|alabaster|rinde|holz/i.test(o.name||m.name||'')))))return;
      const cx=(AC_B.min.x+AC_B.max.x)/2,cz=(AC_B.min.z+AC_B.max.z)/2,g=hgt(cx,cz);if(AC_B.min.y>g+.5||AC_B.max.y<g+1.5||HOUSES.some(H=>Math.hypot(H.x-cx,H.z-cz)<H.R+Math.max(w,d)/2)||INT.some(i=>Math.hypot(i.x-cx,i.z-cz)<Math.max(w,d)/2+1.5))return;
      const ax=w/2-.45,az=d/2-.45,k=Math.max(8,Math.ceil(Math.PI*(ax+az)/.9));for(let i=0;i<k;i++){const a=i/k*6.2832,x=cx+Math.cos(a)*ax,z=cz+Math.sin(a)*az;if(!COL.some(c=>Math.hypot(c.x-x,c.z-z)<c.r*.5))addCol(x,z,.6,AC_B.max.y)}n++;return}
    if(!(w>=1.2&&d>=1.2&&h>=1.2&&h<=14))return;
    const cx=(AC_B.min.x+AC_B.max.x)/2,cz=(AC_B.min.z+AC_B.max.z)/2,g=hgt(cx,cz);if(AC_B.min.y>g+.5||AC_B.max.y<g+1.2||Math.abs(w-d)>Math.min(w,d)*1.2)return;
    const r=Math.min(w,d)/2*.85;if(COL.some(c=>Math.hypot(c.x-cx,c.z-cz)<c.r+r*.7)||HOUSES.some(H=>Math.hypot(H.x-cx,H.z-cz)<H.R+r*.5))return;
    addCol(cx,cz,r,AC_B.max.y);n++});return n}
function autoColNow(){acN=3;acT=2.5}
const LIFEC={5:{dens:.8,bl:.3,st:.2,stone:0x7a9aa0,grass:[0x1a6a6a,0x40d0b0],flow:[0xff7aa0,0xffd070,0xb0f0ff]},3:{dens:.14,bl:.06,st:.25,stone:0x8a7a70},4:{dens:.5,bl:.12,st:.3,stone:0xc09a68,grass:[0x9a7a30,0xd8b060],flow:[0xff7a5a,0xffd060]},6:{dens:.38,bl:.08,st:.2,stone:0x9ab0c8,flow:[0xffffff,0xbfe0ff]},7:{dens:.45,bl:.1,st:.3,stone:0x5a4a48,grass:[0x6a3a20,0xa05a28],flow:[0xff8a3a,0xffd070]},8:{dens:.16,bl:.2,st:.2,stone:0x5a4a78,grass:[0x3a2a6a,0x7a5ac0],flow:[0xff9ae0,0xa0a0ff]},9:{dens:.4,bl:.25,st:.15,stone:0xb0a8d0,grass:[0x6a7ac0,0xb0a0e0],flow:[0xfff0c0,0xffb0d8]},10:{dens:.3,bl:.2,st:.2,stone:0x80a0a0,grass:[0x3a8a8a,0x80d0c0],flow:[0xfff0b0,0xc0f0ff]}};
function mwLife(n){const w=MWX().W(n);if(!w||!w.atm)return null;const a=w.atm,hx=(c,k)=>(Math.min(255,Math.round(c[0]*k*255))<<16)|(Math.min(255,Math.round(c[1]*k*255))<<8)|Math.min(255,Math.round(c[2]*k*255)),snow=(w.life||[]).includes('snow'),sea=(w.life||[]).includes('fish');
  if(sea)return{grass:[hx(a.gr,1.5),hx(a.aur,1.7)],flow:[hx(a.aur,2.2),hx(a.hor,2),0xff8aa8,0xffd070],stone:hx(a.gr,1.8),dens:.8,bl:.32,st:.2};
  return{grass:[hx(a.gr,1.7),hx(a.gr,3.2)],flow:[hx(a.hor,1.1),hx(a.aur,1.8)],stone:hx(a.gr,2.2),dens:snow?.35:.7,bl:.18,st:.14}}
function lifeOf(n){const C=CHP[n]||{},o=Object.assign({},LIFEC[n]||{});if(!o.grass&&C.grass)o.grass=C.grass;if(!o.flow&&C.flow)o.flow=C.flow;return o}
function switchWorld(n){
  if(n===curCh&&(n===1||WLD))return;if(PHY)PHY.clear();
  MP.quiet=true;
  try{WPX().clear();if(_fl)_fl.clear();if(_emb)_emb.clear();BRK.length=0;if(curCh===1&&!WLD){if(n!==1)leaveLunaris()}else destroyWorld();
  if(n===1)restoreLunaris();else if(n===12)buildCave();else if(n===13)buildCamp();else if(n===14)buildPixRoom();else if(n===15)buildOver();else if(n>=MW_FIRST){MWX().build(n);TOWN.flush(n)}else buildWorld(n)}finally{MP.quiet=false}
  if(n>=MW_FIRST)castleSite(n);NZ().activate(n);curCh=n;S.ch=n;LI.life(WLD&&!WLD.cave&&n>1&&n<12?lifeOf(n):n===1?lifeOf(1):n>=MW_FIRST?mwLife(n):null);{const _w=n>=MW_FIRST?MWX().W(n):null;TF.set(_w&&(_w.life||[]).includes('fish')?n:0,_w&&_w.atm)}curZone='';autoColNow();mpWorldChanged(n);if(n===1&&!JP1)JP1=jumpPath(1);NQ.enter(n);LF().arrive(n);if(WLD)WLD.jp=n>1&&n<12?jumpPaths(n):null;wmAbort();if(n>1&&n<12&&WLD&&!WLD.cave&&!WLD.story){owSign(n,3.2,13);advCamp(n);kbDress(n);wzDress(n)}if(n>1&&n<11&&WLD&&!WLD.cave&&!WLD.story){worldMark(n);if(!MP.on)WPX().build(n,WLD.path,hgt)}if(!MP.on&&WLD&&!WLD.cave&&((n>1&&n<11&&!WLD.story)||(n>=MW_FIRST&&n<=MW_LAST)))EMB().build(n,WLD,hgt);if(WLD&&!WLD.cave&&(WLD.mw||(n>1&&n<11&&!WLD.story)))FLX().build(n);worldRule(WLD&&!WLD.cave&&!WLD.story?n:0);if((n<12&&!(WLD&&(WLD.cave||WLD.story)))||n>=MW_FIRST)brkScatter(n);
}
/* ---- Ladebild je Welt: Name, Untertitel, Zeichen in der Weltfarbe, ein Tipp ---- */
const WTIPS=['Blocken im richtigen Moment wirft Gegner aus dem Takt.','Jede Figur hat ein eigenes Element. Schwächen treffen doppelt.','Tippe oben links auf einen Gefährten, um ihn selbst zu spielen.','Im Camp rasten füllt Leben und Mana und speichert.','Hinweistafeln in Ruinen zeigen die nächste Platte mit einer grünen Lichtsäule.','Im Casino spielst du nur um Splitter, nie um echtes Geld.','Weltwaffen verstärken die Figur, die zu einer Welt gehört.','Ausweichen im letzten Moment verlangsamt kurz die Zeit.','Lies Bücherregale in den Städten: Dort stehen Hinweise zur Welt.'];
function wInfo(n){const mw=n>=MW_FIRST?MWX().W(n):null,C=mw?{name:mw.name,sub:mw.sub}:n===1?{name:'Lunaris',sub:'Dorf am Mondblick'}:n===13?{name:'Camp',sub:'Lagerfeuer der Weltenreisenden'}:n===14?{name:'Die Pixelpforte',sub:'Ein Abenteuer in 16 Bit'}:CHP[n]||{name:'?',sub:''};
  return{name:C.name,sub:C.sub||'',em:mw?mw.em:n===15?'🗺️':n===14?'🕹️':n===13?'⛺':n===12?'💎':n===1?'🌙':'✦',kind:mw?'Märchenwelt':n===15?'Oberwelt':n===14?'16-Bit-Abenteuer':n>=12?'Vorwelt':n===11?'Endspiel':'Kapitel '+n}}
let WL=null;function wloadShow(n){const el=$('wload');if(!el)return;const mw=n>=MW_FIRST?MWX().W(n):null,C=mw?{name:mw.name,sub:mw.sub}:n===1?{name:'Lunaris',sub:'Dorf am Mondblick'}:CHP[n]||{name:'?',sub:''},col=mw?mw.col:n===14?0xff6ab8:n===13?0xffa050:n===12?0x8a9aff:(C.glowc?C.glowc[0]:C.rift||0x8ad0ff);
  el.style.setProperty('--wc','#'+col.toString(16).padStart(6,'0'));$('wlE').textContent=mw?mw.em:n===14?'🕹️':n===13?'⛺':n===12?'💎':n===1?'🌙':'✦';$('wlK').textContent=mw?'Märchenwelt':n===14?'16-Bit-Abenteuer':n>=12?'Vorwelt':n===11?'Endspiel':'Kapitel '+n;
  $('wlN').textContent=C.name;$('wlS').textContent=C.sub||'';$('wlT').textContent='Tipp: '+WTIPS[(Math.random()*WTIPS.length)|0];const bar=el.querySelector('.wl-bar i');bar.style.animation='none';void bar.offsetWidth;bar.style.animation='';el.hidden=false;void el.offsetWidth;el.classList.add('on');WL=performance.now()}
function wloadHide(){const el=$('wload');if(!el||el.hidden)return;const wait=Math.max(0,1300-(performance.now()-(WL||0)));setTimeout(()=>{el.classList.remove('on');setTimeout(()=>{el.hidden=true},380)},wait)}
/* Kurs setzen mit der Nautilux: die Sternenkarte der Weltreise zeigt alle Welten, gesperrte bleiben ausgegraut */
function shipCourse(){if(!S.fl.naut)return;X.course=1;toggleMenu(true,'travel')}
function travel(n){
  if(X.course&&menuOpen){X.course=0;if(chOpen(n)&&n!==curCh){toast('🚤 Kurs auf '+wInfo(n).name);sfx('quest');X.jr='fade';X.noDetour=1;travel(n);X.jr=0;X.noDetour=0;return}}
  if(MP.role==='guest'){toast('Nur der Gastgeber kann die Welt wechseln.');toggleMenu(false);return}
  if(WLD&&WLD.cave&&!X.caveLeaving){toast('Verlasse die Höhle über einen Ausgangskristall.');toggleMenu(false);return}
  if(!chOpen(n)||n===curCh||dlg.on||pl.dead){toggleMenu(false);return}
  dismount();
  toggleMenu(false);
  /* Abstecher wie bei Kingdom Hearts: Auf dem Weg zum nächsten Kapitel liegt eine Märchenwelt */
  if(!X.noDetour&&n<MW_FIRST&&curCh<MW_FIRST){const w=MWX().detourFor(curCh,n);if(w){const C2=CHP[n];say(((MWX().BR[w.id]||{}).call||[]).concat([['Zotik','Auf dem Weg nach '+C2.name+' leuchtet etwas zwischen den Sternen: '+w.em+' '+w.name+'. Ein Abstecher?']]),null,[{t:w.em+' Abstecher: '+w.name,fn:()=>{X.noDetour=1;travel(w.n);X.noDetour=0}},{t:'🚀 Direkt nach '+C2.name,fn:()=>{MWX().decline(w);X.noDetour=1;travel(n);X.noDetour=0}}]);return}}
  /* Reiseart wie bei Lufia: fliegen (Nautilux), übers Weltmeer segeln oder zu Fuß wandern */
  if(!MP.on&&!X.jr&&!X.noFlight&&n<12&&curCh<12){const C3=n===1?{name:'Lunaris'}:CHP[n],go=m=>{const f=()=>{if(dlg.on)return setTimeout(f,200);X.jr=m;X.noDetour=1;travel(n);X.jr=0;X.noDetour=0};setTimeout(f,80)},o=[];if(S.fl.naut)o.push({t:'🚀 Mit der Nautilux fliegen',fn:()=>go('fly')},{t:'🔧 Werkstatt: Schiff aufrüsten',fn:()=>setTimeout(nautShop,80)});o.push({t:S.fl.naut?'🚤 Mit der Nautilux übers Weltmeer':'⛵ Übers Weltmeer segeln',fn:()=>go('sea')},{t:'🥾 Zu Fuß wandern (dauert länger)',fn:()=>go('walk')},{t:'✨ Sofort reisen',fn:()=>go('fade')});say([['Zotik','Wie reisen wir nach '+C3.name+'?']],null,o);return}
  if(!MP.on&&n!==12&&n!==13&&n!==14&&n!==15&&curCh!==13&&curCh!==12&&curCh!==14&&curCh!==15&&(S.fl.naut||X.jr==='sea'||X.jr==='walk')&&X.jr!=='fade'&&!X.noFlight){const jm=X.jr==='sea'||X.jr==='walk'?X.jr:null;const from=curCh,C=n===1?{name:'Lunaris'}:CHP[n],F0=from===1?{name:'Lunaris'}:CHP[from]||{name:'?'},th0=flyTheme(from),th1=flyTheme(n);$('fade').style.opacity=1;
    setTimeout(()=>{mode='flight';$('hud').hidden=true;$('fade').style.opacity=0;
      FL.start({fromName:F0.name,toName:C.name,color:n>=MW_FIRST?MWX().W(n).col:n===1?0x9ab8ff:(C.rift||0x8ad0ff),dist:n>=MW_FIRST||from>=MW_FIRST?1:Math.abs(n-from),from:th0,to:th1,medium:jm,fromN:from,toN:n,naut:!!S.fl.naut,parts:S.fl.parts||{},onDone:r=>{mode='play';$('hud').hidden=false;if(r.reward){S.shards+=r.reward;toast(jm==='sea'?`⛵ Seereise: +${r.reward} Splitter`:jm==='walk'?`🥾 Wanderung: +${r.reward} Splitter`:`🚀 Flug: +${r.reward} Splitter · ${r.kills} Drohnen`)}
        const fd=$('fade');fd.style.transition='none';fd.style.background='#'+th1.fog.toString(16).padStart(6,'0');fd.style.opacity=1;void fd.offsetWidth;fd.style.transition='';X.landSwoop=1;wloadShow(n);setTimeout(arrive,90);setTimeout(()=>{fd.style.background=''},1400)}})},450);return}
  if(n>=MW_FIRST||curCh>=MW_FIRST){sfx('portal');FXH.pillar(pl.x,pl.y,pl.z,0xe0b0ff,1.4,9,1,pl)}else sfx('quest');$('fade').style.opacity=1;wloadShow(n);
  setTimeout(arrive,650);
  function arrive(){
    saveGame(true);switchWorld(n);try{renderer.compile(scene,camera)}catch(e){}   /* Shader jetzt (hinter der Blende) übersetzen statt ruckelnd beim ersten Hinsehen */
    S.ch=n;pl.x=0;pl.z=9;pl.y=hgt(0,9);pl.face=Math.PI;pl.vx=pl.vz=0;pl.kx=pl.kz=0;camYaw=pl.face+Math.PI;camTarget.set(pl.x,pl.y+1.5,pl.z);camPos.set(pl.x,pl.y+4,pl.z+8);fel.x=pl.x+2;fel.z=pl.z+2;
    refreshQuest();updateHud();saveGame(true);
    placeParty();extArrive(n);if(X.landSwoop){X.landSwoop=0;if(n<MW_FIRST)setCam({from:{p:[pl.x+14,pl.y+28,pl.z+22],l:[pl.x,pl.y+2,pl.z-6]},to:'player',d:3})}
    const KW=kitOf(n);(KW?KW.ready(4500):Promise.resolve()).then(()=>{wloadHide();setTimeout(()=>{$('fade').style.opacity=0;const C=CHP[n];banner(n===1?'Lunaris':C.name,n===1?'Dorf am Mondblick':C.sub);
      if(n>=2&&n<12){const s=chCs(n);if(!s.arr){s.arr=1;if(n===2)joinParty('lyra');setTimeout(()=>cutscene(cutOf(n).arr),1600);LF().firstArrive(n)}}if(n>=2&&n<11)guestArrive(n);if(n!==1&&n!==13&&S.stage>=8&&!S.fl.gk_prof&&S.fl.bridge)setTimeout(profJoin,5000);if(n===1)setTimeout(miraJoin,2500);arcSoon(n)},120)})}}
/* ---- Geschichten der Gefährten (laut Skript: Rovans Schuld, Lyras Familie, Nias Unsicherheit) ---- */
const ARCS=[
  {id:'L1',w:2,who:'lyra',l:[['Lyra','Das Forschungsviertel … hier hat meine Mutter gearbeitet, bevor ich geboren wurde.'],['Zotik','Woran hat sie geforscht?'],['Lyra','Am Weltenkern. Mehr weiß ich nicht. Ihre Notizen enden mitten im Satz.']]},
  {id:'R1',w:3,who:'rovan',l:[['Rovan','Kanäle. Mauern. Wachen. Erinnert mich an früher.'],['Zotik','Du warst Wächter?'],['Rovan','Am Nordtor von Frosthain. In der Nacht des Großen Bruchs hatte ich Dienst.'],['Rovan','Frag nicht weiter. Noch nicht.']]},
  {id:'N1',w:3,who:'nia',l:[['Nia','Ehrlich, Zotik … bin ich euch eigentlich eine Hilfe? Rovan haut alles um, Lyra heilt, und ich …'],['Zotik','Du triffst Dinge, die ich nicht mal sehe.'],['Nia','Hm. Stimmt. Ich bin ziemlich gut. Sag das bloß nicht Rovan.']]},
  {id:'L2',w:4,who:'lyra',l:[['Lyra','Zotik, sieh mal – die Tafel an der Ruine. „Forschungsgruppe Weltenkern“ … und da steht der Name meiner Familie.'],['Zotik','Ich höre hier einen Riss. Ganz nah.'],['Lyra','Du hörst immer nur! Ich will es messen, verstehen – nicht nur fühlen!'],['Zotik','…'],['Lyra','Entschuldige. Das war nicht fair.']]},
  {id:'R2',w:5,who:'rovan',l:[['Rovan','Das Meer war damals ruhig. Bis der Kern brach.'],['Rovan','Ich habe meinen Posten verlassen, um eine einzige Person zu retten. Meine Schülerin Brann.'],['Rovan','Sie lebt. Aber die anderen am Tor … ich war nicht da.'],['Zotik','Du hast jemanden gerettet, Rovan.'],['Rovan','Und viele andere nicht.']]},
  {id:'N2',w:5,who:'nia',l:[['Nia','Ich hab vorhin danebengeschossen. Wegen mir hätte es Lyra fast erwischt.'],['Rovan','Ich habe in meinem Leben öfter danebengehauen als du je schießen wirst, Kleine.'],['Nia','… Das war fast nett, Rovan.'],['Rovan','Gewöhn dich nicht dran.']]},
  {id:'L3',w:6,who:'lyra',l:[['Lyra','Das Erinnerungseis zeigt Bilder … Das sind meine Eltern. Mit Veyra. Und Elyon. Am Weltenkern.'],['Zotik','Lyra …'],['Lyra','Sie haben ihn geteilt. Meine Familie hat die Welten zerbrochen.'],['Lyra','Ich brauche einen Moment allein. Bitte folg mir nicht.']]},
  {id:'R3',w:7,who:'rovan',l:[['Rovan','Hier wurde mein Hammer geschmiedet. Für einen Wächter, der nicht gewankt hat.'],['Rovan','Ich will ihn wieder so tragen. Für euch.'],['Zotik','Dann pass auf uns auf – wir passen auf dich auf.'],['Rovan','… Abgemacht, Fuchs.']]},
  {id:'N3',w:7,who:'nia',l:[['Nia','Habt ihr das gesehen?! Der Mechanismus ist nur angesprungen, weil MEIN Kristallpfeil ihn getroffen hat!'],['Lyra','Wir haben es gesehen, Nia.'],['Nia','Ich will es nur festhalten. Für das Protokoll. Ich bin unverzichtbar.']]},
  {id:'L4',w:8,who:'lyra',l:[['Lyra','In Noctaris erinnern sich die Leute an Dinge, die nie passiert sind. Vielleicht ist nicht alles so geschehen, wie das Eis es zeigte.'],['Lyra','Du bist geblieben, Zotik. Obwohl ich weggelaufen bin.'],['Zotik','Natürlich. Wir finden die Wahrheit zusammen.'],['Lyra','Zusammen. Ja.']]},
  {id:'R4',w:9,who:'rovan',l:[['Rovan','So hoch oben sieht man, wie klein der Riss eigentlich ist. Und wie groß alles drumherum.'],['Rovan','Ich werde mir nie verzeihen. Aber ich kann weitergehen. Das habt ihr mir gezeigt.']]},
  {id:'N4',w:9,who:'nia',l:[['Nia','Weißt du was, Zotik? Ich muss niemandem mehr was beweisen.'],['Nia','… Außer Aera. Die hat behauptet, sie trifft weiter als ich. Das klären wir noch.']]},
  {id:'L5',w:10,who:'lyra',l:[['Lyra','Egal, was am Weltenkern passiert – ich bin froh, dass ich diese Reise mit dir gemacht habe.'],['Zotik','Ich auch, Lyra. Ich auch.']]}];
function arcSoon(n,tries=0){if(MP.on)return;setTimeout(()=>{if(mode!=='play'||curCh!==n)return;if(dlg.on||menuOpen){if(tries<20)arcSoon(n,tries+1);return}
  S.arc=S.arc||{};const a=ARCS.find(q=>q.w===n&&!S.arc[q.id]&&S.party.includes(q.who));if(!a)return;S.arc[a.id]=1;saveGame(true);
  document.body.classList.add('cut');say(a.l.map(x=>x.slice()),()=>{document.body.classList.remove('cut');arcSoon(n)})},tries?2500:7000)}
/* Eigene Wohnung in Valdoria: ausruhen, speichern, Andenken ansehen, Einrichtung wählen */
const HOME_STYLES=['Gemütlich','Seefahrer','Sternenzimmer','Rissforscher'];
function homeTalk(){S.home=S.home||{};S.home.st=((+S.home.st||0)%HOME_STYLES.length+HOME_STYLES.length)%HOME_STYLES.length;const done=[];for(let n=2;n<=10;n++)if(chDone(n))done.push(CHP[n].name);const kk=Object.keys(S.arc||{}).length;
  say([['Zotik',`Meine Wohnung (${HOME_STYLES[S.home.st]}). ${done.length?'An der Wand hängen Andenken aus '+done.join(', ')+'.':'Noch ziemlich leer hier.'}${kk?' Im Regal liegen '+kk+' Erinnerungen an Gespräche mit meinen Freunden.':''}`]],null,
    [{t:'😴 Ausruhen & speichern',fn:()=>{S.hp=maxHp();S.mp=maxMp();cMpFull();for(const a of CMP){cmpRevive(a,1);a.hp=cmax(a.id)}saveGame(true);sfx('heal');toast('😴 Ausgeruht – alle geheilt, gespeichert')}},
     {t:'🛋️ Einrichtung ändern',fn:()=>{S.home.st=((+S.home.st||0)+1)%HOME_STYLES.length;saveGame(true);toast('🛋️ Neue Einrichtung: '+HOME_STYLES[S.home.st])}},
     {t:'Gehen',fn:()=>{}}])}
/* Professoriums gelöschte Erinnerungen: bei jedem Besuch ein Stück mehr, je weiter die Reise */
const PROF_ARC=[{need:2,l:[['Professorium','Ich summe seit Tagen dieselbe Melodie. Ich weiß nicht, woher ich sie kenne. Seltsam, oder?']]},
  {need:4,l:[['Professorium','Ich habe in meinen Notizen eine Handschrift gefunden. Meine eigene. Über den Weltenkern. Ich erinnere mich an kein Wort davon.']]},
  {need:6,l:[['Professorium','Zotik … ich muss dir etwas sagen. Ich war beim Großen Bruch dabei. Im Team, das den Kern stabilisieren sollte.'],['Professorium','Danach habe ich meine Erinnerungen gelöscht. Absichtlich. Ich wollte nicht mehr wissen, was wir getan haben.'],['Zotik','Und jetzt?'],['Professorium','Jetzt baue ich Luftschiffe. Das ist leichter.']]},
  {need:8,l:[['Professorium','Hier, nimm diesen Kristall. Darin liegt, was ich vergessen habe.'],['Professorium','Bewahre ihn auf. Falls ich es eines Tages doch wissen will … oder du es wissen musst.'],['Zotik','Ich passe darauf auf, versprochen.']]}];
function profArc(){S.arc=S.arc||{};const k=PROF_ARC.findIndex((a,i)=>!S.arc['P'+i]&&chDone(a.need));if(k<0)return false;S.arc['P'+k]=1;saveGame(true);say(PROF_ARC[k].l.map(x=>x.slice()));return true}
/* ---- Nautilux-Werkstatt: Teile kaufen, die den Flug verändern (Kanone, Hülle, Triebwerk, Schildgenerator, Magnet) ---- */
const NPARTS=[['g','🔫 Riss-Kanone','mehr Schaden und Schüsse, schnelleres Feuer',[2,5,8]],['h','🛠️ Panzerhülle','+25 Hülle je Stufe',[3,6,9]],['e','🚀 Triebwerk','wendiger',[4,7,10]],['s','🛡️ Schildgenerator','Start mit Schild',[5,8,10]],['m','🧲 Splittermagnet','zieht Ringe und Extras an',[6]]];   /* Stufe n wird frei, wenn das Kapitel in der Liste geschafft ist */
function nautShop(){const P=(S.fl.parts=S.fl.parts||{});say([['Professorium',`Meine Werkstatt! Jedes Kapitel liefert mir neue Bauteile. Du hast ${S.shards} 💎. Welches Teil baue ich ein?`]],null,[...NPARTS.map(([k,n,d,req])=>{const lv=P[k]||0,cost=60*(lv+1);if(lv>=req.length)return{t:`${n} (max.)`,fn:()=>nautShop()};if(!chDone(req[lv]))return{t:`${n} Stufe ${lv+1} · 🔒 nach Kapitel ${req[lv]}`,fn:()=>{say([['Professorium',`Dafür fehlt mir noch ein Bauteil aus Kapitel ${req[lv]}. Bring mir den Riss dort in Ordnung, dann baue ich es ein.`]],()=>nautShop())}};return {t:`${n} Stufe ${lv+1} · ${cost} 💎`,fn:()=>{if(S.shards<cost){toast('Zu wenig Splitter');return nautShop()}S.shards-=cost;P[k]=lv+1;sfx('level');toast(`🔧 ${n} Stufe ${lv+1}: ${d}`);saveGame(true);setTimeout(nautShop,300)}}}),{t:'Fertig',fn:()=>{}}])}
/* ---- Nautilux-Flug zwischen den Welten ---- */
const FLH=(()=>{const d=document.createElement('div');d.id='flt';d.hidden=true;d.innerHTML='<div class="ft"><b id="flTo"></b><small id="flFrom"></small></div><div class="fb"><i id="flP"></i></div><div class="fs">🛡️ <b id="flHp">100</b> · 💎 <b id="flGot">0</b> <span id="flPw"></span> <span id="flCo"></span></div><div id="flCh"><i></i></div><div id="flPop"></div><button id="flSkip">Überspringen ▸</button><button id="flInv">↕</button><button id="flFire">🔫<small>Feuer</small></button><div class="fh"></div>';document.body.appendChild(d);
  d.querySelector('#flSkip').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();FL.skip()});
  // Feuer-Knopf (halten = Schnellfeuer, lange halten + loslassen = Riss-Strahl) und Steuerung umkehren (gemerkt)
  const st={fire:false,inv:(()=>{try{return localStorage.getItem('zotik_flyinv')==='1'}catch(e){return false}})()};
  const fb=d.querySelector('#flFire'),ib=d.querySelector('#flInv'),fireOn=e=>{e.preventDefault();e.stopPropagation();st.fire=true;try{fb.setPointerCapture(e.pointerId)}catch(_){}},fireOff=()=>{st.fire=false};
  fb.addEventListener('pointerdown',fireOn);fb.addEventListener('pointerup',fireOff);fb.addEventListener('pointercancel',fireOff);fb.addEventListener('lostpointercapture',fireOff);
  const invTxt=()=>{ib.textContent=st.inv?'↕ umgekehrt':'↕ normal'};invTxt();
  ib.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();st.inv=!st.inv;try{localStorage.setItem('zotik_flyinv',st.inv?'1':'0')}catch(_){}invTxt()});
  // Touch: irgendwo aufs Bild tippen und ziehen = steuern
  let o=null;const vec=[0,0];d.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;o=[e.clientX,e.clientY];d.setPointerCapture(e.pointerId)});d.addEventListener('pointermove',e=>{if(!o)return;vec[0]=Math.max(-1,Math.min(1,(e.clientX-o[0])/60));vec[1]=Math.max(-1,Math.min(1,-(e.clientY-o[1])/60))});
  const up=()=>{o=null;vec[0]=vec[1]=0};d.addEventListener('pointerup',up);d.addEventListener('pointercancel',up);
  let popT=0;return{vec,st,pop(t){const p=$('flPop');p.textContent=t;p.style.opacity=1;clearTimeout(popT);popT=setTimeout(()=>{p.style.opacity=0},1800)},show(a,b,m){$('flFrom').textContent='von '+a;$('flTo').textContent=(m==='sea'?'⛵ ':m==='walk'?'🥾 ':'')+'Kurs: '+b;d.querySelector('.fh').textContent=m?'Lenken: Stick / WASD / Joystick · Kisten und Ringe sammeln, Hindernissen ausweichen':TOUCH?'Ziehen = lenken (oben = hoch) · 🔫 halten = Schnellfeuer, lange halten + loslassen = Riss-Strahl · Block-Wände zerschießen, Extras sammeln':'Lenken: Stick / WASD (oben = hoch) · '+KH('atk')+' / Leertaste halten = Schnellfeuer, lange halten + loslassen = Riss-Strahl · Block-Wände zerschießen, Extras einsammeln';fb.style.display=m?'none':'';ib.style.display=m?'none':'';$('flPw').textContent='';$('flCo').textContent='';d.hidden=false},update(o){$('flP').style.width=Math.round(o.prog*100)+'%';$('flHp').textContent=Math.round(o.hp);$('flGot').textContent=o.got;$('flPw').textContent=o.pw||'';$('flCo').textContent=o.combo>=2?'×'+o.combo:'';$('flCh').firstChild.style.width=Math.round((o.chg||0)*100)+'%'},hide(){d.hidden=true}}})();
const FL=createFlight({renderer,animShip:(g,s,dt,t)=>NMD().animate(g,s,dt,t),makeShip:()=>{const sv=[naut.spin,naut.ex],g=makeNaut();naut.spin=sv[0];naut.ex=sv[1];return g},netz:(...a)=>TFX().netz(...a),makeIsle:n=>MINI.island(n),makeWalker:()=>{const f=makeFox();return{root:f.root,anim:(t,mv)=>animFox(f,t,mv,false)}},inputVec:()=>{const v=inputVec();return(v[0]||v[1])?v:FLH.vec},fireHeld:()=>FLH.st.fire||!!keys[INP.code('atk')]||!!keys.Space,invertY:()=>FLH.st.inv,sfx,hud:FLH});
addEventListener('keydown',e=>{if(mode==='flight'&&(e.code==='Escape'||e.code==='Backspace')){e.preventDefault();FL.skip()}});
const MINI=createMinis({T,M,mk,G,glow});
const hx=c=>'#'+((c||0)>>>0).toString(16).padStart(6,'0');
function fmtPT(){const m=Math.floor((S.pt||0)/60);return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')}
/* Kopfzeile (Welt) und Figurenkarte des Menüs */
function menuChrome(){const w=wInfo(curCh),hd=$('mhead'),ch=$('mchar');
  if(hd)hd.innerHTML=`<b class="mh-t">MENÜ</b><span class="mh-w"><em>${w.em}</em><span><small>${w.kind}</small><b>${w.name}</b></span></span>`;
  if(ch){const hp=Math.max(0,S.hp/maxHp()),mp=Math.max(0,S.mp/maxMp());ch.innerHTML=`<div class="mc-f" style="background-image:url(${FACE.zotik})"></div><div class="mc-i"><b>Zotik <small>Stufe ${S.lvl}</small></b><div class="mc-b hp"><i style="width:${hp*100}%"></i><span>LP ${Math.ceil(S.hp)} / ${maxHp()}</span></div><div class="mc-b mp"><i style="width:${mp*100}%"></i><span>MP ${Math.floor(S.mp)} / ${maxMp()}</span></div><div class="mc-s"><span>💎 ${S.shards}</span><span>⏱ ${fmtPT()}</span></div></div>`}}
/* Weltreise als Sternenkarte: jede Welt ist eine kleine Insel, leuchtende Pfade verbinden die geöffneten Welten */
function travelNodes(){const L=[],add=(n,x,y,o)=>L.push(Object.assign({n,x,y},o));
  add(13,5,14,{open:chOpen(13)});
  for(let n=1;n<=MAXCH;n++)add(n,5+(n-1)*9,n%2?60:36,{open:chOpen(n),done:chDone(n)});
  add(14,23,12,{open:chOpen(14),done:!!S.fl.pix_done});
  /* Märchenwelten: mehrere hängen am selben Kapitel – gleichmäßig verteilt und versetzt in zwei Reihen, damit sich Inseln und Namen nicht überlappen */
  const MWS=MW.slice().sort((a,b)=>a.link-b.link||a.n-b.n);MWS.forEach((w,i)=>{const s=MWX().st(w.id);add(w.n,12+i*(84/Math.max(1,MWS.length-1)),i%2?75:88,{open:MWX().unlocked(w),done:!!s.done,mw:w,prog:(s.m||0)+'/'+w.ms.length})});
  return L}
function travelHTML(){const L=travelNodes(),P=n=>L.find(q=>q.n===n),sel=P(mState.tw)||P(curCh)||L[1];
  const seg=(a,b,lit,cl)=>a&&b?`<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="${cl||''}${lit?' lit':''}"/>`:'';
  let sv='';for(let n=1;n<MAXCH;n++)sv+=seg(P(n),P(n+1),P(n).open&&P(n+1).open);
  sv+=seg(P(13),P(1),P(13).open,'sd')+seg(P(14),P(2),P(14).open,'sd');
  for(const q of L)if(q.mw)sv+=seg(P(q.mw.link),q,q.open,'sd')+seg(q,P(q.mw.link+1),q.open&&P(q.mw.link+1).open,'sd');
  let h=(X.course?'<h3>🚤 Nautilux · Kurs setzen</h3><p style="color:var(--dim);font-size:13px;margin:0 0 6px">Wähle eine erreichte Welt. Gesperrte Welten sind ausgegraut und noch nicht anfahrbar.</p>':'')+`<div class="smap"><div class="smi"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${sv}</svg>`;
  for(const q of L){const w=wInfo(q.n),col=(ISLE[q.n]||{}).c||0x8ab8ff;
    h+=`<button class="wn${q.mw?' mw':''}${q.open?'':' lock'}${q.done?' done':''}${q.n===curCh?' here':''}${q===sel?' on':''}" data-tw="${q.n}" style="left:${q.x}%;top:${q.y}%;--wc:${hx(col)}"><img src="${MINI.thumb(renderer,q.n)}" alt=""><span>${q.open?(q.mw?(ISLE[q.n]||w).n||w.name:w.name):'???'}</span>${q.n===curCh?'<b class="wh">●</b>':q.done?'<b class="wd">✓</b>':q.open?'':'<b class="wl">🔒</b>'}</button>`}
  h+='</div></div>';
  {const w=wInfo(sel.n),mpBlock=sel.mw&&MP.on;h+=`<div class="wsel" style="--wc:${hx((ISLE[sel.n]||{}).c)}"><img src="${MINI.thumb(renderer,sel.n)}" alt=""><div><small>${w.kind}${sel.done?' · ✅ abgeschlossen':''}</small><b>${sel.open?w.name:'Unbekannte Welt'}</b><p>${sel.open?w.sub+(sel.mw?' · '+sel.prog+' Aufträge':''):sel.mw?'Öffnet sich nach '+wInfo(sel.mw.link).name:'Noch verschlossen'}</p></div><span>${sel.n===curCh?'<small>Du bist hier</small>':sel.open&&!mpBlock?`<button class="trv" data-n="${sel.n}">${X.course?'🧭 Kurs setzen ▸':'Reisen ▸'}</button>`:sel.open?'<small>nicht im Koop</small>':''}</span></div>`}
  // Casino direkt aus dem Menü (vorher nur als Gebäude in Kapitel 3 – viele fanden es nicht)
  if(!X.course)h+=`<h3>🎰 Golden Star Casino</h3><div class="row"><span>Begehbares Casino in Valdoria: Kristallslots, Sternenrad, Höher oder Tiefer – nur Spiel-Splitter, kein Echtgeld<br><small style="color:var(--dim)">${S.cas&&S.cas.off?'Geräte ausgeschaltet – einschalten bei Stella am Eingang oder unter Steuerung → Optionen':'Westlich vom Marktplatz, das Haus mit dem goldenen Stern'}</small></span><span>${chOpen(3)&&curCh!==3?'<button class="cpb" id="goCas">Hinreisen</button>':curCh===3?'du bist in Valdoria':'ab Kapitel 3'}</span></div>`;
  return h}
/* ---- Tor zu den Welten (Lunaris & Kapitel) ---- */
function portalAt(x,z,col){const y=hgt(x,z),g=new T.Group();g.position.set(x,y,z);
  g.add(mk(G.cyl,M(0x8d93b0,{r:.6}),0,.2,0,3.2,.4,3.2));
  const ring=mk(G.tor,M(col,{e:col,ei:1.6,r:.3}),0,2.7,0,2.2,2.2,2.2,false);g.add(ring);
  const sw=mk(new T.CircleGeometry(1,28),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.35,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}),0,2.7,0,2,2,1,false);g.add(sw);
  for(const s of [-1,1])g.add(mk(G.cyl0,M(0x8e93ae),s*2.5,1.4,0,.35,2.8,.35));
  g.add(glow(col,7,0,2.7,0,.5));scene.add(g);addCol(x,z,1.7);
  const K=WLD?KT:LUNA;if(K){K.fit(g,'tor',{hide:g.children.filter(m=>m.isMesh&&m!==sw),mat:{kristall:M(col,{e:col,ei:.9,r:.2})}});sw.position.y=2.95;sw.scale.set(2.02,2.02,1)}
  animObjs.push({fn(t){ring.rotation.z=t*.5;sw.material.opacity=.28+Math.sin(t*2)*.08}});
  INT.push({x,z:z+2.4,name:'Weltentor',pr:'Weltentor',rad:4,talk(){
    if(S.stage<8)return say([['Zotik','Das Tor schläft noch. Es reagiert wohl erst, wenn der Riss in Lunaris geschlossen ist.']]);
    lyraBridge(()=>toggleMenu(true,'travel'))}});return g}
portalAt(0,-18,0x7ab8ff);
/* Tor zur Bunten Insel (grün, neben dem Weltentor) */
function bunteTor(x,z){const g=portalAt(x,z,0x4cd07d);INT.pop();
  INT.push({x,z:z+2.4,name:'Bunte Insel',pr:'Tor zur Bunten Insel',rad:4,talk(){
    say([['Zotik','Ein grünes Tor! Dahinter liegt die Bunte Insel – ein fröhliches Land mit Fahrzeugen, Freunden und einer kleinen Insel namens Lunaris.'],['Lyra','Möchtest du hinüberreisen? Dein Fortschritt wird vorher gespeichert, und du kannst jederzeit zurückkehren.']],null,[{t:'🏝️ Hinüberreisen',fn:toBunt},{t:'Noch nicht',fn(){}}])}});return g}
bunteTor(-8,-19);

/* ================= Zwischensequenzen, Rätsel, Begleiter ================= */
const CUT={"LUN_DREAM":[["Erzähler","Ein Flüstern zieht durch den Schlaf. Irgendwo bricht etwas."],["???","… Weltenhörer …"],["Zotik","Wer ist da?!"]],"LUN_ORUN":[["Orun","Ein Weltenhörer. Ein Resonanzträger. Nach so langer Zeit."],["Zotik","Ich weiß nicht, wovon du redest – aber du lässt Lunaris in Ruhe!"]],"LUN_RIFT_VISION":[["Erzähler","Der große Riss flackert. Bilder fremder Welten ziehen vorbei."],["Orun","Ich habe diesen Riss gehütet, seit der Kern zerbrach. Du hörst ihn, Weltenhörer – darum durfte ich dich nicht gehen lassen, ohne dich zu prüfen."],["Erzähler","Im Licht liegt eine Klinge, die auf Zotik zu antworten scheint."],["Orun","Ein Echo des Kerns steckt in ihr. Es wird dich zu den Splittern führen, die verstreut wurden. Finde sie, bevor es ein anderer tut."]],"LUN_LYRA_BRIDGE":[["Lyra","Professorium! Ich bin gekommen, so schnell ich konnte."],["Lyra","Das ist also der Resonanzträger. Dann hat es begonnen."],["Lyra","Der Weltenstein im Dorf führt zu den anderen Welten. Meine Familie hat in Elaris geforscht – dort fangen wir an, Zotik."],["Zotik","Dann zeig mir den Weg."]],"ELA_ARRIVAL":[["Erzähler","Hinter dem Weltenstein öffnet sich ein Wald, dessen Wege sich leise verschieben."],["Lyra","Elaris. Hier hat meine Familie früher geforscht. Ich komme mit dir, Zotik."],["Zotik","Dann los."]],"ELA_TURM_EPILOG":[["Zotik","Geschafft."],["Nia","Du hast gerade eine uralte Weltenmaschine geknackt und sagst einfach ‚geschafft‘?"],["Zotik","Was soll ich sonst sagen?"],["Rovan","Vielleicht nichts. Die Tür ist offen."],["Zotik","Das ist ein gutes Argument."],["Erzähler","Elaris-Lore: Der Turm speicherte einst die Erinnerungen des Waldes, bevor der Große Bruch sie zerstreute."]],"ELA_QUEEN":[["Wurzelkönigin","Ihr tragt den Klang des Kerns in diesen Wald. Er hat mich einst zerrissen."],["Lyra","Sie erinnert sich an den Großen Bruch!"],["Zotik","Dann helfen wir ihr, ihn zu vergessen."]],"ELA_QUEEN_DEFEAT":[["Erzähler","Die Wurzeln sinken zurück in die Erde. Ein letztes Bild flackert: Forscher, ein geteilter Kern, ein Name, der nicht gesagt wird."],["Rovan","Ich war damals in der Nähe. Ich habe den Schrei gehört."],["Lyra","Zurück zu Mara. Sie muss das hören."]],"VAL_ARRIVAL":[["Erzähler","Valdoria. Lichter, Stimmen, Glocken – eine Stadt, die niemals schläft."],["Nia","So viele Leute! Hier verliert man sich schneller als im lebenden Wald."],["Lyra","Die Risse wurden auch hier gemeldet. Unter der Stadt, in den alten Kanälen."],["Lyra","Mara hat uns einen Brief an die Gilde mitgegeben. Wir sollen uns bei Harlan melden."]],"VAL_WAECHTER":[["Kanalwächter","Die Stadt über mir lärmt seit tausend Jahren. Der Splitter in meiner Brust lässt mich endlich antworten."],["Lyra","Ein Splitter des Weltenkerns! Die Wurzelkönigin trug den ersten – das hier ist der zweite."],["Zotik","Dann holen wir ihn raus, bevor er die Stadt flutet."]],"VAL_WAECHTER_DEFEAT":[["Erzähler","Das Wasser sinkt. Im Schlamm glimmt ein Splitter, kalt wie Mondlicht."],["Lyra","Jemand hat diese Splitter verteilt. Mit Absicht."],["Lyra","Wenn die Aufzeichnungen meiner Familie stimmen, gibt es sieben. Der zweite lag hier."],["Nia","Zurück zu Harlan. Die Gilde muss das erfahren."]],"SOL_ARRIVAL":[["Erzähler","Solmera. Wo der Sand sich erinnert. Die Oase Qamra liegt wie ein grünes Versprechen zwischen den Dünen."],["Nia","Ist das heiß! Und ich dachte, Valdoria im Hochsommer wäre schlimm."],["Lyra","Der Weltenstein hat uns an die Oase gebracht. Die Risse liegen weiter draußen, in der Wüste."]],"SOL_RUINS":[["Erzähler","Der Wind dreht, und der Sand rinnt von den Stufen. Unter den Dünen öffnet sich eine Treppe in die Tiefe."],["Lyra","Eine ganze Stadt, unter dem Sand begraben. Seht ihr die Spiegel an den Mauern? Das ist ein Rätsel aus Licht."]],"SOL_KHAROS":[["Kharos","Der Sand erinnert sich an jeden, der kam. An jeden, der ging. An jeden, der blieb."],["Lyra","Ein weiterer Splitter des Weltenkerns – er sitzt tief in seiner Brust."],["Zotik","Dann lassen wir den Sand diesmal vergessen."]],"SOL_KHAROS_DEFEAT":[["Erzähler","Der Koloss zerfällt zu Sand, und der Wind trägt ihn fort. Im Staub glimmt ein Splitter, warm wie ein Sonnenaufgang."],["Lyra","Drei Splitter, drei Welten. Jemand hat sie verstreut – und wir folgen der Spur."],["Nia","Erst zurück zu Nuri. Sie wartet an der Oase."]],"AQU_ARRIVAL":[["Erzähler","Aqualis. Die Stadt unter dem Meer. Über den gläsernen Kuppeln ziehen Fischschwärme wie Wolken."],["Nia","Wir atmen hier unten? Ich schwöre, ich halte trotzdem kurz die Luft an."],["Lyra","Der Splitter, den wir suchen, muss in der Tiefe liegen. Fragen wir nach den Ingenieuren der Kuppeln."]],"AQU_ARCHIVE":[["Erzähler","Die Strömung zieht sich zurück, und im Boden der Höhle öffnet sich eine Treppe aus Perlmutt."],["Nerea","Das Weltenarchiv. Ich habe nur die Pläne gesehen, nie die Kammern selbst. Dort unten fließt alles gegeneinander."]],"AQU_NERYX":[["Neryx","Das Meer vergisst nichts. Es drückt, bis nichts mehr bleibt, als es erinnern kann."],["Lyra","Der vierte Splitter – er sitzt in ihrem Kern und treibt die Strudel an."],["Rovan","Das Meer erinnert sich an den Bruch. Ich habe das Geräusch damals gehört – und bin gelaufen."],["Zotik","Dann lassen wir die Strömung diesmal los."]],"AQU_NERYX_DEFEAT":[["Erzähler","Neryx löst sich in einen Strudel aus Licht auf. Der Druck weicht, und im Wasser glimmt ein Splitter wie eine Perle."],["Lyra","Vier Splitter, vier Welten. Wer sie verstreut hat, kennt jede Strömung."],["Nia","Erst zurück zu Nerea. Sie wartet an der Kuppel."]],"FRO_ARRIVAL":[["Erzähler","Frosthain. Der Winter, der nichts vergisst. Zwischen verschneiten Dächern steigt Rauch aus dem Dorf Hjalm, und jenseits der Wälder glimmt ein kaltes, blaues Licht."],["Nia","Meine Zehen sind schon steif, und wir sind erst fünf Schritte gegangen!"],["Lyra","Der fünfte Splitter hat die Zeit hier erstarren lassen. Fragen wir im Dorf nach dem Weg."]],"FRO_CITY":[["Erzähler","Hinter den Bäumen öffnet sich der Wald, und die gefrorene Stadt liegt vor euch – Türme aus Eis, Straßen aus Glas, mittendrin ein Licht, das schlägt wie ein Herz."],["Rovan","Niemand hat hier je einen Fuß hingesetzt und ist gleich wieder umgekehrt."],["Zotik","Dann gehen wir auf der anderen Seite wieder raus."]],"FRO_AVARN":[["Avarn","Ich bewahre jeden Atemzug. Nichts darf vergehen, nichts darf sich ändern."],["Lyra","Der fünfte Splitter sitzt in seiner Brust. Er friert die Zeit ein, um nichts zu verlieren."],["Zotik","Dann taut es auf. Alles, was bleibt, muss irgendwann weitergehen."]],"FRO_AVARN_DEFEAT":[["Erzähler","Avarn zerspringt in tausend funkelnde Flocken. Der Wind trägt sie davon, und in der Stille glimmt ein Splitter wie ein Stern im Schnee."],["Lyra","Fünf Splitter, fünf Welten – und nun der sechste. Jemand verteilt sie mit Absicht."],["Nia","Erst zurück zu Falk. Und zu einem heißen Tee."]],"IGN_ARRIVAL":[["Erzähler","Ignara. Das Feuer unter der Welt. Über Kaldera hängt roter Dunst, und aus dem Krater darüber steigen Funken wie umgekehrter Schnee."],["Nia","Nach Frosthain ist mir endlich warm. Zu warm, vielleicht."],["Lyra","Der sechste Splitter steckt im Herzen des Berges. Fragen wir in der Stadt nach dem Weg in die Minen."]],"IGN_MINES":[["Erzähler","Am Ende der Aschefelder klafft das Tor der Minen. Aus der Tiefe pulst rotes Licht, im Takt eines viel zu schnellen Herzschlags."],["Rovan","Das ist kein Berggrollen. Das ist ein Herz."],["Zotik","Dann bringen wir es zur Ruhe."]],"IGN_MAGMARION":[["Magmarion","Ich halte den Berg zusammen. Jeder Funke, jede Flamme – alles brennt durch mich."],["Lyra","Der Splitter sitzt in seiner Brust. Er treibt das Magma an und lässt ihn nicht ruhen."],["Nia","Der Berg leidet, das sieht man. Los, bevor ich es mir anders überlege."],["Zotik","Dann lassen wir das Feuer endlich ausatmen."]],"IGN_MAGMARION_DEFEAT":[["Erzähler","Magmarion zerfällt zu glühender Asche. Der Berg seufzt tief, und im Rauch schwebt ein Splitter, warm wie ein Sonnenuntergang."],["Lyra","Sechs Splitter, sechs Welten. Jemand sammelt sie nicht – jemand verteilt sie."],["Nia","Erst zurück zu Brenna. Und ein kühles Getränk."]],"NOC_ARRIVAL":[["Erzähler","Noctaris. Die Stadt der Erinnerungen. Über Nocturna steht kein Mond und keine Sonne – nur ein tiefes, violettes Dunkel, in dem Tausende Laternen treiben."],["Nia","Hier ist es nie Tag?"],["Lyra","Der siebte Splitter. Und Noctaris zeigt eine zweite Version der Welt, getrennt von unserer. Fragen wir nach jemandem, der sich auskennt."]],"NOC_NULL":[["Erzähler","Am Ende der Vergessenen Gassen steht ein Tor aus reinem Dunkel. Wer hineinsieht, erinnert sich an Dinge, die nie waren."],["Rovan","Ich sehe mein Haus. Es hat ein rotes Dach. Ich hatte nie ein rotes Dach."],["Zotik","Dann gehen wir hinein, solange wir noch wissen, wer wir sind."]],"NOC_HUETER":[["Erinnerungshüter","Ich bewahre alles. Auch das, was nie war. Besonders das, was nie war."],["Lyra","Der Splitter sitzt in seiner Brust. Er schreibt Erinnerungen, die die Welt nie erlebt hat."],["Zotik","Dann sorgen wir dafür, dass nur Wahres bleibt."]],"NOC_HUETER_DEFEAT":[["Erzähler","Der Erinnerungshüter zerfällt zu Tausenden Lichtpunkten, und jeder zeigt kurz ein Bild: ein Gesicht, ein Haus, ein Morgen. Dann steigt ein Splitter aus dem Dunkel, kühl wie Mondlicht."],["Lyra","Sieben Splitter. Und zwei Versionen der Welt, die der Kern gespeichert hat. Wer hat das so gebaut?"],["Nia","Erst zurück zu Eryn. Ich will wissen, ob es morgen wird."]],"AST_ARRIVAL":[["Erzähler","Astralis. Inseln auf Wolken, Brücken aus Licht, und über allem ein Himmel, der näher ist als irgendwo sonst. Luftschiffe gleiten durch den Wolkenhafen."],["Nia","Mir wird gleich schwindelig. Und es ist wunderschön."],["Lyra","Alle sieben Splitter sind gefunden. Und Astralis zeigt die andere Version der Welt – die, die Noctaris gespiegelt hat. Wir suchen die Navigatoren."]],"AST_RUINS":[["Erzähler","Am Ende der Schwebeinseln ragen die Sternenruinen aus den Wolken. Ihre Bögen sind aus Licht, und die Sterne darüber stehen falsch."],["Rovan","Das sind nicht die Sterne, die ich kenne."],["Zotik","Dann bringen wir sie zurück an ihren Platz."]],"AST_SOLYRA":[["Astralgeist Solyra","Ich webe, was oben ist, und halte, was unten fällt. Wer an meinen Fäden zieht, stürzt."],["Lyra","Sie ist kein Splitterträger, aber der Riss hat ihre Fäden verknotet. Sie verschiebt die Sterne."],["Lyra","Die Karten meiner Familie enden hier. Sie wussten, dass es Astralis gibt – und haben nie gewagt, es zu betreten."],["Zotik","Dann weben wir sie neu."]],"AST_SOLYRA_DEFEAT":[["Erzähler","Solyra löst sich in Sternenstaub auf, und für einen Augenblick steht der Himmel still und klar. Dann steigt ein Leuchten aus dem Licht, leicht wie eine Feder, und weist nach Elyndra."],["Lyra","Sieben Splitter sind beisammen. Zwei Versionen der Welt, die einander spiegeln – und eine Stadt dazwischen."],["Nia","Erst zurück zu Aera. Ich brauche festen Boden. Kurz."]],"ELY_ARRIVAL":[["Erzähler","Elyndra. Straßen, die sich in der Luft verzweigen, Häuser, die in mehreren Wirklichkeiten zugleich stehen, und über allem ein Himmel aus Spiegeln, in dem sich alle Welten zeigen."],["Nia","Ich sehe Lunaris da oben. Und Frosthain. Und – ist das Valdoria?"],["Lyra","Das ist der Ort, an dem alles zusammenläuft. Der Weltenkern ist nah. Suchen wir jemanden, der sich auskennt."]],"ELY_VOID":[["Erzähler","Am Ende der Realitätsebenen klafft der Weltenspalt: ein Riss, so groß wie eine Stadt, in dem sich Echos aller Welten spiegeln."],["Rovan","Ich sehe mich selbst. Dutzende Male."],["Zotik","Dann suchen wir den Weg, der wirklich unser ist."]],"ELY_ELYON":[["Elyon","Ihr habt die Splitter gebracht. Sieben Stück – genug, um den Kern zu schließen. Gebt sie mir, und die Welten sind wieder eins."],["Lyra","Elyon. Du willst nicht retten. Du willst nicht verlieren."],["Elyon","Ist das nicht dasselbe?"],["Zotik","Nein. Und wir geben dir nichts."]],"ELY_ELYON_DEFEAT":[["Erzähler","Elyon sinkt auf die Knie. Der Weltenkern über ihm pulsiert ruhig, und die Splitter in Zotiks Tasche antworten mit einem leisen Klang – sieben Töne, ein Akkord."],["Erzähler","Dann bricht Elyons Erinnerung auf, und alle sehen sie: den Tag, an dem der Kern geteilt wurde."],["Elyon","Wir waren sieben. Veyra, das Professorium, Lyras Eltern, ich – und die Eltern eines Kindes, das den Kern hören konnte."],["Erzähler","Ein Kind, das die Hände auf den Kern legt. Ein Licht. Ein Schrei, der Welten zerreißt."],["Elyon","Dich, Zotik. Der Kern antwortete dir, und aus dem Teilen wurde der Bruch. Veyra versiegelte deinen Klang, um dich zu schützen. Ich wollte alles zurückholen, was wir verloren hatten."],["Zotik","Meine Träume. Das Flüstern. Das war kein Fremder – das war ich selbst."],["Lyra","Meine Familie war dabei. Darum hat mir der Weltenstein die Tür geöffnet."],["Elyon","Ich wollte nur, dass nichts verloren geht."],["Lyra","Dann lass uns zeigen, wie man bewahrt, ohne zu verschmelzen."],["Lyra","Der Kern bleibt ruhig, solange die Splitter getrennt bleiben – und doch miteinander verbunden."],["Nia","Gehen wir nach Hause. Alle Heime, die wir haben."]]};
Object.assign(CUT,LCUT);
const PZD={"LUN_MOONGATE":{"name":"Mondtor","kind":"dials","hints":["Die drei Scheiben zeigen Mondphasen. Elwens alte Geschichten sprechen von 'voll, neu, abnehmend'.","Linke Scheibe: Vollmond. Mitte: Neumond.","Rechte Scheibe: abnehmender Mond – dreimal drehen."],"cur":0,"sol":[2,0,3],"init":[0,0,0],"dial_count":3,"dial_states":4,"sym":["🌑","🌒","🌕","🌘"]},"LUN_RESONANCE_BRIDGE":{"name":"Resonanzbrücke","kind":"sequence","hints":["Die Kristalle summen unterschiedlich hoch. Beginne beim tiefsten Ton.","Reihenfolge der Töne: tief, mittel-tief, mittel-hoch, hoch.","Kristalle 3, 1, 4, 2 (von links gezählt)."],"cur":0,"sol":[2,0,3,1],"init":[],"nodes":4},"ELA_TURM":{"name":"Turm der Erinnerung","kind":"sequence","hints":["Die Wandbilder erzählen von einer Nacht, in der der Wald erwachte und zu leuchten begann.","Erst der Mond, dann das, was unter ihm wächst. Das Feuer kommt zuletzt.","Mond, dann Blatt, dann Kristall, dann Flamme."],"cur":80,"sol":[1,3,2,0],"init":[],"nodes":4,"node_labels":["Flamme","Mond","Kristall","Blatt"]},"VAL_VALVES":{"name":"Schleusenventile","kind":"valves","hints":["Jedes Ventil kippt mehrere Kanäle zugleich: volle laufen leer, leere laufen voll.","Das linke Ventil ist eine Falle – es flutet den Mittelkanal wieder, wenn er schon leer ist.","Mittleres Ventil einmal, dann rechtes Ventil einmal."],"cur":60,"sol":[0,0,0],"init":[1,1,1],"channels":3,"channel_labels":["West","Mitte","Ost"],"valve_map":[[0,1],[1,2],[0]]},"SOL_MIRRORS":{"name":"Sonnenspiegel","kind":"dials","hints":["Vier Spiegel fangen das Licht. Jeder zeigt anfangs nach Norden und lässt sich im Uhrzeigersinn weiterdrehen: Nord, Ost, Süd, West.","Das Relief an der Wand zeigt die Sonne im Osten, dann im Westen, dann wieder im Norden und zuletzt im Süden – der Reihe nach.","Erster Spiegel einmal drehen (Ost), zweiter dreimal (West), dritter gar nicht (Nord), vierter zweimal (Süd). Dann das Licht bündeln."],"cur":80,"sol":[1,3,0,2],"init":[0,0,0,0],"dial_count":4,"dial_states":4,"part_prompt":"Sonnenspiegel drehen","sym":["🔆","🔶","🌞","🔷"]},"AQU_CURRENTS":{"name":"Strömungsventile","kind":"valves","hints":["Vier Strömungen wirbeln durch das Archiv. Jedes Ventil kippt zwei benachbarte Strömungen zugleich: ruhige werden wild, wilde werden ruhig.","Jede Strömung muss am Ende ruhig sein, also genau einmal gekippt werden. Ventil 1 und Ventil 3 berühren zusammen alle vier Kanäle, ohne einen doppelt zu treffen.","Dreh das erste und das dritte Ventil (von links gezählt) je einmal. Die anderen beiden rührst du nicht an."],"cur":90,"sol":[0,0,0,0],"init":[1,1,1,1],"channels":4,"channel_labels":["Nord","Ost","Süd","West"],"valve_map":[[0,1],[1,2],[2,3],[0,3]]},"FRO_ICE":{"name":"Erinnerungseis","kind":"sequence","hints":["Fünf Eiskristalle erinnern sich an einen Tag. Sie leuchten in der Reihenfolge, in der der Tag verging – vom späten Abend zurück zum Morgen.","Der Abend steht rechts der Mitte, der Morgen ganz links.","Kristalle 4, 2, 5, 1, 3 (von links gezählt)."],"cur":100,"sol":[3,1,4,0,2],"init":[],"nodes":5},"IGN_VALVES":{"name":"Druckventile","kind":"valves","hints":["Vier Druckleitungen stehen unter Hochdruck. Jedes Ventil schaltet zwei Leitungen zugleich um.","Jede Leitung muss am Ende genau einmal geschaltet werden. Das erste und das zweite Ventil berühren zusammen alle vier Leitungen, ohne eine doppelt zu treffen.","Dreh das erste und das zweite Ventil (von links gezählt) je einmal. Die anderen beiden rührst du nicht an."],"cur":110,"sol":[0,0,0,0],"init":[1,1,1,1],"channels":4,"channel_labels":["Nord","Ost","Süd","West"],"valve_map":[[0,1],[2,3],[1,2],[0,3]]},"NOC_MEMORY":{"name":"Erinnerungsfolge","kind":"sequence","hints":["Fünf Säulen halten je eine Erinnerung. Sie leuchten in der Reihenfolge auf, in der sie wirklich geschahen – nicht in der, in der man sie erzählt.","Beginne mit der vierten Säule von links. Danach die erste, dann die letzte.","Säulen 4, 1, 5, 2, 3 (von links gezählt)."],"cur":120,"sol":[3,0,4,1,2],"init":[],"nodes":5},"AST_DIALS":{"name":"Sternenscheiben","kind":"dials","hints":["Vier Scheiben zeigen den Himmel zu vier Jahreszeiten: Frühling, Sommer, Herbst, Winter. Jede lässt sich Jahreszeit für Jahreszeit weiterdrehen.","Das Wandbild zeigt die Wanderung der Vögel: Sie brechen im Herbst auf, ruhen im Frühling, fliegen im Winter weiter und kehren im Sommer zurück – von links nach rechts.","Erste Scheibe zweimal drehen (Herbst), zweite gar nicht (Frühling), dritte dreimal (Winter), vierte einmal (Sommer). Dann das Sternbild entzünden."],"cur":130,"sol":[2,0,3,1],"init":[0,0,0,0],"dial_count":4,"dial_states":4,"part_prompt":"Sternenscheibe drehen","sym":["⭐","🌟","✨","💫"]},"ELY_ECHO":{"name":"Echofolge","kind":"sequence","hints":["Sechs Spiegel zeigen je ein Echo der Welten. Sie müssen in der Reihenfolge geweckt werden, in der die Welten einst getrennt wurden.","Die Trennung begann bei den Welten, die zuletzt entdeckt wurden: zuerst die fünfte Spiegelsäule von links, dann die zweite.","Spiegel 5, 2, 6, 1, 4, 3 (von links gezählt)."],"cur":140,"sol":[4,1,5,0,3,2],"init":[],"nodes":6}};

/* ================= Zwischensequenzen ================= */
Object.assign(PORT,{'Erzähler':['📖','#c8c8e8'],Lyra:['📘','#6a8ad9'],Rovan:['🛡️','#7a6a5a'],Orun:['🔥','#ffb040'],Mirael:['✨','#c8a0ff'],'Wurzelkönigin':['🌿','#3aff7a'],'Kanalwächter':['⚙️','#5ac8e0'],Kharos:['🏜️','#ffa030'],Neryx:['🌊','#3a7aff'],Avarn:['❄️','#6ac8ff'],Magmarion:['🌋','#ff4a1a'],'Erinnerungshüter':['🌙','#c84aff'],Solyra:['⭐','#ffd0ff'],Elyon:['🔮','#fff0b0']});
/* Filmische Kamera in Zwischensequenzen: je Zeile eine neue Einstellung (Totale, Über-die-Schulter, Nahaufnahme, Zweier), langsam fahrend */
const CNM={lyra:'Lyra',nia:'Nia',rovan:'Rovan',kael:'Kael',mirael:'Mirael',toren:'Toren',eryn:'Eryn',aera:'Aera',prof:'Professorium',mira:'Mira',rico:'RiCARDO'};
const CFACE={Vexa:0xb03aff,Korrod:0x7a9a3a,Mirrel:0x3ad8d8,Ashen:0x8a8a9a},CAPP=[];
function cineApp(who){const col=CFACE[who];if(!col)return null;let a=CAPP.find(o=>o.who===who);if(a)return a;const n=CAPP.length,an=pl.face+(n%2?.55:-.55),x=pl.x+Math.sin(an)*5.5,z=pl.z+Math.cos(an)*5.5,y=hgt(x,z),g=new T.Group();
  g.add(mk(G.cone,M(0x14101e,{r:.9}),0,1.1,0,.7,2.2,.7));g.add(mk(G.sph,M(0x14101e),0,2.35,0,.42,.46,.42));const mask=mk(G.sph,M(col,{e:col,ei:1.6}),0,2.38,.3,.32,.38,.14,false);g.add(mask);
  g.add(mk(G.box,M(0xffffff,{e:0xffffff,ei:2}),-.11,2.45,.44,.08,.035,.02,false));g.add(mk(G.box,M(0xffffff,{e:0xffffff,ei:2}),.11,2.45,.44,.08,.035,.02,false));
  for(const sx of[-1,1]){const sp=mk(G.cone,M(0x14101e),sx*.48,1.95,0,.16,.6,.16);sp.rotation.z=-sx*.9;g.add(sp)}const halo=mk(G.tor,M(col,{e:col,ei:1.2}),0,2.4,-.15,.62,.62,.05,false);g.add(halo);
  for(let i=0;i<6;i++){const sh=mk(G.cone,M(0x14101e),Math.sin(i*1.05)*.62,.18,Math.cos(i*1.05)*.62,.18,.5,.18);sh.rotation.x=Math.PI;g.add(sh)}g.add(glow(col,4.5,0,1.6,0,.6));
  g.position.set(x,y,z);g.rotation.y=Math.atan2(pl.x-x,pl.z-z);scene.add(g);emit(x,y+1.2,z,col,24,3,.9,.35,-2,2);sfx('portal');a={who,x,z,face:g.rotation.y,g};CAPP.push(a);
  animObjs.push({fn(t){if(!a.g.parent)return;a.g.position.y=y+.15+Math.sin(t*2+n)*.12;if(Math.random()<.2)emit(a.x,y+.4,a.z,col,1,.6,.8,.2,-1.5,1)}});return a}
function cineClear(){for(const a of CAPP){emit(a.x,a.g.position.y+1.2,a.z,CFACE[a.who],20,4,.6,.3,0,2);scene.remove(a.g)}CAPP.length=0}
function cineFocus(who){if(who==='Zotik')return[pl.x,pl.z,pl.face];{const a=cineApp(who);if(a)return[a.x,a.z,a.face]}for(const a of CMP)if(CNM[a.id]===who)return[a.x,a.z,a.face||0];let b=null,bd=40;for(const o of NPC){if(o.name!==who)continue;const d=Math.hypot(o.x-pl.x,o.z-pl.z);if(d<bd){bd=d;b=o}}return b?[b.x,b.z,b.face||0]:null}
function cineShot(who,i){if(mode!=='play'||!scene)return;const f=cineFocus(who),z=[pl.x,pl.z,pl.face],t=f||z,mx=(t[0]+z[0])/2,mz=(t[1]+z[1])/2,gy=hgt(mx,mz),sep=Math.hypot(t[0]-z[0],t[1]-z[1]),
  ang=f&&sep>.5?Math.atan2(t[0]-z[0],t[1]-z[1]):pl.face,k=(i+(who||'').length)%4;let p,l,dr;
  if(!f||who==='Erzähler'||who==='???'){const a=pl.face+Math.PI+(i%2?.9:-.9);p=[pl.x+Math.sin(a)*9,gy+5.5,pl.z+Math.cos(a)*9];l=[pl.x,gy+1.4,pl.z];dr=[Math.cos(a)*.6,-.15,-Math.sin(a)*.6]}
  else if(k===0||sep<.5){const a=t[2];p=[t[0]+Math.sin(a)*3.4,hgt(t[0],t[1])+1.9,t[1]+Math.cos(a)*3.4];l=[t[0],hgt(t[0],t[1])+1.5,t[1]];dr=[Math.cos(a)*.25,0,-Math.sin(a)*.25]}
  else if(k===1){const o=who==='Zotik'?-1:1,bx=o>0?z[0]:t[0],bz=o>0?z[1]:t[1],a=ang+(o>0?0:Math.PI);p=[bx-Math.sin(a)*2.6+Math.cos(a)*1.1,hgt(bx,bz)+2.1,bz-Math.cos(a)*2.6-Math.sin(a)*1.1];l=[t[0],hgt(t[0],t[1])+1.4,t[1]];dr=[0,.05,0]}
  else if(k===2){const a=ang+Math.PI/2;p=[mx+Math.sin(a)*(sep+4),gy+2.4,mz+Math.cos(a)*(sep+4)];l=[mx,gy+1.3,mz];dr=[Math.sin(ang)*.35,0,Math.cos(ang)*.35]}
  else{const a=ang+Math.PI*.75;p=[mx+Math.sin(a)*7,gy+3.6,mz+Math.cos(a)*7];l=[mx,gy+1.2,mz];dr=[Math.cos(a)*.5,-.1,-Math.sin(a)*.5]}
  CAMO={t:0,p,l,dlg:true,drift:dr}}
Object.assign(CUT,{
"CJ_nia":[["Nia","Hey, Wolkenträumer! Ich bin Nia. Wenn ihr schon halb Elaris auf den Kopf stellt, will ich wenigstens dabei sein."],["Zotik","Ein Bogen mehr kann nicht schaden."],["Nia","Ein Bogen? Ich bin die beste Schützin zwischen hier und Valdoria. Gewöhn dich schon mal dran."],["Felli","Pip!"]],
"CJ_rovan":[["Rovan","Ich habe lange geschwiegen. Doch der Klang des Kerns ruft mich zurück."],["Zotik","Du kennst die Geschichte des Risses?"],["Rovan","Ich war dabei. Ich erzähle sie, wenn die Zeit reif ist. Bis dahin halte ich euch den Rücken frei."]],
"CJ_kael":[["Kael","Zwei Klingen sind besser als eine. Und ich schulde dem Berg noch einen Gefallen."],["Zotik","Willkommen im Team, Kael."],["Kael","Pass auf dich auf, Weltenhörer. Ich pass auf den Rest auf."]],
"CJ_mirael":[["Mirael","Die Sterne haben euren Weg lange vorhergesagt. Ich wollte sehen, ob sie lügen."],["Nia","Und? Tun sie es?"],["Mirael","Bisher nicht. Das ist fast beunruhigend."]],
"CJ_toren":[["Toren","Ein Schmied kennt jede Naht eines Dings. Und diese Welt hat überall Nähte, die aufplatzen."],["Zotik","Dann flick sie mit uns."],["Toren","Mit Hammer und Geduld. Gehen wir."]],
"CJ_eryn":[["Eryn","Ich habe die Nacht gesehen, in der Welten sich spiegeln. Ich will nicht, dass sie je wieder dunkel wird."],["Lyra","Dann bist du hier richtig."],["Eryn","Ich hoffe es. Zeigt mir den Weg."]],
"CJ_prof":[["Professorium","Faszinierend! Ein lebender Resonanzträger, und er läuft einfach herum und isst Äpfel."],["Zotik","Ich esse nicht nur Äpfel."],["Professorium","Das werde ich gewissenhaft notieren. Ich komme mit, ich muss doch alles dokumentieren."]],
"CJ_mira":[["Mira","Das Dorf kann kurz ohne mich auskommen. Der Riss kann es nicht."],["Zotik","Danke, Mira. Mit dir fühlt es sich an wie Zuhause."],["Mira","Dann macht es zu einem. Los jetzt."]],
"CJ_rico":[["RiCARDO","Funkcheck, eins, zwei. Hört mich jemand? Gut. Dann sende ich ab jetzt live aus eurer Mitte."],["Nia","Das ist der Typ vom Radio!"],["RiCARDO","Hier läuft der Soundtrack eures Abenteuers. Und ich spiele nur Hits."]],
"CJ_aera":[["Aera","Wolken tragen mich, aber diesmal trage ich mich selbst. Ich komme mit."],["Nia","Endlich jemand, der mir den Himmel erklärt, ohne dass mir schwindelig wird."],["Aera","Das habe ich nicht versprochen."]],
"MEM_LV10":[["Erzähler","Eine Rast am Wegrand. Zotik betrachtet seine Hände. Der Klang des Kerns antwortet leiser, aber näher."],["Zotik","Vor ein paar Tagen wusste ich nicht einmal, dass es andere Welten gibt."],["Felli","Pip pip."],["Zotik","Ja. Ich auch. Weiter geht's."]],
"MEM_LV20":[["Erzähler","Nachts am Feuer. Die Sterne über den Welten stehen enger, als sie sollten."],["Lyra","Du bist nicht mehr der Junge aus Lunaris."],["Zotik","Doch. Nur ein bisschen lauter."],["Nia","Und deutlich besser im Ausweichen."]],
"MEM_LV30":[["Erzähler","Ein stiller Morgen. Weit unten rauschen die Wolken, und der Kern summt ganz nah."],["Zotik","Ich höre ihn jetzt jeden Tag. Er klingt nicht mehr fremd."],["Rovan","Dann hörst du ihn richtig."],["Zotik","Ich bin bereit."]]
});
const CUTN={LUN:'Lunaris',ELA:'Elaris',VAL:'Valdoria',SOL:'Solmera',AQU:'Aqualis',FRO:'Frosthain',IGN:'Ignara',NOC:'Noctaris',AST:'Astralis',ELY:'Elyndra',FACE:'Gesichter des Risses',ENDING:'Ende',CJ:'Neuer Gefährte',MEM:'Erinnerung',RB:'Splitterschlüssel'};
function cutName(id){const[a,b]=id.split('_'),w=CUTN[a]||'Zotik';let k=b||'';if(/ARRIVAL/.test(id))k='Ankunft';else if(/DEFEAT/.test(id))k='Nach dem Kampf';else if(a==='CJ'||a==='ENDING')k=(PARTY[(b||'').toLowerCase()]||{}).n||b;else if(a==='MEM')k=k.replace('LV','Stufe ');else k=k.charAt(0)+k.slice(1).toLowerCase();return w+' · '+k}
function memHTML(){const seen=S.seen||{},ids=Object.keys(CUT),got=ids.filter(i=>seen[i]);let h='<h3>🎞️ Erinnerungen ('+got.length+'/'+ids.length+')</h3><div class="row"><span>Alle Szenen, die du erlebt hast, kannst du hier noch einmal ansehen.</span></div>';for(const i of ids){h+=seen[i]?'<div class="row"><span><b>'+cutName(i)+'</b><br><small>'+(CUT[i][0][1]||'').slice(0,70).replace(/</g,'&lt;')+'…</small></span><span><button class="cpb" data-mem="'+i+'">▶ Ansehen</button></span></div>':'<div class="row"><span>🔒 ???</span><span>noch nicht erlebt</span></div>'}return h}
function replayCut(id){if(!CUT[id])return;toggleMenu(false);setTimeout(()=>cutscene(id),250)}
function cutLater(id,n=0){if((dlg.on||menuOpen||mode!=='play')&&n<40)return setTimeout(()=>cutLater(id,n+1),1500);cutscene(id)}
function cutscene(id,cb){const L=CUT[id];if(!L){cb&&cb();return}if(S&&S.seen&&!S.seen[id]){S.seen[id]=1;saveGame(true)}document.body.classList.add('cut');say(L.map(l=>l.slice()),()=>{document.body.classList.remove('cut');cineClear();cb&&cb()})}
const CODE={2:'ELA',3:'VAL',4:'SOL',5:'AQU',6:'FRO',7:'IGN',8:'NOC',9:'AST',10:'ELY'},PZK={2:'ELA_TURM',3:'VAL_VALVES',4:'SOL_MIRRORS',5:'AQU_CURRENTS',6:'FRO_ICE',7:'IGN_VALVES',8:'NOC_MEMORY',9:'AST_DIALS',10:'ELY_ECHO'};
function cutOf(n){if(n===11)return{arr:'END_ARRIVAL'};const ks=Object.keys(CUT).filter(k=>k.startsWith(CODE[n]+'_')),r={arr:CODE[n]+'_ARRIVAL'};r.def=ks.find(k=>k.endsWith('_DEFEAT'));const rest=ks.filter(k=>k!==r.arr&&k!==r.def);r.boss=rest[rest.length-1];r.mid=rest.length>1?rest[0]:null;return r}
function lyraBridge(cb){if(!S.fl.bridge){S.fl.bridge=1;saveGame(true);cutscene('LUN_LYRA_BRIDGE',cb)}else if(cb)cb()}
/* ================= Rätsel ================= */
/* Fenster #puz: Tafeln wie Casino, Schmiede, Prüfungen (openPanel) */
let puzOpen=false;
function closePuzzle(){puzOpen=false;menuOpen=false;$('puz').hidden=true;for(const k in keys)keys[k]=false}
/* Welträtsel stehen als Kristalle, Drehsteine und Ventile direkt am Altar (wpuz.js), Daten in PZD */
let _wpz=null;const WPZ=()=>_wpz||(_wpz=createWorldPuzzle({T,mk,G,M,glow,scene,hgt:(x,z)=>hgt(x,z),INT,anim:fn=>animObjs.push({fn}),addCol,pl,toast:(...a)=>toast(...a),sfx:(...a)=>sfx(...a),tone:(...a)=>tone(...a),emit:(...a)=>emit(...a)}));
const WPF={};   /* Rätsel → aufgebaute Sockel dieser Welt */
function worldPuzzle(key,n,x,z,col,active,onSolve){const d=PZD[key];if(!d)return;const y0=hgt(x,z);
  return WPF[key]=WPZ().build({d,cx:x,cz:z,col,stone:plMat(n)||TX.tri('stone',0xb4b8d0,{s:.6,gain:1.9}),solved:()=>!!S.pz[key],active,ok:(a,b)=>!blocked(a,b)&&colFree0(a,b,.75)&&Math.abs(hgt(a,b)-y0)<1.6,
    onSolve(){S.pz[key]=1;S.shards+=d.cur||0;toast('✨ Rätsel gelöst!'+(d.cur?' 💎 +'+d.cur:''));saveGame(true);setTimeout(()=>{const f=WPF[key];if(f&&f.g.parent&&onSolve)onSolve()},950)}})}
/* Altar ansprechen: erst die Inschrift, dann bei jedem weiteren Mal ein deutlicherer Hinweis */
const WPH={},WPT={sequence:'Ich muss die Kristalle vor dem Altar in der richtigen Reihenfolge wecken.',dials:'Ich muss die Drehsteine richtig stellen. Es zählt das Zeichen, das nach vorn zeigt.',valves:'Jedes Ventil schaltet mehrere Lampen um. Am Ende müssen alle Lampen dunkel sein.'};
function puzzleHint(key){const d=PZD[key],hs=d.hints||[],k=WPH[key]=Math.min(WPH[key]==null?0:WPH[key]+1,Math.max(0,hs.length-1));
  say([[d.name,(k?'💡 Hinweis '+k+' von '+(hs.length-1)+': ':'📜 ')+(hs[k]||'')],['Zotik',k?(k<hs.length-1?'Der Altar verrät mir noch mehr, wenn ich ihn wieder frage.':'Jetzt weiß ich, wie es geht.'):WPT[d.kind]]])}
/* ================= Begleiter ================= */
const PARTY={lyra:{n:'Lyra',col:0x6a8ad9,css:'#6a8ad9',em:'📘',atk:7,rng:9,cd:1.6,heal:25,hcd:10,thr:.45},nia:{n:'Nia',col:0xd9a03a,css:'#d9a03a',em:'🏹',atk:6,rng:10,cd:1},rovan:{n:'Rovan',col:0x7a6a5a,css:'#8a7a6a',em:'🛡️',atk:11,rng:2.2,cd:1.8,melee:1},
  kael:{n:'Kael',col:0x8a3ac8,css:'#8a5ad8',em:'🗡️',atk:9,rng:2,cd:.9,melee:1},mirael:{n:'Mirael',col:0x2ab0c8,css:'#3ac0d8',em:'🔧',atk:6,rng:9,cd:1.3,heal:14,hcd:14,thr:.35},
  toren:{n:'Toren',col:0xd8602a,css:'#e0703a',em:'🔨',atk:12,rng:2.3,cd:1.7,melee:1},eryn:{n:'Eryn',col:0x6a5ac8,css:'#7a6ad8',em:'📜',atk:7,rng:10,cd:1.4},
  prof:{n:'Professorium',col:0x4fe8ff,css:'#4fe8ff',em:'🥽',atk:8,rng:10,cd:1.3},mira:{n:'Mira',col:0x3b82f0,css:'#3b82f0',em:'💙',atk:7,rng:9,cd:1.4,heal:18,hcd:12,thr:.4},rico:{n:'RiCARDO',col:0xa05aff,css:'#a05aff',em:'🎧',atk:9,rng:9,cd:1.2},aera:{n:'Aera',col:0xe8c040,css:'#f0c84a',em:'🌟',atk:9,rng:3,cd:1.1,melee:1}};
/* Gäste je Region (Charakter-Master): kommen in ihrer Welt dazu, verabschieden sich nach dem Kapitel – Kael und Eryn können auf Wunsch dauerhaft bleiben */
const GUEST={3:'kael',5:'mirael',7:'toren',8:'eryn',9:'aera'},PERM=['lyra','nia','rovan'],
  GLOOK={kael:{cloth:0x3a2a4a,cloth2:0x2a2a30,hair:0x1a1418,eye:0x8a5ac8,hs:4,cape:0x5a2a7a,sc:1.02},mirael:{cloth:0x2a6a8a,cloth2:0x5a4a3a,hair:0xe0703a,eye:0x2ab0c8,hs:1,apron:0x8a6a3a,sc:.95},
    toren:{cloth:0x8a3a1a,cloth2:0x3a2a1e,hair:0x2a1a12,eye:0x6a3a1a,hs:4,apron:0x4a3a2e,wide:1.25,sc:1.05},eryn:{cloth:0x3a3a6a,cloth2:0x2a2a3a,hair:0xd8d8e8,eye:0x8a8ad8,hs:2,hood:0,cape:0x2a2a5a,sc:.95},
    aera:{cloth:0x2a4a8a,cloth2:0xd8b040,hair:0xf0c040,eye:0x4a8ad8,hs:1,cape:0xe8d8a0,sc:.97}},
  GTXT={kael:{j:[['Kael','Du bist der Weltenhörer? Dann hörst du vielleicht, was ich suche. Meine Schwester ist durch einen Riss gegangen und nie zurückgekommen.'],['Kael','Ich gehe mit, solange wir in dieselbe Richtung laufen. Meine Dolche gehören dir.']],
      b:[['Kael','Der Riss hier ist zu. Von meiner Schwester keine Spur – aber zum ersten Mal habe ich wieder Hoffnung.']],q:'Kael fragt, ob er bei euch bleiben darf.',
      y:[['Kael','Dann suche ich sie eben mit euch. Zusammen hören wir mehr.']],n:[['Kael','Ich ziehe allein weiter. Wenn du je ihr Echo hörst … sag es mir.']]},
    mirael:{j:[['Mirael','Ihr seid also die mit dem U-Boot. Nett. Die Druckventile sind falsch eingestellt. Ich komme mit und repariere das unterwegs.']],b:[['Mirael','Aqualis braucht mich jetzt hier. Aber die Ventile sind ab heute richtig – gern geschehen.'],['Mirael','Pass auf dich auf, Weltenhörer.']]},
    toren:{j:[['Toren','Ich bin Toren, der beste Schmied von Ignara. Besser als dieser Professor mit der Brille, das sag ich dir gleich.'],['Toren','Ihr kämpft gegen das, was die Lava ausspuckt? Dann braucht ihr einen Hammer. Meinen.']],b:[['Toren','Die Esse ruft. Wenn ihr wieder durchkommt, schmiede ich euch was Ordentliches.'],['Toren','Und sag dem Professor: Meine Schweißnähte halten. Seine nicht.']]},
    eryn:{j:[['Eryn','Ich erinnere mich an dich. Obwohl wir uns nie begegnet sind. Das passiert mir hier oft.'],['Eryn','Lass mich mitkommen. Vielleicht finde ich heraus, welche meiner Erinnerungen echt sind.']],
      b:[['Eryn','Das Archiv ist wieder still. Ein paar Erinnerungen sind fort, ein paar neue sind da. Ich glaube, die neuen sind von dir.']],q:'Eryn fragt, ob sie bei euch bleiben darf.',
      y:[['Eryn','Dann schreibe ich ab heute auf, was wirklich passiert. Mit euch.']],n:[['Eryn','Ich bleibe im Archiv. Jemand muss sich an all das erinnern.']]},
    aera:{j:[['Aera','Navigatorin Aera, schnellste Route durch die Sterne. Wetten, ich bin vor dir am Ziel?'],['Aera','Na komm, Fuchs. Meine Sternenlanze zeigt uns den Weg.']],b:[['Aera','Astralis braucht seine Navigatorin. Aber das Rennen ist nicht vorbei – nächstes Mal gewinne ich.']]}};
const CMP=[],KEEPX=new Set();
function makeCmp(id){let P;
  P=kkCast(id);
  P.root.visible=true;scene.add(P.root);KEEPX.add(P.root);return P}
function addCmp(id){if(CMP.some(a=>a.id===id))return;CMP.push({id,P:makeCmp(id),x:pl.x+(CMP.length%2?2:-2),z:pl.z+2.5,face:pl.face,t:Math.random()*9,cd:1,hc:3,mv:0,hp:cmax(id),ko:false,kot:0,skc:0,taunt:0,calm:0})}
/* Gefährten als echte Gruppe (wie Lufia/Final Fantasy): eigene KP, K.O., eigene Fähigkeit per Befehl, Taktik */
const CHP0={lyra:60,nia:65,rovan:115,kael:75,mirael:65,toren:110,eryn:62,aera:80,prof:72,mira:62,rico:78},cmax=id=>Math.round(((CHP0[id]||70)+cLv(id)*9+cg(id,'hp')));
/* Gefährten wachsen selbst: eigene Stufe, eigene EP (aktive Gruppe voll, Reserve im Camp zur Hälfte) und eigene Ausrüstung in drei Fächern */
const CG={g_w1:{s:'w',t:'Eschen',atk:3,tier:1},g_w2:{s:'w',t:'Mondsilber',atk:8,tier:3},g_w3:{s:'w',t:'Glut',atk:15,tier:6},g_w4:{s:'w',t:'Sternen',atk:24,tier:9},
  g_a1:{s:'a',n:'Reiseumhang',hp:30,def:.05,tier:1},g_a2:{s:'a',n:'Rindenweste',mp:10,hp:70,def:.1,tier:3},g_a3:{s:'a',n:'Korallenpanzer',mp:20,hp:120,def:.15,tier:6},g_a4:{s:'a',n:'Sternenmantel',mp:30,hp:200,def:.2,tier:9},
  g_c1:{s:'c',n:'Glücksbrosche',crit:.08,tier:2},g_c2:{s:'c',n:'Heilstein',heal:.5,tier:4},g_c3:{s:'c',n:'Eilring',spd:.25,tier:7},g_c4:{s:'c',n:'Bandkristall',mp:25,atk:6,hp:60,crit:.05,tier:10}};
const CWN={lyra:'Sternstab',nia:'Bogen',rovan:'Schwert',kael:'Dolch',mirael:'Schlüssel',toren:'Hammer',eryn:'Schriftrolle',prof:'Apparat',mira:'Mondstab',aera:'Lanze',rico:'Mikrofon'};
const cgName=(k,id)=>{const d=CG[k];return !d?'–':d.s==='w'?d.t+'-'+(CWN[id]||'Waffe'):d.n},cgInfo=k=>{const d=CG[k];if(!d)return'';return[d.atk&&'+'+d.atk+' Angriff',d.hp&&'+'+d.hp+' LP',d.def&&'−'+Math.round(d.def*100)+' % Schaden',d.crit&&'+'+Math.round(d.crit*100)+' % Kritisch',d.mp&&'+'+d.mp+' MP',d.heal&&'+'+Math.round(d.heal*100)+' % Heilung',d.spd&&'+'+Math.round(d.spd*100)+' % Tempo'].filter(Boolean).join(' · ')};
function cSt(id){S.cl=S.cl||{};S.cinv=S.cinv||{};if(!S.cl[id]){S.cl[id]={lv:Math.max(1,(S.lvl||1)-1),xp:0,g:{w:'g_w1',a:'g_a1',c:''}};S.cinv.g_w1=(S.cinv.g_w1||0)+1;S.cinv.g_a1=(S.cinv.g_a1||0)+1}return S.cl[id]}
/* eigene MP der Gefährten (wie Zotik): Obergrenze wächst mit Stufe und Ausrüstung, alte Spielstände starten voll */
const cMaxMp=id=>Math.round(24+5*cSt(id).lv+cg(id,'mp')),cMp=id=>{const c=cSt(id);return c.mp==null?cMaxMp(id):Math.min(c.mp,cMaxMp(id))},cMpSet=(id,v)=>{cSt(id).mp=Math.max(0,Math.min(cMaxMp(id),v))},cMpFull=()=>{for(const id in (S.cl||{}))cSt(id).mp=cMaxMp(id)},cHealMp=id=>Math.max(3,Math.round(((PARTY[id]||{}).heal||12)/4));
const cLv=id=>cSt(id).lv,cg=(id,k)=>{let v=0;const g=cSt(id).g;for(const sl in g){const d=CG[g[sl]];if(d&&d[k])v+=d[k]}return v};
const cAtk=id=>((PARTY[id]||{atk:7}).atk*1.5+cLv(id)*1.25+cg(id,'atk'))*(1+grpBon()),cXpNeed=lv=>Math.round(40+lv*lv*12);
function cGain(n){for(const id of new Set([...(S.party||[]),...(S.res||[])])){if(!PARTY[id])continue;const c=cSt(id),act=CMP.some(a=>a.id===id);c.xp+=Math.round(n*(act?1:.5));let up=0;while(c.xp>=cXpNeed(c.lv)&&c.lv<(XT.LVCAP||99)){c.xp-=cXpNeed(c.lv);c.lv++;up++}
  if(up){c.mp=cMaxMp(id);const a=CMP.find(q=>q.id===id);if(a){a.hp=cmax(id);FXH.pillar(a.x,hgt(a.x,a.z),a.z,PARTY[id].col,1,5,1.2)}toast('⬆️ '+PARTY[id].n+' erreicht Stufe '+c.lv)}}}
function cgGive(k,quiet){if(!CG[k])return;S.cinv=S.cinv||{};S.cinv[k]=(S.cinv[k]||0)+1;if(!quiet){toast('🎁 Gefährten-Ausrüstung: '+(CG[k].s==='w'?CG[k].t+'-Waffe':CG[k].n));sfx('level')}}
const cgFree=k=>{let used=0;for(const id in (S.cl||{}))for(const sl in S.cl[id].g)if(S.cl[id].g[sl]===k)used++;return ((S.cinv||{})[k]||0)-used};
function cgDrop(n){const t=Math.max(1,Math.min(10,n)),L=Object.keys(CG).filter(k=>CG[k].tier<=t&&CG[k].tier>=t-4);return L.length?L[Math.random()*L.length|0]:'g_w1'}
function partyHTML(){const ids=[...new Set([...(S.party||[]),...(S.res||[])])].filter(id=>PARTY[id]);if(!ids.length)return'<p style="color:var(--dim)">Noch niemand in der Gruppe.</p>';
  let h='<div class="eqtb"><button class="cpb" id="cgAuto">✨ Gruppe automatisch ausrüsten</button></div><p style="color:var(--dim);font-size:13px">Jeder Gefährte sammelt eigene Erfahrung (im Camp zur Hälfte) und trägt eigene Ausrüstung. Neue Teile findest du in Truhen und nach Kämpfen.</p>';
  for(const id of ids){const c=cSt(id),p=PARTY[id],a=CMP.find(q=>q.id===id),res=!a;h+=`<h3 style="color:${p.css}">${FACE[id]?'<i style="display:inline-block;width:38px;height:38px;border-radius:9px;vertical-align:middle;margin-right:6px;border:2px solid '+p.css+';background:url('+FACE[id]+') center/cover"></i>':p.em+' '}${p.n} · Stufe ${c.lv}${res?' <small style="color:var(--dim)">(Camp)</small>':''}</h3><div class="row"><span>Erfahrung</span><span>${c.xp} / ${cXpNeed(c.lv)}</span></div><div class="row"><span>Mana</span><span>${Math.floor(cMp(id))} / ${cMaxMp(id)}</span></div><div class="row"><span>Leben · Angriff</span><span>${a?Math.ceil(a.hp)+' / ':''}${cmax(id)} · ${Math.round(cAtk(id))}</span></div>`;
    for(const sl of ['w','a','c']){const k=c.g[sl];h+=`<div class="row"><span>${SLOTN[sl]}: <b>${k?cgName(k,id):'–'}</b><br><small style="color:var(--dim)">${cgInfo(k)}</small></span><span><button class="cpb" data-cg="${id}:${sl}">Wechseln</button></span></div>`}}
  return h}
const CROLE={lyra:'h',mirael:'h',mira:'h',rovan:'t',toren:'t'};
function cgScore(id,k){const d=CG[k],r=CROLE[id]||'d';return r==='h'?(d.hp||0)/10+(d.heal||0)*40+(d.def||0)*60+(d.atk||0)*.4:r==='t'?(d.hp||0)/8+(d.def||0)*120+(d.atk||0)*.6:(d.atk||0)*2+(d.crit||0)*80+(d.spd||0)*60+(d.hp||0)/20}
function cgAuto(){const ids=[...new Set([...(S.party||[]),...(S.res||[])])].filter(id=>PARTY[id]);for(const id of ids){const g=cSt(id).g;g.w=g.a=g.c=''}
  for(const sl of ['w','a','c'])for(const id of ids){const g=cSt(id).g;let b='',bs=-1;for(const k in CG)if(CG[k].s===sl&&cgFree(k)>0){const sc=cgScore(id,k);if(sc>bs){bs=sc;b=k}}g[sl]=b;const a=CMP.find(q=>q.id===id);if(a)a.hp=Math.min(a.hp,cmax(id))}
  sfx('level');toast('✨ Gruppe ausgerüstet: Heiler auf Leben/Heilung, Tanks auf Abwehr, Kämpfer auf Angriff');saveGame(true)}
function partyBind(c){const ga=c.querySelector('#cgAuto');if(ga)ga.onclick=()=>{cgAuto();renderMenu('party')};c.querySelectorAll('[data-cg]').forEach(b=>b.onclick=()=>{const [id,sl]=b.dataset.cg.split(':'),g=cSt(id).g,L=['',...Object.keys(CG).filter(k=>CG[k].s===sl&&(cgFree(k)>0||g[sl]===k))],i=L.indexOf(g[sl]||'');g[sl]=L[(i+1)%L.length];const a=CMP.find(q=>q.id===id);if(a)a.hp=Math.min(a.hp,cmax(id));sfx('ui');saveGame(true);renderMenu('party')})}
const CSK={lyra:{n:'Heilwelle',em:'💚',cd:18,d:'heilt alle, belebt K.O.-Gefährten'},nia:{n:'Zielschuss',em:'🎯',cd:9,d:'starker Schuss aufs Ziel'},rovan:{n:'Provokation',em:'📣',cd:15,d:'Gegner greifen Rovan an'},
  kael:{n:'Rissdolche',em:'🗡️',cd:9,ty:'shot',d:'schneller Treffer aufs Ziel'},mirael:{n:'Kühlnebel',em:'💧',cd:20,ty:'heal',d:'heilt die Gruppe'},toren:{n:'Glutschlag',em:'🔥',cd:15,ty:'taunt',d:'zieht Gegner auf Toren'},
  eryn:{n:'Erinnerungspfeil',em:'📜',cd:10,ty:'shot',d:'starker Treffer aufs Ziel'},aera:{n:'Sternenlanze',em:'🌟',cd:10,ty:'shot',d:'Lanzenstoß aufs Ziel'},
  prof:{n:'Nautilux-Salve',em:'🚤',cd:12,ty:'shot',d:'Kristallkanone aufs Ziel'},mira:{n:'Mondlicht',em:'🌙',cd:20,ty:'heal',d:'heilt die Gruppe'},rico:{n:'Jingle',em:'🎵',cd:10,ty:'shot',d:'Klangstoß aufs Ziel'}};
let CTGT=null;
function cmpHurt(a,dmg){if(a.ko)return;dmg=Math.max(1,Math.round(dmg*(a.id==='rovan'?(a.taunt>0?.45:.75):1)*(1-cg(a.id,'def'))));a.hp-=dmg;a.calm=0;dnum(a.x,hgt(a.x,a.z)+2.2,a.z,dmg,'p');
  if(a.hp<=0){a.hp=0;a.ko=true;a.kot=0;sfx('hurt');toast('💫 '+PARTY[a.id].n+' ist K.O. – Lyras Heilwelle oder eine Kampfpause hilft');X.deck.dirty=true}}
function reviveAll(){if(S.mp<25)return toast('Zu wenig Mana (25)');const k=CMP.filter(c=>c.ko);if(!k.length)return;S.mp-=25;for(const a of k)cmpRevive(a,.5);sfx('heal');toast('💚 Gefährten wiederbelebt')}
function cmpRevive(a,f){if(!a.ko)return;a.ko=false;a.kx=undefined;a.kot=0;a.hp=Math.round(cmax(a.id)*f);a.P.root.rotation.z=0;if(a.P.kk)KK.ko(a.P.kk,false);emit(a.x,hgt(a.x,a.z)+1,a.z,0x7dffb2,24,3,1,.7,-3,2)}
function cmpSkill(id){const a=CMP.find(c=>c.id===id),k=CSK[id];if(!a||!k||pl.dead||dlg.on)return;if(a.ko)return toast('💫 '+PARTY[id].n+' ist K.O.');if(a.skc>0)return toast(k.em+' '+k.n+' bereit in '+Math.ceil(a.skc)+' s');
  a.skc=k.cd;sfx('level');banner(k.em+' '+k.n,PARTY[id].n);X.deck.dirty=true;{const c=elCol(CEL[id]);MFX.circle(a.x,hgt(a.x,a.z),a.z,c,2.4,.9);MFX.flare(a.x,hgt(a.x,a.z)+1.4,a.z,c,2.6,.35)}
  if(id==='lyra'||k.ty==='heal'){const h=Math.round(maxHp()*.3);S.hp=Math.min(maxHp(),S.hp+h);dnum(pl.x,pl.y+2.3,pl.z,'+'+h,'h');fxRing(a.x,a.z,0x7dffb2,9,.6);sfx('heal');
    for(const c of CMP){if(c.ko)cmpRevive(c,.45);else c.hp=Math.min(cmax(c.id),c.hp+Math.round(cmax(c.id)*.35))}}
  else if(id==='nia'||k.ty==='shot'){const t=lockTgt(30)||nearestEnemy(22,0);if(!t){a.skc=0;return toast('🎯 Kein Ziel in Reichweite')}const an=Math.atan2(t.x-a.x,t.z-a.z);
    proj(a.x+Math.sin(an)*.5,hgt(a.x,a.z)+1.3,a.z+Math.cos(an)*.5,Math.sin(an)*34,Math.cos(an)*34,atkV()*3.4,false,0xffd060,1.6)}
  else if(id==='rovan'||k.ty==='taunt'){a.taunt=8;fxRing(a.x,a.z,0xd0c0a0,14,.6);camShake=.3;for(const e of E){if(!e.dead&&Math.hypot(e.x-a.x,e.z-a.z)<16){e.tc=a;e.tcT=8}}toast('📣 '+PARTY[id].n+' zieht die Gegner auf sich (8 s)')}}
function updEnemyC(e,dt){let a=null;
  if(!e.dead&&CMP.length){if(e.tc&&e.tc.ko)e.tc=null;e.tcT=(e.tcT||0)-dt;
    if(e.tcT<=0){e.tcT=1.4;const dp=Math.hypot(pl.x-e.x,pl.z-e.z);let best=null,bd=dp*1.15;for(const c of CMP){if(c.ko||!c.P.root.visible||c.id===S.lead)continue;const dc=Math.hypot(c.x-e.x,c.z-e.z)*(c.taunt>0?.25:1);if(dc<bd&&dc<16){bd=dc;best=c}}e.tc=best}
    a=e.tc}
  if(!a||pl.dead){updEnemy(e,dt);return}
  const sx=pl.x,sz=pl.z;pl.x=a.x;pl.z=a.z;CTGT=a;try{updEnemy(e,dt)}finally{pl.x=sx;pl.z=sz;CTGT=null}}
function syncParty(){for(const a of CMP.splice(0)){scene.remove(a.P.root);KEEPX.delete(a.P.root)}for(const id of S.party)addCmp(id);rebuildMates()}
function rebuildMates(){const m=document.getElementById('mates');m.querySelectorAll('.pm').forEach(e=>e.remove());for(const id of S.party){const d=PARTY[id],i=document.createElement('i');i.className='pm';i.dataset.id=id;i.title=d.n+(CSK[id]?' – '+CSK[id].n+' (antippen)':'');i.style.borderColor=d.css;if(FACE[id])i.style.backgroundImage='url('+FACE[id]+')';else{i.textContent=d.em;i.style.backgroundImage='radial-gradient(circle at 50% 35%,'+d.css+'aa,#14203f 78%)'}const b=document.createElement('b');b.className='hpb';i.appendChild(b);let tm=0,lp=0;i.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();lp=0;clearTimeout(tm);tm=setTimeout(()=>{lp=1;cmpSkill(id)},450)});i.addEventListener('pointerup',ev=>{ev.preventDefault();ev.stopPropagation();clearTimeout(tm);if(!lp)setLead(S.lead===id?null:id)});i.addEventListener('pointerleave',()=>clearTimeout(tm));i.classList.toggle('lead',S.lead===id);m.appendChild(i)}for(const [c,id] of [['m','mira'],['p','prof']]){const e=m.querySelector('i.'+c);if(e)e.classList.toggle('dup',S.party.includes(id))}}
{const f=document.getElementById('face');if(f)f.addEventListener('pointerup',()=>{if(S.lead)setLead(null)})}
function partyLeave(id,silent){const i=S.party.indexOf(id);if(i<0)return;S.party.splice(i,1);const a=CMP.find(c=>c.id===id);if(a){scene.remove(a.P.root);KEEPX.delete(a.P.root);CMP.splice(CMP.indexOf(a),1)}rebuildMates();if(!silent)toast('👋 '+PARTY[id].n+' verlässt die Gruppe');saveGame(true)}
const kept=()=>S.party.filter(id=>PERM.includes(id)||S.fl['gk_'+id]);
/* Beim Betreten einer Welt: der Gast dieser Region kommt dazu (nach dem Ankunftsfilm), fremde Gäste bleiben in ihrer Heimat */
function guestArrive(n){for(const id of S.party.slice())if(!PERM.includes(id)&&!S.fl['gk_'+id]&&GUEST[n]!==id)partyLeave(id,true);
  const g=GUEST[n];if(!g||S.fl['gb_'+g]||S.fl['gk_'+g]||S.party.includes(g))return;const s=chCs(n);if(s.bd){S.fl['gb_'+g]=1;return}
  setTimeout(()=>{if(curCh!==n||S.party.includes(g))return;say(GTXT[g].j.map(x=>x.slice()),()=>{joinParty(g);toast('🤝 Gast: '+PARTY[g].n+' kämpft in dieser Welt mit')})},S.fl['gs_'+g]?600:9000);S.fl['gs_'+g]=1}
/* Nach dem Weltboss: Abschied – oder, bei Kael und Eryn, die Wahl, ob sie bleiben */
function guestBye(n){const g=GUEST[n];if(!g||!S.party.includes(g)||S.fl['gk_'+g]||S.fl['gb_'+g])return;const t=GTXT[g];
  setTimeout(()=>{const done=()=>{S.fl['gb_'+g]=1;saveGame(true)};
    if(!t.q){say(t.b.map(x=>x.slice()),()=>{partyLeave(g);done()});return}
    say(t.b.concat([['Zotik',t.q]]).map(x=>x.slice()),null,[{t:'🤝 Bleib bei uns',fn:()=>{S.fl['gk_'+g]=1;say(t.y.map(x=>x.slice()));if(kept().length>3){partyLeave(g,true);S.res=S.res||[];if(!S.res.includes(g))S.res.push(g);toast('🏕️ '+PARTY[g].n+' wartet im Camp – tausche dort am Feuer')}else toast('🤝 '+PARTY[g].n+' bleibt dauerhaft');saveGame(true)}},
      {t:'👋 Leb wohl',fn:()=>say(t.n.map(x=>x.slice()),()=>{partyLeave(g);done()})}])},6500)}
/* Camp: drei aktive Gefährten wählen (Lyra bleibt immer dabei) */
function partyPick(){openPanel('👥 Gruppe aufstellen',()=>'Bis zu drei Gefährten kämpfen an deiner Seite. Lyra bleibt immer dabei.',W0=>{const all=[...new Set([...kept(),...(S.res||[])])],W=document.createElement('div');W.style.cssText='display:flex;flex-direction:column;gap:6px;width:100%';W0.appendChild(W);
  for(const id of all){const on=S.party.includes(id),d=PARTY[id];pRow(W,`${d.em} ${d.n}`,id==='lyra'?null:pBtn(on?'Ins Camp schicken':'Mitnehmen',()=>{if(on){partyLeave(id,true);S.res=S.res||[];if(!S.res.includes(id))S.res.push(id)}else{if(kept().length>=3)return toast('Schon drei Gefährten dabei');S.res=(S.res||[]).filter(x=>x!==id);joinParty(id)}saveGame(true);partyPick()}))}})}
function recruit(id){S.fl['gk_'+id]=1;if(S.party.includes(id))return;if(kept().length>=3){S.res=S.res||[];if(!S.res.includes(id))S.res.push(id);toast('🤝 '+PARTY[id].n+' gehört jetzt zum Team – wartet im Camp (👥 Gruppe am Feuer)');saveGame(true)}else joinParty(id)}
function profJoin(){if(S.fl.gk_prof||S.stage<8)return;say([['Professorium','Moment, Moment! Ihr glaubt doch nicht, dass ich meine Nautilux allein durch fremde Welten fliegen lasse?'],['Professorium','Wer repariert sie, wenn du sie gegen einen Baum lenkst? Ich komme mit. Meine Erfindungen kämpfen auch – meistens in die richtige Richtung.'],['Zotik','Willkommen im Team, Professor!']],()=>recruit('prof'))}
function miraJoin(){if(S.fl.gk_mira||!chDone(2))return;say([['Mira','Zotik. Ich habe lange genug geschwiegen und gewartet.'],['Mira','Was ich über die Risse weiß, nützt nichts, wenn ich hier sitze. Ich komme mit – mein Mondlicht heilt, was die Risse verletzen.'],['Zotik','Dann gehen wir zusammen.']],()=>recruit('mira'))}
/* Figur selbst steuern (wie Lufia/Final Fantasy): eine Figur der Gruppe übernimmt den Platz von Zotik – Bewegung, Kombos, Ausweichen bleiben gleich;
   Fernkämpfer schießen statt zu schlagen, Spezialangriff 1 ist die eigene Technik der Figur. Zotik läuft dann unsichtbar mit (wie der Anführer in Lufia). */
/* Eigene Kampfart je Figur: Element (wirkt auf Schwächen), eigener Zauber als Anführer (Fähigkeit 2) und je Kapitelwelt eine besondere Waffe für eine Figur */
const CEL={lyra:'light',nia:'nature',kael:'storm',mirael:'ice',toren:'fire',eryn:'ice',aera:'light',prof:'storm',mira:'ice',rico:'storm'};
const WWG={2:{id:'nia',n:'Bogen der Erinnerung'},3:{id:'kael',n:'Sternstahl-Dolche'},4:{id:'prof',n:'Tesla-Monokel'},5:{id:'mirael',n:'Korallenschlüssel'},6:{id:'rovan',n:'Frostwall-Schild'},7:{id:'toren',n:'Glutherz-Hammer'},8:{id:'eryn',n:'Feder des Archivs'},9:{id:'aera',n:'Sternenlanze Polaris'},10:{id:'lyra',n:'Stab der Morgenröte'},11:{id:'mira',n:'Mondsichel-Stab'}};
const cwOf=id=>{for(const n in WWG)if(WWG[n].id===id&&chDone(+n))return WWG[n];return null},cwMul=id=>cwOf(id)?1.3:1,elCol=el=>({light:0xfff0a0,nature:0x7dff8a,storm:0xb0a0ff,ice:0x9ae8ff,fire:0xff8a3a})[el]||0xffffff;
const CSK2={lyra:{n:'Sternenregen',em:'🌠',mp:24,d:'Lichtstrahlen im Fächer, heilt die Gruppe ein wenig'},nia:{n:'Pfeilhagel',em:'🍃',mp:22,d:'Pfeile regnen aufs Ziel und fesseln es'},rovan:{n:'Schildwall',em:'🛡️',mp:20,d:'stößt alle zurück, zieht sie auf dich, 6 s weniger Schaden'},
  kael:{n:'Schattenschritt',em:'⚡',mp:20,d:'blitzschneller Stoß durch alle Gegner vor dir'},mirael:{n:'Frostmine',em:'❄️',mp:22,d:'Eisexplosion um dich, verlangsamt'},toren:{n:'Glutbeben',em:'🔥',mp:26,d:'schwerer Feuerschlag rundum'},
  eryn:{n:'Zeitsiegel',em:'⏳',mp:24,d:'verlangsamt alle Gegner weit um dich und trifft sie'},aera:{n:'Polarstoß',em:'🌟',mp:22,d:'durchschlagende Sternenlanze'},prof:{n:'Tesla-Kette',em:'⚡',mp:24,d:'Blitz springt über bis zu 5 Gegner'},mira:{n:'Mondschild',em:'🌙',mp:22,d:'heilt stark und füllt Mana der Gruppe'},rico:{n:'Frequenzwelle',em:'🎧',mp:24,d:'Klangwelle rundum: trifft, lässt Gegner taumeln, stärkt die Gruppe'}};
function aoeHit(x,z,r,dmg,el,col){fxRing(x,z,col,r,.6);emit(x,hgt(x,z)+.5,z,col,36,r,.8,.7,0);let n=0;for(const e of E){if(e.dead)continue;const dx=e.x-x,dz=e.z-z,d=Math.hypot(dx,dz)||1;if(d<r+e.rad){hurtE(e,dmg,dx/d*.8,dz/d*.8,false,el);n++}}return n}
function leadSkill2(){const id=S.lead,k=CSK2[id];if(!k||pl.dead||dlg.on||pl.cd.s2>0)return;if(S.mp<k.mp){toast('Zu wenig Mana');return}S.mp-=k.mp;pl.cd.s2=3.2;const el=CEL[id],col=elCol(el),P=atkV()*cwMul(id),ax=Math.sin(pl.face),az=Math.cos(pl.face),y=pl.y+1.2;
  banner(k.em+' '+k.n,PARTY[id].n);sfx('skill2');const a=CMP.find(c=>c.id===id);if(a)a.P.hit=.5;MFX.circle(pl.x,pl.y,pl.z,col,2.8,1);MFX.flare(pl.x,y+.4,pl.z,col,3,.4);if(/mirael|eryn/.test(id))MFX.burstShards(pl.x,y,pl.z,col,1.4);if(id==='toren')MFX.swirl(pl.x,pl.y,pl.z,col,3.5,3,.7);if(id==='rovan')MFX.ring(pl.x,pl.y+.3,pl.z,col,6,.6);if(id==='mira'||id==='lyra')MFX.heal(pl.x,pl.y,pl.z,col);
  if(id==='lyra'){for(let i=-3;i<=3;i++){const f=pl.face+i*.16;proj(pl.x+ax*.6,y,pl.z+az*.6,Math.sin(f)*26,Math.cos(f)*26,P*1.3,false,col,1.2,el)}const h=Math.round(maxHp()*.12);S.hp=Math.min(maxHp(),S.hp+h);dnum(pl.x,pl.y+2.3,pl.z,'+'+h,'h');for(const c of CMP)if(!c.ko)c.hp=Math.min(cmax(c.id),c.hp+cmax(c.id)*.15)}
  else if(id==='nia'){const t=lockTgt(24)||nearestEnemy(20,0),x=t?t.x:pl.x+ax*8,z=t?t.z:pl.z+az*8;MFX.circle(x,hgt(x,z),z,col,3.6,.9);for(let i=0;i<5;i++)MFX.starfall(x+(Math.random()-.5)*4,hgt(x,z),z+(Math.random()-.5)*4,col,.3+i*.03);setTimeout(()=>{aoeHit(x,z,3.6,P*2.4,el,col);for(const e of E)if(!e.dead&&Math.hypot(e.x-x,e.z-z)<4)e.rootU=time+2.5},350)}
  else if(id==='rovan'){aoeHit(pl.x,pl.z,4.5,P*1.4,null,0xd0c0a0);for(const e of E){if(e.dead)continue;const dx=e.x-pl.x,dz=e.z-pl.z,d=Math.hypot(dx,dz)||1;if(d<9){e.x+=dx/d*2;e.z+=dz/d*2}}X.guardU=time+6;camShake=.3;toast('🛡️ Schildwall: 6 s halber Schaden')}
  else if(id==='kael'){const L=7;for(const e of E){if(e.dead)continue;const dx=e.x-pl.x,dz=e.z-pl.z,f=dx*ax+dz*az,s2=Math.abs(dx*az-dz*ax);if(f>0&&f<L+e.rad&&s2<1.6+e.rad)hurtE(e,P*2.6,ax,az,true,el)}pl.kx+=ax*L*9;pl.kz+=az*L*9;pl.iframes=Math.max(pl.iframes||0,.4);emit(pl.x,y,pl.z,col,30,4,.5,.6,0)}
  else if(id==='mirael')aoeHit(pl.x,pl.z,5.5,P*1.8,'ice',col);
  else if(id==='toren'){aoeHit(pl.x,pl.z,6.5,P*3,'fire',col);camShake=.5}
  else if(id==='eryn'){aoeHit(pl.x,pl.z,12,P*1.2,'ice',col);for(const e of E)if(!e.dead&&Math.hypot(e.x-pl.x,e.z-pl.z)<12)e.slowU=time+6}
  else if(id==='aera'){proj(pl.x+ax*.6,y,pl.z+az*.6,ax*36,az*36,P*3.2,false,col,1.6,el);}
  else if(id==='prof'){let x=pl.x,z=pl.z;const hit=new Set();for(let i=0;i<5;i++){let b=null,bd=9;for(const e of E){if(e.dead||hit.has(e))continue;const d=Math.hypot(e.x-x,e.z-z);if(d<bd){bd=d;b=e}}if(!b)break;hit.add(b);hurtE(b,P*(2.2-i*.25),0,0,false,'storm');emit(b.x,hgt(b.x,b.z)+1.2,b.z,col,14,2,.4,.5,0);x=b.x;z=b.z}if(!hit.size)toast('⚡ Kein Ziel in Reichweite')}
  else if(id==='rico'){aoeHit(pl.x,pl.z,8,P*1.7,'storm',col);for(const e of E)if(!e.dead&&Math.hypot(e.x-pl.x,e.z-pl.z)<8)e.rootU=time+1.6;MFX.ring(pl.x,pl.y+.3,pl.z,col,8,.6);for(const c of CMP)if(!c.ko)c.hp=Math.min(cmax(c.id),c.hp+cmax(c.id)*.12);S.mp=Math.min(maxMp(),S.mp+8)}
  else if(id==='mira'){const h=Math.round(maxHp()*.35);S.hp=Math.min(maxHp(),S.hp+h);dnum(pl.x,pl.y+2.3,pl.z,'+'+h,'h');fxRing(pl.x,pl.z,col,8,.6);sfx('heal');for(const c of CMP){if(c.ko)cmpRevive(c,.4);else c.hp=Math.min(cmax(c.id),c.hp+cmax(c.id)*.3)}S.mp=Math.min(maxMp(),S.mp+15)}}
function leadRanged(){const d=S.lead&&PARTY[S.lead];return d&&!d.melee?d:null}
function setLead(id){if(id&&!CMP.some(a=>a.id===id))return;if(naut.on&&id)return toast('Erst aus der Nautilux aussteigen');S.lead=id||undefined;fox.root.visible=!id&&!naut.on;const a=id&&CMP.find(c=>c.id===id);if(a){a.ko=false;a.P.root.visible=true}if(X.deck)X.deck.dirty=true;document.querySelectorAll('#mates .pm').forEach(e=>e.classList.toggle('lead',e.dataset.id===id));sfx('pick');toast(id?'🔄 Du steuerst jetzt '+PARTY[id].n+(CSK[id]?' · Fähigkeit 1: '+CSK[id].em+' '+CSK[id].n:''):'🦊 Du steuerst wieder Zotik')}
function joinParty(id){if(S.party.includes(id))return;if(PERM.includes(id)&&kept().length>=3){const o=kept().find(x=>!PERM.includes(x));if(o){partyLeave(o,true);S.res=S.res||[];if(!S.res.includes(o))S.res.push(o);toast('🏕️ '+PARTY[o].n+' wartet im Camp')}}S.party.push(id);addCmp(id);rebuildMates();sfx('level');toast('🤝 '+PARTY[id].n+' schließt sich dir an');saveGame(true);if(CUT['CJ_'+id]&&!S.fl['cj_'+id]){S.fl['cj_'+id]=1;cutLater('CJ_'+id)}}
/* Platz neben Zotik, quer zur Blickrichtung der Kamera (nie in der Sichtlinie) */
const CSLOT=[[-2.6,.3],[2.6,.3],[-4.3,1.4],[4.3,1.4]];
function trailUpd(){const T=X.trail||(X.trail=[]),l=T[T.length-1];if(!l||Math.hypot(pl.x-l[0],pl.z-l[1])>8){T.length=0;T.push([pl.x,pl.z])}else if(Math.hypot(pl.x-l[0],pl.z-l[1])>.45){T.push([pl.x,pl.z]);if(T.length>80)T.shift()}}
/* frei folgen: jede Figur läuft der Spur des Spielers nach (Abstand je Platz), bleibt stehen, wenn sie nah genug ist */
function trailPt(i){const T=X.trail||[],want=2.3+i*1.6;let acc=0,px=pl.x,pz=pl.z;for(let k=T.length-1;k>=0;k--){const q=T[k],s=Math.hypot(q[0]-px,q[1]-pz);if(s>0&&acc+s>=want){const f=(want-acc)/s;return[px+(q[0]-px)*f,pz+(q[1]-pz)*f]}acc+=s;px=q[0];pz=q[1]}return null}
function cmpSlot(i){const q=CSLOT[i%CSLOT.length],rx=Math.cos(camYaw),rz=-Math.sin(camYaw),fx=-Math.sin(camYaw),fz=-Math.cos(camYaw);return[pl.x+rx*q[0]+fx*q[1],pl.z+rz*q[0]+fz*q[1]]}
function placeParty(){CMP.forEach((a,i)=>{[a.x,a.z]=cmpSlot(i)})}
function updCmp(dt){
  trailUpd();const fight=E.some(e=>!e.dead&&(e.st==='chase'||e.st==='wind'||e.st==='atk')&&Math.hypot(e.x-pl.x,e.z-pl.z)<24);
  if(S.lead&&!CMP.some(a=>a.id===S.lead))setLead(null);
  {const pn=document.querySelector('#pname span'),nm=S.lead&&PARTY[S.lead]?PARTY[S.lead].n:'Zotik';if(pn&&pn.textContent!==nm)pn.textContent=nm}
  CMP.forEach((a,i)=>{const d=PARTY[a.id];const home=curCh===1&&(a.id==='prof'||a.id==='mira')&&a.id!==S.lead;a.P.root.visible=!home;if(home)return;a.t+=dt;a.cd-=dt;a.hc-=dt;a.skc=Math.max(0,a.skc-dt);a.taunt=Math.max(0,a.taunt-dt);a.calm=fight?0:a.calm+dt;const mx=cmax(a.id);if(!a.ko&&a.P.kk&&a.P.kk.want==='Death_A')KK.ko(a.P.kk,false);
    const hb=document.querySelector(`#mates .pm[data-id="${a.id}"]`);if(hb){hb.classList.toggle('ko',a.ko);hb.classList.toggle('rdy',!a.ko&&a.skc<=0);const b=hb.firstElementChild;if(b)b.style.width=Math.round(a.hp/mx*100)+'%';const lv='Lv '+cSt(a.id).lv;if(hb.dataset.lv!==lv)hb.dataset.lv=lv}
    gvSyncC(a);
    if(!a.wg&&cwOf(a.id)){a.wg=glow(elCol(CEL[a.id]||'light'),.9,.32,1.05,.25,.75);a.P.root.add(a.wg);if(!S.fl['cw_'+a.id]){S.fl['cw_'+a.id]=1;const w=cwOf(a.id);banner('🎁 '+w.n,PARTY[a.id].n+' · neue Weltwaffe ('+(CEL[a.id]?EL[CEL[a.id]][1]:'Kraft')+', +30 %)');sfx('level')}}if(a.wg)a.wg.material.opacity=.55+Math.sin(a.t*4)*.2;
    if(a.id===S.lead){a.ko=false;a.hp=mx;a.P.root.visible=!naut.on;a.x=pl.x;a.z=pl.z;a.face=pl.face;a.P.root.position.set(pl.x,pl.y,pl.z);a.P.root.rotation.set(0,pl.face,0);if(pl.atk>=0&&pl.atkT<.08&&!(a.P.hit>0))a.P.hit=.5;animHuman(a.P,a.t,pl.dash>0?0:pl.mv);
      const r=a.P.arms&&a.P.arms[1];if(r){if(pl.atk>=0){const q=Math.min(1,pl.atkT/ATD[pl.combo]);r.rotation.x=-2.4*Math.sin(q*Math.PI)-(d.melee?0:.6);r.rotation.z=d.melee?(pl.combo===1?.6:-.6)*Math.sin(q*Math.PI):0}else r.rotation.z=0}return}
    if(WLD&&WLD.camp&&!a.ko){const si=PERM.indexOf(a.id),q=WLD.seat(si<0?3+i:si);a.x=q[0];a.z=q[1];a.face=q[2];a.P.root.position.set(a.x,-.28,a.z);a.P.root.rotation.set(0,a.face,0);return}
    if(a.ko){a.kot+=dt;if(a.calm>4||a.kot>20){cmpRevive(a,.3);return}if(a.kx===undefined||a.kot<.05){a.kx=a.x;a.kz=a.z}a.x=a.kx;a.z=a.kz;if(a.P.kk){KK.ko(a.P.kk,true);a.P.root.position.set(a.x,hgt(a.x,a.z),a.z);a.P.root.rotation.set(0,a.face,0)}else{a.P.root.position.set(a.x,hgt(a.x,a.z)+.2,a.z);a.P.root.rotation.z=1.45}return}
    if(a.calm>3)a.hp=Math.min(mx,a.hp+mx*.05*dt);
    let tx,tz;{const tp=trailPt(i);if(tp){const side=(i%2?1:-1)*.8,hx=pl.x-tp[0],hz=pl.z-tp[1],hl=Math.hypot(hx,hz)||1;tx=tp[0]-hz/hl*side;tz=tp[1]+hx/hl*side}else[tx,tz]=cmpSlot(i)}
    let en=null,bd=1e9;const reach=S.ptac==='def'?6:(d.melee?9:11);if(!dlg.on&&!pl.dead)for(const e of E){if(e.dead||(e.boss&&!e.awake))continue;if(e.tc!==a&&!(e.st==='chase'||e.st==='wind'||e.st==='atk'||e.st==='rec'))continue;const dd=Math.hypot(e.x-pl.x,e.z-pl.z);if(dd<reach&&dd<bd){bd=dd;en=e}}
    let ed=en?Math.hypot(en.x-a.x,en.z-a.z):0;
    if(en&&d.melee){const ea=Math.atan2(en.x-a.x,en.z-a.z);tx=en.x-Math.sin(ea)*1.6;tz=en.z-Math.cos(ea)*1.6}
    const dx=tx-a.x,dz=tz-a.z,dist=Math.hypot(dx,dz);let mv=0;
    a.walk=en?dist>.5:dist>2.4?1:dist<.7?0:a.walk;if(dist>24){a.x=tx;a.z=tz}else if(a.walk){const sp=Math.min(dist*3.4,d.melee?6.4:6.8);a.x+=dx/dist*sp*dt;a.z+=dz/dist*sp*dt;mv=Math.min(1,sp/6)}
    pushOut(a,.4);
    const fa=en?Math.atan2(en.x-a.x,en.z-a.z):(dist>.8?Math.atan2(dx,dz):pl.face);a.face+=ang(a.face,fa)*Math.min(1,dt*9);
    if(en&&a.cd<=0&&ed<=d.rng+(d.melee?.7:0)){a.cd=d.cd*1.6*(.9+Math.random()*.25);tgAdd(1.2);a.P.hit=.5;const dmg=cAtk(a.id)*.55*LF().bondMul(a.id)*cwMul(a.id)*(Math.random()<cg(a.id,'crit')?1.8:1),cel=CEL[a.id],ea=Math.atan2(en.x-a.x,en.z-a.z);
      if(d.melee){hurtE(en,dmg,Math.sin(ea)*.5,Math.cos(ea)*.5,false,cel);emit(en.x,hgt(en.x,en.z)+1,en.z,0xffffff,8,3,.3,.5);sfx('hit')}
      else{proj(a.x+Math.sin(ea)*.5,hgt(a.x,a.z)+1.2,a.z+Math.cos(ea)*.5,Math.sin(ea)*22,Math.cos(ea)*22,dmg,false,cel?elCol(cel):d.col,1.1,cel)}}
    if(d.heal&&a.hc<=0&&!pl.dead&&S.hp<maxHp()*(S.ptac==='def'?d.thr+.2:d.thr)&&cMp(a.id)>=cHealMp(a.id)){cMpSet(a.id,cMp(a.id)-cHealMp(a.id));a.hc=d.hcd*(S.lf&&S.lf.vow==='freund'?.7:1);const h=(d.heal+cLv(a.id)*2)*(1+cg(a.id,'heal'));S.hp=Math.min(maxHp(),S.hp+h);sfx('heal');dnum(pl.x,pl.y+2.3,pl.z,'+'+h,'h');emit(pl.x,pl.y+.8,pl.z,0x7dffb2,26,3,1,.7,-3,2);toast('✨ Lyra heilt dich')}
    a.P.root.position.set(a.x,hgt(a.x,a.z),a.z);a.P.root.rotation.y=a.face;a.P.root.rotation.z=0;a.mv+=(mv-a.mv)*Math.min(1,dt*8);animHuman(a.P,a.t,a.mv)})}
/* ================= Orun (Lunaris) & Rätsel in Lunaris ================= */
ED.orun=Object.assign({},ED.boss,{name:'Orun',hp:760,dmg:21,xp:340,sc:2.1,sub:'Hüter des Weltenrisses',p2t:'Orun entfesselt den Riss!',make:()=>TFX().make('orun',0x6a4a90,true)||tintModel(makeWolf(true),0xffb040,.55),col:0xffb040,intro:()=>cutscene('LUN_ORUN')});
function spawnOrun(){if(boss&&!boss.dead)return;boss=spawnEnemy('orun',ARENA.x,ARENA.z-6);boss.face=0}
function lunOpen(){return S.stage>=6||!!(S.pz.LUN_MOONGATE&&S.pz.LUN_RESONANCE_BRIDGE)}
(function lunPuz(){
  const mkAlt=(x,z,col,key,name,need)=>{const y=hgt(x,z),g=new T.Group();g.position.set(x,y,z);g.add(mk(G.cyl,M(0x6a6c8c,{r:.7}),0,.5,0,1.8,1,1.8));g.add(mk(G.cyl0,M(0x8e93ae),0,1.7,0,.5,2.4,.5));
    const orb=mk(G.oct,M(0x4a4a60,{e:0x1a1a30,ei:.6,r:.3}).clone(),0,3.5,0,.8,1.2,.8);g.add(orb);const gl=glow(col,5,0,3.5,0,0);g.add(gl);scene.add(g);addCol(x,z,1.2);
    animObjs.push({fn(t){const lit=!!S.pz[key];orb.rotation.y=t*(lit?1.6:.5);orb.position.y=3.5+Math.sin(t*1.8)*.1;orb.material.emissive.setHex(lit?col:0x1a1a30);orb.material.color.setHex(lit?col:0x4a4a60);orb.material.emissiveIntensity=lit?1.8:.6;gl.material.opacity=lit?.8:0}});
    INT.push({x,z,name,pr:'Rätsel lösen',rad:3.8,talk(){
      if(S.stage<5)return say([['Zotik','Die Anlage reagiert noch nicht. Erst muss ich mehr über diesen Ort wissen.']]);
      if(need&&!S.pz[need])return say([['Zotik','Die Kristalle schweigen. Vielleicht muss erst das Mondtor offen sein.']]);
      if(S.pz[key])return toast('✔ Schon gelöst');puzzleHint(key)}});
    let f=null;animObjs.push({fn(){if(f||mode!=='play')return;f=worldPuzzle(key,1,x,z,col,()=>S.stage>=5&&(!need||!!S.pz[need]),()=>{if(lunOpen()){banner('Das Risstor öffnet sich','Der Weg in die Höhle ist frei');sfx('quest')}else toast('🌙 Das Mondtor ist offen');refreshQuest()})}})};
  mkAlt(PATHX(-122)+9,-122,0x9ab8ff,'LUN_MOONGATE','Mondtor-Scheiben');
  mkAlt(PATHX(-140)-8,-140,0xa66cff,'LUN_RESONANCE_BRIDGE','Resonanzkristalle','LUN_MOONGATE');
  let wt=0;animObjs.push({fn(t,dt){wt-=dt;if(mode==='play'&&!WLD&&!lunOpen()&&pl.z<-138&&wt<=0){wt=4;toast('🔒 Das Risstor ist versiegelt. '+objective())}}})
})();

Object.assign(CUT,RISSBILD);Object.assign(CUT,{"END_WAECHTER":[["Erzähler","Der Boden gibt nach, und aus dem Riss steigt Der erste Wächter."],["Lyra","Der Wächter stand hier schon, bevor der Kern zerbrach."],["Zotik","Dann zeigen wir ihm, was wir seitdem gelernt haben."]],"END_WURZEL":[["Erzähler","Der Boden gibt nach, und aus dem Riss steigt Die Wurzel ohne Ende."],["Lyra","Die Wurzel ohne Ende – ein Echo der Wurzelkönigin, nur größer."],["Zotik","Diesmal ohne zu vergessen."]],"END_KOLOSS":[["Erzähler","Der Boden gibt nach, und aus dem Riss steigt Der Goldene Koloss."],["Lyra","So viel Gold, und er kann nichts davon behalten."],["Zotik","Er kann es gern abgeben."]],"END_SANDKOENIG":[["Erzähler","Der Boden gibt nach, und aus dem Riss steigt Der Sandkönig."],["Lyra","Kharos' Erinnerung, ohne Ketten – der Sandkönig."],["Zotik","Dann sorgen wir dafür, dass sie diesmal ruht."]],"END_ABYSS":[["Erzähler","Der Boden gibt nach, und aus dem Riss steigt Der Abyss."],["Lyra","Die Tiefe selbst hat sich erhoben – Neryx' Strudel, geboren aus dem Abgrund."],["Zotik","Haltet euch fest."]],"END_FROSTHERZ":[["Erzähler","Der Boden gibt nach, und aus dem Riss steigt Das Frostherz."],["Lyra","Avarns Winter, der nie getaut ist."],["Zotik","Dann bringen wir den Frühling."]],"END_FEUERKERN":[["Erzähler","Der Boden gibt nach, und aus dem Riss steigt Der Feuerkern."],["Lyra","Magmarions Glut, ohne den Berg, der sie hält."],["Zotik","Sie hat lange genug gebrannt."]],"END_ARRIVAL":[["Erzähler","Der Weltenriss. Hier laufen die Linien aller Welten zusammen – und manches, das sie zurückgelassen haben, wartet noch."],["Lyra","Der Kern hat sich beruhigt, aber der Riss ist geblieben. Er hält die Erinnerung an alles, was die Welten zurückgelassen haben."],["Lyra","Sieben Wächter der Anfänge, größer als je zuvor. Und eine Halle, die uns prüft."],["Nia","Dann prüfen wir uns eben."]],"ENDING_SEPARATE":[["Veyra","Dann bleiben die Welten, wie sie sind: getrennt, aber nicht mehr blind füreinander. Ich bewache die Splitter weiter."],["Erzähler","Die sieben Splitter ruhen wieder an ihren Orten. Die Wächter der Anfänge schlafen, und der Weltenstein bleibt offen für alle, die reisen wollen."],["Zotik","Dann reisen wir weiter."]],"ENDING_UNITE":[["Elyon","Dann lassen wir sie wachsen – langsam, Welt für Welt."],["Erzähler","Die Splitter fügen sich in den Kern. Die Grenzen zwischen den Welten werden dünn, und an manchen Orten stehen plötzlich Türen, wo keine waren."],["Lyra","Es wird Jahre dauern. Aber niemand muss mehr verloren gehen."],["Veyra","Ich hoffe, ihr habt recht."]],"ENDING_WEAVE":[["Zotik","Wir verbinden sie nicht. Wir hören ihnen zu."],["Erzähler","Zotiks Klang, so lange versiegelt, öffnet sich. Die sieben Töne antworten einer nach dem anderen, und zwischen den Welten spannen sich dünne Fäden aus Licht."],["Lyra","Ein Weltenhörer, der die Fäden hält. Das hat der Kern all die Jahre gebraucht."],["Veyra","Und das gibt dem Wort Bewahren einen neuen Sinn."]]});Object.assign(PZD,{"END_D1":{"name":"Siegel: Der verlorene Wald","kind":"dials","hints":["Drei Scheiben mit vier Zeichen öffnen die Schatzkammer (Der verlorene Wald). Probiere, was die Scheiben nacheinander zeigen.","Die erste Scheibe muss 1-mal gedreht werden.","Drehungen von links nach rechts: 1, 3, 2."],"cur":0,"sol":[1,3,2],"init":[0,0,0],"dial_count":3,"dial_states":4},"END_D2":{"name":"Siegel: Die überwucherte Stadt","kind":"dials","hints":["Drei Scheiben mit vier Zeichen öffnen die Schatzkammer (Die überwucherte Stadt). Probiere, was die Scheiben nacheinander zeigen.","Die erste Scheibe muss 2-mal gedreht werden.","Drehungen von links nach rechts: 2, 0, 1."],"cur":0,"sol":[2,0,1],"init":[0,0,0],"dial_count":3,"dial_states":4},"END_D3":{"name":"Siegel: Das Meer über dem Himmel","kind":"dials","hints":["Drei Scheiben mit vier Zeichen öffnen die Schatzkammer (Das Meer über dem Himmel). Probiere, was die Scheiben nacheinander zeigen.","Die erste Scheibe muss 3-mal gedreht werden.","Drehungen von links nach rechts: 3, 1, 0."],"cur":0,"sol":[3,1,0],"init":[0,0,0],"dial_count":3,"dial_states":4},"END_D4":{"name":"Siegel: Die glühende Wüste","kind":"dials","hints":["Drei Scheiben mit vier Zeichen öffnen die Schatzkammer (Die glühende Wüste). Probiere, was die Scheiben nacheinander zeigen.","Die erste Scheibe muss 0-mal gedreht werden.","Drehungen von links nach rechts: 0, 2, 3."],"cur":0,"sol":[0,2,3],"init":[0,0,0],"dial_count":3,"dial_states":4},"END_D5":{"name":"Siegel: Noctaris Null","kind":"dials","hints":["Drei Scheiben mit vier Zeichen öffnen die Schatzkammer (Noctaris Null). Probiere, was die Scheiben nacheinander zeigen.","Die erste Scheibe muss 2-mal gedreht werden.","Drehungen von links nach rechts: 2, 2, 1."],"cur":0,"sol":[2,2,1],"init":[0,0,0],"dial_count":3,"dial_states":4},"END_D6":{"name":"Siegel: Die gefrorene Quelle","kind":"dials","hints":["Drei Scheiben mit vier Zeichen öffnen die Schatzkammer (Die gefrorene Quelle). Probiere, was die Scheiben nacheinander zeigen.","Die erste Scheibe muss 1-mal gedreht werden.","Drehungen von links nach rechts: 1, 0, 3."],"cur":0,"sol":[1,0,3],"init":[0,0,0],"dial_count":3,"dial_states":4},"END_D7":{"name":"Siegel: Der Kern, den es nie gab","kind":"dials","hints":["Drei Scheiben mit vier Zeichen öffnen die Schatzkammer (Der Kern, den es nie gab). Probiere, was die Scheiben nacheinander zeigen.","Die erste Scheibe muss 3-mal gedreht werden.","Drehungen von links nach rechts: 3, 3, 2."],"cur":0,"sol":[3,3,2],"init":[0,0,0],"dial_count":3,"dial_states":4}});const EQ=[{"n":"Der erste Wächter","hp":1700,"a":35,"g":"Der Waldhüter","ghp":935,"ga":28,"dn":"Der verlorene Wald","c":13160680,"cut":"END_WAECHTER","pz":"END_D1"},{"n":"Die Wurzel ohne Ende","hp":1800,"a":36,"g":"Der leere Torwächter","ghp":990,"ga":28,"dn":"Die überwucherte Stadt","c":4906890,"cut":"END_WURZEL","pz":"END_D2"},{"n":"Der Goldene Koloss","hp":1950,"a":37,"g":"Die Himmelsmuräne","ghp":1072,"ga":29,"dn":"Das Meer über dem Himmel","c":16764992,"cut":"END_KOLOSS","pz":"END_D3"},{"n":"Der Sandkönig","hp":2000,"a":38,"g":"Der Aschenkönig","ghp":1100,"ga":30,"dn":"Die glühende Wüste","c":14721104,"cut":"END_SANDKOENIG","pz":"END_D4"},{"n":"Der Abyss","hp":2100,"a":39,"g":"Der Nullschatten","ghp":1155,"ga":31,"dn":"Noctaris Null","c":3832575,"cut":"END_ABYSS","pz":"END_D5"},{"n":"Das Frostherz","hp":2200,"a":40,"g":"Das Echo der Quelle","ghp":1210,"ga":32,"dn":"Die gefrorene Quelle","c":9101567,"cut":"END_FROSTHERZ","pz":"END_D6"},{"n":"Der Feuerkern","hp":2400,"a":42,"g":"Der Namenlose","ghp":1320,"ga":33,"dn":"Der Kern, den es nie gab","c":16734746,"cut":"END_FEUERKERN","pz":"END_D7"}];
Object.assign(PORT,{Nia:['🏹','#d9a03a'],Veyra:['🔮','#d8c8ff'],Kael:['🗡️','#8a8aa8'],Eryn:['📜','#c8a0ff'],Toren:['⚔️','#c06030']});
CHP[12]={name:'Echogrotte',sub:'Stufe 1 – keine Ausrüstung'};for(const w of MW)CHP[w.n]={name:w.name,sub:w.sub,story:1};CHP[13]={name:'Camp',sub:'Lagerfeuer der Weltenreisenden'};CHP[14]={name:'Die Pixelpforte',sub:'Ein Abenteuer in 16 Bit'};CHP[15]={name:'Weltkarte',sub:'Wegpfade zwischen den Welten'};
const ENDN={SEPARATE:'Getrennt bewahren',UNITE:'Vereint',WEAVE:'Verwoben',SACRIFICE:'Allein hinübergehen'};
CHP[11]=Object.assign({},CHP[10],{name:'Weltenriss',sub:'Wo alle Welten zusammenlaufen',at:'in der Riss-Halle',hubN:'Riss-Halle',wildN:'Die sieben Siegel',depthN:'Der Rissgrund',
  sky:[[.04,.01,.08],[.22,.08,.36],[.8,.4,.7],[1,.7,.4],[1,.85,.95]],moon:0xffd8f0,fog:[0x2a1244,.0042],hemi:[0xe8b8ff,0x2a1840,.8],lite:[0xffe8f8,1.15],stars:1,expo:1.08,
  pal:{g1:0x6a3a8a,g2:0x3a2058,path:0xd8b8e8,arena:0x4a2a6a,rock:0x6a5a8a},hub:[0xe8d8f0,0xd0b8e0,0x8a4ac8,0xc8a050],
  trees:['crystal','spire','crystal'],leaf:[0xffc8f0,0xc8a0ff,0xffe890],trunk:0x6a5a8a,emis:0x402060,grass:[0x9a6ac8,0xc89ae8],glowc:[0xff9af0,0xffe890],flow:[0xffffff,0xff9af0],rift:0xff9af0,land:'ring',
  elder:['Veyra',V(0xe0e0f0,0x8a8ab0,0xffffff,{sc:1,wide:1.05})],
  A:['Rissgeist',240,34,0xff9af0],B:['Echo-Schemen',300,36,0xc8a0ff],M:['Rissschatten',700,38,0x8a4ac8,'Schatten des Risses'],X:['Riss-Echo',1700,38,0xffe890,'Der Rissgrund'],
  d:{intro:[['Veyra','Der Weltenriss, Zotik. Hier laufen die Linien aller Welten zusammen.']],hint:'Besiege die Weltenbrecher an den sieben Siegeln im Norden.',gate:[],ret:[],after:['Der Riss hält die Erinnerung an alles.'],
   folk:[['Kael',V(0x8a8aa8,0x3a3a5a,0xe0e0e0,{beard:1,wide:1.2,sc:1.08}),['Die Echos meiner Schwester werden klarer, seit der Kern ruht.','Wer die Siegel bricht, beruhigt den Riss.']],['Eryn',V(0xc8a0ff,0x5a3a8a,0xffffff,{sc:.95}),['Ich schreibe alles auf, woran ich mich sicher erinnere.','Sieben Siegel, sieben Dungeons, sieben Schätze.']],['Toren',V(0xc06030,0x5a3018,0x2a1c16,{wide:1.2,sc:1.05}),['Du bist weit gekommen, seit du das erste Mal ein Schwert gehalten hast.','Die Weltenbrecher sind größer als alles bisher.']]]}});
/* ---- Rätsel lösbar machen: Bedeutung der Scheiben, Beschriftung der Säulen, hörbare Kristalle, stimmige Hinweise ---- */
(function(){const P=(k,o)=>{if(PZD[k])Object.assign(PZD[k],o)};
  P('LUN_MOONGATE',{labels:['Neumond','Zunehmend','Vollmond','Abnehmend']});
  P('LUN_RESONANCE_BRIDGE',{tones:[294,494,220,370],hints:['Die Kristalle summen unterschiedlich hoch (geh dicht an einem vorbei, dann hörst du ihn). Wecke sie vom tiefsten zum höchsten Ton.','Reihenfolge der Töne: tief, mittel-tief, mittel-hoch, hoch.','Kristalle 3, 1, 4, 2 (von links gezählt).']});
  P('SOL_MIRRORS',{sym:['⬆️','➡️','⬇️','⬅️'],labels:['Nord','Ost','Süd','West'],hints:['Das Relief an der Wand zeigt die Sonne von links nach rechts im Osten, dann im Westen, dann im Norden und zuletzt im Süden. Jeder Spiegel dreht sich im Uhrzeigersinn: Nord, Ost, Süd, West.','Der erste Spiegel zeigt nach Osten, der zweite nach Westen.','Erster Spiegel einmal drehen (Ost), zweiter dreimal (West), dritter gar nicht (Nord), vierter zweimal (Süd).']});
  P('AST_DIALS',{sym:['🌸','☀️','🍂','❄️'],labels:['Frühling','Sommer','Herbst','Winter'],hints:['Das Wandbild zeigt die Wanderung der Vögel von links nach rechts: Sie brechen im Herbst auf, ruhen im Frühling, fliegen im Winter weiter und kehren im Sommer zurück. Jede Scheibe dreht sich Jahreszeit für Jahreszeit weiter.','Die erste Scheibe zeigt den Herbst, die zweite den Frühling.','Erste Scheibe zweimal drehen (Herbst), zweite gar nicht (Frühling), dritte dreimal (Winter), vierte einmal (Sommer).']});
  if(PZD.ELA_TURM&&PZD.ELA_TURM.hints)PZD.ELA_TURM.hints[0]='Die Wandbilder erzählen von der Nacht, in der der Wald erwachte: Erst ging der Mond auf, dann wuchs etwas unter ihm, dann leuchteten die Kristalle, und zuletzt kam das Feuer.';
  P('IGN_VALVES',{chsym:'🔥',chcol:0xff5a1a});P('AQU_CURRENTS',{chsym:'🌀',chcol:0x3affd0});
  P('FRO_ICE',{node_labels:['☀️ Mittag','🌆 Abend','🌅 Morgen','🌌 Spätabend','🌤️ Nachmittag'],hints:['Fünf Eiskristalle erinnern sich an einen Tag. Sie leuchten in der Reihenfolge, in der der Tag verging – rückwärts, vom späten Abend zurück zum Morgen.','Beginne mit dem späten Abend (rechts der Mitte). Der Morgen kommt zuletzt.','Kristalle 4, 2, 5, 1, 3 (von links gezählt).']});
  P('NOC_MEMORY',{node_labels:['Die Splitter fallen','Die Stadt vergisst','Zotik kommt an','Der Kern zerbricht','Nocturna entsteht'],hints:['Fünf Säulen halten je eine Erinnerung. Wecke sie in der Reihenfolge, in der sie wirklich geschahen.','Alles begann mit dem Zerbrechen des Kerns. Ganz am Ende steht deine eigene Ankunft.','Säulen 4, 1, 5, 2, 3 (von links gezählt).']});
  P('ELY_ECHO',{node_labels:['Frosthain','Noctaris','Solmera','Aqualis','Astralis','Ignara'],hints:['Sechs Spiegel zeigen je das Echo einer Welt. Die Trennung begann bei der Welt, die du zuletzt betreten hast, und lief rückwärts durch deine Reise.','Zuerst Astralis, dann Noctaris – immer eine Welt weiter zurück.','Spiegel 5, 2, 6, 1, 4, 3 (von links gezählt).']});
  const EL=['Feuer','Wasser','Erde','Stern'],ins=[(a,b,c)=>`„${a} führt, ${b} folgt, ${c} schließt.“`,(a,b,c)=>`„Zuerst ${a}, dann ${b}, zuletzt ${c}.“`,(a,b,c)=>`„Aus ${a} wuchs ${b}, aus ${b} wurde ${c}.“`,(a,b,c)=>`„${a} öffnet, ${b} trägt, ${c} bewahrt.“`];
  for(let i=1;i<=7;i++){const k='END_D'+i,d=PZD[k];if(!d)continue;const s=d.sol.map(v=>EL[v]),rot=d.sol.map(v=>v===0?'nicht drehen':v+'× drehen');
    P(k,{sym:['🔥','💧','🌿','⭐'],labels:EL,hints:['Die Inschrift am Siegel lautet: '+ins[i%ins.length](...s)+' Jede Scheibe zeigt Feuer, Wasser, Erde, Stern – der Reihe nach.','Linke Scheibe: '+s[0]+' ('+rot[0]+').','Von links nach rechts: '+s.join(', ')+' ('+rot.join(', ')+').']})}
})();
/* ================= Panels, Casino, Nautilux, Aufträge, Halle, NG+ ================= */
Object.assign(PORT,{Sela:['🌿','#4aa86a'],Nerea:['🌊','#3a8ac8']});
let panelB=null;
function openPanel(title,info,build){puzOpen=true;menuOpen=true;sfx('ui');panelB={title,info,build};$('pHint').hidden=true;$('pH').textContent='';$('puz').hidden=false;$('pClose').onclick=e=>{e.stopPropagation();closePuzzle();saveGame(true)};rePanel()}
function rePanel(){if(!panelB||!puzOpen)return;$('pT').textContent=panelB.title;$('pD').textContent=panelB.info();const W=$('pW');W.innerHTML='';panelB.build(W)}
const pBtn=(txt,fn,dis)=>{const b=document.createElement('button');b.className='pzb';b.textContent=txt;b.disabled=!!dis;b.onclick=e=>{e.stopPropagation();fn()};return b};
const pRow=(W,html,btn)=>{const r=document.createElement('div');r.className='prow';const s=document.createElement('span');s.innerHTML=html;r.appendChild(s);if(btn)r.appendChild(btn);W.appendChild(r);return r};
/* ---- Nautilux: Gleiter, U-Boot, Luftschiff, Riss-Form ---- */
const naut={on:false,g:null,spin:null,f:0,ex:[],lift:0};
/* Hauptstory: in einer Welt nur die Formen, die dort gebraucht werden; nach Abschluss der Welt alle (freies Erkunden) */
const NSTORY={1:[0],2:[0],3:[0,1],4:[0],5:[1,0],6:[0,1],7:[0],8:[0,1],9:[2,0],10:[0,1,2],11:[0,1,2,3],12:[]};
const nStory=k=>{try{const c=curCh;if(c===1?S.stage>=8:(c>12||chDone(c)))return true;   /* Weltkarte, Camp, Märchenwelten: alle freigeschalteten Formen */return (NSTORY[c]||[0]).includes(k)}catch(e){return true}};
const NF=[{n:'Gleiter',em:'🚤',ok:()=>!!S.fl.naut&&nStory(0),sp:1.9,dm:.6},{n:'U-Boot',em:'🛥️',ok:()=>!!S.fl.naut&&chDone(4)&&nStory(1),sp:2,dm:.6},{n:'Luftschiff',em:'🎈',ok:()=>!!S.fl.naut&&chDone(7)&&nStory(2),sp:2.2,dm:.4},{n:'Riss-Form',em:'🔮',ok:()=>!!S.fl.naut&&chDone(10)&&nStory(3),sp:2.8,dm:.45}];
const NHINT=['','Taucht in Tiefsee-Becken (blaue Wasserflächen) zu Schatztruhen.','Fliegt über Klippen zu Himmelstruhen auf hohen Felsen.','Rammt mit voller Kraft und ist am schnellsten.'];
const navM=()=>naut.on?NF[naut.f].sp*(keys.ShiftLeft&&S.fl.naut2&&!nAir()&&!nSub()?1.37:1):1;
let nMed=null;function nMedHint(){const m=NZ().medium();if(m===nMed)return;nMed=m;if(!m)return;const k='nm_'+m;if(S.fl[k])return;S.fl[k]=1;toast({sky:'🎈 Himmel: A halten = steigen, B halten = sinken. Die Nautilux feuert selbst auf Wolkenrochen – Himmelsinseln tragen Schätze.',sea:'⛵ Die Nautilux fährt als Schiff über den See. Seeschlangen greifen an, Treibgut lässt sich bergen.',deep:'🛥️ Abtauchen: A halten = steigen, B halten = sinken. Am Grund liegt ein Tiefseeschatz – Vorsicht vor Tiefseefischen.'}[m])}
const nAir=()=>naut.on&&naut.f===2,nSub=()=>naut.on&&naut.f===1;
const poolB=(x,z)=>{const q=WLD&&WLD.pool;return !!q&&Math.hypot(x-q.x,z-q.z)<q.r};
const OWLK={wl:OW_WL,kind:'water',x:0,z:0,r:1e4},owLake=(x,z)=>WLD&&WLD.over&&x>-186&&x<186&&z>-368&&z<228&&hgt(x,z)<OW_WL-.05&&!WLD.rocks(x,z)?OWLK:null;
const pBlocked=(x,z)=>{if(!naut.on&&LAKEW(x,z))return false;if(naut.on&&!nAir()&&(NZ().lakeAt(x,z)||owLake(x,z)))return false;if(nAir()||(nSub()&&curCh===5&&pl.y>hgt(x,z)+1))return x<-128||x>128||z>76||z<-232||(z<-148&&(WLD?WLD.sealedNow():!lunOpen()));if(poolB(x,z))return !nSub();if(HOUSES.length&&HOUSES.some(H=>{if(!H.ar)return false;const dx=x-H.x,dz=z-H.z,lx=dx*H.c-dz*H.s,lz=dx*H.s+dz*H.c;return (Math.abs(lx)<H.w/2+.2&&Math.abs(lz)<H.d/2+.2)||(Math.abs(lx)<1.1&&lz>0&&lz<H.d/2+2.6)}))return false;return blocked(x,z)};   /* begehbare Areal-Häuser: drinnen frei */
function makeNaut(){const g=NMD().make();naut.spin=g.userData.nspin;naut.ex=g.userData.nex;g.visible=false;KEEPX.add(g);scene.add(g);return g}
let _nmd=null;const NMD=()=>_nmd||(_nmd=createNautModel({M,glow,KEEPX,scene}));
function nForm(i,fx){naut.f=i;naut.fst=i;if(fx){sfx('quest');toast(`${NF[i].em} Nautilux: ${NF[i].n}`);emit(pl.x,pl.y+1.2,pl.z,i===3?0xb06aff:i===2?0xffe8b0:0x6ae8ff,24,5,.6,.6)}}
function cycleNaut(){if(mode!=='play'||menuOpen||dlg.on||!S.fl.naut)return;let k=naut.f;for(let t=0;t<4;t++){k=(k+1)%4;if(NF[k].ok())break}if(k===naut.f)return toast('Noch keine weitere Form (Kapitel 4, 7 und 10 schalten sie frei)');
  if(naut.f===1||naut.f===2)landSafe();nForm(k,true);if(!naut.on)mount()}
function landSafe(){if(!blocked(pl.x,pl.z)&&!poolB(pl.x,pl.z))return;for(let r=2;r<90;r+=2)for(let a=0;a<16;a++){const x=pl.x+Math.cos(a*.3927)*r,z=pl.z+Math.sin(a*.3927)*r;if(!blocked(x,z)&&!poolB(x,z)){pl.x=x;pl.z=z;pl.y=hgt(x,z);return}}pl.x=0;pl.z=WLD?9:8}
function mount(){if(naut.on||!S.fl.naut||dlg.on||pl.dead||inH)return;if(pl.z>300||(WLD&&WLD.cave))return toast('Hier drin passt die Nautilux nicht hinein');naut.on=true;if(!naut.g)naut.g=makeNaut();if(!NF[naut.f].ok())naut.f=0;nForm(naut.f,false);naut.g.visible=true;fox.root.visible=false;sfx('quest');toast(INP.mode()==='touch'?`${NF[naut.f].em} Nautilux (${NF[naut.f].n}): ✋ halten = Form`:`${NF[naut.f].em} Nautilux (${NF[naut.f].n}): ${KH('naut')} aussteigen`+(NF.filter(f=>f.ok()).length>1?` · ${KH('block')} Form wechseln`:'')+(S.fl.naut2?` · ${KH('dodge')} Turbo`:''))}
function dismount(){if(!naut.on)return;if(naut.uv)naut.uv.style.opacity=0;if(naut.foam)naut.foam.visible=false;naut.ns=null;if(nAir()||nSub()||NZ().lakeAt(pl.x,pl.z)||owLake(pl.x,pl.z))landSafe();naut.on=false;naut.alt=naut.dep=null;if(naut.g)naut.g.visible=false;fox.root.visible=!S.lead;naut.lift=0}
function toggleNaut(){if(mode!=='play'||menuOpen)return;if(!S.fl.naut)return toast('Du hast noch keine Nautilux (Professorium, nach Kapitel 1)');if(naut.on&&nAir()&&blocked(pl.x,pl.z))return toast('Hier kannst du nicht landen: zu steil');naut.on?dismount():mount()}
function updNaut(dt){
  if(S.fl.naut&&!S.fl.naut2&&chDone(4))S.fl.naut2=1;
  if(S.fl.naut)for(let i=1;i<4;i++)if(NF[i].ok()&&!((S.fl.nfa||0)>>i&1)){S.fl.nfa=(S.fl.nfa||0)|1<<i;setTimeout(()=>{toast(`${NF[i].em} Die Nautilux verwandelt sich: ${NF[i].n}! ${NHINT[i]}`);sfx('level')},i*1500)}
  const tl=nAir()?6:0;naut.lift+=(tl-naut.lift)*Math.min(1,dt*3);
  if(!naut.on)return;if(dlg.on||pl.dead||inH||mode!=='play'){if(nAir()&&blocked(pl.x,pl.z)&&!pl.dead&&!inH&&mode==='play')return;dismount();return}
  const g=naut.g,sp=Math.hypot(pl.vx,pl.vz),sb=nSub()&&poolB(pl.x,pl.z),N=NMD(),LKn=!nAir()?NZ().lakeAt(pl.x,pl.z)||owLake(pl.x,pl.z):null,wl=LKn?LKn.wl:0,
    under=!!LKn&&nSub()&&LKn.kind==='water'&&pl.y<wl-.6,onWater=!!LKn&&!under&&LKn.kind==='water',ns=naut.ns||(naut.ns={yaw:pl.face,y:pl.y,sub:false,wat:false,fy:0});
  let dy=pl.face-ns.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));const turn=dt>0?Math.max(-4,Math.min(4,dy/dt)):0,vy=dt>0?(pl.y-ns.y)/dt:0;ns.yaw=pl.face;ns.y=pl.y;
  g.position.set(pl.x,pl.y+.55-(sb?.7:0)+(onWater?-.12:0),pl.z);g.rotation.set(0,pl.face,0);
  N.animate(g,{f:naut.f,onWater,sub:under,spd:sp,turn,vy,air:nAir(),time},dt,time);fox.root.visible=false;
  /* Übergänge: Gischt beim Eintauchen und Auftauchen, Tauchblasen, Kielwasser, Schaumring, Dampfspur in der Luft */
  if(under!==ns.sub){ns.sub=under;if(LKn){emit(pl.x,wl+.2,pl.z,0xeaf8ff,26,5,.7,.5,6,3);sfx('dodge');toast(under?'🌊 Abgetaucht':'☀️ Aufgetaucht')}}
  if(onWater!==ns.wat){ns.wat=onWater;if(onWater&&LKn)emit(pl.x,wl+.2,pl.z,0xeaf8ff,14,3.5,.6,.45,5,2)}
  {const uv=naut.uv||(naut.uv=(()=>{const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 30%,rgba(40,140,200,.2),rgba(10,50,100,.5));opacity:0;transition:opacity .5s;z-index:3';document.body.appendChild(d);return d})());uv.style.opacity=under&&LKn===OWLK?1:0}
  const fm=naut.foam||(naut.foam=N.makeFoam());fm.visible=onWater&&!!LKn;if(fm.visible){fm.position.set(pl.x,wl+.07,pl.z);const fs=1.8+Math.min(1.4,sp*.05)+Math.sin(time*4)*.12;fm.scale.set(fs,fs,1);fm.material.opacity=.28+Math.min(.3,sp*.02)}else fm.material.opacity=0;
  if(onWater&&sp>2.5&&(ns.fy-=dt)<=0){ns.fy=.045;const bx=-Math.sin(pl.face),bz=-Math.cos(pl.face);emit(pl.x+bx*2.2,wl+.12,pl.z+bz*2.2,0xeaf6ff,2,1.6,.7,.5,0);if(sp>8)emit(pl.x+Math.cos(pl.face)*1.1,wl+.15,pl.z-Math.sin(pl.face)*1.1,0xffffff,1,2,.5,.35,0)}
  if(under&&(ns.fy-=dt)<=0){ns.fy=.07;emit(pl.x+(Math.random()-.5)*2,pl.y+.4,pl.z+(Math.random()-.5)*2,0xbfe9ff,1,1.2,.9,.32,-2)}
  if(nAir()&&sp>3&&(ns.fy-=dt)<=0){ns.fy=.06;emit(pl.x-Math.sin(pl.face)*3,pl.y+1,pl.z-Math.cos(pl.face)*3,0xfff4d8,1,.8,.8,.45,-.2)}
  if(sb&&Math.random()<dt*14)emit(pl.x+(Math.random()-.5)*2,pl.y+.2,pl.z+(Math.random()-.5)*2,0xbfe9ff,1,1.2,.8,.35,-1);
  if(sp>8&&!nAir()){const rm=naut.f===3?2.6:S.fl.naut2?1.6:1.1;for(const e of E){if(e.dead||(e.boss&&!e.awake))continue;if(Math.hypot(e.x-pl.x,e.z-pl.z)<2.4+e.rad&&(!e.ramT||time-e.ramT>.7)){e.ramT=time;hurtE(e,atkV()*rm,pl.vx*.1,pl.vz*.1,false);emit(e.x,pl.y+1,e.z,0x6ae8ff,10,4,.4,.5)}}}}
/* ---- Nebenaufträge (Weltenriss) ---- */
const SQD=[
 {id:'kael',who:'Kael',n:'Kaels Schwester',need:6,k:'b10',txt:()=>`Besiege 6 ${CHP[10].B[0]} in Elyndra`,offer:'Die Echos meiner Schwester werden klarer, seit der Kern ruht. Aber die Echokrieger zerreißen sie jedes Mal wieder. Besiege sechs von ihnen in Elyndra, dann kann ich sie vielleicht festhalten.',thanks:'Sie hat mir zugewunken. Nur kurz, aber sie hat gewinkt. Hier, nimm meinen Kompass.',gold:1500,trk:'Kaels Kompass'},
 {id:'eryn',who:'Eryn',n:'Eryns Archiv',need:10,mem:1,txt:()=>'Sammle 10 Erinnerungssplitter (Gegner in Noctaris, Astralis, Elyndra)',offer:'Für ein vollständiges Archiv fehlen mir zehn Erinnerungssplitter, echte, keine, die sich gestern erst ausgedacht wurden. Gegner in Noctaris, Astralis und Elyndra tragen sie.',thanks:'Zehn Splitter, klar wie Quellwasser. Das Tagebuch gehört jetzt dir.',gold:1500,trk:'Eryns Tagebuch'},
 {id:'toren',who:'Toren',n:'Torens Prüfung',need:8,k:'wolf',txt:()=>'Besiege 8 Dornenwölfe in Lunaris',offer:'Du bist weit gekommen, seit du das erste Mal ein Schwert gehalten hast. Eine letzte Übung: acht Dornenwölfe in Lunaris. Wer die schafft, hat nichts mehr zu lernen.',thanks:'Acht Wölfe, nicht ein Kratzer. Nimm mein Trainingsband, du hast es dir verdient.',gold:1200,trk:'Torens Trainingsband'},
 {id:'sela',who:'Sela',n:'Selas Wald',need:8,k:'b2',txt:()=>`Besiege 8 ${CHP[2].B[0]} in Elaris`,offer:'Der Wald von Elaris erholt sich, aber die Dornenwölfe spinnen ihn zu. Besiege acht von ihnen, damit die Wege wieder frei sind.',thanks:'Der Wald atmet wieder! Hier, ein Blatt vom ältesten Baum. Es bringt Glück.',gold:1300,trk:'Selas Blatt'},
 {id:'nerea',who:'Nerea',n:'Nerea und die Becken',need:8,k:'b5',txt:()=>`Besiege 8 ${CHP[5].B[0]} in Aqualis`,offer:'Die Becken von Aqualis müssen sauber bleiben, sonst steht die Stadt still. Acht von ihnen verstopfen die Zuläufe. Erledige sie, und ich schenke dir ein Andenken.',thanks:'Sauber! Die Becken leuchten wieder bis zum Grund. Nimm diese Perle, sie stammt aus dem ersten Kuppelfenster.',gold:1400,trk:'Nereas Perle'},
 {id:'prof',who:'Professorium',n:'Das letzte Experiment',need:6,ess:1,txt:()=>'Sammle 6 Rissessenz (Weltenbrecher im Weltenriss)',offer:'Für mein letztes Experiment brauche ich sechs Rissessenz. Die gibt es nur bei den Weltenbrechern im Weltenriss. Wagst du es?',thanks:'Sechs Proben, perfekt erhalten! Damit ist meine Arbeit abgeschlossen. Meine Notizen gehören dir.',gold:2500,trk:'Professoriums Notizen'}];
const sqS=q=>S.sq[q.id]||(S.sq[q.id]={s:0,n:0});
const sqProg=q=>q.mem?S.mem:q.ess?S.end.ess:sqS(q).n;
function sqKill(e){
  if(WLD&&WLD.n>=8&&Math.random()<.25&&SQD[1]&&sqS(SQD[1]).s===1&&S.mem<10){S.mem++;toast('🔮 Erinnerungssplitter ('+S.mem+'/10)')}
  for(const q of SQD){if(!q.k)continue;const s=sqS(q);if(s.s!==1)continue;if(q.k==='wolf'?(!WLD&&e.k==='wolf'):e.k===q.k){s.n++;if(s.n>=q.need){s.s=2;sfx('quest');toast('✔ '+q.n+': kehre zu '+q.who+' zurück')}else toast(`⚔ ${q.n}: ${s.n}/${q.need}`)}}}
const sqMark=who=>SQD.some(q=>{if(q.who!==who)return false;const s=sqS(q);return s.s===0||s.s===2||(s.s===1&&sqProg(q)>=q.need)});
function sqTalk(who,shop){const q=SQD.find(x=>x.who===who),opts=[];
  if(shop)opts.push({t:'Handeln',fn:()=>openShop('Laden von '+who)});
  const s=sqS(q);if(s.s===1&&sqProg(q)>=q.need)s.s=2;
  if(s.s===0)return say([[who,q.offer]],null,[{t:'Auftrag annehmen',fn:()=>{s.s=1;sfx('quest');toast('📜 Nebenauftrag: '+q.n);saveGame(true)}},...opts,{t:'Später',fn:()=>{}}]);
  if(s.s===1)return say([[who,`Noch nicht: ${q.txt()} (${Math.min(sqProg(q),q.need)}/${q.need}).`]],null,shop?[...opts,{t:'Okay',fn:()=>{}}]:null);
  if(s.s===2)return say([[who,q.thanks]],()=>{s.s=3;if(q.mem)S.mem-=q.need;if(q.ess)S.end.ess-=q.need;S.shards+=q.gold;S.trk.push(q.trk);gainXp(300);sfx('level');banner('Auftrag erfüllt',q.n);toast(`💎 +${q.gold} · 🎁 ${q.trk} (+1,5 Angriff)`);saveGame(true)});
  say([[who,'Danke noch einmal, Zotik. Das war ein guter Auftrag.']],null,shop?opts.concat([{t:'Okay',fn:()=>{}}]):null)}
function sqHTML(){const act=SQD.filter(q=>sqS(q).s>=1);if(!act.length)return '';let h='<h3>Nebenaufträge (Weltenriss)</h3>';for(const q of act){const s=sqS(q);h+=`<div class="row"><span>${s.s===3?'✅':s.s===2?'👉':'▫️'} ${q.n}<br><small style="color:var(--dim)">${s.s===3?'Erledigt':s.s===2?'Kehre zu '+q.who+' zurück':q.txt()+' ('+Math.min(sqProg(q),q.need)+'/'+q.need+')'}</small></span></div>`}return h}
function extraHTML(){let h='';if(S.trk.length){h+='<h3>Andenken</h3>';for(const a of S.trk)h+=`<div class="row"><span>🎁 ${a}</span><span>+1,5 Angriff</span></div>`}
  if(S.fl.naut)h+=`<div class="row"><span>🚤 Nautilux: ${NF.filter(f=>f.ok()).map(f=>f.em+' '+f.n).join(' · ')}</span><span>V / B</span></div>`;
  h+=AR().stat();
  if(S.hall)h+=`<div class="row"><span>🏛️ Halle der 100</span><span>${S.hall}/100</span></div>`;
  if(S.ng)h+=`<div class="row"><span>♻️ Neues Spiel+</span><span>Stufe ${S.ng}</span></div>`;return h}
/* ---- Halle der 100 ---- */
const HALL={x:0,z:0,n:0,run:null};
const HALLE=createHalle({T,mk,M,G,glow,addCol,scene});
let hallHud=null;
function hudHall(){if(!hallHud){hallHud=document.createElement('div');hallHud.style.cssText='position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:30;min-width:210px;padding:7px 14px;border-radius:12px;background:rgba(14,18,44,.72);border:1px solid #ffd45a88;color:#fff;font:600 13px system-ui;text-align:center;pointer-events:none;backdrop-filter:blur(4px)';document.body.appendChild(hallHud)}
  const r=HALL.run;if(!r){hallHud.style.display='none';return}hallHud.style.display='block';hallHud.innerHTML=`🏛️ Prüfung ${r.t}${r.t%10===0?' · Boss':''}<div style="height:5px;border-radius:3px;background:#10183a;margin-top:5px;overflow:hidden"><i style="display:block;height:100%;width:${Math.round((r.n-r.left)/r.n*100)}%;background:linear-gradient(90deg,#ffd45a,#ff9d4a)"></i></div><small>Gegner ${r.left} von ${r.n}</small>`}
function hallAbort(){for(const e of E)if(e.hall&&!e.dead){e.dead=true;e.m.root.visible=false;e.tel.visible=false}HALL.run=null;HALLE.active=0;hudHall();if(MP.role==='host')mpSend({t:'ha'})}
function openHall(){const act=E.some(e=>e.hall&&!e.dead);if(!act)HALL.run=null;
  openPanel('🏛️ Halle der 100',()=>`Prüfung ${Math.min(S.hall+1,100)} von 100 · Rang ${Math.min(Math.floor(S.hall/10)+1,10)} · Jede zehnte Prüfung ist ein Bosskampf.`,W=>{
    const bar=document.createElement('div');bar.style.cssText='display:flex;gap:4px;margin:8px 0';for(let k=0;k<10;k++){const d=Math.max(0,Math.min(10,S.hall-k*10));bar.innerHTML+=`<div title="Rang ${k+1}" style="flex:1;text-align:center;font:600 11px system-ui;border-radius:6px;padding:3px 0;background:${d>=10?'linear-gradient(#ffd45a,#ff9d4a)':'#10183a'};color:${d>=10?'#2a1a00':'#8890b8'}"><div>${k+1}</div><div style="height:3px;margin:2px 4px 0;border-radius:2px;background:#0008;overflow:hidden"><i style="display:block;height:100%;width:${d*10}%;background:#ffd45a"></i></div></div>`}W.appendChild(bar);
    if(S.hall>=100)pRow(W,'🏆 Halle gemeistert. Der letzte Splitter gehört dir.');
    else pRow(W,`Nächste Prüfung: ${S.hall+1}${(S.hall+1)%10===0?' (Boss)':''}<br><small>Belohnung: ${30+(S.hall+1)*8} Splitter</small>`,pBtn(HALL.run?'läuft ...':'Antreten',()=>hallStart(),!!HALL.run));
    pRow(W,'Rang-Belohnungen: 500 Splitter × Rang und 3 Tränke nach jedem Rang.')})}
function hallStart(){if(MP.role==='guest'){toast('Nur der Gastgeber startet die Prüfung.');return}if(HALL.run||!WLD||WLD.n!==11)return;const t=S.hall+1;closePuzzle();const boss=t%10===0,cnt=boss?4:Math.min(15,3+Math.floor((t-1)/8)),mult=1+.06*(t-1);let left=0;
  for(let i=0;i<cnt;i++){const k=boss&&i===0?'m11':(i%2?'b11':'a11');let x,z,tr=0;do{const a=Math.random()*6.283,r=9+Math.random()*3;x=HALL.x+Math.cos(a)*r;z=HALL.z+Math.sin(a)*r}while(blocked(x,z)&&tr++<20);
    const e=spawnEnemy(k,x,z);e.hall=1;e.summoned=true;e.st='chase';HALLE.spawn(x,z);e.hp=e.max=Math.round(e.max*mult*(boss&&i===0?1.8:1));left++}
  HALL.run={t,left,n:left};HALLE.active=1;HALLE.pulse(0);hudHall();banner(`Prüfung ${t}`,boss?'Boss-Prüfung':`Rang ${Math.floor((t-1)/10)+1}`);sfx('roar')}
function hallKill(e){const r=HALL.run;if(!r)return;r.left--;hudHall();if(r.left>0)return;const t=r.t;HALL.run=null;S.hall=t;HALLE.active=0;HALLE.lit(t);HALLE.pulse(1);hudHall();const g=30+t*8;S.shards+=g;gainXp(40+t*6);sfx('level');toast(`✔ Prüfung ${t} bestanden · 💎 +${g}`);
  if(t%10===0){const rk=t/10;S.shards+=500*rk;S.potions+=3;banner(`Rang ${rk} bestanden`,`+${500*rk} Splitter · 3 Tränke`)}
  if(t===100){S.fl.hall100=1;S.shards+=5000;banner('Halle der 100 gemeistert','Der letzte Splitter gehört dir (+5000)')}saveGame(true)}
/* ---- Neues Spiel+ ---- */
function startNG(){if(MP.role==='guest'){toast('Nur der Gastgeber kann Neues Spiel+ starten.');return}const nx=(S.ng||0)+1;say([['Veyra',`Neues Spiel+ (Stufe ${nx}): Du behältst Stufe, Splitter, Waffen, Andenken, Nautilux und Gefährten. Die Geschichte beginnt von vorn. Gegner haben +${50*nx} % Leben und +${35*nx} % Angriff, Bosse bekommen eine Raserei-Phase. Der Weltenriss bleibt offen.`]],null,[{t:'Beginnen',fn:doNG},{t:'Lieber nicht',fn:()=>{}}])}
function doNG(){const keep=['lvl','xp','shards','potions','blade','blade2','trk','cos','party','fl','end','ending','hall','sq','mem','cas','snd','t','gear','inv','felli','tools','tool','items','fk','up','mag','sk','bstR'],o=DEF();for(const k of keep)o[k]=S[k];o.cave={best:(S.cave&&S.cave.best)||0,f:1,seed:1};o.ng=(S.ng||0)+1;o.fl=Object.assign({},S.fl,{bridge:0});
  for(const k of Object.keys(S))delete S[k];Object.assign(S,o);S.hp=maxHp();S.mp=maxMp();S.ch=1;S.x=0;S.z=13;S.ry=Math.PI;saveGame(true);banner('Neues Spiel+','Stufe '+S.ng+' – das Spiel startet neu');setTimeout(()=>location.reload(),2200)}
function partyBrief(){if(!S.party.length)return '';let h='<h3>Gefährten <small style="color:var(--dim)">(Details unter 🧑‍🤝‍🧑 Gruppe)</small></h3>';for(const id of S.party){const d=PARTY[id];if(!d)continue;h+=`<div class="row"><span>${d.em} ${d.n} · Stufe ${cLv(id)}</span><span>${d.heal?'heilt dich':d.melee?'Nahkampf':'Fernkampf'}</span></div>`}return h}

/* ================= Welt bauen ================= */
/* Eigener Stadtplan je Welt (vorher überall derselbe, nur gespiegelt): [x,z,Drehung] für Wohnhaus, Tränke, Magie, Schmiede, Taverne, Kirche – abseits von Weg, Platz, Tor und Figuren */
const TLAY={
 2:[[-22,12,0.39],[-8,31,0.39],[-23,-4,1.1],[-14,-17,0.69],[8,27,-0.39],[24,18,-0.39]],   // Halbmond im Westen und Süden
 3:[[14,-15,-0.75],[27,-17,-1.01],[-22,-15,0.97],[-25,2,1.1],[-18,20,0.39],[-12,34,0.39]],   // Kanalviertel zwischen Hafen, Kasino und Wohnung
 4:[[-20,-9,1.1],[-23,8,0.39],[24,-11,-1.1],[26,6,-0.39],[-15,29,0.39],[20,25,-0.39]],   // Karawanenhof, nach Norden offen
 5:[[-15,-19,0.67],[-21,-4,1.1],[-21,11,0.39],[-14,25,0.39],[8,32,-0.39],[23,29,-0.39]],   // Uferzeile im Westen und Süden
 6:[[18,-9,-1.1],[-23,-13,1.06],[21,6,-0.39],[16,21,-0.39],[-27,4,1.1],[-19,28,0.39]],   // Straßendorf mit zwei Zeilen
 7:[[-25,-3,1.1],[-22,12,0.39],[20,20,-0.39],[18,-15,-0.88],[-9,25,0.39],[13,33,-0.39]],   // Terrassenbogen, Schmiede allein im Norden
 8:[[10,-19,-0.48],[23,-9,-1.1],[27,8,-0.39],[-17,9,0.39],[-21,23,0.39],[10,35,-0.39]],   // schiefe Gassen am Zickzackweg
 9:[[-18,-13,0.95],[-24,4,1.1],[-15,20,0.39],[16,20,-0.39],[23,3,-1.1],[19,-14,-0.94]],   // Sternplatz im Kreis
 10:[[10,-15,-0.59],[25,-13,-1.09],[14,22,-0.39],[27,6,-0.39],[28,24,-0.39],[-10,34,0.39]],   // Kristallgasse im Osten
};
/* Kapitelwelten als KH-Areale: plazas [z, Versatz zum Weg, r], tiers [z, Versatz, r, Höhe, Fuß-z, Fuß-Versatz], links [i, j] = Brücke zwischen Plateaus gleicher Höhe */
const CAR={
  2:{path:[44,-160,14],plazas:[[-30,28,13],[-58,-30,15],[-88,30,14],[-118,-27,12],[-140,26,11]],tiers:[[-66,-46,6,4.5,-56,-33],[-84,-26,5,4.5,-96,-14],[-98,46,5,4.5,-86,33]],links:[[0,1]],
    wall:['broad','broad','pine'],wallMax:7,wz:[['ancient_tree_1',9],['garden_tree_green',7.5]],rock:['rock_big_B_gray_1','rock_big_2'],step:0x9a9080},
  3:{path:[44,-160,14],plazas:[[-28,30,12],[-50,-30,13],[-80,30,14],[-110,-28,13],[-140,26,11]],tiers:[[-80,44,5,4.5,-80,28],[-124,-30,5,4.5,-124,-14]],quay:.25,
    city:{walls:[0x8a8aa0,0x9a8a90,0x7a8098,0xa09888,0x8a909a],roofs:[0x7a8ab4,0x5aa08c,0x8a6a90],slate:1},wall:['broad','dead'],rock:['rock_big_B_gray_1','rock_big_2'],step:0x8a8a9a},
    4:{path:[44,-160,14],plazas:[[-28,34,13],[-50,-38,12],[-90,38,14],[-112,-30,11],[-142,30,11]],tiers:[[-40,52,5,5,-26,30],[-70,50,5,5,-92,44],[-136,-24,5,5,-120,-14]],
      quay:0,wall:['rockbig','rock','rockbig','palm'],wallMax:9,wz:[['cactus1',3.4],['cactus2',3.8],['palm2',7.5],['rock_big_1',3.2]],rock:['rock_big_1','rock_big_2'],step:0xc8a070},
    5:{path:[44,-160,14],plazas:[[-14,48,12],[-50,-40,13],[-78,40,12],[-104,-38,13],[-132,34,11]],tiers:[[-36,-58,5,5,-46,-40],[-64,58,5,5.5,-76,44],[-120,-56,5,5,-108,-40]],
      city:{walls:[0x7aa8a0,0x88b0b8,0x6a9a98,0xa0c0b8,0x8ab8a8],roofs:[0x2a7a8a,0x3a9a8a,0x1a5a7a,0xd8c890],flat:1},quay:-1.2,wall:['coral','kelp'],rock:['rock_big_B_gray_1','rock_big_2'],step:0x7a9a98},
    6:{path:[44,-160,12],flatWild:1,plazas:[[-26,-40,12],[-52,40,13],[-58,-40,12],[-92,40,13],[-124,-36,12],[-138,34,10]],tiers:[[-30,56,5,5,-46,40],[-40,-50,5,5,-56,-40],[-108,56,5,5.5,-96,42],[-140,-50,5,5,-128,-38]],
      wall:['pine','pine','rockbig','dead'],wz:[['rock_big_B_gray_1',3.6],['rock_big_3',4]],rock:['rock_big_B_gray_1','rock_big_3'],step:0xc8d8e8},
    7:{path:[44,-160,12],plazas:[[-28,26.5,12],[-44,-37.5,12],[-93,39.1,11],[-140,-32.2,11],[-138,33.2,11]],tiers:[[-40,49.1,5,5,-32,31.1],[-30,-63.2,5,5,-36,-46],[-100,23.4,5,5,-86,39.7],[-150,-46.1,5,5,-140,-36.2]],
      wall:['rockbig','dead','rock','rockbig'],wz:[['rock_big_B_gray_1',3.8],['rock_big_3',4.2]],rock:['rock_big_B_gray_1','rock_big_3'],step:0x4a3a34},
    8:{path:[44,-160,12],flatWild:1,plazas:[[-30,37.6,12],[-56,-41.9,12],[-84,41.3,12],[-112,-38.2,12],[-134,34,11],[-14,-38.3,11]],tiers:[[-18,70.9,5,5,-24,51.3],[-70,-41.8,5,5,-62,-38.2],[-100,54.8,5,5,-92,49.3],[-130,-52.3,5,5,-122,-41.7]],
      city:{walls:[0x4a4258,0x3e3a50,0x544a62,0x463e4e,0x5a5068],roofs:[0x2a1e3a,0x3a1e4a,0x1e1a2e]},rock:['rock_big_B_gray_1','rock_big_2'],step:0x5a5070},
    9:{path:[44,-160,10],flatWild:1,void:9,quay:0,plazas:[[-22,39.1,12],[-34,-30.4,12],[-70,35.8,12],[-58,-32.2,12],[-108,34.3,12],[-134,-30.7,11]],tiers:[[-36,68.4,5,5,-30,48],[-84,54.3,5,5,-78,37.2],[-46,-52.9,5,5,-50,-36.7],[-140,-53.6,5,5,-136,-38.4]],links:[[0,1]],
      wall:['broad'],rock:['rock_medium_3','rock_big_2'],step:0xd8dcf0},
    10:{path:[44,-160,12],flatWild:1,quay:0,plazas:[[-12,-27.2,12],[-30,26.3,12],[-56,-36.9,12],[-74,31.8,13],[-118,37.3,12],[-136,-28.5,11]],tiers:[[-40,-55.8,5,5,-48,-44],[-22,-54.7,5,5,-20,-37.5],[-90,58.5,5,5,-82,39.6],[-132,58.3,5,5,-124,43.6]],links:[[0,1]],
      wall:['crystal','spire','crystal','rockbig'],wallMax:10,rock:['rock_medium_3','rock_big_B_gray_1'],step:0xd8c8f0}
};
/* Echte Baumarten und Felsen je Kapitelwelt (models/ph) */
const NATW={2:{broad:['laub4','laub2','laub1','laub5']},3:{broad:['laub5','laub2'],dead:['kahl1','kahl2']},7:{dead:['kahl1','kahl2','totbaum3']},8:{dead:['kahl2','kahl1']},9:{broad:['laub4','laub5']},10:{broad:['laub4','laub2']}};
const NATR={2:['moosfels1','moosfels2','moosfels3','moosfels4'],4:['wuestenfels1','wuestenfels2','fels4'],5:['fels1','fels4','fels2'],6:['mondfels1','moosfels4','mondfels2'],7:['mondfels1','mondfels2','fels3'],9:['mondfels1','mondfels2'],10:['mondfels1','mondfels2'],11:['mondfels1','mondfels2']};
function buildWorld(n){HST=HSTY[n]||HSTY[1];const KB=KT=kitOf(n),PLZ=[];
  const C=CHP[n],R=mul32(7000+n*131),rr=(a,b)=>a+R()*(b-a),rp=a=>a[R()*a.length|0],ph=n*1.7,amp=C.amp||1,P=C.pal,cs=()=>chCs(n);
  const mir=n%2===0?1:-1;
  // Eigener Weg je Welt: Kehren in der Schlucht, Zickzack durch Gassen, weiter Damm, Karawanenweg …
  const tri=v=>Math.abs((((v%2)+2)%2)-1)*2-1;
  const pbase=z=>{switch(n){case 4:return Math.sin(z*.035+ph)*20;case 5:return Math.sin(z*.025+ph)*26;case 6:return Math.sin(z*.07+ph)*16;case 8:return tri(z/34+ph)*22;case 9:return Math.sin(z*.03+ph)*10+Math.sin(z*.09)*4;
    default:return Math.sin(z*.045+ph)*12+Math.sin(z*.013+ph*.6)*8}};
  const pathx=z=>pbase(z)*sm(-150,-110,z)*([5,6,8].includes(n)?sm(-134,-96,z):1)*(1-sm(0,30,z));   // vor dem Ring zur Arena zurück zur Mitte
  const np=(x,z,d)=>z<44&&z>-160&&Math.abs(x-pathx(z))<d;
  // Eigene Landschaft je Welt (vorher überall dieselben Hügel, nur andere Farben); Stadt, Pfad und Arena bleiben eben
  const CRT=[[-70,-60],[60,-100],[-55,-130],[75,-30]];
  const MESA=[[-48,-80],[52,-112],[-40,-130],[60,-66]];
  // Eigene Karte je Welt im Norden: Kanäle, Inselkette, Schlucht, Lavaflüsse, Häuserblöcke, Abgründe, Tafelberge
  const wildMap=(c,x,z)=>{let iw=sm(-146,-140,z)*(1-sm(-52,-46,z));if(iw<=0)return c;if(AM&&CA.flatWild)iw*=sm(.5,6,AM.E(x,z));   // Areal: Weltform nur in den Wänden, Plätze bleiben eben
    const pd=Math.abs(x-pathx(z)),off=pd<3.4?0:1;switch(n){
    case 3:for(const zc of [-64,-94,-126])c-=5*Math.exp(-((z-zc)**2)/22)*off*iw;return c;   // Kanäle mit Brücken
    case 4:for(const [mx,mz] of MESA){const d=Math.hypot(x-mx*mir,z-mz);c+=13*(1-sm(7,11,d))*iw}return c;   // Tafelberge
    case 5:return c-1.4*iw+(1-sm(2,5,pd))*2.6*iw;   // Inselkette mit Damm
    case 6:return c+sm(9,15,pd)*13*iw;   // Gletscherschlucht
    case 7:for(const zc of [-72,-114])c-=8*Math.exp(-((z-zc)**2)/30)*off*iw;return c;   // Lavaflüsse mit Steinbrücken
    case 8:{const bx=Math.floor((x+400)/15),bz=Math.floor((z+400)/15),hh=((bx*73856093)^(bz*19349663))>>>0;return c+((hh%5<3&&pd>8)?11*iw*sm(8,11,pd):0)}   // Häuserblöcke
    case 9:{const isl=Math.sin(x*.06+ph)*Math.sin(z*.06+1);return c-(pd>6&&isl<.15?14*sm(.15,-.15,isl)*sm(6,9,pd)*iw:0)}   // Abgründe zwischen Schwebeinseln
    default:return c}};
  const PADS=[[pathx(-118)+7*mir,-118,4],[pathx(-80)+11,-80,3],[pathx(-116)-12,-116,3],[pathx(-140)+9,-140,3]];
  const tl=TLAY[n],BPADS=(tl?tl.map((q,i)=>[q[0],q[1],i===5?10:i===4?7:6]):[[17*mir,30,10],[-16*mir,28,7]]).concat(n===3?[[-30*mir,0,11],[-30*mir,28,6]]:[]);
  const pads=(q,x,z)=>{for(const [px,pz,r] of PADS){const d=Math.hypot(x-px,z-pz),k=1-sm(r,r+6,d);if(k>0)q+=(Math.max(0,Math.min(2,q))-q)*k}return q};
  const tStyle=(q,x,z)=>wildMap(tStyle0(q,x,z),x,z);
  const tStyle0=(q,x,z)=>{switch(n){
    case 3:return Math.round(q/1.8)*1.8*.9;   // Valdoria: Terrassen der Stadt am Kanal
    case 4:return (Math.abs(Math.sin(x*.032+z*.016+ph))*7-3)*amp+Math.sin(z*.05+x*.02)*.8;   // Solmera: Dünen
    case 5:return q*1.1-1.4;   // Aqualis: Inseln im Wasser
    case 6:return Math.sign(q)*Math.pow(Math.abs(q),1.25)*.85;   // Frosthain: schroffe Gletscher
    case 7:{let c=q*.9;for(const [cx,cz] of CRT){const d=(x-cx*mir)**2+(z-cz)**2;c+=6*Math.exp(-d/260)-9*Math.exp(-d/90)}return c}   // Ignara: Krater mit Lava
    case 8:return q*.7+Math.sin(x*.2)*Math.sin(z*.2)*1.2;   // Noctaris: zerbrochener Boden
    case 9:return q*.55+1;   // Astralis: Hochplateau über den Wolken
    case 10:return q*.9+Math.max(0,Math.sin(x*.07+ph)*Math.sin(z*.07))*3;   // Elyndra: Kristallgrate
    default:return q}};
  const LAKE=NZ().lakeFor(n,pathx,n===3?-1.6:-1);   // See für Schiff und U-Boot
  /* KH-Areal je Kapitelwelt (CAR): Weg, Plätze und Dorf offen, dazwischen Wände nach Weltkonzept; Plateaus mit Treppen, Brücken */
  const CA=CAR[n];let AM=null,AH=null,CW=null;
  if(CA){const P2=(z,o)=>[pathx(z)+o*mir,z],T2=(CA.tiers||[]).map(([z,o,r,hh,fz,fo])=>[...P2(z,o),r,hh,...P2(fz,fo)]);
    const BR=(CA.links||[]).map(([i,j])=>{const a=T2[i],b=T2[j],L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;return[a[0]+ux*(a[2]-.5),a[1]+uz*(a[2]-.5),b[0]-ux*(b[2]-.5),b[1]-uz*(b[2]-.5),a[3]+.05]});
    CW={n,zones:[['dorf','','',0,0,40],['arena','','',0,-182,31],...CA.plazas.map(([z,o,r],i)=>['p'+i,'','',...P2(z,o),r])],pads:BPADS.concat(PADS).map(q=>[q[0],q[1],q[2]+2]),pools:LAKE?[[LAKE.x,LAKE.z,LAKE.r*1.3]]:[],chests:[],pots:[],lore:[],portals:[],npcs:[],ms:[],
      areal:Object.assign({},CA,{tiers:T2,bridges:BR,lanes:[[0,40,0,66,4]].concat(CA.plazas.map(([z,o])=>[...P2(z,o),pathx(z),z,4.5]))})};
    AM=arealMask(CW,[],pathx,0,-81,150);AH=arealHeight(CW,AM)}
  const h=(x,z)=>{
    let q=(Math.sin(x*.045+1.3+ph)*Math.cos(z*.04+ph*.5)*3.2+Math.sin(x*.12+z*.09)*.9+Math.sin(z*.02+x*.015)*4)*amp;
    q=tStyle(q,x,z);
    const dv=Math.hypot(x,z),da=Math.hypot(x,z+182),flat=Math.max(1-sm(26,46,dv),1-sm(26,36,da),bflat(x,z,BPADS)),pf=(1-sm(2,7,Math.abs(x-pathx(z))))*(z<80&&z>-160?1:0);
    q=q*(1-flat*.93)*(1-pf*.72);let ring=sm(30,38,da)*(1-sm(64,92,da))*17;if(z>-182)ring*=sm(8,15,Math.abs(x));if(AM)ring*=sm(.5,6,AM.E(x,z));q+=ring;q=pads(q,x,z);if(AH)q=AH(x,z,q);   // Truhen und Altar immer erreichbar (auch am Ringwall vor der Arena)
    /* Rand: Küste fällt ins Meer ab; nach Süden führt ein Damm als Wegpfad hinaus zur Weltkarte */
    const dam=Math.abs(x)<3.6&&z>38,exs=dam?0:Math.max(0,z-58),ex=Math.max(0,Math.abs(x)-110)+exs+Math.max(0,-214-z);
    if(dam&&z>55){const k=sm(55,61,z),w=1-sm(2.6,3.6,Math.abs(x));q=q*(1-k)+(.35*w-2.2*(1-w))*k}
    return NZ().carve(LAKE,q-ex*ex*.06-ex*.35,x,z)};
  if(n===11){const s0=cs();if(s0.st<7){s0.st=7;s0.bd=1;s0.k=5}}
  const sealed=()=>cs().st<5;
  const WATER={3:-1.6,7:-4.6,9:-6}[n],SEA=WATER??-1.2,SAND=new T.Color(n===7?0x3a2a24:n===9?0xd8dcf0:n===6?0xe8eef4:n===8||n===11?0x5a5070:0xe0cc98);   // Aqualis liegt unter dem Meer: dort läuft man auf dem Meeresgrund
  /* Nur echte Hindernisse sperren: hohe Hänge nur wenn steil (flache Hochebenen bleiben begehbar), tiefe Senken nur wo Wasser/Lava/Abgrund sichtbar ist – keine unsichtbaren Wände */
  const blk=(x,z)=>{const hh=h(x,z);return (hh>8.5&&tooSteep(WLD&&WLD.hm?WLD.hm:h,x,z))||(hh<-4.2&&(WATER!==undefined||hh<-9))||(LAKE&&hh<LAKE.wl-.4&&Math.hypot(x-LAKE.x,z-LAKE.z)<LAKE.r*1.3)||(WATER!==undefined&&hh<WATER+.25&&!(nSub()&&n!==7))||x<-128||x>128||z>78||z<-232||(z<-148&&sealed())||((Math.abs(x)>113||z>61&&Math.abs(x)>2.4||z<-217)&&hh<SEA+.2)||(AM&&(AM.E(x,z)>1.2||arealCutDepth(CW,x,z)))};
  const zone=(x,z)=>z<-146?'cave':(z<-44?'forest':'village');
  const ims=[],edKeys=[],obs={};
  WLD={n,C,h,blocked:blk,zone,ims,edKeys,terr:null,zn:{village:[C.hubN,C.sub],forest:[C.wildN,'Gegner lauern hier'],cave:[C.depthN,C.X[4]],ruin:['Werkzeug-Ruine','Ein Rätsel aus alter Zeit']},path:pathx,mbg:null,spawn:[0,9]};WLD.cw=CW;
  /* Zu Fuß vom Dorf aus erreichbar? (Flutfüllung, einmal je Welt) – Auftrags- und Etappen-Punkte landen nie auf abgeschnittenen Inseln */
  let RCH=null;WLD.reach=(x,z)=>{if(!RCH){RCH=new Set([6]);const q=[[0,6]];while(q.length){const [i,j]=q.pop();for(const [a,c] of [[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){const k=a*4096+c;if(a<-86||a>86||c>50||c<-98||RCH.has(k)||blk(a*1.5,c*1.5))continue;RCH.add(k);q.push([a,c])}}}
    const i=Math.round(x/1.5),j=Math.round(z/1.5);return RCH.has(i*4096+j)&&RCH.has((i+1)*4096+j)&&RCH.has((i-1)*4096+j)&&RCH.has(i*4096+j+1)&&RCH.has(i*4096+j-1)};
  const a0=atmOf(C);setAtmos(a0);
  /* Gelände */
  const g=new T.PlaneGeometry(TW,TD,135,160);g.rotateX(-Math.PI/2);g.translate(TCX,0,TCZ);
  {const p=g.attributes.position,col=new Float32Array(p.count*3),c=new T.Color(),c1=new T.Color(P.g1),c2=new T.Color(P.g2),cp=new T.Color(P.path),ca=new T.Color(P.arena),cr=new T.Color(P.rock);
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),hh=h(x,z);p.setY(i,hh);const dv=Math.hypot(x,z),da=Math.hypot(x,z+182);
      c.copy(c2).lerp(c1,1-sm(10,50,dv));const nz=Math.sin(x*.7)*Math.cos(z*.63)*.5+.5,dt=Math.sin(x*.29+z*.23)*Math.cos(z*.34-x*.13);c.offsetHSL(0,0,(nz-.5)*.055+dt*.016);
      const pd=Math.abs(x-pathx(z));if(z<80&&z>-158){c.lerp(cp,(1-sm(1.6,4.2,pd))*.9)}if((Math.abs(x)>104||z>52||z<-206)&&hh<1.4)c.lerp(SAND,sm(1.4,-.2,hh)*.85);
      c.lerp(ca,(1-sm(26,36,da))*.9);if(hh>5)c.lerp(cr,sm(5,12,hh));col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}
    g.setAttribute('color',new T.BufferAttribute(col,3));g.computeVertexNormals()}
  const terr=new T.Mesh(g,TX.tri(WGTEX[n]||'grass',0xffffff,{vc:1,s:.22,gain:2.1,n:.8,r:n===10?.5:.95}));terr.receiveShadow=true;scene.add(terr);WLD.terr=terr;seaRing(n,SEA);
  {const NX=135,NZ=160,gx=TW/NX,gz=TD/NZ,x0=TCX-TW/2,z0=TCZ-TD/2,HG=new Float32Array((NX+1)*(NZ+1));for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++)HG[j*(NX+1)+i]=h(x0+i*gx,z0+j*gz);
    WLD.hm=(x,z)=>{const fx=(x-x0)/gx,fz=(z-z0)/gz;if(fx<0||fz<0||fx>=NX||fz>=NZ)return h(x,z);const i=fx|0,j=fz|0,u=fx-i,v=fz-j,a=HG[j*(NX+1)+i],b=HG[j*(NX+1)+i+1],c=HG[(j+1)*(NX+1)+i],d=HG[(j+1)*(NX+1)+i+1];
      return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)}}
  /* Instanzen */
  const mkI=(geo,mat,cap,cast)=>{const im=inst(geo,mat,cap,cast);im.userData.cap=cap;ims.push(im);return im};
  const put2=(im,...a)=>{if(im.userData.n<im.userData.cap)put(im,...a)};
  const emi=C.emis,iTr=mkI(TRUNK,TX.tri('bark',0xffffff,{s:.9,gain:2}),900,true),iCa=mkI(CAN,new T.MeshStandardMaterial({vertexColors:true,color:0xffffff,roughness:.7,emissive:emi,emissiveIntensity:.6}),1300,true),
    iPi=mkI(PINE,new T.MeshStandardMaterial({vertexColors:true,color:0xffffff,roughness:.75,emissive:emi,emissiveIntensity:.5}),1300,true),iGr=mkI(PG.grass,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,color:0xffffff,roughness:1}),3600,false),
    iRo=mkI(PG.rock,TX.tri('rock',0xffffff,{s:.6,gain:2}),260,true),iSh=mkI(PG.cap,new T.MeshBasicMaterial({color:0xffffff}),300,false),
    iSt=mkI(PG.stem,new T.MeshStandardMaterial({color:0xcfd8ee,roughness:.9}),300,false),iCr=mkI(PG.crystal,new T.MeshStandardMaterial({color:0xffffff,emissive:C.glowc[0],emissiveIntensity:1.5,roughness:.25}),420,false),
    iFl=mkI(PG.flower,new T.MeshBasicMaterial({color:0xffffff}),700,false),iPa=mkI(PG.pave,n>8?TX.tri('marble',0xd0d8ff,{s:.5,gain:1.7,r:.5}):TX.tri('cobble',0xffffff,{s:.5,gain:1.8,r:1}),220,false);
  const free=(x,z,d)=>!(AM&&AM.E(x,z)>-6)&&!(LAKE&&Math.hypot(x-LAKE.x,z-LAKE.z)<LAKE.r*1.35+6)&&Math.hypot(x,z)>=(z>-10?30:36)&&bflat(x,z,BPADS)<.5&&Math.hypot(x,z+182)>=d&&!np(x,z,6.5)&&h(x,z)<6.5&&Math.abs(x)<122&&z>-228&&z<66;
  let TNC=0;const tc=(...a)=>{if(!TNC)addCol(...a)};
  let nI=0;const NLW=[],PALMS=[],NK=Object.assign({broad:['laub2','laub1','laub4','laub5'],pine:['tanne1','tanne2'],dead:['kahl1','kahl2','totbaum3'],cactus:['kaktus1','kaktus2','kaktus1','koecher1']},NATW[n]||{}),NMIX={2:.25,3:.15,4:0,6:.6,7:.5,8:.75,9:.85,10:.8,11:.8}[n]??.4;
  const tree=(k,x,z)=>{nI++;const y=h(x,z),s=rr(.9,1.7),lc=()=>rp(C.leaf);
    switch(k){
      case'broad':NOP(R()*6,lc(),R()*6,lc(),R()*6,lc());NLW.push({k:NK.broad[nI%NK.broad.length],x,y:y-.1,z,ry:nI*2.4,h:s*5.8,w:s*6,tint:C.leaf[nI%C.leaf.length]});tc(x,z,.75*s,y+s*2.6);if(!TNC){clbDome(x+s*.9,z+s*.4,y+s*2.8,s*1.5,s*1.2);clbDome(x-s*.7,z-s*.6,y+s*3,s*1.4,s*1.1);clbDome(x,z,y+s*3.6,s*2.4,s*1.9)}break;
      case'pine':for(let i=0;i<3;i++)NOP(R()*6,i===2?0xffffff:lc());PALMS.push({k:'tanne',x,y:y-.1,z,ry:nI*2.4,h:s*6.3});tc(x,z,.7*s,y+s*2.4);if(!TNC){clbDisc(x,z,y+s*2.9,s*.95);clbDisc(x,z,y+s*4.2,s*.6);clbDisc(x,z,y+s*5.5,s*.3)}break;
      case'dead':for(let i=0;i<3;i++)NOP(R());NLW.push({k:NK.dead[nI%NK.dead.length],x,y:y-.1,z,ry:nI*2.4,h:s*4.6,w:s*4.4,mix:0,...(n===7?{tint:0x6a4a44,tintAll:1}:{})});tc(x,z,.55*s);break;
      case'cactus':{NOP(lc());NLW.push({k:NK.cactus[nI%NK.cactus.length],x,y:y-.08,z,ry:nI*2.4,h:s*3.4,w:s*3.4,mix:0});tc(x,z,.6*s);break}
      case'palm':{for(let i=0;i<4;i++)NOP(lc());NLW.push({k:'palme1',x,y:y-.05,z,ry:nI*2.4,h:s*5.2,w:s*3.8,mix:0});tc(x,z,.5*s,y+s*3.6);if(!TNC)clbDisc(x,z,y+s*4.2,s*1.9);break}
      case'crystal':{const col=rp(C.glowc);for(let i=0;i<3;i++){const sz=s*rr(.9,1.8);put2(iCr,x+rr(-.8,.8),y+sz*.9,z+rr(-.8,.8),sz*.45,sz*1.8,sz*.45,R()*6,col,(R()-.5)*.4,(R()-.5)*.4)}tc(x,z,.9*s);break}
      case'coral':{const col=lc();for(let i=0;i<4;i++){const sz=s*rr(.8,1.6);put2(iPi,x+rr(-.7,.7),y+sz*1.2,z+rr(-.7,.7),.35*sz,sz*2.4,.35*sz,R()*6,col,(R()-.5)*.3,(R()-.5)*.3)}tc(x,z,.7*s);break}
      case'mush':{const col=lc();if(KB&&n===2){PLZ.push([x,y-.05,z,s*1.55,nI*2.4])}else{put2(iSt,x,y+s*1.2,z,s*2,s*2.4,s*2,0,0xcfd8ee);put2(iSh,x,y+s*2.4,z,s*3,s*2.2,s*3,0,col)}tc(x,z,.6*s,y+s*2.4);if(!TNC)clbDome(x,z,y+s*2.4,s*3,s*2.2);break}
      case'spire':{put2(iPi,x,y+s*2.5,z,s*1.4,s*5.5,s*1.4,R()*6,rp(C.leaf));tc(x,z,.8*s);break}
    }};
  let cnt=0,tries=0;const tn=C.tn||({3:150,4:110,5:120,6:260,7:80,8:110,9:70,10:170}[n]||400),kinds=C.trees.filter(k=>k!=='tower');
  while(cnt<tn&&tries++<9000){const x=rr(-122,122),z=rr(-228,66);if(!free(x,z,38))continue;if(z>-40&&R()>.35)continue;tree(rp(kinds),x,z);cnt++}
  for(let i=0;i<3200;i++){const x=rr(-125,125),z=rr(-230,70),da=Math.hypot(x,z+182),hh=h(x,z);if(hh>7||np(x,z,2.2)||bflat(x,z,BPADS)>=.5||(da<30&&R()>.15))continue;const s=rr(.7,1.6);
    put2(iGr,x,hh+.02*s,z,s*.6,s*.5*(.7+R()*.7),s*.6,R()*6,rp(C.grass),(R()-.5)*.3,(R()-.5)*.3)}
  for(let i=0;i<600;i++){const x=rr(-120,120),z=rr(-60,66),hh=h(x,z);if(Math.hypot(x,z)<8||np(x,z,2)||bflat(x,z,BPADS)>=.5||hh>5)continue;put2(iFl,x,hh+.22,z,.13,.13,.13,0,rp(C.flow))}
  const NROCK=NATR[n]||['fels2','fels3','fels4','fels1'],NRT=new T.Color(P.rock).lerp(new T.Color(0xffffff),.7).getHex();
  let r=0;tries=0;while(r<200&&tries++<4000){const x=rr(-120,120),z=rr(-226,60),hh=h(x,z);if(Math.hypot(x,z)<30||bflat(x,z,BPADS)>=.5||np(x,z,3.5)||(Math.hypot(x,z+182)<31&&Math.hypot(x,z+182)>14))continue;
    const s=rr(.5,2.4);const rx=s*rr(.8,1.4),rz=s*rr(.8,1.4),rry=R()*6;NOP(R(),R());NLW.push({k:NROCK[r%NROCK.length],x,y:hh-.12*s,z,ry:rry,box:[(rx+rz)*1.05,s*1.2],tint:NRT,tintAll:1,mix:0});if(s>.8){addCol(x,z,s*.85,hh+s*.75);clbDome(x,z,hh+s*.3,Math.min(rx,rz),s*.7)}r++}
  for(let k=0;k<26;k++){const ang=k/26*Math.PI*2,rad=rr(25,30),x=Math.cos(ang)*rad,z=-182+Math.sin(ang)*rad;if(z>-172&&Math.abs(x)<10)continue;const s=rr(1.4,3.2),hh=h(x,z);
    put2(iCr,x,hh+s*.9,z,s*.45,s*1.5,s*.45,R()*6,rp(C.glowc),(R()-.5)*.4,(R()-.5)*.4);addCol(x,z,s*.45)}
  for(let i=0;i<170;i++){const z=-145+i*1.04,sd=i%2?-1:1,x=pathx(z)+sd*(3.1+R()*.8),hh=h(x,z);if(hh>7)continue;const sc=.3+R()*.38;put2(iPa,x,hh+.055,z,sc,.07,sc*(.65+R()*.7),R()*6.28,i%5===0?0xb9acc0:P.path)}
  /* Gebäude-Skyline (Valdoria) */
  if(C.trees.includes('tower')){const twr=new T.Group();let t=0;tries=0;while(t<46&&tries++<2000){const x=rr(-120,120),z=rr(-220,60);if(!(AM?!CA.void&&AM.E(x,z)>12&&Math.abs(x)<118&&z>-226&&z<64&&h(x,z)<8:free(x,z,42))||Math.hypot(x,z)<42)continue;const w=rr(5,10),d=rr(5,10),hb=rr(8,24),bg=new T.Group();bg.position.set(x,h(x,z),z);bg.rotation.y=R()*3;
    skyTower(bg,t%5,w,d,hb,C);twr.add(bg);addCol(x,z,Math.hypot(w,d)/2);t++}scene.add(mergeStatic(twr))}
  if(AM){const ag=new T.Group();scene.add(ag);const wl=[],bA={house:(...a)=>house(...a),box(x,y,z,w,hh,d,col,o){ag.add(mk(G.box,o&&o.tex?TX.tri(o.tex,col,Object.assign({s:.5,gain:1.7},o.to)):KB&&KWT[n]&&Math.max(w,hh,d)>2.5?TX.tri(KWT[n][0],col,KWT[n][1]):M(col),x,y+hh/2,z,w,hh,d))},cyl(x,y,z,r,hh,col){ag.add(mk(G.cyl0,M(col),x,y+hh/2,z,r,hh,r))},sph(x,y,z,sx,sy,sz,col,op){ag.add(mk(G.sph0,M(col,(op&&op.mat)||{}),x,y,z,sx,sy,sz,false))},glow(c,sz,x,y,z,a){ag.add(glow(c,sz,x,y,z,a))},addCol};
    arealDress({C:{KK,TX,T,PLAT,addCol,colFree,inHouse:(x,z,r)=>inHouseR(x,z,r),climb:o=>clbAdd(o),NAT,natTint:C.leaf,natOpt:{mix:NMIX,glow:emi?.2:0,gain:n===6?1.9:1.35}},w:CW,b:bA,g:ag,h,M:AM,R2:R,blk,busy:[],roadD:(x,z)=>Math.abs(x-pathx(z)),wallList:wl,TOUCH,mk,G,MAT:M});
    mergeStatic(ag);   /* Stadtviertel: über 1000 Einzelteile je Material zusammenfassen */
    TNC=1;for(const [x,z,k] of wl)tree(k,x,z);TNC=0}
  for(const im of ims){im.count=im.userData.n;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true}
  NAT.place(scene,NLW,{mix:NMIX,glow:emi?.2:0,gain:n===6?1.9:1.35});if(PALMS.length)KK.place(scene,PALMS,'sf');
  if(PLZ.length)KB.viele(scene,'pilz',PLZ);
  ims.splice(0,ims.length,...chunkInst(ims));
  /* Marktplatz: Mittelpunkt, Häuser, Laternen */
  {const gc=new T.Group();gc.position.set(0,h(0,0),0);const gl0=C.glowc[0];
    gc.add(mk(G.cyl,M(0x8d93b0,{r:.6}),0,.3,0,3.2,.6,3.2));gc.add(mk(G.cyl,M(gl0,{e:gl0,ei:.9,r:.2,t:.8}),0,.6,0,2.8,.06,2.8,false));gc.add(mk(G.cyl,M(0x9aa0be),0,1.1,0,.45,1.2,.45));
    const cr=mk(G.oct,M(gl0,{e:gl0,ei:1.8,r:.2}),0,2.5,0,.42,.8,.42);gc.add(cr);gc.add(glow(gl0,7,0,2.5,0,.8));const L=new T.PointLight(gl0,1.2,26,1.5);L.position.set(0,3,0);gc.add(L);if(KB){cr.visible=true;KB.fit(gc,'brunnen',{hide:gc.children.filter(m=>m.isMesh)});gc.children[4].scale.multiplyScalar(.5);gc.children[4].material.opacity=.35;KB.platz(scene,0,0,2.9,10.5,KPL[n]&&TX.tri(...KPL[n]))}scene.add(gc);addCol(0,0,2.8);
    animObjs.push({fn(t){cr.rotation.y=t*.8;cr.position.y=2.5+Math.sin(t*1.6)*.12}})}
  const hb=C.hub,hh2=[[-13,9,7,6,3.6,.35,{chest:{id:n+'h1',reward:{shards:15+n*5}}}],[15,10,8,6,3.8,-.3,{kind:'potions',grow:1}],[-17,-10,7,6,3.6,.5,{kind:'magic',grow:1,chest:{id:n+'h2',reward:{potions:1,shards:10+n*4}}}],[18,-10,8,7,3.8,-.45,{chimney:1,kind:'smith',grow:1}],[-16,28,9,6,3.8,.35,{kind:'tavern',grow:1,chest:{id:n+'h3',reward:{shards:25+n*6}}}]];
  hh2.forEach((q,i)=>{const t=tl?tl[i]:[q[0]*mir,q[1],q[5]*mir];house(t[0],t[1],q[2],q[3],q[4],hb[i%2],hb[2+(i>>1)%2],t[2],q[6])});
  {const t=tl?tl[5]:[17*mir,30,-.4*mir];house(t[0],t[1],8,13,5.2,0xe8e2d8,hb[2],t[2],{kind:'church'})}if(n===3)house(-30*mir,0,14,11,4.4,0x4a2a6a,0x2a1a4a,.5*mir,{kind:'casino'});TOWN.flush(n);
  for(const [x,z] of [[-5,10],[5,10],[-6,-5],[6,-6],[-4,-30],[4,-33],[-6,-70]])lantern(x+pathx(z)*(z<-20?1:0),z);
  portalAt(0,-18,C.rift);if(KB)kitDeko(KB,np);KT=null;
  /* Tore: Waldrand & Siegel */
  {const z=-46,x=pathx(z),gg=new T.Group();gg.position.set(x,h(x,z),z);for(const s of [-1,1]){gg.add(mk(G.cyl0,TX.tri('stone',0xb4b8d0,{s:.5,gain:1.9,n:.9}),s*4,3,0,.9,6,.9));gg.add(mk(G.oct,M(C.glowc[0],{e:C.glowc[0],ei:1.6}),s*4,6.6,0,.5,.8,.5));addCol(x+s*4,z,1)}
    gg.add(mk(G.box,TX.tri('stone',0xb4b8d0,{s:.5,gain:1.9,n:.9}),0,6.2,0,9.4,.8,1.1));gg.add(mk(G.tor,M(0xc8e4ff,{e:C.glowc[0],ei:1.5}),0,7.4,0,1.3,1.3,1.3,false));gg.add(glow(C.glowc[0],9,0,7.4,0,.55));if(KB)KB.fit(gg,'tor',{s:1.7,y:-.3,hide:gg.children.filter(m=>m.isMesh)});scene.add(gg)}
  {const z=-150,gg=new T.Group();gg.position.set(0,h(0,z),z);for(const s of [-1,1]){const p=mk(G.cone0,M(P.rock,{f:1}),s*6.5,5,0,2.6,10,2.6);p.rotation.z=-s*.12;gg.add(p);addCol(s*6.5,z,1.5)}
    if(KB)KB.fit(gg,'siegel',{hide:gg.children.slice()});
    const ring=mk(KB?new T.TorusGeometry(1,.035,8,64):G.tor,M(C.rift,{e:C.rift,ei:KB?1.1:2}),0,5.4,0,KB?4.6:5.2,KB?5:5.6,5.2,false);gg.add(ring);
    const sw=mk(new T.CircleGeometry(1,28),new T.MeshBasicMaterial({color:C.rift,transparent:true,opacity:.45,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}),0,5.4,-.4,4.6,5,1,false);gg.add(sw);gg.add(glow(C.rift,12,0,5.4,-1.5,.4));
    const L=new T.PointLight(C.rift,1.1,30,1.6);L.position.set(0,5,3);gg.add(L);scene.add(gg);
    animObjs.push({fn(t){ring.rotation.z=t*.4;sw.visible=sealed();sw.material.opacity=.4+Math.sin(t*2)*.12}})}
  {const L=new T.PointLight(C.glowc[1],1.8,60,1.3);L.position.set(0,6,-182);scene.add(L)}
  landmark(C.land,C,KB);scene.add(vista(n===6?0xdfe8f4:C.pal.rock,n));
  worldDeco();
  function worldDeco(){   // Kulissen je Welt
    const spots=k=>{const o=[];let t=0;while(o.length<k&&t++<900){const x=rr(-112,112),z=rr(-150,40);if(np(x,z,12)||Math.hypot(x,z)<44||Math.hypot(x,z+182)<44||blk(x,z)||TWR.some(q=>Math.hypot(q.x-x,q.z-z)<9))continue;o.push([x,z])}return o};
    const add=(g,x,z,r)=>{const q=Math.max(1.2,r||1.5);g.position.set(x,Math.min(h(x,z),h(x+q,z),h(x-q,z),h(x,z+q),h(x,z-q))-.15,z);g.rotation.y=rr(0,6.28);mergeStatic(g);if(KB&&!g.userData.wrack)KB.fit(g,'deko',{hide:g.children.slice()});scene.add(g);if(r)addCol(x,z,r)};
    const plane=(col,y,op,em,mt)=>{const m=mk(new T.PlaneGeometry(260,240),mt||new T.MeshStandardMaterial({color:col,emissive:em||0,emissiveIntensity:em?1.4:0,transparent:true,opacity:op,roughness:.15,metalness:.1}),0,y,-60,1,1,1,false);m.rotation.x=-Math.PI/2;m.receiveShadow=true;scene.add(m);
      animObjs.push({fn(t){m.position.y=y+Math.sin(t*.8)*.06;if(em)m.material.emissiveIntensity=1.2+Math.sin(t*1.7)*.3}})};
    const pick=n===2?14:({4:34,5:30,7:34,8:30,9:30}[n]||22);
    for(const [x,z] of spots(pick)){const g=new T.Group();
      switch(n){
        case 2:{const a=mk(G.tor,M(0x5a3a22,{r:.95}),0,0,0,3.5,3.5,2);a.rotation.x=0;g.add(a);g.add(mk(G.sph,M(0xff7ac8,{e:0xff4aa8,ei:1.2}),2.6,.6,0,.6,.35,.6));g.add(mk(G.cyl0,M(0xf0e6d0),2.6,.2,0,.15,.6,.15));g.add(glow(0x7affc8,4,0,3,0,.35));add(g,x,z,1.2);break}
        case 3:{g.add(mk(G.box,M(0x6a6058,{r:.9}),0,1.5,0,5,3,1));g.add(mk(G.box,M(0x4a4038),-1.2,3.2,0,1.4,.6,1.1));g.add(mk(G.cyl0,M(0x3a3a40,{m:.6}),0,6,1,.12,12,.12));g.add(mk(G.sph0,M(0xffe090,{e:0xffc050,ei:2.2}),0,12,1,.4,.4,.4,false));g.add(glow(0xffc060,4,0,12,1,.6));add(g,x,z,2.6);break}
        case 4:{const o=mk(G.cyl0,M(0xd8b878,{r:.9}),0,4,0,.7,8,.7);g.add(o);g.add(mk(G.cone0,M(0xe8c050,{m:.6,r:.3}),0,8.6,0,.7,1.4,.7));g.add(mk(G.box,M(0xc8a060),2,.5,1,1.6,1,1.6));g.add(mk(G.box,M(0xb89050),2.4,1.4,1.2,1,.8,1));add(g,x,z,1.4);break}
        case 5:{for(let i=0;i<4;i++){const c=mk(G.cyl0,M([0xff6aa8,0xff9a6a,0x6affd8,0xb06aff][i],{e:[0xff2a78,0xff6a2a,0x2affb8,0x802aff][i],ei:.6}),Math.cos(i*1.6)*1.2,1.2+i*.3,Math.sin(i*1.6)*1.2,.25,2.4+i*.6,.25);c.rotation.z=(i-1.5)*.3;g.add(c)}g.add(glow(0x6affe0,4,0,2.5,0,.3));add(g,x,z,1);break}
        case 6:{for(let i=0;i<5;i++){const c=mk(G.oct,M(0xd8f0ff,{r:.1,m:.2,e:0x4aa0e0,ei:.7}),Math.cos(i*1.3)*1.1,1.6+i*.4,Math.sin(i*1.3)*1.1,.6,2.6+i*.5,.6);c.rotation.z=(i-2)*.25;g.add(c)}g.add(glow(0xa0e0ff,5,0,3,0,.35));add(g,x,z,1.6);break}
        case 7:{g.add(mk(G.ico,M(0x2a1a18,{r:.95}),0,1.2,0,2.4,1.8,2.2));g.add(mk(G.sph0,M(0xff5a10,{e:0xff4000,ei:2.4}),0,2.6,0,.9,.4,.9,false));g.add(glow(0xff6a20,6,0,3.4,0,.55));add(g,x,z,2);break}
        case 8:{for(let i=0;i<3;i++){const r=mk(G.ico,M(0x3a2a5a,{r:.9,e:0x2a1060,ei:.6}),Math.cos(i*2)*2,4+i*2.2,Math.sin(i*2)*2,1.4-i*.3,1-i*.2,1.4-i*.3,false);g.add(r)}const gr=mk(G.tor,M(0x9a8ab8,{m:.8,r:.3,e:0x6a4aff,ei:.6}),0,2,0,1.6,1.6,.4,false);gr.rotation.x=1.2;g.add(gr);g.add(glow(0x8a6aff,5,0,4,0,.35));add(g,x,z,0);break}
        case 9:{const is=new T.Group();is.add(mk(G.ico,M(0xd8d0f0,{r:.8}),0,9,0,3,1.4,3,false));is.add(mk(G.cone0,M(0xb8b0e0,{r:.8}),0,7,0,2.6,3,2.6,false)).rotation.x=Math.PI;is.add(mk(G.cyl0,M(0xfff0d0,{e:0xffd890,ei:1}),0,11,0,.25,3,.25,false));g.add(is);g.add(glow(0xffe0a0,6,0,11,0,.4));add(g,x,z,0);break}
        case 10:{for(let i=0;i<3;i++){const c=mk(G.oct,M(0xfff0ff,{r:.05,m:.6,e:0xc890ff,ei:.8}),i*1.3-1.3,3+i,0,.5,5+i*1.5,.5);c.rotation.z=(i-1)*.2;g.add(c)}g.add(mk(G.box,M(0xe8f0ff,{m:1,r:.05}),0,1.5,1.4,2.2,3,.08));g.add(glow(0xffc8ff,6,0,4,0,.4));add(g,x,z,1.4);break}
        default:{}
      }}
    if(n===5){   // Stadt unter dem Meer: Wasseroberfläche weit oben, Lichtsäulen, Blasen, Schiffswracks
      const sf=mk(new T.PlaneGeometry(320,320),new T.MeshBasicMaterial({color:0x6ad8ff,transparent:true,opacity:.28,side:T.DoubleSide,depthWrite:false,fog:false}),0,26,-60,1,1,1,false);sf.rotation.x=-Math.PI/2;scene.add(sf);
      animObjs.push({fn(t){sf.material.opacity=.24+Math.sin(t*.7)*.05}});
      for(let i=0;i<10;i++){const x=rr(-90,90),z=rr(-170,40),ray=mk(G.cone0,new T.MeshBasicMaterial({color:0xbff4ff,transparent:true,opacity:.06,blending:T.AdditiveBlending,depthWrite:false,fog:false}),x,13,z,rr(3,6),26,rr(3,6),false);scene.add(ray);animObjs.push({fn(t){ray.material.opacity=.045+Math.sin(t*.5+i)*.025}})}
      let bt=0;animObjs.push({fn(t,dt){bt-=dt;if(bt>0||mode!=='play')return;bt=.18;emit(pl.x+(Math.random()-.5)*14,hgt(pl.x,pl.z)+.2,pl.z+(Math.random()-.5)*14,0xc8f4ff,1,.4,3,.22,-1.2,1)}});
      for(const [x,z] of spots(4)){const g=new T.Group();g.userData.wrack=1;const wd=M(0x5a4030,{r:.9});g.add(mk(G.box,wd,0,1,0,2.6,1.6,7.5));g.add(mk(G.box,wd,0,2,2.8,2,1,1.6));const ms=mk(G.cyl0,wd,0,4,-.5,.18,6,.18);ms.rotation.z=.5;g.add(ms);g.rotation.z=.25;add(g,x,z,3)}}
    if(n===3)plane(0x3a7ab0,-1.6,.75);   // Kanäle
    if(n===7)plane(0xff4a10,-4.6,.95,0xff3000,lavaMat());   // Lava in den Kratern
    if(n===9)plane(0xffffff,-6,.55);   // Wolkendecke unter dem Plateau
  }
  /* Rätselaltar */
  const cut=cutOf(n),pzKey=PZK[n],pzd=PZD[pzKey]||{name:''},ALX=pathx(-118)+7*mir,ALZ=-118;
  if(n<11){const y=h(ALX,ALZ),gb=new T.Group();gb.position.set(ALX,y,ALZ);
    gb.add(mk(G.cyl,M(0x6a6c8c,{r:.7}),0,.5,0,1.8,1,1.8));gb.add(mk(G.cyl0,M(0x8e93ae),0,1.7,0,.5,2.4,.5));if(KB)KB.fit(gb,'altar',{hide:gb.children.slice()});
    const orb=mk(G.oct,M(0x4a4a60,{e:0x1a1a30,ei:.6,r:.3}).clone(),0,3.5,0,.8,1.2,.8);gb.add(orb);const gl=glow(C.rift,5,0,3.5,0,0);gb.add(gl);scene.add(gb);addCol(ALX,ALZ,1.2);
    animObjs.push({fn(t){const lit=!!S.pz[pzKey];orb.rotation.y=t*(lit?1.6:.5);orb.position.y=3.5+Math.sin(t*1.8)*.1;orb.material.emissive.setHex(lit?C.rift:0x1a1a30);orb.material.color.setHex(lit?C.rift:0x4a4a60);orb.material.emissiveIntensity=lit?1.8:.6;gl.material.opacity=lit?.8:0}});
    INT.push({x:ALX,z:ALZ,name:pzd.name,pr:'Rätsel lösen',rad:3.4,talk(){puzzleAlt()},vis:()=>true});worldPuzzle(pzKey,n,ALX,ALZ,C.rift,()=>cs().st===3,solvedPz)}
  function puzzleAlt(){const s=cs();
    if(s.st<3)return say([['Zotik','Die Anlage reagiert noch nicht. Erst muss ich mehr über diesen Ort erfahren.']]);
    if(s.st>3)return toast('✔ Schon gelöst');
    if(S.pz[pzKey])return solvedPz();
    puzzleHint(pzKey)}
  function solvedPz(){const s=cs();if(s.st!==3)return;s.st=4;sfx('level');banner('Weg geöffnet',C.M[0]+' erwacht');spawnMini();
    if(n===2){joinParty('nia');joinParty('rovan')}
    refresh();saveGame(true);
    setTimeout(()=>{if(cut.mid)cutscene(cut.mid,()=>say(C.d.gate));else say(C.d.gate)},1000)}
  /* Gegner */
  const mkE=(key,d,make,extra)=>{ED[key]=Object.assign({hp:d[1],dmg:Math.round(d[2]*.8),xp:Math.round(d[1]*.45),spd:3.4,aggro:17,rng:9,wind:.8,cool:2.4,sc:1,sh:[n,n*2+2],col:d[3],name:d[0],make},extra);edKeys.push(key)};
  const own=(sl,d,fb)=>()=>CR().makeCreature(n,sl,d[3])||fb();   // eigene Gegner je Welt (creatures.js), sonst wie bisher
  mkE('a'+n,C.A,own('A',C.A,()=>tintModel(makeRiftling(),C.A[3],.6)),{base:'rift',ranged:true,hov:CR().schwebt(n)?1.3:0});
  const WKN={3:'nature',5:'storm',6:'ice',8:'storm',10:'light'}[n];   /* die Kunst aus der Welt davor trifft hier die Schwäche */
  mkE('b'+n,C.B,own('B',C.B,()=>tintModel(makeWolf(false),C.B[3],.5)),{weak:WKN,base:'wolf',spd:5.8,aggro:15,rng:2.5,wind:.6,cool:1.3,sh:[n+1,n*2+3]});
  mkE('m'+n,C.M,own('M',C.M,()=>tintModel(makeWolf(false),C.M[3],.55)),{kit:MKIT[n],base:'wolf',spd:5.2,aggro:30,rng:3.4,wind:.75,cool:1.1,sc:1.55,hp:C.M[1],xp:Math.round(C.M[1]*.7),sh:[10+n*3,18+n*5],mini:true});
  mkE('x'+n,C.X,own('X',C.X,()=>tintModel(makeWolf(true),C.X[3],.45)),{kit:BKIT[n],base:'wolf',spd:5.4,aggro:60,rng:4.6,wind:.7,cool:1.1,sc:2.0,xp:Math.round(C.X[1]*.5),sh:[34+n*6,44+n*8],boss:true,sub:C.X[4],p2t:C.X[0]+' bäumt sich auf!',minion:'a'+n,intro:()=>cutscene(cut.boss)});
  const place=(k,cnt,zr)=>{let c=0,t=0;while(c<cnt&&t++<500){const z=rr(zr[0],zr[1]),x=pathx(z)+rr(-32,32);if(blk(x,z)||Math.hypot(x,z+182)<36||Math.hypot(x,z)<36)continue;spawnEnemy(k,x,z);c++}};
  for(const [i,key] of [[0,'c'],[1,'d']]){const q=CR().makeExtra(n,i);if(q)mkE(key+n,[q.name,60,10,q.col],q.make,i?{base:'wolf',spd:5.4,aggro:15,rng:2.6,wind:.65,cool:1.4,sh:[n+1,n*2+3],shield:[3,6,9].includes(n),leap:[5,7,8,10].includes(n)}:{base:'rift',ranged:true,hov:q.kind==='schleim'?0:1.3,burst:n>=4})}   // je Welt zwei weitere Arten
  {const ex=Math.min(4,2*(S.ng||0));place('a'+n,13+ex,[-52,-112]);place('b'+n,10+ex,[-62,-146])}if(ED['c'+n])place('c'+n,7,[-52,-104]);if(ED['d'+n])place('d'+n,7,[-96,-146]);
  /* allein: der Zwischengegner wartet am Ende der Vorhallen (Eingang am Weg); im Koop wie bisher auf dem Weg */
  let dunGate=false;
  function spawnMini(){if(cs().st!==4||E.some(e=>e.mini&&!e.dead))return;if(!MP.on){if(dunGate)return;dunGate=true;const z=-136,x=pathx(z)+4.5,y=h(x,z),g=new T.Group(),gl=C.glowc[0];g.position.set(x,y,z);for(const sd of [-1,1])g.add(mk(G.box,M(C.pal.rock,{r:.9}),sd*1.7,1.8,0,.9,3.6,.9));g.add(mk(G.box,M(C.pal.rock,{r:.9}),0,3.9,0,4.4,.8,1));g.add(mk(G.box,M(0x05050a),0,1.7,-.1,2.5,3.4,.3,false));g.add(mk(G.oct,M(gl,{e:gl,ei:2}),0,4.9,0,.4,.6,.4,false));g.add(glow(gl,7,0,2,0.4,.6));scene.add(g);addCol(x-1.7,z,.6);addCol(x+1.7,z,.6);
      INT.push({x,z:z+1.6,name:'Vorhallen · '+C.depthN,pr:'Betreten',rad:3,vis:()=>cs().st===4,talk(){say([['Zotik','Hinter diesem Tor liegen die Vorhallen. '+DUNF(n)+' Ebenen, und am Ende wartet '+C.M[0]+'.']],null,[{t:'Betreten',fn:()=>dunEnter(n)},{t:'Noch nicht',fn(){}}])}});return}const z=-136,x=pathx(z),e=spawnEnemy('m'+n,x,z);e.mini=true;e.summoned=true;e.st='chase'}
  /* Weltauftrag: jede Welt hat vor der Jagd eine eigene Aufgabe (sammeln, Vermisste finden, verteidigen, Champions) – Kapitel länger und abwechslungsreicher */
  const MIS={2:'collect',3:'collect',4:'rescue',5:'collect',6:'rescue',7:'defend',8:'collect',9:'defend',10:'elite'}[n],MN={collect:5,rescue:3,defend:3,elite:3}[MIS]||0,HUNT=5+Math.ceil(n/2);
  const DEFN={7:'das Druckventil',9:'die Sternwarte'}[n]||'den Altar';
  const hunting=()=>{const s=cs();return !MIS||s.m===1||(s.m===undefined&&s.k>0)};
  function misText(){const c=Math.min(cs().mc||0,MN);switch(MIS){
    case'collect':return `${C.bkp}: Finde ${MN} ${C.bk} in „${C.wildN}“ (${c}/${MN}).`;
    case'rescue':return `Finde ${MN} Vermisste in „${C.wildN}“ und schick sie heim (${c}/${MN}).`;
    case'defend':return `Verteidige ${DEFN} im Norden gegen ${MN} Angriffswellen (${c}/${MN}).`;
    case'elite':return `Besiege ${MN} Champions in „${C.wildN}“ (${c}/${MN}).`}return''}
  function misStep(){const s=cs();s.mc=(s.mc||0)+1;sfx('quest');if(s.mc>=MN){s.m=1;s.k=0;banner('Auftrag erfüllt','Jetzt: Vertreibe die Gegner im Norden');}else toast('📜 '+misText());refresh();saveGame(true)}
  const misSpots=k=>{const o=[];let t=0;while(o.length<k&&t++<1500){const z=rr(-60,-140),x=pathx(z)+rr(-34,34)*(t%2?1:-1),gap=t<900?14:6;if(blk(x,z)||np(x,z,4)||Math.hypot(x,z+182)<38||o.some(q=>Math.hypot(q[0]-x,q[1]-z)<gap)||!WLD.reach(x,z)||!colFree(x,z,1.2))continue;o.push([x,z])}
    for(let i=0;o.length<k&&i<40;i++){const z=-64-i*7%76,x=pathx(z)+(i%2?5:-5);if(!blk(x,z)&&colFree(x,z,.8)&&!o.some(q=>Math.hypot(q[0]-x,q[1]-z)<4))o.push([x,z])}return o};   /* findet sich zu wenig Platz, liegen die restlichen Ziele am Weg – der Auftrag bleibt immer lösbar */
  const LOST=['Pio','Smilla','Lenn','Juno','Taro','Mika','Ronja'],LOSTL=['Endlich! Ich hab mich völlig verlaufen.','Danke, Zotik! Ich finde jetzt allein zurück.','Puh … die Gegner hier sind unheimlich. Ich lauf schnell heim!'];
  function setupMission(){const s=cs();if(WLD.misOn||!MIS||s.st!==2||hunting())return;WLD.misOn=1;const left=MN-(s.mc||0);if(left<=0)return;
    if(MIS==='collect')for(const [x,z] of misSpots(left)){const g=new T.Group(),y=h(x,z);g.position.set(x,y,z);const col=C.glowc[0];
      const o=mk(G.oct,M(col,{e:col,ei:1.6,r:.2}),0,1.4,0,.45,.75,.45,false);g.add(o);g.add(mk(G.cyl,M(0x5a5a6a,{r:.8}),0,.25,0,.8,.5,.8,false));g.add(glow(col,4,0,1.4,0,.6));scene.add(g);
      const it={x,z,name:C.bk,pr:C.bkp,rad:3,vis:()=>!it.done&&cs().st===2&&!hunting(),talk(){if(it.done)return;it.done=1;scene.remove(g);emit(x,y+1.4,z,col,30,4,1,.8,-2,2);misStep()}};
      animObjs.push({fn(t){o.rotation.y=t*1.5;o.position.y=1.4+Math.sin(t*2+x)*.15}});INT.push(it)}
    else if(MIS==='rescue')misSpots(left).forEach(([x,z],i)=>{const nm=LOST[(n+i)%LOST.length];
      const no=addNpc('lost'+i,nm,x,z,folkNpc(nm,V([0xc0603a,0x3a8ac0,0x8ac03a,0xc03a8a][i%4],0x3a3a4a,[0x2a1c16,0xe0c070,0x8a4a2a][i%3],{sc:.9,hood:i%2})),()=>{if(no.done)return;no.done=1;
        say([[nm,LOSTL[i%LOSTL.length]]],()=>{const k=NPC.indexOf(no);if(k>=0)NPC.splice(k,1);scene.remove(no.P.root);no.spr.visible=false;misStep()})},0,()=>!no.done)});
    else if(MIS==='defend'){const z=-96,x=pathx(z)+7*mir,y=h(x,z),g=new T.Group();g.position.set(x,y,z);g.add(mk(G.cyl,M(0x6a6c8c,{r:.7}),0,.6,0,1.4,1.2,1.4));
      const core=mk(G.ico,M(C.rift,{e:C.rift,ei:1.4,r:.3}),0,2.6,0,.8,.8,.8,false);g.add(core);g.add(glow(C.rift,6,0,2.6,0,.5));scene.add(g);addCol(x,z,1.2);let on=0,gap=0;
      const wave=()=>{const s=cs(),w=s.mc||0,cnt=3+w+Math.floor(n/4);for(let i=0;i<cnt;i++){const a=i/cnt*6.28;let ex=x,ez=z;for(let q=1;q>.15;q-=.17){ex=x+Math.cos(a)*15*q;ez=z+Math.sin(a)*15*q;if(!blk(ex,ez))break}const e=spawnEnemy((i%2?'b':'a')+n,ex,ez);e.wave=1;e.summoned=true;e.st='chase'}banner(`Welle ${w+1} von ${MN}`,'Halte durch!')};
      INT.push({x,z,name:DEFN[0].toUpperCase()+DEFN.slice(1),pr:'Verteidigung starten',rad:3.6,vis:()=>!on&&cs().st===2&&!hunting(),talk(){on=1;wave()}});
      animObjs.push({fn(t,dt){core.rotation.y=t;if(!on&&mode==='play'&&!dlg.on&&cs().st===2&&!hunting()&&Math.hypot(pl.x-x,pl.z-z)<8){on=1;wave()}   // startet von selbst, sobald Zotik am Ventil steht
        if(!on||mode!=='play')return;if(E.some(e=>e.wave&&!e.dead)){gap=2;return}gap-=dt;if(gap>0)return;
        misStep();if(hunting()||cs().st!==2){on=0;return}gap=99;wave()}})}
    else if(MIS==='elite')misSpots(left).forEach(([x,z])=>{const e=spawnEnemy('b'+n,x,z);e.elite=1;e.summoned=true;e.hp=e.max=Math.round(e.max*3.2);e.m.root.scale.setScalar(e.d.sc*1.45);e.rad*=1.4;tintModel(e.m,0xffd060,.35)})}
  /* Endspiel: sieben Siegel */
  const ES=S.end.s,endAll=()=>ES.every(v=>v===5),endDone=()=>ES.filter(v=>v===5).length;
  const endObj=()=>S.ending?'Ende gewählt: '+ENDN[S.ending]+'. Erkunde den Weltenriss frei.':endAll()?'Sprich mit Veyra: Wähle das Schicksal der Welten.':`Besiege die Weltenbrecher an den sieben Siegeln (${endDone()}/7).`;
  const endMenu=()=>{let h2='<h3>Endspiel: Der Weltenriss</h3>';EQ.forEach((q,i)=>{const v=ES[i];h2+=`<div class="row"><span>${v===5?'✅':v>=1?'👉':'▫️'} ${q.dn}<br><small style="color:var(--dim)">${v===0?q.n+' wartet am Siegel':v<=2?'Besiege '+q.n:v===3?'Besiege '+q.g:v===4?'Löse das Siegel-Rätsel':'Schatzkammer geöffnet'}</small></span></div>`});h2+=`<div class="row"><span>${S.ending?'✅':endAll()?'👉':'▫️'} Das Schicksal der Welten</span></div>`;return h2};
  const stnEnemy=i=>E.find(e=>e.stn===i&&!e.dead);
  function spawnFor(i,kind){if(stnEnemy(i))return;const q=EQ[i],z=stz(i),x=stx(i),e=spawnEnemy(kind+i,x,z-8);e.stn=i;e.gk=kind;e.wake=[x,z];e.boss=true;e.st='idle';boss=e}
  const stz=i=>-58-14*i,stx=i=>pathx(stz(i))+(i%2?-16:16)*mir;
  /* die sieben Weltenbrecher und ihre Wächter (riss.glb) */
  const RISSB=['waechter','urwurzel','koloss','sandkoenig','abyss','frostherz','feuerkern'],RISSG=['waldhueter','torwaechter','himmelsmuraene','aschenkoenig','nullschatten','quellecho','namenloser'],RISSF=[0,0,0xffd040,0xe0a050,0x3a5aa0,0,0,0x6aa84a,0x7a9a8a,0xe8c070,0xc08050,0x4a5a80,0x60b0f0,0xa83a3a];
  if(n===11)EQ.forEach((q,i)=>{
    mkE('sb'+i,[q.n,q.hp,q.a,q.c],()=>TFX().make(RISSB[i],RISSF[i]||q.c,true)||tintModel(makeWolf(true),q.c,.5),{base:'wolf',spd:5.2,aggro:60,rng:4.6,wind:.7,cool:1.1,sc:2.2,xp:Math.round(q.hp*.25),sh:[60+i*10,90+i*14],boss:true,sub:'Weltenbrecher',p2t:q.n+' bäumt sich auf!',minion:'b'+n});
    mkE('gd'+i,[q.g,q.ghp,q.ga,q.c],()=>TFX().make(RISSG[i],RISSF[7+i],true)||tintModel(makeWolf(true),q.c,.3),{base:'wolf',spd:5.4,aggro:60,rng:4.2,wind:.7,cool:1.1,sc:1.8,xp:Math.round(q.ghp*.3),sh:[30+i*6,50+i*8],boss:true,sub:'Wächter von '+q.dn,p2t:q.g+' bäumt sich auf!',minion:'b'+n});
    const x=stx(i),z=stz(i),y=h(x,z),g=new T.Group();g.position.set(x,y,z);
    g.add(mk(G.cyl,M(0x6a6c8c,{r:.7}),0,.5,0,2,1,2));g.add(mk(G.cyl0,M(0x8e93ae),0,1.9,0,.55,2.8,.55));
    const orb=mk(G.oct,M(q.c,{e:q.c,ei:1.2,r:.3}).clone(),0,4,0,.9,1.4,.9);g.add(orb);const gl=glow(q.c,6,0,4,0,.7);g.add(gl);scene.add(g);addCol(x,z,1.3);
    animObjs.push({fn(t){const v=ES[i];orb.rotation.y=t*(v===5?.6:1.4);orb.position.y=4+Math.sin(t*1.8+i)*.12;orb.material.emissiveIntensity=v===5?.3:1.4+Math.sin(t*3)*.3;gl.material.opacity=v===5?.15:.7}});
    INT.push({x,z,name:'Siegel: '+q.dn,pr:'Siegel prüfen',rad:4,vis:()=>true,talk(){stnTalk(i)}})});
  function stnTalk(i){const q=EQ[i],v=ES[i];
    if(v===0)return cutscene(q.cut,()=>{ES[i]=1;spawnFor(i,'sb');refresh();saveGame(true)});
    if(v===1){if(stnEnemy(i))return toast('⚔ '+q.n+' ist noch nicht besiegt');spawnFor(i,'sb');return}
    if(v===2||v===3){if(stnEnemy(i))return toast('⚔ '+(v===2?q.n:q.g)+' ist noch nicht besiegt');ES[i]=3;toast('Der Wächter von '+q.dn+' erwacht');spawnFor(i,'gd');refresh();return}
    if(v===4){if(S.pz[q.pz])return vault(i);const f=WPF[q.pz];if(!f||!f.g.parent)worldPuzzle(q.pz,n,stx(i),stz(i),q.c,()=>ES[i]===4,()=>vault(i));return puzzleHint(q.pz)}
    toast('✔ Siegel gebrochen')}
  function vault(i){const q=EQ[i];if(ES[i]===5)return;ES[i]=5;const sh=400+i*120;S.shards+=sh;S.potions+=2;gainXp(200+i*60);sfx('level');banner('Schatzkammer geöffnet',q.dn);toast(`💎 +${sh} Splitter · 🧪 +2`);
    if(endAll())setTimeout(()=>toast('🌍 Alle Siegel gebrochen. Sprich mit Veyra.'),1800);refresh();saveGame(true)}
  function endKill(e){const i=e.stn,q=EQ[i];$('boss').hidden=true;
    if(e.gk==='sb'){ES[i]=2;S.end.ess++;banner(q.n+' besiegt','Rissessenz +1');toast('✨ Rissessenz: '+S.end.ess);setTimeout(()=>{if(WLD&&WLD.n===11&&ES[i]===2){ES[i]=3;toast('Der Wächter von '+q.dn+' erwacht');spawnFor(i,'gd');refresh()}},2600)}
    else{ES[i]=4;banner(q.g+' besiegt','Das Siegel lässt sich lösen');toast('🧩 Löse das Siegel-Rätsel am Pfeiler')}
    refresh();saveGame(true)}
  function talkVeyra(){
    if(!endAll())return say([['Veyra',`Sieben Siegel halten die Wächter der Anfänge (${endDone()}/7). Brich sie alle, dann sprechen wir über den Kern.`]]);
    const pick1=id=>cutscene('ENDING_'+id,()=>{const first=!S.ending;S.ending=id;cs().fin=1;sfx('level');banner('Ende: '+ENDN[id],'Danke fürs Spielen, Zotik.');if(first){gainXp(500);S.shards+=1000;toast('🏆 Hauptgeschichte vollendet · 💎 +1000')}
      refresh();saveGame(true);setTimeout(()=>say([['Erzähler','Ende: '+ENDN[id]+'. Die Welten stehen dir weiter offen: Reise, kämpfe und sammle, so lange du magst.']]),900)});
    say([['Veyra',S.ending?'Du hast „'+ENDN[S.ending]+'“ gewählt. Willst du ein anderes Ende sehen?':'Der Kern wartet auf deine Antwort, Zotik. Was soll aus den Welten werden?']],null,[{t:'Getrennt bewahren',fn:()=>pick1('SEPARATE')},{t:'Vereinen',fn:()=>pick1('UNITE')},{t:'Verweben (Zuhören)',fn:()=>pick1('WEAVE')},{t:'Allein hinübergehen',fn:()=>pick1('SACRIFICE')},S.ending?{t:'Neues Spiel+',fn:()=>startNG()}:{t:'Noch nicht',fn:()=>{}}])}
  AR().build(n,mir);
  /* Valdoria laut Skript: Hafen (Schiffe zu allen offenen Welten) und eine eigene Wohnung */
  if(n===3){
    {const hx=30*mir,hz=30,hy=h(hx,hz),g=new T.Group();g.position.set(hx,hy,hz);
      /* kein Wasserbecken: das Pflaster reicht überall bis zum Kai, eine flache Wasserscheibe schwebte dort über dem Boden und verschluckte Figuren */
      const wd=M(0x8a6440,{r:.9});g.add(mk(G.box,wd,0,.35,-.5,2.4,.3,9));for(let i=0;i<4;i++)g.add(mk(G.cyl0,wd,(i%2?1:-1)*1.1,.2,-4+i*2.6,.15,1.2,.15));
      const boat=new T.Group();boat.add(mk(G.box,M(0xc8a060,{r:.8}),0,.5,0,2.2,.8,5));boat.add(mk(G.cyl0,wd,0,2.6,0,.12,4,.12));boat.add(mk(G.box,M(0xf0e8d8,{r:.9}),.1,3,0,.05,2.4,1.8));boat.position.set(3,0,5);g.add(boat);
      animObjs.push({fn(t){boat.position.y=Math.sin(t*1.3)*.08;boat.rotation.z=Math.sin(t*.9)*.04}});scene.add(g);addCol(hx+3,hz+5,1.4);
      INT.push({x:hx,z:hz-4,name:'Hafen von Valdoria',pr:'Schiff nehmen',rad:3.5,vis:()=>true,talk(){say([['Hafenmeisterin','Willkommen im Hafen! Unsere Schiffe – und deine Nautilux – bringen dich zu jeder Welt, die du schon kennst.']],()=>toggleMenu(true,'travel'))}})}
    {const ax=-30*mir,az=28;house(ax,az,7,6,3.4,0xd8c8a8,0x7a4a3a,mir>0?.3:-.3);
      INT.push({x:ax+Math.sin(mir>0?.3:-.3)*4.4,z:az+Math.cos(mir>0?.3:-.3)*4.4,name:'Deine Wohnung',pr:'Wohnung betreten',rad:3.4,vis:()=>true,talk(){homeTalk()}})}
  }
  if(n===11){
    const hx=pathx(-30)+(pathx(-30)>0?-17:17),hz=-30,hy=h(hx,hz),g=new T.Group();g.position.set(hx,hy,hz);HALL.x=hx;HALL.z=hz;
    HALLE.build(hx,hz,hy,[pathx(-30)-hx,0-0]);HALLE.lit(S.hall);animObjs.push({fn(t,dt){HALLE.tick(t,dt||.016)}});
    INT.push({x:hx,z:hz,name:'Halle der 100',pr:'Prüfungen',rad:5.5,vis:()=>true,talk(){openHall()}});
    HALL.n=n;
    const ex=[['Sela',V(0x4aa86a,0x2a5a3a,0x8a5a2a,{sc:.95}),9,-4,-1.2],['Nerea',V(0x3a8ac8,0x1a3a7a,0xe8f0ff,{sc:.95}),-9,-3,1.2],['Professorium',null,0,-11,3.14]];
    for(const q of ex){const P=q[1]?folkNpc(q[0],q[1]):kkCast('prof');addNpc(q[0].toLowerCase(),q[0],q[2]*mir,q[3],P,()=>sqTalk(q[0],false),q[4],()=>sqMark(q[0]))}
  }
  /* Figuren */
  const E1=C.elder,spots=hubSpots.map(s=>[s[0]*mir,s[1],s[2]*mir]);
  addNpc('elder',E1[0],spots[0][0],spots[0][1],folkNpc(E1[0],E1[1]),talkElder,spots[0][2],()=>n===11?(endAll()&&!S.ending):[0,6].includes(cs().st));
  C.d.folk.forEach((f,i)=>{const sp=spots[i+1];
    if(n===2&&f[0]==='Nia'){if(!S.party.includes('nia')){const no=addNpc('nia','Nia',sp[0],sp[1],kkCast('nia'),()=>say([['Nia','Du bist also der Resonanzträger! Ich schreibe alles auf, was der Wald erzählt, und ich kann mit dem Bogen umgehen.'],['Nia','Nimm mich mit. Ich lasse dich nichts verpassen.'],['Zotik','Gern. Je mehr, desto besser.']],()=>{joinParty('nia');NPC.splice(NPC.indexOf(no),1);no.P.root.visible=false;no.spr.visible=false}),sp[2],()=>true)}return}
    addNpc('f'+i,f[0],sp[0],sp[1],folkNpc(f[0],f[1]),n===11?()=>sqTalk(f[0],i===0):i===0?()=>say([[f[0],pick(f[2])]],null,[{t:'Handeln',fn:()=>openShop('Laden von '+f[0])},{t:'Später',fn:()=>{}}]):()=>say([[f[0],pick(f[2])]]),sp[2])});
  /* Truhen */
  [[-80,11,{shards:20+n*6,potions:1}],[-116,-12,{shards:30+n*8}],[-140,9,{shards:40+n*10,potions:2}]].forEach((q,i)=>{const id=n+'c'+i,x=pathx(q[0])+q[1],z=q[0],o={id,x,z,m:makeChest(),reward:q[2],pr:'Truhe öffnen'};o.m.position.set(x,h(x,z),z);o.m.rotation.y=rr(0,6);if(S.chests[id])o.m.visible=false;scene.add(o.m);chests.push(o);addCol(x,z,.7)});
  if(CW)CW.areal.tiers.forEach(([tx,tz,r,ty],i)=>{const id=n+'t'+i,x=tx+1,z=tz+1,o={id,x,z,m:makeChest(),reward:{shards:35+n*8,potions:1},pr:'Truhe öffnen',py:ty};o.m.position.set(x,ty,z);o.m.rotation.y=rr(0,6);if(S.chests[id])o.m.visible=false;scene.add(o.m);chests.push(o);addCol(x,z,.7)});   // Truhe oben auf jedem Plateau
  /* Nautilux-Ziele: Tiefsee-Becken (U-Boot) und Himmelstruhen (Luftschiff) */
  {const R2=mul32(9100+n*17);let pool=null;
   for(let t=0;t<500&&!pool;t++){const x=(R2()*2-1)*90,z=-30-R2()*100;if(Math.hypot(x,z)<46||Math.abs(x-pathx(z))<22)continue;
     let lo=1e9,hi=-1e9,bad=false;for(let a=0;a<9&&!bad;a++){const px=x+(a?Math.cos(a*.785)*8.5:0),pz=z+(a?Math.sin(a*.785)*8.5:0),hh=h(px,pz);if(blk(px,pz))bad=true;lo=Math.min(lo,hh);hi=Math.max(hi,hh)}
     if(!bad&&hi-lo<1.3)pool={x,z,r:8,y:hi+.12}}
   const addC=(id,x,z,y,rw,gl)=>{const o={id,x,z,m:makeChest(),reward:rw,pr:'Truhe öffnen'};o.m.position.set(x,y,z);o.m.rotation.y=rr(0,6);if(S.chests[id])o.m.visible=false;scene.add(o.m);chests.push(o);if(gl)scene.add(glow(gl,3.4,x,y+2.2,z,.55))};
   if(pool){WLD.pool=pool;const wm=new T.MeshStandardMaterial({color:0x2a9ad8,transparent:true,opacity:.7,emissive:0x0a4a8a,emissiveIntensity:.5,roughness:.15,metalness:.2,depthWrite:false});
     const w=mk(G.cyl,wm,pool.x,pool.y,pool.z,pool.r*2,.1,pool.r*2,false);scene.add(w);const rg=mk(G.tor,M(0xc89a4a,{m:.6,r:.4}),pool.x,pool.y,pool.z,pool.r*2,pool.r*2,.3,false);rg.rotation.x=Math.PI/2;scene.add(rg);
     animObjs.push({fn(t){wm.opacity=.66+.08*Math.sin(t*2)}});
     [[-2.6,1.4],[2.4,-1.8]].forEach((q,i)=>{const x=pool.x+q[0],z=pool.z+q[1];addC(n+'w'+i,x,z,h(x,z),{shards:60+n*15,potions:1},0x6ae8ff)})}
   const hs=[];for(let gx=-120;gx<=120;gx+=4)for(let gz=-140;gz<=60;gz+=4){const hh=h(gx,gz);if(hh>9.4&&Math.hypot(gx,gz)>50&&Math.hypot(gx,gz+182)>70&&!blk(gx,gz)===false)hs.push([hh,gx,gz])}
   hs.sort((a,b)=>b[0]-a[0]);const pk=[];for(const q of hs){if(pk.length>=2)break;if(pk.every(o=>Math.hypot(o[1]-q[1],o[2]-q[2])>35))pk.push(q)}
   pk.forEach((q,i)=>addC(n+'s'+i,q[1],q[2],q[0],{shards:90+n*20,potions:2},0xffe08a))}
  NZ().populate(n,LAKE,mul32(7300+n*31),C.A[3]);WLD.lake=LAKE;   /* Himmelsinseln, See und Gegner für die Nautilux */
  if(AM&&TWS[n]){const pl0=CA.plazas.map(([z,o])=>[pathx(z)+o*mir,z]).reverse(),sp=towerSpot(n,(x,z)=>blk(x,z)||pBlocked(x,z)||(LAKE&&Math.hypot(x-LAKE.x,z-LAKE.z)<LAKE.r*1.35+3),h,pl0);if(sp)lookTower(n,sp[0],sp[1],sp[2])}   /* Aussichtsturm, nach See/Becken gesetzt */
  if(n===2&&!S.party.includes('rovan')){const rz=-84,rx=pathx(rz)-6,ro=addNpc('rovan','Rovan',rx,rz,kkCast('rovan'),()=>say([['Rovan','Halt. Du bist nicht von hier. Der Wald weiß, dass du kommst.'],['Zotik','Du kennst den Weg zum Turm?'],['Rovan','Ich kenne jeden Pfad in diesen Wäldern. Und ich war dort, als alles zerbrach. Ich komme mit.']],()=>{joinParty('rovan');NPC.splice(NPC.indexOf(ro),1);ro.P.root.visible=false;ro.spr.visible=false}),0.5,()=>true)}
  /* Karte */
  WLD.mbg=(function(){const c=document.createElement('canvas');c.width=260;c.height=310;const x=c.getContext('2d'),im=x.createImageData(260,310),k=v=>{const q=new T.Color(v);return[q.r*255|0,q.g*255|0,q.b*255|0]},c2=k(P.g2),c1=k(P.g1),cp=k(P.path),ca=k(P.arena),cr=k(P.rock);
    for(let j=0;j<310;j++)for(let i=0;i<260;i++){const wx=i-130,wz=j-234,hh=h(wx,wz),dv=Math.hypot(wx,wz),da=Math.hypot(wx,wz+182);let q=c2;if(dv<42)q=c1;if(np(wx,wz,2.4))q=cp;if(da<32)q=ca;if(hh>6.5)q=cr;
      const o=(j*260+i)*4,dark=wx<-126||wx>126||wz>74||wz<-230;im.data[o]=dark?10:q[0]*.8|0;im.data[o+1]=dark?14:q[1]*.8|0;im.data[o+2]=dark?36:q[2]*.8|0;im.data[o+3]=255}
    x.putImageData(im,0,0);return c})();
  MBG=WLD.mbg;
  /* Zustand */
  WLD.refresh=refresh;WLD.spawnMini=spawnMini;WLD.sealedNow=sealed;
  if(cs().st===4)spawnMini();
  setupMission();
  /* Siegel-Hinweis */
  let warnT=0;animObjs.push({fn(t,dt){warnT-=dt;if(mode==='play'&&sealed()&&pl.z<-138&&warnT<=0){warnT=4;toast('🔒 Ein Siegel versperrt den Weg. '+objText())}}});
  function objText(st){const s=cs();if(n===11)return endObj();if(st===undefined)st=s.st;if(st===s.st&&EPX().on)return EPX().text();
    return[`Sprich mit ${E1[0]} ${C.at}.`,`Erkunde „${C.wildN}“ im Norden.`,(MIS&&!hunting()?misText():`Vertreibe die Gegner im Norden (${Math.min(s.k,HUNT)}/${HUNT}).`),`Löse das Rätsel: ${pzd.name}.`,(MP.on?`Besiege ${C.M[0]}.`:`Durchquere die Vorhallen am Weg und besiege ${C.M[0]}.`),`Stelle dich ${C.X[0]} („${C.depthN}“).`,`Berichte ${E1[0]} ${C.at}.`,`Kapitel ${n} geschafft! Erkunde ${C.name} frei.`][st]}
  function refresh(){const mm=document.querySelector('#mates .m'),mp=document.querySelector('#mates .p');if(mm)mm.hidden=true;if(mp)mp.hidden=true;
    $('qt').textContent=cs().fin?`Kapitel ${n} – ${C.name}`:C.sub;$('qo').textContent=objText();$('qo').style.whiteSpace='pre-line'}
  function stage(i){cs().st=i;sfx('quest');toast('📜 '+objText().replace(/ \(.*$/,''));refresh();saveGame(true)}
  WLD.menuQuest=()=>{if(n===11)return endMenu();let h2=`<h3>Kapitel ${n}: ${C.name}</h3>`;const s=cs();for(let i=0;i<=Math.min(s.st,7);i++)h2+=`<div class="row"><span>${i<s.st?'✅':'👉'} ${objText(i)}</span></div>`;return h2+WPX().menu(n)};
  WLD.kill=function(e){const s=cs();
    if(e.stn!==undefined)return endKill(e);
    if(e.ar)return AR().kill(e);
    if(e.hall)return hallKill(e);
    if(e.wm)return wmKill(e);
    if(e.echo){S.fl['echo'+n]=(S.fl['echo'+n]||0)+1;$('boss').hidden=true;boss=null;const g=S.fl['echo'+n]===1?pick(['w_ur','a_ur','c_ur']):'';if(g)giveGear(g);const sh=300+n*80;S.shards+=sh;banner('Echo besiegt','Ein Splitter der Erinnerung');toast('💎 +'+sh+(g?' · 🎁 '+GEAR[g].n:''));saveGame(true)}else
    if(e.boss){s.bd=1;guestBye(n);WPX().bossDone(n,WLD.path,hgt);$('boss').hidden=true;banner(C.X[0]+' besiegt',C.name+' atmet auf');if(s.st<=5)stage(6);setTimeout(()=>cutscene(cut.def||'-',()=>{if(CUT['RB'+n]&&!S.fl['rb'+n]){S.fl['rb'+n]=1;cutscene('RB'+n,()=>{if(!(S.inv&&S.inv.w_schl)){S.inv.w_schl=1;X.deck.dirty=true;sfx('level');banner('Splitterschlüssel','Eine Klinge aus Kernsplittern');toast('🗝️ Splitterschlüssel erhalten · wird mit jedem Kernsplitter stärker')}saveGame(true)})}}),1500);for(const o of E)if(o.summoned&&!o.boss&&!o.mini&&!o.dead){o.hp=0;killE(o)}saveGame(true)}
    else if(e.mini){if(s.st<=4){banner(C.M[0]+' besiegt','Das Siegel bricht');sfx('level');stage(5);etapIn(1,()=>{refresh();toast('📜 '+objText())})}}
    else if(s.st===2){if(hunting()){s.k++;if(s.k>=HUNT)etapIn(0,()=>stage(3));else refresh()}else if(MIS==='elite'&&e.elite)misStep()}};
  WLD.zoneEnter=function(z){const s=cs();if(z==='forest'&&s.st===1){s.m=MIS?0:1;s.mc=0;s.k=0;stage(2);setupMission()}if(z==='cave'&&!s.bd&&s.st>=5)WLD.ensureBoss()};
  WLD.ensureBoss=function(){if(boss||cs().bd)return;if(ETAP[n]&&!cs().e2&&cs().st===5){if(EPX().on)toast('📜 Erst: '+EPX().text());return}boss=spawnEnemy('x'+n,ARENA.x,ARENA.z-6);boss.face=0};
  function finish(){const s=cs();s.fin=1;extChapterDone(n);stage(7);if(n===4&&S.fl.naut&&!S.fl.naut2)S.fl.naut2=1;gainXp(100+n*60);S.shards+=40+n*15;S.potions+=2;sfx('level');
    AR().news(n);if(n<MAXCH){banner(`Kapitel ${n} geschafft`,`${CHP[n+1].name} ist jetzt im Weltentor offen`);toast(`🌍 ${CHP[n+1].name} freigeschaltet`)}else{banner('Hauptgeschichte geschafft','Alle Welten sind verbunden');toast('🏆 Elyndra: Die Reise ist vollendet')}
    refresh();saveGame(true)}
  function talkElder(){const s=cs(),st=s.st,nm=E1[0];
    if(n===11)return talkVeyra();
    if(st===0)return say(C.d.intro,()=>stage(1));
    if(st<=5)return say([[nm,C.d.hint]]);
    if(st===6)return say(C.d.ret,finish);
    say([[nm,pick(C.d.after)]])}
  /* Spieler setzen & Atmosphäre */
  ARENA.x=0;ARENA.z=-182;
  if(n<=10)extWorldBuilt(n,C,h,blk,pathx,R);
  /* Story-Etappen: zwei eigene Abschnitte je Welt (Verfolgung, Begleitung, Gefahrenzone, Gefährten, Erinnerungen, Himmelssiegel) */
  function etapIn(i,done){const s=cs(),d=ETAP[n]&&ETAP[n][i],key='e'+(i+1);if(!d||s[key])return done();if(EPX().on)return;EPX().start(d,n,()=>{s[key]=1;saveGame(true);done()});refresh()}
  {const s=cs();if(s.st===2&&hunting()&&s.k>=HUNT&&!s.e1)etapIn(0,()=>stage(3));else if(s.st===5&&!s.bd&&!s.e2)etapIn(1,()=>refresh())}
  /* Rissspiegel: nach dem Kapitel ein Echo des Weltenbosses (deutlich stärker) für seltene Ausrüstung */
  if(n<=10){const mx=ARENA.x+9,mz=ARENA.z+12,mg=new T.Group();mg.position.set(mx,h(mx,mz),mz);mg.add(mk(G.box,M(0x3a3a5a,{r:.6}),0,2,0,.4,4,2.4));mg.add(mk(G.box,M(0xc8a0ff,{e:0x8a4aff,ei:1.4,r:.1,m:.6}),.22,2,0,.05,3.4,1.9,false));mg.add(glow(0xb08aff,5,.4,2,0,.5));scene.add(mg);addCol(mx,mz,1);
    INT.push({x:mx,z:mz,name:'Rissspiegel',get pr(){return 'Echo von '+C.X[0]+' herausfordern'},rad:3,vis:()=>!!cs().fin,talk(){if(E.some(e=>e.echo&&!e.dead))return toast('Das Echo ist schon erwacht!');
      say([['Zotik','Im Spiegel bewegt sich '+C.X[0]+' – stärker als zuvor. '+(S.fl['echo'+n]?'Noch einmal?':'Ein seltener Schatz wartet, wenn ich es besiege.')]],null,[{t:'Herausfordern',fn(){const e=spawnEnemy('x'+n,ARENA.x,ARENA.z-6,8);e.echo=1;e.face=0;e.awake=true;e.st='chase';boss=e;$('boss').hidden=false;$('bossn').textContent='Echo: '+C.X[0]+' · Lv. '+e.lv;banner('Echo: '+C.X[0],'Lv. '+e.lv);sfx('roar')}},{t:'Später',fn(){}}])}})}
  refresh();
}
/* ---- Wahrzeichen am Horizont ---- */
/* Weitblick: zwei Bergketten hinter dem Weltrand (215 m und 300 m), der Nebel der Welt färbt sie ein. Richtung Wahrzeichen (−z) bleiben sie flach. Nur Kulisse, keine Kollision. */
function vista(col,n,snow=n===6,cx=TCX,cz=TCZ){const g=new T.Group();g.position.set(cx,0,cz);const R=mul32(n*131+7);
  for(const [rad,h0,h1,gain] of [[215,16,50,1.3],[300,38,104,1.05]]){const N=240,P=[],I=[],a0=R()*6,a1=R()*6,a2=R()*6,a3=R()*6;
    for(let i=0;i<=N;i++){const a=i/N*6.2832,c=Math.cos(a),sn=Math.sin(a),low=.3+.7*sm(.36,.8,Math.abs(Math.atan2(Math.sin(a-4.7124),Math.cos(a-4.7124)))),
        H=(h0+(h1-h0)*Math.max(0,.5*(1-Math.abs(Math.sin(a*2.5+a0)))+.3*(1-Math.abs(Math.sin(a*7+a1)))+.16*(1-Math.abs(Math.sin(a*17+a2)))+.07*Math.sin(a*43+a3)))*low;
      P.push(c*rad,-14,sn*rad,c*(rad+H*.8),H,sn*(rad+H*.8));if(i<N)I.push(2*i,2*i+1,2*i+2,2*i+1,2*i+3,2*i+2)}
    const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(P,3));ge.setIndex(I);ge.computeVertexNormals();
    const m=TX.tri(snow?'snow':'rock',col,{s:.03,gain,vista:1});m.side=T.DoubleSide;const me=new T.Mesh(ge,m);me.frustumCulled=false;me.name='vista';g.add(me)}
  return g}
function landmark(k,C,K){const g=new T.Group(),c0=C.glowc[0],c1=C.glowc[1],st=M(C.pal.rock,{r:.8});g.position.set(0,0,-360);
  const L=(m)=>{g.add(m);return m};
  switch(k){
    case'worldtree':L(mk(G.cyl,M(C.trunk),0,60,0,14,120,14));for(let i=0;i<6;i++)L(mk(G.ico,M(C.leaf[i%C.leaf.length],{e:C.emis,ei:.8}),Math.cos(i)*34,130+Math.sin(i*2)*12,Math.sin(i)*34,40,24,40));L(glow(c0,260,0,120,0,.35));break;
    case'skyline':for(let i=0;i<16;i++){const hh=rr2(40,150),x=-170+i*22;L(mk(G.box,M(0x4a4a62,{r:.9}),x,hh/2,rr2(-20,20),14,hh,14));for(let j=0;j<hh/12;j++)L(mk(G.box,M(0xffc060,{e:0xffa030,ei:1.2}),x,6+j*12,0,10,2,15.2,false))}break;
    case'pyramid':L(mk(G.cone,M(0xd8a860,{r:.9}),0,70,0,120,140,120)).rotation.y=Math.PI/4;L(mk(G.oct,M(c0,{e:c0,ei:2}),0,160,0,10,16,10,false));L(glow(c0,200,0,160,0,.5));break;
    case'dome':L(mk(new T.SphereGeometry(1,24,14,0,6.283,0,1.57),M(0x8ad8f0,{e:0x2a8ac0,ei:.6,t:.45}),0,0,0,110,90,110,false));for(let i=0;i<8;i++)L(mk(G.cone0,M(C.leaf[i%4],{e:C.emis,ei:1}),Math.cos(i)*140,30,Math.sin(i)*140,16,60+i*5,16));L(glow(c0,260,0,60,0,.4));break;
    case'glacier':for(let i=0;i<7;i++)L(mk(G.cone0,M(0xcfe8ff,{e:0x2a5a8a,ei:.5,r:.2}),-120+i*40,50+i%3*20,0,30,100+i%3*40,30));L(glow(c0,300,0,80,0,.35));break;
    case'volcano':L(mk(G.cone,M(0x2a1a18,{r:.95}),0,70,0,150,140,150));L(mk(G.cyl,M(0xff5a10,{e:0xff4a00,ei:2.2}),0,142,0,28,6,28,false));L(glow(0xff6a1a,320,0,150,0,.7));break;
    case'moonclock':L(mk(G.sph,M(0x2a1a4a,{e:0x4a2a8a,ei:.6}),0,130,0,70,70,70,false));L(mk(G.tor,M(c0,{e:c0,ei:1.6}),0,130,0,100,100,100,false));L(glow(c0,330,0,130,0,.55));break;
    case'ring':{const r=L(mk(G.tor,M(c0,{e:c0,ei:1.4}),0,150,0,120,120,120,false));r.rotation.x=1.2;L(mk(G.sph,M(0xffe8ff,{e:c1,ei:1}),0,150,0,40,40,40,false));L(glow(c0,320,0,150,0,.5));break}
    case'core':L(mk(G.ico,M(0xfff0b0,{e:0xffd060,ei:1.8}),0,140,0,50,50,50,false));for(let i=0;i<5;i++){const r=L(mk(G.tor,M(c1,{e:c1,ei:1.2}),0,140,0,70+i*14,70+i*14,70+i*14,false));r.rotation.set(i*.6,i*1.1,0)}L(glow(c0,420,0,140,0,.6));break;
  }
  mergeStatic(g);if(K)K.fit(g,'landmark',{hide:g.children.filter(m=>m.isMesh)});scene.add(g);const spin=k==='ring'||k==='core'||k==='moonclock';if(spin)animObjs.push({fn(t){g.rotation.y=t*.05}})}
const rr2=(a,b)=>a+Math.random()*(b-a);

/* Titel-Ablauf: Startscreen -> Ladebalken -> Menü -> Speicherplatz -> (Customizer) -> Spiel */
let tStage='press',slMode='new',cr={fur:0,scarf:2,outfit:0,rot:0};
const tmAll=()=>[...document.querySelectorAll('#tmenu .tm:not([hidden])')];let tSel=0;
function tmSet(i){const a=tmAll();tSel=(i+a.length)%a.length;a.forEach((b,k)=>b.classList.toggle('sel',k===tSel))}
function tmRefresh(){$('bLoad').hidden=!anySave();tmSet(0);tmAll().forEach((b,k)=>{b.onpointerenter=()=>tmSet(k);b.onpointerdown=()=>tmSet(k)});mpAutoJoin()}
const LDT=['Himmel wird gewebt …','Mondwald wächst …','Zotik bürstet sein Fell …','Felli sucht den Weg …','Risse werden versiegelt …'];
function startLoading(){if(tStage!=='press')return;tStage='loading';initAudio();sfx('ui');$('press').hidden=true;$('ldw').hidden=false;
  try{renderer.compile(scene,camera)}catch(e){}
  let kr=!LUNA;if(LUNA)LUNA.ready(6000).then(()=>{kr=true});
  const t0=performance.now(),D=1900;(function tick(){const k=Math.min(1,(performance.now()-t0)/D),e=k*k*(3-2*k);$('ldi').style.width=(e*100)+'%';$('ldt').textContent=LDT[Math.min(LDT.length-1,Math.floor(k*LDT.length))];
    if(k<1||!kr)setTimeout(tick,40);else{tStage='menu';$('ldw').hidden=true;$('tmenu').hidden=false;tmRefresh()}})()}
function dateTxt(o){return o.ts?new Date(o.ts).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'}):''}
function renderSlots(arm){const L=$('slL');L.innerHTML='';$('slT').textContent=slMode==='new'?'Neues Spiel – Speicherplatz wählen':'Spiel laden';
  for(let n=1;n<=3;n++){const o=slotInfo(n),b=document.createElement('div');b.className='slot'+(o?'':' empty');b.setAttribute('role','button');b.tabIndex=0;
    const nb=document.createElement('div');nb.className='sn';nb.textContent=n;if(o)nb.style.backgroundColor='#2a3a6a';b.appendChild(nb);
    const t=document.createElement('div');
    if(o){const pr=Math.min(100,Math.round(o.stage/STG.length*100)),mi=Math.floor((o.t||0)/60);t.innerHTML=`<b>Zotik · Stufe ${o.lvl}</b><span>${(o.ch||1)>1?'Kapitel '+o.ch:pr+' %'} · ${mi} Min.${dateTxt(o)?' · '+dateTxt(o):''}</span>`}else t.innerHTML='<b>Leer</b><span>Freier Speicherplatz</span>';b.appendChild(t);
    const a=document.createElement('div');a.className='sa';
    if(o){const d=document.createElement('i');d.setAttribute('role','button');d.tabIndex=0;d.setAttribute('aria-label','Spielstand löschen');d.textContent=arm&&arm.n===n&&arm.k==='del'?'Wirklich löschen?':'🗑';if(arm&&arm.n===n&&arm.k==='del')d.className='r';d.onclick=e=>{e.stopPropagation();if(arm&&arm.n===n&&arm.k==='del'){try{localStorage.removeItem(slotKey(n))}catch(x){}renderSlots();tmRefresh()}else renderSlots({n,k:'del'})};a.appendChild(d)}
    b.appendChild(a);
    b.onclick=()=>pickSlot(n,arm);L.appendChild(b)}}
function pickSlot(n,arm){const o=slotInfo(n);sfx('ui');
  if(slMode==='load'){if(!o)return;KEY=slotKey(n);S=loadSave(KEY);if(!S)return;$('title').hidden=true;begin(false);return}
  if(o&&!(arm&&arm.n===n&&arm.k==='ow')){renderSlots({n,k:'ow'});const el=$('slL').children[n-1].querySelector('.sa');el.innerHTML='<i class="r">Überschreiben?</i>';return}
  KEY=slotKey(n);openCreator()}
function openSlots(m){slMode=m;tStage='slots';$('slots').hidden=false;renderSlots()}
$('slBack').onclick=()=>{$('slots').hidden=true;tStage='menu'};
$('bNew').onclick=()=>{initAudio();openSlots('new')};
$('bLoad').onclick=()=>{initAudio();openSlots('load')};
$('bHelp').onclick=()=>{initAudio();$('thc').innerHTML=controlsHTML();$('thelp').hidden=false;tStage='help'};
$('bMini').onclick=()=>{initAudio();window.ZotikMinigames&&window.ZotikMinigames.open()};
/* Verbindung zum Schwesterspiel „Bunte Insel“ (liegt neben diesem Spiel; dort steht auf der Zotik-Insel ein Tor hierher) */
const BUNT_URL=new URL('../bunte-insel/?from=zotik',location.href).href;
function toBunt(){try{saveGame(true)}catch(e){}location.href=BUNT_URL} /* nur aus dem laufenden Spiel (Menü, Tor): speichert vorher */
$('bBunt').onclick=()=>{location.href=BUNT_URL}; /* Titel-Menü: kein Spielstand aktiv → nichts speichern (sonst würde Platz 1 überschrieben) */
$('mBunt').onclick=toBunt;{const mb=$('mMore'),bx=$('mbox');if(mb){mb.textContent='⚙️ Optionen';mb.onclick=()=>{sfx('ui');renderMenu('opts')}}}
/* Ankunft aus der Bunten Insel (?from=bunteinsel): in Lunaris am grünen Tor absetzen, sonst nur begrüßen */
let FROM_BUNT=/[?&]from=bunteinsel\b/.test(location.search);if(FROM_BUNT){try{history.replaceState(null,'',location.pathname+location.hash)}catch(e){}}
$('thClose').onclick=()=>{$('thelp').hidden=true;tStage='menu'};
/* Customizer */
function crUpdate(){applyCos(cr);document.querySelectorAll('#crl .crr').forEach(r=>{const k=r.dataset.k;r.querySelector('b span').textContent=COS[k].o[cr[k]][0];r.querySelectorAll('.sw').forEach((w,i)=>w.classList.toggle('on',i===cr[k]))})}
function buildCreator(){const L=$('crl');L.innerHTML='';for(const k of ['fur','scarf','outfit']){const r=document.createElement('div');r.className='crr';r.dataset.k=k;r.innerHTML='<b>'+COS[k].n+' <span></span></b><div class="sws"></div>';
  COS[k].o.forEach((o,i)=>{const w=document.createElement('button');w.className='sw';w.style.background='#'+o[1].toString(16).padStart(6,'0');w.setAttribute('aria-label',o[0]);w.onclick=()=>{cr[k]=i;sfx('ui');crUpdate()};r.querySelector('.sws').appendChild(w)});L.appendChild(r)}}
function openCreator(){cr={fur:0,scarf:2,outfit:0,rot:0};buildCreator();crUpdate();$('title').hidden=true;$('slots').hidden=true;$('creator').hidden=false;mode='creator';tStage='creator'}
$('crBack').onclick=()=>{$('creator').hidden=true;$('title').hidden=false;mode='title';applyCos(null);openSlots('new')};
$('crGo').onclick=()=>{S=DEF();S.ch=13;S.x=0;S.z=1;S.cos={fur:cr.fur,scarf:cr.scarf,outfit:cr.outfit};mode='play';begin(true)};
let crDrag=null;cv.addEventListener('pointerdown',e=>{if(mode==='creator')crDrag=e.clientX});addEventListener('pointermove',e=>{if(crDrag!==null&&mode==='creator'){cr.rot+=(e.clientX-crDrag)*.012;crDrag=e.clientX}});addEventListener('pointerup',()=>{crDrag=null});
$('title').addEventListener('pointerdown',e=>{if(tStage==='press')startLoading()});
addEventListener('keydown',e=>{
  {const zm=document.getElementById('zMini');if(zm&&!zm.hidden)return}
  if(mode==='creator'){if(e.code==='Escape')$('crBack').click();else if(e.code==='KeyQ')cr.rot-=.2;else if(e.code==='KeyE')cr.rot+=.2;return}
  if(mode!=='title')return;
  if(tStage==='press'){startLoading();e.preventDefault();return}
  if(tStage==='loading')return;
  if(tStage==='help'){if(e.code==='Escape'||e.code==='Enter'||e.code==='Space'){$('thClose').click();e.preventDefault()}return}
  if(tStage==='slots'){if(e.code==='Escape')$('slBack').click();return}
  if(tStage==='join'){if(e.code==='Escape')$('jBack').click();return}
  {const a=tmAll(),wide=a[0]&&a[0].id==='bLoad'&&tSel===0;if(e.code==='ArrowDown'||e.code==='KeyS'){tmSet(wide?1:Math.min(a.length-1,tSel+3));sfx('ui')}else if(e.code==='ArrowUp'||e.code==='KeyW'){tmSet(a[0].id==='bLoad'&&tSel<=3?0:Math.max(0,tSel-3));sfx('ui')}else if(e.code==='ArrowRight'||e.code==='KeyD'){tmSet(tSel+1);sfx('ui')}else if(e.code==='ArrowLeft'||e.code==='KeyA'){tmSet(tSel-1);sfx('ui')}
  else if(e.code==='Enter'||e.code==='Space'||e.code==='NumpadEnter'){tmAll()[tSel].click();e.preventDefault()}}});
/* Fenster ohne Maus bedienen (Tastatur, TV-Fernbedienung, Controller): Pfeile/WASD wählen den nächsten Knopf in der Richtung, Enter löst ihn aus, Zurück schließt */
const NAVSEL='button,[role=button],input,select,a[href]',NAVBACK={zMini:'',puz:'pClose',menu:'mResume',joinov:'jBack',thelp:'thClose',slots:'slBack',crp:'crBack'};let navP=null,navSc=null,navKb=false;
function uiScope(){const z=document.getElementById('zMini');if(z&&!z.hidden)return z;for(const id of ['puz','menu','joinov','thelp','slots']){const e=$(id);if(!e.hidden)return e}return mode==='creator'?$('crp'):null}
const navList=sc=>[...sc.querySelectorAll(NAVSEL)].filter(e=>!e.disabled&&e.offsetParent!==null&&!e.closest('[hidden]'));
function navFocus(e){if(!e)return;document.body.classList.add('kbd');try{e.focus({preventScroll:true})}catch(x){}try{e.scrollIntoView({block:'nearest',inline:'nearest'})}catch(x){}const r=e.getBoundingClientRect();navP=[r.left+r.width/2,r.top+r.height/2]}
function navNearest(L){if(!L.length)return null;if(!navP)return L.find(e=>e.matches('#tabs .on'))||(mState.shop&&L.find(e=>e.closest('#mcont')))||L.find(e=>e.classList.contains('p'))||L[0];   /* im Laden zuerst die Ware, nicht „Weiterspielen“ */let b=null,bd=1e9;for(const e of L){const r=e.getBoundingClientRect(),d=Math.hypot(r.left+r.width/2-navP[0],r.top+r.height/2-navP[1]);if(d<bd){bd=d;b=e}}return b}
function navAfter(){setTimeout(()=>{const sc=uiScope();if(!sc||!navKb)return;if(sc!==navSc){navSc=sc;navP=null}const L=navList(sc);if(!L.includes(document.activeElement))navFocus(navNearest(L))},80)}
function uiNav(e){const sc=uiScope();if(!sc)return false;if(sc!==navSc){navSc=sc;navP=null}
  const a=document.activeElement,L=navList(sc),cur=L.includes(a)?a:null,txt=!!cur&&(cur.tagName==='SELECT'||(cur.tagName==='INPUT'&&!/^(button|checkbox|radio|range|submit)$/.test(cur.type)));
  if(isBack(e)||(e.code==='Backspace'&&!txt)){const b=$(NAVBACK[sc.id]);if(b)b.click();return true}
  const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0]}[e.code],ok=e.code==='Enter'||e.code==='NumpadEnter';
  if(!dir&&!ok)return false;if(txt&&(ok||dir[0]||/^Key/.test(e.code)))return false;
  if(!cur){navFocus(navNearest(L));return true}
  if(ok){navAfter();if(cur.tagName==='BUTTON'&&e.isTrusted)return false;cur.click();return true}
  const r0=cur.getBoundingClientRect(),cx=r0.left+r0.width/2,cy=r0.top+r0.height/2;let best=null,bs=1e9;
  for(const el of L){if(el===cur)continue;const r=el.getBoundingClientRect(),dx=r.left+r.width/2-cx,dy=r.top+r.height/2-cy,al=dx*dir[0]+dy*dir[1],ac=Math.abs(dx*dir[1])+Math.abs(dy*dir[0]);if(al<4)continue;const sco=al+ac*2.5;if(sco<bs){bs=sco;best=el}}
  if(best){navFocus(best);if(best.parentElement&&best.parentElement.id==='tabs'&&!best.classList.contains('on')){best.click();navAfter()}}   /* Menü-Reiter wechseln gleich beim Markieren */
  else if(dir[1]){const m=sc.querySelector('#mcont')||sc.querySelector('.glass');if(m)m.scrollTop+=dir[1]*90}return true}
addEventListener('keydown',e=>{navKb=true;navAfter();   /* öffnet eine Taste ein Fenster, ist dort gleich ein Knopf markiert */
  if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey)return;if(uiNav(e))e.preventDefault()});
addEventListener('pointerdown',e=>{if(e.isTrusted===false&&e.pointerType==='')return;navKb=false;document.body.classList.remove('kbd');navP=null},true);
addEventListener('pageshow',()=>{});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')saveGame(true)});
addEventListener('pagehide',()=>{if(mode==='play')saveGame(true)});
/* ================= Koop-Mehrspieler (PeerJS, WebRTC) =================
   Zwei Geräte teilen Welt, Gegner, Truhen und Geschichte. Der Gastgeber rechnet die Gegner, der Gast schickt seine Treffer.
   Leben, Inventar und Erfahrung behält jeder selbst; den Geschichtsstand (SHK) gleichen beide laufend ab. Kein Server außer dem PeerJS-Vermittler. */
const SHK=['stage','kr','kw','boss','got','side','sideK','blade','blade2','party','fl','pz','orun','end','ending','ng','hall','sq','mem','trk','cd','chests','herbs'],SHSKIP=new Set(['fl.sk']);
const r2=v=>Math.round(v*100)/100,ESTC=['idle','chase','wind','rec'],EATC=['shot','bite','lunge','howl'];
const MPERR={code:'Bitte den 4-stelligen Code eingeben.',nocode:'Diesen Raum gibt es nicht (mehr).',timeout:'Keine Verbindung – nochmal versuchen.',broker:'Verbindungsdienst nicht erreichbar.',lib:'Online-Bibliothek konnte nicht geladen werden (Internet?).'};
function mpSend(d){const n=MP.net;if(n&&n.conns.size)n.send(d)}
function mkNet(cb){
  const ALPHA='ABCDEFGHJKMNPQRSTUVWXYZ23456789',PRE='zotik2-',MAXG=1;
  const N={role:'',code:'',peer:null,conns:new Map(),busy:false};const libs={};
  const load=(src,ok)=>libs[src]||(libs[src]=new Promise((res,rej)=>{if(ok())return res();const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>{delete libs[src];rej(new Error('lib'))};document.head.appendChild(s)}));
  N.loadPeer=()=>load('https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js',()=>!!window.Peer);
  N.loadQR=()=>load('https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js',()=>!!window.qrcode);
  N.norm=s=>Array.from(String(s||'').toUpperCase()).filter(ch=>ALPHA.includes(ch)).join('').slice(0,4);
  N.link=()=>(u=>window.EasyGamesLink ? EasyGamesLink.share(u) : u)(location.href.split('#')[0]+'#join='+N.code);
  N.congested=()=>{for(const [,c] of N.conns){const dc=c.dataChannel;if(dc&&dc.bufferedAmount>262144)return true}return false};
  const mkCode=()=>{let c='';for(let i=0;i<4;i++)c+=ALPHA[(Math.random()*ALPHA.length)|0];return c};
  function reg(conn,onOpen){
    conn.on('open',()=>{
      if(N.role==='host'){
        if(N.conns.size>=MAXG){try{conn.send({t:'full'})}catch(e){}setTimeout(()=>conn.close(),300);return}
      }
      N.conns.set(conn.peer,conn);cb.onJoin&&cb.onJoin(conn.peer);if(onOpen)onOpen();
    });
    conn.on('data',d=>{if(d&&typeof d==='object')cb.onMsg(conn.peer,d)});
    const gone=()=>{if(N.conns.get(conn.peer)!==conn)return;N.conns.delete(conn.peer);cb.onLeave(conn.peer)};
    conn.on('close',gone);conn.on('error',gone);
  }
  N.host=async function(){
    if(N.busy)return;N.busy=true;N.close(true);
    try{
      await N.loadPeer();
      for(let k=0;k<6&&!N.peer;k++){
        const code=mkCode();
        const ok=await new Promise(res=>{
          const p=new Peer(PRE+code);let done=false;
          p.on('open',()=>{done=true;N.peer=p;N.code=code;N.role='host';res(true)});
          p.on('error',e=>{if(!done){done=true;try{p.destroy()}catch(x){}res(e&&e.type==='unavailable-id'?false:'err')}else cb.onStatus&&cb.onStatus('Verbindung wackelt …')});
        });
        if(ok==='err')throw new Error('broker');
      }
      if(!N.peer)throw new Error('code');
      N.peer.on('connection',reg);N.peer.on('disconnected',()=>{try{N.peer.reconnect()}catch(e){}});
      N.busy=false;return N.code;
    }catch(e){N.busy=false;N.close(true);throw e}
  };
  N.join=async function(code){
    if(N.busy)return;code=N.norm(code);if(code.length!==4)throw new Error('code');N.busy=true;N.close(true);
    try{
      await N.loadPeer();
      await new Promise((res,rej)=>{
        const p=new Peer();let done=false;const fail=m=>{if(done)return;done=true;try{p.destroy()}catch(x){}rej(new Error(m))};setTimeout(()=>fail('timeout'),14000);
        p.on('error',e=>{if(!done)fail(e&&e.type==='peer-unavailable'?'nocode':'broker');else cb.onStatus&&cb.onStatus('Verbindung wackelt …')});
        p.on('open',()=>{N.peer=p;N.role='guest';N.code=code;reg(p.connect(PRE+code,{reliable:true}),()=>{if(done)return;done=true;res()})});
      });
      N.busy=false;
    }catch(e){N.busy=false;N.close(true);throw e}
  };
  N.send=d=>{for(const [,c] of N.conns)if(c.open){try{c.send(d)}catch(e){}}};
  N.close=function(quiet){
    for(const [,c] of N.conns){try{c.close()}catch(e){}}N.conns.clear();
    if(N.peer){try{N.peer.destroy()}catch(e){}}N.peer=null;N.role='';N.code='';
  };
  return N;
}
const mpName=def=>{let n='';try{n=($('cpName')&&$('cpName').value)||($('jName')&&$('jName').value)||localStorage.getItem('zotik2_mpname')||''}catch(e){}n=String(n).trim().slice(0,12);return n||def};
const variantCos=c=>({fur:((c&&c.fur||0)+1)%3,scarf:((c&&c.scarf||0)+1)%3,outfit:((c&&c.outfit||0)+1)%2});
/* ---- Geteilter Geschichtsstand ---- */
function sharedFlat(){const o={};for(const k of SHK){const v=S[k];if(v===undefined)continue;
  if(v&&typeof v==='object'&&!Array.isArray(v)){for(const s in v){const p=k+'.'+s;if(SHSKIP.has(p))continue;const j=JSON.stringify(v[s]);if(j!==undefined)o[p]=j}}else{const j=JSON.stringify(v);if(j!==undefined)o[k]=j}}return o}
function cpIn(o,k,val){const cur=o[k];
  if(Array.isArray(cur)&&Array.isArray(val)){cur.length=0;cur.push(...val)}
  else if(cur&&val&&typeof cur==='object'&&typeof val==='object'&&!Array.isArray(cur)&&!Array.isArray(val)){for(const q in cur)if(!(q in val))delete cur[q];Object.assign(cur,val)}
  else o[k]=val}
function setShared(p,val){const i=p.indexOf('.');if(i<0){cpIn(S,p,val);return}const k=p.slice(0,i),s=p.slice(i+1);if(!S[k]||typeof S[k]!=='object'||Array.isArray(S[k]))S[k]={};cpIn(S[k],s,val)}
function delShared(p){const i=p.indexOf('.');if(i<0){delete S[p];return}const k=p.slice(0,i);if(S[k]&&typeof S[k]==='object')delete S[k][p.slice(i+1)]}
function mpShTick(){const cur=sharedFlat(),out={},del=[];let any=false;
  for(const p in cur)if(MP.base[p]!==cur[p]){out[p]=JSON.parse(cur[p]);any=true}
  for(const p in MP.base)if(!(p in cur)){del.push(p);any=true}
  if(any){MP.base=cur;mpSend({t:'s',d:out,x:del})}}
function afterShared(ch){
  if(ch.includes('party'))syncParty();
  for(const id of S.party){const i=NPC.findIndex(n=>n.id===id);if(i>=0){const n=NPC[i];NPC.splice(i,1);n.P.root.visible=false;n.spr.visible=false}}
  for(const c of chests)c.m.visible=!S.chests[c.id];
  refreshQuest()}
const BADK=new Set(['__proto__','constructor','prototype']);
function mpClean(v,d){d=d||0;if(d>10)return null;if(Array.isArray(v))return v.map(x=>mpClean(x,d+1));if(v&&typeof v==='object'){const o={};for(const k of Object.keys(v))if(!BADK.has(k))o[k]=mpClean(v[k],d+1);return o}return v}
const shOk=p=>{if(typeof p!=='string')return false;const a=p.split('.');return a.length<=2&&SHK.includes(a[0])&&!a.some(s=>BADK.has(s))};
function mpOnShared(m){if(!m||!m.d||typeof m.d!=='object')return;const d0=m.d;m={d:{},x:Array.isArray(m.x)?m.x.filter(shOk):[]};for(const p of Object.keys(d0))if(shOk(p))m.d[p]=mpClean(d0[p]);const ch=[];for(const p in m.d){setShared(p,m.d[p]);ch.push(p)}for(const p of m.x||[]){delShared(p);ch.push(p)}
  const cur=sharedFlat();for(const p of ch){if(p in cur)MP.base[p]=cur[p];else delete MP.base[p]}afterShared(ch)}
/* ---- Zweiter Zotik ---- */
function mkTag(name){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.font='bold 30px Fredoka,sans-serif';x.textAlign='center';x.lineWidth=6;x.strokeStyle='rgba(8,14,40,.85)';x.strokeText(name,128,44);x.fillStyle='#bfe4ff';x.fillText(name,128,44);
  const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthTest:false}));s.scale.set(2,.5,1);s.renderOrder=6;return s}
function mpDropAvatar(){if(MP.rf){scene.remove(MP.rf.root);KEEPX.delete(MP.rf.root);MP.rf=null}if(MP.tag){scene.remove(MP.tag);KEEPX.delete(MP.tag);MP.tag.material.map.dispose();MP.tag.material.dispose();MP.tag=null}if(MP.rn)MP.rn.visible=false}
function mkRemote(name,cos){mpDropAvatar();const f=makeFox(),mp=new Map();
  f.root.traverse(o=>{if(o.isMesh&&o.material){let c=mp.get(o.material);if(!c){c=o.material.clone();mp.set(o.material,c)}o.material=c}});
  const mats={};for(const k in f.mats)mats[k]=mp.get(f.mats[k])||f.mats[k];f.mats=mats;if(f.furMats){const fm={};for(const k in f.furMats)fm[k]=f.furMats[k].map(x=>mp.get(x)||x);f.furMats=fm}applyCosF(f,cos);f.root.visible=false;f.handSword.visible=false;scene.add(f.root);KEEPX.add(f.root);
  const tag=mkTag(name);tag.visible=false;scene.add(tag);KEEPX.add(tag);MP.rf=f;MP.tag=tag;
  return{name,cos,x:0,y:0,z:0,face:0,tx:0,ty:0,tz:0,tf:0,mv:0,a:0,at:0,dash:0,spin:0,dead:false,n:0,hp:100,mh:100,lv:1,busy:false,on:false,seen:false}}
function remoteNaut(){if(!MP.rn){const sv=[naut.spin,naut.ex];MP.rn=makeNaut();MP.rnSpin=naut.spin;MP.rnEx=naut.ex;naut.spin=sv[0];naut.ex=sv[1]}return MP.rn}
function mpAvatar(dt){const r=MP.rp,f=MP.rf;
  if(!r||!f)return;
  if(!r.on||!r.seen){f.root.visible=false;MP.tag.visible=false;if(MP.rn)MP.rn.visible=false;return}
  const k=Math.min(1,dt*14);r.x+=(r.tx-r.x)*k;r.y+=(r.ty-r.y)*k;r.z+=(r.tz-r.z)*k;r.face+=ang(r.face,r.tf)*k;
  if(Math.hypot(r.tx-r.x,r.tz-r.z)>8){r.x=r.tx;r.z=r.tz;r.y=r.ty}
  f.root.position.set(r.x,r.y,r.z);f.root.rotation.y=r.face;f.root.visible=!r.n;
  animFox(f,time,r.dash?0:r.mv,r.a?0:-1);f.body.rotation.set(0,0,0);
  if(r.a){const cm=r.a-1,p=Math.min(1,r.at/ATD[cm]),e=p*p*(3-2*p);
    f.arms[1].rotation.x=cm===2?-3+e*3.6:-2.6+e*3.3;f.arms[1].rotation.z=cm===1?.6-e*1.2:-.5+e;f.body.rotation.y=cm===1?-.7+e*1.4:.7-e*1.4;if(cm===2){f.body.rotation.y=e*Math.PI*2;f.body.position.y=Math.sin(p*Math.PI)*.3}f.arms[0].rotation.x=-1+e}
  else f.arms[1].rotation.z=0;
  if(r.dash){f.body.rotation.x=(time*14)%6.283;f.body.position.y=.35}
  if(r.spin){f.body.rotation.y=(time*11)%6.283;f.arms[1].rotation.x=-1.6;f.arms[0].rotation.x=-1.6}
  if(r.dead){f.body.rotation.z=1.3;f.body.position.y=.2}
  const draw=r.a||r.spin;f.handSword.visible=!!draw;f.backSword.visible=!draw;if(r.e&&!r.mv&&!r.a)XO.remote(f,r.e,r.et,dt);
  if(r.n){const g=remoteNaut();g.visible=true;g.position.set(r.x,r.y+.55+Math.sin(time*3)*.08,r.z);g.rotation.set(0,r.face,0);NMD().animate(g,{f:r.n-1,onWater:false,sub:false,spd:4,turn:0,vy:0,air:r.n===3},dt,time)}
  else if(MP.rn)MP.rn.visible=false;
  MP.tag.visible=true;MP.tag.position.set(r.x,r.y+(r.n?4:2.55),r.z)}
function mpPMsg(){const b=menuOpen||dlg.on||puzOpen;
  return{t:'p',x:r2(pl.x),y:r2(pl.y),z:r2(pl.z),f:r2(pl.face),m:r2(pl.mv),a:pl.atk>=0?pl.combo+1:0,k:r2(pl.atkT),h:pl.dash>0?1:0,s:pl.spin>0?1:0,d:pl.dead?1:0,n:naut.on?naut.f+1:0,hp:Math.round(S.hp),mh:maxHp(),lv:S.lvl,b:b?1:0,e:XO.emoIdx(),et:XO.emoT()}}
function mpOnP(m){const r=MP.rp;if(!r)return;r.e=m.e||0;r.et=m.et||0;r.tx=m.x;r.ty=m.y;r.tz=m.z;r.tf=m.f;r.mv=m.m;r.a=m.a;r.at=m.k;r.dash=m.h;r.spin=m.s;r.dead=!!m.d;r.n=m.n;r.hp=m.hp;r.mh=m.mh;r.lv=m.lv;r.busy=!!m.b;
  if(!r.seen){r.x=m.x;r.y=m.y;r.z=m.z;r.face=m.f;r.seen=true}
  if(MP.role==='guest'&&!MP.wait&&!MP.trav)r.on=true}
function mpHud(){const c=$('coop'),r=MP.rp;if(!MP.on||!r){c.hidden=true;return}c.hidden=false;const t=r.name+' · Lv. '+r.lv;if($('coopN').textContent!==t)$('coopN').textContent=t;$('coopB').style.width=clamp(r.hp/r.mh,0,1)*100+'%';c.classList.toggle('dd',r.dead)}
/* ---- Gegner: Gastgeber rechnet, Gast zeigt ---- */
function espec(e){return{i:e.id,k:e.k,x:r2(e.x),z:r2(e.z),hx:r2(e.hx),hz:r2(e.hz),h:Math.round(e.hp),m:e.max,b:e.boss?1:0,s:e.summoned?1:0,n:e.mini?1:0,st:e.stn,gk:e.gk,w:e.wake,hl:e.hall?1:0,d:e.dead?1:0,aw:e.awake?1:0,f:r2(e.face)}}
function mpSendEl(){if(MP.role!=='host'||!MP.net)return;MP.newE.length=0;mpSend({t:'el',n:curCh,bi:boss?boss.id:0,a:E.map(espec)})}
function mpSpawn(s){if(!ED[s.k])return null;MP.applying=true;let e;try{e=spawnEnemy(s.k,s.x,s.z)}finally{MP.applying=false}
  e.id=s.i;e.hx=s.hx;e.hz=s.hz;e.hp=s.h;e.max=s.m;e.boss=!!s.b;e.summoned=!!s.s;e.mini=!!s.n;if(s.st!==undefined)e.stn=s.st;if(s.gk)e.gk=s.gk;if(s.w)e.wake=s.w;e.hall=s.hl?1:0;e.awake=!!s.aw;e.face=s.f;e.px=s.x;e.pz=s.z;e.pf=s.f;
  if(s.d){e.dead=true;e.dt=1;e.m.root.visible=false;e.tel.visible=false}return e}
function mpApplyEl(m){for(const e of E){scene.remove(e.m.root);scene.remove(e.tel)}E.length=0;boss=null;for(const s of m.a)mpSpawn(s);
  MP.hb=m.bi?E.find(e=>e.id===m.bi)||null:null;boss=MP.hb;MP.wait=false;MP.pendEl=null;if(!boss||!boss.awake)$('boss').hidden=true}
function mpEnemyTick(){const net=MP.net;if(!net)return;
  if(MP.newE.length){const a=MP.newE.filter(e=>E.includes(e)).map(espec);MP.newE.length=0;if(a.length)mpSend({t:'sp',a})}
  if(net.congested())return;
  const r=MP.rp,near=e=>{if(e.boss)return true;if(Math.abs(e.x-pl.x)+Math.abs(e.z-pl.z)<150)return true;return !!(r&&r.on&&Math.abs(e.x-r.x)+Math.abs(e.z-r.z)<150)},a=[];
  for(const e of E){if(!near(e))continue;if(e.dead&&e.dt>1)continue;
    const w=e.st==='wind'&&e.atk,tv=w&&e.tel.visible;
    a.push([e.id,r2(e.x),r2(e.z),r2(e.face),Math.round(e.hp),e.max,Math.max(0,ESTC.indexOf(e.st)),(e.awake?1:0)|(e.dead?2:0)|(tv?4:0),w?EATC.indexOf(e.atk.type):-1,tv?r2(e.tel.position.x):0,tv?r2(e.tel.position.z):0,tv?r2(e.tel.scale.x):0,tv?r2(e.tel.material.opacity):0])}
  mpSend({t:'es',a,bi:boss?boss.id:0})}
function mpOnSnap(m){if(MP.wait||MP.trav)return;let need=false;
  for(const a of m.a){const e=E.find(q=>q.id===a[0]);if(!e){need=true;continue}
    if(a[7]&2){if(!e.dead){e.dead=true;e.dt=.8;e.m.root.visible=false;e.tel.visible=false}continue}
    if(e.dead)resetEnemy(e);
    e.px=a[1];e.pz=a[2];e.pf=a[3];if(Math.hypot(e.px-e.x,e.pz-e.z)>7){e.x=e.px;e.z=e.pz;e.face=e.pf}
    e.max=a[5];const dmg=e.hp-a[4];if(dmg>.5&&!(e.hitT&&time-e.hitT<.5)){dnum(e.x,e.m.root.position.y+1.8*e.d.sc,e.z,Math.round(dmg),'');e.flash=.14;e.barT=4}else if(a[4]<e.hp)e.barT=4;
    e.hp=a[4];e.st=ESTC[a[6]]||'idle';e.awake=!!(a[7]&1);e.atk=a[8]>=0?{type:EATC[a[8]]}:null;
    if(a[7]&4){e.tel.visible=true;e.tel.position.set(a[9],hgt(a[9],a[10])+.12,a[10]);e.tel.scale.setScalar(Math.max(.1,a[11]));e.tel.material.opacity=a[12]}else if(e.tel.visible)e.tel.visible=false}
  const b=m.bi?E.find(e=>e.id===m.bi)||null:null;MP.hb=b;
  if(b&&b.awake&&!b.dead){boss=b;if($('boss').hidden){$('boss').hidden=false;$('bossn').textContent=b.d.name+(b.lv?' · Lv. '+b.lv:'')}}else if(boss&&(!b||!b.awake||b.dead)&&!boss.dummy){if(boss===MP.hbOld||!b){$('boss').hidden=true}boss=b}
  MP.hbOld=b;
  if(need&&MP.t-MP.lastNeed>2){MP.lastNeed=MP.t;mpSend({t:'needEl'})}}
function mpHurt(dmg,fx,fz){mpSend({t:'h',d:Math.round(dmg*10)/10,fx:r2(fx),fz:r2(fz)})}
function puppetEnemy(e,dt){const root=e.m.root,d=e.d,dp=Math.hypot(pl.x-e.x,pl.z-e.z);
  if(e.dead){e.dt+=dt;const dl=e.m.kk?1.1:0;if(dl){KK.drive(e.m.kk,e,0);if(e.dt>dl&&!e.soul){e.soul=1;FXH.soul(e.x,root.position.y+.6*d.sc,e.z,d.col||0xbfd8ff)}}const k=Math.max(0,1-Math.max(0,e.dt-dl)/.8);root.scale.setScalar(Math.max(.001,k)*d.sc);if(dl)root.position.y=(e.y||0)+(1-k)*.5*d.sc;if(e.dt>.8+dl)root.visible=false;return}
  const vis=dp<85||e.boss;if(root.visible!==vis)root.visible=vis;if(!vis)return;
  e.flash=Math.max(0,e.flash-dt);e.fl.material.opacity=e.flash*(e.brk>0?6:2.2);e.barT=Math.max(0,e.barT-dt);e.t+=dt;
  let spd=0;if(e.px!==undefined){const k=Math.min(1,dt*12),ox=e.x,oz=e.z;e.x+=(e.px-e.x)*k;e.z+=(e.pz-e.z)*k;e.face+=ang(e.face,e.pf)*k;spd=Math.min(1,Math.hypot(e.x-ox,e.z-oz)/Math.max(dt,.001)/Math.max(d.spd||4,1))}
  animE(e,spd)}
/* Gastgeber: jeder Gegner jagt den nächsten freien Spieler (Gast als Ziel: Position und Schaden laufen über das Netz) */
function updEnemyMP(e,dt){const r=MP.rp,okL=!dlg.on&&!menuOpen&&!pl.dead,okR=!!(r&&r.on&&!r.busy&&!r.dead);
  if(!okL&&!okR&&!pl.dead&&(dlg.on||menuOpen))return;
  const useR=okR&&(!okL||Math.hypot(r.x-e.x,r.z-e.z)<Math.hypot(pl.x-e.x,pl.z-e.z));
  if(!useR){updEnemy(e,dt);return}
  const sx=pl.x,sz=pl.z,sd=pl.dead;pl.x=r.x;pl.z=r.z;pl.dead=false;MP.tgt=true;
  try{updEnemy(e,dt)}finally{pl.x=sx;pl.z=sz;pl.dead=sd;MP.tgt=false}}
function mpAoe(){for(const a of MP.aoe){if(!pl.dead&&Math.hypot(pl.x-a.x,pl.z-a.z)<a.r)hurtP(a.d,a.x,a.z);const r=MP.rp;if(r&&r.on&&!r.dead&&Math.hypot(r.x-a.x,r.z-a.z)<a.r)mpHurt(a.d,a.x,a.z)}MP.aoe.length=0}
/* ---- Weltwechsel ---- */
function mpWorldChanged(n){if(MP.role==='host'&&MP.net&&MP.on){if(MP.rp)MP.rp.on=false;mpSend({t:'w',n});mpSendEl()}}
function mpFollow(n){MP.wait=true;MP.trav=true;if(MP.rp)MP.rp.on=false;
  const go=()=>{$('fade').style.opacity=1;setTimeout(()=>{if(!(n===curCh&&(n===1||WLD)))switchWorld(n);S.ch=n;pl.x=0;pl.z=9;pl.y=hgt(0,9);pl.face=Math.PI;pl.vx=pl.vz=0;pl.kx=pl.kz=0;dismount();camYaw=pl.face+Math.PI;camTarget.set(pl.x,pl.y+1.5,pl.z);camPos.set(pl.x,pl.y+4,pl.z+8);fel.x=pl.x+2;fel.z=pl.z+2;
    refreshQuest();updateHud();placeParty();curZone='';
    setTimeout(()=>{$('fade').style.opacity=0;const C=CHP[n];banner(n===1?'Lunaris':C.name,n===1?'Dorf am Mondblick':C.sub)},120);
    MP.trav=false;if(MP.pendEl)mpApplyEl(MP.pendEl);mpSend({t:'wr'})},650)};
  go()}
function zoneEvent(z){if(WLD)WLD.zoneEnter(z);else if(z==='cave'){ensureBoss();if(S.stage===5&&lunOpen())setStage(6)}}
function mpToPartner(){const r=MP.rp;if(!r||!r.on)return;let x=r.x+1.4,z=r.z+1.4;if(pBlocked(x,z)){x=r.x;z=r.z}pl.x=x;pl.z=z;pl.y=hgt(x,z);pl.vx=pl.vz=0;placeParty();toggleMenu(false)}
/* ---- Nachrichten ---- */
function mpMsg(id,m){
  switch(m.t){
  case'hello':if(MP.role!=='host')return;MP.rp=mkRemote(String(m.name||'Gast').slice(0,12),variantCos(S.cos));MP.on=true;MP.base=sharedFlat();
    mpSend({t:'wel',S:JSON.parse(JSON.stringify(S)),ch:curCh,x:pl.x,z:pl.z,cos:MP.rp.cos,hcos:S.cos,hn:MP.name,nm:MP.rp.name});mpSendEl();mpMenuRefresh();break;
  case'wel':if(MP.role!=='guest'||MP.on)return;clearTimeout(MP.joinT);mpGuestStart(m);break;
  case'wr':if(MP.role==='host'&&MP.rp){if(!MP.rp.on)toast('👥 '+MP.rp.name+' spielt jetzt mit');MP.rp.on=true;mpMenuRefresh()}break;
  case'p':mpOnP(m);break;
  case's':mpOnShared(m);break;
  case'full':case'busy':if(MP.role==='guest'&&!MP.on){clearTimeout(MP.joinT);$('jErr').textContent=m.t==='full'?'Der Raum ist voll.':'Das Spiel läuft schon.';mpClose();$('jGo').disabled=false}break;
  case'w':if(MP.role==='guest')mpFollow(m.n);break;
  case'el':if(MP.role!=='guest')return;if(MP.trav||curCh!==m.n)MP.pendEl=m;else mpApplyEl(m);break;
  case'sp':if(MP.role!=='guest'||MP.wait||MP.trav)return;for(const s of m.a)if(!E.some(e=>e.id===s.i))mpSpawn(s);break;
  case'es':if(MP.role==='guest')mpOnSnap(m);break;
  case'k':{if(MP.role!=='guest'||MP.wait)return;const e=E.find(q=>q.id===m.i);if(e&&!e.dead)killE(e,true);break}
  case'wk':{if(MP.role!=='guest'||MP.wait)return;const e=E.find(q=>q.id===m.i);if(e&&!e.awake){e.awake=true;sfx('roar');$('boss').hidden=false;$('bossn').textContent=e.d.name;banner(e.d.name,e.d.sub||'');camShake=.6;boss=e;if(e.d.intro)e.d.intro()}break}
  case'ha':if(MP.role==='guest'){for(const e of E)if(e.hall&&!e.dead){e.dead=true;e.dt=.8;e.m.root.visible=false;e.tel.visible=false}}break;
  case'h':if(MP.role==='guest'&&!MP.wait&&!MP.trav)hurtP(m.d,m.fx,m.fz);break;
  case'pr':if(MP.role==='guest'&&!MP.wait&&!MP.trav){MP.applying=true;try{proj(m.x,m.y,m.z,m.vx,m.vz,m.d,true,m.c,m.l)}finally{MP.applying=false}}break;
  case'gp':MP.ghost=true;MP.applying=true;try{proj(m.x,m.y,m.z,m.vx,m.vz,0,false,m.c,m.l)}finally{MP.ghost=false;MP.applying=false}break;
  case'hit':if(MP.role==='host'){const e=E.find(q=>q.id===m.i);if(e&&!e.dead)hurtE(e,m.d,m.kx,m.kz,!!m.c)}break;
  case'zn':if(MP.role==='host')zoneEvent(m.z);break;
  case'needEl':if(MP.role==='host')mpSendEl();break;
  case'sq':if(MP.role==='host')mpSpawnReq(m.a);break;
  case'sk':{const r=MP.rp;if(!r)break;if(m.k===1){fxRing(m.x,m.z,0xffa040,5,.5);emit(m.x,hgt(m.x,m.z)+1,m.z,0xffb050,30,8,.6,.7,0)}else if(m.k===3)emit(m.x,hgt(m.x,m.z)+.5,m.z,0x7dffb2,24,3,1,.7,-3,2);break}
  case'tp':mpToPartner();break;
  }}
function mpLeft(){
  if(MP.role==='host'){const nm=MP.rp?MP.rp.name:'Mitspieler';MP.on=false;MP.rp=null;mpDropAvatar();$('coop').hidden=true;MP.aoe.length=0;toast('👋 '+nm+' hat das Spiel verlassen');mpMenuRefresh()}
  else if(MP.role==='guest'){mpClose();mpToast2('Verbindung zum Gastgeber beendet.');setTimeout(()=>{try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}location.reload()},2600)}}
function mpToast2(t){toast(t);try{banner('Koop beendet',t)}catch(e){}}
function mpClose(){clearTimeout(MP.joinT);if(MP.net){MP.net.close(true);MP.net=null}MP.role='';MP.on=false;MP.rp=null;MP.code='';MP.wait=false;MP.trav=false;MP.aoe.length=0;mpDropAvatar();$('coop').hidden=true}
function mpGuestStart(w){
  MP.on=true;MP.wait=true;MP.trav=false;MP.hname=w.hn;
  S=Object.assign(DEF(),mpClean(w.S));sx();S.cos=mpClean(w.cos)||{};KEY='zotik2_mp_gast';
  initAudio();mode='play';tStage='';$('title').hidden=true;$('joinov').hidden=true;$('hud').hidden=false;$('creator').hidden=true;applyCos(S.cos);
  switchWorld(S.ch||1);
  pl.x=w.x+1.6;pl.z=w.z+1.6;if(blocked(pl.x,pl.z)){pl.x=w.x;pl.z=w.z}pl.y=hgt(pl.x,pl.z);pl.face=Math.PI;pl.dead=false;pl.vx=pl.vz=0;pl.kx=pl.kz=0;camYaw=pl.face+Math.PI;camTarget.set(pl.x,pl.y+1.5,pl.z);camPos.set(pl.x,pl.y+4,pl.z+8);
  if(S.combat)try{localStorage.setItem('zotik.combat',S.combat)}catch(e){}setCombat(combatMode());sndOn=S.snd!==false;if(master)master.gain.value=sndOn?.85:0;$('mSound').textContent=sndOn?'🔊 Ton an':'🔇 Ton aus';
  fel.x=pl.x+2;fel.z=pl.z+2;syncParty();for(const c of chests)c.m.visible=!S.chests[c.id];
  MP.rp=mkRemote(w.hn,w.hcos);MP.rp.x=MP.rp.tx=w.x;MP.rp.z=MP.rp.tz=w.z;MP.base=sharedFlat();
  curZone='';refreshQuest();updateHud();rebuildMates();
  $('fade').style.opacity=1;setTimeout(()=>{$('fade').style.opacity=0},60);
  setTimeout(()=>banner('Koop','Du spielst bei '+w.hn),500);
  mpSend({t:'wr'})}
async function mpHost(){
  if(MP.net||MP.busy)return;if(WLD&&WLD.cave)return toast('In der Echogrotte kann kein Koop-Raum geöffnet werden.');MP.busy=true;MP.name=mpName('Zotik');try{localStorage.setItem('zotik2_mpname',MP.name)}catch(e){}
  const net=mkNet({onMsg:mpMsg,onLeave:mpLeft,onStatus:m=>toast(m)});
  try{const code=await net.host();MP.net=net;MP.role='host';MP.code=code;MP.on=false;MP.base=sharedFlat();
    net.loadQR().then(()=>{if(MP.net!==net)return;const q=qrcode(0,'M');q.addData(net.link());q.make();MP.qr=q.createDataURL(5,0);mpMenuRefresh()}).catch(()=>{})}
  catch(e){net.close(true);toast(MPERR[e.message]||MPERR.broker)}
  MP.busy=false;mpMenuRefresh()}
async function mpJoin(code,name){
  const err=$('jErr');err.textContent='';MP.name=name;try{localStorage.setItem('zotik2_mpname',name)}catch(e){}
  const net=mkNet({onMsg:mpMsg,onLeave:mpLeft,onStatus:()=>{}});$('jGo').disabled=true;MP.net=net;
  try{await net.join(code);MP.role='guest';net.send({t:'hello',name,v:1});
    MP.joinT=setTimeout(()=>{if(!MP.on){err.textContent='Der Gastgeber antwortet nicht.';mpClose();$('jGo').disabled=false}},9000)}
  catch(e){net.close(true);MP.net=null;err.textContent=MPERR[e.message]||MPERR.broker;$('jGo').disabled=false}}
/* ---- Menü (Reiter „Koop") und Beitritt ---- */
function coopHTML(){
  if(MP.role==='guest')return `<h3>Koop</h3><div class="row"><span>✅ Du spielst bei <b>${esc(MP.hname||'Gastgeber')}</b></span></div><p style="color:var(--dim);font-size:13px">Geschichte, Welt und Gegner gehören dem Gastgeber. Der Spielstand des Gastes wird nicht gespeichert; Fortschritt der Geschichte landet im Spielstand des Gastgebers.</p><button class="cpb" id="cpTp">📍 Zum Gastgeber springen</button> <button class="cpb" id="cpLeave">🚪 Spiel verlassen</button>`;
  if(MP.role==='host'){
    const g=MP.on&&MP.rp?`<div class="row"><span>✅ <b>${esc(MP.rp.name)}</b> spielt mit (Lv. ${MP.rp.lv})</span></div><button class="cpb" id="cpTp">📍 Zu ${esc(MP.rp.name)} springen</button> `:`<p style="color:var(--dim);font-size:13px">Warte auf einen Mitspieler …</p>`;
    return `<h3>Koop · Raum offen</h3><div class="cpcode">${MP.code}</div><div class="qr">${MP.qr?`<img alt="QR-Code" src="${MP.qr}">`:''}</div><p style="color:var(--dim);font-size:13px">📱 Auf dem anderen Gerät im Titelmenü „Mitspielen“ wählen und den Code eintippen – oder den QR-Code scannen.</p>${g}<button class="cpb" id="cpCopy">🔗 Link kopieren</button> <button class="cpb" id="cpClose">🔒 Raum schließen</button>`}
  let n='';try{n=localStorage.getItem('zotik2_mpname')||''}catch(e){}
  return `<h3>Koop · Zu zweit spielen</h3><p style="color:var(--dim);font-size:13px">Öffne einen Raum: Ein zweites Gerät koppelt sich per Code oder QR-Code, ist mit in deiner Welt und spielt die Geschichte mit dir durch. Der zweite Zotik sieht etwas anders aus.</p><input id="cpName" class="cpin" maxlength="12" placeholder="Dein Name (Zotik)" value="${esc(n)}"> <button class="cpb" id="cpHost">🏠 Raum öffnen</button>`}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function coopBind(){const b=id=>$(id);
  if(b('cpHost'))b('cpHost').onclick=()=>mpHost();
  if(b('cpClose'))b('cpClose').onclick=()=>{mpClose();renderMenu('coop')};
  if(b('cpLeave'))b('cpLeave').onclick=()=>{mpClose();try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}location.reload()};
  if(b('cpTp'))b('cpTp').onclick=()=>mpToPartner();
  if(b('cpCopy'))b('cpCopy').onclick=()=>{const l=MP.net?MP.net.link():'';try{navigator.clipboard.writeText(l);toast('🔗 Link kopiert')}catch(e){toast(l)}}}
function mpMenuRefresh(){if(menuOpen&&mState.tab==='coop'&&!mState.shop)renderMenu('coop')}
$('jBack').onclick=()=>{$('joinov').hidden=true;tStage='menu'};
$('jGo').onclick=()=>{initAudio();const code=$('jCode').value;mpJoin(code,mpName('Gast'))};
$('jCode').addEventListener('input',e=>{e.target.value=String(e.target.value).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4)});
$('jCode').addEventListener('keydown',e=>{if(e.code==='Enter')$('jGo').click()});
function openJoin(code){tStage='join';$('joinov').hidden=false;$('jErr').textContent='';$('jGo').disabled=false;if(code)$('jCode').value=code;try{if(!$('jName').value)$('jName').value=localStorage.getItem('zotik2_mpname')||''}catch(e){}if(!TOUCH)setTimeout(()=>$('jCode').focus(),50)}
$('bJoin').onclick=()=>{initAudio();openJoin()};
function mpAutoJoin(){const m=/join=([A-Za-z0-9]{4})/.exec(location.hash||'');if(m&&tStage==='menu'){openJoin(m[1].toUpperCase());if(MP.net)return;$('jGo').click()}}

/* ---- Takt ---- */
function mpTick(dt){if(!MP.net||!MP.on)return;MP.t+=dt;
  if(MP.sq.length){const a=MP.sq.splice(0).map(q=>({k:q.k,x:r2(q.x),z:r2(q.z),stn:q.stn,gk:q.gk,wake:q.wake,b:q.boss?1:0,n:q.mini?1:0,s:q.summoned?1:0,st:q.st}));mpSend({t:'sq',a})}
  MP.pa+=dt;if(MP.pa>.066){MP.pa=0;mpSend(mpPMsg())}
  MP.sa+=dt;if(MP.sa>.25){MP.sa=0;mpShTick()}
  if(MP.role==='host'){MP.ea+=dt;if(MP.ea>.1){MP.ea=0;mpEnemyTick()}}
  MP.ha+=dt;if(MP.ha>.3){MP.ha=0;mpHud()}
  mpAvatar(dt)}
function dummyE(k,x,z){const nop=()=>{},e={dummy:true,k,d:ED[k]||{},x,z,hx:x,hz:z,y:0,hp:1,max:1,face:0,dead:true,boss:false,id:0,m:{root:{visible:false,scale:{setScalar:nop},position:{set:nop}}},tel:{visible:false},fl:{material:{opacity:0}}};
  if(MP.on&&!MP.quiet)MP.sq.push(e);return e}
function mpSpawnReq(a){for(const r of a){if(!ED[r.k]||E.some(q=>!q.dead&&q.k===r.k&&q.stn===r.stn))continue;
  const e=spawnEnemy(r.k,r.x,r.z);if(r.stn!==undefined)e.stn=r.stn;if(r.gk)e.gk=r.gk;if(r.wake)e.wake=r.wake;if(r.b)e.boss=true;if(r.n)e.mini=true;if(r.s)e.summoned=true;if(r.st)e.st=r.st;
  if(e.boss)boss=e}}

/* =====================================================================
   Erweiterung nach den Vorbildern Kingdom Hearts und Lufia 2
   (Mechaniken, keine geschützten Namen):
   Befehlsleiste, Zielerfassung, Reaktionsbefehle, Team-Angriffe, Rissform,
   Ausrüstung + IP-Leiste, Seelenbegleiter Felli, Werkzeug-Ruinen, Echogrotte.
   Plan und Annahmen: docs/WEB_KH_LUFIA_PLAN.md (Repo zotik)
   ===================================================================== */
var X={lock:null,rx:null,rxCd:0,q:[],buff:{shield:0,mana:0},form:{on:0,k:0},fe:{cd:1,hcd:10,t:null},tcd:0,bombs:[],hook:null,push:{t:0,o:null},deck:{sub:null,sel:0,dirty:true,t:0},caveLeaving:false,fromCave:false,ruinT:0};
var OB=[];
const inCave=()=>!!(S.cave&&S.cave.run);
function sx(){if(!S.gear)S.gear={w:'',a:'',c:''};if(!S.inv)S.inv={};if(!S.inv.w_schl&&S.fl&&(S.fl.rb2||(S.cd&&S.cd[2]&&S.cd[2].fin)))S.inv.w_schl=1;if(!S.felli)S.felli={lv:1,xp:0,on:1};if(!S.tools)S.tools=[];if(S.tool==null)S.tool=0;if(!S.cave)S.cave={best:0,f:1,seed:1};if(!S.items)S.items={ether:0,fruit:0};
  for(const k of ['ip','rg','tg','fk'])if(S[k]==null)S[k]=0;if(!S.obst)S.obst={};
  for(const [n,t] of Object.entries(CH_TOOL))if(chDone(+n)&&!S.tools.includes(t))S.tools.push(t)}
/* ---------------- Ausrüstung ---------------- */
const GEAR={
 w_mond:{n:'Mondsichel',s:'w',atk:6,ip:{n:'Mondsichel',c:60,f:'crescent'},p:120,tier:1},
 w_dorn:{n:'Dornenschwert',s:'w',atk:12,ip:{n:'Dornenwirbel',c:80,f:'thornspin'},p:500,tier:3},
 w_glut:{n:'Glutklinge',s:'w',atk:20,ip:{n:'Flammenschnitt',c:90,f:'flame'},p:1100,tier:6},
 w_stern:{n:'Sternenklinge',s:'w',atk:30,ip:{n:'Sternenfall',c:120,f:'starfall'},p:2000,tier:9},
 w_maer:{n:'Erzählerklinge',s:'w',atk:38,crit:.05,ip:{n:'Weltenschnitt',c:150,f:'worldcut'},rare:1},
 w_ur:{n:'Uralte Klinge',s:'w',atk:42,ip:{n:'Weltenschnitt',c:150,f:'worldcut'},rare:1},
 w_schl:{n:'Splitterschlüssel',s:'w',get atk(){return 14+6*kernN()},crit:.04,mp:20,ip:{n:'Splitterstrahl',c:110,f:'keybeam'},key:1},
 a_wander:{n:'Wanderweste',s:'a',def:6,hp:20,ip:{n:'Schutzschild',c:60,f:'shield'},p:100,tier:1},
 a_rinde:{n:'Rindenpanzer',s:'a',def:11,hp:50,ip:{n:'Wurzelgriff',c:70,f:'roots'},p:260,tier:2},
 a_koralle:{n:'Korallenmantel',s:'a',def:16,hp:90,ip:{n:'Gezeitenheilung',c:90,f:'tide'},p:800,tier:5},
 a_frost:{n:'Frostharnisch',s:'a',def:21,hp:140,ip:{n:'Eiswall',c:100,f:'icewall'},p:1300,tier:7},
 a_stern:{n:'Sternenrobe',s:'a',def:26,hp:200,mp:40,ip:{n:'Astralfeld',c:120,f:'astral'},p:2600,tier:10},
 a_ur:{n:'Uralter Harnisch',s:'a',def:32,hp:300,ip:{n:'Unverwundbar',c:160,f:'invuln'},rare:1},
 c_mond:{n:'Mondring',s:'c',mp:30,ip:{n:'Manastrom',c:80,f:'manastrom'},p:150,tier:1},
 c_amul:{n:'Fuchsamulett',s:'c',crit:.06,ip:{n:'Zweiter Atem',c:140,f:'fullheal'},p:300,tier:2},
 c_glocke:{n:'Kapselglocke',s:'c',felli:1.5,ip:{n:'Felli-Ruf',c:60,f:'fellicall'},tier:4},
 c_glueck:{n:'Glücksring',s:'c',luck:1,ip:{n:'Splitterregen',c:100,f:'shardrain'},tier:8},
 c_ur:{n:'Uralter Ring',s:'c',crit:.1,mp:60,ip:{n:'Rissecho',c:120,f:'riftecho'},rare:1},
 /* Kopf (k) und Hände (h) ohne IP-Technik, dafür günstiger; zweiter Schmuckplatz (d) nimmt Schmuck-Teile */
 k_kappe:{n:'Wanderkappe',s:'k',def:3,hp:10,p:80,tier:1},k_rinde:{n:'Rindenhelm',s:'k',def:6,hp:25,p:220,tier:2},k_koralle:{n:'Korallenreif',s:'k',def:9,hp:40,mp:15,p:600,tier:5},
 k_frost:{n:'Frosthelm',s:'k',def:12,hp:70,p:1000,tier:7},k_stern:{n:'Sternendiadem',s:'k',def:15,hp:90,mp:25,crit:.02,p:2100,tier:10},k_ur:{n:'Urkrone',s:'k',def:19,hp:120,crit:.03,rare:1},
 h_leder:{n:'Lederhandschuhe',s:'h',atk:2,p:90,tier:1},h_dorn:{n:'Dornenhandschuhe',s:'h',atk:4,crit:.02,p:380,tier:3},h_glut:{n:'Glutfäustlinge',s:'h',atk:7,hp:20,p:900,tier:6},
 h_stern:{n:'Sternenhandschuhe',s:'h',atk:10,mp:15,crit:.03,p:1700,tier:9},h_ur:{n:'Uralte Handschuhe',s:'h',atk:13,crit:.05,rare:1}};
const kernN=()=>{let k=0;for(let i=2;i<=8;i++)if(S.fl&&S.fl['rb'+i])k++;return k};
const SLOTN={w:'Waffe',a:'Rüstung',c:'Schmuck',d:'Schmuck 2',k:'Kopf',h:'Hände'},IPMAX=200,SLOTS=['w','k','a','h','c','d'],sType=k=>k==='d'?'c':k;
const gearSet=()=>inCave()?S.cave.run.gear:(S.gear||{});
const invSet=()=>inCave()?S.cave.run.inv:(S.inv||{});
/* Set-Boni: passende Teile ergänzen sich (2 Teile / 3 Teile), ein volles Set stärkt zusätzlich die Gefährten */
const SETS={mond:{n:'Mondpfad',em:'🌙',p:['w_mond','a_wander','c_mond'],b2:{hp:30},b3:{atk:4,mp:20,hp:30}},
 wald:{n:'Waldläufer',em:'🌿',p:['w_dorn','a_rinde','c_amul'],b2:{def:3},b3:{atk:6,crit:.05,def:3}},
 gezeit:{n:'Gezeitenflamme',em:'🔥',p:['w_glut','a_koralle','a_frost','c_glocke'],b2:{hp:60},b3:{atk:8,mp:30,hp:60}},
 stern:{n:'Sternenhimmel',em:'⭐',p:['w_stern','a_stern','c_glueck'],b2:{mp:40},b3:{atk:12,crit:.06,mp:40}},
 ur:{n:'Urzeit',em:'🗿',p:['w_ur','w_maer','a_ur','c_ur'],b2:{atk:6,hp:60},b3:{atk:14,def:6,crit:.08,hp:60}}};
const SETSL={w:'Waffe',a:'Rüstung',c:'Schmuck'};
function setCnt(g,sk){let n=0;for(const s of ['w','a','c'])if(SETS[sk].p.includes(g[s]))n++;return n}
function setBon(g,k){g=g||gearSet();let v=0;for(const sk in SETS){const n=setCnt(g,sk),d=SETS[sk];if(n>=3)v+=d.b3[k]||0;else if(n>=2)v+=d.b2[k]||0}return v}
const setFull=()=>{const g=gearSet();let n=0;for(const sk in SETS)if(setCnt(g,sk)>=3)n++;return n};
const grpBon=()=>.05*setFull();
function gsum(k){const g=gearSet();let v=0;for(const s of SLOTS){const d=GEAR[g[s]];if(d&&d[k])v+=k==='atk'||k==='def'||k==='hp'?Math.round(d[k]*(1+.15*((!inCave()&&S.up&&S.up[g[s]])||0))):d[k]}return v+setBon(g,k)}
const upTag=id=>!inCave()&&S.up&&S.up[id]?' <b style="color:var(--gold)">+'+S.up[id]+'</b>':'';   /* Verstärkung aus der Schmiede */
const magV=()=>(1+.1*(S.mag||0))*(1+.06*skR('arc'));   /* Zauberkunde aus dem Magieladen */
/* ---- Fähigkeitenbaum: je Stufe ein Punkt, Rang r kostet r Punkte, jederzeit kostenlos neu verteilbar (in der Echogrotte ruht er) ---- */
const SKT={str:['💪','Stärke','+4 % Angriff je Rang'],vit:['❤️','Zähigkeit','+6 % Leben je Rang'],mind:['🔷','Geist','+8 % Mana je Rang'],prec:['🎯','Präzision','+2 % kritische Treffer je Rang'],arc:['✨','Zauberkraft','+6 % Zauberschaden je Rang'],leap:['⤴','Sprungkraft','+5 % Sprunghöhe je Rang · ab Rang 3 Doppelsprung']};
function skR(k){return S.cave&&S.cave.run?0:((S.sk&&S.sk[k])||0)}
function skSpent(){let a=0;for(const k in SKT){const r=(S.sk&&S.sk[k])||0;a+=r*(r+1)/2}return a}
function skFree(){return Math.max(0,S.lvl-1-skSpent())}
function skHTML(){const f=skFree();let h=`<h3>🌟 Fähigkeitenbaum</h3><div class="row"><span>Freie Punkte<br><small style="color:var(--dim)">Je Stufe ein Punkt. Rang 1 kostet 1 Punkt, Rang 2 zwei … Rang 5 fünf.</small></span><span><b style="color:var(--gold)">${f}</b> ${skSpent()?'<button class="cpb" data-skr="1">Neu verteilen</button>':''}</span></div>`;
  for(const k in SKT){const d=SKT[k],r=(S.sk&&S.sk[k])||0;h+=`<div class="row"><span>${d[0]} ${d[1]} <b style="color:var(--gold)">${'●'.repeat(r)}${'○'.repeat(5-r)}</b><br><small style="color:var(--dim)">${d[2]}</small></span><span>${r>=5?'gemeistert':`<button class="cpb" data-sk="${k}" ${f<r+1?'disabled':''}>Rang ${r+1} (${r+1} P.)</button>`}</span></div>`}return h}
function skBind(c){c.querySelectorAll('[data-sk]').forEach(b=>b.onclick=()=>{const k=b.dataset.sk;S.sk=S.sk||{};const r=S.sk[k]||0;if(r>=5||skFree()<r+1)return;S.sk[k]=r+1;sfx('level');toast(`${SKT[k][0]} ${SKT[k][1]} Rang ${r+1}`);saveGame(true);renderMenu('skills')});
  c.querySelectorAll('[data-skr]').forEach(b=>b.onclick=()=>{S.sk={};S.hp=Math.min(S.hp,maxHp());S.mp=Math.min(S.mp,maxMp());sfx('ui');toast('🌟 Alle Punkte sind wieder frei');saveGame(true);renderMenu('skills')})}
function usePhoenix(){if(pl.dead||dlg.on)return;if(!(S.items.phoenix>0)){toast('Kein Phönix-Trank');return}const ko=CMP.filter(a=>a.ko);if(!ko.length){toast('Kein Gefährte ist gefallen');return}S.items.phoenix--;for(const a of ko)cmpRevive(a,.6);sfx('heal');toast('🔥 Phönix-Trank: deine Gefährten sind zurück');X.deck.dirty=true}
function giveGear(id,quiet){const d=GEAR[id];if(!d)return;const I=invSet();I[id]=(I[id]||0)+1;const g=gearSet();if(!g[d.s])g[d.s]=id;else if(d.s==='c'&&!g.d&&g.c!==id)g.d=id;else if(S.autoEq&&!inCave())autoEquip(S.autoEq,true);X.deck.dirty=true;if(!quiet){toast(`🛡️ ${d.n} erhalten (${SLOTN[d.s]})`);sfx('level')}}
function equip(id,slot){const d=GEAR[id],I=invSet();if(!d||!I[id])return;const g=gearSet();let sl=slot&&sType(slot)===d.s?slot:d.s;if(sl==='c'&&!slot&&g.c&&g.c!==id&&!g.d&&I[id]>0&&false)sl='d';if(sl==='d'&&g.c===id&&I[id]<2)g.c='';if(sl==='c'&&g.d===id&&I[id]<2)g.d='';g[sl]=id;S.hp=Math.min(S.hp,maxHp());S.mp=Math.min(S.mp,maxMp());sfx('ui');X.deck.dirty=true}
/* Automatisch ausrüsten: probiert alle Kombinationen aus dem Besitz durch (inkl. Set-Boni) und nimmt die beste nach Ziel */
const AEM={best:['⚖️','Beste Werte'],atk:['⚔️','Angriff'],def:['🛡️','Abwehr'],mp:['🔷','Magie']};
function aeScore(g,m){const t=k=>{let v=0;for(const s of SLOTS)v+=gv(g[s],k);return v+setBon(g,k)};const a=t('atk'),d=t('def'),h=t('hp'),mp=t('mp'),c=t('crit')*100;
  return m==='atk'?a*3+c*2+h/40:m==='def'?d*3+h/12+a*.3:m==='mp'?mp*2+a*.8+h/40+c:a*2+d*1.6+h/14+mp/3+c*1.5}
function autoEquip(m,quiet){const I=invSet(),own=t=>['',...Object.keys(I).filter(k=>GEAR[k]&&GEAR[k].s===t&&I[k]>0)],g=gearSet();let best=null,bs=-1e9;
  const W=own('w'),A=own('a'),C=own('c');for(const w of W)for(const a of A)for(const c of C){const x={w,a,c},sc=aeScore(x,m)+(w?.01:0)+(a?.01:0)+(c?.01:0);if(sc>bs){bs=sc;best=x}}
  if(!best)return;const pk=(t,not)=>{let b='',q=-1e9;for(const id of own(t)){if(id&&id===not&&I[id]<2)continue;const sc=aeScore({[t]:id},m)+(id?.01:0);if(sc>q){q=sc;b=id}}return b};
  best.k=pk('k');best.h=pk('h');best.d=pk('c',best.c);if(best.d&&best.d===best.c&&I[best.c]<2)best.d='';
  const ch=SLOTS.some(s=>(g[s]||'')!==(best[s]||''));Object.assign(g,best);S.hp=Math.min(S.hp,maxHp());S.mp=Math.min(S.mp,maxMp());X.deck.dirty=true;sfx(ch?'level':'ui');if(!quiet)toast(ch?'✨ Automatisch ausgerüstet: '+AEM[m][1]:'Schon die beste Ausrüstung ('+AEM[m][1]+')')}
function loSave(i){if(inCave())return;S.lo=S.lo||{};const g=gearSet();S.lo[i]={};for(const q of SLOTS)S.lo[i][q]=g[q]||'';sfx('ui');toast('💾 Vorlage '+i+' gespeichert')}
function loLoad(i){const l=S.lo&&S.lo[i];if(!l||inCave())return;const I=invSet(),g=gearSet();for(const s of SLOTS)g[s]=l[s]&&I[l[s]]>0?l[s]:'';S.hp=Math.min(S.hp,maxHp());S.mp=Math.min(S.mp,maxMp());X.deck.dirty=true;sfx('ui');toast('📂 Vorlage '+i+' geladen')}
function unequipAll(){const g=gearSet();for(const q of SLOTS)g[q]='';S.hp=Math.min(S.hp,maxHp());S.mp=Math.min(S.mp,maxMp());X.deck.dirty=true;sfx('ui')}
function unequip(s){gearSet()[s]='';S.hp=Math.min(S.hp,maxHp());S.mp=Math.min(S.mp,maxMp());sfx('ui');X.deck.dirty=true}
/* ---------------- Gauges ---------------- */
const formOk=k=>k===0?!!(S.orun||S.blade2):k===1?chDone(6):!!(chDone(7)&&S.party&&S.party.length>=2);
const formAtk=()=>X.form.on>0?(X.form.k===0?1.6:X.form.k===2?1.35:1.15):1;
const formSpd=()=>X.form.on>0?(X.form.k===0?1.25:1.1):1;
const formMp=c=>X.form.on>0&&X.form.k===1?0:c;
function gAdd(k,v){if(k==='rg'){if(!formOk(0)||X.form.on>0)return;S.rg=Math.min(100,S.rg+v)}else if(k==='tg'){if(!S.party.length)return;S.tg=Math.min(100,S.tg+v)}else if(k==='ip'){if(!gearSet().w&&!gearSet().a&&!gearSet().c)return;S.ip=Math.min(IPMAX,S.ip+v)}}
const tgAdd=v=>gAdd('tg',v);
function extOnHit(e,dmg){gAdd('rg',2.4);gAdd('tg',1.6);gAdd('ip',.9);
  /* Schlüsselschlag: mit dem Splitterschlüssel endet die Kombo in Splitterstrahlen, je Kernsplitter ein Strahl mehr */
  if(gearSet().w==='w_schl'&&pl.combo>=2&&!X.keyWave){X.keyWave=1;const n=3+kernN(),r=4+kernN()*.35;sfx('crit');camShake=Math.max(camShake,.3);fxRing(pl.x,pl.z,0xbfe8ff,r,.5);fxRing(pl.x,pl.z,0xffe27a,r*.6,.35);
    for(let i=0;i<n;i++){const a=pl.face+(i/n)*6.283,x=pl.x+Math.sin(a)*r*.8,z=pl.z+Math.cos(a)*r*.8;later(i*.06,()=>{emit(x,hgt(x,z)+.8,z,0xffe27a,10,4,.5,.6,3);for(const o of E){if(o.dead||o===e)continue;if(Math.hypot(o.x-x,o.z-z)<2.2+o.rad)hurtE(o,atkV()*(.6+.06*kernN()),Math.sin(a),Math.cos(a),false)}})}
    S.mp=Math.min(maxMp(),S.mp+2+kernN());gAdd('ip',4)}
  if(X.form.on>0&&X.form.k===0&&pl.combo===2&&!X.formWave){X.formWave=1;fxRing(pl.x,pl.z,0xb070ff,3.8,.4);emit(pl.x,pl.y+1,pl.z,0xb070ff,20,6,.5,.6);for(const o of E){if(o.dead||o===e)continue;if(Math.hypot(o.x-pl.x,o.z-pl.z)<3.8+o.rad)hurtE(o,atkV()*.8,0,0,false)}}}
function extDmgIn(d){d*=1-Math.min(.6,gsum('def')/100);if(X.buff.shield>0)d*=.5;return Math.max(1,Math.round(d))}
function extHurt(d){gAdd('ip',100*d/maxHp()*1.5);gAdd('rg',1)}
function extKill(e,remote){gAdd('rg',4);gAdd('tg',5);
  if(S.felli&&S.felli.on)felliXp((e.d.xp||10)*.35);if(e.boss||Math.random()<.2)fel.joy=Math.max(fel.joy,1.7);
  const luck=gsum('luck');if(luck)drop(e.x,e.z,'shard',1+(Math.random()*3|0));
  if(Math.random()<.05+(luck?.04:0)){S.items.fruit++;toast('🍐 Kristallfrucht gefunden (Felli-Futter)')}}
/* ---------------- Zielerfassung ---------------- */
/* Höhe eines Gegners (einmal gemessen, bei noch ladenden Modellen später nachgemessen) */
const _tb=new T.Box3(),_tb2=new T.Box3();function tallOf(e){if(e._hh&&(e._hh>2||time<e._ht))return e._hh;_tb.makeEmpty();e.m.root.updateMatrixWorld(true);e.m.root.traverse(o=>{if(!o.isMesh||o.isSprite||!o.visible||!o.geometry||(o.material&&o.material.transparent))return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();_tb2.copy(g.boundingBox).applyMatrix4(o.matrixWorld);_tb.union(_tb2)});const h=_tb.isEmpty()?0:_tb.max.y-e.m.root.position.y;e._hh=Math.max(h,1.9*(e.d.sc||1));e._ht=time+1;return e._hh}
let retic=null;
function mkRetic(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.strokeStyle='#ffd45a';x.lineWidth=5;x.beginPath();x.arc(32,32,22,0,7);x.stroke();x.fillStyle='#ff5a6e';for(let i=0;i<4;i++){x.save();x.translate(32,32);x.rotate(i*Math.PI/2);x.beginPath();x.moveTo(0,-30);x.lineTo(-6,-20);x.lineTo(6,-20);x.fill();x.restore()}
  const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthTest:false}));s.scale.set(1.3,1.3,1);s.renderOrder=7;s.visible=false;scene.add(s);KEEPX.add(s);return s}
const lockable=e=>!e.dead&&!e.dummy&&(!e.boss||e.awake)&&Math.hypot(e.x-pl.x,e.z-pl.z)<26;
/* Wie Kingdom Hearts: erfasst wird das Ziel, das am besten vor der Kamera liegt; erneut drücken = nächstes Ziel rechts davon (nur eins: aus);
   ohne Gegner in Reichweite setzt die Taste die Kamera hinter Zotik zurück. Seitlich wischen / rechten Stick schnippen wechselt zum Ziel auf der Seite. */
const camFwd=()=>Math.atan2(-Math.sin(camYaw),-Math.cos(camYaw));
const lockScore=e=>Math.hypot(e.x-pl.x,e.z-pl.z)+Math.abs(ang(camFwd(),Math.atan2(e.x-pl.x,e.z-pl.z)))*7;
function lockCycle(){const c=E.filter(lockable);
  if(!c.length){X.lock=null;X.deck.dirty=true;camRecT=time+.4;camIn=time;return}
  if(!X.lock||!c.includes(X.lock)){X.lock=c.sort((a,b)=>lockScore(a)-lockScore(b))[0];sfx('ui');X.deck.dirty=true;return}
  if(c.length<2){lockOff();sfx('ui');return}
  lockSide(1)}
function lockSide(dir){const cur=X.lock;if(!cur)return;const base=Math.atan2(cur.x-pl.x,cur.z-pl.z);let best=null,bv=99;
  for(const e of E){if(e===cur||!lockable(e))continue;let d=-ang(base,Math.atan2(e.x-pl.x,e.z-pl.z))*dir;if(d<=0)d+=Math.PI*2;const v=d+Math.hypot(e.x-pl.x,e.z-pl.z)*.02;if(v<bv){bv=v;best=e}}
  if(best){X.lock=best;sfx('ui');X.deck.dirty=true}}
function lockOff(){X.lock=null;X.deck.dirty=true}
const lockTgt=r=>X.lock&&!X.lock.dead&&Math.hypot(X.lock.x-pl.x,X.lock.z-pl.z)<r?X.lock:null;
/* ---------------- Reaktionsbefehle ---------------- */
function findRx(){if(pl.dead||naut.on||dlg.on||X.hook)return null;let best=null,bp=0;
  for(const e of E){if(e.dead||e.dummy)continue;const d=Math.hypot(e.x-pl.x,e.z-pl.z);
    if(e.st==='wind'&&e.atk){const ty=e.atk.type;
      if(ty==='howl'&&d<(e.atk.r||13)+1&&bp<4){best={k:'jump',n:'Mondsprung',e};bp=4}
      else if((ty==='bite'||ty==='lunge')&&d<5.5*Math.max(1,e.d.sc*.7)&&bp<3){best={k:'counter',n:'Konter',e};bp=3}}
    if(e.ay>.8&&!e.boss&&!e.dummy&&d<8&&bp<2.8){best={k:'aerial',n:'Luftfinale',e};bp=2.8}
    if(e.brk>.5&&!e.dummy&&d<5+e.rad&&bp<2.5){best={k:'smash',n:'Durchschlag',e};bp=2.5}
    if(!e.boss&&e.hp<e.max*.22&&d<4+e.rad&&bp<1){best={k:'finish',n:'Finisher',e};bp=1}}
  if(bp<2)for(const p of projs){if(!p.hostile||p.ghost)continue;const dx=pl.x-p.x,dz=pl.z-p.z,d=Math.hypot(dx,dz);if(d<4.5&&(dx*p.vx+dz*p.vz)>0){best={k:'reflect',n:'Reflektor',p};bp=2;break}}
  return best}
function doReaction(){const r=X.rx;if(!r||X.rxCd>0||pl.dead)return false;X.rxCd=.5;X.rx=null;sfx('crit');camShake=.35;
  const host=MP.role!=='guest';
  if(r.k==='counter'||r.k==='jump'||r.k==='finish'||r.k==='smash'||r.k==='aerial'){const e=r.e;if(!e||e.dead)return false;const a=Math.atan2(e.x-pl.x,e.z-pl.z);pl.face=a;pl.iframes=Math.max(pl.iframes,r.k==='jump'?1.4:.7);
    const d=Math.hypot(e.x-pl.x,e.z-pl.z),st=Math.max(0,d-1.6-e.rad);pl.x+=Math.sin(a)*st;pl.z+=Math.cos(a)*st;
    if(host){e.st='rec';e.rt=r.k==='jump'?1.8:1.3;e.atk=null;e.dash=null;e.tel.visible=false}
    const m=r.k==='finish'?e.hp/Math.max(1,atkV())+1:r.k==='jump'?2.8:r.k==='smash'?3.6:r.k==='aerial'?3.2:2.4;if(r.k==='aerial'){e.avy=-18;e.ay=Math.min(e.ay,3);camShake=.5;if(!MP.on)slowT=Math.max(slowT,.5)}if(r.k==='smash'){e.brk=0;e.bg=0;if(!MP.on)slowT=Math.max(slowT,.7);camShake=.6;fxRing(e.x,e.z,0xffd45a,8,.7);setTimeout(()=>{if(!e.dead)fxRing(e.x,e.z,0xffffff,5,.4)},180)}hurtE(e,atkV()*m,Math.sin(a),Math.cos(a),true);
    fxRing(e.x,e.z,0xffe08a,r.k==='jump'?6:3.5,.5);emit(e.x,e.m.root.position.y+1,e.z,0xffe08a,30,7,.6,.7);
    if(r.k==='jump')for(const o of E){if(o!==e&&!o.dead&&Math.hypot(o.x-e.x,o.z-e.z)<6)hurtE(o,atkV()*1.2,0,0,false)}
    gAdd('ip',r.k==='finish'?20:8);gAdd('rg',6);gAdd('tg',6);
    banner('▲ '+r.n,'');setTimeout(()=>$('banner').classList.remove('on'),700)}
  else if(r.k==='reflect'){const p=r.p;if(!projs.includes(p))return false;p.hostile=false;p.vx*=-1.4;p.vz*=-1.4;p.dmg=atkV()*2.2;p.life=1.6;p.hit=new Set();p.ghost=false;pl.iframes=Math.max(pl.iframes,.4);emit(p.x,p.y,p.z,0xffe08a,16,4,.4,.6);gAdd('ip',6)}
  X.deck.dirty=true;return true}
/* ---------------- Team-Angriffe ---------------- */
const TEAM={lyra:{n:'Sternenregen',em:'🌠'},nia:{n:'Pfeilhagel',em:'🏹'},rovan:{n:'Schildsturm',em:'🛡️'}};
const later=(t,fn)=>X.q.push({t,fn});
function teamCenter(){const t=lockTgt(30)||nearestEnemy(14,0);return t?[t.x,t.z]:[pl.x+Math.sin(pl.face)*4,pl.z+Math.cos(pl.face)*4]}
/* Beistand im Echtzeitkampf (Regeln und Freischaltung: beistand.js, gleiche wie im Rundenkampf) */
function beistand(k){if(!bOn(S,k)||pl.dead||dlg.on||naut.on&&!seaFightOn())return;const b=BEI[k];if(b.mp&&S.mp<b.mp){toast('Zu wenig Mana');return}
  if(k==='focus'){const T0=E.filter(e=>!e.dead&&Math.hypot(e.x-pl.x,e.z-pl.z)<24).sort((a,c)=>Math.hypot(a.x-pl.x,a.z-pl.z)-Math.hypot(c.x-pl.x,c.z-pl.z)).slice(0,3);if(!T0.length){toast('Kein Ziel in Reichweite');return}S.mp-=b.mp;banner('🎯 Zielfeuer',T0.length+' Ziele');sfx('skill1');
    T0.forEach((e,i)=>{later(.1,()=>fxRing(e.x,e.z,0xff6a6a,1.6,.8));for(let r=0;r<2;r++)later(.5+i*.15+r*.4,()=>{if(e.dead)return;const an=Math.atan2(e.x-pl.x,e.z-pl.z);proj(pl.x,pl.y+1.3,pl.z,Math.sin(an)*30,Math.cos(an)*30,atkV()*.85,false,0xffd070,1);projs[projs.length-1].tg=e})})}
  else if(k==='summon'){if(X.sumT>time)return;S.mp-=b.mp;X.sumT=time+40;X.sum={t:8,a:Math.random()*6,n:0};banner('🌫️ '+b.n,'Ein Verbündeter erscheint');sfx('skill2');const h=Math.round(maxHp()*.25);S.hp=Math.min(maxHp(),S.hp+h);dnum(pl.x,pl.y+2.3,pl.z,'+'+h,'h');
    if(!X.sumM){X.sumM=new T.Mesh(new T.SphereGeometry(.45,12,10),new T.MeshBasicMaterial({color:0xbfe8ff,transparent:true,opacity:.8}));X.sumM.add(glow(0xbfe8ff,3,0,0,0,.6));scene.add(X.sumM)}X.sumM.visible=true}
  else if(k==='attr'){if(S.tg<100){toast('🤝 Teamleiste noch nicht voll');return}S.tg=0;X.deck.dirty=true;banner('💥 '+b.n,'Große Attraktion');sfx('crit');camShake=.7;pl.iframes=Math.max(pl.iframes,2);
    for(let i=0;i<3;i++)later(.3+i*.45,()=>{fxRing(pl.x,pl.z,[0xffe27a,0xff9a6a,0xbfe8ff][i],5+i*5,.6);sfx('skill2');for(const e of E)if(!e.dead&&Math.hypot(e.x-pl.x,e.z-pl.z)<18)hurtE(e,atkV()*1.6,e.x-pl.x,e.z-pl.z,true,['light','fire','storm'][i])});later(1.5,()=>{const h=Math.round(maxHp()*.3);S.hp=Math.min(maxHp(),S.hp+h);dnum(pl.x,pl.y+2.3,pl.z,'+'+h,'h')})}}
animObjs.push({fn(){const s=X.sum;if(!s||!X.sumM)return;const dt=Math.min(.1,time-(s.l||time));s.l=time;s.t-=dt;s.a+=dt*1.6;X.sumM.position.set(pl.x+Math.cos(s.a)*2.2,pl.y+2+Math.sin(time*3)*.2,pl.z+Math.sin(s.a)*2.2);s.n-=dt;
  if(s.n<=0){s.n=.8;const e=nearestEnemy(16,0);if(e){const an=Math.atan2(e.x-X.sumM.position.x,e.z-X.sumM.position.z);proj(X.sumM.position.x,X.sumM.position.y,X.sumM.position.z,Math.sin(an)*28,Math.cos(an)*28,atkV()*.7,false,0xbfe8ff,1)}}
  if(s.t<=0){X.sum=null;X.sumM.visible=false}}});
function teamAttack(id){if(!S.party.includes(id))return;if(S.tg<100){toast('🤝 Teamleiste noch nicht voll');return}if(pl.dead||dlg.on||naut.on)return;
  const a=CMP.find(c=>c.id===id);S.tg=0;X.tmul=LF().bondMul(id,1);X.tmulT=3;LF().motif(id);pl.iframes=Math.max(pl.iframes,1.4);sfx('level');banner('🤝 '+TEAM[id].n,PARTY[id].n+' & Zotik');X.deck.dirty=true;
  const [cx,cz]=teamCenter();
  if(id==='lyra'){for(let i=0;i<12;i++)later(i*.13,()=>{const r=Math.random()*6,an=Math.random()*6.283,x=cx+Math.cos(an)*r,z=cz+Math.sin(an)*r;fxRing(x,z,0xc8e0ff,2.8,.35);emit(x,hgt(x,z)+.5,z,0xffe8a0,14,5,.5,.6);sfx('shard');for(const e of E){if(!e.dead&&Math.hypot(e.x-x,e.z-z)<2.8+e.rad)hurtE(e,atkV()*1.3,0,0,false,'light')}});
    later(1.7,()=>{const h=Math.round(maxHp()*.25);S.hp=Math.min(maxHp(),S.hp+h);dnum(pl.x,pl.y+2.3,pl.z,'+'+h,'h');sfx('heal')})}
  else if(id==='nia'){const sx0=a?a.x:pl.x,sz0=a?a.z:pl.z;for(let i=0;i<18;i++)later(i*.06,()=>{const t=E.filter(e=>!e.dead&&Math.hypot(e.x-cx,e.z-cz)<10);const tg=t.length?t[i%t.length]:null,tx=tg?tg.x:cx+(Math.random()-.5)*6,tz=tg?tg.z:cz+(Math.random()-.5)*6,an=Math.atan2(tx-sx0,tz-sz0);proj(sx0,hgt(sx0,sz0)+1.3,sz0,Math.sin(an)*30,Math.cos(an)*30,atkV()*.9,false,0xffc860,1)})}
  else if(id==='rovan'){const an=Math.atan2(cx-pl.x,cz-pl.z);pl.face=an;pl.dx=Math.sin(an);pl.dz=Math.cos(an);pl.dash=.5;pl.iframes=Math.max(pl.iframes,1);
    later(.15,()=>{for(const e of E){if(e.dead)continue;const dx=e.x-pl.x,dz=e.z-pl.z,along=dx*Math.sin(an)+dz*Math.cos(an),off=Math.abs(dx*Math.cos(an)-dz*Math.sin(an));if(along>-1&&along<10&&off<2.6+e.rad)hurtE(e,atkV()*2.6,Math.sin(an),Math.cos(an),true)}fxRing(pl.x,pl.z,0xd0c0a0,4,.4);camShake=.5});
    X.buff.shield=Math.max(X.buff.shield,6);toast('🛡️ Schildwall: halber Schaden (6 s)')}
  if(a){a.cd=2.5}}
/* ---------------- Rissform ---------------- */
let formGlow=null;const FORMC=[0xb070ff,0xffe27a,0x7affc8];
function formStart(k){if(k==null)k=S.fk||0;if(!formOk(k)){if(!formOk(0))return toast('⟡ Noch keine Verwandlung (Orun besiegen)');k=0}
  if(X.form.on>0)return;if(S.rg<100)return toast('⟡ Rissleiste noch nicht voll');if(pl.dead||dlg.on||naut.on)return;
  S.rg=0;S.fk=k;X.form={on:18,k};pl.iframes=Math.max(pl.iframes,1);sfx('level');camShake=.5;
  const c=FORMC[k]||0xffe27a;fxRing(pl.x,pl.z,c,6,.6);emit(pl.x,pl.y+1,pl.z,c,60,8,1,.9,-2,3);banner(k===0?'⟡ Rissform':k===2?'🤝 Bundform':'✦ Sternform',k===0?'Kraft des Kerns: stärkere Hiebe, Schockwellen':k===2?'Die Gefährten kämpfen mit: Salven, Heilung, mehr Kraft':'Zauber kosten kein Mana, dreifacher Lichtstoß');X.bundT=0;
  if(!formGlow){formGlow=glow(0xffffff,3.2,0,1.1,0,.55);fox.root.add(formGlow)}formGlow.material.color.setHex(c);formGlow.visible=true;fox.root.scale.setScalar(1.12);auraL.color.setHex(c);X.deck.dirty=true}
function formEnd(){X.form.on=0;if(formGlow)formGlow.visible=false;fox.root.scale.setScalar(1);auraL.color.setHex(0xffd6a0);X.deck.dirty=true;toast('Die Verwandlung endet')}
/* ---------------- IP-Techniken ---------------- */
function aoe(x,z,r,m,col,cr,el){fxRing(x,z,col,r,.5);MFX.circle(x,hgt(x,z),z,col,r*.8,.6);MFX.flare(x,hgt(x,z)+1,z,col,r,.3);emit(x,hgt(x,z)+1,z,col,30,7,.6,.7);for(const e of E){if(!e.dead&&Math.hypot(e.x-x,e.z-z)<r+e.rad)hurtE(e,atkV()*m,(e.x-x)/r,(e.z-z)/r,!!cr,el)}}
function stun(r,t){if(MP.role==='guest')return;for(const e of E){if(e.dead||Math.hypot(e.x-pl.x,e.z-pl.z)>r)continue;e.st='rec';e.rt=t;e.atk=null;e.dash=null;e.tel.visible=false}}
function ipUse(i){const s=['w','a','c'][i],id=gearSet()[s],d=GEAR[id];if(!d){toast('Kein '+SLOTN[s]+'-Teil ausgerüstet');return}const ip=d.ip;
  if(S.ip<ip.c){toast(`IP: ${Math.floor(S.ip)} / ${ip.c} für ${ip.n}`);return}if(pl.dead||dlg.on||naut.on)return;S.ip-=ip.c;sfx('skill2');banner('IP · '+ip.n,'');X.deck.dirty=true;
  const t=lockTgt(30)||nearestEnemy(12,0);if(t)pl.face=Math.atan2(t.x-pl.x,t.z-pl.z);const fx=Math.sin(pl.face),fz=Math.cos(pl.face);
  switch(ip.f){
    case'crescent':for(const o of [-.3,0,.3]){const a=pl.face+o;proj(pl.x+Math.sin(a),pl.y+1,pl.z+Math.cos(a),Math.sin(a)*26,Math.cos(a)*26,atkV()*2.2,false,0xe8f0ff,1.2)}break;
    case'thornspin':aoe(pl.x,pl.z,5,2.4,0x7adf5a,0,'nature');break;
    case'flame':for(let k=1;k<=4;k++)later(k*.06,()=>aoe(pl.x+fx*k*1.8,pl.z+fz*k*1.8,2.4,1.1,0xff7a2a,0,'fire'));break;
    case'starfall':{const [cx,cz]=t?[t.x,t.z]:[pl.x+fx*5,pl.z+fz*5];for(let k=0;k<8;k++)later(k*.12,()=>{const a=Math.random()*6.283,r=Math.random()*5,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;MFX.starfall(x,hgt(x,z),z,0xffe27a,.3,()=>aoe(x,z,2.4,1.6,0xffe27a,0,'light'))});break}
    case'keybeam':{MFX.circle(pl.x,pl.y,pl.z,0x7ad0ff,3,1);for(let k=1;k<=8;k++)later(k*.05,()=>{const x=pl.x+fx*k*1.8,z=pl.z+fz*k*1.8;MFX.burstShards(x,hgt(x,z)+1,z,k%2?0x8ad8ff:0xb89aff,.5);aoe(x,z,2,2.4,0x7ad0ff,true,'light')});camShake=.3;break}
    case'worldcut':for(let k=1;k<=7;k++)later(k*.04,()=>aoe(pl.x+fx*k*2,pl.z+fz*k*2,2.2,2.2,0xff9af0,true,'light'));break;
    case'shield':X.buff.shield=Math.max(X.buff.shield,8);MFX.heal(pl.x,pl.y,pl.z,0x8ab8ff);toast('🛡️ Halber Schaden (8 s)');break;
    case'roots':stun(7,3);aoe(pl.x,pl.z,7,.6,0x9a7a3a);break;
    case'tide':{MFX.heal(pl.x,pl.y,pl.z,0x6ad8ff);const h=Math.round(maxHp()*.5);S.hp=Math.min(maxHp(),S.hp+h);dnum(pl.x,pl.y+2.3,pl.z,'+'+h,'h');sfx('heal');break}
    case'icewall':pl.iframes=Math.max(pl.iframes,4);MFX.burstShards(pl.x,pl.y+1,pl.z,0xbfefff,1.2);MFX.heal(pl.x,pl.y,pl.z,0x9ae8ff);emit(pl.x,pl.y+1,pl.z,0xaee8ff,40,4,1,.8);toast('❄️ Unverwundbar (4 s)');break;
    case'astral':MFX.heal(pl.x,pl.y,pl.z,0xc8b0ff);S.mp=maxMp();X.buff.mana=8;toast('✦ Mana voll, Mana fließt (8 s)');break;
    case'invuln':pl.iframes=Math.max(pl.iframes,6);MFX.heal(pl.x,pl.y,pl.z,0xffe08a);toast('🛡️ Unverwundbar (6 s)');break;
    case'fullheal':MFX.heal(pl.x,pl.y,pl.z,0xffb0d0);S.hp=maxHp();sfx('heal');dnum(pl.x,pl.y+2.3,pl.z,'MAX','h');break;
    case'manastrom':MFX.heal(pl.x,pl.y,pl.z,0x6a9aff);S.mp=maxMp();sfx('heal');break;
    case'fellicall':aoe(fel.x,fel.z,4.5,felliDmg()*4/Math.max(1,atkV()),0x9be05a);break;
    case'shardrain':drop(pl.x,pl.z,'shard',12+S.lvl);break;
    case'riftecho':aoe(pl.x,pl.z,6,3,0xb070ff,true);break;
  }}
/* ---------------- Zauber & Items ---------------- */
pl.cd.s4=0;pl.cd.s5=0;
function spellHeal(){if(pl.dead||dlg.on||naut.on||pl.cd.s4>0)return;const c=formMp(30);if(S.mp<c){toast('Zu wenig Mana');return}S.mp-=c;pl.cd.s4=3;const h=Math.round(maxHp()*.4);S.hp=Math.min(maxHp(),S.hp+h);sfx('heal');dnum(pl.x,pl.y+2.3,pl.z,'+'+h,'h');emit(pl.x,pl.y+.5,pl.z,0x9affc8,30,3,1,.7,-3,2);MFX.heal(pl.x,pl.y,pl.z,0x9affc8)}
function useEther(){if(pl.dead||dlg.on||pl.cd.s5>0)return;if(!(S.items.ether>0)){toast('Kein Äther');return}if(S.mp>=maxMp()){toast('Mana ist schon voll');return}S.items.ether--;pl.cd.s5=1.5;const m=Math.round(maxMp()*.6);S.mp=Math.min(maxMp(),S.mp+m);sfx('heal');dnum(pl.x,pl.y+2.3,pl.z,'+'+m+' MP','x')}
SKS.push({em:'💚',n:'Mondheilung',s:'Heilung',f:()=>spellHeal(),cd:'s4',cdt:3,mp:30},{em:'🔷',n:'Äther',s:'Äther',f:()=>useEther(),cd:'s5',cdt:1.5,mp:0,cnt:()=>S.items.ether});
for(const [id,fn,sh] of [['thorn',artThorn,'Ranke'],['gust',artGust,'Wirbel'],['frost',artFrost,'Frost'],['bolt',artBolt,'Blitz'],['star',artStar,'Sterne']]){const a=ARTS.find(x=>x.id===id);SKS.push({em:a.em,get n(){return (chDone(a.ch)?'':'🔒 ')+a.n},s:sh,f:()=>fn(),cd:id,cdt:a.cd,mp:a.mp})}   /* Riss-Zauber auch im Fähigkeiten-Knopf des Handys */
/* ---------------- Seelenbegleiter Felli ---------------- */
const FST=[['Moosling',1],['Blütling',5],['Dornling',10],['Waldgeist',15],['Hainwächter',20]];const felliStages=a=>a.forEach((n,i)=>FST[i]=[n,SOUL_LV[i]]);
const fStage=()=>{const lv=S.felli?S.felli.lv:1;let s=0;FST.forEach((f,i)=>{if(lv>=f[1])s=i});return s};
const fNeed=()=>18+S.felli.lv*S.felli.lv*5;
const felliDmg=()=>(4+S.felli.lv*2.4)*(fStage()>=3?1.5:1)*(fStage()>=4?1.3:1)*LF().soulMul()*(gsum('felli')||1);
let fParts=null,fShown=-1;
function felliLook(){if(!fParts){fParts=[];const b=felli.body;
    const pet=new T.Group();for(let i=0;i<6;i++){const a=i/6*6.283,m=mk(G.sph0,M(0xffa8d8,{e:0x5a1a40,ei:.6}),Math.cos(a)*.3,.62,Math.sin(a)*.3,.11,.05,.11,false);pet.add(m)}b.add(pet);fParts.push(pet);
    const th=new T.Group();for(let i=0;i<7;i++){const a=i/7*6.283,m=mk(G.cone0,M(0x3a7a2a),Math.cos(a)*.33,.3,Math.sin(a)*.33,.06,.22,.06,false);m.rotation.set(Math.sin(a)*1.2,0,-Math.cos(a)*1.2);th.add(m)}b.add(th);fParts.push(th);
    const cr=new T.Group();cr.add(mk(G.oct,M(0x9affd8,{e:0x4affb0,ei:1.6}),0,.86,0,.09,.14,.09,false));cr.add(glow(0x9affd8,1.6,0,.86,0,.8));b.add(cr);fParts.push(cr)}
  const s=fStage();if(s===fShown)return;fShown=s;fParts.forEach((p,i)=>p.visible=s>=i+1);felli.root.scale.setScalar(1+s*.18)}
function felliXp(v){const f=S.felli;if(!f||f.lv>=20)return;f.xp+=v;let up=0;while(f.lv<20&&f.xp>=fNeed()){f.xp-=fNeed();f.lv++;up++}
  if(up){const st=fStage();toast(`🌿 Felli erreicht Stufe ${f.lv}`);emit(fel.x,hgt(fel.x,fel.z)+.6,fel.z,0x9be05a,30,4,.8,.6,-2,2);
    const ev=FST.findIndex(q=>q[1]===f.lv);if(ev>0){banner('Felli entwickelt sich!',FST[ev][0]);sfx('level')}felliLook()}}
function feed(k){const f=S.felli,tab={potion:['potions',15,'Heiltrank'],ether:['ether',30,'Äther'],fruit:['fruit',90,'Kristallfrucht'],shards:['shards',25,'50 Splitter']}[k];if(!tab)return;
  if(f.lv>=20){toast('Felli ist schon auf der höchsten Stufe');return}
  if(k==='potion'){if(S.potions<1)return toast('Keine Heiltränke');S.potions--}else if(k==='shards'){if(S.shards<50)return toast('Zu wenig Splitter');S.shards-=50}else{if(!(S.items[k]>0))return toast('Nichts davon im Gepäck');S.items[k]--}
  const fv=LF().fav(k),fx=tab[1]*(fv?2:1);sfx('pick');toast(`🌿 Felli frisst: ${tab[2]} (+${fx} EP${fv?' · Lieblingsessen!':''})`);felliXp(fx);saveGame(true)}
function extFelli(dt,frozen){felliLook();const f=S.felli;let t=X.fe.t;
  if(frozen||!f||!f.on||pl.dead||naut.on){X.fe.t=null;updateFelli(dt);return}
  if(!t||t.dead||Math.hypot(t.x-pl.x,t.z-pl.z)>14){t=null;let bd=12;for(const e of E){if(e.dead||e.dummy||(e.boss&&!e.awake))continue;const d=Math.hypot(e.x-pl.x,e.z-pl.z);if(d<bd){bd=d;t=e}}X.fe.t=t}
  X.fe.cd-=dt;X.fe.hcd-=dt;
  if(fStage()>=1&&X.fe.hcd<=0&&S.hp<maxHp()*.7){X.fe.hcd=14;const h=Math.round(maxHp()*.06+f.lv);S.hp=Math.min(maxHp(),S.hp+h);dnum(pl.x,pl.y+2.3,pl.z,'+'+h,'h');emit(fel.x,hgt(fel.x,fel.z)+.5,fel.z,0xffa8d8,16,2,.8,.5,-2,2)}
  if(!t){updateFelli(dt);return}
  fel.t+=dt;const d=Math.hypot(t.x-fel.x,t.z-fel.z),rr=1.2+t.rad;
  if(d>rr){const sp=Math.min(d*3,8.5);fel.x+=(t.x-fel.x)/d*sp*dt;fel.z+=(t.z-fel.z)/d*sp*dt}
  else if(X.fe.cd<=0){X.fe.cd=Math.max(1,2.2-f.lv*.05);const dm=felliDmg();
    if(fStage()>=2){for(const e of E){if(!e.dead&&Math.hypot(e.x-fel.x,e.z-fel.z)<3+e.rad)hurtE(e,dm,0,0,false,LF().soulEl())}fxRing(fel.x,fel.z,0x7adf5a,3,.35)}else hurtE(t,dm,0,0,false,LF().soulEl());
    emit(t.x,hgt(t.x,t.z)+.7,t.z,0x9be05a,10,3,.4,.5);gAdd('tg',.6)}
  const hop=Math.abs(Math.sin(fel.t*10))*.4;felli.root.position.set(fel.x,hgt(fel.x,fel.z)+hop,fel.z);felli.root.rotation.y=Math.atan2(t.x-fel.x,t.z-fel.z);felli.body.scale.set(1+hop*.2,1-hop*.15,1+hop*.2)}
/* ---------------- Werkzeuge & Hindernisse ---------------- */
const TOOLS={hook:{n:'Enterhaken',em:'🪝'},bomb:{n:'Bombe',em:'💣'},fire:{n:'Feuerstab',em:'🔥'},ice:{n:'Eisstab',em:'❄️'}};
const CH_TOOL={2:'hook',3:'bomb',4:'fire',5:'ice'};
const OBNEED={crack:'bomb',thorn:'fire',torch:'fire',water:'ice',post:'hook'};
const OBNAME={crack:'Rissmauer',thorn:'Dornenranken',torch:'Fackel',water:'Wasser',post:'Pfosten',block:'Schiebeblock',gate:'Tor',deep:'Tiefes Wasser',wall:'Mauer',plate:'Druckplatte'};
const obPass=o=>o.t==='plate'||(o.done&&(o.t==='crack'||o.t==='thorn'||o.t==='gate'||o.t==='water'));
function obBlk(x,z){if(!OB||!OB.length)return false;for(let i=0;i<OB.length;i++){const o=OB[i];if(obPass(o))continue;if(Math.abs(x-o.x)<o.hw+.35&&Math.abs(z-o.z)<o.hd+.35)return true}return false}
const ruinOut=(x,z)=>Math.abs(x)>13||z<333||z>368;
function obSave(o){o.done=true;S.obst[o.id]=1}
function toolNext(){if(!S.tools.length)return toast('Noch kein Werkzeug');S.tool=(S.tool+1)%S.tools.length;const t=TOOLS[S.tools[S.tool]];toast(`${t.em} ${t.n} gewählt`);sfx('ui');X.deck.dirty=true}
function obAhead(range,types){const fx=Math.sin(pl.face),fz=Math.cos(pl.face);let best=null,bd=1e9;
  for(const o of OB){if(o.done||!types.includes(o.t))continue;const dx=o.x-pl.x,dz=o.z-pl.z,along=dx*fx+dz*fz,off=Math.abs(dx*fz-dz*fx);if(along>-.5&&along<range+Math.max(o.hw,o.hd)&&off<Math.max(o.hw,o.hd)+1.2&&along<bd){bd=along;best=o}}return best}
function useTool(pick){if(pl.dead||dlg.on||naut.on||X.tcd>0||X.hook)return;if(!S.tools.length)return toast('Noch kein Werkzeug – Werkzeuge gibt es als Belohnung für Kapitel 2 bis 5');
  let id=pick||S.tools[S.tool];
  if(!pick){const o=obAhead(9,['crack','thorn','torch','water','post']);if(o&&OBNEED[o.t]&&S.tools.includes(OBNEED[o.t]))id=OBNEED[o.t]}
  if(!S.tools.includes(id))return;S.tool=S.tools.indexOf(id);X.tcd=.6;X.deck.dirty=true;const fx=Math.sin(pl.face),fz=Math.cos(pl.face);
  if(id==='bomb'){const x=pl.x+fx*1.3,z=pl.z+fz*1.3,m=new T.Group();m.add(mk(G.sph,M(0x2a2a3a,{m:.4,r:.4}),0,.35,0,.35,.35,.35,false));m.add(glow(0xff7a2a,1.2,0,.8,0,.8));m.position.set(x,hgt(x,z),z);scene.add(m);X.bombs.push({x,z,t:1.3,m});sfx('ui')}
  else if(id==='fire'||id==='ice'){const col=id==='fire'?0xff7a2a:0x9ae8ff;sfx(id==='fire'?'skill1':'skill2');let hit=null;
    for(let s=.8;s<10;s+=.5){const x=pl.x+fx*s,z=pl.z+fz*s;emit(x,hgt(x,z)+1,z,col,1,.5,.35,.5);
      const o=OB.find(o=>!obPass(o)&&Math.abs(x-o.x)<o.hw+.3&&Math.abs(z-o.z)<o.hd+.3);if(o){hit=o;break}
      const e=E.find(e=>!e.dead&&Math.hypot(e.x-x,e.z-z)<e.rad+.4);if(e){if(!e.boss)stunOne(e,id==='ice'?3:1.6);hurtE(e,atkV()*1.2,fx,fz,false);break}
      if(blocked(x,z))break}
    if(hit){if(id==='fire'&&hit.t==='thorn'){obSave(hit);burnFx(hit);toast('🔥 Die Ranken verbrennen')}
      else if(id==='fire'&&hit.t==='torch'&&!hit.lit){hit.lit=1;S.obst[hit.id]=1;litFx(hit);torchCheck(hit.grp)}
      else if(id==='ice'&&hit.t==='water'){obSave(hit);freezeFx(hit);toast('❄️ Das Wasser gefriert – du kannst darüber gehen')}
      else if(hit.t!=='wall'&&hit.t!=='block')toast(id==='fire'?'🔥 Das brennt nicht':'❄️ Das gefriert nicht')}}
  else if(id==='hook'){const fxx=fx,fzz=fz;let best=null,bd=14;for(const o of OB){if(o.t!=='post')continue;const dx=o.x-pl.x,dz=o.z-pl.z,d=Math.hypot(dx,dz);if(d<2||d>bd)continue;if((dx*fxx+dz*fzz)/d<.75)continue;bd=d;best=o}
    if(!best){const tg=E.find(e=>{if(e.dead||e.boss)return false;const dx=e.x-pl.x,dz=e.z-pl.z,d=Math.hypot(dx,dz);return d<9&&d>.5&&(dx*fxx+dz*fzz)/d>.8});if(tg){stunOne(tg,2.5);sfx('dodge');toast('🪝 Getroffen – betäubt!');return}toast('🪝 Kein Pfosten in Reichweite');return}const d=Math.hypot(best.x-pl.x,best.z-pl.z),ux=(best.x-pl.x)/d,uz=(best.z-pl.z)/d;
    X.hook={tx:best.x-ux*.95,tz:best.z-uz*.95,ux,uz,line:hookLine(best)};pl.face=Math.atan2(ux,uz);pl.iframes=Math.max(pl.iframes,.6);sfx('dodge')}}
function stunOne(e,t){if(MP.role==='guest')return;if(e.st==='idle'&&!e.boss)e.first=true;e.st='rec';e.rt=t;e.atk=null;e.dash=null;e.tel.visible=false;emit(e.x,e.m.root.position.y+1,e.z,0xaee8ff,14,2,.6,.6)}
function hookLine(o){const g=new T.Mesh(G.cyl0,new T.MeshBasicMaterial({color:0xd0c0a0}));g.visible=false;scene.add(g);return g}
function burnFx(o){emit(o.x,hgt(o.x,o.z)+1,o.z,0xff7a2a,50,5,1,.9,-2,2);o.m.visible=false}
function litFx(o){if(o.fl)o.fl.visible=true;emit(o.x,hgt(o.x,o.z)+2,o.z,0xffb04a,20,3,.6,.6,-2,1);sfx('pick')}
function freezeFx(o){o.m.material=M(0xd8f4ff,{e:0x6ab0e0,ei:.4,r:.2});emit(o.x,hgt(o.x,o.z)+.3,o.z,0xd8f4ff,40,3,.8,.7)}
function gateOpen(g){if(g.done)return;obSave(g);sfx('quest');toast('🚪 Ein Tor öffnet sich');g.m.visible=false;emit(g.x,hgt(g.x,g.z)+1.5,g.z,0xd0c0a0,30,4,.8,.8)}
function torchCheck(grp){const ts=OB.filter(o=>o.t==='torch'&&o.grp===grp);if(ts.every(o=>o.lit)){const g=OB.find(o=>o.t==='gate'&&o.grp===grp);if(g)gateOpen(g)}}
function plateCheck(){for(const p of OB){if(p.t!=='plate')continue;const on=OB.some(b=>b.t==='block'&&Math.hypot(b.x-p.x,b.z-p.z)<.8);if(on!==!!p.on){p.on=on;p.m.position.y=hgt(p.x,p.z)+(on?.02:.08);if(on){sfx('pick');const ps=OB.filter(o=>o.t==='plate'&&o.grp===p.grp);if(ps.every(o=>o.on)){const g=OB.find(o=>o.t==='gate'&&o.grp===p.grp);if(g)gateOpen(g)}}}}}
function updTools(dt){X.tcd=Math.max(0,X.tcd-dt);
  for(let i=X.bombs.length-1;i>=0;i--){const b=X.bombs[i];b.t-=dt;b.m.children[1].material.opacity=.5+Math.sin(b.t*30)*.4;if(b.t>0)continue;scene.remove(b.m);X.bombs.splice(i,1);sfx('roar');camShake=.4;for(const e of E)if(!e.dead&&!e.boss&&Math.hypot(e.x-b.x,e.z-b.z)<3.5+e.rad)stunOne(e,2.5);aoe(b.x,b.z,3.5,2,0xffa040);
    for(const o of OB){if(o.t==='crack'&&!o.done&&Math.abs(o.x-b.x)<o.hw+3&&Math.abs(o.z-b.z)<o.hd+3){obSave(o);o.m.visible=false;emit(o.x,hgt(o.x,o.z)+1.5,o.z,0x8a8a9a,50,6,1,1,6);toast('💥 Die Rissmauer zerbricht')}}}
  if(X.hook){const h=X.hook,dx=h.tx-pl.x,dz=h.tz-pl.z,d=Math.hypot(dx,dz),st=Math.min(d,24*dt);pl.vx=pl.vz=0;
    if(d<.12){X.hook=null;scene.remove(h.line);h.line.material.dispose();for(let k=0;k<12&&blocked(pl.x,pl.z);k++){pl.x+=h.ux*.15;pl.z+=h.uz*.15}pl.y=hgt(pl.x,pl.z)}else{pl.x+=dx/d*st;pl.z+=dz/d*st;pl.y=hgt(pl.x,pl.z)+.6;h.line.visible=true;h.line.position.set((pl.x+h.tx)/2,pl.y+1,(pl.z+h.tz)/2);h.line.scale.set(.04,d,.04);h.line.rotation.set(Math.PI/2,0,0);h.line.rotation.y=0;h.line.lookAt(h.tx,pl.y+1,h.tz);h.line.rotateX(Math.PI/2)}}
  /* Schiebeblöcke */
  const [ix,iy]=dlg.on?[0,0]:inputVec();if(!ix&&!iy||pl.dead||naut.on){X.push.t=0;return}
  const w=worldDir(ix,iy),ax=Math.abs(w[0])>Math.abs(w[1]),sg=ax?Math.sign(w[0]):Math.sign(w[1]),px=pl.x+(ax?sg*.95:0),pz=pl.z+(ax?0:sg*.95);
  const b=OB.find(o=>o.t==='block'&&!o.mv&&Math.abs(px-o.x)<o.hw+.1&&Math.abs(pz-o.z)<o.hd+.1);
  if(!b||(Math.abs(w[0])>.35&&Math.abs(w[1])>.35)){X.push.t=0;return}
  if(X.push.o!==b){X.push.o=b;X.push.t=0}X.push.t+=dt;if(X.push.t<.35)return;X.push.t=0;
  const nx=b.x+(ax?sg*2:0),nz=b.z+(ax?0:sg*2);b.mv=1;const ok=(()=>{for(const o of OB){if(o===b||obPass(o))continue;if(Math.abs(nx-o.x)<o.hw+b.hw-.05&&Math.abs(nz-o.z)<o.hd+b.hd-.05)return false}return !(nz>300?ruinOut(nx,nz):blocked(nx,nz))})();b.mv=0;
  if(!ok){sfx('hit');return}b.mv=1;const ox=b.x,oz=b.z;sfx('dodge');later(0,()=>{});let k=0;const step=()=>{k+=.2;b.x=lerp(ox,nx,Math.min(1,k));b.z=lerp(oz,nz,Math.min(1,k));b.m.position.set(b.x,hgt(b.x,b.z)+b.hy,b.z);if(k<1)later(.04,step);else{b.mv=0;plateCheck()}};step()}
/* Hindernis-Bausteine */
function obAdd(o,mesh){o.m=mesh;if(S.obst[o.id]){if(o.t==='torch'){o.lit=1}else{o.done=true}}OB.push(o);scene.add(mesh);return o}
function obWall(x,z,hw,hd,col,h){const y=hgt(x,z),m=mk(G.box,TX.tri('stone',col||0x6a6c8c,{s:.5,gain:2.5,r:.9,e:0x241a12,ei:1}),x,y+(h||3)/2,z,hw*2,h||3,hd*2);return obAdd({id:'w',t:'wall',x,z,hw,hd},m)}
function obBuild(id,t,x,z,hw,hd,grp){const y=hgt(x,z);let m;const o={id,t,x,z,hw,hd,grp};
  if(t==='crack'){m=new T.Group();m.add(mk(G.box,M(0x7a7a8a,{r:1,f:1}),0,1.5,0,hw*2,3,hd*2));for(let i=0;i<4;i++){const c=mk(G.box,M(0x2a2a34),(i-1.5)*hw*.45,.8+i*.5,hd+.02,.08,1.2,.02,false);c.rotation.z=(i%2?.6:-.5);m.add(c)}}
  else if(t==='thorn'){m=new T.Group();for(let i=0;i<14;i++){const c=mk(G.cone0,M(0x5a3a5a,{e:0x2a0a2a,ei:.5}),(Math.random()-.5)*hw*2,.6+Math.random()*1.4,(Math.random()-.5)*hd*2,.12,1+Math.random(),.12);c.rotation.set((Math.random()-.5)*1.4,0,(Math.random()-.5)*1.4);m.add(c)}m.add(mk(G.sph,M(0x3a2a3a),0,.6,0,hw,.8,hd))}
  else if(t==='gate'){m=new T.Group();for(let i=-1;i<=1;i++)m.add(mk(G.box,M(0x5a4a3a,{m:.4,r:.5}),i*hw*.6,1.5,0,.25,3,hd*2));m.add(mk(G.box,M(0x5a4a3a,{m:.4,r:.5}),0,2.8,0,hw*2,.25,hd*2))}
  else if(t==='water'||t==='deep'){m=mk(G.box,new T.MeshStandardMaterial({color:t==='deep'?0x1a4a8a:0x2a8ad8,transparent:true,opacity:.8,roughness:.15,emissive:0x0a2a5a,emissiveIntensity:.4}),0,.05,0,hw*2,.1,hd*2,false);if(t==='water'&&S.obst[id])m.material=M(0xd8f4ff,{e:0x6ab0e0,ei:.4,r:.2})}
  else if(t==='post'){m=new T.Group();m.add(mk(G.cyl,M(0x7a5232),0,1.4,0,.25,2.8,.25));m.add(mk(G.tor,M(0xd0b060,{m:.7,r:.3}),0,2.7,0,.3,.3,.3,false))}
  else if(t==='torch'){m=new T.Group();m.add(mk(G.cyl,M(0x5a5a6a),0,.9,0,.25,1.8,.25));m.add(mk(G.cyl,M(0x3a2a22),0,1.85,0,.35,.15,.35));const fl=glow(0xff9a3a,2.2,0,2.2,0,.9);fl.visible=!!S.obst[id];m.add(fl);o.fl=fl}
  else if(t==='block'){o.hy=.9;o.x0=x;o.z0=z;m=mk(G.box,M(0x9a8a6a,{r:.95,f:1}),0,0,0,hw*2,1.8,hd*2);m.position.set(x,y+.9,z);obAdd(o,m);return o}
  else if(t==='plate'){m=mk(G.cyl,M(0xd0b060,{m:.6,r:.3,e:0x3a2a00,ei:.5}),0,0,0,hw,.12,hd,false);m.position.set(x,y+.08,z);obAdd(o,m);return o}
  m.position.set(x,y,z);obAdd(o,m);
  if(o.done&&(t==='crack'||t==='thorn'||t==='gate'))m.visible=false;
  if(OBNEED[t]||t==='deep'){INT.push({x,z,name:OBNAME[t],get pr(){return OBNAME[t]+(OBNEED[t]?' ('+TOOLS[OBNEED[t]].em+')':'')},rad:Math.max(hw,hd)+2.2,vis:()=>!o.done&&!(t==='torch'&&o.lit),talk(){
    const need=t==='deep'?'hook':OBNEED[t],tl=TOOLS[need];if(S.tools.includes(need))return say([['Zotik',`Hier hilft ${tl.em} ${tl.n}. ${INP.mode()==='touch'?'Spezial-Taste ⟡ antippen':KH('tool')+' drücken'} und in die Richtung schauen.`]]);
    say([['Zotik',`${OBNAME[t]} … Hier bräuchte ich ${tl.em} ${tl.n}. Vielleicht bekomme ich so etwas auf meiner Reise.`]])}})}
  return o}
/* ---------------- Werkzeug-Ruinen (Innenraum bei z≈350) ---------------- */
const RUIN={1:['block'],2:['block','hook'],3:['crack','block2'],4:['thorn','torch2'],5:['crack','water'],6:['thorn','hook'],7:['block','water','crack2'],8:['torch','hook','thorn2'],9:['crack','water','torch2'],10:['block','hook','thorn2']};
const RUIN_PZ={1:'tones',2:'statues',3:'lights',4:'pairs',5:'orbs',6:'colors',7:'order',8:'dark',9:'sum',10:'pattern'};   /* jede Ruine hat ein eigenes Rätsel */
const RUIN_AREA={tones:{x0:-11,x1:11,z0:341.4,z1:344.4},lights:{x0:-12.2,x1:-3.4,z0:334,z1:343},statues:{x0:-12.5,x1:-3.5,z0:334,z1:343},pairs:{x0:-12.5,x1:-3.5,z0:334.5,z1:343.5},orbs:{x0:-12,x1:12,z0:334,z1:344},colors:{x0:-11,x1:11,z0:341.4,z1:344.4},order:{x0:-12.2,x1:-3.4,z0:334,z1:343},dark:{x0:-12.2,x1:-3.4,z0:334,z1:343},sum:{x0:-12.2,x1:-3.4,z0:334,z1:343},pattern:{x0:-12.2,x1:-3.4,z0:334,z1:343}};
let _nz=null;const NZ=()=>_nz||(_nz=createNautZone({fig:(k,c)=>TFX().make(k,c,false),insel:(g,n,r)=>{const K=kitOf(n);if(K)K.fit(g,'insel',{s:r,y:-.35,hide:[...g.children]})},T,mk,G,M,glow,scene,hgt:(x,z)=>hgt(x,z),pl,naut,nAir:()=>nAir(),nSub:()=>nSub(),S:()=>S,eLevel:b=>eLevel({base:'rift'},b),eHp,eDm,INT,anim:fn=>animObjs.push({fn}),makeChest,sfx,toast,emit:(...a)=>emit(...a),save:()=>saveGame(true),hurtP:(...a)=>hurtP(...a),gainXp:n=>gainXp(n),aqua:()=>curCh===5&&!!WLD,atkV:()=>atkV(),dnum:(...a)=>dnum(...a)}));
const nUp=()=>!!(keys.KeyJ||keys.KeyK||keys.Enter||X.upHold||(X.nvD>0&&time<X.nvE)),nDn=()=>!!(keys.Space||keys.ShiftLeft||keys.ShiftRight||(X.nvD<0&&time<X.nvE));
let _ep=null,_vg=null;const vignette=c=>{if(!_vg){_vg=document.createElement('div');_vg.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:3;transition:opacity .5s;opacity:0';document.body.appendChild(_vg)}_vg.style.opacity=c?1:0;if(c)_vg.style.background=`radial-gradient(ellipse at center,transparent 35%,${c})`};
const EPX=()=>_ep||(_ep=createEtappen({folk:(n,o)=>folkNpc(n,o),T,mk,G,M,glow,scene,hgt:(x,z)=>hgt(x,z),pl,INT,pathx:z=>WLD?WLD.path(z):0,blk:(x,z)=>WLD?WLD.blocked(x,z):false,ok:(x,z)=>!WLD||(!WLD.blocked(x,z)&&(!WLD.reach||WLD.reach(x,z))&&colFree(x,z,1.2)),refresh:()=>refreshQuest(),makeVillager:o=>makeVillager(o),animHuman:(P,t,mv)=>animHuman(P,t,mv),say:(...a)=>say(...a),toast,sfx,banner:(...a)=>banner(...a),emit:(...a)=>emit(...a),S:()=>S,cmpKo:id=>{const a=CMP.find(q=>q.id===id);return !a||a.ko},nAir:()=>nAir(),spawnEnemy:(...a)=>spawnEnemy(...a),E,killE:(...a)=>killE(...a),maxHp:()=>maxHp(),vignette}));
let _rms=null;const RMS=()=>_rms||(_rms=createRooms({T,mk,G,M,glow,scene,hgt:(x,z)=>hgt(x,z),INT,anim:fn=>animObjs.push({fn}),pl,toast,sfx,tone,emit:(...a)=>emit(...a)}));
const RUIN_GEAR={1:'c_mond',2:'a_rinde',3:'w_dorn',4:'c_glocke',5:'a_koralle',6:'a_frost',7:'w_glut',8:'c_glueck',9:'w_stern',10:'a_stern'};
/* Dungeon-Ausstattung aus dem KayKit-Dungeon-Pack (CC0): Fässer, Kisten, Regale, Banner, Truhen, Kerzen, Waffenwände – an den Wänden, als Instanzen */
const KKD=[['barrel_large',1],['barrel_small_stack',1],['box_large',1],['box_stacked',1],['crates_stacked',1],['shelf_small_candles',1],['shelves',1],['trunk_large_A',1],['trunk_medium_B',1],['table_small_decorated_A',.9],['candle_triple',1],['rubble_large',1],['rubble_half',1],['sword_shield',1],['sword_shield_broken',1],['coin_stack_small',1],['bed_floor',1],['chair',1],['stool',1]];
const KKB=['banner_patternA_red','banner_patternB_blue','banner_shield_green','banner_thin_yellow','banner_triple_white'];
function kkDress(par,g,N,cx,cz,cs,seed,skip,ban=KKB){const R=mul32(seed*977+13),out=[];
  for(const [x,z,a] of DG().gridSpots(g,N,cx,cz,cs,skip)){const r=R(),ry=Math.atan2(-Math.cos(a),-Math.sin(a)),side=(R()-.5)*cs*.5,sx=-Math.sin(a)*side,sz=Math.cos(a)*side;
    if(r<.16){if(ban.length)out.push({k:ban[R()*ban.length|0],x:x+Math.cos(a)*.62+sx,y:.4,z:z+Math.sin(a)*.62+sz,ry,s:1.2});}
    else if(r<.46){const q=KKD[R()*KKD.length|0];out.push({k:q[0],x:x+Math.cos(a)*.15+sx,y:0,z:z+Math.sin(a)*.15+sz,ry:ry+(R()-.5)*.5,s:q[1]*(.95+R()*.15)})}}
  placeBrk(par,out);return out.length}
/* Ruinen-Kämpfe: Hinterhalt je Raum, Ruinenwächter vor dem Schatz (erst nach dem Rätsel) */
const rwKey=(k,n)=>ED[k+n]?k+n:ED['a'+n]?'a'+n:ED['b2']?'b2':'wolf';
function ruinSpawn(key,z0,z1,tag){let x=0,z=(z0+z1)/2,t=0;do{x=-10+Math.random()*20;z=z0+1+Math.random()*(z1-z0-2)}while(blocked(x,z)&&t++<30);const e=spawnEnemy(key,x,z);e.rw=tag;e.summoned=true;e.st='chase';return e}
function ruinWave(RW,i){const n=RW.n,c=2+Math.floor(n/3)+i,q=RW.secs[i];for(let k=0;k<c;k++){ruinSpawn(Math.random()<.35?skelKey():rwKey(k%3===2?'b':'a',n),q[0],q[1],1);RW.left++}banner('⚔️ Hinterhalt!','Die Ruine ist nicht verlassen');sfx('roar');camShake=.25}
function ruinGuard(RW){const n=RW.n;if(S.obst[RW.gid])return;const e=ruinSpawn(rwKey('m',n),339.5,345,'boss');e.hp=e.max=Math.round(e.max*1.25);e.x=0;e.z=342.5;banner('🗿 Ruinenwächter erwacht','Besiege ihn, dann öffnet sich das Tor');sfx('roar');camShake=.4;fxRing(0,342.5,0xffd45a,6,.6)}
function ruinKill(e){const RW=X.rw;if(!RW)return;if(e.rw==='boss'){gateOpen(RW.gt);gainXp(30+RW.n*15);const g=30+RW.n*15;S.shards+=g;banner('Ruinenwächter besiegt','💎 +'+g+' · das Tor zum Schatz ist offen');return}
  RW.left=Math.max(0,RW.left-1);if(!RW.left){const g=10+RW.n*5;S.shards+=g;gainXp(10+RW.n*6);toast('✔ Raum gesäubert · 💎 +'+g)}}
/* Ruinen-Tor außen: eigene Form je Welt (Stil wie der Aussichtsturm), Kollision unverändert (Pfeiler ±1.6) */
function ruinGate(n,g,wc){const S0=TWS[n]||TWS[1],wm=TX.tri(S0.t,n===1?wc:S0.w,{s:.45,gain:1.7,n:.7,e:0x2a2018,ei:1}),rm=M(S0.rc,{r:.5}),em=M(S0.rc,{e:S0.gl,ei:1.3,r:.25}),r=S0.r,round=r==='dome'||r==='ring'||r==='shell';
  for(const s of [-1,1]){g.add(mk(round?G.cyl:G.box,wm,s*1.6,1.7,0,round?.42:.75,3.4,round?.42:.75));g.add(mk(G.box,wm,s*1.6,.18,0,1.05,.36,1.05))}
  g.add(mk(G.box,M(0x0a0a14),0,1.45,0,2.5,2.9,.2,false));
  const arch=(rad,th,mat,y0)=>{const a=new T.Mesh(new T.TorusGeometry(rad,th,8,20,Math.PI),mat);a.position.y=y0;a.castShadow=true;g.add(a);return a};
  if(r==='cone'){g.add(mk(G.box,wm,0,3.55,0,4.3,.55,1));for(const s of [-1,1])g.add(mk(G.cone,rm,s*1.6,4.6,0,.6,1.6,.6));if(S0.ice)for(let i=-3;i<=3;i++){const c=mk(G.cone,M(0xe8f6ff,{r:.15,e:0x406080,ei:.4}),i*.6,3.05,.42,.09,.7+(i&1)*.4,.09,false);c.rotation.x=Math.PI;g.add(c)}}
  else if(r==='spire'){for(const s of [-1,1]){const b=mk(G.box,wm,s*.85,3.75,0,1.9,.45,.8);b.rotation.z=-s*.55;g.add(b);g.add(mk(G.cone,rm,s*1.6,5,0,.45,2.6,.45))}g.add(mk(G.cone,rm,0,4.9,0,.3,1.4,.3))}
  else if(r==='dome'){arch(1.6,.38,wm,3.3);g.add(mk(G.sph,rm,0,4.9,0,.75,.7,.75));g.add(mk(G.cone,M(0xd8a040,{m:.6,r:.3}),0,5.8,0,.18,.7,.18,false))}
  else if(r==='shell'){arch(1.6,.34,wm,3.3);for(let i=0;i<5;i++){const a=(i/4-.5)*2.4,m=mk(G.sph,rm,Math.sin(a)*1.9,3.3+Math.cos(a)*1.9,0,.38,.62,.22);m.rotation.z=-a;g.add(m)}g.add(mk(G.sph,M(0xffe0f0,{e:0x804060,ei:.6}),0,5.05,.15,.32,.32,.32,false))}
  else if(r==='forge'){g.add(mk(G.box,wm,0,3.7,0,4.8,.9,1.3));for(const s of [-1,1]){g.add(mk(G.box,rm,s*1.6,4.6,0,.5,.9,.5));g.add(glow(0xff5a1a,3,s*1.6,5.2,0,.45))}for(let i=-1;i<=1;i++)g.add(mk(G.box,em,i*1.1,3.2,.62,.5,.14,.06,false))}
  else if(r==='ring'){g.add(mk(G.box,wm,0,3.5,0,4,.35,.8));const rg=new T.Mesh(new T.TorusGeometry(1.25,.12,8,32),em);rg.position.y=5;g.add(rg);g.add(mk(G.sph,M(0xffffff,{e:S0.gl,ei:2}),0,5,0,.3,.3,.3,false))}
  else if(r==='crystal'){g.add(mk(G.box,wm,0,3.5,0,4,.4,.85));for(const [x,h] of [[-1.6,2.2],[-.8,1.4],[0,3],[.8,1.4],[1.6,2.2]])g.add(mk(G.cone,em,x,3.7+h/2,0,.34,h,.34))}
  if(S0.moss)for(const s of [-1,1])g.add(mk(G.sph,M(0x4a7a30,{r:.9}),s*1.6,3.1,.25,.55,.4,.5,false));
  g.add(glow(S0.gl,4,0,3.9,.5,.5))}
function buildRuin(n,col,outside){const P=n+'r',spec=RUIN[n]||RUIN[1],wc=col||0x6a6c8c;
  const fl=mk(G.box,TX.tri('cobble',0x9a9aa8,{s:.45,gain:2.3,r:1,e:0x1e1610,ei:1}),0,-.05,350,26,.1,34,false);fl.receiveShadow=true;scene.add(fl);{const gr=mk(G.box,TX.tri('cobble',0x5a5a68,{s:.45,gain:1.6,r:1,e:0x120e0a,ei:1}),0,-3.2,350,220,6,220,false);gr.receiveShadow=true;scene.add(gr)}ruinDress(n,wc);
  /* Außenmauern mit Eingang im Süden */
  obWall(0,333,13,.5,wc);obWall(-13,350,.5,17,wc);obWall(13,350,.5,17,wc);obWall(-7.5,367,5.5,.5,wc);obWall(7.5,367,5.5,.5,wc);
  /* Zwischenwände mit Durchgang (x -2..2) */
  /* Durchgänge je Welt an anderer Stelle (links, Mitte, rechts) – jede Ruine ist anders aufgebaut */
  const DX={355:[0,-6,6,-6,6,0,6,-6,0,6,-6][n-1]??0,345:[6,6,-6,0,-6,-6,0,6,6,-6,0][n-1]??0};
  for(const z of [355,345]){const gx=DX[z],l=gx-2,r=gx+2;obWall((-13+l)/2,z,(l+13)/2,.5,wc);obWall((r+13)/2,z,(13-r)/2,.5,wc)}
  let gi=0;const gap=(kind,z,room)=>{const g=P+'g'+(gi++);
    const gx=DX[z];if(kind==='crack'||kind==='thorn')obBuild(g,kind,gx,z,2,.5);
    else if(kind==='block'){obBuild(g,'gate',gx,z,2,.5,g);const rz=room;obBuild(g+'b','block',gx>0?gx-5:gx-4,rz,.9,.9);obBuild(g+'p','plate',gx>0?gx+3:gx+4,rz,.9,.9,g)   /* 8 m vom Block: Blöcke rutschen in 2-m-Schritten */}
    else if(kind==='torch'){obBuild(g,'gate',gx,z,2,.5,g);obBuild(g+'t1','torch',-10.5,z+1.8,.4,.4,g);obBuild(g+'t2','torch',10.5,z+1.8,.4,.4,g)}};
  const strip=(kind)=>{const g=P+'s';if(kind==='water')obBuild(g,'water',0,350,12.5,1.5);else{obBuild(g,'deep',0,350,12.5,2.5);const px=DX[345]>0?-6:6;obBuild(g+'n','post',px,346,.3,.3);obBuild(g+'s','post',px,354,.3,.3)   /* Pfosten seitlich, damit sie Tor/Ranken im Durchgang nicht verdecken */}};
  const sp=spec.slice();const k1=sp.shift();gap(k1,355,361);
  for(const k of sp){if(k==='water'||k==='hook')strip(k);else gap(k.replace(/\d$/,''),345,351.5)}
  /* Schatz im Norden */
  const id=n+'rt',o={id,x:0,z:338,m:makeChest(),reward:{gear:RUIN_GEAR[n],shards:40+n*20},pr:'Ruinenschatz öffnen'};o.m.position.set(0,0,338);if(S.chests[id])o.m.visible=false;scene.add(o.m);chests.push(o);
  /* Der Schatz liegt in einer Nische hinter einem Tor; jede Welt hat dafür ein eigenes Rätsel (Klangplatten, Statuen, Lichtplatten, Symbolsteine, Glutkristalle) */
  obWall(-2.6,336.9,.3,3.6,wc);obWall(2.6,336.9,.3,3.6,wc);const gid=P+'pz',gt=obBuild(gid,'gate',0,340.7,2.3,.35,gid),kind=RUIN_PZ[n]||'tones';
  const RW={n,secs:[[357,366],[346.5,354]],done:{},left:0,gt,gid};X.rw=RW;
  X.rpz=RMS().build(kind,RUIN_AREA[kind],{lv:n,R:mul32(9001+n*77),tx:0,tz:338,solved:!!S.obst[gid]},()=>ruinGuard(RW));
  /* Wie in klassischen Dungeons: Hinterhalt beim Betreten der ersten beiden Räume */
  animObjs.push({fn(){if(X.rw!==RW||pl.dead||dlg.on||MP.role==='guest'||Math.abs(pl.x)>12.5)return;RW.secs.forEach((q,i)=>{if(!RW.done[i]&&pl.z>q[0]&&pl.z<q[1]){RW.done[i]=1;ruinWave(RW,i)}})}});
  /* Feststecken in der Ruine: läuft man 6 s ohne Fortschritt, kommt ein Hinweis, nach 14 s befreit das Spiel automatisch */
  {let sx=0,sz=0,st=0,hint=0;animObjs.push({fn(t,dt){if(X.rw!==RW||pl.z<300)return;const [ix,iy]=dlg.on?[0,0]:inputVec();if(!(ix||iy)||pl.dead||dlg.on||naut.on||X.hook||MP.role==='guest'||menuOpen){st=0;hint=0;sx=pl.x;sz=pl.z;return}
    if(Math.hypot(pl.x-sx,pl.z-sz)>.6){st=0;hint=0;sx=pl.x;sz=pl.z;return}st+=dt;if(st>6&&!hint){hint=1;toast('Feststecken? Menü → Steuerung → 🆘 Befreien')}if(st>14){st=0;hint=0;unstuck()}}})}
  /* Ein- und Ausgang */
  const [ox,oz]=outside,y=hgt(ox,oz),g=new T.Group();g.position.set(ox,y,oz);ruinGate(n,g,wc);scene.add(g);addCol(ox-1.6,oz,.6);addCol(ox+1.6,oz,.6);
  const need=[...new Set(spec.map(k=>({block:'',block2:'',water:'ice',hook:'hook',crack:'bomb',crack2:'bomb',thorn:'fire',thorn2:'fire',torch:'fire',torch2:'fire'})[k]).filter(Boolean))];
  INT.push({x:ox,z:oz+1.6,name:'Werkzeug-Ruine',pr:'Werkzeug-Ruine betreten',rad:3,talk(){say([['Zotik','Eine alte Ruine. '+(need.length?'Drinnen brauche ich wohl: '+need.map(t=>TOOLS[t].em+' '+TOOLS[t].n).join(', ')+'.':'Vielleicht kann ich hier etwas verschieben.')]],null,[{t:'Betreten',fn:()=>ruinGo(0,364,Math.PI,true)},{t:'Später',fn(){}}])}});
  X.rexit=[ox,oz+2.6];
  INT.push({x:0,z:366,name:'Ausgang',pr:'Ruine verlassen',rad:2.4,talk(){ruinGo(ox,oz+2.6,0,false)}});
  if(spec[0]==='block')INT.push({x:-9,z:362,name:'Steintafel',pr:'Tafel lesen',rad:2.2,talk(){say([['Zotik','„Wer gegen den Stein drückt, bewegt ihn. Der Stein gehört auf das Siegel.“ – Also: gegen den Block laufen, bis er rutscht.']])}})}
/* Ruinen-Ausstattung wie in Lufia-Dungeons: Säulen mit Ranken, Wandfackeln, Banner, Teppich, Kohlebecken, Wächterstatuen und Kleinkram an den Wänden.
   Alles bleibt an den Rändern (|x| > 10,5 oder an den Querwänden neben den Durchgängen), Rätselflächen und Wege bleiben frei. */
function ruinDress(n,wc){const D=DG(),R=mul32(5150+n*37),g=new T.Group();g.userData.ruin=1;scene.add(g);const fl=[0xffffff,0xbfe0ff,0xffd0f0][n%3];
  for(const z of [337,341,349,353,359,363])for(const s of [-1,1])D.column(g,s*12.1,0,z,3.2,0xcfc6b4,R()<.3);
  for(const z of [339,347,357,365])for(const s of [-1,1])D.torch(g,s*12.55,1.9,z,s>0?-Math.PI/2:Math.PI/2,fl);
  const bc=[0x8a1a2a,0x1a3a8a,0x2a6a3a,0x6a2a7a][n%4];for(const s of [-1,1])D.banner(g,s*4.5,3.3,333.4,0,bc);
  const cp=mk(G.box,TX.tri('plaster',bc,{s:2,gain:1.4,n:.3}),0,.02,350,2.2,.03,30,false);cp.receiveShadow=true;g.add(cp);
  for(const s of [-1,1]){D.brazier(g,s*3.6,334.6,fl);D.statue(g,s*10.8,366,Math.PI,wc)}
  const sp=[];for(const z of [336,343,351,358,362])for(const s of [-1,1])sp.push([s*11.3,z+R()*1.5,s>0?0:Math.PI]);D.clutter(g,sp,R,{rock:wc,h:3});
  const fp=[];for(let z=337;z<366;z+=3.2)for(const s of [-1,1])fp.push([s*(9.4+R()*.8),z]);D.floor(g,fp,R,{slab:0xa8a090})}
function unstuck(){if(pl.dead||X.hook||naut.on)return toast('Gerade nicht möglich');const m=$('mResume');if(m)m.click();
  if(pl.z>300&&X.rexit&&!(WLD&&WLD.story)){for(const b of OB)if(b.t==='block'&&!b.done&&b.x0!==undefined){b.x=b.x0;b.z=b.z0;b.m.position.set(b.x,hgt(b.x,b.z)+b.hy,b.z)}plateCheck();ruinGo(X.rexit[0],X.rexit[1],0,false);toast('🆘 Du stehst wieder vor der Ruine');return}
  const ok=(x,z)=>!blocked(x,z)&&colFree(x,z,1.2);let bx=null,bz=null;
  for(let r=1;r<=40&&bx===null;r+=1.5)for(let a=0;a<16;a++){const x=pl.x+Math.cos(a*.3927)*r,z=pl.z+Math.sin(a*.3927)*r;if(ok(x,z)&&ok(x+1.2,z)&&ok(x-1.2,z)&&ok(x,z+1.2)&&ok(x,z-1.2)){bx=x;bz=z;break}}
  if(bx===null){const sp=WLD&&WLD.spawn?WLD.spawn:[0,9];bx=sp[0];bz=sp[1]}
  ruinGo(bx,bz,pl.face,false);toast('🆘 Befreit – du stehst an einem freien Ort')}
function ruinGo(x,z,face,inside){$('fade').style.opacity=1;setTimeout(()=>{pl.x=x;pl.z=z;pl.y=hgt(x,z);pl.vx=pl.vz=0;pl.face=face;camYaw=face+Math.PI;camTarget.set(pl.x,pl.y+1.5,pl.z);camPos.set(pl.x,pl.y+4,pl.z+(inside?8:-8));fel.x=pl.x+1;fel.z=pl.z+1;placeParty();lockOff();$('fade').style.opacity=0;if(inside)banner('Werkzeug-Ruine','Ausgang im Süden · schiebe, sprenge, brenne, friere');},400)}
function ruinSpot(h,blk,path,R){for(let t=0;t<400;t++){const z=-70-R()*60,side=R()<.5?-1:1,x=path(z)+side*(WLD&&WLD.cw?6+R()*4:9+R()*6);if(Math.abs(x)>110)continue;   /* Areal-Welten: näher am Weg (Gasse) */let ok=!blk(x,z)&&h(x,z)<5.5;for(let a=0;a<8&&ok;a++){const px=x+Math.cos(a*.785)*3,pz=z+Math.sin(a*.785)*3;if(blk(px,pz))ok=false}
    if(ok&&COL.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+3.2))ok=false;if(ok)return[x,z]}return[path(-90)+8,-90]}
/* ---------------- Echogrotte ---------------- */
function caveEnter(daily){if(MP.on)return toast('Die Echogrotte ist nur allein betretbar.');if(S.stage<8)return;
  S.cave.run={snap:{lvl:S.lvl,xp:S.xp,potions:S.potions,items:Object.assign({},S.items),ip:S.ip,rg:S.rg,tg:S.tg},inv:{},gear:{w:'',a:'',c:''},blue:[],daily:daily===true?LF().today():''};
  S.lvl=1;S.xp=0;S.potions=2;S.items={ether:0,fruit:S.items.fruit||0};S.ip=0;S.hp=maxHp();S.mp=maxMp();S.cave.f=1;S.cave.seed=daily===true?LF().daySeed():(Math.random()*1e9)|0;X.form.on>0&&formEnd();
  saveGame(true);travel(12)}
function caveExit(win,died){const r=S.cave.run;if(!r)return;if(r.daily)LF().dayDone((S.cave.f||1)-(win?0:1));const s=r.snap;const blue=r.blue.slice();
  S.lvl=s.lvl;S.xp=s.xp;S.potions=s.potions;S.items=Object.assign(s.items,{fruit:Math.max(s.items.fruit||0,S.items.fruit||0)});S.ip=s.ip;S.rg=s.rg;S.tg=s.tg;
  S.cave.best=Math.max(S.cave.best||0,(S.cave.f||1)-(win?0:1),win?99:0);delete S.cave.run;for(const k of Object.keys(S.chests))if(k.startsWith('cv'))delete S.chests[k];
  for(const id of blue)giveGear(id,true);S.hp=maxHp();S.mp=maxMp();if(X.form.on>0)formEnd();
  X.caveLeaving=true;X.fromCave=true;
  const msg=(win?'🏆 Alle 99 Ebenen bezwungen! ':died?'Du wurdest aus der Höhle geworfen. ':'Du verlässt die Echogrotte. ')+(blue.length?'Blaue Schätze behalten: '+blue.map(i=>GEAR[i].n).join(', '):'Keine blauen Schätze.');
  if(curCh===12)travel(1);X.caveLeaving=false;setTimeout(()=>toast(msg),1500);saveGame(true)}
function caveDeath(){if(!inCave())return false;pl.dead=false;pl.iframes=2;$('fade').style.opacity=0;caveExit(false,true);return true}
function caveNext(){const f=S.cave.f||1;if(E.some(e=>e.cboss&&!e.dead))return toast('Der Wächter versperrt die Treppe');if(WLD&&WLD.seal&&WLD.seal())return toast('🔒 '+WLD.sealT());
  if(f>=99){caveExit(true);return}S.cave.f=f+1;S.cave.best=Math.max(S.cave.best||0,f);sfx('quest');$('fade').style.opacity=1;
  setTimeout(()=>{MP.quiet=true;try{destroyWorld();buildCave()}finally{MP.quiet=false}const sp=WLD.spawn;pl.x=sp[0];pl.z=sp[1];pl.y=0;pl.vx=pl.vz=0;fel.x=pl.x+1;fel.z=pl.z+1;placeParty();lockOff();curZone='';refreshQuest();$('fade').style.opacity=0;saveGame(true)},500)}
/* Labyrinth (Tiefensuche) mit ein paar Durchbrüchen; dist = Schritte ab Start (1,1), far = weitester Punkt, dead = Sackgassen */
function mazeGen(R,N,holes){const g=[];for(let i=0;i<N;i++){g.push([]);for(let j=0;j<N;j++)g[i].push(1)}
  const st=[[1,1]];g[1][1]=0;while(st.length){const [i,j]=st[st.length-1],nb=[[2,0],[-2,0],[0,2],[0,-2]].filter(([a,b])=>i+a>0&&i+a<N-1&&j+b>0&&j+b<N-1&&g[i+a][j+b]);if(!nb.length){st.pop();continue}const [a,b]=nb[R()*nb.length|0];g[i+a/2][j+b/2]=0;g[i+a][j+b]=0;st.push([i+a,j+b])}
  for(let k=0;k<holes;k++){const i=1+(R()*(N-2)|0),j=1+(R()*(N-2)|0);if((i+j)%2===1&&g[i][j])g[i][j]=0}
  const dist=g.map(r=>r.map(()=>-1)),q=[[1,1]];dist[1][1]=0;let far=[1,1],dead=[];while(q.length){const [i,j]=q.shift();let open=0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=i+a,v=j+b;if(g[u]&&g[u][v]===0){open++;if(dist[u][v]<0){dist[u][v]=dist[i][j]+1;q.push([u,v]);if(dist[u][v]>dist[far[0]][far[1]])far=[u,v]}}}if(open===1&&!(i===1&&j===1))dead.push([i,j])}
  return {g,dist,far,dead}}
/* ---------------- Vorhallen: mehrstöckiger Dungeon vor jedem Weltenboss ----------------
   Welt 2–4 zwei, ab Welt 5 drei Ebenen. Je Ebene: Schlüssel am fernen Ende (abwechselnd hinter einem Rätsel, auf einer Sprungplattform oder versiegelt, bis alle Gegner vertrieben sind),
   daneben ein Runentor als Abkürzung zurück zum Start, dort die verschlossene Treppe. Letzte Ebene: Halle des Zwischengegners, danach das Tor nach draußen. */
const DUNF=n=>n<=4?2:3;
/* Begehbare Burgen und Türme der Märchenwelten (KayKit Medieval Builder + Dungeon Pack, CC0): außen ein großes Gebäude mit Tor,
   innen zwei Stockwerke im Vorhallen-Takt (Rätsel, Sprung- oder Jagdhalle, Schlüssel) und oben der Burgherr */
const CST={21:{k:'castle',name:'Schloss der Königin',boss:'Spiegelritter',col:0xc070ff,s:9},22:{k:'watchtower',name:'Turm der Kalten Höhlen',boss:'Wächter der Affenstadt',col:0xe8a040,s:9},
  23:{k:'watchtower',name:'Turm der Meerhexe',boss:'Korallenwächter',col:0x6ad8ff,s:9},24:{k:'dom',th:'dom',name:'Kathedrale Notre-Dame',boss:'Steinerner Wasserspeier',col:0xffd070,at:[0,-70.8]},
  25:{k:'castle',name:'Burg der Morgana',boss:'Schwarzer Ritter',col:0x8ab8ff,s:9},26:{k:'castle',name:'Burg von Tiryns',boss:'Eurystheus’ Leibwache',col:0xffc060,s:9},
  27:{k:'watchtower',name:'Wachturm am Pass',boss:'Hauptmann der Eindringlinge',col:0xff6a4a,s:9.5}};
/* Burgen der Märchenwelten: eigene Tönung und Schmuck je Welt (Kollision unverändert) */
const CDR={21:{tint:0x8c84ff,crown:'crystal',ban:0x9a4aff,base:'crystal'},22:{tint:0xb8cc98,crown:'leaf',ban:0xe8a040,base:'vine'},23:{tint:0x98dcd4,crown:'pearl',ban:0x3ac8e8,base:'coral'},
  25:{tint:0xdce6ff,crown:'flag',ban:0x2a5ad8,base:'banner'},26:{tint:0xfff2d8,crown:'gold',ban:0xd84a2a,base:'column'},27:{tint:0xeccca8,crown:'pagoda',ban:0xd82a2a,base:'lantern'}};
function castleLook(n,c,x,y,z,ry,rad){const D=CDR[n];if(!D)return;const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;scene.add(g);const bm=M(D.ban,{r:.8}),pole=M(0x4a3a2a,{r:.9});
  /* Sockelschmuck rund um die Burg (außerhalb der Kollision, Tor vorne frei) */
  for(let i=0;i<10;i++){const a=(i+.5)/10*6.283;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.6)continue;const r=rad+1.2,px=Math.sin(a)*r,pz=Math.cos(a)*r,py=hgt(x+Math.sin(a+ry)*r,z+Math.cos(a+ry)*r)-y;
    if(D.base==='crystal')g.add(mk(G.cone,M(0x9a60e8,{e:0x5a20c8,ei:.7,r:.2}),px,py+.9,pz,.35,1.8+(i%3)*.6,.35));
    else if(D.base==='vine'){g.add(mk(G.sph,M(0x4a7a30,{r:.9}),px,py+.4,pz,1,.6,.9,false));g.add(mk(G.cone,M(0xff8ac8,{e:0x803060,ei:.5}),px,py+.9,pz,.2,.3,.2,false))}
    else if(D.base==='coral'){for(let k=0;k<3;k++)g.add(mk(G.cyl,M([0xff7a8a,0xffa04a,0xc86aff][(i+k)%3],{r:.6,e:0x401020,ei:.3}),px+(k-1)*.35,py+.6+k*.2,pz,.12,1.2+k*.4,.12));g.add(mk(G.sph,M(0xf8f0e8,{r:.3}),px,py+.15,pz+.4,.3,.2,.3,false))}
    else if(D.base==='banner'){g.add(mk(G.cyl,pole,px,py+2,pz,.07,4,.07));const b=mk(G.box,bm,px,py+3.1,pz,.05,1.6,.9);b.rotation.y=a;g.add(b)}
    else if(D.base==='column'){g.add(mk(G.cyl,M(0xf4ecdc,{r:.5}),px,py+1.6,pz,.3,3.2,.3));g.add(mk(G.box,M(0xf4ecdc,{r:.5}),px,py+3.3,pz,.8,.2,.8))}
    else if(D.base==='lantern'){g.add(mk(G.cyl,pole,px,py+1.2,pz,.06,2.4,.06));g.add(mk(G.sph,M(0xff4a2a,{e:0xff6a2a,ei:1.4}),px,py+2.5,pz,.3,.38,.3,false));g.add(glow(0xff8a4a,2.2,px,py+2.5,pz,.4))}}
  /* Krone auf der Spitze, sobald die Modellhöhe bekannt ist */
  let tr=0;const top=()=>{const H=KK.heightOf(c.k);if(!H){if(tr++<40)setTimeout(top,250);return}const h=H*c.s-.3,cr=D.crown;
    if(cr==='crystal')for(let i=0;i<3;i++)g.add(mk(G.cone,M(0xd8b0ff,{e:0x9a5aff,ei:1.4,r:.2}),(i-1)*.7,h+1+(i===1?.6:0),0,.35,i===1?3:2,.35));
    else if(cr==='leaf')for(let i=0;i<5;i++){const a=i/5*6.283,m=mk(G.sph,M(0x3a8a3a,{r:.9}),Math.sin(a)*1,h+.4,Math.cos(a)*1,1.2,.25,.5,false);m.rotation.y=a;g.add(m)}
    else if(cr==='pearl'){g.add(mk(G.sph,M(0xfff8f0,{e:0x6ad8ff,ei:.6,r:.15}),0,h+.9,0,.7,.7,.7,false));g.add(glow(0x8ae8ff,4,0,h+.9,0,.5))}
    else if(cr==='flag'){g.add(mk(G.cyl,pole,0,h+1.5,0,.06,3,.06));g.add(mk(G.box,bm,.6,h+2.5,0,1.2,.7,.04))}
    else if(cr==='gold'){g.add(mk(G.sph,M(0xffd060,{m:.7,r:.3}),0,h+.3,0,1.4,.9,1.4));g.add(mk(G.cone,M(0xffd060,{m:.7,r:.3}),0,h+1.6,0,.15,.8,.15,false))}
    else if(cr==='pagoda')for(let i=0;i<3;i++)g.add(mk(G.cone,M(0xb82a2a,{r:.7}),0,h+.4+i*1.1,0,2.4-i*.6,.7,2.4-i*.6))};
  top()}
function castleSite(n){const c=CST[n];if(!c||!WLD||!WLD.mw||MP.on)return;const w=WLD.mw,R0=w.R||58,cz0=w.cz??-36,rad=c.k==='castle'?8.4:5.4,rr=mul32(n*97+5);
  const poi=[[0,12],...(w.npcs||[]).map(d=>[d.x,d.z]),...(w.chests||[]),w.key?[w.key[0],w.key[1]]:[0,-999]];for(const m of w.ms||[]){for(const q of m.pts||[])poi.push([q[0],q[1]]);if(m.at)poi.push(m.at)}
  const frei=LOOKN[n]&&LOOKN[n].frei?(x,z)=>Math.abs(x)<rad+9&&z<16&&z>cz0-R0*.45:null;   /* Blickachse vom Welttor zum Wahrzeichen bleibt frei */
  /* zwei Durchgänge: streng, dann mit etwas mehr Hang und engerem Rand (große Areal-Welten fanden sonst keinen Platz) */
  let best=null;for(let t=0;t<1600&&!best;t++){const lax=t>=500,a=rr()*6.283,d=R0*((lax?.25:.45)+rr()*(lax?.65:.42)),x=Math.sin(a)*d,z=cz0+Math.cos(a)*d;if(blocked(x,z)||frei&&frei(x,z))continue;const y0=hgt(x,z);let ok=true;
    for(let k=0;k<12&&ok;k++){const b=k/12*6.283;for(const r of [rad*.6,rad+(lax?1.6:2.5)]){const px=x+Math.cos(b)*r,pz=z+Math.sin(b)*r;if(blocked(px,pz)||Math.abs(hgt(px,pz)-y0)>(lax?2.2:1.4))ok=false}}
    if(ok&&poi.some(p=>Math.hypot(p[0]-x,p[1]-z)<rad+(lax?5:7)))ok=false;if(ok&&COL.some(q=>Math.hypot(q.x-x,q.z-z)<q.r+rad+1))ok=false;if(ok)best=[x,z,y0]}
  /* Rückfall: Raster absuchen und den flachsten freien Platz nehmen */
  if(!best&&!c.at){let sc=3.6;for(let x=-R0;x<=R0;x+=4)for(let z=cz0-R0;z<=cz0+R0;z+=4){if(blocked(x,z)||Math.hypot(x,z)<14||frei&&frei(x,z))continue;const y0=hgt(x,z);let mx=0,ok=true;
      for(let k=0;k<12&&ok;k++){const b=k/12*6.283;for(const r of [rad*.6,rad+1.4]){const px=x+Math.cos(b)*r,pz=z+Math.sin(b)*r;if(blocked(px,pz))ok=false;else mx=Math.max(mx,Math.abs(hgt(px,pz)-y0))}}
      if(!ok||mx>=sc||poi.some(p=>Math.hypot(p[0]-x,p[1]-z)<rad+1.8)||COL.some(q=>q.r>1.2&&Math.hypot(q.x-x,q.z-z)<q.r+rad+.5))continue;{const r2=Math.atan2(-x,cz0-z)+Math.PI,ex=x+Math.sin(r2)*(rad+3),ez=z+Math.cos(r2)*(rad+3);if(blocked(ex,ez)||blocked(x+Math.sin(r2)*(rad+5.5),z+Math.cos(r2)*(rad+5.5))||Math.abs(hgt(ex,ez)-y0)>1.2)continue}sc=mx;best=[x,z,y0]}}
  if(c.at)best=[c.at[0],c.at[1]-rad-.6,0];if(!best)return;const [x,z,y]=best,ry=c.at?0:Math.atan2(-x,cz0-z)+Math.PI,fx=Math.sin(ry),fz=Math.cos(ry);   // Tor zeigt zur Weltmitte; Notre-Dame: Hauptportal der Kathedrale
  const KT=!c.at&&LOOKN[n]&&LOOKN[n].turm&&kitOf(n);   /* Turm aus dem Bausatz der Welt, Eingang schon dabei */
  if(!c.at){if(KT){const a=new T.Group();a.position.set(x,y-.3,z);scene.add(a);KT.fit(a,'turm',{ry})}else{KK.place(scene,[{k:c.k,x,y:y-.3,z,ry,s:c.s,tint:(CDR[n]||{}).tint}],'kb');castleLook(n,c,x,y,z,ry,rad)}addCol(x,z,rad)}
  const gx=x+fx*(rad+.6),gz=z+fz*(rad+.6),gy=hgt(gx,gz);if(!c.at&&!KT)KK.place(scene,[{k:'wall_doorway',x:gx,y:gy-.05,z:gz,ry,s:.9},{k:'torch_mounted',x:gx+Math.cos(ry)*2.3+fx*.4,y:gy+2.4,z:gz-Math.sin(ry)*2.3+fz*.4,ry},{k:'torch_mounted',x:gx-Math.cos(ry)*2.3+fx*.4,y:gy+2.4,z:gz+Math.sin(ry)*2.3+fz*.4,ry}],'kb');
  const pt=mk(G.box,M(c.col,{e:c.col,ei:1.3,t:1}),gx,gy+1.5,gz,2.4,3,.08,false);pt.rotation.y=ry;pt.material.transparent=true;pt.material.opacity=.55;scene.add(pt);scene.add(glow(c.col,5,gx+fx*.6,gy+1.4,gz+fz*.6,.5));
  if(!c.at)for(const s of [-1,1])addCol(gx+Math.cos(ry)*s*2.2,gz-Math.sin(ry)*s*2.2,.6);
  const ix=gx+fx*1.4,iz=gz+fz*1.4,done=()=>!!S.fl['cs'+n];
  INT.push({x:ix,z:iz,name:c.name,get pr(){return done()?'Erneut betreten (befreit ✓)':'Betreten'},rad:2.6,talk(){say([['Zotik',done()?'Hier haben wir '+c.boss+' schon besiegt. Die Rätsel ordnen sich aber jedes Mal neu.':(c.th==='dom'?'Das Portal steht offen. Im Kirchenschiff wachen versteinerte Diener, oben im Glockenturm wartet ':'Das Tor steht offen. Zwei Stockwerke, Rätsel und Wachen – und oben wartet ')+c.boss+'.']],null,[{t:'Hineingehen',fn:()=>dunEnter(n,c)},{t:'Später',fn(){}}])}});
  WLD.castle={x,z,gx:ix,gz:iz}}
/* Innenausbau einer Burg-Ebene: Wände mit Fenstern, Säulen und Bannern an den Gangkanten, Steinboden je Feld, Fackeln */
function castleDress(g,N,cx,cz,CS,R,o={}){let nt=0;const L=[],WA=[],P=[],s=CS/4,TH=o.th||'tower',WL=TH==='tower'?['wall','wall','wall_window_closed','wall','wall_archedwindow_gated','wall_pillar']:['wall','wall_pillar','wall','wall_pillar'];
  /* Schloss und Kathedrale: Bleiglasfenster in den Wänden, Läufer bzw. heller Stein, Kerzenleuchter, Thron oder Altar und Glocken in der Halle */
  if(TH!=='tower'){const WC=o.st.win,RC=o.st.rug,free=(i,j)=>i>=0&&j>=0&&i<N&&j<N&&!g[i][j],fx=new T.Group();scene.add(fx);
    const run=TH==='castle'?new T.InstancedMesh(G.box,M(RC,{r:.95}),N*N*3):null,q=new T.Object3D();let rn=0;const rug=(x,z,w,d)=>{if(!run)return;q.position.set(x,.05,z);q.scale.set(w,.04,d);q.updateMatrix();run.setMatrixAt(rn++,q.matrix)};
    for(let i=0;i<N;i++)for(let j=0;j<N;j++){if(g[i][j])continue;const x=cx(i),z=cz(j);rug(x,z,2.2,2.2);if(free(i+1,j))rug(x+CS/2,z,CS-2.2+.01,1.6);if(free(i,j+1))rug(x,z+CS/2,1.6,CS-2.2+.01);
      for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){if(free(i+a,j+b))continue;if((i*5+j*3+a*2+b)%3)continue;const c=WC[(i*7+j+a+3*b+N*9)%WC.length],wx=x+a*(CS/2-.06),wz=z+b*(CS/2-.06),ry=a?Math.PI/2:0;
        const w=mk(G.box,M(c,{e:c,ei:1.5,r:.3}),wx,1.9,wz,1,2.3,.05,false);w.rotation.y=ry;fx.add(w);const tp=mk(G.cone,M(c,{e:c,ei:1.5}),wx,3.4,wz,.5,.7,.05,false);tp.rotation.y=ry;fx.add(tp);
        const fr=mk(G.box,M(0x3a3430,{r:.8}),wx,1.9,wz,.08,2.3,.08,false);fr.rotation.y=ry;fx.add(fr);fx.add(glow(c,1.6,x+a*(CS/2-.9),2.2,z+b*(CS/2-.9),.24))}
      if((i*3+j*5)%4===0)P.push({k:'candle_triple',x:x+1.6,y:0,z:z+1.6,ry:i}),fx.add(glow(0xffc070,1.5,x+1.6,1,z+1.6,.4))}
    if(run){run.count=rn;run.instanceMatrix.needsUpdate=true;run.receiveShadow=true;scene.add(run)}
    if(TH==='dom'){for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(!g[i][j]&&free(i+1,j)&&(i+j)%2===0)for(const b of [-1,1])L.push({k:'column',x:cx(i)+CS/2,y:0,z:cz(j)+b*(CS/2-.7),ry:0,s:s*1.2})}
    if(o.hx!=null){const {hx,hz}=o,ed=hz+CS*1.25;
      if(TH==='castle'&&o.last){const tg=new T.Group();tg.position.set(hx,0,ed);tg.rotation.y=Math.PI;scene.add(tg);const gd=M(0xd8b040,{m:.85,r:.3}),rd=M(RC,{r:.8});
        tg.add(mk(G.box,M(0x6a6058,{r:.9}),0,.25,0,4,.5,2.4),mk(G.box,M(0x7a7068,{r:.9}),0,.675,-.2,3,.35,1.6),mk(G.box,rd,0,1.075,0,1.3,.45,1.1),mk(G.box,gd,0,2.15,-.55,1.5,2.6,.2),mk(G.box,rd,0,2.2,-.44,1.1,1.8,.05),mk(G.cone,gd,0,3.8,-.55,.5,.7,.2));
        for(const sx of [-.7,.7])tg.add(mk(G.box,gd,sx,1.225,0,.15,.75,1.1));tg.add(glow(0xffd070,5,0,2.4,-.3,.5));addCol(hx,ed,1.5);rug(hx,hz,2,CS*2.6)}
      if(TH==='dom'){if(o.last){for(const [k,dx] of [[1.2,-2.4],[1.5,0],[1,2.4]]){const b=new T.Group();b.position.set(hx+dx,4.4,ed);b.add(mk(G.cone,M(0xb08a3a,{m:.85,r:.3}),0,-.3-.7*k,0,.8*k,1.4*k,.8*k),mk(G.cyl0,M(0x3a2a1a),0,0,0,.05,.6,.05,false));scene.add(b);
          let t0=dx;animObjs.push({fn(t){b.rotation.z=Math.sin(t*1.2+t0)*.12}})}scene.add(mk(G.box,M(0x4a3426,{r:.9}),hx,4.4,ed,7.4,.35,.35))}
        else{const al=new T.Group();al.position.set(hx,0,ed);scene.add(al);al.add(mk(G.box,M(0xe8e0d0,{r:.6}),0,.55,0,2.6,1.1,1.1),mk(G.box,M(0xd8b040,{m:.85,r:.3}),0,1.6,0,.12,1,.12),mk(G.box,M(0xd8b040,{m:.85,r:.3}),0,1.75,0,.6,.12,.12));al.add(glow(0xffe0a0,4,0,1.6,0,.6));addCol(hx,ed,1.2);
          if(o.mode==='hunt')for(let r=0;r<4;r++)for(const sx of [-1,1])scene.add(mk(G.box,M(0x5a3a22,{r:.85}),hx+sx*2.6,.375,hz-CS*.9+r*1.7,3.2,.75,.5))}}}
    if(P.length)KK.place(scene,P,'props')}

  for(let i=0;i<N;i++)for(let j=0;j<N;j++){if(g[i][j])continue;
    for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const ii=i+a,jj=j+b;if(ii>=0&&jj>=0&&ii<N&&jj<N&&!g[ii][jj])continue;const r=R(),x=cx(i)+a*(CS/2+.6*s),z=cz(j)+b*(CS/2+.6*s),ry=a?Math.PI/2:0;
      WA.push({k:WL[r*WL.length|0],x,y:0,z,ry,s});if(r<.12)L.push({k:'torch_mounted',x:cx(i)+a*(CS/2-.05),y:2.6,z:cz(j)+b*(CS/2-.05),ry:Math.atan2(-a,-b)});else if(r>.88&&o.st.tuch&&nt++<9)DG().banner(scene,cx(i)+a*(CS/2-.12),3.5,cz(j)+b*(CS/2-.12),Math.atan2(-a,-b),o.st.tuch)}}
  KK.place(scene,L,'kb');KK.place(scene,WA,'kb',o.st.wand())}
function dunEnter(n,mw){if(MP.on||X.dun)return;for(const k in S.obst)if(k.startsWith('v'+n+'_'))delete S.obst[k];const keep={};if(mw){keep['a'+n]=Object.assign({},ED.skm);keep['b'+n]=Object.assign({},ED.skw);keep['m'+n]=Object.assign({},ED.skw,{name:mw.boss,make:vgFoe('skw'),sc:1.7,mini:true,hp:ED.skw.hp*9,aggro:30,xp:300,sh:[40,70],col:mw.col})}else for(const k of ['a','b','m'])keep[k+n]=ED[k+n];X.dun={n,f:1,keep,mw:mw||null,ex:pl.x,ez:pl.z,seed:(Math.random()*1e9)|0,key:false};dunGo()}
function dunGo(){const D=X.dun;sfx('quest');$('fade').style.opacity=1;setTimeout(()=>{MP.quiet=true;try{destroyWorld();Object.assign(ED,D.keep);buildDungeon()}finally{MP.quiet=false}const sp=WLD.spawn;pl.x=sp[0];pl.z=sp[1];pl.y=0;pl.vx=pl.vz=0;pl.air=false;fel.x=pl.x+1;fel.z=pl.z+1;placeParty();lockOff();curZone='';refreshQuest();$('fade').style.opacity=0},500)}
function dunLeave(won){const D=X.dun;if(!D)return;X.dun=null;$('fade').style.opacity=1;setTimeout(()=>{MP.quiet=true;try{destroyWorld();if(D.mw){MWX().build(D.n);TOWN.flush(D.n)}else buildWorld(D.n)}finally{MP.quiet=false}NZ().activate(D.n);NQ.enter(D.n);WLD.jp=D.mw?null:jumpPaths(D.n);if(D.mw)castleSite(D.n);else worldRule(D.n);FLX().build(D.n);pl.x=D.ex;pl.z=D.ez;pl.y=hgt(pl.x,pl.z);pl.vx=pl.vz=0;pl.air=false;fel.x=pl.x+1;fel.z=pl.z+1;placeParty();lockOff();curZone='';if(won&&D.mw){const fr=!S.fl['cs'+D.n];S.fl['cs'+D.n]=1;const sh=fr?300:60;S.shards+=sh;if(fr)S.potions+=2;setTimeout(()=>banner(D.mw.name+' befreit','+'+sh+' 💎'+(fr?' · 🧪×2':'')),600)}else if(won)WLD.kill({mini:true});refreshQuest();$('fade').style.opacity=0;saveGame(true)},500)}
function dunDeath(){if(!X.dun)return false;pl.dead=false;pl.iframes=2;S.hp=maxHp();S.mp=maxMp();$('fade').style.opacity=0;dunLeave(false);setTimeout(()=>toast('Du erwachst vor dem Eingang. Die Vorhallen haben sich neu geordnet.'),1500);return true}
let _dst=null;const DST=()=>_dst||(_dst=dunStil({T,TX}));
function buildDungeon(){const D=X.dun,n=D.n,f=D.f,F=D.mw?2:DUNF(n),last=f===F,C=D.mw?{glowc:[D.mw.col],depthN:D.mw.name,M:[D.mw.boss],pal:{arena:0x9a9088,rock:0x4a4650}}:CHP[n],R=mul32((D.seed|0)*613+f*271+n*17),N=11,CS=5,X0=-N*CS/2,Z0=-100;D.key=false;
  const MZ=mazeGen(R,N,8),g=MZ.g,dist=MZ.dist,far=MZ.far;let dead=MZ.dead.filter(c=>!(c[0]===far[0]&&c[1]===far[1])&&dist[c[0]][c[1]]>3);
  /* am fernen Ende eine Halle (3×3 Felder) freiräumen: Rätselraum, Plattformraum oder Halle des Zwischengegners */
  const hc=[Math.min(N-3,Math.max(2,far[0])),Math.min(N-3,Math.max(2,far[1]))];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)g[hc[0]+a][hc[1]+b]=0;
  const cx=i=>X0+(i+.5)*CS,cz=j=>Z0+(j+.5)*CS,cell=(x,z)=>[Math.floor((x-X0)/CS),Math.floor((z-Z0)/CS)];
  const blk=(x,z)=>{const [i,j]=cell(x,z);return i<0||j<0||i>=N||j>=N||g[i][j]===1};
  const hx=cx(hc[0]),hz=cz(hc[1]),gl=C.glowc[0],mode=last?'boss':['puzzle','jump','hunt'][(f+n)%3],name=D.mw?D.mw.name:'Vorhallen · '+C.depthN;
  const need=()=>last?(E.some(e=>e.mini&&!e.dead)?'Besiege '+C.M[0]+' in der Halle am Ende der Gänge.':'Der Weg ist frei: Nimm das Tor in der Halle.'):D.key?'Du hast den Schlüssel. Die Treppe liegt am Start – das Runentor bringt dich zurück.':mode==='puzzle'?'Finde die Halle am Ende der Gänge und löse das Rätsel. Dann gibt die Truhe den Schlüssel frei.':mode==='jump'?'Der Schlüssel liegt in der Halle auf der hohen Plattform. Spring von Platte zu Platte hinauf.':'Die Schlüsseltruhe ist versiegelt: Vertreibe alle Gegner dieser Ebene (noch '+E.filter(e=>!e.dead).length+').';
  WLD={n,C,h:()=>0,blocked:blk,zone:()=>'cave',ims:[],edKeys:Object.keys(D.keep),terr:null,zn:{cave:[name,'Ebene '+f+' von '+F],village:[name,''],forest:[name,''],ruin:[name,'']},path:()=>0,mbg:null,spawn:[cx(1),cz(1)],cave:true,dun:D,f,
    refresh(){$('qt').textContent=name+' · Ebene '+f+'/'+F;$('qo').textContent=need();$('qo').style.whiteSpace='pre-line'},
    menuQuest(){return `<h3>${name}</h3><div class="row"><span>Ebene</span><span>${f} / ${F}</span></div><div class="row"><span>Schlüssel</span><span>${last?'–':D.key?'🗝️ gefunden':'fehlt'}</span></div><div class="row"><span>🧩 Gelöste Rätsel (gesamt)</span><span>${(S.lf&&S.lf.pz)||0}</span></div><p style="color:var(--dim);font-size:13px">${need()} Am Start jeder Ebene steht ein Ausgangskristall; wer die Vorhallen verlässt, beginnt sie neu.</p>`},
    kill(e){if(e.mini){banner(C.M[0]+' besiegt','Das Tor nach draußen öffnet sich');sfx('level');$('boss').hidden=true;boss=null}this.refresh()},zoneEnter(){},ensureBoss(){},sealedNow:()=>false,spawnMini(){}};
  const TH=D.mw&&(D.mw.th||(D.mw.k==='castle'?'castle':'tower')),ST=DST().get(n);   /* Stein, Licht und Deko der Welt (dunstil.js) */
  setAtmos(ST.himmel);
  const fl=new T.Mesh(new T.PlaneGeometry(N*CS+20,N*CS+20),ST.boden());fl.rotation.x=-Math.PI/2;fl.position.set(0,0,Z0+N*CS/2);fl.receiveShadow=true;scene.add(fl);WLD.terr=fl;
  const im=DG().walls(g,N,cx,cz,CS,D.mw?4.6:2.8,0,R,'',ST.glatt,ST.wand());scene.add(im);WLD.ims.push(im);WLD.hall=[hx,hz];if(D.mw)castleDress(g,N,cx,cz,CS,R,{th:TH,st:ST,hx,hz,last,mode});
  /* Leuchtkristalle in der Farbe der Welt */
  const deco=new T.Group();scene.add(deco);for(let i=1;i<N-1;i++)for(let j=1;j<N-1;j++)if(!(TH&&TH!=='tower')&&!g[i][j]&&(i*7+j*3+f)%5===0){deco.add(mk(G.oct,M(gl,{e:gl,ei:1.6,r:.2}),cx(i)+1.9,1.1,cz(j)+1.9,.22,.5,.22,false));deco.add(glow(gl,3,cx(i)+1.9,1.2,cz(j)+1.9,.4))}
  /* Rätselnischen (Lufia-Takt, eigene Umsetzung): Sackgassen der Gänge mit Schatz, verschlossen mit dem, was Zotik schon kann –
     Rissmauer (Bombe), Dornen (Feuerstab), Wasser (Eisstab), zwei Fackeln vor einem Tor (Feuerstab) oder ein Schiebeblock auf eine Druckplatte (immer möglich).
     Ab Ebene 2 ist die zweite Nische eine Rätselkammer mit besserem Schatz. Am Block liegt ein Rücksetzstein, am Tor gibt es Hinweise in drei Stufen. */
  const nicheC=new Set();
  {const opts=['block'];if(S.tools.includes('bomb'))opts.push('crack');if(S.tools.includes('fire'))opts.push('thorn','torch');if(S.tools.includes('ice'))opts.push('water');
    let dd=dead.filter(c=>Math.max(Math.abs(c[0]-hc[0]),Math.abs(c[1]-hc[1]))>1&&!(c[0]<=1&&c[1]<=2)&&!(c[0]<=2&&c[1]<=1));if(!dd.length)for(const c of MZ.dead)if(!(c[0]===far[0]&&c[1]===far[1])&&!(c[0]===1&&c[1]===1))dd.push(c);const cnt=Math.min(dd.length,f>=2?2:1);D.got=D.got||{};
    for(let k=0;k<cnt&&dd.length;){const [i,j]=dd.splice(R()*dd.length|0,1)[0];let di=0,dj=0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(g[i+a]&&g[i+a][j+b]===0){di=a;dj=b}if(!di&&!dj)continue;
      if(nicheC.has((i+di)+','+(j+dj)))continue;   // zwei Nischen teilen sich kein Vorfeld
      nicheC.add(i+','+j);nicheC.add((i+di)+','+(j+dj));
      const hard=k===1,kind=hard?(opts.length>1?opts[1+(R()*(opts.length-1)|0)]:'block'):opts[R()*opts.length|0],id='v'+n+'_'+f+'_'+k,ux=di,uz=dj,c0x=cx(i),c0z=cz(j),c1x=cx(i+di),c1z=cz(j+dj),bx=c0x+ux*CS/2,bz=c0z+uz*CS/2,alongX=ux!==0;
      const ob=(t,x,z,sub)=>{const o=obBuild(id+(sub||''),t,x,z,2.5,.5,id);if(alongX){o.hw=.5;o.hd=2.5;if(o.m)o.m.rotation.y=Math.PI/2}return o};   /* quer gebaut, bei Gängen in x-Richtung gedreht */
      if(kind==='crack'||kind==='thorn'||kind==='water')ob(kind,bx,bz);
      else{const gt=ob('gate',bx,bz);const tries={n:0};
        if(kind==='torch'){const px=alongX?0:1.8,pz=alongX?1.8:0;for(const sg of [-1,1]){const t=obBuild(id+'t'+(sg>0?'a':'b'),'torch',c1x-ux*1.2+px*sg,c1z-uz*1.2+pz*sg,.3,.3,id)}}
        else{const plx=c1x-ux*1,plz=c1z-uz*1,b0=[c1x+ux*1,c1z+uz*1];obBuild(id+'p','plate',plx,plz,.9,.9,id);const blk0=obBuild(id+'b','block',b0[0],b0[1],.9,.9,id);
          const rx=c1x+(alongX?0:2),rz=c1z+(alongX?2:0),rs=mk(G.cyl,M(gl,{e:gl,ei:1.2,r:.3}),rx,.15,rz,.45,.3,.45,false);scene.add(rs);
          INT.push({x:rx,z:rz,name:'Rücksetzstein',pr:'Rätsel zurücksetzen',rad:1.5,vis:()=>!gt.done,talk(){blk0.x=b0[0];blk0.z=b0[1];blk0.m.position.set(b0[0],blk0.hy,b0[1]);plateCheck();sfx('ui');toast('↺ Der Block steht wieder am Anfang')}})}
        INT.push({x:bx-ux*.9,z:bz-uz*.9,name:'Verschlossenes Tor',pr:'Untersuchen',rad:1.9,vis:()=>!gt.done,talk(){tries.n++;const H=kind==='torch'?['Zwei Fackelhalter stehen vor dem Tor. Sie sind kalt.','Vielleicht öffnet Licht das Tor – beide Fackeln müssen brennen.','Schau zur Fackel und nutze den 🔥 Feuerstab, dann zur zweiten.']
          :['Vor dem Tor ist eine Druckplatte in den Boden gelassen.','Ein Steinblock steht gleich daneben. Etwas Schweres muss auf die Platte.','Stell dich hinter den Block – auf die Seite weg vom Tor – und schieb ihn zum Tor hin. Verschoben? Der Rücksetzstein stellt alles zurück.'];
          say([['Zotik',H[Math.min(2,tries.n-1)]+(tries.n<3?' (Noch einmal untersuchen für einen deutlicheren Hinweis.)':'')]])}})}
      const chx=c0x-ux*.6,chz=c0z-uz*.6,ch=makeChest();if(hard)tintModel({root:ch},0x8ad8ff,.45);ch.position.set(chx,0,chz);ch.rotation.y=Math.atan2(ux,uz);scene.add(ch);
      INT.push({x:chx,z:chz,name:hard?'Rätselschatz':'Nischenschatz',pr:'Öffnen',rad:1.9,vis:()=>!D.got[id],talk(){D.got[id]=1;ch.visible=false;S.lf=S.lf||{pz:0};S.lf.pz++;const sh=hard?60+n*15:25+n*8;S.shards+=sh;let it='';
        if(hard&&R()<.6){S.potions++;it=' und 🧪 Heiltrank'}sfx('level');emit(chx,1,chz,hard?0x8ad8ff:0xffe08a,30,4,.8,.7,2);toast((hard?'🧩 Kammer-Rätsel gelöst! ':'🧩 Rätsel gelöst! ')+'+'+sh+' 💎'+it+' · gelöste Rätsel: '+S.lf.pz);saveGame(true)}});k++}}
  /* Gegner */
  const cells=[];for(let i=1;i<N-1;i++)for(let j=1;j<N-1;j++)if(!g[i][j]&&dist[i][j]>3&&Math.max(Math.abs(i-hc[0]),Math.abs(j-hc[1]))>1&&!nicheC.has(i+','+j))cells.push([i,j]);
  /* Ausstattung wie in alten Dungeons (Fackeln, Krüge, Kisten, Statuen …), Start, Halle und Rätselnischen bleiben frei */
  {const sk=(i,j)=>(i<=1&&j<=1)||(Math.abs(i-hc[0])<=1&&Math.abs(j-hc[1])<=1)||nicheC.has(i+','+j);const KD=DST().deko(ST,kitOf(n),scene,DG().gridSpots(g,N,cx,cz,CS,sk),[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>[hx+a*6.7,hz+b*6.7,Math.atan2(-a,-b)]),mul32(f*97+n*13));for(const [x,z] of KD.ort)addCol(x,z,.45);
    const sk2=(i,j)=>sk(i,j)||KD.zu.has(i+','+j);DG().dress(scene,g,N,cx,cz,CS,mul32(f*313+n*71),{glow:gl,rock:ST.s,stone:ST.s,h:2.8,skip:sk2,cave:!ST.glatt});kkDress(scene,g,N,cx,cz,CS,f*31+n*7,sk2,ST.ban||[])}
  const ne=Math.min(15,6+f*2+(n>5?1:0)+(mode==='hunt'?1:0));for(let q=0;q<ne&&cells.length;q++){const [i,j]=cells.splice(R()*cells.length|0,1)[0],k0=R()<.5?'a'+n:'b'+n,e=spawnEnemy(Math.random()<.35?skelKey():k0,cx(i),cz(j));e.summoned=true}
  /* Start: Ausgangskristall und (außer auf der letzten Ebene) die verschlossene Treppe */
  const side=g[2][1]?[0,2.2]:[2.2,0],ex=cx(1)-side[0]*.8,ez=cz(1)-side[1]*.8,xc=new T.Group();xc.position.set(ex,0,ez);xc.add(mk(G.oct,M(0x6af0ff,{e:0x2ac0ff,ei:1.8}),0,1.4,0,.4,.75,.4,false));xc.add(glow(0x6af0ff,3.4,0,1.4,0,.7));scene.add(xc);
  animObjs.push({fn(t){xc.children[0].rotation.y=t;xc.children[0].position.y=1.4+Math.sin(t*2)*.1}});
  INT.push({x:ex,z:ez,name:'Ausgangskristall',pr:D.mw?'Burg verlassen':'Vorhallen verlassen',rad:1.8,talk(){say([['Zotik',(D.mw?'Die Burg verlassen? ':'Die Vorhallen verlassen? ')+'Beim nächsten Mal ordnen sich die Gänge neu, und ich beginne auf der ersten Ebene.']],null,[{t:'Verlassen',fn:()=>dunLeave(false)},{t:'Weiter erkunden',fn(){}}])}});
  const rune=(x,z,to,on)=>{const m=new T.Group();m.position.set(x,0,z);m.add(mk(G.cyl,M(gl,{e:gl,ei:.7,r:.2,t:1}),0,.04,0,1.1,.05,1.1,false));m.add(glow(gl,3,0,.8,0,.42));scene.add(m);animObjs.push({fn(){m.visible=on()}});
    INT.push({x,z,name:'Runentor',pr:'Abkürzung nehmen',rad:1.9,vis:on,talk(){sfx('quest');emit(pl.x,1,pl.z,gl,30,5,.8,.7,2);pl.x=to[0];pl.z=to[1];pl.vx=pl.vz=0;fel.x=pl.x+1;fel.z=pl.z+1;placeParty();emit(pl.x,1,pl.z,gl,30,5,.8,.7,2)}})};
  if(!last){const sx2=cx(1)+side[0],sz2=cz(1)+side[1],stg=new T.Group();stg.position.set(sx2,0,sz2);for(let q=0;q<4;q++)stg.add(mk(G.box,M(0x8a8aa0),0,.1,-q*.5+.8,3-q*.5,.2,.8));stg.add(mk(G.cyl,M(0x0a0a14),0,.02,0,1.4,.04,1.4,false));const lk=glow(0xff5a5a,3,0,1.2,0,.6);stg.add(lk);scene.add(stg);animObjs.push({fn(){lk.material.color.setHex(D.key?0xffe27a:0xff5a5a)}});
    INT.push({x:sx2,z:sz2,name:'Treppe',get pr(){return D.key?(D.mw?'Treppe nach oben':'Treppe nach unten')+' (Ebene '+(f+1)+')':'🔒 Verschlossen'},rad:2.4,talk(){if(!D.key)return say([['Zotik','Verschlossen. Der Schlüssel muss irgendwo am Ende dieser Gänge liegen.']]);D.f=f+1;dunGo()}});
    /* Halle: Schlüsseltruhe und ihr Schutz */
    let open=mode!=='puzzle',kx=hx,kz=hz-4.5,ky=0;
    if(mode==='puzzle'){const kind=['tones','lights','statues','pairs','order','pattern','sum','dark'][(n*3+f)%8],pz=RMS().build(kind,{x0:hx-5,x1:hx+5,z0:hz-3,z1:hz+5.5},{lv:D.mw?8:n,R,tx:kx,tz:kz},()=>{open=true;S.lf=S.lf||{pz:0};S.lf.pz++;toast('🗝️ Die Schlüsseltruhe ist frei · gelöste Rätsel: '+S.lf.pz);WLD.refresh()});WLD.pz=pz}
    else if(mode==='jump'){const slab=(x,z,top,r)=>{const m=new T.Group();m.position.set(x,top,z);platSkin(m,r,n,ST.platte());m.add(mk(G.cyl,TX.tri('stone',0xb4b8d0,{s:.6,gain:1.9,n:.9}),0,-.15,0,r,.3,r));m.add(mk(G.cyl,M(gl,{e:gl,ei:1.4,r:.2}),0,-.31,0,r*.82,.05,r*.82,false));m.add(glow(gl,r*2.4,0,-.5,0,.3));scene.add(m);PLAT.push({x,z,hx:r*.86,hz:r*.86,top,th:.34})};
      slab(hx-5.2,hz+4.6,1.15,1.5);slab(hx-1.2,hz+4.6,2.3,1.5);slab(hx+2.8,hz+4.6,3.45,1.5);slab(hx+4.4,hz+.6,4.6,1.7);kx=hx+4.4;kz=hz+.2;ky=4.6;slab(kx,hz-3.6,5.6,2.3);kz=hz-3.6}
    const ch=makeChest();tintModel({root:ch},0xffd45a,.5);ch.position.set(kx,ky?5.6:0,kz);scene.add(ch);const sealG=glow(0xff5a5a,3.4,kx,(ky?5.6:0)+1,kz,.6);scene.add(sealG);
    const free=()=>open&&(mode!=='hunt'||!E.some(e=>!e.dead));animObjs.push({fn(){sealG.visible=!D.key&&!free();ch.visible=!D.key}});
    INT.push({x:kx,z:kz,name:'Schlüsseltruhe',get pr(){return free()?'Schlüssel nehmen':'🔒 Versiegelt'},rad:2.4,vis:()=>!D.key&&(!ky||Math.abs(pl.y-5.6)<1),talk(){if(!free())return say([['Zotik',need()]]);D.key=true;sfx('level');toast('🗝️ Schlüssel der Ebene '+f+' gefunden');emit(kx,(ky?5.6:0)+1,kz,0xffe08a,30,5,.8,.7,2);WLD.refresh()}});
    WLD.keyAt=[kx,kz,ky?5.6:0];
    rune(hx-1.6,hz-1.2,[cx(1),cz(1)+.6],()=>D.key);rune(cx(1)+side[1]*.9+.2,cz(1)+side[0]*.9+.2,[hx-1.6,hz+.4],()=>D.key)}
  else{const b=spawnEnemy('m'+n,hx,hz-2);b.mini=true;b.boss=true;b.summoned=true;b.wake=[hx,hz+2];boss=b;ARENA.x=hx;ARENA.z=hz;
    const pt=new T.Group();pt.position.set(hx,0,hz-5.5);pt.add(mk(G.cyl,M(gl,{e:gl,ei:1.8,r:.2,t:1}),0,1.6,0,1.3,3.2,.12,false));pt.add(glow(gl,6,0,1.6,0,.6));scene.add(pt);animObjs.push({fn(){pt.visible=!E.some(e=>e.mini&&!e.dead)}});
    INT.push({x:hx,z:hz-5.2,name:'Tor nach draußen',pr:'Hindurchgehen',rad:2.4,vis:()=>!E.some(e=>e.mini&&!e.dead),talk(){dunLeave(true)}})}
  /* eine Truhe in einer Sackgasse */
  if(dead.length){const [i,j]=dead[R()*dead.length|0],id=n+'dv'+f,o={id,x:cx(i),z:cz(j),m:makeChest(),reward:{shards:40+n*20+f*20,potions:f===1?1:0},pr:'Truhe öffnen'};if(S.chests[id])o.m.visible=false;o.m.position.set(o.x,0,o.z);scene.add(o.m);chests.push(o)}
  WLD.mbg=(function(){const c=document.createElement('canvas');c.width=260;c.height=310;const x=c.getContext('2d');x.fillStyle='#0a0e24';x.fillRect(0,0,260,310);x.fillStyle='#3a3a5a';
    for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(!g[i][j])x.fillRect(X0+i*CS+130,Z0+j*CS+234,CS,CS);x.fillStyle='#ffe27a';x.fillRect(hx-3+130,hz-3+234,6,6);return c})();MBG=WLD.mbg;
  WLD.refresh()}
/* Camp: begehbare Vorwelt mit Lagerfeuer, Zelten und den Gefährten am Feuer (Start eines neuen Spiels, später jederzeit über die Weltreise) */
/* ---- Die Pixelpforte: bunter Würfelraum mit Knopf, dahinter das 16-Bit-Abenteuer (snes.js) ---- */
let _px=null;const PX=()=>_px||(_px=createPixel({S:()=>S,audio:()=>{initAudio();return{AC,master}},save:()=>saveGame(true),onExit:d=>pixExit(d)}));
function buildPixRoom(){const R=9.5;
  WLD={n:14,C:CHP[14],h:()=>0,blocked:(x,z)=>Math.abs(x)>R-.6||Math.abs(z)>R-.6,zone:()=>'pix',ims:[],edKeys:[],terr:null,zn:{pix:['Die Pixelpforte','Ein bunter Raum'],camp:['',''],village:['',''],forest:['',''],ruin:['','']},path:()=>0,mbg:null,spawn:[0,7],pix:true,
    refresh(){$('qt').textContent='Die Pixelpforte';$('qo').textContent=S.fl.pix_done?'Kieselbach leuchtet wieder. Der Knopf bringt dich jederzeit zurück.':'Stell dich auf den leuchtenden Knopf in der Mitte.'},
    menuQuest(){return `<h3>🕹 Die Pixelpforte</h3><p style="color:var(--dim);font-size:13px">Ein bunter Raum aus Würfeln. Wer auf den Knopf tritt, landet in einer Welt aus 16 Bit – als klassisches Rollenspiel mit Dorf, Turm, Rätseln und Rundenkämpfen.</p>`},
    kill(){},zoneEnter(){},ensureBoss(){},sealedNow:()=>false,spawnMini(){}};
  setAtmos({top:[.03,.01,.08],mid:[.08,.03,.16],hor:[.2,.08,.3],aur:[.6,.3,.9],ms:[.2,.1,.3],gr:[.06,.04,.1],moon:0xffc8ff,mg:[0x2a1a3a,0x1a0a2a],fog:0x120820,fd:.02,hemi:[0xc0a0ff,0x201030,.7],lite:[0xffd0ff,.45],stars:1,expo:1.15});
  const g=new T.Group();scene.add(g);const q=new T.Object3D(),col=new T.Color(),N=20,cell=R*2/N;
  /* Boden: bunte Kacheln (eine Instanz-Gruppe) */
  const fm=new T.InstancedMesh(new T.BoxGeometry(cell*.96,.2,cell*.96),new T.MeshStandardMaterial({roughness:.5,metalness:.1}),N*N);
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){q.position.set(-R+(i+.5)*cell,-.1,-R+(j+.5)*cell);q.updateMatrix();const k=i*N+j;fm.setMatrixAt(k,q.matrix);col.setHSL(((i*7+j*13)%N)/N,.75,.3+((i+j)%2)*.08);fm.setColorAt(k,col)}
  fm.receiveShadow=true;g.add(fm);WLD.terr=fm;
  /* Wände: Pixel-Mosaik, an der Nordwand ein Bild der Pixelwelt */
  const mos=document.createElement('canvas');mos.width=mos.height=32;{const x=mos.getContext('2d');for(let i=0;i<32;i++)for(let j=0;j<32;j++){x.fillStyle=`hsl(${(i*11+j*7)%360},70%,${18+((i*j)%5)*5}%)`;x.fillRect(i,j,1,1)}}
  const mt=new T.CanvasTexture(mos);mt.magFilter=T.NearestFilter;mt.minFilter=T.NearestFilter;const wm=new T.MeshBasicMaterial({map:mt});
  for(const [x,z,ry] of [[0,-R,0],[0,R,Math.PI],[-R,0,Math.PI/2],[R,0,-Math.PI/2]]){const w=new T.Mesh(new T.PlaneGeometry(R*2,8),wm);w.position.set(x,4,z);w.rotation.y=ry;g.add(w)}
  const pv=new T.CanvasTexture(PX().preview());pv.magFilter=T.NearestFilter;pv.minFilter=T.NearestFilter;const scr=new T.Mesh(new T.PlaneGeometry(6.4,5.6),new T.MeshBasicMaterial({map:pv,color:0x8a8a8a,toneMapped:false}));scr.position.set(0,3.6,-R+.05);g.add(scr);
  const fr=new T.Mesh(new T.BoxGeometry(6.9,6.1,.12),M(0x2a1a3a,{e:0xb06cff,ei:.6}));fr.position.set(0,3.6,-R+.01);g.add(fr);
  /* schwebende Würfel */
  const CN=48,cm=new T.InstancedMesh(new T.BoxGeometry(.5,.5,.5),new T.MeshStandardMaterial({emissive:0xffffff,emissiveIntensity:.35,roughness:.4}),CN),cd=[];
  for(let i=0;i<CN;i++){const a=i*2.39,r=3+(i%7)*.85;cd.push([Math.cos(a)*r,1.4+(i%5)*.9,Math.sin(a)*r,i]);col.setHSL((i*.137)%1,.85,.55);cm.setColorAt(i,col)}g.add(cm);
  /* Knopf in der Mitte */
  const bt=new T.Group();bt.position.set(0,0,-3);bt.add(mk(G.cyl,M(0x3a3a4a,{r:.4}),0,.08,0,2.2,.16,2.2));const cap=mk(G.cyl,M(0xff3a5a,{e:0xff2a4a,ei:1.4}),0,.24,0,1.5,.18,1.5,false);bt.add(cap);bt.add(glow(0xff5a8a,4,0,.6,0,.7));g.add(bt);
  const pt=new T.PointLight(0xff80c0,2,16,1.6);pt.position.set(0,4,0);g.add(pt);
  animObjs.push({fn(t){if(!WLD||!WLD.pix)return;for(const [x,y,z,i] of cd){q.position.set(x,y+Math.sin(t*.8+i)*.3,z);q.rotation.set(t*.4+i,t*.3+i*.5,0);q.updateMatrix();cm.setMatrixAt(i,q.matrix)}cm.instanceMatrix.needsUpdate=true;
    pt.color.setHSL((t*.08)%1,.8,.6);cap.position.y=.24+Math.sin(t*4)*.03;
    if(mode==='play'&&!dlg.on&&!menuOpen&&!X.pxGo&&Math.hypot(pl.x,pl.z+3)<1.05)pixEnter()}});
  INT.push({x:0,z:-3,name:'🔴 Leuchtender Knopf',pr:'Draufstellen',rad:2.4,talk(){pixEnter()}});
  WLD.refresh()}
function pixArrive(){X.pxGo=0;if(S.fl.pix_seen)return;S.fl.pix_seen=1;setCam({from:{p:[0,8,14],l:[0,3,-6]},to:'player',d:4});
  setTimeout(()=>say([['Zotik','Wo … bin ich hier gelandet? Alles besteht aus bunten Würfeln.'],['???','Willkommen, Reisender. Hinter diesem Knopf liegt eine Welt aus sechzehn Bit. Eine Welt, der man die Farben gestohlen hat.'],['Zotik','Das Bild an der Wand … das ist Kieselbach! Das Spiel auf Miras altem Kasten. Als Kind bin ich nie bis oben in den Turm der Farben gekommen.'],['???','Ein Riss hat diese Erinnerung verschluckt. Und etwas Graues frisst ihre Farben.'],['Lyra','Grau … genau so sah Lunaris aus, kurz bevor der Riss aufging.'],['???','Tritt auf den Knopf, wenn du bereit bist. Hol dir deine Erinnerung zurück.']]),900)}
function pixEnter(){if(X.pxGo||mode!=='play')return;X.pxGo=1;sfx('portal');const t0=time,pr0=renderer.getPixelRatio();
  const o={fn(t){const k=Math.min(1,(t-t0)/1.3);renderer.setPixelRatio(Math.max(.035,pr0*(1-k)*(1-k)));renderer.setSize(innerWidth,innerHeight,false);$('fade').style.opacity=k>.75?(k-.75)*4:0;
    if(k>=1){animObjs.splice(animObjs.indexOf(o),1);mode='pix';$('hud').hidden=true;if(musGain)musGain.gain.value=0;setQ(qLv);PX().start();setTimeout(()=>{$('fade').style.opacity=0},50)}}};animObjs.push(o)}
function pixExit(done){mode='play';$('hud').hidden=false;if(musGain)musGain.gain.value=.2;pl.x=0;pl.z=4;pl.face=0;placeParty();X.pxGo=0;
  if(done&&!S.fl.pix_done){S.fl.pix_done=1;S.shards+=600;S.items.ether=(S.items.ether||0)+3;setTimeout(()=>{banner('🕹 Die Pixelpforte gemeistert','Kieselbach leuchtet wieder · +600 Splitter · 3 Äther');sfx('level');setTimeout(()=>say([['Zotik','Der Grauwächter … das war dasselbe Grau wie bei den Vier Gesichtern.'],['Lyra','Dann waren sie schon in deinen Kindheitserinnerungen. Die Risse haben viel früher angefangen, als alle dachten.'],['Zotik','Und jetzt habe ich die Erinnerung zurück. Bunt, wie sie war.']]),1800)},400)}
  saveGame(true);if(WLD&&WLD.refresh)WLD.refresh()}
/* ---- Weltkarte: Wegpfade zwischen den Welten, Meer mit Stegen für die Nautilux, Märchen-Inseln draußen ---- */
function owGo(from){if(!chOpen(15))return;X.owFrom=from;X.jr='fade';X.noDetour=1;travel(15);X.jr=0;X.noDetour=0}
const OVL=[],OVSC={24:.055,28:.065,21:.2},OVPART={21:'zauberspiegel',24:'burg',28:'schiff',32:'muehle',22:'turm',23:'turm',25:'turm',26:'turm',27:'turm',29:'herzschloss',30:'leuchtturm',31:'lampenturm',33:'sendeturm',34:'burgturm',35:'koenigsturm',36:'kirchturm'};
function buildOver(){OVL.length=0;const O=createOverworld({T,M,mk,G,glow,scene,MINI,TX,NAT,landmark:(isl,n,sc,mw)=>{OVL.push({isl,n,sc,mw,done:0})}}).build({open:n=>chOpen(n),mw:n=>MW.find(w=>w.n===n)});
  const zn={village:['Weltkarte',''],forest:['Weltkarte',''],ruin:['Weltkarte',''],cave:['Weltkarte','']};for(const k in OWN)zn['r'+k]=[wInfo(+k).name+' · Umland','Weltkarte'];
  const pts=[];for(const m of O.marks){const w=wInfo(m.n);pts.push({x:m.x,z:m.z,rad:m.mw?15:12,name:w.name,pr:m.open?'Betreten':'Versiegelt',mw:m.mw,talk(){
    if(!chOpen(m.n))return say([['Zotik',m.mw?'Ein Schleier aus Rissenergie liegt über der Insel. Sie öffnet sich nach '+wInfo((MW.find(w=>w.n===m.n)||{link:1}).link).name+'.':'Eine Kuppel aus Rissenergie versperrt den Weg nach '+w.name+'. Erst wenn das vorige Kapitel geschafft ist, öffnet sie sich.']]);
    X.jr='fade';X.noDetour=1;travel(m.n);X.jr=0;X.noDetour=0}})}
  for(const d of O.docks)pts.push({x:d.lx,z:d.lz,rad:4.5,name:'Steg',get pr(){return naut.on?'Kurs setzen':'Nautilux rufen'},talk(){if(!S.fl.naut)return say([['Zotik','Ein Steg. Mit einem Boot käme man hier übers Meer … Professorium baut gerade an einem.']]);
    if(naut.on)return shipCourse();
    say([['Zotik','Die Nautilux wartet am Steg. Wohin?']],null,[{t:'🧭 Kurs setzen (jede erreichte Welt)',fn:()=>shipCourse()},{t:'🌊 Frei übers Meer fahren',fn:()=>{naut.f=0;mount();pl.x=d.x;pl.z=d.z;toast('🚤 Auf dem Meer: '+KH('use')+' = Kurs setzen · '+KH('naut')+' = an Land')}}])}});
  const course={name:'Nautilux',pr:'Kurs setzen',talk:()=>shipCourse()};
  const isl=O.marks.filter(m=>m.mw);
  WLD={n:15,C:CHP[15],h:O.H,blocked:O.blocked,zone:(x,z)=>'r'+O.nearest(x,z)[0],ims:[],edKeys:[],terr:O.terr,zn,path:()=>0,mbg:O.mbg,spawn:[OWN[1][0],OWN[1][1]+16],over:true,
    rocks:(x,z)=>isl.some(m=>Math.hypot(x-m.x,z-m.z)<7),
    near(x,z){let b=null,bd=1e9;for(const p of pts){const d=Math.hypot(x-p.x,z-p.z);if(d<p.rad&&d<bd){bd=d;b=p}}return b||(naut.on&&!nAir()&&owLake(x,z)?course:null)},
    spawnAt(n){const o=OWN[n]||OWN[1];for(let r=15;r<40;r+=1.5)for(let a=0;a<6.283;a+=.35){const x=o[0]+Math.sin(a+Math.PI)*r,z=o[1]-Math.cos(a+Math.PI)*r;if(!O.blocked(x,z)&&O.dPath(x,z)<3)return[x,z,Math.atan2(x-o[0],z-o[1])]}return[o[0],o[1]+16,0]},
    refresh(){$('qt').textContent='🗺️ Weltkarte';$('qo').textContent='Wegpfade führen zu jeder Welt, auch zu den Märchen-Inseln (✋ Betreten). Am Steg rufst du die Nautilux und setzt Kurs auf jede erreichte Welt.'},
    menuQuest(){return `<h3>🗺️ Weltkarte</h3><p style="color:var(--dim);font-size:13px">Die Wegpfade verbinden alle Welten. Am Wahrzeichen einer Welt ✋ betreten. Auch die Märchen-Inseln erreichst du zu Fuß über ihre Landzunge. Geschlossene Welten liegen unter einer Kuppel aus Rissenergie. An den Stegen (blaues Licht) rufst du die Nautilux: 🧭 Kurs setzen bringt dich zu jeder erreichten Welt, gesperrte sind ausgegraut. Aus jeder Welt kommst du zurück, wenn du an ihren Rand läufst oder den Wegweiser am Eingang nutzt.</p>`},
    kill(){},zoneEnter(){},ensureBoss(){},sealedNow:()=>false,spawnMini(){}};
  /* Monster der Weltkarte: an den Wegpfaden streifen Gegner der nächsten Welt umher (Echtzeitkampf),
     auf dem Meer ziehen Flossen – mit der Nautilux berührt, beginnt ein rundenbasierter Seekampf (seabattle.js) */
  WLD.docks=O.docks;WLD.water=O.water;WLD.marks=O.marks;WLD.clearTrees=O.clearTrees;const lvOf=(x,z)=>O.nearest(x,z)[0];
  /* Monster der Weltkarte: an den Wegpfaden jeder offenen Welt streifen Gegner ihrer Region umher (Symbolgegner).
     Wer sie berührt, kämpft rundenweise (seabattle.js, zu Fuß); auf dem Meer ziehen Flossen – mit der Nautilux berührt beginnt der Seekampf */
  const roam=[],regOf=m=>m.mw?((MW.find(w=>w.n===m.n)||{link:1}).link):m.n,newRoam=r=>{if(r.P)scene.remove(r.P.root);const L=SBX().pool('land',r.k),d=L[Math.random()*L.length|0];r.def=d;r.P=d.mk();r.P.root.scale.setScalar(d.kk?1.1:d.sc*.7);scene.add(r.P.root);r.x=r.hx;r.z=r.hz;r.gone=0;r.rt=0};
  for(const m of O.marks){if(!m.open)continue;const k=regOf(m);for(let i=0;i<2;i++){for(let t=0;t<40;t++){const a=Math.random()*6.283,rr=20+Math.random()*16,x=m.x+Math.sin(a)*rr,z=m.z+Math.cos(a)*rr;if(O.blocked(x,z)||O.dPath(x,z)>12)continue;const r={k,hx:x,hz:z,a:Math.random()*6.28,t:Math.random()*5};newRoam(r);roam.push(r);break}}}
  WLD.roam=roam;
  const fins=[],fm=M(0x1a2a3a,{r:.4}),wm=new T.MeshBasicMaterial({color:0xe8f8ff,transparent:true,opacity:.55,depthWrite:false});
  const finAt=()=>{for(let t=0;t<200;t++){const x=(Math.random()-.5)*360,z=-70+(Math.random()-.5)*580;if(O.water(x,z)&&O.H(x,z)<OW_WL-1.2&&!O.docks.some(d=>Math.hypot(d.x-x,d.z-z)<30)&&Math.hypot(x-pl.x,z-pl.z)>40)return[x,z]}return null};
  for(let i=0;i<22;i++){const p=finAt();if(!p)continue;const g=new T.Group();g.position.set(p[0],OW_WL,p[1]);const fn=mk(G.cone,fm,0,.55,0,.32,1.3,.08);fn.rotation.z=-.25;g.add(fn);try{const F=TFX().make(i%3?'seeschlange':'tiefseefisch',[0x3a8a9a,0x6a5ab8,0x2a6a8a][i%3],false);if(F&&F.root){F.root.scale.setScalar(1.5);F.root.position.y=-.55;g.add(F.root);fn.visible=false}}catch(e){}const wk=mk(G.tor,wm,0,.05,0,1.1,1.1,.25,false);wk.rotation.x=Math.PI/2;g.add(wk);scene.add(g);fins.push({g,wk,x:p[0],z:p[1],a:Math.random()*6.28,gone:0,rt:0})}
  /* Echtzeitkampf auf der Weltkarte: das berührte Symbolwesen wird zu echten Gegnern (auf See schweben sie über dem Wasser, die Nautilux darf dann angreifen) */
  const realFight=(r,kinds,sea)=>{if(r.gone)return;r.gone=1;r.rt=0;const n=sea?2:1+(Math.random()*2|0);for(let i=0;i<n;i++){const a=i*2.4+Math.random(),k=kinds[Math.random()*kinds.length|0],e=spawnEnemy(k,pl.x+Math.sin(a)*9,pl.z+Math.cos(a)*9);e.st='chase';if(sea){e.sea=1;e.y=OW_WL}}
    if(sea){toast('🌊 Seemonster! '+KH('atk')+' = Angriff von Bord')}else toast('⚔️ Gegner!')};
  WLD.fins=fins;WLD.tick=dt=>{if(X.sea||dlg.on)return;for(const v of OVL){if(v.done||Math.hypot(pl.x-v.isl.position.x,pl.z-v.isl.position.z)>140)continue;v.done=1;const K=kitOf(v.n),nm=v.mw?OVPART[v.n]:'wahrzeichen';if(K&&nm)K.fit(v.isl,nm,{s:OVSC[v.n]||.115,y:.02,hide:v.isl.children.filter(c=>c.isMesh&&!c.userData.keep).slice(4)})}const sail=naut.on&&!nAir();
  for(const r of roam){if(r.gone){r.P.root.visible=false;r.rt+=dt;if(r.rt>50&&Math.hypot(pl.x-r.hx,pl.z-r.hz)>40)newRoam(r);continue}const g=r.P.root,d=Math.hypot(pl.x-r.x,pl.z-r.z);if(d>110){g.visible=false;continue}g.visible=true;r.t+=dt;
    const ch=!naut.on&&!pl.dead&&d<13&&!SBX().cool&&(r.stun||0)<time,tx=ch?pl.x:r.hx+Math.sin(r.t*.3)*7,tz=ch?pl.z:r.hz+Math.cos(r.t*.23)*7,ta=Math.atan2(tx-r.x,tz-r.z),sp=(ch?4.4:1.6)*dt;r.a+=ang(r.a,ta)*Math.min(1,dt*5);
    const nx=r.x+Math.sin(r.a)*sp,nz=r.z+Math.cos(r.a)*sp,mv=Math.hypot(tx-r.x,tz-r.z)>1;if(mv&&!O.blocked(nx,nz)){r.x=nx;r.z=nz}g.position.set(r.x,O.H(r.x,r.z)+(r.def.hov?.8+Math.sin(time*2+r.hx)*.15:0),r.z);g.rotation.y=r.a;
    if(r.P.kk)KK.walk(r.P.kk,mv?(ch?1:.5):0);else if(r.P.legs){const s=Math.sin(time*(ch?13:7))*(mv?.6:.05);r.P.legs.forEach((q,i)=>{if(q)q.rotation.x=i===0||i===3?s:-s})}
    if(ch&&d<2.4){if(turnFor('map')){r.pre='f';r.fled=function(){this.stun=time+8;const a=Math.atan2(this.x-pl.x,this.z-pl.z);this.x+=Math.sin(a)*8;this.z+=Math.cos(a)*8};SBX().start(r.k,r,'land');if(X.sea)g.visible=false;return}realFight(r,['wolf','skw','skn','rift'],false);g.visible=false;return}}for(const f of fins){if(f.gone){f.g.visible=false;f.rt+=dt;if(f.rt>60){const p=finAt();if(p){f.x=p[0];f.z=p[1];f.gone=0;f.rt=0;f.g.visible=true}}continue}
    const dx=pl.x-f.x,dz=pl.z-f.z,d=Math.hypot(dx,dz),ch=sail&&d<40&&(f.stun||0)<time;if(ch)f.a=Math.atan2(dx,dz);else f.a+=(Math.random()-.5)*dt*1.6;const sp=(ch?5.4:2)*dt,nx=f.x+Math.sin(f.a)*sp,nz=f.z+Math.cos(f.a)*sp;
    if(O.water(nx,nz)&&O.H(nx,nz)<OW_WL-.6){f.x=nx;f.z=nz}else f.a+=Math.PI*.7;f.g.position.set(f.x,OW_WL+Math.sin(time*2+f.a)*.06,f.z);f.g.rotation.y=f.a;f.wk.scale.setScalar(1+Math.sin(time*3+f.x)*.15);
    if(sail&&d<3.8&&!pl.dead&&(f.stun||0)<time){if(turnFor('sea')){f.pre='f';f.fled=function(){this.stun=time+8;this.a+=Math.PI};SBX().start(lvOf(f.x,f.z),f)}else realFight(f,['rift','rift','skm'],true)}}};
  setAtmos({top:[.16,.36,.72],mid:[.36,.58,.86],hor:[.78,.84,.9],aur:[.3,.5,.8],ms:[.5,.62,.85],gr:[.18,.3,.18],moon:0xffffff,mg:[0x4a7a5a,0x2a5a4a],fog:0xa8cce8,fd:.0035,hemi:[0xe8f2ff,0x4a5a3a,1],lite:[0xfff2d8,1.2],stars:0,expo:1.05});
  animObjs.push({fn:t=>O.anim(t)});WLD.refresh()}
/* Wegweiser am Eingang jeder Kapitelwelt (und in Lunaris): führt auf die Weltkarte */
/* Abenteurerlager (KayKit-Figuren, CC0): in jeder Kapitelwelt rastet eine kleine Gruppe am Feuer, gibt Tipps zur Welt und einmal einen Proviant */
const ADV=[['m6','Ser Brannick','sword_1handed','shield_badge_color',[0xe0ab84,0x4a2c1a,0x2a5a9a,0x5a6472,0x3a3a44,0xd8b050]],['f4','Hrolda','axe_2handed',null,[0xf0c8a4,0xc8622a,0x8a3a2a,0x6a4a32,0x4a3a30,0xd8a850]],['f2','Maelis','staff','spellbook_open',[0xf6d0b0,0x4a2a6a,0x6a4ab0,0xf0e8f8,0x3a2a5a,0xe8c868]],
  ['m4','Kesh','bow_withString',null,[0xb97f56,0x1c1412,0x4a6a3a,0xc8b890,0x4a4034,0xa89050]],['f1','Tamsin','dagger','dagger',[0xecbb92,0x2a1c16,0x2a7a7a,0xf0e6d0,0x5a3a4a,0xe0a040]],['m9','Der Graue','crossbow_1handed',null,[0xdca078,0xa8a4a0,0x5a5e68,0xd8d4cc,0x34363e,0xa8b0c0]]];
const ADVT={2:'Im Wald kreisen die Wölfe – lass sie zu dir kommen, dann triffst du sie im Ausholen.',3:'Hier wächst alles schneller, auch die Dornen. Feuer macht den Weg frei.',4:'Die Uhren in dieser Stadt gehen falsch – manchmal öffnet genau das Türen.',5:'Unter dem Wasser liegt mehr als Sand. Mit der Nautilux kommst du überall hin.',
  6:'Kälte zehrt. Halte Heiltränke bereit und bleib in Bewegung.',7:'Der Boden hier glüht. Spring nicht blind – manche Felsen tragen nicht.',8:'Sterne lügen nicht. Folge den hellen Pfaden am Himmel.',9:'Die Ringe ziehen an allem. Weich seitlich aus, nicht nach hinten.',10:'Wir sind nah am Kern. Was hier wartet, ist alt und zornig.',11:'Jenseits davon kennt niemand den Weg. Du bist der Erste.'};
/* Dorfbewohner aus den KayKit-Abenteurern (CC0), ohne Rüstung und Waffen, eingefärbt nach ihrer Kleidung – bewusst anders als Zotiks Gefährten.
   Frauen: Magierin (ohne Hut), Schurkin, Kapuze ohne Maske; Männer: Ritter ohne Helm, Barbar, Waldläufer */
function folkNpc(name,v={},w={}){const FEM=new Set(['Elwen','Sari','Sela','Lotte','Amani','Perla','Ysa','Brisa','Zinna','Vael','Nyx','Sora','Eryn','Mina','Greta','Lina','Mara','Tilda','Lumi','Samira','Maris','Hilde','Nella','Sille','Iris','Marla','Wenke','Glimma','Nerea','Brenna','Veyra','Stella','Nuri']);if(CAST_KK[name.toLowerCase()]||VK_CAST[name.toLowerCase()])return kkCast(name.toLowerCase());const FOLK={f:[['ad_ma',/Hat|Cape/],['ad_ro',/Cape/],['ad_rh',/Mask|Cape/],['ad_ma',/Hat/]],m:[['ad_kn',/Helmet|Visor|Cape/],['ad_ba',/BearHat/],['ad_ra',/Quiver|Cape/],['ad_ba',/^$/],['ad_ra',/Quiver/]]};const f=v.g==='f'||(v.g!=='m'&&(FEM.has(name)||/in$/.test(name)||(!v.beard&&!v.bald&&[1,2,3].includes(v.hs)))),L=!f&&v.beard?FOLK.m.filter(q=>q[0]==='ad_ba'):FOLK[f?'f':'m'],h=[...name].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)>>>0,q=L[h%L.length],kid=(v.sc||1)<.75;
  const o={h:kid?1.1:1.62*(v.sc||1)*(f?.96:1),hide:w.hideX?new RegExp(q[1].source+'|'+w.hideX):q[1],r:w.r,l:w.l,v,name};
  if(w.pal)o.pal={hair:v.hair||0x5a3a22,top:v.cloth||0x8a7a6a,top2:v.cape||v.cloth2||0x5a4a3a,pants:v.cloth2||0x4a3a2a,...(v.skin?{skin:v.skin}:{})};else{o.tint=v.cloth||0xffffff;o.tk=.22}
  if(!(v.skin&&v.skin<0x303030)&&!/[?&]novf/.test(location.search)){const vk=volkTyp(name,v,f,h,w);if(vk){o.vf=vk;o.vfPal=volkFarben(v,h,vk);o.vfHand=1;o.vfWide=v.wide}}
  const P=KK.char(q[0],o);return{root:P.root,kk:P}}
/* Dorfbewohner und Märchenfiguren aus dem Figuren-Baukasten (models/vf/vk_*.glb, tools/zotik-figuren/volk.py), eingefärbt nach ihrer Kleidung.
   Reihenfolge: Flosse, Name (Rolle in der Vorlage), Welt (Theben, Große Mauer, Morgenland), Kleidung. */
function VKN(){return volkTyp.n||(volkTyp.n=[[/Königssohn|Artus|Reldresal|Alan-a-Dale|Will Scarlet|^Prinz/,'m3'],[/Schneewittchen|Königin|Prinzessin|Herzogin|Katrina|^Dame$/,'f6'],[/Fee|Glöckchen|Tochter der Luft/,'f7'],[/Alice|Wendy|Glumdalclitch|Kleine Greet/,'f8'],[/Priesterin/,'f9'],
  [/Mutter Hua|Ältere Schwester|Mulan/,'f10'],[/Esmeralda|Messua|Aladdins Mutter/,'f5'],[/Tigerlilie/,'f4'],[/Eurystheus|Augias|Atlas|Amphitryon|Iolaos|Herakles/,'m13'],[/Sultan|Aladdin|Idris|Großwesir/,'m7'],[/König|Kaiser/,'m8'],
  [/Kapitän|Haken|Hook|Admiral|Moorfischer|Gulliver|Seemann|Matrose/,'m9'],[/Hutmacher|^John$|Clopin|Hofzwerg/,'m10'],[/Peter Pan|Nibs|Tootles|Slightly|Michael|Docht|^Pip$|Robin Hood|^Kind$|Mowgli/,'m12'],
  [/Vater Hua|Kleiner Bruder|Hofbeamter|Pferdehändler|Feldherr|Kampfgefährte/,'m14'],[/Erzbart|Kieselzahn|Funkelstein|Moosbart|Hammerfaust|Brummelbart/,'m15'],[/Merlin|Sternkundige/,'m5'],[/^Sir |Lancelot|Phoebus|General|Torwächter/,'m6'],[/Jäger|Quasimodo|Gringoire|Küster|Bruder Tuck|Little John/,'m4']])}
function volkTyp(name,v,f,h,w={}){if(/Leg/.test(w.hideX||''))return f?'vk_f11':null;
  const n=VKN().find(q=>q[0].test(name)&&(q[1][0]==='f')===f);if(n)return 'vk_'+n[1];
  const t={theben:['f9','m13'],mauer:['f10','m14'],aladdin:['f5','m7']}[w.vw];if(t)return 'vk_'+t[f?0:1];
  if(f)return 'vk_f'+(v.hood?4:v.apron!=null||v.hat?1:[1,2,3,4,2][h%5]);
  if(v.hood)return 'vk_m4';if(v.apron!=null||v.bald)return 'vk_m2';if(v.hat&&v.beard)return 'vk_m5';if(v.beard)return h%3?'vk_m2':'vk_m5';if(v.cape)return 'vk_m3';return 'vk_m'+[1,3,1,4][h%4]}
function volkFarben(v,h,vk){const VHAUT=[0xfcd5b5,0xf6c8a0,0xecbb92,0xd9a27a,0xb07c58],VBORTE=[0xe8c868,0xd8a050,0xc8d0e0,0xe0b080],C=(c,k)=>{const q=new T.Color(c),m=Math.max(q.r,q.g,q.b);return q.multiplyScalar(Math.min(k,1/Math.max(m,.01))).getHex()},top=v.cloth||0x8a7a6a,un=v.cloth2||0x5a4a3a,t=vk.slice(3);
  const skin=new T.Color(v.skin||VHAUT[(h>>>3)%5]);if(skin.r-skin.b<.22)skin.lerp(new T.Color(0xf8cdaa),.65);   // blasse Haut bekommt Wärme
  return{skin:skin.getHex(),hair:v.hair||(v.beard&&h%2?0xe0dcd4:[0x5a3a22,0x2a1c16,0x8a4a2a,0xd9b060,0x6a4128][(h>>>6)%5]),top,top2:/f7|f8|f9|f11|m13/.test(t)?(un===top?C(top,1.5):un):t==='m8'?0xe8d8b0:(h>>>9)%2?0xe9dfcb:v.cape||0xd8c8a8,
    pants:/f6|f8|f11/.test(t)?top:t==='m8'?v.cape||un:C(un,1.25),trim:/f6|m8|m13|f9/.test(t)?0xe8c050:VBORTE[(h>>>11)%4]}}
const ADVC={2:[0x7a9a50,0xa8683a],3:[0xa83040,0xe8d8b0],4:[0xd8b070,0x30a0a0],5:[0xe86a5a,0x40a8c0],6:[0x90b8e0,0xf0f4ff],7:[0x8a2a1a,0x4a3a38],8:[0x6a4aa8,0x2a3a78],9:[0x4a50c0,0xc0c8f0],10:[0xd878b0,0xe8c060],11:[0xc8c0d8,0x6a6080]};
const ADVM={};function advMat(n){const c=ADVC[n]||ADVC[2];return ADVM[n]||(ADVM[n]={stoff:advCloth(c[0]),stoff2:advCloth(c[1])})}
function advCloth(col){const c=new T.Color(col);return new T.MeshStandardMaterial({color:col,vertexColors:true,side:T.DoubleSide,roughness:.95,emissive:c.multiplyScalar(.12)})}
/* Abenteurerlager: Bausatz des Camps (lager.glb) mit Zeltstoff in den Farben der Welt */
function advCamp(n){const p=(()=>{for(let t=0;t<60;t++){const z=-14-t*1.7,x=(WLD.path?WLD.path(z):0)+(t%2?11:-11)+(Math.random()-.5)*4;if(!blocked(x,z)&&colFree(x,z,4)&&!blocked(x+3,z)&&!blocked(x-3,z)&&natFree(x,z,3))return[x,z]}return null})();if(!p)return;
  const [cx,cz]=p,y=hgt(cx,cz),f=new T.Group();f.position.set(cx,y,cz);const mt=advMat(n),R=mul32(n*41+7);
  const KIT=(k,x,z,ry,s=1,m)=>LAGER.fit(f,k,{x,z,ry,s,y:hgt(cx+x,cz+z)-y,mat:m||(k==='zelt2'||k==='zelt3'?mt:undefined)});
  const fl=mk(G.cone0,M(0xffa040,{e:0xff7a20,ei:2.2}),0,.42,0,.24,.6,.24,false);f.add(fl);f.add(glow(0xffa050,3.2,0,.6,0,.7));scene.add(f);animObjs.push({fn(t){fl.scale.set(.24+Math.sin(t*9)*.03,.6+Math.sin(t*13)*.08,.24)}});addCol(cx,cz,.9);
  KIT('feuerstelle',0,0,0,.8);if(n%2===0)KIT('kessel',0,0,n,.8);
  const ta=n*1.7;for(let i=0;i<3;i++){const an=ta+i*2.1+1.05,px=Math.sin(an)*3.3,pz=Math.cos(an)*3.3;KIT('stamm',px,pz,Math.atan2(-px,-pz),.9)}
  const za=n*2.3,zx=Math.sin(za)*6.4,zz=Math.cos(za)*6.4;KIT(n%3===0?'zelt3':'zelt2',zx,zz,Math.atan2(-zz,-zx),1);addCol(cx+zx,cz+zz,1.7);
  const va=za+1.9,vx=Math.sin(va)*5.6,vz=Math.cos(va)*5.6;KIT('vorrat',vx,vz,va);KIT('holz',Math.sin(za-1.7)*5.8,Math.cos(za-1.7)*5.8,za);KIT('schlaf',Math.sin(za+.5)*5.2,Math.cos(za+.5)*5.2,za+.9);
  {const la=za-.9,lx=Math.sin(la)*4.8,lz=Math.cos(la)*4.8;KIT('laterne',lx,lz,la);f.add(glow(0xffc070,2.2,lx+Math.cos(la)*.55,hgt(cx+lx,cz+lz)-y+1.78,lz-Math.sin(la)*.55,.5))}
  const pick=[...ADV].sort((a,b)=>((a[1].charCodeAt(0)*7+n*13)%11)-((b[1].charCodeAt(0)*7+n*13)%11)).slice(0,3);
  pick.forEach((a,i)=>{const an=i*2.1+n,x=cx+Math.sin(an)*2.2,z=cz+Math.cos(an)*2.2,P=vkChar(a[0],a[0][0]==='f'?1.64:1.76,1,{r:a[2],l:a[3]},a[4]);
    addNpc('adv'+n+i,a[1],x,z,P,()=>advTalk(n,a[1],i),Math.atan2(cx-x,cz-z),()=>!S.fl['adv'+n])});
  const L=[];for(let i=0;i<2;i++){const an=za+3.4+i*.9,r=7.4;L.push({k:['barrel_large','crates_stacked'][i],x:cx+Math.sin(an)*r,y:0,z:cz+Math.cos(an)*r,ry:an+Math.PI})}
  for(const q of L){q.y=hgt(q.x,q.z);addCol(q.x,q.z,.5)}placeBrk(scene,L)}
/* Gebäude aus dem KayKit „Medieval Builder Pack“ (CC0) je Kapitelwelt: Mühlen, Gehöfte, Wachtürme, Märkte am Wegesrand (mit Kollision) */
const KBW={2:['lumbermill','mill','watchtower'],3:['market','well','barracks'],4:['well','market','mine'],5:['watermill','well','market'],6:['lumbermill','watchtower','barracks'],7:['mine','barracks','watchtower'],
  8:['watchtower','well','archeryrange'],9:['mill','farm_plot','market'],10:['watchtower','castle','well'],11:['watchtower','barracks']};
const KBR={castle:.95,watchtower:.75,mill:.85,watermill:.8,lumbermill:.9,barracks:1,archeryrange:.9,market:.8,well:.5,mine:.9,farm_plot:.75,house:.85};
function kbDress(n){const L0=KBW[n];if(!L0||!WLD)return;const R=mul32(n*4513+11),out=[];
  for(const k of L0){const s=k==='castle'?8:k==='well'?4:7,rad=KBR[k]*s;
    for(let t=0;t<200;t++){const z=-36-R()*110,px=WLD.path?WLD.path(z):0,sd=R()<.5?-1:1,x=px+sd*(rad+7+R()*22);if(blocked(x,z)||(WLD.reach&&!WLD.reach(x,z))||!colFree(x,z,rad+1.5))continue;
      const y0=hgt(x,z);let ok=true;for(let a=0;a<10&&ok;a++){const b=a/10*6.283,qx=x+Math.cos(b)*rad,qz=z+Math.sin(b)*rad;if(blocked(qx,qz)||Math.abs(hgt(qx,qz)-y0)>1.2)ok=false}if(!ok)continue;
      out.push({k,x,y:y0-.25,z,ry:Math.atan2(px-x,0)+(R()-.5)*.6,s});addCol(x,z,rad*.9);break}}
  KK.place(scene,out,'kb')}
/* Landschaft aus dem Wizp-Pack (CC0): Bäume, Felsen und Friedhöfe je Klimazone, als Instanzen in der Wildnis verteilt (mit Kollision) */
/* Einträge [Teil, Höhe] aus models/wz (Wizp, CC0); [Teil, Höhe, 'sf'] aus models/sf (Sketchfab, CC BY – stilisierte, handgemalte Bäume, Büsche, Felsen, Blumen) */
const WZ={2:[['laub4',9,'ph'],['laub2',7.5,'ph'],['tanne',9,'sf'],['laub5',7,'ph'],['busch1',1.6,'ph'],['busch2',1.3,'ph'],['farn1',.9,'ph'],['stumpf1',.9,'ph'],['moosfels1',2.2,'ph'],['moosfels3',1.3,'ph'],['blume2',.5,'ph'],['blume3',.45,'ph'],['gras1',.7,'ph'],['pilz2',.42,'ph']],
  3:[['laub5',7,'ph'],['laub2',6.5,'ph'],['busch4',1.5,'ph'],['busch1',1.4,'ph'],['nessel',.9,'ph'],['blume2',.5,'ph'],['blume3',.45,'ph'],['fels3',1.2,'ph'],['fels1',2.2,'ph']],
  4:[['palme1',8,'ph'],['koecher1',5.5,'ph'],['koecher2',4.5,'ph'],['strauchbaum',3.6,'ph'],['busch3',1.4,'ph'],['totbaum3',3,'ph'],['wuestenfels1',2.4,'ph'],['wuestenfels2',1.3,'ph'],['fels4',1.6,'ph'],['blume1',.4,'ph']],
  5:[['palme1',8.5,'ph'],['tropen1',2.6,'ph'],['tropen2',1,'ph'],['waterlily_pink_group',.4],['fels1',2.2,'ph'],['fels4',1.3,'ph'],['farn1',.8,'ph']],
  6:[['tanne',9,'sf'],['tanne',7.5,'sf'],['kiefer1',5,'ph'],['kahl2',5,'ph'],['totbaum1',.9,'ph'],['stumpf2',.9,'ph'],['mondfels1',2.6,'ph'],['moosfels4',1.4,'ph']],
  7:[['kahl1',6.5,'ph'],['kahl2',5.5,'ph'],['totbaum3',3.4,'ph'],['totbaum2',1.4,'ph'],['stumpf1',1.1,'ph'],['fels1',2.8,'ph'],['fels2',1.6,'ph'],['bones_group',.6]],
  8:[['kahl1',6.5,'ph'],['kahl2',6,'ph'],['totbaum1',1,'ph'],['stumpf2',1.1,'ph'],['busch3',1.2,'ph'],['fels2',2.4,'ph']],
  9:[['laub4',8,'ph'],['laub5',6.5,'ph'],['busch2',1.4,'ph'],['busch1',1.5,'ph'],['blume2',.5,'ph'],['blume1',.45,'ph'],['gras1',.7,'ph'],['mondfels1',1.4,'ph']],
  10:[['laub4',8.5,'ph'],['laub2',7,'ph'],['busch1',1.5,'ph'],['blume3',.5,'ph'],['blume2',.5,'ph'],['fels1',2.4,'ph'],['fels4',1.3,'ph']],
  11:[['kahl2',6.5,'ph'],['totbaum3',3.2,'ph'],['stumpf1',1.2,'ph'],['mondfels1',3,'ph'],['mondfels2',2.2,'ph'],['bones_group',.6]]};
const WZG={8:1,7:1};   /* Welten mit kleinem Friedhof am Wegrand */
/* Natur und Lager nie auf Sprungplatten, Plattform-Wegen, Truhen, Rätsel- und Spielobjekten */
function natFree(x,z,m=0){for(const p of PLAT)if(Math.abs(x-p.x)<p.hx+4+m&&Math.abs(z-p.z)<p.hz+4+m)return false;
  for(const p of (WLD&&WLD._jp)||[])if(Math.hypot(x-p[0],z-p[1])<9+m)return false;
  for(const o of [...chests,...INT,...OB])if(o&&o.x!=null&&Math.hypot(x-o.x,z-o.z)<4+m)return false;return true}
function wzDress(n){const L0=WZ[n];if(!L0||!WLD)return;const R=mul32(n*7919+3),out=[],N=TOUCH?60:110,big=k=>/tree|birch|pine|coconut|palm|cactus1|cactus2|eiche|tanne|palme|laub|kahl|koecher|strauchbaum|kiefer|kaktus/.test(k);
  for(let t=0,c=0;c<N&&t<N*12;t++){const z=-30-R()*125,px=WLD.path?WLD.path(z):0,sd=R()<.5?-1:1,x=px+sd*(9+R()*36);
    if(blocked(x,z)||(WLD.reach&&!WLD.reach(x,z))||!natFree(x,z))continue;const q=L0[R()*L0.length|0],r=big(q[0])?.7:q[1]>1.5?q[1]*.35:0;if(r&&!colFree(x,z,r+.6))continue;
    out.push({k:q[0],x,y:hgt(x,z)-.05,z,ry:R()*6.28,h:q[1]*(.85+R()*.3),f:q[2]||'wz'});if(r)addCol(x,z,r);c++}
  if(WZG[n]){for(let t=0;t<40;t++){const z=-60-R()*60,px=WLD.path?WLD.path(z):0,x=px+(R()<.5?-1:1)*(10+R()*8);if(blocked(x,z)||!colFree(x,z,5))continue;
    const G2=[['tomb_statue',2.4,0,0],['tomb_1',1.1,-2,1.2],['tomb_2',1.1,2,1.2],['tomb_3',1.1,-2,-1.4],['prop_tomb_1',.6,2,-1.4],['coffin',.5,0,2.6],['lamp',2.2,-3.2,0],['column_1',2.4,3.2,0]];
    for(const [k,h,dx,dz] of G2){const qx=x+dx,qz=z+dz;out.push({k,x:qx,y:hgt(qx,qz)-.03,z:qz,ry:0,h});if(h>1)addCol(qx,qz,.5)}break}}
  KK.place(scene,out.filter(q=>q.f==='wz'),'wz');KK.place(scene,out.filter(q=>q.f==='sf'),'sf');
  const C=CHP[n],mx={2:.25,3:.15,4:0,6:.6,9:.85,10:.8}[n]??.3;NAT.place(scene,out.filter(q=>q.f==='ph').map((q,i)=>Object.assign(q,{w:/totbaum[12]/.test(q.k)?q.h*5:q.h*1.25},/laub|tanne|kiefer|busch|farn|gras/.test(q.k)&&C&&C.leaf?{tint:C.leaf[i%C.leaf.length]}:{mix:0})),{mix:mx,glow:C&&C.emis?.2:0,gain:n===6?1.9:1.35});return out.length}
function advTalk(n,who,i){const k='adv'+n;
  if(!S.fl[k]){S.fl[k]=1;S.potions++;sfx('pick');say([[who,i===0?'Ein Reisender mit Fuchsschwanz? Setz dich ans Feuer.':i===1?'Wir ziehen seit Wochen durch die Welten. Du siehst aus, als bräuchtest du Proviant.':'Psst – wir haben noch einen Trank übrig. Nimm ihn.'],[who,ADVT[n]||'Pass auf dich auf da draußen.']],()=>toast('🧪 +1 Heiltrank vom Abenteurerlager'));saveGame(true);return}
  say([[who,[ADVT[n]||'Pass auf dich auf.','Die Skelette in den Hallen fürchten Licht. Merk dir das.','Wenn du wieder hier vorbeikommst, brennt das Feuer noch.'][(i+Math.floor(time/20))%3]]])}
/* Lava mit dunkler, langsam treibender Kruste und glühenden Rissen (Ignara) */
function lavaMat(){if(lavaMat.m)return lavaMat.m;const m=lavaMat.m=new T.ShaderMaterial({fog:true,uniforms:T.UniformsUtils.merge([T.UniformsLib.fog,{t:{value:0}}]),
  vertexShader:'varying vec2 w;\n#include <fog_pars_vertex>\nvoid main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xz;vec4 mvPosition=viewMatrix*q;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader:'varying vec2 w;uniform float t;\n#include <fog_pars_fragment>\nvec2 h(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*4375.85);}void main(){vec2 p=w*.42+vec2(t*.05,t*.09)+.35*sin(w.yx*.8+t*.2);vec2 g=floor(p),f=p-g;float a=9.,b=9.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 o=vec2(float(i),float(j)),r=o+.5+.4*sin(t*.25+6.28*h(g+o))-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}float e=sqrt(b)-sqrt(a),k=smoothstep(.03,.34,e)*(.72+.28*sin(w.x*.21+t*.3)*sin(w.y*.17-t*.2));vec3 c=mix(vec3(1.,.42,.05),vec3(.30,.045,.02),k);c+=vec3(.35,.28,.08)*smoothstep(.09,.0,e);gl_FragColor=vec4(c,1.);\n#include <fog_fragment>\n}'});return m}
/* Meer rund um jede Kapitelwelt (Lava in Ignara, Wolken in Astralis, Riss im Weltenriss) und das Tor am Ende des Damms */
function seaRing(n,y){const sh=new T.Shape([new T.Vector2(-900,-900),new T.Vector2(900,-900),new T.Vector2(900,900),new T.Vector2(-900,900)]);
  sh.holes.push(new T.Path([new T.Vector2(-104,-50),new T.Vector2(104,-50),new T.Vector2(104,208),new T.Vector2(-104,208)]));
  const g=new T.ShapeGeometry(sh);g.rotateX(-Math.PI/2);   // Form-y wird zu Welt −z
  const k={7:[0xff5a1a,0xff3a00,1.1],9:[0xeef2ff,0xa8b8e8,.5],11:[0x6a3aa8,0x8a4aff,.6]}[n]||[0x2a7ab8,0x0a2a4a,.18];
  const m=new T.Mesh(g,n===7?lavaMat():new T.MeshStandardMaterial({color:k[0],emissive:k[1],emissiveIntensity:k[2],roughness:.18,metalness:.35,transparent:true,opacity:.9,depthWrite:false}));
  m.position.y=y;m.renderOrder=1;scene.add(m);animObjs.push({fn(t){m.position.y=y+Math.sin(t*.7)*.08;if(n===7)lavaMat().uniforms.t.value=t}});
  /* Tor am Damm-Ende: zwei Säulen, Bogen aus Licht, Wegweiser */
  const gx=0,gz=72,gy=hgt(gx,gz),gt=new T.Group();gt.position.set(gx,gy,gz);
  for(const sx of [-1,1]){gt.add(mk(G.cyl,M(0xd8d0c0,{r:.7}),sx*2.4,1.9,0,.35,3.8,.35));gt.add(mk(G.sph0,M(0x8ad0ff,{e:0x6ac0ff,ei:2}),sx*2.4,4,0,.32,.32,.32,false))}
  const arc=new T.Mesh(new T.TorusGeometry(2.4,.12,8,24,Math.PI),M(0x8ad0ff,{e:0x6ac0ff,ei:1.8}));arc.position.y=3.8;gt.add(arc);gt.add(glow(0x8ad0ff,4,0,3,0,.6));scene.add(gt);addCol(gx-2.4,gz,.4);addCol(gx+2.4,gz,.4)}
const KPL={10:['marble',0xb4bcf4,{vc:1,s:.3,gain:1.5,r:.3}],9:['marble',0xb4c0ff,{vc:1,s:.3,gain:1.4,r:.4}],8:['cobble',0xb8a8d8,{vc:1,s:.34,gain:1.9,r:.7}],7:['slate',0xd8b0a8,{vc:1,s:.35,gain:1.6,r:.75}],6:['slate',0xb8c8e8,{vc:1,s:.35,gain:1.7,r:.8}],5:['marble',0x9adcd8,{vc:1,s:.35,gain:1.3,r:.45}],4:['stone',0xffd8a0,{vc:1,s:.5,gain:1.7,r:.8}],3:['brick',0xf098d8,{vc:1,s:.42,gain:11,r:.85}],2:['stone',0xb9b48c,{vc:1,s:.4,gain:1.8,r:.9}]};   /* Belag des Dorfplatzes je Welt */
const KWT={3:['brick',{s:.45,gain:6.2,r:.9}]};   /* Mauern der Stadtviertel: Oberfläche statt glatter Farbe */
/* Marktplatz-Teile aus dem Bausatz der Welt auf freie Plätze rund um den Brunnen, Wege, Türen und Tor bleiben frei */
function kitDeko(K,np){for(const [n,a,r,cr] of [['stand',.55,9.6,1.6],['stand',3.75,9.8,1.6],['banner',1.05,12.6,.3],['banner',2.1,12.6,.3],['banner',4.45,12.4,.3],['banner',4.98,12.4,.3],['bank',2.6,8.6,.7],['bank',5.7,8.8,.7],['kuebel',.05,7.4,.5],['kuebel',3.1,7.4,.5],['kuebel',1.25,8,.5],['kuebel',4.2,7.6,.5],['kuebel',5.25,7.6,.5]])for(let t=0;t<14;t++){
  const b=a+(t%2?1:-1)*Math.ceil(t/2)*.13,x=Math.cos(b)*r,z=Math.sin(b)*r;if(np(x,z,2.2+cr)||HOUSES.some(h=>Math.hypot(h.x-x,h.z-z)<h.R+cr+.8)||COL.some(c=>Math.hypot(c.x-x,c.z-z)<(c.r||0)+cr+.7)||Math.hypot(x,z+18)<5+cr)continue;
  const g=new T.Group();g.position.set(x,hgt(x,z),z);g.rotation.y=n==='banner'?(z<0?Math.PI:0):Math.atan2(-x,-z);scene.add(g);K.fit(g,n);addCol(x,z,cr);break}}
function owSign(n,x,z){const g=new T.Group();g.position.set(x,hgt(x,z),z);const wd=M(0x6a4a2a);g.add(mk(G.cyl0,wd,0,1.1,0,.12,2.2,.12));const b=mk(G.box,M(0x9a7a4a),.45,1.75,0,1,.36,.08);b.rotation.z=.08;g.add(b);g.add(mk(G.box,M(0x9a7a4a),-.4,1.3,0,.9,.32,.08));if(kitOf(n))kitOf(n).fit(g,'wegweiser',{hide:g.children.slice()});g.add(glow(0x8ad0ff,1.6,0,2.35,0,.6));scene.add(g);
  INT.push({x,z,name:'Wegweiser',pr:'🗺️ Zur Weltkarte',rad:2.6,vis:()=>chOpen(15)&&curCh===n,talk(){owGo(n)}});return g}
/* Wegpfad-Tor liegt bei z 72; die Obergrenze z 90 hält Ruinen (z > 300, gleiche x-Mitte) heraus – sonst warf die Hinweistafel Zotik auf die Weltkarte */
function owEdge(dt){if(curCh<2||curCh>11||!WLD||WLD.cave||WLD.story||dlg.on||menuOpen||naut.on||mode!=='play'){X.owE=0;return}
  if(!chOpen(15)){if(pl.z>72&&!X.owAsk){X.owAsk=1;toast('🗺️ Der Wegpfad führt zur Weltkarte – sie öffnet sich, sobald das Weltentor in Lunaris offen ist.')}else if(pl.z<66)X.owAsk=0;return}
  if(pl.z>73.5&&pl.z<90&&Math.abs(pl.x)<3){X.owE=(X.owE||0)+dt;if(X.owE>.15&&!X.owAsk){X.owAsk=1;banner('🗺️ Weltkarte','Der Wegpfad führt weiter übers Land');owGo(curCh)}}
  else{X.owE=0;if(pl.z<66)X.owAsk=0}}
function buildCamp(){const FX=0,FZ=-14,RAD=19;
  const seat=i=>{const a=Math.PI*.15+i*Math.PI*.62,x=FX+Math.sin(a)*3.1,z=FZ+Math.cos(a)*3.1;return[x,z,Math.atan2(FX-x,FZ-z)]};
  const blk=(x,z)=>Math.hypot(x-FX,z-FZ)>RAD&&!(Math.abs(x)<2.2&&z>FZ&&z<8)||Math.hypot(x-FX,z-FZ)<1.1||z>7||[[-7,-21,1.85],[7,-22,1.7],[0,-27,2.1],[9,-9,1.2],[-10.5,-15,1.1],[10.5,-16,1.1]].some(([tx,tz,tr])=>Math.hypot(x-tx,z-tz)<tr);
  WLD={n:13,C:CHP[13],h:()=>0,blocked:blk,zone:()=>'camp',ims:[],edKeys:[],terr:null,zn:{camp:['Camp','Lagerfeuer der Weltenreisenden'],village:['Camp',''],forest:['Camp',''],ruin:['Camp','']},path:()=>0,mbg:null,spawn:[0,1],camp:true,seat,fire:[FX,FZ],
    refresh(){$('qt').textContent='Camp · Lagerfeuer';$('qo').textContent=S.stage<1?'Folge dem Pfad nach Süden ins Dorf Lunaris und frag Mira nach dem Summen.':(S.party.length?'Setz dich zu deinen Gefährten ans Feuer – oder reise über den Weltenstein weiter.':'Rasten am Feuer, dann über den Pfad oder den Weltenstein weiterziehen.')},
    menuQuest(){return `<h3>⛺ Camp</h3><p style="color:var(--dim);font-size:13px">Am Feuer rasten (Leben und Mana füllen, speichern), mit den Gefährten reden und über den Weltenstein oder den Pfad nach Lunaris weiterreisen.</p>`},
    kill(){},zoneEnter(){},ensureBoss(){},sealedNow:()=>false,spawnMini(){}};
  setAtmos({top:[.02,.03,.09],mid:[.05,.06,.16],hor:[.22,.14,.2],aur:[.25,.35,.6],ms:[.15,.15,.3],gr:[.05,.07,.05],moon:0xc8d8ff,mg:[0x2a3a2a,0x1a2a1a],fog:0x0e1220,fd:.018,hemi:[0x9ab0e0,0x3a3a24,.85],lite:[0xffc890,.55],stars:1,expo:1.1});
  const fl=new T.Mesh(new T.CircleGeometry(RAD+16,48),TX.tri('grass',0x8cb468,{s:.2,gain:3,n:.8,r:.95}));fl.rotation.x=-Math.PI/2;fl.position.set(FX,0,FZ);fl.receiveShadow=true;scene.add(fl);WLD.terr=fl;
  const g=new T.Group();scene.add(g);
  const dirt=TX.tri('sand',0xa08460,{s:.3,gain:1.6,r:1});g.add(mk(G.cyl0,dirt,0,.012,-3,2,.02,13,false));const ring=mk(G.cyl0,dirt,FX,.014,FZ,3.9,.02,3.9,false);g.add(ring);   // Trampelpfad nach Süden, festgetretener Platz am Feuer
  for(let i=0;i<34;i++){const a=i/34*6.283+.05,r=RAD+2+(i%3)*1.6;if(Math.abs(Math.sin(a))<.18&&Math.cos(a)>0)continue;const x=FX+Math.sin(a)*r,z=FZ+Math.cos(a)*r,hh=5+(i*7%5);
    g.add(mk(G.cyl0,M(0x4a3424),x,hh*.25,z,.35,hh*.5,.35));g.add(mk(G.cone0,M(i%2?0x1e4a2e:0x24563a,{f:1}),x,hh*.62,z,2.1,hh*.8,2.1))}
  {/* Lichtungsrand: dichte Hecke statt unsichtbarer Kreisgrenze (eine Instanz-Gruppe, ein Zeichenaufruf) */const P=[];for(let a=0;a<6.283;a+=.085){const x=FX+Math.sin(a)*(RAD+.5),z=FZ+Math.cos(a)*(RAD+.5);if(Math.abs(x)<2.6&&z>FZ)continue;P.push([x,z,a])}
    for(let x=-3.4;x>=-5.2;x-=1.1)P.push([x,7.6,0],[-x,7.6,0]);for(let z=8;z>FZ+RAD-1;z-=1.2)P.push([-2.9,z,0],[2.9,z,0]);
    const hm=new T.InstancedMesh(G.ico,M(0x24502c,{f:1}),P.length),q=new T.Object3D();P.forEach(([x,z,a],i)=>{const k=1.15+((i*37)%7)*.07;q.position.set(x,k*.62,z);q.rotation.set(0,a*3+i,0);q.scale.set(k*1.25,k*.95,k*1.25);q.updateMatrix();hm.setMatrixAt(i,q.matrix)});hm.castShadow=true;hm.receiveShadow=true;hm.frustumCulled=false;g.add(hm);
    }
  /* Camp-Bausatz (tools/zotik-welten/lager.py → models/welt/lager.glb): Zelte, Feuerstelle, Kessel, Sitzstämme, Vorräte, Laternen, Weltenstein, Tor */
  const KIT=(n,x,z,face,s=1,y=0)=>LAGER.fit(g,n,{x,y,z,ry:face,s});
  const toF=(x,z)=>Math.atan2(-(FZ-z),FX-x);   /* Blickrichtung +x des Bausatzes zum Feuer drehen */
  KIT('zelt',-7,-21,toF(-7,-21));KIT('zelt2',7,-22,toF(7,-22));KIT('zelt3',0,-27,toF(0,-27));
  KIT('feuerstelle',FX,FZ,0);KIT('kessel',FX,FZ,.5);
  for(let i=0;i<3;i++){const [x,z]=seat(i),px=FX+(x-FX)*1.28,pz=FZ+(z-FZ)*1.28;KIT('stamm',px,pz,Math.atan2(-(px-FX),-(pz-FZ)),1)}
  KIT('vorrat',-10.5,-15,.6);KIT('holz',10.5,-16,-.4);KIT('schlaf',-8.6,-18.4,.35);KIT('schlaf',8.6,-18,2.9);
  KIT('laterne',-2.5,-3,0);KIT('laterne',2.5,-3,Math.PI);KIT('laterne',-4.6,-23.5,.6);KIT('laterne',4.8,-24,Math.PI-.4);
  KIT('wimpel',5.2,-8,.3);KIT('wimpel',-5.4,-9,Math.PI-.3);KIT('weltenstein',9,-9,0);KIT('tor',0,7.5,0);
  for(const [lx,lz] of [[-2.5+.55,-3],[2.5-.55,-3],[-4.6+.55*Math.cos(.6),-23.5-.55*Math.sin(.6)],[4.8-.55*Math.cos(-.4),-24+.55*Math.sin(-.4)]])g.add(glow(0xffc070,2.2,lx,1.78,lz,.55));
  {g.add(glow(0x8ad0ff,3.4,9,2.5,-9,.55));const wp=new T.PointLight(0x7ac0ff,1.1,9,1.8);wp.position.set(9,2.4,-9);g.add(wp);
   const FF=[];for(let i=0;i<14;i++)FF.push({a:Math.random()*6.283,r:5+Math.random()*13,s:.2+Math.random()*.3,y:1+Math.random()*2.2});animObjs.push({fn(t){if(!WLD||!WLD.camp||Math.random()>.4)return;const q=FF[(Math.random()*FF.length)|0];q.a+=q.s*.05;emit(FX+Math.cos(q.a)*q.r,q.y+Math.sin(t*2+q.a)*.3,FZ+Math.sin(q.a)*q.r,0xd8ff80,1,.15,1.6,.1,0,.1)}})}
  const fire=mk(G.cone0,M(0xff8a2a,{e:0xff6a10,ei:2.2}),FX,.75,FZ,.45,1.1,.45,false),fire2=mk(G.cone0,M(0xffe08a,{e:0xffd060,ei:2.6}),FX,.6,FZ,.25,.7,.25,false);g.add(fire,fire2);
  const gl=glow(0xffa040,3.6,FX,1,FZ,.55);g.add(gl);const pt=new T.PointLight(0xffa050,2.2,18,1.6);pt.position.set(FX,1.6,FZ);g.add(pt);
  let sp=0;animObjs.push({fn(t){const k=1+Math.sin(t*9)*.08+Math.sin(t*23)*.05;fire.scale.set(.45*k,1.1*(2-k),.45*k);fire2.scale.set(.25,.7*k,.25);pt.intensity=2+Math.sin(t*11)*.35;if(t-sp>.25){sp=t;emit(FX,1.2,FZ,0xffb050,2,1.2,.9,.12,-1,2)}}});
  INT.push({x:FX,z:FZ,name:'Lagerfeuer',pr:'Am Feuer rasten',rad:2.6,talk(){S.hp=maxHp();S.mp=maxMp();cMpFull();for(const q of CMP){if(q.ko)cmpRevive(q,1);q.hp=cmax(q.id)}sfx('heal');saveGame(true);LF().motif('zotik');say([['Zotik',S.party.length?'Das Feuer knistert. Für einen Moment ist alles ruhig.':'Das Feuer knistert. Felli rollt sich neben mir zusammen.'],['Erzähler','Leben und Mana sind wieder voll. Gespeichert.']])}});
  {const [x,z]=seat(4.6);INT.push({x,z,name:'👥 Gruppe',pr:'Aufstellen',rad:2,vis:()=>kept().length+(S.res||[]).length>1,talk(){partyPick()}})}
  for(const id of ['lyra','nia','rovan']){const i=['lyra','nia','rovan'].indexOf(id),[x,z]=seat(i);INT.push({x,z,name:PARTY[id].n,pr:'Am Feuer reden',rad:2,vis:()=>S.party.includes(id),talk(){LF().fireTalk(id)}})}
  /* Gefährten in Reserve warten sichtbar im Camp (auch alte Spielstände: wer beigetreten ist, aber weder in der Gruppe noch in Reserve steht) */
  {S.res=(S.res||[]).filter(id=>PARTY[id]&&!S.party.includes(id));for(const id of Object.keys(PARTY))if(S.fl['gk_'+id]&&!S.party.includes(id)&&!S.res.includes(id))S.res.push(id);
    S.res.forEach((id,i)=>{const P=makeCmp(id);KEEPX.delete(P.root);const x=-6.2+(i%4)*1.6,z=-8.6-Math.floor(i/4)*1.6,f=Math.atan2(FX-x,FZ-z);P.root.position.set(x,0,z);P.root.rotation.y=f;const t0=Math.random()*9;
      animObjs.push({fn(t){if(!WLD||!WLD.camp||!P.root.parent)return;P.root.visible=(S.res||[]).includes(id);if(P.root.visible)animHuman(P,t+t0,0)}});
      INT.push({x,z,name:PARTY[id].n,pr:'Reden · in die Gruppe holen',rad:1.9,vis:()=>(S.res||[]).includes(id),talk(){say([[PARTY[id].n,id==='prof'?'Ah, Zotik! Ich justiere gerade die Nautilux-Zündkerzen. Brauchst du mich draußen? Sag nur Bescheid.':'Ich warte hier am Feuer. Wenn du mich brauchst, bin ich sofort dabei.']],()=>partyPick())}})})}
  INT.push({x:-10.5,z:-15,name:'Vorräte',pr:'Händler am Lager',rad:2.2,talk(){openShop('Vorräte am Lager')}});
  INT.push({x:9,z:-9,name:'Weltenstein',pr:'Weltreise',rad:2.4,talk(){toggleMenu(true,'travel')}});
  INT.push({x:0,z:5,name:'Pfad nach Lunaris',pr:'Ins Dorf gehen',rad:2.4,talk(){X.fromCamp=true;travel(1)}});
  WLD.mbg=(function(){const c=document.createElement('canvas');c.width=260;c.height=310;const x=c.getContext('2d');x.fillStyle='#0a0e24';x.fillRect(0,0,260,310);x.fillStyle='#2e4a2a';x.beginPath();x.arc(FX+130,FZ+234,RAD,0,6.283);x.fill();x.fillStyle='#6a5a3a';x.fillRect(128,FZ+234,4,24);x.fillStyle='#ffa040';x.fillRect(FX+128,FZ+232,4,4);x.fillStyle='#8ad0ff';x.fillRect(137,223,4,4);return c})();MBG=WLD.mbg;
  WLD.refresh()}
function buildCave(){const f=S.cave.f||1,R=mul32((S.cave.seed|0)*977+f*131),rr=(a,b)=>a+R()*(b-a),N=15,CS=5,X0=-N*CS/2,Z0=-100;
  const pal=[[0x4a4a6a,0x22223a],[0x5a3a2a,0x2a1a14],[0x2a4a5a,0x10222a],[0x4a2a5a,0x1a0a2a],[0x3a5a3a,0x142a14]][Math.floor((f-1)/10)%5];
  /* Labyrinth (Tiefensuche) + ein paar Durchbrüche */
  const MZ=mazeGen(R,N,18),g=MZ.g,dist=MZ.dist,far=MZ.far;let dead=MZ.dead;
  const cx=i=>X0+(i+.5)*CS,cz=j=>Z0+(j+.5)*CS,cell=(x,z)=>[Math.floor((x-X0)/CS),Math.floor((z-Z0)/CS)];
  const blk=(x,z)=>{const [i,j]=cell(x,z);return i<0||j<0||i>=N||j>=N||g[i][j]===1};
  /* weitester Punkt = Treppe */
  const C=CHP[12];
  WLD={n:12,C,h:()=>0,blocked:blk,zone:()=>'cave',ims:[],edKeys:[],terr:null,zn:{cave:['Echogrotte','Ebene '+f+' von 99'],village:['Echogrotte',''],forest:['Echogrotte',''],ruin:['Echogrotte','']},path:()=>0,mbg:null,spawn:[cx(1),cz(1)],cave:true,f,
    refresh(){$('qt').textContent='Echogrotte · Ebene '+f;$('qo').textContent=(E.some(e=>e.cboss&&!e.dead)?'Besiege den Wächter an der Treppe.':WLD.seal&&WLD.seal()?WLD.sealT():'Finde die Treppe nach unten.')+'\nStufe '+S.lvl+' · Rekord: Ebene '+(S.cave.best||0)+(S.cave.run?' · Blaue Schätze: '+S.cave.run.blue.length:'');$('qo').style.whiteSpace='pre-line'},
    menuQuest(){const r=S.cave.run;return `<h3>Echogrotte</h3><div class="row"><span>Ebene</span><span>${f} / 99</span></div><div class="row"><span>Rekord</span><span>${S.cave.best||0}</span></div>${LF().caveHTML()}<div class="row"><span>Blaue Schätze (bleiben)</span><span>${r?r.blue.map(i=>GEAR[i].n).join(', ')||'–':'–'}</span></div><p style="color:var(--dim);font-size:13px">Du beginnst mit Stufe 1 und ohne Ausrüstung. Was du in roten Truhen findest, gilt nur für diesen Lauf. Blaue Truhen behältst du. Ein Ausgangskristall steht am Start jeder Ebene.</p>`},
    kill(e){if(e.cboss){LF().relic(f);toast('🗝️ Die Treppe ist frei');sfx('quest');$('boss').hidden=true}this.refresh()},zoneEnter(){},ensureBoss(){},sealedNow:()=>false,spawnMini(){}};
  setAtmos({top:[.01,.01,.03],mid:[.03,.03,.07],hor:[.08,.07,.12],aur:[.2,.3,.5],ms:[.1,.1,.2],gr:[.02,.02,.04],moon:0x404050,mg:[0x202030,0x202030],fog:0x0a0a14,fd:.03,hemi:[0x9a9ac0,0x2a221a,.8],lite:[0xc0b8d0,.65],stars:0,expo:1.1});
  const fl=new T.Mesh(new T.PlaneGeometry(N*CS+20,N*CS+20),TX.tri('rock',pal[1],{s:.3,gain:2.6,r:1,e:0x1a120c,ei:1,fresh:1}));fl.rotation.x=-Math.PI/2;fl.position.set(0,0,Z0+N*CS/2);fl.receiveShadow=true;scene.add(fl);WLD.terr=fl;
  const im=DG().walls(g,N,cx,cz,CS,2.8,pal[0],R,'rock');scene.add(im);WLD.ims.push(im);
  DG().dress(scene,g,N,cx,cz,CS,mul32(f*197+11),{glow:[0x8a6aff,0xff7a4a,0x4affc8,0xffd45a,0xff5ad8][f%5],rock:pal[0],h:2.8,skip:(i,j)=>(i<=1&&j<=1)||(i===far[0]&&j===far[1])});kkDress(scene,g,N,cx,cz,CS,f*53+3,(i,j)=>(i<=1&&j<=1)||(i===far[0]&&j===far[1]));
  /* Gegner */
  const lvl=f,mk2=(key,base,hp,dm,col,extra)=>{ED[key]=Object.assign({name:base,hp,dmg:dm,xp:Math.round(8+lvl*5),spd:3.6,aggro:14,rng:9,wind:.8,cool:2.2,sc:1,sh:[1,2+lvl/5|0],col,make:extra.make},extra);WLD.edKeys.push(key)};
  const tint=[0x8a6aff,0xff7a4a,0x4affc8,0xffd45a,0xff5ad8][f%5];
  mk2('ka','Höhlengeist',26+lvl*13,5+lvl*1.15,tint,{make:()=>TFX().make('geist',tint,false)||tintModel(makeRiftling(),tint,.6),base:'rift',ranged:true,hov:1.2});
  mk2('kb','Höhlenwolf',40+lvl*18,6+lvl*1.3,tint,{make:()=>tintModel(makeWolf(false),tint,.5),base:'wolf',spd:5.4,rng:2.5,wind:.6,cool:1.3,aggro:12});
  mk2('ks','Skelettkrieger',34+lvl*16,6+lvl*1.3,0xd8d0b8,{make:vgFoe('skw'),base:'wolf',spd:4.4,rng:2.6,wind:.7,cool:1.4,aggro:12,weak:'light'});
  mk2('kr','Skelettschurke',26+lvl*12,5+lvl*1.2,0xc8c0a8,{make:vgFoe('skr'),base:'wolf',spd:6,rng:2.3,wind:.45,cool:1,aggro:13,leap:1,weak:'light'});
  mk2('km','Skelettmagier',22+lvl*11,5+lvl*1.1,0x9a7aff,{make:vgFoe('skm'),base:'rift',ranged:true,weak:'light'});
  mk2('kx','Wächter der Tiefe',220+lvl*70,10+lvl*1.6,0xffe27a,{make:()=>TFX().make('tiefenwaechter',0x8a6a9a,true)||tintModel(makeWolf(true),0xffe27a,.5),base:'wolf',spd:5.2,rng:4.4,wind:.7,cool:1.1,sc:1.8,aggro:30,boss:true,sub:'Ebene '+f,p2t:'Der Wächter tobt!',minion:'ka',xp:Math.round(60+lvl*20)});
  const cells=[];for(let i=1;i<N-1;i++)for(let j=1;j<N-1;j++)if(!g[i][j]&&dist[i][j]>3&&!(i===far[0]&&j===far[1]))cells.push([i,j]);
  const ne=Math.min(26,10+Math.floor(f/3));for(let n=0;n<ne&&cells.length;n++){const [i,j]=cells.splice(R()*cells.length|0,1)[0],k0=R()<.5?'ka':'kb';spawnEnemy(Math.random()<.45?['ks','ks','kr','km','qimp','qpug','sms','smf'][Math.random()*8|0]:k0,cx(i),cz(j))}
  /* Siegel: auf jeder zweiten Ebene ist die Treppe versiegelt – mal Glutkristalle in den Gängen entzünden, mal alle Gegner vertreiben */
  if(f%10!==0&&f%2===0){if((f/2)%2){const pos=[];for(let k=0;k<3&&cells.length;k++){const [i,j]=cells.splice(R()*cells.length|0,1)[0];pos.push([cx(i),cz(j)])}
      const pz=RMS().build('orbs',{x0:0,x1:1,z0:0,z1:1},{pos,hold:55-Math.min(25,f/2),lv:f,R},()=>{toast('🗝️ Das Siegel der Treppe ist gebrochen');WLD.refresh()});WLD.seal=()=>!pz.solved;WLD.sealT=()=>'Die Treppe ist versiegelt: Entzünde die 3 Glutkristalle in den Gängen, bevor der erste erlischt.'}
    else{for(const e of E)e.summoned=true;WLD.seal=()=>E.some(e=>!e.dead&&!e.cboss);WLD.sealT=()=>'Die Treppe ist versiegelt: Vertreibe alle Gegner dieser Ebene (noch '+E.filter(e=>!e.dead).length+').'}}
  const sx2=cx(far[0]),sz2=cz(far[1]);
  if(f%10===0){const b=spawnEnemy('kx',sx2+(g[far[0]-1]&&!g[far[0]-1][far[1]]?-2:2),sz2);b.cboss=true;b.boss=true;b.wake=[sx2,sz2+6];boss=b;ARENA.x=sx2;ARENA.z=sz2+6}else{ARENA.x=sx2;ARENA.z=sz2}
  /* Treppe & Ausgang */
  const stg=new T.Group();stg.position.set(sx2,0,sz2);for(let s=0;s<4;s++)stg.add(mk(G.box,M(0x8a8aa0),0,.1+s*.0,-s*.5+.8,3-s*.5,.2,.8));stg.add(mk(G.cyl,M(0x0a0a14),0,.02,0,1.4,.04,1.4,false));stg.add(glow(0xffe27a,4,0,1.2,0,.6));scene.add(stg);
  INT.push({x:sx2,z:sz2,name:'Treppe',get pr(){return f>=99?'Höhle bezwingen':'Treppe nach unten (Ebene '+(f+1)+')'},rad:2.6,talk(){caveNext()}});
  const ex=cx(1)+(g[2][1]?0:2.2),ez=cz(1)+(g[2][1]?2.2:0),xc=new T.Group();xc.position.set(ex,0,ez);xc.add(mk(G.oct,M(0x6af0ff,{e:0x2ac0ff,ei:1.8}),0,1.4,0,.5,.9,.5,false));xc.add(glow(0x6af0ff,4,0,1.4,0,.7));scene.add(xc);
  animObjs.push({fn(t){xc.children[0].rotation.y=t;xc.children[0].position.y=1.4+Math.sin(t*2)*.1}});
  INT.push({x:ex,z:ez,name:'Ausgangskristall',pr:'Höhle verlassen',rad:2.2,talk(){say([['Zotik','Die Höhle verlassen? Stufe und rote Fundstücke verfliegen, blaue Schätze behalte ich.']],null,[{t:'Verlassen',fn:()=>caveExit(false)},{t:'Weiter erkunden',fn(){}}])}});
  /* Truhen: rote (nur für diesen Lauf) und blaue (bleiben) */
  dead=dead.filter(c=>!(c[0]===far[0]&&c[1]===far[1])&&!(c[0]===1&&c[1]===1));dead.sort(()=>R()-.5);const tier=Math.min(10,1+Math.floor(f/5)),pool=Object.keys(GEAR).filter(k=>!GEAR[k].rare&&(GEAR[k].tier||1)<=tier);
  for(let c=0;c<Math.min(dead.length,3);c++){const [i,j]=dead[c],blue=c===0&&R()<.2+f/120,id='cv'+((S.cave.seed|0)%100000)+'_'+f+'_'+c,x=cx(i),z=cz(j);
    const rw=blue?{cave:'blue',gear:R()<.35+f/100?pick(['w_ur','a_ur','c_ur']):pool[R()*pool.length|0]}:{cave:'red',gear:R()<.45?pool[R()*pool.length|0]:'',potions:1+(R()<.4?1:0),ether:R()<.5?1:0};
    const o={id,x,z,m:makeChest(),reward:rw,pr:blue?'Blaue Truhe öffnen':'Rote Truhe öffnen'};if(S.chests[id])o.m.visible=false;tintModel({root:o.m},blue?0x3a7aff:0xff4a4a,.55);o.m.position.set(x,0,z);scene.add(o.m);chests.push(o)}
  /* Karte */
  WLD.mbg=(function(){const c=document.createElement('canvas');c.width=260;c.height=310;const x=c.getContext('2d');x.fillStyle='#0a0e24';x.fillRect(0,0,260,310);x.fillStyle='#3a3a5a';
    for(let i=0;i<N;i++)for(let j=0;j<N;j++)if(!g[i][j])x.fillRect(X0+i*CS+130,Z0+j*CS+234,CS,CS);x.fillStyle='#ffe27a';x.fillRect(sx2-2+130,sz2-2+234,4,4);return c})();MBG=WLD.mbg;
  WLD.refresh()}
/* ---------------- Truhen, Kapitel, Ankunft ---------------- */
const CHEST_GEAR={c2:'a_wander',h2:'w_mond',h3:'c_amul'};
function extChest(o,r,t){
  if(r.cave){const run=S.cave.run;if(!run)return;if(r.gear){if(r.cave==='blue'&&run){run.blue.push(r.gear);t.push('🔷 '+GEAR[r.gear].n+' (bleibt)')}else{giveGear(r.gear,true);t.push('🛡️ '+GEAR[r.gear].n)}}if(r.ether){S.items.ether+=r.ether;t.push('🔷 Äther +'+r.ether)}if(WLD&&WLD.refresh)WLD.refresh();return}
  const gid=r.gear||CHEST_GEAR[o.id]||(/^\d+c1$/.test(o.id)?WCH_GEAR[parseInt(o.id)]:'');
  if(gid&&GEAR[gid]){giveGear(gid,true);t.push('🛡️ '+GEAR[gid].n)}if(r.ether){S.items.ether+=r.ether;t.push('🔷 Äther +'+r.ether)}
  /* Truhen tragen auch Ausrüstung: ein noch fehlendes Teil für Zotik (passend zur Welt) oder etwas für die Gefährten */
  if(!gid){const n=Math.min(11,chNow()<12?chNow():6),h=[...String(o.id)].reduce((a,c)=>a*31+c.charCodeAt(0)|0,n)>>>0;if(h%5<2){const I=invSet(),miss=Object.keys(GEAR).filter(k=>GEAR[k].tier&&GEAR[k].tier<=n+1&&!I[k]);if(miss.length&&h%5===0){const k=miss[h%miss.length];giveGear(k,true);t.push('🛡️ '+GEAR[k].n)}else{const k=cgDrop(n);cgGive(k,true);t.push('🎁 '+(CG[k].s==='w'?CG[k].t+'-Waffe':CG[k].n)+' (Gefährten)')}}}}
const WCH_GEAR={2:'c_amul',3:'a_rinde',4:'w_dorn',5:'a_koralle',6:'w_glut',7:'a_frost',8:'c_glueck',9:'w_stern',10:'a_stern',11:'c_ur'};
function extChapterDone(n){const t=CH_TOOL[n];if(t&&!S.tools.includes(t)){S.tools.push(t);setTimeout(()=>{banner('Neues Werkzeug: '+TOOLS[t].em+' '+TOOLS[t].n,'In den Werkzeug-Ruinen öffnet es neue Wege');sfx('level')},2600)}X.deck.dirty=true}
function extArrive(n){X.lock=null;if(X.form.on>0)formEnd();X.q.length=0;
  if(n===12&&WLD&&WLD.cave){const sp=WLD.spawn;pl.x=sp[0];pl.z=sp[1];pl.y=0;fel.x=pl.x+1;fel.z=pl.z+1;camYaw=Math.PI;placeParty();banner('Echogrotte','Ebene '+(S.cave.f||1)+' – Stufe 1, keine Ausrüstung')}
  else if(n===14&&WLD&&WLD.pix){pl.x=0;pl.z=7;pl.y=0;pl.face=Math.PI;fel.x=1;fel.z=8;camYaw=0;placeParty();pixArrive()}
  else if(n===15&&WLD&&WLD.over){const sp=WLD.spawnAt(X.owFrom||1);X.owFrom=0;pl.x=sp[0];pl.z=sp[1];pl.y=hgt(pl.x,pl.z);pl.face=sp[2];fel.x=pl.x+1;fel.z=pl.z+1;camYaw=pl.face+Math.PI;camTarget.set(pl.x,pl.y+1.5,pl.z);placeParty()}
  else if(n===13&&WLD&&WLD.camp){const sp=WLD.spawn;pl.x=sp[0];pl.z=sp[1];pl.y=0;pl.face=Math.PI;fel.x=pl.x+1;fel.z=pl.z+1;camYaw=0;placeParty()}
  else if(n>=MW_FIRST&&WLD&&WLD.story){const sp=WLD.spawn;pl.x=sp[0];pl.z=sp[1];pl.y=hgt(pl.x,pl.z);pl.face=Math.PI;fel.x=pl.x+1;fel.z=pl.z+1;camYaw=0;placeParty();MWX().arrive()}
  else if(n===1&&X.fromCamp){X.fromCamp=false;pl.x=0;pl.z=24;pl.y=hgt(pl.x,pl.z);pl.face=Math.PI;fel.x=pl.x+1;fel.z=pl.z+1;placeParty()}
  else if(n===1&&X.fromCave){X.fromCave=false;pl.x=CAVE_DOOR[0];pl.z=CAVE_DOOR[1]+2.5;pl.y=hgt(pl.x,pl.z);fel.x=pl.x+1;fel.z=pl.z+1;placeParty()}}
function extWorldBuilt(n,C,h,blk,path,R){const sp=ruinSpot(h,blk,path,R);buildRuin(n,C.pal?C.pal.rock:0x6a6c8c,sp)}
/* ---------------- Befehlsleiste (PC) ---------------- */
const deckEl=document.createElement('div');deckEl.id='deck';deckEl.className='pi';$('hud').appendChild(deckEl);
const rxEl=document.createElement('div');rxEl.id='rxp';rxEl.hidden=true;$('hud').appendChild(rxEl);
const gEl=document.createElement('div');gEl.id='gauges';gEl.className='glass';gEl.innerHTML='<div id="gIP"><b>IP</b><div class="bar ipb"><i></i></div><span></span></div><div id="gRG"><b>⟡ Riss</b><div class="bar rgb"><i></i></div></div><div id="gTG"><b>🤝 Team</b><div class="bar tgb"><i></i></div></div>';$('lcol').insertBefore(gEl,$('menuBtn'));
function deckItems(){const sub=X.deck.sub,it=[];
  if(!sub){it.push({t:'Angriff',f:()=>startAttack()});if(nearI&&!dlg.on&&!pl.dead)it.push({t:'▸ '+useShort(nearI),f:()=>interact()});   // Kontextbefehl wie bei Kingdom Hearts (Truhe öffnen, Sprechen …)
    it.push({t:'Spezialangriff',s:'atk'},{t:'Magie',s:'magic'},{t:'Item',s:'items'},{t:'Rufen',s:'spec'},{t:'⚔️ Kampf: '+COMBATS[combatMode()],r:'wechseln',keep:1,f:cycleCombat});it.push({t:'📻 Sender: '+window.ZotikRadio.name(),r:'wechseln',f:()=>{initAudio();window.ZotikRadio.next();X.deck.dirty=true}});if(S.stage>=8)it.push({t:'🌍 Schnellreise',s:'travel'});/* Spezialangriff direkt unter Angriff: Gefährten-Techniken, Team-Angriffe, Formen, IP */if(S.tools.length)it.push({t:'Werkzeug',s:'tool'});if(REMOTE){if(naut.on&&(nAir()||nSub()))it.push({t:'⬆ Steigen',f:()=>{X.nvD=1;X.nvE=time+1.6}},{t:'⬇ Sinken',f:()=>{X.nvD=-1;X.nvE=time+1.6}});else it.push({t:'Springen',f:()=>jump()},{t:'Ausweichen',f:()=>dodge()});it.push({t:'Ziel erfassen',f:()=>lockCycle()},{t:'☰ Menü',f:()=>toggleMenu(true)})}return it}
  if(sub==='magic'&&S.lead&&CSK2[S.lead]){const k=CSK2[S.lead],k1=CSK[S.lead];if(k1)it.push({t:k1.em+' '+k1.n,r:'Technik',k:'1',f:skill1});it.push({t:k.em+' '+k.n,r:k.mp+' MP',k:'2',f:skill2,off:S.mp<k.mp});const w=cwOf(S.lead);it.push({t:'Waffe: '+(w?'✨ '+w.n:'Grundwaffe'),r:CEL[S.lead]?EL[CEL[S.lead]][0]:'',off:true})}
  else if(sub==='magic'){it.push({t:'Funkenwirbel',r:formMp(18)+' MP',k:'1',f:skill1,off:S.mp<formMp(18)},{t:'Lichtstoß',r:formMp(22)+' MP',k:'2',f:skill2,off:S.mp<formMp(22)},{t:'Mondheilung',r:formMp(30)+' MP',f:spellHeal,off:S.mp<formMp(30)});for(const [id,fn] of [['thorn',artThorn],['gust',artGust],['frost',artFrost],['bolt',artBolt],['star',artStar]])if(artOn(id)){const a=ARTS.find(x=>x.id===id);it.push({t:a.n,r:formMp(a.mp)+' MP',f:fn,off:S.mp<formMp(a.mp)||pl.cd[id]>0})}}
  else if(sub==='items'){it.push({t:'Heiltrank',r:'×'+S.potions,k:'3',f:skill3,off:!S.potions},{t:'Äther',r:'×'+(S.items.ether||0),f:useEther,off:!S.items.ether});if(S.items.phoenix)it.push({t:'Phönix-Trank',r:'×'+S.items.phoenix,f:usePhoenix})}
  else if(sub==='atk'){for(const id of S.party){const a=CMP.find(c=>c.id===id);if(a&&CSK[id])it.push({t:CSK[id].em+' '+PARTY[id].n+': '+CSK[id].n,r:a.ko?'K.O.':a.skc>0?Math.ceil(a.skc)+' s':Math.round(a.hp)+' KP',f:()=>cmpSkill(id),off:a.ko||a.skc>0})}
    for(const id of S.party)if(TEAM[id])it.push({t:TEAM[id].em+' '+TEAM[id].n,r:Math.floor(S.tg)+'%',f:()=>teamAttack(id),off:S.tg<100});
    for(const k of ['focus','summon','attr']){const on=bOn(S,k),b=BEI[k];if(k==='attr'&&!S.party.length)continue;it.push({t:b.em+' '+b.n,r:on?(b.mp?b.mp+' MP':Math.floor(S.tg)+'%'):bLock(k),f:()=>beistand(k),off:!on||(b.mp&&S.mp<b.mp)||(k==='summon'&&X.sumT>time)||(k==='attr'&&S.tg<100)})}
    if(formOk(0))it.push({t:'⟡ Rissform',r:Math.floor(S.rg)+'%',k:'G',f:()=>formStart(0),off:S.rg<100||X.form.on>0});if(formOk(1))it.push({t:'✦ Sternform',r:Math.floor(S.rg)+'%',f:()=>formStart(1),off:S.rg<100||X.form.on>0});if(formOk(2))it.push({t:'🤝 Bundform',r:Math.floor(S.rg)+'%',f:()=>formStart(2),off:S.rg<100||X.form.on>0});
    ['w','a','c'].forEach((s,i)=>{const d=GEAR[gearSet()[s]];if(d)it.push({t:'IP · '+d.ip.n,r:d.ip.c+' IP',k:String(4+i),f:()=>ipUse(i),off:S.ip<d.ip.c})});
    if(!it.length)it.push({t:'(noch nichts freigeschaltet)',off:true})}
  else if(sub==='spec'){   // Rufen: Gefährten verwalten und Nautilux
    if(CMP.some(c=>c.ko))it.push({t:'💚 Wiederbeleben (25 MP)',r:'',f:()=>reviveAll()});
    if(S.party.length)it.push({t:'⚙️ Taktik: '+(S.ptac==='def'?'Schützen':'Angreifen'),r:'',f:()=>{S.ptac=S.ptac==='def'?'atk':'def';toast(S.ptac==='def'?'🛡️ Gefährten bleiben bei dir und heilen früher':'⚔️ Gefährten greifen frei an')}});
    if(S.party.length){it.push({t:'🦊 Zotik steuern',r:S.lead?'':'✓',f:()=>setLead(null),off:!S.lead});for(const id of S.party){const a=CMP.find(c=>c.id===id);if(a)it.push({t:PARTY[id].em+' '+PARTY[id].n+' steuern',r:S.lead===id?'✓':'',f:()=>setLead(id),off:S.lead===id||a.ko})}}
    it.push({t:'⚔️ Kampf: '+COMBATS[combatMode()],r:'wechseln',keep:1,f:cycleCombat});
    if(S.fl.naut)it.push({t:'🚤 '+(naut.on?'Aussteigen':'Nautilux'),f:()=>toggleNaut()});
    if(!it.length)it.push({t:'(noch nichts freigeschaltet)',off:true})}
  else if(sub==='travel'){for(const q of travelNodes()){if(!q.open||q.n===curCh)continue;const w=wInfo(q.n);it.push({t:(q.mw?(ISLE[q.n]||w).n||w.name:w.name),r:q.done?'✓':'',f:()=>travel(q.n)})}if(!it.length)it.push({t:'(noch keine Welt erreicht)',off:true})}
  else if(sub==='tool'){it.push({t:'Benutzen',r:S.tools.length?TOOLS[S.tools[S.tool]].em:'',k:'C',f:()=>useTool()});S.tools.forEach((t,i)=>it.push({t:TOOLS[t].em+' '+TOOLS[t].n,r:i===S.tool?'✓':'',f:()=>{S.tool=i;X.deck.dirty=true}}))}
  return it}
const SUBN={atk:'Spezialangriff',magic:'Magie',items:'Item',spec:'Rufen',travel:'Schnellreise',tool:'Werkzeug'};
function deckRender(){const it=deckItems();X.deck.sel=clamp(X.deck.sel,0,it.length-1);
  const fold=TOUCH&&!REMOTE;   /* Handy: das Kommandomenü ist ein kleiner Knopf und klappt nur bei Bedarf auf – freie Sicht aufs Spiel */
  deckEl.classList.toggle('nav',!!X.deck.nav);deckEl.classList.toggle('open',!fold||!!X.deck.open||!!X.deck.sub);let h=`<div class="dh">${X.deck.sub?'◂ '+SUBN[X.deck.sub]:fold?(X.deck.open?'✕ Befehle':'☰ Befehle'):'Kommando'}${X.lock?' <em>🎯</em>':''}${REMOTE?(X.deck.nav?' · ↑↓ OK':' · Zurück'):''}</div>`;
  const KM={'1':'sk1','2':'sk2','3':'potion','C':'tool','G':'form'},im=INP.mode();   /* Tasten-Hinweis passend zum Gerät, am Handy keiner */
  it.forEach((o,i)=>{const kl=!o.k||im==='touch'?'':KM[o.k]?KH(KM[o.k]):o.k;h+=`<button data-i="${i}" class="${i===X.deck.sel?'sel':''}${o.off?' off':''}"><span>${o.t}${o.s?' ▸':''}</span><small>${o.r||''}${kl?' <b>'+kl+'</b>':''}</small></button>`});
  deckEl.innerHTML=h;deckEl.querySelectorAll('button').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(mode!=='play'||menuOpen||dlg.on)return;X.deck.sel=+b.dataset.i;deckExec()}));
  deckEl.querySelector('.dh').addEventListener('pointerdown',e=>{e.stopPropagation();if(fold&&!X.deck.sub){e.preventDefault();X.deck.open=!X.deck.open;sfx('ui');X.deck.dirty=true}else deckBack()});X.deck.dirty=false}
addEventListener('pointerdown',e=>{if(TOUCH&&X.deck.open&&!(e.target.closest&&e.target.closest('#deck'))){X.deck.open=false;X.deck.sub=null;X.deck.sel=0;X.deck.dirty=true}},true);   /* Tippen ins Spiel klappt das Menü wieder zu */
function deckMove(d){const n=deckItems().length;X.deck.sel=(X.deck.sel+d+n)%n;sfx('ui');X.deck.dirty=true;if(!REMOTE){X.deck.nav=true;X.deck.nt=time+7}}   /* Pfeil/Steuerkreuz: Befehl markieren, Angriff-Taste führt ihn aus (KH-Stil); nach 7 s Ruhe wieder „Angriff“ */
/* Kampf hat Vorrang: ist ein Gegner nah oder erfasst, greift die Angriffstaste an, statt einen NPC anzusprechen (dafür gibt es die Aktionstaste) */
function foeNear(){if(X.lock&&!X.lock.dead)return true;for(const e of E)if(!e.dead&&!e.dummy&&(!e.boss||e.awake)&&Math.hypot(e.x-pl.x,e.z-pl.z)-e.rad<7)return true;return false}
function actPrimary(){if(mode!=='play'||menuOpen||dlg.on)return;if(naut.on&&(nAir()||nSub()))return;const it=X.deck.nav?deckItems()[X.deck.sel]:null;if(!X.deck.sub&&(!it||it.t==='Angriff')){if(nearI&&!X.rx&&!foeNear())return interact();startAttack()}else deckExec()}
function deckExec(){const o=deckItems()[X.deck.sel];if(!o)return;if(!REMOTE&&!X.deck.sub&&o.f&&!o.off&&!o.keep){X.deck.nav=false;X.deck.sel=0}else if(!REMOTE)X.deck.nt=time+7;if(o.s){X.deck.sub=o.s;X.deck.sel=0;sfx('ui')}else if(o.f){if(o.off){sfx('hit');return}o.f();if(o.keep){X.deck.dirty=true;return}if(X.deck.sub&&X.deck.sub!=='tool'){X.deck.sub=null;X.deck.sel=0;if(!REMOTE)X.deck.nav=false}if(TOUCH)X.deck.open=false}X.deck.dirty=true}
function deckBack(){if(X.deck.sub){X.deck.sub=null;X.deck.sel=0;sfx('ui');X.deck.dirty=true}else if(!REMOTE&&X.deck.nav){X.deck.nav=false;X.deck.sel=0;sfx('ui');X.deck.dirty=true}}
function deckOpen(s){X.deck.sub=s;X.deck.sel=0;X.deck.dirty=true;if(TOUCH)specPop()}
/* ---------------- Touch: Spezial- und Ziel-Taste ---------------- */
{const sk=$('skills');const b1=document.createElement('button');b1.id='bSpec';b1.className='sb';b1.setAttribute('aria-label','Spezial');b1.innerHTML='<span id="bSpI">⟡</span><span class="bl" id="bSpL">Spezial</span>';sk.appendChild(b1);
 const b2=document.createElement('button');b2.id='bLock';b2.className='sb';b2.setAttribute('aria-label','Zielerfassung');b2.innerHTML='🎯<span class="bl">Ziel</span>';sk.appendChild(b2)}
function specPop(){const it=[];for(const id of S.party){const a=CMP.find(c=>c.id===id);if(a&&CSK[id])it.push({em:CSK[id].em,t:PARTY[id].n+': '+CSK[id].n+(a.ko?' · K.O.':a.skc>0?' · '+Math.ceil(a.skc)+' s':''),off:a.ko||a.skc>0,fn:()=>cmpSkill(id)})}
  if(CMP.some(c=>c.ko))it.push({em:'💚',t:'Wiederbeleben',fn:()=>reviveAll()});
  if(S.party.length)it.push({em:'⚙️',t:'Taktik: '+(S.ptac==='def'?'Schützen':'Angreifen'),fn:()=>{S.ptac=S.ptac==='def'?'atk':'def';toast(S.ptac==='def'?'🛡️ Gefährten bleiben bei dir':'⚔️ Gefährten greifen frei an')}});
  for(const id of S.party)if(TEAM[id])it.push({em:TEAM[id].em,t:TEAM[id].n+' · '+Math.floor(S.tg)+'%',off:S.tg<100,fn:()=>teamAttack(id)});
  if(formOk(0))it.push({em:'⟡',t:'Rissform · '+Math.floor(S.rg)+'%',off:S.rg<100||X.form.on>0,fn:()=>formStart(0)});if(formOk(1))it.push({em:'✦',t:'Sternform · '+Math.floor(S.rg)+'%',off:S.rg<100||X.form.on>0,fn:()=>formStart(1)});if(formOk(2))it.push({em:'🤝',t:'Bundform · '+Math.floor(S.rg)+'%',off:S.rg<100||X.form.on>0,fn:()=>formStart(2)});
  ['w','a','c'].forEach((s,i)=>{const d=GEAR[gearSet()[s]];if(d)it.push({em:'✴',t:d.ip.n+' · '+d.ip.c+' IP',off:S.ip<d.ip.c,fn:()=>ipUse(i)})});
  S.tools.forEach((t,i)=>it.push({em:TOOLS[t].em,t:TOOLS[t].n+(i===S.tool?' ✓':''),fn:()=>{S.tool=i;useTool(t)}}));
  if(!it.length)it.push({em:'·',t:'Noch nichts freigeschaltet',off:true,fn(){}});openPop($('bSpec'),it)}
holdBtn('bSpec',()=>{if(S.tools.length)useTool();else specPop()},specPop);
holdBtn('bLock',()=>lockCycle(),()=>{lockOff();toast('🎯 Zielerfassung aus')});
/* ---------------- Menü-Seiten ---------------- */
function statLine(d){const a=[];if(d.atk)a.push('Angriff +'+d.atk);if(d.def)a.push('Abwehr '+d.def+'%');if(d.hp)a.push('Leben +'+d.hp);if(d.mp)a.push('Mana +'+d.mp);if(d.crit)a.push('Krit +'+Math.round(d.crit*100)+'%');if(d.felli)a.push('Felli ×'+d.felli);if(d.luck)a.push('Glück');return a.join(' · ')}
const GEMI={a_wander:'🧥',a_rinde:'🪵',a_koralle:'🐚',a_frost:'❄️',a_stern:'🌌',a_ur:'🗿',c_mond:'🌙',c_amul:'🦊',c_glocke:'🔔',c_glueck:'🍀',c_ur:'💠',k_kappe:'🧢',k_rinde:'🪖',k_koralle:'🐚',k_frost:'❄️',k_stern:'👑',k_ur:'🗿',h_leder:'🧤',h_dorn:'🌵',h_glut:'🔥',h_stern:'✨',h_ur:'💠'},SLOTI={w:'⚔️',a:'🛡️',c:'💍',d:'💍',k:'⛑️',h:'🧤'};
function gearImg(id,s){if(s==='w'){const u=WPNS.thumb(renderer,id||'');if(u)return `<img src="${u}" alt="">`}return `<em>${GEMI[id]||SLOTI[s]}</em>`}
function gv(id,k){const d=GEAR[id];if(!d||!d[k])return 0;return k==='atk'||k==='def'||k==='hp'?Math.round(d[k]*(1+.15*((!inCave()&&S.up&&S.up[id])||0))):d[k]}
/* Ausrüstung wie im JRPG: oben die drei Plätze mit Bild, links die Auswahl, rechts großes Bild und Werte-Vergleich */
function equipHTML(){const g=gearSet(),I=invSet(),s=mState.es||'w',ty=sType(s),own=Object.keys(I).filter(k=>GEAR[k]&&GEAR[k].s===ty&&I[k]>0),pk=mState.ep&&GEAR[mState.ep]&&GEAR[mState.ep].s===ty&&I[mState.ep]?mState.ep:g[s]||own[0]||'';
  let h=`<div class="eqv"><div class="eqtb eqtop"><div class="eqtg eqauto" title="Automatisch ausrüsten"><b class="eqal">✨ Automatisch<span> ausrüsten</span></b>${Object.keys(AEM).map(m=>`<button class="cpb" data-ae="${m}"><i>${AEM[m][0]}</i><span>${AEM[m][1]}</span></button>`).join('')}<button class="cpb" data-uqa="1"><i>🚫</i><span>Ablegen</span></button></div></div><div class="eqs">`;
  {const sl=k=>{const id=g[k],d=GEAR[id];return `<button class="eqslot${k===s?' on':''}" data-es="${k}"><i class="eqi">${gearImg(id,k)}</i><span><small>${SLOTN[k]}</small>${d?d.n+upTag(id):k==='w'?'Reiseklinge':'– frei –'}</span></button>`};
  h+=`<div class="eqstage"><div class="eqcol">${['k','a','h'].map(sl).join('')}</div><div class="eqfigw"><canvas id="eqfig" width="300" height="400"></canvas><div class="eqrot"><button class="cpb" data-rot="-1" aria-label="links drehen">◀</button><button class="cpb" data-rot="1" aria-label="rechts drehen">▶</button></div></div><div class="eqcol">${['w','c','d'].map(sl).join('')}</div></div>`}
  h+=`</div><div class="eqg"><div class="eql">`;
  for(const id of own){const d=GEAR[id];h+=`<button class="eqit${id===pk?' on':''}" data-pick="${id}"><i class="eqi">${gearImg(id,s)}</i><span>${d.n}${upTag(id)}${I[id]>1?' ×'+I[id]:''}</span>${id===g[s]?'<b class="eqE">E</b>':''}</button>`}
  if(!own.length)h+=`<p class="eqn">Noch nichts für diesen Platz. Truhen, Läden und Ruinen halten mehr bereit.</p>`;
  h+=`</div><div class="eqc">`;
  if(pk){const d=GEAR[pk];h+=`<div class="eqbig">${gearImg(pk,s)}</div><b class="eqname">${d.n}${upTag(pk)}</b>${d.ip?`<small class="eqip">✦ IP-Technik: ${d.ip.n} (${d.ip.c} IP)</small>`:`<small class="eqip">${SLOTN[ty]}-Teil · ${statLine(d)}</small>`}`;
    if(d.key)h+=`<small class="eqip">🗝️ Kernsplitter ${kernN()} / 7 · jeder macht ihn stärker</small>`;
    h+='<div class="eqst">';
    {const tot=(gg,k)=>SLOTS.reduce((v,q)=>v+gv(gg[q],k),0)+setBon(gg,k),g3=Object.assign({},g,{[s]:pk});
    for(const [k,l,pc] of [['atk','Angriff'],['def','Abwehr','%'],['hp','Leben'],['mp','Mana'],['crit','Krit','%']]){const a=tot(g,k),b=tot(g3,k),f=v=>k==='crit'?Math.round(v*100)+'%':v+(pc||''),dl=k==='crit'?Math.round((b-a)*100):b-a;if(!a&&!b)continue;
      h+=`<div><span>${l}</span><b>${f(a)}</b><i>▸</i><b class="${b>a?'up':b<a?'dn':''}">${f(b)}</b><em class="${b>a?'up':b<a?'dn':''}">${dl>0?'+'+dl:dl<0?'−'+Math.abs(dl):'±0'}</em></div>`}}
    h+='</div>'+(pk===g[s]?`<button class="cpb" data-uq="${s}">Ablegen</button>`:`<button class="cpb eqgo" data-eq="${pk}">Ausrüsten</button>`)}
  {const cv=inCave();h+=`</div></div>`+(cv?'':`<div class="eqtb"><div class="eqtg"><small>📁 Vorlagen</small>${[1,2,3].map(i=>`<span class="eqlo"><button class="cpb" data-lol="${i}" ${S.lo&&S.lo[i]?'':'disabled'}>${i} laden</button><button class="cpb" data-los="${i}">speichern</button></span>`).join('')}</div><div class="eqtg"><small>🔁 Neue Funde</small><button class="cpb" data-aeo="1">${S.autoEq?'Auto-Ausrüsten: an ('+AEM[S.autoEq][1]+')':'Auto-Ausrüsten: aus'}</button></div></div>`);
  const g2=gearSet();let sh='';for(const sk in SETS){const d=SETS[sk],n=setCnt(g2,sk),owned=d.p.filter(id=>I[id]>0).length;if(!owned&&!n)continue;const bt=o=>Object.entries(o).map(([k,v])=>({atk:'Angriff',def:'Abwehr',hp:'Leben',mp:'Mana',crit:'Krit'}[k])+' +'+(k==='crit'?Math.round(v*100)+'%':v)).join(', ');
    sh+=`<div class="eqset${n>=2?' act':''}"><b>${d.em} ${d.n} <small>${n}/3</small></b><span class="${n>=2?'on':''}">2 Teile: ${bt(d.b2)}</span><span class="${n>=3?'on':''}">3 Teile: ${bt(d.b3)} · Gefährten +5 % Angriff</span><small>${d.p.map(id=>GEAR[id].n).join(' · ')}</small></div>`}
  h+=`<div class="eqsets"><h3>🔗 Set-Boni</h3>${sh||'<p class="eqn">Sammle passende Teile (Waffe, Rüstung, Schmuck eines Sets), um Boni freizuschalten.</p>'}</div>`;h+=`<div class="eqip2">
  <span>IP-Leiste</span><i><b style="width:${Math.min(100,S.ip/IPMAX*100)}%"></b></i><span>${Math.floor(S.ip)} / ${IPMAX}</span></div>
  <p style="color:var(--dim);font-size:13px">Die IP-Leiste füllt sich, wenn Zotik getroffen wird (und etwas bei eigenen Treffern). IP-Techniken: Tasten 4, 5, 6, Kommandomenü bzw. Spezial-Taste ⟡. Die ausgerüstete Waffe trägt Zotik sichtbar auf dem Rücken und in der Hand.</p></div>`;return h}}
function felliHTML(){const f=S.felli,st=fStage(),nx=FST[st+1];let h=`<h3>${LF().em()} Felli · ${FST[st][0]}</h3><div class="row"><span>Stufe</span><span>${f.lv} / 20</span></div><div class="row"><span>Erfahrung</span><span>${Math.floor(f.xp)} / ${fNeed()}</span></div>
  <div class="row"><span>Angriff</span><span>${Math.round(felliDmg())}${st>=2?' (Fläche)':''}</span></div><div class="row"><span>Nächste Entwicklung</span><span>${nx?nx[0]+' ab Stufe '+nx[1]:'– voll entwickelt'}</span></div>
  <div class="row"><span>Kämpft mit</span><span><button class="cpb" id="fOn">${f.on?'an – ausschalten':'aus – einschalten'}</button></span></div><h3>Füttern</h3>
  <div class="row"><span>🧪 Heiltrank (×${S.potions})</span><span><button class="cpb" data-fd="potion">+15 EP</button></span></div><div class="row"><span>🔷 Äther (×${S.items.ether||0})</span><span><button class="cpb" data-fd="ether">+30 EP</button></span></div>
  <div class="row"><span>🍐 Kristallfrucht (×${S.items.fruit||0})</span><span><button class="cpb" data-fd="fruit">+90 EP</button></span></div><div class="row"><span>💎 50 Splitter (${S.shards})</span><span><button class="cpb" data-fd="shards">+25 EP</button></span></div>
  <p style="color:var(--dim);font-size:13px">Felli ist dein Seelenbegleiter: Es kämpft an deiner Seite, lernt durch Siege und Futter und entwickelt sich: Blütling heilt dich, Dornling trifft alle Gegner um sich, Waldgeist schlägt besonders hart zu. Kristallfrüchte lassen Gegner manchmal fallen.</p>`;return h}
function extInvHTML(){let h='<h3>Werkzeuge</h3>';h+=S.tools.length?S.tools.map(t=>`<div class="row"><span>${TOOLS[t].em} ${TOOLS[t].n}</span><span>${{hook:'zieht dich zu Pfosten',bomb:'sprengt Rissmauern',fire:'brennt Ranken, zündet Fackeln',ice:'friert Wasser zu Eis'}[t]}</span></div>`).join(''):'<div class="row"><span>Noch keine (Belohnungen für Kapitel 2–5)</span></div>';
  h+=`<div class="row"><span>🔷 Äther</span><span>× ${S.items.ether||0}</span></div><div class="row"><span>🍐 Kristallfrucht</span><span>× ${S.items.fruit||0}</span></div><div class="row"><span>🔥 Phönix-Trank</span><span>× ${S.items.phoenix||0}</span></div><div class="row"><span>🏔️ Echogrotte: Rekord</span><span>Ebene ${S.cave.best||0}</span></div>`;return h}
function extSkillsHTML(){return `<h3>Kampf: Schwächen & Bruch</h3><div class="row"><span>🔥 ✨ 🌿 Schwäche</span><span>Das Zeichen neben der Lebensleiste zeigt die Schwäche: passende Magie +50 % Schaden</span></div><div class="row"><span>⚡ Bruch</span><span>Gelbe Leiste füllen: Gegner taumelt, +35 % Schaden</span></div><div class="row"><span>💨 Perfektes Ausweichen</span><span>Kurz vor dem Treffer ausweichen: Zeitlupe, Mana und Leisten</span></div><div class="row"><span>🔥 Kombo</span><span>Treffer in Folge erhöhen den Schaden (bis +20 %), jeder Treffer gegen dich beendet sie</span></div><h3>Neue Techniken</h3><div class="row"><span>🎯 Zielerfassung (Q)</span><span>Ziel wechseln / aus</span></div><div class="row"><span>▲ Reaktion (F)</span><span>Konter, Mondsprung, Reflektor, Finisher</span></div><div class="row"><span>🤝 Team-Angriff (T)</span><span>Teamleiste voll</span></div><div class="row"><span>⟡ Rissform (G)</span><span>${formOk(0)?'freigeschaltet':'nach Orun'}${formOk(1)?' · Sternform':''}</span></div><div class="row"><span>💚 Mondheilung</span><span>30 Mana</span></div><div class="row"><span>✴ IP-Techniken (4 5 6)</span><span>aus der Ausrüstung</span></div>`}
function extShop(c){const tier=Math.min(10,Math.max(1,curCh===11?10:curCh)),div=document.createElement('div');div.id='shopx';div.style.cssText='display:grid;gap:8px;margin-top:8px';
  const row=(t,p,fn,dis)=>{const b=document.createElement('button');b.innerHTML=`<span>${t}</span><span>${p} 💎</span>`;b.style.cssText='display:flex;justify-content:space-between;padding:9px 14px;border-radius:12px;border:1px solid var(--line);background:rgba(120,170,255,.14);font-weight:600';b.disabled=dis||S.shards<p;b.onclick=()=>{if(S.shards<p)return;S.shards-=p;fn();sfx('pick');saveGame(true);renderMenu('shop')};div.appendChild(b)};
  row('🔷 Äther (Mana)',40,()=>{S.items.ether++;toast('🔷 +1 Äther')});row('🍐 Kristallfrucht (Felli)',90,()=>{S.items.fruit++;toast('🍐 +1 Kristallfrucht')});
  for(const [id,d] of Object.entries(GEAR)){if(d.rare||!d.p||(d.tier||1)>tier)continue;const own=(S.inv[id]||0);row(`🛡️ ${d.n} <small style="color:var(--dim)">(${statLine(d)})${own?' · hast du':''}</small>`,d.p,()=>giveGear(id))}
  c.appendChild(div)}
function extBind(c,tab){if(tab==='skills')skBind(c);c.querySelectorAll('[data-eq]').forEach(b=>b.onclick=()=>{equip(b.dataset.eq,mState.es);renderMenu('equip')});c.querySelectorAll('[data-uq]').forEach(b=>b.onclick=()=>{unequip(b.dataset.uq);renderMenu('equip')});c.querySelectorAll('[data-ae]').forEach(b=>b.onclick=()=>{autoEquip(b.dataset.ae);mState.ep='';renderMenu('equip')});c.querySelectorAll('[data-uqa]').forEach(b=>b.onclick=()=>{unequipAll();mState.ep='';renderMenu('equip')});c.querySelectorAll('[data-los]').forEach(b=>b.onclick=()=>{loSave(+b.dataset.los);renderMenu('equip')});c.querySelectorAll('[data-lol]').forEach(b=>b.onclick=()=>{loLoad(+b.dataset.lol);mState.ep='';renderMenu('equip')});c.querySelectorAll('[data-aeo]').forEach(b=>b.onclick=()=>{const k=Object.keys(AEM),i=S.autoEq?k.indexOf(S.autoEq):-1;S.autoEq=i+1>=k.length?'':k[i+1];sfx('ui');renderMenu('equip')});
  c.querySelectorAll('[data-fd]').forEach(b=>b.onclick=()=>{feed(b.dataset.fd);renderMenu('felli')});const fo=c.querySelector('#fOn');if(fo)fo.onclick=()=>{S.felli.on=S.felli.on?0:1;sfx('ui');renderMenu('felli')}}
/* ---------------- HUD ---------------- */
let hudT=0;
function extHud(dt){const ip=gearSet().w||gearSet().a||gearSet().c,rg=formOk(0),tg=S.party.length>0;
  $('gIP').hidden=!ip;$('gRG').hidden=!rg;$('gTG').hidden=!tg;gEl.hidden=!(ip||rg||tg);
  if(ip){gEl.querySelector('.ipb i').style.width=(S.ip/IPMAX*100)+'%';gEl.querySelector('#gIP span').textContent=Math.floor(S.ip)}
  if(rg){gEl.querySelector('.rgb i').style.width=(X.form.on>0?X.form.on/18*100:S.rg)+'%';gEl.querySelector('#gRG').classList.toggle('full',S.rg>=100||X.form.on>0)}
  if(tg){gEl.querySelector('.tgb i').style.width=S.tg+'%';gEl.querySelector('#gTG').classList.toggle('full',S.tg>=100)}
  if(X.rx&&!TOUCH){const t=`▲ ${X.rx.n} <b>${KH('react')}</b>`;if(rxEl.innerHTML!==t)rxEl.innerHTML=t;rxEl.hidden=false}else rxEl.hidden=true;
  if(!REMOTE&&X.deck.nav&&!X.deck.sub&&time>X.deck.nt){X.deck.nav=false;X.deck.sel=0;X.deck.dirty=true}hudT+=dt;if(X.deck.dirty||hudT>.3){hudT=0;deckRender()}
  padCam(dt);padLayer(performance.now());
  const sp=$('bSpI');if(sp){const ready=S.tg>=100||(S.rg>=100&&formOk(0)&&X.form.on<=0);const t=S.tools.length?TOOLS[S.tools[S.tool]].em:'⟡';if(sp.textContent!==t)sp.textContent=t;$('bSpec').classList.toggle('ready',ready)}}
/* ---------------- Takt ---------------- */
function extUpdate(dt,frozen){
  XT.tick(dt);XO.tick(dt);
  X.rxCd=Math.max(0,X.rxCd-dt);X.buff.shield=Math.max(0,X.buff.shield-dt);X.buff.mana=Math.max(0,X.buff.mana-dt);
  if(X.form.on>0&&!frozen){X.form.on-=dt;if(Math.random()<dt*20)emit(pl.x+(Math.random()-.5),pl.y+.5+Math.random()*1.5,pl.z+(Math.random()-.5),FORMC[X.form.k]||0xffe27a,1,1,.6,.5,-1);
    if(X.form.k===2){X.bundT=(X.bundT||0)-dt;S.hp=Math.min(maxHp(),S.hp+maxHp()*.01*dt);if(X.bundT<=0){X.bundT=1.1;const t=nearestEnemy(18,0);if(t)S.party.slice(0,3).forEach((id,i)=>{const pi=PARTY[id];if(!pi)return;const o=pl.face+1.2+i*1.6,x=pl.x+Math.sin(o)*1.6,z=pl.z+Math.cos(o)*1.6,an=Math.atan2(t.x-x,t.z-z);later(i*.18,()=>proj(x,pl.y+1.3,z,Math.sin(an)*30,Math.cos(an)*30,atkV()*.7,false,pi.col,1))})}}
    if(X.form.on<=0)formEnd()}
  if(pl.atk<0){X.formWave=0;X.keyWave=0}
  if(!frozen){for(let i=X.q.length-1;i>=0;i--){const q=X.q[i];q.t-=dt;if(q.t<=0){X.q.splice(i,1);try{q.fn()}catch(e){}}}updTools(dt)}
  /* Zielerfassung */
  if(X.lock&&X.lock.dead){const c=E.filter(e=>lockable(e)&&Math.hypot(e.x-pl.x,e.z-pl.z)<14);X.lock=c.length?c.sort((a,b)=>lockScore(a)-lockScore(b))[0]:null;X.deck.dirty=true}
  if(X.lock&&(X.lock.dead||!E.includes(X.lock)||Math.hypot(X.lock.x-pl.x,X.lock.z-pl.z)>30||(X.lock.boss&&!X.lock.awake)))lockOff();
  if(!retic)retic=mkRetic();
  if(X.lock){const t=X.lock;retic.visible=true;retic.position.set(t.x,t.m.root.position.y+tallOf(t)*.55,t.z);retic.material.rotation=time*1.5;
    if(!frozen&&Math.hypot(pl.x-t.x,pl.z-t.z)>1.2){const want=Math.atan2(pl.x-t.x,pl.z-t.z)+.24+.14*camBigK;camYaw+=ang(camYaw,want)*Math.min(1,dt*3.5);/* Schulterblick wie KH: leicht seitlich, damit Zotik das Ziel nicht verdeckt */if(pl.mv<.08&&pl.atk<0&&!pl.air&&!dlg.on)pl.face+=ang(pl.face,Math.atan2(t.x-pl.x,t.z-pl.z))*Math.min(1,dt*8)}}   /* steht Zotik still, schaut er das Ziel an */else retic.visible=false;
  X.rx=frozen?null:findRx();if(X.rx&&!X.rxShown){X.rxShown=1;sfx('ui')}if(!X.rx)X.rxShown=0;
  if(WLD&&WLD.cave&&!frozen){X.caveT=(X.caveT||0)+dt;if(X.caveT>1){X.caveT=0;WLD.refresh()}}}
/* ---------------- Start ---------------- */
var CAVE_DOOR=[22,-30];
(function lunarisExtras(){
  /* Echogrotte: Eingang in Lunaris (nach Kapitel 1) */
  let best=[22,-30];for(let t=0;t<200;t++){const a=t*.37,r=24+t*.12,x=Math.cos(a)*r,z=-20+Math.sin(a)*r*.8;if(blocked(x,z)||hgtL(x,z)>4||COL.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+3.5)||Math.hypot(x,z+18)<10||Math.hypot(x+27,z+16)<9||HOUSES.some(h=>Math.hypot(h.x-x,h.z-z)<h.R+3))continue;best=[x,z];break}
  CAVE_DOOR=best;const [x,z]=best,y=hgtL(x,z),g=new T.Group();g.position.set(x,y,z);
  g.add(mk(G.sph,M(0x55507a,{f:1}),0,1.2,-.6,3.2,2.6,2.4));g.add(mk(G.box,M(0x0a0a14),0,1.1,1.1,2.2,2.2,.3,false));g.add(glow(0x6af0ff,5,0,2.6,1.4,.3));LUNA.fit(g,'grotte',{hide:g.children.filter(m=>m.isMesh)});scene.add(g);addCol(x,z-.6,2.4);
  {const sg=new T.Group();sg.position.set(1.6,hgt(1.6,27),27);sg.add(mk(G.cyl0,M(0x5a3a1a),0,.8,0,.08,1.6,.08));const bd=mk(G.box,M(0x8a6a3a),.35,1.35,0,.8,.3,.06);bd.rotation.y=.2;sg.add(bd);sg.add(glow(0xffa040,2,.35,1.6,0,.4));scene.add(sg);
    INT.push({x:0,z:27,name:'Pfad zum Camp',pr:'Zum Camp (Lagerfeuer)',rad:2.6,talk(){travel(13)}})}
  INT.push({x,z:z+2.2,name:'Echogrotte',pr:'Echogrotte',rad:3,talk(){
    if(S.stage<8)return say([['Zotik','Ein uralter Höhleneingang. Kalte Luft weht heraus … Erst kümmere ich mich um den Riss.']]);
    if(MP.on)return say([['Zotik','Die Echogrotte betrete ich lieber allein.']]);
    say([['Zotik',`Die Echogrotte: 99 Ebenen, jedes Mal anders. Drinnen fange ich bei Stufe 1 an, ohne Ausrüstung. Nur blaue Schätze darf ich behalten. Rekord: Ebene ${S.cave.best||0}.`]],null,[{t:'Betreten',fn:caveEnter},{t:'📅 Tagesgrotte',fn:()=>caveEnter(true)},{t:'Später',fn(){}}])}});
  NZ().populate(1,null,mul32(7301),0x8ab0ff);
  const rsp=ruinSpot(hgtL,(x,z)=>hgtL(x,z)>8.5||x<-128||x>128||z>76||z<-232||z<-148,PATHX,mul32(4711));buildRuin(1,0x6a6c8c,rsp);
  felliLook();lunAreal([rsp,CAVE_DOOR]);
})();
/* Lunaris als KH-Areal: Mondwald-Wände zwischen Dorf, Weg, Plätzen und allen Story-Orten; drei Plateaus mit Treppe und Truhe */
function lunAreal(extra){
  const lake=NZ().lakeFor(1,PATHX),P=[[16,-48,13],[-38,-72,13],[32,-96,13],[-30,-118,12],[30,-134,11]],TI=[[-58,-60,5,5,-42,-70],[50,-140,5,5,34,-132],[-54,-126,5,5,-38,-120]];
  const pts=[...chests,...herbs,...INT.filter(o=>o.z<300),...OB.filter(o=>o.z<300),...PLAT].map(o=>[o.x,o.z]).concat(extra);
  LCW={zones:[['dorf','','',0,0,40],['arena','','',ARENA.x,ARENA.z,31],...P.map(([x,z,r],i)=>['p'+i,'','',x,z,r])],pads:LPADS.map(q=>[q[0],q[1],q[2]+2]),pools:lake?[[lake.x,lake.z,lake.r*1.3]]:[],chests:pts,pots:[],lore:[],portals:[],npcs:[],ms:[],
    areal:{path:[44,-160,12],tiers:TI,bridges:[],lanes:[[0,40,0,66,4],...P.map(([x,z])=>[x,z,PATHX(z),z,4.5])],wall:['pine','broad','pine','crys'],rock:['rock_big_B_gray_1','rock_big_2'],step:0x8a8ab0}};
  LAM=arealMask(LCW,[],PATHX,0,-81,150);LAH=arealHeight(LCW,LAM);HGL=null;for(let i=CLB.length-1;i>=0;i--){const c=CLB[i];if(c.rd&&(LAM.E(c.x,c.z)>.6||hgt(c.x,c.z)>c.y))CLB.splice(i,1)}   /* Kronen in den Waldwänden nicht begehbar */
  {const g=terrain.geometry,p=g.attributes.position,ca=g.attributes.color,c=new T.Color(),cR=new T.Color(0x55507a);
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=hgt(x,z);if(Math.abs(h-p.getY(i))<.01)continue;p.setY(i,h);c.fromArray(ca.array,i*3);if(h>5)c.lerp(cR,sm(5,12,h)*.7);c.toArray(ca.array,i*3)}
    p.needsUpdate=true;ca.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()}
  /* Gegner, die jetzt in einer Wand stünden, auf den nächsten freien Platz */
  for(const e of E){if(e.boss||!blocked(e.hx,e.hz))continue;let ok=0;for(let r=2;r<40&&!ok;r+=2)for(let a=0;a<12&&!ok;a++){const x=e.hx+Math.cos(a*.524)*r,z=e.hz+Math.sin(a*.524)*r;if(!blocked(x,z)){e.x=e.hx=x;e.z=e.hz=z;ok=1}}e.m.root.position.set(e.x,hgt(e.x,e.z),e.z)}
  const ag=new T.Group();scene.add(ag);const wl=[],R=mul32(9917),bA={box(x,y,z,w,hh,d,col,o){ag.add(mk(G.box,o&&o.tex?TX.tri(o.tex,col,Object.assign({s:.5,gain:1.7},o.to)):M(col),x,y+hh/2,z,w,hh,d))},cyl(x,y,z,r,hh,col){ag.add(mk(G.cyl0,M(col),x,y+hh/2,z,r,hh,r))},sph(x,y,z,sx,sy,sz,col,op){ag.add(mk(G.sph0,M(col,(op&&op.mat)||{}),x,y,z,sx,sy,sz,false))},glow(c,sz,x,y,z,a){ag.add(glow(c,sz,x,y,z,a))},addCol};
  arealDress({C:{KK,TX,T,PLAT,addCol,colFree,inHouse:(x,z,r)=>inHouseR(x,z,r),climb:o=>clbAdd(o),NAT,natTint:LEAF,natOpt:{mix:.7,glow:.7,gain:1.5}},w:LCW,b:bA,g:ag,h:hgt,M:LAM,R2:R,blk:blocked,busy:[],roadD:(x,z)=>Math.abs(x-PATHX(z)),wallList:wl,TOUCH,mk,G,MAT:M});mergeStatic(ag);   /* rund 100 Einzelteile je Material zusammenfassen */
  /* Waldwand im Lunaris-Stil: Mondbäume, Tannen mit leuchtenden Spitzen, Rissscherben */
  const n=wl.length,tr=inst(TRUNK,iTrunk.material,n,true),cn=inst(CAN,iCan.material,n*4,true),pn=inst(PINE,iPine.material,n*3,true),cy=inst(PG.crystal,iCrys.material,n,false);
  const wN=[],wF=[];
  for(const [x,z,k,sc] of wl){const h=hgt(x,z),s=(sc||1.3)*1.15,col=pick(LEAF);
    if(k==='crys'){put(cy,x,h+s*1.2,z,s*.5,s*1.8,s*.5,R()*6,pick([0x6ab0ff,0x9a7aff,0x58e6ff]),(R()-.5)*.4,(R()-.5)*.4);continue}
    if(k==='pine'){for(let q=0;q<3;q++)NOP(R()*6);wF.push({k:'tanne',x,y:h-.1,z,ry:x*1.7+z,h:s*6.3})}
    else{NOP(R()*6,R()*6,pick(LEAF));wN.push({k:['laub2','laub1','laub4','laub5'][wN.length%4],x,y:h-.1,z,ry:x*1.7+z,h:s*5.8,w:s*6,tint:col})}}
  NAT.place(scene,wN,{mix:.7,glow:.7,gain:1.5});if(wF.length)KK.place(scene,wF,'sf');scene.add(vista(0x4a5a80,1));
  for(const im of [tr,cn,pn,cy]){im.count=im.userData.n;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true}
  chunkInst([tr,cn,pn,cy]);
  TI.forEach(([tx,tz,r,ty],i)=>{const id='1t'+i,x=tx+1,z=tz+1,o={id,x,z,m:makeChest(),reward:{shards:43,potions:1},pr:'Truhe öffnen',py:ty};o.m.position.set(x,ty,z);o.m.rotation.y=wr(0,6);if(S.chests[id])o.m.visible=false;scene.add(o.m);chests.push(o);addCol(x,z,.7)});
}
function drawOb(mx){if(pl.z>300){mx.fillStyle='#2a2a3e';mx.fillRect(-13,333,26,34)}if(!OB.length)return;for(const o of OB){if(obPass(o)&&o.t!=='plate'&&o.t!=='water')continue;mx.fillStyle=o.t==='wall'?'#8a8aa8':o.t==='water'?(o.done?'#d8f4ff':'#2a8ad8'):o.t==='deep'?'#1a4a8a':o.t==='gate'?'#c8a060':o.t==='plate'?'#ffd45a':o.t==='block'?'#d0c0a0':'#ff8a5a';mx.fillRect(o.x-o.hw,o.z-o.hd,o.hw*2,o.hd*2)}}

ensureBoss();
camTarget.set(0,2,12);
requestAnimationFrame(frame);
/* Porträt aus der 3D-Figur (nur Werkzeug, per ?debug: __zotik.facePic(id)): Kopf und Schultern vor ruhigem Hintergrund, von vorn, eigenes Licht */
function facePic(id,sz=128,fy=.03,ex=.62,dx=.12){const a=CMP.find(c=>c.id===id);if(!a)return null;const root=a.P.root,keep=new Set();root.traverse(o=>keep.add(o));let q=root.parent;while(q){keep.add(q);q=q.parent}
  const hid=[];scene.traverse(o=>{if(!keep.has(o)&&o.visible&&(o.isMesh||o.isSprite||o.isPoints||o.isLine||o.isLight)){o.visible=false;hid.push(o)}});
  const p0=root.position.clone(),r0=root.rotation.y,vis=root.visible,bg=scene.background,fog=scene.fog;root.position.set(0,600,0);root.rotation.y=0;root.visible=true;root.updateMatrixWorld(true);scene.background=null;scene.fog=null;
  const L1=new T.DirectionalLight(0xfff2e0,1.25),L2=new T.HemisphereLight(0xcfe0ff,0x6a5a4a,.85),L3=new T.DirectionalLight(0x9ac0ff,.45);L1.position.set(2.5,640,5);L1.target.position.set(0,600,0);L3.position.set(-4,602,3);scene.add(L1,L1.target,L2,L3);
  let hb=null;root.traverse(o=>{if(!hb&&o.isBone&&/head/i.test(o.name)&&!/top|end|nub/i.test(o.name))hb=o});const hp=new T.Vector3();if(hb)hb.getWorldPosition(hp);else{const bx=new T.Box3().setFromObject(root,true);hp.set((bx.min.x+bx.max.x)/2,bx.min.y+(bx.max.y-bx.min.y)*.86,(bx.min.z+bx.max.z)/2)}
  const vh=ex,hy=hp.y+fy,cx=hp.x,cz=hp.z,d=vh/2/Math.tan(.5*30*Math.PI/180);
  const c2=new T.PerspectiveCamera(30,1,.05,80);c2.position.set(cx+d*dx,hy+vh*.04,cz+d);c2.lookAt(cx,hy,cz);
  const rt=new T.WebGLRenderTarget(sz*2,sz*2,{encoding:T.sRGBEncoding});const cc=new T.Color();renderer.getClearColor(cc);const ca=renderer.getClearAlpha();renderer.setClearColor(0x2b3a5c,1);renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,c2);renderer.setRenderTarget(null);renderer.setClearColor(cc,ca);
  const px=new Uint8Array(sz*sz*16);renderer.readRenderTargetPixels(rt,0,0,sz*2,sz*2,px);const cv=document.createElement('canvas');cv.width=cv.height=sz*2;const x=cv.getContext('2d'),im=x.createImageData(sz*2,sz*2);for(let y=0;y<sz*2;y++)im.data.set(px.subarray((sz*2-1-y)*sz*8,(sz*2-y)*sz*8),y*sz*8);x.putImageData(im,0,0);
  const o2=document.createElement('canvas');o2.width=o2.height=sz;o2.getContext('2d').drawImage(cv,0,0,sz,sz);
  scene.remove(L1,L1.target,L2,L3);rt.dispose();for(const o of hid)o.visible=true;root.position.copy(p0);root.rotation.y=r0;root.visible=vis;scene.background=bg;scene.fog=fog;root.updateMatrixWorld(true);return o2.toDataURL('image/jpeg',.86)}
if(/[?&]debug\b/.test(location.search)||/^(localhost|127\.0\.0\.1)$/.test(location.hostname))window.__zotik={lockSide,TF,WPX,kitReady:()=>{const K=kitOf(curCh);return K?K.ready(25000):Promise.resolve()},LI,setCam:o=>setCam(o),fel,renderer,scene,blocked:(x,z)=>blocked(x,z),kino:s=>WX.kino(s),GW,facePic,gvSyncC,syncParty,mState,TFX:()=>TFX(),HALL,HALLE,camSet:(y,p,d)=>{CAMO=null;camYaw=y;camPitch=p;camDist=d;camIn=time},get FSI(){return FSI},camera,zfTick:dt=>zfTick(dt),NAT,WZ,snapCam:()=>snapCam(),sfMon:(k,n,c,b)=>vgMon(k,c,b),lockCycle,lockSide,get lock(){return X.lock},tallOf,camInfo:()=>({yaw:camYaw,pitch:camPitch,tx:camTarget.x,tz:camTarget.z,ty:camTarget.y,cy:camera.position.y,cd:camera.position.distanceTo(camTarget),inK:camInK,bigK:camBigK}),folkNpc:(n,v,w)=>folkNpc(n,v,w),SBX,dlg,dlgQ,cycleCombat,beistand,setCombat,combatMode,turnFor,FLX:()=>FLX(),EMB:()=>EMB(),FOTO:()=>FOTO(),setCombat,combatMode,turnFor,AR:()=>AR(),OB,TWR,BRK,CLB,clbY,NZ:()=>NZ(),dodge:()=>dodge(),jump:()=>jump(),gainXp:n=>gainXp(n),kkCast:id=>kkCast(id),dunEnter:(n,c)=>dunEnter(n,c),set noRender(v){frame.off=!!v},owGo,owLake,mount,cycleNaut,get naut(){return naut},get nearI(){return nearI},get MFX(){return MFX},ipUse,WPNS,KK,ED,MINI,get mState(){return mState},PX:()=>PX(),WP:()=>WPX(),RIDE:()=>RIDEX(),doHit:()=>doHit(),pixEnter:()=>pixEnter(),get mode(){return mode},INP,T,platWall,MWX:()=>MWX(),FXH:()=>FXH,TOWN,NPC,NQ,killE,E,resetEnemy,RMS,refreshQuest,ARTS,artOn,get WR(){return WRU},WRN,WM,wmStart,guestBye,guestArrive,partyPick,setLead,ruinGuard,leadSkill2,CSK2,WWG,cwOf,fox,profJoin,miraJoin,recruit,skill1,skill2,ZON,BKIT,MKIT,startAtk,ED,zone,artThorn,artGust,artFrost,artBolt,artStar,startAttack,dodge,keys,skR,skFree,spawnEnemy,PLAT,jump,dunEnter,dunLeave,DUNF,dunWin(){if(X.dun)dunLeave(true)},get dun(){return X.dun},get WLD(){return WLD},get jp(){return WLD?WLD.jp:JP1},setCam(y,pt,di){camIn=time;camYaw=y;if(pt!=null)camPitch=pt;if(di!=null)camDist=di},AF,NZ,EPX,nautTo,pl,joy,inputVec,CR:()=>CR(),get goTo(){return goTo},get steer(){return steer},set steer(v){steer=v},get mode(){return mode},startNew(){S=DEF();S.ch=13;S.x=0;S.z=1;mode='play';begin(true)},startDbg(){S=DEF();for(let n=2;n<=10;n++)S.fl['wr'+n]=1;S.cos={fur:cr.fur,scarf:cr.scarf,outfit:cr.outfit};mode='play';begin(true)},X,OB,GEAR,TOOLS,lockCycle,doReaction,teamAttack,formStart,ipUse,useTool,toolNext,caveEnter,caveNext,caveExit,LF:()=>LF(),get CUT(){return CUT},giveGear,equip,autoEquip,unequipAll,loSave,loLoad,cgAuto,SETS,setBon,gsum,feed,felliXp,deckExec,deckMove,deckOpen,ruinGo,unstuck,get CAVE_DOOR(){return CAVE_DOOR},spellHeal,useEther,fStage,findRx,proj,maxHp:()=>maxHp(),atkV:()=>atkV(),toBunt,BUNT_URL,get qLv(){return qLv},setQ,get naut(){return naut},pushOut,INST,blocked,hgt,pBlocked,COL,HOUSES,PZD,CUT,puzzleHint,WPF,closePuzzle,cutscene,joinParty,CMP,lunOpen,spawnOrun,get puzOpen(){return puzOpen},get W(){return WLD},get ch(){return curCh},INT,CHP,switchWorld,travel,ARENA,herbs,chests,drops,projs,step:(dt,n)=>{for(let i=0;i<n;i++){time+=dt;for(const o of animObjs)o.fn(time,dt);update(dt);updParticles(dt)}},cam:(y,p,d)=>{camYaw=y;camPitch=p;camDist=d},S:()=>S,pl,E,NPC,begin,say,toast,setStage,hurtP,get boss(){return boss},camera,scene,renderer,skill1,skill2,startAttack,dodge,interact,keys,MP,mpMsg,mpSend,mpHost,mpJoin,mpTick,variantCos,sharedFlat,spawnEnemy,hurtE,killE,get boss2(){return boss},toggleMenu,renderMenu,XT,XO};
if(window.__zotik){window.__zotik.bst=BST;window.__zotik.phy=()=>PHY;window.__zotik.launchE=launchE;window.__zotik.extOnHit=extOnHit;window.__zotik.formStart=formStart;window.__zotik.X=X;window.__zotik.hurtP=hurtP;window.__zotik.enterBreak=enterBreak;window.__zotik.rx=()=>X.rx;window.__zotik.doRx=doReaction;window.__zotik.resetRx=()=>{X.rescT=0;X.rxCd=0};window.__zotik.drops=drops;window.__zotik.drop=drop;window.__zotik.jump=jump;window.__zotik.maxMp=()=>maxMp();window.__zotik.doHit=doHit;window.__zotik.phyLoad=phyLoad;window.__zotik.BRK=BRK;window.__zotik.brkSmash=brkSmash}
if(window.__zotik)window.__zotik.bw=async()=>{const {createBWorld}=await import('./bworld.js');return createBWorld({COL,HOUSES})};   /* Babylon-Kollisionswelt (Phase 1, nur Debug) */
