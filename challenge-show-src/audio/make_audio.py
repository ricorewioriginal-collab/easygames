# Musik, Geräusche und Kulissen von KRONENSTURM – komplett selbst erzeugt (numpy + ffmpeg). python3 audio/make_audio.py [name…]
import numpy as np, subprocess, sys, json, os
from concurrent.futures import ProcessPoolExecutor
SR=44100; D=os.path.dirname(os.path.abspath(__file__)); OUT=D+'/../../challenge-show/assets/audio/'; os.makedirs(OUT,exist_ok=True)
def rg(s): return np.random.default_rng(s)
R=rg(7); PI2=2*np.pi
f_=lambda m:440*2**((m-69)/12)
def flt(x,lo=0,hi=0,order=2):
    n=len(x); N=1<<int(np.ceil(np.log2(n+4096))); X=np.fft.rfft(x,N); f=np.fft.rfftfreq(N,1/SR)+1e-3; g=np.ones_like(f)
    if lo: g/=np.sqrt(1+(lo/f)**(2*order))
    if hi: g/=np.sqrt(1+(f/hi)**(2*order))
    return np.fft.irfft(X*g,N)[:n]
def noise(d,lo=0,hi=0,o=2): return flt(R.standard_normal(int(d*SR)),lo,hi,o)
def tt(d): return np.arange(int(d*SR))/SR
def env(t,a,d,s=0,r=.02,D_=None):
    D_=t[-1] if D_ is None else D_; e=np.minimum(1,t/max(a,1e-4))*(s+(1-s)*np.exp(-np.maximum(0,t-a)/d)); return e*np.clip((D_-t)/r,0,1)
def add(buf,x,at,g=1,pan=0):
    i=int(at*SR); n=buf.shape[1]
    if i>=n: return
    x=x[:n-i] if len(x)>n-i else x; a=(pan+1)*np.pi/4; buf[0,i:i+len(x)]+=x*g*np.cos(a)*1.3; buf[1,i:i+len(x)]+=x*g*np.sin(a)*1.3
def wrapadd(buf,x,at,g=1,pan=0):  # Ausklang läuft in den Anfang der Schleife zurück
    n=buf.shape[1]; i=int(at*SR)%n; a=(pan+1)*np.pi/4; L=g*np.cos(a)*1.3; Q=g*np.sin(a)*1.3
    while len(x):
        k=min(len(x),n-i); buf[0,i:i+k]+=x[:k]*L; buf[1,i:i+k]+=x[:k]*Q; x=x[k:]; i=0
# ---- Instrumente (additiv, dadurch ohne Aliasing) ----
def harm(f,d,amps,dec,ph=None,det=0,vib=0,bend=0):
    t=tt(d); o=np.zeros_like(t); w=f*(1+det)*t
    if vib: w=w+f*vib*np.sin(PI2*5.2*t)*np.clip(t*4-.6,0,1)/(PI2*5.2)
    if bend: w=w+bend*f*(1-np.exp(-t*30))/30
    for k,a in enumerate(amps,1):
        if f*k>15000 or a==0: break
        o+=a*np.sin(PI2*k*w+(ph[k%7] if ph is not None else 0))*(np.exp(-t*dec*(.25+k*.32)) if dec else 1)
    return o,t
SAW=[1/k for k in range(1,26)]; SQ=[(1/k if k%2 else 0) for k in range(1,24)]; ORG=[1,.6,.35,.3,.05,.18,0,.12]
def bass(m,d,g=1): o,t=harm(f_(m),d+.06,[1,.8,.55,.4,.3,.22,.16,.1,.07],2.2); return np.tanh(o*1.3)*env(t,.004,.5,.55,.05)*.5
def pluck(m,d,b=1): o,t=harm(f_(m),max(d,.5),[a*b**k for k,a in enumerate(SAW[:14])],6); return o*env(t,.002,.35,0,.05)*.42
def mar(m,d): f=f_(m); t=tt(.8); return (np.sin(PI2*f*t)*np.exp(-t*6)+.45*np.sin(PI2*f*3.93*t)*np.exp(-t*16)+.18*np.sin(PI2*f*9.6*t)*np.exp(-t*34))*np.minimum(1,t/.002)*.6
def bell(m,d=1.6): f=f_(m); t=tt(1.8); return (np.sin(PI2*f*t+1.6*np.exp(-t*4)*np.sin(PI2*f*3.5*t))*np.exp(-t*2.6)+.3*np.sin(PI2*f*2*t)*np.exp(-t*4))*np.minimum(1,t/.002)*.42
def pizz(m,d): o,t=harm(f_(m),.45,[1,.6,.4,.2,.14,.1],9,det=.0005); return (o+.3*noise(.45,1500,5000)*np.exp(-t*90))*env(t,.002,.14,0,.05)*.55
def strs(m,d,b=.75):
    s=0
    for q in (-.0045,-.0018,.0021,.0049): o,t=harm(f_(m),d+.35,[a*b**(k*.5) for k,a in enumerate(SAW[:16])],0,ph=R.random(7)*6,det=q); s=s+o
    return s*np.minimum(1,t/.09)*np.clip((d+.35-t)/.35,0,1)*.13
def brass(m,d):
    o=0; t=tt(d+.12); f=f_(m); w=f*t+f*.006*np.sin(PI2*5.4*t)*np.clip(t*3-.5,0,1)/(PI2*5.4)-f*.02*np.exp(-t*30)/30
    for k in range(1,14):
        if f*k<14000: o=o+np.sin(PI2*k*w)/k**.75*(1-np.exp(-t*(60/k)))*np.exp(-t*.12*k)
    return o*np.clip((d+.12-t)/.1,0,1)*np.minimum(1,t/.015)*.24
def lead(m,d): o,t=harm(f_(m),d+.05,SQ,0,vib=.012); q,_=harm(f_(m),d+.05,SAW[:12],0,det=.004); return (o*.7+q*.4)*env(t,.006,.4,.6,.05)*.32
def flute(m,d): o,t=harm(f_(m),d+.1,[1,.28,.12,.05],0,vib=.01); return (o+.05*noise(d+.1,1500,6000)[:len(t)])*np.minimum(1,t/.045)*np.clip((d+.1-t)/.09,0,1)*.42
def accord(m,d): a,t=harm(f_(m),d+.05,[1,.7,.6,.45,.35,.25,.2,.14,.1,.08],0,det=.003); b,_=harm(f_(m),d+.05,[1,.7,.6,.45,.35,.25,.2,.14,.1,.08],0,det=-.003); return (a+b)*np.minimum(1,t/.02)*np.clip((d+.05-t)/.05,0,1)*.16
def supers(m,d,b=.85):
    s=0
    for q in (-.008,-.004,0,.0045,.0085): o,t=harm(f_(m),d+.08,[a*b**k for k,a in enumerate(SAW[:20])],0,ph=R.random(7)*6,det=q); s=s+o
    return s*env(t,.008,.5,.7,.08)*.12
INS=dict(bass=bass,pluck=pluck,mar=mar,bell=bell,pizz=pizz,str=strs,brass=brass,lead=lead,flute=flute,acc=accord,sup=supers)
def kick(p=1): t=tt(.36); f=48*p+150*np.exp(-t*38); return (np.sin(PI2*np.cumsum(f)/SR)*np.exp(-t*9)+.35*noise(.36,2000)*np.exp(-t*260))*np.clip((.36-t)/.05,0,1)
def snare(): t=tt(.26); return (.5*np.sin(PI2*(185*t+20*(1-np.exp(-t*40))/40))*np.exp(-t*24)+.62*noise(.26,1300,9500)*np.exp(-t*19))*.8
def clap(): t=tt(.3); e=sum(np.where(t>q,np.exp(-(t-q)*(150 if q<.028 else 17)),0) for q in (0,.01,.02,.03)); return noise(.3,900,7000)*e*.42
def hat(o=0): d=.3 if o else .07; t=tt(d); return noise(d,7500)*np.exp(-t*(11 if o else 62))*.34
def shk(): t=tt(.1); return noise(.1,5000,12000)*np.sin(np.pi*np.minimum(1,t/.07))**2*.2
def tom(m=45): t=tt(.4); f=f_(m)*(1+.6*np.exp(-t*22)); return (np.sin(PI2*np.cumsum(f)/SR)+.15*noise(.4,300,3000)*np.exp(-t*50))*np.exp(-t*8)*.8
def crash(): t=tt(2); return noise(2,3500,14000)*np.exp(-t*2.6)*.3
def tick(): t=tt(.05); return (np.sin(PI2*2400*t)+.6*np.sin(PI2*3700*t))*np.exp(-t*130)*.3
def timp(m=36): t=tt(1); return (np.sin(PI2*f_(m)*t*(1+.02*np.exp(-t*20)))+.4*np.sin(PI2*f_(m)*1.5*t)*np.exp(-t*3)+.2*noise(1,80,900)*np.exp(-t*24))*np.exp(-t*4)*.9
def tri(): t=tt(.9); return (np.sin(PI2*4200*t)+.5*np.sin(PI2*6700*t))*np.exp(-t*6)*.12
DR=dict(k=kick,s=snare,c=clap,h=hat,o=lambda:hat(1),x=shk,t=tom,T=lambda:tom(40),r=crash,i=tick,p=timp,P=lambda:timp(43),g=tri)
def verb(b,sec=1.6,mix=.2,wrap=False,damp=5200):
    n=int(sec*SR); t=np.arange(n)/SR; o=np.zeros_like(b)
    for c in (0,1):
        ir=flt(rg(40+c).standard_normal(n)*np.exp(-t*6.5/sec)*np.minimum(1,t/.012),180,damp,1); ir/=np.sqrt((ir**2).sum()); L=b.shape[1]; N=1<<int(np.ceil(np.log2(L+n))); w=np.fft.irfft(np.fft.rfft(b[c],N)*np.fft.rfft(ir,N),N)[:L+n]; o[c]=w[:L]
        if wrap: o[c,:n]+=w[L:L+n]
    return b+o*mix
def lim(b,peak=.92,drive=1.):
    b=b/np.percentile(np.abs(b),99.7)*.62*drive; return np.tanh(b*1.05)/np.tanh(1.05)*peak
def mp3(b,name,kb):
    p=subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a',f'{kb}k','-ar','44100',OUT+name+'.mp3'],input=b.T.astype('<f4').tobytes()); assert p.returncode==0
# ---- Lieder ---- Akkord = (Grundton, Art); Melodie = Folge aus Stufe:Länge(16tel); '-' = Pause
Q=dict(M=[0,4,7],m=[0,3,7],s=[0,5,7],d=[0,3,6],M7=[0,4,7,11],m7=[0,3,7,10],D7=[0,4,7,10],a=[0,4,8])
MAJ=[0,2,4,5,7,9,11]; MIN=[0,2,3,5,7,8,10]; DOR=[0,2,3,5,7,9,10]; HMI=[0,2,3,5,7,8,11]; LYD=[0,2,4,6,7,9,11]
def deg(k,sc,n): return k+sc[n%7]+12*(n//7)
def mel(s): 
    o=[]; p=0
    for w in s.split():
        a,_,l=w.partition(':'); l=float(l or 2)
        if a!='-': o.append((p,[int(q) for q in a.split('/')],l))
        p+=l
    return o,p
def song(name,bpm,key,sc,chords,parts,drums,mel_,six=16,swing=0,rev=(1.6,.18),kb=112,side=.35):
    st=60/bpm/4; bars=len(chords); L=bars*six*st; n=int(L*SR); B=np.zeros((2,n)); K=np.zeros((2,n)); at=lambda b,s:(b*six+s+(swing if int(s)%2 else 0))*st
    duck=np.ones(n)
    for b in range(bars):
        root,q=chords[b]; ch=[key+root+x for x in Q[q]]
        for ins,pat,oc,g,pan in parts(b):
            for s,no,l in pat:
                for x in (no if isinstance(no,(list,tuple)) else [no]):
                    m=(ch[x%len(ch)]+12*(x//len(ch)) if not isinstance(x,str) else {'R':key+root,'5':key+root+7,'8':key+root+12,'4':key+root-5}[x])+12*oc; wrapadd(B,INS[ins](m,l*st*.92),at(b,s),g,pan)
        for ln,g in drums(b):
            for s,c in enumerate(ln.replace(' ','')):
                if c in DR:
                    wrapadd(K,DR[c](),at(b,s),g*(1 if s%4==0 else .82),{'h':.25,'o':.25,'x':-.3,'i':.3,'g':-.4,'t':-.3,'T':.3}.get(c,0))
                    if c=='k' and side: i=int(at(b,s)*SR); e=np.arange(min(n-i,int(.22*SR)))/SR; duck[i:i+len(e)]=np.minimum(duck[i:i+len(e)],1-side*np.exp(-e*14))
    for ins,s,oc,g,pan,off in mel_:
        o,_=mel(s)
        for p,ns,l in o:
            for q in ns: wrapadd(B,INS[ins](deg(key,sc,q)+12*oc,l*st*.94),(off*six+p+(swing if int(p)%2 else 0))*st,g,pan)
    B=verb(B*duck,rev[0],rev[1],True); b=lim(B*.5+verb(K,.5,.07,True)*.62); pre=int(.1*SR); post=int(.25*SR); x=np.concatenate([b[:,-pre:],b,b[:,:post]],1); mp3(x,'m_'+name,kb); return name,dict(a=.1,l=round(L,5),bpm=bpm)
E8=lambda no,l=1.6:[(s,no,l) for s in range(0,16,2)]
def T_menu():
    ch=[(0,'M'),(7,'M'),(9,'m'),(5,'M'),(0,'M'),(4,'m'),(5,'M'),(7,'D7')]*2
    def P(b): return [('bass',[(0,'R',3),(3,'R',2),(6,'8',2),(8,'5',3),(11,'R',2),(14,'5',2)],-2,.95,0),('sup',[(0,[0,1,2],3),(3,[0,1,2],2.4),(6,[0,1,2],5),(12,[0,1,2],2)],0,.55,-.1),('pluck',[(s,[0,1,2,3,4,3,2,1][s//2],1.5) for s in range(0,16,2)],1,.32,.45)]+([('str',[(0,[0,2,4],16)],0,.5,.2)] if b>7 else [])
    dr=lambda b:[('k...k...k...k.k.' if b%4<3 else 'k...k...k.k.k.kk',.95),('....c.......c...',.8),('..o...o...o...o.',.8),('xxxxxxxxxxxxxxxx',.8)]+([('r...............',.8)] if b%8==0 else [])
    m='4:3 4:3 7:4 6:2 7:4 | 8:3 6:3 4:6 4:4 | 5:3 5:3 7:4 6:2 5:4 | 5:3 4:3 3:6 -:4 | 4:3 4:3 7:4 8:2 9:4 | 8:3 7:3 6:6 4:4 | 5:2 6:2 7:4 9:4 7:4 | 8:6 6:2 8:8'.replace('|','')
    return song('menu',118,60,MAJ,ch,P,dr,[('brass',m,0,.62,0,0),('lead',m,1,.42,.15,8),('brass',m,0,.5,-.1,8),('bell',m,1,.3,-.2,8)])
def T_neon():
    ch=[(0,'m'),(8,'M'),(3,'M'),(10,'M')]*3+[(5,'m'),(8,'M'),(7,'M'),(7,'M')]
    def P(b): return [('bass',[(s,'8' if s%4==2 else 'R',1) for s in range(16)],-2,.8,0),('sup',[(0,[0,1,2],2.6),(3,[0,1,2],2.6),(6,[0,1,2],2),(10,[0,1,2],2),(12,[0,1,2],3)],0,.5,-.2),('pluck',[(s,[0,2,3,1,4,2,3,5][s%8],1) for s in range(16)],1,.3,.4)]
    dr=lambda b:[('k...k...k...k...',1),('....s.......s..s' if b%4==3 else '....s.......s...',.8),('hhohhhohhhohhhoh',.8),('r...............' if b%4==0 else '',.6)]
    m='0:2 -:1 0:1 2:2 4:4 3:2 2:2 1:2 | 0:4 -:2 5:2 4:4 2:4 | 4:2 -:1 4:1 6:2 8:4 7:2 6:2 4:2 | 3:6 2:2 1:8'.replace('|','')
    return song('neon',138,57,MIN,ch,P,dr,[('lead',m,1,.55,.1,0),('lead',m,1,.5,-.1,8),('brass','7:4 7:4 9:8 7:4 5:4 4:8 4:2 5:2 7:4 5:4 4:4 6:16',0,.5,0,12)])
def T_candy():
    ch=[(0,'M'),(9,'m'),(2,'m'),(7,'D7'),(0,'M'),(9,'m'),(5,'M'),(7,'M')]*2
    def P(b): return [('pizz',[(0,'R',2),(4,[0,1,2],2),(8,'5',2),(12,[0,1,2],2)],-1,.95,-.1),('pizz',[(6,[1,2],1),(14,[1,2],1)],0,.6,.2),('mar',[(s,[0,2,4,2,3,1,4,2][s//2],2) for s in range(0,16,2)],1,.42,.35)]+([('str',[(0,[0,2,4],15)],0,.42,0)] if b>7 else [])
    dr=lambda b:[('k.......k..k....',.7),('....x.......x...',1.6),('i.ixi.i.i.ixi.i.',.8),('g.......' if b%2==0 else '....g...',1)]
    m='4:2 6:2 7:2 6:2 4:4 2:4 | 5:2 4:2 5:2 7:2 5:8 | 3:2 5:2 7:2 5:2 8:4 7:4 | 6:2 5:2 4:2 5:2 6:8 | 4:2 6:2 7:2 6:2 9:4 7:4 | 5:2 7:2 9:2 7:2 11:8 | 10:3 9:3 7:2 5:4 7:4 | 8:2 7:2 6:2 5:2 4:8'.replace('|','')
    return song('candy',112,60,MAJ,ch,P,dr,[('mar',m,1,.85,.1,0),('flute',m,1,.6,-.1,8),('bell',m,1,.35,.2,8)],swing=.28,side=0)
def T_sky():
    ch=[(0,'M'),(5,'M'),(0,'M'),(7,'M'),(9,'m'),(5,'M'),(2,'m'),(7,'M')]*2
    def P(b): return [('bass',[(0,'R',4),(6,'R',2),(8,'5',4),(14,'8',2)],-2,.9,0),('acc',[(2,[0,1,2],1.6),(6,[0,1,2],1.6),(10,[0,1,2],1.6),(14,[0,1,2],1.6)],0,.7,-.25),('str',[(0,[0,2,4],15.5)],0,.5,.2)]
    dr=lambda b:[('k.....k.k.......',.95),('....s.......s.ss' if b%4==3 else '....s.......s...',.6),('x.xxx.xxx.xxx.xx',1.2),('T.....t.' if b%2 else '',.5)]
    m='0:2 2:2 4:4 7:4 4:4 | 5:4 7:2 8:2 7:8 | 4:2 5:2 4:2 2:2 0:4 2:4 | 1:6 2:2 1:8 | 0:2 2:2 4:4 7:4 9:4 | 7:4 8:2 5:2 7:8 | 3:2 5:2 8:4 7:4 5:4 | 6:6 7:2 6:8'.replace('|','')
    return song('sky',124,62,MAJ,ch,P,dr,[('flute',m,1,.8,.1,0),('brass',m,0,.55,0,8),('flute',m,1,.6,.2,8)],side=.15)
def T_ball():
    ch=[(0,'M'),(0,'M'),(7,'D7'),(7,'D7'),(7,'D7'),(7,'D7'),(0,'M'),(0,'M'),(9,'m'),(2,'m'),(7,'D7'),(0,'M'),(5,'M'),(0,'M'),(7,'D7'),(0,'M')]
    def P(b): return [('bass',[(0,'R' if b%2==0 else '4',3)],-1,.95,0),('acc',[(4,[0,1,2],2.4),(8,[0,1,2],2.4)],0,.8,-.2),('pizz',[(4,[0,1,2],2),(8,[0,1,2],2)],0,.7,.25)]
    dr=lambda b:[('k...........',.8),('....x...x...',1.8),('....i...i...',.6),('g...........' if b%4==0 else '',1.2)]
    m='4:4 2:4 4:4 | 7:8 9:4 | 8:4 6:4 8:4 | 10:12 | 8:4 6:4 4:4 | 3:4 5:4 8:4 | 7:4 6:2 7:2 8:2 7:2 | 4:12 | 9:4 7:4 5:4 | 8:4 5:4 3:4 | 6:4 8:4 10:4 | 9:8 7:4 | 5:2 7:2 10:4 9:4 | 7:2 9:2 11:4 9:4 | 8:4 6:4 8:4 | 7:12'.replace('|','')
    return song('ball',190*4/4/1,60,MAJ,ch*2,P,dr,[('acc',m,1,.9,.1,0),('flute',m,1,.8,-.1,16),('bell',m,1,.4,.2,16),('acc',m,1,.6,.1,16)],six=12,side=0)
def T_crystal():
    ch=[(0,'m7'),(8,'M7'),(3,'M7'),(10,'M'),(0,'m7'),(5,'m7'),(8,'M7'),(7,'M')]*2
    def P(b): return [('bass',[(0,'R',3),(3,'R',1),(6,'R',2),(10,'8',2),(12,'5',3)],-2,.85,0),('str',[(0,[0,1,2,3],15.5)],0,.5,0),('bell',[(s,[0,2,1,3,2,4,3,5][(s//2+b)%8],2) for s in range(0,16,2)],1,.34,.4 if b%2 else -.4),('pluck',[(s,[0,3,2,1][s%4],1) for s in range(0,16)] if b>7 else [],1,.2,-.4)]
    dr=lambda b:[('k.....k...k.....',.95),('....c.......c...',.6),('h.hhh.hhh.hhh.hh',.7),('....' if b%4 else 'r...',.5)]
    m='4:6 3:2 2:8 | -:4 4:4 6:4 7:4 | 8:6 7:2 6:8 | 6:12 -:4 | 4:6 3:2 2:4 7:4 | 9:6 8:2 7:8 | 7:4 6:4 9:4 7:4 | 4:16'.replace('|','')
    return song('crystal',126,55,MIN,ch,P,dr,[('flute',m,1,.6,0,0),('sup',m,1,.6,0,8),('bell',m,1,.5,.2,8)],rev=(2.6,.3))
def T_jungle():
    ch=[(0,'m'),(0,'m'),(10,'M'),(0,'m'),(3,'M'),(10,'M'),(5,'m'),(7,'m')]*2
    def P(b): return [('bass',[(0,'R',2),(3,'R',1),(6,'8',2),(8,'R',2),(11,'5',1),(14,'R',2)],-2,.95,0),('mar',[(s,[0,2,1,3,0,4,2,3][s%8],1) for s in range(16) if s%8 not in (3,6)],0,.55,.35),('brass',[(0,[0,1,2],1.5),(6,[0,1,2],1.5)] if b%2==0 else [(10,[0,1,2],2)],0,.38,-.2)]
    dr=lambda b:[('k..k..k.k..k..k.',.95),('t.T.tT..t.T.tTtT',.55),('x.xxx.xxx.xxx.xx',1.4),('....c.......c...',.5),('r...............' if b%8==0 else '',.6)]
    m='4:3 3:1 4:4 6:2 4:2 3:4 | 2:3 3:1 4:4 0:8 | 6:3 5:1 6:4 8:2 6:2 5:4 | 4:12 -:4 | 6:3 7:1 9:4 7:2 6:2 4:4 | 5:3 6:1 8:4 6:8 | 3:2 4:2 5:4 7:4 5:4 | 6:4 4:4 1:8'.replace('|','')
    return song('jungle',132,57,DOR,ch,P,dr,[('flute',m,1,.8,.1,0),('brass',m,0,.6,0,8),('flute',m,1,.55,.2,8)],side=.2)
def T_clock():
    ch=[(0,'m'),(0,'m'),(5,'m'),(7,'D7'),(0,'m'),(8,'M'),(2,'d'),(7,'D7')]*2
    def P(b): return [('pizz',[(0,'R',2),(4,[1,2],1),(6,'5',2),(8,'R',2),(12,[1,2],1),(14,[1,2],1)],-1,1,0),('mar',[(s,[0,1,2,3,2,1,4,2][s//2],1) for s in range(0,16,2)],1,.4,.35),('str',[(0,[0,1,2],2),(8,[0,1,2],2),(11,[0,1,2],1)] if b>7 else [],0,.6,-.2),('bass',[(0,'R',4),(8,'R',4)],-2,.7,0)]
    dr=lambda b:[('k.......k.......',.8),('i...i...i...i...',2),('..i...i...i...i.',1.1),('....s.......s..s' if b>7 else '',.5),('x.xxx.xxx.xxx.xx',.9)]
    m='0:2 2:1 4:1 7:4 6:2 4:2 2:4 | 0:2 2:1 4:1 6:4 4:8 | 3:2 5:1 7:1 10:4 9:2 7:2 5:4 | 4:2 3:2 2:2 1:2 6:8 | 0:2 2:1 4:1 7:4 9:2 8:2 7:4 | 5:2 7:1 9:1 12:4 9:8 | 8:2 7:2 5:2 3:2 5:4 8:4 | 6:3 4:1 1:4 6:8'.replace('|','')
    return song('clock',122,57,HMI,ch,P,dr,[('pizz',m,1,1,.1,0),('lead',m,0,.5,0,8),('bell',m,1,.4,-.2,8)],side=.1)
def T_space():
    ch=[(0,'M7'),(2,'M'),(9,'m7'),(7,'M')]*4
    def P(b): return [('bass',[(0,'R',2),(4,'R',1),(7,'R',1),(8,'8',2),(12,'5',2)],-2,.9,0),('sup',[(2,[0,1,2],1.6),(6,[0,1,2],1.6),(10,[0,1,2],1.6),(14,[0,1,2],1.6)],0,.5,.1),('pluck',[(s,[0,1,2,3,4,5,4,2][(s+b)%8],1) for s in range(16)],1,.28,-.4 if b%2 else .4)]
    dr=lambda b:[('k...k...k...k...',.95),('....c.......c.c.' if b%4==3 else '....c.......c...',.7),('..o...o...o...o.',.7),('h.h.h.h.h.h.h.h.',.5)]
    m='4:4 6:2 7:4 6:2 4:4 | 5:4 7:2 8:4 7:2 5:4 | 7:4 9:2 11:4 9:2 7:4 | 8:6 7:2 4:8'.replace('|','')
    return song('space',128,57,LYD,ch,P,dr,[('lead',m,1,.5,.1,4),('bell',m,1,.5,-.1,0),('lead',m,1,.45,.1,12),('bell',m,2,.3,-.2,8)],rev=(2.2,.24))
def T_pirate():
    ch=[(0,'m'),(0,'m'),(10,'M'),(0,'m'),(3,'M'),(10,'M'),(8,'M'),(7,'M')]*2
    def P(b): return [('bass',[(0,'R',3),(6,'5' if b%2 else 'R',3)],-1,1,0),('acc',[(2,[0,1,2],1),(4,[0,1,2],1),(8,[0,1,2],1),(10,[0,1,2],1)],0,.75,-.25),('str',[(0,[0,1,2],11.5)] if b>7 else [],0,.5,.2)]
    dr=lambda b:[('k.....k.....',1),('....s.....s.' if b%4<3 else '....s...s.ss',.55),('x.xx.xx.xx.x',1.3),('p...........' if b%2==0 else '......P.....',.5)]
    m='4:2 4:1 5:1 6:2 7:4 4:2 | 7:2 5:1 4:1 3:2 2:6 | 1:2 3:1 5:1 6:2 5:4 3:2 | 4:10 -:2 | 4:2 7:1 8:1 9:2 11:4 9:2 | 8:2 7:1 6:1 5:2 8:6 | 9:2 8:1 7:1 5:2 7:4 5:2 | 6:4 8:2 6:6'.replace('|','')
    return song('pirate',116,57,HMI,ch,P,dr,[('acc',m,1,1,.1,0),('brass',m,0,.65,0,8),('acc',m,1,.6,.2,8)],six=12,side=.1)
def T_ice():
    ch=[(0,'M7'),(9,'m7'),(5,'M7'),(7,'s'),(0,'M7'),(4,'m7'),(5,'M7'),(7,'M')]*2
    def P(b): return [('bass',[(0,'R',4),(6,'5',2),(8,'8',4),(14,'5',2)],-2,.8,0),('bell',[(s,[0,2,1,3,2,4,3,5][s//2],2) for s in range(0,16,2)],1,.36,.35),('str',[(0,[0,1,2,3],15.5)],0,.45,-.1),('pizz',[(4,[0,1,2],1),(12,[0,1,2],1)],0,.6,.2)]
    dr=lambda b:[('k.....k.k.......',.8),('g...g...g...g...',1.4),('x.xxx.xxx.xxx.xx',1.2),('....c.......c...' if b>7 else '',.5)]
    m='4:3 6:1 7:4 9:4 7:4 | 5:3 7:1 9:4 7:8 | 5:3 6:1 7:4 10:4 9:4 | 8:12 -:4 | 11:3 9:1 7:4 6:4 7:4 | 8:3 6:1 4:4 6:8 | 5:2 7:2 9:4 10:4 9:4 | 8:4 7:4 8:8'.replace('|','')
    return song('ice',116,60,MAJ,ch,P,dr,[('bell',m,1,.6,.1,0),('flute',m,1,.65,0,8),('bell',m,1,.35,.2,8)],swing=.12,rev=(2.4,.28),side=.1)
def T_final():
    ch=[(0,'m'),(8,'M'),(5,'m'),(7,'M'),(0,'m'),(3,'M'),(8,'M'),(7,'M')]*2
    def P(b): return [('bass',[(s,'R' if s%4 else '8',1) for s in range(16) if s%4!=1],-2,.85,0),('str',[(s,[0,1,2],.9) for s in (0,2,3,4,6,7,8,10,11,12,14,15)],0,.62,-.25),('brass',[(0,[0,1,2],6),(8,[0,1,2],6)] if b>7 else [(0,[0,2],3)],0,.34,.2)]
    dr=lambda b:[('k...k.k.k...k.kk',1),('....s.......s.ss' if b%4==3 else '....s.......s...',.9),('p.....P.p...P...',.6),('h.hhh.hhh.hhh.hh',.7),('r...............' if b%4==0 else '',.8),('............tTtT' if b%4==3 else '',.6)]
    m='0:3 0:1 4:4 2:2 3:2 1:4 | 2:3 2:1 7:4 5:8 | 3:3 3:1 5:4 4:2 3:2 2:4 | 1:4 4:4 6:8 | 7:3 7:1 9:4 8:2 7:2 6:4 | 4:3 6:1 9:4 9:8 | 5:2 7:2 9:4 11:4 9:4 | 8:6 6:2 8:8'.replace('|','')
    return song('final',144,57,HMI,ch,P,dr,[('brass',m,0,.85,0,0),('brass',m,0,.75,0,8),('sup',m,1,.6,.1,8)],rev=(2,.22),kb=128)
def T_win():
    ch=[(0,'M'),(5,'M'),(7,'M'),(0,'M'),(9,'m'),(5,'M'),(7,'M'),(0,'M')]
    def P(b): return [('bass',[(0,'R',3),(4,'R',2),(8,'5',3),(12,'8',3)],-2,.95,0),('sup',[(0,[0,1,2],3),(4,[0,1,2],3),(8,[0,1,2],3),(12,[0,1,2],3)],0,.5,0),('pluck',[(s,[0,1,2,3,4,5,4,3][s%8],1) for s in range(16)],1,.3,.4)]
    dr=lambda b:[('k...k...k...k...',.95),('....s.......s.ss',.8),('..o...o...o...o.',.8),('x.xxx.xxx.xxx.xx',1),('r...' if b%4==0 else '',.8)]
    m='4:3 4:1 4:2 7:6 6:2 7:2 | 10:4 9:4 7:8 | 6:3 6:1 6:2 8:6 7:2 8:2 | 7:12 -:4 | 9:3 9:1 9:2 11:6 9:2 7:2 | 5:4 7:4 9:8 | 8:4 6:2 8:2 10:4 8:4 | 7:16'.replace('|','')
    return song('win',126,60,MAJ,ch,P,dr,[('brass',m,0,.8,0,0),('bell',m,1,.4,.2,0)])
SONGS=dict(menu=T_menu,neon=T_neon,candy=T_candy,sky=T_sky,ball=T_ball,crystal=T_crystal,jungle=T_jungle,clock=T_clock,space=T_space,pirate=T_pirate,ice=T_ice,final=T_final,win=T_win)
# ---- Kulissen (Schleifen) ----
def loopn(x,f=.8): n=int(f*SR); L=len(x)-n; w=np.linspace(0,1,n); y=x[:L].copy(); y[:n]=x[:n]*np.sqrt(w)+x[L:]*np.sqrt(1-w); return y
def amb(name):
    d=9.8; t=tt(d); B=np.zeros((2,len(t)))
    if name=='crowd':
        for c in (0,1):
            B[c]=noise(d,300,1800)*(.6+.25*np.sin(PI2*t*.31+c)+.15*np.sin(PI2*t*.83+c*2))
            for _ in range(130): a=R.random()*(d-.5); f=280+R.random()*420; u=tt(.16+R.random()*.3); v=np.sin(PI2*(f*u+18*np.sin(PI2*4*u)))+.6*np.sin(PI2*2*f*u)+.4*np.sin(PI2*3*f*u); i=int(a*SR); B[c,i:i+len(u)]+=flt(v*np.sin(np.pi*u/u[-1])**2,350,2600)*.35*R.random()
    if name=='sea':
        for c in (0,1): B[c]=noise(d,120,900)*(.35+.65*np.sin(np.pi*t/4.5+c*.5)**4)+noise(d,1500,6000)*.35*np.sin(np.pi*t/4.5-.35+c*.5)**6
    if name=='wind':
        for c in (0,1): B[c]=noise(d,140,520)*(.5+.4*np.sin(PI2*t*.21+c))+noise(d,700,1300)*.3*(.5+.5*np.sin(PI2*t*.33+c*2))**2
    if name=='lava':
        for c in (0,1):
            B[c]=noise(d,40,260)*1.3
            for _ in range(46): a=R.random()*(d-.4); f=90+R.random()*160; u=tt(.18); i=int(a*SR); B[c,i:i+len(u)]+=np.sin(PI2*(f*u+f*3*u*u))*np.sin(np.pi*u/.18)**2*1.6*R.random()
    if name=='jungle':
        for c in (0,1): B[c]=noise(d,3500,7000)*.16*(.7+.3*np.sin(PI2*t*13))+noise(d,400,2500)*.35
        for _ in range(26): a=R.random()*(d-1); f=1800+R.random()*2200; k=R.integers(2,6); p=R.random()*1.6-.8
        for _ in range(24):
            a=R.random()*(d-1.2); f=1700+R.random()*2300; p=R.random()*1.6-.8
            for j in range(R.integers(2,6)): u=tt(.09); add(B,np.sin(PI2*(f*u+f*1.6*u*u*(1 if j%2 else -1)))*np.sin(np.pi*u/.09)**2,a+j*.13,.5,p)
    x=np.stack([loopn(B[0]),loopn(B[1])]); x=verb(x,1,.15,True); x=x/np.abs(x).max()*.7; L=x.shape[1]; mp3(np.concatenate([x[:,-4410:],x,x[:,:11025]],1),'a_'+name,64); return name,dict(a=.1,l=round(L/SR,5))
# ---- Geräusche ----
def swp(f0,f1,d,k=1,h=(1,.3,.12)): t=tt(d); f=f0*(f1/f0)**((t/d)**k); p=PI2*np.cumsum(f)/SR; return sum(a*np.sin((i+1)*p) for i,a in enumerate(h)),t
def seq(L,d): b=np.zeros((2,int(d*SR))); [add(b,*q) for q in L]; return b
def sfx():
    S={}; m1=lambda x,g=1:np.stack([x,x])*g
    def one(n,x,v=0,vm=.2): b=x if x.ndim==2 else np.stack([x,x]); S[n]=verb(np.pad(b,((0,0),(0,int(v*SR)))),max(v,.2),vm) if v else b
    x,t=swp(900,1500,.06); one('click',x*np.exp(-t*60)*.6); x,t=swp(700,900,.035); one('move',x*np.exp(-t*90)*.4); x,t=swp(900,420,.1); one('back',x*np.exp(-t*34)*.6)
    one('start',seq([(brass(60,.1),0,1),(brass(64,.1),.1,1),(brass(67,.1),.2,1),(brass(72,.5),.3,1.2),(brass(64,.5),.3,.8),(brass(67,.5),.3,.8),(crash(),.3,.8),(kick(),.3,1)],1.6),.8)
    one('count',seq([(mar(72,.3),0,1.1),(bass(48,.2),0,.9),(tick(),0,1)],.5),.3); one('go',seq([(brass(72,.4),0,1),(brass(67,.4),0,.8),(brass(76,.4),0,.8),(kick(),0,1.1),(crash(),0,.9),(clap(),0,.8)],1.3),.6)
    x,t=swp(300,760,.17,.7,(1,.25,.1)); one('jump',(x*np.exp(-t*9)+.25*noise(.17,800,5000)*np.exp(-t*40))*.62); x,t=swp(180,70,.14); one('land',(x*np.exp(-t*26)+.5*noise(.14,200,1800)*np.exp(-t*50))*.6)
    t=tt(.3); one('dash',(noise(.3,500,5200)*np.sin(np.pi*np.minimum(1,t/.26))**1.5*.75+swp(260,620,.3)[0]*np.exp(-t*12)*.22)); x,t=swp(420,90,.24,.5); one('hit',(x*np.exp(-t*14)*.8+noise(.24,600,5000)*np.exp(-t*48)*.9+np.sin(PI2*(190*t+60*np.sin(t*38)/6))*np.exp(-t*9)*.35))
    x,t=swp(340,150,.14,.6); one('bump',(x*np.exp(-t*24)+.45*noise(.14,300,3000)*np.exp(-t*60))*.7)
    t=tt(.75); f=900*np.exp(-t*2.6)+90*np.sin(PI2*9*t)*np.exp(-t); one('out',seq([(np.sin(PI2*np.cumsum(f)/SR)*np.clip((.75-t)/.2,0,1)*np.minimum(1,t/.01)*.42,.05,1),(tom(50),0,.7),(clap(),0,.5)],1),.4)
    one('safe',seq([(bell(72+n),i*.07,.8) for i,n in enumerate((0,4,7,12))],1.5),.8); one('joker',seq([(bell(67+n),i*.055,.7,(i%2)-.5) for i,n in enumerate((0,3,7,10,12,15,19))],1.7),.9)
    t=tt(.55); one('red',seq([(np.sign(np.sin(PI2*220*t))*.16*(np.sin(PI2*7*t)>-.4)*np.clip((.55-t)/.1,0,1),0,1),(brass(45,.4),0,1),(kick(),0,1)],.9),.4); one('green',seq([(bell(76),0,.8),(bell(83),.08,.8),(shk(),0,2)],.8),.4)
    t=tt(.5); one('turn',(np.sin(PI2*np.cumsum(180+160*t/.5+20*np.sin(PI2*31*t))/SR)*.3+noise(.5,900,2600)*.2*np.abs(np.sin(PI2*16*t)))*np.abs(np.sin(np.pi*t/.5))**.5)
    one('tile',seq([(mar(76,.3),0,1),(bell(88),.03,.5)],.7),.4); one('shatter',seq([(noise(.5,2500,12000)*np.exp(-tt(.5)*12),0,.8)]+[(bell(84+int(R.integers(0,18))),R.random()*.22,.4,R.random()*1.4-.7) for _ in range(12)],1.2),.5)
    one('crack',seq([(noise(.12,900,6000)*np.exp(-tt(.12)*60),.0,1.2),(noise(.1,1200,7000)*np.exp(-tt(.1)*70),.05,1),(tom(38),0,.8)],.45),.2); one('ice',seq([(noise(.18,1800,9000)*np.exp(-tt(.18)*38),0,.5),(bell(91),0,.25),(tom(52),0,.25)],.35))
    x,t=swp(170,330,.16,.6); one('sit',(x*np.exp(-t*12)+.4*noise(.16,300,1500)*np.exp(-t*40))*.7); t=tt(.34); f=500+900*np.sin(PI2*4.2*t); one('scratch',(np.sin(PI2*np.cumsum(f)/SR)*.22+noise(.34,700,4000)*.6*np.abs(np.sin(PI2*4.2*t)))*np.clip((.34-t)/.05,0,1))
    one('cp',seq([(bell(79),0,.7),(bell(84),.09,.7)],1),.5); x,t=swp(300,1200,.3); one('resp',seq([(x*np.sin(np.pi*t/.3)*.4,0,1),(bell(84),.2,.5)],.8),.4); one('warn',seq([(mar(84,.1),0,1),(mar(84,.1),.12,1),(mar(84,.1),.24,1)],.5),.2); one('rev',seq([(tick(),i*.05,2.2) for i in range(5)]+[(tom(43),.25,1),(noise(.3,300,1800)*np.exp(-tt(.3)*14),.25,.7)],.7),.3)
    one('symgo',seq([(lead(72,.1),0,.9),(lead(79,.1),.1,.9),(lead(84,.22),.2,1)],.6),.3); x,t=swp(700,80,.7); one('drop',(x*.35+noise(.7,200,1600)*.6)*np.abs(np.sin(np.pi*t/.7))**.6)
    one('shot',seq([(kick(.8),0,1.2),(noise(.5,80,1400)*np.exp(-tt(.5)*11),0,1.1)],.8),.6); one('boom',seq([(kick(.7),0,1.4),(noise(.8,50,1100)*np.exp(-tt(.8)*7),0,1.3),(noise(.4,1200,6000)*np.exp(-tt(.4)*16),0,.5)],1.2),.8)
    t=tt(.8); one('splash',seq([(noise(.8,500,6500)*np.exp(-t*6)*np.minimum(1,t/.02),0,.9),(swp(500,120,.25)[0]*np.exp(-tt(.25)*12),0,.5)]+[(np.sin(PI2*(700+R.random()*900)*tt(.06)*(1+3*tt(.06)))*np.sin(np.pi*tt(.06)/.06)**2,.2+R.random()*.45,.25,R.random()-.5) for _ in range(12)],1),.3)
    one('gem',seq([(bell(88),0,.6),(bell(95),.05,.45)],.7),.3); one('gold',seq([(bell(76+n),i*.05,.6) for i,n in enumerate((0,4,7,12,16))],1.1),.6); one('pu',seq([(lead(60+n,.05),i*.05,.8) for i,n in enumerate((0,4,7,12,16,19))],.6),.3); one('big',seq([(brass(48,.35),0,1.2),(swp(90,420,.4)[0]*np.sin(np.pi*tt(.4)/.4)*.7,0,1)],.7),.4)
    one('win',seq([(brass(67+n,.12),a,1) for a,n in ((0,0),(.13,0),(.26,0),(.39,5))]+[(brass(72+n,.9),.52,.9) for n in (0,4,7,12)]+[(timp(36),.52,1),(crash(),.52,1)]+[(bell(84+n),.7+i*.07,.5) for i,n in enumerate((0,4,7,12,16))],2.6),1)
    one('lose',seq([(brass(62-n,.22 if i<3 else .7),i*.24,.8) for i,n in enumerate((0,1,2,5))],1.8),.6); one('coin',seq([(bell(83),0,.7),(bell(90),.06,.8)],.7),.2); one('level',seq([(bell(72+n),i*.06,.6) for i,n in enumerate((0,4,7,11,12,16,19))]+[(brass(72,.6),.42,.7),(brass(76,.6),.42,.6),(brass(79,.6),.42,.6)],1.9),.9)
    def cr(d,n,hi,up):
        b=np.zeros((2,int(d*SR))); t=tt(d); e=np.minimum(1,t/.18)*np.clip((d-t)/(d*.6),0,1)
        for c in (0,1): b[c]+=noise(d,500,3800)*e*.55
        for _ in range(n): u=tt(.35+R.random()*.7); f=(300+R.random()*hi)*(1+up*u/u[-1]); v=sum(np.sin(PI2*k*np.cumsum(f+9*np.sin(PI2*6*u))/SR)/k for k in (1,2,3,4,5)); add(b,flt(v*np.abs(np.sin(np.pi*u/u[-1]))**1.2,450,3000),R.random()*(d-1.05),.13,R.random()*1.6-.8)
        return b*.8
    one('cheer',cr(2.4,60,500,.35),.5); one('aww',cr(1.7,36,260,-.35),.5); one('ohh',cr(1.2,30,300,.1),.3)
    b=np.zeros((2,int(2.2*SR))); [add(b,noise(.03,900,6000)*np.exp(-tt(.03)*140),R.random()**1.3*2,.6*R.random(),R.random()*1.6-.8) for _ in range(380)]; one('clap',b,.3)
    one('tick',tick()*1.6); one('heart',seq([(kick(.75),0,1),(kick(.7),.17,.7)],.5)); t=tt(.28); one('pull',(np.sign(np.sin(PI2*np.cumsum(70+30*np.sin(PI2*11*t))/SR))*.0+noise(.28,250,1100)*np.abs(np.sin(PI2*19*t))*.8)*np.sin(np.pi*t/.28)); one('pullok',seq([(noise(.28,250,1100)*np.abs(np.sin(PI2*19*t))*np.sin(np.pi*t/.28),0,.9),(mar(79,.2),0,.9),(tom(48),0,.6)],.5),.2); one('miss',seq([(bass(44,.14),0,1)],.25)); one('step',noise(.05,300,1900)*np.exp(-tt(.05)*90)*.4)
    x,t=swp(180,520,.5,.8); one('whoosh',(noise(.5,400,4200)*np.sin(np.pi*t/.5)**2*.7+x*np.sin(np.pi*t/.5)**2*.12)); one('unlock',seq([(clap(),0,.6)]+[(bell(79+n),.08+i*.07,.6) for i,n in enumerate((0,5,9,12,17))],1.4),.7); one('pod',seq([(timp(36),0,1),(timp(36),.1,.6),(timp(43),.2,1.1)],1),.4)
    G=dict(move=.45,step=.4,click=.6,back=.6,land=.55,bump=.7,jump=.6,tick=.5,ice=.45,sit=.7,cheer=.8,aww=.75,ohh=.6,clap=.6,miss=.6,pull=.55)
    mk=np.zeros((2,int(.25*SR))); mk[:,int(.1*SR):int(.1*SR)+30]=.95; parts=[mk]; at=.25; idx={}
    for k,b in S.items(): b=b/np.abs(b).max()*.85*G.get(k,.9); n=b.shape[1]; e=np.minimum(1,np.arange(n)[::-1]/(.01*SR)); b=b*e; idx[k]=[round(at,4),round(n/SR,4)]; gap=np.zeros((2,int(.06*SR))); parts+=[b,gap]; at+=(n+gap.shape[1])/SR
    mp3(np.concatenate(parts,1),'sfx',112); return idx
def run(k):
    global R; kind,n=k; R=rg(sum(map(ord,n))); return kind,(SONGS[n]() if kind=='m' else amb(n) if kind=='a' else ('sfx',sfx()))
if __name__=='__main__':
    P=OUT+'index.json'; J=json.load(open(P)) if os.path.exists(P) else dict(m={},a={},s={}); J=dict(m=J['m'],a=J['a'],s=J['s']); al=[('m',k) for k in SONGS]+[('a',k) for k in ('crowd','sea','wind','lava','jungle')]+[('s','sfx')]; want=sys.argv[1:]; al=[a for a in al if not want or a[1] in want]
    with ProcessPoolExecutor() as ex:
        for kind,(n,v) in ex.map(run,al):
            if kind=='s': J['s']=v
            else: J[kind][n]=v
    json.dump(J,open(P,'w')); print({k:len(v) for k,v in J.items()})
