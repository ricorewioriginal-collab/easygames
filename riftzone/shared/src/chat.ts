// Schnellchat: feste Sprüche fürs Team (keine freie Texteingabe, daher ohne Moderation und in jeder Lage schnell).
export const CHAT = [
  { icon: '👣', text: 'Folgt mir!' },
  { icon: '🆘', text: 'Ich brauche Hilfe!' },
  { icon: '⚠️', text: 'Achtung, Gegner!' },
  { icon: '🌀', text: 'Ab in die Zone!' },
  { icon: '🎒', text: 'Hier liegt Beute' },
  { icon: '🚙', text: 'Steigt ein!' },
  { icon: '👍', text: 'Alles klar' },
  { icon: '💙', text: 'Danke!' },
] as const;
/** Sprüche, bei denen Bots im Team zum Rufer kommen */
export const CHAT_RALLY: readonly number[] = [0, 1, 5];
/** Mindestabstand zwischen zwei Sprüchen (Sekunden) */
export const CHAT_GAP = 1.5;
/** Reichweite am Treffpunkt, wo alle mitlesen */
export const CHAT_NEAR = 60;
