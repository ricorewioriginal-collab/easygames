#!/usr/bin/env python3
"""Microsoft-Rocketbox-Figuren (MIT) fuer RicoReWi World umwandeln: FBX + TGA -> kleine GLB mit Skelett "Bip01 ...".
Braucht nur numpy und opencv.  python3 tools/rocketbox-glb.py <Rocketbox-Ordner>/Assets/Avatars <Ziel> pc_r01=Adults/Male_Adult_16 ..."""
import sys, struct, zlib, json, os, glob
import numpy as np, cv2


def fbx(path):
    d = open(path, 'rb').read(); ver = struct.unpack_from('<I', d, 23)[0]; big = ver >= 7500
    def prop(p):
        t = chr(d[p]); p += 1
        if t in 'YCIFDL':
            f = {'Y': 'h', 'C': 'B', 'I': 'i', 'F': 'f', 'D': 'd', 'L': 'q'}[t]; return struct.unpack_from('<' + f, d, p)[0], p + struct.calcsize(f)
        if t in 'SR':
            n = struct.unpack_from('<I', d, p)[0]; s = d[p + 4:p + 4 + n]; return (s.decode('latin1') if t == 'S' else s), p + 4 + n
        n, e, c = struct.unpack_from('<III', d, p); p += 12; b = d[p:p + (c if e else n * {'f': 4, 'd': 8, 'l': 8, 'i': 4, 'b': 1}[t])]; q = p + len(b)
        if e: b = zlib.decompress(b)
        return np.frombuffer(b, {'f': '<f4', 'd': '<f8', 'l': '<i8', 'i': '<i4', 'b': 'u1'}[t]), q
    def node(p):
        if big: end, n, _ = struct.unpack_from('<QQQ', d, p); p += 24
        else: end, n, _ = struct.unpack_from('<III', d, p); p += 12
        L = d[p]; p += 1
        if end == 0: return None, p
        name = d[p:p + L].decode(); p += L; P = []
        for _ in range(n): v, p = prop(p); P.append(v)
        K = []
        while p < end:
            c, p = node(p)
            if c is None: break
            K.append(c)
        return (name, P, K), end
    p = 27; out = []
    while p < len(d) - 160:
        n, p = node(p)
        if n is None: break
        out.append(n)
    return out


kid = lambda n, k: next((c for c in n[2] if c[0] == k), None)
val = lambda n, k: kid(n, k)[1][0]


def props(n):
    P = kid(n, 'Properties70'); return {c[1][0]: c[1][4:] for c in P[2]} if P else {}


def euler(v):
    x, y, z = np.radians(np.array(v[:3], float)); cx, sx, cy, sy, cz, sz = np.cos(x), np.sin(x), np.cos(y), np.sin(y), np.cos(z), np.sin(z)
    return np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])


def quat(R):
    K = np.array([[R[0, 0] - R[1, 1] - R[2, 2], 0, 0, 0], [R[0, 1] + R[1, 0], R[1, 1] - R[0, 0] - R[2, 2], 0, 0], [R[0, 2] + R[2, 0], R[1, 2] + R[2, 1], R[2, 2] - R[0, 0] - R[1, 1], 0], [R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1], np.trace(R)]]) / 3
    w, v = np.linalg.eigh(K); q = v[:, np.argmax(w)]; return q


YUP = np.eye(4)   # die Rocketbox-Dateien stehen schon Y-oben


def convert(folder, out, id_):
    f = [x for x in glob.glob(folder + '/Export/*.fbx') if 'facial' not in x][0]; R = fbx(f); O = next(n for n in R if n[0] == 'Objects'); C = next(n for n in R if n[0] == 'Connections')
    ob = {n[1][0]: n for n in O[2]}; par = {}; ch = {}
    for c in C[2]:
        if c[1][0] == 'OO': par.setdefault(c[1][1], []).append(c[1][2]); ch.setdefault(c[1][2], []).append(c[1][1])
    nm = lambda n: n[1][1].split('\x00')[0]
    M = {i: n for i, n in ob.items() if n[0] == 'Model'}
    def local(i):
        p = props(M[i]); m = np.eye(4); s = p.get('Lcl Scaling', [1, 1, 1]); m[:3, :3] = euler(p.get('PreRotation', [0, 0, 0])) @ euler(p.get('Lcl Rotation', [0, 0, 0])) @ np.diag(s[:3]); m[:3, 3] = p.get('Lcl Translation', [0, 0, 0])[:3]; return m
    up = lambda i: next((q for q in par.get(i, []) if q in M), None)
    def world(i): u = up(i); return world(u) @ local(i) if u else local(i)
    bones = [i for i, n in M.items() if nm(n).startswith('Bip')]; bn = {i: 'Bip01' + nm(M[i])[5:] for i in bones}
    order = []; root = next(i for i in bones if up(i) not in bones)
    def walk(i): order.append(i); [walk(c) for c in ch.get(i, []) if c in bn]
    walk(root)
    G = max((n for n in O[2] if n[0] == 'Geometry' and n[1][2] == 'Mesh'), key=lambda n: len(val(n, 'Vertices'))); gid = G[1][0]; mod = next(q for q in par[gid] if q in M)
    V = np.array(val(G, 'Vertices'), float).reshape(-1, 3); pi = np.array(val(G, 'PolygonVertexIndex')); gm = world(mod); pp = props(M[mod]); ge = np.eye(4); ge[:3, :3] = euler(pp.get('GeometricRotation', [0, 0, 0])) @ np.diag(pp.get('GeometricScaling', [1, 1, 1])[:3]); ge[:3, 3] = pp.get('GeometricTranslation', [0, 0, 0])[:3]
    skin = next(n for i, n in ob.items() if n[0] == 'Deformer' and n[1][2] == 'Skin' and gid in par.get(i, [])); W = [[] for _ in V]; link = {}; tm = None
    for c in ch[skin[1][0]]:
        n = ob[c]; b = next((q for q in ch.get(c, []) if q in bn), None)
        if b is None: continue
        link[b] = np.array(val(n, 'TransformLink'), float).reshape(4, 4).T
        if tm is None: tm = link[b] @ np.array(val(n, 'Transform'), float).reshape(4, 4).T
        if kid(n, 'Indexes') is None: continue
        for i, w in zip(val(n, 'Indexes'), val(n, 'Weights')):
            if w > 1e-4: W[i].append((w, b))
    # Bindehaltung: TransformLink, fehlende Knochen ueber den Elternknochen
    BW = {}
    for i in order: BW[i] = link[i] if i in link else (BW[up(i)] @ local(i) if up(i) in BW else world(i))
    S = np.diag([.01, .01, .01, 1]); V4 = np.c_[V, np.ones(len(V))]; P = (V4 @ (YUP @ S @ tm @ ge).T)[:, :3]
    def layer(k, a, ix, w):
        L = kid(G, k); D = np.array(val(L, a), float).reshape(-1, w); mp = val(L, 'MappingInformationType'); I = np.array(val(L, ix)) if kid(L, ix) else None
        def get(corner, cp): j = corner if 'PolygonVertex' in mp else cp; return D[I[j] if I is not None else j]
        return get
    N, U = layer('LayerElementNormal', 'Normals', 'NormalsIndex', 3), layer('LayerElementUV', 'UV', 'UVIndex', 2); LM = kid(G, 'LayerElementMaterial'); mi = np.array(val(LM, 'Materials')); same = 'AllSame' in val(LM, 'MappingInformationType')
    mats = [nm(ob[c]) for c in ch[mod] if ob[c][0] == 'Material']; nr = (YUP @ tm @ ge)[:3, :3]; tri = {}; poly = []; pn = 0
    for c, v in enumerate(pi):
        poly.append((c, v if v >= 0 else ~v))
        if v < 0:
            m = mi[0] if same else mi[pn]; pn += 1
            for k in range(1, len(poly) - 1): tri.setdefault(m, []).append((poly[0], poly[k], poly[k + 1]))
            poly = []
    ji = {b: k for k, b in enumerate(order)}; blob = bytearray(); bv, ac = [], []
    def push(a, tgt=None):
        while len(blob) % 4: blob.append(0)
        o = len(blob); blob.extend(a if isinstance(a, bytes) else a.tobytes()); v = {'buffer': 0, 'byteOffset': o, 'byteLength': len(blob) - o}
        if tgt: v['target'] = tgt
        bv.append(v); return len(bv) - 1
    def acc(a, ct, ty, tgt=None, mm=False):
        x = {'bufferView': push(a, tgt), 'componentType': ct, 'count': len(a), 'type': ty}
        if mm: x['min'] = a.min(0).tolist(); x['max'] = a.max(0).tolist()
        ac.append(x); return len(ac) - 1
    texs = glob.glob(folder + '/Textures/*'); images, textures, gmats, prims = [], [], [], []
    def image(kind, size, q):
        t = [x for x in texs if x.lower().endswith(kind + '.tga') or x.lower().endswith(kind + '.png')]
        if not t: return None
        im = tga(t[0]); im = cv2.resize(im, (size, size), interpolation=cv2.INTER_AREA); al = 'opacity' in kind and im.shape[2] == 4
        ok, e = cv2.imencode('.webp', im if al else im[:, :, :3], [cv2.IMWRITE_WEBP_QUALITY, q])
        images.append({'bufferView': push(e.tobytes()), 'mimeType': 'image/webp', 'name': kind}); textures.append({'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': len(images) - 1}}}); return len(textures) - 1
    for m in sorted(tri):
        suf = mats[m].lower().split('_')[-1]; kind = 'opacity' if 'opac' in suf else 'head' if 'head' in suf else suf if any(suf + '_color' in x.lower() for x in texs) else 'body'; seen, idx, vc, vn, vu = {}, [], [], [], []
        for t in tri[m]:
            for c, cp in t:
                n, u = N(c, cp), U(c, cp); k = (cp, *np.round(n, 2), *np.round(u, 4))
                if k not in seen: seen[k] = len(vc); vc.append(cp); vn.append(n); vu.append(u)
                idx.append(seen[k])
        J, Wt = np.zeros((len(vc), 4), np.uint16), np.zeros((len(vc), 4), np.float32)
        for a, cp in enumerate(vc):
            w = sorted(W[cp], key=lambda x: -x[0])[:4]; s = sum(x[0] for x in w) or 1
            for b, (x, bo) in enumerate(w): J[a, b] = ji[bo]; Wt[a, b] = x / s
            if not w: Wt[a, 0] = 1
        n = np.array(vn) @ nr.T; n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9; u = np.array(vu); u[:, 1] = 1 - u[:, 1]
        a = {'POSITION': acc(P[vc].astype('<f4'), 5126, 'VEC3', 34962, True), 'NORMAL': acc(n.astype('<f4'), 5126, 'VEC3', 34962), 'TEXCOORD_0': acc(u.astype('<f4'), 5126, 'VEC2', 34962), 'JOINTS_0': acc(J, 5123, 'VEC4', 34962), 'WEIGHTS_0': acc(Wt, 5126, 'VEC4', 34962)}
        g = {'name': id_ + '_' + ('hair' if kind == 'opacity' else kind if kind in ('head', 'body') else 'hat'), 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': {'head': .55, 'body': .8, 'opacity': .6}.get(kind, .85)}}
        c = image(kind + '_color', 512 if kind not in ('head', 'body') else 1024, 74)
        if c is not None: g['pbrMetallicRoughness']['baseColorTexture'] = {'index': c}
        if kind not in ('head', 'body'): g['doubleSided'] = True
        if kind == 'opacity': g['alphaMode'] = 'MASK'; g['alphaCutoff'] = .42; g['doubleSided'] = True
        else:
            c = image(kind + '_normal', 512, 62)
            if c is not None: g['normalTexture'] = {'index': c}
        gmats.append(g); prims.append({'attributes': a, 'indices': acc(np.array(idx, np.uint16), 5123, 'SCALAR', 34963), 'material': len(gmats) - 1})
    BG = {i: YUP @ S @ BW[i] @ np.linalg.inv(S) for i in order}
    for i in order: BG[i][:3, :3] /= np.linalg.norm(BG[i][:3, :3], axis=0)
    nodes = [{'name': 'RootNode', 'children': [1]}]
    for i in order:
        u = up(i); L = np.linalg.inv(BG[u]) @ BG[i] if u in BG else BG[i]; k = [ji[c] + 1 for c in ch.get(i, []) if c in bn]; n = {'name': bn[i], 'translation': L[:3, 3].tolist(), 'rotation': quat(L[:3, :3]).tolist()}
        if k: n['children'] = k
        nodes.append(n)
    ib = np.array([np.linalg.inv(BG[i]).T for i in order], '<f4').reshape(-1, 16); nodes[0]['children'].append(len(nodes)); nodes.append({'name': id_, 'mesh': 0, 'skin': 0})
    J = {'asset': {'version': '2.0', 'generator': 'tools/rocketbox-glb.py', 'copyright': 'Microsoft Rocketbox Avatar Library, MIT'}, 'extensionsUsed': ['EXT_texture_webp'], 'extensionsRequired': ['EXT_texture_webp'], 'scene': 0, 'scenes': [{'name': 'Scene', 'nodes': [0]}], 'nodes': nodes, 'meshes': [{'name': id_, 'primitives': prims}], 'skins': [{'joints': list(range(1, len(order) + 1)), 'skeleton': 1, 'inverseBindMatrices': acc(ib, 5126, 'MAT4')}], 'materials': gmats, 'textures': textures, 'images': images, 'samplers': [{'magFilter': 9729, 'minFilter': 9987}], 'accessors': ac, 'bufferViews': bv}
    while len(blob) % 4: blob.append(0)
    J['buffers'] = [{'byteLength': len(blob)}]; js = json.dumps(J, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    open(out, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(blob)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(blob), 0x004E4942) + blob)
    hd = next(i for i in order if bn[i] == 'Bip01 Head'); print(id_, folder.split('/')[-1], len(order), 'Knochen,', [(gmats[p['material']]['name'], ac[p['indices']]['count'] // 3) for p in prims], 'Hoehe %.2f Kopf %s' % (P[:, 1].max(), BG[hd][:3, 3].round(3)), os.path.getsize(out) // 1024, 'KB')


def tga(p):
    b = np.fromfile(p, np.uint8); t, w, h, n = b[2], int(b[12]) | int(b[13]) << 8, int(b[14]) | int(b[15]) << 8, int(b[16]) // 8; o = 18 + int(b[0])
    if t == 2: im = b[o:o + w * h * n].reshape(h, w, n)
    elif t == 10:
        im = np.zeros((w * h, n), np.uint8); i = 0
        while i < w * h:
            c = int(b[o]); k = (c & 127) + 1; o += 1
            if c & 128: im[i:i + k] = b[o:o + n]; o += n
            else: im[i:i + k] = b[o:o + k * n].reshape(k, n); o += k * n
            i += k
        im = im.reshape(h, w, n)
    else: return cv2.imread(p, cv2.IMREAD_UNCHANGED)
    return im if b[17] & 0x20 else im[::-1]


if __name__ == '__main__':
    for a in sys.argv[3:]: i, f = a.split('='); convert(os.path.join(sys.argv[1], f), os.path.join(sys.argv[2], i + '.glb'), i)
