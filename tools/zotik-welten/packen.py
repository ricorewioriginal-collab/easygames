"""Bausätze kleiner machen, ohne dass sich das Bild ändert: ebene Flächen teilen sich ihre Punkte und kommen ohne Normalen aus (weltkit.js rechnet sie beim Laden aus),
   runde Flächen behalten ihre Normalen. Läuft am Ende jedes Bausatzes (bausatz.py, schreiben); einzeln: python3 tools/zotik-welten/packen.py datei.glb …"""
import json, struct, sys, os
import numpy as np
TY = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; NK = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}
def packen(pfad):
    d = open(pfad, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; J = json.loads(d[20:20 + n]); B = d[28 + n:]
    if J.get('extras', {}).get('gepackt'): return
    def lies(i):
        a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; k = NK[a['type']]; dt = np.dtype(TY[a['componentType']]); st = v.get('byteStride') or k * dt.itemsize; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        return np.lib.stride_tricks.as_strided(np.frombuffer(B, 'u1', (a['count'] - 1) * st + k * dt.itemsize, o), (a['count'], k * dt.itemsize), (st, 1)).copy().view(dt).reshape(-1, k)
    V = {k: bytearray() for k in 'pnciI'}; acc = []; NR = 'pnciI'
    def neu(k, arr, ct, typ, **x):
        o = len(V[k]); V[k].extend(arr.tobytes()); acc.append(dict({'bufferView': NR.index(k), 'byteOffset': o, 'componentType': ct, 'count': len(arr), 'type': typ}, **x)); return len(acc) - 1
    def pad(a, z=0): return np.concatenate([a, np.full((len(a), 4 - a.shape[1]), z, a.dtype)], 1)
    for me in J['meshes']:
        PR = []
        for p in me['primitives']:
            A = p['attributes']; z = lies(A['POSITION']); nm = lies(A['NORMAL']); c = lies(A['COLOR_0']); t = lies(p['indices']).reshape(-1, 3).astype(int)
            P = z.astype(float); g = np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]); L = np.linalg.norm(g, axis=1); t = t[L > 0]; g = g[L > 0] / L[L > 0][:, None]; N = nm / np.maximum(1e-6, np.linalg.norm(nm.astype(float), axis=1))[:, None]
            eben = np.min([(N[t[:, k]] * g).sum(1) for k in range(3)], 0) > .985
            for e in (True, False):
                q = t[eben == e]
                if not len(q): continue
                ix = q.reshape(-1); K = np.c_[z[ix], c[ix][:, :3]] if e else np.c_[z[ix], c[ix][:, :3], nm[ix]]; _, erst, inv = np.unique(K, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1); r = np.argsort(erst); rang = np.empty(len(r), int); rang[r] = np.arange(len(r)); inv = rang[inv]; s = ix[erst[r]]
                zz = z[s]; at = {'POSITION': neu('p', pad(zz), 5122, 'VEC3', normalized=True, min=[int(x) for x in zz.min(0)], max=[int(x) for x in zz.max(0)]), 'COLOR_0': neu('c', c[s], 5121, 'VEC4', normalized=True)}
                if not e: at['NORMAL'] = neu('n', pad(nm[s]), 5120, 'VEC3', normalized=True)
                w = len(s) > 65535; PR.append({'attributes': at, 'indices': neu('I' if w else 'i', inv.astype('<u4' if w else '<u2').reshape(-1, 1), 5125 if w else 5123, 'SCALAR'), 'material': p['material']})
        me['primitives'] = PR
    out = bytearray(); bv = []; um = {}
    for i, k in enumerate(NR):
        while len(out) % 4: out.append(0)
        if not V[k]: continue
        um[i] = len(bv); x = {'buffer': 0, 'byteOffset': len(out), 'byteLength': len(V[k]), 'target': 34963 if k in 'iI' else 34962}
        if k in 'pnc': x['byteStride'] = 8 if k == 'p' else 4
        bv.append(x); out.extend(V[k])
    for a in acc: a['bufferView'] = um[a['bufferView']]
    while len(out) % 4: out.append(0)
    J['accessors'], J['bufferViews'], J['buffers'] = acc, bv, [{'byteLength': len(out)}]; J['extras'] = {'gepackt': 1}
    j = json.dumps(J, separators=(',', ':'), ensure_ascii=False).encode(); j += b' ' * (-len(j) % 4); open(pfad, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(out)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(out), b'BIN\0') + bytes(out))
if __name__ == '__main__':
    for p in sys.argv[1:]: a = os.path.getsize(p); packen(p); print(os.path.basename(p), a // 1024, '->', os.path.getsize(p) // 1024, 'KB')
