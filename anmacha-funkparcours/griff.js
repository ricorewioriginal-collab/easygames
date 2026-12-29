/* Titanparcours – Greif-Hilfe für Touch und Handy-Pad: Dort drückt ein einziger Daumen Springen, Greifen und Ducken. Den Griff in der Luft zusätzlich
   auf den Punkt zu treffen, ist damit kaum zu schaffen – deshalb packt der Läufer von selbst zu, sobald etwas in Griffweite ist.
   Das gerade losgelassene Seil zählt kurz nicht, sonst hinge er sofort wieder daran. Die Physik (engine.js) bleibt unverändert.
   Aufruf je Läufer: const hilfe = griff(); sim.step(hilfe(sim, eingabe)) */
export function griff() {
  let last = -1, t = -9;
  return (s, inp) => {
    if (s.rope) { last = s.rope.i; t = s.t; return inp; }
    const r = s.reachable(); if (!r) return inp;
    if ((r === 'rope' || r === 'ring') && s.t - t < 1) { const p = s.nearRope(); if (p && p.i === last) return inp; }
    return Object.assign({}, inp, { g: s.prevGr ? 0 : 1 });
  };
}
