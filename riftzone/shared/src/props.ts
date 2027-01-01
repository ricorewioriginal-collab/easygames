// Möbel und Requisiten: Maße (halbe Ausdehnung) und Material. Modelle: client/src/render/props.ts
import { Mat } from './pieces';

export const enum Prop {
  Sofa = 40,
  Table = 41,
  Shelf = 42,
  Bed = 43,
  Fridge = 44,
  Cupboard = 45,
  Desk = 46,
  Locker = 47,
  Rack = 48,
  Machine = 49,
  Barrel = 50,
  Pallet = 51,
  HayRound = 52,
  Bench = 53,
  TrashCan = 54,
  Planter = 55,
  Hydrant = 56,
  Mailbox = 57,
  Sign = 58,
  Lamp = 59,
  Dumpster = 60,
  Hedge = 61,
  Vending = 62,
  CafeTable = 63,
  Barrier = 64,
  Sandbags = 65,
  Cart = 66,
  Campfire = 67,
  Tent = 68,
  Logs = 69,
  Boat = 70,
  Bench2 = 71,
  ZipPost = 72,
}

export interface PropDef {
  hx: number;
  hy: number;
  hz: number;
  mat: Mat;
}
const P = (hx: number, hy: number, hz: number, mat: Mat): PropDef => ({ hx, hy, hz, mat });

/** Grundausrichtung: Vorderseite nach −z */
export const PROP_DEFS: Record<number, PropDef> = {
  [Prop.Sofa]: P(1, 0.42, 0.45, Mat.Wood),
  [Prop.Table]: P(0.8, 0.39, 0.45, Mat.Wood),
  [Prop.Shelf]: P(0.7, 0.95, 0.2, Mat.Wood),
  [Prop.Bed]: P(0.75, 0.38, 1.05, Mat.Wood),
  [Prop.Fridge]: P(0.4, 0.95, 0.36, Mat.Metal),
  [Prop.Cupboard]: P(0.75, 0.48, 0.27, Mat.Wood),
  [Prop.Desk]: P(0.8, 0.4, 0.4, Mat.Wood),
  [Prop.Locker]: P(0.45, 0.95, 0.27, Mat.Metal),
  [Prop.Rack]: P(1.3, 1.15, 0.45, Mat.Metal),
  [Prop.Machine]: P(0.8, 0.75, 0.6, Mat.Metal),
  [Prop.Barrel]: P(0.36, 0.55, 0.36, Mat.Metal),
  [Prop.Pallet]: P(0.65, 0.5, 0.65, Mat.Wood),
  [Prop.HayRound]: P(0.85, 0.8, 0.75, Mat.Wood),
  [Prop.Bench]: P(0.9, 0.42, 0.3, Mat.Wood),
  [Prop.TrashCan]: P(0.3, 0.5, 0.3, Mat.Metal),
  [Prop.Planter]: P(0.75, 0.6, 0.45, Mat.Stone),
  [Prop.Hydrant]: P(0.2, 0.42, 0.2, Mat.Metal),
  [Prop.Mailbox]: P(0.22, 0.6, 0.25, Mat.Metal),
  [Prop.Sign]: P(0.09, 1.3, 0.09, Mat.Metal),
  [Prop.Lamp]: P(0.12, 2.4, 0.12, Mat.Metal),
  [Prop.Dumpster]: P(1.05, 0.65, 0.6, Mat.Metal),
  [Prop.Hedge]: P(1.3, 0.55, 0.38, Mat.Wood),
  [Prop.Vending]: P(0.5, 0.98, 0.42, Mat.Metal),
  [Prop.CafeTable]: P(0.5, 0.38, 0.5, Mat.Wood),
  [Prop.Barrier]: P(1, 0.45, 0.28, Mat.Stone),
  [Prop.Sandbags]: P(1.1, 0.45, 0.4, Mat.Stone),
  [Prop.Cart]: P(0.8, 0.6, 1.1, Mat.Wood),
  [Prop.Campfire]: P(0.45, 0.18, 0.45, Mat.Wood),
  [Prop.Tent]: P(1.2, 0.85, 1.5, Mat.Wood),
  [Prop.Logs]: P(1.2, 0.5, 0.55, Mat.Wood),
  [Prop.Boat]: P(0.8, 0.45, 2, Mat.Wood),
  [Prop.Bench2]: P(1, 0.62, 0.5, Mat.Metal),
  [Prop.ZipPost]: P(0.2, 2.7, 0.2, Mat.Metal),
};
/** Hier kann man sich verstecken */
export const isHideout = (style: number): boolean => style === Prop.HayRound || style === Prop.Dumpster;
export const isPropModel = (style: number): boolean => style in PROP_DEFS;
