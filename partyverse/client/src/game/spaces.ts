import * as THREE from 'three';
import type { SpaceKind } from '@shared/core/types';
import type { Board } from '@shared/board/types';
import { FONT } from '../render/materials';

export const SPACE: Record<SpaceKind, { color: number; name: string; desc: string }> = {
  start: { color: 0xffffff, name: 'Start', desc: 'Hier beginnt die Reise. 3 Glimmer.' },
  blue: { color: 0x2b8cff, name: 'Blaues Feld', desc: '3 Glimmer für dich.' },
  red: { color: 0xff3b4e, name: 'Rotes Feld', desc: 'Du verlierst 3 Glimmer.' },
  item: { color: 0x2fc26b, name: 'Gegenstandsfeld', desc: 'Du bekommst einen Gegenstand.' },
  event: { color: 0x19b39b, name: 'Ereignisfeld', desc: 'Hier passiert, was nur diese Welt kann.' },
  lucky: { color: 0x37d5ff, name: 'Glücksfeld', desc: 'Ein Rad voller Gewinne.' },
  unlucky: { color: 0x8c1c3a, name: 'Pechfeld', desc: 'Ein Rad voller Ärger.' },
  vs: { color: 0xff9d1f, name: 'Alle gegen alle', desc: 'Minispiel um einen Topf, in den alle einzahlen.' },
  villain: { color: 0x5a1fb0, name: 'Störfunk-Feld', desc: 'Graf Störfunk dreht an deinem Glück.' },
  bank: { color: 0xe6b800, name: 'Bank', desc: 'Vorbeigehen kostet 3 Glimmer, landen leert die ganze Bank.' },
  chaos: { color: 0xe83fc6, name: 'Chaosfeld', desc: 'Wer gibt wem was? Drei Räder entscheiden.' },
  shop: { color: 0xffc94d, name: 'Laden', desc: 'Kauf im Vorbeigehen Gegenstände.' },
  ghost: { color: 0xc9b8ff, name: 'Geist Flacker', desc: 'Stiehlt für dich Glimmer (umsonst) oder eine Krone (50).' },
  station: { color: 0x2ee6e6, name: 'Haltestelle', desc: 'Für 5 Glimmer zu einer anderen Station fahren.' },
  gate: { color: 0xa8703a, name: 'Tor', desc: '5 Glimmer oder ein Generalschlüssel öffnen den Weg.' },
};

/** Symbol je Feld – weiß auf Farbe, auch ohne Farbsehen unterscheidbar */
function draw(g: CanvasRenderingContext2D, k: SpaceKind): void {
  g.save();
  g.translate(128, 128);
  g.fillStyle = g.strokeStyle = '#fff';
  g.lineWidth = 18;
  g.lineJoin = g.lineCap = 'round';
  const txt = (s: string, f = 150, y = 8): void => { g.font = `700 ${f}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, y); };
  const poly = (p: number[][]): void => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x!, y!) : g.moveTo(x!, y!))); g.closePath(); };
  switch (k) {
    case 'blue': g.fillRect(-44, -11, 88, 22); g.fillRect(-11, -44, 22, 88); break;
    case 'red': g.fillRect(-46, -12, 92, 24); break;
    case 'item': g.strokeRect(-42, -20, 84, 62); g.strokeRect(-52, -46, 104, 26); g.beginPath(); g.moveTo(0, -46); g.lineTo(0, 42); g.stroke(); break;
    case 'event': txt('?', 170); break;
    case 'lucky': for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 2); g.beginPath(); g.arc(-17, -34, 20, 0, 7); g.arc(17, -34, 20, 0, 7); g.fill(); poly([[-34, -26], [34, -26], [0, 6]]); g.fill(); } break;
    case 'unlucky': poly([[18, -66], [-36, 10], [-4, 10], [-18, 66], [40, -14], [6, -14]]); g.fill(); break;
    case 'vs': txt('VS', 108); break;
    case 'villain': g.beginPath(); g.arc(0, 6, 40, 0.2, Math.PI - 0.2, false); g.stroke(); poly([[-62, -52], [-14, -28], [-52, -6]]); g.fill(); poly([[62, -52], [14, -28], [52, -6]]); g.fill(); break;
    case 'bank': g.beginPath(); g.arc(0, 0, 50, 0, 7); g.lineWidth = 14; g.stroke(); txt('G', 74, 6); break;
    case 'chaos': g.lineWidth = 16; g.beginPath(); for (let a = 0; a < 14; a += 0.2) g.lineTo(Math.cos(a) * a * 4, Math.sin(a) * a * 4); g.stroke(); break;
    case 'start': g.fillStyle = '#ff5f8f'; poly([[-26, -56], [48, -26], [-26, 6]]); g.fill(); g.fillRect(-40, -60, 14, 124); break;
    case 'shop': txt('★', 120); break;
    default: g.beginPath(); g.arc(0, 0, 26, 0, 7); g.fill();
  }
  g.restore();
}
const tops = new Map<SpaceKind, THREE.MeshStandardMaterial>();
function topMat(k: SpaceKind): THREE.MeshStandardMaterial {
  let m = tops.get(k);
  if (!m) {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d')!, col = new THREE.Color(SPACE[k].color);
    const q = g.createRadialGradient(128, 96, 10, 128, 128, 140);
    q.addColorStop(0, '#' + col.clone().lerp(new THREE.Color(0xffffff), 0.25).getHexString());
    q.addColorStop(1, '#' + col.getHexString());
    g.fillStyle = q;
    g.fillRect(0, 0, 256, 256);
    draw(g, k);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.userData.shared = true;
    m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.3, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.22 });
    m.userData.shared = true;
    tops.set(k, m);
  }
  return m;
}
export const NODE_R = 1.12;
const topGeo = new THREE.CircleGeometry(NODE_R * 0.86, 40).rotateX(-Math.PI / 2);
const rimGeo = new THREE.LatheGeometry([[0, 0.02], [NODE_R * 0.86, 0.13], [NODE_R * 0.9, 0.17], [NODE_R * 0.97, 0.17], [NODE_R, 0.13], [NODE_R * 1.03, -0.1]].map(([x, y]) => new THREE.Vector2(x, y)), 40);
const rimMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, side: THREE.DoubleSide });
for (const x of [topGeo, rimGeo, rimMat]) (x as { userData: Record<string, unknown> }).userData['shared'] = true;

/** Alle Felder eines Bretts; Arten können sich im Spiel ändern (Lava, Störfunk) */
export class Spaces {
  readonly root = new THREE.Group();
  private tops = new Map<SpaceKind, THREE.InstancedMesh>();
  private sig = '';
  constructor(private readonly b: Board) {
    const rim = new THREE.InstancedMesh(rimGeo, rimMat, b.nodes.length), m = new THREE.Matrix4();
    b.nodes.forEach((n, i) => rim.setMatrixAt(i, m.makeTranslation(n.x, n.y + 0.02, n.z)));
    rim.castShadow = rim.receiveShadow = true;
    this.root.add(rim);
    this.set({});
  }
  set(over: Record<number, SpaceKind>): void {
    const sig = JSON.stringify(over);
    if (sig === this.sig) return;
    this.sig = sig;
    for (const t of this.tops.values()) { t.removeFromParent(); t.dispose(); }
    this.tops.clear();
    const by = new Map<SpaceKind, number[]>();
    for (const n of this.b.nodes) { const k = over[n.id] ?? n.kind; by.set(k, [...(by.get(k) ?? []), n.id]); }
    const m = new THREE.Matrix4();
    for (const [k, ids] of by) {
      const im = new THREE.InstancedMesh(topGeo, topMat(k), ids.length);
      ids.forEach((id, i) => { const n = this.b.nodes[id]!; im.setMatrixAt(i, m.makeTranslation(n.x, n.y + 0.17, n.z)); });
      im.receiveShadow = true;
      this.tops.set(k, im);
      this.root.add(im);
    }
  }
}
export const spaceIcon = (k: SpaceKind): string => (topMat(k).map!.image as HTMLCanvasElement).toDataURL();
