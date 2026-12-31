"""Felli als richtiges Modell: eine durchgehende weiche Form (Metaball-Vereinigung), Blatt-Ohren/-Schopf/-Schwanz, Gesicht, Skelett und drei Animationen.
   pip install bpy ; python3 tools/felli/bau.py <ausgabe.glb>   (keine KI-3D, alles gerechnet)"""
import sys
LID_S = .1; EYE_YAW = 16

import bpy, bmesh, math, sys, random
from mathutils import Vector, noise, Matrix, Euler
out = sys.argv[-1] if sys.argv[-1].endswith('.glb') else '/tmp/felli.glb'
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def col_attr(me, fn):
    a = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    for i, v in enumerate(me.vertices):
        c = fn(v.co.copy(), i); a.data[i].color = (c[0], c[1], c[2], 1)
def lin(h): return tuple(((h >> s & 255) / 255) ** 2.2 for s in (16, 8, 0))
def mix(a, b, t): return tuple(a[i] + (b[i] - a[i]) * max(0, min(1, t)) for i in range(3))
GR, GRL, GRD, BELLY, CHEEK = lin(0x8fbf4e), lin(0xc0d977), lin(0x5a9236), lin(0xdfeab0), lin(0xf2a69a)
PINK = lin(0xe8806e)
LF, LFL, LFD = lin(0x58ad3e), lin(0x8dd062), lin(0x2f6f2a)

mat = bpy.data.materials.new('Felli'); mat.use_nodes = True
b = mat.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .78
vc = mat.node_tree.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Color'; mat.node_tree.links.new(vc.outputs['Color'], b.inputs['Base Color'])
matd = bpy.data.materials.new('FelliAuge'); matd.use_nodes = True
bd = matd.node_tree.nodes['Principled BSDF']; bd.inputs['Base Color'].default_value = (.02, .03, .015, 1); bd.inputs['Roughness'].default_value = .12
matw = bpy.data.materials.new('FelliGlanz'); matw.use_nodes = True
bw = matw.node_tree.nodes['Principled BSDF']; bw.inputs['Base Color'].default_value = (1, 1, 1, 1); bw.inputs['Emission Color'].default_value = (1, 1, 1, 1); bw.inputs['Emission Strength'].default_value = 1.0
matb = bpy.data.materials.new('FelliBeere'); matb.use_nodes = True
bb = matb.node_tree.nodes['Principled BSDF']; bb.inputs['Base Color'].default_value = (.75, .03, .02, 1); bb.inputs['Roughness'].default_value = .25
matm = bpy.data.materials.new('FelliMund'); matm.use_nodes = True
matm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.18, .04, .03, 1)

# ---------- Körper: Metaball-Vereinigung (Rumpf, Wangen, Füße, Ärmchen) -> ein Netz ----------
mb = bpy.data.metaballs.new('K'); mb.resolution = .018; mb.render_resolution = .018; mb.threshold = .3
ob = bpy.data.objects.new('K', mb); sc.collection.objects.link(ob)
def el(x, y, z, sx, sy, sz, s=1.0):
    e = mb.elements.new(type='ELLIPSOID'); e.co = (x, y, z); e.radius = 1; e.size_x, e.size_y, e.size_z = sx, sy, sz; e.stiffness = s
    return e
# Blender: Z oben, -Y vorne (Gesicht schaut nach -Y; beim glTF-Export wird daraus +Z)
el(0, 0, .30, .34, .30, .31, 2.0)          # Rumpf+Kopf als große Kugel
el(0, -.12, .26, .22, .2, .2, 1.4)          # Bauch/Schnäuzchen vorn
for s in (-1, 1):
    el(s * .12, -.05, .06, .11, .14, .09, 1.6)    # Füße
    el(s * .27, -.02, .24, .1, .09, .13, 1.5)    # Ärmchen
bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
me0 = bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); body = bpy.data.objects.new('Koerper', me0); sc.collection.objects.link(body)
bpy.data.objects.remove(ob)
bm = bmesh.new(); bm.from_mesh(me0); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
# auf ~9k Dreiecke reduzieren
bm.to_mesh(me0); bm.free()
dm = body.modifiers.new('d', 'DECIMATE'); dm.ratio = min(1.0, 9000 / max(1, len(me0.polygons) * 1.0))
bpy.context.view_layer.objects.active = body; bpy.ops.object.modifier_apply(modifier='d')
for p in me0.polygons: p.use_smooth = True
me0.materials.append(mat)
def body_col(co, i):
    n = noise.noise(co * 38) * .35 + noise.noise(co * 14 + Vector((3, 1, 2))) * .35 + noise.noise(co * 120) * .3   # Fell: grobe Flecken + feine Strähnen
    c = mix(GR, GRL, .35 + n * 1.1); c = mix(c, GRD, max(0, -co.z + .05) * 1.6 + n * .1)
    c = mix(c, BELLY, max(0, min(1, (-co.y - .12) * 6)) * max(0, min(1, (co.z - .05) * 5)) * (1 - abs(co.x) * 4))
    ch = max(0, 1 - ((abs(co.x) - .17) ** 2 + (co.y + .2) ** 2 + (co.z - .29) ** 2) / .0045)
    return mix(c, CHEEK, ch * .55)
col_attr(me0, body_col)
zs=[v.co.z for v in me0.vertices]; ys=[v.co.y for v in me0.vertices]; xs=[v.co.x for v in me0.vertices]
print('BBOX', min(xs), max(xs), min(ys), max(ys), min(zs), max(zs))

# ---------- Blatt (Ohren, Schopf, Schwanz): gebogene, gerippte Fläche mit Dicke ----------
def leaf(name, L, W, bend, cols, seg=18, warm=0.0):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    rows = []
    for i in range(seg + 1):
        t = i / seg; w = W * math.sin(math.pi * t) ** .7
        r = []
        for j in (-1, -.5, 0, .5, 1):
            x = j * w / 2; y = bend * t * t * L * .5 - abs(j) * w * .12; z = t * L
            r.append(bm.verts.new((x, y, z)))
        rows.append(r)
    for i in range(seg):
        for j in range(4): bm.faces.new((rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]))
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    sd = o.modifiers.new('s', 'SOLIDIFY'); sd.thickness = .008
    bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='s')
    for p in me.polygons: p.use_smooth = True
    me.materials.append(mat)
    def f(co, i):
        t = max(0, min(1, co.z / L)); rib = max(0, 1 - abs(co.x) / (W * .035 + .001))
        c = mix(cols[2], cols[0], t * .8); c = mix(c, cols[1], rib * .6 + noise.noise(co * 60) * .08)
        return mix(c, PINK, max(0, 1 - t * 2.2) * warm)
    col_attr(me, f); return o
earL = leaf('OhrL', .3, .15, .6, (LF, LFL, LFD), warm=.8); earR = leaf('OhrR', .3, .15, .6, (LF, LFL, LFD), warm=.8)
tail = leaf('Schwanz', .36, .15, .7, (LF, LFL, LFD))
tuft = [leaf('Schopf%d' % i, .26 - abs(i - 1) * .04, .10, .3, (LF if i % 2 else LFL, LFL, LFD)) for i in range(3)]

# ---------- Gesicht ----------
def sphere(name, r, loc, scl, m, smooth=True, seg=20):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=seg, ring_count=seg // 2)
    o = bpy.context.active_object; o.name = name; o.scale = scl
    bpy.ops.object.transform_apply(scale=True)
    for p in o.data.polygons: p.use_smooth = smooth
    o.data.materials.append(m); return o
matI = bpy.data.materials.new('FelliIris'); matI.use_nodes = True
bi = matI.node_tree.nodes['Principled BSDF']; bi.inputs['Base Color'].default_value = (.72, .38, .06, 1); bi.inputs['Roughness'].default_value = .1
eyes = []; eyeL = []; eyeR = []
for s in (-1, 1):
    grp = eyeL if s < 0 else eyeR
    # flache Kuppen: Iris (Rand), große Pupille, Lichtpunkte; Lid = Fellkappe, die sich über das Auge schließt
    for o in (sphere('Iris', .066, (s * .125, -.255, .38), (1, .5, 1.2), matI, seg=16), sphere('Pupille', .039, (s * .125, -.276, .38), (1, .5, 1.25), matd, seg=14),
              sphere('Glanz', .016, (s * .125 - .014, -.284, .404), (1, .5, 1), matw, seg=10), sphere('Glanz2', .009, (s * .125 + .012, -.288, .36), (1, .5, 1), matw, seg=10),
              sphere('Lid', .07, (s * .125, -.262, .38), (.98, .68, 1.12), mat, seg=14)):
        eyes.append(o); grp.append(o)

nose = sphere('Nase', .02, (0, -.318, .325), (1.3, .7, .9), matd, seg=12)
# Mund: kleines Lächeln als gebogenes Band
me = bpy.data.meshes.new('Mund'); bm = bmesh.new(); prev = None
for i in range(9):
    t = i / 8 * 2 - 1; x = t * .045; z = .285 - (1 - t * t) * .0 + (t * t) * .018 - .0; y = -.322 + t * t * .004
    a = bm.verts.new((x, y, z + .006)); b2 = bm.verts.new((x, y - .002, z - .006))
    if prev: bm.faces.new((prev[0], a, b2, prev[1]))
    prev = (a, b2)
bm.to_mesh(me); bm.free(); mouth = bpy.data.objects.new('Mund', me); sc.collection.objects.link(mouth); me.materials.append(matm)
berry = sphere('Beere', .05, (0, 0, .67), (1, 1, 1), matb)

# ---------- Skelett ----------
bpy.ops.object.armature_add(enter_editmode=True, location=(0, 0, 0)); arm = bpy.context.active_object; arm.name = 'Felli'; amt = arm.data
amt.edit_bones.remove(amt.edit_bones[0])
def bone(n, head, tail_, parent=None):
    eb = amt.edit_bones.new(n); eb.head = head; eb.tail = tail_
    if parent: eb.parent = amt.edit_bones[parent]; eb.use_connect = False
    return eb
bone('wurzel', (0, 0, .05), (0, 0, .15)); bone('rumpf', (0, 0, .12), (0, 0, .3), 'wurzel'); bone('kopf', (0, 0, .3), (0, 0, .5), 'rumpf')
for s, n in ((-1, 'L'), (1, 'R')):
    bone('ohr1_' + n, (s * .15, 0, .44), (s * .22, 0, .58), 'kopf'); bone('ohr2_' + n, (s * .22, 0, .58), (s * .29, 0, .72), 'ohr1_' + n)
    bone('arm_' + n, (s * .28, -.02, .30), (s * .36, -.04, .2), 'rumpf'); bone('fuss_' + n, (s * .13, -.05, .08), (s * .13, -.12, .02), 'wurzel')
bone('schwanz1', (0, .17, .15), (0, .3, .22), 'rumpf'); bone('schwanz2', (0, .3, .22), (0, .44, .3), 'schwanz1'); bone('schwanz3', (0, .44, .3), (0, .54, .4), 'schwanz2')
bone('schopf', (0, 0, .46), (0, 0, .62), 'kopf')
bone('auge_L', (-.125, -.2, .38), (-.125, -.28, .38), 'kopf'); bone('auge_R', (.125, -.2, .38), (.125, -.28, .38), 'kopf')
_ok, _loc, _n, _i = body.ray_cast(Vector((.125, -1.0, .38)), Vector((0, 1, 0))); YS = _loc.y if _ok else -.27; print('YS', YS)
bone('lid_L', (-.125, YS + .013, .455), (-.125, YS + .013, .40), 'kopf'); bone('lid_R', (.125, YS + .013, .455), (.125, YS + .013, .40), 'kopf')
bpy.ops.object.mode_set(mode='OBJECT')

# Blätter an die Knochen setzen
def place(o, loc, rot=(0, 0, 0)):
    o.location = loc; o.rotation_euler = Euler(rot)
earL.location = (-.15, 0, .43); earL.rotation_euler = Euler((0, math.radians(-38), 0)); earR.location = (.15, 0, .43); earR.rotation_euler = Euler((0, math.radians(38), 0))
tail.location = (0, .1, .13); tail.rotation_euler = (Matrix.Rotation(math.radians(-62), 4, 'X') @ Matrix.Rotation(math.radians(90), 4, 'Z')).to_euler(); tail.scale = (1, 1, 1.15)
for i, t in enumerate(tuft):
    t.location = (0, 0, .46); t.rotation_euler = Euler((math.radians(-14 + (i - 1) * 6), math.radians((i - 1) * 28), math.radians((i - 1) * 25)))
berry.location = (0, -.075, .52 - .67)   # Mesh liegt schon bei z .67
bpy.context.view_layer.update()

def fest(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in [earL, earR, tail, berry] + tuft: fest(o)
# Gesichtsteile auf die echte Oberfläche setzen (Strahl von vorn)
bpy.context.view_layer.update()
def surf(x, z):
    ok, loc, nrm, idx = body.ray_cast(Vector((x, -1.0, z)), Vector((0, 1, 0)))
    return (loc, nrm) if ok else (Vector((x, -.25, z)), Vector((0, -1, 0)))
def aufsetzen(o, x, z, tief):
    loc, nrm = surf(x, z); o.location = (loc.x, loc.y + tief, loc.z); fest(o)
for grp, sx in ((eyeL, -.125), (eyeR, .125)):
    dy = surf(sx, .38)[0].y - (-.275)      # Iris-Mitte liegt knapp unter der Oberfläche: nur eine flache Kuppe schaut heraus
    for o in grp: o.location.y += dy
dyN = surf(0, .325)[0].y - (-.318) - .004
nose.location.y += dyN; mouth.location.y += dyN - .014
for o in eyes + [nose, mouth]: fest(o)
for grp, sg in ((eyeL, -1), (eyeR, 1)):   # Augen nach außen drehen, damit sie der Kopfrundung folgen (rund statt schräg angeschnitten)
    iris = [o for o in grp if o.name.startswith('Iris')][0]; vs = [v.co for v in iris.data.vertices]
    pv = Vector((sum(v.x for v in vs) / len(vs), sum(v.y for v in vs) / len(vs), 0))
    M = Matrix.Translation(pv) @ Matrix.Rotation(math.radians(EYE_YAW) * sg, 4, 'Z') @ Matrix.Translation(-pv)
    for o in grp:
        if not o.name.startswith('Lid'): o.data.transform(M)
        else: o.data.transform(M)
for o in eyes:   # Lider: im Ruhezustand offen = flach nach hinten in den Kopf geschoben; Zu = Pose (Gegenschritt)
    if o.name.startswith('Lid'):
        xs_ = [v.co.x for v in o.data.vertices]; px = .125 if sum(xs_) / len(xs_) > 0 else -.125
        col_attr(o.data, body_col)   # Lid in derselben Felltextur wie der Kopf
        pv = Vector((px, YS + .013, .455))
        M = Matrix.Translation(pv) @ Matrix.Diagonal((LID_S, LID_S, LID_S, 1)) @ Matrix.Translation(-pv)   # gleichmäßig zum oberen Lidansatz geschrumpft = unsichtbar im Fell
        o.data.transform(M)
# ---------- Skinning ----------
def parts_bind(o, groups, auto=False):
    for n in groups:
        o.vertex_groups.new(name=n)
    return o
def bind_rigid(o, bonename):
    vg = o.vertex_groups.new(name=bonename); vg.add(list(range(len(o.data.vertices))), 1.0, 'REPLACE')
    m = o.modifiers.new('A', 'ARMATURE'); m.object = arm
def bind_leaf(o, b1, b2, along, a0, a1):
    v1 = o.vertex_groups.new(name=b1); v2 = o.vertex_groups.new(name=b2)
    for v in o.data.vertices:
        w = o.matrix_world @ v.co; t = max(0, min(1, (along(w) - a0) / (a1 - a0)))
        v1.add([v.index], 1 - t, 'REPLACE'); v2.add([v.index], t, 'REPLACE')
    m = o.modifiers.new('A', 'ARMATURE'); m.object = arm
bind_leaf(earL, 'ohr1_L', 'ohr2_L', lambda w: w.z, .44, .72); bind_leaf(earR, 'ohr1_R', 'ohr2_R', lambda w: w.z, .44, .72)
bind_leaf(tail, 'schwanz1', 'schwanz2', lambda w: w.y, .17, .5)
for t in tuft: bind_rigid(t, 'schopf')
for o in eyeL: bind_rigid(o, 'lid_L' if o.name.startswith('Lid') else 'auge_L')
for o in eyeR: bind_rigid(o, 'lid_R' if o.name.startswith('Lid') else 'auge_R')
for o in [nose, mouth]: bind_rigid(o, 'kopf')
bind_rigid(berry, 'schopf')
# Körper: Gewichte nach Lage
for n in ('wurzel', 'rumpf', 'kopf', 'arm_L', 'arm_R', 'fuss_L', 'fuss_R'): body.vertex_groups.new(name=n)
for v in me0.vertices:
    c = v.co; w = {}
    if c.z < .09: w['fuss_L' if c.x < 0 else 'fuss_R'] = 1.0
    elif abs(c.x) > .27 and .12 < c.z < .38: w['arm_L' if c.x < 0 else 'arm_R'] = 1.0
    else:
        t = max(0, min(1, (c.z - .22) / .22)); w['rumpf'] = 1 - t; w['kopf'] = t
    for k, x in w.items():
        if x > 0: body.vertex_groups[k].add([v.index], x, 'REPLACE')
m = body.modifiers.new('A', 'ARMATURE'); m.object = arm

# ---------- Animationen ----------
bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='POSE')
P = arm.pose.bones
for pb in P: pb.rotation_mode = 'XYZ'
def key(frame, **k):
    for n, v in k.items():
        pb = P[n]
        if 'rot' in v: pb.rotation_euler = Euler(tuple(math.radians(a) for a in v['rot']))
        if 'loc' in v: pb.location = v['loc']
        if 'scl' in v: pb.scale = v['scl']
        for prop in ('rotation_euler', 'location', 'scale'):
            if (prop == 'rotation_euler' and 'rot' in v) or (prop == 'location' and 'loc' in v) or (prop == 'scale' and 'scl' in v): pb.keyframe_insert(prop, frame=frame)
def reset():
    for pb in P: pb.rotation_euler = (0, 0, 0); pb.location = (0, 0, 0); pb.scale = (1, 1, 1)
def action(name, fps_len, frames):
    reset(); arm.animation_data_create(); act = bpy.data.actions.new(name); arm.animation_data.action = act
    for f, kw in frames: key(f, **kw)
    tr = arm.animation_data.nla_tracks.new(); tr.name = name; st = tr.strips.new(name, 1, act); arm.animation_data.action = None
    return act
S = lambda a, b, c: (a, b, c)

# Stehen: atmen, Ohren und Schwanz wippen
action('stehen', 48, [
    (1, dict(rumpf=dict(scl=S(1, 1, 1)), ohr1_L=dict(rot=(0, 0, 0)), ohr1_R=dict(rot=(0, 0, 0)), ohr2_L=dict(rot=(0, 0, 0)), ohr2_R=dict(rot=(0, 0, 0)), schwanz1=dict(rot=(0, 0, -6)), schwanz2=dict(rot=(0, 0, 8)), schwanz3=dict(rot=(0, 0, -8)), kopf=dict(rot=(0, 0, 0)))),
    (24, dict(rumpf=dict(scl=S(1.025, 1.025, .97)), ohr1_L=dict(rot=(0, 0, 4)), ohr1_R=dict(rot=(0, 0, -4)), ohr2_L=dict(rot=(0, 0, 10)), ohr2_R=dict(rot=(0, 0, -10)), schwanz1=dict(rot=(0, 0, 6)), schwanz2=dict(rot=(0, 0, -8)), schwanz3=dict(rot=(0, 0, 8)), kopf=dict(rot=(2, 0, 3)))),
    (28, dict(lid_L=dict(scl=S(1, 1, 1)), lid_R=dict(scl=S(1, 1, 1)))), (31, dict(lid_L=dict(scl=S(1 / LID_S, 1 / LID_S, 1 / LID_S)), lid_R=dict(scl=S(1 / LID_S, 1 / LID_S, 1 / LID_S)))), (34, dict(lid_L=dict(scl=S(1, 1, 1)), lid_R=dict(scl=S(1, 1, 1)))),
    (48, dict(rumpf=dict(scl=S(1, 1, 1)), ohr1_L=dict(rot=(0, 0, 0)), ohr1_R=dict(rot=(0, 0, 0)), ohr2_L=dict(rot=(0, 0, 0)), ohr2_R=dict(rot=(0, 0, 0)), schwanz1=dict(rot=(0, 0, -6)), schwanz2=dict(rot=(0, 0, 8)), schwanz3=dict(rot=(0, 0, -8)), kopf=dict(rot=(0, 0, 0))))])
# Hüpfen: Hocke, Absprung gestreckt, Landung gestaucht; Ohren schlagen nach hinten, Ärmchen schwingen
action('huepfen', 20, [
    (1, dict(wurzel=dict(loc=(0, 0, 0), scl=S(1, 1, 1)), ohr1_L=dict(rot=(0, 0, 0)), ohr1_R=dict(rot=(0, 0, 0)), ohr2_L=dict(rot=(0, 0, 0)), ohr2_R=dict(rot=(0, 0, 0)), arm_L=dict(rot=(0, 0, 0)), arm_R=dict(rot=(0, 0, 0)), schwanz1=dict(rot=(0, 0, 0)))),
    (5, dict(wurzel=dict(loc=(0, 0, -.03), scl=S(1.12, 1.12, .82)), ohr1_L=dict(rot=(0, 0, 14)), ohr1_R=dict(rot=(0, 0, -14)), arm_L=dict(rot=(0, 0, 25)), arm_R=dict(rot=(0, 0, -25)))),
    (10, dict(wurzel=dict(loc=(0, 0, .22), scl=S(.92, .92, 1.14)), ohr1_L=dict(rot=(25, 0, -10)), ohr1_R=dict(rot=(25, 0, 10)), ohr2_L=dict(rot=(20, 0, -12)), ohr2_R=dict(rot=(20, 0, 12)), arm_L=dict(rot=(0, 0, -40)), arm_R=dict(rot=(0, 0, 40)), schwanz1=dict(rot=(-18, 0, 0)))),
    (16, dict(wurzel=dict(loc=(0, 0, .02), scl=S(1.08, 1.08, .88)), ohr1_L=dict(rot=(-10, 0, 8)), ohr1_R=dict(rot=(-10, 0, -8)), arm_L=dict(rot=(0, 0, 10)), arm_R=dict(rot=(0, 0, -10)))),
    (20, dict(wurzel=dict(loc=(0, 0, 0), scl=S(1, 1, 1)), ohr1_L=dict(rot=(0, 0, 0)), ohr1_R=dict(rot=(0, 0, 0)), ohr2_L=dict(rot=(0, 0, 0)), ohr2_R=dict(rot=(0, 0, 0)), arm_L=dict(rot=(0, 0, 0)), arm_R=dict(rot=(0, 0, 0)), schwanz1=dict(rot=(0, 0, 0))))])
# Freude: zwei Luftsprünge, Ärmchen hoch, Ohren aufgestellt, Schwanz wedelt
action('freude', 40, [
    (1, dict(wurzel=dict(loc=(0, 0, 0), scl=S(1, 1, 1)), arm_L=dict(rot=(0, 0, 0)), arm_R=dict(rot=(0, 0, 0)), ohr1_L=dict(rot=(0, 0, 0)), ohr1_R=dict(rot=(0, 0, 0)), schwanz1=dict(rot=(0, 0, -25)), kopf=dict(rot=(0, 0, 0)))),
    (6, dict(wurzel=dict(loc=(0, 0, -.03), scl=S(1.12, 1.12, .82)), arm_L=dict(rot=(0, 0, 30)), arm_R=dict(rot=(0, 0, -30)))),
    (12, dict(wurzel=dict(loc=(0, 0, .26), scl=S(.92, .92, 1.15)), arm_L=dict(rot=(0, 0, -120)), arm_R=dict(rot=(0, 0, 120)), ohr1_L=dict(rot=(0, 0, -18)), ohr1_R=dict(rot=(0, 0, 18)), schwanz1=dict(rot=(0, 0, 25)), kopf=dict(rot=(-10, 0, 0)))),
    (18, dict(wurzel=dict(loc=(0, 0, 0), scl=S(1.1, 1.1, .85)), arm_L=dict(rot=(0, 0, 20)), arm_R=dict(rot=(0, 0, -20)))),
    (26, dict(wurzel=dict(loc=(0, 0, .3), scl=S(.92, .92, 1.15)), arm_L=dict(rot=(0, 0, -130)), arm_R=dict(rot=(0, 0, 130)), ohr1_L=dict(rot=(0, 0, -18)), ohr1_R=dict(rot=(0, 0, 18)), schwanz1=dict(rot=(0, 0, -25)), kopf=dict(rot=(-10, 0, 8)))),
    (34, dict(wurzel=dict(loc=(0, 0, 0), scl=S(1.08, 1.08, .88)), arm_L=dict(rot=(0, 0, 10)), arm_R=dict(rot=(0, 0, -10)))),
    (40, dict(wurzel=dict(loc=(0, 0, 0), scl=S(1, 1, 1)), arm_L=dict(rot=(0, 0, 0)), arm_R=dict(rot=(0, 0, 0)), ohr1_L=dict(rot=(0, 0, 0)), ohr1_R=dict(rot=(0, 0, 0)), schwanz1=dict(rot=(0, 0, -25)), kopf=dict(rot=(0, 0, 0))))])
bpy.ops.object.mode_set(mode='OBJECT')
sc.render.fps = 24
# Ausgabe
for o in bpy.data.objects: o.select_set(False)
for o in bpy.data.objects: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_animations=True, export_animation_mode='NLA_TRACKS', export_skins=True, export_vertex_color='ACTIVE', export_active_vertex_color_when_no_material=False, export_yup=True, export_apply=False)
tris = sum(len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH')
print('FELLI fertig', out, 'Polygone', tris)
