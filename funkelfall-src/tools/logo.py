"""Schriftzug als 3D-Rendering (Blender bpy): python logo.py aus.png [breite]"""
import bpy, sys, math
out=sys.argv[1]; W=int(sys.argv[2]) if len(sys.argv)>2 else 1200
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; font=bpy.data.fonts.load('/tmp/w/fredoka.ttf')
def mat(n,c,r=.25,e=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Coat Weight'].default_value=.6; b.inputs['Coat Roughness'].default_value=.08
    if e: b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=e
    return m
ink=mat('ink',(.035,.018,.16),.35); white=mat('w',(1,.97,.9),.3)
pal=[(1,.36,.03),(1,.55,.03),(1,.75,.05),(.32,.8,.12),(.05,.72,.6),(.08,.48,1),(.32,.24,1),(.65,.2,1),(1,.16,.55),(1,.22,.22)]
word='FUNKELFALL'; col=[mat('c%d'%i,c,.22,.12) for i,c in enumerate(pal)]
def letter(ch,x,y,z,s,m,ex,bev,off,rot):
    c=bpy.data.curves.new(ch,'FONT'); c.body=ch; c.font=font; c.size=s; c.extrude=ex; c.bevel_depth=bev; c.bevel_resolution=5; c.offset=off; c.align_x='CENTER'; o=bpy.data.objects.new(ch,c); sc.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler=(math.radians(90)*0,0,rot); c.materials.append(m); return o
import json
tw=[]; 
for ch in word:
    o=letter(ch,0,0,0,1.5,ink,.1,.02,0,0); bpy.context.view_layer.update(); tw.append(o.dimensions.x); bpy.data.objects.remove(o)
def row(txt,cols,y0,s,ws):
    k=s/1.5; g=.17*k; tot=sum(w*k for w in ws)+g*(len(txt)-1); x=-tot/2
    for i,ch in enumerate(txt):
        w=ws[i]*k; cx=x+w/2; t=cx/(tot/2); y=y0-.34*t*t; r=-t*.13; jy=.07*(1 if i%2 else -1)
        letter(ch,cx,y+jy,0,s,ink,.16,.13,.075,r); letter(ch,cx,y+jy,.17,s,white,.13,.08,.035,r); letter(ch,cx,y+jy,.40,s,cols[i],.12,.055,-.012,r); x+=w+g
row('FUNKEL',col[:6],.62,2.0,tw[:6]); row('FALL',col[6:],-1.12,2.35,tw[6:])
def star(x,y,z,s,m,rot,n=5):
    vs=[]; 
    for i in range(n*2): a=math.pi/2+i*math.pi/n+rot; r=s*(1 if i%2==0 else .52); vs.append((math.cos(a)*r,math.sin(a)*r,0))
    me=bpy.data.meshes.new('s'); me.from_pydata(vs,[],[list(range(n*2))]); o=bpy.data.objects.new('s',me); sc.collection.objects.link(o); o.location=(x,y,z); me.materials.append(m)
    a=o.modifiers.new('so','SOLIDIFY'); a.thickness=s*.45; a.offset=0; b=o.modifiers.new('b','BEVEL'); b.width=s*.17; b.segments=5; b.limit_method='NONE'
gold=mat('gold',(1,.68,.05),.18,.25)
for a in [(3.35,-.75,.3,.62,.25),(-3.3,-.85,.3,.5,-.3),(4.15,-.1,.2,.26,.1),(-4.05,-.2,.2,.24,.4)]: star(a[0],a[1],a[2]-.12,a[3]*1.32,ink,a[4]); star(a[0],a[1],a[2]+.15,a[3],gold,a[4])
def area(l,e,s,c=(1,1,1)):
    d=bpy.data.lights.new('a','AREA'); d.energy=e; d.size=s; d.color=c; o=bpy.data.objects.new('a',d); sc.collection.objects.link(o); o.location=l; import mathutils; o.rotation_euler=(mathutils.Vector((0,0,0))-mathutils.Vector(l)).to_track_quat('-Z','Y').to_euler()
area((-3,6,8),900,5,(1,.95,.85)); area((6,-3,7),260,5,(.75,.8,1)); area((0,9,2),350,4)
wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; wd.node_tree.nodes['Background'].inputs[0].default_value=(.75,.82,1,1); wd.node_tree.nodes['Background'].inputs[1].default_value=.75
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); sc.collection.objects.link(cam); cam.location=(0,-1.6,17); cam.rotation_euler=(math.atan2(1.6,17),0,0); cd.lens=62; sc.camera=cam
sc.render.engine='CYCLES'; sc.cycles.samples=40; sc.cycles.use_denoising=True; sc.render.film_transparent=True; sc.render.resolution_x=W; sc.render.resolution_y=int(W*.5); sc.view_settings.view_transform='Standard'; sc.render.filepath=out; sc.render.image_settings.color_mode='RGBA'; bpy.ops.render.render(write_still=True)
