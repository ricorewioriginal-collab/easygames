'use strict';
/* Bunte Insel – Autoradio 📻 wie in großen Open-World-Spielen: in jedem Fahrzeug laufen die 13 echten Sender der Funkwelle (BI.RADIO, live von laut.fm).
   Senderrad: Knopf „📻 Radio“ (nur im Fahrzeug), Taste T oder Controller ◀/▶ (wechselt direkt den Sender). Im Rad: antippen/anklicken,
   ←/→ (A/D) wählen, Enter/E/Leertaste nehmen, T/Esc schließen. Beim Senderwechsel oben „Jetzt läuft“ mit Logo, Sender und Titel (api.laut.fm).
   Der zuletzt gewählte Sender läuft beim nächsten Einsteigen wieder an (save.carRadio, −1 = aus); beim Aussteigen geht das Radio aus.
   Dazu: Fahrzeugname beim Einsteigen und das große „Auftrag geschafft!“-Banner (K.banner). */
BI.createAutoRadio = function (G) {
  const { P, A, say, save, persist } = G, ST = BI.RADIO.stations, N = ST.length, K = { open: false, cur: -1, sel: 0 }, $ = id => document.getElementById(id);
  const st = document.createElement('style');
  st.textContent = '#bRadio{position:fixed;right:14px;top:calc(env(safe-area-inset-top) + 196px);z-index:30;width:58px;height:58px;border-radius:50%;border:3px solid #fff;background:linear-gradient(160deg,#ff5ab4,#7a4ad8);color:#fff;font:700 11px Fredoka,system-ui,sans-serif;box-shadow:0 4px 14px #0005;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;cursor:pointer;padding:0}'
    + '#bRadio b{font-size:24px;line-height:1.05}#bRadio.on{background:linear-gradient(160deg,#ffd23f,#ff7a1a)}'
    + '#arWheel{position:fixed;inset:0;z-index:96;background:radial-gradient(circle,#0b1030cc 0,#0b1030ee 70%);display:flex;align-items:center;justify-content:center;font-family:Fredoka,system-ui,sans-serif;color:#fff}'
    + '#arWheel[hidden],#arNow[hidden],#arBan[hidden],#arVeh[hidden]{display:none}#arRing{position:relative;width:min(92vw,92vh,560px);aspect-ratio:1}'
    + '#arRing button{position:absolute;width:19%;aspect-ratio:1;margin:-9.5% 0 0 -9.5%;border-radius:50%;border:3px solid #ffffff55;background:#141a4a;padding:2.5%;overflow:hidden;cursor:pointer;transition:transform .12s,border-color .12s;display:flex;align-items:center;justify-content:center;color:#fff;font:700 26px Fredoka,system-ui,sans-serif}'
    + '#arRing button img{width:100%;height:100%;object-fit:cover;border-radius:50%;pointer-events:none}#arRing button.sel,#arRing button:hover,#arRing button.gp-focus{transform:scale(1.22);border-color:#ffd23f;box-shadow:0 0 22px #ffd23f99}#arRing button.cur{border-color:#6ad0ff}'
    + '#arMid{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:46%;text-align:center;pointer-events:none}#arMid b{display:block;font-size:clamp(18px,4.4vmin,28px)}#arMid span{display:block;font-size:clamp(12px,2.8vmin,16px);opacity:.85;margin-top:6px}'
    + '#arNow{position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 64px);transform:translateX(-50%);z-index:40;display:flex;align-items:center;gap:10px;padding:8px 16px 8px 8px;border-radius:16px;background:#0b1030dd;color:#fff;font:600 15px Fredoka,system-ui,sans-serif;max-width:88vw;box-shadow:0 6px 20px #0006;pointer-events:none;animation:arIn .35s}'
    + '#arNow img{width:44px;height:44px;border-radius:10px;object-fit:contain;background:#fff}#arNow b{display:block;font-size:17px}#arNow span{display:block;opacity:.85;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:60vw}'
    + '#arBan{position:fixed;left:0;right:0;top:32%;z-index:45;text-align:center;pointer-events:none;font-family:Fredoka,system-ui,sans-serif;animation:arBan 3.2s forwards}#arBan b{display:block;font-size:clamp(30px,9vw,64px);color:#ffd23f;text-shadow:-2px -2px 0 #7a3a00,2px -2px 0 #7a3a00,-2px 2px 0 #7a3a00,2px 2px 0 #7a3a00,0 5px 0 #7a3a00,0 8px 20px #0009;letter-spacing:1px}#arBan span{display:inline-block;margin-top:6px;padding:4px 16px;border-radius:999px;background:#0b1030cc;color:#fff;font-size:clamp(16px,4vw,24px)}'
    + '#arVeh{position:fixed;right:16px;bottom:calc(env(safe-area-inset-bottom) + 150px);z-index:40;pointer-events:none;font:700 clamp(18px,4vw,26px) Fredoka,system-ui,sans-serif;color:#fff;-webkit-text-stroke:1px #0b1030;text-shadow:0 3px 0 #0b1030,0 6px 16px #0008;animation:arVeh 2.6s forwards}'
    + '@media (max-width:600px){#arNow{top:auto;bottom:calc(env(safe-area-inset-bottom) + 236px);max-width:92vw;animation:none}}'
    + '@keyframes arIn{from{opacity:0;transform:translate(-50%,-14px)}}@keyframes arBan{0%{opacity:0;transform:scale(1.6)}12%{opacity:1;transform:scale(1)}80%{opacity:1}100%{opacity:0}}@keyframes arVeh{0%{opacity:0;transform:translateX(30px)}15%,75%{opacity:1;transform:none}100%{opacity:0}}';
  document.head.appendChild(st);
  const btn = document.createElement('button'); btn.id = 'bRadio'; btn.hidden = true; btn.setAttribute('aria-label', 'Autoradio: Sender wählen'); btn.innerHTML = '<b>📻</b>Radio'; document.body.appendChild(btn);
  const wh = document.createElement('div'); wh.id = 'arWheel'; wh.hidden = true; wh.innerHTML = '<div id="arRing"><div id="arMid"><b></b><span></span></div></div>'; document.body.appendChild(wh);
  const now = document.createElement('div'); now.id = 'arNow'; now.hidden = true; document.body.appendChild(now);
  const ring = wh.firstElementChild, mid = $('arMid');
  /* Platz 0 = Radio aus, dann die 13 Sender im Kreis (oben beginnend, im Uhrzeigersinn) */
  const slots = [{ n: 'Radio aus', i: -1 }].concat(ST.map(s => ({ n: s.n, i: s.i, logo: s.logo })));
  const items = slots.map((s, k) => {
    const b = document.createElement('button'), a = k / slots.length * Math.PI * 2; b.style.left = (50 + Math.sin(a) * 40) + '%'; b.style.top = (50 - Math.cos(a) * 40) + '%';
    b.setAttribute('aria-label', s.n); b.innerHTML = s.logo ? '<img alt="" src="' + s.logo + '">' : '🔇';
    if (s.logo) b.firstChild.onerror = () => { b.textContent = '📻'; };
    b.onpointerenter = () => mark(k); b.onfocus = () => mark(k); b.onclick = e => { e.stopPropagation(); choose(k); }; ring.appendChild(b); return b;
  });
  wh.onclick = () => close();
  function mark(k) { K.sel = (k + slots.length) % slots.length; items.forEach((b, j) => b.classList.toggle('sel', j === K.sel)); const s = slots[K.sel]; mid.firstChild.textContent = s.n; mid.lastChild.textContent = s.i < 0 ? 'Stille im Auto' : s.i === K.cur ? (K.song || '▶ läuft gerade') : 'Antippen zum Hören'; }
  /* ---------- Wiedergabe ---------- */
  let el = null, songT = 0, nowT = 0;
  function stop() { if (el) { try { el.pause(); el.removeAttribute('src'); el.load(); } catch (e) { } } if (K.cur >= 0) try { A.duck && A.duck(1); } catch (e) { } K.cur = -1; K.song = ''; btn.classList.remove('on'); }
  function play(i) {
    stop(); if (i < 0) return; try { G.radio && G.radio.stop(); } catch (e) { } /* die Funkwelle-Radios auf der Insel verstummen, damit nur ein Stream läuft */
    if (!el) { el = new Audio(); el.preload = 'none'; el.onerror = () => { if (K.cur >= 0) { say('📻 ' + ST[K.cur].n + ': gerade nicht erreichbar', 2600); stop(); } }; }
    K.cur = i; K.song = ''; songT = 0; el.src = ST[i].url; el.volume = .8; const pr = el.play(); if (pr && pr.catch) pr.catch(() => { if (K.cur === i) { say('📻 Tippe nochmal auf Radio, dann geht es los', 2400); stop(); } });
    try { A.duck && A.duck(.12); } catch (e) { } btn.classList.add('on'); showNow(); fetchSong();
  }
  function fetchSong() {
    const i = K.cur; if (i < 0) return; songT = performance.now();
    fetch('https://api.laut.fm/station/' + encodeURIComponent(ST[i].slug) + '/current_song', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => {
      if (!j || K.cur !== i) return; const s = ((j.artist && j.artist.name) ? j.artist.name + ' – ' : '') + (j.title || ''); if (s && s !== K.song) { K.song = s; showNow(); }
    }).catch(() => { });
  }
  function showNow() { const s = ST[K.cur]; if (!s) return; now.innerHTML = '<img alt="" src="' + s.logo + '"><div><b>📻 ' + s.n + '</b><span>' + (K.song ? '🎵 ' + K.song.replace(/[<>&]/g, '') : 'laut.fm · live') + '</span></div>'; now.hidden = false; now.style.animation = 'none'; void now.offsetWidth; now.style.animation = ''; nowT = 5; }
  function choose(k) { const s = slots[(k + slots.length) % slots.length]; save.carRadio = s.i; persist && persist(); if (s.i < 0) { stop(); now.hidden = true; say('🔇 Radio aus', 1400); } else if (s.i !== K.cur) play(s.i); close(); }
  K.step = d => { const k = slots.findIndex(s => s.i === K.cur); choose((k < 0 ? 0 : k) + d); };
  function openW() { if (!P.veh || K.open) return; K.open = true; wh.hidden = false; G.setStick && G.setStick(0, 0); items.forEach((b, j) => b.classList.toggle('cur', slots[j].i === K.cur)); mark(Math.max(0, slots.findIndex(s => s.i === K.cur))); }
  function close() { if (!K.open) return; K.open = false; wh.hidden = true; }
  K.openWheel = openW; K.close = close; K.stop = () => { stop(); now.hidden = true; };
  btn.onclick = e => { e.stopPropagation(); K.open ? close() : openW(); };
  addEventListener('keydown', e => {
    if (K.open) {
      const c = e.code; if (/^(ArrowLeft|KeyA|ArrowUp|KeyW)$/.test(c)) mark(K.sel - 1); else if (/^(ArrowRight|KeyD|ArrowDown|KeyS)$/.test(c)) mark(K.sel + 1);
      else if (/^(Enter|KeyE|Space|NumpadEnter)$/.test(c)) choose(K.sel); else if (/^(Escape|KeyT|Backspace)$/.test(c)) close(); else return;
      e.preventDefault(); e.stopImmediatePropagation(); return;
    }
    if (e.code === 'KeyT' && P.veh && !e.repeat) { e.preventDefault(); openW(); }
  }, true);
  /* ---------- Banner ---------- */
  K.banner = function (title, sub) { const o = $('arBan'); if (o) o.remove(); const b = document.createElement('div'); b.id = 'arBan'; b.innerHTML = '<b></b>' + (sub ? '<span></span>' : ''); b.firstChild.textContent = title; if (sub) b.lastChild.textContent = sub; document.body.appendChild(b); setTimeout(() => b.remove(), 3300); };
  function vehName(v) { const o = $('arVeh'); if (o) o.remove(); const d = document.createElement('div'); d.id = 'arVeh'; d.textContent = (v.spec.icon || '') + ' ' + (BI.t ? BI.t(v.spec.name) : v.spec.name); document.body.appendChild(d); setTimeout(() => d.remove(), 2700); }
  /* ---------- je Bild: Einsteigen/Aussteigen erkennen ---------- */
  let last = null;
  K.update = function (dt) {
    const v = P.veh, inCar = !!(v && !(v.spec && v.spec.remote) && G.playing());
    if (v !== last) { const was = last; last = v; if (v && !(v.spec && v.spec.remote)) { vehName(v); if (save.carRadio >= 0 && save.carRadio < N && K.cur !== save.carRadio) play(save.carRadio); } else if (was) { close(); stop(); now.hidden = true; } }
    btn.hidden = !inCar; if (!inCar && K.open) close();
    if (K.cur >= 0 && performance.now() - songT > 25000) fetchSong();
    if (nowT > 0) { nowT -= dt; if (nowT <= 0) now.hidden = true; }
  };
  return K;
};
