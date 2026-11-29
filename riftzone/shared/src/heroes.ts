// Crossover-Helden: Figuren aus freien Welten (gemeinfreie Sagen, Romane, Mythen) mit je einer Spezialfähigkeit.
// Spielwelt: Die Risse der Riftzone reißen Helden aus anderen Welten herein. Jeder bringt eine Gabe aus seiner Welt mit.
// Wer kurz außer Gefecht ist, kann das „Riftecho“ rufen und die Gestalt eines anderen Helden annehmen.
// Held 0 ist der Riftläufer: das eigene Outfit aus dem Spind.

export const enum Ability {
  RiftShield = 0,
  ArrowLeap = 1,
  RoundTable = 2,
  Deduction = 3,
  CloudSomersault = 4,
  Bloodthirst = 5,
  PumpkinBomb = 6,
  HeroStrike = 7,
  BullCharge = 8,
  SoulScale = 9,
}

export interface HeroDef {
  id: number;
  name: string;
  /** Herkunftswelt (frei: gemeinfrei oder eigene Welt) */
  world: string;
  /** Outfit-Nummer des Modells (-1 = eigenes Outfit) */
  outfit: number;
  ability: Ability;
  abilityName: string;
  /** kurze Beschreibung für Spind, HUD und Anleitung */
  text: string;
  /** Abklingzeit in Sekunden */
  cd: number;
  /** Symbol für Knopf und HUD */
  icon: string;
  /** Akzentfarbe */
  color: number;
}

export const HEROES: readonly HeroDef[] = [
  { id: 0, name: 'Riftläufer', world: 'Riftzone', outfit: -1, ability: Ability.RiftShield, abilityName: 'Riftschild', text: '+30 Schild sofort.', cd: 30, icon: '🛡', color: 0x3ff2ff },
  { id: 1, name: 'Robin Hood', world: 'Englische Sage', outfit: 24, ability: Ability.ArrowLeap, abilityName: 'Pfeilsprung', text: 'Weiter Satz nach vorn, wie ein abgeschossener Pfeil.', cd: 9, icon: '🏹', color: 0x6fbf4a },
  { id: 2, name: 'König Artus', world: 'Artussage', outfit: 25, ability: Ability.RoundTable, abilityName: 'Tafelrunde', text: '+40 Schild für dich und dein Team im Umkreis von 15 m.', cd: 45, icon: '👑', color: 0xffd23f },
  { id: 3, name: 'Sherlock Holmes', world: 'Romane von A. C. Doyle', outfit: 26, ability: Ability.Deduction, abilityName: 'Deduktion', text: 'Zeigt 8 s lang alle Gegner im Umkreis von 80 m durch Wände.', cd: 35, icon: '🔍', color: 0xc8a070 },
  { id: 4, name: 'Sun Wukong', world: 'Die Reise nach Westen', outfit: 27, ability: Ability.CloudSomersault, abilityName: 'Wolkensalto', text: 'Schleudert dich hoch in die Luft, danach gleitest du.', cd: 30, icon: '☁', color: 0xffb02e },
  { id: 5, name: 'Graf Dracula', world: 'Roman von Bram Stoker', outfit: 28, ability: Ability.Bloodthirst, abilityName: 'Blutdurst', text: '8 s lang heilt dich die Hälfte deines Schadens.', cd: 40, icon: '🦇', color: 0xc0141c },
  { id: 6, name: 'Kopfloser Reiter', world: 'Sleepy Hollow (W. Irving)', outfit: 29, ability: Ability.PumpkinBomb, abilityName: 'Kürbisbombe', text: 'Wirft eine explodierende Kürbisbombe.', cd: 18, icon: '🎃', color: 0xff8a3d },
  { id: 7, name: 'Beowulf', world: 'Altenglisches Epos', outfit: 30, ability: Ability.HeroStrike, abilityName: 'Heldenhieb', text: 'Schockwelle: 30 Schaden und Rückstoß im Umkreis von 7 m, zerschlägt Bauteile.', cd: 30, icon: '⚔', color: 0xa8b3bf },
  { id: 8, name: 'Minotaurus', world: 'Griechische Sage', outfit: 31, ability: Ability.BullCharge, abilityName: 'Stieransturm', text: '1,2 s Sturmlauf: rammt Gegner (25 Schaden) und durchbricht Bauteile.', cd: 25, icon: '🐂', color: 0xa0401e },
  { id: 9, name: 'Anubis', world: 'Ägyptische Mythen', outfit: 32, ability: Ability.SoulScale, abilityName: 'Seelenwaage', text: 'Heilt dich und dein Team im Umkreis von 12 m um 40 LP.', cd: 45, icon: '⚖', color: 0xd9a84a },
];

/** Riftecho (Heldenwechsel im Match) */
export const SWAP_TIME = 2;
export const SWAP_CD = 60;
/** so lange darf man keinen Schaden genommen oder ausgeteilt haben */
export const SWAP_CALM = 5;

export const heroOfOutfit = (outfit: number): number => {
  const h = HEROES.find((x) => x.outfit === outfit);
  return h ? h.id : 0;
};

/** Outfit, das ein Spieler mit diesem Helden zeigt */
export const heroOutfit = (hero: number, own: number): number => {
  const o = HEROES[hero]?.outfit ?? -1;
  if (o >= 0) return o;
  // Riftläufer in einem Helden-Outfit: neutrales Outfit zeigen
  return heroOfOutfit(own) > 0 ? 0 : own;
};

/** Tempo-Faktor durch aktive Fähigkeit (Stieransturm) – gleich für Server und Vorhersage */
export const abilitySpeed = (p: { hero: number; abilT: number }): number => (p.abilT > 0 && HEROES[p.hero]?.ability === Ability.BullCharge ? 1.9 : 1);
