"""Aetherion – Netz ins Spielformat (assets/mon/<id>.bin) packen, wie monster.py es tut. Für Modelle aus Blender."""
import numpy as np, json, struct, os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'anmacha-quest-rpg', 'assets', 'mon')
def srgb2lin(h):
    h = h.lstrip('#'); c = np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]); return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def pack(id, kind, P, N, C, M, W, F, bones, meta):
    size = meta.get('size', 1)
    U = np.stack([np.arctan2(P[:, 0], P[:, 2]) * .25 * np.maximum(.3, np.hypot(P[:, 0], P[:, 2])), P[:, 1]], -1); side = np.abs(N[:, 0]) > .6; U[side, 0] = P[side, 2]; top = np.abs(N[:, 1]) > .75; U[top] = np.stack([P[top, 0], P[top, 2]], -1); U = U / size
    o = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, o, 1); w /= w.sum(1, keepdims=True) + 1e-9; wq = np.round(w * 255).astype(int); wq[:, 0] += 255 - wq.sum(1)
    c0 = (P.min(0) + P.max(0)) / 2; sc = np.abs(P - c0).max() / 32767
    head = dict(id=id, kind=kind, nv=len(P), ni=F.size, c=c0.round(5).tolist(), s=float(sc), h=round(float(P[:, 1].max()), 3), r=round(float(np.abs(P[:, [0, 2]]).max()), 3), zmax=round(float(P[:, 2].max()), 3), bones=[[n, p, *np.round(v, 4).tolist()] for n, p, v in bones], **meta)
    hb = json.dumps(head, separators=(',', ':')).encode(); hb += b' ' * ((4 - len(hb) % 4) % 4); sr = lambda x: np.where(x <= .0031308, x * 12.92, 1.055 * np.maximum(x, 1e-9) ** (1 / 2.4) - .055)
    pad = lambda b: b + b'\0' * ((4 - len(b) % 4) % 4); wide = len(P) > 65535; N = N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-9)
    data = [struct.pack('<I', len(hb)), hb, pad(np.round((P - c0) / sc).astype('<i2').tobytes()), pad(np.round(N * 127).astype('i1').tobytes()), pad(np.round(sr(C) * 255).astype('u1').tobytes()), pad(np.stack([M[:, 0], np.round((M[:, 1] + 1) * 100), np.round(M[:, 2] * 200)], 1).astype('u1').tobytes()), pad(np.round(np.clip(U, -15, 15) * 2000).astype('<i2').tobytes()), o.astype('u1').tobytes(), wq.astype('u1').tobytes(), F.astype('<u4' if wide else '<u2').tobytes()]
    os.makedirs(OUT, exist_ok=True); open(os.path.join(OUT, id + '.bin'), 'wb').write(b''.join(data)); print(f'{id:14s} {len(P):6d} v {len(F):6d} f {sum(map(len, data)) / 1024:.0f} KB')
