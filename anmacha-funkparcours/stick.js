/* Titanparcours – Touch-Steuerung: Analog-Stick links (waagerecht laufen, nach unten ziehen = ducken) und runde Aktionsknöpfe rechts.
   Wird im Spiel (Touch-Geräte) und auf dem Handy-Pad genutzt. Bits wie Tastatur: 1 links, 2 rechts, 4 Sprung, 8 Ducken, 16 Greifen. */
export const STICK_HTML = '<div class="stick" aria-label="Laufen: Stick nach links oder rechts ziehen, nach unten ducken"><i></i><b></b></div>';
export const JUMP_HTML = '<button class="act main" data-k="j" aria-label="Springen"><span class="ai">⤒</span><span>Springen</span></button>';
export const GRAB_HTML = '<button class="act grab" data-k="g" aria-label="Greifen"><span class="ai">✊</span><span>Greifen</span></button>';
export const DUCK_HTML = '<button class="act duck" data-k="d" aria-label="Ducken"><span class="ai">⤓</span><span>Ducken</span></button>';
const DEAD = 0.28, DOWN = 0.7;

// Stick: Finger irgendwo im Stick-Feld aufsetzen, der Knopf folgt bis zum Rand. onMask(bits) nur bei Änderung.
export function stick(el, onMask, onVec) {
  const knob = el.querySelector('b'); let id = null, cx = 0, cy = 0, R = 1, m = 0;
  const set = (dx, dy) => {
    const d = Math.hypot(dx, dy), k = d > R ? R / d : 1; dx *= k; dy *= k;
    knob.style.transform = `translate(${dx}px,${dy}px)`;
    if (onVec) onVec(dx / R, dy / R);
    const back = document.documentElement.classList.contains('fp-back'), v = back ? Math.max(-1, Math.min(1, (dx - dy) / R)) : dx / R, nm = (v < -DEAD ? 1 : v > DEAD ? 2 : 0) | (!back && dy / R > DOWN && dy > Math.abs(dx) ? 8 : 0); if (nm !== m) { m = nm; onMask(m); }   // von hinten: hoch/rechts = vorwärts, runter/links = zurück
  };
  const end = e => { if (e.pointerId !== id) return; id = null; el.classList.remove('on'); set(0, 0); };
  // frei = daneben aufgesetzt: Dort, wo der Daumen liegt, ist dann die Mitte
  const begin = (e, frei) => {
    e.preventDefault(); if (id != null) return; id = e.pointerId; try { el.setPointerCapture(id); } catch (x) {}
    const r = el.getBoundingClientRect(); cx = frei ? e.clientX : r.left + r.width / 2; cy = frei ? e.clientY : r.top + r.height / 2; R = r.width * 0.32; el.classList.add('on'); set(e.clientX - cx, e.clientY - cy);
  };
  el.addEventListener('pointerdown', e => begin(e));
  el.addEventListener('pointermove', e => { if (e.pointerId === id) set(e.clientX - cx, e.clientY - cy); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => el.addEventListener(ev, end));
  return { begin, reset() { id = null; el.classList.remove('on'); set(0, 0); } };
}

// Halte-Knopf (z. B. Springen): onDown/onUp beim Drücken und Loslassen.
export function hold(b, onDown, onUp) {
  let on = false; const up = () => { if (on) { on = false; b.classList.remove('on'); onUp(); } };
  b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} if (!on) { on = true; b.classList.add('on'); onDown(); } });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => b.addEventListener(ev, up));
  return up;
}
