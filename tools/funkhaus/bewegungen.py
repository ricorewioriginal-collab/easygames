"""Bewegungen der MakeHuman-Figur auf das Rocketbox-Skelett der Bewohner übertragen und an die vorhandenen Aufnahmen anhängen.
python3 bewegungen.py <mv_m.glb> <mv_f.glb> – schreibt FunkhausReality/assets/people/anim2_{m,f}.glb"""
import json, struct, sys, os
import numpy as np
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../FunkhausReality/assets/people/')
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def read(f): b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; return json.loads(b[20:20 + n]), b[28 + n:]
def acc(j, B, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = CT[a['componentType']]; c = NC[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); d = np.frombuffer(B, t, a['count'] * c, o).reshape(a['count'], c).astype(np.float64)
    return d / {np.int16: 32767, np.uint16: 65535, np.int8: 127, np.uint8: 255}[t] if a.get('normalized') else d
mul = lambda a, b: np.stack([a[..., 3] * b[..., 0] + a[..., 0] * b[..., 3] + a[..., 1] * b[..., 2] - a[..., 2] * b[..., 1], a[..., 3] * b[..., 1] - a[..., 0] * b[..., 2] + a[..., 1] * b[..., 3] + a[..., 2] * b[..., 0], a[..., 3] * b[..., 2] + a[..., 0] * b[..., 1] - a[..., 1] * b[..., 0] + a[..., 2] * b[..., 3], a[..., 3] * b[..., 3] - a[..., 0] * b[..., 0] - a[..., 1] * b[..., 1] - a[..., 2] * b[..., 2]], -1)
inv = lambda q: q * np.array([-1, -1, -1, 1.]); norm = lambda q: q / np.linalg.norm(q, axis=-1, keepdims=True)
def rot(q, v): v = np.broadcast_to(v, q.shape[:-1] + (3,)); t = 2 * np.cross(q[..., :3], v); return v + q[..., 3:] * t + np.cross(q[..., :3], t)
def arc(a, b): a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); return norm(np.append(np.cross(a, b), 1 + a @ b))
class Rig:
    def __init__(s, j):
        s.j = j; s.n = {x.get('name', str(i)).replace(' ', '_'): i for i, x in enumerate(j['nodes'])}; s.p = {c: i for i, x in enumerate(j['nodes']) for c in x.get('children', [])}; s.o = []; s.c = lambda i: [s.o.append(i)] + [s.c(k) for k in j['nodes'][i].get('children', [])]; [s.c(i) for i in j['scenes'][0]['nodes']]
        s.lr = {i: np.array(x.get('rotation', [0, 0, 0, 1.])) for i, x in enumerate(j['nodes'])}; s.lt = {i: np.array(x.get('translation', [0, 0, 0.])) for i, x in enumerate(j['nodes'])}; s.gr, s.gp = s.glob(s.lr, s.lt)
    def glob(s, lr, lt):
        r, p = {}, {}
        for i in s.o:
            q = s.p.get(i)
            if q is None: r[i], p[i] = lr[i], lt[i]
            else: r[i] = mul(r[q], lr[i]); p[i] = p[q] + rot(r[q], lt[i])
        return r, p
MAP = {'Hips': 'Bip01', 'Spine': 'Bip01_Spine', 'Spine1': 'Bip01_Spine1', 'Spine2': 'Bip01_Spine2', 'Neck': 'Bip01_Neck', 'Head': 'Bip01_Head'}; KIND = {}
for S, L in (('Left', 'L'), ('Right', 'R')):
    ch = [('Shoulder', 'Clavicle'), ('Arm', 'UpperArm'), ('ForeArm', 'Forearm'), ('Hand', 'Hand'), ('UpLeg', 'Thigh'), ('Leg', 'Calf'), ('Foot', 'Foot'), ('ToeBase', 'Toe0')] + [(f'Hand{f}{k + 1}', f'Finger{n}{k or ""}') for n, f in enumerate(['Thumb', 'Index', 'Middle', 'Ring', 'Pinky']) for k in range(3)]
    for a, b in ch: MAP[S + a] = f'Bip01_{L}_{b}'
    for a, b in [('Arm', 'ForeArm'), ('ForeArm', 'Hand'), ('Hand', 'HandMiddle1'), ('UpLeg', 'Leg'), ('Leg', 'Foot')] + [(f'Hand{f}{k}', f'Hand{f}{k + 1}') for f in ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'] for k in (1, 2)]: KIND[S + a] = S + b
NAMEN = {'Talk with gestures': 'erzaehl', 'Look around': 'umsehen', 'Lean on wall': 'lehnen', 'Sweep': 'fegen', 'Laugh hard': 'lachen2', 'Cry': 'weinen', 'Point': 'zeigen', 'Thumbs up': 'daumen', 'Bow': 'verbeugen', 'Dance (groove)': 'dance4', 'Dance (party bounce)': 'dance5', 'Handshake': 'handschlag', 'Sit down (chair)': 'hinsetzen', 'Sit idle (chair)': 'sitzen2', 'Stand up (chair)': 'aufstehen', 'Lie down': 'hinlegen', 'Sleep': 'schlaf', 'Tread water': 'wasser', 'Swim forward (front crawl)': 'kraulen', 'Swim breaststroke': 'brust', 'Dive into water': 'sprung', 'Climb out of water': 'raus', 'Carry idle': 'tragen', 'Carry walk': 'traggang', 'Pick up (ground)': 'aufheben', 'Put down / drop (ground)': 'abstellen', 'Use / press': 'druecken', 'Open door': 'tuer', 'Barbell back squat': 'kniebeuge', 'Dumbbell curls': 'curls', 'Push-ups': 'liegestuetz', 'High knees': 'knie', 'Phone call': 'telefon', 'Texting': 'handy', 'Stumble and recover': 'stolpern'}
def go(src, model, out):
    j, B = read(src); s = Rig(j); tj, _ = read(model); t = Rig(tj); ref = {}
    for a, b in MAP.items():
        if a not in s.n or t.n.get(b) is None: continue
        q = t.gr[t.n[b]]
        if a in KIND and KIND[a] in s.n: k = KIND[a]; q = mul(arc(t.gp[t.n[MAP[k]]] - t.gp[t.n[b]], s.gp[s.n[k]] - s.gp[s.n[a]]), q)
        ref[a] = q
    hs, ht = s.gp[s.n['Hips']], t.gp[t.n['Bip01']]; sc = ht[1] / hs[1]; bones = [i for i in t.o]; b2a = {t.n[MAP[a]]: a for a in ref}
    o = {'asset': {'version': '2.0'}, 'scene': 0, 'scenes': [{'nodes': tj['scenes'][0]['nodes']}], 'nodes': [{k: v for k, v in n.items() if k in ('name', 'children', 'translation', 'rotation', 'scale')} for n in tj['nodes']], 'animations': []}; buf = bytearray(); V, A = [], []
    def put(arr, ty, nz=False, mm=False):
        while len(buf) % 4: buf.append(0)
        V.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': arr.nbytes}); buf.extend(arr.tobytes()); a = {'bufferView': len(V) - 1, 'componentType': 5122 if arr.dtype == np.int16 else 5126, 'count': len(arr), 'type': ty}
        if nz: a['normalized'] = True
        if mm: a['min'] = [float(arr.min())]; a['max'] = [float(arr.max())]
        A.append(a); return len(A) - 1
    for an in j['animations']:
        nm = NAMEN.get(an['name'])
        if not nm: continue
        end = max(acc(j, B, an['samplers'][c['sampler']]['input'])[-1, 0] for c in an['channels']); n = max(2, int(round(end * 15)) + 1); T = np.linspace(0, end, n); lr = {i: np.repeat(q[None], n, 0) for i, q in s.lr.items()}; lt = {i: np.repeat(q[None], n, 0) for i, q in s.lt.items()}
        for c in an['channels']:
            sm = an['samplers'][c['sampler']]; ti = acc(j, B, sm['input'])[:, 0]; v = acc(j, B, sm['output']); pa = c['target']['path']; nd = c['target']['node']
            if pa not in ('rotation', 'translation'): continue
            if pa == 'rotation':
                v = v.copy()
                for k in range(1, len(v)):
                    if v[k] @ v[k - 1] < 0: v[k] *= -1
            w = np.stack([np.interp(T, ti, v[:, k]) for k in range(v.shape[1])], 1)
            if pa == 'rotation': lr[nd] = norm(w)
            else: lt[nd] = w
        gr, gp = s.glob(lr, lt); tr = {}; ch, sa = [], []; ti = put(T.astype(np.float32)[:, None], 'SCALAR', mm=True)
        def add(node, path, a): sa.append({'input': ti, 'output': a, 'interpolation': 'LINEAR'}); ch.append({'sampler': len(sa) - 1, 'target': {'node': node, 'path': path}})
        for i in t.o:
            pq = tr[t.p[i]] if i in t.p else np.repeat(np.array([[0, 0, 0, 1.]]), n, 0)
            if i in b2a:
                a = b2a[i]; k = s.n[a]; tr[i] = norm(mul(mul(gr[k], inv(s.gr[k])), ref[a])); lo = norm(mul(inv(pq), tr[i]))
                for f in range(1, n):
                    if lo[f] @ lo[f - 1] < 0: lo[f] *= -1
                add(i, 'rotation', put(np.round(lo * 32767).astype(np.int16), 'VEC4', True))
            else: tr[i] = mul(pq, np.repeat(t.lr[i][None], n, 0))
        hp = gp[s.n['Hips']]; add(t.n['Bip01'], 'translation', put(((hp - hs) * sc + ht).astype(np.float32), 'VEC3')); o['animations'].append({'name': nm, 'samplers': sa, 'channels': ch}); print(nm, round(end, 2), 'Hüfte', np.round(hp[0], 2), np.round(hp[-1], 2))
    o['bufferViews'] = V; o['accessors'] = A; o['buffers'] = [{'byteLength': len(buf)}]; js = json.dumps(o, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); buf += b'\0' * (-len(buf) % 4)
    open(out, 'wb').write(b'glTF' + struct.pack('<II', 2, 28 + len(js) + len(buf)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(buf)) + b'BIN\0' + bytes(buf)); print(os.path.getsize(out))
if __name__ == '__main__':
    go(sys.argv[1], R + 'r05.glb', R + 'anim2_m.glb'); go(sys.argv[2], R + 'r00.glb', R + 'anim2_f.glb')
