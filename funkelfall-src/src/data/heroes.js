// Die vier Helden des Originals mit ihren Staerken; Anzuege sind reine Farbvarianten (h = Farbdrehung, s = Saettigung, v = Helligkeit).
export const HEROES = [
  { id: 'kiko', name: 'Kiko', color: '#1fc7c4', speed: 6.6, jump: 1, pulse: 3.9, cd: 1.4, de: 'Der Sternenwächter. Sein Sternenpuls reicht am weitesten.', en: 'The star guardian. His star pulse reaches farthest.', p: 'Großer Puls', pe: 'Wide pulse' },
  { id: 'mira', name: 'Mira', color: '#a98cf0', speed: 6.4, jump: 1.05, pulse: 3.1, cd: 1.4, glide: true, de: 'Die Mondhüterin springt höher und gleitet mit ihren Ohren, wenn du SPRUNG hältst.', en: 'The moon keeper jumps higher and glides on her ears while you hold JUMP.', p: 'Gleiten', pe: 'Glide' },
  { id: 'boro', name: 'Boro', color: '#f0a53a', speed: 6.4, jump: 1, pulse: 3.4, cd: 1.6, shield: 1, wave: 1.5, de: 'Der Felsenfreund. Sein Schild fängt einen Treffer ab, sein Stampfer bebt weiter.', en: 'The rock friend. His shield absorbs one hit and his pound shakes a wider area.', p: 'Schild + Beben', pe: 'Shield + quake' },
  { id: 'lumi', name: 'Lumi', color: '#ff7d9c', speed: 7.0, jump: 1, pulse: 3.1, cd: 1.0, dash: 2, de: 'Die Morgenbotin läuft am schnellsten und kann in der Luft zweimal sprinten.', en: 'The dawn messenger runs fastest and can dash twice in the air.', p: 'Doppelsprint', pe: 'Double dash' },
];
export const hero = id => HEROES.find(h => h.id === id) || HEROES[0];
export const SKINS = [
  { id: 0, de: 'Original', en: 'Original', cost: 0, h: 0, s: 1, v: 1 },
  { id: 1, de: 'Morgenrot', en: 'Sunrise', cost: 300, h: .42, s: 1.05, v: 1 },
  { id: 2, de: 'Waldgeist', en: 'Forest spirit', cost: 600, h: -.18, s: 1, v: .95 },
  { id: 3, de: 'Mitternacht', en: 'Midnight', cost: 1000, h: .14, s: .8, v: .5 },
  { id: 4, de: 'Zuckerwatte', en: 'Cotton candy', cost: 1500, h: .28, s: .62, v: 1.18 },
  { id: 5, de: 'Goldstern', en: 'Gold star', cost: 2500, h: 0, s: 1, v: 1, gold: 1 },
];
