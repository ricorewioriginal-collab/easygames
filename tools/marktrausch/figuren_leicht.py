"""Leichte Fassung der easygames-Figuren für Handys: python figuren_leicht.py figuren/mann.glb anmacha-markthalle/assets/figuren/mann_l.glb .32 (braucht bpy)"""
import bpy,sys
src,dst,r=sys.argv[-3:]
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=src)
for o in list(bpy.data.objects):
    if o.type=='MESH':
        print(o.name,[m.name for m in o.data.materials],len(o.data.polygons))
        m=o.modifiers.new('d','DECIMATE');m.ratio=float(r) if len(o.data.polygons)>1500 else .6
        bpy.context.view_layer.objects.active=o;o.select_set(True);
        while o.modifiers[0].name!='d':bpy.ops.object.modifier_move_up(modifier='d')
        bpy.ops.object.modifier_apply(modifier='d');print(' ->',len(o.data.polygons))
bpy.ops.export_scene.gltf(filepath=dst,export_format='GLB',export_image_format='WEBP',export_image_quality=80,export_animations=False,export_skins=True)
