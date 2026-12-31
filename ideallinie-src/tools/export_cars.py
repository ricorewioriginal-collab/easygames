"""Backt Umgebungsverdeckung und schreibt Rohdaten nach OUT (weiter mit pack.mjs)"""
import sys,os,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import build_cars as B; from build_cars import *; import parts
OUT='/tmp/work/raw'; os.makedirs(OUT,exist_ok=True)
KIND=['black','gloss','chrome','alu','carbon','dark','leather','accent','grey','floor','plate','brake','disc','mirror','dash','rim','tire','cap','bolt','wing','scoop','head','bk','turn','drl','rev','red','blue']
def bake(p,n,f,extra=None,samples=48,dist=.7,ground=True):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=samples
    w=bpy.data.worlds.new('w'); s.world=w; w.light_settings.distance=dist
    def mk(nm,p,f):
        me=bpy.data.meshes.new(nm); me.from_pydata(np.c_[p[:,0],-p[:,2],p[:,1]].tolist(),[],f.tolist()); o=bpy.data.objects.new(nm,me); s.collection.objects.link(o); return o
    o=mk('a',p,f); me=o.data; me.shade_smooth(); 
    if len(me.polygons)==len(f): me.normals_split_custom_set_from_vertices(np.c_[n[:,0],-n[:,2],n[:,1]].tolist())
    me.color_attributes.new('ao','FLOAT_COLOR','POINT'); me.color_attributes.active_color_index=0
    m=bpy.data.materials.new('m'); me.materials.append(m)
    if ground: mk('g',np.array([(-9,0,-9),(9,0,-9),(9,0,9),(-9,0,9)],float),np.array([(0,1,2),(0,2,3)]))
    if extra: mk('x',*extra)
    bpy.context.view_layer.objects.active=o; o.select_set(True)
    bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
    a=np.empty(len(p)*4,'f'); me.color_attributes[0].data.foreach_get('color',a); return np.clip(a.reshape(-1,4)[:,0],0,1)
def dump(name,groups,meta):
    man=dict(meta,parts=[]); 
    with open(f'{OUT}/{name}.bin','wb') as fh:
        off=0
        for gn,p,n,k,ao,f in groups:
            ent=dict(name=gn,nv=len(p),nf=len(f),off=off); 
            for a in(p.astype('<f4'),n.astype('<f4'),k.astype('u1'),(ao*255).astype('u1'),f.astype('<u4')): b=a.tobytes(); b+=b'\0'*(-len(b)%4); fh.write(b); off+=len(b)
            man['parts'].append(ent)
    json.dump(man,open(f'{OUT}/{name}.json','w'))
def group(L): 
    p,n,f=merge([a for a,_ in L]); k=np.concatenate([np.full(len(a[0]),KIND.index(m)) for a,m in L]); return p,n,k,f
def car(name):
    d=B.build(name); m=d['mesh']; c=d['car']; w=c.w
    LK=['head','bk','turn','drl','rev']; o=m['trim']; k=np.array([KIND.index(MATI[i]) for i in o['k']]); l=m['light']; lk=np.array([KIND.index(LK[i]) for i in l['k']])
    # Bremssaettel fest am Aufbau
    cal=parts.caliper()[0][0]; P=[o['p'],l['p']];N=[o['n'],l['n']];F=[o['f'],l['f']+len(o['p'])];K=[k,lk]; base=len(o['p'])+len(l['p'])
    for sx in(1,-1):
        for z,t,a in((d['fa'],d['tf'],math.pi),(d['ra'],d['tr'],0)):
            q=cal[0]*[.27/.72,d['wr'],d['wr']]; R=rotx(a+math.pi/2 if a==0 else a/2*1.0+0); q=q@R.T; nn=cal[1]@R.T; f=cal[2]
            if sx<0: q=q*[-1,1,1];nn=nn*[-1,1,1];f=f[:,::-1]
            P.append(q+[sx*t,d['wr'],z]);N.append(nn);F.append(f+base);K.append(np.full(len(q),KIND.index('brake')));base+=len(q)
    tp,tn,tf,tk=map(np.concatenate,(P,N,F,K)); a=m['paint']; allp=np.r_[a['p'],tp];alln=np.r_[a['n'],tn];allf=np.r_[a['f'],tf+len(a['p'])]
    t=np.linspace(0,2*np.pi,20,endpoint=False); wh=[]
    for x,z in((d['tf'],d['fa']),(-d['tf'],d['fa']),(d['tr'],d['ra']),(-d['tr'],d['ra'])):
        r=np.c_[np.zeros(20),d['wr']*np.cos(t),d['wr']*np.sin(t)]; g=loft(np.array([r+[-.13,0,0],r+[.13,0,0]])); wh.append((g[0]+[x,d['wr'],z],g[1],g[2]))
    wp,wn,wf=merge(wh); ao=bake(allp,alln,allf,(wp,wf)); na=len(a['p']); g=m['glass']
    zt=w.RA-.42; P=c.P; zr=P[:,2].min(); zf=P[:,2].max(); zt=max(zt,zr+.12)
    y=lambda x,z:max([l[0].y for l in (c.bvh.ray_cast(Vector((x+dx,3,z+dz)),Vector((0,-1,0))) for dx in(0,.06,-.06) for dz in(0,.05,-.05,.1)) if l[0]] or [.8]); meta=dict(wr=d['wr'],fa=d['fa'],ra=d['ra'],tf=d['tf'],tr=d['tr'],min=P.min(0).tolist(),max=P.max(0).tolist(),wing=[y(.45,zt),zt,abs(P[:,0]).max()],scoop=[y(0,1.45+w.FA-1.485),1.45+w.FA-1.485],roof=[y(0,-.05),-.05],
        exhaust=[[float(q) for q in v[0][0].mean(0)] for v in[]])
    dump(name,[('paint',a['p'],a['n'],a['k'],ao[:na],a['f']),('trim',tp,tn,tk,ao[na:],tf),('glass',g['p'],g['n'],g['k'],np.ones(len(g['p'])),g['f'])],meta); print(name,len(a['f']),len(tf),meta['wing'],flush=True)
def small(name,L,ground=False):
    p,n,k,f=group(L); ao=bake(p,n,f,None,32,.5,ground); dump(name,[('trim',p,n,k,ao,f)],{}); print(name,len(f),flush=True)
if __name__=='__main__':
    a=sys.argv[1:]
    if a[0]=='parts':
        T=parts.tire()
        for i in range(10): small(f'rim{i}',T+parts.rim(i))
        for i in range(1,6): small(f'wing{i}',parts.wing(i))
        for i in range(2): small(f'scoop{i}',parts.scoop(i))
        small('lightbar',parts.lightbar())
    else:
        B.load_base()
        for n in a: car(n)
