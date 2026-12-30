"""Zotik – eigenes Mesh, Skelett (Mixamo-Namen), Gewichte und Animationen, nach dem Master Sheet (orange Fuchs, cremeweiße Brust/Schnauze/Schweifspitze,
grüner Schal, braune Lederkleidung). Eigenbau, keine Fremdmodelle, kein KI-3D.
  python3 tools/zotik-rig/zotik_build.py <out.glb> [render-ordner]
Braucht: pip install bpy (Blender als Python-Modul)."""
import bpy, bmesh, math, sys, os
from mathutils import Vector, Matrix
OUT = sys.argv[1]; RND = sys.argv[2] if len(sys.argv) > 2 else None
bpy.ops.wm.read_factory_settings(use_empty=True)
def lin(h):  # sRGB-Hex -> linear RGBA
    c = [((h >> s) & 255) / 255 for s in (16, 8, 0)]; return tuple((v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in c) + (1,)
FUR, CREAM, WHITE, DARK, LEATH, LEATH2, GREEN, GREEN2, NOSE, EYEW, IRIS, GOLD, SOLE, PANT, RED, STEEL, GEM, FUR2 = [lin(h) for h in (0xf07a1c, 0xfbe6c8, 0xfff4e6, 0x3a2418, 0x6b4226, 0x8a5a30, 0x2f9a4a, 0x1f7236, 0x1a1210, 0xf4f0e6, 0x2fd060, 0xd8a838, 0x2a1c14, 0x262a3c, 0xb03a20, 0x3a3f4c, 0x4ab8ff, 0xff9a3a)]
col = bpy.context.collection
# ---------------- Skelett ----------------
J = {  # Gelenke (x seitlich, y vorn=-y, z oben)
 'Hips': ((0, 0, .50), (0, 0, .60)), 'Spine': ((0, 0, .60), (0, 0, .72)), 'Spine1': ((0, 0, .72), (0, 0, .84)), 'Spine2': ((0, 0, .84), (0, 0, .95)),
 'Neck': ((0, 0, .95), (0, -.01, 1.03)), 'Head': ((0, -.01, 1.03), (0, -.01, 1.40)),
}
for s, k in (('Left', 1), ('Right', -1)):
    J[s + 'Shoulder'] = ((k * .05, 0, .91), (k * .15, 0, .91)); J[s + 'Arm'] = ((k * .15, 0, .91), (k * .22, -.01, .73)); J[s + 'ForeArm'] = ((k * .22, -.01, .73), (k * .25, -.03, .56)); J[s + 'Hand'] = ((k * .25, -.03, .56), (k * .26, -.04, .47))
    J[s + 'UpLeg'] = ((k * .09, 0, .50), (k * .095, -.01, .28)); J[s + 'Leg'] = ((k * .095, -.01, .28), (k * .095, 0, .09)); J[s + 'Foot'] = ((k * .095, 0, .09), (k * .095, -.1, .035)); J[s + 'ToeBase'] = ((k * .095, -.1, .035), (k * .095, -.17, .03))
TAIL = [(0, .09, .53), (0, .26, .50), (0, .43, .55), (0, .56, .70), (0, .62, .90), (0, .58, 1.10)]
for i in range(5): J['Tail%d' % (i + 1)] = (TAIL[i], TAIL[i + 1])
for s_, k_ in (('Left', 1), ('Right', -1)): J[s_ + 'Ear'] = ((k_ * .15, .0, 1.46), (k_ * .22, .02, 1.70))
J['ScarfA'] = ((-.04, .09, .93), (-.04, .10, .80)); J['ScarfB'] = ((-.04, .10, .80), (-.04, .11, .66))
PAR = {'LeftEar': 'Head', 'RightEar': 'Head', 'ScarfA': 'Spine2', 'ScarfB': 'ScarfA', 'Spine': 'Hips', 'Spine1': 'Spine', 'Spine2': 'Spine1', 'Neck': 'Spine2', 'Head': 'Neck', 'Tail1': 'Hips', 'Tail2': 'Tail1', 'Tail3': 'Tail2', 'Tail4': 'Tail3', 'Tail5': 'Tail4'}
for s in ('Left', 'Right'): PAR.update({s + 'Shoulder': 'Spine2', s + 'Arm': s + 'Shoulder', s + 'ForeArm': s + 'Arm', s + 'Hand': s + 'ForeArm', s + 'UpLeg': 'Hips', s + 'Leg': s + 'UpLeg', s + 'Foot': s + 'Leg', s + 'ToeBase': s + 'Foot'})
ad = bpy.data.armatures.new('Armature'); arm = bpy.data.objects.new('Armature', ad); col.objects.link(arm)
bpy.context.view_layer.objects.active = arm; bpy.ops.object.mode_set(mode='EDIT')
for n, (h, t) in J.items():
    b = ad.edit_bones.new(n); b.head = h; b.tail = t
    d = (Vector(t) - Vector(h)).normalized(); b.align_roll(Vector((1, 0, 0)).cross(d) if abs(d.x) < .9 else Vector((0, 0, 1)))
for n, p in PAR.items(): ad.edit_bones[n].parent = ad.edit_bones[p]; ad.edit_bones[n].use_connect = (Vector(J[n][0]) - Vector(J[p][1])).length < 1e-4
bpy.ops.object.mode_set(mode='OBJECT')
# ---------------- Körper (Skin-Modifier um das Skelett) ----------------
def skin_body():
    V = []; E = []; R = []
    def v(p, rx, ry=None): V.append(p); R.append((rx, ry or rx)); return len(V) - 1
    hips = v((0, 0, .53), .150, .125); sp = v((0, -.005, .66), .118, .105); sp1 = v((0, -.01, .78), .142, .112); ch = v((0, -.012, .88), .135, .108); nk = v((0, -.01, .97), .062, .062)
    E += [(hips, sp), (sp, sp1), (sp1, ch), (ch, nk)]
    for k in (1, -1):
        sh = v((k * .125, 0, .905), .06); el = v((k * .22, -.01, .73), .054); wr = v((k * .25, -.03, .575), .048)
        E += [(ch, sh), (sh, el), (el, wr)]
        hp = v((k * .085, 0, .49), .095); kn = v((k * .095, -.01, .28), .062); an = v((k * .095, 0, .115), .052)
        E += [(hips, hp), (hp, kn), (kn, an)]
    tl = [v(TAIL[0], .06)]
    for p, r in zip(TAIL[1:], (.12, .17, .2, .16, .08)): tl.append(v(p, r))
    E += [(hips, tl[0])] + [(tl[i], tl[i + 1]) for i in range(len(tl) - 1)]
    me = bpy.data.meshes.new('body'); me.from_pydata(V, E, []); ob = bpy.data.objects.new('body', me); col.objects.link(ob)
    bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    ob.modifiers.new('Skin', 'SKIN'); ob.modifiers['Skin'].branch_smoothing = .8; ob.modifiers['Skin'].use_smooth_shade = True
    for i, (a, b) in enumerate(R): sv = me.skin_vertices[0].data[i]; sv.radius = (a, b); sv.use_root = (i == 0)
    sub = ob.modifiers.new('Sub', 'SUBSURF'); sub.levels = 2; sub.render_levels = 2
    bpy.ops.object.modifier_apply(modifier='Skin'); bpy.ops.object.modifier_apply(modifier='Sub'); bpy.ops.object.shade_smooth()
    return ob
body = skin_body()
# Farben des Körpers nach Lage: orange Fell, cremeweiße Brust/Bauch, weiße Schweifspitze, braune Pfoten
bm = bmesh.new(); bm.from_mesh(body.data); lay = bm.loops.layers.float_color.new('Col')
def body_col(p):
    x, y, z = p
    if y > .0 and z < .64 and z > .45 and abs(x) < .25 and y > .2: pass
    if z > .66 and z < 1.0 and y < -.045 and abs(x) < .1 and abs(x) < .1 + (z - .66) * 0.0: return CREAM          # Brust und Bauch
    if z > .5 and z < .66 and y < -.05 and abs(x) < .1: return CREAM
    if z > .94 and y < -.02 and abs(x) < .06: return CREAM                                                        # Halsansatz
    if y > .12 and z > .45:                                                                                         # Schweif
        d = (Vector(p) - Vector(TAIL[-1])).length
        if p[2] > .93 or (p[1] > .5 and p[2] > .88): return WHITE
        if p[2] < .62 and y > .2: return FUR
        return FUR
    if z < .50 and z > .20 and y < .15 and abs(x) > .02: return PANT
    if z < .36 and abs(x) > .0 and y < .05: return DARK                                                           # Beine unten (Stiefel verdecken)
    if z < .6 and abs(x) > .2: return DARK                                                                       # Unterarm
    return FUR
for f in bm.faces:
    for l in f.loops: l[lay] = body_col(l.vert.co)
bm.to_mesh(body.data); bm.free()
# ---------------- Gewichte: Körper automatisch ----------------
bpy.ops.object.select_all(action='DESELECT'); body.select_set(True); arm.select_set(True); bpy.context.view_layer.objects.active = arm
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
# ---------------- starre Teile (an einen Knochen gebunden) ----------------
parts = []
def part(name, bone, colr, build):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); build(bm)
    if bone in ('Head', 'LeftEar', 'RightEar'): bmesh.ops.scale(bm, vec=(HS, HS, HS), space=Matrix.Translation((0, -.01, 1.0)).inverted(), verts=bm.verts)   # großer Kopf wie im Master Sheet
    lay = bm.loops.layers.float_color.new('Col')
    for f in bm.faces:
        for l in f.loops: l[lay] = colr(l.vert.co) if callable(colr) else colr
    bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new(name, me); col.objects.link(ob)
    for p in me.polygons: p.use_smooth = True
    vg = ob.vertex_groups.new(name=bone); vg.add(list(range(len(me.vertices))), 1.0, 'REPLACE')
    m = ob.modifiers.new('Arm', 'ARMATURE'); m.object = arm; ob.parent = arm; parts.append(ob); return ob
def sph(bm, c, r, s=(1, 1, 1), seg=18, rings=12, rot=None):
    M = Matrix.Translation(c) @ (rot.to_4x4() if rot else Matrix.Identity(4)) @ Matrix.Diagonal((s[0] * r, s[1] * r, s[2] * r, 1))
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1, matrix=M)
def cone(bm, c, r1, r2, h, rot=None, seg=14):
    M = Matrix.Translation(c) @ (rot.to_4x4() if rot else Matrix.Identity(4))
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r1, radius2=r2, depth=h, matrix=M)
def rotv(a, b): return Vector(a).rotation_difference(Vector(b)).to_matrix()
HC = Vector((0, -.015, 1.19)); HS = 1.3
def head(bm):
    sph(bm, HC, .205, (1.0, .97, .98), 28, 18)                                       # Schädel, breite Wangen
    for k in (1, -1): sph(bm, HC + Vector((k * .13, -.075, -.08)), .07, (1, 1, .9), 14, 10)  # Wangen
head_col = lambda p: CREAM if (p.y < HC.y - .1 and p.z < HC.z - .0 and abs(p.x) < .13 and p.z < HC.z + .02) or (abs(p.x) > .12 and p.y < HC.y - .02 and p.z < HC.z - .03) else FUR
part('head', 'Head', head_col, head)
part('muzzle', 'Head', lambda p: CREAM, lambda bm: (sph(bm, HC + Vector((0, -.145, -.065)), .08, (.8, 1.3, .72), 20, 12), sph(bm, HC + Vector((0, -.085, -.095)), .075, (.9, 1.1, .6), 14, 8)))
part('nose', 'Head', NOSE, lambda bm: sph(bm, HC + Vector((0, -.255, -.045)), .032, (1.2, .9, .85), 12, 8))
for k in (1, -1): part('mouth%d' % k, 'Head', DARK, lambda bm, k=k: sph(bm, HC + Vector((k * .03, -.235, -.088)), .03, (1.4, .3, .22), 10, 6, rot=Matrix.Rotation(-k * .45, 3, 'Y')))
for k in (1, -1):
    ec = HC + Vector((k * .086, -.146, .035))
    part('eyew%d' % k, 'Head', EYEW, lambda bm, ec=ec, k=k: sph(bm, ec, .062, (.95, .55, 1.2), 16, 10, rot=Matrix.Rotation(k * .28, 3, 'Y')))
    part('iris%d' % k, 'Head', IRIS, lambda bm, ec=ec, k=k: sph(bm, ec + Vector((-k * .004, -.019, 0)), .05, (.9, .4, 1.15), 16, 10, rot=Matrix.Rotation(k * .28, 3, 'Y')))
    part('pupil%d' % k, 'Head', NOSE, lambda bm, ec=ec, k=k: sph(bm, ec + Vector((-k * .004, -.031, 0)), .029, (.75, .35, 1.2), 12, 8))
    part('glint%d' % k, 'Head', WHITE, lambda bm, ec=ec, k=k: sph(bm, ec + Vector((k * .014, -.042, .02)), .011, (1, .6, 1), 8, 6))
    part('brow%d' % k, 'Head', DARK, lambda bm, ec=ec, k=k: sph(bm, ec + Vector((-k * .01, -.006, .08)), .03, (1.6, .35, .3), 10, 6, rot=Matrix.Rotation(k * .4, 3, 'Y')))
    # Ohren: außen orange, innen cremeweiß, Spitze dunkel
    base = HC + Vector((k * .115, .02, .165)); tilt = Matrix.Rotation(-k * .28, 3, 'Y') @ Matrix.Rotation(-.1, 3, 'X')
    part('ear%d' % k, ('Left' if k > 0 else 'Right') + 'Ear', lambda p, b=base: DARK if p.z > b.z + .21 else FUR, lambda bm, base=base, tilt=tilt: cone(bm, base + tilt @ Vector((0, 0, .115)), .1, .006, .28, tilt, 18))
    part('earin%d' % k, ('Left' if k > 0 else 'Right') + 'Ear', CREAM, lambda bm, base=base, tilt=tilt: cone(bm, base + tilt @ Vector((0, -.03, .09)), .072, .004, .22, tilt, 16))
    # Wangenfell: zwei Zotteln nach außen unten
    for j, (dz, rr) in enumerate(((-.085, .05), (-.125, .042))):
        cp = HC + Vector((k * .2, -.035, dz)); part('cheek%d_%d' % (k, j), 'Head', CREAM, lambda bm, cp=cp, k=k, rr=rr: cone(bm, cp, rr, .004, .13, rotv((0, 0, 1), (k * .8, .15, -.45)), 10))
part('tuft', 'Head', FUR, lambda bm: [cone(bm, HC + Vector((0, -.02 + i * .0, .205)), .05, .004, .12, rotv((0, 0, 1), (0, .35, .9)), 10) for i in range(1)])

def shell(name, keep, off, colr):
    """Kleidung als Schale des Körpernetzes: gleiche Form, gleiche Gewichte, weiche Übergänge"""
    ob = body.copy(); ob.data = body.data.copy(); ob.name = name; col.objects.link(ob)
    bm = bmesh.new(); bm.from_mesh(ob.data); bm.faces.ensure_lookup_table()
    pre = [f for f in bm.faces if keep(f.calc_center_median())]; near = set(e for f in pre for e in f.edges); ring = set(e for v in set(v for e in near for v in e.verts) for e in v.link_edges)
    bmesh.ops.subdivide_edges(bm, edges=list(ring), cuts=1, use_grid_fill=True); bm.faces.ensure_lookup_table()
    bad = [f for f in bm.faces if not keep(f.calc_center_median())]; bmesh.ops.delete(bm, geom=bad, context='FACES')
    bm.verts.ensure_lookup_table(); bm.normal_update()
    for v in bm.verts: v.co += v.normal * off(v.co) if callable(off) else v.normal * off
    lay = bm.loops.layers.float_color['Col']
    for f in bm.faces:
        for l in f.loops: l[lay] = colr(l.vert.co) if callable(colr) else colr
    bm.to_mesh(ob.data); bm.free(); parts.append(ob); return ob
shell('vest', lambda c: .64 < c.z < .94 and (c.x / (.175 - max(0, c.z - .86) * 1.2)) ** 2 + (c.y / .16) ** 2 <= 1.0 and not (c.y < -.04 and abs(c.x) < .035), .03, lambda p: LEATH2 if p.z > .91 else LEATH)
shell('straps', lambda c: c.y < -.0 and abs(c.x) < .16 and .62 < c.z < .93 and (abs(c.z - (.775 - c.x * 1.04)) < .028 or abs(c.z - (.775 + c.x * 1.04)) < .028), .05, LEATH2)
shell('pants', lambda c: .29 < c.z < .60 and c.y < .09, lambda p: .058 if p.z > .36 else .04, PANT)
shell('pantscuff', lambda c: .29 < c.z < .33, .062, LEATH2)
shell('bootshaft', lambda c: c.z < .2, .034, LEATH)
# Arme/Beine: Handschuhe, Stiefel
for s, k in (('Left', 1), ('Right', -1)):
    h = Vector(J[s + 'Hand'][0])
    part(s + 'glove', s + 'Hand', LEATH, lambda bm, h=h: (sph(bm, h + Vector((0, -.01, -.035)), .05, (1.05, .85, .9), 14, 10), [cone(bm, h + Vector(((j - 1.5) * .02, -.028 - abs(j - 1.5) * .003, -.085 - (.008 if j in (1, 2) else 0))), .0125, .008, .05, rotv((0, 0, 1), (0, .35, -1)), 8) for j in range(4)], cone(bm, h + Vector((0, .0, .045)), .054, .047, .06, None, 14)))
    part(s + 'cuff', s + 'ForeArm', LEATH2, lambda bm, h=h: cone(bm, h + Vector((0, .0, .06)), .053, .053, .03, None, 14))
    part(s + 'thumb', s + 'Hand', LEATH, lambda bm, h=h, k=k: sph(bm, h + Vector((-k * .045, -.04, -.03)), .022, (1, 1.4, 1), 8, 6))
    a = Vector(J[s + 'Foot'][0])
    for hz in (.045, .1): part(s + 'bootbuckle%d' % int(hz * 100), s + 'Leg', GOLD, lambda bm, a=a, hz=hz: cone(bm, a + Vector((0, 0, hz)), .066, .066, .016, None, 16))
    part(s + 'bootcuff', s + 'Leg', LEATH2, lambda bm, a=a: cone(bm, a + Vector((0, 0, .155)), .082, .082, .035, None, 16))
    part(s + 'foot', s + 'Foot', LEATH, lambda bm, a=a: (sph(bm, a + Vector((0, -.065, -.04)), .07, (1, 1.75, .78), 16, 10), ))
    part(s + 'sole', s + 'Foot', SOLE, lambda bm, a=a: sph(bm, a + Vector((0, -.065, -.075)), .066, (1.05, 1.8, .28), 14, 8))
    part(s + 'pad', s + 'Arm', LEATH2, lambda bm, s=s, k=k: sph(bm, Vector((k * .17, 0, .935)), .066, (1.2, 1.1, .75), 14, 10))      # Schulterplatte
# Gürtel, Schnalle, Beutel, Weste
part('belt', 'Hips', LEATH2, lambda bm: [cone(bm, (0, -.003, .60), .165, .165, .075, None, 28)])
part('buckle', 'Hips', GOLD, lambda bm: sph(bm, (0, -.158, .60), .042, (1.2, .3, 1.1), 10, 6))
for k in (1, -1): part('pouch%d' % k, 'Hips', LEATH, lambda bm, k=k: sph(bm, (k * .16, -.06, .555), .055, (.7, 1.0, 1.1), 10, 8))
part('pouchback', 'Hips', LEATH, lambda bm: sph(bm, (0, .15, .56), .07, (1.4, .7, 1), 10, 8))
def vest(bm):
    # offene Weste: Zylinder-Mantel um den Oberkörper, Vorderseite offen (Brust bleibt cremeweiß)
    bmesh.ops.create_cone(bm, cap_ends=False, segments=24, radius1=.172, radius2=.16, depth=.30, matrix=Matrix.Translation((0, -.004, .775)) @ Matrix.Diagonal((1, .9, 1, 1)))
    for f in list(bm.faces):
        c = f.calc_center_median()
        if c.y < -.06 and abs(c.x) < .05: bm.faces.remove(f)
# Schal: Wulst am Hals, Knoten, zwei Tücher
part('scarf', 'Neck', GREEN, lambda bm: [bmesh.ops.create_cone(bm, cap_ends=False, segments=24, radius1=.105, radius2=.095, depth=.085, matrix=Matrix.Translation((0, -.012, .975)) @ Matrix.Diagonal((1, .95, 1, 1)))])
part('scarfroll', 'Neck', GREEN2, lambda bm: sph(bm, (0, -.012, .94), .1, (1.0, .95, .35), 24, 10))
part('knot', 'Neck', GREEN, lambda bm: sph(bm, (.06, -.095, .945), .042, (1, .9, .9), 12, 8))
part('scarftail', 'Spine2', GREEN, lambda bm: (bm.faces.new([bm.verts.new(p) for p in ((.045, -.09, .93), (.1, -.1, .93), (.11, -.12, .74), (.045, -.11, .74))]) and None))
part('scarfback', 'Spine2', GREEN2, lambda bm: sph(bm, (-.03, .1, .86), .06, (1.1, .22, 2.4), 10, 8))
part('tailtip_fluff', 'Tail5', WHITE, lambda bm: cone(bm, Vector(TAIL[-1]) + Vector((0, -.01, .07)), .07, .004, .22, rotv((0, 0, 1), (0, -.15, 1)), 14))

# ---- Verfeinerung nach Master Sheet: Hose, Riemen, Armschienen, größerer Schal, Fellzotteln ----
for s, k in (('Left', 1), ('Right', -1)):
    part(s + 'kneegem', s + 'Leg', GEM, lambda bm, k=k: sph(bm, (k * .095, -.095, .27), .022, (1, .5, 1), 8, 6))
    part(s + 'bracer', s + 'ForeArm', STEEL, lambda bm, k=k: cone(bm, (k * .242, -.025, .64), .062, .056, .115, None, 14))
    part(s + 'bracergem', s + 'ForeArm', GEM, lambda bm, k=k: sph(bm, (k * .242, -.09, .64), .02, (1, .5, 1), 8, 6))
part('sash', 'Hips', RED, lambda bm: (bm.faces.new([bm.verts.new(p) for p in ((-.1, -.15, .60), (.0, -.158, .60), (-.015, -.17, .38), (-.115, -.162, .40))]) and None))
part('sashtail', 'Hips', RED, lambda bm: sph(bm, (-.07, -.155, .40), .05, (.9, .12, 1.7), 10, 6))
def strap(bm, a, b, w=.03):
    a = Vector(a); b = Vector(b); d = (b - a); n = d.cross(Vector((0, 1, 0))).normalized() * w
    vs = [bm.verts.new(p) for p in (a - n, a + n, b + n, b - n)]; bm.faces.new(vs)
part('strapgem', 'Spine1', GEM, lambda bm: sph(bm, (0, -.158, .77), .028, (1, .5, 1), 10, 6))
# Schal größer, mit wehenden Tüchern
part('scarfroll2', 'Neck', GREEN, lambda bm: [sph(bm, (0, -.015 - j * .006, .965 - j * .035), .125 + j * .012, (1.0, .95, .42), 26, 10) for j in range(3)])
def cloth(bm, pts, w0, w1, wave=.02):
    prev = None; n = len(pts)
    for i, p in enumerate(pts):
        w = w0 + (w1 - w0) * i / (n - 1); off = math.sin(i * 1.3) * wave
        a = bm.verts.new((p[0] - w, p[1] + off, p[2])); b = bm.verts.new((p[0] + w, p[1] - off, p[2]))
        if prev: bm.faces.new((prev[0], prev[1], b, a))
        prev = (a, b)
part('scarfback2', 'ScarfA', GREEN, lambda bm: cloth(bm, [(-.04 + math.sin(i * .6) * .03, .09 + i * .018, .93 - i * .075) for i in range(10)], .06, .11, .03))
part('scarfback3', 'ScarfB', GREEN2, lambda bm: cloth(bm, [(.06, .1, .93 - i * .06) for i in range(7)], .04, .06, .03))
part('scarffront', 'Spine2', GREEN, lambda bm: cloth(bm, [(.08 - i * .004, -.135 - i * .006, .93 - i * .055) for i in range(8)], .04, .07, .02))
# Fellzotteln: Kopf, Brust, Schweif
def tufts(bm, items, rr, hh, colr=None):
    for (c, dv) in items: cone(bm, Vector(c), rr, .004, hh, rotv((0, 0, 1), dv), 8)
part('tufts_head', 'Head', FUR2, lambda bm: tufts(bm, [((x * .05, -.06, HC.z + .2), (x * .5, .3, 1)) for x in (-2, -1, 1, 2)] + [((x * .185, .0, HC.z + .09), (x * 1, .3, .35)) for x in (-1, 1)], .03, .07))
part('tufts_cheek', 'Head', CREAM, lambda bm: tufts(bm, [((x * .19, -.05, HC.z - dz), (x * 1, .1, -.6 - dz * 3)) for x in (-1, 1) for dz in (.03, .075, .115)], .04, .12))
part('ruff', 'Spine2', CREAM, lambda bm: tufts(bm, [((x * .085, -.1, .93 - dz), (x * .5, -.4, -1)) for x in (-1, -.5, 0, .5, 1) for dz in (0, .035)], .032, .09))
import random
random.seed(7)
for i in range(1, 6):
    pa, pb = Vector(TAIL[i - 1]), Vector(TAIL[i]); r = (.09, .13, .17, .19, .14, .08)[i]
    def tf(bm, pa=pa, pb=pb, r=r, i=i):
        for _ in range(16):
            t = random.random(); c = pa.lerp(pb, t); a = random.random() * 6.28; d = Vector((math.cos(a), math.sin(a) * .2, math.sin(a)))
            if abs(d.x) < .15: continue
            cone(bm, c + Vector((d.x * r * .9, 0, d.z * r * .9)), r * .13, .003, r * .55, rotv((0, 0, 1), (d.x, .5 if i < 4 else .1, d.z * .6 + (.7 if i >= 3 else .1))), 6)
    part('tailfur%d' % i, 'Tail%d' % i, WHITE if i == 5 else FUR2, tf)
# ---------------- zusammenführen ----------------
bpy.ops.object.select_all(action='DESELECT')
allm = [body] + parts
for o in allm: o.select_set(True)
bpy.context.view_layer.objects.active = body
# Körper hat bereits Armatur-Modifier + Gruppen; Teile ebenso
bpy.ops.object.join(); mesh = bpy.context.view_layer.objects.active; mesh.name = 'Zotik'
mesh.data.color_attributes.active_color = mesh.data.color_attributes['Col']; mesh.data.color_attributes.render_color_index = 0
print('Farbschichten', [(a.name, a.domain, a.data_type) for a in mesh.data.color_attributes], mesh.data.color_attributes.active_color_name)
mat = bpy.data.materials.new('ZotikFell'); mat.use_nodes = True; nt = mat.node_tree; bsdf = nt.nodes['Principled BSDF']
vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'; nt.links.new(vc.outputs['Color'], bsdf.inputs['Base Color']); bsdf.inputs['Roughness'].default_value = .78
mesh.data.materials.clear(); mesh.data.materials.append(mat)
for p in mesh.data.polygons: p.use_smooth = True

# ---------------- Texturen backen: Fell-, Leder- und Stoffstruktur + Normalmap ----------------
cav = mesh.data.color_attributes['Col']
bm = bmesh.new(); bm.from_mesh(mesh.data); lay = bm.loops.layers.float_color['Col']
FURSET = [FUR, CREAM, WHITE, FUR2]
def same(a, b): return all(abs(a[i] - b[i]) < .004 for i in range(3))
for f in bm.faces:
    for l in f.loops:
        c = l[lay]; k = 1.0 if any(same(c, q) for q in FURSET) else (0.0 if any(same(c, q) for q in (IRIS, EYEW, NOSE, GEM, GOLD, STEEL, WHITE)) and not any(same(c, q) for q in FURSET) else .5)
        l[lay] = (c[0], c[1], c[2], k)
bm.to_mesh(mesh.data); bm.free()
bpy.ops.object.select_all(action='DESELECT'); mesh.select_set(True); bpy.context.view_layer.objects.active = mesh
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(70), island_margin=.006); bpy.ops.object.mode_set(mode='OBJECT')
TS = int(os.environ.get('ZTEX', 1024))
imgC = bpy.data.images.new('zotikC', TS, TS); imgN = bpy.data.images.new('zotikN', TS, TS)
nt.nodes.clear(); N = nt.nodes; Lk = nt.links.new
out = N.new('ShaderNodeOutputMaterial'); pb = N.new('ShaderNodeBsdfPrincipled'); Lk(pb.outputs['BSDF'], out.inputs['Surface']); pb.inputs['Roughness'].default_value = .8
vcn = N.new('ShaderNodeVertexColor'); vcn.layer_name = 'Col'
tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, .35); Lk(tc.outputs['Object'], mp.inputs['Vector'])
n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 260; n1.inputs['Detail'].default_value = 7; n1.inputs['Roughness'].default_value = .62; Lk(mp.outputs['Vector'], n1.inputs['Vector'])
n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 14; n2.inputs['Detail'].default_value = 3; Lk(tc.outputs['Object'], n2.inputs['Vector'])     # große Farbwolken
ramp = N.new('ShaderNodeMath'); ramp.operation = 'MULTIPLY_ADD'; ramp.inputs[1].default_value = .9; ramp.inputs[2].default_value = .62; Lk(n1.outputs['Fac'], ramp.inputs[0])   # 0,62 .. 1,52 hell/dunkel
cl = N.new('ShaderNodeMath'); cl.operation = 'MULTIPLY_ADD'; cl.inputs[1].default_value = .35; cl.inputs[2].default_value = .82; Lk(n2.outputs['Fac'], cl.inputs[0])
sep = N.new('ShaderNodeSeparateColor'); Lk(vcn.outputs['Color'], sep.inputs['Color'])
mixA = N.new('ShaderNodeMix'); mixA.data_type = 'FLOAT'; mixA.inputs[2].default_value = 1.0; Lk(ramp.outputs['Value'], mixA.inputs[3]); Lk(vcn.outputs['Alpha'], mixA.inputs[0])   # Stärke je Material (Fell stark, Leder schwach, Metall keine)
m1 = N.new('ShaderNodeMath'); m1.operation = 'MULTIPLY'; Lk(mixA.outputs[0], m1.inputs[0]); Lk(cl.outputs['Value'], m1.inputs[1])
mc = N.new('ShaderNodeMix'); mc.data_type = 'RGBA'; mc.blend_type = 'MULTIPLY'; mc.inputs[0].default_value = 1.0; Lk(vcn.outputs['Color'], mc.inputs[6]); Lk(m1.outputs['Value'], mc.inputs[7])
Lk(mc.outputs[2], pb.inputs['Base Color'])
bmp = N.new('ShaderNodeBump'); bmp.inputs['Strength'].default_value = .9; bmp.inputs['Distance'].default_value = .012; Lk(mixA.outputs[0], bmp.inputs['Height']); Lk(bmp.outputs['Normal'], pb.inputs['Normal'])
tx = N.new('ShaderNodeTexImage'); tx.image = imgC; N.active = tx
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 6; sc.cycles.use_denoising = False
mesh.data.materials.clear(); mesh.data.materials.append(mat)
tx.select = True; N.active = tx
bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'}, margin=6, use_clear=True)
tx.image = imgN; N.active = tx
bpy.ops.object.bake(type='NORMAL', margin=6, use_clear=True)
for im, nm in ((imgC, 'zotik_color.jpg'), (imgN, 'zotik_normal.jpg')):
    im.filepath_raw = os.path.join(os.path.dirname(OUT), nm); im.file_format = 'JPEG'; im.save()
# Endmaterial: Farbbild + Normalmap, keine Vertex-Farben
nt.nodes.clear(); N = nt.nodes; Lk = nt.links.new
out = N.new('ShaderNodeOutputMaterial'); pb = N.new('ShaderNodeBsdfPrincipled'); Lk(pb.outputs['BSDF'], out.inputs['Surface']); pb.inputs['Roughness'].default_value = .78
t1 = N.new('ShaderNodeTexImage'); t1.image = imgC; Lk(t1.outputs['Color'], pb.inputs['Base Color'])
t2 = N.new('ShaderNodeTexImage'); t2.image = imgN; imgN.colorspace_settings.name = 'Non-Color'
nm = N.new('ShaderNodeNormalMap'); Lk(t2.outputs['Color'], nm.inputs['Color']); Lk(nm.outputs['Normal'], pb.inputs['Normal'])
mesh.data.color_attributes.remove(mesh.data.color_attributes['Col'])
print('Dreiecke', sum(len(p.vertices) - 2 for p in mesh.data.polygons), 'Knochen', len(arm.data.bones))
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
            R(side + 'Arm', a * sw * .9 * (-1 if side == 'Left' else -1) * -1 * -1); R(side + 'ForeArm', -.25 - max(0, -a) * sw * .6)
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
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); cam.data.type = 'ORTHO'; cam.data.ortho_scale = 1.9; col.objects.link(cam); sc.camera = cam
    bpy.context.view_layer.update()
    def shot(name, az, frame=1, act='Idle'):
        arm.animation_data.action = bpy.data.actions[act]; sc.frame_set(frame)
        cam.location = (math.sin(az) * 6, math.cos(az) * -6, .72); cam.rotation_euler = (math.radians(90), 0, az)
        sc.render.filepath = os.path.join(RND, name + '.png'); bpy.ops.render.render(write_still=True)
    shot('front', 0); shot('side', math.radians(90)); shot('dreiviertel', math.radians(35)); shot('back', math.pi)
    shot('lauf1', math.radians(90), 1, 'Run'); shot('lauf2', math.radians(90), 9, 'Run'); shot('angriff', math.radians(35), 9, 'Attack'); shot('sprung', math.radians(35), 13, 'Jump')
