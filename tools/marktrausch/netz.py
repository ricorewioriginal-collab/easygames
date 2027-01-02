"""Kleiner Baukasten für Marktrausch-Modelle: Grundformen mit Fasen, Drehkörper, Rohre, Eckpunktfarben, AO, GLB-Ausgabe (Blender als Python-Modul: pip install bpy)."""
import math, numpy as np, bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
def lin(h):
    if not isinstance(h, str): return np.array(h, float)
    c = np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def rot(p, rx=0, ry=0, rz=0):
    for a, (i, j) in ((rx, (1, 2)), (ry, (2, 0)), (rz, (0, 1))):
        if a: c, s = math.cos(a), math.sin(a); q = p.copy(); q[:, i] = p[:, i] * c - p[:, j] * s; q[:, j] = p[:, i] * s + p[:, j] * c; p = q
    return p
class Netz:
    """Koordinaten wie im Spiel: x rechts, y oben, z vorne. Klassen = gemeinsame Materialien im Spiel (matt, satin, metall, glas, licht, druck)."""
    def __init__(s): s.v = []; s.f = []; s.c = []; s.k = []; s.uv = []; s.n = 0
    def add(s, v, f, c='#ffffff', k='matt', uv=None, at=(0, 0, 0), r=(0, 0, 0), sc=1):
        v = rot(np.asarray(v, float) * sc, *r) + np.array(at); c = lin(c); c = np.broadcast_to(c, (len(v), 3)) if c.ndim == 1 else c
        s.v.append(v); s.c.append(c); s.f += [tuple(i + s.n for i in q) for q in f]; s.k += [k] * len(f); s.uv.append(np.zeros((len(v), 2)) if uv is None else np.asarray(uv, float)); s.n += len(v); return s
    def box(s, w, h, d, x=0, y=0, z=0, c='#ffffff', k='matt', b=.008, r=(0, 0, 0)):
        """Quader mit Fase b; y = Mitte"""
        b = min(b, w * .45, h * .45, d * .45); H = np.array([w, h, d]) / 2; V = []; id = {}
        for sx in (-1, 1):
            for sy in (-1, 1):
                for sz in (-1, 1):
                    S = np.array([sx, sy, sz])
                    for a in range(3): p = S * (H - b); p[a] = S[a] * H[a]; id[sx, sy, sz, a] = len(V); V.append(p)
        F = []
        def quad(q):
            P = np.array([V[i] for i in q]); n = np.cross(P[1] - P[0], P[2] - P[0]); F.append(q if n @ P.mean(0) > 0 else q[::-1])
        for a in range(3):
            o = [i for i in range(3) if i != a]
            for t in (-1, 1):
                def K(p, q, ax): S = [0, 0, 0]; S[a] = t; S[o[0]] = p; S[o[1]] = q; return id[(*S, ax)]
                quad([K(-1, -1, a), K(1, -1, a), K(1, 1, a), K(-1, 1, a)])
        for a in range(3):   # Kantenfasen
            o = [i for i in range(3) if i != a]
            for p in (-1, 1):
                for q in (-1, 1):
                    def K(t, ax): S = [0, 0, 0]; S[a] = t; S[o[0]] = p; S[o[1]] = q; return id[(*S, ax)]
                    quad([K(-1, o[0]), K(1, o[0]), K(1, o[1]), K(-1, o[1])])
        for sx in (-1, 1):
            for sy in (-1, 1):
                for sz in (-1, 1): quad([id[sx, sy, sz, a] for a in range(3)])
        return s.add(V, F, c, k, at=(x, y, z), r=r)
    def lathe(s, prof, n=24, c='#ffffff', k='matt', at=(0, 0, 0), r=(0, 0, 0), uv=None, mod=None, cols=None, sq=None):
        """Drehkörper aus [(radius, höhe), …]; uv(i_ring, t) → (u,v); mod(theta, ring) → Radiusfaktor; sq = Kantigkeit (Superellipse)"""
        m = len(prof); V = []; U = []; C = []
        for i, (rad, y) in enumerate(prof):
            for j in range(n + 1):
                t = j / n * 2 * math.pi; q = (1 / (abs(math.cos(t)) ** sq + abs(math.sin(t)) ** sq) ** (1 / sq)) if sq else 1; R = rad * q * (mod(t, i) if mod else 1); V.append((math.sin(t) * R, y, math.cos(t) * R)); U.append(uv(i, j / n) if uv else (0, 0))
                if cols is not None: C.append(lin(cols[i]))
        F = [(i * (n + 1) + j, i * (n + 1) + j + 1, (i + 1) * (n + 1) + j + 1, (i + 1) * (n + 1) + j) for i in range(m - 1) for j in range(n)]
        return s.add(V, F, np.array(C) if cols is not None else c, k, U, at, r)
    def cyl(s, rad, h, x=0, y=0, z=0, c='#ffffff', k='matt', n=18, r=(0, 0, 0), b=.006, r2=None):
        r2 = rad if r2 is None else r2; b = min(b, h * .3, rad * .4, max(r2, .002) * .45); return s.lathe([(0, -h / 2), (rad - b, -h / 2), (rad, -h / 2 + b), (r2, h / 2 - b), (max(r2 - b, 0), h / 2), (0, h / 2)], n, c, k, (x, y, z), r)
    def sph(s, rx, ry=None, rz=None, x=0, y=0, z=0, c='#ffffff', k='matt', n=16, m=10, r=(0, 0, 0)):
        ry = ry or rx; rz = rz or rx; V = []; F = []
        for i in range(m + 1):
            for j in range(n + 1): a = math.pi * i / m; t = 2 * math.pi * j / n; V.append((math.sin(a) * math.sin(t) * rx, -math.cos(a) * ry, math.sin(a) * math.cos(t) * rz))
        F = [(i * (n + 1) + j, i * (n + 1) + j + 1, (i + 1) * (n + 1) + j + 1, (i + 1) * (n + 1) + j) for i in range(m) for j in range(n)]
        return s.add(V, F, c, k, at=(x, y, z), r=r)
    def tube(s, pts, rad, c='#ffffff', k='matt', n=6, closed=False, cols=None, cap=True, flat=1.0, bump=None):
        P = np.array(pts, float); m = len(P); R = np.broadcast_to(np.asarray(rad, float), (m,)); T = np.gradient(P, axis=0) if not closed else np.roll(P, -1, 0) - np.roll(P, 1, 0); T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9
        up = np.array([0, 1, 0]) if abs(T[0][1]) < .9 else np.array([1, 0, 0]); N0 = np.cross(T[0], up); N0 /= np.linalg.norm(N0); V = []; C = []
        for i in range(m):
            N0 = N0 - T[i] * (N0 @ T[i]); N0 /= np.linalg.norm(N0) + 1e-9; B = np.cross(T[i], N0)
            for j in range(n): a = 2 * math.pi * j / n; q = R[i] * (bump(i / (m - 1), a) if bump else 1); V.append(P[i] + N0 * math.cos(a) * q + B * math.sin(a) * q * flat); C.append(lin(cols[i])) if cols is not None else None
        F = [(i * n + j, i * n + (j + 1) % n, ((i + 1) % m) * n + (j + 1) % n, ((i + 1) % m) * n + j) for i in range(m if closed else m - 1) for j in range(n)]
        if cap and not closed: F += [tuple(range(n))[::-1], tuple((m - 1) * n + j for j in range(n))]
        return s.add(V, F, np.array(C) if cols is not None else c, k)
    def quad(s, a, b, c_, d, c='#ffffff', k='matt', uv=((0, 0), (1, 0), (1, 1), (0, 1))): return s.add([a, b, c_, d], [(0, 1, 2, 3)], c, k, uv)
    def extr(s, pts, d, c='#ffffff', k='matt', at=(0, 0, 0), r=(0, 0, 0), b=.0):
        """Umriss (x,y) gegen den Uhrzeiger, Tiefe d in z, Fase b"""
        P = np.array(pts, float); n = len(P); ctr = P.mean(0); I = ctr + (P - ctr) * (1 - b / max(np.abs(P - ctr).max(), 1e-6)) if b else P; rings = ([(I, -d / 2), (P, -d / 2 + b), (P, d / 2 - b), (I, d / 2)] if b else [(P, -d / 2), (P, d / 2)])
        V = [(x, y, z) for Q, z in rings for x, y in Q]; m = len(rings); F = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(m - 1) for j in range(n)] + [tuple(range(n))[::-1], tuple((m - 1) * n + j for j in range(n))]
        return s.add(V, F, c, k, at=at, r=r)
    def merge(s, o, at=(0, 0, 0), r=(0, 0, 0), sc=1):
        v = rot(np.vstack(o.v) * sc, *r) + np.array(at); s.v.append(v); s.c.append(np.vstack(o.c)); s.uv.append(np.vstack(o.uv)); s.f += [tuple(i + s.n for i in q) for q in o.f]; s.k += o.k; s.n += o.n; return s
    def ao(s, rays=40, dist=.6, k=.75, floor=True):
        """Umgebungsverdeckung in die Eckpunktfarben rechnen – weiche Schatten in Ecken, ganz ohne Rechenzeit im Spiel"""
        V = np.vstack(s.v); ok = [f for f, kk in zip(s.f, s.k) if kk not in ('glas', 'licht')]; F = list(ok)
        nv = [Vector(p) for p in V]
        if floor: b = len(nv); nv += [Vector((-9, -.001, -9)), Vector((9, -.001, -9)), Vector((9, -.001, 9)), Vector((-9, -.001, 9))]; F.append((b, b + 1, b + 2, b + 3))
        t = BVHTree.FromPolygons(nv, F); N = np.zeros_like(V)
        for f in s.f: p = V[list(f)]; n = np.cross(p[1] - p[0], p[2] - p[0]) + (np.cross(p[2] - p[0], p[3] - p[0]) if len(f) > 3 else 0); N[list(f)] += n
        N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-12; rng = np.random.default_rng(1); D = rng.standard_normal((rays, 3)); D /= np.linalg.norm(D, axis=1, keepdims=True); A = np.ones(len(V))
        for i in range(len(V)):
            n = N[i]; o = Vector(V[i] + n * .004); h = 0; w = 0
            for d in D:
                e = d + n * 1.02; q = e @ n; w += 1; hit = t.ray_cast(o, Vector(e).normalized(), dist)
                if hit[0] is not None: h += 1 - (hit[3] / dist) ** .7
            A[i] = 1 - k * h / w
        C = np.vstack(s.c) * A[:, None]; s.c = [C]; return s
    def mesh(s, name, smooth=38, red=None):
        V = np.vstack(s.v); me = bpy.data.meshes.new(name); me.from_pydata([(x, -z, y) for x, y, z in V], [], s.f); ks = sorted(set(s.k))
        for k in ks: me.materials.append(bpy.data.materials.get(k) or bpy.data.materials.new(k))
        me.polygons.foreach_set('material_index', [ks.index(k) for k in s.k]); li = np.zeros(len(me.loops), int); me.loops.foreach_get('vertex_index', li)
        C = np.clip(np.vstack(s.c), 0, 1); a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); a.data.foreach_set('color', np.c_[C[li], np.ones(len(li))].ravel()); U = np.vstack(s.uv)
        if U.any(): me.uv_layers.new(name='UV').data.foreach_set('uv', U[li].ravel())
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.update()
        ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob
        import bmesh
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=1e-6); bm.to_mesh(me); bm.free()
        if red: m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = red; dg = bpy.context.evaluated_depsgraph_get(); nm = bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); ob.modifiers.clear(); ob.data = nm; nm.name = name; me = nm
        me.set_sharp_from_angle(angle=math.radians(smooth)); return ob
def leer(): bpy.ops.wm.read_factory_settings(use_empty=True)
def glb(path): bpy.ops.export_scene.gltf(filepath=str(path), export_format='GLB', export_apply=True, export_yup=True, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_materials='EXPORT', export_animations=False, export_extras=False)
