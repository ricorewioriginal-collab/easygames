#!/usr/bin/env python3
"""Funkhaus Reality – Modelle aus RicoReWi World übernehmen und verkleinern (Quellen und Lizenzen: FunkhausReality/CREDITS.md).
Figuren: Gewichte/Normalen/UV kompakt (KHR_mesh_quantization). Bewegungen: jedes 2. Bild, Drehungen als int16.
Aufruf im Wurzelordner: python3 tools/funkhaus-assets.py"""
import json, struct, os, io
import numpy as np
from PIL import Image
SRC, DST = 'ricorewi-world/assets/', 'FunkhausReality/assets/'
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def read(f):
    b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; return json.loads(b[20:20 + n]), b[20 + n + 8:]
def acc(j, B, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = CT[a['componentType']]; c = NC[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride') or 0; sz = np.dtype(t).itemsize * c
    if st and st != sz: return np.stack([np.frombuffer(B, t, c, o + k * st) for k in range(a['count'])])
    return np.frombuffer(B, t, a['count'] * c, o).reshape(a['count'], c)
class W:
    def __init__(s): s.b = bytearray(); s.v = []; s.a = []
    def view(s, raw, stride=None):
        while len(s.b) % 4: s.b.append(0)
        v = {'buffer': 0, 'byteOffset': len(s.b), 'byteLength': len(raw)}
        if stride: v['byteStride'] = stride
        s.b += raw; s.v.append(v); return len(s.v) - 1
    def acc(s, arr, typ, norm=False, mm=False, vert=False):
        arr = np.ascontiguousarray(arr); it = arr.dtype.itemsize * arr.shape[1]; st = None
        if vert and it % 4:
            p = 4 - it % 4; raw = np.zeros((len(arr), it + p), np.uint8); raw[:, :it] = arr.view(np.uint8).reshape(len(arr), it); st = it + p; vw = s.view(raw.tobytes(), st)
        else: vw = s.view(arr.tobytes())
        a = {'bufferView': vw, 'componentType': {v: k for k, v in CT.items()}[arr.dtype.type], 'count': len(arr), 'type': typ}
        if norm: a['normalized'] = True
        if mm: a['min'] = [float(x) for x in arr.min(0)]; a['max'] = [float(x) for x in arr.max(0)]
        s.a.append(a); return len(s.a) - 1
    def save(s, j, f):
        j['bufferViews'] = s.v; j['accessors'] = s.a; j['buffers'] = [{'byteLength': len(s.b)}]; js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); s.b += b'\0' * (-len(s.b) % 4)
        open(f, 'wb').write(b'glTF' + struct.pack('<II', 2, 28 + len(js) + len(s.b)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(s.b)) + b'BIN\0' + bytes(s.b))
def model(src, dst, tex=1024, q=82):
    j, B = read(src); w = W(); done = {}
    def cp(i, name=None):
        if (i, name) in done: return done[(i, name)]
        a = j['accessors'][i]; d = acc(j, B, i); n = a.get('normalized', False); vert = name is not None
        if name == 'NORMAL' and d.dtype == np.float32: d = np.round(np.clip(d, -1, 1) * 127).astype(np.int8); n = True
        elif name == 'WEIGHTS_0' and d.dtype == np.float32:
            d = d / np.maximum(d.sum(1, keepdims=True), 1e-6); d = np.round(d * 255).astype(np.int32); d[np.arange(len(d)), d.argmax(1)] += 255 - d.sum(1); d = d.astype(np.uint8); n = True
        elif name == 'JOINTS_0' and d.max() < 256: d = d.astype(np.uint8)
        elif name == 'TEXCOORD_0' and d.dtype == np.float32 and d.min() >= 0 and d.max() <= 1: d = np.round(d * 65535).astype(np.uint16); n = True
        elif name == 'idx' and d.dtype == np.uint32 and d.max() < 65536: d = d.astype(np.uint16)
        done[(i, name)] = r = w.acc(d, a['type'], n, name == 'POSITION', vert and name != 'idx'); return r
    for m in j.get('meshes', []):
        for p in m['primitives']:
            p['attributes'] = {k: cp(v, k) for k, v in p['attributes'].items() if k in ('POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0')}; p['indices'] = cp(p['indices'], 'idx'); p.pop('targets', None)
        m.pop('weights', None)
    for s in j.get('skins', []): s['inverseBindMatrices'] = cp(s['inverseBindMatrices'])
    for im in j.get('images', []):
        v = j['bufferViews'][im['bufferView']]; raw = B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]; I = Image.open(io.BytesIO(raw))
        if I.width > tex or im['mimeType'] != 'image/webp':
            I.thumbnail((tex, tex), Image.LANCZOS); o = io.BytesIO(); I.save(o, 'JPEG' if im['mimeType'] == 'image/jpeg' else 'WEBP', quality=q); raw = o.getvalue()
        im['bufferView'] = w.view(raw)
    j.pop('animations', None); e = set(j.get('extensionsUsed', [])) | {'KHR_mesh_quantization'}; j['extensionsUsed'] = sorted(e); j['extensionsRequired'] = sorted(set(j.get('extensionsRequired', [])) | {'KHR_mesh_quantization'}); w.save(j, dst)
def anims(g, names, dst):
    out = None; w = W(); an = []
    for nm in names:
        j, B = read(f'{SRC}people/{g}_{nm}.glb'); a = j['animations'][0]; T = {}; S = []; C = []
        if out is None: out = {'asset': {'version': '2.0'}, 'scene': 0, 'scenes': j['scenes'], 'nodes': [{k: v for k, v in n.items() if k in ('name', 'children', 'translation', 'rotation', 'scale')} for n in j['nodes']]}; idx = {n.get('name'): i for i, n in enumerate(out['nodes'])}
        for c in a['channels']:
            s = a['samplers'][c['sampler']]; path = c['target']['path']; nn = j['nodes'][c['target']['node']].get('name')
            if path == 'scale' or nn not in idx or (path == 'translation' and nn != 'Bip01'): continue
            t = acc(j, B, s['input']); v = acc(j, B, s['output']).astype(np.float32)
            if v.shape[1] == 4 and np.abs(v - v[0]).max() < 1e-3: k = np.array([0])
            else: k = np.unique(np.append(np.arange(0, len(t), 2), len(t) - 1))
            key = tuple(np.round(t[k, 0], 4))
            if key not in T: T[key] = w.acc(t[k].astype(np.float32), 'SCALAR', mm=True)
            o = w.acc(np.round(np.clip(v[k], -1, 1) * 32767).astype(np.int16), 'VEC4', True) if path == 'rotation' else w.acc(v[k], 'VEC3')
            S.append({'input': T[key], 'output': o, 'interpolation': 'LINEAR'}); C.append({'sampler': len(S) - 1, 'target': {'node': idx[nn], 'path': path}})
        an.append({'name': nm, 'samplers': S, 'channels': C})
    out['animations'] = an; w.save(out, dst)
for p in ['r00', 'r02', 'r04', 'r06', 'r08', 'r14', 'r16', 'r19', 'r03', 'r05', 'r07', 'r09', 'r12', 'r21', 'r23', 'r28', 'rico']: model(f'{SRC}people/pc_{p}.glb', f'{DST}people/{p}.glb')
for g in 'mf': anims(g, ['idle', 'walk', 'run', 'talk', 'sit', 'dance1', 'dance3', 'cheer', 'clap', 'laugh', 'wave', 'drink'], f'{DST}people/anim_{g}.glb')
for f in ['sofa_02', 'modern_arm_chair_01', 'modern_coffee_table_01', 'dining_chair_02', 'potted_plant_01', 'potted_plant_02']: model(f'{SRC}furn/{f}.glb', f'{DST}furn/{f}.glb', 512, 80)
for f in ['wood_col', 'wood_nor', 'marble_col', 'velvet_col', 'velvet_nor', 'grass_col', 'grass_nor', 'water_nor', 'paving_col', 'paving_nor', 'linen_col']:
    I = Image.open(f'{SRC}tex/{f}.jpg').convert('RGB'); I.thumbnail((768, 768), Image.LANCZOS); I.save(f'{DST}tex/{f}.jpg', quality=80, progressive=True)
