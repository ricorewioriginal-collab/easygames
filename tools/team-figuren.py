#!/usr/bin/env python3
"""AnMaCha-Team als 3D-Figuren: Marco, Andrew, Andy, Teresa. Frisur, Bart, Statur und Kleidung sind nach Team-Fotos nachempfunden, es sind keine
Fotos enthalten. Grundlage: Microsoft Rocketbox (MIT), Farben, Bart, Muster und Formen selbst gebaut.
  python3 tools/team-figuren.py <Rocketbox>/Assets/Avatars <Zielordner>"""
import sys, os, json, struct, tempfile, importlib.util
import numpy as np, cv2
s = importlib.util.spec_from_file_location('rb', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'rocketbox-glb.py')); rb = importlib.util.module_from_spec(s); s.loader.exec_module(rb)
A, OUT = sys.argv[1], sys.argv[2]; TMP = tempfile.mkdtemp(); F = 1024 / 500; Y, X = np.mgrid[0:1024, 0:1024] / F; blur = lambda m, s: cv2.GaussianBlur(m.astype(np.float32), (0, 0), s)


def glb(folder):
    p = os.path.join(TMP, 'x.glb'); rb.convert(os.path.join(A, folder), p, 'x'); d = open(p, 'rb').read(); l = struct.unpack_from('<I', d, 12)[0]; J = json.loads(d[20:20 + l]); B = d[28 + l:]
    def acc(i):
        a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; w = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]; return np.frombuffer(B, {5126: '<f4', 5123: '<u2'}[a['componentType']], a['count'] * w, v['byteOffset']).reshape(-1, w).copy()
    return J, {J['materials'][p['material']]['name'].split('_')[-1]: [{k: acc(i) for k, i in p['attributes'].items()}, acc(p['indices']).ravel()] for p in J['meshes'][0]['primitives']}, acc(J['skins'][0]['inverseBindMatrices'])


def tex(folder, k, n=1024):
    d = os.path.join(A, folder, 'Textures'); return cv2.resize(rb.tga(next(os.path.join(d, f) for f in os.listdir(d) if f.endswith(k + '.tga'))), (n, n), interpolation=cv2.INTER_AREA).astype(np.float32)


def flaeche(pts): m = np.zeros((1024, 1024), np.float32); cv2.fillPoly(m, [(np.array(pts, float) * F).astype(np.int32)], 1.); return m
GESICHT = [(168, 168), (163, 112), (178, 86), (208, 70), (250, 62), (292, 70), (322, 86), (337, 112), (332, 168), (402, 150), (402, 212), (500, 212), (500, 500), (0, 500), (0, 212), (98, 212), (98, 150)]
haarmaske = lambda: 1 - blur(flaeche(GESICHT), 7)
faerben = lambda t, m, bgr, k=1.: t[:, :, :3] * (1 - m[:, :, None]) + np.clip(t[:, :, :3].mean(2, keepdims=True) * k * np.array(bgr), 0, 255) * m[:, :, None]


def bart(k, bgr, dichte=1., seed=5):
    rng = np.random.default_rng(seed); k = cv2.resize(k.astype(np.float32), (2048, 2048), interpolation=cv2.INTER_CUBIC); q = 2048 / 640; px = lambda *p: (np.array(p, float) * q).astype(np.int32); m = np.zeros((2048, 2048), np.float32)
    L = [(172, 176), (184, 178), (192, 222), (214, 252), (248, 270), (270, 257), (280, 244), (300, 241), (320, 244)]; U = [(320, 345), (268, 340), (220, 320), (186, 290), (170, 250)]; cv2.fillPoly(m, [px(*(L + [(640 - x, y) for x, y in L[-2::-1]] + [(640 - x, y) for x, y in U[:0:-1]] + U))], 1.); m = blur(m, 14)
    lip = np.zeros_like(m); cv2.ellipse(lip, tuple(int(v) for v in px(320, 260)), (int(33 * q), int(11 * q)), 0, 0, 360, 1, -1); m *= 1 - blur(lip, 5); c = np.array(bgr, float); k = k * (1 - .42 * m[:, :, None]) + c * .8 * .42 * m[:, :, None]; ha, hc = np.zeros_like(m), np.zeros_like(m); ys, xs = np.nonzero(m > .06)
    for i in rng.permutation(len(xs))[:int(78000 * dichte)]:
        x, y = xs[i], ys[i]
        if rng.random() > m[y, x]: continue
        a = np.pi / 2 - (1024 - x) / 1024 * .9 + rng.normal(0, .3); l = rng.uniform(6, 15); e = (int(x + np.cos(a) * l), int(y + np.sin(a) * l)); cv2.line(ha, (int(x), int(y)), e, float(rng.uniform(.4, .95)), 1, cv2.LINE_AA); cv2.line(hc, (int(x), int(y)), e, float(rng.uniform(.6, 1.5)), 1, cv2.LINE_AA)
    ha = blur(ha, .6)[:, :, None]; k = k * (1 - ha) + np.clip(c * np.clip(hc, .5, 1.6)[:, :, None], 0, 255) * ha; return cv2.resize(k, (1024, 1024), interpolation=cv2.INTER_AREA)


def hautton(t, ziel, wo=None):
    h = cv2.cvtColor(np.clip(t[:, :, :3], 0, 255).astype(np.uint8), cv2.COLOR_BGR2HSV); m = (((h[:, :, 0] < 22) | (h[:, :, 0] > 172)) & (h[:, :, 1] > 48) & (h[:, :, 2] > 125)).astype(np.float32)
    if wo is not None: m *= wo
    f = ziel / np.median(t[m > .5][:, :3], 0); m = blur(m, 1.2)[:, :, None]; return t[:, :, :3] * (1 - m) + np.clip(t[:, :, :3] * f, 0, 255) * m
wange = lambda k: np.median(k[int(180 * F):int(205 * F), int(186 * F):int(212 * F), :3].reshape(-1, 3), 0)


def figur(id_, koerper, kopf, haut_t, kopf_t, haar_t=None, breit=0., kinn=0., bulk=0., bauch=0., laecheln=.0032, uhr=False, hals=False, perlen=False):
    J, P1, ib = glb(koerper); J2, P2, ib2 = glb(kopf); assert np.abs(ib - ib2).max() < 2e-3, id_; names = [n['name'] for n in J['nodes'][1:-1]]; n1 = J2['nodes'][1:-1]; assert [n['name'] for n in n1] == names; body, head = P1['body'], P2['head']; gel = lambda n: np.linalg.inv(ib[names.index(n)].reshape(4, 4).T)[:3, 3]; hj = gel('Bip01 Head')
    # Kopfform: Breite, volleres Kinn, leichtes Laecheln
    ps = [head] + ([P2['hair']] if 'hair' in P2 else []); hp, hu = head[0]['POSITION'].copy(), head[0]['TEXCOORD_0']; ecke = [hp[np.argmin(np.hypot(hu[:, 0] - x / 500, hu[:, 1] - 203 / 500))] for x in (224, 276)]
    for at, _ in ps:
        p = at['POSITION']; o = p - hj; ss = lambda a, b, v: np.clip((v - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((v - a) / (b - a), 0, 1)); w = ss(-.03, .05, o[:, 1]); o[:, 0] *= 1 + breit * w; j = ss(-.05, 0, o[:, 1]) * (1 - ss(.035, .085, o[:, 1])); o[:, 0] *= 1 + kinn * j; o[:, 2] += .35 * kinn * j * np.maximum(o[:, 2], 0) * .5; o[:, 1] -= kinn * .035 * j * (o[:, 2] > .02); p = o + hj
        for e in ecke: d = np.exp(-((at['POSITION'] - e) ** 2).sum(1) / .012 ** 2)[:, None]; p += d * np.array([np.sign(e[0]) * laecheln * .7, laecheln, -laecheln * .35])
        at['POSITION'] = p.astype('<f4')
    if perlen:   # Kette der Vorlage weg
        a, ix = head; t = ix.reshape(-1, 3); head[1] = t[~((a['TEXCOORD_0'][t][:, :, 0] < .11) & (a['TEXCOORD_0'][t][:, :, 1] < .14)).all(1)].ravel()
    # Statur
    b = body[0]; p = b['POSITION']; at = {}
    for i, q in enumerate(np.round(p * 1e4).astype(int)): at.setdefault(tuple(q), []).append(i)
    nn = b['NORMAL'].copy()
    for l in at.values(): nn[l] = b['NORMAL'][l].mean(0)
    wt = np.zeros(len(p), np.float32)
    for j in range(4): wt += np.array([0 if any(q in x for q in ('Hand', 'Finger', 'Foot', 'Toe', 'Head', 'Neck')) else 1. if any(q in x for q in ('Spine', 'Clavicle', 'Pelvis')) else .62 if 'UpperArm' in x else .28 if 'Forearm' in x else .45 for x in names], np.float32)[b['JOINTS_0'][:, j]] * b['WEIGHTS_0'][:, j]
    kr = np.clip((1.50 - p[:, 1]) / .06, 0, 1); q = p + nn * (wt * kr * bulk)[:, None]; g = np.exp(-((p[:, 1] - 1.08) / .17) ** 2) * (np.abs(p[:, 0]) < .24) * np.clip(p[:, 2] / .1 + .4, 0, 1); q[:, 2] += g * bauch; q[:, 0] += np.sign(p[:, 0]) * g * bauch * .35 * np.minimum(1, np.abs(p[:, 0]) / .1); b['POSITION'] = q.astype('<f4')
    if hals: a, ix = head; t = ix.reshape(-1, 3); head[1] = t[a['POSITION'][t][:, :, 1].max(1) > hj[1] - .02].ravel()
    # zusammensetzen
    blob = bytearray(); bv, ac, im, tx, mats, prims = [], [], [], [], [], []
    def push(x, tg=None):
        while len(blob) % 4: blob.append(0)
        bv.append(dict({'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(x)}, **({'target': tg} if tg else {}))); blob.extend(x); return len(bv) - 1
    def acc(a, ct, ty, tg=None, mm=False):
        x = {'bufferView': push(a.tobytes(), tg), 'componentType': ct, 'count': len(a), 'type': ty}
        if mm: x['min'] = a.min(0).tolist(); x['max'] = a.max(0).tolist()
        ac.append(x); return len(ac) - 1
    def bild(i, k, n): im.append({'bufferView': push(cv2.imencode('.webp', np.clip(i, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, k])[1].tobytes()), 'mimeType': 'image/webp', 'name': n}); tx.append({'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': len(im) - 1}}}); return {'index': len(tx) - 1}
    T = [(body, {'name': id_ + '_body', 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': .8, 'baseColorTexture': bild(haut_t, 80, 'k')}, 'normalTexture': bild(tex(koerper, 'body_normal', 512)[:, :, :3], 64, 'kn')}), (head, {'name': id_ + '_head', 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': .55, 'baseColorTexture': bild(kopf_t, 86, 'g')}, 'normalTexture': bild(tex(kopf, 'head_normal', 512)[:, :, :3], 64, 'gn')})]
    if hals:   # Hals der Koerper-Vorlage im Hautton des Gesichts
        a, ix = P1['head']; t = ix.reshape(-1, 3); q = a['POSITION'][t]; t = t[(q[:, :, 1].min(1) < hj[1] - .012) & (q[:, :, 1].max(1) < hj[1] + .02) & (np.hypot(q[:, :, 0], q[:, :, 2] - hj[2]).max(1) < .2)]; a = dict(a); q = a['POSITION'].copy(); q[:, [0, 2]] = (q[:, [0, 2]] - hj[[0, 2]]) * .99 + hj[[0, 2]]; a['POSITION'] = q; h = tex(koerper, 'head_color')[:, :, :3]; h = np.clip(h * (wange(kopf_t) / wange(h)), 0, 255); T.append(([a, t.ravel()], {'name': id_ + '_hals_hat', 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': .6, 'baseColorTexture': bild(cv2.resize(h.astype(np.float32), (512, 512), interpolation=cv2.INTER_AREA), 80, 'hals')}}))
    if haar_t is not None: T.append((P2['hair'], {'name': id_ + '_hair', 'alphaMode': 'MASK', 'alphaCutoff': .42, 'doubleSided': True, 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': .6, 'baseColorTexture': bild(cv2.resize(haar_t, (512, 512), interpolation=cv2.INTER_AREA), 80, 'h')}}))
    if uhr:
        h, u = gel('Bip01 L Hand'), gel('Bip01 L Forearm'); d = (h - u) / np.linalg.norm(h - u); c = h - d * .035; near = b['POSITION'][np.abs((b['POSITION'] - c) @ d) < .02]; near = near[np.linalg.norm(near - c, axis=1) < .07]; r = np.median(np.linalg.norm((near - c) - ((near - c) @ d)[:, None] * d, axis=1)) + .003; v = np.cross(d, [0, 0, 1]); v /= np.linalg.norm(v); v = v if v[1] > 0 else -v; w = np.cross(d, v); pp, nr, ix = [], [], []
        for i in range(24):
            a = i / 24 * 2 * np.pi; k = v * np.cos(a) + w * np.sin(a); fl = 1 + .22 * max(0, np.cos(a)) ** 6
            for z in (-1, 1): pp.append(c + k * r * fl + d * z * (.0095 + .009 * max(0, np.cos(a)) ** 6)); nr.append(k)
            e = (i + 1) % 24 * 2; ix += [i * 2, e, e + 1, i * 2, e + 1, i * 2 + 1]
        m = len(pp); jo = np.zeros((m, 4), '<u2'); jo[:, 0] = names.index('Bip01 L Forearm'); we = np.zeros((m, 4), '<f4'); we[:, 0] = 1; T.append(([{'POSITION': np.array(pp, '<f4'), 'NORMAL': np.array(nr, '<f4'), 'TEXCOORD_0': np.zeros((m, 2), '<f4'), 'JOINTS_0': jo, 'WEIGHTS_0': we}, np.array(ix, '<u2')], {'name': id_ + '_uhr_hat', 'doubleSided': True, 'pbrMetallicRoughness': {'metallicFactor': .3, 'roughnessFactor': .3, 'baseColorFactor': [.012, .012, .015, 1]}}))
    for (a, ix), g in T: mats.append(g); prims.append({'attributes': {k: acc(v.astype('<u2' if k == 'JOINTS_0' else '<f4'), 5123 if k == 'JOINTS_0' else 5126, {'POSITION': 'VEC3', 'NORMAL': 'VEC3', 'TEXCOORD_0': 'VEC2'}.get(k, 'VEC4'), 34962, k == 'POSITION') for k, v in a.items()}, 'indices': acc(ix.astype('<u2'), 5123, 'SCALAR', 34963), 'material': len(mats) - 1})
    J['meshes'] = [{'name': id_, 'primitives': prims}]; J['nodes'][-1]['name'] = id_; J['skins'][0]['inverseBindMatrices'] = acc(ib, 5126, 'MAT4')
    while len(blob) % 4: blob.append(0)
    J.update(materials=mats, textures=tx, images=im, accessors=ac, bufferViews=bv, buffers=[{'byteLength': len(blob)}]); js = json.dumps(J, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); o = os.path.join(OUT, id_ + '.glb')
    open(o, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + blob); print(id_, os.path.getsize(o) // 1024, 'KB')


def polo(k):
    """schwarzes Team-Polo mit dem orangefarbenen Abspielzeichen, dunkle Jeans"""
    t = tex('Adults/Male_Adult_11', 'body_color')[:, :, :3]; l = t.mean(2, keepdims=True); m = ((X > 158) & (X < 342) & (Y < 475) | (Y > 214) & (Y < 304) & ((X < 156) | (X > 344))).astype(np.float32); h = cv2.cvtColor(t.astype(np.uint8), cv2.COLOR_BGR2HSV); haut = ((h[:, :, 1] > 60) & (h[:, :, 2] > 120) & (Y > 280)).astype(np.float32); m = blur(m * (1 - haut), 1)[:, :, None]
    t = t * (1 - m) + (np.minimum(l, 62) * .42 + 7) * m; j = blur(((X < 153) | (X > 347)) & (Y < 212), 2)[:, :, None]; t = t * (1 - j) + (l * np.array([.52, .42, .36])) * j; t = hautton(t, wange(k), (Y > 280).astype(np.float32))
    x, y, r = int(279 * F), int(258 * F), 15; g = np.linspace(0, 1, 2 * r)[:, None, None]; t[y - r:y + r, x - r:x + r] = np.array([40, 170, 255]) * (1 - g) + np.array([10, 110, 235]) * g; cv2.fillPoly(t, [np.array([[x - 5, y - 8], [x + 8, y], [x - 5, y + 8]])], (252, 252, 252), cv2.LINE_AA); return t


# Marco: kraeftig, braune hochgestylte Haare, Vollbart
K = 'Adults/Male_Adult_08'; k = tex(K, 'head_color')[:, :, :3]; k = faerben(k, haarmaske(), (.64, .88, 1.16), 1.6); k = bart(k, (46, 74, 112), 1.25); o = tex(K, 'opacity_color'); o[:, :, :3] = np.clip(o[:, :, :3].mean(2, keepdims=True) * 2.3 * np.array([.62, .88, 1.16]) + 6, 0, 255)
figur('pc_marco', 'Adults/Male_Adult_11', K, polo(k), k, o, breit=.095, kinn=.2, bulk=.034, bauch=.07, laecheln=.0045)
# Andrew: schlank, kurze rotblonde Haare, glatt rasiert, Uhr
K = 'Adults/Male_Adult_16'; k = tex(K, 'head_color')[:, :, :3]; k = faerben(k, haarmaske(), (.50, .76, 1.02), .92)
figur('pc_andrew', 'Adults/Male_Adult_11', K, polo(k), k, None, breit=-.03, bulk=-.003, laecheln=.0045, uhr=True)
# Andy: sehr kurze dunkle Haare mit hoher Stirn, weisses Hemd
K = 'Adults/Male_Adult_11'; k = tex(K, 'head_color')[:, :, :3]; m = haarmaske(); k = faerben(k, m, (.80, .92, 1.05), .7); kahl = blur(flaeche([(150, 40), (195, 8), (250, 40), (305, 8), (350, 40), (338, 92), (322, 86), (250, 60), (178, 86), (162, 92)]), 26)[:, :, None]; k = k * (1 - .8 * kahl) + wange(k) * .97 * .8 * kahl
figur('pc_andy', 'Professions/Business_Male_06', K, hautton(tex('Professions/Business_Male_06', 'body_color')[:, :, :3], wange(k)), k, None, breit=.07, kinn=.13, bulk=.01, bauch=.018, hals=True)
# Teresa: lange dunkelblonde Haare, aermellose Bluse mit kleinen Blumen
K = 'Adults/Female_Adult_15'; B = 'Professions/Sports_Female_02'; k = tex(K, 'head_color')[:, :, :3]; strich = np.zeros((1024, 1024), np.uint8); [cv2.polylines(strich, [(np.array(q, float) * F).astype(np.int32)], False, 255, 9) for q in ([(0, 283), (60, 292), (120, 310), (172, 332)], [(500, 283), (440, 292), (380, 310), (328, 332)])]; k = cv2.inpaint(k.astype(np.uint8), strich, 7, cv2.INPAINT_TELEA).astype(np.float32); unten = flaeche([(52, 300), (150, 322), (190, 372), (245, 412), (300, 372), (345, 322), (500, 300), (500, 500), (165, 500), (165, 436), (100, 412), (52, 330)]); m = np.maximum(haarmaske(), blur(unten, 2)); FB = (.56, .84, 1.08); k = faerben(k, m, FB, 1.42); o = tex(K, 'opacity_color'); o[:, :, :3] = np.clip(o[:, :, :3].mean(2, keepdims=True) * 1.42 * np.array(FB), 0, 255)
t = tex(B, 'body_color')[:, :, :3]; l = t.mean(2); h = cv2.cvtColor(t.astype(np.uint8), cv2.COLOR_BGR2HSV); st = ((h[:, :, 1] < 42) & (l > 45) & (X > 156) & (X < 344) & (Y < 412)).astype(np.float32); st = blur(cv2.morphologyEx(st, cv2.MORPH_CLOSE, np.ones((7, 7))), .8)[:, :, None]; mu = np.full((1024, 1024, 3), (50, 32, 27), np.float32); rng = np.random.default_rng(11)
for i in range(1500):
    x, y = rng.integers(310, 715), rng.integers(0, 850); r = rng.uniform(3.2, 6.4); c = [(178, 160, 232), (205, 196, 240), (232, 228, 244), (150, 128, 214)][rng.integers(4)]
    for a in range(5): w = a * 1.2566 + i; cv2.circle(mu, (int(x + np.cos(w) * r * .8), int(y + np.sin(w) * r * .8)), max(1, int(r * .62)), tuple(v * rng.uniform(.85, 1) for v in c), -1, cv2.LINE_AA)
    cv2.circle(mu, (int(x), int(y)), max(1, int(r * .35)), (120, 190, 235), -1, cv2.LINE_AA)
    if i % 2: w = rng.uniform(0, 6.3); cv2.ellipse(mu, (int(x + np.cos(w) * r * 2), int(y + np.sin(w) * r * 2)), (int(r * .9), max(1, int(r * .4))), np.degrees(w), 0, 360, (92, 120, 92), -1, cv2.LINE_AA)
t = t * (1 - st) + mu * np.clip(l / 150, .55, 1.2)[:, :, None] * st
figur('pc_teresa', B, K, hautton(t, wange(k)), k, o, breit=-.02, laecheln=.0035, perlen=True)
