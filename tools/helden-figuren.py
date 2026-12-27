#!/usr/bin/env python3
"""Zwei erfundene Hauptfiguren fuer RicoReWi World: Mateo Reyes (pc_h1) und Valentina Cruz (pc_h2). Gesichtsform, Haut, Augen, Brauen, Bartschatten
und Make-up selbst gebaut, keine reale Person als Vorlage. Grundlage: Microsoft Rocketbox (MIT).
  python3 tools/helden-figuren.py <Rocketbox>/Assets/Avatars <Zielordner>"""
import os, sys
H = os.path.dirname(os.path.abspath(__file__)); Q = open(os.path.join(H, 'team-figuren.py'), encoding='utf8').read().split('# Marco: kraeftig')[0].replace("__file__", repr(os.path.join(H, 'team-figuren.py')))
exec(compile(Q, 'team', 'exec'), globals())
S = 2048; q = S / 1024; rng = np.random.default_rng(3); YY, XX = np.mgrid[0:S, 0:S] / q; bl = lambda m, s: cv2.GaussianBlur(m.astype(np.float32), (0, 0), s * q)
P = lambda *p: tuple(int(round(v * q)) for v in p)
def gross(f, k):
    d = os.path.join(A, f, 'Textures'); return cv2.resize(rb.tga(next(os.path.join(d, x) for x in os.listdir(d) if x.endswith(k + '.tga'))), (S, S), interpolation=cv2.INTER_AREA)[:, :, :3].astype(np.float32)
def fl(pts, s=6): m = np.zeros((S, S), np.float32); cv2.fillPoly(m, [np.array([P(*p) for p in pts], np.int32)], 1.); return bl(m, s)
mi = lambda t, m, c: t * (1 - m[:, :, None]) + np.array(c, np.float32) * m[:, :, None]
mu = lambda t, m, c: t * (1 - m[:, :, None] * (1 - np.array(c, np.float32)))
spg = lambda pts: [(1024 - x, y) for x, y in pts]
def glatt(t, m, staerke):
    b = cv2.bilateralFilter(np.clip(t, 0, 255).astype(np.uint8), 21, 32, 9).astype(np.float32); g = cv2.GaussianBlur(b, (0, 0), 3); fein = t - cv2.GaussianBlur(t, (0, 0), 1.6); w = (m * staerke)[:, :, None]; return t * (1 - w) + (b * .55 + g * .45 + fein * .75) * w
def strich(t, a, b, c, w, k):   # ein Haar: spitz zulaufend
    l = np.zeros((S, S), np.float32) if False else None
    n = 7; x = np.linspace(0, 1, n)
    for i in range(n - 1):
        p0 = (a[0] + (b[0] - a[0]) * x[i] + c[0] * 4 * x[i] * (1 - x[i]), a[1] + (b[1] - a[1]) * x[i] + c[1] * 4 * x[i] * (1 - x[i])); p1 = (a[0] + (b[0] - a[0]) * x[i + 1] + c[0] * 4 * x[i + 1] * (1 - x[i + 1]), a[1] + (b[1] - a[1]) * x[i + 1] + c[1] * 4 * x[i + 1] * (1 - x[i + 1])); cv2.line(t, P(*p0), P(*p1), float(k * (1 - .7 * x[i])), max(1, int(round(w * q * (1 - .75 * x[i])))), cv2.LINE_AA)
def brauen(t, unten, oben, farbe, n, dicht):
    m = np.zeros((S, S), np.float32); u, o = np.array(unten, float), np.array(oben, float)
    for i in range(n):
        f = rng.random() ** .9; k = f * (len(u) - 1); j = min(int(k), len(u) - 2); g = k - j; a = u[j] * (1 - g) + u[j + 1] * g; b = o[j] * (1 - g) + o[j + 1] * g; r = rng.random(); s = a + (b - a) * r; d = u[j + 1] - u[j]; d = d / np.linalg.norm(d); hoch = (b - a) / (np.linalg.norm(b - a) + 1e-6); l = rng.uniform(6, 11) * (1 - .25 * f); ri = d * (.55 + .55 * f) + hoch * (.95 * (1 - f) * (1 - r * .8) + .1 - .25 * (r > .6)); e = s + ri / np.linalg.norm(ri) * l; strich(m, s, e, (0, -.4), .8, rng.uniform(.5, .95))
    m = np.maximum(m, m[:, ::-1]); g = bl(m, 2.2) * .5; t = mi(t, np.clip(g * dicht, 0, .75), farbe); return mi(t, np.clip(bl(m, .28) * 1.15, 0, .95), farbe)
def wimpern(t, L, R, oben, unten, farbe, lang, n, linie, fluegel=0):
    """L..R: Augenwinkel (aussen, innen), oben/unten: Bogenhoehe"""
    m = np.zeros((S, S), np.float32); x = np.linspace(0, 1, 60); B = lambda h: [(L[0] + (R[0] - L[0]) * k, L[1] + (R[1] - L[1]) * k - h * (1 - abs(2 * k - 1) ** 2.2)) for k in x]; o, u = B(oben), B(-unten); cv2.polylines(m, [np.array([P(*p) for p in o], np.int32)], False, 1., int(linie * q), cv2.LINE_AA); cv2.polylines(m, [np.array([P(*p) for p in u], np.int32)], False, .38, max(1, int(linie * q * .4)), cv2.LINE_AA)
    if fluegel: strich(m, (L[0] + 3, L[1] - 1), (L[0] - fluegel, L[1] - fluegel * .62), (0, .6), linie * 1.1, 1.)
    for i in range(n): k = rng.random(); j = int(k * 59); s = o[j]; w = (k - .42) * 2.; l = lang * rng.uniform(.7, 1.1) * (1.15 - .45 * k); strich(m, s, (s[0] + np.sin(w) * l * 1.0, s[1] - np.cos(w) * l * .9), ((1 - k) * -1.2, 1.), .7, .9)
    m = np.maximum(m, m[:, ::-1]); return mi(t, np.clip(bl(m, .3) * 1.1, 0, .97), farbe)
def iris(t, innen, aussen, r=19.5):
    c = (270, 955); d = np.hypot(XX - c[0], YY - c[1]); w = np.arctan2(YY - c[1], XX - c[0]); f = np.zeros((S, S), np.float32)
    for k, a in ((37, .5), (61, .35), (97, .3)): f += a * np.sin(w * k + rng.uniform(0, 6) + 2 * np.sin(w * 5))
    f = .5 + .5 * f / 1.15; u = np.clip(d / r, 0, 1); col = np.array(innen, np.float32) * (1 - u[:, :, None]) + np.array(aussen, np.float32) * u[:, :, None]; col = col * (.62 + .6 * f[:, :, None]) * (1.18 - .75 * np.clip((u - .74) / .26, 0, 1)[:, :, None]); col *= (1.16 - .32 * np.clip((c[1] - YY) / r, -1, 1))[:, :, None]
    auge = 1 - np.clip((d - 44) / 14, 0, 1); weiss = auge * np.clip((d - r) / 4, 0, 1); g = t.mean(2, keepdims=True); t = t * (1 - .55 * weiss[:, :, None]) + (g * np.array([1.02, 1.0, .985]) * 1.10 + 6) * .55 * weiss[:, :, None]; m = bl((d < r).astype(np.float32), .7); t = mi(t, m, (0, 0, 0)) + col * m[:, :, None]; t = mi(t, bl((d < r * .37).astype(np.float32), .5), (8, 8, 10)); g1 = bl((np.hypot(XX - c[0] + 6.5, YY - c[1] + 7) < 3.3).astype(np.float32), .4); g2 = bl((np.hypot(XX - c[0] - 6, YY - c[1] - 7) < 1.7).astype(np.float32), .4) * .5; return mi(t, np.clip(g1 + g2, 0, 1), (255, 252, 248))
GES = [(330, 180), (420, 150), (512, 132), (604, 150), (694, 180), (706, 260), (740, 330), (752, 430), (700, 492), (600, 508), (512, 512), (424, 508), (324, 492), (272, 430), (284, 330), (318, 260)]
gm = fl(GES, 12); haut = fl([(0, 420), (290, 330), (330, 180), (512, 125), (694, 180), (734, 330), (1024, 420), (1024, 640), (560, 800), (460, 800), (0, 640)], 8)
def ton(t, m, f): return t * (1 - m[:, :, None]) + np.clip(t * np.array(f, np.float32), 0, 255) * m[:, :, None]
def poren(t, m, k): n = cv2.GaussianBlur(rng.normal(0, 1, (S, S)).astype(np.float32), (0, 0), 1.1) * 2.2; n2 = cv2.GaussianBlur(rng.normal(0, 1, (S, S)).astype(np.float32), (0, 0), 14) * 18; return t * (1 + (n * k + n2 * k * .8) * m)[:, :, None]

# ---------------------------------------------------------------- Formen
def formen(folder, haare, f):
    J, T, ib = glb(folder); names = [n['name'] for n in J['nodes'][1:-1]]; gel = lambda n: np.linalg.inv(ib[names.index('Bip01 ' + n)].reshape(4, 4).T)[:3, 3]; aL, aR = gel('LEye'), gel('REye'); O = gel('MUpperLip'); U = gel('MBottomLip'); mund = (O + U) / 2; ya, yl = (aL[1] + aR[1]) / 2, mund[1]; za = aL[2]; bo = {}
    hp = T['head'][0]['POSITION']; hu = T['head'][0]['TEXCOORD_0']; an = lambda x, y: hp[np.argmin(np.hypot(hu[:, 0] - x / 1024, hu[:, 1] - y / 1024))]; nase = an(512, 352); kinn = an(512, 478); wange = an(655, 345); kiefer = an(715, 455); hohl = an(660, 405); braue = an(575, 247); ecke = an(562, 414); D = {'aL': aL, 'aR': aR, 'nase': nase, 'kinn': kinn, 'wange': wange, 'kiefer': kiefer, 'hohl': hohl, 'braue': braue, 'mund': an(512, 414), 'ecke': ecke, 'nasen': an(512, 300), 'braueA': an(625, 262)}
    for k in ['head'] + (['hair'] if haare else []):
        a, ix = T[k]; p = a['POSITION'].astype(float); n0 = p.copy(); d = f(p, D); d *= np.clip((p[:, 1] - (kinn[1] - .055)) / .03, 0, 1)[:, None]; p = p + d; a['POSITION'] = p.astype('<f4'); tri = ix.reshape(-1, 3); _, inv = np.unique(np.round(n0 * 2e4).astype(int), axis=0, return_inverse=True); inv = inv.ravel(); K = inv.max() + 1
        def nn(x):
            c = np.cross(x[tri[:, 1]] - x[tri[:, 0]], x[tri[:, 2]] - x[tri[:, 0]]); r = np.zeros((K, 3)); [np.add.at(r, inv[tri[:, j]], c) for j in range(3)]; r /= np.linalg.norm(r, axis=1, keepdims=True) + 1e-12; return r[inv]
        n = a['NORMAL'] + nn(p) - nn(n0); a['NORMAL'] = (n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9)).astype('<f4')
    return J, T, ib
def gl(p, c, r): c = np.array(c); r = np.array(r if np.ndim(r) else [r] * 3, float); return np.exp(-(((p - c) / r) ** 2).sum(1))
def beide(p, c, r, v):   # links und rechts gleich
    s = np.array([-1, 1, 1.]); return gl(p, c, r)[:, None] * np.array(v) + gl(p, np.array(c) * s, r)[:, None] * (np.array(v) * s)
def mann(p, D):
    d = np.zeros_like(p); d += beide(p, D['kiefer'], (.022, .02, .03), (.0062, -.001, .001)); d += beide(p, D['kinn'] + [.017, 0, -.004], (.013, .014, .016), (.0034, -.0012, .0022)); d += gl(p, D['kinn'], (.016, .012, .02))[:, None] * np.array([0, -.0018, .0034]); d += beide(p, D['wange'] + [0, .008, 0], (.018, .012, .022), (.0036, .001, .0026)); d += beide(p, D['hohl'], (.017, .016, .024), (-.0042, 0, -.0022)); d += beide(p, D['braue'], (.018, .007, .014), (0, -.0012, .0032)); d += gl(p, D['nasen'], (.009, .018, .02))[:, None] * np.array([0, 0, .0022]); g = gl(p, D['nase'], (.024, .017, .02)); d[:, 0] -= p[:, 0] * g * .13; d[:, 1] += g * .0008
    m = D['mund']; g = gl(p, m, (.03, .010, .018)); d[:, 1] += (p[:, 1] - m[1]) * g * .18; d[:, 2] += g * .0016; d[:, 0] += p[:, 0] * g * .035; d += gl(p, D['ecke'], .009)[:, None] * np.array([.0006, .0016, -.0004]); s = [-1, 1, 1]; d += gl(p, D['ecke'] * s, .009)[:, None] * np.array([-.0006, .0006, -.0004]); return d
def frau(p, D):
    d = np.zeros_like(p)
    for c in (D['aL'], D['aR']): c = c + [0, 0, .008]; r = p - c; g = np.exp(-(r[:, 0] / .021) ** 2 - (r[:, 1] / .014) ** 2 - (r[:, 2] / .03) ** 2); d[:, 0] += r[:, 0] * g * .15; d[:, 1] += r[:, 1] * g * .24
    d += beide(p, D['aL'] + [.016, .002, .006], (.009, .008, .016), (.0004, .0016, 0)); g = gl(p, D['nase'], (.024, .018, .022)); d[:, 0] -= p[:, 0] * g * .26; d[:, 1] += g * .0022; d[:, 2] -= g * .0008; g = gl(p, D['nasen'], (.016, .02, .02)); d[:, 0] -= p[:, 0] * g * .16
    m = D['mund']; g = gl(p, m, (.028, .0105, .018)); d[:, 1] += (p[:, 1] - m[1]) * g * .42; d[:, 2] += g * .0034 * (1 - .4 * (np.abs(p[:, 0]) / .025)); d += beide(p, D['ecke'], .008, (.0004, .0014, -.0002)); d += beide(p, D['kiefer'], (.024, .022, .032), (-.0052, .001, 0)); d += beide(p, D['hohl'], (.017, .016, .024), (-.0036, 0, -.0014)); d += beide(p, D['wange'] + [0, .01, 0], (.017, .011, .022), (.0024, .0016, .0024)); d += beide(p, D['kinn'] + [.014, 0, -.004], (.011, .014, .014), (-.0030, .0006, .0004)); d += gl(p, D['kinn'], (.014, .012, .02))[:, None] * np.array([0, .0006, .0020]); d += beide(p, D['braueA'], (.012, .007, .014), (0, .0022, .0004)); return d

def schreibe(id_, J, T, ib, koerper, body_t, head_t, haar_t, hn):
    blob = bytearray(); bv, ac, im, tx, mats, prims = [], [], [], [], [], []
    def push(x, tg=None):
        while len(blob) % 4: blob.append(0)
        bv.append(dict({'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(x)}, **({'target': tg} if tg else {}))); blob.extend(x); return len(bv) - 1
    def acc(a, ct, ty, tg=None, mm=False):
        x = {'bufferView': push(a.tobytes(), tg), 'componentType': ct, 'count': len(a), 'type': ty}
        if mm: x['min'] = a.min(0).tolist(); x['max'] = a.max(0).tolist()
        ac.append(x); return len(ac) - 1
    def bild(i, k, n): im.append({'bufferView': push(cv2.imencode('.webp', np.clip(i, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, k])[1].tobytes()), 'mimeType': 'image/webp', 'name': n}); tx.append({'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': len(im) - 1}}}); return {'index': len(tx) - 1}
    L = [(T['body'], {'name': id_ + '_body', 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': .8, 'baseColorTexture': bild(body_t, 80, 'body_color')}, 'normalTexture': bild(tex(koerper, 'body_normal', 512)[:, :, :3], 66, 'body_normal')}), (T['head'], {'name': id_ + '_head', 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': .5, 'baseColorTexture': bild(head_t, 84, 'head_color')}, 'normalTexture': bild(hn, 72, 'head_normal')})]
    if haar_t is not None: L.append((T['hair'], {'name': id_ + '_hair', 'alphaMode': 'MASK', 'alphaCutoff': .42, 'doubleSided': True, 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': .6, 'baseColorTexture': bild(haar_t, 80, 'opacity_color')}}))
    for (a, ix), g in L: mats.append(g); prims.append({'attributes': {k: acc(v.astype('<u2' if k == 'JOINTS_0' else '<f4'), 5123 if k == 'JOINTS_0' else 5126, {'POSITION': 'VEC3', 'NORMAL': 'VEC3', 'TEXCOORD_0': 'VEC2'}.get(k, 'VEC4'), 34962, k == 'POSITION') for k, v in a.items()}, 'indices': acc(ix.astype('<u2'), 5123, 'SCALAR', 34963), 'material': len(mats) - 1})
    J['meshes'] = [{'name': id_, 'primitives': prims}]; J['nodes'][-1]['name'] = id_; J['skins'][0]['inverseBindMatrices'] = acc(ib, 5126, 'MAT4'); J['asset']['generator'] = 'tools/helden-figuren.py'
    while len(blob) % 4: blob.append(0)
    J.update(materials=mats, textures=tx, images=im, accessors=ac, bufferViews=bv, buffers=[{'byteLength': len(blob)}]); js = json.dumps(J, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); o = os.path.join(OUT, id_ + '.glb')
    open(o, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + blob); print(id_, os.path.getsize(o) // 1024, 'KB')
def koerper_ton(folder, kopf_t, kopf0):
    t = tex(folder, 'body_color')[:, :, :3]; w = lambda k: np.median(k[int(330 * k.shape[0] / 1024):int(380 * k.shape[0] / 1024), int(400 * k.shape[0] / 1024):int(430 * k.shape[0] / 1024)].reshape(-1, 3), 0); f = w(kopf_t) / w(kopf0); h = cv2.cvtColor(np.clip(t, 0, 255).astype(np.uint8), cv2.COLOR_BGR2HSV); m = (((h[:, :, 0] < 20) | (h[:, :, 0] > 174)) & (h[:, :, 1] > 55) & (h[:, :, 2] > 95)).astype(np.float32); m = cv2.GaussianBlur(cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5))), (0, 0), 1.5)[:, :, None]; return t * (1 - m) + np.clip(t * f, 0, 255) * m

# ---------------------------------------------------------------- Mateo Reyes
K = 'Professions/Business_Male_06'; t0 = gross(K, 'head_color'); t = glatt(t0, gm, .62); t = ton(t, haut, (.88, .93, .97)); t = t * (1 - .22 * gm[:, :, None]) + (t.mean(2, keepdims=True) * np.array([.72, .92, 1.18])) * .22 * gm[:, :, None]
for x in (1, -1): X_ = lambda p: p if x == 1 else spg(p); t = mu(t, fl(X_([(318, 345), (400, 372), (440, 440), (350, 480), (300, 440)]), 20) * .30, (.62, .68, .74)); t = mi(t, fl(X_([(330, 318), (410, 330), (400, 350), (335, 342)]), 13) * .14, (175, 205, 245)); t = mu(t, fl(X_([(400, 262), (478, 258), (474, 276), (410, 280)]), 6) * .34, (.55, .58, .66))
bm = np.zeros((S, S), np.float32); LL = [(172, 190), (186, 196), (198, 226), (222, 250), (252, 256), (276, 250), (290, 236), (304, 235), (320, 240)]; UU = [(320, 350), (268, 344), (220, 326), (184, 292), (168, 250)]; c = [(x * 1.6, y * 1.6) for x, y in LL + [(640 - x, y) for x, y in LL[-2::-1]] + [(640 - x, y) for x, y in UU[:0:-1]] + UU]; cv2.fillPoly(bm, [np.array([P(*p) for p in c], np.int32)], 1.); bm = bl(bm, 9); lp = np.zeros_like(bm); cv2.ellipse(lp, P(512, 416), P(54, 17), 0, 0, 360, 1, -1); bm *= 1 - bl(lp, 4)
t = mu(t, bm * .34, (.68, .69, .72)); hr = np.zeros((S, S), np.float32); ys, xs = np.nonzero(bm > .08)
for i in rng.permutation(len(xs))[:30000]:
    x, y = xs[i], ys[i]
    if rng.random() > bm[y, x]: continue
    a = np.pi / 2 - (S / 2 - x) / (S / 2) * .9 + rng.normal(0, .35); l = rng.uniform(3, 8); cv2.line(hr, (int(x), int(y)), (int(x + np.cos(a) * l), int(y + np.sin(a) * l)), float(rng.uniform(.35, .9)), 1, cv2.LINE_AA)
t = mi(t, np.clip(hr, 0, 1) * .62, (30, 40, 56)); t = brauen(t, [(478, 262), (456, 262), (430, 262), (408, 268), (388, 280)], [(478, 247), (456, 243), (430, 244), (406, 255), (386, 276)], (18, 24, 34), 420, 1.0); t = wimpern(t, (411, 292), (472, 293), 15, 9, (14, 16, 22), 6.5, 110, 1.6)
li = np.zeros((S, S), np.float32); cv2.ellipse(li, P(512, 416), P(46, 13), 0, 0, 360, 1, -1); t = ton(t, bl(li, 5), (.90, .86, .96)); t = mi(t, fl([(495, 426), (529, 426), (524, 431), (500, 431)], 3) * .16, (190, 190, 235)); t = poren(t, haut, .020); t = iris(t, (66, 116, 112), (66, 78, 60))
J, T, ib = formen(K, False, mann); hn = cv2.resize(gross(K, 'head_normal'), (1024, 1024), interpolation=cv2.INTER_AREA); schreibe('pc_h1', J, T, ib, K, koerper_ton(K, t, t0), t, None, hn)
# ---------------------------------------------------------------- Valentina Cruz
K = 'Adults/Female_Adult_08'; t0 = gross(K, 'head_color'); lk = fl([(640, 150), (700, 170), (720, 260), (770, 420), (700, 440), (676, 300), (660, 210)], 10)[:, :, None]; t = t0 * (1 - lk) + t0[:, ::-1] * lk; hf = fl([(258, 330), (300, 250), (330, 180), (400, 135), (512, 125), (624, 135), (694, 180), (724, 250), (766, 330), (800, 460), (1024, 520), (1024, 600), (900, 660), (512, 830), (124, 660), (0, 600), (0, 520), (224, 460)], 8); t = glatt(t, hf, .86); t = ton(t, hf, (.80, .89, .97)); t = t * (1 - .26 * hf[:, :, None]) + (t.mean(2, keepdims=True) * np.array([.68, .92, 1.22])) * .26 * hf[:, :, None]
for x in (1, -1):
    X_ = lambda p: p if x == 1 else spg(p); t = mu(t, fl(X_([(322, 352), (402, 378), (432, 430), (350, 470), (300, 430)]), 20) * .26, (.62, .66, .74)); t = mi(t, fl(X_([(332, 330), (416, 344), (404, 372), (338, 366)]), 16) * .24, (108, 108, 214)); t = mi(t, fl(X_([(336, 312), (408, 326), (402, 340), (338, 330)]), 9) * .20, (190, 222, 252)); t = mu(t, fl(X_([(402, 262), (440, 250), (476, 262), (472, 290), (410, 290)]), 7) * .55, (.42, .42, .56)); t = mi(t, fl(X_([(425, 268), (455, 264), (456, 274), (426, 277)]), 5) * .34, (120, 160, 214))
t = mi(t, fl([(506, 285), (518, 285), (517, 340), (507, 340)], 4) * .22, (196, 222, 250)); t = brauen(t, [(480, 262), (458, 258), (432, 254), (410, 258), (392, 268)], [(480, 250), (458, 244), (432, 241), (409, 248), (390, 264)], (26, 34, 48), 520, 1.0); t = wimpern(t, (412, 291), (466, 294), 15, 10, (8, 8, 12), 10, 170, 3.0, 9)
li = np.zeros((S, S), np.float32); cv2.fillPoly(li, [np.array([P(*p) for p in [(460, 415), (486, 404), (503, 399), (512, 402), (521, 399), (538, 404), (564, 415), (542, 429), (512, 435), (482, 429)]], np.int32)], 1.); li = bl(li, 2); l0 = t.mean(2, keepdims=True); t = t * (1 - li[:, :, None] * .82) + np.clip(l0 * np.array([.74, .60, 1.34]), 0, 255) * li[:, :, None] * .82; t = mi(t, fl([(492, 420), (532, 420), (526, 427), (498, 427)], 2.5) * .30, (205, 200, 250)); cv2.circle(t, P(560, 372), int(1.5 * q), (30, 40, 66), -1, cv2.LINE_AA); t = poren(t, hf, .013); t = iris(t, (52, 104, 142), (34, 58, 86), 20.5)
J, T, ib = formen(K, True, frau); hn = cv2.resize(gross(K, 'head_normal'), (1024, 1024), interpolation=cv2.INTER_AREA); o = cv2.resize(tex(K, 'opacity_color'), (512, 512), interpolation=cv2.INTER_AREA); schreibe('pc_h2', J, T, ib, K, koerper_ton(K, t, t0), t, o, hn)
