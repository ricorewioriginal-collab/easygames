"""Entfernt die eingebackene Waffe aus den Gefährten-Modellen (models/vf/<name>.glb): alle Netzteile, die nur am Handgelenk hängen
und mit keinem anderen Knochen zusammenhängen (Hand und Arm bleiben). Die Waffen setzt das Spiel zur Laufzeit je Stufe ein
(zotik-src/src/gefwaffen.js). Aufruf: python3 ohne_waffe.py <ordner> [name ...]   (überschreibt die Dateien, Original: Git)"""
import json, struct, sys, numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

def lesen(p):
    d = bytearray(open(p, 'rb').read()); l = struct.unpack('<I', d[12:16])[0]; j = json.loads(bytes(d[20:20 + l])); return d, l, j, 20 + l + 8

def holen(d, j, off, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    dt = {5126: '<f4', 5123: '<u2', 5125: '<u4', 5121: 'u1'}[a['componentType']]; st = v.get('byteStride') or n * np.dtype(dt).itemsize; isz = np.dtype(dt).itemsize
    raw = np.frombuffer(bytes(d), dtype='u1', count=v['byteLength'], offset=off + v.get('byteOffset', 0))
    return np.lib.stride_tricks.as_strided(raw[a.get('byteOffset', 0):], shape=(a['count'], n * isz), strides=(st, 1)).copy().view(dt).reshape(a['count'], n)

def bearbeiten(p, seiten=('rightWrist', 'leftWrist')):
    d, l, j, off = lesen(p); m = j['meshes'][0]['primitives'][0]; at = m['attributes']
    P = holen(d, j, off, at['POSITION']).astype(float); J = holen(d, j, off, at['JOINTS_0']); W = holen(d, j, off, at['WEIGHTS_0']); I = holen(d, j, off, m['indices']).reshape(-1, 3)
    names = [j['nodes'][n]['name'] for n in j['skins'][0]['joints']]
    key = np.round(P * 1000).astype(np.int64); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel(); n = inv.max() + 1
    a, b, c = inv[I[:, 0]], inv[I[:, 1]], inv[I[:, 2]]
    g = coo_matrix((np.ones(len(a) * 3), (np.r_[a, b, c], np.r_[b, c, a])), shape=(n, n)); nc, lab = connected_components(g, directed=False); L = lab[inv]
    weg = np.zeros(len(P), bool)
    for s in seiten:
        if s not in names: continue
        k = names.index(s); w = sum(np.where(J[:, q] == k, W[:, q], 0) for q in range(4)); rein = w > .95
        for comp in np.unique(L[rein]):
            vs = L == comp
            if rein[vs].mean() > .99 and vs.sum() >= 4: weg |= vs
    keep = ~weg[I].any(axis=1); neu = I[keep]
    acc = j['accessors'][m['indices']]; v = j['bufferViews'][acc['bufferView']]; dt = '<u2' if acc['componentType'] == 5123 else '<u4'
    o = off + v.get('byteOffset', 0) + acc.get('byteOffset', 0); flat = neu.astype(dt).tobytes(); d[o:o + len(flat)] = flat
    d[o + len(flat):o + acc['count'] * np.dtype(dt).itemsize] = bytes(acc['count'] * np.dtype(dt).itemsize - len(flat))
    acc['count'] = len(neu) * 3; js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    out = bytearray(d[:12]) + struct.pack('<I', len(js)) + b'JSON' + js + d[20 + l:]; out[8:12] = struct.pack('<I', len(out)); open(p, 'wb').write(out)
    return int((~keep).sum()), int(weg.sum())

if __name__ == '__main__':
    ordner = sys.argv[1]
    for nm in sys.argv[2:]: print(nm, bearbeiten(f'{ordner}/{nm}.glb'))
