import sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from carlib import *
import carlib
# Material-Nummern (Farbe, Rauheit, Metall) der Anbauteile
MAT=dict(black=((.012,.012,.013),.55,0),gloss=((.008,.008,.009),.12,.0),chrome=((.75,.75,.77),.12,1),alu=((.42,.42,.44),.35,1),carbon=((.03,.03,.033),.28,.3),
 dark=((.004,.004,.004),.9,0),leather=((.018,.017,.017),.6,0),accent=((.5,.02,.01),.5,0),grey=((.09,.09,.095),.5,.3),floor=((.01,.01,.01),.95,0),plate=((.75,.76,.74),.5,0),brake=((.6,.01,.01),.3,0),disc=((.32,.32,.33),.35,1),mirror=((.6,.63,.66),.02,1))
CM={'Mechanical':'grey','Material_2':'black','Interior 1':'leather','Interior 2':'leather','Interior 3 Carmine':'accent','Floormat':'floor','Hardware':'alu','Dashboard':'dash','License':'plate','Mirror':'mirror','Panel Sides':'leather'}
base=None
def load_base():
    global base
    base=[]
    for a in read_glb(carlib.SRC):
        if a['name'].startswith(('Wheel','Mesh_','Axles')): continue
        a['p'],a['n'],a['f'],a['uv']=weld(a['p'],a['n'],a['f'],a['uv'])
        base.append(a)
class Car:
    def __init__(s,warp,skip=(),plate=True,wiper=.25):
        s.w=warp; s.paint=[];s.trim=[];s.glass=[];s.light=[]; s.solid=[]
        for a in base:
            nm,m=a['name'],a['mat']
            if any(nm.startswith(k) for k in skip): continue
            if nm=='License Plate' or 'Wipers'==nm[-6:]: continue
            p=warp(a['p']); n=warp.normals(a['p'],a['n']); g=(p,n,a['f'])
            if m.startswith('Paint 1'): s.paint.append((g,0))
            elif m.startswith('Paint 2'): s.paint.append((g,1))
            elif m=='Glass': s.glass.append((g,0))
            elif m=='Headlight': s.light.append((g,0))
            elif m=='Brakelight': s.light.append((g,1))
            elif m=='Signallight': s.light.append((g,2))
            else: s.trim.append((g,CM.get(m,'black')))
            if nm.startswith('Body') and 'Underside' not in nm: s.solid.append(g)
        s.rebvh()
    def rebvh(s):
        p,n,f=merge(s.solid); s.bvh=BVHTree.FromPolygons(p.tolist(),f.tolist()); s.P=p
    def add(s,g,kind,solid=False):
        if g is None: return
        g=(g[0],g[1],clean_normals(*g))
        if kind in('p1','p2'): s.paint.append((g,0 if kind=='p1' else 1))
        elif kind in('head','brake','turn','drl','rev'): s.light.append((g,dict(head=0,brake=1,turn=2,drl=3,rev=4)[kind]))
        elif kind=='glass': s.glass.append((g,0))
        else: s.trim.append((g,kind))
        if solid: s.solid.append(g); s.rebvh()
    def proj(s,poly,axis,kind,off=.006,depth=.03,h=.022,mirror=True): s.add(project(s.bvh,poly,axis,off,depth,h,mirror),kind)
    def y_at(s,x,z):
        l=s.bvh.ray_cast(Vector((x,3,z)),Vector((0,-1,0)))[0]; return l.y if l else .8
    def z_front(s,x,y):
        l=s.bvh.ray_cast(Vector((x,y,4)),Vector((0,0,-1)))[0]; return l.z if l else 2.2
    def z_rear(s,x,y):
        l=s.bvh.ray_cast(Vector((x,y,-4)),Vector((0,0,1)))[0]; return l.z if l else -1.9
    def x_side(s,y,z):
        l=s.bvh.ray_cast(Vector((3,y,z)),Vector((-1,0,0)))[0]; return l.x if l else .9
    # -- Baugruppen
    def plate(s,y=.32):
        z=s.z_rear(0,y); s.add(box((0,y,z-.012),(.52,.115,.012),.003),'plate')
    def splitter(s,y=.115,ext=.07,w=.9,kind='carbon'):
        ring=[]; 
        for x in np.linspace(-w,w,31):
            z=max(s.z_front(x,y+.06),s.z_front(x,y+.12))+ext*(1-.35*(abs(x)/w)**3); ring.append([[x,y,z],[x,y+.016,z-.004],[x,y+.018,z-.35],[x,y-.002,z-.35]])
        s.add(loft(np.array(ring)),kind)
    def skirt(s,y=.13,kind='carbon',ext=.045,h=.07):
        r=[]
        for z in np.linspace(s.w.RA+.5,s.w.FA-.52,20):
            x=s.x_side(y+.12,z)+ext; r.append([[x,y,z],[x-.01,y+h,z],[x-.07,y+h+.03,z],[x-.12,y,z]])
        g=loft(np.array(r)); s.add(g,kind); s.add(mirrorx(g),kind)
    def diffuser(s,y0=.13,y1=.27,w=.62,fins=6,kind='carbon'):
        for x in np.linspace(-w,w,fins):
            z=s.z_rear(x,.3); s.add(box((x,(y0+y1)/2,z+.12),(.012,y1-y0,.34),.003,rotx(-.22)),kind)
        z=s.z_rear(0,.3); s.add(box((0,y1+.0,z+.12),(w*2+.02,.012,.34),.003,rotx(-.22)),kind)
    def exhaust(s,xs,y=.24,r=.045,kind='chrome'):
        for x in xs:
            for sx in((-1,1) if x else (1,)):
                z=s.z_rear(x,y+.04); t=np.linspace(0,2*np.pi,24,endpoint=False)
                sec=lambda zz,rr:np.c_[sx*x+rr*np.cos(t),y+rr*np.sin(t),np.full(24,zz)]
                s.add(loft(np.array([sec(z+.12,r),sec(z-.05,r),sec(z-.055,r*.93),sec(z-.05,r*.86),sec(z+.1,r*.84)]),False),kind)
                s.add(loft(np.array([sec(z+.02,r*.85),sec(z+.021,r*.85)])),'dark')
    def scoop(s,z=1.6,w=.3,l=.4,h=.05,kind='p2'):
        # Lufthutze auf der Haube
        r=[];N=14
        for i,t in enumerate(np.linspace(0,1,12)):
            zz=z+l/2-l*t; hh=h*math.sin(min(1,.25+t*1.2)*math.pi)**.7 if t<1 else 0; ww=w*(1-.25*t)
            ring=[]
            for a in np.linspace(0,np.pi,N): X=ww/2*math.cos(a);ring.append([X,s.y_at(X,zz)-.004+max(hh,.002)*min(1,1.6*math.sin(a)),zz])
            r.append(ring)
        g=loft(np.array(r),False); s.add(g,kind)
        zz=z+l/2; ring=np.array(r[0]); s.add(loft(np.array([ring+[0,.0,.002],ring*[1,1,1]+[0,-.0,.001]])),'dark')
    def fendervents(s,n=3,kind='dark'):
        for i in range(n):
            z=s.w.FA-.5-.045*i; s.proj(rrect(z,.52,z+.018,.66,.006,skew=-.25),'s',kind,.004,.02,.02)
    def roofscoop(s,z=.1,kind='gloss'): s.scoop(z,.34,.5,.07,kind)
    def out(s):
        def cat(L):
            if not L: return None
            p,n,f=merge([a for a,_ in L]); k=np.concatenate([np.full(len(a[0]),m if not isinstance(m,str) else list(MATI).index(m)) for a,m in L]); return dict(p=p,n=n,f=f,k=k)
        return dict(paint=cat(s.paint),trim=cat(s.trim),glass=cat(s.glass),light=cat(s.light))
MAT['dash']=((.0,.0,.0),.3,0)
MATI=list(MAT)
from designs import DESIGNS
def preview(d,path,col=(.6,.01,.01),col2=(.02,.02,.022)):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
    def mat(nm,c,r,m,em=0,coat=0,tr=0):
        x=bpy.data.materials.new(nm); 
        nt=x.node_tree if x.node_tree else (setattr(x,'use_nodes',True),x.node_tree)[1]
        b=[q for q in nt.nodes if q.type=='BSDF_PRINCIPLED'][0]; b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
        b.inputs['Coat Weight'].default_value=coat;b.inputs['Alpha'].default_value=1-tr
        if em:b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=em
        return x
    def mk(nm,p,n,f,mt,scale=1,off=(0,0,0)):
        me=bpy.data.meshes.new(nm); q=p+np.array(off); me.from_pydata(np.c_[q[:,0],-q[:,2],q[:,1]].tolist(),[],f.tolist()); me.materials.append(mt)
        me.shade_smooth(); me.normals_split_custom_set_from_vertices(np.c_[n[:,0],-n[:,2],n[:,1]].tolist())
        o=bpy.data.objects.new(nm,me); s.collection.objects.link(o)
    o=d['mesh']
    for z,c in((0,col),(1,col2)):
        a=o['paint'];f=a['f'][a['k'][a['f'][:,0]]==z]; mk('p%d'%z,a['p'],a['n'],f,mat('p%d'%z,c,.35,.6,0,1))
    a=o['trim']
    for i,(nm,(c,r,m)) in enumerate(MAT.items()):
        f=a['f'][a['k'][a['f'][:,0]]==i]
        if len(f): mk(nm,a['p'],a['n'],f,mat(nm,c,r,m))
    if o['glass']: a=o['glass'];mk('gl',a['p'],a['n'],a['f'],mat('gl',(.01,.012,.015),.03,0,0,0,.35))
    a=o['light']
    for i,c in enumerate(((.8,.9,1),(1,.02,.01),(1,.35,.02),(.9,.95,1),(1,1,1))):
        f=a['f'][a['k'][a['f'][:,0]]==i]
        if len(f): mk('l%d'%i,a['p'],a['n'],f,mat('l%d'%i,c,.3,0,3))
    r=d['wr']
    for x,z in((d['tf'],d['fa']),(-d['tf'],d['fa']),(d['tr'],d['ra']),(-d['tr'],d['ra'])):
        for rr,w,nm in((r,.27,'black'),(r*.76,.275,'alu'),(r*.68,.28,'dark')):
            t=np.linspace(0,2*np.pi,48,endpoint=False);c=np.c_[np.zeros(48),rr*np.cos(t),rr*np.sin(t)]
            g=loft(np.array([c*[1,.93,.93]+[-w/2,0,0],c+[-w/2+.03,0,0],c+[w/2-.03,0,0],c*[1,.93,.93]+[w/2,0,0]])); mk('w',g[0],g[1],g[2],bpy.data.materials.get(nm) or mat(nm,*MAT[nm]),off=(x,r,z))
    me=bpy.data.meshes.new('g');me.from_pydata([(-30,-30,0),(30,-30,0),(30,30,0),(-30,30,0)],[],[(0,1,2,3)]);me.materials.append(mat('gr',(.08,.08,.085),.5,0));s.collection.objects.link(bpy.data.objects.new('g',me))
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;e=w.node_tree.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load('/home/user/easygames/zotik/hdr/tag.hdr');w.node_tree.links.new(e.outputs[0],w.node_tree.nodes['Background'].inputs[0])
    s.render.engine='CYCLES';s.cycles.samples=12;s.cycles.use_denoising=True;s.render.resolution_x=640;s.render.resolution_y=330
    s.cycles.max_bounces=5; s.cycles.transparent_max_bounces=6
    cam=bpy.data.cameras.new('c');cam.lens=60;co=bpy.data.objects.new('c',cam);s.collection.objects.link(co);s.camera=co
    for i,(p,t) in enumerate((((4.6,-5.6,1.7),(0,-.1,.5)),((-4.4,6,2.0),(0,.1,.5)),((9.5,-.1,.9),(0,-.1,.6)))):
        co.location=p;co.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();s.render.filepath=path+'_%d.png'%i;bpy.ops.render.render(write_still=True)
def build(name):
    D=DESIGNS[name]; c=D(Car,Warp); m=c.out(); w=c.w
    r=getattr(c,'wr',.375); tf=getattr(c,'tf',None) or (w.W*1.08+w.ff-.14); tr=getattr(c,'tr',None) or (w.W*1.1+w.rf-.15)
    return dict(name=name,mesh=m,wr=r,fa=w.FA,ra=w.RA,tf=tf,tr=tr,car=c)
if __name__=='__main__':
    load_base()
    for n in (sys.argv[1:] or DESIGNS):
        d=build(n); print(n,{k:len(v['f']) for k,v in d['mesh'].items() if v},flush=True); preview(d,'/tmp/work/car_'+n)
