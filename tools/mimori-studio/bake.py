#!/usr/bin/env python3
"""Räume bauen und Licht mit Blender Cycles vorberechnen (Tag und Nacht). Aufruf: python bake.py <Ausgabe> <Nr> [Proben] [Größe]"""
import sys, os, numpy as np, bpy, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import Kit, write, hexc, LAYERS; import rooms
from PIL import Image
from scipy.ndimage import gaussian_filter, distance_transform_edt
out, no = sys.argv[1], int(sys.argv[2]); SPP = int(sys.argv[3]) if len(sys.argv) > 3 else 64; SIZE = int(sys.argv[4]) if len(sys.argv) > 4 else 1024
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
k = Kit(); fn = rooms.ROOMS[no]; fn(k); m = k.merge(); n = len(m['v'])
B = lambda a: np.stack([a[:, 0], -a[:, 2], a[:, 1]], 1)     # y oben -> z oben
me = bpy.data.meshes.new('room'); me.from_pydata(B(m['v']).tolist(), [], m['f'].tolist()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.normals_split_custom_set_from_vertices(B(m['n']).tolist())
ca = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', np.c_[m['c'], np.ones(n)].astype('f').ravel()); ea = me.attributes.new('Em', 'FLOAT_VECTOR', 'POINT'); ea.data.foreach_set('vector', np.c_[m['p'][:, 2], m['p'][:, 3], m['p'][:, 1]].astype('f').ravel())
ob = bpy.data.objects.new('room', me); sc.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
me.uv_layers.new(name='LM'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=.00001) if 0 else None
bpy.ops.uv.smart_project(angle_limit=1.25, island_margin=2.5 / SIZE, area_weight=.0, correct_aspect=False, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
# UV je Dreiecksecke -> Ecken am Rand der Inseln verdoppeln
uv = np.zeros(len(me.loops) * 2, 'f'); me.uv_layers['LM'].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); key = np.c_[m['f'].ravel(), (uv * 65535).round()].astype(int); uq, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); vi = uq[:, 0]; uv1 = uv[first]
mm = {q: m[q][vi] for q in ('v', 'n', 'c', 'uv', 'p')}; mm['f'] = inv.reshape(-1, 3)
mat = bpy.data.materials.new('m'); mat.use_nodes = True; nt = mat.node_tree; N = nt.nodes; N.clear(); L = nt.links.new
o = N.new('ShaderNodeOutputMaterial'); bs = N.new('ShaderNodeBsdfDiffuse'); em = N.new('ShaderNodeEmission'); ad = N.new('ShaderNodeAddShader'); at = N.new('ShaderNodeAttribute'); at.attribute_name = 'Col'; ae = N.new('ShaderNodeAttribute'); ae.attribute_name = 'Em'; sp = N.new('ShaderNodeSeparateXYZ'); img = N.new('ShaderNodeTexImage')
L(at.outputs['Color'], bs.inputs['Color']); L(at.outputs['Color'], em.inputs['Color']); L(ae.outputs['Vector'], sp.inputs[0]); L(bs.outputs[0], ad.inputs[0]); L(em.outputs[0], ad.inputs[1]); L(ad.outputs[0], o.inputs[0]); me.materials.append(mat)
sc.render.engine = 'CYCLES'; C = sc.cycles; C.samples = SPP; C.max_bounces = 5; C.diffuse_bounces = 4; C.sample_clamp_indirect = 4; C.use_denoising = False; C.caustics_reflective = C.caustics_refractive = False; sc.render.bake.margin = 4; sc.render.threads_mode = 'FIXED'; sc.render.threads = int(os.environ.get('THREADS', 4))
wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True; bg = next(x for x in wd.node_tree.nodes if x.type == 'BACKGROUND'); outd = bool(k.meta.get('sky'))
def light(t, loc, c, p, r=.15, to=None, size=None, vis=True):
    l = bpy.data.lights.new('l', t); l.energy = p; l.color = c[:3]; x = bpy.data.objects.new('l', l); x.location = (loc[0], -loc[2], loc[1])
    if t == 'AREA': l.shape = 'RECTANGLE'; l.size, l.size_y = size
    if t == 'SUN': l.angle = r
    elif t == 'POINT': l.shadow_soft_size = r
    if to is not None:
        from mathutils import Vector
        x.rotation_euler = Vector((to[0] - loc[0], -(to[2] - loc[2]), to[1] - loc[1])).to_track_quat('-Z', 'Y').to_euler()
    sc.collection.objects.link(x); return x
def bake(night):
    for x in [x for x in sc.objects if x.type == 'LIGHT']: bpy.data.objects.remove(x)
    [nt.links.remove(l) for l in list(em.inputs['Strength'].links)]; mu = N.get('mu') or N.new('ShaderNodeMath'); mu.name = 'mu'; mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 0.;  # Leuchtkörper wirken über die gesetzten Lampen, das vermeidet Lichtpunkte
    L(sp.outputs[1 if night else 0], mu.inputs[0]); L(mu.outputs[0], em.inputs['Strength'])
    dark = not night and (no in (5,))
    if outd: bg.inputs[0].default_value = (*((.10, .15, .42) if night else ((.52, .74, 1.) if no == 4 else (.95, .78, 1.))), 1); bg.inputs[1].default_value = .55 if night else 1.0
    else: bg.inputs[0].default_value = (*((.30, .34, .75) if night else (1., .94, .88)), 1); bg.inputs[1].default_value = .16 if night else (.35 if dark else .62)
    if outd: light('SUN', (-4, 7, 5), (.55, .65, 1) if night else (1, .93, .78), .35 if night else 3.4, .06, (0, 0, 0))
    else:
        for w in k.meta.get('windows', []): light('AREA', (w[0], w[1], w[4] - .25), (.35, .5, 1) if night else (1, .97, .92), (26 if night else 210) * w[2] * w[3] / 4, to=(w[0] * .4, 0, 2.2), size=(w[2], w[3]))
        if not night: k.meta.get('windows') and light('SUN', (k.meta['windows'][0][0] + 1.4, 7.4, -7), (1, .86, .66), 3.2, .03, (0, 0, .3)); light('AREA', (-2.5, 6.0, 5.5), (1, .95, .9), 160 if not dark else 60, to=(0, 1, -1), size=(4, 3))
        else: light('AREA', (-2, 6.0, 5.5), (.6, .62, 1), 60, to=(0, 1, -1), size=(4, 3))
    for p, c, pw, day, r in k.lamps: light('POINT', p, c, pw * (2.0 if night else day), r)
    im = bpy.data.images.new('lm%d' % night, SIZE, SIZE, float_buffer=True, alpha=True); im.generated_color = (0, 0, 0, 0); img.image = im; N.active = img; [setattr(x, 'select', x == img) for x in N]
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob
    b = sc.render.bake; b.use_pass_direct = b.use_pass_indirect = True; b.use_pass_color = False; C.samples = SPP * (2 if night else 1); bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=6, use_clear=True)
    a = np.empty(SIZE * SIZE * 4, 'f'); im.pixels.foreach_get(a); a = a.reshape(SIZE, SIZE, 4)[:, :, :]; rgb, al = a[..., :3], a[..., 3] > .5
    # Rauschen dämpfen: kantenerhaltend, nur innerhalb belegter Flächen
    w = al.astype('f'); lum = rgb.mean(-1); s0 = [gaussian_filter(rgb[..., i] * w, .9) / np.maximum(gaussian_filter(w, .9), 1e-4) for i in range(3)]; g1 = np.stack(s0, -1)
    s1 = np.stack([gaussian_filter(rgb[..., i] * w, 2.2) / np.maximum(gaussian_filter(w, 2.2), 1e-4) for i in range(3)], -1); e = np.abs(g1 - s1).mean(-1) / (s1.mean(-1) + .05); t = np.clip((e - .05) / .10, 0, 1)[..., None]; rgb = s1 * (1 - t) + g1 * t
    ix = distance_transform_edt(~al, return_distances=False, return_indices=True); rgb = rgb[ix[0], ix[1]]
    top = 4.0; enc = np.clip(rgb / top, 0, 1) ** (1 / 2.2); q = (enc * 255 + np.random.default_rng(1).uniform(-.5, .5, enc.shape)).round().clip(0, 255).astype('u1'); Image.fromarray(q).save(f'{out}/room{no}{"n" if night else "d"}.webp', quality=88, method=6)
    # kleines Rundumbild für Licht und Spiegelungen auf der Figur
    cd = bpy.data.cameras.new('c'); cd.type = 'PANO'; cd.panorama_type = 'EQUIRECTANGULAR'; co = bpy.data.objects.new('c', cd); co.location = (0, -.3, 1.4); co.rotation_euler = (np.pi / 2, 0, 0); sc.collection.objects.link(co); sc.camera = co; sc.render.resolution_x, sc.render.resolution_y = 128, 64; sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = f'/tmp/env{no}{night}.png'; C.samples = 48; bpy.ops.render.render(write_still=True); C.samples = SPP
    Image.open(f'/tmp/env{no}{night}.png').convert('RGB').save(f'{out}/env{no}{"n" if night else "d"}.webp', quality=92)
os.makedirs(out, exist_ok=True); [bake(x) for x in (0, 1)]
k.meta['lamps'] = [[*[round(q, 2) for q in p], *[round(q, 3) for q in c], pw] for p, c, pw, d, r in k.lamps]; s = write(f'{out}/room{no}.bin', mm, dict(k.meta, name=fn.__name__), uv1); print(fn.__name__, len(vi), 'Ecken', len(m['f']), 'Dreiecke', s // 1024, 'KB')
