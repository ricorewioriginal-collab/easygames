"""Fahrzeugbau: verformt das CC-BY-Modell "Car Concept" (Eric Chadwick / Darmstadt Graphics Group) zu eigenen Karosserien
und ergaenzt selbst konstruierte Teile (Leuchten, Grills, Splitter, Fluegel). Braucht: pip install bpy scipy numpy"""
import bpy, numpy as np, math
from mathutils import Vector, geometry
from mathutils.bvhtree import BVHTree
from scipy.interpolate import PchipInterpolator as PI
SRC='/tmp/assets/carconcept.glb'
FA,RA=1.485,-1.314   # Achsen des Originals
# --- Einlesen -------------------------------------------------------------
def read_glb(path):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=path); out=[]
    dg=bpy.context.evaluated_depsgraph_get()
    for o in bpy.data.objects:
        if o.type!='MESH': continue
        me=o.data; M=np.array(o.matrix_world); me.calc_loop_triangles()
        nl=len(me.loops); co=np.empty(len(me.vertices)*3,'f'); me.vertices.foreach_get('co',co); co=co.reshape(-1,3)
        lv=np.empty(nl,'i'); me.loops.foreach_get('vertex_index',lv)
        ln=np.array([tuple(n.vector) for n in me.corner_normals],'f')
        tl=np.empty(len(me.loop_triangles)*3,'i'); me.loop_triangles.foreach_get('loops',tl); tl=tl.reshape(-1,3)
        tm=np.empty(len(me.loop_triangles),'i'); me.loop_triangles.foreach_get('material_index',tm)
        uv=np.zeros((nl,2),'f')
        if me.uv_layers: a=np.empty(nl*2,'f'); me.uv_layers[0].data.foreach_get('uv',a); uv=a.reshape(-1,2)
        P=co[lv]@M[:3,:3].T+M[:3,3]; N=ln@np.linalg.inv(M[:3,:3]); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
        cv=lambda a:np.c_[a[:,0],a[:,2],-a[:,1]]
        P,N=cv(P),cv(N)
        if np.linalg.det(M[:3,:3])<0: tl=tl[:,::-1]
        for mi in np.unique(tm):
            m=me.materials[mi].name if len(me.materials) else ''
            f=tl[tm==mi]; u,inv=np.unique(f.ravel(),return_inverse=True)
            out.append(dict(name=o.name,mat=m,p=P[u].copy(),n=N[u].copy(),uv=uv[u].copy(),f=inv.reshape(-1,3)))
    return out
def weld(p,n,f,extra=None,tol=4):
    k=np.c_[np.round(p,tol),np.round(n,1)]; _,i,inv=np.unique(k,axis=0,return_index=True,return_inverse=True); inv=inv.ravel()
    f=inv[f]; f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]
    return p[i],n[i],f,(extra[i] if extra is not None else None)
# --- Verformung -------------------------------------------------------------
def ramp(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
class Warp:
    """w: Breite, fz/rz Achsversatz, z-Kurve unten/oben, Hoehenkurven, Kotfluegel"""
    def __init__(s,W=.89,ws=1.0,lift=0,front=0,rear=0,nose=0,tail=0,cab=(0,0,0,0),deck=(),roof=(),beltw=1,topw=1,ff=0,rf=0,sill=0,lowscale=None,snout=0,tailw=0):
        s.__dict__.update(locals()); h=.42
        zi=[-2.05,RA-h,RA+h,FA-h,FA+h,2.45]
        zo=[-2.05+rear+tail,RA-h+rear,RA+h+rear,FA-h+front,FA+h+front,2.45+front+nose]
        s.zl=PI(zi,zo)
        s.zc=PI([-2.05,-1.6,-.45,.3,1.65,2.45],[0,cab[0],cab[1],cab[2],cab[3],0])
        z=np.linspace(-2.05,2.45,10)
        d=dict(deck) if deck else {-2.05:0,2.45:0}; r=dict(roof) if roof else {-2.05:0,2.45:0}
        s.dk=PI(sorted(d),[d[k] for k in sorted(d)]); s.rf_=PI(sorted(r),[r[k] for k in sorted(r)])
        s.FA=FA+front; s.RA=RA+rear
    def __call__(s,p):
        x,y,z=p[:,0],p[:,1],np.clip(p[:,2],-2.04,2.44)
        t=ramp(y,.72,1.0)
        z2=s.zl(z)+t*s.zc(z)
        g=ramp(y,.62,.86)            # Haube, Heck, Guertellinie
        h=ramp(y,.88,1.12)           # Dach
        y2=y+g*s.dk(z)+h*s.rf_(z)+s.lift
        if s.sill: y2=y2+s.sill*(1-ramp(y,.1,.35))*ramp(abs(x),.6,.95)
        k=s.W*(1+(s.beltw-1)*ramp(y,.6,.9)*(1-h)+(s.topw-1)*h)
        side=ramp(abs(x),.55,1.0)*(1-ramp(y,.82,1.05))*ramp(y,.2,.5)
        bul=s.ff*np.exp(-((z-FA)/.5)**2)+s.rf*np.exp(-((z-RA)/.55)**2)
        k2=1+s.snout*ramp(z,1.9,2.45)+s.tailw*(1-ramp(z,-2.05,-1.6))
        x2=x*k*k2+np.sign(x)*side*bul
        return np.c_[x2,y2,z2]
    def normals(s,p,n):
        e=1e-3; J=np.stack([(s(p+d)-s(p-d))/(2*e) for d in np.eye(3)*e],axis=2)
        J+=np.eye(3)*1e-6; m=np.einsum('nij,nj->ni',np.linalg.inv(J).transpose(0,2,1),n)
        return m/(np.linalg.norm(m,axis=1,keepdims=True)+1e-9)
# --- Projizierte Teile ----------------------------------------------------
def stroke(pts,w,w1=None):
    p=np.array(pts,float); d=np.gradient(p,axis=0); d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-9; nn=np.c_[-d[:,1],d[:,0]]
    ww=np.linspace(w,w if w1 is None else w1,len(p))[:,None]/2
    return np.r_[p+nn*ww,(p-nn*ww)[::-1]]
def curve(ctrl,n=24):
    c=np.array(ctrl,float); t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]
    from scipy.interpolate import CubicSpline as CS
    u=np.linspace(0,t[-1],n)
    return np.c_[CS(t,c[:,0])(u),CS(t,c[:,1])(u)] if len(c)>2 else np.c_[np.interp(u,t,c[:,0]),np.interp(u,t,c[:,1])]
def rrect(x0,y0,x1,y1,r=.03,skew=0,n=5):
    o=[]
    for cx,cy,a in((x1-r,y1-r,0),(x0+r,y1-r,90),(x0+r,y0+r,180),(x1-r,y0+r,270)):
        for i in range(n+1):
            t=math.radians(a+90*i/n); X=cx+r*math.cos(t);Y=cy+r*math.sin(t); o.append((X+skew*(Y-y0),Y))
    return np.array(o)
def circle(x,y,r,n=28): t=np.linspace(0,2*np.pi,n,endpoint=False); return np.c_[x+r*np.cos(t),y+r*np.sin(t)]
def poly_fill(poly,h=.02):
    poly=np.asarray(poly,float)
    # Rand verfeinern
    b=[]
    for i in range(len(poly)):
        a,c=poly[i],poly[(i+1)%len(poly)]; k=max(1,int(np.linalg.norm(c-a)/h)); b+= [a+(c-a)*j/k for j in range(k)]
    b=np.array(b); x0,y0=b.min(0);x1,y1=b.max(0)
    from matplotlib.path import Path
    gx,gy=np.meshgrid(np.arange(x0+h/2,x1,h),np.arange(y0+h/2,y1,h)); g=np.c_[gx.ravel(),gy.ravel()]
    if len(g):
        g=g[Path(b).contains_points(g)]
        if len(g):
            d=np.min(np.linalg.norm(g[:,None]-b[None],axis=2),axis=1); g=g[d>h*.45]
    V=[Vector(v) for v in np.r_[b,g] ]
    v,e,f,_,_,_=geometry.delaunay_2d_cdt(V,[],[list(range(len(b)))],1,1e-6)
    f=[t for t in f if len(t)==3]
    v=np.array([tuple(q) for q in v]); f=np.array(f)
    from collections import Counter
    ec=Counter(); 
    for t in f:
        for i in range(3): ec[tuple(sorted((t[i],t[(i+1)%3])))]+=1
    edge=[(t[i],t[(i+1)%3]) for t in f for i in range(3) if ec[tuple(sorted((t[i],t[(i+1)%3])))]==1]
    return v,f,edge
def project(bvh,poly,axis,off=.006,depth=.03,h=.02,mirror=True,inset=False,clampz=None):
    """axis: 'f' (von vorn, Ebene x/y), 'r' (von hinten), 't' (von oben, Ebene x/z), 's' (von der Seite, Ebene z/y)"""
    v,f,edge=poly_fill(poly,h)
    if len(f)==0: return None
    D={'f':(0,0,-1),'r':(0,0,1),'t':(0,-1,0),'s':(-1,0,0)}[axis]; D=Vector(D)
    P=[];N=[];ok=[]
    for a,b in v:
        o={'f':(a,b,4),'r':(a,b,-4),'t':(a,3,b),'s':(3,b,a)}[axis]
        loc,no,i,d=bvh.ray_cast(Vector(o),D)
        if loc is None: loc,no,i,d=bvh.find_nearest(Vector({'f':(a,b,2.4),'r':(a,b,-2.),'t':(a,.9,b),'s':(1.,b,a)}[axis]))
        if no.dot(D)>0: no=-no
        P.append(loc);N.append(no)
    P=np.array([tuple(q) for q in P]);N=np.array([tuple(q) for q in N])
    # Hoehensprung-Ausreisser glaetten
    ax={'f':2,'r':2,'t':1,'s':0}[axis]
    nb=[[] for _ in v]
    for t in f:
        for i in range(3): nb[t[i]]+= [t[(i+1)%3],t[(i+2)%3]]
    for _ in range(3):
        m=np.array([np.median(P[q,ax]) if q else P[i,ax] for i,q in enumerate(nb)]); bad=abs(P[:,ax]-m)>.03; P[bad,ax]=m[bad]
    Dn=-np.array(D)
    P=P+Dn*off
    # Orientierung
    a=P[f[:,1]]-P[f[:,0]];c=P[f[:,2]]-P[f[:,0]]; fn=np.cross(a,c); fl=(fn@Dn)<0; f=f.copy(); f[fl]=f[fl][:,::-1]
    fn[fl]*=-1; vn=np.zeros_like(P)
    for i in range(3): np.add.at(vn,f[:,i],fn)
    vn/=np.linalg.norm(vn,axis=1,keepdims=True)+1e-12
    ps=[P];ns=[vn];fs=[f];k=len(P)
    for (a,b) in edge:
        q=np.array([P[a],P[b],P[b]-Dn*depth,P[a]-Dn*depth]); nn=np.cross(q[1]-q[0],q[2]-q[0]); nn/=np.linalg.norm(nn)+1e-12
        mid=(q[0]+q[1])/2; c=P.mean(0); t=np.array([[0,1,2],[0,2,3]])
        if nn@(mid-c)<0: nn=-nn; t=t[:,::-1]
        ps.append(q);ns.append(np.repeat(nn[None],4,0));fs.append(t+k);k+=4
    p,n,f=np.concatenate(ps),np.concatenate(ns),np.concatenate(fs)
    if mirror:
        m=np.array([-1,1,1]); f=np.r_[f,f[:,::-1]+len(p)]; p=np.r_[p,p*m]; n=np.r_[n,n*m]
    return p,n,f
# --- Grundkoerper ----------------------------------------------------------
def box(c,s,bev=.006,rot=None):
    c=np.array(c,float);s=np.array(s,float)/2; b=min(bev,*(s*.9)); P=[];N=[];F=[]
    for ax in range(3):
        for sg in(-1,1):
            u,v=[a for a in range(3) if a!=ax]; k=len(P)
            for su,sv in((-1,-1),(1,-1),(1,1),(-1,1)):
                q=np.zeros(3);q[ax]=sg*s[ax];q[u]=su*(s[u]-b);q[v]=sv*(s[v]-b);P.append(q);n=np.zeros(3);n[ax]=sg;N.append(n)
            t=[[k,k+1,k+2],[k,k+2,k+3]]
            nn=np.cross(P[k+1]-P[k],P[k+2]-P[k]); 
            if nn[ax]*sg<0:t=[x[::-1] for x in t]
            F+=t
    # Kantenfasen: konvexe Huelle ueber Blender-freie Loesung = Kantenquads
    P=np.array(P);N=np.array(N);F=list(F);
    import itertools
    PP=list(P);NN=list(N)
    for ax in range(3):
        u,v=[a for a in range(3) if a!=ax]
        for su,sv in itertools.product((-1,1),(-1,1)):
            q=[]
            for sg in(-1,1):
                a=np.zeros(3);a[ax]=sg*(s[ax]-b);a[u]=su*s[u];a[v]=sv*(s[v]-b); d=a.copy();d[u]=su*(s[u]-b);d[v]=sv*s[v]; q+=[a,d]
            n=np.zeros(3);n[u]=su;n[v]=sv;n/=np.linalg.norm(n);k=len(PP)
            nu=np.zeros(3);nu[u]=su;nv=np.zeros(3);nv[v]=sv
            PP+=q;NN+=[nu,nv,nu,nv];t=[[k,k+1,k+3],[k,k+3,k+2]]
            if np.cross(q[1]-q[0],q[3]-q[0])@n<0:t=[x[::-1] for x in t]
            F+=t
    P=np.array(PP);N=np.array(NN)
    if rot is not None:P=P@np.array(rot).T;N=N@np.array(rot).T
    return P+c,N,np.array(F)
def rotx(a): c,s=math.cos(a),math.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def rotz(a): c,s=math.cos(a),math.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def loft(sections,cap=True):
    """sections: Liste gleich langer 3D-Ringe"""
    S=np.array(sections); m,n=S.shape[:2]; du=np.roll(S,-1,1)-np.roll(S,1,1); dv=np.gradient(S,axis=0)
    N=np.cross(du,dv); N/=np.linalg.norm(N,axis=2,keepdims=True)+1e-9
    c=S.mean(1,keepdims=True); sg=np.sign(((S-c)*N).sum()); N*=sg
    F=[]
    for i in range(m-1):
        for j in range(n):
            a,b,c_,d=i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j; F+=[[a,b,c_],[a,c_,d]]
    P=S.reshape(-1,3);NN=N.reshape(-1,3);F=np.array(F)
    fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); fl=(fn*NN[F[:,0]]).sum(1).sum()<0
    if fl:F=F[:,::-1]
    if cap:
        for i,sgn in((0,-1),(m-1,1)):
            r=S[i];k=len(P);cc=r.mean(0);d=(S[1].mean(0)-S[0].mean(0) if i==0 else S[-1].mean(0)-S[-2].mean(0));d=d/np.linalg.norm(d)*sgn
            t=np.array([[k+n,k+j,k+(j+1)%n] for j in range(n)])
            if np.cross(r[0]-cc,r[1]-cc)@d<0:t=t[:,::-1]
            P=np.r_[P,r,cc[None]];NN=np.r_[NN,np.repeat(d[None],n+1,0)];F=np.r_[F,t]
    return P,NN,F
def foil(chord,thick,camber=.06,n=14):
    t=np.linspace(0,1,n);yt=thick*5*(.2969*np.sqrt(t)-.126*t-.3516*t**2+.2843*t**3-.1036*t**4)
    yc=-camber*4*t*(1-t)*1.0
    up=np.c_[t*chord,yc+yt];lo=np.c_[t*chord,yc-yt][::-1][1:-1]
    return np.r_[up,lo]
def merge(parts):
    p=[];n=[];f=[];k=0
    for a in parts:
        if a is None: continue
        p.append(a[0]);n.append(a[1]);f.append(a[2]+k);k+=len(a[0])
    return np.concatenate(p),np.concatenate(n),np.concatenate(f)
def mirrorx(a): m=np.array([-1,1,1]); return a[0]*m,a[1]*m,a[2][:,::-1]
def clean_normals(p,n,f):
    fn=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]); s=(fn*(n[f[:,0]]+n[f[:,1]]+n[f[:,2]])).sum(1)<0; f=f.copy(); f[s]=f[s][:,::-1]; return f
