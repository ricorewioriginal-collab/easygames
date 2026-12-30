"""FABELKICK – kleine Hilfen: GLB lesen/schreiben, Netze vereinfachen (Blender als Python-Modul: pip install bpy)."""
import json, struct, numpy as np, cv2
CT = {5120: ('i1', 127.), 5121: ('u1', 255.), 5122: ('<i2', 32767.), 5123: ('<u2', 65535.), 5125: ('<u4', 1), 5126: ('<f4', 1)}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}

def quat_m(q):
    x, y, z, w = q; return np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])

class Src:
    def __init__(s, path):
        d = open(path, 'rb').read(); l = struct.unpack_from('<I', d, 12)[0]; s.J = json.loads(d[20:20+l]); s.B = d[28+l:]
        J = s.J; s.par = {c: i for i, n in enumerate(J['nodes']) for c in n.get('children', [])}; s.W = {}
        for i in range(len(J['nodes'])): s.world(i)
        s.name = {n.get('name', str(i)): i for i, n in enumerate(J['nodes'])}
    def world(s, i):
        if i in s.W: return s.W[i]
        n = s.J['nodes'][i]
        if 'matrix' in n: m = np.array(n['matrix'], float).reshape(4, 4).T
        else:
            m = np.eye(4); m[:3, :3] = quat_m(n.get('rotation', [0, 0, 0, 1])) * np.array(n.get('scale', [1, 1, 1])); m[:3, 3] = n.get('translation', [0, 0, 0])
        s.W[i] = s.world(s.par[i]) @ m if i in s.par else m
        return s.W[i]
    def acc(s, i):
        a = s.J['accessors'][i]; v = s.J['bufferViews'][a['bufferView']]; t, q = CT[a['componentType']]; w = NC[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride')
        sz = np.dtype(t).itemsize * w
        if not st or st == sz: x = np.frombuffer(s.B, t, a['count'] * w, o).reshape(-1, w)
        else: x = np.lib.stride_tricks.as_strided(np.frombuffer(s.B, 'u1', (a['count'] - 1) * st + sz, o), (a['count'], sz), (st, 1)).copy().view(t).reshape(-1, w)
        return x.astype(float) / q if a.get('normalized') else x.copy()
    def img(s, mat, key='c'):
        p = mat.get('pbrMetallicRoughness', {}); t = p.get('baseColorTexture') if key == 'c' else mat.get('normalTexture')
        if not t: return None
        t = s.J['textures'][t['index']]; i = t.get('extensions', {}).get('EXT_texture_webp', {}).get('source', t.get('source')); v = s.J['bufferViews'][s.J['images'][i]['bufferView']]; o = v.get('byteOffset', 0)
        return cv2.imdecode(np.frombuffer(s.B[o:o+v['byteLength']], np.uint8), cv2.IMREAD_UNCHANGED)
    def prims(s):
        """alle Teile, in Bindepose in Weltkoordinaten"""
        out = []
        for ni, n in enumerate(s.J['nodes']):
            if 'mesh' not in n: continue
            sk = s.J['skins'][n['skin']] if 'skin' in n else None
            for p in s.J['meshes'][n['mesh']]['primitives']:
                a = {k: s.acc(v) for k, v in p['attributes'].items()}; pos = a['POSITION'].astype(float); nor = a.get('NORMAL', np.zeros_like(pos)).astype(float); names = None
                if sk:
                    ib = s.acc(sk['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); M = np.stack([s.W[j] @ ib[k] for k, j in enumerate(sk['joints'])])
                    J = a['JOINTS_0'].astype(int); w = a['WEIGHTS_0'].astype(float); w = w / np.maximum(w.sum(1, keepdims=True), 1e-9)
                    m = (M[J] * w[..., None, None]).sum(1); names = [s.J['nodes'][j].get('name') for j in sk['joints']]; a['JOINTS_0'] = J; a['WEIGHTS_0'] = w
                else: m = np.broadcast_to(s.W[ni], (len(pos), 4, 4))
                pos = np.einsum('nij,nj->ni', m[:, :3, :3], pos) + m[:, :3, 3]; nor = np.einsum('nij,nj->ni', m[:, :3, :3], nor); nor /= np.maximum(np.linalg.norm(nor, axis=1, keepdims=True), 1e-9)
                out.append(dict(pos=pos, nor=nor, uv=a.get('TEXCOORD_0', np.zeros((len(pos), 2))).astype(float), J=a.get('JOINTS_0'), W=a.get('WEIGHTS_0'), names=names, idx=s.acc(p['indices']).ravel().astype(int), mat=s.J['materials'][p['material']] if 'material' in p else {}, node=n.get('name')))
        return out

def sub(m, keep):
    """nur Dreiecke behalten, für die keep[tri] gilt"""
    t = m['idx'].reshape(-1, 3)[keep]; u, inv = np.unique(t, return_inverse=True); r = {k: (v[u] if isinstance(v, np.ndarray) and len(v) == len(m['pos']) and k != 'idx' else v) for k, v in m.items()}; r['idx'] = inv.ravel(); return r

def normals(pos, idx, weld=1e-5):
    """glatte Normalen über UV-Nähte hinweg"""
    key = np.round(pos / weld).astype(np.int64); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel(); t = idx.reshape(-1, 3)
    a, b, c = pos[t[:, 0]], pos[t[:, 1]], pos[t[:, 2]]; n = np.cross(b - a, c - a); N = np.zeros((inv.max() + 1, 3))
    for k in range(3): np.add.at(N, inv[t[:, k]], n)
    N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12); return N[inv]

def simplify(m, target):
    """Blender-Decimate mit UV-Nähten; m: pos, uv, idx und beliebige Punkt-Attribute (n×k) → neues Netz"""
    import bpy
    tris = m['idx'].reshape(-1, 3)
    if len(tris) <= target: return m
    key = np.round(m['pos'] / 1e-5).astype(np.int64); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); f = inv[tris]; ok = (f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2]); f = f[ok]; tr = tris[ok]
    # doppelte Flächen entfernen
    _, u = np.unique(np.sort(f, 1), axis=0, return_index=True); u.sort(); f = f[u]; tr = tr[u]
    me = bpy.data.meshes.new('m'); me.from_pydata(m['pos'][first].tolist(), [], f.tolist()); ul = me.uv_layers.new(name='uv'); ul.data.foreach_set('uv', m['uv'][tr.ravel()].astype('f4').ravel())
    extra = {k: v for k, v in m.items() if isinstance(v, np.ndarray) and k not in ('pos', 'uv', 'idx', 'nor') and len(v) == len(m['pos'])}
    ob = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(ob); md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = target / len(f); md.use_collapse_triangulate = True
    dg = bpy.context.evaluated_depsgraph_get(); e = ob.evaluated_get(dg); q = e.to_mesh(); nv, nl = len(q.vertices), len(q.loops)
    p = np.empty(nv * 3, 'f4'); q.vertices.foreach_get('co', p); p = p.reshape(-1, 3).astype(float); q.calc_loop_triangles(); lt = np.empty(len(q.loop_triangles) * 3, 'i4'); q.loop_triangles.foreach_get('loops', lt); lv = np.empty(nl, 'i4'); q.loops.foreach_get('vertex_index', lv); uv = np.empty(nl * 2, 'f4'); q.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    e.to_mesh_clear(); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
    kk = np.concatenate([lv[:, None].astype(float), np.round(uv, 5)], 1); _, fi, iv = np.unique(kk, axis=0, return_index=True, return_inverse=True); r = {k: v for k, v in m.items() if not isinstance(v, np.ndarray)}
    r['pos'] = p[lv[fi]]; r['uv'] = uv[fi].astype(float); r['idx'] = iv.ravel()[lt]
    from scipy.spatial import cKDTree
    d, i = cKDTree(m['pos']).query(r['pos'], k=3); w = 1 / (d + 1e-6); w /= w.sum(1, keepdims=True)
    for k, v in extra.items(): r[k] = v[i[:, 0]] if v.dtype.kind in 'iu' else (v[i] * w.reshape(w.shape + (1,) * (v.ndim - 1))).sum(1)
    r['nor'] = normals(r['pos'], r['idx']); return r

def raster(uv, idx, vals, size):
    """Werte je Punkt in den UV-Raum zeichnen → Bild size×size×k und Maske"""
    k = vals.shape[1]; out = np.zeros((size, size, k), 'f4'); mask = np.zeros((size, size), bool); P = uv * size - .5
    for t in idx.reshape(-1, 3):
        a, b, c = P[t]; x0, y0 = np.floor(np.minimum(np.minimum(a, b), c)).astype(int) - 1; x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c)).astype(int) + 1
        x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, size - 1), min(y1, size - 1)
        if x1 < x0 or y1 < y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); d = (b[0]-a[0])*(c[1]-a[1]) - (c[0]-a[0])*(b[1]-a[1])
        if abs(d) < 1e-12: continue
        v = ((X-a[0])*(c[1]-a[1]) - (c[0]-a[0])*(Y-a[1])) / d; w = ((b[0]-a[0])*(Y-a[1]) - (X-a[0])*(b[1]-a[1])) / d; u = 1 - v - w; e = -.02; s = (u >= e) & (v >= e) & (w >= e)
        if s.any(): out[Y[s], X[s]] = u[s][:, None]*vals[t[0]] + v[s][:, None]*vals[t[1]] + w[s][:, None]*vals[t[2]]; mask[Y[s], X[s]] = True
    return out, mask

def pad(img, mask, n=8):
    img = img.copy(); mask = mask.copy()
    for _ in range(n):
        k = np.ones((3, 3), 'f4'); w = cv2.filter2D(mask.astype('f4'), -1, k, borderType=cv2.BORDER_REPLICATE); s = cv2.filter2D(img * mask[..., None].astype('f4'), -1, k, borderType=cv2.BORDER_REPLICATE).reshape(img.shape); new = (~mask) & (w > 0); img[new] = s[new] / w[new][:, None]; mask |= new
    return img

class Out:
    def __init__(s): s.b = bytearray(); s.J = dict(asset=dict(version='2.0', generator='make-fabelkick-figuren.py'), bufferViews=[], accessors=[], images=[], textures=[], samplers=[{}], materials=[], meshes=[], extensionsUsed=['EXT_texture_webp', 'KHR_mesh_quantization'], extensionsRequired=['KHR_mesh_quantization'], nodes=[], skins=[], scenes=[dict(nodes=[])], scene=0)
    def push(s, x):
        while len(s.b) % 4: s.b += b'\0'
        s.J['bufferViews'].append(dict(buffer=0, byteOffset=len(s.b), byteLength=len(x))); s.b += x; return len(s.J['bufferViews']) - 1
    def acc(s, x, ct, ty, norm=False, mm=False):
        w = x.shape[1] if x.ndim > 1 else 1; sz = x.itemsize * w; st = None
        if ty != 'SCALAR' and sz % 4: st = (sz + 3) // 4 * 4; raw = np.zeros((len(x), st), 'u1'); raw[:, :sz] = np.frombuffer(x.tobytes(), 'u1').reshape(len(x), -1); i = s.push(raw.tobytes()); s.J['bufferViews'][i]['byteStride'] = st
        else: i = s.push(x.tobytes())
        a = dict(bufferView=i, componentType=ct, count=len(x), type=ty)
        if norm: a['normalized'] = True
        if mm: a['min'] = x.min(0).tolist(); a['max'] = x.max(0).tolist()
        s.J['accessors'].append(a); return len(s.J['accessors']) - 1
    def tex(s, im, q=84):
        i = s.push(cv2.imencode('.webp', np.clip(im, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q])[1].tobytes()); s.J['images'].append(dict(bufferView=i, mimeType='image/webp')); s.J['textures'].append(dict(sampler=0, extensions=dict(EXT_texture_webp=dict(source=len(s.J['images']) - 1)))); return len(s.J['textures']) - 1
    def prim(s, m, mat):
        w = np.round(m['W'] * 255).astype(int); w[np.arange(len(w)), w.argmax(1)] += 255 - w.sum(1); n = len(m['pos'])
        at = dict(POSITION=s.acc(m['pos'].astype('<f4'), 5126, 'VEC3', mm=True), NORMAL=s.acc(np.clip(np.round(m['nor'] * 127), -127, 127).astype('i1'), 5120, 'VEC3', True), TEXCOORD_0=s.acc(m['uv'].astype('<f4'), 5126, 'VEC2'), JOINTS_0=s.acc(m['J'].astype('u1'), 5121, 'VEC4'), WEIGHTS_0=s.acc(w.astype('u1'), 5121, 'VEC4', True))
        if 'zone' in m: at['_ZONE'] = s.acc(np.concatenate([m['zone'], np.zeros((n, 1))], 1).astype('<f4') if m['zone'].shape[1] == 3 else m['zone'].astype('<f4'), 5126, 'VEC4')
        big = n > 65535; return dict(attributes=at, indices=s.acc(m['idx'].astype('<u4' if big else '<u2'), 5125 if big else 5123, 'SCALAR'), material=mat)
    def save(s, path):
        while len(s.b) % 4: s.b += b'\0'
        s.J['buffers'] = [dict(byteLength=len(s.b))]; j = json.dumps({k: v for k, v in s.J.items() if v != []}, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
        open(path, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(s.b)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(s.b), 0x004E4942) + bytes(s.b)); print(path.split('/')[-1], (28 + len(j) + len(s.b)) // 1024, 'KB')
