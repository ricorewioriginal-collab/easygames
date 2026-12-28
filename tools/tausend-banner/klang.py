#!/usr/bin/env python3
"""Tausend Banner – Musik und Kampfklänge (eigene Kompositionen, komplett berechnet).
   python3 tools/tausend-banner/klang.py   → tausend-banner/assets/music/*.mp3 und assets/sfx/*.mp3
   Gezupfte Saiten: Karplus-Strong. Metall/Gong/Trommeln: Eigenschwingungen. Bläser/Erhu: Obertöne mit Vibrato."""
import numpy as np, subprocess, os, sys
from scipy.signal import lfilter, butter, sosfilt, fftconvolve
SR=44100; OUT=os.path.join(os.path.dirname(__file__),'..','..','tausend-banner','assets'); rng=np.random.default_rng(8)
def filt(x,f,t='low',o=2): return sosfilt(butter(o,np.array(f)/(SR/2),t,output='sos'),x)
def midi(n): return 440*2**((n-69)/12)
def env(n,a,d,p=2.0): t=np.arange(n)/SR; return np.minimum(1,t/max(a,1e-4))*np.exp(-t/d*p)
def pluck(f,dur,bright=.5,damp=.996,pick=.13):
    n=int(dur*SR); N=SR/f; Ni=int(N-.5); fr=N-.5-Ni; b=rng.uniform(-1,1,Ni+2); b=filt(b,min(16000,1500+9000*bright)); k=max(1,int(Ni*pick)); b[k:]-=.8*b[:-k]; x=np.zeros(n); x[:len(b)]=b[:n]
    g=damp; a=np.zeros(Ni+3); a[0]=1; a[Ni]=-g*.5*(1-fr); a[Ni+1]=-g*.5; a[Ni+2]=-g*.5*fr; y=lfilter([1],a,x); return y/np.max(np.abs(y)+1e-9)*np.minimum(1,(n-np.arange(n))/(SR*.02))
def zheng(f,d,v=1):
    y=pluck(f,d,.75,.9985)+.35*pluck(f*2.001,d,.8,.997); t=np.arange(len(y))/SR; return v*y*.7
def guitar(f,d,mute=False):
    y=pluck(f,d,.6,.99 if mute else .9994,.2)+.8*pluck(f*1.498,d,.6,.99 if mute else .9994,.2)+.5*pluck(f*2,d,.6,.99 if mute else .999,.2); y=np.tanh(filt(y,120,'high')*7); y=filt(filt(y,4200),90,'high'); n=len(y); return y*np.minimum(1,(n-np.arange(n))/(SR*.03))*.5
def bass(f,d):
    y=pluck(f,d,.35,.998); t=np.arange(len(y))/SR; return np.tanh(1.6*(y+.7*np.sin(2*np.pi*f*t)*np.exp(-t*2)))*.6
def erhu(f,d,v=1,g=None):
    n=int(d*SR); t=np.arange(n)/SR; vib=1+.009*np.sin(2*np.pi*5.6*t+.4)*np.clip((t-.12)*4,0,1); fr=np.full(n,f)*vib
    if g: fr=fr*(1+(g/f-1)*np.exp(-t*22))
    ph=2*np.pi*np.cumsum(fr)/SR; y=sum(np.sin(k*ph)*(1/k**1.15)*(1.6 if k in(3,4,5) else 1) for k in range(1,16) if k*f<14000); y+=.06*filt(rng.normal(size=n),[1500,5000],'band'); y=filt(y,5200); a=np.minimum(1,t/.05)*np.minimum(1,(d-t)/.07); return v*y*a*.28
def dizi(f,d,v=1,g=None):
    n=int(d*SR); t=np.arange(n)/SR; ph=2*np.pi*np.cumsum(f*(1+.006*np.sin(2*np.pi*5*t)*np.clip((t-.2)*3,0,1)))/SR; y=np.sin(ph)+.45*np.sin(2*ph)+.22*np.sin(3*ph)+.12*np.sin(4*ph)+.2*filt(rng.normal(size=n),[f*.9,min(f*3,15000)],'band'); return v*y*np.minimum(1,t/.04)*np.minimum(1,(d-t)/.08)*.32
def horn(f,d,v=1):
    n=int(d*SR); t=np.arange(n)/SR; ph=2*np.pi*f*t*(1-.0)+.5*np.sin(2*np.pi*5*t)*np.clip(t-.4,0,1)*.4; b=np.minimum(1,t/.12); y=sum(np.sin(k*ph)*b**(k*.35)/k**.75 for k in range(1,14)); return v*np.tanh(y*.6)*np.minimum(1,t/.06)*np.minimum(1,(d-t)/.15)*.4
def pad(fs,d):
    n=int(d*SR); t=np.arange(n)/SR; y=np.zeros(n)
    for f in fs:
        for det in(.997,1,1.004): ph=2*np.pi*f*det*t+rng.uniform(0,6); y+=np.sin(ph)+.4*np.sin(2*ph)+.25*np.sin(3*ph)
    return filt(y,1800)*np.minimum(1,t/.6)*np.minimum(1,(d-t)/.6)*.05
def taiko(f=62,d=.9,v=1,snap=.5):
    n=int(d*SR); t=np.arange(n)/SR; ph=2*np.pi*(f*t+f*.9*.05*(1-np.exp(-t/.05))); y=np.sin(ph)*np.exp(-t*5)+.5*np.sin(ph*1.59)*np.exp(-t*9)+.3*np.sin(ph*2.14)*np.exp(-t*13); y+=snap*filt(rng.normal(size=n),[200,3200],'band')*np.exp(-t*45)*1.6; return np.tanh(y*1.5)*v*.8
def rim(v=1): n=int(.12*SR); t=np.arange(n)/SR; return v*(np.sin(2*np.pi*820*t)+.6*np.sin(2*np.pi*1370*t)+rng.normal(size=n)*.4)*np.exp(-t*60)*.4
def modal(fs,ds,amps,d,noise=0,nd=60):
    n=int(d*SR); t=np.arange(n)/SR; y=sum(a*np.sin(2*np.pi*f*t+rng.uniform(0,6))*np.exp(-t/q) for f,q,a in zip(fs,ds,amps)); 
    if noise: y+=noise*filt(rng.normal(size=n),2500,'high')*np.exp(-t*nd)
    return y
def cym(d=1.6,v=1): n=int(d*SR); t=np.arange(n)/SR; return v*filt(rng.normal(size=n),[5200,15000],'band')*np.exp(-t*3.2)*.35
def hat(v=1): n=int(.06*SR); t=np.arange(n)/SR; return v*filt(rng.normal(size=n),8000,'high')*np.exp(-t*70)*.3
def snare(v=1): n=int(.25*SR); t=np.arange(n)/SR; return v*(np.sin(2*np.pi*190*t)*np.exp(-t*24)+filt(rng.normal(size=n),[900,9000],'band')*np.exp(-t*20)*.9)*.55
def gong(f=98,d=5): r=[1,1.48,1.93,2.41,2.77,3.31,3.94,4.6,5.4,6.3,7.7]; t=np.arange(int(d*SR))/SR; y=modal([f*x*(1+rng.uniform(-.01,.01)) for x in r],[2.4/(1+i*.22) for i in range(11)],[1/(1+i*.35) for i in range(11)],d,.5,14); return np.tanh(y*.5)*(1-.5*np.exp(-t*9))
ir=None
def room(y,w=.22,d=1.5):
    global ir
    n=int(d*SR); t=np.arange(n)/SR; out=[]
    for c in(0,1): h=filt(rng.normal(size=n),[250,6500],'band')*np.exp(-t*4.4/d); h/=np.sqrt(np.sum(h**2)); out.append(y[c]+w*fftconvolve(y[c],h)[:len(y[c])])
    return np.array(out)
class Song:
    def __init__(s,bpm,bars,beats=4): s.b=60/bpm; s.L=int(round(bars*beats*s.b*SR)); s.y=np.zeros((2,s.L)); s.w=np.zeros((2,s.L)); s.beats=beats
    def add(s,t,x,v=1,pan=0,wet=1):
        i=int(t*s.b*SR)%s.L; g=[v*np.sqrt(.5*(1-pan))*1.41,v*np.sqrt(.5*(1+pan))*1.41]; idx=(i+np.arange(len(x)))%s.L
        for c in(0,1): np.add.at(s.y[c],idx,x*g[c]) if len(x)>s.L else s.__p(s.y[c],i,x*g[c]); s.__p(s.w[c],i,(x*g[c]*wet)[:s.L])
    def __p(s,a,i,x):
        x=x[:s.L]; k=min(len(x),s.L-i); a[i:i+k]+=x[:k]
        if k<len(x): a[:len(x)-k]+=x[k:]
    def done(s,name,w=.25,gain=1):
        n=int(1.8*SR); t=np.arange(n)/SR; out=[]
        for c in(0,1):
            h=filt(rng.normal(size=n),[250,6500],'band')*np.exp(-t*3); h/=np.sqrt(np.sum(h**2)); r=np.fft.irfft(np.fft.rfft(s.w[c])*np.fft.rfft(h,s.L) if s.L>=n else np.fft.rfft(s.w[c]),s.L); out.append(s.y[c]+w*r)
        y=np.array([o-.5*np.roll(filt(np.concatenate([o[-SR:],o]),130),0)[SR:] for o in out]); y/=np.sqrt(np.mean(y**2))*7.2; y=np.tanh(y*1.15*gain); y/=max(1,np.max(np.abs(y))/.97); y=np.concatenate([y,y[:,:SR]],1); save('music/'+name,y,112); print(name,'Schleife',s.L/SR)
def save(name,y,kbps=96):
    if y.ndim==1: y=np.array([y])
    p=os.path.join(OUT,name+'.mp3'); d=(np.clip(y,-1,1).T*32767).astype('<i2').tobytes(); subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac',str(y.shape[0]),'-i','-','-b:a',f'{kbps}k',p],input=d,check=True)
P=[0,3,5,7,10]   # Moll-Pentatonik
def deg(root,k): return root+P[k%5]+12*(k//5)
def drums(s,b,fill=False,heavy=True):
    for q,v in((0,1),(1.5,.6),(2,.85),(3,.7),(3.5,.75)): s.add(b*4+q,taiko(60 if q in(0,2) else 78,.8,v),.95,-.12 if q%1 else .08)
    if heavy:
        for q in(1,3): s.add(b*4+q,snare(.8),.6,.05)
        for i in range(8): s.add(b*4+i/2,hat(1 if i%2 else .6),.5,.35)
    if b%4==0: s.add(b*4,cym(),.55,-.3)
    if fill:
        for i in range(8): s.add(b*4+2+i/4,taiko(70+i*7,.5,.5+i*.06),.8,(i-4)/8)
def battle(name,bpm,root,prog,mel,mel2):
    s=Song(bpm,32); 
    for b in range(32):
        r=root+prog[(b//2)%len(prog)]; sec=b//8; drums(s,b,b%8==7,sec!=2 or b%8>3)
        for i in range(8):
            mute=i not in(0,3,6); 
            if sec!=2: s.add(b*4+i/2,guitar(midi(r-12+(0 if i<6 else (3 if b%2 else -2))),.22 if mute else .42,mute),.42,-.45); s.add(b*4+i/2+.012,guitar(midi(r-12+(0 if i<6 else (3 if b%2 else -2))),.22 if mute else .42,mute),.42,.45)
            s.add(b*4+i/2,bass(midi(r-24),.24),.62,0,.2)
        for i in range(16):
            k=[0,2,4,5,7,5,4,2,0,2,4,7,9,7,5,4][i]; s.add(b*4+i/4,zheng(midi(deg(r+12,k)),.5,.9 if i%4==0 else .55),.3 if sec!=2 else .5,.3*np.sin(i))
        if sec in(1,3) and b%2==0: s.add(b*4,horn(midi(r),4*s.b*1.6),.34,0); s.add(b*4,horn(midi(r+7),4*s.b*1.6),.25,.2)
        if sec==2: s.add(b*4,pad([midi(r),midi(r+7),midi(r+12),midi(r+15)],4.2*s.b),1.1)
    for sec,m,f in((0,mel,erhu),(1,mel,erhu),(2,mel2,dizi),(3,mel,erhu)):
        for rep in range(2):
            t=sec*32+rep*16; last=None
            for k,d in m:
                if k is not None: n=midi(deg(root+12,k)); s.add(t,f(n,d*s.b*.97,1,last),.62 if f is erhu else .5,-.05); 
                if k is not None and sec==3 and f is erhu: s.add(t,erhu(midi(deg(root,k)),d*s.b*.95),.3,.25)
                last=n if k is not None else None; t+=d
    s.done(name)
M1=[(5,1.5),(4,.5),(5,1),(7,1),(8,2),(7,1),(5,1),(4,1.5),(3,.5),(2,1),(3,1),(4,2),(None,1),(2,1)]
M1b=[(7,2),(8,1),(7,1),(5,2),(4,2),(3,1),(4,1),(5,2),(2,4)]
M2=[(7,.75),(7,.25),(8,1),(7,1),(5,1),(7,1.5),(5,.5),(4,1),(2,1),(5,.75),(5,.25),(7,1),(5,1),(4,1),(2,1),(3,1),(5,2)]
M2b=[(9,2),(8,2),(7,1),(5,1),(7,2),(5,2),(4,1),(3,1),(2,4)]
def menu():
    s=Song(72,16); root=57; prog=[0,-2,-4,-2,0,3,-4,-5]
    for b in range(16):
        r=root+prog[(b//2)%8]; s.add(b*4,pad([midi(r-12),midi(r-5),midi(r),midi(r+3)],4.6*s.b),1.7)
        for i in range(8): k=[0,2,4,7,5,4,2,4][i]; s.add(b*4+i/2,zheng(midi(deg(r,k)),2.2,.9 if i%4==0 else .6),.55,.35*np.sin(i*1.3))
        if b%4==3:
            for i in range(9): s.add(b*4+3+i/9,zheng(midi(deg(root,12-i)),1.4,.5),.4,(i-4)/6)
        if b%4==0: s.add(b*4,taiko(48,1.4,.7,.2),.7); s.add(b*4+2.5,taiko(55,1,.4,.2),.5)
        if b==0: s.add(0,gong(82,6),.3)
    t=0
    for k,d in[(None,2),(5,2),(7,1),(8,3),(7,1),(5,1),(4,2),(5,4),(None,1),(4,1),(5,2),(3,1),(2,3),(0,4),(None,4),(7,2),(9,2),(8,1),(7,3),(5,1),(4,1),(5,4),(2,2),(3,1),(4,1),(2,6)]:
        if k is not None and t<63: s.add(t,dizi(midi(deg(root+12,k)),d*s.b),.55,.1)
        t+=d
    s.done('menu',.45,.8)
def stings():
    s=Song(120,6); 
    for i,(t,k) in enumerate(((0,0),(.5,2),(1,4),(1.5,5),(2,7))): 
        for o in(0,7,12): s.add(t,horn(midi(deg(57,k)+o-12),(.5 if i<4 else 5)*s.b),.5)
        s.add(t,taiko(60,.9),1)
    for i in range(14): s.add(2+i/8,zheng(midi(deg(57,5+i)),1.5),.4,(i-7)/8)
    s.add(2,gong(110,6),.8); s.add(2,cym(3),.8); y=s.y[:,:int(7.5*SR)]; y=room(y,.3); y*=np.minimum(1,(y.shape[1]-np.arange(y.shape[1]))/SR); save('music/win',y/np.max(np.abs(y))*.9,112)
    y=np.zeros(int(7*SR)); 
    for t,n in((0,57),(1.2,55),(2.4,52)): x=erhu(midi(n),2.6 if n==52 else 1.4,1,midi(n+2)); i=int(t*SR); y[i:i+len(x)]+=x[:len(y)-i]
    x=gong(65,6); y[:len(x)]+=x*.4; y=room(np.array([y,y]),.5); y*=np.minimum(1,(y.shape[1]-np.arange(y.shape[1]))/SR/1.5); save('music/lose',y/np.max(np.abs(y))*.85,112)
def sfx():
    def S(n,y,g=.9): y=y/np.max(np.abs(y))*g; y[-300:]*=np.linspace(1,0,300); save('sfx/'+n,y,72)
    for i,f in enumerate((1950,2380,1620)): S(f'clash{i+1}',modal([f*x for x in(1,1.41,1.93,2.57,3.2,4.1)],[.16,.13,.1,.08,.05,.03],[1,.8,.7,.5,.4,.3],.5,1.4,70))
    for i,f in enumerate((1100,1350)): S(f'block{i+1}',modal([f*x for x in(1,1.52,2.3,3.4)],[.09,.07,.05,.03],[1,.9,.6,.4],.35,1.8,60)+np.pad(taiko(120,.35,.5),(0,0))[:int(.35*SR)])
    for i,f in enumerate((150,175,132)):
        n=int(.22*SR); t=np.arange(n)/SR; S(f'hit{i+1}',np.sin(2*np.pi*f*t*(1-.8*t))*np.exp(-t*26)+filt(rng.normal(size=n),[700,5200],'band')*np.exp(-t*46)*1.3)
    for i,f in enumerate((92,78)):
        n=int(.5*SR); t=np.arange(n)/SR; S(f'heavy{i+1}',np.tanh(2*(np.sin(2*np.pi*f*t*(1-.5*t))*np.exp(-t*11)+filt(rng.normal(size=n),[300,3800],'band')*np.exp(-t*24))))
    n=int(1.1*SR); t=np.arange(n)/SR; S('slam',np.tanh(2.4*(np.sin(2*np.pi*(52*t-14*t*t))*np.exp(-t*4.5)+filt(rng.normal(size=n),900)*np.exp(-t*8)*1.5)))
    n=int(1.6*SR); t=np.arange(n)/SR; S('musou',np.tanh(1.8*(np.sin(2*np.pi*(40*t+60*t*t))*np.minimum(1,t*3)*np.exp(-t*1.4)+filt(rng.normal(size=n),[400,7000],'band')*np.minimum(1,t*1.6)**2*np.exp(-np.clip(t-.6,0,9)*5)*.9))+.4*gong(140,1.6))
    S('gong',gong(98,4.5)); S('gongLow',gong(62,4.5)); S('horn',np.concatenate([horn(midi(50),.35),horn(midi(57),1.5)])); S('horn2',np.concatenate([horn(midi(45),.4),horn(midi(46),.4),horn(midi(45),1.1)])); y=np.zeros(int(2.4*SR)); 
    for i in range(3): x=taiko(66,1,1); y[int(i*.16*SR):int(i*.16*SR)+len(x)]+=x
    x=gong(150,1.9); y[int(.4*SR):int(.4*SR)+len(x)]+=x*.5; S('mile',y); S('drum',taiko(58,1.1))
    n=int(.9*SR); t=np.arange(n)/SR; fz=filt(rng.normal(size=n),[250,2600],'band'); S('elem_fire',fz*np.minimum(1,t*14)*np.exp(-t*4)*(1+.5*filt(rng.normal(size=n),30)*8)); S('elem_wind',filt(rng.normal(size=n),[500,1800],'band')*np.sin(np.pi*t/.9)**2*(1+.5*np.sin(2*np.pi*9*t)))
    y=np.zeros(n)
    for i in range(16): k=int(rng.uniform(0,.35)*SR); x=modal([rng.uniform(2200,5200)*q for q in(1,1.6,2.3)],[.09,.06,.04],[1,.6,.4],.4); y[k:k+len(x)]+=x*rng.uniform(.3,1)
    S('elem_ice',y+filt(rng.normal(size=n),6000,'high')*np.exp(-t*12)*.6); S('elem_thunder',np.tanh(3*(filt(rng.normal(size=n),[90,6500],'band')*np.exp(-t*6)*(1+2*(rng.random(n)<.004)))+1.2*np.sin(2*np.pi*48*t)*np.exp(-t*4))); y=np.zeros(n)
    for i in range(9): x=modal([midi(81+P[i%5]+12*(i//5))*q for q in(1,2.01,3)],[.3,.2,.1],[1,.4,.2],.6); k=int(i*.032*SR); y[k:k+len(x)]+=x[:n-k]
    S('elem_light',y); S('elem_none',filt(rng.normal(size=n),2000)*np.exp(-t*9)); n=int(.5*SR); t=np.arange(n)/SR; S('whistle',(np.sin(2*np.pi*np.cumsum(1700+900*np.sin(np.pi*t/.5)**2)/SR)+.15*filt(rng.normal(size=n),[1500,4000],'band'))*np.sin(np.pi*t/.5)**.5,.7)
    n=int(.12*SR); t=np.arange(n)/SR; S('hoof',np.sin(2*np.pi*(190*t-400*t*t))*np.exp(-t*40)+filt(rng.normal(size=n),1400)*np.exp(-t*60)*2); n=int(.4*SR); t=np.arange(n)/SR; S('bow',filt(rng.normal(size=n),[1200,6000],'band')*np.exp(-t*16)*.6+np.sin(2*np.pi*150*t)*np.exp(-t*28)); S('item',np.concatenate([zheng(midi(76),.09),zheng(midi(83),.6)]))
    # Neutrale Kampfrufe: Formant-Synthese
    for i,(f0,fm,d) in enumerate(((132,(700,1150,2500),.32),(150,(620,1250,2600),.26),(118,(560,900,2400),.42),(245,(850,1500,2900),.28),(270,(780,1700,3000),.24),(230,(680,1200,2800),.4))):
        n=int(d*SR); t=np.arange(n)/SR; f=f0*(1.25-.45*t/d); ph=np.cumsum(f)/SR; src=(2*(ph%1)-1)+.35*rng.normal(size=n); y=sum(filt(src,[max(80,c-90-c*.05),c+90+c*.05],'band',1)*g for c,g in zip(fm,(1,.7,.45))); S(f'cry{i+1}',np.tanh(y*3)*np.minimum(1,t/.015)*np.exp(-np.clip(t-d*.4,0,9)*9),.7)
if __name__=='__main__':
    os.makedirs(OUT+'/music',exist_ok=True); os.makedirs(OUT+'/sfx',exist_ok=True); a=sys.argv[1:]
    if not a or 'sfx' in a: sfx()
    if not a or 'music' in a: battle('battle1',132,50,[0,0,-4,-2],M1,M1b); battle('battle2',150,52,[0,3,-2,-4],M2,M2b); menu(); stings()
