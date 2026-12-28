'use strict';
/* Urwaldlager × TikTok LIVE: eigene Aktionen (Geschenke, Likes, Chat) und Abstimmungen für ../stream-tiktok.js.
   Ohne TikTok-Steuerung passiert hier nichts. Abstimmungen: js/live.js, Plagen in Prüfungen: UL.Trials.chaos (js/trials/kit.js). */
(() => {
  const UL = window.UL, last = {}, now = () => Date.now();
  const nm = u => String(u || 'Jemand').replace(/[<>&"]/g, '').trim().slice(0, 18) || 'Jemand';
  const trial = () => { const c = UL.Trials.current; return c && c.running && !UL.paused ? c : null; };
  const camp = () => UL.Camp && UL.Camp.live && !UL.paused ? UL.Camp.live : null;
  const plague = (kind, txt) => u => trial() && UL.Trials.chaos(kind, nm(u)) ? txt : false;
  const ACTS = [
    { id: 'schleim', icon: '🟢', label: 'Schleim von oben', cd: 8, f: plague('schleim', 'kippt Schleim über dich!') },
    { id: 'kakerlaken', icon: '🪳', label: 'Kakerlaken-Regen', cd: 8, f: plague('kakerlaken', 'schickt Kakerlaken!') },
    { id: 'spinne', icon: '🕷️', label: 'Riesenspinne', cd: 15, f: plague('spinne', 'lässt die Riesenspinne los!') },
    { id: 'sturm', icon: '🌪️', label: 'Tropensturm', cd: 20, f: plague('sturm', 'entfesselt einen Tropensturm!') },
    { id: 'dunkel', icon: '🌑', label: 'Licht aus', cd: 20, f: plague('dunkel', 'macht das Licht aus!') },
    { id: 'zeitweg', icon: '⌛', label: '8 Sekunden weg', cd: 20, f: plague('zeitweg', 'klaut 8 Sekunden!') },
    { id: 'zeit', icon: '⏱️', label: '10 Sekunden extra', cd: 12, f: plague('zeit', 'schenkt 10 Sekunden!') },
    { id: 'ruhe', icon: '😮‍💨', label: 'Beruhigen', cd: 8, f: plague('ruhe', 'beruhigt deine Nerven!') },
    { id: 'stern', icon: '⭐', label: 'Stern geschenkt', cd: 45, f: plague('stern', 'schenkt dem Camp einen Stern!') },
    { id: 'jubel', icon: '👏', label: 'Anfeuern', cd: 3, f: () => { UL.Audio.sfx('cheer'); const s = UL.R.stage; if (s && s.env && s.env.cheer !== undefined) s.env.cheer = 1.5; if (trial()) UL.Trials.chaos('ruhe', '', 0.4); return 'feuert dich an!'; } },
    { id: 'essen', icon: '🍗', label: 'Essenspaket fürs Camp', cd: 60, f: () => { const S = UL.Show.S; if (!S || !S.campers) return false; S.bonusFood = (S.bonusFood || 0) + 1; UL.Show.log('Zuschauer schicken eine Extra-Portion.', '🎁'); return 'schickt eine Extra-Portion ins Camp!'; } },
    { id: 'zoff', icon: '💥', label: 'Zoff im Camp', cd: 40, f: () => camp() && camp().zoff() ? 'provoziert einen Streit!' : false },
    { id: 'regen', icon: '🌧️', label: 'Platzregen', cd: 60, f: () => camp() && camp().regen() ? 'lässt es regnen!' : false },
    { id: 'liebling', icon: '❤️', label: 'Sympathie für den Streamer', cd: 10, f: () => { const S = UL.Show.S; if (!S || !S.campers) return false; UL.Show.change(UL.Show.me(), { sym: 2 }); return 'mag dich! Sympathie +2'; } }
  ];
  // Einblendung oben in der Mitte: Profilbild im Ring, Name, Wirkung
  let box = null;
  function alertCard(icon, user, text, pf) {
    if (!box) { box = document.createElement('div'); box.className = 'ttcards'; document.body.appendChild(box); }
    const d = document.createElement('div'), av = document.createElement('span'), pic = pf && /^https:\/\//.test(pf.pic || '') ? pf.pic : ''; av.className = 'av'; av.textContent = user.charAt(0).toUpperCase();
    if (pic) { const i = new Image(); i.referrerPolicy = 'no-referrer'; i.onload = () => { av.textContent = ''; av.appendChild(i); }; i.src = pic; }
    const t = document.createElement('div'), b = document.createElement('b'), s = document.createElement('small'), e = document.createElement('i'); b.textContent = user; s.textContent = text; e.textContent = icon; t.append(b, s); d.append(av, t, e); box.appendChild(d);
    while (box.children.length > 3) box.firstChild.remove(); setTimeout(() => d.classList.add('out'), 3600); setTimeout(() => d.remove(), 4100);
  }
  function run(a, user, pf) {
    if (UL.paused || (UL.settings.live === 'off')) return false;
    if (a.cd && now() - (last[a.id] || 0) < a.cd * 1000) return false;
    const text = a.f(user); if (!text) return false;
    last[a.id] = now(); alertCard(a.icon, nm(user), text, pf); return true;
  }
  window.EasyGamesStream = {
    actions: ACTS.map(a => ({ id: a.id, icon: a.icon, label: a.label, run: (u, pf) => run(a, u, pf) })),
    onEvent: (ev, pf) => UL.settings.live === 'off' ? false : UL.Live.event(ev, pf),
    defaults: {
      cooldown: 5, top: false,
      commands: [['klatschen', 'game:jubel'], ['schleim', 'game:schleim'], ['kakerlaken', 'game:kakerlaken'], ['ruhe', 'game:ruhe']],
      gifts: [
        { gift: 'Rose', icon: '🌹', action: 'game:jubel', label: 'Anfeuern' },
        { gift: 'Heart Me', icon: '💗', action: 'game:liebling', label: 'Sympathie +2' },
        { gift: 'Finger Heart', icon: '🫰', action: 'game:ruhe', label: 'Nerven beruhigen' },
        { gift: 'Rosa', icon: '🌸', action: 'game:kakerlaken', label: 'Kakerlaken' },
        { gift: 'Perfume', icon: '🧴', action: 'game:schleim', label: 'Schleim' },
        { gift: 'Doughnut', icon: '🍩', action: 'game:zeit', label: '+10 Sekunden' },
        { gift: 'Cap', icon: '🧢', action: 'game:spinne', label: 'Riesenspinne' },
        { gift: 'Hand Hearts', icon: '🫶', action: 'game:essen', label: 'Essen fürs Camp' },
        { gift: 'Confetti', icon: '🎊', action: 'game:sturm', label: 'Tropensturm' },
        { gift: 'Corgi', icon: '🐕', action: 'game:zoff', label: 'Zoff im Camp' },
        { gift: 'Money Gun', icon: '💸', action: 'game:stern', label: 'Stern geschenkt' },
        { gift: 'Galaxy', icon: '🌌', action: 'game:stern+game:jubel', label: 'Stern + Jubel' }
      ],
      likes: { every: 200, action: 'game:jubel', label: 'Anfeuern' }
    }
  };
})();
