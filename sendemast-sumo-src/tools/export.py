"""python3 export.py [name ...] -> cache/*.npz ; danach node tools/packen.mjs"""
import sys, os, time, numpy as np
from multiprocessing import Pool
os.environ.setdefault('OMP_NUM_THREADS', '1')
import figuren, requisiten
from sdf import build
M = {**figuren.M, **requisiten.M}; CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cache')
def one(n):
    t = time.time(); fn, vox, nb, bones, floor = M[n]; parts = fn(); bones = [list(b) for b in bones] if bones else None
    for q in parts:
        if hasattr(q, 'dreh') and bones: bones[15][2] = q.dreh   # Drehpunkt der Lider
    V, N, C, Mt, ao, J, W, T = build(parts, vox, nb, floor); f = os.path.join(CACHE, n)
    import json
    w = np.round(W * 255).astype(int); w[:, 0] += 255 - w.sum(1); m8 = np.round(np.clip(Mt[:, :4], 0, 1) * 255)
    with open(f + '.raw', 'wb') as o:
        for a in (V.astype(np.float32), np.c_[np.round(N * 127), Mt[:, 4]].astype(np.int8), np.c_[np.round(np.clip(C, 0, 1) * 255), np.round(ao * 255)].astype(np.uint8), m8.astype(np.uint8), J.astype(np.uint8), w.astype(np.uint8), T.astype(np.uint32)): o.write(a.tobytes())
    json.dump({'v': len(V), 't': len(T), 'b': [[b[0], b[1], list(b[2])] for b in bones] if bones else None}, open(f + '.json', 'w')); return n, len(V), len(T), time.time() - t
if __name__ == '__main__':
    os.makedirs(CACHE, exist_ok=True); names = sys.argv[1:] or list(M)
    with Pool(4) as p:
        for r in p.imap_unordered(one, names, chunksize=1): print('%-12s %7d v %7d t %.1fs' % r, flush=True)
