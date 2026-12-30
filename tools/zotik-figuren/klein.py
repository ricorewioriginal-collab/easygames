"""GLB verkleinern: Gewichte als 8 Bit, Texturkoordinaten als 16 Bit (Grundumfang von glTF 2.0, ohne Erweiterung, Aussehen gleich).
python3 klein.py <datei.glb …>"""
import json, struct, sys
import numpy as np
def klein(f):
    d = open(f, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; j = json.loads(d[20:20 + n]); B = d[28 + n:]; A = j['accessors']; V = j['bufferViews']; roh = [B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']] for v in V]
    for m in j['meshes']:
        for p in m['primitives']:
            for k, q in p['attributes'].items():
                a = A[q]; v = a['bufferView']
                if a['componentType'] != 5126 or V[v].get('byteStride') or a.get('byteOffset'): continue
                if k == 'WEIGHTS_0':
                    w = np.frombuffer(roh[v], np.float32).reshape(-1, 4); w = w / np.maximum(w.sum(1, keepdims=True), 1e-9); u = np.floor(w * 255); r = (255 - u.sum(1)).astype(int); o = np.argsort(-(w * 255 - u), 1); u += np.take_along_axis((np.arange(4)[None] < r[:, None]) * 1., np.argsort(o, 1), 1); roh[v] = u.astype(np.uint8).tobytes(); a['componentType'] = 5121; a['normalized'] = True; a.pop('min', 0); a.pop('max', 0)
                elif k.startswith('TEXCOORD'):
                    t = np.frombuffer(roh[v], np.float32)
                    if t.min() < 0 or t.max() > 1: continue
                    roh[v] = np.round(t * 65535).astype(np.uint16).tobytes(); a['componentType'] = 5123; a['normalized'] = True; a.pop('min', 0); a.pop('max', 0)
    aus = b''
    for v, r in zip(V, roh): v['byteOffset'] = len(aus); v['byteLength'] = len(r); aus += r + b'\0' * (-len(r) % 4)
    j['buffers'][0]['byteLength'] = len(aus); s = json.dumps(j, separators=(',', ':')).encode(); s += b' ' * (-len(s) % 4)
    open(f, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(s) + len(aus)) + struct.pack('<II', len(s), 0x4E4F534A) + s + struct.pack('<II', len(aus), 0x004E4942) + aus)
if __name__ == '__main__': [klein(f) for f in sys.argv[1:]]
