# Eigene Musik: Noten, Klänge und Abmischung vollständig aus diesem Skript. python musik.py <name> <ausgabe.wav>
import numpy as np, sys
from scipy.signal import lfilter, butter, fftconvolve
SR=44100; rg=np.random.default_rng(3)
def mt(n): return 440*2**((n-69)/12)
def env(n,a,d,s,r,hold): # Sekunden
    t=np.arange(n)/SR; e=np.minimum(1,t/max(a,1e-4)); e*=np.where(t>a,s+(1-s)*np.exp(-(t-a)/max(d,1e-4)),1); e*=np.where(t>hold,np.exp(-(t-hold)/max(r,1e-4)),1); return e
def lp(x,f,o=2): b,a=butter(o,min(.98,f/(SR/2))); return lfilter(b,a,x,axis=0)
def hp(x,f,o=2): b,a=butter(o,min(.98,f/(SR/2)),'high'); return lfilter(b,a,x,axis=0)
def bp(x,l,h): b,a=butter(2,[l/(SR/2),min(.98,h/(SR/2))],'band'); return lfilter(b,a,x,axis=0)
def saw(f,n,ph=0):
    t=(np.arange(n)*f/SR+ph)%1; d=f/SR; y=2*t-1; m=t<d; u=t[m]/d; y[m]-=u+u-u*u-1; m=t>1-d; u=(t[m]-1)/d; y[m]-=u*u+u+u+1; return y
def supersaw(f,n,det=.012,v=5): return np.stack([sum(saw(f*(1+det*(i-(v-1)/2)/(v/2)),n,rg.random())*(1-abs(((i-(v-1)/2)/(v/2))*.6*(1 if c else -1)*.5+ .0)) for i in range(v)) for c in (0,1)],1)/v
def sweep(x,f0,f1,tau): # Filterhuellkurve blockweise
    n=len(x); out=np.zeros_like(x); B=256; z=None
    for i in range(0,n,B):
        f=f1+(f0-f1)*np.exp(-(i/SR)/tau); b,a=butter(2,min(.95,max(40,f)/(SR/2)))
        if z is None: z=np.zeros((2,)+x.shape[1:])
        out[i:i+B],z=lfilter(b,a,x[i:i+B],axis=0,zi=z)
    return out
def kick(p=1): n=int(.42*SR); t=np.arange(n)/SR; f=48+150*np.exp(-t/.028)*p; y=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/.17); y[:120]+=rg.normal(0,.35,120)*np.linspace(1,0,120); return np.tanh(y*1.7)*.95
def snare(b=1): n=int(.32*SR); t=np.arange(n)/SR; y=bp(rg.normal(0,1,n),900,9000)*np.exp(-t/.085)*.9+np.sin(2*np.pi*190*t)*np.exp(-t/.06)*.6+np.sin(2*np.pi*335*t)*np.exp(-t/.035)*.3; return np.tanh(y*1.3)*b
def clap(): n=int(.35*SR); t=np.arange(n)/SR; e=sum(np.where(t>=q,np.exp(-(t-q)/.012),0) for q in(0,.011,.023))+np.where(t>=.03,np.exp(-(t-.03)/.09),0)*.8; return bp(rg.normal(0,1,n),900,5200)*e*.8
def hat(l=.03): n=int(min(.5,l*7)*SR); t=np.arange(n)/SR; return hp(rg.normal(0,1,n),7500)*np.exp(-t/l)*.5
def tom(f): n=int(.4*SR); t=np.arange(n)/SR; return np.sin(2*np.pi*np.cumsum(f*(1+.6*np.exp(-t/.05)))/SR)*np.exp(-t/.14)*.8
class Song:
    def __init__(s,bpm,bars): s.b=60/bpm; s.bars=bars; s.N=int((bars*4*s.b)*SR); s.tr={}
    def t(s,name):
        if name not in s.tr: s.tr[name]=np.zeros((s.N+SR*4,2))
        return s.tr[name]
    def put(s,name,beat,y,g=1,pan=0):
        i=int(beat*s.b*SR); T=s.t(name)
        if y.ndim==1: y=np.stack([y*np.sqrt((1-pan)/2)*1.414,y*np.sqrt((1+pan)/2)*1.414],1)
        e=min(len(T),i+len(y)); T[i:e]+=y[:e-i]*g
    def duck(s,names,beats,depth=.75,rel=.16):
        g=np.ones(s.N+SR*4); n=int(.32*SR); t=np.arange(n)/SR; c=1-depth*np.exp(-t/rel)
        for b in beats:
            i=int(b*s.b*SR); e=min(len(g),i+n); g[i:e]=np.minimum(g[i:e],c[:e-i])
        for k in names:
            if k in s.tr: s.tr[k]*=g[:,None]
    def mix(s,vol,rev={},dly={},out=None):
        ir=np.stack([rg.normal(0,1,int(2.2*SR))*np.exp(-np.arange(int(2.2*SR))/SR/.55) for _ in(0,1)],1); ir=lp(hp(ir,250),6500); ir/=np.sqrt((ir**2).sum(0)); M=np.zeros((s.N+SR*4,2)); W=np.zeros_like(M)
        for k,x in s.tr.items():
            M+=x*vol.get(k,1)
            if k in rev: W+=x*vol.get(k,1)*rev[k]
            if k in dly:
                d=int(s.b*.75*SR); y=x*vol.get(k,1)*dly[k]
                for q in range(4): i=d*(q+1); M[i:]+=(y[:-i] if q%2==0 else y[:-i,::-1])*.5**q
        M+=np.stack([fftconvolve(W[:,c],ir[:,c])[:len(M)] for c in(0,1)],1)*.9
        T=M[s.N:]; M=M[:s.N]; M[:len(T)]+=T[:s.N] # nahtlose Schleife
        lo=lp(M,140); hi=hp(M,2800); M=lo*.62+(M-lo)+hi*.9; M/=np.percentile(np.abs(M),99.7); M=np.tanh(M*1.12)*.86
        return M
def bass(f,l,kind='saw',c0=1400,c1=180,tau=.12):
    n=int((l+.08)*SR); y=saw(f,n)*.7+saw(f*1.004,n)*.5+np.sin(2*np.pi*f*np.arange(n)/SR)*.8
    if kind=='sq': y=np.sign(np.sin(2*np.pi*f*np.arange(n)/SR))*.6+np.sin(2*np.pi*f/2*np.arange(n)/SR)*.6
    if kind=='reese': y=saw(f,n)+saw(f*1.011,n)+saw(f*.989,n)+np.sin(2*np.pi*f*np.arange(n)/SR)*1.2; y*=.45
    return np.tanh(sweep(y,c0,c1,tau)*1.5)*env(n,.004,.3,.8,.03,l)
def pluck(f,l,c0=5000): n=int((l+.35)*SR); y=saw(f,n)*.5+saw(f*1.007,n,.3)*.5; return sweep(y,c0,300,.09)*env(n,.002,.22,.15,.09,l)
def pad(f,l,c=1500): n=int((l+1.2)*SR); y=supersaw(f,n,.016,5); return lp(y,c)*env(n,.35,.8,.8,.5,l)[:,None]
def lead(f,l,f0=None,c=3800):
    n=int((l+.3)*SR); t=np.arange(n)/SR; ff=np.full(n,f)*(1+.006*np.sin(2*np.pi*5.4*t)*np.minimum(1,t/.35))
    if f0: ff*=(f0/f)**np.exp(-t/.03)
    p=np.cumsum(ff)/SR; y=(2*(p%1)-1)*.5+(2*((p*1.006)%1)-1)*.5+np.sign(np.sin(np.pi*p))*.18; return lp(y,c)*env(n,.008,.4,.75,.1,l)
def gtr(f,l,mute=0): # verzerrte Quinte
    n=int((l+.1)*SR); y=saw(f,n)+saw(f*1.4983,n)*.8+saw(f*2.003,n)*.5; y=np.tanh(lp(hp(y,90),2600 if not mute else 1100)*6); return lp(y,4200)*env(n,.003,.09 if mute else 1.2,.15 if mute else .8,.04,l)*.6
def bell(f,l): n=int((l+1.4)*SR); t=np.arange(n)/SR; return (np.sin(2*np.pi*f*t+2.2*np.exp(-t/.25)*np.sin(2*np.pi*f*2.01*t))*np.exp(-t/.6))*.5
def ep(f,l): n=int((l+1)*SR); t=np.arange(n)/SR; return (np.sin(2*np.pi*f*t+1.1*np.exp(-t/.5)*np.sin(2*np.pi*f*t))+.25*np.sin(2*np.pi*f*7*t)*np.exp(-t/.05))*np.exp(-t/(.9))*env(n,.003,9,1,.15,l)*.5
def riser(l): n=int(l*SR); x=rg.normal(0,1,n); t=np.linspace(0,1,n); return hp(x,1500)*t**2.5*.4
def crash(): n=int(2.2*SR); t=np.arange(n)/SR; return hp(rg.normal(0,1,n),4500)*np.exp(-t/.6)*.4
CH={'m':(0,3,7),'M':(0,4,7),'m7':(0,3,7,10),'M7':(0,4,7,11),'s':(0,5,7)}
def drums(S,sec,style):
    k=[]
    for b in sec:
        fill=(b%8==7)
        if style=='four':
            for q in range(4): S.put('kick',b*4+q,K,1); k.append(b*4+q); S.put('hat',b*4+q+.5,HO,.55,.1)
            for q in(1,3): S.put('snare',b*4+q,CL,.8)
            for q in range(16): S.put('hat',b*4+q/4,H,.28+.14*(q%4==2),-.15)
        elif style=='rock':
            for q in(0,.75,2,2.5): S.put('kick',b*4+q,K,1); k.append(b*4+q)
            for q in(1,3): S.put('snare',b*4+q,SN,1)
            for q in range(8): S.put('hat',b*4+q/2,H if q%2 else HO,.5,.2)
        elif style=='dnb':
            for q in(0,2.5): S.put('kick',b*4+q,K,1); k.append(b*4+q)
            for q in(1,3): S.put('snare',b*4+q,SN,1.05)
            for q in range(16):
                S.put('hat',b*4+q/4,H,.4 if q%2==0 else .2,.15)
                if q in(7,10,15) : S.put('snare',b*4+q/4,SN,.16)
        elif style=='half':
            for q in(0,.75,2.75): S.put('kick',b*4+q,K,1); k.append(b*4+q)
            S.put('snare',b*4+2,SN,1); S.put('snare',b*4+2,CL,.5)
            for q in range(16): S.put('hat',b*4+q/4+(.03 if q%2 else 0),H,(.34 if q%4==0 else .2)*(1 if q%3 else 1.3),.2)
        elif style=='lofi':
            for q in(0,1.75,2.5): S.put('kick',b*4+q,K,.85); k.append(b*4+q)
            for q in(1,3): S.put('snare',b*4+q+.02,lp(SN,3800),.7)
            for q in range(8): S.put('hat',b*4+q/2+(.07 if q%2 else 0),H,.3,.2)
        if fill and style!='lofi':
            for i,q in enumerate((3,3.25,3.5,3.75)): S.put('snare',b*4+q,tom(180-28*i),.7,-.4+.27*i)
    return k
K,SN,CL,H,HO=kick(),snare(),clap(),hat(.022),hat(.09)
def build(name):
    global K
    P=dict( # bpm, Takte, Stil, Akkorde, Bassmuster, Farbe, Motiv (Schritt, Halbton relativ zu Grundton a-moll...)
      nachtschicht=(118,56,'four',[(45,'m'),(41,'M'),(48,'M'),(43,'M')],'okt',[(0,12,1.5),(1.5,15,.5),(2,14,1),(3,10,1),(4,12,1.5),(5.5,19,.5),(6,17,1.5),(7.5,15,.5)]),
      ideallinie=(174,80,'dnb',[(43,'m'),(39,'M'),(46,'M'),(41,'M')],'reese',[(0,19,2),(2,17,1),(3,15,1),(4,14,2),(6,15,1),(7,12,1)]),
      kaltstart=(142,64,'half',[(40,'m'),(40,'m'),(36,'M'),(38,'M')],'acid',[(0,12,.5),(.75,12,.25),(1.5,15,.5),(3,10,.75),(4,12,.5),(5.5,19,.5),(6.5,17,1)]),
      regenlicht=(104,48,'four',[(41,'M7'),(43,'M'),(40,'m7'),(45,'m7')],'okt',[(0,19,3),(3,16,1),(4,14,2.5),(6.5,12,1.5)]),
      gipfel=(152,72,'rock',[(40,'m'),(43,'M'),(38,'M'),(36,'M')],'rock',[(0,12,1),(1,15,1),(2,17,1.5),(3.5,19,.5),(4,17,2),(6,15,1),(7,14,1)]),
      hafen=(92,44,'half',[(38,'m7'),(34,'M7'),(41,'M7'),(36,'M')],'sub',[(0,14,2),(2.5,17,1),(4,12,2),(6.5,10,1)]),
      redline=(132,64,'four',[(42,'m'),(42,'m'),(38,'M'),(40,'M')],'acid',[(0,12,.75),(.75,12,.75),(1.5,15,.5),(2,17,1),(4,12,.75),(4.75,10,.75),(5.5,12,.5),(6,7,1.5)]),
      garage=(84,40,'lofi',[(41,'M7'),(40,'m7'),(38,'m7'),(43,'M')],'sub',[(0,16,1.5),(1.75,14,1),(4,12,1.5),(6,11,1)]))[name]
    bpm,bars,style,prog,bs,mot=P; S=Song(bpm,bars); A=bars//8 # Abschnitte zu 8 Takten: Intro, Teil A, Refrain, Bruecke, A, Refrain, Ausklang
    sec=lambda i:range(i*8,min(bars,(i+1)*8)); form={5:'iACbC',6:'iACbAC',7:'iACbACo',8:'iACAbACo',9:'iACAbCACo',10:'iACAbCAbCo'}[A]
    kb=[]
    for i,f in enumerate(form):
        full=f in'AC'
        if full: kb+=drums(S,sec(i),style); S.put('fx',i*32,crash(),.7)
        elif f in'io' and style!='lofi': kb+=drums(S,list(sec(i))[4:] if f=='i' else list(sec(i))[:4],style)
        elif style=='lofi': kb+=drums(S,sec(i),style)
        if f in'ib' and i+1<len(form): S.put('fx',(i+1)*32-8,riser(8*S.b),.7)
        for b in sec(i):
            n0,q=prog[b%4]; T=[n0+12+x for x in CH[q]]; L=4*S.b
            for j,x in enumerate(T): S.put('pad',b*4,pad(mt(x+(12 if j==0 else 0)),L,900 if f!='C' else 2300),.5)
            if f!='b' or style in('lofi','half'):
                if bs=='okt':
                    for e in range(8): S.put('bass',b*4+e/2,bass(mt(n0-(12 if n0>40 else 0)+(12 if e%2 else 0)),.42*S.b,'saw',1500 if full else 600),.8)
                elif bs=='reese':
                    for s0,l,o in((0,1.5,0),(1.5,1,0),(2.5,.5,12),(3,1,-2 if b%4==3 else 0)): S.put('bass',b*4+s0,bass(mt(n0-12+o),l*S.b*.95,'reese',1800,320,.25),.9)
                elif bs=='acid':
                    pat=[0,0,12,0,3,0,10,12,0,0,7,0,12,10,0,3]
                    for e in range(16):
                        if (e*7+b)%5!=0: S.put('bass',b*4+e/4,bass(mt(n0-12+pat[e]*(1 if e%2==0 else 0)),.2*S.b,'saw',900+2200*(.5+.5*np.sin(b*.4+e*.39))*(1.2 if full else .5),160,.07),.72)
                elif bs=='rock':
                    for e in range(8): S.put('bass',b*4+e/2,bass(mt(n0-12),.44*S.b,'saw',1100,240),.8)
                    if full:
                        m=f=='A'
                        for e in range(8):
                            if m or e in(0,3,6): S.put('gtr',b*4+e/2,gtr(mt(n0),(.42 if m else 1.4)*S.b,m),.55,-.55); S.put('gtr',b*4+e/2,gtr(mt(n0)*1.003,(.42 if m else 1.4)*S.b,m),.55,.55)
                else:
                    for s0,l in((0,1.4),(1.75,.6),(2.5,1.2)): S.put('bass',b*4+s0,bass(mt(n0-12),l*S.b,'sq',500,140),.8)
            if style in('lofi','half') or name=='regenlicht':
                for s0 in((0,1.5,3) if style!='half' else (0,2.5)):
                    for j,x in enumerate(T): S.put('ep',b*4+s0+j*.02,ep(mt(x+12),1.2*S.b),.32,-.3+.2*j)
            if f in'ACb' and style!='lofi':
                ar=[0,1,2,1,2,0,1,2]
                for e in range(16 if style in('four','half') else 8): d=.25 if style in('four','half') else .5; S.put('arp',b*4+e*d,pluck(mt(T[ar[e%8]%len(T)]+12+(12 if e%8>4 else 0)),d*.7*S.b,(1200 if f=='b' else 2600)+1800*np.sin(b*.39)**2),.34,.5*np.sin(e*1.3))
            if f=='C' or (f=='A' and b%8>=4 and style!='dnb') or (style=='lofi' and f!='i'):
                if b%2==0:
                    r0=prog[0][0]+(12 if prog[0][0]<43 else 0); mm=mot if (b//2)%2==0 else [(a,n+(0 if a<4 else -2 if (a+n)%2 else 3),l) for a,n,l in mot]; pr=None
                    sc=[0,2,3,5,7,8,10] if prog[0][1][0]=='m' else [0,2,4,5,7,9,11]
                    for a,n,l in mm:
                        n=min((o*12+z for o in range(3) for z in sc),key=lambda v:(abs(v-n),v)); y=(lead(mt(r0+n+12),l*S.b*.92,pr) if f=='C' and style not in('lofi','half') else bell(mt(r0+n+12),l*S.b) if style in('lofi','half') else pluck(mt(r0+n+12),l*S.b*.8)); S.put('lead',b*4+a,y,.5 if f=='C' else .34); pr=mt(r0+n+12)
    S.duck(['pad','bass','arp','ep'] if style=='four' else ['pad','bass'],kb,.72 if style=='four' else .5)
    if style=='lofi': S.put('fx',0,lp(hp(rg.normal(0,1,S.N),600),5000)*.02,1)
    return S.mix(dict(kick=.95,snare=.62,hat=.34,bass=.52,pad=.30,arp=.42,lead=.52,gtr=.42,ep=.8,fx=.4),rev=dict(snare=.10,pad=.35,arp=.25,lead=.28,ep=.3,fx=.4,gtr=.06),dly=dict(arp=.30,lead=.26))
if __name__=='__main__':
    M=build(sys.argv[1]); import wave
    w=wave.open(sys.argv[2],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(M,-1,1)*32000).astype('<i2').tobytes()); w.close(); print(sys.argv[1],round(len(M)/SR),'s rms',round(float(np.sqrt((M**2).mean())),3))
