/* Leben und Schaden wie im Open-World-Krimi: Lebensleiste der Hauptfigur (lädt sich langsam bis zur Hälfte auf),
   K.O. mit Neustart in der Klinik (Rechnung, Zeit vergeht, Fahndung weg) und Fahrzeugschaden in Stufen:
   Rauch, schwarzer Rauch mit Feuer, nach ein paar Sekunden Brand die Explosion. Reine Logik (testbar). */

export const HP_MAX = 100;
/** bis hierhin heilt die Figur von selbst (darüber nur Essen, Klinik, Schlaf) */
export const HP_REGEN_TO = 60;
/** Fahrzeugschaden: ab hier Rauch, ab hier Feuer; so viele Sekunden brennt es, dann knallt es */
export const CAR_SMOKE = 45, CAR_FIRE = 80, BURN_TIME = 5;

export interface Body { hp: number; /** Sekunden seit dem letzten Treffer */ calm: number }
export const newBody = (): Body => ({ hp: HP_MAX, calm: 99 });
/** Schaden nehmen; true = K.O. */
export function hurt(b: Body, n: number) { if (b.hp <= 0) return false; b.hp = Math.max(0, b.hp - n); b.calm = 0; return b.hp <= 0; }
/** nach 6 s ohne Treffer heilt die Figur langsam (3 Punkte je Sekunde) bis HP_REGEN_TO */
export function regen(b: Body, dt: number) { b.calm += dt; if (b.hp > 0 && b.calm > 6 && b.hp < HP_REGEN_TO) b.hp = Math.min(HP_REGEN_TO, b.hp + dt * 3); }
export function heal(b: Body, n = HP_MAX) { b.hp = Math.min(HP_MAX, b.hp + n); }

/** Klinik-Rechnung nach dem K.O.: 50 € plus 10 % vom Ersparten, höchstens 400 €, nie mehr als vorhanden */
export function clinicBill(money: number) { return Math.max(0, Math.min(money, Math.min(400, 50 + Math.round(money * .1)))); }

export interface Wreck { dmg: number; burn: number; boom: boolean }
export const newWreck = (): Wreck => ({ dmg: 0, burn: 0, boom: false });
export type CarState = 'ok' | 'smoke' | 'fire' | 'boom';
/** Schaden am Auto; liefert den neuen Zustand */
export function carHit(w: Wreck, n: number): CarState { if (w.boom) return 'boom'; w.dmg = Math.min(100, w.dmg + n); return carState(w); }
export function carState(w: Wreck): CarState { return w.boom ? 'boom' : w.dmg >= CAR_FIRE ? 'fire' : w.dmg >= CAR_SMOKE ? 'smoke' : 'ok'; }
/** Brand läuft: true, sobald das Auto explodiert */
export function burnTick(w: Wreck, dt: number) { if (w.boom || w.dmg < CAR_FIRE) return false; w.burn += dt; if (w.burn >= BURN_TIME) { w.boom = true; return true; } return false; }
/** Explosionsschaden nach Abstand (m) */
export const blast = (d: number) => (d >= 9 ? 0 : Math.round(110 * (1 - d / 9)));
