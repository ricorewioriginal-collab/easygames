"""Licht backen: python licht.py <haus-ordner> <thema> [auflösung] [strahlen]. Große Flächen bekommen Lichtkarten (Tag und Lampen getrennt), kleine Teile Punktfarben, Figuren ein Raster aus Lichtproben."""
import bpy, json, sys, os, re, time, struct
import numpy as np
D, ID = sys.argv[1:3]; RES = int(sys.argv[3]) if len(sys.argv) > 3 else 2048; SPP = int(sys.argv[4]) if len(sys.argv) > 4 else 96; t0 = time.time(); HIER = os.path.dirname(os.path.abspath(__file__)); SPIEL = HIER + '/../../FunkhausReality/'
def log(*a): print('%5.1fs' % (time.time() - t0), *a, flush=True)
th = json.load(open(D + '/themen.json')); MAT = {**th['MAT'], **(th['THEMEN'].get(ID) or th['THEMEN']['loft'])['mat']}
lin = lambda h: tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5))
def farbe(m):
    if m.startswith('f:'): return lin((th['THEMEN'].get(ID) or th['THEMEN']['loft'])['mat'].get('sofa', '#999999')) if 'sofa' in m else (.3, .24, .18)
    m = m if m in MAT else m[:-2] if m.endswith('_a') else m; c = MAT.get(m) or {'containerA': ['#5b6b78', '']}.get(m) or ['#888888', '']; k = .1 if c[1] == 'grass' else .65 if c[1] else .9; return tuple(min(.85, x * k) if c[1] != 'grass' else x * y for x, y in zip(lin(c[0]), (.12, .26, .06)))
OFFEN = lambda m: m in ('glas', 'draht', 'laub', 'blatt', 'kristall') or '_leaves' in m or (MAT.get(m) or [0, ''])[1] == '!'
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = 'CYCLES'; C = S.cycles; C.device = 'CPU'; C.samples = SPP; C.max_bounces = 5; C.diffuse_bounces = 5; C.caustics_reflective = C.caustics_refractive = False; C.sample_clamp_indirect = 4; S.render.threads_mode = 'AUTO'
buf = open(f'{D}/{ID}.bin', 'rb').read(); kopf = json.load(open(f'{D}/{ID}.json')); offen = []; Z = {}
for k in kopf:
    P = np.frombuffer(buf, np.float32, k['nv'] * 3, k['p']).reshape(-1, 3); N = np.frombuffer(buf, np.float32, k['nv'] * 3, k['n']).reshape(-1, 3); U = np.frombuffer(buf, np.float32, k['nv'] * 2, k['u']).reshape(-1, 2); I = np.frombuffer(buf, np.uint32, k['ni'], k['i']).reshape(-1, 3)
    if OFFEN(k['mat']): offen.append((k, P, N, U, I)); continue
    e = np.linalg.norm(P[I] - P[I[:, [1, 2, 0]]], axis=2); A = np.linalg.norm(np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]), axis=1) / 2; hoehe = 2 * A / np.maximum(e.max(1), 1e-6); gross = (e.max(1) > .5) & (hoehe > .16); Z.setdefault(k['zone'], []).append((k['mat'], P, N, U, I, gross))
def teile(P, N, U, I, mx=.95):   # lange Kanten halbieren, damit Punktfarben genug Stützstellen haben
    for _ in range(6):
        e = np.linalg.norm(P[I] - P[I[:, [1, 2, 0]]], axis=2); j = e.argmax(1); w = e.max(1) > mx
        if not w.any(): break
        T = I[w]; r = np.arange(len(T)); a, b, c = T[r, j[w]], T[r, (j[w] + 1) % 3], T[r, (j[w] + 2) % 3]; key = np.sort(np.stack([a, b], 1), 1); u, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel(); m = len(P) + inv; P = np.concatenate([P, (P[u[:, 0]] + P[u[:, 1]]) / 2]); n = N[u[:, 0]] + N[u[:, 1]]; N = np.concatenate([N, n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-6)]); U = np.concatenate([U, (U[u[:, 0]] + U[u[:, 1]]) / 2]); I = np.concatenate([I[~w], np.stack([a, m, c], 1), np.stack([m, b, c], 1)])
    return P, N, U, I
mats = {}
def mat(m):
    if m not in mats: x = mats[m] = bpy.data.materials.new(m); x.use_nodes = True; b = x.node_tree.nodes.get('Principled BSDF') or x.node_tree.nodes.new('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value = (*farbe(m), 1); b.inputs['Roughness'].default_value = 1; b.inputs['Specular IOR Level'].default_value = 0
    return mats[m]
def obj(name, L):   # L: (mat, P, N, U, I)
    P = np.concatenate([l[1] for l in L]); N = np.concatenate([l[2] for l in L]); U = np.concatenate([l[3] for l in L]); o = np.cumsum([0] + [len(l[1]) for l in L]); I = np.concatenate([l[4] + o[i] for i, l in enumerate(L)]).astype(np.int32); mi = np.concatenate([np.full(len(l[4]), i) for i, l in enumerate(L)]); me = bpy.data.meshes.new(name); me.vertices.add(len(P)); me.vertices.foreach_set('co', P.ravel()); me.loops.add(I.size); me.loops.foreach_set('vertex_index', I.ravel()); me.polygons.add(len(I)); me.polygons.foreach_set('loop_start', np.arange(len(I)) * 3); me.polygons.foreach_set('material_index', mi)
    for l in L: me.materials.append(mat(l[0]))
    uv = me.uv_layers.new(name='UVMap'); uv.data.foreach_set('uv', U[I.ravel()].ravel()); me.update(); me.normals_split_custom_set(N[I.ravel()].tolist()); ob = bpy.data.objects.new(name, me); S.collection.objects.link(ob); return ob, P, N, U, I, mi
O = {}
for z, L in Z.items():
    g = [(m, P, N, U, I[w]) for m, P, N, U, I, w in L if w.any()]; k = [(m, *teile(P, N, U, I[~w])) for m, P, N, U, I, w in L if (~w).any()]
    def eng(L):
        r = []
        for m, P, N, U, I in L: us, iv = np.unique(I, return_inverse=True); r.append((m, P[us], N[us], U[us], iv.reshape(-1, 3)))
        return r
    O[z] = (obj('K_' + z, eng(g)), obj('V_' + z, eng(k))); log(z, 'Karte', len(O[z][0][4]), 'Punkte', len(O[z][1][4]))
# Lichtkarten-UV
KG = {'reich': RES, 'arm': RES, 'garten': RES // 2, 'fern': RES // 2}
for z, (a, _) in O.items():
    ob = a[0]; uv = ob.data.uv_layers.new(name='L'); ob.data.uv_layers.active = uv; bpy.context.view_layer.objects.active = ob; [x.select_set(x == ob) for x in S.objects]; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=2.5 / KG[z], area_weight=0, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT'); log('UV', z)
# Lichtproben: 6 kleine Flächen je Punkt
if ID == 'fern': gx, gz = np.arange(36.5, 46, 1), np.arange(-10.5, 12, 1)
else: gx, gz = np.arange(-15.5, 18, 1), np.arange(-11.5, 18, 1)
GP = np.array([(x, 1.25, z) for z in gz for x in gx]); PP, PI_ = [], []
for p in GP:
    for ax in range(3):
        for s in (1, -1):
            n = np.zeros(3); n[ax] = s; u = np.roll(n, 1) * .02; v = np.cross(n, u); b = p + n * .03; k = len(PP); PP += [b - u - v, b + u - v, b + u + v, b - u + v]; PI_ += [(k, k + 1, k + 2), (k, k + 2, k + 3)]
PP = np.array(PP, np.float32); PI_ = np.array(PI_, np.int32); probe = obj('P', [('weiss', PP, np.repeat(np.eye(3)[[0, 0, 1, 1, 2, 2]] * np.array([1, -1] * 3)[:, None], 4, 0)[np.arange(len(PP)) % 24].astype(np.float32), PP[:, :2] * 0, PI_)]); probe[0].visible_diffuse = False; probe[0].visible_shadow = False; probe[0].visible_transmission = False; probe[0].visible_camera = False
# Lichter
W = S.world = bpy.data.worlds.new('w'); W.use_nodes = True; bg = W.node_tree.nodes.get('Background') or W.node_tree.nodes.new('ShaderNodeBackground')
tag, lampen = [], []
def sonne(r, c, e): l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.color = c; l.angle = .03; o = bpy.data.objects.new('s', l); S.collection.objects.link(o); from mathutils import Vector; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector(r).to_track_quat('-Z', 'Y'); tag.append(o)
sonne((.42, -.72, -.5), (1, .9, .76), 3.2)
for l in (th['LAMPEN_FERN'] if ID == 'fern' else th['LAMPEN'] + th['LAMPEN_ARM'] + th['LAMPEN_GARTEN']): q = bpy.data.lights.new('l', 'POINT'); q.energy = l[4]; q.color = lin(l[3]); q.shadow_soft_size = .12; o = bpy.data.objects.new('l', q); o.location = l[:3]; S.collection.objects.link(o); lampen.append(o)
def nachbarn(I, P, N):   # verschweißte Punkte mit ähnlicher Normale glätten: nimmt das Rauschen aus den Punktfarben
    _, g = np.unique(np.concatenate([np.round(P * 500), np.round(N * 2)], 1).astype(int), axis=0, return_inverse=True); g = g.ravel(); e = g[np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]])]; return g, np.concatenate([e, e[:, ::-1]])
def glatt(q, g, e, n=3):
    k = g.max() + 1; c = np.maximum(np.bincount(g, minlength=k), 1)[:, None]; S = np.stack([np.bincount(g, q[:, i], k) for i in range(3)], 1) / c; d = np.maximum(np.bincount(e[:, 0], minlength=k), 1)[:, None]
    for _ in range(n): S = .5 * S + .5 * np.stack([np.bincount(e[:, 0], S[e[:, 1], i], k) for i in range(3)], 1) / d
    return S[g]
NB = {z: nachbarn(b[4], b[1], b[2]) for z, (a, b) in O.items()}
def schicht(k):
    for o in tag: o.hide_render = k != 'tag'
    for o in lampen: o.hide_render = k == 'tag'
    bg.inputs[0].default_value = (.55, .75, 1, 1); bg.inputs[1].default_value = .9 if k == 'tag' else .0
B = S.render.bake; B.use_pass_direct = B.use_pass_indirect = True; B.use_pass_color = False; B.margin = 6; B.use_clear = True; erg = {}
def bake(ob, ziel): [x.select_set(x == ob) for x in S.objects]; bpy.context.view_layer.objects.active = ob; B.target = ziel; bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'})
for z in O:
    for m in O[z][0][0].data.materials: pass
MAXI = {'tag': 3.5, 'lampe': 1.2}
def entrauschen(a):   # kantenschonend: OIDN falls da, sonst 3×3-Median
    try:
        import oidn; d = oidn.NewDevice(); oidn.CommitDevice(d); f = oidn.NewFilter(d, 'RTLightmap'); r = np.zeros_like(a); oidn.SetSharedFilterImage(f, 'color', a, oidn.FORMAT_FLOAT3, a.shape[1], a.shape[0]); oidn.SetSharedFilterImage(f, 'output', r, oidn.FORMAT_FLOAT3, a.shape[1], a.shape[0]); oidn.CommitFilter(f); oidn.ExecuteFilter(f); return r
    except Exception as e: log('ohne OIDN:', e); q = np.stack([np.roll(np.roll(a, i, 0), j, 1) for i in (-1, 0, 1) for j in (-1, 0, 1)]); return np.median(q, 0)
from PIL import Image as Bild
for k in ('tag', 'lampe'):
    schicht(k)
    for z, (a, b) in O.items():
        if ID == 'fern' and k == 'tag': continue
        im = bpy.data.images.new(f'{z}_{k}', KG[z], KG[z], float_buffer=True); im.colorspace_settings.name = 'Non-Color'
        for m in a[0].data.materials: n = m.node_tree.nodes.get('ziel') or m.node_tree.nodes.new('ShaderNodeTexImage'); n.name = 'ziel'; n.image = im; m.node_tree.nodes.active = n
        a[0].data.uv_layers.active = a[0].data.uv_layers['L']; C.samples = SPP; bake(a[0], 'IMAGE_TEXTURES'); q = np.empty(KG[z] ** 2 * 4, np.float32); im.pixels.foreach_get(q); q = np.ascontiguousarray(q.reshape(KG[z], KG[z], 4)[::-1, :, :3]); q = entrauschen(q); Bild.fromarray((np.sqrt(np.clip(q / MAXI[k], 0, 1)) * 255 + .5).astype(np.uint8)).save(f'{D}/{ID}-{z}-{k}.png'); log('Karte', z, k, 'Mittel %.3f 99%% %.2f' % (q[q > 0].mean(), np.percentile(q, 99)))
        me = b[0].data; at = me.color_attributes.new(k, 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = at; C.samples = SPP; bake(b[0], 'VERTEX_COLORS'); q = np.empty(len(me.vertices) * 4, np.float32); at.data.foreach_get('color', q); erg[z, k] = np.sqrt(np.clip(glatt(q.reshape(-1, 4)[:, :3].astype(float), *NB[z]) / MAXI[k], 0, 1)); log('Punkte', z, k)
    if ID == 'fern' and k == 'tag': erg['P', k] = np.zeros((len(PP), 3)); continue
    me = probe[0].data; at = me.color_attributes.new(k, 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = at; C.samples = SPP * 2; bake(probe[0], 'VERTEX_COLORS'); q = np.empty(len(PP) * 4, np.float32); at.data.foreach_get('color', q); erg['P', k] = q.reshape(-1, 4)[:, :3]
pr = {k: (np.sqrt(np.clip(erg['P', k].reshape(-1, 4, 3).mean(1) / MAXI[k], 0, 1)) * 255).round().astype(int).ravel().tolist() for k in ('tag', 'lampe')}; json.dump({'x0': float(gx[0]), 'z0': float(gz[0]), 'nx': len(gx), 'nz': len(gz), **pr}, open(f'{D}/{ID}-proben.json', 'w'), separators=(',', ':'))
# GLB schreiben: K_* mit TEXCOORD_1, V_* mit COLOR_0 (Tag) und COLOR_1 (Lampen), Rest unverändert
J = {'asset': {'version': '2.0'}, 'scene': 0, 'scenes': [{'nodes': []}], 'nodes': [], 'meshes': [], 'materials': [], 'bufferViews': [], 'accessors': []}; bb = bytearray(); mid = {}
def acc(a, ty, ct, nz=False, mm=False):
    a = np.ascontiguousarray(a); bb.extend(b'\0' * (-len(bb) % 4)); J['bufferViews'].append({'buffer': 0, 'byteOffset': len(bb), 'byteLength': a.nbytes}); bb.extend(a.tobytes()); c = {'bufferView': len(J['bufferViews']) - 1, 'componentType': ct, 'count': len(a), 'type': ty}
    if nz: c['normalized'] = True
    if mm: c['min'] = a.min(0).tolist(); c['max'] = a.max(0).tolist()
    J['accessors'].append(c); return len(J['accessors']) - 1
def netz(name, m, P, N, U, I, ex):
    if m not in mid: mid[m] = len(J['materials']); J['materials'].append({'name': m})
    at = {'POSITION': acc(P.astype(np.float32), 'VEC3', 5126, mm=True), 'NORMAL': acc(N.astype(np.float32), 'VEC3', 5126), 'TEXCOORD_0': acc(U.astype(np.float32), 'VEC2', 5126)}
    for k, a in ex.items(): at[k] = acc(a.astype(np.float32), 'VEC2', 5126) if k == 'TEXCOORD_1' else acc(np.concatenate([(a * 255 + .5), np.full((len(a), 1), 255)], 1).astype(np.uint8), 'VEC4', 5121, nz=True)
    J['meshes'].append({'name': name, 'primitives': [{'attributes': at, 'indices': acc(I.astype(np.uint32).reshape(-1, 1), 'SCALAR', 5125), 'material': mid[m]}]}); J['nodes'].append({'name': name, 'mesh': len(J['meshes']) - 1}); J['scenes'][0]['nodes'].append(len(J['nodes']) - 1)
for z, (a, b) in O.items():
    ob, P, N, U, I, mi = a; q = np.empty(I.size * 2, np.float32); ob.data.uv_layers['L'].data.foreach_get('uv', q); q = q.reshape(-1, 2); q[:, 1] = 1 - q[:, 1]
    for i, m in enumerate(ob.data.materials):
        w = np.repeat(mi == i, 3); R = np.concatenate([P[I.ravel()[w]], N[I.ravel()[w]], U[I.ravel()[w]], q[w]], 1); u, iv = np.unique(np.round(R, 5), axis=0, return_inverse=True); netz(f'K_{z}_{m.name}', m.name, u[:, :3], u[:, 3:6], u[:, 6:8], iv.reshape(-1, 3), {'TEXCOORD_1': u[:, 8:10]})
    ob, P, N, U, I, mi = b
    for i, m in enumerate(ob.data.materials): T = I[mi == i]; us, iv = np.unique(T, return_inverse=True); netz(f'V_{z}_{m.name}', m.name, P[us], N[us], U[us], iv.reshape(-1, 3), {'COLOR_0': erg[z, 'tag'][us] if (z, 'tag') in erg else np.zeros((len(us), 3)), 'COLOR_1': erg[z, 'lampe'][us]})
for k, P, N, U, I in offen: netz(f"O_{k['zone']}_{k['mat']}", k['mat'], P, N, U, I, {})
J['buffers'] = [{'byteLength': len(bb)}]; js = json.dumps(J, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); bb += b'\0' * (-len(bb) % 4); open(f'{D}/{ID}.glb', 'wb').write(b'glTF' + struct.pack('<II', 2, 28 + len(js) + len(bb)) + struct.pack('<I', len(js)) + b'JSON' + js + struct.pack('<I', len(bb)) + b'BIN\0' + bytes(bb)); log('fertig', ID)
