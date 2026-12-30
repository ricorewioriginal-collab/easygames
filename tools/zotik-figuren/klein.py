"""GLB verkleinern: Gewichte und Normalen als 8 Bit, Texturkoordinaten als 16 Bit, Drehungen der Bewegungen als 16 Bit, PNG- und JPEG-Bilder als WebP (Aussehen praktisch gleich).
python3 klein.py <datei.glb …>"""
import io, json, struct, sys
import numpy as np
def klein(f):
    d = open(f, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); B = d[28 + n:]; A = j['accessors']; V = j['bufferViews']; roh = [B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']] for v in V]
    erw = set(j.get('extensionsUsed', []))
    for m in j.get('meshes', []):
        for p in m['primitives']:
            for k, q in p['attributes'].items():
                a = A[q]; v = a['bufferView']
                if k == 'NORMAL' and a['componentType'] in (5126, 5122) and not a.get('byteOffset') and sum(x.get('bufferView') == v for x in A) == 1:
                    ty = np.float32 if a['componentType'] == 5126 else np.int16; st = V[v].get('byteStride') or 3 * ty().itemsize; t = np.frombuffer(roh[v][:st * a['count'] // ty().itemsize * ty().itemsize], np.uint8); t = np.concatenate([t, np.zeros(st * a['count'] - len(t), np.uint8)]).reshape(a['count'], st)[:, :3 * ty().itemsize].copy().view(ty).reshape(-1, 3).astype(float)
                    t /= np.maximum(np.linalg.norm(t, axis=1, keepdims=True), 1e-9); o = np.zeros((len(t), 4), np.int8); o[:, :3] = np.round(t * 127); roh[v] = o.tobytes(); V[v]['byteStride'] = 4; a['componentType'] = 5120; a['normalized'] = True; a.pop('min', 0); a.pop('max', 0); erw.add('KHR_mesh_quantization'); continue
                if a['componentType'] != 5126 or V[v].get('byteStride') or a.get('byteOffset'): continue
                if k == 'WEIGHTS_0':
                    w = np.frombuffer(roh[v], np.float32).reshape(-1, 4); w = w / np.maximum(w.sum(1, keepdims=True), 1e-9); u = np.floor(w * 255); r = (255 - u.sum(1)).astype(int); o = np.argsort(-(w * 255 - u), 1); u += np.take_along_axis((np.arange(4)[None] < r[:, None]) * 1., np.argsort(o, 1), 1); roh[v] = u.astype(np.uint8).tobytes(); a['componentType'] = 5121; a['normalized'] = True; a.pop('min', 0); a.pop('max', 0)
                elif k.startswith('TEXCOORD'):
                    t = np.frombuffer(roh[v], np.float32)
                    if t.min() < 0 or t.max() > 1: continue
                    roh[v] = np.round(t * 65535).astype(np.uint16).tobytes(); a['componentType'] = 5123; a['normalized'] = True; a.pop('min', 0); a.pop('max', 0)
    dreh = {x['samplers'][c['sampler']]['output'] for x in j.get('animations', []) for c in x['channels'] if c['target']['path'] == 'rotation'}
    for q in dreh:   # Drehungen der Bewegungen: 16 Bit (Fehler unter 0,01 Grad)
        a = A[q]; v = a['bufferView']
        if a['componentType'] != 5126 or a['type'] != 'VEC4' or a.get('byteOffset') or V[v].get('byteStride') or sum(x.get('bufferView') == v for x in A) != 1: continue
        roh[v] = np.round(np.clip(np.frombuffer(roh[v][:a['count'] * 16], np.float32), -1, 1) * 32767).astype(np.int16).tobytes(); a['componentType'] = 5122; a['normalized'] = True; a.pop('min', 0); a.pop('max', 0)
    for i, b in enumerate(j.get('images', [])):
        if b.get('mimeType') not in ('image/png', 'image/jpeg'): continue
        from PIL import Image
        q = io.BytesIO(); Image.open(io.BytesIO(roh[b['bufferView']])).save(q, 'WEBP', quality=90 if b['mimeType'] == 'image/png' else 86, method=6)
        if len(q.getvalue()) > .85 * len(roh[b['bufferView']]): continue
        roh[b['bufferView']] = q.getvalue(); b['mimeType'] = 'image/webp'; erw.add('EXT_texture_webp')
        for t in j['textures']:
            if t.get('source') == i: del t['source']; t.setdefault('extensions', {})['EXT_texture_webp'] = {'source': i}
    if erw: j['extensionsUsed'] = sorted(erw)
    for e in erw: j.setdefault('extensionsRequired', []); e in j['extensionsRequired'] or j['extensionsRequired'].append(e)
    aus = b''
    for v, r in zip(V, roh): v['byteOffset'] = len(aus); v['byteLength'] = len(r); aus += r + b'\0' * (-len(r) % 4)
    j['buffers'][0]['byteLength'] = len(aus); s = json.dumps(j, separators=(',', ':')).encode(); s += b' ' * (-len(s) % 4)
    open(f, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(s) + len(aus)) + struct.pack('<II', len(s), 0x4E4F534A) + s + struct.pack('<II', len(aus), 0x004E4942) + aus)
if __name__ == '__main__': [klein(f) for f in sys.argv[1:]]
