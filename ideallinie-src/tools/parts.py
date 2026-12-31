from carlib import *
def lathe(prof,seg=64,closed=False):
    """prof: Liste (x,r)"""
    t=np.linspace(0,2*np.pi,seg,endpoint=False); pr=np.array(prof,float)
    S=np.array([np.c_[np.full(seg,x),r*np.cos(t),r*np.sin(t)] for x,r in pr])
    P=S.reshape(-1,3); d=np.gradient(pr,axis=0); n2=np.c_[-d[:,1],d[:,0]]; n2/=np.linalg.norm(n2,axis=1,keepdims=True)+1e-9
    N=np.array([np.c_[np.full(seg,a),b*np.cos(t),b*np.sin(t)] for a,b in n2]).reshape(-1,3); F=[]
    for i in range(len(pr)-1):
        for j in range(seg):
            a,b,c,e=i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j; F+=[[a,b,c],[a,c,e]]
    F=np.array(F); return P,N,clean_normals(P,N,F)
def flip(g): return g[0],-g[1],g[2][:,::-1]
def hard(prof,seg=64):   # Kanten hart: jedes Segment eigene Normalen
    return merge([lathe([prof[i],prof[i+1]],seg) for i in range(len(prof)-1)])
def cyl(c,r,l,seg=16,axis=0):
    g=hard([(-l/2,0),(-l/2,r*.85),(-l/2+l*.15,r),(l/2-l*.15,r),(l/2,r*.85),(l/2,0)],seg); return g[0]+np.array(c),g[1],g[2]
def rot(g,a): R=rotx(a); return g[0]@R.T,g[1]@R.T,g[2]
def spoke(r0,r1,w0,w1,x0,x1,th=.03,curve_=0,twist=0,n=9,bulge=0):
    """Speiche von r0 nach r1; Breite w0->w1, x aussen = positive Seite; curve_ = seitlicher Bogen"""
    S=[]
    for t in np.linspace(0,1,n):
        r=r0+(r1-r0)*t; w=(w0+(w1-w0)*t)*(1-bulge*math.sin(t*math.pi)); x=x0+(x1-x0)*t**1.5; a=curve_*math.sin(t*math.pi/2)+twist*t; b=w*.28
        ring=[(x-b*.35,-w/2),(x,-w/2+b),(x,w/2-b),(x-b*.35,w/2),(x-th,w/2*.8),(x-th,-w/2*.8)]
        ca,sa=math.cos(a),math.sin(a); S.append([[xx,r*ca-z*sa,r*sa+z*ca] for xx,z in ring])
    g=loft(np.array(S),True); p,_,f=g
    # flache Schattierung an Kanten: Dreiecke trennen, Normalen nach Winkel glaetten
    return facet(p,f,32)
def facet(p,f,ang=35):
    fn=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]); L=np.linalg.norm(fn,axis=1); ok=L>1e-10; f=f[ok];fn=fn[ok];nn=fn/L[ok][:,None]
    key={}; k=np.round(p,5)
    for i,t in enumerate(f):
        for v in t: key.setdefault(tuple(k[v]),[]).append(i)
    P=[];N=[];c=math.cos(math.radians(ang)); cache={};F=[]
    for i,t in enumerate(f):
        q=[]
        for v in t:
            adj=[j for j in key[tuple(k[v])] if nn[j]@nn[i]>c]; n=fn[adj].sum(0); n/=np.linalg.norm(n)+1e-12
            kk=(tuple(k[v]),tuple(np.round(n,2)))
            if kk not in cache: cache[kk]=len(P);P.append(p[v]);N.append(n)
            q.append(cache[kk])
        F.append(q)
    return np.array(P),np.array(N),np.array(F)
R=.74   # Felgenradius bei Reifenradius 1; Breite spaeter skaliert (x: aussen +)
def tire():
    out=[]; W=.36
    side=[(-W,.72),(-W-.035,.78),(-W-.045,.86),(-W-.02,.94),(-W+.03,.985)]
    out.append((lathe(side,72),'tire'))
    out.append((flip(lathe([(-a,b) for a,b in side],72)),'tire'))
    seg=108; xs=[-W+.03,-.24,-.235,-.21,-.205,-.075,-.07,-.045,-.04,.04,.045,.07,.075,.205,.21,.235,.24,W-.03]
    gro=[0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1,0,0]; t=np.linspace(0,2*np.pi,seg,endpoint=False); S=[]
    for i,(x,g) in enumerate(zip(xs,gro)):
        s=((np.arange(seg)+(2 if x>0 else 0)+int(abs(x)*9))%4==0)&(abs(x)>.09); r=np.full(seg,.985 if abs(x)>.3 else 1.0); r=np.where(g|s,r-.022,r); S.append(np.c_[np.full(seg,x),r*np.cos(t),r*np.sin(t)])
    p=np.concatenate(S);F=[]
    for i in range(len(xs)-1):
        for j in range(seg): a,b,c,e=i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j; F+=[[a,b,c],[a,c,e]]
    F=np.array(F); n=np.c_[np.zeros(len(p)),p[:,1:]]; n/=np.linalg.norm(n,axis=1,keepdims=True); F=clean_normals(p,n,F); out.append((facet(p,F,30),'tire')); return out
def rim(style):
    o=[]; X=.30     # Aussenkante
    barrel=[(-.34,.76),(-.34,.70),(-.28,.66),(X-.10,.64),(X-.05,.67),(X,.70),(X+.035,.725),(X+.04,.745),(X+.03,.765)]
    if style in(3,7): barrel=[(-.34,.76),(-.34,.70),(-.28,.62),(X-.22,.60),(X-.20,.66),(X-.02,.70),(X+.035,.725),(X+.04,.745),(X+.03,.765)]
    o.append((flip(lathe(barrel,72)),'rim')); hub=X-.10
    o.append((hard([(-.05,.17),(hub-.02,.17),(hub,.15),(hub,.075)],36),'rim')); o.append((hard([(hub,.075),(hub+.012,.07),(hub+.014,0)],24),'cap'))
    for i in range(5):
        a=i*2*np.pi/5; o.append((cyl((hub+.005,.115*math.cos(a),.115*math.sin(a)),.018,.03,8),'bolt'))
    def ring(n,**k):
        g=spoke(**k); 
        for i in range(n): o.append((rot(g,i*2*np.pi/n),'rim'))
    xo=X-.03
    if style==0:   ring(5,r0=.13,r1=.70,w0=.13,w1=.17,x0=hub,x1=xo,th=.05)
    elif style==1:
        ring(10,r0=.13,r1=.70,w0=.05,w1=.065,x0=hub,x1=xo,th=.045)
    elif style==2:   # Doppelspeiche
        for d in(-.085,.085): ring(5,r0=.12,r1=.70,w0=.05,w1=.055,x0=hub,x1=xo,th=.045,twist=d)
    elif style==3:   # tief, 6 Speichen
        ring(6,r0=.13,r1=.63,w0=.10,w1=.13,x0=hub-.10,x1=X-.2,th=.05,bulge=.25)
        for i in range(30): a=i*2*np.pi/30; o.append((cyl((X-.19,.645*math.cos(a),.645*math.sin(a)),.011,.02,6),'bolt'))
    elif style==4:   # Turbine
        ring(14,r0=.13,r1=.70,w0=.04,w1=.075,x0=hub,x1=xo,th=.05,curve_=.38)
    elif style==5:   # Y-Speichen
        ring(7,r0=.13,r1=.42,w0=.07,w1=.07,x0=hub,x1=hub+.03,th=.045)
        for d in(-.17,.17): ring(7,r0=.40,r1=.70,w0=.05,w1=.05,x0=hub+.02,x1=xo,th=.045,twist=d)
    elif style==6:   # Netz
        for d in(-.36,.36): ring(12,r0=.13,r1=.70,w0=.032,w1=.034,x0=hub,x1=xo,th=.035,twist=d)
    elif style==7:   # Zentralverschluss, Rennrad
        ring(9,r0=.10,r1=.63,w0=.07,w1=.10,x0=hub-.02,x1=X-.18,th=.06); o.append((cyl((hub+.02,0,0),.075,.07,6),'brake'))
    elif style==8:   # Aero-Scheibe
        ring(5,r0=.13,r1=.70,w0=.10,w1=.10,x0=hub,x1=xo,th=.04)
        for i in range(5):
            a0=i*2*np.pi/5+.22; t=np.linspace(a0,a0+2*np.pi/5-.44,14); S=[np.c_[np.full(14,x),r*np.cos(t),r*np.sin(t)] for r,x in((.24,hub-.01),(.45,hub+.02),(.69,xo-.02))]; p=np.concatenate(S);F=[]
            for k in range(2):
                for j in range(13): a,b,c,e=k*14+j,k*14+j+1,(k+1)*14+j+1,(k+1)*14+j;F+=[[a,b,c],[a,c,e]]
            F=np.array(F);n=np.tile([1.,0,0],(len(p),1));o.append(((p,n,clean_normals(p,n,F)),'gloss'))
    elif style==9:   # Klinge, gegenlaeufig
        ring(6,r0=.12,r1=.70,w0=.14,w1=.05,x0=hub,x1=xo,th=.05,curve_=-.30); ring(6,r0=.12,r1=.70,w0=.05,w1=.12,x0=hub-.01,x1=xo-.01,th=.05,curve_=.22)
    o.append((flip(hard([(-.10,.56),(-.10,.22),(-.02,.22),(-.02,.56),(-.10,.56)],48)),'disc')); return o
def caliper():
    t=np.linspace(-.5,.5,9); S=[]
    for a in t:
        ca,sa=math.cos(a),math.sin(a); S.append([[x,r*ca,r*sa] for x,r in((-.16,.36),(-.16,.585),(-.12,.605),(.05,.605),(.085,.585),(.085,.36))])
    g=loft(np.array(S)); return [(facet(g[0],g[2],35),'brake')]
def wing(style):
    """Breite 2 (x -1..1), Nullpunkt = Auflage auf dem Heck, z nach vorn"""
    o=[]
    def blade(ch,y,z,half,th=.12,aoa=.12,camb=.1,kind='wing',droop=0,n=21,taper=0):
        S=[]
        for x in np.linspace(-half,half,n):
            k=1-taper*abs(x/half)**3; f=foil(ch*k,th,camb)*[1,1]; c,s=math.cos(aoa),math.sin(aoa); S.append([[x,y-droop*(abs(x)/half)**2+ (q[1]*ch*c+q[0]*s) , z-(q[0]*c-q[1]*ch*s)] for q in f])
        g=loft(np.array(S)); o.append((facet(g[0],g[2],40),kind))
    def plate_(x,y0,y1,z0,z1,kind='wing'):
        for s in(-1,1): o.append((box((s*x,(y0+y1)/2,(z0+z1)/2),(.014,y1-y0,z1-z0),.004),kind))
    def strut(x,h,z0,z1,w=.07,kind='alu'):
        for s in(-1,1):
            S=[[[s*x-.008,y,z-w/2],[s*x+.008,y,z-w/2],[s*x+.008,y,z+w/2],[s*x-.008,y,z+w/2]] for y,z in((-.06,z0),(h,z1))]; g=loft(np.array(S)); o.append((facet(g[0],g[2],30),kind))
    if style==1: blade(.20,.03,.06,.70,.16,.35,.05,taper=.3,droop=.03); strut(.5,.04,.0,.0,.1,'wing')
    if style==2: blade(.26,.17,.10,.82,.13,.14,.1,droop=.03,taper=.15); strut(.52,.17,.02,-.03)
    if style==3: blade(.33,.31,.12,.90,.11,.16,.12); plate_(.90,.20,.40,-.26,.16); strut(.42,.31,.10,-.02,.10)
    if style==4: blade(.34,.36,.10,.95,.1,.14,.12); blade(.16,.445,-.17,.95,.1,.42,.1); plate_(.95,.22,.54,-.36,.14); strut(.40,.36,.12,-.02,.12)
    if style==5:   # Heckbuegel
        S=[]; f=foil(.24,.14,.06)
        for t in np.linspace(0,1,41):
            a=math.pi*t; x=-.86*math.cos(a)*abs(math.cos(a))**-.45 if abs(math.cos(a))>1e-3 else 0; y=.26*min(1,(math.sin(a)*1.6)**.8)-.05; S.append([[x,y+q[1]*.24+q[0]*.1,.08-q[0]] for q in f])
        g=loft(np.array(S)); o.append((facet(g[0],g[2],40),'wing'))
    return o
def scoop(style):
    o=[]; W,L,H=[(.46,.62,.075),(.30,.42,.11)][style]; r=[]
    for t in np.linspace(0,1,14):
        h=H*(1-(t**2.2)) ; w=W*(1-.3*t); r.append([[w/2*math.copysign(abs(math.cos(a))**.6,math.cos(a)),-.03+(h+.03)*math.sin(a)**.55,L/2-L*t] for a in np.linspace(.001,math.pi-.001,18)])
    g=loft(np.array(r),False); o.append((g,'scoop')); q=np.array(r[0]); o.append((loft(np.array([q-[0,0,.03],q*[.99,.99,1]-[0,0,.031]])),'dark')); return o
def lightbar():
    o=[(box((0,.03,0),(1.10,.03,.24),.01),'black')]
    for i in range(8): x=-.48+i*.137; o.append((box((x,.075,0),(.125,.06,.21),.015),'blue' if i<4 else 'red'))
    return o
