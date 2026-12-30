"""Pestwacht · Backen: Atlas packen, Werkstoffe je Bildpunkt berechnen (Farbe, Relief, Rauheit, Metall, Verschattung), GLB schreiben."""
import io, json, struct, numpy as np, os
from PIL import Image, ImageFilter
from stoff import *
TX = os.environ.get('TEXDATEN', '/tmp/a')
def img(f, s=512, mode='RGB'): return np.asarray(Image.open(f).convert(mode).resize((s, s), Image.LANCZOS), float) / 255
E_ = TX + '/env/package/asset/'; F_ = TX + '/tex/'
SRC = dict(leinen=(F_ + 'fabric.linen_0.png', F_ + 'fabric.linen_1.png'), wolle=(F_ + 'floor.carpet-wool_0.png', F_ + 'floor.carpet-wool_1.png'), cord=(E_ + 'Fabric026_2K-JPG/Fabric026_2K_Color.jpg', E_ + 'Fabric026_2K-JPG/Fabric026_2K_Normal.jpg'),
           leder=(F_ + 'fabric.leather_0.png', F_ + 'fabric.leather_1.png'), metall=(E_ + 'Metal009_2K-JPG/Metal009_2K_Color.jpg', E_ + 'Metal009_2K-JPG/Metal009_2K_Normal.jpg'), holz=(E_ + 'Wood027_2K-JPG/Wood027_2K_Color.jpg', E_ + 'Wood027_2K-JPG/Wood027_2K_Normal.jpg'),
           rost=(F_ + 'floor.concrete_0.png', F_ + 'floor.concrete_1.png'), stein=(E_ + 'rock_05_2k_jpg/rock_05_diff_2k.jpg', E_ + 'rock_05_2k_jpg/rock_05_nor_2k.jpg'))
_c = {}
def tex(n):
    if n not in _c:
        a = img(SRC[n][0]); g = a.mean(2); g = (g - g.mean()) / (g.std() + 1e-6); _c[n] = (a, g)
    return _c[n]
def samp(im, u, v):
    h, w = im.shape[:2]; x = (u % 1) * w - .5; y = (v % 1) * h - .5; x0 = np.floor(x).astype(int); y0 = np.floor(y).astype(int); fx = x - x0; fy = y - y0
    if im.ndim == 3: fx = fx[:, None]; fy = fy[:, None]
    g = lambda a, b: im[b % h, a % w]; return (g(x0, y0) * (1 - fx) + g(x0 + 1, y0) * fx) * (1 - fy) + (g(x0, y0 + 1) * (1 - fx) + g(x0 + 1, y0 + 1) * fx) * fy
def tri(im, P, N, sc):
    b = np.abs(N) ** 4; b /= b.sum(1, keepdims=True); p = P * sc; r = 0
    for k, (i, j) in enumerate(((2, 1), (0, 2), (0, 1))): s = samp(im, p[:, i], p[:, j]); r = r + s * (b[:, k, None] if im.ndim == 3 else b[:, k])
    return r
# Rauschen
_n = np.random.default_rng(3).random((64, 64)); _n2 = np.asarray(Image.fromarray((_n * 255).astype('u1')).resize((512, 512), Image.BICUBIC), float) / 255
def noise(P, N, sc, o=4):
    r = 0; a = .5
    for k in range(o): r = r + a * (tri(_n2, P + k * 3.7, N, sc / 8 * 2 ** k) - .5); a *= .5
    return r * 2
def hexc(h): h = h.lstrip('#'); return (np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)]) / 255) ** 1

def mat_cloth(c, P, N, uv, o):
    t, g = tex(o.get('tex', 'wolle')); s = o.get('sc', .55); q = tri(g, P, N, s); n = noise(P, N, .9); w = noise(P, N, .25)
    col = hexc(o['col']) * (1 + .13 * q + .28 * n + .22 * w)[:, None]; H = q * .003 + n * .012
    if 'trim' in o: k = (uv[:, 1] > 1 - o.get('trimw', .09)) | (uv[:, 1] < o.get('trimtop', 0)); col[k] = (hexc(o['trim']) * (1 + .2 * q + .2 * n)[:, None])[k]; H = H + k * .012
    if 'muster' in o:
        a, b = uv[:, 0] * o['muster'], uv[:, 1] * o['muster'] / o.get('asp', 1); k = (np.minimum(abs((a + b) % 1 - .5), abs((a - b) % 1 - .5)) < .035); col = col * np.where(k, .72, 1)[:, None]; H = H - k * .012 + .02 * (np.minimum(abs((a + b) % 1 - .5), abs((a - b) % 1 - .5)))
    return col, np.full(len(P), .93) - .04 * q, np.zeros(len(P)), H
def mat_leather(c, P, N, uv, o):
    t, g = tex('leder'); q = tri(g, P, N, .5); n = noise(P, N, 1.2); w = noise(P, N, .3); cr = np.clip(1 - abs(noise(P + 9, N, .8)) * 9, 0, 1)
    col = hexc(o['col']) * (1 + .12 * q + .3 * n + .25 * w)[:, None] * (1 - .25 * cr)[:, None]; H = q * .003 - cr * .012 + n * .008
    if o.get('naht'): a = np.minimum(np.minimum(uv[:, 0], 1 - uv[:, 0]) * o.get('asp', 1), np.minimum(uv[:, 1], 1 - uv[:, 1])); k = (abs(a - .05) < .009) & ((uv.sum(1) * 40 % 1) < .65); col[k] = hexc('#b8a078'); H = H + k * .01
    return col, .62 - .1 * w + .1 * n, np.zeros(len(P)), H
def mat_plate(c, P, N, uv, o):
    t, g = tex('metall'); q = tri(g, P, N, .35); n = noise(P, N, .7); w = noise(P, N, .22); d = noise(P + 5, N, .45, 2)
    rust = .75 * sm(.22, .62, n * .7 + w * .7 + o.get('rost', 0)); ratz = np.clip(1 - abs(noise(P * [1, 1, 1] + 20, N, 1.6, 2)) * 22, 0, 1) * (noise(P, N, .5) > .05)
    base = hexc(o['col']) * (1 + .06 * q + .25 * n + .18 * w)[:, None]; col = base * (1 - rust[:, None]) + (hexc('#4d3a2c') * (1 + .5 * n)[:, None]) * rust[:, None]; col = col * (1 + .5 * ratz)[:, None]
    H = -.05 * np.clip(d - .12, 0, 1) - ratz * .004 - rust * .004
    if 'formen' in o:   # getriebene Formen im Brustpanzer: Mittelgrat, Bauchfalten, Zierlinie, Nieten
        f = o['formen']; y = (P[:, 1] - f['y0']) / (f['y1'] - f['y0']); x = abs(P[:, 0]); vorn = N[:, 2] > -.1; k = np.zeros(len(P))
        for yy in (.06, .17, .28): z = y - yy - .035 * x; H = H + .05 * sm(-.05, 0, z) * sm(.012, 0, z); k += np.exp(-((z - .006) / .008) ** 2)
        H = H + vorn * .10 * np.exp(-(x / .09) ** 2) * (y > .3); li = abs(x - (.55 + .9 * (y - .3))) ; zi = np.exp(-(li / .035) ** 2) * (y > .32) * (y < .86) * vorn; H = H - .03 * zi; col = col * (1 - .5 * np.clip(k + zi, 0, 1))[:, None]
        nx = np.stack([(x - .55 - .9 * (y - .3) - .16), ((y * 14) % 1 - .5) * .28], 1); ni = np.linalg.norm(nx, axis=1); nt = (ni < .055) * (y > .34) * (y < .84) * vorn; H = H + .03 * nt; col = np.where(nt[:, None], hexc('#8a7245'), col)
    a = np.minimum(np.minimum(uv[:, 0], 1 - uv[:, 0]) * o.get('asp', 1), np.minimum(uv[:, 1], 1 - uv[:, 1]))
    if o.get('rand'):
        k = sm(.075, .055, a); col = col * (1 - k)[:, None] + hexc(o['rand'])[None] * (1 + .3 * n - .3 * rust)[:, None] * k[:, None]; H = H + k * .02
    r = np.clip(.3 + .28 * n + .45 * rust + .1 * w - .1 * ratz + o.get('matt', 0), .16, .95); return col, r, np.clip(1 - rust * .75, 0, 1), H
def mat_mail(c, P, N, uv, o):
    s = o.get('ring', 7.5); a = P[:, 0] * (abs(N[:, 2]) >= abs(N[:, 0])) + P[:, 2] * (abs(N[:, 2]) < abs(N[:, 0])); x, y = a * s, P[:, 1] * s * 1.15; row = np.floor(y); x = x + .5 * (row % 2); fx, fy = x % 1 - .5, y % 1 - .5
    r = np.sqrt(fx ** 2 + (fy * .9) ** 2); ring = np.exp(-((r - .38) / .1) ** 2); n = noise(P, N, .7); col = hexc(o['col']) * (.18 + .95 * ring)[:, None] * (1 + .35 * n)[:, None]
    return col, np.clip(.42 + .3 * n, .25, .9), np.clip(ring * 1.3, .3, 1), ring * .03
def mat_fur(c, P, N, uv, o):
    k = np.stack([P[:, 0] * 5 + P[:, 2] * 4, P[:, 1] * 1.3 + noise(P, N, .8) * 1.2], 1); s = samp(_n2, k[:, 0] * .35, k[:, 1] * .12); s = (s - .5) * 2; n = noise(P, N, .8)
    return hexc(o['col']) * (1 + .75 * s + .35 * n)[:, None], np.full(len(P), .95), np.zeros(len(P)), s * .05
def mat_bart(c, P, N, uv, o):
    """Bart: Strähnen nach unten, am Rand ausgefranst"""
    s = samp(_n2, P[:, 0] * 1.9 + P[:, 2] * 1.1, P[:, 1] * .17); s2 = samp(_n2, P[:, 0] * 4 + P[:, 2] * 3, P[:, 1] * .3); f = o['f'](P); k = .6 * s + .4 * s2
    return hexc(o['col']) * (.35 + 1.25 * k)[:, None], np.full(len(P), .7), np.zeros(len(P)), k * .09, (f * 1.5 + (k - .5) * 1.6 > .55) * 1.0
def mat_wood(c, P, N, uv, o):
    t, g = tex('holz'); q = samp(g, uv[:, 1] * o.get('len', 3), uv[:, 0] * .6); n = noise(P, N, .9); return hexc(o['col']) * (1 + .25 * q + .25 * n)[:, None], np.full(len(P), .75) - .1 * n, np.zeros(len(P)), q * .006
def mat_glow(c, P, N, uv, o): return np.broadcast_to(hexc(o['col']), P.shape).copy(), np.full(len(P), .3), np.zeros(len(P)), np.zeros(len(P))
def mat_img(c, P, N, uv, o):
    """Bildtafel (Haut, Auge, Haar): uv sind Koordinaten im Quellbild"""
    im = o['im']; lo, hi = o['box']; q = samp(im, lo[0] + uv[:, 0] * (hi[0] - lo[0]), 1 - (lo[1] + uv[:, 1] * (hi[1] - lo[1]))); col = q[:, :3]; H = np.zeros(len(P)); r = np.full(len(P), o.get('rough', .55))
    if o.get('fn'): col, r, H = o['fn'](col, P, N, r, H)
    a = q[:, 3] if q.shape[1] == 4 else None; return (col, r, np.zeros(len(P)), H) if a is None else (col, r, np.zeros(len(P)), H, a)
MATS = dict(cloth=mat_cloth, leather=mat_leather, plate=mat_plate, mail=mat_mail, fur=mat_fur, bart=mat_bart, wood=mat_wood, img=mat_img, glow=mat_glow)

def ao_of(V, N, T, res=150, nd=46):
    """Verschattung je Punkt: Tiefenbilder aus vielen Richtungen"""
    r = np.random.default_rng(1); S = [V]; 
    for _ in range(5): b = r.dirichlet((1, 1, 1), len(T)); S.append((V[T] * b[..., None]).sum(1))
    S = np.concatenate(S); i = np.arange(nd) + .5; ph = np.pi * (1 + 5 ** .5) * i; y = 1 - 1.55 * i / nd; q = np.sqrt(1 - y * y); D_ = np.stack([np.cos(ph) * q, y, np.sin(ph) * q], 1); acc = np.zeros(len(V)); tot = np.zeros(len(V)) + 1e-6
    for d in D_:
        a = nrm(np.cross(d, [.3, .1, 1.0])); b = np.cross(d, a); lo = min((S @ a).min(), (S @ b).min()); sc = (res - 1) / (max((S @ a).max(), (S @ b).max()) - lo); px = ((S @ a - lo) * sc).astype(int) * res + ((S @ b - lo) * sc).astype(int); Z = np.full(res * res, -99.); np.maximum.at(Z, px, S @ d)
        c = np.clip(N @ d, 0, 1); p = ((V @ a - lo) * sc).astype(int) * res + ((V @ b - lo) * sc).astype(int); vis = (V @ d) > Z[p] - .28; acc += c * vis; tot += c
    return acc / tot

def build(parts, J, name, size=1024, out=None, ao=True, scale=.1, extras=None, ziel=None):
    # 1. Atlas: Rechtecke regalweise packen
    order = sorted(range(len(parts)), key=lambda i: -parts[i].area); f = 1.0
    def pack_(f):
        R = {}; x = y = h = 0; dims = []
        for i in order: a = parts[i].area * f; asp = min(4, max(.25, parts[i].o.get('asp', 1))); dims.append((i, max(12, int(size * np.sqrt(a * asp))), max(12, int(size * np.sqrt(a / asp)))))
        for i, w, hh in sorted(dims, key=lambda d: -d[2]):
            if w > size: return None
            if x + w > size: x = 0; y += h; h = 0
            R[i] = (x, y, w, hh); x += w; h = max(h, hh)
            if y + h > size: return None
        return R
    s = sum(p.area for p in parts); f = 1 / s; R = None
    while R is None: R = pack_(f); f *= .96
    V = np.concatenate([p.V for p in parts]); N = np.concatenate([p.N for p in parts]); Wt = np.concatenate([p.W for p in parts]); o = np.cumsum([0] + [len(p.V) for p in parts]); T = np.concatenate([p.T + o[i] for i, p in enumerate(parts)]); AO = ao_of(V, N, T) if ao else np.ones(len(V))
    C = np.zeros((size, size, 4)); ORM = np.zeros((size, size, 3)); ORM[..., 0] = 1; ORM[..., 1] = .8; HT = np.zeros((size, size)); DEN = np.ones((size, size, 2)); done = np.zeros((size, size), bool); UVA = np.zeros((len(V), 2)); EM = np.zeros((size, size))
    for i, p in enumerate(parts):
        x, y, w, h = R[i]; pad = 1.5; px = np.stack([x + pad + p.U[:, 0] * (w - 2 * pad), y + pad + p.U[:, 1] * (h - 2 * pad)], 1)
        UVA[o[i]:o[i + 1]] = px / size; bi = []; bw_ = []; bp = []; tl = []; dn = []
        for k, t in enumerate(p.T):
            a, b, c = px[t]; lo = np.maximum(np.floor(np.minimum(np.minimum(a, b), c) - 1.2).astype(int), [x, y]); hi = np.minimum(np.ceil(np.maximum(np.maximum(a, b), c) + 1.2).astype(int), [x + w, y + h]); d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
            if abs(d) < 1e-6 or (hi <= lo).any(): continue
            gx, gy = np.meshgrid(np.arange(lo[0], hi[0]), np.arange(lo[1], hi[1])); q = np.stack([gx.ravel(), gy.ravel()], 1); e = q + .5
            u = ((e[:, 0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (e[:, 1] - a[1])) / d; v = ((b[0] - a[0]) * (e[:, 1] - a[1]) - (e[:, 0] - a[0]) * (b[1] - a[1])) / d; m = 1.3 / max(np.sqrt(abs(d)), 1); ok = (u >= -m) & (v >= -m) & (u + v <= 1 + m)
            if not ok.any(): continue
            B = np.clip(np.stack([1 - u - v, u, v], 1)[ok], 0, 1); B /= B.sum(1, keepdims=True); bp.append(q[ok]); bw_.append(B); tl.append(np.full(ok.sum(), k)); A3 = np.linalg.norm(np.cross(p.V[t[1]] - p.V[t[0]], p.V[t[2]] - p.V[t[0]])); dn.append(np.full(ok.sum(), np.sqrt(abs(d) / max(A3, 1e-9))))
        if not bp: continue
        bp = np.concatenate(bp); B = np.concatenate(bw_); tl = p.T[np.concatenate(tl)]; dn = np.concatenate(dn); I = lambda X: (X[tl] * (B[..., None] if X.ndim == 2 else B)).sum(1)
        # Innenliegende zuerst, Ränder überschreiben nicht
        inside = (B > 1e-6).all(1); od = np.argsort(inside, kind='stable'); bp, B, tl, dn = bp[od], B[od], tl[od], dn[od]
        P_, N_, U_ = I(p.V), nrm(I(p.N)), I(p.U); A_ = np.concatenate([[0], [0]]) if False else I(AO[o[i]:o[i + 1]]); res = MATS[p.mat](None, P_, N_, U_, p.o); col, ro, me, H = res[:4]; al = res[4] if len(res) > 4 else np.ones(len(P_))
        n = noise(P_, N_, .6); dirt = np.clip(1 - A_, 0, 1) * .55 + np.clip(.16 + .25 * n - (P_[:, 1] + 8.2) * .05, 0, .5) * p.o.get('schmutz', 1)
        if p.mat not in ('glow',) and not p.o.get('sauber'): col = col * (1 - dirt * .75)[:, None] + hexc('#3a2e22') * (dirt * .35)[:, None]; ro = np.clip(ro + dirt * .3, 0, 1); me = me * (1 - dirt * .5)
        Y, X = bp[:, 1], bp[:, 0]; C[Y, X, :3] = np.clip(col, 0, 1); C[Y, X, 3] = al; ORM[Y, X] = np.stack([.35 + .65 * np.clip(A_ * 1.12, 0, 1), np.clip(ro, .05, 1), np.clip(me, 0, 1)], 1); HT[Y, X] = H; DEN[Y, X] = dn[:, None]; done[Y, X] = True; EM[Y, X] = 1 if p.mat == 'glow' else 0
    gx = np.zeros_like(HT); gy = np.zeros_like(HT); gx[:, 1:-1] = (HT[:, 2:] - HT[:, :-2]) / 2; gy[1:-1] = (HT[2:] - HT[:-2]) / 2
    e = done & np.roll(done, 1, 0) & np.roll(done, -1, 0) & np.roll(done, 1, 1) & np.roll(done, -1, 1); gx *= e; gy *= e
    n = nrm(np.stack([-gx * DEN[..., 0] * 1.6, gy * DEN[..., 1] * 1.6, np.ones_like(HT)], -1))   # OpenGL-Richtung (v nach oben)
    if ziel:
        import subprocess, tempfile
        with tempfile.TemporaryDirectory() as td:
            (V * scale).astype('<f4').tofile(td + '/v.bin'); T.astype('<u4').tofile(td + '/i.bin'); np.concatenate([N, UVA * 1.0], 1).astype('<f4').tofile(td + '/a.bin'); np.concatenate([np.full(len(p.V), 0, 'u1') for p in parts]).tofile(td + '/l.bin')
            print(' ', subprocess.run(['node', os.path.dirname(os.path.abspath(__file__)) + '/schlank.mjs', td, str(ziel)], capture_output=True, text=True, check=True).stdout.strip()); T = np.fromfile(td + '/o.bin', '<u4').reshape(-1, 3).astype(int)
        u_, inv_ = np.unique(T, return_inverse=True); T = inv_.reshape(-1, 3); V, N, UVA, Wt = V[u_], N[u_], UVA[u_], Wt[u_]
    # Ränder ausweiten gegen Nähte
    for _ in range(5):
        for ax, s_ in ((0, 1), (0, -1), (1, 1), (1, -1)):
            r = np.roll(done, s_, ax) & ~done
            for A in (C, ORM, n): A[r] = np.roll(A, s_, ax)[r]
            done |= r
    im = lambda a, m='RGB': Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype('u1'), m)
    alpha = C[..., 3].min() < .5 and any(p.o.get('alpha') for p in parts)
    if not alpha: C[..., 3] = 1
    C[~done] = [.2, .17, .14, 0 if alpha else 1]
    T_ = [im(C, 'RGBA') if alpha else im(C[..., :3]), im(n * .5 + .5), im(ORM)]
    if EM.any(): T_.append(im(C[..., :3] * EM[..., None]))
    glb(out or name + '.glb', V * scale, N, UVA, Wt, T, J, T_, scale, alpha, dict(extras or {}, boden=float(V[:, 1].min() * scale))); return dict(tris=len(T), verts=len(V))

def glb(path, V, N, U, Wt, T, J, imgs, scale, alpha, extras=None, q=(84, 82, 80, 70)):
    bin_ = bytearray(); bv = []; ac = []
    def add(a, target=None):
        while len(bin_) % 4: bin_.append(0)
        bv.append(dict(buffer=0, byteOffset=len(bin_), byteLength=a.nbytes if hasattr(a, 'nbytes') else len(a), **({'target': target} if target else {}))); bin_.extend(a.tobytes() if hasattr(a, 'tobytes') else a); return len(bv) - 1
    def acc(a, ct, ty, tg=34962, **k): ac.append(dict(bufferView=add(a, tg), componentType=ct, count=len(a), type=ty, **k)); return len(ac) - 1
    j4 = np.argsort(-Wt, 1)[:, :4]; w4 = np.take_along_axis(Wt, j4, 1); w4 /= w4.sum(1, keepdims=True); wq = np.round(w4 * 255).astype(int); wq[:, 0] += 255 - wq.sum(1)
    V = V.astype('<f4'); n8 = np.zeros((len(N), 4), 'i1'); n8[:, :3] = np.clip(np.round(N * 127), -127, 127)
    at = dict(POSITION=acc(V, 5126, 'VEC3', min=V.min(0).tolist(), max=V.max(0).tolist()), NORMAL=None, TEXCOORD_0=acc((np.clip(U, 0, 1) * 65535).astype('<u2'), 5123, 'VEC2', normalized=True), JOINTS_0=acc(j4.astype('u1'), 5121, 'VEC4'), WEIGHTS_0=acc(wq.astype('u1'), 5121, 'VEC4', normalized=True))
    at['NORMAL'] = acc(n8, 5120, 'VEC3', normalized=True); bv[ac[at['NORMAL']]['bufferView']]['byteStride'] = 4
    ix = acc(T.astype('<u2' if len(V) < 65536 else '<u4').ravel(), 5123 if len(V) < 65536 else 5125, 'SCALAR', 34963); jp = {b: J[b] * scale for b in BONES}; ib = np.zeros((len(BONES), 16), '<f4')
    for i, b in enumerate(BONES): ib[i] = np.array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, *(-jp[b]), 1])
    iba = acc(ib, 5126, 'MAT4', None); im = []
    for a, t in enumerate(imgs): b = io.BytesIO(); t.save(b, 'WEBP', quality=q[a], method=6); im.append(dict(bufferView=add(b.getvalue()), mimeType='image/webp'))
    nodes = [dict(name=b, translation=(jp[b] - (jp[PARENT[b]] if PARENT[b] else 0)).tolist(), children=[BI[c] for c in BONES if PARENT[c] == b]) for b in BONES]
    for n in nodes:
        if not n['children']: del n['children']
    nodes.append(dict(name='figur', mesh=0, skin=0)); mt = dict(name='figur', doubleSided=bool(alpha), pbrMetallicRoughness=dict(baseColorTexture=dict(index=0), metallicRoughnessTexture=dict(index=2)), normalTexture=dict(index=1), occlusionTexture=dict(index=2))
    if alpha: mt.update(alphaMode='MASK', alphaCutoff=.42)
    if len(imgs) > 3: mt.update(emissiveTexture=dict(index=3), emissiveFactor=[1, 1, 1])
    g = dict(asset=dict(version='2.0', generator='Pestwacht tools/figuren', extras=extras or {}), scene=0, scenes=[dict(nodes=[0, len(BONES)])], nodes=nodes, meshes=[dict(primitives=[dict(attributes=at, indices=ix, material=0)])], skins=[dict(joints=list(range(len(BONES))), inverseBindMatrices=iba, skeleton=0)], materials=[mt], textures=[dict(source=i) for i in range(len(im))], images=im, accessors=ac, bufferViews=bv, buffers=[dict(byteLength=len(bin_))])
    js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    while len(bin_) % 4: bin_.append(0)
    open(path, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(bin_)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(bin_), 0x004E4942) + bytes(bin_))
