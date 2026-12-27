/* RicoReWi World – Ruhe im Szenenbaum. Die offene Stadt hat rund 30.000 Objekte, davon bewegen sich in einem Bild nur ein paar Hundert.
 *  three.js r128 rechnet trotzdem jede Position in jedem Bild neu (über ein Drittel der Rechenzeit). Hier wird nur gerechnet, was sich
 *  geändert hat: Unsichtbares wird übersprungen, ruhende Zweige werden nur jedes 6. Bild geprüft. Sichtbarwerden und neue Kinder wecken den
 *  Zweig sofort, damit nie etwas an der falschen Stelle aufblitzt. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {}, T = root.THREE, P = T.Object3D.prototype, basis = P.updateMatrixWorld, rechne = P.updateMatrix, haut = T.SkinnedMesh.prototype.updateMatrixWorld; let bild = 0, nr = 0;
  const gleich = (o, c) => { const p = o.position, q = o.quaternion, s = o.scale; return c[0] === p.x && c[1] === p.y && c[2] === p.z && c[3] === q._x && c[4] === q._y && c[5] === q._z && c[6] === q._w && c[7] === s.x && c[8] === s.y && c[9] === s.z; };
  const wecken = o => { for (; o; o = o.parent) o._ruh = 0; };
  Object.defineProperty(P, 'visible', { configurable: true, enumerable: true, get() { return this._sicht && !this._fern && !this._leer; }, set(v) { v = !!v; if (v && this._sicht === false) { this._alt = true; wecken(this); } this._sicht = v; } });
  const add = P.add; P.add = function () { const r = add.apply(this, arguments); wecken(this); for (let q = this; q; q = q.parent) if (q._leer) q._leer = false; for (let i = 0; i < arguments.length; i++) if (arguments[i] && arguments[i].isObject3D) arguments[i]._alt = true; return r; };
  // Von außen neu berechnet (z. B. kurz in eine andere Haltung gebracht): beim nächsten Bild auf jeden Fall nachziehen
  P.updateMatrix = function () { const v = this.matrixWorldNeedsUpdate; rechne.call(this); if (this._neu) return; const c = this._war; if (c && gleich(this, c)) { this.matrixWorldNeedsUpdate = v; return; } this._neu = true; if (this._ruh > 0) wecken(this); };
  /** @returns true, wenn sich in diesem Zweig etwas bewegt hat */
  function geh(o, neu) {
    if (!o._sicht || o._fern) { if (neu) o._alt = true; return false; }
    if (o._alt || o._neu) { neu = true; o._alt = o._neu = false; }
    const K = o.children, n = K.length;
    if (!neu && o._ruh > 90 && (bild + o._nr) % 6) return false;
    const u = o.updateMatrixWorld; if (u !== basis && u !== haut) { o.updateMatrixWorld(neu); return true; }
    let w = neu;
    if (o.matrixAutoUpdate) {
      const p = o.position, q = o.quaternion, s = o.scale, c = o._war; if (!c) { o._war = [p.x, p.y, p.z, q._x, q._y, q._z, q._w, s.x, s.y, s.z]; o._nr = nr++; o._ruh = 0; rechne.call(o); w = true; } else if (!gleich(o, c)) { c[0] = p.x; c[1] = p.y; c[2] = p.z; c[3] = q._x; c[4] = q._y; c[5] = q._z; c[6] = q._w; c[7] = s.x; c[8] = s.y; c[9] = s.z; rechne.call(o); w = true; } else if (neu) rechne.call(o);
    } else if (o._nr === undefined) { o._nr = nr++; o._ruh = 0; w = true; }
    if (o.matrixWorldNeedsUpdate) { w = true; o.matrixWorldNeedsUpdate = false; }
    if (w) { if (o.parent === null) o.matrixWorld.copy(o.matrix); else o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); if (u === haut) { if (o.bindMode === 'attached') o.bindMatrixInverse.copy(o.matrixWorld).invert(); else o.bindMatrixInverse.copy(o.bindMatrix).invert(); } }
    let r = w; for (let i = 0; i < n; i++) if (geh(K[i], w)) r = true;
    o._ruh = r ? 0 : o._ruh + 1; return r;
  }
  /** Ferne Figuren ganz aus dem Bild nehmen, ohne das normale „visible“ anderer Teile anzutasten */
  function fern(o, v) { if (!!o._fern === v) return; o._fern = v; if (!v) { o._alt = true; wecken(o); } }
  /** Knochen ohne angehängte Teile braucht nur die Bewegung, nicht der Zeichner: rund 80 Besuche je Figur weniger. Anhängen hebt das auf. */
  function knochen(o) { let leer = !(o.isMesh || o.isSprite || o.isLight || o.isLine || o.isPoints); for (const k of o.children) if (!knochen(k)) leer = false; if (o.isBone) o._leer = leer; return leer; }
  RW.Ruhe = { fern, knochen, an(scene) { scene.autoUpdate = false; }, tick(scene) { bild++; geh(scene, false); } };
})(typeof window !== 'undefined' ? window : globalThis);
