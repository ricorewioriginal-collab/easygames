/* Pestwacht · Figuren für Kämpfe, Siechenhaus und Weltkarte: ordnet jedem Aussehen eine Körperdatei zu, lädt sie bei Bedarf und zeichnet Mengen.
 * Maßstab dieser Ansichten: 1 Einheit ≈ 1,8 m. */
(function (root) {
  'use strict';
  const PW = root.PW = root.PW || {}, F = PW.Fig = { M: 0.56 }; let T;
  const L = F.LOOKS = {}, l = (k, f, o) => { L[k] = Object.assign({ f, s: 1 }, o); };
  l('buergerA', 'mann', { zivil: 1 }); l('buergerB', 'frau', { zivil: 1 }); l('buergerC', 'alter', { zivil: 1 }); l('arbeiter', 'mann', { zivil: 1 }); l('krank', 'krank', { zivil: 1 }); l('heiler', 'heilerin', { zivil: 1 });
  l('gaenger', 'fahler', { geh: 'schleppen', tint: '#a8bcbc' }); l('aschling', 'fahler', { geh: 'schleppen', tint: '#c8b0a8' }); l('raeuber', 'raeuber'); l('fremd', 'raeuber'); l('nebelwirker', 'wendel', { a: 'zauber', tint: '#9ab8b8' }); l('schleicher', 'jaeger', { tint: '#8aa0a0' });
  const TR = { spear: ['wache', 'stoss'], bow: ['schuetze', 'schuss'], rider: ['wache', 'stoss'], medic: ['heilerin', 'pflegen'], hunter: ['jaeger', 'hieb'], ram: ['mann', 'haemmern'] }; Object.keys(TR).forEach(k => { l('u_' + k, TR[k][0], { a: TR[k][1] }); l('x_' + k, TR[k][0], { a: TR[k][1], tint: '#e8907c' }); });
  const WAFFE = { hildrun: 'zauber', mira: 'schuss', kasimir: 'zauber', ottokar: 'stoss', lene: 'zauber', sera: 'schuss', elke: 'zauber', falk: 'schuss', wilma: 'zauber', nele: 'schuss', anselm: 'zauber' };
  F.held = id => { const k = 'h_' + id; if (!L[k]) l(k, id, { a: WAFFE[id] || 'hieb' }); return L[k]; };
  F.look = k => F.looks[k] || L[k] || (/^h_/.test(k) ? F.held(k.slice(2)) : L.buergerA); F.looks = {};
  F.waffe = id => WAFFE[id] || 'hieb';
  const CLIPS = ['steh', 'wacht', 'gehen', 'gehenW', 'laufenW', 'hieb', 'stoss', 'schuss', 'zauber', 'pflegen', 'haemmern', 'schleppen', 'fallen', 'liegen'];
  const clip = (o, c) => c === 'idle' ? (o.zivil ? 'steh' : 'wacht') : c === 'walk' ? o.geh || (o.zivil ? 'gehen' : 'gehenW') : c === 'run' ? 'laufenW' : c === 'hit' ? o.a || 'hieb' : c === 'cast' ? (o.zivil ? 'pflegen' : o.a === 'schuss' || o.a === 'pflegen' ? o.a : 'zauber') : c === 'work' ? 'haemmern' : c === 'die' ? 'fallen' : c;
  F.vorab = looks => looks.forEach(k => PW.Stoff.vorlage(url(F.look(k).f)).catch(() => {}));
  const url = f => (PW.Stadt.o && PW.Stadt.o.base || '') + 'figuren/' + f + '.glb'; F.url = url;
  /* Menge gleicher Figuren in einer Ansicht; Phase in Umläufen (Gehen) oder 0…1 (einmalige Bewegung) */
  F.crowd = function (parent, mat, max, shadow) {
    T = root.THREE; const G = new Map();
    return {
      add(look, c, phase, m4) {
        const o = F.look(look); let s = G.get(o.f); if (s === undefined) { G.set(o.f, null); PW.Stadt.St().schar(url(o.f), parent, max, { ohneSchatten: !shadow }).then(q => { q.flush(); G.set(o.f, q); }, () => {}); return; } if (!s) return;
        const k = clip(o, c); s.putM(m4, k, phase * s.dauer(k), o.tint, F.M);
      },
      end() { G.forEach(s => s && s.flush()); }, clear() { G.forEach(s => s && s.weg()); G.clear(); }
    };
  };
  // Fertige Bildnisse (tools/bilder.cjs)
  const BILD = { fremd: 'raeuber', gaenger: 'fahler', aschling: 'fahler' };
  F.bild = function (look, gross) { if (!look) return ''; const f = BILD[look] || (L[look] || /^h_/.test(look) || F.looks[look] ? F.look(look).f : look); return (PW.Stadt.o && PW.Stadt.o.base || '') + 'bilder/' + f + (gross ? '-g' : '') + '.webp'; };
})(typeof window !== 'undefined' ? window : globalThis);
