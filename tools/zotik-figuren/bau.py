"""Zotik-Gefährten und NPCs: Grundkörper und Skelett aus figuren/ (Quaternius, CC0, wie Aetherion und Tausend Banner), Kleidung, Haare und
Ausrüstung werden hier gebaut, alles in EIN Netz mit einer gemalten Textur. Knochennamen passen zu zotik-src/src/vfig.js.
  python3 tools/zotik-figuren/bau.py <name> <ausgabe.glb> [render.png]      (pip install bpy numpy pillow)
Blickrichtung -y, Höhe z, Meter, T-Haltung. Steckbriefe: leute.py"""
import bpy, math, os, sys
import numpy as np
from mathutils import Vector, Matrix
HERE = os.path.dirname(os.path.abspath(__file__)); BASE = os.path.join(HERE, '..', '..', 'figuren')
pi = math.pi; ss = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(v, float) - a) / (b - a), 0, 1))
def lin(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
NAMES = {'root': 'root', 'pelvis': 'hips', 'spine_01': 'spine', 'spine_02': 'spineb', 'spine_03': 'chest', 'neck_01': 'neck', 'Head': 'head'}
for s, w in (('l', 'left'), ('r', 'right')): NAMES.update({'clavicle_' + s: w + 'Shoulder', 'upperarm_' + s: w + 'Arm', 'lowerarm_' + s: w + 'Elbow', 'hand_' + s: w + 'Wrist', 'thigh_' + s: w + 'Leg', 'calf_' + s: w + 'Knee', 'foot_' + s: w + 'Ankle', 'ball_' + s: w + 'Toe'})
PAR = {'hips': 'root', 'spine': 'hips', 'spineb': 'spine', 'chest': 'spineb', 'neck': 'chest', 'head': 'neck'}
for w in ('left', 'right'): PAR.update({w + 'Shoulder': 'chest', w + 'Arm': w + 'Shoulder', w + 'Elbow': w + 'Arm', w + 'Wrist': w + 'Elbow', w + 'Leg': 'hips', w + 'Knee': w + 'Leg', w + 'Ankle': w + 'Knee', w + 'Toe': w + 'Ankle'})
PAR.update({'umhang1': 'chest', 'umhang2': 'umhang1', 'umhang3': 'umhang2'})   # Umhang schwingt in vfig.js mit
BN = ['root'] + list(PAR); IX = {n: i for i, n in enumerate(BN)}

class Bau:
    """Sammelt Teile: Punkte, Flächen, Gewichte, Material je Fläche, (u, v) je Punkt für Muster entlang des Teils."""
    def __init__(s, body, curl=.5):
        bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=os.path.join(BASE, ('frau' if body == 'w' else 'mann') + '.glb'))
        s.body = body; s.M = []; s.P = []; s.F = []; s.FM = []; s.W = []; s.UV = []; s.SK = []; s.REF = []; s.n = 0; s.zone = None; s.kid = -1
        arm = [o for o in bpy.data.objects if o.type == 'ARMATURE'][0]; mw = arm.matrix_world
        s.J = {NAMES[b.name]: np.array((mw @ b.head_local)[:]) for b in arm.data.bones if b.name in NAMES}
        # Finger locker schließen
        arm.animation_data_clear()
        for b in arm.pose.bones: b.matrix_basis = Matrix()
        cu = {'index': (48, 78, 55), 'middle': (56, 80, 55), 'ring': (62, 82, 55), 'pinky': (66, 82, 55), 'thumb': (10, 22, 26)}
        for f, a in cu.items():
            for k in range(3):
                for sd, q in (('l', 1), ('r', -1)):
                    pb = arm.pose.bones.get('%s_0%d_%s' % (f, k + 1, sd))
                    if not pb: continue
                    bpy.context.view_layer.update(); m = mw @ pb.matrix; h = m.translation.copy()
                    ax = (0, 1, 0) if f != 'thumb' else (0, .5, q * .8); R = Matrix.Translation(h) @ Matrix.Rotation(math.radians(a[k] * curl) * q, 4, Vector(ax)) @ Matrix.Translation(-h); pb.matrix = mw.inverted() @ R @ m
        bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
        for o in sorted([o for o in bpy.data.objects if o.type == 'MESH' and o.vertex_groups], key=lambda o: -len(o.data.vertices)):
            ev = o.evaluated_get(dg); me = ev.to_mesh(); me.calc_loop_triangles(); mn = o.data.materials[0].name
            P = np.array([(o.matrix_world @ v.co)[:] for v in me.vertices]); W = np.zeros((len(P), len(BN)))
            own = []
            for g in o.vertex_groups:
                n = g.name
                if n in NAMES: own.append(IX[NAMES[n]])
                elif n.startswith('ball'): own.append(IX[('left' if n.endswith('l') else 'right') + 'Toe'])
                elif n[-2:] in ('_l', '_r'): own.append(IX[('left' if n.endswith('l') else 'right') + 'Wrist'])
                else: own.append(IX['head'])
            for v in o.data.vertices:
                for g in v.groups: W[v.index, own[g.group]] += g.weight
            F = np.array([t.vertices[:] for t in me.loop_triangles]); uvl = me.uv_layers[0].data; UV = np.zeros((len(P), 2))
            for t in me.loop_triangles:
                for vi, li in zip(t.vertices, t.loops): UV[vi] = uvl[li].uv[:]
            N = np.array([(o.matrix_world.to_3x3() @ v.normal).normalized()[:] for v in me.vertices]); kind = 'haut' if 'Superhero' in mn else 'auge' if 'Eye' in mn else 'braue'
            # UV-Nähte verschweißen, damit versetzte Kleidung nicht aufreißt
            if kind == 'haut':
                key = {}; mp = np.arange(len(P))
                for i, p in enumerate(np.round(P * 5e3).astype(int)): mp[i] = key.setdefault(tuple(p), i)
                acc = np.zeros_like(N); np.add.at(acc, mp, N); N = acc[mp]; N /= np.linalg.norm(N, axis=1)[:, None]
                s.tex = [n.image for n in o.data.materials[0].node_tree.nodes if n.type == 'TEX_IMAGE' and 'ormal' not in n.image.name][0]; s.bN = N; s.bP = P; s.bF = F; s.bW = W; s.weld = mp
            if kind == 'braue': o_ = N * .001; P = P + o_
            s.raw = getattr(s, 'raw', {}); s.raw[kind] = (P, F, W / W.sum(1)[:, None], UV, N)
        s.mundwinkel()
        h = s.bP[(s.bP[:, 2] > s.J['neck'][2] + .07) & (np.abs(s.bP[:, 0]) < .14)]; s.h0, s.h1 = h.min(0), h.max(0); s.hc = (s.h0 + s.h1) / 2; s.hr = (s.h1 - s.h0) / 2; s.H = s.bP[:, 2].max()
    def mundwinkel(s):   # Grube am Mundwinkel und die Falte daneben auffüllen: Haut dort auf die glatte Wangenfläche ringsum heben
        P, F, W, UV, N = s.raw['haut']; e = s.raw['auge'][0]; e = e[e[:, 0] > 0]; ec = (e.min(0) + e.max(0)) / 2; ax = np.abs(P[:, 0]); h = (P[:, 2] - ec[2]) / (1 if s.body == 'w' else 1.08)
        q = np.hypot((ax - .0265) / .0125, (h + .0725) / .0165); aussen = (N[:, 1] < -.25) & (P[:, 1] < ec[1] + .035); ring = aussen & (q > 1) & (ax > .010) & (ax < .056) & (h > -.104) & (h < -.044) & ~((ax < .019) & (np.abs(h + .07) < .009))
        B = lambda k: np.stack([np.ones(k.sum()), ax[k] * 30, h[k] * 30 + 2, (ax[k] * 30) ** 2, ax[k] * 30 * (h[k] * 30 + 2), (h[k] * 30 + 2) ** 2], 1); c = np.linalg.lstsq(B(ring), P[ring, 1], rcond=None)[0]
        nah = (q < 1.5) & (P[:, 1] < ec[1] + .03) & (ax > .012); ziel = B(nah) @ c - .0012; w = ss(1.5, .75, q[nah]) * ss(.0135, .0215, ax[nah]); Q = P.copy(); Q[nah, 1] = np.minimum(P[nah, 1], P[nah, 1] + (ziel - P[nah, 1]) * w); s.raw['haut'] = (Q, F, W, UV, N); s.bP = Q
    def mat(s, color, kind='stoff', **k): s.M.append(dict(color=lin(color), kind=kind, **k)); return len(s.M) - 1
    def add(s, P, F, W, m, UV=None, SK=None, REF=None):
        P = np.asarray(P, float); F = np.asarray(F, int); s.P.append(P); s.REF.append(P.copy() if REF is None else REF); s.F.append(F + s.n); s.FM.append(np.broadcast_to(np.asarray(m), (len(F),)).copy()); s.W.append(W); s.UV.append(np.zeros((len(P), 2)) if UV is None else UV); s.SK.append(np.zeros((len(P), 2)) if SK is None else SK); s.n += len(P)
    def w(s, P, spec):   # spec: Knochenname, {name: anteil} oder Funktion P -> {name: array}
        P = np.asarray(P); W = np.zeros((len(P), len(BN))); d = spec(P) if callable(spec) else {spec: 1} if isinstance(spec, str) else spec
        for k, v in d.items(): W[:, IX[k]] += v
        return W / W.sum(1)[:, None]
    # ---- Körper: zone(P) -> (Material je Punkt oder -1 = Haut, Abstand nach außen)
    def gesichtsform(s, P, haut=False, auf=None, gr=None, kinn=None, brau=None, braue=False, laecheln=1.):
        """Zeichentrick-Gesicht: große offene Augen, kleine Nase, weiche Wangen, kürzeres rundes Kinn, leichtes Lächeln (Maße relativ zur Augenmitte)"""
        fr = s.body == 'w'; gr = gr or ((1.42, 1.72) if fr else (1.2, 1.36)); u = 1 if fr else 1.08; auf = (.0052 if fr else .002) if auf is None else auf; e = s.raw['auge'][0]; e = e[e[:, 0] > 0]; ec = (e.min(0) + e.max(0)) / 2; Q = P.copy(); sg = np.where(P[:, 0] < 0, -1, 1); ax = np.abs(P[:, 0]); dx = ax - ec[0]; h = (P[:, 2] - ec[2]) / u; g = lambda t, b: np.exp(-(t / b) ** 2)
        if braue:   # Wimpernkranz wächst mit dem Auge, die Braue rückt höher, wird schmaler und weicher
            from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
            F = s.raw['braue'][1]; pk = np.unique(np.round(P, 5), axis=0, return_inverse=True)[1].ravel(); fw = pk[F]; nk = pk.max() + 1; lb = connected_components(coo_matrix((np.ones(len(fw) * 2), (np.r_[fw[:, 0], fw[:, 1]], np.r_[fw[:, 1], fw[:, 2]])), (nk, nk)), directed=False)[1][pk]
            o = (np.bincount(lb, h) / np.bincount(lb))[lb] > (.0145 if fr else .009); s.braueteil = o; l_ = ~o; bx = np.linspace(dx[l_].min(), dx[l_].max(), 9); lo = np.array([h[l_ & (np.abs(dx - q) < .0045)].min() for q in bx]); hu = np.interp(dx, bx, lo); m = np.median(h[o]); innen = ss(.036, .014, ax)
            Q[:, 2] = np.where(o, ec[2] + u * ((.0335 if fr else .0265) + (h - m) * (.5 if fr else .62) + (.0035 if fr else .0045) * innen + .002 * g(dx, .016)), ec[2] + u * (hu * gr[1] + (h - hu) * (.8 if fr else .9)) + auf); Q[:, 0] = np.where(o, sg * (ec[0] + dx * (.98 if fr else 1.0)), sg * (ec[0] + dx * (gr[0] * .97))); Q[:, 1] -= np.where(o, .0015, .0012); return Q
        vorn = ss(ec[1] + .05, ec[1] + .02, P[:, 1]); d = np.hypot(dx / 1.25, h * u); f = ss(.045, .016, d) * vorn * ss(.003, .016, ax) if haut else np.ones(len(P))
        Q[:, 0] += sg * dx * (gr[0] - 1) * f * (1 - .5 * (dx < 0)); Q[:, 2] += h * u * (gr[1] - 1) * f
        if haut:
            Q[:, 2] += np.where(h > 0, 1, -.35) * auf * ss(.0, .003, np.abs(h)) * ss(.032, .011, d) * vorn * ss(.004, .014, ax)
            k = 1 if fr else .45; kopf = P[:, 2] > s.J['neck'][2] + .045; v = ss(.05, -.02, P[:, 1]) * kopf
            n = g(P[:, 0], .024) * g(h + .036, .024) * v; Q[:, 1] += np.maximum(0, -(.092 * u) - P[:, 1]) * .5 * k * n * 1.3; Q[:, 0] *= 1 - .22 * k * n   # Nase kleiner
            w = v * k; Q[:, 0] += sg * w * (.0035 * g(h + .056, .024) * g(ax - .046, .024) - .006 * g(h + .088, .02) * ss(.012, .04, ax)); Q[:, 1] -= w * .004 * g(h + .05, .018) * g(ax - .04, .018)   # Wangen und Kieferlinie voller
            Q[:, 2] += v * laecheln * u * .0040 * g(ax - .027, .0135) * g(h + .069, .014); Q[:, 0] *= 1 - .1 * k * g(h + .069, .012) * g(ax, .03) * v   # Mundwinkel
            t = -h - .02; kurz = (.12 if fr else .05) * u * np.where(t < .083, np.maximum(0, t), .083 * ss(.083 + .05, .083, t)); Q[:, 2] += kurz * v
        return Q
    def koerper(s, haut, auge, braue, zone, glatt=14, **g):
        P, F, W, UV, N = s.raw['haut']; m, off = zone(P); m, off = m[s.weld], off[s.weld]; s.zone = zone; s.gform = g; s.kid = s.mat('#ffffff', 'koerper', haut=haut); Q = P + N * off[:, None]
        # bedeckte Stellen glätten: Stoff spannt über Muskeln hinweg
        k = (m >= 0) & (off >= .008); fw = s.weld[F]; E = np.concatenate([fw[:, [0, 1]], fw[:, [1, 2]], fw[:, [2, 0]]]); E = np.concatenate([E, E[:, ::-1]]); cn = np.bincount(E[:, 0], minlength=len(P)).astype(float)
        for _ in range(glatt):
            A = np.stack([np.bincount(E[:, 0], Q[E[:, 1], i], len(P)) for i in range(3)], 1) / np.maximum(cn, 1)[:, None]; A = A + N * .0004; Q = np.where((k & (cn > 0))[:, None], A, Q)
        Q = Q[s.weld]; G = s.gesichtsform(Q, True, **g); a_ = s.raw['auge'][0]; ez = (a_[:, 2].min() + a_[:, 2].max()) / 2; x_, h_ = np.abs(Q[:, 0]), (Q[:, 2] - ez) / (1 if s.body == 'w' else 1.08)
        from scipy.spatial import cKDTree; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
        pa = cKDTree(Q).query_pairs(3e-4, output_type='ndarray'); nk, lb = connected_components(coo_matrix((np.ones(len(pa)), (pa[:, 0], pa[:, 1])), (len(P), len(P))), directed=False); ew = np.unique(np.sort(lb[F][:, [0, 1, 1, 2, 2, 0]].reshape(-1, 2), 1), axis=0); ew = np.r_[ew, ew[:, ::-1]]; cz = np.maximum(1, np.bincount(ew[:, 0], minlength=nk)); mt = lambda V: np.stack([np.bincount(lb, V[:, i], nk) for i in range(V.shape[1])], 1) / np.bincount(lb)[:, None]
        wg = mt((.75 * ss(.0235, .031, x_) * ss(.078, .06, x_) * (ss(-.021, -.031, h_) if s.body == 'w' else ss(-.024, -.036, h_)) * ss(-.112, -.094, h_) * ss(.01, -.02, Q[:, 1]))[:, None]); Gk = mt(G)
        for i_ in range(16): Gk += (np.stack([np.bincount(ew[:, 0], Gk[ew[:, 1], i], nk) for i in range(3)], 1) / cz[:, None] - Gk) * wg * (.9 if i_ % 2 == 0 else -.93)   # Taubin: glättet, ohne die Wange schrumpfen zu lassen
        G = np.where(wg[lb] > 1e-4, Gk[lb], G)
        voll = (.0055 * np.exp(-((x_ - .046) / .024) ** 2 - ((h_ + .066) / .026) ** 2) if s.body == 'w' else .0042 * np.exp(-((x_ - .044) / .022) ** 2 - ((h_ + .066) / .025) ** 2)) * ss(.03, -.02, Q[:, 1]); sx = np.where(Q[:, 0] < 0, -1, 1); G[:, 0] += sx * voll * .62; G[:, 1] -= voll * .78   # Wangen rund statt hohl
        s.add(G, F, W, s.kid, None, UV, Q)
        P, F, W, UV, N = s.raw['auge']; s.add(s.gesichtsform(P, **g), F, W, auge, REF=P); P, F, W, UV, N = s.raw['braue']; Q2 = s.gesichtsform(P, braue=True, **g); k = s.braueteil[F].all(1); s.add(Q2, F[k], W, braue); s.wimpern(Q, **g)
    def wimpern(s, Q, **g):   # Wimpernkranz genau auf der Oberkante der sichtbaren Augenöffnung
        from mathutils.bvhtree import BVHTree
        fr = s.body == 'w'; H = BVHTree.FromPolygons(s.gesichtsform(Q, True, **g).tolist(), s.raw['haut'][1].astype(int).tolist()); A = s.gesichtsform(s.raw['auge'][0], **g); bv = BVHTree.FromPolygons(A.tolist(), s.raw['auge'][1].astype(int).tolist()); e = A[A[:, 0] > 0]; lo, hi = e.min(0), e.max(0); d = Vector((0, 1, 0)); m = s.mat('#241512', 'glatt', tex=.5); pts = []
        for x in np.linspace(lo[0], hi[0], 40):
            for z in np.arange(hi[2], lo[2], -.0005):
                o = Vector((x, -.3, z)); t, k = bv.ray_cast(o, d), H.ray_cast(o, d)
                if t[0] is not None and (k[0] is None or t[3] < k[3]): pts.append((x, min(t[0].y, k[0].y if k[0] else 9), z)); break
        p = np.array(pts); n = len(p); z = np.convolve(np.pad(p[:, 2], 3, 'edge'), np.ones(7) / 7, 'valid'); y = np.convolve(np.pad(p[:, 1], 3, 'edge'), np.ones(7) / 7, 'valid'); p = np.stack([p[:, 0], y - .0012, z + .0006], 1)[np.linspace(0, n - 1, 9).astype(int)]
        if fr: p = np.vstack([p, p[-1] + [.0055, .004, .0035]])
        for sg in (1, -1): s.rohr([(sg * a, b, c) for a, b, c in p], lambda v: (.0031 if fr else .0013) * math.sin(pi * min(1, .12 + v * .86)) ** .6 + .0003, m, 'head', 6, 14, .7, (0, -1, .3))
    def huelle(s, sel, off, m, wspec=None):   # Körperausschnitt nach außen versetzt (off: Zahl oder Funktion)
        P = s.bP; k = sel(P)[s.weld]; F = s.bF[k[s.bF].all(1)]; o = off(P) if callable(off) else np.full(len(P), off); used = np.unique(F); mp = -np.ones(len(P), int); mp[used] = np.arange(len(used))
        Q = P + s.bN * o[s.weld][:, None]; s.add(Q[used], mp[F], (s.w(Q[used], wspec) if wspec else s.bW[used] / s.bW[used].sum(1)[:, None]), m)
    def loft(s, rings, m, w, seg=18, a0=0, a1=2 * pi, X=(1, 0, 0), Z=(0, -1, 0), form=None, cap=False, dick=0):
        """Schlauch aus Ringen (mitte, rx, rz); Winkel 0 = Z-Richtung (vorn). form(a, v) -> (Faktor, Höhenversatz)"""
        X, Z = np.array(X, float), np.array(Z, float); a = np.linspace(a0, a1, seg + 1); P = []; UV = []; nr = len(rings)
        for k, (c, rx, rz) in enumerate(rings):
            v = k / (nr - 1); f, dz = form(a, v) if form else (1, 0); P.append(np.array(c, float) + X * (np.sin(a) * rx * f)[:, None] + Z * (np.cos(a) * rz * f)[:, None] + np.array([0, 0, 1]) * (dz * np.ones_like(a))[:, None]); UV.append(np.stack([(a - a0) / (a1 - a0), np.full_like(a, v)], 1))
        P = np.concatenate(P); UV = np.concatenate(UV); q = seg + 1; F = []
        for k in range(nr - 1):
            for i in range(seg): A, B, C, D = k * q + i, k * q + i + 1, (k + 1) * q + i, (k + 1) * q + i + 1; F += [(A, B, C), (B, D, C)]
        F = np.array(F)
        # Außenseite nach außen drehen
        c0 = np.mean([np.array(r[0], float) for r in rings], 0); n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); mid = P[F].mean(1); ax = np.array(rings[-1][0], float) - np.array(rings[0][0], float); al = np.linalg.norm(ax); r_ = mid - c0
        if al > 1e-6: r_ = r_ - ((r_ @ ax) / al ** 2)[:, None] * ax
        if (n * r_).sum() < 0: F = F[:, ::-1]
        if cap:
            for k, rev in ((0, 1), (nr - 1, 0)): P = np.vstack([P, P[k * q:(k + 1) * q].mean(0)]); UV = np.vstack([UV, [.5, k / (nr - 1)]]); c = len(P) - 1; F = np.vstack([F, [(k * q + i, k * q + i + 1, c) for i in range(seg)]])
        s.add(P, F, s.w(P, w), m, UV)
        if dick:   # Innenseite (Umhang, Mantel): zweite Lage nach innen
            nn = np.zeros_like(P); fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); [np.add.at(nn, F[:, i], fn) for i in range(3)]; nn /= np.linalg.norm(nn, axis=1)[:, None] + 1e-9
            s.add(P - nn * .006, F[:, ::-1], s.w(P, w), dick, UV)
    def kugel(s, c, r, m, w, seg=14, rings=9, v1=1, rot=None):   # Ellipsoid; v1 < 1 = Kuppel von oben
        r = np.array(r if np.ndim(r) else (r, r, r), float); P = []; UV = []
        for k in range(rings + 1):
            t = pi * v1 * k / rings
            for i in range(seg + 1): a = 2 * pi * i / seg; P.append((math.sin(t) * math.cos(a), math.sin(t) * math.sin(a), math.cos(t))); UV.append((i / seg, k / rings))
        P = np.array(P) * r; q = seg + 1; F = [f for k in range(rings) for i in range(seg) for f in ((k * q + i, (k + 1) * q + i, k * q + i + 1), (k * q + i + 1, (k + 1) * q + i, (k + 1) * q + i + 1))]
        if rot: P = P @ np.array(Matrix.Rotation(rot[0], 3, Vector(rot[1])).transposed())
        P = P + np.array(c); s.add(P, F, s.w(P, w), m, np.array(UV))
    def kasten(s, c, r, m, w, rot=None, rund=.35):   # abgerundeter Quader (Superellipsoid)
        r = np.array(r, float); seg, rings = 16, 8; P = []; UV = []; e = lambda v: math.copysign(abs(v) ** rund, v)
        for k in range(rings + 1):
            t = pi * k / rings
            for i in range(seg + 1): a = 2 * pi * i / seg; P.append((e(math.sin(t)) * e(math.cos(a)), e(math.sin(t)) * e(math.sin(a)), e(math.cos(t)))); UV.append((i / seg, k / rings))
        P = np.array(P) * r; q = seg + 1; F = [f for k in range(rings) for i in range(seg) for f in ((k * q + i, (k + 1) * q + i, k * q + i + 1), (k * q + i + 1, (k + 1) * q + i, (k + 1) * q + i + 1))]
        if rot: P = P @ np.array(Matrix.Rotation(rot[0], 3, Vector(rot[1])).transposed())
        P = P + np.array(c); s.add(P, F, s.w(P, w), m, np.array(UV))
    def rohr(s, pts, r, m, w, seg=7, n=None, flach=1, up=(0, 0, 1), spitz=False):
        """Strang entlang weicher Kurve; r: Zahl oder Funktion(v); flach < 1 = Band/Haarsträhne"""
        pts = np.array(pts, float); n = n or max(6, len(pts) * 3); t = np.linspace(0, len(pts) - 1, n); i = np.clip(t.astype(int), 0, len(pts) - 2); f = (t - i)[:, None]
        g = lambda k: pts[np.clip(k, 0, len(pts) - 1)]; p0, p1, p2, p3 = g(i - 1), g(i), g(i + 1), g(i + 2); C = .5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f ** 2 + (3 * p1 - p0 - 3 * p2 + p3) * f ** 3)
        T_ = np.gradient(C, axis=0); T_ /= np.linalg.norm(T_, axis=1)[:, None] + 1e-9; U = np.array(up, float) if np.ndim(up) == 1 else np.array(up); B = np.cross(T_, U); B /= np.linalg.norm(B, axis=1)[:, None] + 1e-9; N = np.cross(B, T_)
        v = np.linspace(0, 1, n); R = np.array([r(x) if callable(r) else r for x in v]); a = np.linspace(0, 2 * pi, seg + 1); P = (C[:, None] + B[:, None] * (np.cos(a)[None, :, None] * R[:, None, None]) + N[:, None] * (np.sin(a)[None, :, None] * R[:, None, None] * flach)).reshape(-1, 3)
        UV = np.stack(np.meshgrid(a / 2 / pi, v), -1).reshape(-1, 2); q = seg + 1; F = np.array([x for k in range(n - 1) for j in range(seg) for x in ((k * q + j, k * q + j + 1, (k + 1) * q + j), (k * q + j + 1, (k + 1) * q + j + 1, (k + 1) * q + j))])
        nrm = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); 
        if (nrm * (P[F].mean(1) - np.repeat(C[:-1], seg * 2, 0))).sum() < 0: F = F[:, ::-1]
        s.add(P, F, s.w(P, w), m, UV)
    def ring(s, c, r, d, m, w, rot=None, sx=1, seg=20):   # Reif (Schnalle, Brille)
        a = np.linspace(0, 2 * pi, seg + 1); b = np.linspace(0, 2 * pi, 7); A, Bb = np.meshgrid(a, b, indexing='ij'); P = np.stack([(r + d * np.cos(Bb)) * np.cos(A) * sx, d * np.sin(Bb), (r + d * np.cos(Bb)) * np.sin(A)], -1).reshape(-1, 3); q = 7
        F = [f for i in range(seg) for j in range(6) for f in ((i * q + j, i * q + j + 1, (i + 1) * q + j), (i * q + j + 1, (i + 1) * q + j + 1, (i + 1) * q + j))]; F = np.array(F); n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); cc = P[F].mean(1); rr = cc * [1, 0, 1]; rr = rr / (np.linalg.norm(rr, axis=1)[:, None] + 1e-9) * r
        if (n * (cc - rr)).sum() < 0: F = F[:, ::-1]
        if rot: P = P @ np.array(Matrix.Rotation(rot[0], 3, Vector(rot[1])).transposed())
        s.add(P + np.array(c), F, s.w(P + np.array(c), w), m)
    # Rumpfquerschnitt auf Höhe z: Mitte y, halbe Breite, halbe Tiefe
    def schnitt(s, z):
        q = s.bP[(np.abs(s.bP[:, 2] - z) < .025) & (np.abs(s.bP[:, 0]) < .23)]; y0, y1 = q[:, 1].min(), q[:, 1].max(); return (y0 + y1) / 2, np.abs(q[:, 0]).max(), (y1 - y0) / 2
    def rumpfring(s, z, f=.02): y, rx, ry = s.schnitt(z); return ((0, y, z), rx + f, ry + f)

    def fertig(s, out, TS=1536, kopf=1.0, render=None, max_tri=25000, volk=False):
        P = np.concatenate(s.P); F = np.concatenate(s.F); FM = np.concatenate(s.FM); W = np.concatenate(s.W); UV = np.concatenate(s.UV); SK = np.concatenate(s.SK); REF = np.concatenate(s.REF)
        FM_v = np.zeros(len(P), int); FM_v[F.ravel()] = np.repeat(FM, 3)
        # Kopf etwas größer (Zeichentrick-Verhältnis wie im Master Sheet)
        hw = np.clip(W[:, IX['head']] + 0, 0, 1); piv = s.J['head'] + [0, 0, .0]; P0 = P.copy(); P = P + (P - piv) * ((kopf - 1) * hw)[:, None]
        for o in list(bpy.data.objects): bpy.data.objects.remove(o)
        me = bpy.data.meshes.new('figur'); me.from_pydata(P.tolist(), [], F.tolist()); me.update(); ob = bpy.data.objects.new('figur', me); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
        for p in me.polygons: p.use_smooth = True
        L = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', L); lt = np.repeat(np.arange(len(F)), 3)
        sk = me.uv_layers.new(name='sk'); sk.data.foreach_set('uv', SK[L].ravel())
        at = me.color_attributes.new('dat', 'FLOAT_COLOR', 'CORNER'); at.data.foreach_set('color', np.concatenate([FM[lt][:, None] / 64, UV[L], np.ones((len(L), 1))], 1).ravel().astype(np.float32))
        rp = me.color_attributes.new('ruhe', 'FLOAT_COLOR', 'CORNER'); rp.data.foreach_set('color', np.concatenate([REF[L] * .25 + .5, np.ones((len(L), 1))], 1).ravel().astype(np.float32))
        nw = me.uv_layers.new(name='UVMap'); me.uv_layers.active = nw; nw.active_render = True
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.003); bpy.ops.object.mode_set(mode='OBJECT')
        # Texturfläche nach Wichtigkeit: Gesicht viel, Haare und Innenseiten wenig
        fak = np.array([m.get('tex', {'haar': .62, }.get(m['kind'], 1)) for m in s.M])[FM]; cz = REF[F].mean(1); fak = np.where((FM == s.kid) & (cz[:, 2] > s.J['neck'][2] + .06) & (cz[:, 1] < .02) & (np.abs(cz[:, 0]) < .1), 2.4, fak); uv = np.empty(len(me.loops) * 2, np.float32); nw = me.uv_layers['UVMap']; nw.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2) * fak[lt][:, None]; nw.data.foreach_set('uv', uv.ravel())
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin=.002, rotate=True); bpy.ops.object.mode_set(mode='OBJECT')
        mat = bpy.data.materials.new('nf'); mat.use_nodes = True; me.materials.append(mat); nt = mat.node_tree; ND = nt.nodes; LK = nt.links.new; ND.clear()
        ou = ND.new('ShaderNodeOutputMaterial'); em = ND.new('ShaderNodeEmission'); LK(em.outputs[0], ou.inputs[0]); tx = ND.new('ShaderNodeTexImage'); vc = ND.new('ShaderNodeVertexColor')
        st = ND.new('ShaderNodeTexImage'); st.image = s.tex; um = ND.new('ShaderNodeUVMap'); um.uv_map = 'sk'; LK(um.outputs[0], st.inputs[0])
        sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False; sc.render.bake.margin = 6; sc.view_settings.view_transform = 'Standard'
        if not sc.world: sc.world = bpy.data.worlds.new('w')
        sc.world.light_settings.distance = .12
        def bake(typ, name, smp=1, flt=True):
            im = bpy.data.images.new(name, TS, TS, float_buffer=flt); im.colorspace_settings.name = 'Non-Color'; tx.image = im; ND.active = tx; sc.cycles.samples = smp; bpy.ops.object.bake(type=typ, margin=6, use_clear=True); return np.array(im.pixels[:], np.float32).reshape(TS, TS, 4)[..., :3]
        LK(vc.outputs['Color'], em.inputs[0]); vc.layer_name = 'dat'; D = bake('EMIT', 'd'); vc.layer_name = 'ruhe'; R = (bake('EMIT', 'r') - .5) * 4
        LK(st.outputs['Color'], em.inputs[0]); S_ = bake('EMIT', 's'); AO = bake('AO', 'ao', 24)[..., 0]
        S_ = np.where(S_ <= .0031308, S_ * 12.92, 1.055 * np.clip(S_, 0, 1) ** (1 / 2.4) - .055)
        rng = np.random.default_rng(7)
        def nz(f, sd=0):   # weiches Rauschen im Raum
            q = R * f + sd * 7.3; i = np.floor(q).astype(int); t = q - i; t = t * t * (3 - 2 * t); h = lambda a, b, c: ((np.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453) % 1); g = lambda dx, dy, dz: h(i[..., 0] + dx, i[..., 1] + dy, i[..., 2] + dz); mx = lambda a, b, w: a + (b - a) * w
            return mx(mx(mx(g(0, 0, 0), g(1, 0, 0), t[..., 0]), mx(g(0, 1, 0), g(1, 1, 0), t[..., 0]), t[..., 1]), mx(mx(g(0, 0, 1), g(1, 0, 1), t[..., 0]), mx(g(0, 1, 1), g(1, 1, 1), t[..., 0]), t[..., 1]), t[..., 2])
        ID = np.round(D[..., 0] * 64).astype(int); kq = ID == s.kid
        if kq.any(): z_ = s.zone(R[kq])[0]; ID[kq] = np.where(z_ >= 0, z_, s.M[s.kid]['haut'])
        u, v = D[..., 1], D[..., 2]; C = np.zeros((TS, TS, 3)); Hh = np.zeros((TS, TS)); n1, n2, n3 = nz(14), nz(55, 1), nz(220, 2)
        for k, m in enumerate(s.M):
            q = ID == k
            if not q.any(): continue
            c = m['color'][None]; kd = m['kind']; a, b, e = n1[q], n2[q], n3[q]; Pq = R[q]; uq, vq = u[q], v[q]
            if kd == 'haut': t = S_[q]; lum = t @ [.3, .59, .11]; ref = np.median(lum[lum > .3]) if (lum > .3).any() else .5; f = np.clip(lum / ref, .55, 1.25); col = c * (.88 + .12 * f)[:, None]; hh = f * .06
            elif kd == 'haar': st_ = np.sin(uq * 2 * pi * 5) * .5 + .5; g = np.sin(uq * 90 + Pq[:, 2] * 8 + 0 * b) * .5 + .5; col = c * (.66 + .24 * st_ + .2 * g)[:, None]; hl = np.exp(-((vq - .3) / .12) ** 2) * m.get('glanz', .22); col = col + hl[:, None] * (c * .5 + .3); hh = st_ * .25 + g * .2
            elif kd == 'leder': col = c * (.78 + .34 * a + .2 * (e - .5))[:, None] + (ss(.66, .8, b) * .06)[:, None]; hh = e * .35 + b * .3
            elif kd == 'metall': col = c * (.72 + .5 * a + .12 * e)[:, None]; hh = b * .3
            elif kd == 'leucht': col = np.clip(c * (.9 + .4 * a)[:, None] + .08, 0, 1); hh = 0 * a
            elif kd == 'glatt': col = np.repeat(c, len(a), 0); hh = 0 * a
            else: wv = np.sin(Pq[:, 2] * 1500) * np.sin((Pq[:, 0] + Pq[:, 1]) * 1500); col = c * (.92 + .1 * a + .06 * e + .03 * wv)[:, None]; hh = e * .3 + b * .25
            if m.get('mal'): col, hh = m['mal'](col, hh, Pq, uq, vq, s)
            C[q] = col; Hh[q] = hh
        k_ao = .62 + .38 * np.clip(AO, 0, 1) ** .9; haut_ = np.isin(ID, [k for k, m in enumerate(s.M) if m['kind'] in ('haut', 'glatt')]); k_ao = np.where(haut_, .55 + .45 * k_ao, k_ao); e_ = s.raw['auge'][0]; mz = (R[..., 2] - (e_[:, 2].min() + e_[:, 2].max()) / 2) / (1 if s.body == 'w' else 1.08); mu = np.exp(-(np.maximum(0, np.abs(np.abs(R[..., 0]) - .028) - .008) / .012) ** 2 - ((mz + .072) / .024) ** 2) * (R[..., 1] < -.02) * (ID == s.M[s.kid].get('haut', -1)); k_ao = k_ao + (1 - k_ao) * mu; C = np.clip(C * np.where(haut_[..., None], k_ao[..., None] ** np.array([.55, 1.15, 1.35]), k_ao[..., None]), 0, 1)   # Schatten auf der Haut warm statt grau
        # Normalmap aus der Höhe (nur Feinheiten)
        gx = np.roll(Hh, -1, 1) - np.roll(Hh, 1, 1); gy = np.roll(Hh, -1, 0) - np.roll(Hh, 1, 0); same = (np.roll(ID, 1, 1) == ID) & (np.roll(ID, -1, 1) == ID) & (np.roll(ID, 1, 0) == ID) & (np.roll(ID, -1, 0) == ID); gx, gy = gx * same, gy * same; nm = np.stack([-gx * .55, -gy * .55, np.ones_like(gx)], -1); nm /= np.linalg.norm(nm, axis=-1)[..., None]
        def img(name, A, cs):
            im = bpy.data.images.new(name, TS, TS); im.colorspace_settings.name = cs; im.pixels.foreach_set(np.concatenate([A, np.ones((TS, TS, 1))], -1).astype(np.float32).ravel()); im.update(); im.pack(); return im
        if volk:   # Farbmaske für die Tönung im Spiel (vfig.js): Würfelecken 1 Haut, 2 Haar, 3 Oberteil, 4 Unterkleid, 5 Hose/Rock, 6 Borte, 0 feste Farbe
            EC = np.array([(0, 0, 0), (1, 0, 0), (0, 1, 0), (0, 0, 1), (1, 1, 0), (0, 1, 1), (1, 0, 1)], float); pl = np.array([m.get('pal', 0) for m in s.M] + [0] * 64); MK = EC[pl[np.clip(ID, 0, 63)]]
        ic, inn = img('farbe', C, 'sRGB'), img('normal', nm * .5 + .5, 'Non-Color')
        ND.clear(); ou = ND.new('ShaderNodeOutputMaterial'); pb = ND.new('ShaderNodeBsdfPrincipled'); LK(pb.outputs[0], ou.inputs[0]); pb.inputs['Roughness'].default_value = .72
        a_ = ND.new('ShaderNodeTexImage'); a_.image = ic; LK(a_.outputs[0], pb.inputs['Base Color']); b_ = ND.new('ShaderNodeTexImage'); b_.image = inn; nn = ND.new('ShaderNodeNormalMap'); LK(b_.outputs[0], nn.inputs['Color']); LK(nn.outputs[0], pb.inputs['Normal'])
        if volk: im_ = img('maske', MK, 'Non-Color'); [(i.scale(512, 512), i.pack()) for i in (im_, inn)]; c_ = ND.new('ShaderNodeTexImage'); c_.image = im_; LK(c_.outputs[0], pb.inputs['Emission Color']); pb.inputs['Emission Strength'].default_value = 1
        me.uv_layers.remove(me.uv_layers['sk'])
        for n in ('dat', 'ruhe'): me.color_attributes.remove(me.color_attributes[n])
        # Skelett
        ad = bpy.data.armatures.new('Skelett'); ar = bpy.data.objects.new('Skelett', ad); bpy.context.collection.objects.link(ar); bpy.context.view_layer.objects.active = ar; bpy.ops.object.mode_set(mode='EDIT'); J = dict(s.J); top = P[W[:, IX['head']] > .5][:, 2].max()
        kid = {'root': 'hips', 'hips': 'spine', 'spine': 'spineb', 'spineb': 'chest', 'chest': 'neck', 'neck': 'head'}
        for w in ('left', 'right'): kid.update({w + a: w + b for a, b in (('Shoulder', 'Arm'), ('Arm', 'Elbow'), ('Elbow', 'Wrist'), ('Leg', 'Knee'), ('Knee', 'Ankle'), ('Ankle', 'Toe'))}); kid.update({'umhang1': 'umhang2', 'umhang2': 'umhang3'} if 'umhang1' in J else {})
        for n in [n for n in BN if n in J]:
            b = ad.edit_bones.new(n); b.head = J[n]; k = kid.get(n); d = J[k] - J[n] if k else np.array({'head': (0, 0, .15), 'umhang3': (0, .02, -.15)}.get(n, (0, -.05, 0) if 'Toe' in n else (.08 if n[0] == 'l' else -.08, 0, 0))); b.tail = J[n] + (d if np.linalg.norm(d) > .01 else [0, 0, .05])
            if n in PAR: b.parent = ad.edit_bones[PAR[n]]
        b = ad.edit_bones.new('scheitel'); b.parent = ad.edit_bones['head']; hh_ = (s.H - s.J['head'][2]) * kopf + s.J['head'][2]; b.head = (0, 0, hh_ / 1.07); b.tail = (0, 0, hh_ / 1.07 + .05)   # Bezug für die Größe in vfig.js
        bpy.ops.object.mode_set(mode='OBJECT')
        o4 = np.argsort(-W, 1)[:, 4:]; np.put_along_axis(W, o4, 0, 1); W[W < .01] = 0; W /= W.sum(1)[:, None]
        for i, n in enumerate(BN):
            if n not in J: continue
            g = ob.vertex_groups.new(name=n)
            for j in np.nonzero(W[:, i])[0]: g.add([int(j)], float(W[j, i]), 'REPLACE')
        if len(F) > max_tri:   # fürs Handy ausdünnen, Gesicht und Hände bleiben fein
            g = ob.vertex_groups.new(name='fein'); pz = P[:, 2]; fein = (W[:, IX['head']] > .9) & (FM_v == s.kid); g.add([int(i) for i in np.nonzero(~fein)[0]], 1.0, 'REPLACE'); bpy.context.view_layer.objects.active = ob
            d = ob.modifiers.new('d', 'DECIMATE'); d.ratio = max_tri / len(F); d.vertex_group = 'fein'; bpy.ops.object.modifier_apply(modifier='d'); ob.vertex_groups.remove(ob.vertex_groups['fein']); F = np.zeros((sum(len(p.vertices) - 2 for p in ob.data.polygons), 3))
        ob.parent = ar; ob.modifiers.new('a', 'ARMATURE').object = ar
        for o in bpy.data.objects: o.select_set(True)
        bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_animations=False, export_vertex_color='NONE', export_image_format='JPEG', export_jpeg_quality=88, export_skins=True)
        from klein import klein; klein(out)
        print(os.path.basename(out), len(F), 'Dreiecke', os.path.getsize(out) // 1024, 'KB')
        if render:
            if volk:   # Vorschau mit Beispielfarben
                q = np.array([[1, 1, 1]] + [lin(h) for h in volk]); im_ = img('vorschau', np.clip(C * q[pl[np.clip(ID, 0, 63)]], 0, 1), 'sRGB'); a_.image = im_; pb.inputs['Emission Strength'].default_value = 0
            s.foto(ar, render)
    def foto(s, ar, f):
        from PIL import Image
        bpy.context.view_layer.objects.active = ar; bpy.ops.object.mode_set(mode='POSE'); 
        for n, g in (('leftArm', 66), ('rightArm', -66), ('leftElbow', 8), ('rightElbow', -8)):   # Arme locker hängen lassen
            pb = ar.pose.bones[n]; bpy.context.view_layer.update(); m = pb.matrix.copy(); h = m.translation.copy(); pb.matrix = Matrix.Translation(h) @ Matrix.Rotation(math.radians(g), 4, 'Y') @ Matrix.Translation(-h) @ m
        bpy.ops.object.mode_set(mode='OBJECT'); sc = bpy.context.scene; sc.cycles.samples = 20; sc.render.resolution_x = 460; sc.render.resolution_y = 860
        w = sc.world; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.75, .8, .9, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .9
        l = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); l.data.energy = 3; l.rotation_euler = (.9, .15, .5); sc.collection.objects.link(l); cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); cam.data.type = 'ORTHO'; cam.data.ortho_scale = 2.12; sc.collection.objects.link(cam); sc.camera = cam; R = []
        for az in (0, .7, pi / 2, pi): cam.location = (math.sin(az) * 6, -math.cos(az) * 6, .98); cam.rotation_euler = (pi / 2, 0, az); sc.render.filepath = f; bpy.ops.render.render(write_still=True); R.append(Image.open(f).convert('RGB').copy())
        cam.data.ortho_scale = .62; cam.location = (math.sin(.35) * 6, -math.cos(.35) * 6, s.hc[2] + .02); cam.rotation_euler = (pi / 2, 0, .35); bpy.ops.render.render(write_still=True); R.append(Image.open(f).convert('RGB').copy())
        S = Image.new('RGB', (460 * 5, 860)); [S.paste(r, (i * 460, 0)) for i, r in enumerate(R)]; S.save(f)

if __name__ == '__main__':
    sys.path.insert(0, HERE); import leute
    if sys.argv[1][:3] in ('vk_', 'vg_'):
        import volk, gegner; b = getattr(gegner, sys.argv[1])(sys.modules['__main__']); b.fertig(sys.argv[2], TS=1024, kopf=b.kopf, render=sys.argv[3] if len(sys.argv) > 3 else None, max_tri=12000, volk=b.farben); sys.exit()
    import gaeste; b = getattr(gaeste, sys.argv[1])(sys.modules['__main__']); b.fertig(sys.argv[2], kopf=b.kopf, render=sys.argv[3] if len(sys.argv) > 3 else None)
