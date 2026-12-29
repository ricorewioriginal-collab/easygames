#!/usr/bin/env python3
"""Aetherion – Kampf- und Zauberklänge: geschichtet aus echten Aufnahmen (VSCO-2-CE, CC0; Geräusche aus assets/sfx, CC0), mit Raumhall.
   Aufruf: VSCO=/pfad/zu/vsco-2-ce python3 tools/aetherion/klaenge.py [name …] → anmacha-quest-rpg/assets/sfx/k_*.mp3"""
import numpy as np, os, sys, glob, wave, subprocess
from scipy.signal import fftconvolve, butter, sosfilt, resample_poly
SR=44100; VS=os.environ.get('VSCO','/home/claude/sgossner/vsco-2-ce'); HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'..','..','anmacha-quest-rpg','assets','sfx'); rng=np.random.default_rng(11); MEM={}
def P(n,ml=9):   # Schlagwerk nach Namensanfang
    k='P'+n
    if k not in MEM:
        f=sorted(glob.glob(f'{VS}/Percussion/{n}*.wav')+glob.glob(f'{VS}/Percussion/*/{n}*.wav')+glob.glob(f'{VS}/Strings/*/*/{n}*.wav')+glob.glob(f'{VS}/Strings/*/{n}*.wav')); assert f,n
        MEM[k]=norm(dec(f[len(f)//2],ml))
    return MEM[k].copy()
def S(n):
    k='S'+n
    if k not in MEM: MEM[k]=norm(dec(os.path.join(OUT,n+'.mp3'),20))
    return MEM[k].copy()
def dec(f,ml): r=subprocess.run(['ffmpeg','-v','error','-i',f,'-t',str(ml),'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout; x=np.frombuffer(r,'<f4').copy(); i=np.argmax(np.abs(x)>.004*np.abs(x).max()); return x[max(0,i-60):]
norm=lambda x:x/(np.abs(x).max()+1e-9)
def ton(x,h):    # Tonhöhe in Halbtönen
    f=2**(h/12); n=int(len(x)/f); return np.interp(np.arange(n)*f,np.arange(len(x)),x)
def gleit(x,a,b): # Tonhöhe gleitet von a nach b
    n=len(x); u=np.linspace(0,1,n); f=2**((a+(b-a)*u)/12); pos=np.cumsum(f); pos=pos[pos<n-1]; return np.interp(pos,np.arange(n),x)
def fil(x,lo=None,hi=None):
    if lo: x=sosfilt(butter(2,lo,'high',fs=SR,output='sos'),x)
    if hi: x=sosfilt(butter(2,hi,'low',fs=SR,output='sos'),x)
    return x
def hue(x,a=.005,d=None,k=3.):  # Hüllkurve: Anstieg a, danach Abklingen über d Sekunden
    n=len(x); t=np.arange(n)/SR; e=np.minimum(1,t/max(a,1e-4)); 
    if d: e*=np.exp(-k*np.maximum(0,t-a)/d)
    return x*e
def cut(x,s,off=0): i=int(off*SR); y=x[i:i+int(s*SR)].copy(); q=min(len(y),int(.05*SR)); y[-q:]*=np.linspace(1,0,q); return y
rev=lambda x:x[::-1].copy()
def bauch(x,m,s): t=np.arange(len(x))/SR; return x*np.exp(-((t-m)/s)**2)
sat=lambda x,g=2.:np.tanh(x*g)/np.tanh(g)
IR=None
def raum(x,w=.25,l=1.4):
    global IR
    if IR is None or IR[0]!=l: n=int(l*SR); q=rng.standard_normal(n)*np.exp(-5.5*np.arange(n)/n); IR=(l,fil(q,180,6500)/np.sqrt((q**2).sum()))
    y=fftconvolve(x,IR[1]); z=np.zeros(len(y)); z[:len(x)]=x; return z+norm(y)*w*np.abs(x).max()
def mix(*L):     # (Zeit, Stärke, Klang)
    n=max(int(t*SR)+len(x) for t,g,x in L); o=np.zeros(n)
    for t,g,x in L: i=int(t*SR); o[i:i+len(x)]+=x*g
    return o
def save(n,x,mx=3.2,pk=.92):
    x=fil(x,28)[:int(mx*SR)]; q=min(len(x),int(.35*SR)); x[-q:]*=np.linspace(1,0,q)**1.5; x=sat(norm(x),1.25)*pk; p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','80k',os.path.join(OUT,n+'.mp3')],stdin=subprocess.PIPE); p.communicate(x.astype('<f4').tobytes()); print(n,round(len(x)/SR,2),'s')
BD=lambda h=0:ton(P('BDrumNewhit_v6'),h); GONG=lambda:P('gongHit_fff'); CY=lambda:P('susCymb1-hit_fff'); CR=lambda:P('susCymb1-cresc-Short'); GL=lambda n,h=0:ton(P('glock_medium_'+n),h); BT=lambda i=1:P(f'BellTree_Stroke{i}'); EX=lambda:S('explosion-1'); W=lambda o=0,s=2.:cut(S('wind'),s,o); ST=lambda o=0,s=2.:cut(S('storm'),s,o)
def gl(L,dt=.07,h=0): return mix(*[(i*dt,1-.03*i,cut(GL('C6',q+h),1.6)) for i,q in enumerate(L)])
F={}
def k(f): F[f.__name__]=f; return f
@k
def k_ladung(): c=rev(cut(ton(BT(1),-3),1.0)); return raum(mix((0,.6,c),(0,.5,cut(rev(cut(CY(),1.0)),1.0)),(.0,.35,hue(cut(ton(P('gongscrape_mf'),5),1.05),.8))),.3)
@k
def k_feuer1(): w=bauch(fil(ton(W(3,1.4),7),300,5200),.28,.2); return raum(mix((0,.8,w),(.3,1,hue(ton(EX(),5),.003,.7)),(.3,.7,hue(BD(3),.002,.4)),(.32,.45,hue(fil(ton(ST(4,1.4),9),900),.02,.7))),.2)
@k
def k_feuer2(): r=fil(ton(ST(2,3),-2),90,3800); r*=(.6+.4*np.abs(np.sin(np.arange(len(r))/SR*11+np.sin(np.arange(len(r))/SR*5)*2))); return raum(mix((0,.8,hue(sat(r,3),.18,2.2)),(.12,1,hue(EX(),.003,1.6)),(.1,.7,BD(-2)),(.5,.5,hue(ton(EX(),4),.003,.8)),(.85,.45,hue(ton(EX(),7),.003,.6))),.25)
@k
def k_feuer3(): return raum(mix((0,.55,cut(CR(),1.2)),(.0,.4,hue(gleit(W(1,1.4),-6,14),.9)),(1.0,1,EX()),(1.0,.9,BD(-5)),(1.02,.7,GONG()),(1.3,.6,hue(ton(EX(),-5),.01,1.6)),(1.0,.4,hue(ton(ST(3,2.4),-5),.05,1.6))),.35,2.)
@k
def k_eis1(): return raum(mix((0,.6,hue(gleit(fil(W(5,.7),1800),0,12),.2,.4)),(.16,.8,hue(fil(S('shieldBreak'),700),.001,.6)),(.16,.7,gl([12,19,16,24,21],.035)),(.18,.6,cut(ton(BT(3),6),.9)),(.17,.5,ton(P('Triangle6-Hit'),4))),.35)
@k
def k_eis2(): return raum(mix((0,.8,hue(fil(ton(ST(6,3),6),700,9000),.4,2.4)),(0,.5,hue(ton(W(6,2.6),9),.3,2.)),(.3,.6,hue(fil(S('bruch'),900),.002,1.3)),(.35,.55,cut(ton(BT(2),5),2)),(.6,.5,gl([24,19,21,16,12,9],.09)),(.95,.7,hue(fil(ton(S('shieldBreak'),-4),400),.001,.8)),(.95,.5,BD(1))),.4,2.)
@k
def k_blitz1(): return raum(mix((0,1,cut(sat(P('zap2'),4),.7)),(0,.9,hue(fil(ton(EX(),12),500),.001,.3)),(.02,.8,hue(P('timpsnaretenor_fff'),.001,.35)),(.05,.5,cut(ton(P('zap1'),4),.6)),(.08,.6,hue(EX(),.02,1.)),),.3)
@k
def k_blitz2(): return raum(mix((0,.4,cut(CR(),.6)),(.45,1,hue(EX(),.001,2.2)),(.45,.9,cut(sat(P('zap3'),4),1.)),(.45,.8,hue(P('timpsnaretenor_fff'),.001,.5)),(.62,.6,hue(ton(EX(),6),.001,.7)),(.9,.7,hue(P('timpsnaretenor_ff'),.001,.5)),(.9,.7,cut(sat(P('zap4'),4),.9)),(.95,.8,hue(ton(EX(),-6),.05,2.))),.35,2.2)
@k
def k_wind(): return raum(mix((0,1,bauch(fil(ton(W(2,1.),10),500,7000),.3,.17)),(.12,.6,bauch(ton(S('swing-1'),3),.2,.15)),(.3,.6,hue(fil(ton(W(8,.8),14),1500),.03,.35)),(.28,.35,cut(ton(P('Triangle3-Hit'),7),.6))),.2)
@k
def k_wirbel(): t=np.arange(int(2.6*SR))/SR; w=fil(ton(ST(1,3.6),4),200,5200)[:len(t)]; w*=.55+.45*np.sin(t*9+3*t*t); return raum(mix((0,1,hue(w,.5,2.4)),(.1,.6,hue(gleit(W(4,2.6),0,12),.7,2.2)),(.9,.5,hue(EX(),.03,1.)),(.2,.35,cut(P('vibraring'),1.8))),.3)
@k
def k_fels1(): return raum(mix((0,.7,hue(ton(S('slide-1'),-4),.05,.4)),(.22,1,hue(S('slam'),.001,.7)),(.22,.8,BD(-3)),(.24,.7,ton(S('harvestStone-1'),-7)),(.3,.6,ton(S('harvestStone-2'),-4)),(.42,.4,ton(S('harvestStone-1'),-1)),(.55,.3,ton(S('harvestStone-2'),2))),.15)
@k
def k_beben(): r=fil(ton(ST(3,3),-12),25,260); return raum(mix((0,1,hue(sat(r,4),.15,2.2)),(.1,.9,hue(ton(EX(),-7),.01,2.)),(.0,.7,BD(-7)),(.35,.8,BD(-5)),(.75,.8,BD(-8)),(.3,.5,ton(S('harvestStone-1'),-9)),(.55,.5,ton(S('harvestStone-2'),-8)),(.8,.5,hue(S('slam'),.001,.8)),(1.0,.4,ton(S('harvestStone-1'),-5))),.2)
@k
def k_licht1(): return raum(mix((0,.5,rev(cut(ton(P('Triangle6-Hit'),0),.4))),(.02,.4,hue(gleit(cut(P('vibraring'),.6),0,10),.3)),(.36,.8,gl([12,19,24],.02)),(.36,.8,cut(ton(BT(1),3),1.2)),(.36,.7,hue(fil(EX(),500),.001,.4)),(.38,.5,cut(ton(CY(),5),1.4))),.45,2.)
@k
def k_licht2(): c=[hue(ton(cut(P('vibraring'),2.6),h),.3,2.4) for h in(0,4,7,12)]; return raum(mix((0,.5,cut(CR(),1.)),*[(.1,.35,x) for x in c],(.9,.9,GONG()),(.9,.9,BD(-2)),(.9,.7,EX()),(.92,.7,gl([0,4,7,12,16,19,24,28],.06)),(.95,.6,cut(BT(2),2))),.5,2.6)
@k
def k_dunkel1(): return raum(mix((0,.8,hue(gleit(cut(P('alien1_ff'),1.2),0,-9),.06,.9)),(.25,.7,hue(ton(P('bassdrum_rub1'),-5),.05,.8)),(.32,.8,BD(-6)),(.3,.5,hue(fil(gleit(W(6,1.),0,-12),None,1800),.02,.8))),.35,2.)
@k
def k_dunkel2(): return raum(mix((0,.8,cut(rev(cut(ton(GONG(),-4),1.1)),1.1)),(0,.6,hue(ton(cut(P('alien2_f'),2.4),-7),.5,2.)),(1.05,1,hue(ton(EX(),-9),.002,1.8)),(1.05,.9,BD(-9)),(1.08,.7,hue(ton(cut(P('alien3_f'),2),-5),.02,1.4)),(1.1,.5,hue(ton(P('gongscrape_mf'),-7),.05,1.6))),.45,2.6)
@k
def k_heil1(): return raum(mix((0,.8,gl([0,4,7,12],.09)),(.05,.5,cut(ton(BT(4),2),1.4)),(.1,.3,hue(cut(P('vibraring'),1.6),.3,1.2))),.5,2.)
@k
def k_heil2(): return raum(mix((0,.8,gl([0,4,7,11,12,16,19,24],.085)),(.0,.4,hue(cut(P('vibraring'),2.4),.4,2.)),(.0,.35,hue(ton(cut(P('vibraring'),2.4),7),.5,2.)),(.3,.6,cut(ton(BT(1),0),2.)),(.7,.4,ton(P('Triangle6-Hit'),0))),.55,2.6)
@k
def k_erweck(): return raum(mix((0,.6,cut(CR(),1.1)),(.1,.35,hue(gleit(cut(P('vibraring'),1.),-12,0),.6)),(.95,.8,gl([0,7,12,16,19,24,28,31],.055)),(.95,.7,cut(BT(2),2)),(.95,.6,cut(CY(),2)),(.95,.5,BD(0))),.55,2.6)
@k
def k_auf(): return raum(mix((0,.8,gl([0,5,7,12,17],.055)),(0,.6,bauch(ton(W(3,.9),8),.3,.2)),(.02,.6,hue(P('timpsnare_mf'),.001,.3)),(.25,.6,BD(4)),(.27,.35,cut(ton(CY(),7),.8))),.3)
@k
def k_ab(): return raum(mix((0,.7,gl([12,8,5,1,-4],.075,-7)),(0,.7,hue(gleit(cut(P('alien1_pp'),1.2),2,-9),.05,1.)),(.3,.6,BD(-6))),.35)
@k
def k_schild(): return raum(mix((0,.7,ton(P('Anvil_Hit1_v3'),-5)),(0,.6,ton(P('BrakeDrum1_Hammer_v3'),-7)),(.0,.6,BD(0)),(.05,.45,hue(cut(P('vibraring'),1.6),.05,1.2)),(.08,.4,cut(ton(BT(3),-2),1.2))),.4,1.8)
@k
def k_schlaf(): return raum(mix((0,.8,gl([7,4,0,7,4,0],.24,-5)),(.1,.35,hue(cut(P('vibraring'),2.4),.6,2.))),.6,2.6)
@k
def k_gift(): b=[(i*.07+rng.random()*.03,.4+.4*rng.random(),ton(P('LogDrumHi_MedM_v2' if i%2 else 'LogDrumLo_MedM_v2'),rng.integers(-7,6))) for i in range(9)]; return raum(mix((0,.8,hue(S('splash'),.01,.7)),(0,.5,hue(gleit(cut(P('alien1_pp'),1.),0,-6),.05,.8)),*b),.2)
@k
def k_meteor(): p=gleit(fil(W(2,1.5),400,6000),16,-10); return raum(mix((0,.8,hue(p,.2)),(0,.4,hue(gleit(cut(P('Triangle3-Roll'),1.3),7,-12),.4)),(1.05,1,EX()),(1.05,1,BD(-6)),(1.07,.8,GONG()),(1.3,.6,hue(ton(EX(),4),.002,.9)),(1.55,.5,hue(ton(EX(),7),.002,.7)),(1.1,.5,gl([24,19,16,12,7,4],.08))),.4,2.4)
@k
def k_zeit(): return raum(mix(*[(i*.16*(1+i*.12),.8,ton(P('Claves1_Hit_v3'),-i*2)) for i in range(7)],(0,.6,rev(cut(ton(GONG(),3),1.3))),(1.25,.8,hue(ton(GONG(),-7),.01,1.6)),(.2,.35,hue(gleit(cut(P('vibraring'),2.),0,-12),.3,1.8))),.45,2.4)
@k
def k_hieb(): return raum(mix((0,.8,ton(S('swing-1'),1)),(.06,.8,hue(ton(P('Anvil_Hit1_v2'),4),.001,.25)),(.06,.7,hue(S('heavy1'),.001,.35)),(.05,.5,hue(fil(ton(CY(),9),2500),.001,.25))),.12)
@k
def k_wucht(): return raum(mix((0,.6,ton(S('swing-2'),-5)),(.08,1,hue(S('slam'),.001,.8)),(.08,.9,BD(-4)),(.08,.6,hue(ton(P('BrakeDrum1_Hammer_v3'),-10),.001,.5)),(.12,.5,ton(S('harvestStone-1'),-6))),.18)
@k
def k_stich(): return raum(mix((0,.8,bauch(ton(S('swing-1'),8),.1,.08)),(.08,.8,hue(ton(S('clash1'),5),.001,.3)),(.08,.6,hue(S('hit2'),.001,.2)),(.09,.4,hue(ton(P('Triangle3-Hit'),5),.001,.5))),.15)
@k
def k_pfeil(): return raum(mix((0,.8,S('bow')),(.05,.6,bauch(ton(W(3,.5),16),.1,.08)),(.16,.9,hue(ton(S('knock'),5),.001,.2)),(.16,.6,hue(S('hit1'),.001,.2))),.12)
@k
def k_krit(): return raum(mix((0,1,hue(S('heavy2'),.001,.5)),(0,.9,BD(2)),(0,.8,hue(CY(),.001,.6)),(0,.6,hue(P('timpsnaretenor_fff'),.001,.3)),(.03,.5,gl([24,31],.03)),(.02,.5,hue(ton(EX(),7),.001,.5))),.25)
@k
def k_lied(): return raum(mix((0,.5,cut(CR(),1.2)),(0,.8,gl([0,2,4,7,9,12,14,16],.13)),*[(.2,.32,hue(ton(cut(P('vibraring'),3),h),.4,2.8)) for h in(0,4,7,14)],(1.15,1,GONG()),(1.15,.9,BD(-3)),(1.15,.7,EX()),(1.2,.8,gl([12,16,19,24,28,31,36],.05)),(1.2,.6,cut(BT(2),2))),.55,2.8)
if __name__=='__main__':
    for n in(sys.argv[1:] or list(F)): save(n,F[n](),4.2 if n in('k_lied','k_licht2','k_meteor','k_feuer3','k_dunkel2') else 3.)
