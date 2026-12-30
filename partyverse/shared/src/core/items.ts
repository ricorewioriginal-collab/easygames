import type { BuddyId, ItemId } from './types';

export interface ItemDef {
  name: string;
  icon: string;
  price: number;
  desc: string;
  /** Häufigkeit in Läden und auf Feldern (0 = nur Laden) */
  w: number;
  /** passiv: wird automatisch benutzt */
  passive?: boolean;
}
export const ITEMS: Record<ItemId, ItemDef> = {
  brause: { name: 'Turbo-Brause', icon: '🥤', price: 3, w: 10, desc: '+5 auf deinen nächsten Wurf.' },
  doppel: { name: 'Doppelwürfel', icon: '🎲', price: 5, w: 9, desc: 'Zwei Würfel. Pasch bringt 10 Glimmer extra.' },
  dreifach: { name: 'Dreifachwürfel', icon: '🎰', price: 10, w: 4, desc: 'Drei Würfel auf einmal. Pasch 20, Drilling 30 Glimmer extra.' },
  wunsch: { name: 'Wunschwürfel', icon: '🎯', price: 12, w: 4, desc: 'Du bestimmst die Zahl von 1 bis 10.' },
  kleber: { name: 'Klebewürfel', icon: '🍯', price: 3, w: 8, desc: 'Ein Gegner würfelt beim nächsten Mal nur 1 bis 3.' },
  portal: { name: 'Kronenportal', icon: '🌀', price: 25, w: 1, desc: 'Bringt dich direkt zur Krone.' },
  tausch: { name: 'Tauschbox', icon: '🔀', price: 7, w: 6, desc: 'Tauscht deinen Platz mit einem zufälligen Mitspieler.' },
  falle: { name: 'Glimmerfalle', icon: '🪤', price: 4, w: 7, desc: 'Leg sie auf dein Feld: Wer darauf landet, zahlt dir 10 Glimmer.' },
  handschuh: { name: 'Duellhandschuh', icon: '🥊', price: 7, w: 5, desc: 'Fordere jemanden zum Duell um bis zu 15 Glimmer.' },
  glocke: { name: 'Geisterglocke', icon: '🔔', price: 15, w: 2, desc: 'Ruft Geist Flacker, der für dich stiehlt.' },
  schluessel: { name: 'Generalschlüssel', icon: '🗝️', price: 3, w: 5, desc: 'Öffnet ein Tor, ohne zu bezahlen.', passive: true },
  magnet: { name: 'Kronenmagnet', icon: '🧲', price: 6, w: 4, desc: 'Schickt die Krone an einen anderen Ort.' },
  schild: { name: 'Schutzschirm', icon: '🛡️', price: 6, w: 5, desc: 'Wehrt den nächsten Diebstahl ab.' },
};
export const ITEM_IDS = Object.keys(ITEMS) as ItemId[];
export const isItemId = (v: unknown): v is ItemId => typeof v === 'string' && v in ITEMS;

export interface BuddyDef {
  name: string;
  icon: string;
  model: string;
  desc: string;
}
export const BUDDIES: Record<BuddyId, BuddyDef> = {
  summi: { name: 'Summi', icon: '🐝', model: 'bee', desc: 'Trägt dich ein Stück: 1 bis 4 Felder extra bei jedem Wurf.' },
  frosti: { name: 'Frosti', icon: '❄️', model: 'blob_yeti', desc: 'Handelt eiskalt: Kronen kosten die Hälfte.' },
  funki: { name: 'Funki', icon: '🐉', model: 'dragon_whelp', desc: 'Stibitzt jedem, den du überholst, 4 Glimmer.' },
  morchel: { name: 'Morchel', icon: '🍄', model: 'mushroom_king', desc: 'Schenkt dir vor jedem Zug einen Gegenstand.' },
  blechi: { name: 'Blechi', icon: '🤖', model: 'robot_large', desc: 'Druckt dir vor jedem Zug 5 Glimmer.' },
};
export const BUDDY_IDS = Object.keys(BUDDIES) as BuddyId[];

/** Eigene Würfel der acht Figuren: sechs Seiten, alle mit Durchschnitt um 5 – mal sicher, mal wild */
export const OWN_DICE: Record<string, { faces: number[]; name: string }> = {
  pip: { faces: [3, 4, 5, 6, 6, 7], name: 'Hüpfwürfel' },
  brumm: { faces: [4, 5, 5, 5, 6, 6], name: 'Steinwürfel' },
  lumi: { faces: [2, 3, 5, 6, 8, 8], name: 'Lichtwürfel' },
  zapp: { faces: [1, 1, 1, 9, 10, 10], name: 'Blitzwürfel' },
  mokka: { faces: [1, 3, 5, 7, 9, 9], name: 'Tüftelwürfel' },
  quirl: { faces: [2, 2, 4, 4, 10, 10], name: 'Zauberwürfel' },
  flora: { faces: [3, 3, 5, 5, 7, 8], name: 'Blütenwürfel' },
  vex: { faces: [0, 0, 6, 6, 10, 12], name: 'Geisterwürfel' },
};
