"""BVH (CMU Motion Capture) lesen → globale Drehungen und Gelenkpositionen (Meter)."""
import numpy as np
from scipy.spatial.transform import Rotation as Ro
CM = 0.056444   # CMU-Einheit → Meter (cgspeed-Umrechnung)
def lies(path):
    L = open(path).read().split('MOTION'); tok = L[0].split(); names = []; par = []; off = []; ch = []; st = []; i = 0
    while i < len(tok):
        t = tok[i]
        if t in ('ROOT', 'JOINT'): names.append(tok[i+1]); par.append(st[-1] if st else -1); off.append(None); ch.append([]); cur = len(names) - 1; i += 2; continue
        if t == 'End': names.append(names[-1] + '_end'); par.append(st[-1]); off.append(None); ch.append([]); cur = len(names) - 1; i += 2; continue
        if t == '{': st.append(cur)
        elif t == '}': st.pop()
        elif t == 'OFFSET': off[cur] = [float(x) for x in tok[i+1:i+4]]; i += 4; continue
        elif t == 'CHANNELS': n = int(tok[i+1]); ch[cur] = tok[i+2:i+2+n]; i += 2 + n; continue
        i += 1
    rows = L[1].strip().split('\n'); dt = float(rows[1].split(':')[1]); M = np.array([[float(x) for x in r.split()] for r in rows[2:] if r.strip()]); n = len(M); G = []; P = []; c = 0
    for j in range(len(names)):
        k = ch[j]; pos = np.tile(np.array(off[j]), (n, 1)); rot = Ro.identity(n)
        if k:
            v = M[:, c:c+len(k)]; c += len(k); a = [x for x in k if 'position' in x]
            if a: pos = v[:, :3]
            r = v[:, len(a):]; rot = Ro.from_euler(''.join(x[0] for x in k if 'rotation' in x), r, degrees=True)
        if par[j] < 0: G.append(rot); P.append(pos)
        else: G.append(G[par[j]] * rot); P.append(P[par[j]] + G[par[j]].apply(pos))
    return dict(names=names, par=par, G=G, P=np.stack(P, 1) * CM, dt=dt, n=n, off=np.array(off) * CM)
