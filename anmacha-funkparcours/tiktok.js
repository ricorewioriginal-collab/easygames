'use strict';
/* Titanparcours × TikTok LIVE: eigene Aktionen für die TikTok-Steuerung (../stream-tiktok.js – in der Windows-App direkt im Spielfenster,
   im Browser über stream.html?game=anmacha-funkparcours&tiktok=1). Wirkt im Studio (Show, Training, Rennen) und in der Chaos-Burg.
   Zuschauer laufen als Gegner mit eigenem Namen mit. Ohne TikTok legt diese Datei nur die Liste an; online ist nur Zuschauer-Stimmung aktiv. */
(() => {
  const F = () => window.__fp, L = () => F() && F().live, now = () => Date.now(), last = {}, rnd = Math.random;
  const nm = u => String(u || 'Jemand').replace(/[<>&"]/g, '').trim().slice(0, 14) || 'Jemand', esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

  // ---------- Einblendung mit Profilbild und Bildeffekte ----------
  let box, fx;
  function layer() {
    if (box) return; const css = document.createElement('style');
    css.textContent = '#ttA{position:fixed;left:50%;top:max(70px,11vh);transform:translateX(-50%);z-index:2147482000;display:flex;flex-direction:column;align-items:center;gap:7px;pointer-events:none;width:min(92vw,560px)}' +
      '#ttA .a{display:flex;align-items:center;gap:11px;padding:8px 18px 8px 9px;color:#fff;font:700 clamp(15px,2.3vw,21px)/1.15 "Titan Cond","Arial Narrow",Arial,sans-serif;background:linear-gradient(rgba(8,10,20,.92),rgba(8,10,20,.92)) padding-box,linear-gradient(100deg,#25f4ee,#fe2c55) border-box;border:2px solid transparent;border-radius:14px 4px 14px 4px;box-shadow:0 10px 30px rgba(0,0,0,.5);animation:ttI .4s cubic-bezier(.2,1.4,.4,1),ttO .4s ease-in 4.3s forwards}' +
      '#ttA .v{position:relative;flex:none;width:2.6em;height:2.6em;border-radius:50%;padding:2px;background:conic-gradient(#25f4ee,#fe2c55,#25f4ee);display:grid;place-items:center}#ttA img{width:100%;height:100%;border-radius:50%;object-fit:cover}#ttA .v i{position:absolute;right:-.4em;bottom:-.3em;font-style:normal;font-size:1.15em}#ttA b{color:#ffd84a}#ttA small{display:block;font-weight:600;font-size:.72em;opacity:.8}' +
      '@media (orientation:portrait){#ttA{top:33vh}}@keyframes ttI{from{transform:translateY(-20px) scale(.8);opacity:0}}@keyframes ttO{to{transform:translateY(-10px);opacity:0}}' +
      '#ttF{position:fixed;inset:0;z-index:2147481990;pointer-events:none;overflow:hidden}#ttF>*{position:absolute}#ttF .r{top:-70px;font-size:clamp(26px,4.5vw,48px);animation:ttR linear forwards}@keyframes ttR{to{transform:translateY(118vh) rotate(var(--q))}}#ttF .f{inset:0;animation:ttL .8s ease-out forwards}@keyframes ttL{from{opacity:.55}to{opacity:0}}#ttF .d{inset:0;background:radial-gradient(circle at 50% 55%,transparent 12%,rgba(0,0,0,.93) 34%);animation:ttD 5s forwards}@keyframes ttD{0%,100%{opacity:0}6%,90%{opacity:1}}#ttF .g{left:50%;top:46%;font-size:min(32vw,32vh);line-height:1;animation:ttG 1.5s cubic-bezier(.2,1.5,.4,1) forwards}@keyframes ttG{0%{transform:translate(-50%,-50%) scale(.1) rotate(-20deg);opacity:0}25%{transform:translate(-50%,-50%) scale(1.1);opacity:1}70%{opacity:1}100%{transform:translate(-50%,-50%) scale(1.3);opacity:0}}#ttF .n{top:0;height:100%;width:34vw;left:-40vw;background:linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent);animation:ttN .7s linear 4 forwards}@keyframes ttN{to{left:110vw}}#ttF .n.l{animation-direction:reverse}';
    document.head.appendChild(css); box = document.createElement('div'); box.id = 'ttA'; fx = document.createElement('div'); fx.id = 'ttF'; document.body.append(fx, box);
  }
  function show(icon, user, text, sub, pf) {
    layer(); const pic = pf && /^https:\/\//.test(pf.pic || '') ? pf.pic : '', d = document.createElement('div'); d.className = 'a';
    d.innerHTML = `<span class="v">${esc(user[0] || '?')}<i>${icon}</i></span><span><b>${esc(user)}</b> ${esc(text)}${sub ? `<small>${esc(sub)}</small>` : ''}</span>`;
    if (pic) { const v = d.firstChild, i = new Image(); i.referrerPolicy = 'no-referrer'; i.onload = () => { v.firstChild.remove(); v.prepend(i); }; i.src = pic; }
    box.appendChild(d); while (box.children.length > 3) box.firstChild.remove(); setTimeout(() => d.remove(), 4800);
  }
  const el = (c, ms, t, st) => { layer(); if (fx.children.length > 80) return; const d = document.createElement('div'); d.className = c; if (t) d.textContent = t; if (st) d.style.cssText = st; fx.appendChild(d); setTimeout(() => d.remove(), ms); };
  const rain = (ic, n = 18) => { for (let i = 0; i < n; i++) { const t = 1.5 + rnd() * 1.6, w = rnd(); el('r', (t + w) * 1000 + 100, [].concat(ic)[i % [].concat(ic).length], `left:${rnd() * 96}vw;animation-duration:${t}s;animation-delay:${w}s;--q:${Math.round(rnd() * 720 - 360)}deg`); } };

  // ---------- Zugriff aufs Spiel ----------
  const pick = a => a[Math.floor(rnd() * a.length)], rumble = () => { if (F().ui) F().ui.rumble(0.7, 0.9, 250); };
  /** alle Figuren am Gerät: studio(sim), burg(p, g) – zählt, wie viele getroffen wurden */
  function each(studio, burg) { let n = 0; if (L().online) return 0; const b = L().burg; if (b) { for (const p of b.locals()) if (burg(p.q, b.game, p) !== false) n++; } else for (const s of L().sims) if (!s.dead && !s.finished && studio(s) !== false) n++; return n; }
  const frei = s => s.onGround && !s.wall && !(s.stun > 0) && !s.ladder && !s.chim, los = (s, vy) => { s.vy = vy; s.onGround = false; s.ground = null; s.coyote = 0; };
  let wind = 0; function blow(ms, f) { clearInterval(wind); const t = now() + ms; wind = setInterval(() => { if (now() > t || !L().on) return clearInterval(wind); f(); }, 50); }
  const led = u => { const A = F().arena; if (A && A.led) A.led.text([[u.toUpperCase(), '#ffd84a', 0.4], ['TIKTOK LIVE', '#ffffff', 0.2]]); };
  const S = () => F().SFX, cx = () => F().arena.cc.cx;

  const ACTS = [
    // helfen
    { id: 'turbo', icon: '⚡', label: 'Turbo', cd: 6, f: () => each(s => { if (s.stun > 0 || s.hang || s.rope || s.ladder || s.wall || s.glide || s.chim) return false; s.vx = Math.max(s.vx, 0) + 3.5; }, p => { p.boost = 4; }) && (S().wusch(1), el('n', 2900), 'gibt dir Turbo!') },
    { id: 'huepf', icon: '🦘', label: 'Superhüpfer', cd: 5, f: () => each(s => { if (!frei(s)) return false; los(s, 10.5); }, p => { if (!p.g || p.stun > 0) return false; p.vy = 11; p.g = false; p.push = true; }) && (S().boing(1), 'lässt dich hüpfen!') },
    { id: 'engel', icon: '😇', label: 'Schutzengel / +1 Herz', cd: 20, f: () => { const b = L().burg; if (L().online) return false; if (b) { let n = 0; for (const p of b.locals()) if (b.herz(p)) n++; if (!n) return false; S().punkt(1); rain('❤️', 12); return 'schenkt dir ein Herz!'; } const G = F().G; if (G.par || G.engel) return false; G.engel = 1; S().punkt(1); rain('🪽', 10); return ['schickt dir einen Schutzengel!', 'Der nächste Sturz ins Wasser zählt nicht']; } },
    { id: 'jubel', icon: '🎉', label: 'Riesenjubel', cd: 4, any: 1, f: u => { S().jubel(1); F().arena.cheer(1); rain(['🎉', '🎊', '👏'], 14); if (L().burg) S().gong(); else { F().arena.confetti(cx(), 2); led(u); } return 'bringt die Halle zum Toben!'; } },
    { id: 'feuer', icon: '🔥', label: 'Feuerfontänen', cd: 6, any: 1, f: u => { if (L().burg) return false; F().arena.fire(cx(), true); F().arena.cheer(0.8); S().jubel(0.6); led(u); return 'zündet die Fontänen!'; } },
    // ärgern
    { id: 'schubs', icon: '👋', label: 'Schubser', cd: 7, f: () => each(s => { if (!frei(s)) return false; s.vx = -3; los(s, 3.2); }, (p, g) => { if (p.inv > 0 || !p.g) return false; g.knock(p, (rnd() < 0.5 ? -1 : 1) * 2.6, 3.4, 2, 0.4); }) && (S().hit(0.7), rumble(), 'schubst dich!') },
    { id: 'ball', icon: '🔴', label: 'Riesenball', cd: 12, f: () => each(s => { if (!frei(s)) return false; s.knock(-1, 3.4, 4.6, 0.5); }, (p, g) => { if (p.inv > 0 || !p.g) return false; g.knock(p, (rnd() - 0.5) * 6, 5, 5, 0.8); }) && (S().bumms(1), F().arena.shake = 0.9, rumble(), el('g', 1600, '🔴'), 'trifft dich mit dem Riesenball!') },
    { id: 'wind', icon: '🌬️', label: 'Gegenwind', cd: 18, f: () => { if (!each(() => {}, () => {})) return false; const b = !!L().burg; blow(3500, () => each(s => { if (!s.wall && !s.ladder && !s.chim) s.vx -= 0.45; }, p => { p.vz += 0.5; })); el('n l', 2900); S().wusch(1); return ['macht Gegenwind!', b ? 'Halt dagegen' : 'Lauf nicht zu knapp los']; } },
    { id: 'matsch', icon: '🥶', label: 'Lahme Beine', cd: 15, f: () => { if (!each(() => {}, p => { p.slow = 4; })) return false; if (!L().burg) blow(3000, () => each(s => { if (s.onGround && !s.wall && s.vx > 3.6) s.vx = 3.6; }, () => {})); S().raunen(); rain('🧊', 14); return 'macht dir lahme Beine!'; } },
    { id: 'dunkel', icon: '🔦', label: 'Licht aus', cd: 25, f: () => { el('d', 5100); S().tuer(1); if (!L().burg) F().arena.alarm(); return ['macht das Licht aus!', 'Nur noch der Verfolger brennt']; } },
    { id: 'kanone', icon: '💣', label: 'Kanonenschlag', cd: 10, f: () => { S().kanone(1); F().arena.shake = 1.1; const b = L().burg; if (b) each(() => false, (p, g) => { if (p.g && !(p.inv > 0)) g.knock(p, (rnd() - 0.5) * 3, 6, -2, 0.35); }); el('f', 900, '', 'background:#ff8a2a'); rumble(); return 'lässt die Kanone krachen!'; } },
    // mitmachen
    { id: 'gast', icon: '🏃', label: 'Zuschauer läuft mit', cd: 0, any: 1, f: u => { const q = L().gast; if (q.length >= 12 || q.includes(u)) return false; q.push(u); return ['läuft gleich mit!', 'im nächsten Rennen oder Burg-Spiel']; } },
    { id: 'gruss', icon: '📺', label: 'Name auf die Leinwand', cd: 3, any: 1, f: u => { if (L().burg) return false; led(u); F().arena.cheer(0.5); return 'grüßt von der Leinwand!'; } },
  ];
  function run(a, user, pf) {
    if (!L() || (!L().on && !a.any) || !F().G && a.id !== 'gast') return false; if (a.cd && now() - (last[a.id] || 0) < a.cd * 1000) return false;
    const u = nm(user), t = a.f(u); if (!t) return false; last[a.id] = now(); show(a.icon, u, [].concat(t)[0], [].concat(t)[1], pf); return true;
  }
  window.EasyGamesStream = {
    actions: ACTS.map(a => ({ id: a.id, icon: a.icon, label: a.label, run: (user, pf) => run(a, user, pf) })),
    defaults: {
      cooldown: 5,
      commands: [['rein', 'game:gast'], ['jubel', 'game:jubel'], ['gruss', 'game:gruss'], ['turbo', 'game:turbo'], ['hüpf', 'game:huepf'], ['schubs', 'game:schubs'], ['wind', 'game:wind']],
      gifts: [
        { gift: 'Rose', icon: '🌹', action: 'game:turbo', label: 'Turbo' },
        { gift: 'GG', icon: '🎮', action: 'game:schubs', label: 'Schubser' },
        { gift: 'Finger Heart', icon: '🫰', action: 'game:huepf', label: 'Superhüpfer' },
        { gift: 'Heart Me', icon: '💗', action: 'game:gast', label: 'Du läufst mit' },
        { gift: 'Ice Cream Cone', icon: '🍦', action: 'game:matsch', label: 'Lahme Beine' },
        { gift: 'Doughnut', icon: '🍩', action: 'game:engel', label: 'Schutzengel / Herz' },
        { gift: 'Perfume', icon: '🧴', action: 'game:wind', label: 'Gegenwind' },
        { gift: 'Cap', icon: '🧢', action: 'game:ball', label: 'Riesenball' },
        { gift: 'Confetti', icon: '🎊', action: 'game:jubel+game:feuer', label: 'Halle tobt' },
        { gift: 'Money Gun', icon: '💸', action: 'game:dunkel', label: 'Licht aus' },
        { gift: 'Galaxy', icon: '🌌', action: 'game:kanone+game:ball+fx:shake', label: 'Kanonenschlag' },
      ],
      likes: { every: 100, action: 'game:jubel', label: 'Jubel' },
    },
  };
})();
