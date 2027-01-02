"""Aetherion – Steinschildkröte (Kapselgeist „stein“) in Blender gebaut.
   Metabälle + Voxel-Remesh + Displace für Leib und Beine, verformte Felsbrocken als Panzer,
   Kristalle, Moos und Ranken. Ausgabe im Spielformat (assets/mon/steinN.bin) mit Knochen wie bei geist().
   Aufruf:  python tools/aetherion/blender/schildkroete.py   (pip install bpy numpy)"""
import bpy, bmesh, numpy as np, sys, os, math, random
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from pack import pack, srgb2lin
R = random.Random(7)

def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def tex(kind, size, name):
    t = bpy.data.textures.new(name, kind)
    if kind == 'CLOUDS': t.noise_scale = size
    if kind == 'VORONOI': t.noise_scale = size; t.distance_metric = 'DISTANCE'
    return t

def disp(o, t, s, mid=.5):
    m = o.modifiers.new('d', 'DISPLACE'); m.texture = t; m.strength = s; m.mid_level = mid; m.texture_coords = 'GLOBAL'

def meta(elems, res=.03, name='m'):
    mb = bpy.data.metaballs.new(name); mb.resolution = res; mb.render_resolution = res; mb.threshold = .6
    o = bpy.data.objects.new(name, mb); bpy.context.collection.objects.link(o)
    for kind, co, r, sc in elems:
        e = mb.elements.new(); e.type = kind; e.co = co; e.radius = r
        if kind in ('ELLIPSOID', 'CAPSULE'): e.size_x, e.size_y, e.size_z = sc
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.convert(target='MESH'); o = bpy.context.active_object; o.select_set(False); return o

def remesh(o, v):
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = v; m.use_smooth_shade = True

def ico(c, r, sub=3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1, location=c); o = bpy.context.active_object; o.scale = r; return o

def crystal(base, d, l, r, n=6):
    bm = bmesh.new(); d = np.array(d, float); d /= np.linalg.norm(d); a = np.cross(d, [.3, .2, 1]); a /= np.linalg.norm(a); q = np.cross(d, a); b = np.array(base)
    ring = lambda h, k: [bm.verts.new(b + d * l * h + (a * math.cos(j / n * 2 * math.pi) + q * math.sin(j / n * 2 * math.pi)) * r * k) for j in range(n)]
    r0, r1 = ring(-.1, .75), ring(.7, 1); tip = bm.verts.new(b + d * l)
    for j in range(n):
        k = (j + 1) % n; bm.faces.new([r0[j], r0[k], r1[k], r1[j]]); bm.faces.new([r1[j], r1[k], tip])
    bm.faces.new(r0[::-1]); me = bpy.data.meshes.new('k'); bm.to_mesh(me); o = bpy.data.objects.new('k', me); bpy.context.collection.objects.link(o); return o

def tube(pts, r0, r1):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 2; sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        bp = sp.bezier_points[i]; bp.co = p; bp.handle_left_type = bp.handle_right_type = 'AUTO'; bp.radius = r0 + (r1 - r0) * i / (len(pts) - 1)
    o = bpy.data.objects.new('c', cu); bpy.context.collection.objects.link(o); return o

def mesh_of(o):
    dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(e, depsgraph=dg); me.transform(o.matrix_world); me.calc_loop_triangles()
    P = np.array([v.co[:] for v in me.vertices]); F = np.array([t.vertices[:] for t in me.loop_triangles]); N = np.array([v.normal[:] for v in me.vertices]); return P, F, N

def build(st):
    clear(); k = [.0, .5, 1.0][st - 1]; S = [.8, 1.2, 1.6][st - 1] / 1.2   # Maßstab relativ zur mittleren Gestalt
    parts = []   # (P, F, N, farbe-fn, bone-fn, (layer, metal, rough), flat)
    cl = tex('CLOUDS', .09, 'cl'); vo = tex('VORONOI', .11, 'vo'); cl2 = tex('CLOUDS', .035, 'cl2')
    # Leib, Hals, Kopf und stämmige Beine aus Metabällen
    H = .5
    el = [('ELLIPSOID', (0, 0, H), 1, (.5, .62, .24)), ('ELLIPSOID', (0, .66, H + .04), 1, (.15, .22, .14)), ('BALL', (0, .92, H + .1), .25, None), ('ELLIPSOID', (0, 1.1, H + .05), 1, (.13, .12, .1)), ('BALL', (0, -.66, H - .04), .1, None)]
    for sx in (1, -1):
        for sy in (1, -1): el += [('BALL', (sx * .42, sy * .44, H * .6), .2, None), ('BALL', (sx * .45, sy * .47, .17), .2, None)]
    for e in range(len(el)):
        kind, (x, y, z), r, sc = el[e]; el[e] = (kind, (x, y, z), r, sc)
    o = meta(el, .025, 'leib'); remesh(o, .018); disp(o, cl2, .012); o.modifiers.new('s', 'SMOOTH').iterations = 3
    # Achsen: Blender z oben, y vorn → Spiel: y oben, z vorn
    parts.append(('leib', o))
    # Panzer: Felsbrocken auf einer Kuppel
    rocks = []; n = 30 + st * 4
    for i in range(n):
        t = i / n; ph = math.acos(1 - 1.7 * (i + .5) / n); th = i * 2.39996
        x, y, z = math.sin(ph) * math.cos(th) * .56, math.sin(ph) * math.sin(th) * .72, math.cos(ph) * .5
        rr = .16 + .07 * R.random() - .04 * (1 - math.cos(ph))
        r = ico((x, y - .04, H + .12 + z), (rr * (1 + .3 * R.random()), rr * (1 + .3 * R.random()), rr * .75), 3); r.rotation_euler = (R.random() * 3, R.random() * 3, R.random() * 3)
        disp(r, vo, .42); disp(r, cl, .14); r.modifiers.new('s', 'SMOOTH').iterations = 2; rocks.append(r)
    parts += [('fels', r) for r in rocks]
    # Kristalle oben auf dem Panzer
    cr = [((0, -.05, H + .62), (0, .1, 1), .42, .09), ((.16, .12, H + .56), (.4, .3, 1), .3, .07), ((-.18, -.2, H + .55), (-.45, -.2, 1), .32, .07), ((.05, .28, H + .52), (.1, .6, 1), .22, .055)]
    if st >= 2: cr += [((-.3, .2, H + .4), (-.8, .4, .7), .24, .06), ((.32, -.25, H + .42), (.8, -.3, .7), .26, .06)]
    if st >= 3: cr += [((0, -.45, H + .45), (0, -.5, 1), .3, .07), ((.2, .4, H + .4), (.5, .6, .8), .2, .05), ((-.15, .4, H + .45), (-.4, .6, .9), .22, .05)]
    parts += [('kristall', crystal(*c)) for c in cr]
    # Moosbüschel und Ranken
    for i in range(14 + st * 4):
        a = R.random() * 2 * math.pi; ph = R.random() * 1.2; x, y, z = math.sin(ph) * math.cos(a) * .6, math.sin(ph) * math.sin(a) * .76, math.cos(ph) * .56
        m = ico((x, y - .04, H + .12 + z), (.09, .09, .04), 2); m.rotation_euler = (math.atan2(y, z) * -1, math.atan2(x, z), 0); disp(m, cl, .5); parts.append(('moos', m))
    for i in range(5 + st):
        a = R.random() * 2 * math.pi; pts = []
        for j in range(6):
            ph = .3 + j * .2; pts.append((math.sin(ph) * math.cos(a + j * .1) * .62, math.sin(ph) * math.sin(a + j * .1) * .78 - .04, H + .12 + math.cos(ph) * .56 - j * .02))
        parts.append(('ranke', tube(pts, .016, .008)))
    # Zehen, Augen
    for sx in (1, -1):
        for sy in (1, -1):
            for t in (-1, 0, 1): parts.append(('zeh', ico((sx * .44 + t * .07, sy * .46 + .15, .05), (.045, .06, .04), 2)))
        parts.append(('auge', ico((sx * .12, 1.13, H + .17), (.05, .045, .05), 3)))
        parts.append(('braue', ico((sx * .11, 1.1, H + .24), (.09, .05, .04), 2)))
    # Alles auswerten und ins Spielformat bringen
    out = []
    for kind, o in parts:
        P, F, N = mesh_of(o); P = P[:, [0, 2, 1]] * [1, 1, 1] * S; P[:, 2] *= 1; N = N[:, [0, 2, 1]]; F = F[:, [0, 2, 1]]   # z↔y tauschen, Dreiecke umdrehen
        out.append((kind, P, F, N))
    return out, S, H

COL = dict(leib='#746a60', fels='#6e665c', kristall='#22b848', moos='#5f9a34', ranke='#4f8a2c', zeh='#e8dcc0', auge='#8aff6a', braue='#6a625a')
MAT = dict(leib=(3, 0, .8), fels=(8, 0, .92), kristall=(8, -.45, .08), moos=(5, 0, .95), ranke=(3, 0, .8), zeh=(8, 0, .35), auge=(8, -.9, .1), braue=(3, 0, .8))
def hashn(p): s = np.sin(p[:, 0] * 127.1 + p[:, 1] * 311.7 + p[:, 2] * 74.7) * 43758.5453; return s - np.floor(s)
def vnoise(p):
    i = np.floor(p); f = p - i; f = f * f * (3 - 2 * f); r = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1): w = (f[:, 0] if dx else 1 - f[:, 0]) * (f[:, 1] if dy else 1 - f[:, 1]) * (f[:, 2] if dz else 1 - f[:, 2]); r = r + w * hashn(i + [dx, dy, dz])
    return r

BONES = lambda S, H: [('root', -1, (0, 0, 0)), ('body', 0, (0, H * S, 0)), ('neck', 1, (0, (H + .02) * S, .62 * S)), ('head', 2, (0, (H + .06) * S, .9 * S)), ('tail1', 1, (0, H * S, -.62 * S)), ('tail2', 4, (0, (H - .04) * S, -.72 * S)),
    ('fl1', 1, (.4 * S, H * .9 * S, .42 * S)), ('fl2', 6, (.42 * S, H * .45 * S, .44 * S)), ('fr1', 1, (-.4 * S, H * .9 * S, .42 * S)), ('fr2', 8, (-.42 * S, H * .45 * S, .44 * S)),
    ('bl1', 1, (.4 * S, H * .9 * S, -.42 * S)), ('bl2', 10, (.42 * S, H * .45 * S, -.44 * S)), ('br1', 1, (-.4 * S, H * .9 * S, -.42 * S)), ('br2', 12, (-.42 * S, H * .45 * S, -.44 * S))]

def weights(P, kind, S, H):
    W = np.zeros((len(P), 14)); x, y, z = P[:, 0] / S, P[:, 1] / S, P[:, 2] / S
    if kind in ('fels', 'kristall', 'moos', 'ranke'): W[:, 1] = 1; return W
    if kind in ('auge', 'braue'): W[:, 3] = 1; return W
    leg = (np.abs(x) > .25) & (np.abs(z) > .25) & (y < H * .8)
    head = z > .78; neck = (z > .55) & ~head; tail = z < -.6
    W[:, 1] = 1
    hn = np.clip((z - .55) / .3, 0, 1); W[neck | head, 1] = 1 - hn[neck | head]; W[neck | head, 2] = hn[neck | head] * (1 - np.clip((z[neck | head] - .78) / .12, 0, 1)); W[neck | head, 3] = np.clip((z[neck | head] - .78) / .12, 0, 1) * hn[neck | head]
    W[tail, 1] = .3; W[tail, 4] = .7
    for i, (sx, sz) in enumerate(((1, 1), (-1, 1), (1, -1), (-1, -1))):
        m = leg & (np.sign(x) == sx) & (np.sign(z) == sz); t = np.clip((H * .8 - y[m]) / (H * .55), 0, 1)
        W[m] = 0; W[m, 1] = np.clip(1 - t * 4, 0, 1); W[m, 6 + i * 2] = np.clip(t * 4, 0, 1) * (1 - np.clip((t - .5) * 3, 0, 1)); W[m, 7 + i * 2] = np.clip((t - .5) * 3, 0, 1)
    return W

def main(st):
    out, S, H = build(st); VP, VN, VC, VM, VW, FF = [], [], [], [], [], []; base = 0
    for kind, P, F, N in out:
        if kind in ('kristall',):   # flach schattiert: Ecken je Fläche
            P = P[F.reshape(-1)]; F = np.arange(len(P)).reshape(-1, 3); fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); fn /= np.linalg.norm(fn, axis=1, keepdims=True) + 1e-9; N = np.repeat(fn, 3, 0)
        c = np.repeat(srgb2lin(COL[kind])[None], len(P), 0); nz = vnoise(P * 9)[:, None]
        if kind == 'fels':
            c = c * (.7 + .5 * nz); top = ((N[:, 1] > .35) & (vnoise(P * 5 + 3) > .52))[:, None]; c = np.where(top, srgb2lin('#5a8a30') * (.75 + .4 * nz), c)
        if kind == 'leib': c = c * (.8 + .35 * nz); c = np.where((N[:, 1] < -.3)[:, None], srgb2lin('#a89880') * (.85 + .2 * nz), c)
        if kind == 'moos': c = c * (.75 + .5 * nz)
        c = c * (.62 + .38 * np.clip(P[:, 1:2] / (H * S) + .2, 0, 1))   # unten dunkler
        VP.append(P); VN.append(N); VC.append(np.clip(c, 0, 1)); VM.append(np.repeat([MAT[kind]], len(P), 0)); VW.append(weights(P, kind, S, H)); FF.append(F + base); base += len(P)
    P = np.concatenate(VP); N = np.concatenate(VN); C = np.concatenate(VC); M = np.concatenate(VM); W = np.concatenate(VW); F = np.concatenate(FF)
    # Umgebungsverdeckung: Strahlen aus jeder Ecke gegen das ganze Modell (BVH-Baum von Blender)
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    T = BVHTree.FromPolygons([Vector(v) for v in P], F.tolist(), epsilon=0.0); rg = np.random.default_rng(3); D = rg.normal(size=(12, 3)); D /= np.linalg.norm(D, axis=1, keepdims=True); ao = np.zeros(len(P)); L = .35 * S
    for i in range(len(P)):
        n = N[i]; h = 0; o = Vector(P[i] + n * .004)
        for d in D:
            if d @ n < 0: d = -d
            if T.ray_cast(o, Vector(d), L)[0] is not None: h += 1
        ao[i] = h / len(D)
    glow = M[:, 1] < 0; C = np.where(glow[:, None], C, C * (1 - .75 * ao)[:, None])
    pack(f'stein{st}', 'quad', P, N, C, M, W, F, BONES(S, H), dict(size=[.8, 1.2, 1.6][st - 1]))

if __name__ == '__main__':
    for st in (sys.argv[1:] or ['1', '2', '3']): main(int(st))
