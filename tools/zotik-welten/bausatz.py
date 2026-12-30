"""Gemeinsames Werkzeug der Welt-Bausätze (lunaris.py, elaris.py …): Formen je Material sammeln und als GLB schreiben. Formen und Farben gehören in die Dateien der Welten."""
import bpy, sys, math, random, os
from math import sin, cos, pi
from mathutils import Vector, Matrix
bpy.ops.wm.read_factory_settings(use_empty=True); random.seed(7)
MAT = {}; KLEIN = 0   # Kästen, die an einer Seite dünner sind, bekommen keine gefasten Kanten
def klein_ab(w): global KLEIN; KLEIN = w
def mat(n):
    if n not in MAT: MAT[n] = bpy.data.materials.new(n)
    return MAT[n]

class Teil:
    """Sammelt Flächen je Material; ao(z) dunkelt unten ab."""
    def __init__(s, name): s.name, s.v, s.f, s.m, s.sm, s.c = name, [], [], [], [], []
    def add(s, v, f, m, glatt=False, M=None, c=1.0):
        o = len(s.v); s.v += [tuple(M @ Vector(p)) if M else tuple(p) for p in v]; s.c += [c * random.uniform(.94, 1.0)] * len(v)
        for q in f: s.f.append([i + o for i in q]); s.m.append(m); s.sm.append(glatt)
    def dreh(s, prof, m, n=24, M=None, glatt=True, a0=0.0, c=1.0):
        """Drehkörper; harte Kanten durch doppelte Ringe"""
        for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
            v = []; f = []
            for i in range(n):
                a = a0 + 2 * pi * i / n; v += [(r0 * cos(a), r0 * sin(a), z0), (r1 * cos(a), r1 * sin(a), z1)]
            for i in range(n): j = (i + 1) % n; f.append((2 * i, 2 * j, 2 * j + 1, 2 * i + 1))
            s.add(v, f, m, glatt, M, c)
    def kasten(s, x, y, z, sx, sy, sz, m, b=.03, M=None, c=1.0):
        """Kasten mit gefasten Kanten (Mitte x,y; z = Unterkante)"""
        if min(sx, sy, sz) < KLEIN: v = [(x + i * sx / 2, y + j * sy / 2, z + k * sz) for k in (0, 1) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; return s.add(v, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m, False, M, c)
        b = min(b, sx * .3, sy * .3, sz * .3); hx, hy = sx / 2, sy / 2; v = []; f = []
        def ring(ix, iy, zz): return [(x + a * (hx - ix) , y + bb * (hy - iy), zz) for a, bb in ()]
        pts = lambda e, zz: [(x - hx + b, y - hy + e, zz), (x + hx - b, y - hy + e, zz), (x + hx - e, y - hy + b, zz), (x + hx - e, y + hy - b, zz), (x + hx - b, y + hy - e, zz), (x - hx + b, y + hy - e, zz), (x - hx + e, y + hy - b, zz), (x - hx + e, y - hy + b, zz)]
        R = [pts(b, z), pts(0, z + b), pts(0, z + sz - b), pts(b, z + sz)]
        for r in R: v += r
        for k in range(3):
            for i in range(8): j = (i + 1) % 8; f.append((k * 8 + i, k * 8 + j, (k + 1) * 8 + j, (k + 1) * 8 + i))
        f.append(tuple(range(7, -1, -1))); f.append(tuple(range(24, 32))); s.add(v, f, m, False, M, c)
    def rohr(s, pts, r, m, n=8, M=None, c=1.0):
        """Rohr entlang einer Linie; r Zahl oder Liste"""
        P = [Vector(p) for p in pts]; v = []; f = []; up = Vector((0.13, .31, 1)).normalized()
        for i, p in enumerate(P):
            t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); u = t.cross(up)
            if u.length < .1: u = t.cross(Vector((1, 0, 0)))
            u.normalize(); w = t.cross(u); rr = r[i] if isinstance(r, (list, tuple)) else r
            for k in range(n): a = 2 * pi * k / n; v.append(tuple(p + u * cos(a) * rr + w * sin(a) * rr))
        for i in range(len(P) - 1):
            for k in range(n): j = (k + 1) % n; f.append((i * n + k, i * n + j, (i + 1) * n + j, (i + 1) * n + k))
        f.append(tuple(range(n - 1, -1, -1))); f.append(tuple(range((len(P) - 1) * n, len(P) * n))); s.add(v, f, m, True, M, c)
    def kugel(s, x, y, z, rx, ry, rz, m, n=14, k=8, c=1.0):
        v = []; f = []
        for i in range(k + 1):
            t = pi * i / k
            for j in range(n): a = 2 * pi * j / n; v.append((x + rx * sin(t) * cos(a), y + ry * sin(t) * sin(a), z + rz * cos(t)))
        for i in range(k):
            for j in range(n): q = (j + 1) % n; f.append((i * n + j, (i + 1) * n + j, (i + 1) * n + q, i * n + q))
        s.add(v, f, m, True, None, c)
    def kristall(s, x, y, z, r, h, m='kristall', n=6, kipp=0.0, dreh=0.0):
        M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(dreh, 4, 'Z') @ Matrix.Rotation(kipp, 4, 'Y')
        s.dreh([(0.001, 0), (r, h * .3), (r * .82, h * .68), (0.001, h)], m, n, M, False)
    def sichel(s, x, y, z, R, dicke, m, M=None):
        """Mondsichel in der xz-Ebene, Öffnung nach rechts"""
        n = 22; v = []; f = []
        for i in range(n + 1):
            t = i / n; a = math.radians(48 + 264 * t); w = R * .34 * sin(pi * t) ** .8 + .002; d = dicke * (.25 + .75 * sin(pi * t))
            c = Vector((x + cos(a) * (R - w * .5), y, z + sin(a) * (R - w * .5))); e = Vector((cos(a), 0, sin(a)))
            v += [tuple(c + e * w * .5), tuple(c + Vector((0, d, 0))), tuple(c - e * w * .5), tuple(c - Vector((0, d, 0)))]
        for i in range(n):
            for k in range(4): j = (k + 1) % 4; f.append((i * 4 + k, i * 4 + j, i * 4 + 4 + j, i * 4 + 4 + k))
        s.add(v, f, m, True, M)
    def fertig(s, ao=.55, hoehe=1.2):
        me = bpy.data.meshes.new(s.name); me.from_pydata(s.v, [], s.f); names = sorted(set(s.m))
        for n in names: me.materials.append(mat(n))
        me.polygons.foreach_set('material_index', [names.index(n) for n in s.m]); me.polygons.foreach_set('use_smooth', s.sm)
        ob = bpy.data.objects.new(s.name, me); bpy.context.collection.objects.link(ob)
        import bmesh; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
        ca = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
        for i, p in enumerate(me.vertices): k = ao + (1 - ao) * min(1, max(0, p.co.z / hoehe)) ** .6; k *= s.c[i]; ca.data[i].color = (k, k, k, 1)
        me.color_attributes.active_color = ca; print(s.name, len(me.loops) - 2 * len(me.polygons), 'Dreiecke'); return ob

def bogen(p0, p1, p2, p3, n=12):
    """Bezier-Linie"""
    A = [Vector(p) for p in (p0, p1, p2, p3)]; return [tuple(A[0] * (1 - u) ** 3 + A[1] * 3 * u * (1 - u) ** 2 + A[2] * 3 * u * u * (1 - u) + A[3] * u ** 3) for u in [k / n for k in range(n + 1)]]
def steinbogen(t, ri, ra, d, z, m, n=13, a0=0.0, a1=pi, fuge=.012, M=None, wechsel=None):
    """Bogen aus Keilsteinen in der xz-Ebene, Mitte bei Höhe z"""
    for i in range(n):
        a, b = a0 + (a1 - a0) * i / n + fuge, a0 + (a1 - a0) * (i + 1) / n - fuge; k = i % 2; v = [(cos(w) * r, y, z + sin(w) * r) for r in (ri, ra + .03 * k) for w in (a, b) for y in (-d - .02 * k, d + .02 * k)]
        t.add(v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], wechsel if wechsel and k else m, False, M, .86 + .14 * k)
def zahnrad(t, x, y, z, r, zn, m='messing', M=None, speichen=4, d=.12):
    """Zahnrad in der xz-Ebene"""
    M = (M or Matrix()) @ Matrix.Translation((x, y, z)); q = 2 * pi / zn; v = []; f = []; PR = []
    for i in range(zn):
        for k, rr in ((-.27, r * .9), (-.2, r * 1.06), (.2, r * 1.06), (.27, r * .9)): PR.append((q * (i + k), rr))
    n = len(PR)
    for y0 in (-d / 2, d / 2): v += [(cos(a) * rr, y0, sin(a) * rr) for a, rr in PR] + [(cos(a) * r * .72, y0, sin(a) * r * .72) for a, _ in PR]
    for i in range(n): j = (i + 1) % n; f += [(i, j, n + j, n + i), (2 * n + i, 3 * n + i, 3 * n + j, 2 * n + j), (i, 2 * n + i, 2 * n + j, j), (n + i, n + j, 3 * n + j, 3 * n + i)]
    t.add(v, f, m, False, M)
    for k in range(speichen): a = pi * k / speichen * (2 if speichen % 2 else 1); t.rohr([tuple(M @ Vector((cos(a) * r * .76, 0, sin(a) * r * .76))), tuple(M @ Vector((-cos(a) * r * .76, 0, -sin(a) * r * .76) if speichen % 2 == 0 else (0, 0, 0)))], r * .06, m, 5)
    t.dreh([(.001, -d * .8), (r * .2, -d * .8), (r * .2, d * .8), (.001, d * .8)], m, 10, M @ Matrix.Rotation(pi / 2, 4, 'X'), False)
def flaeche(t, P, dy, m, M=None, c=1.0):
    """Vieleck (x, z) mit Dicke dy in y"""
    n = len(P); t.add([(x, y, z) for y in (-dy / 2, dy / 2) for x, z in P], [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m, False, M, c)
def ziel(welt): return next((a for a in sys.argv[1:] if a.endswith('.glb')), 'zotik-src/public/models/welt/' + welt + '.glb')
def klein(pfad):
    """Punkte als 16 Bit (Maß und Lage im Knoten), Normalen und Farben als 8 Bit: rund ein Drittel der Größe"""
    import json, struct, numpy as np
    d = open(pfad, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; J = json.loads(d[20:20 + n]); B = d[28 + n:]; out = bytearray(); bv = []; acc = []
    TY = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NK = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}
    def lies(i): a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); k = NK[a['type']]; return np.frombuffer(B, TY[a['componentType']], a['count'] * k, o).reshape(-1, k), a
    def neu(arr, ct, typ, norm=False, ziel=34962, **x):
        while len(out) % 4: out.append(0)
        w = arr.shape[1] * arr.itemsize; pad = -w % 4 if ziel == 34962 else 0; v = {'buffer': 0, 'byteOffset': len(out), 'target': ziel}
        if pad: v['byteStride'] = w + pad; arr = np.concatenate([arr, np.zeros((len(arr), pad // arr.itemsize), arr.dtype)], 1)
        b = arr.tobytes(); v['byteLength'] = len(b); out.extend(b); bv.append(v); acc.append(dict({'bufferView': len(bv) - 1, 'componentType': ct, 'count': len(arr), 'type': typ}, **({'normalized': True} if norm else {}), **x)); return len(acc) - 1
    for kn in J['nodes']:
        if 'mesh' not in kn: continue
        PR = J['meshes'][kn['mesh']]['primitives']; P = [lies(p['attributes']['POSITION'])[0] for p in PR]; lo = np.min([p.min(0) for p in P], 0); hi = np.max([p.max(0) for p in P], 0); m = (lo + hi) / 2; r = float((hi - lo).max() / 2)
        kn['translation'] = [float(x) for x in m]; kn['scale'] = [r] * 3
        for p, q in zip(PR, P):
            A = p['attributes']; z = np.round((q - m) / r * 32767).astype('<i2'); nm = lies(A['NORMAL'])[0]; c, ca = lies(A['COLOR_0']); c = c / {5126: 1, 5123: 65535, 5121: 255}[ca['componentType']]; ix = lies(p['indices'])[0]
            p['attributes'] = {'POSITION': neu(z, 5122, 'VEC3', True, min=[int(x) for x in z.min(0)], max=[int(x) for x in z.max(0)]), 'NORMAL': neu(np.round(nm * 127).astype('i1'), 5120, 'VEC3', True), 'COLOR_0': neu(np.round(np.clip(np.c_[c[:, :3], np.ones(len(c))], 0, 1) * 255).astype('u1'), 5121, 'VEC4', True)}
            g = len(q) > 65535; p['indices'] = neu(ix.astype('<u4' if g else '<u2'), 5125 if g else 5123, 'SCALAR', False, 34963)
    while len(out) % 4: out.append(0)
    J['accessors'], J['bufferViews'], J['buffers'] = acc, bv, [{'byteLength': len(out)}]; J['extensionsUsed'] = J['extensionsRequired'] = ['KHR_mesh_quantization']
    j = json.dumps(J, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); open(pfad, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(out)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(out), b'BIN\0') + bytes(out))
def schreiben(pfad):
    os.makedirs(os.path.dirname(pfad) or '.', exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=pfad, export_format='GLB', export_yup=True, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True, export_texcoords=False, export_animations=False)
    from packen import packen; klein(pfad); packen(pfad); print(pfad, os.path.getsize(pfad) // 1024, 'KB')
