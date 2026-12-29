"""Aetherion – eigene Kompositionen. Leitmotiv „Das Lied der Sphären“ (LIED) zieht sich durch Titel, Abschied, Finale und Abspann."""
import re, sys, json, os, numpy as np
from orchester import Song, midi, OUT
R=np.random.default_rng(7)
# ---------- Werkzeuge
def notes(s,tr=0):
    q=s.split(); t=0; o=[]
    for a,d in zip(q[::2],q[1::2]):
        d=float(d)
        if a!='r': o.append((t,midi(a)+tr,d))
        t+=d
    return o,t
def mel(S,ins,t,s,v=.7,tr=0,g=1.,leg=1.02,oct=0,shape=.12):
    N,L=notes(s,tr); hi=max(n[1] for n in N); lo=min(n[1] for n in N)
    for q in(ins if isinstance(ins,(list,tuple)) else [ins]):
        for(a,m,d) in N: S.n(q,t+a,m+12*oct,d*leg,min(1,v+shape*((m-lo)/max(1,hi-lo)-.5)+(.04 if a%S.beats==0 else 0)),g)
    return L
Q={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'m7':(0,3,7,10),'M7':(0,4,7,11),'sus':(0,5,7),'sus2':(0,2,7),'dim':(0,3,6),'aug':(0,4,8),'add9':(0,4,7,14),'m9':(0,3,7,14),'5':(0,7),'6':(0,4,7,9),'m6':(0,3,7,9)}
def ch(c):
    m=re.match(r'([A-G][#b]?)([a-zM0-9]*)(?:/([A-G][#b]?))?$',c); r=midi(m[1]+'0')%12; return r,[(r+i)%12 for i in Q[m[2]]],midi((m[3] or m[1])+'0')%12
def voice(pcs,prev,lo=55,hi=74,n=3):
    pcs=list(dict.fromkeys(pcs)); best=None
    for b in range(lo,lo+13):
        v=[];p=b
        while len(v)<max(n,min(len(pcs),4)) and p<=hi+7:
            if p%12 in pcs and(not v or p-v[-1]>=2): v.append(p)
            p+=1
        if len({x%12 for x in v})<min(3,len(pcs)): continue
        c=sum(abs(a-b2) for a,b2 in zip(v,prev)) if prev else abs(np.mean(v)-64); best=min(best,(c,v)) if best else (c,v)
    return best[1] if best else [lo+(p-lo)%12 for p in pcs]
def chords(s,per): # "D A/C# | Bm G" → [(Beginn, Dauer, Akkord)]; ein Takt je |, mehrere Akkorde teilen ihn
    o=[];t=0
    for bar in s.split('|'):
        c=bar.split(); 
        for x in c: o.append((t,per/len(c),x)); t+=per/len(c)
    return o
def pad(S,t,cs,ins=('vln','vla','vc'),v=.42,lo=55,hi=74,g=.8,n=3):
    prev=None
    for a,d,c in cs:
        _,p,_=ch(c); prev=voice(p,prev,lo,hi,n)
        for i,m in enumerate(prev[::-1]): S.n(ins[min(i,len(ins)-1)],t+a,m,d*1.03,v,g)
def bass(S,t,cs,ins='cb',v=.5,pat=None,g=.95,lo=31,fifth=True):
    for a,d,c in cs:
        r,p,b=ch(c); m=lo+(b-lo)%12; f=m+7 if fifth else m
        for(x,k,l) in(pat or [(0,0,1)]):
            if x<d-.01: S.n(ins,t+a+x,(m,f,m+12)[k],min(l if pat else d,d-x),v,g)
def arp(S,t,cs,ins='harp',v=.45,step=.5,lo=50,span=2.2,mode='up',g=.8,acc=.1):
    for a,d,c in cs:
        _,p,b=ch(c); pool=[m for m in range(lo,lo+int(12*span)) if m%12 in p]; n=int(round(d/step)); L=len(pool)
        for i in range(n):
            k={'up':i%L,'ud':(lambda q:q if q<L else 2*L-2-q)(i%max(1,2*L-2)),'alt':(i*2)%L if i%2==0 else (i*2-1)%L,'down':L-1-i%L,'brk':[0,2,1,3,2,4,1,3][i%8]%L}[mode]; S.n(ins,t+a+i*step,pool[k],step*2.2,v+(acc if i*step%1==0 else 0)+R.uniform(-.04,.04),g)
def stab(S,t,cs,pat,ins=('vlns','vlas','vcs'),v=.6,lo=55,hi=74,g=.8):
    prev=None
    for a,d,c in cs:
        _,p,_=ch(c); prev=voice(p,prev,lo,hi)
        for x,w in pat:
            if x<d-.01:
                for i,m in enumerate(prev[::-1]): S.n(ins[min(i,len(ins)-1)],t+a+x,m,.3,v*w,g)
def ost(S,t,cs,pat,ins='vcs',v=.6,lo=36,g=.9): # Läufe: Grad-Muster (0=Grundton,1=Terz,2=Quinte,3=Oktave…)
    for a,d,c in cs:
        r,p,b=ch(c); base=lo+(r-lo)%12; tones=[base+(x-r)%12 for x in p]; tones=tones+[x+12 for x in tones]; n=len(pat); st=d/ n if d<=S.beats*.5 else .5 if n==int(d*2) else .25 if n==int(d*4) else d/n
        for i in range(int(round(d/st))):
            k=pat[i%n]
            if k is not None: S.n(ins,t+a+i*st,tones[k%len(tones)],st*.9,v*(1.12 if i%4==0 else .9)+R.uniform(-.03,.03),g)
def drum(S,t,bars,pat,v=1.):
    for b in range(bars):
        for n,xs in pat.items():
            for x in xs: x=x if isinstance(x,tuple) else (x,.6); S.d(n,t+b*S.beats+x[0],x[1]*v,{'snare':.15,'susp':-.3,'tomh':.35,'conga':-.4,'shk':.5,'bongo':.45,'tri':-.6}.get(n,0))
def swell(S,t,beats=4,v=.7): # Wirbel und Becken
    for i in range(int(beats*4)): S.d('timp',t+i*.25,.12+v*.5*(i/(beats*4))**1.6,0,38)
    S.d('susp',t+beats-1.2,v*.6)
def tmp(S,t,cs,pat,v=.7):
    for a,d,c in cs:
        r,_,b=ch(c); m=36+(b-0)%12; m=m if m<48 else m-12
        for x,w in pat:
            if x<d: S.d('timp',t+a+x,v*w,0,m)
LIED=dict(a="a4 1 d5 1 e5 .5 f#5 1.5  e5 2 c#5 1 a4 1  b4 1 d5 1 f#5 .5 a5 1.5  g5 2.5 f#5 .5 e5 1  f#5 1.5 e5 .5 d5 1 a4 1  b4 1.5 c#5 .5 d5 1 e5 1  g5 1 f#5 1 e5 1 d5 1  e5 4",ac="D | A/C# | Bm | G | D/F# | G | Em | Asus A",
 b="a4 1 d5 1 e5 .5 f#5 1.5  a5 2 f#5 1 c#5 1  b5 1.5 a5 .5 g5 1 d5 1  a5 2 f#5 2  g5 1.5 f#5 .5 e5 1 b4 1  e5 1 f#5 .5 g5 .5 c#5 2  d5 4  r 4",bc="D | F#m | G | D/F# | Em7 | A7 | Bm G | D")
B4=4
# ---------- Stücke
def titel():
    S=Song('titel',76,40); A=chords(LIED['ac'],4);B=chords(LIED['bc'],4)
    # Einleitung: Harfe allein, Flöte wie ein Pfeifen
    I=chords("D | Dsus2 | Bm | Gadd9",4); arp(S,0,I,'harp',.38,.5,45,2.4,'ud'); pad(S,8,I[2:],v=.25)
    mel(S,'fl',16,LIED['a'],.5); arp(S,16,A,'harp',.36,.5,45,2.3,'ud'); pad(S,16,A,v=.3); bass(S,32,A[4:],'cb',.35)
    swell(S,44,4,.7)
    mel(S,'hn',48,LIED['b'],.7,0,1.05,oct=-1); mel(S,['vln'],48,LIED['b'],.7); pad(S,48,B,('vla','vla','vc'),.45,50,69); bass(S,48,B,'cb',.55); bass(S,48,B,'tu',.35,g=.6); arp(S,48,B,'harp',.4,.5,45,2.4,'ud'); tmp(S,48,B,[(0,.7),(3.5,.4)],.6); S.d('clash',48,.6); S.d('taiko',48,.7)
    T="d5 1.5 c#5 .5 b4 2  a4 1 b4 1 d5 2  g4 1.5 a4 .5 b4 1 d5 1  c#5 3 a4 1  d5 1.5 c#5 .5 b4 1 f#5 1  e5 1.5 d5 .5 a4 2  b4 1 c#5 1 d5 1 g5 1  f#5 2 e5 2"; C=chords("Bm | F#m | G | A | Bm | D/F# | G | Asus A",4)
    mel(S,'ob',80,T,.6); mel(S,'solo',96,"f#5 4 a5 4 b5 4 a5 2 c#5 2",.45,g=.8); pad(S,80,C,v=.36); bass(S,80,C,'cbp',.6,[(0,0,1),(2,1,1)]); arp(S,80,C,'harp',.4,.5,47,2,'brk'); swell(S,108,4,.9)
    mel(S,['vln','fl'],112,LIED['b'],.85); mel(S,'hn',112,LIED['b'],.75,g=.9,oct=-1); mel(S,'tp',112,"r 8 d5 4 d5 4 r 4 e5 4 f#5 2 g5 2 f#5 4",.5); pad(S,112,B,('vla','tb','vc'),.5,50,67); bass(S,112,B,['cb','tu'][0],.6); bass(S,112,B,'tu',.5,g=.7); arp(S,112,B,'harp',.45,.25,45,2.6,'ud'); tmp(S,112,B,[(0,.9),(2,.5),(3.5,.5)],.7); drum(S,112,6,{'susp':[(0,.3)]}); S.d('clash',112,.8); S.d('clash',128,.6); S.d('bd',112,.8)
    arp(S,144,chords("D | Gadd9 | D | Dsus2",4),'harp',.32,.5,45,2.4,'ud'); mel(S,'cl',144,"f#4 3 a4 1 b4 4 a4 8",.4); pad(S,144,chords("D | Gadd9 | D | Dsus2",4),v=.24); return S.render(-18)
def hafenau():
    S=Song('hafenau',104,32,3); c="G | D/F# | Em | C | G/B | Am | D7 | G"; d="Em | Bm | C | G/B | Am | G/B | Csus C | D"; A=chords(c,3);B=chords(d,3)
    a="d5 1.5 e5 .5 g5 1  f#5 1.5 e5 .5 d5 1  b4 1 e5 1 g5 1  e5 3  d5 1.5 c5 .5 b4 1  c5 1 e5 1 a5 1  g5 1 f#5 1 a4 1  g4 3"; b="g5 1.5 f#5 .5 e5 1  f#5 1.5 d5 .5 b4 1  e5 1 d5 1 c5 1  d5 3  c5 1 d5 1 e5 1  d5 1 g5 1 b5 1  a5 1.5 g5 .5 e5 1  a5 3"
    W=[(0,0,1)]; P=[(1,.9),(2,.7)]
    for k,(m,h,mi,cn) in enumerate(((a,A,'fl','harp'),(b,B,'ob','harp'),(a,A,'vln','harp'),(b,B,'cl','harp'))):
        t=k*24; mel(S,mi,t,m,.6 if k!=2 else .62); 
        if k==2: mel(S,'fl',t,m,.45,oct=0,g=.7); mel(S,'hn',t,"b4 3 a4 3 g4 3 g4 3 d4 3 e4 3 f#4 3 g4 3",.4,g=.7,oct=-1)
        if k==3: mel(S,'solo',t+12,"g5 3 b5 3 g5 1.5 e5 1.5 f#5 3",.45,g=.8)
        arp(S,t,h,'harp',.4,.5,48,2,'brk'); stab(S,t,h,P,('vlnp','vlap','vcp'),.42); bass(S,t,h,'cbp',.55,W); 
        if k in(1,2,3): pad(S,t,h,v=.26,g=.7)
        drum(S,t,8,{'tri':[(0,.4)],'shk':[(0,.4),(1,.25),(2,.25)]},.7)
        if k in(1,3): mel(S,'glock',t,"g5 3 f#5 3 e5 3 d5 3 r 12",.35,oct=1)
    return S.render(-18.5)
def welt():
    S=Song('welt',126,40); c="D | C/D | G/D | D | Bm | A | G | A"; A=chords(c,4); m1="a4 .5 d5 .5 a5 2 g5 .5 f#5 .5  g5 1.5 e5 .5 c5 2  b4 .5 d5 .5 g5 1.5 f#5 .5 e5 1  f#5 3 a4 1  b4 .5 d5 .5 f#5 2 e5 .5 d5 .5  e5 1.5 c#5 .5 a4 2  g4 .5 b4 .5 d5 1 g5 1 f#5 1  e5 3 r 1"; C=chords("Bm | G | D | A | Bm | G | Em | A",4); m2="f#5 1.5 e5 .5 d5 1 b4 1  d5 3 e5 1  f#5 1.5 g5 .5 a5 1 f#5 1  e5 4  b5 1.5 a5 .5 g5 1 f#5 1  g5 2 d5 2  e5 1 f#5 1 g5 1 b5 1  a5 4"
    gal=[0,2,3,2,0,2,3,2]; dr={'snare':[(0,.45),(1,.3),(1.5,.25),(2,.4),(3,.3),(3.25,.2),(3.5,.3)],'bd':[(0,.7),(2,.5)],'taiko':[(0,.5)]}
    ost(S,0,A[:4],gal,'vcs',.5); stab(S,0,A[:4],[(0,.7),(1.5,.5),(3,.5)],v=.5); drum(S,8,2,dr,.7); tmp(S,0,A[:4],[(0,.8),(3,.4)],.6)
    for k,t in enumerate((16,48,112)):
        ost(S,t,A,gal,'vcs',.55); ost(S,t,A,[0,None,1,None,2,None,1,None],'vlas',.42,55); bass(S,t,A,'cbp',.65,[(0,0,1),(2,1,1),(3,0,1)]); pad(S,t,A,('vln','vla','vla'),.3+k*.05,57,76,.7); drum(S,t,8,dr,.8); tmp(S,t,A,[(0,.8),(3.5,.4)],.6); S.d('clash',t,.5+k*.15)
        if k==0: mel(S,'hn',t,m1,.72,oct=-1,g=1.1); mel(S,'fl',t+16,"f#5 4 e5 4 d5 4 c#5 4",.4,g=.6)
        if k==1: mel(S,['vln','ob'],t,m1,.72,g=.9); mel(S,'hn',t,"f#4 4 e4 4 d4 4 f#4 4 f#4 4 e4 4 d4 4 e4 4",.55,oct=-1,g=.8)
        if k==2: mel(S,['vln','tpv'],t,m1,.8,g=.95); mel(S,'hn',t,m1,.75,oct=-1,g=.9); bass(S,t,A,'tb',.5,g=.55,lo=38); bass(S,t,A,'tu',.45,g=.6); mel(S,'glock',t,"a5 4 g5 4 g5 4 f#5 4 f#5 4 e5 4 d5 4 e5 4",.4,oct=1)
    t=80; ost(S,t,C,[0,None,2,None,3,None,2,None],'vcs',.45); pad(S,t,C,v=.4); arp(S,t,C,'harp',.42,.5,50,2.2,'ud'); bass(S,t,C,'cb',.45); mel(S,'cl',t,m2[:m2.index('b5 1.5')],.6); mel(S,'vln',t+16,m2[m2.index('b5 1.5'):],.72); mel(S,'hn',t+16,"d4 4 d4 4 e4 4 e4 4",.5,g=.8); drum(S,t+16,4,{'snare':[(0,.2),(.5,.15),(1,.2),(1.5,.15),(2,.25),(2.5,.2),(3,.3),(3.5,.35)],'bd':[(0,.5)]},.8); swell(S,t+28,4,.8)
    t=144; ost(S,t,A[4:],gal,'vcs',.5); mel(S,'tp',t,"f#5 3 d5 1 e5 4 d5 2 b4 2 a4 4",.6); pad(S,t,A[4:],v=.4); tmp(S,t,A[4:],[(0,.7)],.6); drum(S,t,4,dr,.7); return S.render(-17.5)
def hoehle():
    S=Song('hoehle',72,24); A=chords("Am | Am | Fmaj | E".replace('Fmaj','FM7')+" | Am | Dm6 | FM7 | E",4)
    for r in range(3):
        t=r*32; pad(S,t,A,('vlnt' if r==1 else 'vla','vla','vc'),.24,52,69,.7); bass(S,t,A,'cb',.38); arp(S,t,A,'harp',.3,1,57,2,'alt') if r!=1 else arp(S,t,A,'mar',.3,.5,57,2,'brk',.6)
        for b in range(0,32,4): S.d('taiko',t+b,.22); S.d('tri',t+b+2.5+R.uniform(-.2,.2),.3,R.uniform(-.8,.8))
        mel(S,['cl','ob','fl'][r],t+(4 if r==0 else 0),["e4 2 g4 1 a4 1 c5 3 b4 1 a4 4 r 4 e5 2 d5 1 c5 1 b4 4 a4 3 g#4 1","a4 1.5 b4 .5 c5 2 e5 3 d5 1 c5 2 a4 2 b4 4 a4 1.5 b4 .5 c5 2 f5 3 e5 1 d5 2 c5 2 b4 4","e5 3 d5 .5 c5 .5 a5 4 g5 2 e5 2 g#4 4 e5 3 d5 .5 c5 .5 b4 2 d5 2 c5 2 a4 2 e5 4"][r],.42)
        mel(S,'glock',t,"e5 2 r 6 a5 1 b5 1 r 6 c6 2 r 14",.28)
    return S.render(-20)
def ruine():
    S=Song('ruine',92,24); A=chords("Dm | Bb | Gm | A | Dm | C | Bb | Asus A",4); p=[0,None,2,3,None,2,1,None]
    for r in range(3):
        t=r*32; ost(S,t,A,p,'vcp',.5,38); ost(S,t,A,[None,2,None,1,None,2,None,3],'vlap',.36,57); bass(S,t,A,'cbp',.5,[(0,0,1),(2.5,1,1)]); drum(S,t,8,{'conga':[(0,.4),(1.5,.35),(3,.4),(3.5,.3)],'shk':[(i*.5,.35 if i%2 else .2) for i in range(8)],'taiko':[(0,.35)]},.75)
        if r: pad(S,t,A,v=.28)
        mel(S,['bn','ob','vc'][r],t,["d3 1.5 e3 .5 f3 1 a3 1 bb3 3 a3 1 g3 1.5 a3 .5 bb3 1 d4 1 c#4 4 d4 1.5 c4 .5 a3 2 c4 1.5 bb3 .5 g3 2 f3 2 bb3 1 a3 1 a3 4","a4 1 d5 1.5 e5 .5 f5 1 d5 3 c5 1 bb4 1 d5 1 g5 1.5 f5 .5 e5 4 f5 1.5 e5 .5 d5 2 e5 1.5 c5 .5 g4 2 f4 1 bb4 1 d5 1 f5 1 e5 2 c#5 2","a3 1 d4 1.5 e4 .5 f4 1 d4 3 c4 1 bb3 1 d4 1 g4 1.5 f4 .5 e4 4 f4 1.5 e4 .5 d4 2 e4 1.5 c4 .5 g3 2 f3 1 bb3 1 d4 1 f4 1 e4 2 c#4 2"][r],.6)
        if r==2: mel(S,'fl',t,"r 16 a5 1 g5 .5 f5 .5 e5 2 g5 1 f5 .5 e5 .5 c5 2 r 8",.42,g=.7)
    return S.render(-19.5)
def kampf():
    S=Song('kampf',164,48); A=chords("Em | Em | C | D | Em | G | Am | B7",4); B=chords("C | D | Em | Em | C | D | B7 | B7",4); g=[0,3,2,3,0,3,2,3]; dr={'snare':[(1,.75),(3,.75),(3.5,.35)],'bd':[(0,.9),(1.5,.6),(2,.7),(2.5,.6)],'shk':[(i*.5,.4) for i in range(8)],'taiko':[(0,.5)]}
    for b in range(4): stab(S,b*4,[(0,4,'Em')],[(0,1),(1.5,.8),(3,.9)] if b<3 else [(i*.5,.7+i*.05) for i in range(8)],v=.75); S.n('hns',b*4,52,.4,.8); S.n('tbs',b*4,40,.4,.8,.9); S.d('timp',b*4,.9,0,40); S.d('timp',b*4+1.5,.7,0,40)
    drum(S,8,2,{'snare':[(i*.5,.3+i*.05) for i in range(8)],'bd':[(0,.9),(2,.7)]}); S.d('susp',12,.5)
    m1="e5 1.5 f#5 .5 g5 1 b5 1  a5 1 g5 .5 f#5 .5 e5 2  g5 1.5 e5 .5 c5 2  f#5 1.5 e5 .5 d5 2  e5 1.5 f#5 .5 g5 1 b5 1  d6 1.5 b5 .5 g5 2  c6 1 b5 .5 a5 .5 g5 1 e5 1  f#5 1 a5 1 b5 2"; m2="g5 3 e5 1  a5 3 f#5 1  b5 1.5 a5 .5 g5 1 f#5 1  e5 4  c6 3 g5 1  d6 2 a5 2  b5 1 a5 .5 g5 .5 f#5 1 d#5 1  b4 4"
    for k,t in enumerate((16,48,80,112,144)):
        h,m=((A,m1),(B,m2),(A,m1),(B,m2),(A,m1))[k]; ost(S,t,h,g,'vcs',.68,40,1.05); ost(S,t,h,[3,2,1,2]*2,'vlas',.5,52,.8); bass(S,t,h,'cbp',.75,[(0,0,.5),(1.5,0,.5),(2,1,.5),(3,0,.5)]); drum(S,t,8,dr,.95); tmp(S,t,h,[(0,.9),(2.5,.5)],.65); S.d('clash',t,.75); stab(S,t,h,[(0,1),(1.5,.7)],('hns','hns','tbs'),.55,50,67,.6)
        L={0:['vln'],1:['tpv','vln'],2:['hn'],3:['vln','fl'],4:['vln','tpv']}[k]
        for i in L: mel(S,i,t,m,.8,oct=-1 if i=='hn' else 0,g=1.1 if i=='hn' else 1)
        if k in(1,3): pad(S,t,h,('vla','hn','vc'),.45,52,69,.7)
        if k==4: mel(S,'hn',t,m1,.75,oct=-1,g=.9)
    t=176; ost(S,t,chords("Em | C | Am | B7",4),g,'vcs',.7,40); stab(S,t,chords("Em | C | Am | B7",4),[(0,1),(1.5,.8),(3,.9)],v=.75); drum(S,t,4,dr); swell(S,t+12,4,.9); mel(S,'tb',t,"e3 4 c3 4 a3 2 e3 2 b2 4",.7,oct=0); return S.render(-16)
def boss():
    S=Song('boss',148,44); A=chords("Cm | Cm | Ab | G | Cm | Eb | Fm | G7",4); B=chords("Ab | Bb | Cm | Cm | Fm | Db | G | G7",4); g=[0,0,3,0,2,0,3,0]; dr={'taiko':[(0,.9),(1.5,.7),(2.5,.7),(3,.6)],'bd':[(0,.9),(2,.8)],'snare':[(1,.7),(3,.8),(3.75,.4)],'tom':[(3.25,.6),(3.5,.7)]}
    for b in range(4): S.n('tbs',b*4,36,.4,.95,1.1); S.n('tu',b*4,36,1.5,.8); S.d('gong',b*8,.5) if b<2 else 0; stab(S,b*4,[(0,4,'Cm' if b<3 else 'G')],[(0,1),(.75,.7),(1.5,.9),(2.5,.7),(3,.9)],v=.85); drum(S,b*4,1,dr)
    m1="c5 1 eb5 .5 g5 2.5  f#5 1 g5 .5 eb5 2.5  c5 1 eb5 .5 ab5 1.5 g5 1  g5 1.5 f5 .5 d5 2  c5 1 eb5 .5 g5 1.5 c6 1  bb5 1.5 g5 .5 eb5 2  ab5 1 g5 1 f5 1 c5 1  d5 1 f5 1 b4 2"; m2="eb5 3 c5 1  f5 3 d5 1  g5 1.5 ab5 .5 g5 1 eb5 1  c5 4  ab5 3 f5 1  ab5 2 db5 2  g5 1 ab5 .5 g5 .5 f5 1 d5 1  b4 4"
    for k,t in enumerate((16,48,80,112)):
        h,m=((A,m1),(B,m2),(A,m1),(B,m2))[k]; ost(S,t,h,g,'vcs',.75,36,1.1); ost(S,t,h,[3,None,2,3,None,2,1,2],'vlns',.55,55,.8); bass(S,t,h,'cb',.6,[(0,0,1.4),(1.5,0,1),(2.5,0,1.5)]); bass(S,t,h,'tb',.6,[(0,0,1.4),(2.5,1,1.4)],.6,36); drum(S,t,8,dr,.95); tmp(S,t,h,[(0,1),(1.5,.6),(3,.7)],.75); S.d('clash',t,.85); S.d('clash',t+16,.6)
        for i in (['hn','vla'],['vln','tpv'],['tp','vln'],['vln','fl','hn'])[k]: mel(S,i,t,m,.85,oct=-1 if i in('hn','vla') else 0,g=1.1 if i=='hn' else .95)
        if k%2: pad(S,t,h,('vlnt','vla','vct'),.5,55,74,.7)
    t=144; h=chords("Cm | Db | Cm | Db | Fm | G | Ab | G7",4); ost(S,t,h,[0,1,2,3]*2,'vcs',.7,36); pad(S,t,h,('vlnt','vlnt','vct'),.5); drum(S,t,8,{'taiko':[(0,.9),(1.5,.6),(3,.7)],'snare':[(i*.5,.25) for i in range(8)]}); mel(S,'hn',t,"c4 4 db4 4 eb4 4 f4 4 ab4 4 g4 4 c5 4 b4 4",.8); mel(S,'tb',t,"c3 4 db3 4 c3 4 db3 4 f3 4 g3 4 ab3 4 g3 4",.7); swell(S,t+28,4,1); return S.render(-15.5)
def finale():
    S=Song('finale',152,56); tr=-2 # Leitmotiv in Moll gewendet, am Ende in Dur
    Am=chords("Dm | Dm | Bb | C | Dm | F | Gm | A7",4); L=chords(LIED['ac'],4); LB=chords(LIED['bc'],4); mo="a4 1 d5 1 e5 .5 f5 1.5  e5 2 c#5 1 a4 1  bb4 1 d5 1 f5 .5 a5 1.5  g5 2.5 f5 .5 e5 1  f5 1.5 e5 .5 d5 1 a4 1  a5 1.5 g5 .5 f5 1 c5 1  bb5 1 a5 1 g5 1 d5 1  e5 2 c#5 2"
    g=[0,3,2,3,1,3,2,3]; dr={'taiko':[(0,.95),(1.5,.7),(2.5,.7)],'bd':[(0,.9),(2,.8)],'snare':[(1,.75),(3,.85),(3.5,.4),(3.75,.4)],'shk':[(i*.5,.4) for i in range(8)]}
    pad(S,0,Am[:4],('vlnt','vlnt','vct'),.4); mel(S,'piano',0,"a4 1 d5 1 e5 .5 f5 1.5 e5 2 c#5 1 a4 1 bb4 1 d5 1 f5 .5 a5 1.5 g5 2 e5 2",.55); swell(S,8,8,1)
    for k,t in enumerate((16,48,80)):
        ost(S,t,Am,g,'vcs',.75,38,1.1); ost(S,t,Am,[3,2,1,2]*2,'vlas',.5,53,.75); bass(S,t,Am,'cb',.6,[(0,0,1.4),(1.5,0,1),(2.5,1,1.5)]); drum(S,t,8,dr); tmp(S,t,Am,[(0,1),(2.5,.7)],.75); S.d('clash',t,.9); bass(S,t,Am,'tu',.55,g=.6)
        for i in (['hn','vla'],['vln','tpv'],['vln','tp','hn'])[k]: mel(S,i,t,mo,.88,oct=-1 if i in('hn','vla') else 0)
        if k: pad(S,t,Am,('vla','tb','vc'),.5,50,67,.7)
    t=112; h=chords("Bb | C | Dm | Dm | Bb | C | A | A7",4); pad(S,t,h,v=.4); arp(S,t,h,'piano',.5,.5,45,2.4,'ud'); arp(S,t,h,'harp',.45,.5,50,2.2,'ud'); mel(S,'solo',t,"d5 3 f5 1 e5 3 g5 1 f5 1.5 e5 .5 d5 2 a4 4 bb4 2 d5 1 f5 1 g5 2 e5 2 a5 4 g5 2 e5 2",.65); drum(S,t+16,4,{'taiko':[(0,.6),(2,.5)]}); swell(S,t+24,8,1)
    t=144; ost(S,t,L,[0,2,3,2]*2,'vcs',.7,38); pad(S,t,L,('vla','hn','vc'),.55,52,69); bass(S,t,L,'cb',.65); bass(S,t,L,'tu',.55,g=.7); drum(S,t,8,dr,.95); tmp(S,t,L,[(0,1),(3,.6)],.7); S.d('clash',t,1); mel(S,['vln','fl','tpv'],t,LIED['a'],.92,g=.9); mel(S,'hn',t,LIED['a'],.85,oct=-1); arp(S,t,L,'harp',.5,.25,45,2.6,'ud')
    t=176; ost(S,t,LB,[0,2,3,2]*2,'vcs',.7,38); pad(S,t,LB,('vla','tb','vc'),.55,52,69); bass(S,t,LB,'cb',.65); bass(S,t,LB,'tu',.55,g=.7); drum(S,t,8,dr,.95); tmp(S,t,LB,[(0,1),(3,.6)],.7); S.d('clash',t,1); mel(S,['vln','tpv'],t,LIED['b'],.92); mel(S,'hn',t,LIED['b'],.88,oct=-1); 
    t=208; ost(S,t,Am[:4],g,'vcs',.7,38); stab(S,t,Am[:4],[(0,1),(1.5,.8),(3,.9)],v=.8); drum(S,t,4,dr); swell(S,t+12,4,1); return S.render(-15.5)
def abschied():
    S=Song('abschied',62,24); A=chords(LIED['ac'],4); B=chords(LIED['bc'],4)
    arp(S,0,A,'piano',.34,.5,45,2.1,'ud',1.); mel(S,'piano',0,LIED['a'],.55,g=1.2); pad(S,16,A[4:],v=.2)
    arp(S,32,B,'piano',.34,.5,45,2.1,'ud'); mel(S,'solo',32,LIED['b'],.62,g=1.1); pad(S,32,B,v=.3); bass(S,32,B,'cb',.32)
    C=chords("Bm | F#m | G | D/F# | Em | Bm/D | G | Asus A",4); arp(S,64,C,'piano',.32,.5,45,2.1,'ud'); pad(S,64,C,v=.32); bass(S,64,C,'cb',.34); mel(S,'vc',64,"d4 3 c#4 1 a3 4 b3 3 d4 1 f#4 4 g4 3 f#4 1 d4 2 b3 2 b3 2 d4 2 e4 4",.6); mel(S,'fl',80,"b4 2 e5 2 d5 4 g5 2 f#5 2 e5 4",.4,g=.8); return S.render(-20)
def isra():
    S=Song('isra',66,24); A=chords("F#m9 | DM7 | A/C# | E | F#m9 | DM7 | Bm7 | C#m7",4)
    for r in range(3):
        t=r*32; arp(S,t,A,'harp',.36,.25 if r==1 else .5,54,2.4,'ud',.75); pad(S,t,A,v=.26,lo=57,hi=76); bass(S,t,A,'cb',.28)
        mel(S,['ob','fl','solo'][r],t,["c#5 3 e5 1 f#5 4 e5 2 c#5 2 b4 4 a4 3 c#5 1 a5 4 f#5 2 d5 2 e5 4","g#5 3 a5 1 f#5 4 e5 1.5 f#5 .5 c#5 2 g#4 4 a4 2 c#5 1 e5 1 f#5 3 a5 1 b5 2 a5 2 g#5 4","c#6 3 b5 1 a5 4 e5 1.5 f#5 .5 a5 2 g#5 4 f#5 3 e5 1 c#5 4 d5 2 f#5 2 e5 4"][r],.5)
        for b in range(0,32,8): mel(S,'glock',t+b,"c#6 .5 e6 .5 g#6 1 r 2 a6 1",.26)
    return S.render(-20.5)
def lindmark():
    S=Song('lindmark',138,48,3); A=chords("C | G/B | Am | F | C/E | Dm | G7 | C",3); B=chords("Am | Em | F | C/E | Dm | Am/C | Dm | G",3); a="g4 1 c5 1 e5 1  d5 2 b4 1  c5 1 e5 1 a5 1  g5 2 f5 1  e5 1 g5 1 c6 1  a5 2 f5 1  d5 1 f5 1 b4 1  c5 3"; b="a5 1.5 g5 .5 e5 1  g5 1.5 e5 .5 b4 1  a4 1 c5 1 f5 1  e5 3  f5 1 e5 1 d5 1  e5 1 c5 1 a4 1  d5 1 e5 1 f5 1  g5 3"
    for k in range(6):
        t=k*24; h,m=(A,a) if k%2==0 else (B,b); L=['cl','vln','fl','ob','vln','vln'][k]; mel(S,L,t,m,.62); 
        if k>=4: mel(S,'fl',t,m,.5,g=.7); mel(S,'hn',t,"e4 3 d4 3 c4 3 c4 3 e4 3 f4 3 f4 3 e4 3" if k==4 else "c4 3 b3 3 a3 3 g3 3 a3 3 c4 3 a3 3 b3 3",.42,g=.7)
        bass(S,t,h,'cbp',.6,[(0,0,1)]); stab(S,t,h,[(1,.8),(2,.7)],('vlnp','vlap','vcp'),.45); 
        if k%2: arp(S,t,h,'harp',.38,.5,50,2,'ud'); pad(S,t,h,v=.28)
        drum(S,t,8,{'tri':[(0,.35)],'shk':[(1,.3),(2,.3)],'tomh':[(0,.2)]},.7)
        if k in(2,4): mel(S,'glock',t,a,.3,g=.7,oct=1)
    return S.render(-18.5)
def fest():
    S=Song('fest',132,40); A=chords("G | C G | D | G | Em | C G | Am D | G",4); B=chords("C | G/B | Am | Em | C | G/B | Am | D",4); a="g5 .5 a5 .5 b5 .5 g5 .5 d5 1 g5 1  e5 .5 g5 .5 c6 .5 b5 .5 b5 .5 a5 .5 g5 1  a5 .5 b5 .5 a5 .5 f#5 .5 d5 1 f#5 1  g5 .5 a5 .5 b5 .5 a5 .5 g5 2  b5 .5 c6 .5 b5 .5 g5 .5 e5 1 g5 1  e5 .5 g5 .5 c6 .5 b5 .5 b5 .5 a5 .5 g5 1  c6 .5 b5 .5 a5 .5 g5 .5 f#5 .5 e5 .5 f#5 1  g5 1 g5 1 g5 2"; b="e5 1 g5 1 c6 1.5 b5 .5  b5 1 g5 1 d5 2  c5 1 e5 1 a5 1.5 g5 .5  g5 1 e5 1 b4 2  e5 1 g5 1 c6 1.5 d6 .5  d6 1 b5 1 g5 2  a5 .5 b5 .5 c6 .5 a5 .5 e5 1 g5 1  f#5 1 a5 1 d5 2"
    for k in range(5):
        t=k*32; h,m=(A,a) if k%2==0 else (B,b); mel(S,['solo','fl','solo','cl','solo'][k],t,m,.75,leg=.92); 
        if k>1: mel(S,['','','fls','','fls'][k] or 'fl',t,m,.5,leg=.9,g=.7)
        bass(S,t,h,'cbp',.7,[(0,0,1),(2,1,1)]); stab(S,t,h,[(1,.9),(3,.9),(3.5,.5)],('vlnp','vlap','vcp'),.55); drum(S,t,8,{'conga':[(0,.5),(1,.35),(1.5,.4),(2.5,.45),(3,.35)],'bongo':[(.5,.4),(1,.5),(2,.4),(3,.5),(3.5,.4)],'shk':[(i*.5,.45) for i in range(8)],'tomh':[(0,.4),(2,.35)]},.85); arp(S,t,h,'harp',.42,.5,50,2,'brk')
        if k==4: mel(S,'vln',t,m,.6,g=.8)
    return S.render(-18)
def frost():
    S=Song('frost',84,24); A=chords("Bm | G | D | A | Bm | Em7 | F#m | GM7",4)
    for r in range(3):
        t=r*32; arp(S,t,A,'glock',.26,.5,79,1.6,'ud',.55,.05); arp(S,t,A,'harp',.36,.5,54,2,'brk'); pad(S,t,A,('vlnt','vln','vla'),.26,60,81,.7); bass(S,t,A,'cb',.34); drum(S,t,8,{'tri':[(0,.4),(2.5,.25)]},.7)
        mel(S,['fl','cl','solo'][r],t,["f#5 3 e5 .5 d5 .5 b4 4 a4 1 d5 1 f#5 2 e5 4 d5 3 e5 .5 f#5 .5 g5 3 b4 1 c#5 2 a4 2 b4 4","b4 1 d5 1 f#5 2 g5 3 f#5 1 a5 2 f#5 1 d5 1 e5 4 b5 2 a5 1 f#5 1 e5 3 g5 1 f#5 2 c#5 2 d5 4","b5 3 a5 .5 f#5 .5 g5 4 f#5 1.5 e5 .5 d5 1 a5 1 c#5 4 d5 1 f#5 1 b5 2 b5 1.5 a5 .5 g5 2 a5 2 f#5 2 b4 4"][r],.52)
        if r==2: mel(S,'hn',t,"d4 4 d4 4 f#4 4 e4 4 d4 4 e4 4 c#4 4 b3 4",.4,g=.7)
    return S.render(-19)
def glut():
    S=Song('glut',116,36); A=chords("Em | F | Em | Dm | Em | F | G | F",4); B=chords("Am | Bb | Am | E | Am | Bb | B | B",4); dr={'taiko':[(0,.8),(.75,.4),(1.5,.6),(2.5,.5),(3,.7),(3.5,.4)],'tom':[(1,.5),(2,.4),(2.25,.4)],'conga':[(.5,.4),(1.75,.4),(3.25,.4)],'shk':[(i*.5,.4) for i in range(8)]}
    drum(S,0,4,dr,.8); ost(S,0,A[:4],[0,None,0,1,None,0,None,2],'vcs',.55,40)
    for k,t in enumerate((16,48,80,112)):
        h=(A,B,A,B)[k]; drum(S,t,8,dr,.85); ost(S,t,h,[0,None,0,1,None,0,None,2],'vcs',.6,40); bass(S,t,h,'cbp',.65,[(0,0,1),(1.5,0,1),(3,1,1)]); 
        mel(S,[['bn'],['ob'],['hn'],['vln','ob']][k],t,["e3 1.5 f3 .5 g#3 1 b3 1 a3 2 f3 2 g3 1 f3 .5 e3 .5 b2 2 d3 4 e3 1.5 f3 .5 g#3 1 b3 1 c4 2 a3 2 b3 1 g3 1 d3 2 f3 4","e5 1.5 d5 .5 c5 1 a4 1 bb4 2 d5 2 c5 1 b4 .5 a4 .5 e4 2 g#4 4 a4 1 c5 1 e5 2 f5 1.5 e5 .5 d5 2 d#5 2 f#5 2 b4 4","e4 1.5 f4 .5 g4 1 b4 1 a4 2 f4 2 g4 1 f4 .5 e4 .5 b3 2 d4 4 e4 1.5 f4 .5 g4 1 b4 1 c5 2 a4 2 b4 1 g4 1 d4 2 f4 4","a5 1.5 g5 .5 e5 1 c5 1 d5 2 f5 2 e5 1 d5 .5 c5 .5 a4 2 b4 4 c5 1 e5 1 a5 2 bb5 1.5 a5 .5 f5 2 f#5 2 a5 2 d#5 4"][k],.68)
        if k: pad(S,t,h,('vla','hn','vc'),.34,50,67,.7)
        S.d('gong',t,.3)
    return S.render(-18)
def stille():
    S=Song('stille',58,20); A=chords("Dm9 | BbM7 | Gm6 | A | Dm9 | Eb | BbM7 | Asus A",4) if 0 else chords("Dm | BbM7 | Gm6 | A | Dm | Eb | BbM7 | Asus A",4)
    for r in range(2):
        t=r*32; pad(S,t,A,('vlnt','vla','vct'),.2,53,72,.7); bass(S,t,A,'cb',.3); mel(S,'piano',t,"a4 1 d5 1 e5 .5 f5 1.5 r 4 bb4 1 d5 1 f5 .5 a5 1.5 r 4 a5 1 f5 1 d5 2 r 4 bb5 1 a5 1 f5 2 r 4",.42,g=1.2); [S.d('gong',t+b,.18) for b in(0,16)]
        if r: mel(S,'vc',t,"d3 4 d3 4 bb2 4 a2 4 f3 4 eb3 4 d3 4 c#3 4",.4)
        for b in range(0,32,8): mel(S,'glock',t+b+3,"a6 .5 r 1.5 e6 1",.18)
    mel(S,'fl',64,LIED['a'].split('  ')[0]+' '+LIED['a'].split('  ')[1]+" r 8",.35); pad(S,64,chords("D | A/C# | Bm | Asus",4),v=.18); arp(S,64,chords("D | A/C# | Bm | Asus",4),'harp',.26,1,57,2); return S.render(-21.5)
def flug():
    S=Song('flug',132,40); A=chords("F | C/E | Bb | F | Dm | Bb | Gm | C",4); B=chords("Db | Eb | F | F | Db | Eb | C | C7",4); a="c5 1 f5 1 a5 2  g5 1.5 f5 .5 c5 2  d5 1 f5 1 bb5 2  a5 3 g5 1  f5 1 a5 1 d6 2  c6 1.5 bb5 .5 f5 2  g5 1 a5 1 bb5 1 d6 1  c6 4"; b="ab5 3 f5 1  bb5 3 g5 1  c6 2 a5 1 f5 1  c5 4  ab5 2 db6 2  c6 1.5 bb5 .5 g5 2  c6 2 g5 2  e5 4"
    arp(S,0,A[:4],'harp',.45,.25,48,2.6,'ud'); pad(S,0,A[:4],v=.38); swell(S,12,4,.8)
    for k,t in enumerate((16,48,80,112)):
        h,m=(A,a) if k%2==0 else (B,b); arp(S,t,h,'harp',.4,.25,48,2.4,'ud',.6); ost(S,t,h,[0,2,3,2]*2,'vcs',.5,41); pad(S,t,h,('vla','hn','vc'),.4,52,70,.8); bass(S,t,h,'cb',.55); drum(S,t,8,{'snare':[(0,.3),(1.5,.25),(2,.3),(3,.3),(3.5,.3)],'bd':[(0,.6),(2,.5)]},.7); tmp(S,t,h,[(0,.8)],.6); S.d('clash',t,.6)
        for i in (['vln','hn'],['tpv','vln'],['vln','fl','hn'],['vln','tpv','hn'])[k]: mel(S,i,t,m,.78,oct=-1 if i=='hn' else 0)
    t=144; arp(S,t,chords("F | Bbadd9 | F | C",4),'harp',.42,.25,48,2.6,'ud'); mel(S,'cl',t,"a4 3 c5 1 d5 4 c5 3 a4 1 g4 4",.5); pad(S,t,chords("F | Bbadd9 | F | C",4),v=.34); return S.render(-17.5)
def gefahr():
    S=Song('gefahr',96,16); A=chords("Cm | Db | Cm | Bdim | Ab | Fm | G | G7",4)
    for r in range(2): t=r*32; pad(S,t,A,('vlnt','vlnt','vct'),.42,55,74); ost(S,t,A,[0,None,None,0,None,None,0,None],'vcs',.6,36); bass(S,t,A,'cb',.5); bass(S,t,A,'tb',.45,g=.6,lo=36); drum(S,t,8,{'taiko':[(0,.6),(1.5,.35),(3,.5)]}); mel(S,'hn' if r else 'bn',t,"c4 3 eb4 1 db4 4 c4 2 g4 2 f4 4 eb4 3 c4 1 ab4 4 g4 3 f4 1 b3 4",.6); S.d('gong',t,.4)
    return S.render(-18.5)
def tiefe():
    S=Song('tiefe',108,32); A=chords("F#m | E | D | C#m | F#m | A | Bm | C#",4); p=[0,2,3,2,4,2,3,2]
    for r in range(4):
        t=r*32; ost(S,t,A,p,'mar',.5,54,.9); bass(S,t,A,'cbp',.6,[(0,0,1),(1.5,0,.5),(2.5,1,1)]); drum(S,t,8,{'conga':[(0,.45),(1.5,.4),(2.5,.45),(3.5,.35)],'shk':[(i*.5,.35) for i in range(8)],'taiko':[(0,.4)]},.75)
        if r: ost(S,t,A,[None,3,None,2]*2,'vlnp',.4,66)
        if r>1: pad(S,t,A,v=.3)
        if r: mel(S,['','cl','ob','vln'][r],t,["","c#5 2 a4 1 f#4 1 g#4 3 b4 1 a4 2 f#4 2 e4 4 c#5 2 a4 1 f#4 1 e5 3 c#5 1 d5 2 b4 2 g#4 4","f#5 1.5 e5 .5 c#5 2 e5 1.5 d5 .5 b4 2 a4 1 b4 1 d5 2 c#5 4 f#5 1.5 g#5 .5 a5 2 e5 1.5 c#5 .5 a4 2 b4 1 d5 1 f#5 2 e#5 4".replace('e#5','f5'),"c#6 1.5 b5 .5 a5 2 b5 1.5 g#5 .5 e5 2 a5 1 g#5 1 f#5 2 g#5 4 a5 1.5 b5 .5 c#6 2 c#6 1.5 b5 .5 a5 2 d6 1 c#6 1 b5 2 g#5 2 f5 2"][r],.56)
    return S.render(-18.5)
def abspann():
    S=Song('abspann',80,56); A=chords(LIED['ac'],4);B=chords(LIED['bc'],4); hf=chords("G | D/F# | Em | C | G/B | Am | D7 | G",4)
    arp(S,0,A,'piano',.4,.5,45,2.2,'ud'); mel(S,'fl',0,LIED['a'],.55); pad(S,16,A[4:],v=.26)
    arp(S,32,B,'harp',.42,.5,45,2.3,'ud'); mel(S,'solo',32,LIED['b'],.66); pad(S,32,B,v=.36); bass(S,32,B,'cb',.4)
    m="d5 2 e5 .5 g5 1.5 f#5 2 e5 .5 d5 1.5 b4 1 e5 1.5 g5 1.5 e5 4 d5 2 c5 .5 b4 1.5 c5 1 e5 1.5 a5 1.5 g5 1 f#5 1 a4 2 g4 4"; arp(S,64,hf,'harp',.4,.5,48,2,'brk'); mel(S,'ob',64,m,.6); mel(S,'cl',64,"b4 4 a4 4 g4 4 g4 4 d4 4 e4 4 f#4 4 d4 4",.4,g=.8); pad(S,64,hf,v=.32); bass(S,64,hf,'cbp',.5,[(0,0,1),(2,1,1)])
    C=chords("Bm | F#m | G | A | Bm | D/F# | G | Asus A",4); mel(S,'vc',96,"d4 2 c#4 1 b3 1 a3 2 c#4 2 b3 2 d4 1 g4 1 e4 4 f#4 2 e4 1 d4 1 a4 2 f#4 2 g4 2 b4 1 g4 1 e4 2 c#4 2",.62); pad(S,96,C,v=.38); bass(S,96,C,'cb',.42); arp(S,96,C,'harp',.42,.5,47,2.2,'ud'); swell(S,124,4,1)
    for t,h,m in((128,A,LIED['a']),(160,B,LIED['b'])): mel(S,['vln','fl'],t,m,.88); mel(S,'hn',t,m,.8,oct=-1); mel(S,'tpv',t+16,' '.join(m.split('  ')[4:]) ,.6,g=.8); pad(S,t,h,('vla','tb','vc'),.5,50,67); bass(S,t,h,'cb',.62); bass(S,t,h,'tu',.5,g=.7); arp(S,t,h,'harp',.46,.25,45,2.6,'ud',.7); tmp(S,t,h,[(0,.9),(3,.5)],.7); S.d('clash',t,.9); drum(S,t,7,{'susp':[(0,.25)]})
    e=chords("D | Gadd9 | D/F# | Gadd9 | D | D | D | D",4); arp(S,192,e[:5],'harp',.36,.5,45,2.4,'ud'); mel(S,'piano',192,"a4 1 d5 1 e5 .5 f#5 1.5 e5 2 d5 2 a4 1 d5 1 e5 .5 f#5 1.5 e5 4 d5 8",.45,g=1.2); pad(S,192,e[:6],v=.26); return S.render(-18)
# ---------- kurze Stücke (ohne Schleife)
def sieg():
    S=Song('sieg',132,8,loop=False,tail=2.5); h=chords("C | F G | C",4); mel(S,['tp','vln'],0,"g5 .34 g5 .33 g5 .33 c6 1 bb5 1 a5 1 f5 .5 a5 .5 b5 1 g5 1 b5 1 c6 4",.85); mel(S,'hn',0,"e4 1 e4 1 d4 1 c4 1 c4 1 d4 2 d4 1 e4 4",.7); bass(S,0,chords("C | F G | C",4),'cb',.6); pad(S,0,h,('vla','tb','vc'),.5,50,67); drum(S,0,2,{'snare':[(0,.5),(.33,.4),(.66,.4),(1,.6),(2,.4),(3,.5)]}); tmp(S,0,h,[(0,.9)],.7); S.d('clash',8,.8); S.d('susp',1,.4); arp(S,8,[(0,4,'C')],'harp',.5,.25,48,3,'up'); mel(S,'fl',12,"g5 1 e5 1 c5 2 g5 1 a5 1 b5 1 g5 1 c6 4",.45); arp(S,12,chords("Am F | G | C",4),'harp',.4,.5,48,2,'ud'); pad(S,12,chords("Am F | G | C",4),v=.3); return S.render(-17)
def rast():
    S=Song('rast',72,3,loop=False,tail=2.5); h=chords("D | G A | D",4); arp(S,0,h,'harp',.45,.5,45,2.3,'ud'); mel(S,'fl',0,"a4 1 d5 1 e5 .5 f#5 1.5 g5 1 f#5 1 e5 2 d5 4",.45); pad(S,0,h,v=.28); return S.render(-19)
def ende():
    S=Song('ende',60,6,loop=False,tail=3); h=chords("Dm | Bb | Gm | A | Dm | Dm",4); mel(S,'vc',0,"a3 1 d4 1 e4 .5 f4 1.5 d4 3 c4 1 bb3 2 g3 2 a3 4 d3 8",.55); pad(S,0,h,v=.3); mel(S,'piano',16,"a4 1 f4 1 d4 6",.4); bass(S,0,h,'cb',.35); return S.render(-19.5)
def fund():
    S=Song('fund',120,2,loop=False,tail=2); mel(S,['fl','glock'],0,"d5 .25 f#5 .25 a5 .25 d6 1.25 c6 .5 d6 1.5",.6); arp(S,0,chords("D | G D",4),'harp',.5,.25,50,2.5,'up'); pad(S,0,chords("D | G D",4),v=.36); return S.render(-17.5)
def beitritt():
    S=Song('beitritt',112,4,loop=False,tail=2); h=chords("F | Bb C | Dm Bb | C F",4); mel(S,['hn'],0,"c4 .5 f4 .5 a4 2 c5 1 d5 1 c5 .5 bb4 .5 g4 2 a4 1 f4 1 d5 1 bb4 1 c5 1 e5 1 f5 2",.75); mel(S,'vln',0,"c5 .5 f5 .5 a5 2 c6 1 d6 1 c6 .5 bb5 .5 g5 2 a5 1 f5 1 d6 1 bb5 1 c6 2 f5 2",.65); pad(S,0,h,v=.42); bass(S,0,h,'cb',.5); arp(S,0,h,'harp',.42,.25,48,2.4,'ud'); tmp(S,0,h,[(0,.7)],.6); S.d('susp',1,.3); return S.render(-17.5)
def kapsel():
    S=Song('kapsel',126,3,loop=False,tail=2); h=chords("A | D E | A",4); mel(S,['fl','glock'],0,"e5 .5 a5 .5 c#6 .5 e6 1.5 d6 .5 c#6 .5 b5 1 g#5 1 b5 1 a5 2",.6); arp(S,0,h,'harp',.46,.25,52,2.4,'ud'); stab(S,0,h,[(0,1),(1,.6),(2,.8),(3,.6)],('vlnp','vlap','vcp'),.55); return S.render(-18)
ALL=[titel,hafenau,welt,hoehle,ruine,kampf,boss,finale,abschied,isra,lindmark,fest,frost,glut,stille,flug,gefahr,tiefe,abspann,sieg,rast,ende,fund,beitritt,kapsel]
if __name__=='__main__':
    p=os.path.join(OUT,'laenge.json'); L=json.load(open(p)) if os.path.exists(p) else {}; loops={f.__name__ for f in ALL[:19]}
    for f in ALL:
        if len(sys.argv)>1 and f.__name__ not in sys.argv[1:]: continue
        l=f(); L[f.__name__]=round(l,6) if f.__name__ in loops else 0; json.dump(L,open(p,'w'))
