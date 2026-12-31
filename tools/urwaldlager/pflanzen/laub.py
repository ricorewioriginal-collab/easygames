"""Blatt-Atlas fürs Urwaldlager (selbst gezeichnet, CC0): Farbe+Alpha und Normalen. python3 laub.py <ziel>"""
import numpy as np, sys, math; np.seterr(all="ignore")
from PIL import Image, ImageDraw, ImageFilter
Z=sys.argv[1]; S=2048; SS=2
rng=np.random.default_rng(7)
def noise(w,h,f,seed=0):
    r=np.random.default_rng(abs(int(seed))); o=np.zeros((h,w),np.float32); a=1.;t=0.
    for k in range(4):
        g=r.random((max(2,int(f*h/w))+2,f+2)).astype(np.float32); o+=a*np.asarray(Image.fromarray(g).resize((w,h),Image.BICUBIC)); t+=a; a*=.5; f*=2
    return o/t
class Cell:
    def __init__(s,w,h): s.w,s.h=w*SS,h*SS; s.col=np.zeros((s.h,s.w,3),np.float32); s.a=np.zeros((s.h,s.w),np.float32); s.H=np.zeros((s.h,s.w),np.float32); s.z=0
    def put(s,x0,y0,rgb,a,H):
        h,w=a.shape; X0,Y0=max(0,x0),max(0,y0); X1,Y1=min(s.w,x0+w),min(s.h,y0+h)
        if X1<=X0 or Y1<=Y0: return
        sl=(slice(Y0,Y1),slice(X0,X1)); q=(slice(Y0-y0,Y1-y0),slice(X0-x0,X1-x0)); A=a[q][...,None]
        s.col[sl]=s.col[sl]*(1-A)+rgb[q]*A; s.H[sl]=s.H[sl]*(1-A[...,0])+(H[q]+s.z)*A[...,0]; s.a[sl]=np.maximum(s.a[sl],a[q])
    def leaf(s,x,y,L,W,ang,col,form='lanz',veins=9,seed=0,dark=1.,rand=.25,cup=1.,riss=0,loch=0):
        """Blatt: Ansatz x,y, Länge, Breite, Winkel (Bogenmaß), Grundfarbe RGB 0..1"""
        c,sn=math.cos(ang),math.sin(ang); R=int(L+W)+4; bx0=int(min(x,x+c*L)-W-3); by0=int(min(y,y+sn*L)-W-3); bw=int(abs(c)*L+2*W+7); bh=int(abs(sn)*L+2*W+7)
        yy,xx=np.mgrid[by0:by0+bh,bx0:bx0+bw].astype(np.float32); dx,dy=xx-x,yy-y; u=(dx*c+dy*sn)/L; v=(-dx*sn+dy*c)/W; uc=np.clip(u,0,1)
        if form=='lanz': w=np.sin(np.pi*uc**.72)**.85*(1-.15*uc)
        elif form=='ei': w=np.sin(np.pi*uc**.55)**.7
        elif form=='herz': w=np.where(uc<.16,(np.sqrt(np.clip(uc/.16,0,1))*.99),np.cos((uc-.16)/.84*np.pi/2)**.72*.99)
        elif form=='band': w=np.clip(uc*26,0,1)*np.clip((1-uc)*1.0,0,1)**.42*(.8+.2*np.sin(np.pi*uc))
        elif form=='halm': w=(1-uc)**.6
        else: w=np.sin(np.pi*uc)
        w=np.nan_to_num(w)
        av=np.abs(v)/np.maximum(w,1e-3); d=(w-np.abs(v))*W
        alpha=np.clip(d+.5,0,1)*((u>0)&(u<1))
        side=np.sign(v); ph=(uc*veins-av*w*W/L*veins*(.75)); fr=np.abs((ph%1)-.5)*2
        vein=np.exp(-((1-fr)*L/veins*.5/1.7)**2)*np.clip(1-av*.8,0,1)*np.clip(av*8,0,1)
        mid=np.exp(-(v*W/(1.2+1.6*(1-uc)*max(1,W/40)))**2)
        n=noise(bw,bh,max(3,int(bw/60)),seed); n2=noise(bw,bh,max(6,int(bw/14)),seed+9)
        if riss:   # Einrisse vom Rand bis nahe an die Rippe (Banane, Monstera)
            r2=np.random.default_rng(abs(int(seed))); cut=np.zeros_like(alpha)
            for sd in (-1,1):
                for k in range(riss):
                    p=(k+.5+r2.uniform(-.25,.25))/riss*.86+.09; tief=r2.uniform(.25,.72); br=r2.uniform(.004,.014) if not loch else .021+.012*math.sin(math.pi*p)
                    q=uc-av*w*W/L*.55-p*.86; cut=np.maximum(cut,np.clip(1.2-np.abs(q)/(br*np.clip((av-tief)/(1-tief),0,1)**.6+1e-5),0,1)*(side==sd)*(av>tief))
            alpha=alpha*(1-np.clip(cut*1.4,0,1))
        if loch:
            for sd in (-1,1):
                for p in np.linspace(.2,.62,4): alpha=alpha*(1-np.clip(1.6-np.hypot((uc-av*w*W/L*.55-p)/.021,(av-.24)/.09),0,1)*(side==sd))
        base=np.array(col,np.float32); shade=(.78+.32*n+.14*(n2-.5))*dark
        rgb=base*shade[...,None]; rgb=rgb*(1+.10*np.where(v>0,1,-1)[...,None]*(1-mid[...,None])*.7)
        hell=np.minimum(1,base*1.75+np.array([.07,.08,.02])); rgb=rgb*(1-.5*vein[...,None]*.7)+hell*(vein[...,None]*.35)*dark; rgb=rgb*(1-.75*mid[...,None])+hell*.75*mid[...,None]*dark
        e=np.clip(1-d/(W*.13+1.5),0,1)*np.clip((n-.42)*3.2,0,1)*rand*2.2; rgb=rgb*(1-e[...,None])+np.array([.42,.33,.13])*e[...,None]*dark
        fl=np.clip((n2-.72)*9,0,1)*rand*1.4; rgb=rgb*(1-fl[...,None]*.6)+np.array([.38,.31,.12])*fl[...,None]*.6*dark
        H=W*(.30*cup*np.sqrt(np.clip(av,0,1))-.0)*np.clip(w,0,1)+vein*-1.1*max(1,W/60)-mid*2.2*max(1,W/60)+n2*1.0+np.sin(fr*np.pi/2)*W*.02
        s.put(bx0,by0,rgb.astype(np.float32),alpha.astype(np.float32),H.astype(np.float32)); s.z+=.6
    def stiel(s,pts,w0,w1,col):
        n=len(pts)
        for i in range(n-1):
            (x,y),(X,Y)=pts[i],pts[i+1]; w=w0+(w1-w0)*i/max(1,n-2); m=int(w)+3; bx,by=int(min(x,X))-m,int(min(y,Y))-m; bw,bh=int(abs(X-x))+2*m+1,int(abs(Y-y))+2*m+1
            yy,xx=np.mgrid[by:by+bh,bx:bx+bw].astype(np.float32); vx,vy=X-x,Y-y; q=np.clip(((xx-x)*vx+(yy-y)*vy)/max(1e-6,vx*vx+vy*vy),0,1); d=np.hypot(xx-x-q*vx,yy-y-q*vy); a=np.clip(w/2-d+.5,0,1); r=np.sqrt(np.clip(1-(d/(w/2+1e-3))**2,0,1))
            s.put(bx,by,(np.array(col,np.float32)*(.65+.45*r)[...,None]).astype(np.float32),a.astype(np.float32),(r*w*.5+2).astype(np.float32))
    def fertig(s):
        w,h=s.w//SS,s.h//SS; f=lambda a:a.reshape(h,SS,w,SS,*a.shape[2:]).mean((1,3)); a=f(s.a); pre=f(s.col*s.a[...,None])/np.maximum(a,1e-4)[...,None]
        gy,gx=np.gradient(s.H); m=s.a>.5; gx=np.clip(gx*m,-1.6,1.6); gy=np.clip(gy*m,-1.6,1.6); N=np.stack([-gx*.8,gy*.8,np.ones_like(gx)],-1); N/=np.linalg.norm(N,axis=-1,keepdims=True); N=f(N); N/=np.maximum(np.linalg.norm(N,axis=-1,keepdims=True),1e-4)
        # Farbe über den Rand hinaus ausdehnen
        k=(a>.35).astype(np.float32); c=pre*k[...,None]
        ci=c.copy(); wi=k.copy()
        for r in (1,2,4,8,16,40):
            g=lambda q:np.asarray(Image.fromarray(q.astype(np.float32)).filter(ImageFilter.GaussianBlur(r)) if False else blur(q,r)); W=g(k); B=np.stack([g(c[...,i]) for i in range(3)],-1)/np.maximum(W,1e-5)[...,None]; neu=(wi<.5)&(W>1e-3); ci[neu]=B[neu]; wi[neu]=1
        return ci,a,N
def blur(q,r):
    k=np.exp(-.5*(np.arange(-2*r,2*r+1)/r)**2); k/=k.sum(); f=np.fft
    p=np.pad(q,2*r); F=lambda x,ax:np.apply_along_axis(lambda v:np.convolve(v,k,'same'),ax,x); return F(F(p,0),1)[2*r:-2*r,2*r:-2*r].astype(np.float32)
G=lambda h=0,l=1:tuple(np.clip(np.array([.135+.05*h,.27+.04*h,.055])*l,0,1))   # Grundgrün, h>0 wärmer
R=lambda a,b:float(rng.uniform(a,b))
cells={}
def cell(n,x,y,w,h): c=cells[n]=(Cell(w,h),x,y,w,h); return c[0]
# Palmwedel
c=cell('palme',0,0,1024,512); W,H=c.w,c.h
for i in range(64):
    u=i/63; x=30+u*(W-150); L=H*.5*(.42+.72*math.sin(min(1,u*1.15+.1)*math.pi*.82))
    for s in (-1,1): c.leaf(x,H/2,L*1.08,L*.045+4,s*(1.12-.62*u)+R(-.06,.06),G(R(0,.5),R(.85,1.2)),'lanz',1,i*2+s,R(.8,1.1),.25,2)
c.stiel([(0,H/2),(W*.5,H/2),(W-110,H/2)],20,5,(.42,.44,.17))
# Farnwedel (doppelt gefiedert)
c=cell('farn',1024,0,1024,512)
for i in range(38):
    u=i/37; x=60+u*(W-110); L=H*.49*math.sin(min(1,(1-u)*1.05+.02)**.8*math.pi*.5)*(.55+.45*min(1,u*7))
    for s in (-1,1):
        a=s*(1.32-.3*u); n=max(5,int(L/17))
        for k in range(n):
            q=k/n; px,py=x+math.cos(a)*L*q,H/2+math.sin(a)*L*q; l=L*.16*(1-q)**.7+7
            for t in (-1,1): c.leaf(px,py,l,l*.27,a+t*1.05,G(R(.1,.7),R(1.0,1.35)),'lanz',1,i*50+k,R(.85,1.1),.12,1)
        c.stiel([(x,H/2),(x+math.cos(a)*L,H/2+math.sin(a)*L)],4,1.5,(.3,.36,.12))
c.stiel([(0,H/2),(W-60,H/2)],11,3,(.34,.25,.12))
# Bananenblatt
c=cell('banane',0,512,1024,512); c.leaf(90,H/2,W-120,H*.44,0,(.20,.36,.075),'band',44,3,1,.35,.35,riss=9); c.stiel([(0,H/2),(130,H/2)],30,22,(.40,.46,.18))
# Monstera, Elefantenohr
c=cell('monstera',1024,512,512,512); w=c.w; c.leaf(70,w/2,w-90,w*.46,0,(.10,.25,.055),'herz',9,5,1,.12,.6,riss=6,loch=1); c.stiel([(0,w/2),(150,w/2)],15,10,(.22,.33,.12))
c=cell('ohr',1536,512,512,512); c.leaf(80,w/2,w-95,w*.42,0,(.15,.32,.075),'herz',8,6,1,.22,.8); c.stiel([(0,w/2),(150,w/2)],16,11,(.36,.40,.18))
# Fächerpalme
c=cell('faecher',0,1024,512,512)
for i in range(30):
    a=-2.25+4.5*i/29; c.leaf(w*.30,w/2,w*(.60 if abs(a)<1 else .66-.12*abs(a)),24,a,G(R(0,.4),R(.8,1.1)),'lanz',1,i,R(.75,1.1),.3,2)
c.stiel([(0,w/2),(w*.31,w/2)],14,11,(.32,.36,.14))
# Zweige des Blätterdachs
def zweig(n,x,y,ll,bb,cnt,form,hue,li,seed):
    c=cell(n,x,y,512,512)
    for z in range(cnt):
        f=z/cnt; a=R(0,6.28); d=math.sqrt(R(0,1))*w*.36*(1-.1*f); px,py=w/2+math.cos(a)*d,w/2+math.sin(a)*d; L=R(.8,1.2)*ll; aa=a+R(-1.1,1.1); c.leaf(px-math.cos(aa)*L*.4,py-math.sin(aa)*L*.4,L,L*bb,aa,G(hue+R(-.3,.5),li*R(.8,1.2)),form,7,seed+z,.34+.75*f,.18,1.1)
        if z%9==0: c.stiel([(w/2,w/2),(px,py)],7,2,(.2,.16,.09))
zweig('laub1',512,1024,150,.21,150,'lanz',.1,1.05,100)
zweig('laub2',1024,1024,104,.33,250,'ei',.35,1.2,500)
# Gras
c=cell('gras',1536,1024,512,512)
for i in range(110):
    x=R(.12,.88)*w; hoch=R(.35,.93)*w; nei=R(-.5,.5); p=[(x,w)];
    for k in range(1,9): q=k/8; p.append((x+nei*hoch*q*q,w-hoch*q*(1-.12*abs(nei)*q)))
    f=i/110; g=G(R(0,1.1),(.5+.75*f)*R(.9,1.2)); c.stiel(p,R(9,15),1.2,g); c.z+=1
# Hängende Ranke
c=cell('ranke',0,1536,512,512)
for r in range(5):
    x=w*(.16+.17*r); p=[(x+math.sin(k*.7+r)*16,k/14*w*R(.985,1)) for k in range(15)]; n=int(15*R(.75,1)); c.stiel(p[:n],8,3,(.26,.2,.11))
    for k in range(n*2-1):
        i=min(n-1,k//2); a=math.pi/2+(1 if k%2 else -1)*R(.5,1.2); L=R(56,92); c.leaf(p[i][0],p[i][1],L,L*.4,a,G(R(0,.6),R(.8,1.3)),'herz',5,900+r*40+k,R(.7,1.1),.15,1)
# Helikonie (Blüte)
c=cell('bluete',512,1536,512,512); c.stiel([(w/2,w),(w/2+10,w*.5),(w/2,w*.06)],15,8,(.42,.12,.07))
for i in range(9):
    s=1 if i%2 else -1; y=w*(.80-.085*i); L=w*(.40-.028*i); c.leaf(w/2,y,L,L*.19,-math.pi/2+s*(1.05-.045*i),(.86,.13+.01*i,.05),'lanz',2,40+i,R(.9,1.1),0,2); c.leaf(w/2+s*L*.62,y-L*.50,L*.35,L*.045,-math.pi/2+s*.85,(.95,.72,.12),'lanz',1,70+i,1,0,1)
# Herbstlaub am Boden, Moosbart
c=cell('laubboden',1024,1536,512,512)
for i in range(95):
    a=R(0,6.28); d=math.sqrt(R(0,1))*w*.40; L=R(70,130); t=R(0,1); q=(.40-.18*t,.25-.12*t,.10-.05*t) if t<.85 else (.42,.40,.11); c.leaf(w/2+math.cos(a)*d-L/2,w/2+math.sin(a)*d,L,L*R(.2,.34),R(0,6.28),q,'ei',6,1500+i,R(.6,1.15),.5,1.5)
c=cell('moos',1536,1536,512,512)
for i in range(420):
    x=R(.05,.95)*w; hoch=R(.12,.92)*w*(.55+.45*math.sin(x/w*9+1)**2); p=[(x+math.sin(k*1.3+i)*7,k/7*hoch) for k in range(8)]; c.stiel(p,R(4,7),1,G(R(.3,1.4),R(.55,1.15))); c.z+=.2
C=np.zeros((S,S,3),np.float32); A=np.zeros((S,S),np.float32); N=np.zeros((S,S,3),np.float32); N[...,2]=1
for n,(c,x,y,cw,ch) in cells.items(): q,a,nn=c.fertig(); C[y:y+ch,x:x+cw]=q; A[y:y+ch,x:x+cw]=a; N[y:y+ch,x:x+cw]=nn; print(n,flush=True)
srgb=lambda x:np.clip(np.where(x<=.0031308,x*12.92,1.055*np.clip(x,1e-6,None)**(1/2.4)-.055),0,1)
C=C*.5   # gezeichnete Werte sind schon fast Anzeigewerte: linear dämpfen
im=np.dstack([srgb(C),A]); Image.fromarray((im*255).round().astype(np.uint8),'RGBA').save(Z+'/laub.webp',quality=86,alpha_quality=92,exact=True,method=5)
Image.fromarray(((N*.5+.5)*255).round().astype(np.uint8),'RGB').save(Z+'/laub_n.webp',quality=82,method=5)
