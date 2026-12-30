# Schritt 1: KI-Grundform aufräumen, ausrichten, vereinfachen, Textur auf das schlanke Netz übertragen.
# python3 tools/zotik-rig/1_grundform.py -- <trellis.glb> <low.blend>   (pip install bpy scipy)
import bpy,bmesh,math,sys,os
import numpy as np
from mathutils import Vector
SRC,OUTB=sys.argv[-2],sys.argv[-1]
TRI=int(os.environ.get('TRI',28000)); TS=int(os.environ.get('ZTEX',2048)); H=1.74
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
hi=[x for x in bpy.data.objects if x.type=='MESH'][0]
for o in bpy.data.objects:
    if o.type=='EMPTY': o.select_set(False)
bpy.ops.object.select_all(action='DESELECT'); hi.select_set(True); bpy.context.view_layer.objects.active=hi
hi.parent=None; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
bm=bmesh.new(); bm.from_mesh(hi.data)
# eine der zwei Figuren (die KI liefert zwei Kopien hintereinander): y > 0 behalten
bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.y<0],context='VERTS')
bm.to_mesh(hi.data); bm.free(); hi.data.update()
# Ausrichten: Füße z=0, Höhe H, Mitte x=0, Rumpfachse y=0
P=np.array([v.co[:] for v in hi.data.vertices]); zmin,zmax=P[:,2].min(),P[:,2].max()
s=H/(zmax-zmin); P=(P-[0,0,zmin])*s
tor=P[(P[:,2]>.7)&(P[:,2]<1.0)]
hd=P[(P[:,2]>1.25)&(P[:,2]<1.55)]; cx,cy=np.median(hd[:,0]),np.median(tor[:,1])
P=P-[cx,cy,0]; YAW=math.radians(-18); c_,s_=math.cos(YAW),math.sin(YAW)   # die KI-Figur steht leicht gedreht: Blick nach -y
P=np.stack([P[:,0]*c_-P[:,1]*s_,P[:,0]*s_+P[:,1]*c_,P[:,2]],1)
for v,p in zip(hi.data.vertices,P): v.co=p
hi.data.update(); print('hoch',len(hi.data.polygons),'Dreiecke ca',sum(len(p.vertices)-2 for p in hi.data.polygons))
# Streifen entfernen (loses Riemenende hinter dem rechten Bein)
CUT=lambda c: c.x<0 and .2<c.z<.6 and c.y>.2
bm=bmesh.new(); bm.from_mesh(hi.data)
bmesh.ops.delete(bm,geom=[v for v in bm.verts if CUT(v.co)],context='VERTS')
bm.verts.ensure_lookup_table()
# Schnipsel entfernen (Verbundenheit nach Verschweißen)
tmp=bm.copy(); bmesh.ops.remove_doubles(tmp,verts=tmp.verts,dist=.0006); tmp.verts.ensure_lookup_table()
seen={};comps=[]
for v in tmp.verts:
    if v.index in seen: continue
    st=[v];seen[v.index]=len(comps);n=[v]
    while st:
        a=st.pop()
        for e in a.link_edges:
            b=e.other_vert(a)
            if b.index not in seen: seen[b.index]=len(comps);st.append(b);n.append(b)
    comps.append(n)
big=max(range(len(comps)),key=lambda i:len(comps[i]))
keep=np.array([v.co[:] for v in comps[big]])
tmp.free()
from scipy.spatial import cKDTree
T=cKDTree(keep)
d,_=T.query([v.co[:] for v in bm.verts])
bmesh.ops.delete(bm,geom=[v for v,dd in zip(bm.verts,d) if dd>.0012],context='VERTS')
bm.to_mesh(hi.data); bm.free(); hi.data.update()
print('bereinigt',len(hi.data.polygons))
# Metall raus: sonst backt DIFFUSE Metallteile (Stiefel, Schnallen, Leder) schwarz
for m in hi.data.materials:
    b=m.node_tree.nodes.get('Principled BSDF')
    for l in list(b.inputs['Metallic'].links): m.node_tree.links.remove(l)
    b.inputs['Metallic'].default_value=0
# Niedrignetz
lo=hi.copy(); lo.data=hi.data.copy(); lo.name='zotik'; bpy.context.collection.objects.link(lo)
bm=bmesh.new(); bm.from_mesh(lo.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0006)
bmesh.ops.triangulate(bm,faces=bm.faces); bm.to_mesh(lo.data); bm.free()
lo.data.materials.clear()
bpy.ops.object.select_all(action='DESELECT'); lo.select_set(True); bpy.context.view_layer.objects.active=lo
n0=len(lo.data.polygons); m=lo.modifiers.new('d','DECIMATE'); m.ratio=TRI/n0; m.use_collapse_triangulate=True
bpy.ops.object.modifier_apply(modifier='d'); print('niedrig',len(lo.data.polygons))
for me in (lo.data,):
    while me.uv_layers: me.uv_layers.remove(me.uv_layers[0])
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.004); bpy.ops.object.mode_set(mode='OBJECT')
# Bake
imgC=bpy.data.images.new('zotikC',TS,TS); imgN=bpy.data.images.new('zotikN',TS,TS)
mat=bpy.data.materials.new('zotik'); mat.use_nodes=True; lo.data.materials.append(mat)
tx=mat.node_tree.nodes.new('ShaderNodeTexImage'); tx.image=imgC; mat.node_tree.nodes.active=tx
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=1; sc.cycles.use_denoising=False
bpy.ops.object.select_all(action='DESELECT'); hi.select_set(True); lo.select_set(True); bpy.context.view_layer.objects.active=lo
bk=sc.render.bake; bk.use_selected_to_active=True; bk.cage_extrusion=.02; bk.max_ray_distance=.05; bk.margin=8
bpy.ops.object.bake(type='DIFFUSE',pass_filter={'COLOR'},use_clear=True)
tx.image=imgN; mat.node_tree.nodes.active=tx
bpy.ops.object.bake(type='NORMAL',use_clear=True)
imgC.pack(); imgN.pack(); imgC.use_fake_user=True; imgN.use_fake_user=True
bpy.data.objects.remove(hi)
bpy.ops.wm.save_as_mainfile(filepath=OUTB); print('gespeichert',OUTB)
