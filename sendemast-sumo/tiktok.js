'use strict';
/* WUCHTKRONE × TikTok LIVE: eigene Aktionen für die TikTok-Steuerung (../stream-tiktok.js, Schema in ../TIKTOK-SPIELE.md).
   Die Wirkung im Ring steckt in sendemast-sumo-src/src/game/live.js; hier stehen nur Liste, Wartezeiten und die empfohlene Belegung.
   Ohne TikTok passiert nichts. */
(() => {
  // id, Symbol, Name, Wartezeit in Sekunden
  const ACTS = [
    ['ringer', '🤼', 'Zuschauer springt als Ringer in den Ring', 4], ['wucht', '⚡', '35 Wucht schenken', 2], ['voll', '🔥', 'Wucht ganz füllen', 15], ['schild', '🛡️', 'Schild (6 s)', 12], ['mega', '🍙', 'Riesenringer (8 s)', 20], ['turbo', '👟', 'Turbo (7 s)', 12], ['herz', '❤️', 'Ein Leben schenken (Ansturm und Wächter)', 10], ['gaben', '🎁', 'Vier Gaben fallen in den Ring', 15],
    ['blitz', '🌩️', 'Vier Blitze', 12], ['sterne', '🌠', 'Sternenregen', 15], ['glut', '🌋', 'Glutfontäne unter dem Streamer', 8], ['beben', '💥', 'Der Ring bebt', 10], ['wind', '🌬️', 'Sturmböe', 10], ['eis', '❄️', 'Gegner einfrieren (2 s)', 15], ['glatt', '🧊', 'Spiegelglatter Ring (10 s)', 25], ['zwerge', '🐭', 'Gegner schrumpfen (10 s)', 25], ['feuerwerk', '🎆', 'Feuerwerk', 10]
  ];
  const last = {}, G = (gift, icon, id, label) => ({ gift, icon, action: 'game:' + id, label });
  const run = (id, icon, cd) => (user, pf) => { const g = window.WUCHTKRONE, now = Date.now(); if (!g || !g.live || now - (last[id] || 0) < cd * 1000) return false; if (!g.live.run(id, icon, user, pf)) return false; last[id] = now; return true; };
  window.EasyGamesStream = {
    actions: ACTS.map(([id, icon, label, cd]) => ({ id, icon, label, run: run(id, icon, cd) })),
    defaults: {
      cooldown: 6,
      commands: [['ringer', 'game:ringer'], ['wucht', 'game:wucht'], ['wind', 'game:wind'], ['blitz', 'game:blitz'], ['gaben', 'game:gaben'], ['schild', 'game:schild']],
      gifts: [G('Rose', '🌹', 'ringer', 'Du springst in den Ring'), G('Finger Heart', '🫰', 'wucht', '35 Wucht'), G('Doughnut', '🍩', 'schild', 'Schild'), G('Rosa', '🌸', 'wind', 'Sturmböe'), G('Perfume', '🧴', 'turbo', 'Turbo'),
        G('Hand Hearts', '🫶', 'voll', 'Volle Wucht'), G('Cap', '🧢', 'mega', 'Riesenringer'), G('Paper Crane', '🕊️', 'gaben', 'Gabenregen'), G('Confetti', '🎊', 'feuerwerk', 'Feuerwerk'), G('Corgi', '🐕', 'zwerge', 'Gegner schrumpfen'),
        G('Swan', '🦢', 'eis', 'Gegner einfrieren'), G('Money Gun', '💸', 'glatt', 'Spiegelglatter Ring'), G('Galaxy', '🌌', 'sterne', 'Sternenregen'), G('Lion', '🦁', 'beben', 'Der Ring bebt'), { gift: 'Universe', icon: '🪐', action: 'game:sterne+game:blitz+game:beben+game:feuerwerk', label: 'Alles auf einmal' }],
      likes: { every: 150, action: 'game:wucht', label: '35 Wucht' }
    }
  };
})();
