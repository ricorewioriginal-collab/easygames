"""python3 export_modelle.py [name ...]  -> cache/*.npz, danach ../../funkelfall/assets/modelle.{bin,json}"""
import sys, os, json, time, numpy as np
from multiprocessing import Pool
import modelle, requisiten
from sdf import build
M = {**modelle.M, **requisiten.M}
HERE = os.path.dirname(os.path.abspath(__file__)); CACHE = os.path.join(HERE, 'cache'); OUT = os.path.join(HERE, '../../funkelfall/assets')

def one(n):
    t = time.time(); fn, vox, nb, bones, floor = M[n]; r = build(fn(), vox, nb, floor)
    np.savez(os.path.join(CACHE, n + '.npz'), *r); return n, len(r[0]), len(r[7]), time.time() - t

def pack():
    blob = bytearray(); idx = {}
    def put(a):
        while len(blob) % 4: blob.append(0)
        o = len(blob); blob.extend(a.tobytes()); return o
    for n, (fn, vox, nb, bones, floor) in M.items():
        f = os.path.join(CACHE, n + '.npz')
        if not os.path.exists(f): print('fehlt', n); continue
        z = np.load(f); V, N, C, Mt, ao, J, W, T = [z['arr_%d' % i] for i in range(8)]
        lo, hi = V.min(0), V.max(0); s = float((hi - lo).max()); q = np.zeros((len(V), 4), np.uint16); q[:, :3] = np.round((V - lo) / s * 65535)
        nn = np.zeros((len(V), 4), np.int8); nn[:, :3] = np.round(N * 127); nn[:, 3] = np.round(ao * 127)
        c = np.zeros((len(V), 4), np.uint8); c[:, :3] = np.round(np.clip(C, 0, 1) * 255); c[:, 3] = np.round(np.clip(Mt, 0, 1) * 255)
        e = {'v': len(V), 't': len(T), 'o': [round(float(x), 5) for x in lo], 's': round(s, 5), 'p': put(q), 'n': put(nn), 'c': put(c)}
        if nb > 1:
            e['j'] = put(J.astype(np.uint8)); w = np.round(W * 255).astype(int); w[:, 0] += 255 - w.sum(1); e['w'] = put(w.astype(np.uint8)); e['b'] = [[b[0], b[1], list(b[2])] for b in bones]
        e['i'] = put(T.astype(np.uint16 if len(V) < 65536 else np.uint32)); idx[n] = e
    os.makedirs(OUT, exist_ok=True); open(os.path.join(OUT, 'modelle.bin'), 'wb').write(blob); json.dump(idx, open(os.path.join(OUT, 'modelle.json'), 'w'), separators=(',', ':'))
    print('gesamt', len(idx), 'Modelle', len(blob) // 1024, 'KB')

if __name__ == '__main__':
    os.makedirs(CACHE, exist_ok=True); names = sys.argv[1:] or list(M)
    if names != ['pack']:
        with Pool(4) as p:
            for r in p.imap_unordered(one, names): print('%-12s %6d v %6d t %.1fs' % r, flush=True)
    pack()
