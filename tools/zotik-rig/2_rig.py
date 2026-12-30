# Schritt 2: Skelett (Mixamo-Namen), Gewichte, Animationen, Export
# python3 tools/zotik-rig/2_rig.py -- <low.blend> <out.glb> [render-ordner]
import bpy,bmesh,math,sys,os
from mathutils import Vector
SRC,OUT=sys.argv[-3],sys.argv[-2]; RND=sys.argv[-1] if not sys.argv[-1].endswith('.glb') else None
if sys.argv[-1].endswith('.glb'): SRC,OUT=sys.argv[-2],sys.argv[-1]
bpy.ops.wm.open_mainfile(filepath=SRC)
mesh=bpy.data.objects['zotik']; col=bpy.context.collection
J={'Hips':((0,.02,.64),(0,.02,.78)),'Spine':((0,.02,.78),(0,.01,.90)),'Spine1':((0,.01,.90),(0,0,1.02)),'Spine2':((0,0,1.02),(0,0,1.15)),'Neck':((0,0,1.15),(0,-.01,1.24)),'Head':((0,-.01,1.24),(0,-.01,1.60))}
A={'Left':[(.04,0,1.12),(.16,0,1.12),(.24,-.01,.93),(.29,-.06,.74),(.27,-.10,.62)],'Right':[(-.05,0,1.12),(-.19,0,1.12),(-.26,-.02,.93),(-.30,-.09,.74),(-.29,-.14,.62)]}
L={'Left':[(.09,.01,.64),(.13,-.01,.40),(.14,.10,.13),(.22,.03,.04),(.30,-.03,.03)],'Right':[(-.10,.0,.64),(-.18,-.05,.40),(-.22,.07,.13),(-.28,-.03,.04),(-.33,-.10,.03)]}
for s in ('Left','Right'):
    a=A[s]; J[s+'Shoulder']=(a[0],a[1]); J[s+'Arm']=(a[1],a[2]); J[s+'ForeArm']=(a[2],a[3]); J[s+'Hand']=(a[3],a[4])
    l=L[s]; J[s+'UpLeg']=(l[0],l[1]); J[s+'Leg']=(l[1],l[2]); J[s+'Foot']=(l[2],l[3]); J[s+'ToeBase']=(l[3],l[4])
TAIL=[(.04,.10,.78),(.10,.17,.64),(.20,.22,.50),(.29,.20,.38),(.33,.15,.28),(.36,.12,.17)]
for i in range(5): J['Tail%d'%(i+1)]=(TAIL[i],TAIL[i+1])
J['LeftEar']=((.18,-.01,1.50),(.27,0,1.74)); J['RightEar']=((-.20,-.01,1.50),(-.31,0,1.74))
J['ScarfA']=((-.10,.16,1.15),(-.12,.20,.90)); J['ScarfB']=((-.12,.20,.90),(-.16,.22,.62))
PAR={'LeftEar':'Head','RightEar':'Head','ScarfA':'Spine2','ScarfB':'ScarfA','Spine':'Hips','Spine1':'Spine','Spine2':'Spine1','Neck':'Spine2','Head':'Neck','Tail1':'Hips','Tail2':'Tail1','Tail3':'Tail2','Tail4':'Tail3','Tail5':'Tail4'}
for s in ('Left','Right'): PAR.update({s+'Shoulder':'Spine2',s+'Arm':s+'Shoulder',s+'ForeArm':s+'Arm',s+'Hand':s+'ForeArm',s+'UpLeg':'Hips',s+'Leg':s+'UpLeg',s+'Foot':s+'Leg',s+'ToeBase':s+'Foot'})
ad=bpy.data.armatures.new('Armature'); arm=bpy.data.objects.new('Armature',ad); col.objects.link(arm)
bpy.context.view_layer.objects.active=arm; bpy.ops.object.mode_set(mode='EDIT')
for n,(h,t) in J.items():
    b=ad.edit_bones.new(n); b.head=h; b.tail=t
    d=(Vector(t)-Vector(h)).normalized(); b.align_roll(Vector((1,0,0)).cross(d) if abs(d.x)<.9 else Vector((0,0,1)))
for n,p in PAR.items(): ad.edit_bones[n].parent=ad.edit_bones[p]; ad.edit_bones[n].use_connect=(Vector(J[n][0])-Vector(J[p][1])).length<1e-4
bpy.ops.object.mode_set(mode='OBJECT')
# Gewichte: Regionen nach Lage und Farbe, weiche Übergänge entlang der Knochenketten, verschmolzene Stellen aufgetrennt
import numpy as np
me=mesh.data; NV=len(me.vertices); P=np.array([v.co[:] for v in me.vertices])
im=bpy.data.images['zotikC']; w_,h_=im.size; px=np.array(im.pixels[:]).reshape(h_,w_,4)[:,:,:3]
uv=np.empty(len(me.loops)*2); me.uv_layers[0].data.foreach_get('uv',uv); uv=uv.reshape(-1,2); li=np.empty(len(me.loops),int); me.loops.foreach_get('vertex_index',li)
cl=px[np.clip((uv[:,1]*h_).astype(int),0,h_-1),np.clip((uv[:,0]*w_).astype(int),0,w_-1)]
C=np.zeros((NV,3)); n=np.zeros(NV); np.add.at(C,li,cl); np.add.at(n,li,1); C/=n[:,None]
r,g,b_=C.T; x,y,z=P.T
green=(g>r*1.25)&(g>b_*1.1); red=(r>.25)&(g<r*.3)&(b_<r*.4); fur=(r>.4)&(r>b_*1.15)&(g>r*.3)
ss=lambda a,b,v: (lambda t: t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def chain(pts):   # Abstand zur Kette, Position entlang (Knochenindex + Anteil)
    pts=np.array(pts,float); best=np.full(NV,9.); par=np.zeros(NV)
    for i in range(len(pts)-1):
        d=pts[i+1]-pts[i]; u=np.clip((P-pts[i])@d/(d@d),0,1); q=np.linalg.norm(P-pts[i]-u[:,None]*d,axis=1); m=q<best; best[m]=q[m]; par[m]=i+u[m]
    return best,par
aL,tL=chain(A['Left'][1:]); aR,tR=chain(A['Right'][1:]); lL,uL=chain(L['Left']); lR,uR=chain(L['Right']); tl,tt=chain(TAIL)
tor=np.hypot(x,(y-.01)*1.1)/.17
TORSO,ARML,ARMR,LEGL,LEGR,TAILR,CAPE,HEAD=range(8)
cost=np.stack([np.where(z>.55,tor,9),aL/.085,aR/.085,np.where(z<.72,lL/.11,9),np.where(z<.72,lR/.11,9),np.where((y>.03)&(x>-.06),tl/.13+np.where(fur,0,.6),9),np.full(NV,9.),np.full(NV,9.)],1)
cost[:,TORSO]=np.where((z>.6)&(np.abs(x)<.2),np.minimum(cost[:,TORSO],1.15),cost[:,TORSO])
R_=cost.argmin(1)
R_[red&(z>.45)&(z<.85)]=TORSO
R_[green&(z>.5)&((y>.06)|(x<-.22))]=CAPE
R_[green&(z>1.08)&(y<=.06)&(x>=-.22)]=TORSO
R_[((z>1.2)|((z>1.17)&(y<-.12)))&~green]=HEAD
cream=(r>.45)&(g>.36)&(b_>.25)&(r-b_<.4)
shin=(x>.03)&(x<.21)&(z>.27)&(z<.46)&(y<.10)
R_[(z<.56)&(x>.05)&cream&(y>.0)&(tl<.2)]=TAILR
R_[(z<.80)&(x>.0)&fur&(y>.05)&~shin&(tl<.2)&(aL>.09)]=TAILR
R_[((R_==ARML)|(R_==ARMR))&(z<.92)&(np.abs(x)<.2)]=TORSO
R_[(R_==ARMR)&(z<.92)&(y>.05-(.93-z)*.37)]=TORSO
# Mehrheitsfilter gegen Flecken
ed=np.array([e.vertices[:] for e in me.edges])
for _ in range(4):
    cnt=np.zeros((NV,8)); np.add.at(cnt,(ed[:,0],R_[ed[:,1]]),1); np.add.at(cnt,(ed[:,1],R_[ed[:,0]]),1); cnt[np.arange(NV),R_]+=1.5; R_=cnt.argmax(1)
print('Regionen',np.bincount(R_,minlength=8))
BN=list(J); ix={k:i for i,k in enumerate(BN)}; W=np.zeros((NV,len(BN)))
def along(m,names,par,wid=.28):   # weicher Wechsel an jedem Gelenk
    for i,nm_ in enumerate(names):
        lo_=np.ones(NV) if i==0 else ss(i-wid,i+wid,par); hi_=np.ones(NV) if i==len(names)-1 else 1-ss(i+1-wid,i+1+wid,par)
        W[m,ix[nm_]]+=(lo_*hi_)[m]
SP=['Hips','Spine','Spine1','Spine2','Neck']; ZS=[.78,.90,1.02,1.17]
m=R_==TORSO; zp=np.interp(z,[.64,.78,.90,1.02,1.17,1.26],[0,1,2,3,4,5]); along(m,SP,zp,.4)
for sd,rg,tp in (('Left',ARML,tL),('Right',ARMR,tR)): along(R_==rg,[sd+'Arm',sd+'ForeArm',sd+'Hand'],tp,.22)
for sd,rg,up in (('Left',LEGL,uL),('Right',LEGR,uR)):
    m=R_==rg; along(m,[sd+'UpLeg',sd+'Leg',sd+'Foot',sd+'ToeBase'],up,.25); k=ss(.54,.70,z)*m; W*=(1-k)[:,None]; W[:,ix['Hips']]+=k
m=R_==TAILR; along(m,['Tail%d'%i for i in range(1,6)],tt,.45); k=(1-ss(0,.5,tt))*m*.8; W*=(1-k)[:,None]; W[:,ix['Hips']]+=k
m=R_==CAPE; k1=1-ss(1.0,1.14,z); k2=1-ss(.78,.98,z); W[m,ix['Spine2']]+=(1-k1)[m]; W[m,ix['ScarfA']]+=(k1*(1-k2))[m]; W[m,ix['ScarfB']]+=(k1*k2)[m]
m=R_==HEAD; e_=ss(1.50,1.62,z)*ss(.10,.17,np.abs(x)); W[m,ix['Head']]+=(1-e_)[m]; W[m&(x>0),ix['LeftEar']]+=e_[m&(x>0)]; W[m&(x<=0),ix['RightEar']]+=e_[m&(x<=0)]
# Unverträgliche Nachbarn: Flächen dazwischen lösen (Hand/Hose, Schweif/Bein, Umhang/Bein, Bein/Bein)
OKP={(TORSO,LEGL),(TORSO,LEGR),(TORSO,TAILR),(TORSO,CAPE),(TORSO,HEAD),(CAPE,HEAD),(TORSO,ARML),(TORSO,ARMR),(CAPE,ARML),(CAPE,ARMR),(LEGL,LEGR)}
def fine(i,j):
    a,b=sorted((R_[i],R_[j]))
    if a==b: return True
    if (a,b) not in OKP and (b,a) not in OKP: return False
    if ARML in (a,b) or ARMR in (a,b): return min(z[i],z[j])>.97
    if (a,b)==(LEGL,LEGR): return min(z[i],z[j])>.5
    return True
good=np.array([fine(i,j) for i,j in ed]); e2=ed[good]
for _ in range(5):   # glätten nur über verträgliche Kanten, Kopf bleibt starr
    S_=W.copy(); c_=np.ones(NV); np.add.at(S_,e2[:,0],W[e2[:,1]]); np.add.at(S_,e2[:,1],W[e2[:,0]]); np.add.at(c_,e2[:,0],1); np.add.at(c_,e2[:,1],1); S_/=c_[:,None]
    hd=R_==HEAD; W=np.where(hd[:,None],W,S_)
lab=me.attributes.new('region','INT','POINT'); lab.data.foreach_set('value',R_.astype(np.int32))
W/=np.maximum(W.sum(1),1e-6)[:,None]
o4=np.argsort(-W,1)[:,4:]; np.put_along_axis(W,o4,0,1); W[W<.01]=0; W/=W.sum(1)[:,None]
for k,nm_ in enumerate(BN):
    vg_=mesh.vertex_groups.new(name=nm_)
    for i in np.nonzero(W[:,k])[0]: vg_.add([int(i)],float(W[i,k]),'REPLACE')
badset={tuple(sorted(map(int,e))) for e in ed[~good]}
bm=bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
kill=[f for f in bm.faces if any(tuple(sorted((e.verts[0].index,e.verts[1].index))) in badset for e in f.edges)]
print('getrennt',len(kill),'Flächen'); cutE={e for f in kill for e in f.edges}; ks=set(kill); cutE={e for e in cutE if any(f not in ks for f in e.link_faces)}; bmesh.ops.delete(bm,geom=kill,context='FACES_ONLY'); bmesh.ops.delete(bm,geom=[e for e in bm.edges if not e.link_faces],context='EDGES'); cutE={e for e in cutE if e.is_valid}; 
# Schnittstellen schließen, je Region mit passender Farbstelle der Textur
dl=bm.verts.layers.deform.active; lay=bm.verts.layers.int.get('region'); uvl=bm.loops.layers.uv.active
def spot(f): i=int(np.nonzero(f)[0][len(np.nonzero(f)[0])//2]); return uv[np.nonzero(li==i)[0][0]]
dark=(C.max(1)<.2)
SPOT={TORSO:spot((R_==TORSO)&dark),LEGL:spot((R_==LEGL)&dark),LEGR:spot((R_==LEGR)&dark),ARML:spot((R_==ARML)&dark),ARMR:spot((R_==ARMR)&dark),CAPE:spot((R_==CAPE)&green),HEAD:spot((R_==HEAD)&fur),TAILR:spot((R_==TAILR)&(r>.55)&(b_<.2)&(g<.45))}
CR=spot((R_==TAILR)&cream&(b_>.45)); nf=0
for rg in range(8):
    es=[e for e in bm.edges if e.is_boundary and e in cutE and e.verts[0][lay]==rg==e.verts[1][lay]]
    if not es: continue
    left=set(es); vs={}
    for e in es:
        for v in e.verts: vs.setdefault(v,[]).append(e)
    while left:
        st=[left.pop()]; comp=[]
        while st:
            e=st.pop(); comp.append(e)
            for v in e.verts:
                for q in vs[v]:
                    if q in left: left.discard(q); st.append(q)
        if len(comp)<3: continue
        ring={v for e in comp for v in e.verts}; co=sum((v.co for v in ring),Vector())/len(ring); c=bm.verts.new(co); c[lay]=rg
        acc={}
        for v in ring:
            for k_,w in v[dl].items(): acc[k_]=acc.get(k_,0)+w/len(ring)
        top=sorted(acc.items(),key=lambda q:-q[1])[:4]; su=sum(w for _,w in top)
        for k_,w in top: c[dl][k_]=w/su
        for e in comp:
            f=bm.faces.new((e.verts[0],e.verts[1],c)); f.smooth=True; f.normal_update(); nf+=1
            for l in f.loops: l[uvl].uv=Vector(CR if rg==TAILR and f.calc_center_median().z<.29 else SPOT[rg])
print('geschlossen',nf); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
bm.to_mesh(me); bm.free()
mesh.parent=arm; md=mesh.modifiers.new('Armature','ARMATURE'); md.object=arm

# Textur nachziehen: dunkles Leder aufhellen (braun statt schwarz), Augen leuchtender, Schnauze/Bauch cremeweiß, Farbfleck am Gürtel weg
from PIL import Image as PI,ImageDraw
im=bpy.data.images['zotikC']; w_,h_=im.size; A_=np.array(im.pixels[:]).reshape(h_,w_,4); rgb=A_[:,:,:3]
def mask(fn):
    M=PI.new('L',(w_,h_),0); d=ImageDraw.Draw(M); U=me.uv_layers[0].data
    for p in me.polygons:
        c=p.center
        if fn(c): q=[(U[i].uv[0]*w_,U[i].uv[1]*h_) for i in p.loop_indices]; d.polygon(q,fill=255,outline=255)
    from PIL import ImageFilter; return np.array(M.filter(ImageFilter.MaxFilter(5)))>0
hd_=mask(lambda c: c.z>1.22 and not(c.y>.05 and c.z<1.3)); r,g,b_=rgb[...,0],rgb[...,1],rgb[...,2]
lum=rgb@np.array([.3,.59,.11]); k=np.clip((.36-lum)/.16,0,1)*(~hd_)*(g<=np.maximum(r,b_)*1.15); rgb=rgb*(1+.75*k[...,None])+k[...,None]*np.array([.055,.032,.014])
eye=mask(lambda c: 1.31<c.z<1.49 and c.y<-.1)&(g>r*1.05); rgb=np.where(eye[...,None],np.clip(rgb*np.array([1.15,1.45,1.15])+.03,0,1),rgb)
sat=rgb.max(-1)-rgb.min(-1); cw=np.clip((rgb@np.array([.3,.59,.11])-.5)/.15,0,1)*np.clip((.42-sat)/.15,0,1)*(~eye); l_=np.clip(rgb.max(-1)*1.06+.03,0,1)
rgb=rgb*(1-cw[...,None])+cw[...,None]*l_[...,None]*np.array([1,.94,.83])
bl=mask(lambda c: c.y>.03 and .78<c.z<1.0 and abs(c.x)<.2)&(rgb[...,2]>rgb[...,1]*1.05); rgb=np.where(bl[...,None],np.array([.30,.19,.12]),rgb)
A_[:,:,:3]=np.clip(rgb,0,1); im.pixels.foreach_set(A_.astype(np.float32).ravel()); im.update(); im.pack()

# Endmaterial: Farbbild + Normalmap
mat=mesh.data.materials[0]; nt=mat.node_tree; pb=nt.nodes['Principled BSDF']; imgC=bpy.data.images['zotikC']; imgN=bpy.data.images['zotikN']
for n in [n for n in nt.nodes if n.type=='TEX_IMAGE']: nt.nodes.remove(n)
t1=nt.nodes.new('ShaderNodeTexImage'); t1.image=imgC; nt.links.new(t1.outputs['Color'],pb.inputs['Base Color'])
t2=nt.nodes.new('ShaderNodeTexImage'); t2.image=imgN; imgN.colorspace_settings.name='Non-Color'
nm=nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(t2.outputs['Color'],nm.inputs['Color']); nt.links.new(nm.outputs['Normal'],pb.inputs['Normal']); pb.inputs['Roughness'].default_value=.78
print('Dreiecke',sum(len(p.vertices)-2 for p in mesh.data.polygons),'Knochen',len(arm.data.bones))
# ---------------- Animationen ----------------
bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='POSE')
PB = arm.pose.bones
for b in PB: b.rotation_mode = 'XYZ'
FR = 24
def clip(name, n, fn, step=2):
    act = bpy.data.actions.new(name); act.use_fake_user = True; arm.animation_data_create(); arm.animation_data.action = act
    for f in list(range(0, n + 1, step)) + ([n] if n % step else []):
        for b in PB: b.rotation_euler = (0, 0, 0); b.location = (0, 0, 0)
        fn(f / n * 2 * math.pi, f / n)
        for b in PB: b.keyframe_insert('rotation_euler', frame=f + 1)
        PB['Hips'].keyframe_insert('location', frame=f + 1)
    for fc in act.fcurves if hasattr(act, 'fcurves') else []: 
        for kp in fc.keyframe_points: kp.interpolation = 'BEZIER'
    return act
def R(b, x=0, y=0, z=0): PB[b].rotation_euler = (PB[b].rotation_euler[0] + x, PB[b].rotation_euler[1] + y, PB[b].rotation_euler[2] + z)
def tail(t, amp=.18, ph=0, lift=0):
    for i in range(1, 6): R('Tail%d' % i, .0 + lift, 0, math.sin(t + ph - i * .5) * amp * (.6 + i * .12))
def sec(t, amp=1.0, lag=.7):
    for sd, ph in (('Left', 0), ('Right', 1.3)): R(sd + 'Ear', math.sin(t * 2 + ph) * .08 * amp - .04, 0, (.06 if sd == 'Left' else -.06) * math.sin(t + ph) * amp)
    R('ScarfA', math.sin(t - lag) * .12 * amp); R('ScarfB', math.sin(t - lag * 2) * .2 * amp)
def idle(t, u):
    sec(t, .5)
    PB['Hips'].location = (0, 0, math.sin(t) * .006); R('Spine1', -.03 - math.sin(t) * .02); R('Head', math.sin(t) * .03 + .02); R('Neck', math.sin(t + 1) * .02)
    R('LeftArm', 0, 0, -.06 + math.sin(t) * .02); R('RightArm', 0, 0, .06 - math.sin(t) * .02); R('LeftForeArm', -.15); R('RightForeArm', -.15); tail(t, .12, 0, .0)
    R('LeftUpLeg', -.04); R('RightUpLeg', -.04); R('LeftLeg', .08); R('RightLeg', .08); R('LeftFoot', -.04); R('RightFoot', -.04)
def gait(sw, bob, lean, ts):
    def f(t, u):
        s = math.sin(t); sec(t * 2, 1.4 * (sw / .55), .8)
        for side, ph in (('Left', 0), ('Right', math.pi)):
            a = math.sin(t + ph); c = math.cos(t + ph)
            R(side + 'UpLeg', -a * sw); R(side + 'Leg', max(0, math.sin(t + ph + 1.1)) * sw * 1.5 + .05); R(side + 'Foot', a * sw * .3)
            R(side + 'Arm', a * sw * .62 * (-1 if side == 'Left' else -1) * -1 * -1); R(side + 'ForeArm', -.25 - max(0, -a) * sw * .6)
        PB['Hips'].location = (0, 0, abs(math.cos(t)) * bob - bob * .5); R('Spine1', -lean + math.sin(t) * .02); R('Spine', -lean * .5); R('Head', lean * .6 + math.sin(t * 2) * .01); R('Hips', 0, math.sin(t) * .05 * (sw / .6), 0)
        tail(t * 1.0, ts, 0, -lean * .3)
    return f
def jump(t, u):
    k = math.sin(u * math.pi); R('LeftEar', -.5 * k); R('RightEar', -.5 * k); R('ScarfA', -.6 * k); R('ScarfB', -.7 * k); PB['Hips'].location = (0, 0, k * .12 - (1 - k) * .02 * (u < .2))
    for s in ('Left', 'Right'): R(s + 'UpLeg', -.9 * k); R(s + 'Leg', 1.1 * k); R(s + 'Arm', 0, 0, (.9 if s == 'Left' else -.9) * k); R(s + 'ForeArm', -.3 * k)
    R('Spine1', -.12 * k); tail(t, .05, 0, .4 * k)
def attack(t, u):
    w = math.sin(min(1, u * 1.6) * math.pi) ; R('Spine1', 0, 0, -.7 * w + .0); R('Spine', 0, 0, -.3 * w); R('Hips', 0, 0, .3 * w)
    R('RightArm', -1.6 * w, 0, -.3 * w); R('RightForeArm', -.5 * w); R('LeftArm', 0, 0, .3); R('Head', 0, 0, .3 * w); R('LeftUpLeg', -.35 * w); R('RightLeg', .3 * w); tail(t, .25, 0, .1)
def hit(t, u):
    k = math.sin(min(1, u * 1.5) * math.pi); R('Spine1', .35 * k); R('Spine', .2 * k); R('Head', .45 * k); R('LeftArm', 0, 0, .5 * k); R('RightArm', 0, 0, -.5 * k); PB['Hips'].location = (0, .04 * k, -.03 * k)
    for i in range(1, 6): R('Tail%d' % i, -.3 * k)
def hello(t, u):
    idle(t, u); w = min(1, u * 5, (1 - u) * 5); R('RightArm', 0, 0, -2.3 * w); R('RightForeArm', -.5 * w + math.sin(t * 4) * .45 * w); R('Head', 0, 0, -.12 * w)
clip('Idle', 72, idle, 4); clip('Walk', 24, gait(.55, .018, .08, .16)); clip('Run', 16, gait(.95, .035, .22, .22)); clip('Jump', 24, jump); clip('Attack', 16, attack); clip('Hit', 12, hit); clip('Hello', 48, hello, 2)
for b in PB: b.rotation_euler = (0, 0, 0); b.location = (0, 0, 0)
arm.animation_data.action = bpy.data.actions['Idle']; bpy.context.scene.frame_set(1)
bpy.ops.object.mode_set(mode='OBJECT')
# ---------------- Export ----------------
for o in bpy.data.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_animations=True, export_animation_mode='ACTIONS', export_apply=False, export_vertex_color='NONE', export_image_format='JPEG', export_jpeg_quality=88, export_yup=True, export_skins=True, export_def_bones=False, export_force_sampling=True, export_optimize_animation_size=True)
print('exportiert', OUT, os.path.getsize(OUT) // 1024, 'KB')
# ---------------- Vorschau ----------------
if RND:
    os.makedirs(RND, exist_ok=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = False; sc.cycles.device = 'CPU'; sc.render.resolution_x = 520; sc.render.resolution_y = 600
    sc.render.film_transparent = False; w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .65, .85, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1.1; sc.world = w
    sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sun.data.energy = 3.2; sun.rotation_euler = (math.radians(50), math.radians(10), math.radians(-30)); col.objects.link(sun)
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.0; col.objects.link(cam); sc.camera = cam
    bpy.context.view_layer.update()
    def shot(name, az, frame=1, act='Idle'):
        arm.animation_data.action = bpy.data.actions[act]; sc.frame_set(frame)
        cam.location = (math.sin(az) * 6, math.cos(az) * -6, .86); cam.rotation_euler = (math.radians(90), 0, az)
        sc.render.filepath = os.path.join(RND, name + '.png'); bpy.ops.render.render(write_still=True)
    shot('front', 0); shot('side', math.radians(90)); shot('dreiviertel', math.radians(35)); shot('back', math.pi)
    shot('lauf3', math.radians(35), 5, 'Run'); shot('lauf1', math.radians(90), 5, 'Run'); shot('lauf2', math.radians(90), 13, 'Run'); shot('angriff', math.radians(35), 9, 'Attack'); shot('sprung', math.radians(35), 13, 'Jump')
