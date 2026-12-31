'use strict';
/* Bunte Insel – Spielgefühl: Schritte je Untergrund, Landung mit Staub und Federn, Kamera-Zug bei Tempo, sanfter Anflug beim Start und Reisen,
   Ortsnamen beim Betreten, fliegende Sterne, Menütöne, Naturgeräusche. Ändert keine Regeln und keinen Spielstand – nur, wie sich alles anfühlt.
   ?feel=0 schaltet alles aus. */
BI.createFeel = function (G) {
  const K = { intro: 0, len: 1, up: 0 }, off = /[?&]feel=0/.test(location.search), { P, A, fx, cam, camera } = G, $ = id => document.getElementById(id);
  const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches;
  K.update = K.after = () => { }; K.fly = K.travel = () => { }; K.camMod = (d, p) => [d, p]; if (off) return K;
  /* ---------- Untergrund aus der Bodenkarte (Farbe) ---------- */
  const surf = (x, z, y) => {
    if (G.water(x, z)) return 'water'; if (y > .25) return 'wood';
    const c = BI.groundMap && BI.groundMap.get(x, z); if (c == null) return G.inside() ? 'wood' : 'grass';
    const r = c >> 16, g = c >> 8 & 255, b = c & 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (g > r * 1.12 && g > b * 1.12) return 'grass'; if (mx - mn < 26) return 'stone'; if (r > 185 && g > 150 && b < g) return 'sand'; if (r > b * 1.5) return 'wood'; return 'stone';
  };
  /* ---------- Figur: Schritte, Landung, Federn ---------- */
  let walk = 0, air = 0, vyMin = 0, sq = 1, sv = 0, kick = 0, foot = 0;
  function body(dt) {
    const onFoot = !P.veh && !G.busy(), up = P.y > .12 && Math.abs(P.vy) > .4;
    if (onFoot && up) { air += dt; vyMin = Math.min(vyMin, P.vy); }
    else if (air > 0) {
      if (onFoot && air > .16) { const f = Math.min(1, -vyMin / 12), s = surf(P.x, P.z, P.y); A.land && A.land(s, f); sv = -(1.6 + f * 3.4);
        for (let i = 0; i < 6 + f * 8; i++) { const a = i * 2.4; fx.burst(P.x + Math.cos(a) * .5, P.y + .12, P.z + Math.sin(a) * .5, 1, [s === 'water' ? BI.C.water : BI.C.dust], 1.6 + f * 2, .45, 26, 1); } }
      air = 0; vyMin = 0;
    }
    if (onFoot && !up && P.speed > .6) { walk += P.speed * dt; const st = P.running ? 1.75 : 1.15; if (walk > st) { walk %= st; foot ^= 1; const s = surf(P.x, P.z, P.y); A.footstep && A.footstep(s, P.running ? 1 : .6, foot); if (s === 'water') fx.burst(P.x, P.y + .15, P.z, 3, [BI.C.water], 1.8, .4, 20, 6); } } else walk = .6;
    sv += (1 - sq) * 260 * dt; sv *= Math.exp(-13 * dt); sq = BI.clamp(sq + sv * dt, .76, 1.16); if (dt > .06) { sq = 1; sv = 0; }
  }
  K.after = () => { const g = G.char().group, s = g.scale.x; g.scale.y = P.veh ? s : s * sq; }; /* nach allen anderen Größen-Änderungen */
  /* ---------- Kamera: Zug bei Tempo, Anflug ---------- */
  K.fly = (sec, up) => { if (calm) return; K.intro = K.len = sec; K.up = up; };
  K.travel = () => { wipe(); K.fly(1.3, 16); A.travel && A.travel(); };
  K.camMod = (dist, pitch) => { if (K.intro <= 0) return [dist, pitch]; const k = K.intro / K.len, e = k * k * (3 - 2 * k); return [dist + K.up * e, Math.min(1.25, pitch + .5 * e)]; };
  function speedCam(dt) {
    const v = P.veh, w = calm ? 0 : v ? BI.clamp((Math.abs(v.v || 0) - 8) / 18, 0, 1) : P.running && P.speed > 6 ? .35 : 0; kick = BI.damp(kick, w, 3.5, dt);
    const z = 1 - kick * .13; if (Math.abs(camera.zoom - z) > .002) { camera.zoom = z; camera.updateProjectionMatrix(); }
  }
  /* ---------- Blende (Kreis geht auf) ---------- */
  const wp = document.createElement('div'); wp.id = 'wipe'; document.body.appendChild(wp);
  function wipe() { if (calm) return; wp.classList.remove('open'); void wp.offsetWidth; wp.classList.add('open'); }
  K.wipe = wipe;
  /* ---------- Ortsname beim Betreten ---------- */
  const pc = document.createElement('div'); pc.id = 'placeCard'; pc.setAttribute('aria-hidden', 'true'); pc.innerHTML = '<b></b><small></small>'; document.body.appendChild(pc);
  const seen = {}; let placeT = 2.5, cur = null, near = null, stay = 0;
  K.title = (big, small) => { const br = /^(.*?)\s*\((.+)\)\s*$/.exec(big); if (br) { big = br[1]; small = small && small.length > 3 ? small : br[2]; } pc.firstChild.textContent = big; pc.lastChild.textContent = small || ''; pc.classList.remove('on'); void pc.offsetWidth; pc.classList.add('on'); };
  function places(dt, now) {
    if ((placeT -= dt) > 0) return; placeT = .5; let best = null, bd = 17;
    for (const d of G.dest()) { let q; try { q = d.at(); } catch (e) { continue; } if (!q || !Number.isFinite(q.x)) continue; const m = Math.hypot(q.x - P.x, q.z - P.z); if (m < bd) { bd = m; best = d; } }
    if (best !== near) { near = best; stay = 0; return; } if (!best) { cur = null; return; }
    if (best === cur || ++stay < 2 || G.quiet() || (P.veh && Math.abs(P.veh.v || 0) > 14)) return; cur = best; if (now < (seen[best.id] || 0)) return;
    const first = !(best.id in seen); seen[best.id] = now + 240; K.title(best.name, first && best.icon ? best.icon : ''); A.place2 && A.place2(first);
  }
  /* ---------- Sterne fliegen zur Anzeige ---------- */
  K.star = n => {
    if (calm || G.state() !== 'play' || !BI.icon || document.querySelectorAll('.starFly').length > 6) return; const to = $('stars').getBoundingClientRect(); if (!to.width) return;
    for (let i = 0; i < Math.min(5, n); i++) { const e = document.createElement('div'); e.className = 'starFly'; e.innerHTML = BI.icon('⭐'); document.body.appendChild(e);
      const x0 = innerWidth / 2 + (Math.random() - .5) * 130, y0 = innerHeight * .52 + (Math.random() - .5) * 90, x1 = to.left + 8, y1 = to.top + 6; if (!e.animate) { e.remove(); return; }
      const an = e.animate([{ transform: `translate(${x0}px,${y0}px) scale(.2)`, opacity: 0 }, { transform: `translate(${x0}px,${y0 - 50}px) scale(1.5)`, opacity: 1, offset: .25 }, { transform: `translate(${x1}px,${y1}px) scale(.8)`, opacity: 1 }], { duration: 780, delay: i * 70, easing: 'cubic-bezier(.5,0,.5,1)', fill: 'both' }); an.onfinish = an.oncancel = () => e.remove(); }
  };
  /* ---------- Menütöne ---------- */
  const UI = 'button,summary,.pill'; let lastF = null;
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest(UI); if (!b || b.closest('#hud .abtn,#musicPanel,#joy')) return; A.ui && A.ui(/zurück|fertig|✖|abbrechen/i.test(b.textContent) ? 'back' : b.matches('.big,.main,.tile,.kApp') ? 'ok' : 'tap'); }, true);
  const hov = e => { const b = e.target.closest && e.target.closest('.screen button'); if (!b || b === lastF) return; lastF = b; A.ui && A.ui('move'); };
  document.addEventListener('focusin', hov); document.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') hov(e); });
  /* ---------- Natur ---------- */
  let ambT = 0;
  function nature(dt) {
    if ((ambT -= dt) > 0) return; ambT = .4; const v = P.veh, sp = v ? Math.abs(v.v || 0) : P.speed || 0, ins = G.inside();
    A.ambience && A.ambience({ sea: ins ? 0 : BI.clamp(1 - G.coast(P.x, P.z) / 42, 0, 1), wind: ins ? 0 : BI.clamp(sp / 30 + Math.max(P.y, v && v.y || 0) / 45, 0, 1), birds: !ins && G.night() < .5 && !G.wet() ? 1 : 0, crickets: !ins && G.night() > .5 && !G.wet() ? 1 : 0 });
  }
  K.update = (dt, now) => { if (K.intro > 0) K.intro -= dt; body(dt); speedCam(dt); places(dt, now); nature(dt); };
  return K;
};
