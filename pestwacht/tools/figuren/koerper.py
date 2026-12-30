"""Pestwacht · Körper: baut erwachsene Menschen aus den freien MakeHuman-Daten (CC0, npm-Paket ara3d-data).
Aufruf nur zum Neubauen der Figuren; das Spiel lädt die fertigen GLB-Dateien. Datenordner: Umgebungsvariable FIGDATEN."""
import os, json, gzip, struct, numpy as np
D = os.environ.get('FIGDATEN', '/tmp/a/ara3d-data/package/assets') + '/'

def pack(f):
    b = gzip.decompress(open(D + f, 'rb').read()); n = struct.unpack('<I', b[4:8])[0]; m = json.loads(b[8:8 + n]); raw = b[8 + n:]
    dt = dict(Uint32Array='<u4', Uint16Array='<u2', Uint8Array='u1', Float32Array='<f4', Int32Array='<i4')
    return m['meta'], {a['name']: np.frombuffer(raw, dt[a['type']], a['length'], a['offset']) for a in m['arrays']}

BM, BA = pack('base.pack'); TM, TA = pack('targets.pack'); TG = TM['targets']
POS0 = BA['positions'].reshape(-1, 3).astype(np.float64); NV = len(POS0)
FV = BA['faceVerts'].reshape(-1, 4).astype(int); FU = BA['faceUVs'].reshape(-1, 4).astype(int); UV = BA['uvs'].reshape(-1, 2).astype(np.float64)

def tdelta(name):
    o, n, s = TG[name]; q = lambda a, b: (TA[a][o:o + n].astype(np.int32) | (TA[b][o:o + n].astype(np.int32) << 8)).astype(np.uint16).astype(np.int16)
    d = np.cumsum(np.stack([q('xlo', 'xhi'), q('ylo', 'yhi'), q('zlo', 'zhi')], 1).astype(int), 0) * s   # Werte sind als Differenzen gespeichert
    return idx_abs(TA['idx'][o:o + n]), d
def idx_abs(i): return np.cumsum(i.astype(int))

def shape(g='male', age=0.35, muscle=0.7, weight=0.5, height=0.6, ideal=0.8, race='caucasian', extra=None):
    """Körperform aus den Grundreglern; extra = {Zielname: Stärke}"""
    P = POS0.copy()
    def add(n, w):
        if w > 1e-3 and n in TG: i, d = tdelta(n); np.add.at(P, i, d * w)
    ages = [('young', 1 - age), ('old', age)]
    tri = lambda v: [('min', max(0, 1 - 2 * v)), ('average', 1 - abs(2 * v - 1)), ('max', max(0, 2 * v - 1))]
    for a, wa in ages:
        add(f'macrodetails/{race}-{g}-{a}', wa)
        for m, wm in tri(muscle):
            for w, ww in tri(weight):
                k = f'{g}-{a}-{m}muscle-{w}weight'; q = wa * wm * ww
                add('macrodetails/universal-' + k, q)
                add(f'macrodetails/height/{k}-{"max" if height > .5 else "min"}height', q * abs(2 * height - 1))
                add(f'macrodetails/proportions/{k}-{"ideal" if ideal > .5 else "uncommon"}proportions', q * abs(2 * ideal - 1))
                if g == 'female': add(f'breast/{k}-averagecup-averagefirmness', q)
    for n, v in (extra or {}).items():
        if n in TG: add(n, v)
        elif 'l-' in n: add(n, v)
        else: print('Ziel fehlt', n)
    return P

BONES = ['hips', 'spine', 'chest', 'neck', 'head'] + [b + s for s in ('.L', '.R') for b in ('clav', 'uparm', 'loarm', 'hand', 'thumb', 'fa', 'fb', 'upleg', 'loleg', 'foot', 'toe')] + ['cape1', 'cape2']
PARENT = dict(hips=None, spine='hips', chest='spine', neck='chest', head='neck', cape1='chest', cape2='cape1')
for s in ('.L', '.R'):
    PARENT.update({'clav' + s: 'chest', 'uparm' + s: 'clav' + s, 'loarm' + s: 'uparm' + s, 'hand' + s: 'loarm' + s, 'thumb' + s: 'hand' + s, 'fa' + s: 'hand' + s, 'fb' + s: 'fa' + s, 'upleg' + s: 'hips', 'loleg' + s: 'upleg' + s, 'foot' + s: 'loleg' + s, 'toe' + s: 'foot' + s})
BI = {b: i for i, b in enumerate(BONES)}

def _map(n):
    s = n[-2:] if n[-2:] in ('.L', '.R') else ''; b = n[:-2] if s else n
    if b in ('root', 'pelvis'): return 'hips'
    if b in ('spine05', 'spine04'): return 'spine'
    if b in ('spine03', 'spine02', 'spine01', 'breast'): return 'chest'
    if b.startswith('neck'): return 'neck'
    if b in ('clavicle', 'shoulder01'): return 'clav' + s
    if b.startswith('upperarm'): return 'uparm' + s
    if b.startswith('lowerarm'): return 'loarm' + s
    if b == 'wrist' or b.startswith('metacarpal'): return 'hand' + s
    if b.startswith('finger1'): return ('hand' if b.endswith('-1') else 'thumb') + s
    if b.startswith('finger'): return ('fa' if b.endswith('-1') else 'fb') + s
    if b.startswith('upperleg'): return 'upleg' + s
    if b.startswith('lowerleg'): return 'loleg' + s
    if b == 'foot': return 'foot' + s
    if b.startswith('toe'): return 'toe' + s
    return 'head'
B2 = np.array([BI[_map(b['name'])] for b in BM['bones']])
W = np.zeros((NV, len(BONES)))
_r = np.repeat(np.arange(NV), np.diff(BA['wOff'])); np.add.at(W, (_r, B2[BA['wBone']]), BA['wVal']); W /= np.maximum(W.sum(1, keepdims=True), 1e-9)

WALL = W.copy(); W[13380:] = 0   # Hilfspunkte zählen nur beim Anpassen von Haar und Augen

def joints(P):
    J = BM['joints']; c = lambda n: P[J[n]].mean(0); o = {}
    o['hips'] = (c('upperleg01.L____head') + c('upperleg01.R____head')) / 2 + [0, .55, 0]
    o['spine'] = c('spine04____head'); o['chest'] = c('spine03____tail'); o['neck'] = c('neck01____head'); o['head'] = c('head____head')
    for s in ('.L', '.R'):
        o['clav' + s] = c('clavicle' + s + '____head'); o['uparm' + s] = c('upperarm01' + s + '____head'); o['loarm' + s] = c('lowerarm01' + s + '____head'); o['hand' + s] = c('wrist' + s + '____head')
        o['thumb' + s] = c('finger1-2' + s + '____head'); o['fa' + s] = np.mean([c(f'finger{k}-1{s}____head') for k in (2, 3, 4, 5)], 0); o['fb' + s] = np.mean([c(f'finger{k}-2{s}____head') for k in (2, 3, 4, 5)], 0)
        o['upleg' + s] = c('upperleg01' + s + '____head'); o['loleg' + s] = c('lowerleg01' + s + '____head'); o['foot' + s] = c('foot' + s + '____head'); o['toe' + s] = c('toe1-1' + s + '____head')
    o['cape1'] = o['chest'] + [0, 1.6, -1.0]; o['cape2'] = o['hips'] + [0, -.6, -1.6]
    return o

def proxy(f, P):
    """Kleidungsstück, Haar oder Auge an den Körper anpassen: Punkte, Flächen (Dreiecke), UV je Ecke, Gewichte"""
    m, a = pack('proxies/' + f + '.pack'); R = a['refs'].reshape(-1, 3).astype(int); w = a['weights'].reshape(-1, 3); of = a['offsets'].reshape(-1, 3).astype(np.float64)
    sc = [abs(P[int(x[0])][k] - P[int(x[1])][k]) / x[2] if x else 1 for k, x in enumerate(m['scale'])] if m.get('scale') else [1, 1, 1]
    V = (P[R] * w[..., None]).sum(1) + of * np.array(sc)
    Wt = (WALL[R] * w[..., None]).sum(1); Wt /= np.maximum(Wt.sum(1, keepdims=True), 1e-9)
    fv = a['faceVerts'].reshape(-1, 4).astype(int); fu = a['faceUVs'].reshape(-1, 4).astype(int); uv = a['uvs'].reshape(-1, 2).astype(np.float64)
    return V, fv, fu, uv, Wt, m
