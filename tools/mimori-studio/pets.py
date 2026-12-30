#!/usr/bin/env python3
"""Plapperpfoten: baut die vier Mimoris als glatte Figuren aus Distanzfeldern (SDF) und schreibt mimori/assets/pets/<art>.bin.
Aufruf: python pets.py <Ausgabeordner>   (braucht numpy, scikit-image)
Format: uint32 Laenge des JSON-Kopfs, JSON-Kopf (auf 4 Byte aufgefuellt), danach die Felder in der Reihenfolge aus head.attrs."""
import sys, json, struct, os
import numpy as np
from skimage.measure import marching_cubes

V = np.array
def ell(c, r):
    c, r = V(c, float), V(r, float)
    def f(p):
        q = p - c; k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / (r * r), axis=-1)
        return np.where(k1 < 1e-6, -r.min(), k0 * (k0 - 1) / np.maximum(k1, 1e-6))
    return f
def cone(a, b, ra, rb, flat=(1, 1, 1)):
    a, b, s = V(a, float), V(b, float), V(flat, float)
    def f(p):
        # flat staucht den Querschnitt (Ohren, Fluegel)
        ab = b - a; t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1); q = (p - a - t[..., None] * ab) / s
        return (np.linalg.norm(q, axis=-1) - (ra + (rb - ra) * t)) * s.min()
    return f
def smin(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k * .25

BONES = ['root', 'body', 'head', 'earL1', 'earL2', 'earR1', 'earR2', 'armL1', 'armL2', 'armR1', 'armR2', 'legL', 'legR', 'tail1', 'tail2', 'tail3', 'wingL', 'wingR']
PARENT = [-1, 0, 1, 2, 3, 2, 5, 1, 7, 1, 9, 1, 1, 1, 13, 14, 1, 1]
def both(fn):
    return [x for s in (1, -1) for x in fn(s, 'L' if s > 0 else 'R')]
def bez(pts, n):
    P = V(pts, float); t = np.linspace(0, 1, n + 1)[:, None]
    return (1 - t) ** 2 * P[0] + 2 * t * (1 - t) * P[1] + t * t * P[2]

# prim = (bone, sdf, blend); paint = (zone, sdf, soft) – Zonen: 0 Bauch hell, 1 Akzent, 2 dunkel, 3 Spezial (Horn, Panzer)
def limb(s, n, sh, el, ha, r0, r1, r2, legx, foot):
    sg = lambda v: (s * v[0], v[1], v[2])
    return [('arm%s1' % n, cone(sg(sh), sg(el), r0, r1), .10), ('arm%s2' % n, cone(sg(el), sg(ha), r1, r2), .06),
            ('leg' + n, cone((s * legx, .42, .0), (s * legx, .20, .04), .22, .19), .14), ('leg' + n, ell((s * legx, .15, .15), foot), .08)]

def tail(pts, rad):
    P = bez(pts, 6); out = []
    for i in range(6): out.append(('tail%d' % (i // 2 + 1), cone(P[i], P[i + 1], rad(i / 6), rad((i + 1) / 6)), .10))
    return out, P

def fluffi():
    pr = [('body', ell((0, .70, 0), (.50, .56, .45)), .1), ('body', ell((0, .58, .05), (.53, .46, .48)), .15),
          ('head', ell((0, 1.62, .03), (.74, .62, .60)), .16), ('head', ell((0, 1.44, .14), (.68, .44, .52)), .2), ('head', ell((0, 1.40, .52), (.24, .17, .16)), .2)]
    pr += both(lambda s, n: [('ear%s1' % n, cone((s * .30, 2.08, -.02), (s * .40, 2.62, -.06), .17, .205, (1, 1, .55)), .10), ('ear%s2' % n, cone((s * .40, 2.62, -.06), (s * .50, 3.10, -.02), .205, .125, (1, 1, .55)), .05)]
              + limb(s, n, (.42, 1.00, .06), (.60, .76, .20), (.60, .58, .36), .15, .145, .15, .28, (.19, .15, .33)))
    pr += [('tail1', ell((0, .50, -.52), (.23, .23, .22)), .05)]
    pa = [(0, ell((0, .66, .42), (.36, .44, .30)), .05), (0, ell((0, 1.38, .60), (.34, .22, .28)), .06), (0, ell((0, .50, -.62), (.3, .3, .24)), .06)]
    pa += both(lambda s, n: [(1, cone((s * .32, 2.14, .14), (s * .48, 2.98, .12), .115, .085, (1, 1, 1.2)), .03), (0, ell((s * .28, .06, .34), (.24, .12, .24)), .04)])
    J = dict(body=(0, .45, 0), head=(0, 1.12, 0), ear1=(.30, 2.06, -.03), ear2=(.40, 2.62, -.06), arm1=(.42, 1.0, .06), arm2=(.60, .76, .20), leg=(.28, .42, 0), tail=[(0, .5, -.36), (0, .5, -.5), (0, .5, -.6)])
    return pr, pa, J, dict(eye=(.305, 1.66, .50), eyeR=.215, nose=(0, 1.47, .70), noseR=(.065, .045, .04), mouth=(0, 1.33), mw=.30, furl=.105, top=2.20, headR=.70)

def nubbi():
    pr = [('body', ell((0, .66, 0), (.62, .54, .54)), .1), ('body', ell((0, .52, .06), (.66, .42, .56)), .15),
          ('head', ell((0, 1.50, .04), (.78, .56, .60)), .16), ('head', ell((0, 1.36, .20), (.70, .40, .50)), .2), ('head', ell((0, 1.36, .58), (.32, .20, .18)), .16)]
    pr += both(lambda s, n: [('ear%s1' % n, ell((s * .56, 1.94, -.04), (.17, .17, .11)), .06), ('ear%s2' % n, ell((s * .59, 2.02, -.04), (.13, .13, .09)), .05)]
              + limb(s, n, (.52, .92, .10), (.70, .70, .26), (.62, .54, .46), .165, .16, .165, .34, (.25, .13, .36)))
    t, P = tail([(0, .36, -.42), (0, .10, -.95), (0, .42, -1.42)], lambda t: .22 - .05 * t); pr += t
    pr += [('body', ell((0, .78, -.36), (.56, .54, .34)), .02)]
    pa = [(0, ell((0, .62, .50), (.44, .42, .32)), .05), (0, ell((0, 1.32, .66), (.42, .27, .30)), .06), (3, ell((0, .80, -.52), (.60, .56, .36)), .02)]
    pa += both(lambda s, n: [(1, ell((s * .59, 1.98, .07), (.10, .10, .09)), .03), (1, ell((s * .34, .06, .36), (.29, .11, .28)), .04)])
    pa += [(1, ell(P[6], (.3, .3, .34)), .08)]
    J = dict(body=(0, .40, 0), head=(0, 1.06, 0), ear1=(.52, 1.84, -.04), ear2=(.58, 1.98, -.04), arm1=(.52, .92, .10), arm2=(.70, .70, .26), leg=(.34, .40, 0), tail=[P[0], P[2], P[4]])
    return pr, pa, J, dict(eye=(.325, 1.57, .52), eyeR=.19, nose=(0, 1.46, .76), noseR=(.10, .065, .05), mouth=(0, 1.31), mw=.34, furl=.07, top=2.02, headR=.74)

def foxi():
    pr = [('body', ell((0, .72, 0), (.44, .56, .40)), .1), ('body', ell((0, .56, .03), (.47, .42, .43)), .15),
          ('head', ell((0, 1.60, .02), (.72, .56, .56)), .16), ('head', ell((0, 1.42, .14), (.66, .36, .48)), .2), ('head', cone((0, 1.42, .44), (0, 1.40, .76), .22, .12), .16)]
    pr += both(lambda s, n: [('head', ell((s * .60, 1.42, .05), (.22, .18, .20)), .16), ('ear%s1' % n, cone((s * .40, 1.98, -.03), (s * .50, 2.34, -.06), .25, .15, (1, 1, .5)), .10), ('ear%s2' % n, cone((s * .50, 2.34, -.06), (s * .57, 2.66, -.06), .15, .035, (1, 1, .5)), .05)]
              + limb(s, n, (.37, 1.00, .06), (.54, .78, .20), (.53, .58, .36), .13, .125, .135, .24, (.165, .14, .30)))
    t, P = tail([(0, .42, -.34), (.55, .15, -1.10), (.72, 1.35, -1.02)], lambda t: .13 + .24 * np.sin(np.pi * min(t * .95 + .02, 1)) ** .8 - .04 * t); pr += t
    pa = [(0, ell((0, .82, .36), (.33, .40, .28)), .05), (0, ell((0, 1.30, .58), (.40, .22, .42)), .05), (0, ell(P[6], (.36, .42, .36)), .09)]
    pa += both(lambda s, n: [(0, ell((s * .58, 1.36, .22), (.26, .17, .24)), .05), (1, cone((s * .42, 2.04, .13), (s * .53, 2.46, .06), .11, .045, (1, 1, 1)), .03), (2, ell((s * .57, 2.72, -.06), (.17, .24, .17)), .05), (2, ell((s * .24, .08, .2), (.25, .22, .36)), .06), (2, ell((s * .55, .60, .36), (.2, .2, .2)), .05)])
    J = dict(body=(0, .45, 0), head=(0, 1.12, 0), ear1=(.40, 1.94, -.03), ear2=(.50, 2.32, -.06), arm1=(.37, 1.0, .06), arm2=(.54, .78, .20), leg=(.24, .42, 0), tail=[P[0], P[2], P[4]])
    return pr, pa, J, dict(eye=(.30, 1.62, .46), eyeR=.20, nose=(0, 1.485, .865), noseR=(.075, .055, .05), mouth=(0, 1.315), mw=.27, furl=.10, top=2.10, headR=.66)

def drachi():
    pr = [('body', ell((0, .70, 0), (.52, .56, .46)), .1), ('body', ell((0, .56, .05), (.56, .44, .50)), .15),
          ('head', ell((0, 1.64, .0), (.70, .58, .58)), .16), ('head', ell((0, 1.42, .34), (.54, .30, .42)), .22)]
    pr += both(lambda s, n: [('head', ell((s * .19, 1.55, .70), (.09, .07, .08)), .08), ('ear%s1' % n, cone((s * .34, 2.08, -.10), (s * .46, 2.36, -.20), .125, .085), .05), ('ear%s2' % n, cone((s * .46, 2.36, -.20), (s * .50, 2.60, -.16), .085, .025), .03)]
              + limb(s, n, (.43, 1.00, .08), (.60, .78, .22), (.57, .60, .38), .14, .135, .145, .29, (.20, .15, .32))
              + [('wing' + n, cone((s * .22, 1.02, -.36), (s * .78, 1.42, -.56), .075, .06, (1, 1, .8)), .05), ('wing' + n, cone((s * .74, 1.38, -.55), (s * .92, .98, -.60), .055, .035, (1, 1, .8)), .05), ('wing' + n, cone((s * .60, 1.26, -.52), (s * .66, .86, -.58), .05, .035, (1, 1, .8)), .05),
                 ('wing' + n, ell((s * .56, 1.12, -.52), (.34, .24, .045)), .06)])
    t, P = tail([(0, .36, -.36), (-.30, .02, -1.05), (-.62, .55, -1.20)], lambda t: .24 - .17 * t); pr += t
    pr += [('tail3', cone(P[6] + V([0, -.04, 0]), P[6] + V([-.05, .28, -.04]), .13, .02, (1, 1, .55)), .05)]
    pr += [('head', cone((0, 2.14, -.16), (0, 2.34, -.26), .10, .03, (.7, 1, 1)), .05), ('head', cone((0, 1.92, -.44), (0, 2.06, -.62), .10, .03, (.7, 1, 1)), .05), ('body', cone((0, 1.02, -.40), (0, 1.10, -.60), .09, .025, (.7, 1, 1)), .05), ('body', cone((0, .72, -.44), (0, .76, -.66), .09, .025, (.7, 1, 1)), .05)]
    pa = [(0, ell((0, .64, .44), (.38, .50, .30)), .03), (0, ell((0, 1.30, .60), (.46, .20, .34)), .05), (1, ell(P[6] + V([-.02, .14, -.02]), (.24, .24, .2)), .03)]
    pa += both(lambda s, n: [(3, cone((s * .37, 2.17, -.13), (s * .50, 2.62, -.16), .15, .1), .015), (1, ell((s * .62, 1.08, -.50), (.36, .24, .12)), .04)])
    pa += [(1, cone((0, 2.24, -.22), (0, 2.40, -.28), .09, .08), .02), (1, cone((0, 1.99, -.54), (0, 2.1, -.66), .09, .08), .02), (1, cone((0, 1.06, -.52), (0, 1.12, -.64), .08, .08), .02), (1, cone((0, .74, -.55), (0, .77, -.7), .08, .08), .02)]
    J = dict(body=(0, .45, 0), head=(0, 1.12, 0), ear1=(.34, 2.06, -.10), ear2=(.46, 2.36, -.20), arm1=(.43, 1.0, .08), arm2=(.60, .78, .22), leg=(.29, .42, 0), tail=[P[0], P[2], P[4]])
    return pr, pa, J, dict(eye=(.30, 1.72, .455), eyeR=.21, nose=None, noseR=(.05, .04, .03), nostril=(.17, 1.585, .765), mouth=(0, 1.36), mw=.38, furl=.03, top=2.18, headR=.68, wing=(.22, 1.02, -.36))

def build(name, fn, out, res=.045):
    prims, paints, J, F = fn()
    def field(p, parts=False):
        d = None; per = {}
        for b, f, k in prims:
            x = f(p); per[b] = np.minimum(per[b], x) if b in per else x
            d = x if d is None else smin(d, x, max(k, .02))
        # Augenhoehlen leicht eindruecken, damit die Augen sitzen
        for s in (1, -1):
            e = V([s * F['eye'][0], F['eye'][1], F['eye'][2]]); q = np.linalg.norm(p - e, axis=-1) - F['eyeR'] * .86
            h = np.maximum(.05 - np.abs(d + q), 0) / .05; d = np.maximum(d, -q) + h * h * .05 * .25
        d = np.maximum(d, -(p[..., 1] - .0))
        return (d, per) if parts else d
    lo, hi = V([-1.25, -.08, -1.75]), V([1.25, 3.4, 1.25]); n = np.ceil((hi - lo) / res).astype(int)
    ax = [lo[i] + np.arange(n[i]) * res for i in range(3)]
    vol = np.empty(n, np.float32)
    for i, x in enumerate(ax[0]):
        Y, Z = np.meshgrid(ax[1], ax[2], indexing='ij'); vol[i] = field(np.stack([np.full_like(Y, x), Y, Z], -1))
    v, f, _, _ = marching_cubes(vol, 0, spacing=(res,) * 3); v = v + lo
    def grad(p, e=.004):
        g = np.stack([field(p + V(o) * e) - field(p - V(o) * e) for o in ((1, 0, 0), (0, 1, 0), (0, 0, 1))], -1)
        return g / np.maximum(np.linalg.norm(g, axis=-1, keepdims=True), 1e-9)
    for _ in range(3):  # Netz glaetten und zurueck auf die Flaeche ziehen
        s = np.zeros_like(v); c = np.zeros(len(v))
        for a, b in ((0, 1), (1, 2), (2, 0)):
            np.add.at(s, f[:, a], v[f[:, b]]); np.add.at(c, f[:, a], 1)
        v = v * .5 + .5 * s / c[:, None]; v = v - grad(v) * field(v)[:, None]
    nrm = grad(v, .012)
    tri = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    if (tri * nrm[f[:, 0]]).sum() < 0: f = f[:, ::-1]
    _, per = field(v, True)
    W = np.zeros((len(v), len(BONES)))
    for b, d in per.items(): W[:, BONES.index(b)] = np.exp(-np.clip(d, -.02, 9) / .055)
    # Ohren/Schwanz nur in der Naehe ihrer Wurzel mit dem Kopf mischen
    W /= W.sum(1, keepdims=True); idx = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, idx, 1); w /= w.sum(1, keepdims=True)
    col = np.zeros((len(v), 4))
    for z, g, soft in paints:
        a = 1 / (1 + np.exp(np.clip(g(v) / soft * 3, -30, 30))); col *= (1 - a)[:, None]; col[:, z] += a
    # Fell-Laenge: 0 an Augen, Nase, Maul, Innenohr, Horn/Panzer, Sohlen
    L = np.ones(len(v))
    for s in (1, -1):
        e = V([s * F['eye'][0], F['eye'][1], F['eye'][2]]); L *= np.clip((np.linalg.norm(v - e, axis=-1) - F['eyeR'] * 1.08) / .10, 0, 1)
    if F['nose']: L *= np.clip((np.linalg.norm((v - V(F['nose'])) / V([1.2, 1, 1]), axis=-1) - .07) / .09, 0, 1)
    m = V([0, F['mouth'][1], 0]); front = v[:, 2] > .35
    q = np.abs(v - m + V([0, .07, 0])) / V([F['mw'] * .84, .24, 1]); r = np.sqrt(q[:, 0] ** 2 + q[:, 1] ** 2)
    L = np.where(front, L * (.12 + .88 * np.clip((r - .75) / .55, 0, 1)), L)
    ear = W[:, [3, 4, 5, 6]].sum(1); L *= 1 - .85 * np.clip(col[:, 1] * ear * 1.5, 0, 1); L *= 1 - .97 * np.clip(col[:, 3], 0, 1)
    L *= 1 - .55 * W[:, [8, 10, 11, 12]].sum(1); L *= np.clip(v[:, 1] / .10, 0, 1) * .8 + .2
    if name == 'foxi': L *= 1 + .9 * W[:, [13, 14, 15]].sum(1)
    if name == 'fluffi': L *= 1 + .7 * W[:, 13]
    # Verdeckung (AO) direkt aus dem Distanzfeld
    ao = np.ones(len(v))
    for h in (.06, .14, .28, .45): ao -= .30 * np.clip(h - field(v + nrm * h), 0, None) / h * .8
    ao = np.clip(ao, .25, 1) * (.72 + .28 * np.clip(v[:, 1] / .5, 0, 1))
    # Fell-UV: Wuerfelprojektion, Naht-Ecken doppelt (im Fell unsichtbar)
    fn_ = np.abs(nrm[f].mean(1)).argmax(1); key = f * 3 + fn_[:, None]; uq, inv = np.unique(key, return_inverse=True); vi = uq // 3; axis = uq % 3
    p = v[vi]; uv = np.where((axis == 0)[:, None], p[:, [2, 1]], np.where((axis == 1)[:, None], p[:, [0, 2]], p[:, [0, 1]]))
    F2 = inv.reshape(-1, 3)
    # Maul-Gitter auf die Schnauze projizieren
    mw = F['mw'] * 1.25; N = 25; gx, gy = np.meshgrid(np.linspace(-1, 1, N), np.linspace(-1, 1, N)); P = np.stack([gx.ravel() * mw, F['mouth'][1] + gy.ravel() * mw * .8, np.full(N * N, 1.2)], -1)
    for _ in range(90): P[:, 2] -= np.clip(field(P), -.02, .05) * .8
    mn = grad(P, .03); P = P + mn * .012
    mi = [[a, a + 1, a + N, a + 1, a + N + 1, a + N] for a in (r * N + c for r in range(N - 1) for c in range(N - 1))]
    j = lambda k, s=1: [s * J[k][0], J[k][1], J[k][2]]
    wing = F.get('wing', (.25, 1.0, -.35)); T = [list(map(float, x)) for x in J['tail']]
    joints = [[0, 0, 0], j('body'), j('head'), j('ear1'), j('ear2'), j('ear1', -1), j('ear2', -1), j('arm1'), j('arm2'), j('arm1', -1), j('arm2', -1), j('leg'), j('leg', -1), *T, [wing[0], wing[1], wing[2]], [-wing[0], wing[1], wing[2]]]
    S = 32767 / 4
    attrs = [('position', 'i16', 3, (p * S).round().astype('<i2'), 4 / 32767), ('uv', 'i16', 2, (uv * S).round().astype('<i2'), 4 / 32767), ('normal', 'i8', 4, np.c_[(nrm[vi] * 127).round(), np.zeros(len(vi))].astype('i1'), 1),
             ('zone', 'u8', 4, (col[vi] * 255).round().astype('u1'), 1), ('fur', 'u8', 4, np.c_[np.clip(L[vi] / 2, 0, 1) * 255, ao[vi] * 255, np.zeros((len(vi), 2))].round().astype('u1'), 1),
             ('skinIndex', 'u8', 4, idx[vi].astype('u1'), 1), ('skinWeight', 'u8', 4, (w[vi] * 255).round().astype('u1'), 1),
             ('index', 'u16' if len(vi) < 65536 else 'u32', 1, F2.astype('<u2' if len(vi) < 65536 else '<u4').ravel(), 1),
             ('mouthPos', 'f32', 3, P.astype('<f4'), 1), ('mouthUv', 'f32', 2, np.stack([gx.ravel(), gy.ravel()], -1).astype('<f4'), 1), ('mouthNrm', 'f32', 3, mn.astype('<f4'), 1), ('mouthIdx', 'u16', 1, V(mi).astype('<u2').ravel(), 1)]
    blob, meta = b'', []
    for n_, t, c, a, sc in attrs:
        b = a.tobytes(); meta.append(dict(n=n_, t=t, c=c, o=len(blob), l=a.size, s=sc)); blob += b + b'\0' * (-len(b) % 4)
    face = {k: F[k] for k in F}; face['mouthScale'] = [mw, mw * .8]
    head = json.dumps(dict(name=name, bones=BONES, parent=PARENT, joints=[[round(float(c), 4) for c in x] for x in joints], face=face, attrs=meta)).encode(); head += b' ' * (-len(head) % 4)
    os.makedirs(out, exist_ok=True); open(f'{out}/{name}.bin', 'wb').write(struct.pack('<I', len(head)) + head + blob)
    print(name, len(vi), 'Ecken', len(F2), 'Dreiecke', round((len(head) + len(blob)) / 1024), 'KB', 'Hoehe', round(v[:, 1].max(), 2))

if __name__ == '__main__':
    out = sys.argv[1]; which = sys.argv[2:] or ['fluffi', 'nubbi', 'foxi', 'drachi']
    from multiprocessing import Pool
    with Pool(4) as p: p.starmap(build, [(w, globals()[w], out) for w in which])
