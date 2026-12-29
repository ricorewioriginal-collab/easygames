#!/usr/bin/env python3
"""Titanparcours: Athleten-Baukasten aus den Rocketbox-Figuren (MIT) der easygames.
Zwei Sportkörper (Trikot + Hose, neutral eingefärbt, mit Farbmaske) und viele Köpfe auf demselben Skelett → jede Kombination ist ein
vollständiger Läufer in Teamfarbe. Dazu komplette Team-Figuren (RicoReWi, Marco, Andrew, Andy, Teresa).
  python3 tools/titan-figuren.py [Zielordner]
Maske: R = Haut, G = Oberteil, B = Hose. Farben setzt das Spiel (athlet.js)."""
import sys, os, json, struct, io
import numpy as np, cv2
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(R, 'ricorewi-world/assets/people/'); OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(R, 'anmacha-funkparcours/assets/fig/')
CT = {5120: ('i1', 127.), 5121: ('u1', 255.), 5122: ('<i2', 32767.), 5123: ('<u2', 65535.), 5125: ('<u4', 1), 5126: ('<f4', 1)}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


def load(n):
    d = open(SRC + n + '.glb', 'rb').read(); l = struct.unpack_from('<I', d, 12)[0]; J = json.loads(d[20:20 + l]); B = d[28 + l:]
    def acc(i):
        a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; t, q = CT[a['componentType']]; w = NC[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); s = v.get('byteStride')
        x = np.frombuffer(B, t, a['count'] * w, o).reshape(-1, w) if not s else np.stack([np.frombuffer(B, t, w, o + k * s) for k in range(a['count'])])
        return x / q if a.get('normalized') else x.copy()
    def img(mat, key='c'):
        t = (mat['pbrMetallicRoughness'].get('baseColorTexture') if key == 'c' else mat.get('normalTexture'))
        if not t: return None
        t = J['textures'][t['index']]; i = t.get('extensions', {}).get('EXT_texture_webp', {}).get('source', t.get('source')); v = J['bufferViews'][J['images'][i]['bufferView']]; s = v.get('byteOffset', 0)
        return cv2.imdecode(np.frombuffer(B[s:s + v['byteLength']], np.uint8), cv2.IMREAD_UNCHANGED)
    P = {}
    for m in J['meshes']:
        for p in m['primitives']:
            mt = J['materials'][p['material']]; k = mt['name'].replace(n + '_', '')
            P[k] = {'a': {q: acc(i) for q, i in p['attributes'].items()}, 'i': acc(p['indices']).ravel().astype(np.int64), 'c': img(mt), 'n': img(mt, 'n'), 'mat': mt}
    sk = J['skins'][0]; return J, P, acc(sk['inverseBindMatrices']), [J['nodes'][i]['name'] for i in sk['joints']]


class Glb:
    def __init__(s): s.b = bytearray(); s.J = {'asset': {'version': '2.0', 'generator': 'titan-figuren.py'}, 'bufferViews': [], 'accessors': [], 'images': [], 'textures': [], 'samplers': [{}], 'materials': [], 'meshes': [{'primitives': []}], 'extensionsUsed': ['EXT_texture_webp', 'KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization']}
    def push(s, x, tg=None):
        while len(s.b) % 4: s.b += b'\0'
        v = {'buffer': 0, 'byteOffset': len(s.b), 'byteLength': len(x)}
        if tg: v['target'] = tg
        s.b += x; s.J['bufferViews'].append(v); return len(s.J['bufferViews']) - 1
    def acc(s, x, ct, ty, tg=None, norm=False, mm=False):
        w = x.shape[1] if x.ndim > 1 else 1; pad = x
        if tg == 34962 and x.itemsize * w % 4:   # Vertexdaten auf 4 Byte ausrichten
            st = (x.itemsize * w + 3) // 4 * 4; raw = np.zeros((len(x), st), 'u1'); raw[:, :x.itemsize * w] = np.frombuffer(x.tobytes(), 'u1').reshape(len(x), -1); i = s.push(raw.tobytes(), tg); s.J['bufferViews'][i]['byteStride'] = st
        else: i = s.push(pad.tobytes(), tg)
        a = {'bufferView': i, 'componentType': ct, 'count': len(x), 'type': ty}
        if norm: a['normalized'] = True
        if mm: a['min'] = x.min(0).tolist(); a['max'] = x.max(0).tolist()
        s.J['accessors'].append(a); return len(s.J['accessors']) - 1
    def tex(s, im, q, size=None):
        if size and im.shape[0] != size: im = cv2.resize(im, (size, size), interpolation=cv2.INTER_AREA)
        i = s.push(cv2.imencode('.webp', np.clip(im, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q])[1].tobytes()); s.J['images'].append({'bufferView': i, 'mimeType': 'image/webp'}); s.J['textures'].append({'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': len(s.J['images']) - 1}}}); return {'index': len(s.J['textures']) - 1}
    def prim(s, a, ix, mat):
        used, inv = np.unique(ix, return_inverse=True); a = {k: v[used] for k, v in a.items()}; ix = inv.astype('<u2')
        w = np.round(a['WEIGHTS_0'] * 255).astype(int); w[np.arange(len(w)), w.argmax(1)] += 255 - w.sum(1)
        at = {'POSITION': s.acc(a['POSITION'].astype('<f4'), 5126, 'VEC3', 34962, mm=True), 'NORMAL': s.acc(np.clip(np.round(a['NORMAL'] * 127), -127, 127).astype('i1'), 5120, 'VEC3', 34962, True),
              'TEXCOORD_0': s.acc(np.round(np.clip(a['TEXCOORD_0'], 0, 1) * 65535).astype('<u2'), 5123, 'VEC2', 34962, True) if a['TEXCOORD_0'].min() >= -.001 and a['TEXCOORD_0'].max() <= 1.001 else s.acc(a['TEXCOORD_0'].astype('<f4'), 5126, 'VEC2', 34962),
              'JOINTS_0': s.acc(np.round(a['JOINTS_0']).astype('u1'), 5121, 'VEC4', 34962), 'WEIGHTS_0': s.acc(w.astype('u1'), 5121, 'VEC4', 34962, True)}
        s.J['materials'].append(mat); s.J['meshes'][0]['primitives'].append({'attributes': at, 'indices': s.acc(ix, 5123, 'SCALAR', 34963), 'material': len(s.J['materials']) - 1})
    def save(s, name, J0, ib):
        nodes = json.loads(json.dumps(J0['nodes'])); mi = next(i for i, n in enumerate(nodes) if 'mesh' in n); nodes[mi]['mesh'] = 0; nodes[mi].pop('extras', None)
        sk = json.loads(json.dumps(J0['skins'][0])); sk['inverseBindMatrices'] = s.acc(ib.astype('<f4'), 5126, 'MAT4'); s.J.update(nodes=nodes, skins=[sk], scenes=[{'nodes': J0['scenes'][0]['nodes']}], scene=0)
        while len(s.b) % 4: s.b += b'\0'
        s.J['buffers'] = [{'byteLength': len(s.b)}]; j = json.dumps(s.J, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
        with open(os.path.join(OUT, name + '.glb'), 'wb') as f: f.write(struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(s.b)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(s.b), 0x004E4942) + bytes(s.b))
        print(name, (28 + len(j) + len(s.b)) // 1024, 'KB')


def mat(n, rough, c=None, nrm=None, **k):
    m = {'name': n, 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': rough}}
    if c: m['pbrMetallicRoughness']['baseColorTexture'] = c
    if nrm: m['normalTexture'] = nrm
    m.update(k); return m
blur = lambda m, s: cv2.GaussianBlur(m.astype(np.float32), (0, 0), s)
F = 1024 / 500.
def box(*rs):
    m = np.zeros((1024, 1024), np.float32)
    for x0, y0, x1, y1 in rs: m[int(y0 * F):int(y1 * F), int(x0 * F):int(x1 * F)] = 1
    return m
def skinpx(t): h = cv2.cvtColor(t[:, :, :3].astype(np.uint8), cv2.COLOR_BGR2HSV); return (((h[:, :, 0] < 22) | (h[:, :, 0] > 170)) & (h[:, :, 1] > 40) & (h[:, :, 2] > 90)).astype(np.float32)
def tone(k):   # Hautton: mittlere Wangenfarbe (sRGB, RGB-Reihenfolge)
    k = cv2.resize(k[:, :, :3], (1024, 1024)); p = np.concatenate([k[int(172 * F):int(200 * F), int(186 * F):int(212 * F)].reshape(-1, 3), k[int(172 * F):int(200 * F), int(288 * F):int(314 * F)].reshape(-1, 3)]); return np.median(p, 0)[::-1]


def koerper(name, src, top, bottom, shoe):
    J, P, ib, nm = load(src); b = P['body']; t = cv2.resize(b['c'][:, :, :3], (1024, 1024)).astype(np.float32); T, H, S = box(*top), box(*bottom), box(*shoe); sk = skinpx(t)
    blau = ((t[:, :, 0] > t[:, :, 2] * 1.35) & (t[:, :, 0] > 40)).astype(np.float32); blau = cv2.dilate(cv2.morphologyEx(blau, cv2.MORPH_CLOSE, np.ones((9, 9))), np.ones((7, 7)))
    if name == 'body_m': T = np.maximum(T, blau); S = S * (1 - blau)
    T = T * (1 - (cv2.morphologyEx(sk, cv2.MORPH_OPEN, np.ones((5, 5))) > .5)); H = H * (1 - S); T *= (1 - S) * (1 - H); hmask = (1 - T) * (1 - H) * (1 - S); g = t.mean(2)
    out = t.copy()
    for m, z in ((T, 172.), (H, 160.)):   # Stoff: nur Falten und Webung behalten (neutrales Grau), Farbe kommt aus dem Spiel
        loc = blur(g * m, 30) / np.maximum(blur(m, 30), 1e-3); d = np.clip(g / np.maximum(loc, 8), .45, 1.45); d = 1 + (d - 1) * 1.15; out = out * (1 - m[..., None]) + (z * d)[..., None] * m[..., None]
    fuell = blur(t * (hmask * sk)[..., None], 14) / np.maximum(blur(hmask * sk, 14), 1e-4)[..., None]; loch = blur(cv2.dilate(hmask * (1 - sk), np.ones((5, 5))) * hmask, 1)[..., None]; t = t * (1 - loch) + fuell * loch   # Randpixel (Träger, Säume) mit Haut füllen
    s = hmask * sk; med = np.median(t[s > .5], 0); sm = blur(hmask, .8)[..., None]; out = out * (1 - hmask[..., None]) + np.clip(t / med * 190., 0, 255) * hmask[..., None]
    M = np.stack([blur(H, .7), blur(T, .7), blur(hmask, .7)], 2) * 255   # BGR → R = Haut, G = Oberteil, B = Hose
    G = Glb(); c = G.tex(out, 82, 1024); n = G.tex(b['n'], 80, 512); k = G.tex(M, 88, 512); G.prim(b['a'], b['i'], mat('body', .78, c, n, emissiveTexture=k))   # Maske reist als emissiveTexture mit (Spiel nutzt sie nur als Maske)
    # Hals und Schultern der Vorlage unter den Kopf (schließt Lücken bei anderen Köpfen)
    h = P['head']; hj = np.linalg.inv(ib[nm.index('Bip01 Head')].reshape(4, 4).T)[:3, 3]; q = h['a']['POSITION'][h['i'].reshape(-1, 3)]; tr = h['i'].reshape(-1, 3)[(q[:, :, 1].max(1) < hj[1] + .01) & (np.hypot(q[:, :, 0], q[:, :, 2] - hj[2]).max(1) < .24)]
    a = {k2: v.copy() for k2, v in h['a'].items()}; p = a['POSITION']; p[:, [0, 2]] = (p[:, [0, 2]] - hj[[0, 2]]) * .985 + hj[[0, 2]]; p[:, 1] -= .003
    hc = h['c'][:, :, :3].astype(np.float32); hc = np.clip(hc / tone(h['c'])[::-1] * 190, 0, 255); G.prim(a, tr.ravel(), mat('hals', .6, G.tex(hc, 72, 256))); G.save(name, J, ib)


def goatee(t, col=(20, 24, 34)):   # Schnurr- und Kinnbart (Yukoo)
    t = cv2.resize(t[:, :, :3], (1024, 1024)).astype(np.float32); rng = np.random.default_rng(3); m = np.zeros((1024, 1024), np.float32); c = (512, 0)
    cv2.ellipse(m, (int(250 * F), int(193 * F)), (int(26 * F), int(5 * F)), 0, 180, 360, 1, int(5 * F)); cv2.ellipse(m, (int(250 * F), int(226 * F)), (int(20 * F), int(12 * F)), 0, 0, 360, 1, -1); m = blur(m, 5); ha = np.zeros_like(m); ys, xs = np.nonzero(m > .1)
    for i in rng.permutation(len(xs))[:9000]:
        if rng.random() < m[ys[i], xs[i]]: a = np.pi / 2 + rng.normal(0, .35); l = rng.uniform(4, 9); cv2.line(ha, (int(xs[i]), int(ys[i])), (int(xs[i] + np.cos(a) * l), int(ys[i] + np.sin(a) * l)), float(rng.uniform(.5, .95)), 1, cv2.LINE_AA)
    ha = np.clip(blur(ha, .6) + m * .35, 0, .93)[..., None]; return t * (1 - ha) + np.array(col, np.float32) * ha


def kopf(name, src, fn=None):
    J, P, ib, nm = load(src); G = Glb(); h = P['head']; im = h['c'] if fn is None else fn(h['c']); t = tone(h['c'])
    G.prim(h['a'], h['i'], mat('head', .52, G.tex(im[:, :, :3], 84, 768), G.tex(h['n'], 78, 384)))
    if 'hair' in P: r = P['hair']; G.prim(r['a'], r['i'], mat('hair', .58, G.tex(r['c'], 84, 384), None, doubleSided=True, alphaMode='MASK', alphaCutoff=.42))
    if 'schmuck_hat' in P and src != 'pc_rico': pass
    J2 = json.loads(json.dumps(J)); G.save(name, J2, ib); return [int(v) for v in t]


def voll(name, src):   # komplette Figur in eigener Kleidung
    J, P, ib, nm = load(src); G = Glb()
    for k, p in P.items():
        m = p['mat']; r = m['pbrMetallicRoughness'].get('roughnessFactor', .6); o = {q: m[q] for q in ('doubleSided', 'alphaMode', 'alphaCutoff') if q in m}; big = k in ('body', 'head')
        mm = mat(k, r, G.tex(p['c'] if o.get('alphaMode') else p['c'][:, :, :3], 84, 1024 if k == 'body' else 768 if big else 384) if p['c'] is not None else None, G.tex(p['n'], 78, 512 if big else 256) if p['n'] is not None else None, **o)
        if 'baseColorFactor' in m['pbrMetallicRoughness']: mm['pbrMetallicRoughness']['baseColorFactor'] = m['pbrMetallicRoughness']['baseColorFactor']
        mm['pbrMetallicRoughness']['metallicFactor'] = m['pbrMetallicRoughness'].get('metallicFactor', 0); G.prim(p['a'], p['i'], mm)
    G.save(name, J, ib)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); D = {}
    koerper('body_m', 'pc_r29', [(158, 18, 342, 428)], [(0, 0, 152, 97), (348, 0, 500, 97), (0, 212, 150, 248), (350, 212, 500, 248)], [(106, 350, 194, 500), (306, 350, 394, 500)])
    koerper('body_f', 'pc_r20', [(150, 0, 345, 408)], [(0, 258, 163, 500), (337, 258, 500, 500)], [(60, 78, 170, 152), (343, 78, 432, 152), (110, 0, 163, 88), (338, 0, 384, 88), (150, 432, 300, 500)])
    for n, s in dict(m01='pc_r01', m03='pc_r03', m05='pc_r05', m07='pc_r07', m09='pc_r09', m11='pc_r11', m12='pc_r12', m21='pc_r21', m22='pc_r22', m23='pc_r23', m27='pc_r27', m28='pc_r28', m29='pc_r29', m40='pc_h1', rico='pc_rico', andrew='pc_andrew', marco='pc_marco', andy='pc_andy',
                     w00='pc_r00', w02='pc_r02', w04='pc_r04', w06='pc_r06', w08='pc_r08', w10='pc_r10', w13='pc_r13', w15='pc_r15', w16='pc_r16', w17='pc_h2', w18='pc_r18', w19='pc_r19', w20='pc_r20', teresa='pc_teresa').items(): D[n] = kopf('k_' + n, s)
    D['yukoo'] = kopf('k_yukoo', 'pc_h1', goatee)
    for n in ('rico', 'marco', 'andrew', 'andy', 'teresa'): voll('v_' + n, 'pc_' + n)
    print(json.dumps(D))
