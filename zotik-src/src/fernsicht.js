// Fernsicht am Handy: Kleinteile (Truhen, Laternen, Münzen, Zierrat), die in der Ferne nur noch wenige Bildpunkte groß wären, werden nicht gezeichnet.
// Läuft über die Ebenen (layers) der Netze, "visible" bleibt damit allein Sache der Spiellogik. Figuren, Instanzen, Himmel und Horizont bleiben immer an.
export function createFernsicht({ T, scene, camera }) {
  const AUS = 9, v = new T.Vector3(), ort = new T.Vector3(); let L = [], k = 0, alt = 0, n = 0, voll = 0;
  const klein = m => { if (!(m.isMesh || m.isSprite) || m.isSkinnedMesh || m.isInstancedMesh || !m.frustumCulled) return 0; const s = m.material; if (!s || s.fog === false && !m.isSprite || s.depthTest === false) return 0;
    if (m.isSprite) return .5; const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
    const a = g.attributes.position; if (a && a.normalized && g.boundingSphere.radius > 50) { const k = a.array instanceof Int16Array ? 32767 : a.array instanceof Uint16Array ? 65535 : a.array instanceof Int8Array ? 127 : 255; g.boundingSphere.radius /= k; g.boundingSphere.center.divideScalar(k); }   /* gepackte Punkte: three misst sie in Rohwerten, das Netz fiele nie aus dem Bild */
    return g.boundingSphere.radius; };
  function sammeln() { L = []; scene.traverse(m => { const r = klein(m); if (r > 0) L.push(m, r); }); k = 0; }
  /* je Bild nur ein Stück der Liste; ganze Runde in rund 12 Bildern. f: Sichtweite je Meter Radius */
  function tick(t, f) { if (t - alt > 3 || t < alt) { alt = t; sammeln(); } const c = camera.position, sprung = ort.distanceToSquared(c) > 36; ort.copy(c); if (sprung) { voll = 2; return; } const ganz = voll > 0; if (ganz) { voll--; k = 0; }   /* Ortswechsel: ein Bild warten, bis three die neuen Lagen kennt, dann alles auf einmal prüfen */
    const N = ganz ? L.length : Math.min(L.length, k + Math.ceil(L.length / 24) * 2);
    for (; k < N; k += 2) { const m = L[k], e = m.matrixWorld.elements, s = Math.sqrt(Math.max(e[0] * e[0] + e[1] * e[1] + e[2] * e[2], e[4] * e[4] + e[5] * e[5] + e[6] * e[6], e[8] * e[8] + e[9] * e[9] + e[10] * e[10])), r = L[k + 1] * s, weg = !(m.layers.mask & 1);
      if (m.isSprite) v.set(e[12], e[13], e[14]); else v.copy(m.geometry.boundingSphere.center).applyMatrix4(m.matrixWorld);
      const d = Math.max(m.isSprite ? 45 : 30, r * f) * (weg ? .94 : 1); if ((v.distanceToSquared(c) > d * d) !== weg) { m.layers.set(weg ? 0 : AUS); n += weg ? -1 : 1; } }
    if (k >= L.length) k = 0; }
  return { tick, get aus() { return n; } };
}

/* Modell aus vielen Einzelteilen (Häuser: bis 145 Netze) je Material zu einem Netz zusammenfassen; gepackte Werte werden ausgepackt, Lage der Teile eingerechnet */
export function zusammen(T, G) {
  G.updateMatrixWorld(true); const inv = new T.Matrix4().copy(G.matrixWorld).invert(), by = new Map(), mx = new T.Matrix4(), v = new T.Vector3(), nm = new T.Matrix3();
  G.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || Array.isArray(o.material) || o.geometry.morphAttributes.position || !o.geometry.index) return; const k = o.material.uuid + Object.keys(o.geometry.attributes).sort().join() + (o.geometry.attributes.color ? o.geometry.attributes.color.itemSize : ''); by.has(k) ? by.get(k).push(o) : by.set(k, [o]); });
  const teiler = a => !a.normalized ? 1 : { Int8Array: 127, Uint8Array: 255, Int16Array: 32767, Uint16Array: 65535 }[a.array.constructor.name] || 1, get = ['getX', 'getY', 'getZ', 'getW'];
  for (const L of by.values()) { if (L.length < 2) continue; let nv = 0, ni = 0; for (const o of L) { nv += o.geometry.attributes.position.count; ni += o.geometry.index.count; }
    const g = new T.BufferGeometry(), A0 = L[0].geometry.attributes, ix = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let b = 0, k = 0;
    for (const n in A0) g.setAttribute(n, new T.BufferAttribute(new Float32Array(nv * A0[n].itemSize), A0[n].itemSize));
    for (const o of L) { mx.multiplyMatrices(inv, o.matrixWorld); nm.getNormalMatrix(mx); const c = o.geometry.attributes.position.count, sp = mx.determinant() < 0, I = o.geometry.index;
      for (const n in A0) { const a = o.geometry.attributes[n], z = a.itemSize, t = teiler(a), out = g.attributes[n].array;
        for (let i = 0; i < c; i++) { const q = (b + i) * z; if (n === 'position' || n === 'normal' || n === 'tangent') { v.set(a.getX(i) / t, a.getY(i) / t, a.getZ(i) / t); if (n === 'position') v.applyMatrix4(mx); else if (n === 'normal') v.applyMatrix3(nm).normalize(); else v.transformDirection(mx); out[q] = v.x; out[q + 1] = v.y; out[q + 2] = v.z; if (z > 3) out[q + 3] = a.getW(i) / t; }
          else for (let j = 0; j < z; j++) out[q + j] = a[get[j]](i) / t; } }
      for (let i = 0; i < I.count; i += 3) { ix[k++] = b + I.getX(i); ix[k++] = b + I.getX(i + (sp ? 2 : 1)); ix[k++] = b + I.getX(i + (sp ? 1 : 2)); } b += c; }
    g.setIndex(new T.BufferAttribute(ix, 1)); g.computeBoundingSphere(); const m = new T.Mesh(g, L[0].material); m.name = L[0].name; m.castShadow = L.some(o => o.castShadow); m.receiveShadow = L.some(o => o.receiveShadow); for (const o of L) o.parent.remove(o); G.add(m); }
  return G;
}
