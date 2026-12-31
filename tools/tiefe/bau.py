# Unterwasser-Modelle für Zotik (Welten 37–40, Meerkönigreich): Fische (3 Körperformen) und Bewuchs. Aufruf: python3 tools/tiefe/bau.py <out.glb>
# Alles mit Rauschen verformt und mit Vertexfarben bemalt (keine nackten Grundkörper). Fische schauen nach +Z, Schwanz bei -Z.
import bpy, bmesh, math, random, sys
from mathutils import Vector, noise
out = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
def lin(h): return tuple(((h >> s & 255) / 255) ** 2.2 for s in (16, 8, 0))
def mix(a, b, t): t = max(0, min(1, t)); return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))
def nz(p, s=1.0, seed=0): return noise.noise(Vector((p[0] * s + seed * 13.1, p[1] * s - seed * 7.7, p[2] * s + seed * 3.3)))
def mesh(name, bm):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    for p in me.polygons: p.use_smooth = True
    return o
def paint(o, fn):
    me = o.data; a = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    for i, v in enumerate(me.vertices):
        c = fn(v.co.copy(), i); a.data[i].color = (c[0], c[1], c[2], 1)
def sphere(bm, seg=18, rings=12, fn=None):
    """Kugel mit Formfunktion fn(x,y,z)->Vector"""
    vs = []
    for r in range(rings + 1):
        th = math.pi * r / rings; row = []
        for s in range(seg):
            ph = 2 * math.pi * s / seg; p = Vector((math.sin(th) * math.cos(ph), math.cos(th), math.sin(th) * math.sin(ph)))
            row.append(bm.verts.new(fn(p) if fn else p))
        vs.append(row)
    for r in range(rings):
        for s in range(seg):
            a, b, c, d = vs[r][s], vs[r][(s + 1) % seg], vs[r + 1][(s + 1) % seg], vs[r + 1][s]
            try: bm.faces.new((a, b, c, d))
            except ValueError: pass
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
def tube(bm, pts, rad, seg=8, cap_top=False, fn=None):
    """Röhre entlang einer Punktliste, Radius rad(t)"""
    rings = []; n = len(pts)
    for i, p in enumerate(pts):
        t = i / (n - 1); d = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized(); a = d.cross(Vector((0, 0, 1)) if abs(d.z) < .9 else Vector((1, 0, 0))).normalized(); b = d.cross(a)
        r = rad(t); ring = []
        for s in range(seg):
            ph = 2 * math.pi * s / seg; q = p + (a * math.cos(ph) + b * math.sin(ph)) * r
            ring.append(bm.verts.new(fn(q, t, ph) if fn else q))
        rings.append(ring)
    for i in range(n - 1):
        for s in range(seg):
            try: bm.faces.new((rings[i][s], rings[i][(s + 1) % seg], rings[i + 1][(s + 1) % seg], rings[i + 1][s]))
            except ValueError: pass
    if cap_top:
        c = bm.verts.new(pts[-1]); 
        for s in range(seg):
            try: bm.faces.new((rings[-1][s], c, rings[-1][(s + 1) % seg]))
            except ValueError: pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

# ---------------- Fische ----------------
def fish(name, L, H, W, tail, dorsal, pect, body_col, belly_col, fin_col, stripe=None, seed=1):
    bm = bmesh.new()
    def shape(p):
        z = p.z * L                       # -L .. L
        k = (z + L) / (2 * L)             # 0 Schwanz .. 1 Kopf
        prof = math.sin(math.pi * min(1, k * .93 + .02)) ** .65 * (1 - .22 * (1 - k)) + .03
        taper = .22 + .78 * min(1, k * 1.5)
        y = p.y * H * prof * (.35 + .65 * min(1, k * 1.7)) + (0.02 * H)
        x = p.x * W * prof * taper
        return Vector((x, y, z)) 
    sphere(bm, 16, 14, shape)
    body = mesh(name + '_koerper', bm)
    def pc(v, i):
        k = (v.z / L + 1) / 2; back = max(0, min(1, (v.y / H + .5)))
        c = mix(belly_col, body_col, (v.y / H + .3) * 1.4)
        if stripe and stripe[0] < k < stripe[1]: c = mix(c, stripe[2], .85)
        c = mix(c, (.02, .02, .02), max(0, (k - .86) * 0) )
        return tuple(ch * (.85 + .15 * nz(v, 9, seed)) for ch in c)
    paint(body, pc)
    parts = [body]
    def fin(name2, pts, col, thick=.012):
        b = bmesh.new(); vs = [b.verts.new(p) for p in pts]; f = b.faces.new(vs); bmesh.ops.solidify(b, geom=list(b.faces), thickness=thick)
        o = mesh(name + '_' + name2, b); paint(o, lambda v, i: tuple(ch * (.8 + .2 * nz(v, 11, seed + 3)) for ch in col)); return o
    # Schwanzflosse (Fächer, am Schwanzstiel -L)
    tl = tail
    parts.append(fin('schwanz', [Vector((0, 0, -L * .86)), Vector((0, tl[1] * H * .9, -L * (1 + tl[0]))), Vector((0, tl[1] * H * .35, -L * (1 + tl[0] * .75))), Vector((0, -tl[1] * H * .35, -L * (1 + tl[0] * .75))), Vector((0, -tl[1] * H * .9, -L * (1 + tl[0])))], mix(fin_col, body_col, .25)))
    if dorsal: parts.append(fin('rueckenflosse', [Vector((0, H * .3, -L * .5)), Vector((0, H * (.5 + dorsal), -L * .3)), Vector((0, H * (.5 + dorsal * .6), L * .15)), Vector((0, H * .36, L * .35))], fin_col))
    if dorsal: parts.append(fin('afterflosse', [Vector((0, -H * .28, -L * .45)), Vector((0, -H * (.45 + dorsal * .6), -L * .25)), Vector((0, -H * .32, L * .0))], fin_col))
    for s in (-1, 1):
        o = fin('brust' + ('l' if s < 0 else 'r'), [Vector((s * W * .55, -H * .1, L * .32)), Vector((s * (W * .6 + pect), -H * .28, L * .12)), Vector((s * W * .5, -H * .2, L * .05))], fin_col); parts.append(o)
        # Auge
        bm2 = bmesh.new(); sphere(bm2, 8, 6, lambda p: Vector((s * (W * .62 + p.x * H * .11), H * .12 + p.y * H * .11, L * .62 + p.z * H * .11)))
        e = mesh(name + '_auge' + ('l' if s < 0 else 'r'), bm2); paint(e, lambda v, i: (.02, .02, .02) if (v.x * s > W * .62 + H * .04) else (.9, .9, .85)); parts.append(e)
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active = body; bpy.ops.object.join(); body.name = name
    return body

fa = fish('fisch_schlank', 1.0, .26, .17, (.55, .55), .35, .14, lin(0x8fb8c8), lin(0xf0f4f8), lin(0xd8e8f0), None, 1)
fb = fish('fisch_scheibe', .72, .62, .11, (.5, .6), .8, .16, lin(0xf0b030), lin(0xfff0b0), lin(0xe89020), (.5, .62, lin(0x3a2a1a)), 2)
fc = fish('fisch_rund', .8, .42, .3, (.45, .5), .25, .18, lin(0xff7a28), lin(0xffd8a0), lin(0xff9a48), (.52, .66, lin(0xf8f4e8)), 3)
for o, x in ((fa, 0), (fb, 3), (fc, 6)): o.location.x = x

# ---------------- Bewuchs ----------------
def corals():
    res = []
    # Röhrenkoralle: Bündel offener Röhren mit Rippen und hellem Rand
    bm = bmesh.new(); random.seed(5)
    for i in range(6):
        a = random.random() * 6.283; r0 = random.random() * .55; base = Vector((math.cos(a) * r0, math.sin(a) * r0, 0)); h = 1.0 + random.random() * 1.1; lean = Vector((math.cos(a), math.sin(a), 0)) * (.1 + random.random() * .25)
        pts = [base + lean * (k / 8) ** 1.5 * h + Vector((0, 0, h * k / 8)) for k in range(9)]
        rr = .13 + random.random() * .09
        tube(bm, pts, lambda t: rr * (1 + .55 * t ** 2) * (1 + .1 * math.sin(t * 40)), 12, False, lambda q, t, ph: q + Vector((0, 0, 0)) * 0 + (q - Vector((q.x, q.y, q.z))) * 0 + Vector((nz(q, 5, i) * .03, nz(q, 5, i + 9) * .03, 0)))
    o = mesh('roehren', bm); 
    paint(o, lambda v, i: mix(lin(0x3a58c8), lin(0xa890f0), v.z / 2.0 + .2 * nz(v, 3, 2)) if v.z < 1.9 else lin(0xd0d8ff)); res.append(o)
    # Hirnkoralle: Kuppel mit Furchen
    bm = bmesh.new(); sphere(bm, 28, 18, lambda p: Vector((p.x * 1.0, p.z * 1.0, abs(p.y) * .62)) * (1 + .06 * math.sin(math.atan2(p.z, p.x) * 11 + p.y * 14) + .05 * nz(p, 4, 3)) if p.y > -.1 else Vector((p.x, p.z, 0)))
    o = mesh('hirnkoralle', bm); paint(o, lambda v, i: mix(lin(0xc8a068), lin(0xf0d098), (math.sin(math.atan2(v.y, v.x) * 11 + v.z * 14) + 1) * .5) if v.z >= 0 else lin(0x806040)); res.append(o)
    # Geweihkoralle: verzweigt
    bm = bmesh.new(); random.seed(11)
    def branch(p, d, r, depth):
        pts = [p + d * (k / 5) * (.9 - depth * .12) + Vector((nz(p, 2, k) * .05, nz(p, 2, k + 5) * .05, 0)) for k in range(6)]
        tube(bm, pts, lambda t: r * (1 - .7 * t), 6, True)
        if depth < 3:
            for s in range(2 + (depth == 0)):
                nd = (d + Vector((random.uniform(-.7, .7), random.uniform(-.7, .7), random.uniform(.1, .5)))).normalized(); branch(pts[-1 - random.randint(0, 2)], nd, r * .62, depth + 1)
    branch(Vector((0, 0, 0)), Vector((0, 0, 1)), .12, 0)
    o = mesh('geweih', bm); paint(o, lambda v, i: mix(lin(0xe05a5a), lin(0xffb060), v.z / 1.6 + .3 * nz(v, 3, 4))); res.append(o)
    # Schilf: gebogene Blätter
    bm = bmesh.new(); random.seed(7)
    for i in range(9):
        a = random.random() * 6.283; r0 = random.random() * .35; h = 1.6 + random.random() * 1.6; bend = Vector((math.cos(a), math.sin(a), 0)) * (.2 + random.random() * .6)
        base = Vector((math.cos(a + 1) * r0, math.sin(a + 1) * r0, 0)); pts = [base + bend * (k / 9) ** 2 * h * .5 + Vector((0, 0, h * k / 9)) for k in range(10)]
        tube(bm, pts, lambda t: .05 * (1 - t) ** .6 + .004, 4, True)
    o = mesh('schilf', bm); paint(o, lambda v, i: mix(lin(0x3a7a3a), lin(0xd8c860), v.z / 3.2 + .15 * nz(v, 3, 6))); res.append(o)
    # Muschel (Kammmuschel): Rippenfächer
    bm = bmesh.new(); sphere(bm, 30, 14, lambda p: Vector((p.x * 1.0 * (1 + .12 * math.cos(math.atan2(p.z, p.x) * 9)), (1 - abs(p.y)) * -.0 + p.z * .9, abs(p.y) * .4 * (1 + .18 * math.cos(math.atan2(p.z, p.x) * 9)))) if p.y > 0 else Vector((p.x, p.z * .9, 0)))
    o = mesh('muschel', bm); paint(o, lambda v, i: mix(lin(0xf4c8b0), lin(0xe89aa0), (math.cos(math.atan2(v.y, v.x) * 9) + 1) * .5 + .2 * nz(v, 4, 8))); res.append(o)
    # Schlot: schwarzer Raucher, rau, oben glühend
    bm = bmesh.new(); pts = [Vector((nz(Vector((0, 0, k)), 1, 2) * .15, nz(Vector((0, 0, k)), 1, 5) * .15, k * .5)) for k in range(9)]
    tube(bm, pts, lambda t: .7 * (1 - .78 * t) * (1 + .08 * math.sin(t * 25)), 14, False, lambda q, t, ph: q + Vector((nz(q, 3, 1), nz(q, 3, 2), 0)) * .12)
    o = mesh('schlot', bm); paint(o, lambda v, i: mix(mix(lin(0x1c1614), lin(0x3a2820), .5 + .5 * nz(v, 3, 1)), lin(0xff8a20), max(0, (v.z - 3.4) / .7))); res.append(o)
    # Lavastein: Brocken mit glühenden Rissen
    bm = bmesh.new(); sphere(bm, 22, 14, lambda p: Vector((p.x, p.z, abs(p.y) * .75)) * (1 + .3 * nz(p, 2.5, 7)) if p.y > -.15 else Vector((p.x, p.z, 0)) * (1 + .3 * nz(p, 2.5, 7)))
    o = mesh('lavastein', bm); paint(o, lambda v, i: mix(lin(0x241a18), lin(0xff7a18), max(0, 1 - abs(nz(v, 3.5, 9)) * 7) * .95)); res.append(o)
    # Kristall: sechskantige Spitzen im Bündel
    bm = bmesh.new(); random.seed(3)
    for i in range(7):
        a = random.random() * 6.283; r0 = random.random() * .5; base = Vector((math.cos(a) * r0, math.sin(a) * r0, 0)); h = .9 + random.random() * 1.8; tilt = Vector((math.cos(a), math.sin(a), 0)) * (.12 + random.random() * .35)
        w = .11 + random.random() * .09; pts = [base + tilt * (k / 3) * h + Vector((0, 0, h * k / 3 * .75)) for k in range(4)] + [base + tilt * h + Vector((0, 0, h))]
        tube(bm, pts, lambda t: w * (1 if t < .75 else (1 - t) * 4 + .02), 6, True)
    o = mesh('kristall', bm); paint(o, lambda v, i: mix(lin(0xd8d0ff), lin(0x9a70e8), v.z / 2.4 + .2 * nz(v, 3, 5))); res.append(o)
    # Perlmuschel-Fächer (Seefächer): gewölbtes, gerilltes Blatt
    bm = bmesh.new(); sphere(bm, 28, 10, lambda p: Vector((p.x * 1.0, p.z * .12 * (1 + math.cos(math.atan2(p.z, p.x) * 14) * .4) + .0, abs(p.y) * 1.0 + .0)) * 1.0 if p.y > .0 else Vector((p.x, 0, 0)))
    o = mesh('faecher', bm); paint(o, lambda v, i: mix(lin(0xe8f0ff), lin(0xb8c8ff), (math.cos(math.atan2(v.z, v.x) * 14) + 1) * .5 + .1 * nz(v, 4, 4))); res.append(o)
    return res
cs = corals()
for k, o in enumerate(cs): o.location = (k * 3.2, -4, 0)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_animations=False, export_vertex_color='ACTIVE', export_active_vertex_color_when_no_material=True, export_yup=False, export_apply=False)
print('TIEFE fertig', out, {o.name: len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'})
