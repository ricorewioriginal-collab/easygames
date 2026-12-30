"""Kachelbild von Zotik: rendert die echten Spielfiguren (models/zf, models/vf) als Titelszene. Schrift und Zuschnitt: karte.cjs
  python3 tools/zotik-karte/karte.py <ausgabe.png> [breite] [hoehe] [samples]"""
import bpy, math, os, sys, random
from mathutils import Vector, Matrix
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'zotik-src', 'public', 'models'); out = sys.argv[1]; W, H, S = [int(a) for a in (sys.argv[2:] + ['1024', '1024', '64'][len(sys.argv) - 2:])]
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; C = sc.collection; pi = math.pi
def figur(f, x, y, h, dreh, pose=None, clip=None, bild=0):
    v = set(bpy.data.objects); va = set(bpy.data.actions); bpy.ops.import_scene.gltf(filepath=os.path.join(R, f)); neu = [o for o in bpy.data.objects if o not in v]; ar = [o for o in neu if o.type == 'ARMATURE'][0]; ms = [o for o in neu if o.type == 'MESH' and o.vertex_groups]
    for o in neu:
        if o.type == 'MESH' and not o.vertex_groups: bpy.data.objects.remove(o)
    if clip:
        a = [a for a in bpy.data.actions if a not in va and a.name.startswith(clip)][0]; ar.animation_data_create()
        for t in list(ar.animation_data.nla_tracks): ar.animation_data.nla_tracks.remove(t)
        ar.animation_data.action = a
        if hasattr(ar.animation_data, 'action_slot') and a.slots: ar.animation_data.action_slot = a.slots[0]
        sc.frame_set(bild)
    for n, ax, g in pose or []:
        pb = ar.pose.bones[n]; bpy.context.view_layer.update(); m = pb.matrix.copy(); q = m.translation.copy(); pb.matrix = Matrix.Translation(q) @ Matrix.Rotation(math.radians(g), 4, ax) @ Matrix.Translation(-q) @ m
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); P = [m.matrix_world @ v.co for m in ms for v in m.evaluated_get(dg).data.vertices]; lo, hi = min(p.z for p in P), max(p.z for p in P); e = bpy.data.objects.new('e', None); C.objects.link(e)
    for o in neu:
        try:
            if o.parent is None: o.parent = e
        except ReferenceError: pass
    k = h / (hi - lo); e.scale = (k,) * 3; e.rotation_euler = (0, 0, dreh); e.location = (x, y, -lo * k); return ar
A = [('leftArm', 'Y', 62), ('leftElbow', 'X', -25), ('head', 'X', 4)]; stab = [('rightArm', 'Y', -58), ('rightArm', 'X', -14), ('rightElbow', 'X', -38)]
figur('zf/zotik2.glb', 0, -1.25, 1.42, 0, clip='Idle', bild=10)
figur('vf/mira.glb', -.86, .15, 1.6, .28, A + stab); figur('vf/lyra.glb', .84, .15, 1.6, -.3, A + stab); figur('vf/rovan.glb', -.50, 1.05, 1.86, .12, [('leftArm', 'Y', 66), ('rightArm', 'Y', -66)]); figur('vf/prof.glb', .52, 1.05, 1.82, -.12, A + stab); figur('vf/nia.glb', -1.42, 1.05, 1.62, .42, A + stab)
def mat(n, farbe, em=0, rough=.6, metall=0):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*farbe, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metall; b.inputs['Emission Color'].default_value = (*farbe, 1); b.inputs['Emission Strength'].default_value = em; return m
random.seed(5); ey = lambda o, m: (o.data.materials.append(m), o)[1]
bpy.ops.mesh.primitive_circle_add(vertices=80, radius=30, fill_type='NGON', location=(0, 0, 0)); ey(bpy.context.object, mat('boden', (.018, .03, .07), 0, .28))
for r, d, st in ((2.35, .018, 7), (2.75, .01, 4), (1.7, .008, 3)): bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=d, major_segments=120, location=(0, .3, .01)); ey(bpy.context.object, mat('ring', (.12, .55, 1), st))
# Mondsichel: leuchtende Scheibe, versetzt abgedeckt
import numpy as np
n = 90; mx, mz, mr = .42, 2.75, 1.55; oa = [(mx + mr * math.cos(t), 9, mz + mr * math.sin(t)) for t in np.linspace(math.radians(-150), math.radians(105), n)]; ia = [(mx - .42 + mr * .80 * math.cos(t), 9, mz + .16 + mr * .80 * math.sin(t)) for t in np.linspace(math.radians(-150), math.radians(105), n)]
me = bpy.data.meshes.new('mond'); me.from_pydata([(x * 1.9 - .5, y, z * 1.55 - 1.05) for x, y, z in oa + ia], [], [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)]); o = bpy.data.objects.new('mond', me); C.objects.link(o); ey(o, mat('mond', (.42, .66, 1), 1.25))
def splitter(x, y, z, g, m, rx, ry):
    v = [(0, 0, 1.6)] + [(math.cos(i * pi / 3) * .42, math.sin(i * pi / 3) * .42, .35) for i in range(6)] + [(0, 0, -1.3)]; f = [(0, 1 + i, 1 + (i + 1) % 6) for i in range(6)] + [(7, 1 + (i + 1) % 6, 1 + i) for i in range(6)]
    me = bpy.data.meshes.new('s'); me.from_pydata([tuple(c * g for c in p) for p in v], [], f); o = bpy.data.objects.new('s', me); C.objects.link(o); o.location = (x, y, z); o.rotation_euler = (rx, ry, random.random() * 6); ey(o, m)
km = [mat('k1', (.10, .55, 1), 1.5, .1), mat('k2', (.5, .18, 1), 1.5, .1), mat('k3', (.12, .95, .9), 1.3, .1), mat('k4', (1, .42, .75), 1.1, .1)]
for i in range(40):
    s = random.choice((-1, 1)); y = random.uniform(2.6, 8); x = s * random.uniform(1.2, 1.5 + y * .55); splitter(x, y, random.uniform(.5, 4.6 + y * .2), random.uniform(.05, .15) * (1 + y * .12), random.choice(km), random.uniform(-.7, .7), random.uniform(-.7, .7))
for i in range(90): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=random.uniform(.006, .016), location=(random.uniform(-2.4, 2.4), random.uniform(-1.6, 4), random.uniform(.1, 3.2))); ey(bpy.context.object, random.choice(km))
# Himmel als Verlauf
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']; tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); cr = nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'], sp.inputs[0]); nt.links.new(sp.outputs[2], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0]); e = cr.color_ramp.elements; e[0].position = 0; e[0].color = (.10, .20, .62, 1); e[1].position = .55; e[1].color = (.004, .006, .04, 1); x = e.new(.16); x.color = (.07, .05, .34, 1); bg.inputs[1].default_value = .9
def licht(t, loc, ziel, en, farbe, gr=1.5): l = bpy.data.lights.new('l', 'AREA'); l.energy = en; l.color = farbe; l.size = gr; o = bpy.data.objects.new('l', l); C.objects.link(o); o.location = loc; o.rotation_euler = (Vector(ziel) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
licht('haupt', (-2.2, -5.2, 3.6), (0, 0, 1), 390, (1, .93, .85), 2); licht('fuell', (3.2, -4.2, 1.4), (0, 0, 1), 150, (.55, .7, 1), 3); licht('kante1', (-3, 3.4, 3.4), (0, 0, 1.1), 420, (.3, .6, 1), 1.2); licht('kante2', (3, 3.2, 3.0), (0, 0, 1.1), 420, (.75, .35, 1), 1.2); licht('boden', (0, -2.6, .15), (0, -.8, 1.1), 22, (.3, .7, 1), 1.2)
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); C.objects.link(cam); sc.camera = cam; cam.location = (0, -5.6, .62); cam.data.lens = 62; cam.data.shift_y = .115; cam.rotation_euler = (Vector((0, 0, .92)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = S; sc.cycles.use_denoising = True; sc.cycles.sample_clamp_indirect = 3; sc.render.resolution_x = W; sc.render.resolution_y = H; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
for img in bpy.data.images: pass
sc.render.filepath = out; bpy.ops.render.render(write_still=True)
