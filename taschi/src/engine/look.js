// Eigener Look je Gebiet: Licht, Farbabstimmung, Horizont, Pflanzenarten,
// Gras, Felsen, Kleinteile am Boden und Schwebeteilchen. Alles, was ein Gebiet
// optisch einmalig macht, steht hier an einer Stelle (0–15 Gebiete, 16 Gipfel).
// Aufbau: sky/region-map/battle-scene/post lesen daraus, die Spielregeln nicht.

// pal: abweichende Grundfarben gegenüber regions.js
// grade: Farbabstimmung in post.js (Welt); sun/amb: Licht in sky.js
// ground: Bodenstil im Gelände-Shader; trees: Baumart des Layouts → Aussehen
// grass: Stil des hohen Grases; decor: Kleinteile [Art, Anzahl]; motes: Schwebeteilchen
export const LOOKS = [
  { id: 'moostal', horizon: 'hills', ground: 'meadow', leaf: 0x5fa845, leaf2: 0x9bd05a, trees: { oak: 'apple' }, bush: 'berry', rock: 'mossy', grass: 'meadow', tip: 0xb6e86a,
    decor: [['daisy', 260], ['log', 26], ['clover', 200]], motes: 'pollen', sun: 0xfff0cf, amb: 0xdcefff, grade: { sat: 1.1, contrast: 1.06, gain: [1.02, 1.0, 0.95], lift: [0, 0.006, 0.014] }, birds: true },
  { id: 'korallkueste', horizon: 'islands', ground: 'sand', leaf: 0x5fb35a, leaf2: 0xa9dc62, trees: { oak: 'hibiscus' }, bush: 'hibiscus', rock: 'reef', grass: 'dune', tip: 0xf2e6a0,
    decor: [['shell', 240], ['starfish', 90], ['driftwood', 34]], motes: 'spray', sun: 0xfff6dc, amb: 0xc9f0ff, grade: { sat: 1.14, contrast: 1.05, gain: [1.02, 1.01, 0.99], lift: [0, 0.01, 0.02] }, birds: true },
  { id: 'funkenfeld', ambience: 'plains', horizon: 'windfarm', ground: 'field', leaf: 0x86ab3e, leaf2: 0xd0d455, trees: { oak: 'poplar', pine: 'poplar' }, bush: 'round', rock: 'boulder', grass: 'wheat', tip: 0xffdf7a,
    decor: [['haybale', 40], ['poppy', 260], ['cable', 40]], motes: 'sparks', sun: 0xffeec2, amb: 0xe6ecff, grade: { sat: 1.08, contrast: 1.08, gain: [1.04, 1.01, 0.92], lift: [0.004, 0.002, 0.01] } },
  { id: 'bluetenhain', horizon: 'pagoda', ground: 'meadow', leaf: 0x6cb06a, leaf2: 0xb6e092, blossom: 0xf7a8c8, trees: { oak: 'maple' }, bush: 'azalea', rock: 'zen', grass: 'flower', tip: 0xffc6dc,
    decor: [['petalpile', 240], ['stonelamp', 30], ['tulip', 220]], motes: 'petals', sun: 0xfff0e2, amb: 0xffe6f2, grade: { sat: 1.08, contrast: 1.03, gain: [1.04, 0.99, 1.0], lift: [0.014, 0.004, 0.014] } },
  { id: 'kaeferwald', horizon: 'treeline', ground: 'moss', leaf: 0x3f8a45, leaf2: 0x7fbe52, trees: { mushroom: 'glowshroom', oak: 'oldoak' }, bush: 'fern', rock: 'mossy', grass: 'fern', tip: 0xa6e05a,
    decor: [['shroom', 260], ['log', 60], ['fernlet', 260]], motes: 'spores', sun: 0xf4ffc8, amb: 0xbfe2cc, grade: { sat: 0.94, contrast: 1.12, gain: [1.0, 0.98, 0.94], lift: [0, 0.01, 0.006] }, mist: 0.35 },
  { id: 'sturmklippe', ambience: 'storm', horizon: 'seastacks', ground: 'heath', leaf: 0x4e8560, leaf2: 0x8db27a, trees: { pine: 'windpine' }, bush: 'heather', rock: 'slate', grass: 'dune', tip: 0xd9e6b8,
    decor: [['heather', 300], ['cairn', 36], ['feather', 90]], motes: 'wind', sun: 0xeaf2ff, amb: 0xc4d8ee, grade: { sat: 0.98, contrast: 1.12, gain: [0.97, 1.0, 1.05], lift: [0, 0.006, 0.02] }, birds: true },
  { id: 'glutland', horizon: 'volcanoes', ground: 'lava', leaf: 0x7a4a32, leaf2: 0xc8702e, trees: { dead: 'ember' }, bush: 'dry', rock: 'basalt', grass: 'ember', tip: 0xff8a3a,
    decor: [['cinder', 260], ['vent', 34], ['obsidian', 120]], motes: 'embers', sun: 0xffdcb4, amb: 0xd8c4c4, grade: { sat: 1.04, contrast: 1.16, gain: [1.04, 0.98, 0.94], lift: [0.012, 0.002, 0.006] }, pal: { grass: 0x6e5f56, grass2: 0x85705e, dirt: 0x55443e, cobble: 0x7a6a64, fog: 0xc09a88, sky: [0x9a6a62, 0xf0c49a] } },
  { id: 'sternenau', horizon: 'nighthills', ground: 'meadow', leaf: 0x4f8f86, leaf2: 0x8fd0b8, blossom: 0xb8a2f4, trees: { oak: 'startree' }, bush: 'moonbush', rock: 'moon', grass: 'glow', tip: 0x9ff0ff,
    decor: [['glowflower', 300], ['moonstone', 90], ['daisy', 120]], motes: 'fireflies', sun: 0xcfd6ff, amb: 0xc6c4f4, grade: { sat: 1.12, contrast: 1.06, gain: [0.98, 0.99, 1.08], lift: [0.012, 0.008, 0.036] }, aurora: 0.55, moon: 1 },
  { id: 'nebelmoor', horizon: 'mire', ground: 'mud', leaf: 0x57754a, leaf2: 0x9aa65e, trees: { dead: 'gnarled' }, bush: 'reedbush', rock: 'mossy', grass: 'reed', tip: 0xc8c07a,
    decor: [['shroom', 160], ['reedlet', 260], ['willowisp', 70]], motes: 'wisps', sun: 0xe6f0dc, amb: 0xb8cac8, grade: { sat: 0.9, contrast: 1.06, gain: [0.97, 1.02, 0.98], lift: [0.008, 0.014, 0.016] }, mist: 1 },
  { id: 'frosttal', ambience: 'snow', horizon: 'alps', ground: 'snow', leaf: 0x3f7a70, leaf2: 0xcfe8ee, trees: {}, bush: 'snowbush', rock: 'ice', grass: 'frost', tip: 0xf4fbff,
    decor: [['icespike', 180], ['snowball', 160], ['snowlamp', 24]], motes: 'glitter', sun: 0xfff0da, amb: 0xd2e2fb, grade: { sat: 1.06, contrast: 1.1, gain: [1.03, 1.03, 1.05], lift: [0, 0.006, 0.022] }, aurora: 0.35 },
  { id: 'wipfelreich', ambience: 'jungle', horizon: 'canopy', ground: 'moss', leaf: 0x3f9a3c, leaf2: 0xa4dc4a, trees: { pine: 'bamboo', oak: 'jungle' }, bush: 'bigleaf', rock: 'mossy', grass: 'jungle', tip: 0xd8f56a,
    decor: [['fernlet', 280], ['orchid', 200], ['root', 60]], motes: 'leaves', sun: 0xfbffcf, amb: 0xcdeccd, grade: { sat: 0.96, contrast: 1.1, gain: [1.03, 0.99, 0.94], lift: [0, 0.01, 0.004] }, mist: 0.25, birds: true },
  { id: 'donnersteppe', ambience: 'savanna', horizon: 'savanna', ground: 'dry', leaf: 0x7d8f38, leaf2: 0xc8b84a, trees: { acacia: 'acacia' }, bush: 'dry', rock: 'termite', grass: 'savanna', tip: 0xf0cf6a,
    decor: [['bone', 60], ['drygrass', 320], ['pebbles', 200]], motes: 'dust', sun: 0xffe0a4, amb: 0xdcd4f0, grade: { sat: 1.06, contrast: 1.12, gain: [1.05, 0.99, 0.9], lift: [0.01, 0.002, 0.016] }, birds: true },
  { id: 'kristallberg', ambience: 'crystal', horizon: 'crystals', ground: 'crystal', leaf: 0x4f9a96, leaf2: 0x9a8ae0, trees: { pine: 'crystalpine' }, bush: 'crystalbush', rock: 'geode', grass: 'crystal', tip: 0xb8a0ff,
    decor: [['shard', 280], ['moonstone', 80], ['pebbles', 120]], motes: 'glitter', sun: 0xfff2ea, amb: 0xdcd8f2, grade: { sat: 1.08, contrast: 1.1, gain: [1.0, 1.0, 1.02], lift: [0.006, 0.002, 0.016] }, pal: { grass: 0x7fb0a4, grass2: 0xa6cdb8, dirt: 0xb0a0a8, cobble: 0xb8b2cc } },
  { id: 'mondbucht', ambience: 'nightsea', horizon: 'moonbay', ground: 'sand', leaf: 0x3f8a92, leaf2: 0x7fd6d0, trees: { oak: 'lanterntree' }, bush: 'moonbush', rock: 'reef', grass: 'glow', tip: 0x8fd0ff,
    decor: [['glowshell', 240], ['starfish', 80], ['jelly', 60]], motes: 'fireflies', sun: 0xc2d2ff, amb: 0xaab8f0, grade: { sat: 1.1, contrast: 1.08, gain: [0.95, 0.99, 1.1], lift: [0.004, 0.01, 0.04] }, moon: 1.6 },
  { id: 'sonnenhoehe', ambience: 'savanna', horizon: 'mesas', ground: 'redrock', leaf: 0x8f9a3e, leaf2: 0xd6b84a, trees: { acacia: 'joshua' }, bush: 'aloe', rock: 'strata', grass: 'desert', tip: 0xffd07a,
    decor: [['pot', 44], ['desertflower', 200], ['pebbles', 260]], motes: 'dust', sun: 0xffe6b0, amb: 0xf2dcd8, grade: { sat: 1.1, contrast: 1.12, gain: [1.06, 0.99, 0.9], lift: [0.012, 0.002, 0.012] }, birds: true },
  { id: 'himmelskrone', ambience: 'sky', horizon: 'skyisles', ground: 'meadow', leaf: 0x86cfa0, leaf2: 0xd8f4c0, blossom: 0xffd8e8, trees: { oak: 'cloudtree' }, bush: 'cloudbush', rock: 'marble', grass: 'sky', tip: 0xffffff,
    decor: [['feather', 160], ['cloudpuff', 60], ['goldflower', 260]], motes: 'feathers', sun: 0xfff4d8, amb: 0xdce8ff, grade: { sat: 1.08, contrast: 1.03, gain: [1.02, 1.0, 1.01], lift: [0.012, 0.01, 0.022] }, birds: true },
  { id: 'sternengipfel', ambience: 'sky', horizon: 'summit', ground: 'crystal', leaf: 0x8a8ad0, leaf2: 0xd0c8ff, trees: {}, bush: 'moonbush', rock: 'marble', grass: 'crystal', tip: 0xffe6a0,
    decor: [['shard', 160], ['moonstone', 120]], motes: 'fireflies', sun: 0xffe8d0, amb: 0xd0c8ff, grade: { sat: 1.12, contrast: 1.08, gain: [1.02, 0.98, 1.06], lift: [0.012, 0.004, 0.03] }, aurora: 1, moon: 1.2 }
];
// Natürliche Farben: kräftige Töne dämpfen, Gelbgrün Richtung Oliv – passend zu echten Menschen und Tieren
export function natural(c, k = 0.62) {   // ohne three.js, damit die Tests in Node laufen
  if (typeof c !== 'number') return c;
  const r = (c >> 16 & 255) / 255, g = (c >> 8 & 255) / 255, b = (c & 255) / 255, x = Math.max(r, g, b), n = Math.min(r, g, b), d = x - n; let l = (x + n) / 2, h = 0, s = 0;
  if (d > 1e-5) { s = l > 0.5 ? d / (2 - x - n) : d / (x + n); h = (x === r ? (g - b) / d + (g < b ? 6 : 0) : x === g ? (b - r) / d + 2 : (r - g) / d + 4) / 6; }
  const gr = h > 0.16 && h < 0.42; if (gr) h += (0.235 - h) * 0.35; s *= gr ? k * 0.86 : k; l *= l > 0.8 ? 1 : gr ? 0.84 : 0.93;
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q, f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return Math.round(f(h + 1 / 3) * 255) << 16 | Math.round(f(h) * 255) << 8 | Math.round(f(h - 1 / 3) * 255);
}
for (const L of LOOKS) { for (const k of ['leaf', 'leaf2', 'tip', 'blossom']) if (L[k] != null) L[k] = natural(L[k], k === 'blossom' ? 0.8 : 0.66); if (L.pal) for (const k in L.pal) if (typeof L.pal[k] === 'number') L.pal[k] = natural(L.pal[k], 0.8); if (L.grade) L.grade.sat *= 0.93; }
export const lookOf = (r) => LOOKS[Math.max(0, Math.min(16, r | 0))];
