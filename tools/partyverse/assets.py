#!/usr/bin/env python3
"""PARTYVERSE: baut die Modell-Pakete (partyverse/client/public/packs/*.pvm) aus freien CC0-Paketen.
Jedes Modell wird zu EINEM Netz mit Eckpunkt-Farben gebacken (Texturatlas ausgelesen) – keine Texturen, ein gemeinsames Material.
Quellen (npm, alle CC0 1.0): @nice2dev/assets-3d-games 1.1.0 (KayKit, Kenney), @anabis/kenney-space-kit-mirror 2.0.0 (Kenney Space Kit),
@netforge/asset-library-files 0.2.0 (Quaternius, animierte Figuren – unverändert kopiert).
Aufruf: python3 -I assets.py QUELLORDNER ZIELORDNER   (QUELLORDNER enthält n2/, sp/, nf/ mit den entpackten npm-Paketen)"""
import sys, os, json, struct, shutil
import numpy as np
from PIL import Image
SRC, OUT = sys.argv[1], sys.argv[2]
N2 = SRC + '/n2/package/files/'; SP = SRC + '/sp/package/assets/Models/GLTF format/'; NF = SRC + '/nf/package/library/lowpoly/'
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
s2l = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
l2s = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - .055)
hexc = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
imgs = {}
def img(p):
    if p not in imgs: imgs[p] = np.asarray(Image.open(p).convert('RGB')).astype(np.float32) / 255
    return imgs[p]
def lade(path, tex=None, farben=None):
    """-> (pos, nrm, col[sRGB], mat, idx)"""
    d = open(path, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); b = d[28 + n:]
    def acc(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = CT[a['componentType']]; c = NC[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); sz = np.dtype(t).itemsize * c; st = v.get('byteStride', sz)
        if st == sz: x = np.frombuffer(b, t, a['count'] * c, o).reshape(-1, c)
        else: x = np.stack([np.frombuffer(b, t, c, o + k * st) for k in range(a['count'])])
        if a.get('normalized'): x = np.maximum(x / np.iinfo(t).max, -1)
        return x.astype(np.float64)
    P, N, C, M, I = [], [], [], [], []; base = 0
    def geh(k, T):
        nonlocal base
        nd = j['nodes'][k]; L = np.eye(4)
        if 'matrix' in nd: L = np.array(nd['matrix']).reshape(4, 4).T
        else:
            x, y, z, w = nd.get('rotation', [0, 0, 0, 1]); R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
            L[:3, :3] = R * np.array(nd.get('scale', [1, 1, 1])); L[:3, 3] = nd.get('translation', [0, 0, 0])
        T = T @ L
        if 'mesh' in nd:
            for pr in j['meshes'][nd['mesh']]['primitives']:
                A = pr['attributes']; p = acc(A['POSITION']); q = acc(A['NORMAL']); m = j['materials'][pr['material']] if 'material' in pr else {}; pb = m.get('pbrMetallicRoughness', {}); f = np.array(pb.get('baseColorFactor', [1, 1, 1, 1]))[:3]
                c = np.repeat(f[None], len(p), 0); name = m.get('name', '')
                if 'baseColorTexture' in pb and 'TEXCOORD_0' in A:
                    ti = j['textures'][pb['baseColorTexture']['index']]['source']; uri = j['images'][ti].get('uri')
                    im = img(os.path.dirname(path) + '/' + (tex or uri)); uv = acc(A['TEXCOORD_0']); tf = pb['baseColorTexture'].get('extensions', {}).get('KHR_texture_transform')
                    if tf: uv = uv * np.array(tf.get('scale', [1, 1])) + np.array(tf.get('offset', [0, 0]))
                    h, w = im.shape[:2]; c = c * s2l(im[np.clip((uv[:, 1] % 1.00001) * h, 0, h - 1).astype(int), np.clip((uv[:, 0] % 1.00001) * w, 0, w - 1).astype(int)])
                c = l2s(np.clip(c, 0, 1))
                if farben and name in farben: c = np.repeat(hexc(farben[name])[None], len(p), 0)
                P.append(p @ T[:3, :3].T + T[:3, 3]); q = q @ np.linalg.inv(T[:3, :3]); N.append(q / (np.linalg.norm(q, axis=1, keepdims=True) + 1e-9)); C.append(c)
                M.append(np.full(len(p), 1 if name.lower().startswith(('metal', 'gold')) else 0)); ix = acc(pr['indices']).ravel().astype(int) if 'indices' in pr else np.arange(len(p)); I.append(ix + base); base += len(p)
        for c in nd.get('children', []): geh(c, T)
    for r in j['scenes'][j.get('scene', 0)]['nodes']: geh(r, np.eye(4))
    return [np.concatenate(x) for x in (P, N, C, M, I)]
def paket(name, liste):
    os.makedirs(OUT, exist_ok=True); kopf = {}; daten = b''; tri = 0
    for e in liste:
        quelle, namen, o = e[0], e[1].split(), (e[2] if len(e) > 2 else {})
        for nm in namen:
            alias = nm.split('=')[-1]; nm = nm.split('=')[0]; pfad = (SP if quelle == 'sp' else N2 + quelle + '/') + nm + '.glb'
            p, q, c, m, i = lade(pfad, o.get('tex'), o.get('farben')); p = p * o.get('s', 1)
            if o.get('mitte'): lo, hi = p.min(0), p.max(0); p -= np.array([(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2])
            if 'schnee' in o:   # Schnee auf nach oben zeigenden Flächen
                w = np.clip((q[:, 1] - .15) * 1.6, 0, 1)[:, None] * o['schnee']; c = c * (1 - w) + np.array([.95, .98, 1.]) * w
            if 'ton' in o: t = hexc(o['ton'][0]); c = c * (1 - o['ton'][1]) + t * c.mean(1, keepdims=True) * 1.6 * o['ton'][1]; c = np.clip(c, 0, 1)
            lo, hi = p.min(0), p.max(0); sp = np.maximum(hi - lo, 1e-6)
            v = np.concatenate([np.round((p - lo) / sp * 65535), np.round(q * 127), np.round(c * 255), m[:, None]], 1).astype(int)
            u, inv = np.unique(v, axis=0, return_inverse=True); i = inv.ravel()[i]; t = i.reshape(-1, 3); t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]; tri += len(t)
            big = len(u) > 65535; D = u[:, :3].astype('<u2').tobytes(); D += b'\0' * (-len(D) % 4); D += np.concatenate([u[:, 3:6], np.zeros((len(u), 1), int)], 1).astype('i1').tobytes(); D += np.concatenate([u[:, 6:9], u[:, 9:10]], 1).astype('u1').tobytes(); D += t.astype('<u4' if big else '<u2').tobytes(); D += b'\0' * (-len(D) % 4)
            kopf[alias] = [len(daten), len(u), t.size, int(big)] + [round(float(x), 4) for x in (*lo, *hi)]; daten += D
    h = json.dumps(kopf, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4)
    open(f'{OUT}/{name}.pvm', 'wb').write(struct.pack('<I', len(h)) + h + daten); print(name, len(kopf), 'Modelle', tri, 'Dreiecke', (len(h) + len(daten)) // 1024, 'KB')
BLATT = {'leafsGreen': '#4fae3a', 'woodBark': '#9a6238', 'woodBarkDark': '#6f4326', 'grass': '#6cc24a', 'dirt': '#b98352', 'dirtDark': '#8a5a36', 'wood': '#c08850', 'woodDark': '#8f5f36', 'woodInner': '#e8c48e', 'stone': '#a7aeb8', 'stoneDark': '#7f8792'}
PALME = {**BLATT, 'leafsGreen': '#3fbf62', 'woodBark': '#c0905a'}
paket('common', [
    ('kaykit-hexagon', 'cloud-big cloud-small target crate-a-big'), ('kaykit-resources', 'gems-chest gem-large gem-medium gems-sack money-pile-large gold-bar parts-cog'),
    ('kaykit-dungeon', 'chest-gold barrel-large crate-large crates-stacked pillar'), ('kaykit-props', 'bell'), ('kaykit-boardgame', 'hourglass'), ('kenney-cars', 'cone race=kart')])
paket('wurzelwild', [
    ('kaykit-forest', 'tree-1-a tree-1-b tree-1-c tree-3-a tree-3-b tree-7-a tree-7-b tree-5-a tree-5-c bush-1-a bush-1-e bush-1-g grass-1-c grass-2-c rock-3-a rock-3-g rock-3-n rock-5-e rock-6-f rock-1-m'),
    ('kenney-nature', 'mushroom-red mushroom-red-group mushroom-red-tall flower-purple-a flower-red-a flower-yellow-a flower-yellow-c log-large stump-old=stumpf hanging-moss lily-large', {'farben': BLATT, 's': 2.2}),
    ('kaykit-hexagon', 'building-windmill building-watermill building-home-a building-home-b building-well building-market building-tavern', {'s': 3.2, 'tex': 'hexagons_medieval_red.png'}),
    ('kaykit-hexagon', 'haybale wheelbarrow waterlily-a waterplant-b', {'s': 3})])
paket('funkinsel', [
    ('kenney-nature', 'tree-palm-bend tree-palm-detailed-tall tree-palm-tall tree-palm tree-palm-short canoe campfire-stones tent-detailed-open plant-bush-large plant-flat-tall crops-bamboo-stage-b grass-large flower-red-c', {'farben': PALME, 's': 2.4}),
    ('kenney-nature', 'stone-large-a stone-large-d stone-tall-a stone-tall-e stone-small-g statue-head statue-ring', {'farben': {'stone': '#8d8a92', 'stoneDark': '#6c6872'}, 's': 2.4}),
    ('kaykit-hexagon', 'ship building-docks building-tent boat anchor building-shipyard', {'s': 3.2}), ('kenney-city-commercial', 'detail-parasol-a detail-parasol-b', {'s': 3.2}), ('kenney-food', 'coconut coconut-half pineapple cocktail', {'s': 3})])
paket('prismara', [
    ('kaykit-forest', 'tree-5-a tree-5-b tree-5-c tree-5-d tree-5-f rock-3-a rock-3-g rock-3-n rock-1-j rock-1-o rock-4-e rock-4-g bush-1-e tree-bare-1-a', {'schnee': .92, 'ton': ('#7fb4d8', .35)}),
    ('kaykit-hexagon', 'building-castle building-church building-home-a building-home-b building-tower-a building-lumbermill', {'s': 3.2, 'tex': 'hexagons_medieval_Winter.png', 'schnee': .85}),
    ('sp', 'rock_crystalsLargeA rock_crystals', {'s': 3, 'farben': {'dark': '#6fd8ff', 'metalRed': '#bfe8ff', 'rock': '#8fb6e0'}}), ('kaykit-resources', 'gems-pile-large gem-large')])
paket('nova', [
    ('sp', 'hangar_largeA hangar_roundA hangar_roundGlass hangar_smallA satelliteDish_large satelliteDish_detailed gate_complex machine_generatorLarge machine_barrelLarge machine_wirelessCable structure_detailed corridor_window corridor_end craft_cargoA craft_speederA craft_racer craft_miner rover rocket_baseA rocket_sidesA rocket_fuelA rocket_topA rocket_finsA turret_double barrels_rail supports_high platform_large meteor meteor_detailed rock_largeA rock_crystalsLargeB crater astronautA alien monorail_trainFront pipe_ring', {'s': 2.6, 'farben': {'metal': '#e8ecf6', 'metalLight': '#ffffff', 'metalDark': '#5b6488', 'metalRed': '#ff8a3c', 'dark': '#2b2f57', 'rock': '#a583d8', 'rockDark': '#7a5cb4', 'crystal': '#49f2d8'}})])
paket('paradox', [
    ('kaykit-city', 'building-a building-b building-c building-d building-e building-f building-g building-h', {'s': 3}), ('kaykit-city', 'car-taxi car-police car-sedan car-hatchback bench bush-a tree-a tree-c streetlight streetlight-old-double trafficlight-a firehydrant trash-a watertower dumpster', {'s': 3}),
    ('kenney-city-commercial', 'building-skyscraper-a building-skyscraper-b building-skyscraper-c building-skyscraper-d building-skyscraper-e building-m building-j', {'s': 3.4}), ('kenney-trains', 'train-electric-subway-a train-electric-subway-b', {'s': 1.5}), ('kenney-roads', 'sign-highway-wide', {'s': 4})])
paket('carnival', [
    ('kenney-racing', 'tent tent-long tent-roof grand-stand grand-stand-covered', {'s': 4}), ('kenney-food', 'donut-sprinkles ice-cream sundae lollypop cake-birthday cupcake popsicle candy-bar', {'s': 8, 'mitte': 1}),
    ('kaykit-dungeon', 'banner-pattern-a-red banner-pattern-b-blue banner-triple-yellow barrel-small-stack table-round-medium', {}), ('kaykit-forest', 'tree-1-a tree-1-b tree-7-a bush-1-a bush-1-e', {'ton': ('#ff9ad0', .55)}),
    ('kenney-trains', 'train-locomotive-a train-carriage-wood train-tram-classic', {'s': 1.4}), ('kaykit-hexagon', 'horse-accent cart-merchant-accent', {'s': 4}), ('kenney-cars', 'cone', {'s': 1.4})])
paket('mini', [
    ('kaykit-kitchen', 'food-ingredient-bun-bottom food-ingredient-bun-top food-ingredient-burger-cooked food-ingredient-lettuce-slice food-ingredient-tomato-slice food-ingredient-cheese-slice food-ingredient-onion-rings food-burger'), ('kenney-food', 'fish-bones fish cake sushi-salmon', {'mitte': 1}),
    ('kaykit-hexagon', 'cannon-accent projectile-cannonball boat ship hammer'), ('kaykit-forest', 'tree-1-a tree-1-b tree-3-a tree-5-a tree-5-c bush-1-a bush-1-e rock-3-a rock-3-g grass-1-c'),
    ('kenney-nature', 'tree-palm-bend tree-palm-tall log-large crop-carrot crop-melon crop-pumpkin crop-turnip fence-simple stone-large-a mushroom-red', {'farben': PALME, 's': 2.2}), ('kenney-cars', 'race-future race tractor cone', {}), ('kenney-racing', 'grand-stand-covered tent-roof', {'s': 3}),
    ('kaykit-dungeon', 'banner-pattern-a-red banner-pattern-b-blue banner-pattern-a-yellow banner-pattern-a-green barrel-large crate-large torch-lit chest-gold pillar'), ('sp', 'satelliteDish_detailed machine_generatorLarge rock_crystals meteor', {'s': 2, 'farben': {'metal': '#e8ecf6', 'metalLight': '#ffffff', 'metalDark': '#5b6488', 'metalRed': '#ff8a3c', 'dark': '#2b2f57', 'rock': '#a583d8'}})])
os.makedirs(OUT + '/../figuren', exist_ok=True)
for a in ['bee', 'blob_yeti', 'dragon_whelp', 'mushroom_king', 'robot_large', 'demon_blue', 'ghost', 'crab', 'slime_pink', 'frog', 'alien_big', 'yeti']: shutil.copy(NF + a + '.glb', OUT + '/../figuren/' + a + '.glb')
