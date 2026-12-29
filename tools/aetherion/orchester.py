#!/usr/bin/env python3
"""Aetherion – Orchester: spielt eigene Kompositionen (lieder.py) mit echten Instrumentenaufnahmen.
   Klänge: Versilian Studios Chamber Orchestra 2 Community Edition (VSCO-2-CE), CC0 1.0 – https://github.com/sgossner/VSCO-2-CE
   Aufruf: VSCO=/pfad/zu/vsco-2-ce python3 tools/aetherion/orchester.py [name …] → anmacha-quest-rpg/assets/music/*.mp3"""
import numpy as np, os, re, sys, glob, wave, subprocess
from scipy.signal import fftconvolve, butter, sosfilt, resample_poly
from numba import njit
SR=44100; VS=os.environ.get('VSCO','/home/claude/sgossner/vsco-2-ce'); HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'..','..','anmacha-quest-rpg','assets','music'); rng=np.random.default_rng(5)
NOTE=dict(c=0,d=2,e=4,f=5,g=7,a=9,b=11)
def midi(s):
    m=re.match(r'([a-gA-G])([#b]?)(-?\d)$',s); return NOTE[m[1].lower()]+(m[2]=='#')-(m[2]=='b')+12*(int(m[3])+1)
def rd(f):
    w=wave.open(f); n,ch,sw,sr=w.getnframes(),w.getnchannels(),w.getsampwidth(),w.getframerate(); b=w.readframes(min(n,sr*14))
    if sw==3: a=np.frombuffer(b,np.uint8).reshape(-1,3); x=((a[:,0].astype(np.int32)<<8)|(a[:,1].astype(np.int32)<<16)|(a[:,2].astype(np.int32)<<24))/2147483648.
    elif sw==2: x=np.frombuffer(b,'<i2')/32768.
    else: x=np.frombuffer(b,'<i4')/2147483648.
    x=x.reshape(-1,ch).mean(1) if ch>1 else x
    if sr!=SR: x=resample_poly(x,SR//100,sr//100)
    return x.astype(np.float32)
def f0(x,exp):
    """echte Tonhöhe (Halbtöne) in der Nähe der Beschriftung, Oktavfehler werden erkannt"""
    s=x[int(.25*SR):int(.25*SR)+16384] if len(x)>.7*SR else x[int(.03*SR):int(.03*SR)+8192]
    if len(s)<4096: return exp
    s=s*np.hanning(len(s)); F=np.fft.rfft(s,65536); ac=np.fft.irfft(np.abs(F)**2); ac/=ac[0]+1e-12; cand=[]
    for o in(-24,-12,0,12,24):
        f=440*2**((exp+o-69)/12)
        if f<25 or f>4500: continue
        L=SR/f; a,b=int(L*.965),int(L*1.036)+2
        if b>=len(ac)//2: continue
        k=max(1,a+int(ac[a:b].argmax())); d=ac[k-1]-2*ac[k]+ac[k+1]; kk=k+(np.clip(.5*(ac[k-1]-ac[k+1])/d,-1,1) if abs(d)>1e-9 else 0); cand.append((o,ac[k],69+12*np.log2(SR/kk/440)))
    if not cand: return exp
    top=max(c[1] for c in cand); return max((c for c in cand if c[1]>.82*top),key=lambda c:c[0])[2] # höchste Oktave mit fast gleicher Übereinstimmung
# Name: (Ordner, Muster, Lautstärke, Panorama, Hall, Art)
I=dict(
 vln=('Strings/Violin Section/susVib',None,1.0,-.45,.34,'sus'),vlnp=('Strings/Violin Section/Pizz',None,.9,-.4,.36,'hit'),vlns=('Strings/Violin Section/Spic',None,.9,-.42,.3,'hit'),vlnt=('Strings/Violin Section/Trem',None,.8,-.45,.36,'sus'),
 vla=('Strings/Viola Section/susvib',None,.95,.12,.34,'sus'),vlas=('Strings/Viola Section/spic',None,.85,.15,.3,'hit'),vlap=('Strings/Viola Section/pizz',None,.85,.15,.34,'hit'),
 vc=('Strings/Cello Section/susvib',None,1.0,.4,.32,'sus'),vcs=('Strings/Cello Section/spic',None,.95,.4,.28,'hit'),vcp=('Strings/Cello Section/pizzT',None,1.0,.38,.32,'hit'),vct=('Strings/Cello Section/trem',None,.85,.4,.34,'sus'),
 cb=('Strings/Solo Contrabass/SusVib',None,.95,.5,.26,'sus'),cbp=('Strings/Solo Contrabass/Pizz',None,1.0,.48,.26,'hit'),
 solo=('Strings/Solo Violin/Arco Vib',None,.95,-.18,.36,'sus'),harp=('Strings/Harp',None,1.0,-.62,.36,'ring'),piano=('Keys/Upright Piano','dyn',1.0,-.05,.26,'ring'),
 fl=('Woodwinds/Flute/susvib',None,.9,-.14,.38,'sus'),flx=('Woodwinds/Flute/expvib',None,.9,-.14,.38,'sus'),fls=('Woodwinds/Flute/stac',None,.8,-.14,.36,'hit'),ob=('Woodwinds/Oboe/Vib',None,.8,.1,.36,'sus'),cl=('Woodwinds/Clarinet/susLong',None,.85,-.06,.34,'sus'),cls=('Woodwinds/Clarinet/stac',None,.8,-.06,.34,'hit'),bn=('Woodwinds/Bassoon/vib',None,.85,.16,.32,'sus'),bns=('Woodwinds/Bassoon/stac',None,.85,.16,.3,'hit'),
 hn=('Brass/F Horn/sus',None,1.0,-.3,.42,'sus'),hns=('Brass/F Horn/stac',None,.95,-.3,.4,'hit'),tp=('Brass/Trumpet/sus',None,.8,.3,.36,'sus'),tpv=('Brass/Trumpet/susvib',None,.8,.3,.36,'sus'),tps=('Brass/Trumpet/stac',None,.8,.3,.34,'hit'),tb=('Brass/Tenor Trombone/sus',None,.85,.42,.34,'sus'),tbs=('Brass/Tenor Trombone/stac',None,.9,.42,.32,'hit'),tu=('Brass/Tuba/sus',None,.9,.46,.28,'sus'),
 glock=('Percussion/Glock',None,.5,-.5,.4,'ring'),mar=('Percussion/Marimba',None,.8,.35,.34,'ring'),xyl=('Percussion/Xylo',None,.55,.3,.34,'ring'))
P=dict(timp=None,bd=('VSCO 1 Percussion/drums/bass',),
 taiko=('VSCO 1 Percussion/drums/other/ethnic/giant/mallet',),tom=('VSCO 1 Percussion/drums/tenor/tenor_lower',),tomh=('VSCO 1 Percussion/drums/tenor/tenor_higher',),snare=('VSCO 1 Percussion/drums/snare/drum3_marching',),susp=('VSCO 1 Percussion/varMetal/Cymbals/susp',),clash=('VSCO 1 Percussion/varMetal/Cymbals/clash',),gong=('VSCO 1 Percussion/varMetal/Gong',),tri=('VSCO 1 Percussion/varMetal/triangle/1',),shk=("VSCO 1 Percussion/varWood/Camo's Shaker",),conga=('VSCO 1 Percussion/drums/other/ethnic/congo/open',),bongo=('VSCO 1 Percussion/drums/other/Bongos',))
class Inst:
    def __init__(s,n):
        d,flt,s.g,s.pan,s.wet,s.kind=I[n]; s.n=n; s.S={}; s.c={}; s.rr={}
        for f in sorted(glob.glob(f'{VS}/{d}/*.wav')):
            b=os.path.basename(f)
            if n=='piano':
                m=re.match(r'Player_dyn(\d)_rr1_(\d+)',b)
                if not m: continue
                note=21+2*int(m[2]); v=int(m[1])
            else:
                m=re.findall(r'(?:^|[_\- ])([A-G][#b]?)(-?\d)(?=[_\.\- ])',b)
                if not m: continue
                note=midi(m[0][0]+m[0][1]); mv=re.search(r'_v(\d)|_(pp|p|mp|mf|f|ff)[_\.]|_(quiet|soft|medium|loud|hard)',b); v=2
                if mv: v=int(mv[1]) if mv[1] else dict(pp=1,p=1,mp=1,mf=2,f=3,ff=4)[mv[2]] if mv[2] else dict(quiet=1,soft=1,medium=2,loud=3,hard=3)[mv[3]]
            s.S.setdefault(note,{}).setdefault(v,[]).append(f)
        s.keys=sorted(s.S); s.off={}; s.load={}
        # Oktavlage der Beschriftung einmal an mehreren Tönen messen
        t=[]; 
        for k in s.keys[len(s.keys)//4::max(1,len(s.keys)//5)][:5]: f=s.S[k][max(s.S[k])][0]; t.append(f0(s.raw(f),k)-k)
        s.shift=12*round(float(np.median(t))/12) if t else 0
        if n in('glock','xyl'): s.shift=s.shift if abs(s.shift)<=24 else 0
    def raw(s,f):
        if f not in s.load:
            x=rd(f); a=np.abs(x); pk=a.max()+1e-9; i=int(np.argmax(a>pk*(.02 if s.kind=='sus' else .04))); x=x[max(0,i-60):]; s.load[f]=x
        return s.load[f]
    def get(s,m,vel):
        ks=s.keys; k=min(ks,key=lambda q:(abs(q+s.shift-m)+(.4 if q+s.shift<m else 0))); L=s.S[k]; vs=sorted(L); v=vs[min(len(vs)-1,int(vel*len(vs)*.999))]; r=s.rr.get((k,v),0); s.rr[(k,v)]=r+1; f=L[v][r%len(L[v])]; key=(f,m)
        if key not in s.c:
            x=s.raw(f); 
            if f not in s.off: e=f0(x,k+s.shift)-(k+s.shift); s.off[f]=float(np.clip(e,-.7,.7)) if abs(e)<2 else 0.
            q=2**((m-(k+s.shift)-s.off[f])/12); n=int(len(x)/q)-2; p=np.arange(n)*q; i=p.astype(int); u=(p-i).astype(np.float32); y=x[i]*(1-u)+x[np.minimum(i+1,len(x)-1)]*u
            ref=np.sqrt(np.mean(y[int(.1*SR):int(1.2*SR)]**2))+1e-6 if s.kind=='sus' else np.abs(y).max()/3.2+1e-6; s.c[key]=(y*(.1/ref)).astype(np.float32)
        return s.c[key]
INS={}; PS={}
def inst(n): 
    if n not in INS: INS[n]=Inst(n)
    return INS[n]
def perc(n,v):
    if n not in PS:
        if n=='timp': PS[n]=[rd(f) for f in sorted(glob.glob(f'{VS}/Percussion/Timpani/*Hit*'))]
        else:
            fs=[f for f in sorted(glob.glob(f'{VS}/{P[n][0]}/*.wav')) if not re.search(r'scrape|FX|roll|cresc|click|rim|stick|buzz|flam|drag|wire|rapid',os.path.basename(f),re.I)]
            if n=='gong': fs=[f for f in fs if re.search('hit|mf|f_|_f|loud|medium',os.path.basename(f),re.I)] or fs
            q=[]
            for f in fs[:24]: x=rd(f); a=np.abs(x); i=int(np.argmax(a>a.max()*.05)); q.append(x[max(0,i-40):])
            q.sort(key=lambda x:np.sqrt(np.mean(x[:6000]**2))); PS[n]=q
    q=PS[n]; i=int(np.clip(v*len(q)*.95+rng.uniform(-1,1),0,len(q)-1)); x=q[i]; return x/(np.abs(x).max()+1e-9)*.55
TIMP={}
def timp(m):
    if not TIMP:
        for f in sorted(glob.glob(f'{VS}/Percussion/Timpani/*Hit*')): x=rd(f); a=np.abs(x); x=x[max(0,int(np.argmax(a>a.max()*.05))-40):]; F=np.abs(np.fft.rfft(x[2000:2000+32768]*np.hanning(len(x[2000:2000+32768])),131072)); fr=np.arange(len(F))*SR/131072; b=(fr>55)&(fr<200); p=69+12*np.log2(fr[b][F[b].argmax()]/440); TIMP.setdefault(round(p),(p,x))
    k=min(TIMP,key=lambda q:abs(q-m)); p,x=TIMP[k]; q=2**((m-p)/12); n=int(len(x)/q)-2; i=np.arange(n)*q; return np.interp(i,np.arange(len(x)),x)/np.abs(x).max()*.6
def ir(d=2.6,seed=1):
    r=np.random.default_rng(seed); n=int(d*SR); t=np.arange(n)/SR; o=[]
    for c in(0,1):
        x=np.zeros(n)
        for lo,hi,dec in((120,700,1.0),(700,2600,.85),(2600,7500,.5)): x+=sosfilt(butter(2,[lo/(SR/2),hi/(SR/2)],'band',output='sos'),r.normal(size=n))*10**(-3*t/(d*dec))
        x*=np.minimum(1,t/.018); 
        for k in range(9): i=int((.009+r.random()*.06)*SR); x[i]+=r.choice([-1,1])*(6-k*.5)
        o.append(x/np.sqrt((x**2).sum()))
    return o
IR=ir()
class Song:
    def __init__(s,name,bpm,bars,beats=4,loop=True,tail=0): s.name=name; s.bpm=bpm; s.b=60/bpm; s.beats=beats; s.loop=loop; s.L=int(round(bars*beats*s.b*SR)); s.N=s.L+(0 if loop else int(tail*SR)); s.dry=np.zeros((2,s.N),np.float32); s.wet=np.zeros((2,s.N),np.float32); s.ev=0
    def put(s,t,x,g,pan,wet):
        i=int(t*SR); 
        if s.loop: i%=s.N
        elif i<0: x=x[-i:]; i=0
        gl,gr=g*np.cos((pan+1)*np.pi/4)*1.2,g*np.sin((pan+1)*np.pi/4)*1.2; x=x[:s.N]; k=min(len(x),s.N-i)
        if k<=0: return
        for buf,w in((s.dry,1-wet*.55),(s.wet,wet*1.15)):
            buf[0,i:i+k]+=x[:k]*gl*w; buf[1,i:i+k]+=x[:k]*gr*w
            if s.loop and k<len(x): buf[0,:len(x)-k]+=x[k:]*gl*w; buf[1,:len(x)-k]+=x[k:]*gr*w
    def n(s,ins,t,m,d,v=.7,g=1.):
        """Ton: t und d in Schlägen"""
        q=inst(ins); s.ev+=1; m=int(m)+(0); y=q.get(m,v); T=t*s.b+rng.normal(0,.006); D=d*s.b; amp=q.g*g*(.28+.85*v)
        if q.kind=='sus':
            rel=.22 if ins not in('fl','ob','cl','tp','tpv') else .14; ln=int((D+rel*.7)*SR); pre=min(.05,.018+.03*(1-v)); T-=pre
            if ln>len(y): # zu kurze Aufnahme: weicher Bogenwechsel
                z=np.zeros(ln,np.float32); p=0; X=int(.18*SR); use=y[:int(len(y)*.86)]
                while p<ln:
                    c=use if p==0 else use[int(.12*SR):]; c=c[:ln-p].copy(); 
                    if p: a=min(X,len(c)); c[:a]*=np.sin(np.linspace(0,np.pi/2,a))
                    if p+len(c)<ln: a=min(X,len(c)); c[-a:]*=np.cos(np.linspace(0,np.pi/2,a))
                    z[p:p+len(c)]+=c; p+=max(1,len(c)-X)
                y=z
            y=y[:ln].copy(); r=min(int(rel*SR),len(y)//2); y[-r:]*=np.linspace(1,0,r)**1.4; a=min(int((.02+.05*(1-v))*SR),len(y)//3); y[:a]*=np.linspace(.15,1,a)
            if D>1.1: k=np.linspace(0,1,len(y)); y*=(.86+.22*np.sin(k*np.pi*.9)).astype(np.float32)
        else:
            mx={'hit':1.4,'ring':D+1.6 if ins=='harp' else D+.5}[q.kind]; ln=min(len(y),int(mx*SR)); y=y[:ln].copy(); r=min(int((.12 if q.kind=='hit' else .5)*SR),ln//2); y[-r:]*=np.linspace(1,0,r)**1.5
        s.put(T,y,amp,q.pan,q.wet)
    def d(s,n,t,v=.7,pan=0,m=None):
        x=timp(m) if n=='timp' else perc(n,v); s.put(t*s.b+rng.normal(0,.004),x[:int(5*SR)],(.25+.95*v)*{'timp':1.05,'bd':1.0,'taiko':1.1,'snare':.42,'susp':.34,'clash':.4,'gong':.6,'tri':.16,'shk':.24,'tom':.8,'tomh':.7,'conga':.5,'bongo':.45}[n],pan,.34)
    def render(s,lufs=-17):
        w=np.zeros_like(s.wet)
        for c in(0,1):
            h=IR[c]; r=fftconvolve(s.wet[c],h).astype(np.float32); w[c]+=r[:s.N]; e=r[s.N:]
            if s.loop: w[c][:len(e)]+=e[:s.N]
        y=s.dry+w*.62; y=np.stack([sosfilt(butter(2,32/(SR/2),'high',output='sos'),c) for c in y]); 
        if s.loop: pre=int(.4*SR); post=int(.5*SR); y=np.concatenate([y[:,-pre:],y,y[:,:post]],1)
        else: f=int(1.2*SR); y[:,-f:]*=np.linspace(1,0,f)
        k=sosfilt(butter(2,[180/(SR/2),6000/(SR/2)],'band',output='sos'),y.mean(0)); rms=np.sqrt(np.mean(k**2)); y*=10**(lufs/20)/rms*.8; y=np.tanh(y*1.05)/1.05 if np.abs(y).max()>.8 else y; y*=min(1,.95/np.abs(y).max())
        os.makedirs(OUT,exist_ok=True); p=os.path.join(OUT,s.name+'.mp3'); q=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-q:a','3.2','-write_xing','0','-map_metadata','-1',p],stdin=subprocess.PIPE); q.stdin.write(y.T.astype('<f4').tobytes()); q.stdin.close(); q.wait(); print(f'{s.name:12s} {s.L/SR:7.3f}s {s.ev:5d} Töne {os.path.getsize(p)/1e6:.2f} MB'); return s.L/SR
