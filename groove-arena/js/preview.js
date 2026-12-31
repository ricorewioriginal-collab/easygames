/* Groove Arena – Vorschau in der Songauswahl: kurze Hörprobe und dazu tanzt die Figur auf dem Cover die Moves zum Song.
 * Kein Extra-Video: Das Bild kommt live von der 3D-Bühne (view.js) und wird je Bild auf das Cover kopiert.
 * Ton: eigene Songs ab dem Refrain, bekannte Songs mit der 30-Sekunden-Hörprobe von Apple iTunes; der Takt wird aus der Hörprobe gelesen.
 * create({ C, V, M, TR, danceId, resolve, demo, onStop, toast }) → { toggle(cell, song), stop(), pose(t), draw(), on } */
(function () {
  'use strict';
  const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=', LEN = 30;
  function create(o) {
    const { C, V, M, TR } = o; let P = null, el = null;
    // Refrain von Anfang an: so sind sofort die typischen Moves zu sehen
    const chorus = (s, id, bpm, beat0) => C.choreograph({ id, dur: 60, bpm, beat0: beat0 - 480 / bpm, style: s.style || 'pop', sections: [{ type: 'chorus', t0: 0, t1: 999 }], mode: 'song', dance: o.danceId(s) });
    const ui = (p, cls) => { p.cell.classList.remove('pvLoad', 'pvOn'); if (cls) p.cell.classList.add(cls); const b = p.cell.querySelector('.pvB'); if (b) b.textContent = cls ? '■' : '▶︎'; };
    function stop() { const p = P; if (!p) return; P = null; clearTimeout(p.end); if (p.track) p.track.destroy(); if (el) { el.onplaying = el.onended = el.onerror = null; el.pause(); } ui(p, ''); p.cv.remove(); o.onStop(); }
    async function start(cell, s) {
      stop(); const p = P = { cell, s, t0: performance.now(), time: null, ch: null, cv: document.createElement('canvas') }, live = () => P === p;
      p.cv.width = p.cv.height = 360; p.cv.className = 'pvC'; cell.querySelector('.pvL').prepend(p.cv); ui(p, 'pvLoad'); const demo = o.demo(s); V.setCrew([demo.who], s.style || 'pop', demo.world); V.snap();
      const begin = () => { if (!live()) return; ui(p, 'pvOn'); clearTimeout(p.end); p.end = setTimeout(() => { if (live()) stop(); }, LEN * 1000); };
      if (s.kit) { const from = (s.hook || s.sections[2]).t0; p.ch = C.choreograph({ id: 'own:' + s.id, dur: s.dur, bpm: s.exact || s.bpm, beat0: s.beat0, style: s.style, sections: s.sections, mode: 'song', dance: s.dance || '' }); p.from = from;
        let once = false; p.track = TR.player(s, (ev, pl) => { if (!live()) return; if (ev === 'ready' && !once) { once = true; pl.vol(70); pl.seek(from); pl.play(); p.time = () => pl.time(); begin(); } if (ev === 'error') { o.toast('📶 Der Song konnte nicht geladen werden.'); stop(); } }); return; }
      p.ch = chorus(s, o.key(s), 118, 0); if (!el) { el = new Audio(); el.preload = 'auto'; } el.onplaying = el.onended = el.onerror = null; el.volume = .7;
      if (!s.preview) { el.src = SILENT; const r = el.play(); if (r) r.catch(() => { }); }   // im Tastendruck freigeben, die Hörprobe kommt erst nach der Suche (iPhone)
      let url = s.preview || ''; if (!url) try { url = await o.resolve(s); } catch (e) { } if (!live()) return;
      if (!url) { o.toast('🔇 Zu diesem Song gibt es gerade keine Hörprobe, der Tanz läuft ohne Ton.'); return begin(); }
      const mute = () => { if (!live() || p.quiet) return; p.quiet = true; p.time = null; o.toast('🔇 Die Hörprobe konnte nicht abgespielt werden, der Tanz läuft ohne Ton.'); begin(); };
      el.onplaying = () => { if (live()) { p.time = () => el.currentTime; begin(); } }; el.onended = () => { if (live()) stop(); }; el.onerror = mute; el.src = url; const r = el.play(); if (r) r.catch(e => { if (e.name !== 'AbortError') mute(); });
      const tm = await M.tempoOf(url); if (live() && tm && !p.quiet) p.ch = chorus(s, o.key(s), tm.bpm, tm.beat0);
    }
    return { start, stop, toggle(cell, s) { if (P && P.cell === cell) stop(); else start(cell, s); }, get on() { return !!P; }, get cell() { return P && P.cell; }, get state() { return P; },
      pose() { const t = P.time ? P.time() : P.from !== undefined ? P.from : (performance.now() - P.t0) / 1000, bt = (t - P.ch.beat0) / P.ch.spb; V.beat(((bt % 1) + 1) % 1); return C.at(P.ch, t).pose; },
      // mittleres Quadrat der Bühne auf das Cover (gleich nach dem Zeichnen, solange das Bild noch da ist)
      draw() { const src = document.getElementById('cv2') || document.getElementById('cv'), w = src.width, h = src.height, a = Math.min(w, h); if (!a) return; P.cv.getContext('2d').drawImage(src, (w - a) / 2, (h - a) / 2, a, a, 0, 0, 360, 360); } };
  }
  window.GAPreview = { create };
})();
