#!/usr/bin/env python3
"""RicoReWi als 3D-Figur nach dem Pride-City-Cover: Kurzhaarschnitt, Vollbart, schwarze Trainingsjacke mit Streifen, Kette, Kreuz-Ohrring, Septum.
Koerper und Kopf aus der Rocketbox-Bibliothek (MIT), Bart, Farben und Schmuck selbst gebaut.
  python3 tools/rico-figur.py <Rocketbox>/Assets/Avatars <Ziel.glb>"""
import sys, os, json, struct, tempfile, importlib.util
import numpy as np, cv2
s = importlib.util.spec_from_file_location('rb', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'rocketbox-glb.py')); rb = importlib.util.module_from_spec(s); s.loader.exec_module(rb)
A, OUT = sys.argv[1], sys.argv[2]; TMP = tempfile.mkdtemp(); JACKE, KOPF = 'Adults/Male_Adult_10', 'Professions/Police_Male_06'; rng = np.random.default_rng(7)


def glb(folder, n):
    p = os.path.join(TMP, n + '.glb'); rb.convert(os.path.join(A, folder), p, n); d = open(p, 'rb').read(); l = struct.unpack_from('<I', d, 12)[0]; J = json.loads(d[20:20 + l]); B = d[28 + l:]
    def acc(i):
        a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; t = {5126: '<f4', 5123: '<u2'}[a['componentType']]; w = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
        return np.frombuffer(B, t, a['count'] * w, v['byteOffset']).reshape(-1, w).copy()
    P = {J['materials'][p['material']]['name'].split('_')[-1]: ({k: acc(i) for k, i in p['attributes'].items()}, acc(p['indices']).ravel()) for p in J['meshes'][0]['primitives']}
    return J, P, acc(J['skins'][0]['inverseBindMatrices'])


def tex(folder, k): return rb.tga(next(os.path.join(A, folder, 'Textures', f) for f in os.listdir(os.path.join(A, folder, 'Textures')) if f.endswith(k + '.tga')))[:, :, :3].copy()


J, P1, ib = glb(JACKE, 'a'); J2, P2, ib2 = glb(KOPF, 'b'); assert np.abs(ib - ib2).max() < 1e-3
body, head = P1['body'], P2['head']; names = [n['name'] for n in J['nodes'][1:-1]]; HD, SP, NK = names.index('Bip01 Head'), names.index('Bip01 Spine2'), names.index('Bip01 Neck')

# ---- Jacke schwarz, zwei weisse Streifen, Haende im Ton des Gesichts
t = cv2.resize(tex(JACKE, 'body_color'), (1024, 1024), interpolation=cv2.INTER_AREA).astype(np.float32); hsv = cv2.cvtColor(t.astype(np.uint8), cv2.COLOR_BGR2HSV); H, S, V = [hsv[:, :, i].astype(np.float32) for i in range(3)]; lum = t.mean(2)
yy, xx = np.mgrid[0:1024, 0:1024]; hand = (yy > 862) & ((xx < 262) | (xx > 762)); rot = (((H < 9) | (H > 170)) & (S > 105) & ~hand).astype(np.float32); rot = cv2.GaussianBlur(rot, (0, 0), 1)[:, :, None]
t = t * (1 - rot) + (lum * .52 + 5)[:, :, None] * np.array([1.05, 1, 1.0]) * rot
mitte = ((S < 70) & (V > 60) & (V < 165) & (yy > 440) & (yy < 850)).astype(np.float32); mitte = cv2.GaussianBlur(cv2.morphologyEx(mitte, cv2.MORPH_OPEN, np.ones((3, 3))), (0, 0), .8)[:, :, None]; t = t * (1 - mitte) + 26 * mitte
stoff = (~hand & (yy < 850)).astype(np.float32)[:, :, None]; t = t * (1 - stoff) + t.mean(2, keepdims=True) * stoff
hemd = np.zeros((1024, 1024), np.float32); cv2.fillPoly(hemd, [np.array([[492, 512], [528, 512], [511, 566]])], 1.); t = t * (1 - .9 * cv2.GaussianBlur(hemd, (0, 0), 1.5)[:, :, None])
k = cv2.resize(tex(KOPF, 'head_color'), (2048, 2048), interpolation=cv2.INTER_CUBIC).astype(np.float32); wange = np.median(k[700:800, 780:860].reshape(-1, 3), 0); hm = np.median(t[hand & (S > 60) & (V > 120)], 0); t[hand] = np.clip(t[hand] * (wange / hm), 0, 255)

# ---- Haare hellbraun, Vollbart Strich fuer Strich
F = 2048 / 640; px = lambda *p: (np.array(p, float) * F).astype(np.int32)
hl = k.mean(2); hk = cv2.GaussianBlur(((hl < 105) & (np.mgrid[0:2048, 0:2048][0] < 262 * F)).astype(np.float32), (0, 0), 5); aug = np.zeros_like(hk); cv2.ellipse(aug, tuple(int(v) for v in px(320, 178)), (int(92 * F), int(26 * F)), 0, 0, 360, 1, -1); hk *= 1 - cv2.GaussianBlur(aug, (0, 0), 8)
k = k * (1 - hk[:, :, None]) + np.clip((hl * 1.28 + 14)[:, :, None] * np.array([.62, .86, 1.12]), 0, 255) * hk[:, :, None]
m = np.zeros((2048, 2048), np.float32); L = [(160, 188), (171, 190), (181, 226), (206, 258), (246, 277), (270, 262), (278, 248), (300, 244), (320, 247)]; U = [(320, 340), (270, 336), (222, 316), (186, 288), (164, 250)]
poly = L + [(640 - x, y) for x, y in L[-2::-1]] + [(640 - x, y) for x, y in U[:0:-1]] + U; cv2.fillPoly(m, [px(*poly)], 1.); m = cv2.GaussianBlur(m, (0, 0), 15)
lip = np.zeros_like(m); cv2.ellipse(lip, tuple(int(v) for v in px(320, 262)), (int(33 * F), int(11 * F)), 0, 0, 360, 1, -1); m *= 1 - cv2.GaussianBlur(lip, (0, 0), 5)
for x in (292, 348):
    c = np.zeros_like(m); cv2.ellipse(c, tuple(int(v) for v in px(x, 279)), (int(10 * F), int(5 * F)), 0, 0, 360, 1, -1); m *= 1 - .45 * cv2.GaussianBlur(c, (0, 0), 9)
k = k * (1 - .30 * m[:, :, None]) + np.array([38, 56, 82]) * .30 * m[:, :, None]; ha = np.zeros((2048, 2048), np.float32); hc = np.zeros((2048, 2048), np.float32)
ys, xs = np.nonzero(m > .06); w = rng.permutation(len(xs))[:52000]
for i in w:
    x, y = xs[i], ys[i]
    if rng.random() > m[y, x]: continue
    a = np.pi / 2 + (1024 - x) / 1024 * -.9 + rng.normal(0, .28); l = rng.uniform(5, 13); q = (int(x + np.cos(a) * l), int(y + np.sin(a) * l)); v = float(rng.uniform(.35, .9)); cv2.line(ha, (int(x), int(y)), q, v, 1, cv2.LINE_AA); cv2.line(hc, (int(x), int(y)), q, float(rng.uniform(.55, 1.5)), 1, cv2.LINE_AA)
ha = cv2.GaussianBlur(ha, (0, 0), .6); k = k * (1 - ha[:, :, None]) + np.clip(np.array([34, 52, 80]) * np.clip(hc, .5, 1.6)[:, :, None], 0, 255) * ha[:, :, None]
k = cv2.resize(np.clip(k, 0, 255).astype(np.uint8), (1024, 1024), interpolation=cv2.INTER_AREA)

# ---- breitere Schultern, Brust und Arme
bt, bi = body; g = np.zeros(len(bt['POSITION']), np.float32)
for j in range(4):
    n = np.array([(1.0 if any(q in x for q in ('Clavicle', 'UpperArm')) else .8 if 'Spine2' in x or 'Spine1' in x else .6 if 'Forearm' in x else 0) for x in names], np.float32); g += n[bt['JOINTS_0'][:, j]] * bt['WEIGHTS_0'][:, j]
p = bt['POSITION']; at = {}
for i, q in enumerate(np.round(p * 1e4).astype(int)): at.setdefault(tuple(q), []).append(i)
nn = bt['NORMAL'].copy()
for l in at.values(): nn[l] = bt['NORMAL'][l].mean(0)
kragen = np.clip((1.52 - p[:, 1]) / .05, 0, 1); bt['POSITION'] = (p + nn * (g * kragen * .014)[:, None]).astype('<f4')

# ---- Schmuck: Panzerkette, Septum, Ohrring mit Kreuz
hp, hu = head[0]['POSITION'], head[0]['TEXCOORD_0']; uvp = lambda x, y: hp[np.argmin(np.hypot(hu[:, 0] - x / 640, hu[:, 1] - y / 640))]
G = dict(p=[], n=[], i=[], b=[], c=0)
def torus(mat, R, r, bone, a=12, b=6, sx=1):
    for i in range(a):
        for j in range(b):
            u, v = i / a * 2 * np.pi, j / b * 2 * np.pi; G['p'].append(mat[:3, :3] @ [np.cos(u) * (R + r * np.cos(v)) * sx, np.sin(u) * (R + r * np.cos(v)), r * np.sin(v)] + mat[:3, 3]); G['n'].append(mat[:3, :3] @ [np.cos(u) * np.cos(v), np.sin(u) * np.cos(v), np.sin(v)]); G['b'].append(bone); q = lambda x, y: G['c'] + (x % a) * b + y % b; G['i'] += [q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j), q(i + 1, j + 1), q(i, j + 1)]
    G['c'] += a * b
def kasten(c, h, bone):
    for ax in range(3):
        for sg in (-1, 1):
            n = np.zeros(3); n[ax] = sg; u = np.zeros(3); u[(ax + 1) % 3] = 1; v = np.cross(n, u)
            for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1)): G['p'].append(np.array(c) + (n + u * x + v * y) * h); G['n'].append(n); G['b'].append(bone)
            G['i'] += [G['c'] + q for q in (0, 1, 2, 0, 2, 3)]; G['c'] += 4
def M(c, x, y, z): m = np.eye(4); m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = x, y, z, c; return m
tri = hp[head[1].reshape(-1, 3)]
def strahl(o, d):
    e1, e2 = tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]; h = np.cross(d, e2); a = (e1 * h).sum(1); a[np.abs(a) < 1e-12] = 1e-12; s = o - tri[:, 0]; u = (s * h).sum(1) / a; q = np.cross(s, e1); v = (q @ d) / a; t = (e2 * q).sum(1) / a; ok = (u >= 0) & (v >= 0) & (u + v <= 1) & (t > .01) & (t < .2); return t[ok].max() if ok.any() else None
N = 46; pts = []; nz = float(np.median(hp[(hp[:, 1] > 1.5) & (hp[:, 1] < 1.53) & (np.abs(hp[:, 0]) < .08), 2]))
for i in range(N):
    a = i / N * 2 * np.pi; d = np.array([np.sin(a), 0, np.cos(a)]); y = 1.522 - .030 * (.5 + .5 * np.cos(a)) ** 1.5; o = np.array([0, y, nz]); t_ = strahl(o, d); pts.append(o + d * (min(t_ if t_ and t_ < .13 else .064, .078) + .007))
pts = np.array(pts)
for _ in range(2): pts = (np.roll(pts, 1, 0) + pts * 2 + np.roll(pts, -1, 0)) / 4
for i in range(N):
    c = pts[i]; x = pts[(i + 1) % N] - pts[i - 1]; x /= np.linalg.norm(x); r = c - [0, c[1], nz]; r /= np.linalg.norm(r); r -= x * (r @ x); r /= np.linalg.norm(r); y = np.cross(r, x); w = .55 if i % 2 else -.55; torus(M(c, x, y * np.cos(w) + r * np.sin(w), r * np.cos(w) - y * np.sin(w)), .0042, .00155, SP, 10, 5, 1.45)
nase = uvp(320, 240); torus(M(nase + [0, -.0026, .0012], [1, 0, 0], [0, 1, 0], [0, 0, 1]), .0052, .0010, HD, 14, 6)
ohr = min((uvp(x, y) for x in range(140, 172, 3) for y in range(246, 268, 3)), key=lambda q: q[1]); sx = np.sign(ohr[0]); print('Ohr', ohr, 'Nase', nase)
torus(M(ohr + [sx * .002, -.003, 0], [0, 0, 1], [0, 1, 0], [1, 0, 0]), .0055, .0009, HD, 14, 6); c = ohr + [sx * .003, -.021, 0]; kasten(c, np.array([.0008, .0105, .0014]), HD); kasten(c + [0, .003, 0], np.array([.0008, .0014, .0062]), HD)
n = len(G['p']); jo = np.zeros((n, 4), '<u2'); jo[:, 0] = G['b']; we = np.zeros((n, 4), '<f4'); we[:, 0] = 1; sch = ({'POSITION': np.array(G['p'], '<f4'), 'NORMAL': np.array(G['n'], '<f4'), 'TEXCOORD_0': np.zeros((n, 2), '<f4'), 'JOINTS_0': jo, 'WEIGHTS_0': we}, np.array(G['i'], '<u2'))

# ---- zusammensetzen
blob = bytearray(); bv, ac, im, tx = [], [], [], []
def push(b, tg=None):
    while len(blob) % 4: blob.append(0)
    bv.append(dict({'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(b)}, **({'target': tg} if tg else {}))); blob.extend(b); return len(bv) - 1
def acc(a, ct, ty, tg=None, mm=False):
    x = {'bufferView': push(a.tobytes(), tg), 'componentType': ct, 'count': len(a), 'type': ty}
    if mm: x['min'] = a.min(0).tolist(); x['max'] = a.max(0).tolist()
    ac.append(x); return len(ac) - 1
def bild(i, q, n): im.append({'bufferView': push(cv2.imencode('.webp', i, [cv2.IMWRITE_WEBP_QUALITY, q])[1].tobytes()), 'mimeType': 'image/webp', 'name': n}); tx.append({'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': len(im) - 1}}}); return {'index': len(tx) - 1}
kl = lambda f, k: cv2.resize(tex(f, k), (512, 512), interpolation=cv2.INTER_AREA); mats, prims = [], []
for (at, ix), g in ((body, {'name': 'pc_rico_body', 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': .62, 'baseColorTexture': bild(np.clip(t, 0, 255).astype(np.uint8), 82, 'jacke')}, 'normalTexture': bild(kl(JACKE, 'body_normal'), 66, 'jacke_n')}), (head, {'name': 'pc_rico_head', 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': .55, 'baseColorTexture': bild(k, 88, 'kopf')}, 'normalTexture': bild(kl(KOPF, 'head_normal'), 66, 'kopf_n')}), (sch, {'name': 'pc_rico_schmuck_hat', 'pbrMetallicRoughness': {'metallicFactor': 1, 'roughnessFactor': .24, 'baseColorFactor': [.78, .78, .8, 1]}})):
    a = {k_: acc(v.astype('<u2' if k_ == 'JOINTS_0' else '<f4'), 5123 if k_ == 'JOINTS_0' else 5126, {'POSITION': 'VEC3', 'NORMAL': 'VEC3', 'TEXCOORD_0': 'VEC2'}.get(k_, 'VEC4'), 34962, k_ == 'POSITION') for k_, v in at.items()}; mats.append(g); prims.append({'attributes': a, 'indices': acc(ix.astype('<u2'), 5123, 'SCALAR', 34963), 'material': len(mats) - 1})
J['meshes'] = [{'name': 'pc_rico', 'primitives': prims}]; J['nodes'][-1]['name'] = 'pc_rico'; J['skins'][0]['inverseBindMatrices'] = acc(ib, 5126, 'MAT4')
while len(blob) % 4: blob.append(0)
J.update(materials=mats, textures=tx, images=im, accessors=ac, bufferViews=bv, buffers=[{'byteLength': len(blob)}]); js = json.dumps(J, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
open(OUT, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + blob); print(OUT, os.path.getsize(OUT) // 1024, 'KB', n, 'Schmuckpunkte'); cv2.imwrite('/tmp/rico_kopf.jpg', k); cv2.imwrite('/tmp/rico_jacke.jpg', np.clip(t, 0, 255))
