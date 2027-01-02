'use strict';
/* Casino – große Einblendungen: Feature-Hinweise, Big Win mit Hochzählen, Risiko-Leiter (Rot/Schwarz). */
(function (G) {
  const C = G.CasinoCore, S = G.CasinoSymbols, L = G.CasinoLogic, T = G.CasinoTables;
  const { el, fmt, wallet, sound, wait } = C;
  const open = new Set();
  const mk = (cls, theme) => { const o = el('div', 'ovl ' + cls); if (theme) { o.style.setProperty('--a', theme.a); o.style.setProperty('--b', theme.b); } document.body.appendChild(o); return o; };

  // ---------- Effekte: Münzregen, Funken, Lichtblitz (ein Canvas je Einblendung, endet mit ihr) ----------
  const RM = G.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let coinImg = null;
  function coinSprite() {
    if (coinImg) return coinImg;
    const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d');
    let gr = g.createRadialGradient(36, 32, 4, 48, 48, 48); gr.addColorStop(0, '#fff6c8'); gr.addColorStop(.35, '#ffd24a'); gr.addColorStop(.8, '#c07a06'); gr.addColorStop(1, '#6a3a00');
    g.fillStyle = gr; g.beginPath(); g.arc(48, 48, 46, 0, 7); g.fill();
    g.lineWidth = 5; g.strokeStyle = '#8a5200'; g.beginPath(); g.arc(48, 48, 35, 0, 7); g.stroke();
    g.lineWidth = 2; g.strokeStyle = '#fff3b0'; g.beginPath(); g.arc(48, 48, 39, 0, 7); g.stroke();
    g.font = 'italic 900 40px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#7a4500'; g.fillText('A', 49, 52); g.fillStyle = '#ffe9a0'; g.fillText('A', 47, 50);
    return (coinImg = c);
  }
  function fx(o, level) {
    const cv = el('canvas', 'fxc'); o.insertBefore(cv, o.querySelector('.sbox'));
    const g = cv.getContext('2d'), P = [], coin = coinSprite(), dpr = Math.min(2, G.devicePixelRatio || 1);
    let W = 0, H = 0, rate = RM ? 0 : level, raf = 0, last = performance.now(), acc = 0;
    const size = () => { W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; }; size();
    const coinP = (x, y, vx, vy) => P.push({ k: 0, x, y, vx, vy, r: (10 + Math.random() * 12) * dpr, a: Math.random() * 6, va: 4 + Math.random() * 8, life: 4 });
    const spark = (x, y, v) => { const a = Math.random() * 6.3, sp = (v || 1) * (60 + Math.random() * 380) * dpr; P.push({ k: 1, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: (2 + Math.random() * 3) * dpr, life: .6 + Math.random() * .7 }); };
    const api = {
      rate(v) { rate = RM ? 0 : v; },
      burst(x, y, n, v) { if (RM) return; x = (x == null ? innerWidth / 2 : x) * dpr; y = (y == null ? innerHeight / 2 : y) * dpr; for (let i = 0; i < (n || 40); i++) spark(x, y, v); },
      fountain(n) { if (RM) return; for (let i = 0; i < n; i++) coinP(W / 2 + (Math.random() - .5) * W * .2, H * .62, (Math.random() - .5) * 900 * dpr, -(700 + Math.random() * 700) * dpr); },
      flash() { o.classList.remove('flash'); void o.offsetWidth; o.classList.add('flash'); }
    };
    const loop = now => {
      if (!o.isConnected) return cancelAnimationFrame(raf);
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (cv.width !== Math.round(innerWidth * dpr)) size();
      acc += rate * dt * 26; while (acc > 1) { acc--; coinP(Math.random() * W, -40 * dpr, (Math.random() - .5) * 80 * dpr, (120 + Math.random() * 200) * dpr); }
      g.clearRect(0, 0, W, H);
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.k === 0) {
          p.vy += 900 * dpr * dt; p.a += p.va * dt;
          if (p.y > H + 60 || p.life <= 0) { P.splice(i, 1); continue; }
          const sx = Math.abs(Math.cos(p.a)) * .9 + .1; g.save(); g.translate(p.x, p.y); g.scale(sx, 1); g.drawImage(coin, -p.r, -p.r, p.r * 2, p.r * 2); g.restore();
        } else {
          p.vx *= .96; p.vy = p.vy * .96 + 200 * dpr * dt;
          if (p.life <= 0) { P.splice(i, 1); continue; }
          g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, p.life * 1.6);
          g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill();
          g.fillStyle = 'rgba(255,190,60,.35)'; g.beginPath(); g.arc(p.x, p.y, p.r * 3, 0, 7); g.fill();
          g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return api;
  }

  function splash(html, theme, ms) {
    return new Promise(res => {
      const o = mk('splash', theme);
      o.innerHTML = `<div class="sbox">${html}<button class="pill gold" data-nav data-default>WEITER</button></div>`;
      o.querySelectorAll('canvas[data-art]').forEach(c => { c.width = c.height = 120; const g = c.getContext('2d'); g.scale(120 / 200, 120 / 200); S.drawArt(g, c.dataset.art); });
      let done = false; const unl = C.layer(o, () => close());
      const close = () => { if (done) return; done = true; unl(); open.delete(close); o.classList.add('out'); setTimeout(() => o.remove(), 250); res(); };
      open.add(close); o.addEventListener('click', close); setTimeout(close, ms || 2000);
    });
  }

  // Spielhallen-Ankündigung: Strahlen, Lauflicht-Rahmen, Buchstaben fallen ein, Freispiel-Zahl zählt hoch
  function featureIntro(title, sub, theme, opt) {
    opt = opt || {};
    return new Promise(res => {
      const o = mk('intro', theme), sp = C.data.turbo ? 0.6 : 1;
      const letters = [...title].map((ch, i) => ch === ' ' ? '<i> </i>' : `<span style="--i:${i}">${C.esc(ch)}</span>`).join('');
      o.innerHTML = `<div class="rays"></div><div class="halo"></div><div class="bulbs"></div><div class="sbox"><h2>${letters}</h2>` +
        (opt.count ? `<div class="medal"><p class="icount">0</p><small>${/SONDER/.test(title) ? 'SPIELE' : 'FREISPIELE'}</small></div>` : '') + (sub ? `<div class="isub">${sub}</div>` : '') + `<button class="pill gold" data-nav data-default>LOS GEHT'S</button></div>`;
      const F = fx(o, 0.5); setTimeout(() => { F.flash(); F.burst(null, innerHeight * .4, 70, 1.4); }, 350);
      o.querySelectorAll('canvas[data-art]').forEach(c => { c.width = c.height = 120; const g = c.getContext('2d'); g.scale(120 / 200, 120 / 200); S.drawArt(g, c.dataset.art); });
      sound.play('fanfare');
      let done = false, timer = 0; const cnt = o.querySelector('.icount');
      if (cnt) {                                                    // Freispiele zählen hoch, Tick für Tick
        let k = 0; const step = () => { if (done) return; k++; cnt.textContent = k; sound.play('tick'); cnt.classList.remove('bump'); void cnt.offsetWidth; cnt.classList.add('bump');
          if (k < opt.count) timer = setTimeout(step, Math.max(40, 700 / opt.count) * sp); else { sound.play('lock'); const b = cnt.getBoundingClientRect(); F.burst(b.left + b.width / 2, b.top + b.height / 2, 60, 1.2); F.fountain(14); } };
        timer = setTimeout(step, 500 * sp);
      }
      const unl = C.layer(o, () => close());
      const close = () => { if (done) return; done = true; clearTimeout(timer); unl(); open.delete(close); o.classList.add('out'); setTimeout(() => o.remove(), 250); res(); };
      open.add(close); o.addEventListener('click', close); setTimeout(close, (opt.ms || 3000) * sp);
    });
  }

  // Großer Gewinn: zählt hoch, steigt dabei über die Stufen (BIG → MEGA → EPIC)
  function bigWin(title, amount, theme, opt) {
    opt = opt || {};
    const MU = G.CasinoMusic; if (MU) MU.duck(true);
    return new Promise(r0 => { const res = v => { if (MU) MU.duck(false); r0(v); };
      const o = mk('bigwin', theme), tiers = (opt.tiers || []).filter(t => t.v <= amount);
      o.innerHTML = `<div class="rays"></div><div class="halo"></div><div class="bulbs"></div><div class="sbox"><h1>${title}</h1><div class="amtbox"><p class="amt">0</p></div><button class="pill gold" data-nav data-default>EINSAMMELN</button></div>`;
      const F = fx(o, 1); o.classList.add('t0'); setTimeout(() => { F.flash(); F.fountain(24); }, 200);
      const amt = o.querySelector('.amt'), h1 = o.querySelector('h1'), dur = (2600 + tiers.length * 1300) * (C.data.turbo ? 0.6 : 1), t0 = performance.now();
      let done = false, raf = 0, last = 0, finished = false, tier = 0;
      const tick = now => {
        const k = Math.min(1, (now - t0) / dur), v = amount * (1 - Math.pow(1 - k, 2)); amt.textContent = fmt(v);
        if (tier < tiers.length && v >= tiers[tier].v) { h1.textContent = tiers[tier].t; h1.classList.remove('lvl'); void h1.offsetWidth; h1.classList.add('lvl'); sound.play('big'); tier++;
          o.classList.remove('t' + (tier - 1)); o.classList.add('t' + tier); F.flash(); F.rate(1 + tier); F.fountain(20 + tier * 12); F.burst(null, innerHeight * .42, 90, 1.6); }
        if (now - last > 80) { sound.play('count'); last = now; }
        if (k < 1) raf = requestAnimationFrame(tick); else { finished = true; o.classList.add('fin'); F.burst(null, amt.getBoundingClientRect().top + 30, 80, 1.3); setTimeout(close, 1400); }
      };
      const closer = () => close(true);
      raf = requestAnimationFrame(tick);
      const unl = C.layer(o, closer);
      function close(force) {
        if (done) return;
        if (!finished && !force) { cancelAnimationFrame(raf); amt.textContent = fmt(amount); if (tiers.length) h1.textContent = tiers[tiers.length - 1].t; finished = true; setTimeout(close, 900); return; }
        done = true; cancelAnimationFrame(raf); unl(); open.delete(closer); o.classList.add('out'); setTimeout(() => o.remove(), 250); res();
      }
      open.add(closer); o.addEventListener('click', () => close());
    });
  }

  // Risiko: Gewinn auf Rot oder Schwarz setzen, bis zu 5 Stufen. Liefert den behaltenen Betrag.
  // Risiko: Farbe (Rot/Schwarz) = ×2, Symbol (♠♥♦♣) = ×4. Höchstens bis zum 64-fachen Startgewinn.
  function gamble(amount, opt) {
    opt = opt || {};
    return new Promise(res => {
      const o = mk('gamble', { a: '#ffd24a', b: '#ff2d95' });
      let cur = amount, step = 0, done = false, busy = false, pending = null, toLadder = false; const CAP = amount * 64;
      const suitBtn = (i, cls) => `<button class="pill suit ${cls}" data-nav data-g="s${i}">${L.SUITS[i]}</button>`;
      o.innerHTML = `<div class="sbox glass"><h2>RISIKO</h2><p class="muted">Farbe richtig = ×2, Symbol richtig = ×4, falsch = alles weg.</p>
        <div class="gcard3"><canvas width="256" height="256"></canvas></div>
        <div class="ladder"></div><div class="gmsg"></div>
        <div class="mbtns"><button class="pill red" data-nav data-g="red">ROT ×2</button><button class="pill black" data-nav data-g="black">SCHWARZ ×2</button></div>
        <div class="mbtns suits">${suitBtn(1, 'r')}${suitBtn(2, 'r')}${suitBtn(0, 'b')}${suitBtn(3, 'b')}</div>
        <div class="mbtns"><button class="pill gold" data-nav data-default data-g="take">NEHMEN</button>${opt.ladder ? '<button class="pill ladderbtn" data-nav data-g="ladder">🪜 LEITER</button>' : ''}</div>
        <div class="ghist"></div></div>`;
      const cv = o.querySelector('canvas'), g = cv.getContext('2d'), lad = o.querySelector('.ladder'), msg = o.querySelector('.gmsg'), hist = o.querySelector('.ghist');
      const draw = c => { g.clearRect(0, 0, 256, 256); g.drawImage(T.cardCanvas(c, { a: '#ffd24a', b: '#ff2d95', c: '#8b5cf6' }), 0, 0); };
      const ladder = () => { lad.innerHTML = `<span class="on">${C.short(cur)}</span><span>×2: ${C.short(cur * 2)}</span><span>×4: ${C.short(cur * 4)}</span>`; };
      draw(-1); ladder(); msg.textContent = 'Einsatz: ' + fmt(cur);
      const unl = C.layer(o, () => { if (!busy) finish(); });
      const btns = o.querySelectorAll('[data-g]');
      // pending: Ergebnis einer laufenden Karte – wird beim Schließen (z. B. Spiel verlassen) sofort verbucht.
      function finish() {
        if (done) return; done = true; open.delete(finish);
        if (pending !== null) { if (pending) wallet.give(pending); cur = pending; pending = null; }
        unl(); o.classList.add('out'); setTimeout(() => o.remove(), 250); wallet.reveal(); res(toLadder ? { ladder: cur } : cur); }
      o.addEventListener('click', async e => {
        const b = e.target.closest('[data-g]'); if (!b || busy || done) return;
        const pick = b.dataset.g;
        if (pick === 'ladder' && step) return;
        if (pick === 'take') { sound.play('coin'); return finish(); }
        if (pick === 'ladder') { sound.play('feature'); toLadder = true; return finish(); }
        busy = true; btns.forEach(x => { x.disabled = true; });
        if (!wallet.take(cur, true)) { busy = false; return finish(); }
        const c = L.gambleCard(), red = L.isRed(c), su = pick[0] === 's';
        const ok = su ? L.suit(c) === +pick.slice(1) : (pick === 'red') === red, f = su ? 4 : 2;
        pending = ok ? cur * f : 0;
        for (let i = 0; i < 6; i++) { draw(Math.floor(Math.random() * 52)); sound.play('card'); await wait(70); if (done) return; }
        pending = null; draw(c); hist.insertAdjacentHTML('afterbegin', `<i class="${red ? 'r' : 'b'}">${L.SUITS[L.suit(c)]}</i>`);
        if (ok) { wallet.give(cur * f); cur *= f; step++; sound.play(su ? 'fanfare' : 'win'); msg.innerHTML = `${su ? 'Volltreffer ×4' : 'Richtig'}! <b>${fmt(cur)}</b>`; ladder(); }
        else { sound.play('lose'); msg.innerHTML = 'Leider falsch – Gewinn verloren.'; cur = 0; await wait(1300); return finish(); }
        if (cur >= CAP) { msg.innerHTML = `Höchststufe erreicht: <b>${fmt(cur)}</b>`; await wait(1200); return finish(); }
        await wait(500); if (done) return; busy = false; btns.forEach(x => { x.disabled = false; }); draw(-1);
        const lb = o.querySelector('.ladderbtn'); if (lb) lb.remove();
      });
      open.add(finish);
    });
  }

  // Sonderspiel-Leiter: Licht springt zwischen nächster Sprosse und 0. STOP = 50 % hoch, sonst alles weg. Oben: Sonderspiele.
  // Ergebnis { win, special }; der Rest unter der Startsprosse bleibt sofort ausgezahlt.
  function ladder(amount, bet, theme) {
    return new Promise(res => {
      const o = mk('gamble ladderg', theme || { a: '#ffd24a', b: '#ff2d95' });
      const R = L.LADDER.map(x => x * bet), top = R.length, SP = L.SPECIAL;
      let i = L.ladderStart(amount, bet), cur = R[i], done = false, busy = false, pending = null, blink = 0, alt = false;
      const rest = amount - cur;
      o.innerHTML = `<div class="sbox glass"><h2>SONDERSPIEL-LEITER</h2><p class="muted">STOP: Licht oben = eine Sprosse hoch, unten = alles weg. Ganz oben warten ${SP.count} Sonderspiele ×${SP.mult}!</p>
        <div class="rungs">${`<div class="rung sp" data-i="${top}">⭐ ${SP.count} SONDERSPIELE ×${SP.mult}</div>` + R.map((v, k) => `<div class="rung" data-i="${k}">${fmt(v)}</div>`).reverse().join('')}<div class="rung zero" data-i="-1">0</div></div>
        <div class="gmsg"></div>
        <div class="mbtns"><button class="pill red" data-nav data-default data-g="stop">STOP</button><button class="pill gold" data-nav data-g="take">NEHMEN</button></div></div>`;
      const msg = o.querySelector('.gmsg'), btns = o.querySelectorAll('[data-g]'), rung = k => o.querySelector(`.rung[data-i="${k}"]`);
      const paint = () => { o.querySelectorAll('.rung').forEach(r => r.classList.remove('on', 'hot')); if (cur) rung(i).classList.add('on'); };
      const tick = () => { alt = !alt; rung(i + 1).classList.toggle('hot', alt); rung(-1).classList.toggle('hot', !alt); sound.play('tick'); };
      const idle = on => { clearInterval(blink); if (on) blink = setInterval(tick, 260); };
      paint(); idle(true); msg.innerHTML = rest > 0 ? `Start: <b>${fmt(cur)}</b> · ${fmt(rest)} schon ausgezahlt` : `Start: <b>${fmt(cur)}</b>`;
      const unl = C.layer(o, () => { if (!busy) finish(); });
      function finish(special) {
        if (done) return; done = true; idle(false); open.delete(finish);
        if (special) pending = null;
        if (pending !== null) { if (pending === 'sp') wallet.give(2 * R[top - 1]); else if (pending) wallet.give(pending); cur = pending === 'sp' ? 2 * R[top - 1] : pending; pending = null; }
        unl(); o.classList.add('out'); setTimeout(() => o.remove(), 250); wallet.reveal(); res({ win: rest + (special ? 0 : cur), special: !!special });
      }
      o.addEventListener('click', async e => {
        const b = e.target.closest('[data-g]'); if (!b || busy || done) return;
        if (b.dataset.g === 'take') { sound.play('coin'); return finish(); }
        busy = true; btns.forEach(x => { x.disabled = true; }); idle(false);
        if (!wallet.take(cur, true)) { busy = false; return finish(); }
        const up = L.ladderStep(); pending = up ? (i + 1 === top ? 'sp' : R[i + 1]) : 0;
        for (let k = 0, d = 70; k < 9 || alt !== up; k++, d += 22) { tick(); await wait(d); if (done) return; }
        if (i + 1 !== top || !up) pending = null;              // Sonderspiele bleiben bis zum Schließen offen (Verlassen = Gegenwert)
        if (!up) { sound.play('lose'); cur = 0; paint(); msg.innerHTML = 'Leider unten – Gewinn verloren.'; await wait(1300); return finish(); }
        i++;
        if (i === top) { sound.play('fanfare'); paint(); rung(top).classList.add('on'); msg.innerHTML = `<b>${SP.count} SONDERSPIELE ×${SP.mult}!</b>`; await wait(1400); return finish(true); }
        cur = R[i]; wallet.give(cur); sound.play('win'); paint(); msg.innerHTML = `Hoch! <b>${fmt(cur)}</b>`;
        await wait(450); if (done) return; busy = false; btns.forEach(x => { x.disabled = false; }); idle(true);
      });
      open.add(finish);
    });
  }

  // Bonusspiel „Schatzwahl“: Ergebnis steht schon fest (st.vals in Aufdeck-Reihenfolge), der Spieler wählt nur die Felder.
  function pickBonus(st, theme, opt) {
    return new Promise(res => {
      const o = mk('pick', theme), faces = (opt && opt.faces) || ['emoji:🎁'];
      o.innerHTML = `<div class="sbox royal"><h2>BONUS</h2><p class="muted">Wähle <b>${st.vals.length}</b> Felder – jedes verbirgt einen Gewinn.</p><div class="pgrid"></div><p class="ptot">Gewinn: <b>${fmt(0)}</b></p></div>`;
      const grid = o.querySelector('.pgrid'), tot = o.querySelector('.ptot b'), items = [], F = fx(o, 0);
      for (let i = 0; i < st.items; i++) {
        const b = el('button', 'pitem'); b.setAttribute('data-nav', ''); if (i === 0) b.setAttribute('data-default', ''); b.style.setProperty('--d', (i * 0.27 % 1.6).toFixed(2));
        const c = el('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.scale(96 / 200, 96 / 200); S.drawArt(g, faces[i % faces.length]);
        b.appendChild(c); b.appendChild(el('span', 'pv')); grid.appendChild(b); items.push(b);
      }
      let k = 0, sum = 0, done = false, auto = 0;
      const unl = C.layer(o, () => {});
      function finish() { if (done) return; done = true; clearTimeout(auto); open.delete(finish); unl(); o.classList.add('out'); setTimeout(() => o.remove(), 250); res(); }
      const reveal = b => {
        if (done || k >= st.vals.length || b.classList.contains('open')) return;
        const v = st.vals[k++]; sum += v * st.unit; b.classList.add('open'); { const q = b.getBoundingClientRect(); F.burst(q.left + q.width / 2, q.top + q.height / 2, v >= 15 ? 60 : 30, v >= 15 ? 1.2 : .8); } b.querySelector('.pv').textContent = fmt(v * st.unit); sound.play(v >= 15 ? 'win' : 'coin'); tot.textContent = fmt(sum);
        if (k >= st.vals.length) {
          let j = 0; items.forEach(x => { if (!x.classList.contains('open')) { x.classList.add('open', 'rest'); x.querySelector('.pv').textContent = fmt(st.rest[j++] * st.unit); } });
          tot.textContent = fmt(st.win); tot.parentNode.classList.add('fin'); F.fountain(18); setTimeout(finish, 2200);
        } else if (opt && opt.auto) auto = setTimeout(autoPick, 650);
      };
      function autoPick() { const free = items.filter(x => !x.classList.contains('open')); if (free.length) reveal(free[Math.floor(Math.random() * free.length)]); }
      grid.addEventListener('click', e => { const b = e.target.closest('.pitem'); if (b) { clearTimeout(auto); reveal(b); } });
      open.add(finish); if (opt && opt.auto) auto = setTimeout(autoPick, 900);
    });
  }

  // Bonusrad: dreht auf das vorher ausgeloste Feld st.idx
  function bonusWheel(st, theme, opt) {
    return new Promise(res => {
      const o = mk('bwheel', theme), n = st.segs.length, seg = 360 / n;
      o.innerHTML = `<div class="sbox royal"><h2>${(opt && opt.title) || 'BONUSRAD'}</h2><div class="wwrap"><canvas width="520" height="520"></canvas><i class="ptr"></i></div><p class="wres">&nbsp;</p>${opt && opt.note ? `<p class="muted wnote">${opt.note}</p>` : ''}<button class="pill gold" data-nav data-default>DREHEN</button></div>`;
      const cv = o.querySelector('canvas'), g = cv.getContext('2d'), btn = o.querySelector('button'), out = o.querySelector('.wres');
      const COL = [['#ff6b6b', '#8a0f1a'], ['#ffc24a', '#9a4a00'], ['#4ade80', '#0b5a2a'], ['#60a5fa', '#123a8a'], ['#c084fc', '#4a1688'], ['#f472b6', '#801048']], F = fx(o, 0);
      const label = s => (s.free ? s.free + ' FS' : fmt(s.x * st.unit));
      g.translate(260, 260);
      st.segs.forEach((s, i) => {
        const a0 = (i * seg - seg / 2 - 90) * Math.PI / 180, a1 = a0 + seg * Math.PI / 180;
        g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 250, a0, a1); g.closePath();
        const cc = s.free ? ['#3a3350', '#07060e'] : COL[i % COL.length], rg = g.createRadialGradient(0, 0, 30, 0, 0, 250); rg.addColorStop(0, cc[1]); rg.addColorStop(.55, cc[0]); rg.addColorStop(1, cc[1]);
        g.fillStyle = rg; g.fill(); g.strokeStyle = S.gold(g, -250, 250); g.lineWidth = 4; g.stroke();
        g.save(); g.rotate((i * seg - 90) * Math.PI / 180); S.text(g, label(s), 160, 0, label(s).length > 7 ? 30 : 36, s.free ? '#ffd24a' : '#fff', '#000', 6); g.restore();
      });
      g.lineWidth = 16; g.strokeStyle = S.gold(g, -250, 250); g.beginPath(); g.arc(0, 0, 250, 0, 7); g.stroke();
      for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, x = Math.cos(a) * 250, y = Math.sin(a) * 250, bg = g.createRadialGradient(x - 2, y - 2, 0, x, y, 7);
        bg.addColorStop(0, '#fff'); bg.addColorStop(.5, i % 2 ? '#ffe27a' : '#fff6d0'); bg.addColorStop(1, 'rgba(255,200,60,0)'); g.fillStyle = bg; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }
      const hub = g.createRadialGradient(-10, -12, 4, 0, 0, 46); hub.addColorStop(0, '#fff8d0'); hub.addColorStop(.5, '#ffc53a'); hub.addColorStop(1, '#7a4200');
      g.fillStyle = hub; g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = '#5a3000'; g.stroke();
      g.font = 'italic 900 44px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#5a3000'; g.fillText(G.CasinoBrand ? G.CasinoBrand.top[0] : 'A', 1, 4);
      let done = false, spun = false, tick = 0, auto = 0;
      const unl = C.layer(o, () => {});
      function finish() { if (done) return; done = true; clearTimeout(auto); clearInterval(tick); open.delete(finish); unl(); o.classList.add('out'); setTimeout(() => o.remove(), 250); res(); }
      function spin() {
        if (spun || done) return; spun = true; btn.disabled = true; sound.play('spin');
        const dur = 4.6 * (C.data.turbo ? 0.6 : 1), jitter = (Math.random() - 0.5) * seg * 0.6;
        cv.style.transition = `transform ${dur}s cubic-bezier(.12,.62,.16,1)`; cv.style.transform = `rotate(${-(st.idx * seg) - 360 * 6 + jitter}deg)`;
        const t0 = performance.now(); let next = 0;
        tick = setInterval(() => { const k = (performance.now() - t0) / 1000 / dur; if (k >= 1) return clearInterval(tick); if (performance.now() >= next) { sound.play('tick'); next = performance.now() + 40 + 400 * k * k; } }, 30);
        setTimeout(() => {
          if (done) return; const s = st.segs[st.idx];
          out.innerHTML = s.free ? `<b>${s.free} FREISPIELE!</b>` : `Gewinn: <b>${fmt(st.win)}</b>`; sound.play(s.free ? 'feature' : 'win');
          const q = cv.getBoundingClientRect(); F.flash(); F.burst(q.left + q.width / 2, q.top + 10, 80, 1.3); F.fountain(16); cv.parentNode.classList.add('hit');
          setTimeout(finish, 1800);
        }, dur * 1000 + 100);
      }
      btn.onclick = spin; open.add(finish);
      if (opt && opt.auto) auto = setTimeout(spin, 900);
    });
  }

  G.CasinoOverlay = { splash, featureIntro, bigWin, gamble, ladder, pickBonus, bonusWheel, closeAll() { [...open].forEach(f => f()); open.clear(); } };
})(window);
