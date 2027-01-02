"""Aetherion – Bestiarium. Blick +Z, Meter. Knochennamen steuern die Bewegung in js/monster.js
   (fl/fr/bl/br = Beine, al/ar = Arme, ll/lr = Zweibeiner, wl/wr = Flügel, tail, neck, head, jaw, s0… = Gliederbeine, t0… = Tentakel)."""
from monster import *
import math
S,Co,PI=math.sin,math.cos,math.pi

def quad(m,H,L,W,col,belly,leg,lr=.06,foot=None,claw='#2a2420',hoof=False,sp=.8):
    """Vierbeiner-Beine: H Schulterhöhe, L halbe Länge, W halbe Breite"""
    for n,z in(('f',L*sp),('b',-L*sp)):
        for g,s in((1,'l'),(-1,'r')):
            a=n+s; hip=(g*W*.8,H*.92,z); knee=(g*W*1.05,H*.48,z+(.05 if n=='f' else .1)*H); ft=(g*W*1.0,H*.07,z+(.04 if n=='f' else -.02)*H)
            m.bone(a+'1','body',hip); m.bone(a+'2',a+'1',knee)
            m.cap(hip,knee,lr*(1.75 if n=='b' else 1.45),lr,leg,a+'1',L='hair'); m.cap(knee,ft,lr*.95,lr*.72,leg,a+'2',L='hair')
            m.ell((ft[0],H*.05,ft[2]+lr*.6),(lr*1.0,lr*.72,lr*1.35),foot or leg,a+'2',L='leather')
            if not hoof:
                for k in(-1,0,1): m.horn([(ft[0]+k*lr*.55,H*.07,ft[2]+lr*1.5),(ft[0]+k*lr*.6,H*.05,ft[2]+lr*2.1),(ft[0]+k*lr*.6,.004,ft[2]+lr*2.4)],lr*.24,claw,a+'2')

@mon
def wolf():
    m=Mon('wolf','quad',.026,.09,rough=.006); f,b,d='#5b6472','#b8bcc4','#39414e'
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.78,0)); m.bone('neck','body',(0,.92,.42)); m.bone('head','neck',(0,1.08,.62)); m.bone('jaw','head',(0,1.0,.68)); m.bone('tail1','body',(0,.86,-.5)); m.bone('tail2','tail1',(0,.8,-.8))
    m.ell((0,.84,.26),(.22,.27,.32),f,'body',L='hair'); m.ell((0,.82,-.12),(.17,.2,.34),f,'body',L='hair'); m.ell((0,.84,-.4),(.18,.22,.24),f,'body',L='hair'); m.ell((0,.68,.1),(.14,.1,.4),b,'body',L='hair')
    m.cap((0,.95,.38),(0,1.1,.62),.2,.13,d,'neck',L='hair'); m.ell((0,1.13,.68),(.135,.125,.16),f,'head',L='hair'); m.cap((0,1.1,.78),(0,1.06,1.0),.085,.05,b,'head',L='hair',k=.05); m.cap((0,1.02,.74),(0,.99,.94),.055,.032,b,'jaw',L='hair',k=.015); m.ball((0,1.09,1.045),(.032,.024,.024),'#120c10','head')
    m.cap((0,.88,-.52),(0,.84,-.8),.075,.11,d,'tail1',L='hair'); m.cap((0,.84,-.8),(0,.72,-1.1),.11,.03,b,'tail2',L='hair')
    quad(m,.8,.44,.17,f,b,f,.062)
    for g in(1,-1):
        m.cap((g*.075,1.22,.64),(g*.11,1.38,.6),.05,.012,d,'head',L='hair',k=.03); m.eye((g*.068,1.15,.805),.026,'#ffcf4a','head',(g*.35,.05,1),slit=True)
        for z in(.84,.9,.96): m.horn([(g*(.05-(z-.84)*.12),1.04,z),(g*(.05-(z-.84)*.12),.985,z+.008)],.011,'#f4ecd8','head',.001,5)
    for i in range(9): z=.5-i*.11; m.horn([(0,1.03-.0*i-(.02*i if i<4 else .07),z),(0,1.17-.025*i,z-.08),(0,1.2-.032*i,z-.18)],.045,d,'neck' if i<1 else 'body',.003,6,'hair',flat=.5)
    m.build()

@mon
def boar():
    m=Mon('boar','quad',.03,.1,rough=.009); f,b,d='#6b4a34','#8f6a4a','#3a2620'
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.75,0)); m.bone('head','body',(0,.86,.55)); m.bone('jaw','head',(0,.72,.65)); m.bone('tail1','body',(0,.86,-.62))
    m.ell((0,.86,.2),(.33,.38,.42),f,'body',L='hair'); m.ell((0,.78,-.3),(.29,.31,.38),f,'body',L='hair'); m.ell((0,.56,0),(.22,.12,.45),b,'body',L='hair')
    m.ell((0,.84,.62),(.23,.24,.27),f,'head',L='hair'); m.cap((0,.78,.8),(0,.7,1.04),.14,.1,b,'head'); m.cap((0,.7,.76),(0,.62,.96),.09,.06,b,'jaw',k=.02); m.ell((0,.71,1.09),(.105,.085,.035),'#c98a7a','head',k=.02)
    for g in(1,-1):
        m.ball((g*.038,.71,1.125),(.017,.026,.01),'#2a1410','head'); m.eye((g*.125,.92,.8),.026,'#ff8a3a','head',(g*.6,.1,1)); m.cap((g*.15,1.02,.55),(g*.25,1.12,.5),.06,.015,d,'head',L='hair',k=.03)
        m.horn([(g*.1,.68,.92),(g*.21,.69,1.03),(g*.23,.83,1.09),(g*.17,.95,1.06)],.036,'#efe3c4','jaw',.003,8)
    quad(m,.62,.46,.24,f,b,d,.075,hoof=True); m.horn([(0,.88,-.66),(0,.8,-.76),(.03,.68,-.76)],.02,d,'tail1',.012)
    for i in range(12): z=.62-i*.1; m.horn([(0,1.05+.13*S(min(i,7)/7*PI*.8),z),(0,1.22+.14*S(min(i,7)/7*PI*.8),z-.07),(0,1.26+.13*S(min(i,7)/7*PI*.8),z-.17)],.05,d,'head' if i<1 else 'body',.004,6,'hair',flat=.45)
    m.build()

@mon
def slime():
    m=Mon('slime','slime',.036,.2,rough=.0); c='#4fc08d'; m.meta['size']=1.2
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.05,0)); m.bone('head','body',(0,.55,0))
    m.ell((0,.36,0),(.62,.42,.58),c,'body',L='plain',ro=.08); m.ell((0,.66,.02),(.4,.32,.38),c,'head',L='plain',ro=.08); m.cap((0,.9,0),(.05,1.18,-.07),.12,.02,'#8ae8bd','head',L='plain',ro=.08); m.ell((0,.07,0),(.76,.11,.72),'#2f8f68','body',L='plain',ro=.1)
    for a,r in((.8,.62),(2.4,.66),(4,.6),(5.3,.64)): m.ell((S(a)*r,.09,Co(a)*r),(.17,.1,.17),'#3aa87a','body',L='plain',ro=.08)
    for g in(1,-1): m.eye((g*.15,.68,.345),.075,'#1f3b5a','head',(g*.2,.05,1))
    m.ell((0,.54,.4),(.12,.05,.1),'#1c5a48','head',L='plain',k=-.0,cut=True)
    for q in((.2,.42,.42),(-.3,.3,.38),(.35,.62,.1)): m.ball(q,.05,'#c8ffe4','body',m=-.3)
    m.build()

@mon
def spider():
    m=Mon('spider','spider',.026,.05,rough=.006); f,d='#3b2f46','#241b2d'
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.5,0)); m.bone('head','body',(0,.52,.28)); m.bone('tail1','body',(0,.58,-.2))
    m.ell((0,.5,.05),(.2,.15,.24),f,'body',L='hair'); m.ell((0,.52,.34),(.16,.14,.16),f,'head',L='hair'); m.ell((0,.7,-.48),(.36,.32,.42),d,'tail1',L='hair',rot=(.25,0,0))
    for i,(x,y,r) in enumerate(((.05,.6,.032),(.12,.58,.024),(.035,.53,.02),(.1,.51,.017))):
        for g in(1,-1): m.ball((g*x,y,.46-(x*.4)),r,'#ff4a5a','head',m=-.7)
    for g in(1,-1): m.cap((g*.06,.46,.44),(g*.07,.38,.52),.045,.035,d,'head',k=.02); m.horn([(g*.07,.38,.53),(g*.065,.28,.56),(g*.035,.2,.53)],.024,'#120c14','head',.002)
    n=0
    for g in(1,-1):
        for i,a in enumerate((.55,1.15,1.8,2.45)):
            dx,dz=S(a)*g,Co(a); A=(dx*.16,.5,dz*.16+.05); K=(dx*.56,.98-.05*i,dz*.56+.05); F=(dx*.98,.02,dz*1.0+.05); s='s%d'%n; n+=1; m.bone(s,'body',A); m.bone(s+'b',s,K)
            m.cap(A,K,.05,.036,f,s,L='hair',k=.03); m.cap(K,(dx*.8,.5,dz*.82+.05),.042,.03,d,s+'b',L='hair',k=.02); m.horn([(dx*.8,.5,dz*.82+.05),(dx*.9,.24,dz*.93+.05),F],.03,'#17101c',s+'b',.004)
    for z,w in((-.3,.09),(-.48,.13),(-.66,.09)): m.ell((0,.98-.3*(abs(z+.45)),z),(w,.05,.055),'#d8486a','tail1',L='plain',ro=.3,k=.02)
    m.build()

@mon
def bat():
    m=Mon('bat','fly',.022,.05,rough=.005); f,d='#4a3a5c','#2c2238'; m.meta['fly']=1.0
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.5,0)); m.bone('head','body',(0,.66,.1)); m.bone('wl','body',(.13,.6,0)); m.bone('wr','body',(-.13,.6,0)); m.bone('wl2','wl',(.55,.78,0)); m.bone('wr2','wr',(-.55,.78,0))
    m.ell((0,.48,0),(.17,.23,.16),f,'body',L='hair'); m.ell((0,.5,.08),(.11,.15,.1),'#8a7a9a','body',L='hair'); m.ell((0,.76,.09),(.15,.14,.14),f,'head',L='hair'); m.ell((0,.71,.21),(.075,.055,.06),'#8a6a7a','head',k=.03)
    for g,s in((1,'l'),(-1,'r')):
        m.cap((g*.08,.86,.06),(g*.17,1.1,.02),.06,.01,d,'head',L='hair',k=.03); m.eye((g*.065,.79,.205),.03,'#ffb02a','head',(g*.3,0,1),slit=True); m.horn([(g*.028,.68,.25),(g*.026,.61,.255)],.012,'#fff6e2','head',.001)
        m.wing((g*.1,.62,-.02),[(g*.5,.98,0),(g*1.15,1.0,-.04),(g*1.1,.5,-.1)],'#6b3a52','w'+s,d); m.wing((g*.1,.58,-.03),[(g*1.1,.5,-.1),(g*.72,.22,-.1),(g*.18,.3,-.04)],'#5c3148','w'+s,d); m.horn([(g*.5,.98,0),(g*.52,1.08,.03),(g*.48,1.14,.06)],.018,'#e8dcc4','w'+s)
        for k in(-1,1): m.horn([(g*.07+k*.025,.27,.02),(g*.07+k*.03,.2,.05),(g*.07+k*.03,.15,.03)],.014,'#1a1420','body')
    m.build()

@mon
def beetle():
    m=Mon('beetle','spider',.03,.06); f,d='#2f6a5c','#1c2a30'
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.45,0)); m.bone('head','body',(0,.42,.5))
    m.ell((0,.52,-.12),(.5,.42,.6),f,'body',L='plate',m=.55,ro=.25); m.ell((0,.28,0),(.42,.18,.56),d,'body'); m.ell((0,.5,.42),(.36,.28,.22),d,'body',L='plate',m=.5,ro=.3); m.ell((0,.4,.64),(.2,.17,.17),d,'head',L='plate',m=.4,ro=.3)
    m.box((0,.98,-.2),(.012,.2,.7),.004,f,'body',k=-.0); m.pr[-1]=m.pr[-1][:-1]+(True,)
    m.horn([(0,.5,.72),(0,.66,.95),(0,.95,1.1),(0,1.2,1.02)],.085,'#17222a','head',.02,9,'plain',.4,.25); m.horn([(0,.95,1.1),(.1,1.08,1.2),(.16,1.2,1.18)],.04,'#17222a','head',.004,7,m=.4); m.horn([(0,.95,1.1),(-.1,1.08,1.2),(-.16,1.2,1.18)],.04,'#17222a','head',.004,7,m=.4)
    n=0
    for g in(1,-1):
        m.eye((g*.13,.45,.76),.035,'#ffd24a','head',(g*.6,.1,1),glow=True); m.horn([(g*.06,.32,.78),(g*.12,.29,.92),(g*.03,.27,.98)],.028,'#17222a','head')
        for i,a in enumerate((.8,1.57,2.3)):
            dx,dz=S(a)*g,Co(a); A=(dx*.36,.3,dz*.4); K=(dx*.74,.46,dz*.74); F=(dx*.95,.01,dz*.98); s='s%d'%n; n+=1; m.bone(s,'body',A); m.bone(s+'b',s,K); m.cap(A,K,.07,.05,d,s,L='plate',m=.3,k=.03); m.horn([K,(dx*.88,.25,dz*.88),F],.05,'#17222a',s+'b',.008,7,m=.3)
    for x,z in((.2,-.2),(-.2,-.2),(.24,-.5),(-.24,-.5),(.18,.08),(-.18,.08)): m.ball((x,.52+.42*math.sqrt(max(0,1-(x/.5)**2-((z+.12)/.6)**2))-.02,z),(.07,.03,.08),'#e2b84a','body',m=.7,ro=.2)
    m.build()

@mon
def shroom():
    m=Mon('shroom','hop',.028,.08,rough=.004); m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.12,0)); m.bone('head','body',(0,.6,0))
    m.cap((0,.18,0),(0,.62,0),.27,.2,'#e8d9bd','body'); m.ell((0,.74,0),(.62,.34,.62),'#b8433a','head',L='leather',ro=.4,k=.05); m.ell((0,.55,0),(.62,.12,.62),'#f0e0c4','head',cut=True,k=-.03); m.ell((0,.62,0),(.5,.06,.5),'#dcc6a0','head',L='hair')
    for a,e,r in((.3,.9,.1),(1.5,.55,.13),(2.7,.8,.11),(3.9,.5,.14),(5.1,.75,.12),(0,1.5,.12)): m.ell((S(a)*Co(e)*.6,.74+S(e)*.335,Co(a)*Co(e)*.6),(r,r*.45,r),'#fbeed2','head',rot=(0,a,0),k=.02)
    for g in(1,-1): m.eye((g*.095,.44,.215),.046,'#5a2a1a','body',(g*.2,0,1)); m.ell((g*.17,.06,.08),(.13,.07,.17),'#c9b48e','body'); m.cap((g*.24,.36,.02),(g*.38,.24,.1),.055,.05,'#e8d9bd','body')
    m.ell((0,.32,.25),(.07,.03,.06),'#5a2a22','body',cut=True,k=-.01); m.build()

@mon
def treant():
    m=Mon('treant','biped',.04,.1,rough=.02,grain=.8); f,d,l='#6a4c34','#46321f','#5e8f3c'; m.meta['size']=1.5
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.8,0)); m.bone('head','body',(0,1.5,.05))
    m.cap((0,.55,0),(0,1.55,0),.36,.3,f,'body',L='hair'); m.cap((0,1.5,.02),(0,2.0,-.02),.31,.22,f,'head',L='hair')
    for g,s in((1,'l'),(-1,'r')):
        m.bone('l'+s+'1','body',(g*.2,.6,0)); m.bone('l'+s+'2','l'+s+'1',(g*.26,.32,.03)); m.cap((g*.2,.6,0),(g*.27,.3,.03),.18,.14,f,'l'+s+'1',L='hair'); m.cap((g*.27,.3,.03),(g*.29,.08,.06),.14,.16,d,'l'+s+'2',L='hair')
        for a in(-.7,0,.7,2.2): m.horn([(g*.29+S(a)*.08,.1,.06+Co(a)*.1),(g*.29+S(a)*.24,.06,.06+Co(a)*.27),(g*.29+S(a)*.36,.005,.06+Co(a)*.42)],.065,d,'l'+s+'2',.008,6,'hair',ro=.9)
        m.bone('a'+s+'1','body',(g*.34,1.38,0)); m.bone('a'+s+'2','a'+s+'1',(g*.72,1.05,.12)); m.cap((g*.3,1.4,0),(g*.72,1.05,.12),.13,.1,f,'a'+s+'1',L='hair'); m.cap((g*.72,1.05,.12),(g*.82,.56,.34),.1,.13,d,'a'+s+'2',L='hair')
        for k in(-1,0,1): m.horn([(g*.82+k*.06,.52,.36),(g*.84+k*.12,.34,.44),(g*.82+k*.12,.2,.38)],.045,d,'a'+s+'2',.006,6,'hair',ro=.9)
        m.eye((g*.11,1.72,.24),.05,'#ffd84a','head',(g*.2,0,1),glow=True); m.ell((g*.11,1.72,.27),(.085,.06,.09),d,'head',cut=True,k=-.02)
        m.horn([(g*.12,1.95,0),(g*.36,2.25,0),(g*.38,2.6,.05)],.07,d,'head',.012,7,'hair',ro=.9); m.horn([(g*.28,2.15,0),(g*.56,2.28,-.05),(g*.72,2.5,-.05)],.05,d,'head',.01,7,'hair',ro=.9)
    m.ell((0,1.5,.3),(.17,.055,.12),'#1a0f08','head',cut=True,k=-.02)
    for i,(x,y,z,r) in enumerate(((0,2.35,-.05,.42),(.42,2.55,0,.32),(-.42,2.5,0,.34),(.7,2.4,-.05,.24),(-.68,2.38,-.05,.24),(0,2.75,-.02,.28),(.2,2.2,-.3,.3),(-.25,2.2,-.28,.3))): m.ell((x,y,z),(r,r*.72,r),['#5e8f3c','#74a848','#4d7a34'][i%3],'head',L='hair',k=.04,ro=.95)
    m.build()

@mon
def golem():
    m=Mon('golem','biped',.038,.035,rough=.012); f,d,g0='#7d7a78','#56524f','#5fd8e8'; m.meta['size']=1.4; r=np.random.default_rng(4)
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.9,0)); m.bone('head','body',(0,1.62,.12))
    m.box((0,1.28,0),(.46,.34,.3),.1,f,'body',rot=(.12,0,.05)); m.box((0,.86,0),(.27,.2,.2),.07,d,'body',rot=(0,.3,0)); m.box((0,1.72,.16),(.18,.17,.18),.05,f,'head',rot=(.1,.2,0)); m.box((.2,1.5,-.12),(.26,.2,.2),.07,d,'body',rot=(.3,.2,.4)); m.box((-.24,1.48,-.1),(.24,.2,.2),.07,f,'body',rot=(-.2,.3,-.4))
    for g,s in((1,'l'),(-1,'r')):
        m.bone('a'+s+'1','body',(g*.5,1.5,0)); m.bone('a'+s+'2','a'+s+'1',(g*.72,1.05,.05)); m.box((g*.62,1.42,0),(.2,.2,.2),.07,d,'a'+s+'1',rot=(.2,.4,g*.3)); m.box((g*.7,1.12,.03),(.12,.18,.13),.05,f,'a'+s+'1'); m.box((g*.76,.74,.1),(.2,.27,.21),.07,f,'a'+s+'2',rot=(-.15,.2,g*.1)); m.box((g*.76,.46,.16),(.19,.12,.2),.05,d,'a'+s+'2')
        m.bone('l'+s+'1','body',(g*.2,.74,0)); m.bone('l'+s+'2','l'+s+'1',(g*.24,.42,.02)); m.box((g*.22,.58,0),(.13,.18,.15),.05,d,'l'+s+'1'); m.box((g*.26,.2,.04),(.18,.2,.22),.06,f,'l'+s+'2',rot=(0,g*.15,0))
        m.eye((g*.08,1.74,.335),.032,g0,'head',glow=True); m.crystal((g*.3,1.62,-.22),(g*.5,.8,-.5),.42,.09,g0,'body')
    m.ball((0,1.28,.27),.1,g0,'body',m=-.8); m.crystal((0,1.66,-.24),(0,.8,-.6),.5,.1,g0,'body'); m.build()

@mon
def serpent():
    m=Mon('serpent','serpent',.03,.05); f,b='#3f7f6a','#dccf94'; pts=[]
    m.bone('root',None,(0,0,0)); prev='root'
    for i in range(16): t=i/15; a=t*2*PI*1.35; r=.62*(1-t*.55); pts.append((S(a)*r*(1 if t<.62 else 1-(t-.62)*2.2),.1+max(0,t-.5)**1.3*3.1,Co(a+.4)*r*(1 if t<.62 else 1-(t-.62)*2)+max(0,t-.72)*.9))
    names=[]
    for j,i in enumerate((0,3,6,9,11,13)): n=['body','c1','c2','c3','neck','neck2'][j]; m.bone(n,prev if j else 'root',pts[i]); prev=n; names.append((i,n))
    hd=pts[-1]; m.bone('head','neck2',hd); m.bone('jaw','head',(hd[0],hd[1]-.04,hd[2]+.06))
    for i in range(15): bn=[n for k,n in names if k<=i][-1]; r=.05+.12*S(min(1,i/9)*PI*.5)*(1 if i<11 else 1-(i-11)*.06); m.cap(pts[i],pts[i+1],r,r,f if i%3 else '#2f6353',bn,L='scale',ro=.4,m=.15); 
    m.ell((hd[0],hd[1]+.04,hd[2]+.1),(.15,.12,.2),f,'head',L='scale',ro=.4); m.ell((hd[0],hd[1]+.02,hd[2]+.29),(.1,.07,.12),f,'head',L='scale',ro=.4); m.ell((hd[0],hd[1]-.07,hd[2]+.22),(.09,.035,.15),b,'jaw',L='scale',k=.01)
    for g in(1,-1):
        m.eye((hd[0]+g*.1,hd[1]+.1,hd[2]+.22),.032,'#ff5a3a','head',(g*.7,.2,1),slit=True); m.horn([(hd[0]+g*.05,hd[1]-.01,hd[2]+.36),(hd[0]+g*.05,hd[1]-.12,hd[2]+.36)],.015,'#fff4dc','head',.001); m.horn([(hd[0]+g*.08,hd[1]+.13,hd[2]+.02),(hd[0]+g*.13,hd[1]+.27,hd[2]-.12),(hd[0]+g*.12,hd[1]+.36,hd[2]-.26)],.03,'#d8c48a','head')
        m.wing((hd[0]+g*.08,hd[1],hd[2]-.05),[(hd[0]+g*.36,hd[1]+.2,hd[2]-.16),(hd[0]+g*.42,hd[1]-.08,hd[2]-.2),(hd[0]+g*.28,hd[1]-.3,hd[2]-.16)],'#c8584a','head','#8a3a30')
    m.build()

@mon
def harpy():
    m=Mon('harpy','fly',.028,.07,rough=.006); f,d,w='#c98a3a','#7a4a20','#f2e2c0'; m.meta['fly']=.5
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.8,0)); m.bone('neck','body',(0,1.0,.16)); m.bone('head','neck',(0,1.28,.24)); m.bone('jaw','head',(0,1.24,.36)); m.bone('wl','body',(.16,.98,0)); m.bone('wr','body',(-.16,.98,0)); m.bone('tail1','body',(0,.68,-.3))
    m.ell((0,.82,0),(.24,.3,.32),f,'body',L='hair',rot=(-.4,0,0)); m.ell((0,.78,.12),(.18,.22,.2),w,'body',L='hair'); m.cap((0,1.0,.14),(0,1.26,.22),.15,.12,f,'neck',L='hair'); m.ell((0,1.33,.25),(.14,.13,.16),w,'head',L='hair')
    m.horn([(0,1.34,.38),(0,1.34,.52),(0,1.24,.6)],.06,'#e2a63a','head',.004,8,ro=.3); m.horn([(0,1.26,.36),(0,1.24,.46)],.035,'#b8822a','jaw',.004)
    for i in range(5): m.horn([(0,1.42-.03*i,.22-.07*i),(0,1.6-.05*i,.12-.1*i),(0,1.66-.08*i,-.02-.12*i)],.035,'#d8483a' if i%2 else d,'head',.004,6,'hair',flat=.4)
    for g,s in((1,'l'),(-1,'r')):
        m.eye((g*.09,1.37,.35),.032,'#ffe04a','head',(g*.6,0,1)); m.cap((g*.18,1.0,0),(g*.62,1.18,-.02),.08,.05,d,'w'+s,L='hair')
        for i in range(9): x=.3+i*.1; ln=.42+.36*S(i/8*PI*.75); a=i/8*.9; m.horn([(g*x,1.06+.02*i,-.02),(g*(x+S(a)*ln*.55),1.08-Co(a)*ln*.5,-.07),(g*(x+S(a)*ln),1.1-Co(a)*ln,-.12)],.075,f if i%2 else d,'w'+s,.012,6,'hair',flat=.18)
        m.cap((g*.1,.62,.02),(g*.12,.42,.1),.08,.04,d,'body',L='hair'); m.cap((g*.12,.42,.1),(g*.12,.18,.06),.032,.03,'#e2a63a','body')
        for a in(-.5,0,.5,3.14): m.horn([(g*.12,.18,.06),(g*.12+S(a)*.09,.14,.06+Co(a)*.09),(g*.12+S(a)*.12,.06,.06+Co(a)*.13)],.022,'#2a1c14' if a==3.14 else '#e2a63a','body',.003)
    for i in range(-2,3): m.horn([(i*.04,.7,-.28),(i*.1,.6,-.55),(i*.16,.52,-.78)],.07,f if i%2 else d,'tail1',.012,6,'hair',flat=.2)
    m.build()

@mon
def crab():
    m=Mon('crab','spider',.03,.05); f,d='#c4553a','#7a2c22'
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.42,0)); m.bone('al1','body',(.42,.42,.24)); m.bone('al2','al1',(.62,.5,.5)); m.bone('ar1','body',(-.42,.42,.24)); m.bone('ar2','ar1',(-.62,.5,.5))
    m.ell((0,.44,0),(.52,.24,.38),f,'body',L='plate',ro=.35,m=.1); m.ell((0,.36,.05),(.45,.16,.33),'#ecc9a0','body'); n=0
    for g,s in((1,'l'),(-1,'r')):
        m.cap((g*.4,.4,.22),(g*.66,.5,.46),.085,.07,f,'a'+s+'1',L='plate',ro=.35,k=.02); m.ell((g*.62,.56,.68),(.17,.15,.24),f,'a'+s+'2',L='plate',ro=.3,k=.02); m.horn([(g*.7,.62,.84),(g*.68,.68,1.02),(g*.55,.64,1.14)],.085,d,'a'+s+'2',.008,7); m.horn([(g*.52,.52,.84),(g*.48,.52,1.0),(g*.54,.56,1.12)],.06,d,'a'+s+'2',.008,7)
        m.cap((g*.14,.6,.28),(g*.17,.78,.34),.03,.03,f,'body',k=.01); m.eye((g*.17,.83,.36),.055,'#2a1a10','body',(g*.1,0,1))
        for i in range(3): a=1.2+i*.55; dx,dz=S(a)*g,Co(a); A=(dx*.44,.36,dz*.32); K=(dx*.78,.5,dz*.6); s2='s%d'%n; n+=1; m.bone(s2,'body',A); m.bone(s2+'b',s2,K); m.cap(A,K,.05,.04,f,s2,L='plate',k=.02); m.horn([K,(dx*.94,.24,dz*.72),(dx*.98,.01,dz*.76)],.04,d,s2+'b',.005)
        for z in(-.2,.0,.2): m.horn([(g*.46,.5,z),(g*.6,.58,z)],.04,'#f0d8b0','body')
    for x,z in((0,-.1),(.22,.02),(-.22,.02),(.14,-.24),(-.14,-.24)): m.ell((x,.66,z),(.08,.045,.08),d,'body',k=.02)
    m.build()

@mon
def frog():
    m=Mon('frog','hop',.03,.08); f,b='#5a9a4a','#e8dc9a'
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.3,0)); m.bone('head','body',(0,.6,.12)); m.bone('jaw','head',(0,.52,.12))
    m.ell((0,.42,-.08),(.42,.36,.42),f,'body',L='leather',ro=.3); m.ell((0,.34,.12),(.34,.27,.32),b,'body',ro=.35); m.ell((0,.68,.16),(.42,.2,.34),f,'head',ro=.3); m.ell((0,.54,.2),(.38,.12,.3),b,'jaw',ro=.35,k=.02); m.ell((0,.6,.42),(.36,.018,.2),'#4a1a20','head',cut=True,k=-.01)
    for g in(1,-1):
        m.ell((g*.23,.86,.16),(.13,.13,.13),f,'head',ro=.3,k=.04); m.eye((g*.25,.89,.23),.1,'#ffb52a','head',(g*.35,.1,1),slit=True)
        m.ell((g*.4,.28,-.18),(.17,.2,.28),f,'body',ro=.3); m.cap((g*.44,.12,-.3),(g*.5,.06,.12),.075,.06,f,'body',ro=.3); m.cap((g*.3,.38,.26),(g*.36,.08,.36),.075,.055,f,'body',ro=.3)
        for a in(-.5,0,.5): m.cap((g*.5,.05,.14),(g*.5+S(a)*.16,.03,.14+Co(a)*.17),.03,.036,'#e08a3a','body',k=.02); m.cap((g*.36,.05,.38),(g*.36+S(a)*.12,.03,.38+Co(a)*.12),.026,.03,'#e08a3a','body',k=.02)
    for x,y,z in((.1,.86,-.02),(-.12,.8,-.16),(.24,.68,-.24),(-.28,.66,-.1),(0,.76,-.32)): m.ell((x,y,z),(.06,.04,.06),'#3a6a34','body',k=.03)
    m.build()

@mon
def wisp():
    m=Mon('wisp','float',.028,.12); c='#7ac8ff'; m.meta['fly']=.5
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.5,0)); m.bone('head','body',(0,.8,0)); m.bone('tail1','body',(0,.4,-.05)); m.bone('tail2','tail1',(0,.15,-.12))
    m.ell((0,.82,0),(.3,.31,.28),'#d8f2ff','head',L='plain',m=-.55,ro=.2); m.ell((0,.56,-.03),(.25,.28,.22),c,'body',L='plain',m=-.5,ro=.2); m.cap((0,.42,-.06),(0,.1,-.14),.2,.09,c,'tail1',L='plain',m=-.5,ro=.2); m.cap((0,.1,-.14),(.05,-.2,-.26),.09,.012,'#4a8aff','tail2',L='plain',m=-.5,ro=.2)
    for a in(.6,1.9,3.3,4.6,5.6): m.horn([(S(a)*.2,.98,Co(a)*.16),(S(a)*.27,1.18,Co(a)*.2-.04),(S(a)*.16,1.36,Co(a)*.1-.1)],.07,'#9adcff','head',.004,7,m=-.55)
    for g in(1,-1): m.ball((g*.1,.84,.255),(.045,.075,.03),'#122244','head'); m.ball((g*.115,.87,.283),.015,'#ffffff','head'); m.cap((g*.2,.6,.05),(g*.38,.5,.18),.07,.05,c,'body',L='plain',m=-.5)
    m.ball((0,.71,.27),(.05,.03,.02),'#122244','head'); m.build()

@mon
def imp():
    m=Mon('imp','biped',.026,.06); f,d='#a8423c','#5c1f24'
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.6,0)); m.bone('head','body',(0,1.02,.06)); m.bone('jaw','head',(0,.98,.16)); m.bone('tail1','body',(0,.52,-.12)); m.bone('tail2','tail1',(0,.4,-.42)); m.bone('wl','body',(.1,.9,-.1)); m.bone('wr','body',(-.1,.9,-.1))
    m.ell((0,.82,0),(.23,.2,.16),f,'body'); m.ell((0,.62,.02),(.17,.2,.15),'#c86a52','body'); m.ell((0,1.14,.08),(.2,.18,.18),f,'head'); m.cap((0,1.08,.2),(0,1.05,.27),.09,.07,'#c86a52','head',k=.04); m.ell((0,1.0,.16),(.12,.045,.12),'#c86a52','jaw',k=.015)
    m.horn([(0,.54,-.14),(0,.36,-.34),(.05,.34,-.6),(.1,.52,-.74)],.045,f,'tail1',.018,7,'leather'); m.crystal((.1,.5,-.74),(.1,1,-.2),.18,.06,d,'tail1',m=0,ro=.5,n=4)
    for g,s in((1,'l'),(-1,'r')):
        m.eye((g*.085,1.18,.225),.036,'#ffe24a','head',(g*.3,0,1),glow=True); m.horn([(g*.11,1.27,.06),(g*.22,1.42,.04),(g*.22,1.58,.12)],.05,'#2a1a1c','head',.003,8,ridge=.12); m.horn([(g*.18,1.14,.04),(g*.36,1.2,-.02)],.045,f,'head',.004,6,'leather',flat=.4)
        m.bone('a'+s+'1','body',(g*.22,.9,0)); m.bone('a'+s+'2','a'+s+'1',(g*.38,.68,.04)); m.cap((g*.22,.9,0),(g*.38,.68,.04),.07,.05,f,'a'+s+'1'); m.cap((g*.38,.68,.04),(g*.42,.46,.18),.055,.05,f,'a'+s+'2')
        for k in(-1,0,1): m.horn([(g*.42+k*.03,.42,.2),(g*.42+k*.05,.32,.26),(g*.42+k*.05,.26,.24)],.02,'#1c1214','a'+s+'2'); m.horn([(g*.04*(k+1.5) if k<1 else g*.02,1.03,.3),(g*.04*(k+1.5) if k<1 else g*.02,.98,.3)],.01,'#fff4dc','head',.001,5)
        m.bone('l'+s+'1','body',(g*.12,.52,0)); m.bone('l'+s+'2','l'+s+'1',(g*.18,.3,.08)); m.cap((g*.12,.52,0),(g*.18,.3,.08),.09,.06,d,'l'+s+'1',L='hair'); m.cap((g*.18,.3,.08),(g*.17,.07,-.02),.055,.04,d,'l'+s+'2',L='hair'); m.ell((g*.17,.04,.04),(.06,.045,.1),'#1c1214','l'+s+'2')
        m.wing((g*.08,.88,-.12),[(g*.3,1.3,-.2),(g*.78,1.28,-.3),(g*.72,.82,-.3),(g*.34,.64,-.22)],'#6a2430','w'+s,d)
    m.build()

@mon
def ogre():
    m=Mon('ogre','biped',.04,.1,rough=.006); f,b='#7a9a5c','#b8c088'; m.meta['size']=1.5
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.95,0)); m.bone('head','body',(0,1.72,.16)); m.bone('jaw','head',(0,1.66,.26))
    m.ell((0,1.1,.06),(.48,.42,.42),b,'body'); m.ell((0,1.45,0),(.52,.3,.32),f,'body'); m.ell((0,1.84,.18),(.2,.2,.2),f,'head'); m.ell((0,1.73,.27),(.17,.1,.15),f,'jaw',k=.04); m.cap((0,1.84,.36),(0,1.8,.42),.05,.055,'#92ae6e','head',k=.03)
    m.box((0,.78,0),(.38,.17,.32),.1,'#5a3a24','body',L='hair',k=.02); m.ball((0,.86,.36),(.09,.09,.03),'#c89a4a','body',m=.9,ro=.3)
    for g,s in((1,'l'),(-1,'r')):
        m.eye((g*.075,1.9,.335),.026,'#ffcf3a','head',(g*.2,0,1)); m.horn([(g*.19,1.86,.14),(g*.36,1.93,.08)],.06,f,'head',.006,6,'leather',flat=.4); m.horn([(g*.07,1.7,.4),(g*.09,1.8,.43),(g*.08,1.87,.41)],.026,'#f4e8c8','jaw')
        m.bone('a'+s+'1','body',(g*.48,1.5,0)); m.bone('a'+s+'2','a'+s+'1',(g*.68,1.12,.04)); m.cap((g*.46,1.5,0),(g*.68,1.12,.04),.18,.14,f,'a'+s+'1'); m.cap((g*.68,1.12,.04),(g*.74,.74,.2),.14,.11,f,'a'+s+'2'); m.ell((g*.75,.64,.24),(.12,.13,.13),f,'a'+s+'2',k=.03); m.cap((g*.69,1.02,.08),(g*.72,.88,.15),.155,.145,'#4a2f1e','a'+s+'2',L='leather',k=.01)
        m.bone('l'+s+'1','body',(g*.2,.72,0)); m.bone('l'+s+'2','l'+s+'1',(g*.23,.4,.05)); m.cap((g*.2,.75,0),(g*.23,.4,.05),.18,.13,f,'l'+s+'1'); m.cap((g*.23,.4,.05),(g*.24,.1,0),.12,.09,f,'l'+s+'2'); m.ell((g*.24,.06,.09),(.12,.075,.2),f,'l'+s+'2')
    m.cap((-.75,.62,.28),(-.79,.86,1.15),.05,.075,'#5a3c24','ar2',L='hair',k=0); m.cap((-.79,.86,1.1),(-.81,.96,1.5),.12,.17,'#6a4828','ar2',L='hair',k=.04)
    for a in range(6): t=a/6*2*PI; m.horn([(-.8+S(t)*.12,.92+Co(t)*.12,1.34+.05*(a%2)),(-.8+S(t)*.27,.92+Co(t)*.27,1.36+.05*(a%2))],.035,'#c8ccd2','ar2',.002,6,m=.8)
    m.build()

@mon
def lizard():
    m=Mon('lizard','biped',.028,.07); f,b='#4a7f8a','#d8d0a0'; m.meta['size']=1.3
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.85,0)); m.bone('neck','body',(0,1.35,.08)); m.bone('head','neck',(0,1.6,.2)); m.bone('jaw','head',(0,1.55,.28)); m.bone('tail1','body',(0,.78,-.16)); m.bone('tail2','tail1',(0,.5,-.55))
    m.ell((0,1.2,0),(.27,.24,.19),f,'body',L='scale'); m.ell((0,.92,.01),(.2,.24,.17),f,'body',L='scale'); m.ell((0,1.05,.1),(.17,.3,.12),b,'body',L='scale'); m.cap((0,1.35,.04),(0,1.6,.16),.12,.1,f,'neck',L='scale'); m.ell((0,1.66,.22),(.13,.12,.16),f,'head',L='scale'); m.cap((0,1.65,.34),(0,1.6,.54),.085,.055,f,'head',L='scale',k=.04); m.cap((0,1.56,.3),(0,1.53,.5),.06,.04,b,'jaw',L='scale',k=.01)
    m.cap((0,.8,-.14),(0,.48,-.52),.14,.09,f,'tail1',L='scale'); m.cap((0,.48,-.52),(.1,.16,-1.0),.09,.02,f,'tail2',L='scale')
    for i in range(8): y=1.78-i*.1; z=.12-.05*i-(.1 if i>4 else 0); m.horn([(0,y-.02,z),(0,y+.09,z-.1),(0,y+.08,z-.18)],.04,'#d8743a','head' if i<1 else 'neck' if i<3 else 'body',.004,6,'leather',flat=.35)
    for g,s in((1,'l'),(-1,'r')):
        m.eye((g*.095,1.71,.31),.028,'#ffb82a','head',(g*.7,.1,1),slit=True); m.bone('a'+s+'1','body',(g*.27,1.3,0)); m.bone('a'+s+'2','a'+s+'1',(g*.42,1.02,.03)); m.cap((g*.27,1.3,0),(g*.42,1.02,.03),.085,.062,f,'a'+s+'1',L='scale'); m.cap((g*.42,1.02,.03),(g*.44,.8,.24),.065,.05,f,'a'+s+'2',L='scale'); m.ell((g*.44,.76,.28),(.06,.055,.065),f,'a'+s+'2',L='scale')
        m.box((g*.32,1.38,0),(.13,.06,.15),.03,'#8a6a3a','a'+s+'1',rot=(0,0,-g*.5),L='plate',m=.7,ro=.35,k=0)
        m.bone('l'+s+'1','body',(g*.14,.74,0)); m.bone('l'+s+'2','l'+s+'1',(g*.2,.42,.12)); m.cap((g*.14,.76,0),(g*.2,.42,.12),.13,.085,f,'l'+s+'1',L='scale'); m.cap((g*.2,.42,.12),(g*.19,.12,-.05),.08,.05,f,'l'+s+'2',L='scale'); m.ell((g*.19,.05,.06),(.075,.05,.16),f,'l'+s+'2',L='scale')
        for k in(-1,0,1): m.horn([(g*.19+k*.045,.05,.2),(g*.19+k*.05,.01,.27)],.02,'#1c1a18','l'+s+'2')
    m.horn([(-.44,.76,-.3),(-.44,.8,.5),(-.44,.84,1.2)],.022,'#5a3a22','ar2',.02,7,'leather'); m.crystal((-.44,.84,1.18),(0,.05,1),.42,.06,'#cfd8e2','ar2',m=.9,ro=.2,n=4)
    m.box((0,.76,0),(.23,.1,.2),.04,'#6a3a28','body',k=0); m.build()

@mon
def scorpion():
    m=Mon('scorpion','spider',.028,.04); f,d='#8a6a3a','#4a3420'
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.35,0)); m.bone('al1','body',(.2,.35,.36)); m.bone('al2','al1',(.5,.4,.6)); m.bone('ar1','body',(-.2,.35,.36)); m.bone('ar2','ar1',(-.5,.4,.6)); m.bone('tail1','body',(0,.42,-.5)); m.bone('tail2','tail1',(0,.9,-.85)); m.bone('tail3','tail2',(0,1.4,-.62))
    for i in range(5): m.ell((0,.36,.3-i*.19),(.27-.02*abs(i-1),.16,.13),f if i%2 else '#9a7a46','body',L='plate',ro=.35,m=.2,k=.02)
    T=[(0,.42,-.55),(0,.6,-.76),(0,.86,-.88),(0,1.14,-.84),(0,1.36,-.66),(0,1.44,-.42)]
    for i in range(5): m.ell(tuple((np.array(T[i])+np.array(T[i+1]))/2),(.1-.006*i,.13,.1),f if i%2 else '#9a7a46',['tail1','tail1','tail2','tail2','tail3'][i],L='plate',ro=.35,m=.2,k=.02)
    for i in range(5): m.cap(T[i],T[i+1],.07,.065,d,['tail1','tail1','tail2','tail2','tail3'][i],L='plate',k=.02)
    m.ell((0,1.44,-.36),(.1,.1,.13),d,'tail3',L='plate',ro=.3); m.horn([(0,1.42,-.26),(0,1.36,-.08),(0,1.2,-.02)],.06,'#d84a3a','tail3',.003,8,m=-.3); n=0
    for g,s in((1,'l'),(-1,'r')):
        m.ball((g*.07,.48,.4),.03,'#ff5a3a','body',m=-.6); m.cap((g*.18,.34,.34),(g*.52,.4,.56),.07,.06,f,'a'+s+'1',L='plate',k=.02); m.ell((g*.52,.42,.76),(.15,.12,.2),f,'a'+s+'2',L='plate',ro=.3,k=.02); m.horn([(g*.6,.44,.9),(g*.6,.46,1.1),(g*.48,.44,1.2)],.07,d,'a'+s+'2',.006); m.horn([(g*.44,.42,.9),(g*.4,.42,1.06),(g*.46,.43,1.17)],.05,d,'a'+s+'2',.006)
        for i in range(4): a=.9+i*.45; dx,dz=S(a)*g,Co(a); A=(dx*.22,.32,dz*.26-.05); K=(dx*.6,.52,dz*.6-.05); q='s%d'%n; n+=1; m.bone(q,'body',A); m.bone(q+'b',q,K); m.cap(A,K,.042,.034,f,q,L='plate',k=.02); m.horn([K,(dx*.76,.24,dz*.76-.05),(dx*.84,.01,dz*.84-.05)],.034,d,q+'b',.004)
    m.build()

@mon
def drake():
    m=Mon('drake','quad',.042,.12,rough=.004); f,b,d='#8a3a34','#e0c08a','#4a1c20'; m.meta['size']=1.8
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,1.1,0)); m.bone('neck','body',(0,1.35,.62)); m.bone('neck2','neck',(0,1.75,.95)); m.bone('head','neck2',(0,2.05,1.18)); m.bone('jaw','head',(0,1.98,1.28)); m.bone('tail1','body',(0,1.05,-.75)); m.bone('tail2','tail1',(0,.8,-1.4)); m.bone('tail3','tail2',(0,.55,-2.0)); m.bone('wl','body',(.28,1.5,.2)); m.bone('wr','body',(-.28,1.5,.2))
    m.ell((0,1.15,.32),(.4,.42,.5),f,'body',L='scale',m=.1,ro=.45); m.ell((0,1.08,-.35),(.34,.36,.55),f,'body',L='scale',m=.1,ro=.45); m.ell((0,.88,.1),(.28,.22,.7),b,'body',L='scale')
    m.cap((0,1.3,.6),(0,1.72,.95),.27,.19,f,'neck',L='scale',m=.1,ro=.45); m.cap((0,1.72,.95),(0,2.05,1.15),.19,.16,f,'neck2',L='scale',m=.1,ro=.45); m.ell((0,2.12,1.26),(.2,.17,.24),f,'head',L='scale',m=.1,ro=.45); m.cap((0,2.1,1.42),(0,2.02,1.76),.14,.09,f,'head',L='scale',k=.06,m=.1,ro=.45); m.cap((0,1.96,1.34),(0,1.9,1.7),.09,.055,b,'jaw',L='scale',k=.02)
    m.cap((0,1.05,-.75),(0,.8,-1.4),.26,.17,f,'tail1',L='scale',m=.1,ro=.45); m.cap((0,.8,-1.4),(0,.55,-2.0),.17,.09,f,'tail2',L='scale',m=.1,ro=.45); m.cap((0,.55,-2.0),(0,.5,-2.6),.09,.025,f,'tail3',L='scale',m=.1,ro=.45); m.crystal((0,.5,-2.55),(0,.1,-1),.45,.13,d,'tail3',m=.2,ro=.4,n=4)
    quad(m,1.05,.62,.34,f,b,f,.125,claw='#1c1214')
    for g,s in((1,'l'),(-1,'r')):
        m.eye((g*.145,2.17,1.4),.036,'#ffd23a','head',(g*.7,.1,1),slit=True); m.horn([(g*.12,2.25,1.2),(g*.24,2.42,.98),(g*.26,2.66,.72),(g*.2,2.8,.62)],.07,'#d8c49a','head',.004,9,ridge=.1); m.horn([(g*.18,2.08,1.18),(g*.34,2.1,1.02),(g*.4,2.18,.86)],.045,'#d8c49a','head',.004)
        for i,z in enumerate((1.5,1.58,1.66,1.73)): m.horn([(g*(.105-i*.012),2.0,z),(g*(.1-i*.012),1.9,z+.01)],.02,'#fff4dc','head',.001,5)
        m.cap((g*.26,1.48,.2),(g*.75,2.05,.05),.12,.07,f,'w'+s,L='scale'); m.wing((g*.24,1.45,.1),[(g*.8,2.12,.05),(g*2.1,2.35,-.35),(g*2.15,1.5,-.8),(g*1.5,1.05,-1.0),(g*.5,1.05,-.7)],'#c85a3a','w'+s,d,.16); m.horn([(g*.8,2.1,.05),(g*.86,2.28,.1),(g*.8,2.4,.18)],.045,'#d8c49a','w'+s)
    for i in range(16): t=i/15; z=1.0-t*3.2; y=(1.95-t*1.6 if z>.6 else 1.52 if z>-.6 else 1.52+(z+.6)*.55); m.horn([(0,y-.06,z),(0,y+.17*(1-t*.6),z-.12),(0,y+.2*(1-t*.6),z-.26)],.07*(1-t*.5),d,'neck2' if z>.85 else 'neck' if z>.6 else 'body' if z>-.75 else 'tail1' if z>-1.4 else 'tail2',.005,6,'scale',flat=.4)
    m.build()

@mon
def maw():
    m=Mon('maw','plant',.034,.07,rough=.006); f,d='#4f8a44','#a83a6a'; m.meta['size']=1.3
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.1,0)); m.bone('neck','body',(0,.55,-.12)); m.bone('head','neck',(0,1.1,.02)); m.bone('jaw','head',(0,1.06,.05))
    m.ell((0,.1,0),(.42,.16,.42),'#5a4630','body',L='hair'); m.cap((0,.15,0),(0,.6,-.16),.16,.12,f,'body'); m.cap((0,.6,-.16),(0,1.1,.0),.12,.12,f,'neck')
    m.ell((0,1.3,.24),(.4,.26,.46),d,'head',rot=(-.35,0,0)); m.ell((0,1.0,.28),(.36,.16,.42),'#7fb35a','jaw',rot=(.2,0,0),k=.02); m.ell((0,1.14,.42),(.33,.1,.42),'#3a0f1c','head',cut=True,k=-.03); m.cap((0,1.04,.3),(0,1.1,.78),.09,.05,'#e86a7a','jaw',k=.02)
    for i in range(11): a=(i/10-.5)*2.5; m.horn([(S(a)*.34,1.2,.26+Co(a)*.4),(S(a)*.35,1.06,.3+Co(a)*.43)],.035,'#fff2d8','head',.002,6); m.horn([(S(a+.12)*.31,1.05,.26+Co(a+.12)*.38),(S(a+.12)*.32,1.17,.28+Co(a+.12)*.4)],.03,'#fff2d8','jaw',.002,6)
    for i in range(6): a=i/6*2*PI+.3; m.horn([(S(a)*.2,.16,Co(a)*.2),(S(a)*.62,.42,Co(a)*.62),(S(a)*1.0,.12,Co(a)*1.0)],.17,f if i%2 else '#3f7038','body',.01,7,'leather',flat=.16)
    for i in range(7): a=i/7*2*PI; m.horn([(S(a)*.3,1.34+Co(a)*.16,.02),(S(a)*.56,1.38+Co(a)*.42,-.14),(S(a)*.72,1.36+Co(a)*.6,-.05)],.15,'#e86aa0' if i%2 else '#f4a0c0','head',.02,7,'leather',flat=.2)
    for i,g in enumerate((1,-1)):
        m.bone('t%d'%i,'body',(g*.2,.2,0)); m.bone('t%db'%i,'t%d'%i,(g*.75,.85,.1)); m.horn([(g*.18,.2,0),(g*.6,.45,-.05),(g*.78,.9,.1)],.07,f,'t%d'%i,.05,8,'leather'); m.horn([(g*.78,.9,.1),(g*.8,1.25,.35),(g*.66,1.2,.62)],.05,f,'t%db'%i,.012,8,'leather')
        for k in range(4): m.horn([(g*(.5+k*.09),.42+k*.16,-.02),(g*(.62+k*.09),.5+k*.16,-.08)],.02,'#f0dcb0','t%d'%i)
    m.build()

@mon
def eye():
    m=Mon('eye','float',.03,.06); f='#7a4a8a'; m.meta['fly']=.7
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.55,0))
    m.ell((0,.6,0),(.4,.4,.4),f,'body',ro=.4); m.ball((0,.6,.09),.36,'#f6e8dc','body',n=20); m.ball((0,.6,.25),(.225,.225,.21),'#d8a02a','body',n=18,ro=.05); m.ball((0,.6,.35),(.06,.15,.12),'#0c0610','body',n=14); m.ball((.09,.7,.44),.035,'#ffffff','body')
    m.cap((-.3,.86,.2),(.3,.86,.2),.12,.12,'#5a3468','body',k=.08); m.cap((-.24,.32,.24),(.24,.32,.24),.08,.08,'#5a3468','body',k=.08)
    for i in range(7): a=i/7*2*PI; m.bone('t%d'%i,'body',(S(a)*.2,.25,Co(a)*.2-.08)); m.horn([(S(a)*.2,.28,Co(a)*.2-.08),(S(a)*.3,-.05,Co(a)*.3-.14),(S(a+.4)*.24,-.42,Co(a+.4)*.24-.2)],.06,f,'t%d'%i,.008,8,'leather')
    for i in range(7): a=(i/6-.5)*2.6; m.horn([(S(a)*.32,.9+Co(a)*.05,-.06),(S(a)*.46,1.14+Co(a)*.12,-.14),(S(a)*.5,1.28+Co(a)*.14,-.06)],.05,'#e8dcc0','body',.004,7)
    for g in(1,-1): m.wing((g*.34,.66,-.12),[(g*.66,1.02,-.24),(g*.98,.8,-.34),(g*.72,.46,-.3)],'#a8508a','body','#4a2858')
    m.build()

@mon
def mimic():
    m=Mon('mimic','hop',.03,.02,rough=.003); w,g0='#7a4a28','#d8a840'
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.05,0)); m.bone('head','body',(0,.52,-.32)); m.bone('jaw','body',(0,.5,.2))
    m.box((0,.3,0),(.48,.25,.34),.03,w,'body',L='hair'); m.ell((0,.56,.02),(.42,.1,.3),'#4a1020','body',k=.01); m.box((0,.3,0),(.12,.27,.36),.02,g0,'body',L='plate',m=.9,ro=.3,k=0)
    m.box((0,.86,-.16),(.49,.13,.35),.09,w,'head',rot=(-.6,0,0),L='hair',k=0); m.box((0,.865,-.16),(.12,.145,.37),.07,g0,'head',rot=(-.6,0,0),L='plate',m=.9,ro=.3,k=0)
    for g in(1,-1): m.box((g*.44,.3,0),(.055,.265,.36),.02,g0,'body',L='plate',m=.9,ro=.3,k=0); m.box((g*.45,.865,-.16),(.055,.145,.37),.07,g0,'head',rot=(-.6,0,0),L='plate',m=.9,ro=.3,k=0); m.eye((g*.17,.79,.12),.075,'#ff8a2a','head',(g*.1,.05,1),slit=True)
    for i in range(9): x=-.4+i*.1; m.horn([(x,.7,.17),(x,.58,.2)],.036,'#fff2d8','head',.002,6); m.horn([(x+.05,.53,.3),(x+.05,.68,.32)],.036,'#fff2d8','body',.002,6)
    m.horn([(0,.56,.1),(.04,.6,.45),(.1,.34,.72),(.06,.2,.95)],.13,'#d8405a','jaw',.03,9,'leather',ro=.25,flat=.35); m.build()

@mon
def frostling():
    m=Mon('frostling','biped',.03,.05); f='#a8dcf4'; r=np.random.default_rng(3)
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.7,0)); m.bone('head','body',(0,1.2,.04))
    m.ell((0,.95,0),(.28,.26,.2),f,'body',L='plain',ro=.12); m.ell((0,.68,0),(.18,.2,.15),'#6ab8e4','body',L='plain',ro=.12); m.ell((0,1.32,.04),(.17,.19,.17),'#d8f2ff','head',L='plain',ro=.12)
    for i in range(11): a=i/11*2*PI; m.crystal((S(a)*.12,1.42,Co(a)*.1),(S(a)*.7,1,Co(a)*.6-.3),.26+.16*r.random(),.05,'#c8f0ff','head',m=-.25)
    for i in range(8): a=PI*.55+i/7*PI*.9; m.crystal((S(a)*.24,1.08,Co(a)*.16),(S(a),.7,Co(a)),.3+.2*r.random(),.07,'#8ad4f8','body',m=-.25)
    for g,s in((1,'l'),(-1,'r')):
        m.eye((g*.07,1.34,.19),.03,'#2a6aff','head',glow=True); m.bone('a'+s+'1','body',(g*.28,1.06,0)); m.bone('a'+s+'2','a'+s+'1',(g*.44,.8,.04)); m.cap((g*.27,1.06,0),(g*.44,.8,.04),.09,.06,f,'a'+s+'1',L='plain',ro=.12)
        m.crystal((g*.43,.86,.02),(g*.1,-1,.4),.62,.12,'#bfeaff','a'+s+'2',m=-.2); m.bone('l'+s+'1','body',(g*.13,.56,0)); m.bone('l'+s+'2','l'+s+'1',(g*.16,.32,.03)); m.cap((g*.13,.56,0),(g*.16,.32,.03),.1,.07,'#6ab8e4','l'+s+'1',L='plain',ro=.12); m.crystal((g*.16,.4,.03),(0,-1,.05),.4,.11,'#bfeaff','l'+s+'2',m=-.2)
    m.build()

@mon
def jelly():
    m=Mon('jelly','float',.032,.05); c='#e07ac0'; m.meta['fly']=.8
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.7,0)); m.ell((0,.82,0),(.46,.36,.46),c,'body',L='plain',m=-.25,ro=.08); m.ell((0,.56,0),(.42,.2,.42),'#8a3a8a','body',cut=True,k=-.04); m.ell((0,.72,0),(.24,.16,.24),'#ffd0f0','body',L='plain',m=-.6)
    for i in range(12): a=i/12*2*PI; m.ell((S(a)*.42,.66,Co(a)*.42),(.075,.06,.075),'#ffb0e0','body',L='plain',m=-.4,k=.02)
    for i in range(8): a=i/8*2*PI; r=.3 if i%2 else .18; m.bone('t%d'%i,'body',(S(a)*r,.62,Co(a)*r)); m.horn([(S(a)*r,.66,Co(a)*r),(S(a)*r*1.3,.3,Co(a)*r*1.3),(S(a+.5)*r*.9,-.05,Co(a+.5)*r*.9),(S(a)*r*1.3,-.42,Co(a)*r*1.3)],.045 if i%2 else .07,'#ff9ad8' if i%2 else '#ffd8f0','t%d'%i,.006,6,m=-.4)
    for g in(1,-1): m.ball((g*.14,.8,.42),(.035,.055,.02),'#3a1040','body')
    m.build()

@mon
def angler():
    m=Mon('angler','float',.03,.06,rough=.008); c,d='#2f4a6a','#16263c'; m.meta['fly']=.75
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.75,0)); m.bone('jaw','body',(0,.6,.12)); m.bone('tail1','body',(0,.78,-.45)); m.bone('tail2','tail1',(0,.78,-.78)); m.bone('t0','body',(0,1.15,.2))
    m.ell((0,.8,0),(.4,.42,.5),c,'body',L='leather'); m.ell((0,.98,-.1),(.3,.3,.42),d,'body'); m.ell((0,.62,.42),(.33,.15,.24),'#0c1220','body',cut=True,k=-.03); m.ell((0,.48,.2),(.34,.13,.34),'#5a7a96','jaw')
    m.cap((0,.8,-.4),(0,.8,-.82),.2,.07,c,'tail1'); m.ell((0,.92,-1.0),(.03,.3,.16),'#4a86a8','tail2',rot=(.4,0,0),m=-.12); m.ell((0,.66,-.98),(.03,.22,.13),'#4a86a8','tail2',rot=(-.4,0,0),m=-.12)
    for i in range(9): x=(i-4)*.066; z=.52-abs(i-4)**2*.012; m.horn([(x,.54,z),(x*1.02,.68+(i%2)*.05,z+.02)],.02,'#f0ead0','jaw',.002,5); m.horn([(x,.8,z+.02),(x,.67,z+.03)],.018,'#f0ead0','body',.002,5)
    for g in(1,-1): m.eye((g*.24,.94,.33),.075,'#e8f060','body',(g*.7,.1,1)); m.ell((g*.44,.7,-.05),(.2,.02,.13),'#4a86a8','body',rot=(0,g*.5,g*-.5),m=-.1)
    m.horn([(0,1.16,.12),(0,1.52,.28),(0,1.56,.62),(0,1.36,.78)],.03,d,'t0',.012,7); m.ball((0,1.3,.8),.095,'#a8fff0','t0',m=-1); m.horn([(0,1.18,-.05),(0,1.5,-.25)],.03,'#4a86a8','body',.004,5); m.horn([(0,1.14,-.2),(0,1.4,-.42)],.026,'#4a86a8','body',.004,5)
    m.build()

@mon
def seepferd():
    m=Mon('seepferd','float',.026,.05,rough=.006); c,d='#d8923a','#a85a28'; m.meta['fly']=.55
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.85,0)); m.bone('head','body',(0,1.3,.08)); m.bone('tail1','body',(0,.55,-.04)); m.bone('tail2','tail1',(0,.22,.05)); m.bone('al1','body',(.16,1.0,-.05)); m.bone('ar1','body',(-.16,1.0,-.05))
    m.ell((0,.92,.04),(.2,.34,.22),c,'body',L='scale'); m.cap((0,1.12,.02),(0,1.38,.1),.15,.13,c,'head',L='scale'); m.ell((0,1.44,.14),(.13,.14,.17),c,'head',L='scale'); m.cap((0,1.4,.26),(0,1.34,.56),.065,.045,c,'head'); m.cap((0,.62,0),(0,.32,.02),.14,.09,c,'tail1',L='scale'); m.cap((0,.32,.02),(0,.08,.14),.09,.06,c,'tail2',L='scale'); m.cap((0,.08,.14),(0,.12,.3),.06,.035,c,'tail2'); m.cap((0,.12,.3),(0,.24,.26),.035,.02,c,'tail2')
    for i in range(6): y=1.6-i*.17; m.horn([(0,y,-.02-(.06 if i>1 else 0)),(0,y+.1,-.24)],.035,'#ffd070','head' if i<2 else 'body',.004,5,m=-.15)
    for g,b in((1,'al1'),(-1,'ar1')): m.eye((g*.1,1.47,.2),.045,'#1a3a5a','head',(g,.1,.5)); m.ell((g*.28,1.0,-.1),(.15,.2,.025),'#7ae0d8',b,rot=(0,g*.4,0),m=-.3)
    for i in range(5): m.ell((0,.72+i*.1,.2),(.12,.025,.05),'#ffe8b8','body')
    m.build()

@mon
def krake():      # Königskrake: trägt die Krone des versunkenen Schlosses
    m=Mon('krake','float',.045,.1,rough=.012); c,d='#7a2a4a','#4a1430'; m.meta['size']=2.4; m.meta['fly']=.25; r=np.random.default_rng(4)
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,1.2,0)); m.bone('jaw','body',(0,.95,.4))
    m.ell((0,2.1,-.18),(.78,.98,.78),c,'body',L='leather'); m.ell((0,1.35,.05),(.74,.5,.68),c,'body'); m.ell((0,1.0,.05),(.6,.34,.56),'#b85a78','body')
    for g in(1,-1): m.ell((g*.4,1.52,.48),(.24,.2,.18),d,'body'); m.eye((g*.41,1.54,.62),.15,'#ffc83a','body',(g*.35,0,1))
    m.horn([(0,1.0,.66),(0,.86,.86),(0,.72,.8)],.12,'#2a1a14','jaw',.01,8)
    for i in range(16): a,h=r.random()*6.28,1.5+r.random()*1.3; q=.78*math.sqrt(max(.05,1-((h-2.1)/1.05)**2)); m.ell((S(a)*q,h,Co(a)*q-.18),(.07,.07,.05),'#e08aa0','body',m=-.2)
    for i in range(8):
        a=(i+.5)/8*2*PI; b='t%d'%i; q=.5; m.bone(b,'body',(S(a)*q,.95,Co(a)*q)); hoch=i in(0,7); P=[(S(a)*q,.98,Co(a)*q),(S(a)*1.05,.62 if not hoch else 1.0,Co(a)*1.05),(S(a)*1.6,.24 if not hoch else 1.5,Co(a)*1.5),(S(a+.3)*2.1,.12 if not hoch else 2.1,Co(a+.3)*1.9),(S(a+.5)*2.3,.4 if not hoch else 2.35,Co(a+.5)*2.0)]
        m.horn(P,.23,c,b,.03,9,L='leather')
        for k in range(1,4): x,y,z=P[k]; m.ball((x,y+(.04 if hoch else -.02),z+.12),.07,'#ffc0d0',b,m=-.15)
    for i in range(9): a=i/9*2*PI; m.horn([(S(a)*.44,2.92,Co(a)*.44-.2),(S(a)*.52,3.32+(i%3==0)*.16,Co(a)*.52-.2)],.09,'#e8b83a','body',.01,6,m=.9); m.ball((S(a)*.47,2.95,Co(a)*.47-.2),.07,'#5ae0ff' if i%2 else '#ff5a7a','body',m=-.7)
    m.raw(*(lambda t:(t[0],t[1]))((lambda n:([[S(i/n*2*PI)*rr,yy,Co(i/n*2*PI)*rr-.2] for yy,rr in((2.8,.5),(3.0,.47)) for i in range(n)],[[i,(i+1)%n,n+i] for i in range(n)]+[[(i+1)%n,n+(i+1)%n,n+i] for i in range(n)]))(24)),'#e8b83a','body',m=.9)
    m.build()

# ------------------------------------------------------------ Bosse
@mon
def vorgal():
    m=Mon('vorgal','biped',.05,.12,rough=.014); f,d,g0='#5a4a44','#33292a','#ff7a2a'; m.meta['size']=2.2; r=np.random.default_rng(9)
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,1.3,0)); m.bone('head','body',(0,2.35,.45)); m.bone('jaw','head',(0,2.18,.6))
    m.ell((0,1.95,0),(.82,.56,.5),f,'body',L='hair'); m.ell((0,1.4,.05),(.5,.5,.4),'#7a6458','body'); m.ell((0,2.25,-.2),(.66,.42,.42),d,'body',L='hair'); m.ell((0,2.45,.5),(.32,.3,.34),f,'head',L='hair'); m.cap((0,2.36,.7),(0,2.22,.98),.22,.17,'#7a6458','head'); m.cap((0,2.16,.66),(0,2.04,.88),.14,.1,'#7a6458','jaw',k=.03)
    m.horn([(-.09,2.18,1.12),(0,2.08,1.2),(.09,2.18,1.12)],.022,'#e0b040','head',.022,7,m=.9); m.ball((0,1.9,.48),.15,g0,'body',m=-.9)
    for a in(.5,1.2,2.0,2.7,3.6,4.4,5.2,5.9): m.horn([(S(a)*.12,1.9+Co(a)*.12,.5),(S(a)*.3,1.9+Co(a)*.28,.47),(S(a+.2)*.5,1.9+Co(a+.2)*.42,.4)],.022,g0,'body',.004,5,m=-.8)
    for g,s in((1,'l'),(-1,'r')):
        m.eye((g*.15,2.52,.8),.045,g0,'head',glow=True); m.ball((g*.07,2.24,1.13),(.03,.04,.02),'#140c0c','head'); m.horn([(g*.26,2.62,.45),(g*.7,2.78,.4),(g*1.02,3.0,.62),(g*.96,3.3,.95)],.16,'#d8c8a4','head',.006,10,ridge=.12)
        m.bone('a'+s+'1','body',(g*.8,2.15,0)); m.bone('a'+s+'2','a'+s+'1',(g*1.12,1.5,.05)); m.cap((g*.76,2.15,0),(g*1.12,1.5,.05),.32,.24,f,'a'+s+'1',L='hair'); m.cap((g*1.12,1.5,.05),(g*1.2,.8,.35),.24,.22,f,'a'+s+'2',L='hair'); m.ell((g*1.2,.62,.42),(.26,.25,.26),d,'a'+s+'2')
        m.box((g*.88,2.42,-.02),(.32,.16,.34),.07,'#6a6a70','a'+s+'1',rot=(0,0,-g*.45),L='plate',m=.5,ro=.5,k=0); m.cap((g*1.13,1.35,.12),(g*1.17,1.02,.26),.29,.27,'#6a5a3a','a'+s+'2',L='plate',m=.8,ro=.35,k=0)
        for k in(-1,0,1): m.horn([(g*1.2+k*.13,.5,.6),(g*1.2+k*.15,.34,.74),(g*1.2+k*.14,.22,.7)],.06,'#1c1414','a'+s+'2'); m.crystal((g*(.75+k*.14),2.55,-.05+k*.12),(g*.5,1,k*.2),.42,.09,g0,'a'+s+'1',m=-.5)
        m.bone('l'+s+'1','body',(g*.34,1.05,0)); m.bone('l'+s+'2','l'+s+'1',(g*.42,.62,.14)); m.cap((g*.32,1.1,0),(g*.42,.6,.14),.3,.2,d,'l'+s+'1',L='hair'); m.cap((g*.42,.6,.14),(g*.42,.18,-.06),.19,.13,d,'l'+s+'2',L='hair'); m.ell((g*.42,.1,.06),(.2,.12,.26),'#1c1414','l'+s+'2',ro=.4)
    for i in range(16): a=i/16*2*PI; m.horn([(S(a)*.42,2.42+Co(a)*.2,.18),(S(a)*.62,2.42+Co(a)*.4-.1,.05),(S(a)*.66,2.3+Co(a)*.44-.2,-.12)],.12,d,'body',.01,6,'hair',flat=.5)
    m.build()

@mon
def dornthron():   # Unterleib der Dornenkönigin: Riesenblüte mit Ranken
    m=Mon('dornthron','plant',.045,.08,rough=.008); f='#3a6a3c'; m.meta['size']=2
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.2,0)); m.bone('head','body',(0,.9,0)); m.ell((0,.25,0),(.7,.3,.7),'#4a3626','body',L='hair'); m.cap((0,.3,0),(0,.95,0),.34,.42,f,'body')
    for ring,(n,r0,r1,h,c) in enumerate(((9,.4,1.5,.5,'#8a1f4a'),(8,.36,1.25,.95,'#b8305e'),(7,.32,.95,1.25,'#e0507e'),(6,.28,.62,1.45,'#ff8aa8'))):
        for i in range(n): a=(i+ring*.5)/n*2*PI; m.horn([(S(a)*r0,.9,Co(a)*r0),(S(a)*(r0+r1)*.55,.9+h*.3,Co(a)*(r0+r1)*.55),(S(a)*r1,.9+h*.62,Co(a)*r1),(S(a)*r1*1.1,.85+h*.55,Co(a)*r1*1.1)],.4-.06*ring,c,'head',.03,9,'leather',flat=.14)
    for i in range(8):
        a=i/8*2*PI+.2; n='t%d'%i; m.bone(n,'body',(S(a)*.5,.3,Co(a)*.5)); m.bone(n+'b',n,(S(a)*1.7,1.3,Co(a)*1.7)); m.horn([(S(a)*.4,.25,Co(a)*.4),(S(a)*1.15,.5,Co(a)*1.15),(S(a)*1.7,1.3,Co(a)*1.7)],.13,f,n,.09,9,'leather'); m.horn([(S(a)*1.7,1.3,Co(a)*1.7),(S(a)*1.8,2.0,Co(a)*1.8),(S(a+.3)*1.4,2.4,Co(a+.3)*1.4)],.09,f,n+'b',.012,9,'leather')
        for k in range(5): t=k/5; m.horn([(S(a)*(.7+t),.36+t*.9,Co(a)*(.7+t)),(S(a+.12)*(.8+t),.62+t*.9,Co(a+.12)*(.8+t))],.045,'#e8d4a8',n,.003)
    m.build()

@mon
def pyrax():
    m=Mon('pyrax','quad',.056,.16,rough=.006); f,b,d,g0='#3a2628','#ff8a3a','#1c1214','#ffb040'; m.meta['size']=2.6
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,1.5,0)); m.bone('neck','body',(0,1.9,.85)); m.bone('neck2','neck',(0,2.55,1.25)); m.bone('head','neck2',(0,3.05,1.55)); m.bone('jaw','head',(0,2.94,1.7)); m.bone('tail1','body',(0,1.4,-1.05)); m.bone('tail2','tail1',(0,1.0,-1.95)); m.bone('tail3','tail2',(0,.65,-2.8)); m.bone('wl','body',(.4,2.1,.3)); m.bone('wr','body',(-.4,2.1,.3))
    m.ell((0,1.6,.45),(.58,.62,.72),f,'body',L='scale',m=.25,ro=.4); m.ell((0,1.5,-.5),(.48,.5,.78),f,'body',L='scale',m=.25,ro=.4); m.ell((0,1.2,.2),(.38,.28,.95),b,'body',L='scale',m=-.35)
    m.cap((0,1.85,.85),(0,2.5,1.22),.38,.26,f,'neck',L='scale',m=.25,ro=.4); m.cap((0,1.72,1.12),(0,2.34,1.42),.2,.14,b,'neck',L='scale',m=-.35); m.cap((0,2.5,1.22),(0,3.05,1.5),.26,.22,f,'neck2',L='scale',m=.25,ro=.4); m.ell((0,3.14,1.66),(.28,.24,.34),f,'head',L='scale',m=.25,ro=.4); m.cap((0,3.1,1.9),(0,2.98,2.4),.2,.13,f,'head',L='scale',k=.08,m=.25,ro=.4); m.cap((0,2.9,1.78),(0,2.8,2.3),.13,.08,f,'jaw',L='scale',k=.02); m.cap((0,2.96,1.8),(0,2.9,2.25),.09,.05,g0,'jaw',L='plain',m=-.8,k=.01)
    m.cap((0,1.4,-1.05),(0,1.0,-1.95),.37,.24,f,'tail1',L='scale',m=.25,ro=.4); m.cap((0,1.0,-1.95),(0,.65,-2.8),.24,.13,f,'tail2',L='scale',m=.25,ro=.4); m.cap((0,.65,-2.8),(0,.7,-3.6),.13,.03,f,'tail3',L='scale',m=.25,ro=.4)
    for a in(-.6,0,.6): m.crystal((0,.7,-3.5),(S(a),.3,-Co(a)),.7,.14,b,'tail3',m=-.5,n=5)
    quad(m,1.45,.86,.5,f,b,f,.18,claw='#e8d8b8')
    for g,s in((1,'l'),(-1,'r')):
        m.eye((g*.2,3.21,1.86),.05,'#fff0a0','head',(g*.7,.1,1),glow=True)
        for q in([(.16,3.32,1.56),(.34,3.56,1.24),(.4,3.96,.88),(.3,4.2,.76)],[(.24,3.2,1.5),(.48,3.28,1.24),(.62,3.5,.98)],[(.24,3.02,1.54),(.44,2.98,1.34),(.54,3.02,1.14)]): m.horn([(g*x,y,z) for x,y,z in q],.1,d,'head',.005,9,ridge=.12,m=.2)
        for i in range(6): z=1.98+i*.075; m.horn([(g*(.15-i*.012),2.96,z),(g*(.145-i*.012),2.82,z+.01)],.028,'#fff0d0','head',.001,5); m.horn([(g*(.1-i*.008),2.86,z-.03),(g*(.1-i*.008),2.98,z-.02)],.022,'#fff0d0','jaw',.001,5)
        m.cap((g*.38,2.05,.3),(g*1.15,2.95,.1),.18,.1,f,'w'+s,L='scale'); m.wing((g*.34,2.0,.15),[(g*1.2,3.05,.1),(g*3.2,3.5,-.5),(g*3.3,2.1,-1.2),(g*2.3,1.4,-1.5),(g*.7,1.4,-1.0)],'#b83a20','w'+s,d,.16); m.horn([(g*1.2,3.02,.1),(g*1.28,3.3,.2),(g*1.18,3.46,.32)],.07,'#e8d8b8','w'+s)
    for i in range(20): t=i/19; z=1.35-t*4.5; y=(2.95-(1.35-z)*1.5 if z>.75 else 2.16 if z>-.8 else 2.1+(z+.8)*.55); m.crystal((0,y-.06,z),(0,1,-.7),.42*(1-t*.5),.09*(1-t*.4),b,'neck2' if z>1.2 else 'neck' if z>.75 else 'body' if z>-1.05 else 'tail1' if z>-1.95 else 'tail2',m=-.45,n=5)
    m.build()

@mon
def nihl():
    m=Mon('nihl','float',.05,.14,rough=.0); f,d,g0='#1a1626','#0c0a14','#c8b8ff'; m.meta['size']=2.4; m.meta['fly']=.4; r=np.random.default_rng(2)
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,1.6,0)); m.bone('head','body',(0,2.75,.12)); m.bone('tail1','body',(0,1.0,0)); m.bone('tail2','tail1',(0,.3,-.2)); m.bone('halo','head',(0,2.95,-.1))
    m.ell((0,2.2,0),(.55,.42,.32),f,'body',L='cloth'); m.cap((0,1.9,0),(0,1.2,-.02),.36,.5,f,'body',L='cloth'); m.cap((0,1.2,-.02),(0,.5,-.1),.5,.62,d,'tail1',L='cloth'); m.cap((0,.5,-.1),(.1,-.1,-.35),.55,.2,d,'tail2',L='cloth')
    m.ell((0,2.95,.06),(.26,.32,.26),f,'head',L='cloth'); m.ball((0,2.92,.2),(.2,.27,.16),'#e8e4f4','head',ro=.2,n=18)
    m.ball((0,2.76,.35),(.012,.06,.01),'#16101e','head')
    for i in range(24): a=i/24*2*PI; big=i%3==0; m.crystal((S(a)*.62,2.98+Co(a)*.62,-.16),(S(a),Co(a),0),.5 if big else .22,.045,g0,'halo',m=-.7,n=4)
    P=[(S(i/32*2*PI)*.58,2.98+Co(i/32*2*PI)*.58,-.16) for i in range(33)]; m.horn(P,.022,g0,'halo',.022,6,m=-.6)
    for g,s in((1,'l'),(-1,'r')):
        m.ball((g*.08,2.96,.335),(.045,.02,.02),'#16101e','head'); m.bone('a'+s+'1','body',(g*.5,2.3,0)); m.bone('a'+s+'2','a'+s+'1',(g*.95,1.95,.15)); m.cap((g*.48,2.3,0),(g*.95,1.95,.15),.2,.14,f,'a'+s+'1',L='cloth'); m.cap((g*.95,1.95,.15),(g*1.2,2.1,.6),.16,.24,d,'a'+s+'2',L='cloth')
        for k in range(5): a=(k-2)*.3; m.horn([(g*1.2,2.12,.62),(g*(1.2+S(a)*.2),2.24+Co(a)*.05,.86),(g*(1.2+S(a)*.3),2.16,1.08)],.04,'#e8e4f4','a'+s+'2',.004,6)
        for w,(up,ln) in enumerate(((.95,2.3),(.25,2.1),(-.45,1.7))):
            n='w'+s if w==0 else 'w%s%d'%(s,w+2); m.bone(n,'body',(g*.3,2.2-w*.2,-.2))
            for i in range(8): t=i/7; a=up-t*.55; l=ln*(1-.45*t); m.horn([(g*(.3+t*.25),2.25-w*.22,-.22),(g*(.3+Co(a)*l*.55),2.25-w*.22+S(a)*l*.55+.12,-.34),(g*(.3+Co(a)*l),2.25-w*.22+S(a)*l,-.42)],.13,['#2a2340','#3a3058','#1c172c'][i%3],n,.006,6,'hair',flat=.16)
    m.build()

@mon
def herz():        # wahre Gestalt: Herz der Stille
    m=Mon('herz','float',.05,.1); g0='#f4d8ff'; m.meta['size']=2.2; m.meta['fly']=1.4; r=np.random.default_rng(12)
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,1.6,0)); m.bone('halo','body',(0,1.6,0)); m.bone('halo2','body',(0,1.6,0)); m.ell((0,1.6,0),(.62,.66,.62),'#120e1c','body',L='plain',ro=.05); m.ball((0,1.6,.3),(.42,.42,.4),'#e8dcff','body',m=-.4,n=22); m.ball((0,1.6,.52),(.2,.2,.2),'#4a2a8a','body',n=18); m.ball((0,1.6,.64),(.09,.09,.1),'#05030a','body')
    for i in range(26): a=r.random()*2*PI; e=(r.random()-.5)*2.6; v=(S(a)*Co(e),S(e),Co(a)*Co(e)); 
    for i in range(30):
        k=i+.5; ph=math.acos(1-2*k/30); th=PI*(1+5**.5)*k; v=(math.cos(th)*S(ph),math.cos(ph),math.sin(th)*S(ph))
        if v[2]>.55: continue
        m.crystal((v[0]*.55,1.6+v[1]*.58,v[2]*.55),v,.7+.5*r.random(),.1,'#6a4ab8' if i%3 else g0,'body',m=-.35 if i%3 else -.7,n=5)
    for b,rad,ax in(('halo',1.5,0),('halo2',1.85,1)):
        P=[((S(i/40*2*PI)*rad,1.6+Co(i/40*2*PI)*rad*.4,Co(i/40*2*PI)*rad*.9) if ax==0 else (S(i/40*2*PI)*rad*.8,1.6+Co(i/40*2*PI)*rad,S(i/40*2*PI)*rad*.4)) for i in range(41)]; m.horn(P,.03,g0,b,.03,6,m=-.6)
        for i in range(0,40,5): m.crystal(P[i],(P[i][0],P[i][1]-1.6,P[i][2]),.34,.07,'#ffe8a0',b,m=-.7,n=4)
    m.build()

# ------------------------------------------------------------ Kapselgeister: sieben Arten, je drei Gestalten
def geist(id,st,f,b,ac,ears='fox',tail='fox',L='hair',horn=None,wing=None,crys=None,glow=None,shell=None,mane=None,eyec='#3a2a1a'):
    g_=[.0,.5,1.0][st-1]; q=lambda a,c:a+(c-a)*g_; m=Mon(f'{id}{st}','quad',[.02,.026,.034][st-1],.07,rough=.003 if L=='hair' else 0); m.meta['size']=q(.8,1.6)
    H=q(.3,.92); Ln=q(.2,.5); W=q(.12,.22); hr=q(.23,.24); hy=H+q(.3,.55); hz=Ln+q(.06,.28)
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,H,0)); m.bone('neck','body',(0,H+.06,Ln*.7)); m.bone('head','neck',(0,hy-hr*.4,hz-.03)); m.bone('tail1','body',(0,H+.04,-Ln)); m.bone('tail2','tail1',(0,H+q(.12,.2),-Ln-q(.2,.4)))
    m.ell((0,H+.03,Ln*.35),(W*1.35,W*1.45,Ln*.85),f,'body',L=L); m.ell((0,H,-Ln*.45),(W*1.2,W*1.25,Ln*.8),f,'body',L=L); m.ell((0,H-W*.5,0),(W*.95,W*.8,Ln*1.1),b,'body',L=L); m.cap((0,H+W*.6,Ln*.75),(0,hy-hr*.5,hz-.05),W*.95,W*.75,f,'neck',L=L)
    m.ell((0,hy,hz),(hr,hr*.92,hr*.92),f,'head',L=L); m.cap((0,hy-hr*.28,hz+hr*.7),(0,hy-hr*.36,hz+hr*q(.95,1.35)),hr*.42,hr*.24,b,'head',L=L,k=.05); m.ball((0,hy-hr*.22,hz+hr*q(1.2,1.6)),(hr*.13,hr*.1,hr*.09),'#1a1014','head')
    lr=q(.058,.085)
    quad(m,H*.98,Ln*.85,W,f,b,f,lr,foot=ac,claw='#f2e6d0' if st>1 else ac)
    for g in(1,-1):
        er=hr*q(.27,.17); m.eye((g*hr*.46,hy+hr*.08,hz+hr*.72),er,eyec,'head',(g*.38,.05,1))
        if ears=='fox': m.cap((g*hr*.6,hy+hr*.62,hz-.02),(g*hr*1.05,hy+hr*q(1.7,2.1),hz-.06),hr*.34,.012,f,'head',L=L,k=.03); m.cap((g*hr*.62,hy+hr*.75,hz+.03),(g*hr*.95,hy+hr*q(1.45,1.8),hz-.01),hr*.19,.006,ac,'head',L=L,k=.01)
        if ears=='drop': m.cap((g*hr*.85,hy+hr*.35,hz-.04),(g*hr*1.4,hy-hr*.6,hz-.08),hr*.3,hr*.2,ac,'head',L=L,k=.03)
        if ears=='fin': m.wing((g*hr*.8,hy,hz-.05),[(g*hr*1.6,hy+hr*.9,hz-.14),(g*hr*1.9,hy+hr*.1,hz-.2),(g*hr*1.4,hy-hr*.6,hz-.14)],ac,'head',f)
        if ears=='long': m.cap((g*hr*.4,hy+hr*.7,hz-.03),(g*hr*.75,hy+hr*2.5,hz-.16),hr*.26,hr*.14,f,'head',L=L,k=.03)
        if horn and st>1: m.horn([(g*hr*.4,hy+hr*.75,hz-.02),(g*hr*.95,hy+hr*1.5,hz-.18),(g*hr*.9,hy+hr*q(1.6,2.9),hz-.2)],hr*.24,horn,'head',.004,8,ridge=.1)
        if wing and st>1: w=q(.5,1.5); m.bone('w'+('l' if g>0 else 'r'),'body',(g*W,H+W*1.1,Ln*.2)); m.wing((g*W*.8,H+W*1.2,Ln*.2),[(g*(W+w*.35),H+W+w*.75,0),(g*(W+w),H+W+w*.7,-w*.25),(g*(W+w*.95),H+W+w*.1,-w*.45),(g*(W+w*.4),H+W*.8,-w*.4)],wing,'w'+('l' if g>0 else 'r'),f)
    if horn and st==1: m.horn([(0,hy+hr*.85,hz+.05),(0,hy+hr*1.4,hz+.04)],hr*.18,horn,'head',.004,7)
    tl=q(.32,.8)
    if tail=='fox': m.cap((0,H+.06,-Ln-.02),(0,H+q(.16,.26),-Ln-tl*.45),lr*.8,q(.1,.17),f,'tail1',L=L); m.cap((0,H+q(.16,.26),-Ln-tl*.45),(0,H+q(.36,.62),-Ln-tl),q(.1,.17),.015,ac,'tail2',L=L)
    if tail=='lizard': m.cap((0,H,-Ln),(0,H*.6,-Ln-tl*.55),W*.75,W*.42,f,'tail1',L=L); m.cap((0,H*.6,-Ln-tl*.55),(0,H*.5,-Ln-tl*1.15),W*.42,.015,ac,'tail2',L=L)
    if tail=='leaf': m.cap((0,H,-Ln),(0,H+q(.12,.2),-Ln-tl*.4),W*.4,W*.25,f,'tail1',L=L); [m.horn([(0,H+q(.12,.2),-Ln-tl*.4),(S(a)*tl*.35,H+q(.28,.4),-Ln-tl*.62),(S(a)*tl*.5,H+q(.36,.6),-Ln-tl*.95)],tl*.2,ac,'tail2',.006,7,'leather',flat=.18) for a in(-1,0,1)]
    if tail=='star': m.cap((0,H,-Ln),(0,H+q(.2,.4),-Ln-tl*.7),W*.3,W*.16,f,'tail1',L=L); [m.crystal((0,H+q(.2,.4),-Ln-tl*.75),(S(a),Co(a),0),q(.12,.26),q(.035,.06),glow or ac,'tail2',m=-.8,n=4) for a in [i*2*PI/5 for i in range(5)]]
    if mane and st>1:
        for i in range(14): a=i/14*2*PI; r1=hr*q(1.2,1.7); m.horn([(S(a)*hr*.8,hy-hr*.1+Co(a)*hr*.8,hz-hr*.5),(S(a)*r1,hy-hr*.1+Co(a)*r1,hz-hr*.8),(S(a)*r1*1.25,hy+Co(a)*r1*1.3,hz-hr*1.4)],hr*.4,mane,'head',.006,6,'plain' if glow else 'hair',m=-.5 if glow else 0,flat=.5)
    if shell: m.ell((0,H+W*1.0,-Ln*.05),(W*1.9,W*1.55,Ln*1.15),shell,'body',L='plate',ro=.5,k=.02); [m.crystal((S(a)*W*1.1,H+W*2.1,Co(a)*Ln*.6),(S(a)*.5,1,Co(a)*.5),q(.1,.3),q(.04,.08),ac,'body',m=-.2) for a in(0,1.6,3.1,4.7)] if st>1 else None
    if crys:
        for i in range(3+st*2): z=Ln*.7-i*Ln*1.5/(2+st*2); m.crystal((0,H+W*1.3,z),(0,1,-.5),q(.1,.32),q(.035,.07),crys,'body',m=-.45,n=5)
    m.build()
for n,kw in dict(glut=dict(f='#e8602a',b='#fff2e4',ac='#ffb040',tail='fox',glow='#ffb030',mane='#ff8a2a',crys='#ff3a2a',eyec='#8a3a10'),
    welle=dict(f='#e4f0fc',b='#ffffff',ac='#5aaef0',ears='long',tail='fox',crys='#7ad4ff',mane='#9ad0f8',eyec='#1a5ac8'),
    moos=dict(f='#ece2c8',b='#faf4e6',ac='#5aa040',ears='fox',tail='leaf',horn='#7a5a34',mane='#6ab048',crys='#ff9ac4',eyec='#3a8a3a'),
    sturm=dict(f='#3c4668',b='#f2f2f6',ac='#ffe040',ears='fox',tail='fox',glow='#ffe860',mane='#f2f2f6',crys='#4ab0ff',eyec='#e8b020'),
    licht=dict(f='#f6efe0',b='#ffffff',ac='#f0b8d8',ears='fox',tail='star',horn='#ffd870',wing='#ffe8b0',glow='#ffe890',eyec='#5a3a8a'),
    schatten=dict(f='#3a2a4a',b='#7a4a9a',ac='#c050e0',ears='none',tail='fox',wing='#8a3ab8',mane='#b050e0',crys='#d070ff',eyec='#e040a0'),
    stein=dict(f='#7a7068',b='#a89880',ac='#5ad040',ears='none',tail='lizard',L='leather',crys='#7af05a',shell='#6a625a',eyec='#3ad040')).items():
    for st in(1,2,3): REG[f'{n}{st}']=(lambda n=n,st=st,kw=kw:geist(n,st,**kw))

# ------------------------------------------------------------ Neue Gegner nach den gemalten Bögen (helle Grundfarben, je Gebiet eingefärbt)
@mon
def kwolf():       # Kristallwolf: Grauwolf mit roter Mähne und Kristallzacken
    m=Mon('kwolf','quad',.028,.09,rough=.006); f,b,d,mn,cr='#9aa0aa','#e4e6ea','#5a616c','#d84a3a','#9adcff'; m.meta['size']=1.2
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.82,0)); m.bone('neck','body',(0,.98,.44)); m.bone('head','neck',(0,1.12,.66)); m.bone('jaw','head',(0,1.03,.72)); m.bone('tail1','body',(0,.9,-.52)); m.bone('tail2','tail1',(0,.84,-.86))
    m.ell((0,.9,.26),(.25,.31,.34),f,'body',L='hair'); m.ell((0,.86,-.14),(.19,.22,.36),f,'body',L='hair'); m.ell((0,.88,-.42),(.2,.24,.25),f,'body',L='hair'); m.ell((0,.7,.1),(.15,.11,.42),b,'body',L='hair')
    m.cap((0,1.0,.4),(0,1.15,.66),.22,.14,d,'neck',L='hair'); m.ell((0,1.18,.72),(.15,.135,.17),f,'head',L='hair'); m.cap((0,1.14,.84),(0,1.09,1.08),.09,.055,b,'head',L='hair',k=.05); m.cap((0,1.05,.8),(0,1.01,1.0),.06,.035,b,'jaw',L='hair',k=.015); m.ball((0,1.12,1.13),(.034,.026,.026),'#120c10','head')
    m.cap((0,.92,-.54),(0,.88,-.86),.08,.12,d,'tail1',L='hair'); m.cap((0,.88,-.86),(0,.74,-1.18),.12,.03,mn,'tail2',L='hair')
    quad(m,.84,.46,.18,f,b,d,.066,claw='#1c1418')
    for g in(1,-1):
        m.cap((g*.08,1.28,.68),(g*.13,1.46,.62),.055,.012,d,'head',L='hair',k=.03); m.eye((g*.072,1.2,.86),.028,'#ff5a3a','head',(g*.35,.05,1),slit=True)
        for z in(.9,.96,1.02): m.horn([(g*(.055-(z-.9)*.12),1.06,z),(g*(.055-(z-.9)*.12),1.0,z+.008)],.012,'#f4ecd8','head',.001,5)
    for i in range(12): z=.62-i*.1; m.horn([(0,1.1-.02*i,z),(S(i)*.03,1.32-.03*i,z-.09),(0,1.36-.035*i,z-.2)],.06,mn,'neck' if i<2 else 'body',.004,6,'hair',flat=.5)
    for i,(x,z,a) in enumerate(((.12,.2,.4),(-.12,.05,-.4),(.14,-.15,.5),(-.13,-.3,-.5),(0,-.05,0),(.05,.35,.2))): m.crystal((x,1.1,z),(a,1,-.4),.34-.02*i,.06,cr,'body',m=-.45,n=5)
    m.build()

@mon
def fgolem():      # Felskoloss: Brocken mit glühenden Adern
    m=Mon('fgolem','biped',.04,.04,rough=.016,grain=.9); f,d,g0='#b0aaa4','#7a746e','#ffb040'; m.meta['size']=1.6
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.95,0)); m.bone('head','body',(0,1.7,.2))
    m.ell((0,1.32,0),(.56,.42,.4),f,'body',L='leather',rot=(.15,0,0)); m.ell((0,.9,0),(.34,.26,.26),d,'body',L='leather'); m.ell((0,1.72,.24),(.2,.18,.2),f,'head',L='leather'); m.ell((.32,1.62,-.1),(.3,.22,.26),d,'body',L='leather'); m.ell((-.34,1.6,-.08),(.28,.22,.26),f,'body',L='leather')
    for g,s in((1,'l'),(-1,'r')):
        m.bone('a'+s+'1','body',(g*.56,1.55,0)); m.bone('a'+s+'2','a'+s+'1',(g*.8,1.08,.06)); m.ell((g*.66,1.5,0),(.24,.22,.22),d,'a'+s+'1',L='leather'); m.cap((g*.7,1.36,.02),(g*.8,1.0,.06),.16,.2,f,'a'+s+'1',L='leather'); m.ell((g*.84,.66,.14),(.27,.3,.27),f,'a'+s+'2',L='leather')
        m.bone('l'+s+'1','body',(g*.24,.78,0)); m.bone('l'+s+'2','l'+s+'1',(g*.28,.42,.02)); m.cap((g*.24,.78,0),(g*.28,.42,.02),.17,.16,d,'l'+s+'1',L='leather'); m.ell((g*.3,.18,.06),(.22,.2,.26),f,'l'+s+'2',L='leather')
        m.eye((g*.09,1.75,.42),.04,g0,'head',glow=True); m.crystal((g*.36,1.8,-.16),(g*.4,1,-.3),.36,.09,g0,'body',m=-.6,n=5); m.ball((g*.84,.66,.4),.07,g0,'a'+s+'2',m=-.8)
        for k in range(3): m.horn([(g*(.1+k*.14),1.5-k*.12,.36),(g*(.18+k*.14),1.32-k*.12,.38),(g*(.14+k*.14),1.12-k*.1,.36)],.022,g0,'body',.012,5,m=-.85)
    m.ball((0,1.35,.42),.11,g0,'body',m=-.85); m.build()

@mon
def fangblume():   # Fangblume: Klappfalle auf Stängel, Blätter, Dornranken
    m=Mon('fangblume','plant',.032,.06,rough=.004); f,d,l,t='#7ac050','#4a8a34','#d84a5a','#fff2d8'; m.meta['size']=1.3
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.1,0)); m.bone('neck','body',(0,.6,-.05)); m.bone('head','neck',(0,1.15,.1)); m.bone('jaw','head',(0,1.08,.12))
    m.ell((0,.08,0),(.38,.12,.38),'#6a5238','body',L='hair'); m.cap((0,.12,0),(0,.62,-.08),.13,.1,d,'body'); m.cap((0,.62,-.08),(0,1.1,.06),.1,.1,d,'neck')
    m.ell((0,1.28,.3),(.36,.16,.4),f,'head',rot=(-.5,0,0)); m.ell((0,1.24,.34),(.3,.1,.34),l,'head',rot=(-.5,0,0),k=.02)
    m.ell((0,1.0,.3),(.36,.14,.38),f,'jaw',rot=(.25,0,0)); m.ell((0,1.04,.34),(.3,.08,.32),l,'jaw',rot=(.25,0,0),k=.02)
    for i in range(12): a=(i/11-.5)*2.6; m.horn([(S(a)*.34,1.28+Co(a)*.05-.06,.3+Co(a)*.36),(S(a)*.38,1.12,.34+Co(a)*.42)],.03,t,'head',.002,6); m.horn([(S(a+.13)*.34,1.02,.3+Co(a+.13)*.36),(S(a+.13)*.38,1.18,.34+Co(a+.13)*.42)],.028,t,'jaw',.002,6)
    for i in range(7): a=i/7*2*PI+.2; m.horn([(S(a)*.15,.14,Co(a)*.15),(S(a)*.6,.38,Co(a)*.6),(S(a)*.95,.1,Co(a)*.95)],.18,f if i%2 else d,'body',.01,7,'leather',flat=.15)
    for i,g in enumerate((1,-1)):
        m.bone('t%d'%i,'body',(g*.16,.25,0)); m.bone('t%db'%i,'t%d'%i,(g*.6,.8,.05)); m.horn([(g*.14,.22,0),(g*.5,.5,-.05),(g*.62,.82,.05)],.055,d,'t%d'%i,.04,7,'leather'); m.horn([(g*.62,.82,.05),(g*.66,1.1,.28),(g*.55,1.05,.5)],.04,d,'t%db'%i,.01,7,'leather')
        for k in range(4): m.horn([(g*(.42+k*.06),.46+k*.12,-.02),(g*(.52+k*.06),.52+k*.12,-.08)],.018,t,'t%d'%i)
    m.build()

@mon
def sensenmann():  # Schemen mit Kapuzenmantel, Knochenmaske und Sense
    m=Mon('sensenmann','float',.03,.09); f,d,g0,bo='#4e4266','#2a2238','#b8ff9a','#ece4d0'; m.meta['size']=1.5; m.meta['fly']=.35
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,1.1,0)); m.bone('head','body',(0,1.75,.05)); m.bone('tail1','body',(0,.7,-.02)); m.bone('tail2','tail1',(0,.25,-.1))
    m.cap((0,1.5,0),(0,1.0,0),.24,.36,f,'body',L='cloth'); m.cap((0,1.0,0),(0,.45,-.05),.36,.46,f,'tail1',L='cloth'); m.cap((0,.45,-.05),(0,.05,-.15),.46,.12,d,'tail2',L='cloth')
    m.ell((0,1.8,0),(.22,.26,.24),f,'head',L='cloth'); m.ell((0,1.78,.1),(.16,.2,.16),d,'head',cut=True,k=-.02); m.ball((0,1.76,.09),(.12,.15,.1),bo,'head',ro=.3,n=16)
    for g in(1,-1): m.eye((g*.05,1.79,.18),.024,g0,'head',glow=True)
    m.ball((0,1.69,.17),(.05,.02,.02),'#1a1420','head')
    for g,s in((1,'l'),(-1,'r')):
        m.bone('a'+s+'1','body',(g*.26,1.5,0)); m.bone('a'+s+'2','a'+s+'1',(g*.5,1.25,.15)); m.cap((g*.24,1.5,0),(g*.5,1.25,.15),.12,.1,f,'a'+s+'1',L='cloth'); m.cap((g*.5,1.25,.15),(g*.56,1.1,.36),.1,.15,f,'a'+s+'2',L='cloth'); m.ball((g*.56,1.08,.42),.05,bo,'a'+s+'2')
    m.horn([(.58,.3,.4),(.58,1.2,.42),(.56,2.1,.36)],.025,'#4a3a2a','arl' if False else 'a'+'l'+'2',.025,6,'leather')
    m.horn([(.56,2.08,.36),(.78,2.2,.52),(1.02,2.12,.62),(1.14,1.92,.6)],.06,'#c8d0d8','al2',.004,6,m=.8,ro=.25,flat=.18)
    for i in range(10): a=i/10*2*PI; m.horn([(S(a)*.4,.35,Co(a)*.4-.05),(S(a)*.5,.15,Co(a)*.5-.1),(S(a)*.55,-.05,Co(a)*.55-.12)],.08,d,'tail2',.01,5,'cloth',flat=.3)
    m.build()

@mon
def greif():       # Greif: Löwenleib, Adlerkopf und Schwingen
    m=Mon('greif','quad',.034,.09,rough=.004); f,b,w,bk='#c8a070','#f0e2c8','#f6f2ea','#e8b040'; m.meta['size']=1.5
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,.9,0)); m.bone('neck','body',(0,1.15,.5)); m.bone('head','neck',(0,1.5,.7)); m.bone('jaw','head',(0,1.44,.82)); m.bone('tail1','body',(0,.95,-.6)); m.bone('tail2','tail1',(0,.8,-1.0)); m.bone('wl','body',(.2,1.2,.2)); m.bone('wr','body',(-.2,1.2,.2))
    m.ell((0,.98,.28),(.28,.32,.38),f,'body',L='hair'); m.ell((0,.92,-.2),(.24,.26,.42),f,'body',L='hair'); m.ell((0,.78,.05),(.18,.13,.5),b,'body',L='hair')
    m.cap((0,1.1,.42),(0,1.45,.66),.24,.17,w,'neck',L='hair'); m.ell((0,1.55,.74),(.16,.15,.18),w,'head',L='hair')
    m.horn([(0,1.56,.88),(0,1.55,1.04),(0,1.42,1.12)],.07,bk,'head',.004,8,ro=.3); m.horn([(0,1.47,.86),(0,1.45,.98)],.04,'#b8822a','jaw',.004)
    m.cap((0,.96,-.62),(0,.84,-1.0),.06,.05,f,'tail1',L='hair'); m.ell((0,.78,-1.08),(.08,.08,.12),'#6a4a2a','tail2',L='hair')
    quad(m,.92,.5,.22,f,b,f,.075,claw='#2a1c14')
    for g,s in((1,'l'),(-1,'r')):
        m.eye((g*.09,1.6,.86),.03,'#ffd23a','head',(g*.6,0,1))
        for i in range(4): m.horn([(g*.06,1.66-.03*i,.66-.06*i),(g*.1,1.78-.04*i,.52-.08*i),(g*.08,1.82-.06*i,.36-.1*i)],.04,w,'head',.004,6,'hair',flat=.4)
        m.cap((g*.22,1.22,.2),(g*.6,1.5,.1),.09,.06,'#8a6a40','w'+s,L='hair')
        for i in range(9): x=.3+i*.08; ln=.42+.3*S(i/8*PI*.75); a=i/8*.9; m.horn([(g*x,1.42+.03*i,.02),(g*(x+.1+ln*.25),1.52+.04*i+ln*.2,-.1-.02*i),(g*(x+.18+ln*.5),1.58+.05*i+ln*.35,-.2-.04*i)],.08,w if i%3 else '#8a6a40','w'+s,.012,6,'hair',flat=.18)
    m.build()

@mon
def daemon():      # Flügeldämon: großer Gehörnter mit Schwingen
    m=Mon('daemon','biped',.034,.07,rough=.004); f,d,g0='#c05048','#5a1f24','#ffd24a'; m.meta['size']=1.9
    m.bone('root',None,(0,0,0)); m.bone('body','root',(0,1.0,0)); m.bone('head','body',(0,1.9,.08)); m.bone('jaw','head',(0,1.82,.2)); m.bone('tail1','body',(0,.9,-.2)); m.bone('tail2','tail1',(0,.6,-.7)); m.bone('wl','body',(.2,1.65,-.15)); m.bone('wr','body',(-.2,1.65,-.15))
    m.ell((0,1.5,0),(.42,.34,.26),f,'body',L='leather'); m.ell((0,1.08,.02),(.3,.3,.22),d,'body',L='leather'); m.ell((0,1.98,.1),(.2,.2,.2),f,'head',L='leather'); m.ell((0,1.86,.24),(.13,.06,.12),d,'jaw',k=.015)
    m.horn([(0,.92,-.22),(0,.62,-.6),(.1,.55,-1.0),(.2,.8,-1.2)],.07,f,'tail1',.02,7,'scale')
    for g,s in((1,'l'),(-1,'r')):
        m.eye((g*.08,2.02,.26),.035,g0,'head',glow=True); m.horn([(g*.12,2.12,.06),(g*.32,2.3,-.02),(g*.4,2.55,.08),(g*.34,2.72,.2)],.07,'#2a1a1c','head',.004,8,ridge=.12)
        m.bone('a'+s+'1','body',(g*.42,1.62,0)); m.bone('a'+s+'2','a'+s+'1',(g*.62,1.24,.06)); m.ell((g*.46,1.66,0),(.17,.15,.15),d,'a'+s+'1',L='plate',m=.3,ro=.45); m.cap((g*.46,1.6,0),(g*.62,1.24,.06),.12,.1,f,'a'+s+'1',L='leather'); m.cap((g*.62,1.24,.06),(g*.66,.9,.26),.1,.11,f,'a'+s+'2',L='leather')
        for k in(-1,0,1): m.horn([(g*.66+k*.04,.86,.3),(g*.68+k*.07,.72,.38),(g*.68+k*.07,.64,.34)],.028,'#1c1214','a'+s+'2')
        m.bone('l'+s+'1','body',(g*.18,.88,0)); m.bone('l'+s+'2','l'+s+'1',(g*.24,.48,.1)); m.cap((g*.18,.88,0),(g*.24,.48,.1),.14,.1,d,'l'+s+'1',L='leather'); m.cap((g*.24,.48,.1),(g*.23,.1,-.04),.09,.07,d,'l'+s+'2',L='leather'); m.ell((g*.23,.06,.06),(.09,.06,.15),'#1c1214','l'+s+'2')
        m.wing((g*.16,1.62,-.18),[(g*.5,2.3,-.3),(g*1.35,2.35,-.45),(g*1.3,1.5,-.5),(g*.6,1.05,-.35)],'#7a2430','w'+s,d)
    m.build()

# ------------------------------------------------------------ Kapselgeister im AERU-Stil (feines Raster, Trickfilm-Proportionen, Lider, Glanzaugen, Leucht-Flammen)
def glutfuchs(st):
    """Glut: Feuerfuchs nach dem gemalten Bogen – großer Kopf, Riesenohren, Wangen- und Brustflausch, Stirn- und Halsjuwel, Flammenschweif."""
    s=[.75,1.0,1.35][st-1]; P=lambda x,y,z:(x*s,y*s,z*s); R=lambda r:r*s
    m=Mon(f'glut{st}','quad',.011*s,.03*s,rough=.0008*s,grain=2/s); m.meta['size']=.75*s; m.meta['uv']=2.2
    f,dk,cr,fl,fy,gem,gd,ey='#f25a1c','#b0261a','#fff4e4','#ff8418','#ffa820','#d81830','#f2c04a','#e08a1a'; hx=dict(L='hair',ro=.7); pl=dict(L='plain',ro=.75)
    Y=.27; H=.66
    m.bone('root',None,(0,0,0)); m.bone('body','root',P(0,Y,0)); m.bone('neck','body',P(0,Y+.1,.13)); m.bone('head','neck',P(0,H-.1,.2)); m.bone('jaw','head',P(0,H-.13,.38))
    m.bone('tail1','body',P(0,Y+.03,-.19)); m.bone('tail2','tail1',P(0,Y+.2,-.4)); m.bone('tail3','tail2',P(0,Y+.48,-.5))
    # Rumpf, rund und kurz
    m.ell(P(0,Y+.03,.05),(R(.15),R(.155),R(.18)),f,'body',**hx); m.ell(P(0,Y,-.09),(R(.145),R(.14),R(.15)),f,'body',**hx); m.ell(P(0,Y-.04,.05),(R(.1),R(.09),R(.17)),cr,'body',k=R(.03),**pl)
    m.cap(P(0,Y+.08,.12),P(0,H-.12,.2),R(.105),R(.095),f,'neck',**hx)
    # Brustflausch: weiche Büschel, ins Fell verschmolzen
    m.ell(P(0,H-.22,.22),(R(.1),R(.085),R(.07)),cr,'neck',k=R(.04),**pl)
    for i in range(9):
        a=(i-4)*.34; x0,z0=S(a)*.085,.24+Co(a)*.03
        m.horn([P(x0,H-.2,z0),P(x0*1.4,H-.29,z0+.04),P(x0*1.6,H-.35,z0+.01)],R(.05),cr,'neck',R(.012),9,'hair',ro=.85,flat=.6)
    # Kopf (groß)
    m.ell(P(0,H,.24),(R(.215),R(.185),R(.18)),f,'head',**hx); m.ell(P(0,H-.08,.36),(R(.1),R(.06),R(.075)),cr,'head',k=R(.03),**pl)
    m.cap(P(0,H-.05,.37),P(0,H-.07,.47),R(.07),R(.04),cr,'head',k=R(.035),**pl); m.ell(P(0,H-.105,.42),(R(.045),R(.022),R(.045)),cr,'jaw',k=R(.015),**pl)
    m.ell(P(0,H-.1,.445),(R(.028),R(.007),R(.02)),'#6a2030','head',cut=True,k=-R(.004))
    m.ball(P(0,H-.045,.482),(R(.027),R(.02),R(.018)),'#2a1418','head',ro=.08)
    # Flammen-Schopf (leuchtet)
    for a,h,c in((-.6,.2,fl),(0,.32,fy),(.6,.2,fl),(-.28,.27,fy),(.3,.26,fl),(-.9,.13,fl),(.9,.13,fl)):
        m.horn([P(S(a)*.08,H+.14,.27-abs(a)*.03),P(S(a)*.13,H+.18+h*.5,.24-abs(a)*.05),P(S(a)*.12+a*.07,H+.16+h,.14)],R(.05),c,'head',R(.004),8,'plain',m=-.12,ro=.3,flat=.45)
    # Stirnjuwel mit Goldfassung
    m.ell(P(0,H+.1,.405),(R(.032),R(.042),R(.014)),gd,'head',L='plain',m=.85,ro=.25,k=R(.006)); m.crystal(P(0,H+.1,.41),(0,.1,1),R(.028),R(.022),gem,'head',m=-.3,ro=.05,n=6)
    for g,sd in((1,'l'),(-1,'r')):
        # große Glanzaugen mit Lid
        m.eye(P(g*.088,H+.012,.35),R(.062),ey,'head',(g*.3,.02,1),n=22,white='#fff6ea')
        m.horn([P(g*.138,H+.06,.375),P(g*.165,H+.08,.35),P(g*.18,H+.085,.33)],R(.007),'#3a1a10','head',R(.002),5)
        # Riesenohren: außen orange, Spitze dunkelrot, innen Flausch
        m.cap(P(g*.11,H+.12,.2),P(g*.25,H+.42,.15),R(.1),R(.02),f,'head',k=R(.02),**hx); m.cap(P(g*.215,H+.34,.16),P(g*.265,H+.46,.14),R(.04),R(.008),dk,'head',k=R(.014),**hx)
        m.cap(P(g*.125,H+.17,.25),P(g*.22,H+.36,.2),R(.045),R(.008),cr,'head',k=R(.006),**pl)
        # Wangenflausch (weich, spitz nach außen)
        for dy,dz,l in((.0,.0,.12),(-.05,.02,.1),(-.095,.035,.07)): m.horn([P(g*.13,H-.02+dy,.29+dz),P(g*(.15+l*.6),H-.045+dy,.27+dz),P(g*(.15+l*.9),H-.1+dy*1.2,.22+dz)],R(.05),cr,'head',R(.01),9,'hair',ro=.85,flat=.6)
        # kurze, runde Beine mit hellen Pfoten
        for n,z in(('f',.12),('b',-.12)):
            a=n+sd; hip=P(g*.085,Y-.02,z); kn=P(g*.095,Y*.5,z+(.01 if n=='f' else -.015)); ft=P(g*.095,.05,z+.01)
            m.bone(a+'1','body',hip); m.bone(a+'2',a+'1',kn)
            m.cap(hip,kn,R(.08 if n=='b' else .066),R(.052),f,a+'1',**hx); m.cap(kn,ft,R(.05),R(.046),f,a+'2',**hx)
            m.ell(P(g*.095,.042,z+.035),(R(.056),R(.042),R(.07)),cr,a+'2',k=R(.025),**pl)
    # Halsband mit Juwel
    m.horn([P(S(a)*.108,H-.17,.2+Co(a)*.092) for a in [i*2*PI/16 for i in range(17)]],R(.014),gd,'neck',R(.014),6,'plain',m=.85,ro=.25)
    m.ell(P(0,H-.2,.3),(R(.036),R(.044),R(.014)),gd,'neck',L='plain',m=.85,ro=.25,k=R(.006)); m.crystal(P(0,H-.2,.305),(0,-.2,1),R(.03),R(.025),gem,'neck',m=-.3,ro=.05,n=6)
    # Flammenschweif: dicker Fellbogen, oben Flammenzungen (leuchten)
    T=lambda t:(S(t*2.2)*.04,Y+.04+.48*t*t+.12*t,-.18-.38*t+.1*t*t); n=9
    for i in range(n):
        t0,t1=i/n,(i+1)/n; r0,r1=.05+.12*S(t0*PI*.85),.05+.12*S(t1*PI*.85); hot=i>=5
        m.cap(P(*T(t0)),P(*T(t1)),R(r0),R(r1),f if i<5 else fl if i<7 else fy,'tail1' if t0<.35 else 'tail2' if t0<.7 else 'tail3',k=R(.035),L='plain' if hot else 'hair',m=-.05*(i-4) if hot else 0,ro=.5)
    # Flammenzungen rund um die Schweifspitze
    for j in range(10):
        a=j/10*2*PI; t=.6+.05*(j%3); x,y,z=T(t); ox,oz=S(a),Co(a); r=R(.15)
        m.horn([(x*s+ox*r*.85,y*s,z*s+oz*r*.85),(x*s+ox*r*1.35,y*s+R(.16),z*s+oz*r*1.3),(x*s+ox*r*1.0,y*s+R(.36),z*s+oz*r*.7)],R(.06),'#ff7a1a' if j%2 else fl,'tail3',R(.004),8,'plain',m=-.12,ro=.3,flat=.5)
    for a in(-.4,.4,0): x,y,z=T(1); m.horn([P(x+S(a)*.05,y-.02,z),P(x+S(a)*.1,y+.12,z-.02),P(x+S(a)*.06+a*.05,y+.28-abs(a)*.08,z-.08)],R(.06),fy,'tail3',R(.004),8,'plain',m=-.15,ro=.3,flat=.5)
    m.build()
for st in(1,2,3): REG[f'glut{st}']=(lambda st=st:glutfuchs(st))

def kgeist(id,st,f,cr,ey,ac,gem,ears,tail,extra=None,gd='#d8a24a',L='hair',tip=None,inner=None,kopf=1.0):
    """Kapselgeist-Vierbeiner im AERU-Stil: runder Rumpf, großer Kopf, Glanzaugen, Brustflausch, Stirnjuwel, Halsband. ears/tail wählen Form, extra(m,P,R,H,Y) setzt Besonderes."""
    s=[.75,1.0,1.35][st-1]; P=lambda x,y,z:(x*s,y*s,z*s); R=lambda r:r*s
    m=Mon(f'{id}{st}','quad',.011*s,.03*s,rough=.0008*s,grain=2/s); m.meta['size']=.75*s; m.meta['uv']=2.2
    hx=dict(L=L,ro=.7); pl=dict(L='plain',ro=.75); Y=.27; H=.66; K=kopf
    m.bone('root',None,(0,0,0)); m.bone('body','root',P(0,Y,0)); m.bone('neck','body',P(0,Y+.1,.13)); m.bone('head','neck',P(0,H-.1,.2)); m.bone('jaw','head',P(0,H-.13,.38))
    m.bone('tail1','body',P(0,Y+.03,-.19)); m.bone('tail2','tail1',P(0,Y+.2,-.4)); m.bone('tail3','tail2',P(0,Y+.48,-.5))
    m.ell(P(0,Y+.03,.05),(R(.15),R(.155),R(.18)),f,'body',**hx); m.ell(P(0,Y,-.09),(R(.145),R(.14),R(.15)),f,'body',**hx); m.ell(P(0,Y-.04,.05),(R(.1),R(.09),R(.17)),cr,'body',k=R(.03),**pl)
    m.cap(P(0,Y+.08,.12),P(0,H-.12,.2),R(.105),R(.095),f,'neck',**hx)
    m.ell(P(0,H-.22,.22),(R(.1),R(.085),R(.07)),cr,'neck',k=R(.04),**pl)
    for i in range(9):
        a=(i-4)*.34; x0,z0=S(a)*.085,.24+Co(a)*.03
        m.horn([P(x0,H-.2,z0),P(x0*1.4,H-.29,z0+.04),P(x0*1.6,H-.35,z0+.01)],R(.05),cr,'neck',R(.012),9,'hair',ro=.85,flat=.6)
    m.ell(P(0,H,.24),(R(.215*K),R(.185*K),R(.18*K)),f,'head',**hx); m.ell(P(0,H-.08,.36),(R(.1),R(.06),R(.075)),cr,'head',k=R(.03),**pl)
    m.cap(P(0,H-.05,.37),P(0,H-.07,.46),R(.07),R(.042),cr,'head',k=R(.035),**pl); m.ell(P(0,H-.105,.42),(R(.045),R(.022),R(.045)),cr,'jaw',k=R(.015),**pl)
    m.ell(P(0,H-.1,.44),(R(.028),R(.007),R(.02)),'#6a2030','head',cut=True,k=-R(.004))
    m.ball(P(0,H-.047,.475),(R(.025),R(.019),R(.017)),'#3a2028','head',ro=.08)
    if gem: m.ell(P(0,H+.1,.405),(R(.032),R(.042),R(.014)),gd,'head',L='plain',m=.85,ro=.25,k=R(.006)); m.crystal(P(0,H+.1,.41),(0,.1,1),R(.028),R(.022),gem,'head',m=-.3,ro=.05,n=6)
    for g,sd in((1,'l'),(-1,'r')):
        m.eye(P(g*.088,H+.012,.35),R(.062),ey,'head',(g*.3,.02,1),n=22,white='#fff6ea')
        m.horn([P(g*.138,H+.06,.375),P(g*.165,H+.08,.35),P(g*.18,H+.085,.33)],R(.007),'#2a1a20','head',R(.002),5)
        t=tip or f; ii=inner or cr
        if ears=='fuchs': m.cap(P(g*.11,H+.12,.2),P(g*.25,H+.42,.15),R(.1),R(.02),f,'head',k=R(.02),**hx); m.cap(P(g*.215,H+.34,.16),P(g*.265,H+.46,.14),R(.04),R(.008),t,'head',k=R(.014),**hx); m.cap(P(g*.125,H+.17,.25),P(g*.22,H+.36,.2),R(.045),R(.008),ii,'head',k=R(.006),**pl)
        if ears=='hase': m.cap(P(g*.09,H+.14,.18),P(g*.2,H+.55,.02),R(.075),R(.05),f,'head',k=R(.02),**hx); m.cap(P(g*.165,H+.4,.07),P(g*.205,H+.6,.0),R(.068),R(.045),t,'head',k=R(.01),**hx); m.cap(P(g*.1,H+.18,.22),P(g*.19,H+.5,.07),R(.045),R(.03),ii,'head',k=R(.006),**pl)
        if ears=='reh': m.ell(P(g*.24,H+.1,.17),(R(.13),R(.065),R(.03)),f,'head',rot=(0,g*-.5,g*.45),k=R(.02),**hx); m.ell(P(g*.245,H+.102,.19),(R(.1),R(.045),R(.012)),ii,'head',rot=(0,g*-.5,g*.45),k=R(.004),**pl)
        if ears=='luchs': m.cap(P(g*.11,H+.13,.2),P(g*.2,H+.36,.17),R(.085),R(.02),f,'head',k=R(.02),**hx); m.cap(P(g*.125,H+.17,.24),P(g*.18,H+.32,.2),R(.04),R(.008),ii,'head',k=R(.006),**pl); m.horn([P(g*.2,H+.35,.17),P(g*.21,H+.43,.16),P(g*.2,H+.5,.15)],R(.018),t,'head',R(.003),6,'hair',flat=.6)
        if ears=='luchs':
            for dy in(.0,-.05,-.1): m.horn([P(g*.13,H-.02+dy,.27),P(g*.22,H-.05+dy,.24),P(g*.3,H-.11+dy*1.3,.18)],R(.05),cr,'head',R(.008),9,'hair',ro=.85,flat=.6)
        else:
            for dy,dz,l in((.0,.0,.12),(-.05,.02,.1),(-.095,.035,.07)): m.horn([P(g*.13,H-.02+dy,.29+dz),P(g*(.15+l*.6),H-.045+dy,.27+dz),P(g*(.15+l*.9),H-.1+dy*1.2,.22+dz)],R(.05),cr,'head',R(.01),9,'hair',ro=.85,flat=.6)
        for n,z in(('f',.12),('b',-.12)):
            a=n+sd; hip=P(g*.085,Y-.02,z); kn=P(g*.095,Y*.5,z+(.01 if n=='f' else -.015)); ft=P(g*.095,.05,z+.01)
            m.bone(a+'1','body',hip); m.bone(a+'2',a+'1',kn)
            m.cap(hip,kn,R(.08 if n=='b' else .066),R(.052),f,a+'1',**hx); m.cap(kn,ft,R(.05),R(.046),f,a+'2',**hx)
            m.ell(P(g*.095,.042,z+.035),(R(.056),R(.042),R(.07)),cr if ears!='reh' else ac,a+'2',k=R(.025),**pl)
    m.horn([P(S(a)*.108,H-.17,.2+Co(a)*.092) for a in [i*2*PI/16 for i in range(17)]],R(.014),gd,'neck',R(.014),6,'plain',m=.85,ro=.25)
    if gem: m.ell(P(0,H-.2,.3),(R(.036),R(.044),R(.014)),gd,'neck',L='plain',m=.85,ro=.25,k=R(.006)); m.crystal(P(0,H-.2,.305),(0,-.2,1),R(.03),R(.025),gem,'neck',m=-.3,ro=.05,n=6)
    T=lambda t:(S(t*2.2)*.04,Y+.04+.48*t*t+.12*t,-.18-.38*t+.1*t*t)
    bt=lambda t:'tail1' if t<.35 else 'tail2' if t<.7 else 'tail3'
    if tail in('buschig','ringel'):
        n=9
        for i in range(n):
            t0,t1=i/n,(i+1)/n; r0,r1=.05+.11*S(t0*PI*.85),.05+.11*S(t1*PI*.85)
            m.cap(P(*T(t0)),P(*T(t1)),R(r0),R(r1),(ac if i%2 else f) if tail=='ringel' else (f if i<6 else ac),bt(t0),k=R(.03),**hx)
    if tail=='puschel': m.ell(P(0,Y+.1,-.24),(R(.09),R(.09),R(.08)),cr,'tail1',k=R(.03),**hx)
    if tail=='blatt':
        m.cap(P(0,Y+.04,-.18),P(0,Y+.12,-.3),R(.04),R(.03),f,'tail1',**hx)
        for a in(-.6,0,.6): m.horn([P(S(a)*.02,Y+.12,-.3),P(S(a)*.12,Y+.2,-.4),P(S(a)*.16,Y+.34,-.5)],R(.06),ac,'tail2',R(.004),8,'leather',ro=.6,flat=.2)
    if extra: extra(m,P,R,H,Y,T)
    m.build()

def _welle(m,P,R,H,Y,T):
    for g in(1,-1):  # Flossen an Wangen und Rücken (leuchten leicht)
        m.horn([P(g*.2,H-.02,.24),P(g*.3,H+.02,.18),P(g*.36,H+.06,.1)],R(.05),'#5ab4ff','head',R(.006),8,'plain',m=-.08,ro=.2,flat=.25)
        for j in range(3): m.horn([P(g*.08,Y+.12-j*.03,.02-j*.08),P(g*.16,Y+.2-j*.03,-.02-j*.08),P(g*.22,Y+.18-j*.02,-.1-j*.08)],R(.045),'#4aa0f0','body',R(.004),8,'plain',m=-.08,ro=.2,flat=.25)
    for j in range(5):  # Wasserflosse am Schweif
        a=(j-2)*.45; x,y,z=T(.35); m.horn([P(x,y,z),P(x+S(a)*.14,y+.1+Co(a)*.05,z-.1),P(x+S(a)*.2,y+.22-abs(a)*.08,z-.24)],R(.07),'#5ab4ff' if j%2 else '#8ad0ff','tail2',R(.006),8,'plain',m=-.1,ro=.2,flat=.2)
    for x,y,z,r in((.3,.8,.0,.035),(-.32,.62,-.12,.028),(.26,.5,-.3,.022)): m.ball(P(x,y,z),R(r),'#9ad8ff','body',m=-.25,ro=.05,n=14)
    m.horn([P(S(a)*.08+.0,Y+.02,.12+Co(a)*.1) for a in [i*PI*1.5/10 for i in range(11)]],R(.012),'#3a8ae8','body',R(.006),6,'plain',ro=.5)  # Wirbelzeichen

def _moos(m,P,R,H,Y,T):
    rng=np.random.default_rng(3)
    for g in(1,-1):  # Geweih mit Blüten
        a=[P(g*.08,H+.15,.22),P(g*.13,H+.3,.18),P(g*.2,H+.42,.12),P(g*.24,H+.52,.06)]
        m.horn(a,R(.025),'#8a5a34','head',R(.01),7,'leather',ro=.7)
        for b in((a[1],P(g*.24,H+.38,.24)),(a[2],P(g*.3,H+.48,.18)),(a[2],P(g*.12,H+.52,.04))): m.horn([b[0],b[1]],R(.015),'#8a5a34','head',R(.006),6,'leather',ro=.7)
        for c in(P(g*.24,H+.38,.24),P(g*.24,H+.53,.06),P(g*.13,H+.2,.27)):
            for k in range(5): q=k/5*2*PI; m.ball((c[0]+Co(q)*R(.03),c[1]+S(q)*R(.03),c[2]),(R(.026),R(.026),R(.012)),'#ff8ab8','head',ro=.6,n=10)
            m.ball(c,R(.016),'#ffe06a','head',ro=.4,n=10)
        for j in range(4): m.horn([P(g*.1,H+.1,.3-j*.05),P(g*.16,H+.14,.28-j*.06),P(g*.2,H+.1,.22-j*.06)],R(.03),'#6ab848','head',R(.003),7,'leather',ro=.6,flat=.25)
    for i in range(16):  # Blätterkragen und Blätter am Rücken
        a=i/16*2*PI; m.horn([P(S(a)*.1,H-.16,.2+Co(a)*.09),P(S(a)*.17,H-.2,.2+Co(a)*.15),P(S(a)*.2,H-.28,.2+Co(a)*.17)],R(.045),'#5aa83a' if i%2 else '#7ac84a','neck',R(.004),8,'leather',ro=.6,flat=.22)
    for j in range(8):
        x,z=rng.uniform(-.1,.1),rng.uniform(-.18,.12); m.horn([P(x,Y+.14,z),P(x*1.6,Y+.2,z-.04),P(x*2,Y+.2,z-.1)],R(.04),'#6ab848','body',R(.004),8,'leather',ro=.6,flat=.22)
    for x,z in((.1,.02),(-.06,-.1),(.02,.1)): 
        c=P(x,Y+.17,z)
        for k in range(5): q=k/5*2*PI; m.ball((c[0]+Co(q)*R(.025),c[1]+R(.01),c[2]+S(q)*R(.025)),(R(.022),R(.01),R(.022)),'#ff8ab8','body',ro=.6,n=10)
        m.ball((c[0],c[1]+R(.02),c[2]),R(.013),'#ffe06a','body',ro=.4,n=10)

def _sturm(m,P,R,H,Y,T):
    bl='#ffe040'
    for g in(1,-1):  # Blitzzeichen am Rumpf und Stirn (leuchten), Bronzereifen an den Beinen
        m.horn([P(g*.13,Y+.12,.14),P(g*.155,Y+.05,.06),P(g*.14,Y+.09,.0),P(g*.16,Y+.0,-.1)],R(.014),bl,'body',R(.01),6,'plain',m=-.5,ro=.3,flat=.5)
        m.horn([P(g*.04,H+.14,.36),P(g*.09,H+.12,.38),P(g*.07,H+.17,.33),P(g*.13,H+.16,.3)],R(.01),bl,'head',R(.006),6,'plain',m=-.5,ro=.3)
        for n,z in(('f',.12),('b',-.12)): m.horn([P(g*.095+S(a)*.055,.09,z+.01+Co(a)*.055) for a in [i*2*PI/14 for i in range(15)]],R(.016),'#c88a3a',n+('l' if g>0 else 'r')+'2',R(.016),6,'plain',m=.8,ro=.3)
        for k in range(3): m.horn([P(g*.15,Y+.1-k*.05,-.02-k*.05),P(g*.155,Y+.04-k*.05,-.04-k*.05)],R(.012),'#2a3050','body',R(.01),6,'hair')
    for k in range(4): t=.15+k*.22; x,y,z=T(t); m.horn([P(x+.06,y+.09,z+.02),P(x+.11,y+.02,z-.03),P(x+.07,y-.0,z-.06),P(x+.12,y-.08,z-.1)],R(.013),bl,'tail2' if t>.35 else 'tail1',R(.008),6,'plain',m=-.5,ro=.3)

for n,kw in dict(welle=dict(f='#a4c8f4',cr='#ffffff',ey='#2a7ae8',ac='#5ab4ff',gem='#3a8aff',ears='hase',tail='puschel',tip='#3a8ae8',inner='#a8d0ff',extra=_welle),
    moos=dict(f='#efe4c8',cr='#fbf5e6',ey='#3aa040',ac='#5a8a3a',gem=None,ears='reh',tail='blatt',inner='#ffb8c8',extra=_moos),
    sturm=dict(f='#3c4a7a',cr='#eef0f6',ey='#f0b820',ac='#eef0f6',gem='#3ab0ff',ears='luchs',tail='ringel',tip='#1a2040',inner='#eef0f6',extra=_sturm)).items():
    for st in(1,2,3): REG[f'{n}{st}']=(lambda n=n,st=st,kw=kw:kgeist(n,st,**kw))

def schattenrabe(st):
    """Schatten: violetter Rabe mit Leuchtkamm, großen Federflügeln, Fächerschweif, Halsjuwel."""
    s=[.75,1.0,1.35][st-1]; P=lambda x,y,z:(x*s,y*s,z*s); R=lambda r:r*s
    m=Mon(f'schatten{st}','quad',.011*s,.03*s,rough=.0008*s,grain=2/s); m.meta['size']=.75*s; m.meta['uv']=2.2
    f,dk,br,gl,ey,gd='#4a3468','#2a1c3e','#8a5ab8','#d060ff','#ffb040','#d8a24a'; hx=dict(L='hair',ro=.6); pl=dict(L='plain',ro=.5)
    Y=.36; H=.68
    m.bone('root',None,(0,0,0)); m.bone('body','root',P(0,Y,0)); m.bone('neck','body',P(0,Y+.12,.1)); m.bone('head','neck',P(0,H-.08,.14)); m.bone('jaw','head',P(0,H-.08,.3))
    m.bone('tail1','body',P(0,Y,-.16)); m.bone('tail2','tail1',P(0,Y-.04,-.32)); m.bone('wl','body',P(.12,Y+.1,.04)); m.bone('wr','body',P(-.12,Y+.1,.04))
    m.ell(P(0,Y,0),(R(.15),R(.17),R(.2)),f,'body',rot=(-.35,0,0),**hx); m.ell(P(0,Y+.02,.1),(R(.11),R(.13),R(.1)),br,'body',k=R(.04),**hx)
    m.cap(P(0,Y+.1,.08),P(0,H-.08,.15),R(.11),R(.1),f,'neck',**hx)
    m.ell(P(0,H,.17),(R(.17),R(.16),R(.16)),f,'head',**hx)
    # Schnabel: gebogen, gold
    m.horn([P(0,H-.02,.3),P(0,H-.03,.38),P(0,H-.07,.43)],R(.05),'#e8b040','head',R(.006),10,'plain',m=.3,ro=.35,flat=.7)
    m.horn([P(0,H-.06,.29),P(0,H-.07,.35)],R(.03),'#c88a2a','jaw',R(.006),8,'plain',m=.3,ro=.35,flat=.6)
    m.crystal(P(0,H+.08,.3),(0,.2,1),R(.026),R(.02),gl,'head',m=-.4,ro=.05,n=6)
    for g,sd in((1,'l'),(-1,'r')):
        m.eye(P(g*.085,H+.02,.27),R(.05),ey,'head',(g*.45,.02,1),n=22,white='#ffe8c8')
        m.horn([P(g*.04,H+.065,.3),P(g*.09,H+.07,.3),P(g*.14,H+.05,.26)],R(.016),dk,'head',R(.006),6,'hair',flat=.5)
        # Flügel: drei Lagen Federn
        for lay,(ln,n,c) in enumerate(((.5,7,dk),(.38,6,f),(.24,5,br))):
            for j in range(n):
                t=j/(n-1); a=P(g*.13,Y+.14-lay*.02,.08-t*.12); e=P(g*(.2+ln*.5+t*.08),Y+.24+ln*.35-t*ln*.5-lay*.03,-.05-t*ln*.7)
                mid=((a[0]+e[0])/2+g*R(.04),(a[1]+e[1])/2+R(.05),(a[2]+e[2])/2)
                m.horn([a,mid,e],R(.045-lay*.006),c,'w'+sd,R(.005),8,'hair',ro=.6,flat=.22)
            m.horn([P(g*(.2+ln*.5),Y+.24+ln*.35-lay*.03,-.05),P(g*(.26+ln*.5),Y+.3+ln*.4,-.02)],R(.02),gl,'w'+sd,R(.003),6,'plain',m=-.35,ro=.3,flat=.4) if lay==0 else None
        # Beine mit Krallen
        a='f'+sd; hip=P(g*.07,Y-.1,.04); ft=P(g*.08,.05,.06); m.bone(a+'1','body',hip); m.bone(a+'2',a+'1',P(g*.08,.16,.05))
        m.ell(hip,(R(.06),R(.08),R(.06)),f,a+'1',k=R(.03),**hx); m.cap(P(g*.075,.2,.05),ft,R(.022),R(.02),'#d8a040',a+'2',L='scale',ro=.5)
        for k in(-1,0,1): m.horn([P(g*.08+k*.03,.04,.07),P(g*.08+k*.045,.03,.12),P(g*.08+k*.05,.005,.14)],R(.013),'#2a1a1a',a+'2',R(.003),6)
        m.horn([P(g*.08,.04,.05),P(g*.08,.02,.0)],R(.012),'#2a1a1a',a+'2',R(.003),6)
    for i in range(7):  # Leuchtkamm
        a=(i-3)*.28; m.horn([P(S(a)*.05,H+.13,.2-abs(a)*.05),P(S(a)*.1,H+.24,.1),P(S(a)*.12+a*.04,H+.3-abs(a)*.06,-.02)],R(.04),gl if i%2 else br,'head',R(.004),8,'hair',m=-.15 if i%2 else 0,ro=.5,flat=.35)
    m.horn([P(S(a)*.115,H-.13,.13+Co(a)*.1) for a in [i*2*PI/16 for i in range(17)]],R(.014),gd,'neck',R(.014),6,'plain',m=.85,ro=.25)
    m.ell(P(0,H-.16,.24),(R(.036),R(.044),R(.014)),gd,'neck',L='plain',m=.85,ro=.25,k=R(.006)); m.crystal(P(0,H-.16,.245),(0,-.2,1),R(.03),R(.025),'#a040ff','neck',m=-.3,ro=.05,n=6)
    for j in range(9):  # Fächerschweif
        a=(j-4)*.2; m.horn([P(S(a)*.04,Y-.02,-.16),P(S(a)*.15,Y-.06,-.36),P(S(a)*.24,Y-.04+abs(a)*.02,-.58)],R(.05),dk if j%2 else f,'tail2' if abs(j-4)<3 else 'tail1',R(.008),8,'hair',ro=.6,flat=.2)
        if j%2==0: m.horn([P(S(a)*.22,Y-.05,-.55),P(S(a)*.26,Y-.04,-.64)],R(.022),gl,'tail2',R(.004),6,'plain',m=-.35,ro=.3,flat=.3)
    m.build()

def steinkroete(st):
    """Stein: Felsschildkröte – Panzer aus Felsbrocken mit Moos und Leuchtkristallen, freundlicher Kopf mit grünen Augen."""
    s=[.75,1.0,1.35][st-1]; P=lambda x,y,z:(x*s,y*s,z*s); R=lambda r:r*s; rng=np.random.default_rng(11)
    m=Mon(f'stein{st}','quad',.011*s,.02*s,rough=.005*s,grain=1.6/s); m.meta['size']=.75*s; m.meta['uv']=2.2
    sk,sk2,ro1,ro2,ro3,mo,cr,ey='#6e6656','#a8987a','#5e5a54','#7a7264','#48443e','#3e8a22','#22d840','#3ad040'; rk=dict(L='plain',ro=.9); sh=dict(L='leather',ro=.7)
    Y=.26; H=.36
    m.bone('root',None,(0,0,0)); m.bone('body','root',P(0,Y,0)); m.bone('neck','body',P(0,Y+.02,.22)); m.bone('head','neck',P(0,H,.36)); m.bone('jaw','head',P(0,H-.05,.46))
    m.bone('tail1','body',P(0,Y-.04,-.26)); m.bone('tail2','tail1',P(0,Y-.08,-.36))
    m.ell(P(0,Y,0),(R(.24),R(.13),R(.27)),sk,'body',**sh); m.ell(P(0,Y-.08,.02),(R(.2),R(.06),R(.24)),sk2,'body',k=R(.03),**sh)
    # Felsbrocken-Panzer
    for i in range(26):
        u=rng.uniform(0,2*PI); v=rng.uniform(.15,1.2); r=rng.uniform(.07,.12); x,z=S(u)*S(v)*.24,Co(u)*S(v)*.27; y=Y+Co(v)*.16+.04
        m.box(P(x,y,z),(R(r*.85),R(r*.6),R(r*.8)),R(r*.25),[ro1,ro2,ro3][i%3],'body',rot=tuple(rng.uniform(-.7,.7,3)),k=R(.004),**rk)
    for i in range(40):  # Moos
        u=rng.uniform(0,2*PI); v=rng.uniform(0,.8); x,z=S(u)*S(v)*.24,Co(u)*S(v)*.27; y=Y+Co(v)*.2+.1
        m.horn([P(x,y,z),P(x*1.15,y+.03,z*1.1),P(x*1.3,y+.01,z*1.25)],R(.035),mo if i%2 else '#5aa830','body',R(.004),7,'hair',ro=.8,flat=.35)
    for x,z,l,d in((0,.0,.2,(0,1,0)),(.08,-.06,.14,(.4,1,-.2)),(-.07,.05,.12,(-.4,1,.2)),(-.04,-.1,.1,(-.2,1,-.5)),(.1,.08,.09,(.5,1,.4))):  # Leuchtkristalle
        m.crystal(P(x,Y+.24,z),d,R(l),R(l*.28),cr,'body',m=-.2,ro=.05,n=6)
    # Kopf
    m.cap(P(0,Y+.0,.2),P(0,H-.03,.34),R(.075),R(.07),sk,'neck',**sh)
    m.ell(P(0,H,.38),(R(.11),R(.1),R(.12)),sk,'head',**sh); m.ell(P(0,H-.04,.46),(R(.08),R(.05),R(.06)),sk2,'jaw',k=R(.02),**sh)
    m.ell(P(0,H-.035,.5),(R(.06),R(.006),R(.02)),'#3a2a20','head',cut=True,k=-R(.003))
    m.ell(P(0,H+.08,.37),(R(.07),R(.03),R(.06)),ro2,'head',rot=(.2,0,0),k=R(.01),**rk)
    for g,sd in((1,'l'),(-1,'r')):
        m.eye(P(g*.06,H+.02,.46),R(.038),ey,'head',(g*.35,.05,1),n=22,white='#f4f0e0')
        m.horn([P(g*.025,H+.06,.48),P(g*.065,H+.072,.475),P(g*.1,H+.055,.45)],R(.014),ro3,'head',R(.006),6,'plain',flat=.5)
        m.ball(P(g*.012,H+.0,.5),R(.007),'#3a2a20','head')
        for n,z in(('f',.15),('b',-.15)):
            a=n+sd; hip=P(g*.18,Y-.04,z); ft=P(g*.2,.05,z+.02); m.bone(a+'1','body',hip); m.bone(a+'2',a+'1',P(g*.2,.12,z+.01))
            m.cap(hip,P(g*.2,.12,z+.01),R(.075),R(.07),sk,a+'1',**sh); m.cap(P(g*.2,.12,z+.01),ft,R(.07),R(.075),sk,a+'2',**sh)
            m.ell(P(g*.21,.1,z+.02),(R(.06),R(.04),R(.05)),ro2,a+'1',k=R(.01),**rk)
            for k in(-1,0,1): m.ball(P(g*.2+k*.035,.03,z+.08),(R(.022),R(.018),R(.02)),'#d8ccb0',a+'2',ro=.5,n=10)
    m.cap(P(0,Y-.04,-.24),P(0,Y-.1,-.36),R(.05),R(.015),sk,'tail1',**sh)
    m.build()
for st in(1,2,3): REG[f'schatten{st}']=(lambda st=st:schattenrabe(st)); REG[f'stein{st}']=(lambda st=st:steinkroete(st))
