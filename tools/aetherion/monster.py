#!/usr/bin/env python3
"""Aetherion – Monster und Kapselgeister: Körper aus weich verschmolzenen Formen (Abstandsfelder, Marching Cubes),
   Hörner, Krallen, Zähne und Augen als feste Teile dazu. Alles eigene Entwürfe.
   python3 tools/aetherion/monster.py [namen …]  →  anmacha-quest-rpg/assets/mon/<id>.bin"""
import numpy as np, sys, os, json, struct
from skimage.measure import marching_cubes
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','anmacha-quest-rpg','assets','mon')
LAY=dict(skin=0,cloth=1,scale=2,leather=3,plate=4,hair=5,mail=6,brocade=7,plain=8)
def rgb(h): h=h.lstrip('#'); c=np.array([int(h[i:i+2],16)/255 for i in(0,2,4)]); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
V=lambda *a: np.array(a,float)
def rotm(r):
    rx,ry,rz=r; c,s=np.cos,np.sin
    X=np.array([[1,0,0],[0,c(rx),-s(rx)],[0,s(rx),c(rx)]]);Y=np.array([[c(ry),0,s(ry)],[0,1,0],[-s(ry),0,c(ry)]]);Z=np.array([[c(rz),-s(rz),0],[s(rz),c(rz),0],[0,0,1]]); return Y@X@Z
def hash3(p): s=np.sin(p[...,0]*127.1+p[...,1]*311.7+p[...,2]*74.7)*43758.5453; return s-np.floor(s)
def noise(p):
    i=np.floor(p); f=p-i; f=f*f*(3-2*f); r=0
    for x in(0,1):
        for y in(0,1):
            for z in(0,1): r=r+hash3(i+V(x,y,z))*np.abs(1-x-f[...,0])*np.abs(1-y-f[...,1])*np.abs(1-z-f[...,2])
    return r
class Mon:
    def __init__(s,id,kind,vox=.03,k=.06,rough=0,grain=1): s.id=id;s.kind=kind;s.vox=vox;s.k=k;s.rough=rough;s.grain=grain;s.pr=[];s.bones=[];s.bi={};s.ex=[];s.meta={}
    def bone(s,n,par,p): s.bi[n]=len(s.bones); s.bones.append((n,s.bi[par] if par else -1,V(*p))); return n
    # --- weiche Formen
    def ell(s,c,r,col,b,rot=None,L='leather',m=0,ro=.75,k=None,cut=False): s.pr.append(('e',V(*c),V(*r) if np.ndim(r) else V(r,r,r),rotm(rot) if rot else None,rgb(col),s.bi[b],LAY[L],m,ro,k,cut))
    def cap(s,a,b,ra,rb,col,bn,L='leather',m=0,ro=.75,k=None): s.pr.append(('c',V(*a),V(*b),(ra,rb),rgb(col),s.bi[bn],LAY[L],m,ro,k,False))
    def box(s,c,h,r,col,b,rot=None,L='leather',m=0,ro=.8,k=None): s.pr.append(('b',V(*c),V(*h),(rotm(rot) if rot else None,r),rgb(col),s.bi[b],LAY[L],m,ro,k,False))
    def dist(s,p,q):
        t=q[0]
        if t=='e':
            x=p-q[1]
            if q[3] is not None: x=x@q[3]
            r=q[2]; k0=np.linalg.norm(x/r,axis=-1); k1=np.linalg.norm(x/(r*r),axis=-1); return k0*(k0-1)/np.maximum(k1,1e-6)
        if t=='c':
            a,b=q[1],q[2]; ba=b-a; h=np.clip(((p-a)@ba)/max(ba@ba,1e-9),0,1); return np.linalg.norm(p-a-h[...,None]*ba,axis=-1)-(q[3][0]+(q[3][1]-q[3][0])*h)
        x=p-q[1]; R,r=q[3]
        if R is not None: x=x@R
        d=np.abs(x)-q[2]+r; return np.linalg.norm(np.maximum(d,0),axis=-1)+np.minimum(d.max(-1),0)-r
    def field(s,p):
        d=None
        for q in s.pr:
            e=s.dist(p,q)
            if q[-1]: k=q[-2] or s.k; d=np.maximum(d,-e) if k<=0 else -s.smin(-d,e,k); continue
            d=e if d is None else s.smin(d,e,q[-2] if q[-2] is not None else s.k)
        if s.rough: d=d-s.rough*(noise(p*9*s.grain)+.5*noise(p*19*s.grain)-.75)
        return d
    @staticmethod
    def smin(a,b,k):
        if k<=0: return np.minimum(a,b)
        h=np.maximum(k-np.abs(a-b),0)/k; return np.minimum(a,b)-h*h*k*.25
    # --- feste Teile
    def raw(s,P,F,col,b,L='plain',m=0,ro=.35,smooth=True,w=None): s.ex.append((np.array(P,float),np.array(F,int),rgb(col) if isinstance(col,str) else col,b,LAY[L],m,ro,smooth,w))
    def horn(s,pts,r0,col,b,r1=.002,n=7,L='plain',m=0,ro=.4,flat=1,ridge=0):
        pts=[V(*p) for p in pts]; T=16; # glatte Kurve
        ts=np.linspace(0,len(pts)-1,T if len(pts)>2 else 5); C=[]
        for t in ts:
            i=min(int(t),len(pts)-2); u=t-i; p0=pts[max(0,i-1)];p1=pts[i];p2=pts[i+1];p3=pts[min(len(pts)-1,i+2)]; C.append(.5*((2*p1)+(-p0+p2)*u+(2*p0-5*p1+4*p2-p3)*u*u+(-p0+3*p1-3*p2+p3)*u**3))
        P=[];F=[];up=V(0,.3,1)
        for i,c in enumerate(C):
            t=C[min(i+1,len(C)-1)]-C[max(i-1,0)]; t/=np.linalg.norm(t)+1e-9; a=np.cross(t,up); a/=np.linalg.norm(a)+1e-9; q=np.cross(t,a); f=i/(len(C)-1); r=r0+(r1-r0)*f**.9
            if ridge: r*=1+ridge*(i%2)
            for j in range(n): g=j/n*2*np.pi; P.append(c+a*np.cos(g)*r+q*np.sin(g)*r*flat)
        for i in range(len(C)-1):
            for j in range(n): x=i*n+j;y=i*n+(j+1)%n; F+= [[x,y,x+n],[y,y+n,x+n]]
        s.raw(P,F,col,b,L,m,ro)
    def ball(s,c,r,col,b,m=0,ro=.1,L='plain',n=12):
        r=V(*r) if np.ndim(r) else V(r,r,r); P=[];F=[]
        for i in range(n//2+1):
            t=np.pi*i/(n//2)
            for j in range(n+1): a=2*np.pi*j/n; P.append(V(*c)+r*V(np.sin(t)*np.cos(a),np.cos(t),np.sin(t)*np.sin(a)))
        for i in range(n//2):
            for j in range(n): x=i*(n+1)+j; F+=[[x,x+1,x+n+1],[x+1,x+n+2,x+n+1]]
        s.raw(P,F,col,b,L,m,ro)
    def eye(s,c,r,col,b,d=(0,0,1),glow=False,pup='#0a0710',white='#f4efe2',slit=False,n=12):
        o=STIL.get(s.id)
        if o: r*=o.get('auge',1.35); n=max(n,22)
        c=V(*c);d=V(*d);d=d/np.linalg.norm(d)
        if glow: s.ball(c,r,col,b,m=-.9,ro=.1); return
        s.ball(c,r,white,b,ro=.12,n=n); s.ball(c+d*r*.3,r*.8,col,b,ro=.08,n=n); s.ball(c+d*r*.62,(r*(.2 if slit else .5),r*.55,r*.52),pup,b,ro=.04,n=n); s.ball(c+d*r*.98+V(r*.22,r*.3,0),r*.14,'#ffffff',b,ro=.02,n=n)
    def crystal(s,c,dirv,l,r,col,b,m=-.35,ro=.08,n=6):
        c=V(*c);d=V(*dirv);d=d/np.linalg.norm(d);a=np.cross(d,V(.3,.2,1));a/=np.linalg.norm(a);q=np.cross(d,a);P=[c-d*l*.15]
        for (h,k) in((.12,.8),(.68,1)):
            for j in range(n): g=j/n*2*np.pi; P.append(c+d*l*h+(a*np.cos(g)+q*np.sin(g))*r*k)
        P.append(c+d*l); F=[]
        for j in range(n): k=(j+1)%n; F+=[[0,1+k,1+j],[1+j,1+k,1+n+j],[1+k,1+n+k,1+n+j],[1+n+j,1+n+k,1+2*n]]
        s.raw(P,F,col,b,'plain',m,ro,False)
    def wing(s,root,tips,col,b,bcol,scallop=.18,both=True): # Flughaut zwischen Fingern
        root=V(*root); tips=[V(*t) for t in tips]; P=[];F=[]
        for i in range(len(tips)-1):
            base=len(P); N=6;M=6
            for u in range(N+1):
                for v in range(M+1):
                    t=u/N; r=v/M; e=tips[i]*(1-t)+tips[i+1]*t; e=e+(root-e)*scallop*np.sin(np.pi*t); p=root+(e-root)*r; p=p+V(0,0,-.05)*np.sin(np.pi*t)*r; P.append(p)
            for u in range(N):
                for v in range(M): x=base+u*(M+1)+v; F+=[[x,x+1,x+M+1],[x+1,x+M+2,x+M+1],[x,x+M+1,x+1],[x+1,x+M+1,x+M+2]]
        s.raw(P,F,col,b,'leather',0,.7,False)
        for t in tips: s.horn([root,root*.5+t*.5+V(0,.02,.0),t],.028,bcol,b,.006,6,'leather')
    def sym(s,f):
        for g in(1,-1): f(g,'l' if g>0 else 'r')
    # --- bauen
    def build(s):
        groesse(s); aerupass(s); lo=np.full(3,9.);hi=-lo
        for q in s.pr:
            if q[-1]: continue
            if q[0]=='c': r=max(q[3]);lo=np.minimum(lo,np.minimum(q[1],q[2])-r);hi=np.maximum(hi,np.maximum(q[1],q[2])+r)
            else: r=(q[2].max()*1.2); lo=np.minimum(lo,q[1]-r);hi=np.maximum(hi,q[1]+r)
        lo-=s.vox*3+s.rough;hi+=s.vox*3+s.rough; n=np.ceil((hi-lo)/s.vox).astype(int)+1; ax=[lo[i]+np.arange(n[i])*s.vox for i in range(3)]
        D=np.empty(n,np.float32)
        for i in range(n[0]): g=np.stack(np.meshgrid([ax[0][i]],ax[1],ax[2],indexing='ij'),-1); D[i]=s.field(g)[0]
        P,F,_,_=marching_cubes(D,0,spacing=(s.vox,)*3); P=P+lo
        # Netz glätten (Normalenrichtung aus dem Feld)
        h=s.vox*.5; N=np.stack([s.field(P+V(*(h if i==j else 0 for j in range(3))))-s.field(P-V(*(h if i==j else 0 for j in range(3)))) for i in range(3)],-1); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
        fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); 
        if (np.einsum('ij,ij->i',fn,N[F[:,0]])<0).mean()>.5: F=F[:,::-1]
        ds=np.stack([s.dist(P,q) for q in s.pr if not q[-1]],1); Q=[q for q in s.pr if not q[-1]]; dm=ds.min(1,keepdims=True)
        w=np.exp(-(ds-dm)/getattr(s,'weich',.018)); w/=w.sum(1,keepdims=True); C=w@np.stack([q[4] for q in Q]); hard=ds.argmin(1); mat=np.array([[q[6],q[7],q[8]] for q in Q])[hard]
        nb=max(4,len(s.bones)); wb=np.zeros((len(P),nb)); sw=np.exp(-(ds-dm)/max(.05,s.k)); 
        for j,q in enumerate(Q): wb[:,q[5]]+=sw[:,j]
        ao=np.zeros(len(P)); 
        for hh in(.05,.12,.24): ao+=np.clip((hh*s.meta.get('size',1)-s.field(P+N*hh*s.meta.get('size',1)))/(hh*s.meta.get('size',1)),0,1)/3
        C=C*(1-.62*ao)[:,None]*(.86+.28*noise(P*7/ s.meta.get('size',1)))[:,None]*(1+.16*np.clip(-N[:,1:2],0,1)*0+.12*N[:,1:2])
        U=np.stack([np.arctan2(P[:,0]-0,P[:,2])*.25*np.maximum(.3,np.hypot(P[:,0],P[:,2])),P[:,1]],-1); side=np.abs(N[:,0])>.6; U[side,0]=P[side,2]; topm=np.abs(N[:,1])>.75; U[topm]=np.stack([P[topm,0],P[topm,2]],-1); U=U/s.meta.get('size',1)*s.meta.get('uv',1)
        VP=[P];VN=[N];VC=[C];VM=[mat];VW=[wb];VU=[U];FF=[F];base=len(P)
        for p,f,c,b,l,m,ro,sm,ww in s.ex:
            if not sm: p=p[f.reshape(-1)];f=np.arange(len(p)).reshape(-1,3)
            nn=np.zeros_like(p);g=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]])
            for k in range(3): np.add.at(nn,f[:,k],g)
            nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9; ctr=p.mean(0)
            if sm and np.einsum('ij,ij->i',nn,p-ctr).mean()<0: nn=-nn; f=f[:,::-1]
            W=np.zeros((len(p),nb)); W[:,s.bi[b]]=1; VP.append(p);VN.append(nn);VC.append(np.repeat(c[None],len(p),0));VM.append(np.repeat([[l,m,ro]],len(p),0));VW.append(W);VU.append(p[:,:2]*2);FF.append(f+base);base+=len(p)
        P=np.concatenate(VP);N=np.concatenate(VN);C=np.clip(np.concatenate(VC),0,1);M=np.concatenate(VM);W=np.concatenate(VW);U=np.concatenate(VU);F=np.concatenate(FF)
        o=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,o,1); w/=w.sum(1,keepdims=True); wq=np.round(w*255).astype(int); wq[:,0]+=255-wq.sum(1)
        c0=(P.min(0)+P.max(0))/2; sc=np.abs(P-c0).max()/32767
        head=dict(id=s.id,kind=s.kind,nv=len(P),ni=F.size,c=c0.round(5).tolist(),s=float(sc),h=round(float(P[:,1].max()),3),r=round(float(np.abs(P[:,[0,2]]).max()),3),zmax=round(float(P[:,2].max()),3),bones=[[n,p,*v.round(4).tolist()] for n,p,v in s.bones],**{k:v for k,v in s.meta.items() if k not in('uv',)})
        hb=json.dumps(head,separators=(',',':')).encode(); hb+=b' '*((4-len(hb)%4)%4); sr=lambda x:np.where(x<=.0031308,x*12.92,1.055*np.maximum(x,1e-9)**(1/2.4)-.055)
        pad=lambda b:b+b'\0'*((4-len(b)%4)%4); wide=len(P)>65535
        data=[struct.pack('<I',len(hb)),hb,pad(np.round((P-c0)/sc).astype('<i2').tobytes()),pad(np.round(N*127).astype('i1').tobytes()),pad(np.round(sr(C)*255).astype('u1').tobytes()),pad(np.stack([M[:,0],np.round((M[:,1]+1)*100),np.round(M[:,2]*200)],1).astype('u1').tobytes()),pad(np.round(np.clip(U,-15,15)*2000).astype('<i2').tobytes()),o.astype('u1').tobytes(),wq.astype('u1').tobytes(),F.astype('<u4' if wide else '<u2').tobytes()]
        os.makedirs(OUT,exist_ok=True); open(os.path.join(OUT,s.id+'.bin'),'wb').write(b''.join(data)); print(f'{s.id:14s} {len(P):6d} v {len(F):6d} f {sum(map(len,data))/1024:.0f} KB')
# AERU-Stil für ältere Modelle: feineres Raster, größerer Kopf, größere runde Augen, weniger Rauschen, AO passend zur Größe
STIL={}
try: HOEHE=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'hoehen.json')))
except Exception: HOEHE={}
def groesse(s):
    """Neu gebaute Gegner auf die Größe des alten Modells bringen (Höhe/Reichweite aus hoehen.json)."""
    if not getattr(s,'gleich',0) or s.id not in HOEHE or s.meta.get('skal'): return
    lo=np.full(3,9.);hi=-lo
    for q in s.pr:
        if q[-1]: continue
        if q[0]=='c': r=max(q[3]);lo=np.minimum(lo,np.minimum(q[1],q[2])-r);hi=np.maximum(hi,np.maximum(q[1],q[2])+r)
        else: r=q[2].max();lo=np.minimum(lo,q[1]-r);hi=np.maximum(hi,q[1]+r)
    for q in s.ex: lo=np.minimum(lo,q[0].min(0));hi=np.maximum(hi,q[0].max(0))
    h,r,_=HOEHE[s.id]; k=max(h,r)/max(hi[1],np.abs([lo[0],hi[0],lo[2],hi[2]]).max()); s.meta['skal']=round(float(k),3)
    for i,q in enumerate(s.pr):
        q=list(q); q[1]=q[1]*k
        if q[0]=='c': q[2]=q[2]*k; q[3]=(q[3][0]*k,q[3][1]*k)
        elif q[0]=='e': q[2]=q[2]*k
        else: q[2]=q[2]*k; q[3]=(q[3][0],q[3][1]*k)
        if q[9] is not None: q[9]=q[9]*k
        s.pr[i]=tuple(q)
    for i,q in enumerate(s.ex): q=list(q); q[0]=q[0]*k; s.ex[i]=tuple(q)
    s.bones=[(n,p,v*k) for n,p,v in s.bones]; s.vox*=k; s.k*=k; s.rough*=k; s.grain/=k
    if 'size' in s.meta: s.meta['size']*=k
def aerupass(s):
    o=STIL.get(s.id)
    if not o or s.meta.get('aeru'): return
    s.meta['aeru']=1; K=o.get('kopf',1.2); hb={s.bi[n] for n in('head','jaw') if n in s.bi}
    if hb and K!=1:
        hz=s.bones[s.bi['head']][2].copy(); up=lambda p:hz+(np.asarray(p,float)-hz)*K
        for i,q in enumerate(s.pr):
            if q[5] in hb:
                q=list(q); q[1]=up(q[1])
                if q[0]=='c': q[2]=up(q[2]); q[3]=tuple(x*K for x in q[3])
                else: q[2]=q[2]*K
                s.pr[i]=tuple(q)
        for i,q in enumerate(s.ex):
            if s.bi[q[3]] in hb: q=list(q); q[0]=up(q[0]); s.ex[i]=tuple(q)
        for i,(n,par,v) in enumerate(s.bones):
            if i in hb and n!='head': s.bones[i]=(n,par,up(v))
    s.vox*=o.get('vox',.55); s.rough*=o.get('rough',.35)
REG={}
def mon(f): REG[f.__name__]=f; return f
if __name__=='__main__':
    sys.modules['monster']=sys.modules['__main__']; import arten
    for n in (sys.argv[1:] or list(REG)): REG[n]()
