#!/usr/bin/env python3
"""Menschen für TASCHI aufbereiten (Microsoft Rocketbox, MIT) – Quelle: ../ricorewi-world/assets/people.
Verkleinert die Texturen, schreibt je Eckpunkt das Kleidungsstück (Farbe: R Oberteil, G Hose, B Schuhe) und die Durchschnittsfarben
(extras der Szene) dazu und fasst die Bewegungen je Geschlecht zusammen (15 Bilder/s, Finger und Gesicht nur als Haltung).
Aufruf im Ordner taschi: python3 tools/menschen.py"""
import struct, json, io, os, sys
import numpy as np
from PIL import Image
SRC, DST = '../ricorewi-world/assets/people/', 'assets/menschen/'
PEOPLE = 'r00 r01 r02 r03 r05 r08 r09 r10 r11 r12 r13 r14 r15 r17 r18 r19 r20 r21 r22 r23 r25 r28 r29 r30 k01 k02 k03 k04'.split()
CLIPS = 'idle walk run talk wave cheer'.split()
CT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}

def load(p):
    d = open(p, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; return json.loads(d[20:20 + n]), d[28 + n:]
def acc(j, b, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; n = NC[a['type']]; t = np.dtype(CT[a['componentType']]); o = v.get('byteOffset', 0) + a.get('byteOffset', 0); s = v.get('byteStride') or t.itemsize * n
    return np.stack([np.frombuffer(b, t, n, o + k * s) for k in range(a['count'])]) if s != t.itemsize * n else np.frombuffer(b, t, a['count'] * n, o).reshape(-1, n)
class Out:
    def __init__(s): s.b = bytearray(); s.v = []; s.a = []
    def view(s, data, target=None):
        while len(s.b) % 4: s.b.append(0)
        v = {'buffer': 0, 'byteOffset': len(s.b), 'byteLength': len(data)}
        if target: v['target'] = target
        s.b += data; s.v.append(v); return len(s.v) - 1
    def acc(s, x, typ, norm=False, target=None, mm=False):
        ct = {'f4': 5126, 'u2': 5123, 'u1': 5121, 'u4': 5125, 'i2': 5122}[x.dtype.str[1:]]; a = {'bufferView': s.view(x.tobytes(), target), 'componentType': ct, 'count': len(x), 'type': typ}
        if norm: a['normalized'] = True
        if mm: a['min'] = np.atleast_1d(x.min(0)).tolist(); a['max'] = np.atleast_1d(x.max(0)).tolist()
        s.a.append(a); return len(s.a) - 1
    def save(s, j, p):
        while len(s.b) % 4: s.b.append(0)
        j['bufferViews'] = s.v; j['accessors'] = s.a; j['buffers'] = [{'byteLength': len(s.b)}]; q = json.dumps(j, separators=(',', ':')).encode(); q += b' ' * (-len(q) % 4)
        open(p, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(q) + len(s.b)) + struct.pack('<II', len(q), 0x4E4F534A) + q + struct.pack('<II', len(s.b), 0x004E4942) + s.b)

def person(k):
    j, b = load(SRC + 'pc_' + k + '.glb'); o = Out(); names = [j['nodes'][n]['name'] for n in j['skins'][0]['joints']]
    def reg(n):
        if any(q in n for q in ('Foot', 'Toe')): return 2
        if any(q in n for q in ('Pelvis', 'Thigh', 'Calf')): return 1
        return 0
    R = np.array([reg(n) for n in names]); hand = np.array(['Hand' in n or 'Finger' in n for n in names])
    imgs = []
    for im in j['images']:
        v = j['bufferViews'][im['bufferView']]; imgs.append(Image.open(io.BytesIO(b[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])))
    tex = lambda m: imgs[(lambda t: t.get('source', t.get('extensions', {}).get('EXT_texture_webp', {}).get('source')))(j['textures'][m['pbrMetallicRoughness']['baseColorTexture']['index']])]
    S = {'top': [], 'bottom': [], 'shoes': [], 'skin': []}; prims = []
    for m in j['meshes']:
        for p in m['primitives']:
            A = p['attributes']; mat = j['materials'][p['material']]; J = acc(j, b, A['JOINTS_0']); W = acc(j, b, A['WEIGHTS_0']).astype('f4'); W /= np.maximum(W.sum(1, keepdims=True), 1e-6); uv = acc(j, b, A['TEXCOORD_0']).astype('f4')
            w = np.stack([np.where(R[J] == q, W, 0).sum(1) for q in range(3)], 1)
            if mat['name'].endswith('_body'):
                im = np.asarray(tex(mat).convert('RGB').resize((256, 256))).astype('f4') / 255; px = im[np.clip((uv[:, 1] % 1 * 256).astype(int), 0, 255), np.clip((uv[:, 0] % 1 * 256).astype(int), 0, 255)]
                hw = np.where(hand[J], W, 0).sum(1) > .9; skin = np.median(px[hw], 0) if hw.sum() > 20 else np.array([.75, .56, .45]); S['skin'] = skin.tolist()
                nc = lambda c: c / np.maximum(c.sum(-1, keepdims=True), .05)
                bare = (np.linalg.norm(nc(px) - nc(skin), axis=1) < .06) & (px.sum(1) > skin.sum() * .6)
                for q, nme in enumerate(('top', 'bottom', 'shoes')):
                    s = (w[:, q] > .8) & ~bare & ~hw; S[nme] = (np.median(px[s], 0) if s.sum() > 20 else np.median(px[w[:, q] > .5], 0)).tolist()
                # Saum: Stoff an der Hüfte in der Farbe des Oberteils gehört zum Oberteil
                ps = acc(j, b, A['POSITION']); hip = (w[:, 1] > .3) & (ps[:, 1] > ps[w[:, 1] > .5][:, 1].max() - .3) & ~hw
                near = np.linalg.norm(px - S['top'], axis=1) < np.linalg.norm(px - S['bottom'], axis=1) * .5
                if np.linalg.norm(np.subtract(S['top'], S['bottom'])) > .12 and k != 'r23': w[hip & near] = [1, 0, 0]
            pos = acc(j, b, A['POSITION']).astype('<f4'); nor = acc(j, b, A['NORMAL']).astype('f4'); nor /= np.maximum(np.linalg.norm(nor, axis=1, keepdims=True), 1e-6)
            idx = acc(j, b, p['indices']).reshape(-1).astype('<u2')
            prims.append({'attributes': {'POSITION': o.acc(pos, 'VEC3', target=34962, mm=True), 'NORMAL': o.acc(np.concatenate([np.round(nor * 32767), np.zeros((len(nor), 1))], 1).astype('<i2')[:, :3].copy() if False else nor.astype('<f4'), 'VEC3', target=34962), 'TEXCOORD_0': o.acc(uv.astype('<f4'), 'VEC2', target=34962),
                'JOINTS_0': o.acc(J.astype('u1'), 'VEC4', target=34962), 'WEIGHTS_0': o.acc(np.round(W * 65535).astype('<u2'), 'VEC4', True, 34962), 'COLOR_0': o.acc(np.concatenate([np.round(w * 255), np.full((len(w), 1), 255)], 1).astype('u1'), 'VEC4', True, 34962)}, 'indices': o.acc(idx, 'SCALAR', target=34963), 'material': p['material']})
    ibm = o.acc(acc(j, b, j['skins'][0]['inverseBindMatrices']).astype('<f4'), 'MAT4'); j['skins'][0]['inverseBindMatrices'] = ibm
    for i, im in enumerate(imgs):
        n = j['images'][i].get('name', ''); nrm = 'normal' in n or n.endswith('_n'); size = 512 if nrm else 1024 if 'body' in n else 512
        if max(im.size) > size: im = im.resize((size, size * im.size[1] // im.size[0]), Image.LANCZOS)
        f = io.BytesIO(); im.save(f, 'WEBP', quality=70 if nrm else 76, method=6); j['images'][i] = {'mimeType': 'image/webp', 'name': n, 'bufferView': o.view(f.getvalue())}
    j['meshes'] = [{'name': 'mensch', 'primitives': prims}]; mi = [i for i, n in enumerate(j['nodes']) if 'mesh' in n]; assert len(mi) == 1, mi; j['nodes'][mi[0]]['mesh'] = 0
    j['scenes'][0]['extras'] = {q: [round(x, 3) for x in v] for q, v in S.items()}; o.save(j, DST + k + '.glb'); print(k, os.path.getsize(DST + k + '.glb') // 1024, 'KB', j['scenes'][0]['extras'])

def moves(g):
    out = None
    for c in CLIPS:
        j, b = load(SRC + g + '_' + c + '.glb')
        if out is None: o = Out(); out = {'asset': j['asset'], 'scene': 0, 'scenes': j['scenes'], 'nodes': j['nodes'], 'animations': []}; at = {n.get('name'): i for i, n in enumerate(j['nodes'])}
        an = j['animations'][0]; T = {}; ch = []; sm = []
        for x in an['channels']:
            n = j['nodes'][x['target']['node']].get('name'); path = x['target']['path']
            if n not in at or path == 'scale' or (path == 'translation' and n not in ('Bip01', 'Bip01 Pelvis')): continue
            s = an['samplers'][x['sampler']]; t = acc(j, b, s['input']).reshape(-1); v = acc(j, b, s['output']).astype('f4')
            still = not any(q in n for q in ('Bip01', )) or any(q in n for q in ('Finger', 'Lip', 'Eye', 'Mouth', 'Jaw', 'Nose', 'Cheek', 'Tongue', 'Masseter', 'Caninus', 'eyebrow'))
            step = 1 if still else max(1, round((len(t) - 1) / max(.01, t[-1]) / 15)); ix = np.array([0]) if still else np.unique(np.r_[np.arange(0, len(t), step), len(t) - 1])
            tt, vv = t[ix].astype('<f4'), v[ix]
            key = tt.tobytes()
            if key not in T: T[key] = o.acc(tt.copy(), 'SCALAR', mm=True)
            if path == 'rotation': vv = o.acc(np.round(np.clip(vv, -1, 1) * 32767).astype('<i2'), 'VEC4', True)
            else: vv = o.acc(vv.astype('<f4'), 'VEC3')
            sm.append({'input': T[key], 'output': vv, 'interpolation': 'LINEAR'}); ch.append({'sampler': len(sm) - 1, 'target': {'node': at[n], 'path': path}})
        out['animations'].append({'name': c, 'channels': ch, 'samplers': sm})
    o.save(out, DST + 'anim_' + g + '.glb'); print('anim', g, os.path.getsize(DST + 'anim_' + g + '.glb') // 1024, 'KB')
for k in PEOPLE: person(k)
for g in 'mf': moves(g)
