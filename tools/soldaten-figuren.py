#!/usr/bin/env python3
"""Soldatinnen und Soldaten fuer RicoReWi World: Microsoft Rocketbox (MIT), eigenes Fleckmuster in Gruen und Braun, ohne Flaggen und Abzeichen.
  python3 tools/soldaten-figuren.py <Rocketbox>/Assets/Avatars <Zielordner>"""
import os, sys, shutil, tempfile, importlib.util
import numpy as np, cv2
H = os.path.dirname(os.path.abspath(__file__)); sp = importlib.util.spec_from_file_location('rb', os.path.join(H, 'rocketbox-glb.py')); rb = importlib.util.module_from_spec(sp); sp.loader.exec_module(rb)
lies = rb.tga; rng = np.random.default_rng(5)
def fleck(h, w):
    f = lambda s: (lambda n: (n - n.mean()) / n.std())(cv2.GaussianBlur(rng.normal(0, 1, (h, w)).astype(np.float32), (0, 0), s * w / 1024))
    o = np.empty((h, w, 3), np.float32); o[:] = (62, 98, 96)          # Grundton oliv (BGR)
    for s, c, k in ((9, (48, 92, 66), .35), (7, (40, 58, 92), .75), (6, (46, 60, 48), .85), (4, (34, 36, 34), 1.15)): o[f(s) + .6 * f(s * .45) > k * 1.15] = c
    o = o * .78 + o.mean(2, keepdims=True) * .22; return cv2.GaussianBlur(o, (0, 0), .7 * w / 1024)
def tarn(p):
    im = lies(p); n = os.path.basename(p)
    if '_color' not in n: return im
    a = im[:, :, :3].astype(np.float32); h, w = a.shape[:2]; mx, mn = a.max(2), a.min(2); sat = (mx - mn) / (mx + 1)
    if '_head' in n:                                                   # nur die Kappe, nicht das Gesicht
        haut = (a[:, :, 2] - a[:, :, 0]) / (mx + 1); m = ((haut < .17) & (mx > 55)).astype(np.float32); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((9, 9))); k, l, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8)); m = np.isin(l, [i for i in range(1, k) if st[i, 4] > h * w * .02]).astype(np.float32)
        if not KAPPE: return im
    else:
        haut = (a[:, :, 2] > a[:, :, 0] * 1.35) & (a[:, :, 2] > 90); bunt = sat > .42; flagge = cv2.dilate(cv2.morphologyEx((bunt & ((a[:, :, 2] > a[:, :, 1] * 1.6) | (a[:, :, 0] > a[:, :, 2] * 1.35))).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((25, 25))), np.ones((9, 9))); gross = cv2.morphologyEx(haut.astype(np.uint8), cv2.MORPH_OPEN, np.ones((31, 31))); gross = cv2.dilate(gross, np.ones((21, 21))); m = 1 - gross.astype(np.float32); m[(flagge > 0) & (gross == 0)] = 1
    m = cv2.GaussianBlur(m, (0, 0), 1.5)[:, :, None]; g = cv2.cvtColor(np.clip(a, 0, 255).astype(np.uint8), cv2.COLOR_BGR2GRAY)
    sch = cv2.GaussianBlur(cv2.medianBlur(g, 21), (0, 0), 3).astype(np.float32); fein = g.astype(np.float32) - cv2.GaussianBlur(g.astype(np.float32), (0, 0), 1.4); mitte = np.median(sch[sch > 40]) if (sch > 40).any() else 110
    sch = np.clip(sch / mitte, .25, 1.35)[:, :, None]; neu = fleck(h, w) * sch * 1.12 + fein[:, :, None] * .35
    out = im.copy(); out[:, :, :3] = np.clip(a * (1 - m) + neu * m, 0, 255).astype(np.uint8); return out
rb.tga = tarn
A, Z = sys.argv[1:3]
for i, f in (('pc_bw1', 'Military_Male_04'), ('pc_bw2', 'Military_Female_01'), ('pc_bw3', 'Military_Male_05')):
    with tempfile.TemporaryDirectory() as t:
        d = os.path.join(t, f); shutil.copytree(os.path.join(A, 'Professions', f), d); x = os.path.join(d, 'Textures'); KAPPE = any('head_color_acu' in q for q in os.listdir(x))
        for q in os.listdir(x): os.rename(os.path.join(x, q), os.path.join(x, q.replace('_acu', '')))
        rb.convert(d, os.path.join(Z, i + '.glb'), i)
