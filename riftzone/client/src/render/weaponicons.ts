// HUD-Symbole der Waffen: fertige Bilder aus assets/icons (erzeugt mit scripts/weapon-icons/make.mjs aus den 3D-Modellen).
import { WEAPONS } from '../../../shared/src/items';

/** Bild-URL des Waffensymbols ('' für Gegenstände ohne Symbol). Die Seltenheit zeigt der Farbbalken am Platz. */
export function weaponIcon(id: number, _rarity = 0): string {
  return WEAPONS[id] ? `assets/icons/w${id}.webp` : '';
}
