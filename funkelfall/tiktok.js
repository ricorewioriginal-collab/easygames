'use strict';
/* FUNKELFALL × TikTok LIVE: eigene Aktionen für die TikTok-Steuerung (../stream-tiktok.js, Schema in ../TIKTOK-SPIELE.md).
   Die Wirkung im Spiel steckt in funkelfall-src/src/game/live.js; hier stehen nur Liste, Wartezeiten und die empfohlene Belegung.
   Ohne TikTok passiert nichts. */
(() => {
  // id, Symbol, Name, Wartezeit in Sekunden
  const ACTS = [
    ['funken', '✨', '10 Funken schenken', 2], ['regen', '🌠', 'Funkenregen (50 Funken)', 15], ['herz', '❤️', 'Ein Herz schenken', 5], ['schild', '🛡️', 'Schild für einen Treffer', 15], ['puls', '💫', 'Riesenpuls: Gegner betäuben', 15],
    ['hopsa', '🟣', 'Zuschauer hüpft als Hopsa ins Level', 3], ['flatter', '🦇', 'Zuschauer kommt als Flatter', 5], ['rollo', '🐞', 'Zuschauer rollt als Rollo an', 10], ['bande', '👾', 'Bande: fünf Hopsas', 30],
    ['sprung', '🚀', 'In die Luft katapultieren', 8], ['wind', '🌬️', 'Windstoß', 8], ['zeitlupe', '🐌', 'Zeitlupe (6 s)', 20], ['nacht', '🌙', 'Licht aus (12 s)', 40], ['riese', '🍄', 'Riesenfigur (14 s)', 25], ['feuerwerk', '🎆', 'Feuerwerk', 10]
  ];
  const last = {}, G = (gift, icon, id, label) => ({ gift, icon, action: 'game:' + id, label });
  const run = (id, icon, cd) => (user, pf) => { const g = window.FUNKELFALL, now = Date.now(); if (!g || !g.live || now - (last[id] || 0) < cd * 1000) return false; if (!g.live.run(id, icon, user, pf)) return false; last[id] = now; return true; };
  window.EasyGamesStream = {
    actions: ACTS.map(([id, icon, label, cd]) => ({ id, icon, label, run: run(id, icon, cd) })),
    defaults: {
      cooldown: 6,
      commands: [['hopsa', 'game:hopsa'], ['flatter', 'game:flatter'], ['rollo', 'game:rollo'], ['wind', 'game:wind'], ['sprung', 'game:sprung'], ['nacht', 'game:nacht'], ['herz', 'game:herz']],
      gifts: [G('Rose', '🌹', 'hopsa', 'Du hüpfst als Hopsa ins Level'), G('Finger Heart', '🫰', 'herz', 'Ein Herz'), G('Doughnut', '🍩', 'schild', 'Schild'), G('Rosa', '🌸', 'flatter', 'Du flatterst mit'), G('Perfume', '🧴', 'wind', 'Windstoß'),
        G('Hand Hearts', '🫶', 'regen', 'Funkenregen'), G('Cap', '🧢', 'riese', 'Riesenfigur'), G('Paper Crane', '🕊️', 'sprung', 'Ab in die Luft'), G('Confetti', '🎊', 'feuerwerk', 'Feuerwerk'), G('Corgi', '🐕', 'rollo', 'Du rollst als Rollo an'),
        G('Swan', '🦢', 'zeitlupe', 'Zeitlupe'), G('Money Gun', '💸', 'puls', 'Riesenpuls'), G('Galaxy', '🌌', 'nacht', 'Licht aus'), G('Lion', '🦁', 'bande', 'Eine ganze Bande'), { gift: 'Universe', icon: '🪐', action: 'game:bande+game:nacht+game:feuerwerk', label: 'Alles auf einmal' }],
      likes: { every: 150, action: 'game:funken', label: '10 Funken' }
    }
  };
})();
