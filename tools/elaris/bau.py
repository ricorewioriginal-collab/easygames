# Wegmarken für Elaris (Welt 2): Leuchtpilze am Weg und Splitterkristalle zum Einsammeln. Aufruf: python3 tools/elaris/bau.py <out.glb>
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


def pilz():
    random.seed(4)
    caps = bmesh.new(); stems = bmesh.new()
    for i, (dx, dy, h, r) in enumerate([(0, 0, 1.0, .55), (.62, .25, .62, .36), (-.5, .42, .46, .28)]):
        # Stiel: leicht gebogen, unten dicker
        lean = Vector((random.uniform(-.08, .08), random.uniform(-.08, .08), 0))
        pts = [Vector((dx, dy, 0)) + lean * (k / 6) + Vector((0, 0, h * k / 6)) for k in range(7)]
        tube(stems, pts, lambda t: r * .22 * (1.25 - .5 * t) * (1 + .05 * math.sin(t * 20)), 10, False, lambda q, t, ph: q + Vector((nz(q, 6, i) * .012, nz(q, 6, i + 4) * .012, 0)))
        # Kappe: gewölbt, Rand leicht nach unten gezogen, Lamellen-Rillen
        top = pts[-1]
        def cap(p, top=top, r=r, i=i):
            if p.y < -.05: v = Vector((p.x, p.z, p.y * .35)) * 0   # Unterseite wird flach eingezogen
            ang = math.atan2(p.z, p.x); rad = math.hypot(p.x, p.z)
            z = max(p.y, -.12) * r * .62 + (-.05 * r if p.y < 0 else 0)
            v = Vector((p.x * r, p.z * r, z)) * (1 + .02 * math.sin(ang * 18) * (1 if p.y < .2 else 0) + .04 * nz(p, 3, i))
            return v + top + Vector((0, 0, -.02))
        sphere(caps, 24, 14, cap)
    ob = mesh('pilz_kappe', caps); ot = mesh('pilz_stiel', stems)
    def cap_col(v, i):
        r = math.hypot(v.x - 0, v.y - 0)
        spot = max(0, 1 - abs(nz(v, 7, 3)) * 5.5)
        c = mix(lin(0xff5aa8), lin(0xffb0d8), (v.z - .3) * .8 + .2 * nz(v, 3, 1)); c = mix(c, lin(0xfff4f8), spot * .9)
        return mix(c, lin(0xc0407a), max(0, (.0 - nz(v, 2, 5)) * .8))
    paint(ob, cap_col)
    paint(ot, lambda v, i: mix(lin(0xf4ead8), lin(0xc8b490), (1 - v.z) * .5 + .3 * abs(nz(v, 5, 2))))
    return ob, ot
pilz()
# Splitterkristall: drei kleine Prismen, oben hell, unten satt
bm = bmesh.new(); random.seed(8)
for i, (dx, dy, h, w, tl) in enumerate([(0, 0, .55, .13, .08), (.16, .05, .36, .09, .2), (-.14, -.04, .3, .08, -.18)]):
    base = Vector((dx, dy, 0)); pts = [base + Vector((tl * k / 3, 0, h * k / 3 * .78)) for k in range(4)] + [base + Vector((tl, 0, h))]
    tube(bm, pts, lambda t: w * (1 if t < .75 else (1 - t) * 4 + .02), 6, True)
o = mesh('splitter', bm); paint(o, lambda v, i: mix(lin(0x7ad8ff), lin(0xe8fbff), v.z * 1.4 + .15 * nz(v, 4, 2)))
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_animations=False, export_vertex_color='ACTIVE', export_active_vertex_color_when_no_material=True, export_yup=False, export_apply=False)
print('ELARIS fertig', out, {o.name: len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH'})
