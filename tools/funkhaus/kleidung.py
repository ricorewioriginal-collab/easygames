"""Bade- und Arbeitskleidung (Körper aus MakeHuman) auf das Skelett der Rocketbox-Bewohner anpassen; Kopf und Haare bleiben die der Bewohner.
python3 kleidung.py <ordner mit r??_b.glb/_c.glb> <zielordner> [ids]  – danach klein.mjs"""
import bpy, json, struct, sys, os, io
import numpy as np
from PIL import Image
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from bewegungen import read, acc, Rig, MAP, KIND, arc, rot, inv, mul, R, CT, NC
WEG = ('Mouth', 'Skin details', 'Eyes', 'Eyebrows', 'Eyelashes', 'Teeth', 'Hair', 'Tongue', 'Buzz', 'Crop', 'Waves', 'Box braids', 'Beard', 'Fine pendant', 'Loose shorts gathered stitching', 'Flip-flop', 'Shoes', 'Sandal', 'Braids', 'Short hair', 'Cap', 'Gold')
def img(j, B, t):
    x = j['textures'][t]; im = j['images'][x.get('source', x.get('extensions', {}).get('EXT_texture_webp', {}).get('source', 0))]; v = j['bufferViews'][im['bufferView']]; return Image.open(io.BytesIO(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]))
def go(pid, art, src, dst):
    j, B = read(f'{src}/{pid}_{art}.glb'); tj, TB = read(R + pid + '.glb'); s, t = Rig(j), Rig(tj); jn = [j['nodes'][k]['name'] for k in j['skins'][0]['joints']]; tJ = tj['skins'][0]['joints']; tidx = {tj['nodes'][k]['name'].replace(' ', '_'): i for i, k in enumerate(tJ)}
    # Rocketbox: Kopfnetz (Unterkante) und Hautton am Hals
    hp = [p for m in tj['meshes'] for p in m['primitives'] if 'head' in tj['materials'][p['material']]['name']][0]; P = acc(tj, TB, hp['attributes']['POSITION']); U = acc(tj, TB, hp['attributes']['TEXCOORD_0']); bn = {k: t.gp[t.n[k]] for k in ('Bip01_Neck', 'Bip01_Head')}
    A = tj['accessors'][hp['attributes']['POSITION']]
    nm = next(i for i, n in enumerate(tj['nodes']) if 'mesh' in n and any('head' in tj['materials'][q['material']]['name'] for q in tj['meshes'][n['mesh']]['primitives'])); ibm = acc(tj, TB, tj['skins'][0]['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); ji = tidx['Bip01_Head']; G = np.eye(4); q = t.gr[t.n['Bip01_Head']]
    G[:3, :3] = np.stack([rot(q[None], np.eye(3)[k])[0] for k in range(3)], 1); G[:3, 3] = t.gp[t.n['Bip01_Head']]; W = G @ ibm[ji]; P = P @ W[:3, :3].T + W[:3, 3]; unten = P[:, 1].min()
    near = np.abs(P[:, 1] - ((bn['Bip01_Head'][1] + .07) if unten < 1.2 or pid in ('r09', 'r12') else (bn['Bip01_Neck'][1] + .035))) < .03; front = near & (P[:, 2] > np.median(P[near, 2])); I = np.asarray(img(tj, TB, tj['materials'][hp['material']]['pbrMetallicRoughness']['baseColorTexture']['index']).convert('RGB')).astype(float); uv = U[front]; px = I[np.clip((uv[:, 1] % 1 * I.shape[0]).astype(int), 0, I.shape[0] - 1), np.clip((uv[:, 0] % 1 * I.shape[1]).astype(int), 0, I.shape[1] - 1)]; ton = np.median(px, 0)
    # Hülle: der Körper des Bewohners in Bindelage, die neue Haut darf nicht darüber hinausragen
    gm = np.zeros((len(tJ), 4, 4))
    for i, k in enumerate(tJ): gm[i] = np.eye(4); gm[i][:3, :3] = np.stack([rot(t.gr[k][None], np.eye(3)[q])[0] for q in range(3)], 1); gm[i][:3, 3] = t.gp[k]
    sm = gm @ ibm; bp = [p for m in tj['meshes'] for p in m['primitives'] if 'body' in tj['materials'][p['material']]['name']][0]; bP = acc(tj, TB, bp['attributes']['POSITION']); bJ = acc(tj, TB, bp['attributes']['JOINTS_0']).astype(int); bW = acc(tj, TB, bp['attributes']['WEIGHTS_0']); bW = bW / bW.sum(1, keepdims=True); bM = np.einsum('vk,vkab->vab', bW, sm[bJ]); bP = np.einsum('vab,vb->va', bM[:, :3, :3], bP) + bM[:, :3, 3]; bI = acc(tj, TB, bp['indices']).astype(int).reshape(-1, 3); huelle = BVHTree.FromPolygons([Vector(v) for v in bP], bI.tolist())
    kopfn = BVHTree.FromPolygons([Vector(v) for v in P], acc(tj, TB, hp['indices']).astype(int).reshape(-1, 3).tolist())
    # Abbildung je Knochen
    hs, ht = s.gp[s.n['Hips']][1], t.gp[t.n['Bip01']][1]; sc = ht / hs; torso = {'Hips': 'Spine', 'Spine': 'Spine1', 'Spine1': 'Spine2', 'Spine2': 'Neck', 'Neck': 'Head'}; F = {}
    def ziel(a):
        while a not in MAP or MAP[a] not in t.n: a = j['nodes'][s.p[s.n[a]]]['name']
        return a
    for a in jn:
        z = ziel(a) if a in s.n else 'Hips'
        if z in F: continue
        ps, pt = s.gp[s.n[z]], t.gp[t.n[MAP[z]]]; k = KIND.get(z) or (torso.get(z)); M = np.eye(3) * sc
        if k and k in s.n:
            ds, dt = s.gp[s.n[k]] - ps, t.gp[t.n[MAP[k]]] - pt; ls, lt = np.linalg.norm(ds), np.linalg.norm(dt); u = ds / ls; str_ = np.clip(lt / ls, sc * .8, sc * 1.25); M = np.eye(3) * sc + np.outer(u, u) * (str_ - sc)
            if z in KIND: Q = arc(ds, dt); M = np.stack([rot(Q[None], np.eye(3)[q])[0] for q in range(3)], 1) @ M
        F[z] = (M, pt - M @ ps, MAP[z])
    # Füße: auf den Boden
    ma = np.array([[*[F[ziel(a)][0]]] for a in jn])[:, 0]; tr = np.array([F[ziel(a)][1] for a in jn]); ti = np.array([tidx[F[ziel(a)][2]] for a in jn]); kopf = np.array([ziel(a) == 'Head' for a in jn])
    out = {'asset': {'version': '2.0'}, 'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [], 'meshes': [{'primitives': []}], 'materials': [], 'textures': [], 'images': [], 'samplers': [{}]}; buf = bytearray(); V, AC = [], []
    def raw(b): 
        while len(buf) % 4: buf.append(0)
        V.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': len(b)}); buf.extend(b); return len(V) - 1
    def put(a, ty, mm=False, nz=False):
        a = np.ascontiguousarray(a); c = {'bufferView': raw(a.tobytes()), 'componentType': {v: k for k, v in CT.items()}[a.dtype.type], 'count': len(a), 'type': ty}
        if mm: c['min'] = a.min(0).tolist(); c['max'] = a.max(0).tolist()
        if nz: c['normalized'] = True
        AC.append(c); return len(AC) - 1
    prim = {}; boden = 9; teile = []
    for m in j['meshes']:
        for p in m['primitives']:
            mt = j['materials'][p['material']]; nme = mt['name']
            if nme.startswith(WEG): continue
            a = p['attributes']; X = acc(j, B, a['POSITION']); N = acc(j, B, a['NORMAL']); uv = acc(j, B, a['TEXCOORD_0']); J = acc(j, B, a['JOINTS_0']).astype(int); Wt = acc(j, B, a['WEIGHTS_0']); Wt = Wt / Wt.sum(1, keepdims=True); ix = acc(j, B, p['indices']).astype(np.int64).reshape(-1, 3)
            Mv = np.einsum('vk,vkab->vab', Wt, ma[J]); Tv = np.einsum('vk,vka->va', Wt, tr[J]); Y = np.einsum('vab,vb->va', Mv, X) + Tv; Nn = np.einsum('vab,vb->va', np.linalg.inv(Mv).transpose(0, 2, 1), N); Nn /= np.linalg.norm(Nn, axis=1, keepdims=True) + 1e-9
            if nme == 'Skin':
                hw = (Wt * kopf[J]).sum(1); top = bn['Bip01_Head'][1] - .012; ok = (hw < .5) & (Y[:, 1] < top); hals = np.clip((Y[:, 1] - (unten + .015)) / .03, 0, 1) * (np.abs(Y[:, 0]) < .1); c = bn['Bip01_Neck'] * .5 + bn['Bip01_Head'] * .5
                for k in (0, 2): Y[:, k] = c[k] * (k == 2) + (Y[:, k] - c[k] * (k == 2)) * (1 - .16 * hals)
                ix = ix[ok[ix].all(1)]
            jt = ti[J]; WW = np.zeros((len(X), len(tJ))); np.add.at(WW, (np.repeat(np.arange(len(X)), J.shape[1]), jt.ravel()), Wt.ravel()); o4 = np.argsort(-WW, 1)[:, :4]; w4 = np.take_along_axis(WW, o4, 1); w4 /= w4.sum(1, keepdims=True); w8 = np.round(w4 * 255).astype(int); w8[:, 0] += 255 - w8.sum(1); o4[w8 == 0] = 0
            teile.append([p['material'], nme, Y, Nn, uv, o4, w8, ix])
    def nachbarn(Y, ix):   # Nähte verschmelzen, damit die Haut beim Glätten nicht reißt
        _, g = np.unique(np.round(Y / 5e-4).astype(int), axis=0, return_inverse=True); g = g.ravel(); e = g[np.concatenate([ix[:, [0, 1]], ix[:, [1, 2]], ix[:, [2, 0]]])]; return g, np.concatenate([e, e[:, ::-1]])
    def glatt(D, g, e, n):
        k = g.max() + 1; S = np.zeros((k, D.shape[1])); c = np.bincount(g, minlength=k)[:, None]; np.add.at(S, g, D); S /= c; d = np.maximum(np.bincount(e[:, 0], minlength=k), 1)[:, None]
        for _ in range(n): Z = np.zeros_like(S); np.add.at(Z, e[:, 0], S[e[:, 1]]); S = .4 * S + .6 * Z / d
        return S[g]
    haut = next(x for x in teile if x[1] == 'Skin'); Y, Nn, ix = haut[2], haut[3], haut[7]; g, e = nachbarn(Y, ix); D = np.zeros_like(Y); da = np.unique(ix)
    hand = np.array([('Hand' in a or 'Finger' in a or 'Foot' in a or 'Toe' in a) for a in tidx])[haut[5][:, 0]]
    for v in da:
        if hand[v]: continue
        q, n, _, dist = huelle.find_nearest(Vector(Y[v]))
        if q is None or dist > .12: continue
        n = np.array(n); q = np.array(q); d = (Y[v] - q) @ n
        if d > -.004 and n @ Nn[v] > -.2: D[v] = q - n * .004 - Y[v]
    D = glatt(D, g, e, 10); Y0 = Y.copy(); Y += D; sb = BVHTree.FromPolygons([Vector(v) for v in Y0], ix.tolist()); tri = ix
    for x in teile:   # Stoff folgt der Haut darunter und liegt darüber
        if x is haut: continue
        X = x[2]; E = np.zeros_like(X); us = np.unique(x[7])
        for v in us:
            q, n, f, dist = sb.find_nearest(Vector(X[v]))
            if q is not None: E[v] = D[tri[f]].mean(0)
        gg, ee = nachbarn(X, x[7]); x[2] = X + glatt(E, gg, ee, 6) + x[3] * .003
        b2 = BVHTree.FromPolygons([Vector(v) for v in x[2]], x[7].tolist())
        for v in da:   # Haut unter dem Stoff etwas zurücknehmen
            q, n, _, dist = b2.find_nearest(Vector(Y[v]), .025)
            if q is not None: d = (Y[v] - np.array(q)) @ Nn[v]; Y[v] -= Nn[v] * max(0, d + .006) * (d > -.006)
    def zumKopf(Y, vs, wo, sinn):   # Dekolleté gehört zum Kopfnetz: Haut darunter, Stoff darüber
        Z = np.zeros_like(Y)
        for v in vs:
            if Y[v, 1] > bn['Bip01_Head'][1] or Y[v, 1] < unten - .05: continue
            q, n, _, dist = kopfn.find_nearest(Vector(Y[v]), .035)
            if q is None: continue
            n = np.array(n); d = (Y[v] - np.array(q)) @ n
            if sinn * (d - wo) < 0: Z[v] = n * (wo - d)
        return Z
    for x in teile:   # Shirt an die Hülle legen, Ausschnitt bis an den Hals schließen
        if 'tunic' not in x[1] or pid == 'r14': continue
        X, us = x[2], np.unique(x[7]); Z = np.zeros_like(X)
        for v in us:
            q, n, _, dist = huelle.find_nearest(Vector(X[v]))
            if q is None or dist > .12 or X[v, 1] < 1.0: continue
            n = np.array(n); d = (X[v] - np.array(q)) @ n
            if d > .004 and n @ x[3][v] > -.2: Z[v] = np.array(q) + n * .004 - X[v]
        gg, ee = nachbarn(X, x[7]); X = X + glatt(Z, gg, ee, 5); c = bn['Bip01_Neck']; r = np.hypot(X[:, 0], X[:, 2] - c[2]); k = np.clip((.17 - r) / .08, 0, 1) * np.clip((X[:, 1] - c[1] + .13) / .06, 0, 1); k = k * k * (3 - 2 * k); X[:, 0] *= 1 - .42 * k; X[:, 2] = c[2] + (X[:, 2] - c[2]) * (1 - .3 * k); X[:, 1] += .018 * k; x[2] = X
    if pid != 'r14':   # Badeshirt: die Tunika endet unter dem Hosenbund
        hose = max((x[2][np.unique(x[7]), 1].max() for x in teile if 'shorts' in x[1]), default=0)
        for x in teile:
            if 'tunic' in x[1]: x[7] = x[7][(x[2][x[7], 1] > hose - .1).all(1)]; x[2] = x[2] - x[3] * (.012 * np.clip((hose - x[2][:, 1:2]) / .03, 0, 1))
        teile = [x for x in teile if len(x[7])]
        if any('tunic' in x[1] for x in teile):   # verdeckte Haut entfernen, damit nichts durchscheint
            arm = np.array(['Arm' in a or 'Hand' in a or 'Finger' in a or 'Forearm' in a for a in tidx]); wa = (haut[6] / 255 * arm[haut[5]]).sum(1); Y = haut[2]; w = (Y[:, 1] > hose - .06) & (Y[:, 1] < bn['Bip01_Neck'][1] - .13) & (wa < .3); haut[7] = haut[7][~w[haut[7]].any(1)]
    if unten > 1.2:
        for x in teile: Y, ix = x[2], x[7]; h = x is haut; Z = zumKopf(Y, np.unique(ix), -.007 if h else .006, -1 if h else 1); g, e = nachbarn(Y, ix); G = glatt(Z, g, e, 2); L = np.linalg.norm(Z, axis=1, keepdims=True) > 0; x[2] = Y + np.where(L, Z, G)
    for x in teile:   # Normalen neu
        Y, ix = x[2], x[7]; g, _ = nachbarn(Y, ix); fn = np.cross(Y[ix[:, 1]] - Y[ix[:, 0]], Y[ix[:, 2]] - Y[ix[:, 0]]); S = np.zeros((g.max() + 1, 3)); [np.add.at(S, g[ix[:, k]], fn) for k in range(3)]; x[3] = S[g] / (np.linalg.norm(S[g], axis=1, keepdims=True) + 1e-12)
        boden = min(boden, np.percentile(Y[np.unique(ix), 1], .2)); prim.setdefault(x[0], []).append(tuple(x[2:]))
    for mi, L in prim.items():
        mt = j['materials'][mi]; off = 0; cat = [[] for _ in range(6)]
        for Y, Nn, uv, o4, w8, ix in L:
            Y = Y.copy(); Y[:, 1] -= boden * np.clip(1 - Y[:, 1] / .5, 0, 1); us = np.unique(ix); re = np.zeros(len(Y), int); re[us] = np.arange(len(us)); [cat[k].append(v[us]) for k, v in enumerate((Y, Nn, uv, o4, w8))]; cat[5].append(re[ix] + off); off += len(us)
        Y, Nn, uv, o4, w8, ix = [np.concatenate(c) for c in cat]; pb = mt['pbrMetallicRoughness']; M = {'name': 'Haut' if mt['name'] == 'Skin' else 'Stoff ' + mt['name'], 'doubleSided': bool(mt.get('doubleSided')), 'pbrMetallicRoughness': {'baseColorFactor': pb.get('baseColorFactor', [1, 1, 1, 1]), 'metallicFactor': 0, 'roughnessFactor': .55 if mt['name'] == 'Skin' else .85}}
        if mt['name'] == 'Skin':
            sk = np.asarray(img(j, B, pb['baseColorTexture']['index']).convert('RGB').resize((256, 256))).astype(float); g = (Y[:, 1] > bn['Bip01_Neck'][1] - .12) & (np.abs(Y[:, 0]) < .1) & (Y[:, 2] > 0); u2 = uv[g] if g.sum() > 9 else uv[(Y[:, 1] > .9) | (np.abs(Y[:, 0]) > .4)]; col = np.median(sk[np.clip((u2[:, 1] % 1 * 256).astype(int), 0, 255), np.clip((u2[:, 0] % 1 * 256).astype(int), 0, 255)], 0); lin = lambda c: (c / 255) ** 2.2; f = np.clip(lin(ton) / lin(col), .05, 3); M['extras'] = {'ton': [round(float(x), 3) for x in f], 'haut': (j['images'][j['textures'][pb['baseColorTexture']['index']]['source']].get('name') or '')}; tex = pb['baseColorTexture']['index']
        else: tex = pb.get('baseColorTexture', {}).get('index')
        if pid == 'r14' and mt['name'] != 'Skin' and tex is not None and not any(w in mt['name'].lower() for w in ('dress', 'top', 'tunic')): tex = None; M['pbrMetallicRoughness']['baseColorFactor'] = [.004, .07, .08, 1]
        if tex is not None:
            I = img(j, B, tex); b = io.BytesIO(); I = I.convert('RGB')
            if mt['name'] != 'Skin': I.thumbnail((512, 512), Image.LANCZOS)
            else:
                import hashlib; h = hashlib.md5(I.tobytes()).hexdigest()[:6]; M['extras']['haut'] = h; fn = f'{dst}/haut-{h}.webp'
                if not os.path.exists(fn): I.resize((1024, 1024), Image.LANCZOS).save(fn, quality=82)
            if mt['name'] != 'Skin': I.save(b, 'PNG'); out['images'].append({'mimeType': 'image/png', 'bufferView': raw(b.getvalue())}); out['textures'].append({'source': len(out['images']) - 1, 'sampler': 0}); M['pbrMetallicRoughness']['baseColorTexture'] = {'index': len(out['textures']) - 1}
        out['materials'].append(M); out['meshes'][0]['primitives'].append({'material': len(out['materials']) - 1, 'indices': put(ix.astype(np.uint32).reshape(-1, 1), 'SCALAR'), 'attributes': {'POSITION': put(Y.astype(np.float32), 'VEC3', True), 'NORMAL': put(Nn.astype(np.float32), 'VEC3'), 'TEXCOORD_0': put(uv.astype(np.float32), 'VEC2'), 'JOINTS_0': put(o4.astype(np.uint8), 'VEC4'), 'WEIGHTS_0': put(w8.astype(np.uint8), 'VEC4', nz=True)}})
    # Skelett: gleiche Knochen, Bindung in Ruhelage
    nn = len(tj['nodes']); out['nodes'] = [{'name': 'kleid', 'children': [1 + r for r in tj['scenes'][0]['nodes']] + [nn + 1]}] + [{k: ([c + 1 for c in v] if k == 'children' else v) for k, v in n.items() if k in ('name', 'children', 'translation', 'rotation', 'scale')} for n in tj['nodes']] + [{'name': 'anzug', 'mesh': 0, 'skin': 0}]
    ib = np.zeros((len(tJ), 4, 4), np.float32)
    for i, k in enumerate(tJ): g = np.eye(4); g[:3, :3] = np.stack([rot(t.gr[k][None], np.eye(3)[q])[0] for q in range(3)], 1); g[:3, 3] = t.gp[k]; ib[i] = np.linalg.inv(g)
    out['skins'] = [{'joints': [k + 1 for k in tJ], 'inverseBindMatrices': put(ib.transpose(0, 2, 1).reshape(-1, 16), 'MAT4')}]; out['bufferViews'] = V; out['accessors'] = AC
    if not out['images']: [out.pop(k) for k in ('images', 'textures')]
    out['buffers'] = [{'byteLength': len(buf)}]; js = json.dumps(out, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); buf += b'\0' * (-len(buf) % 4); open(f'{dst}/{pid}_{art}.glb', 'wb').write(b'glTF' + struct.pack('<II', 2, 28 + len(js) + len(buf)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(buf)) + b'BIN\0' + bytes(buf))
    print(pid, art, [m['name'] for m in out['materials']], 'Kopf unten %.2f Hals %.2f Kopfgelenk %.2f Boden %.3f' % (unten, bn['Bip01_Neck'][1], bn['Bip01_Head'][1], boden), ton.round(), sum(p[5].shape[0] for L in prim.values() for p in L))
if __name__ == '__main__':
    os.makedirs(sys.argv[2], exist_ok=True)
    for i in (sys.argv[3].split(',') if len(sys.argv) > 3 else ['r00', 'r02', 'r03', 'r04', 'r05', 'r06', 'r07', 'r08', 'r09', 'r12', 'r14', 'r16', 'r19', 'r21', 'r23', 'r28']):
        for a in 'b': go(i, a, sys.argv[1], sys.argv[2])
