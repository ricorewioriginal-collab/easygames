// Die Figuren von Lumenau (eigene Erfindungen) mit ihrem Aussehen für die 3D-Szenen und Porträts.
export interface Look {
  skin: string;
  hair: string;
  hairStyle: 'short' | 'bob' | 'bun' | 'braids' | 'bald' | 'curly' | 'long' | 'none';
  top: string;
  bottom: string;
  shoes?: string;
  coat?: string;
  hat?: 'helmet' | 'straw' | 'captain' | 'chef' | 'pilot' | 'beanie';
  hatColor?: string;
  glasses?: boolean;
  beard?: string;
  scarf?: string;
  apron?: string;
  tie?: string;
  scale?: number;
  robot?: boolean;
}
export interface Actor {
  name: string;
  role: string;
  look: Look;
  /** Stimmlage für die Sprechlaute und die Sprachausgabe (1 = normal). */
  pitch: number;
}
export const CAST: Record<string, Actor> = {
  lotte: { name: 'Lotte Lindner', role: 'Stadtschreiberin', pitch: 1.15, look: { skin: '#f0c39a', hair: '#7a3b1e', hairStyle: 'bun', top: '#2f6f8f', bottom: '#27405a', scarf: '#f2a03d', glasses: true } },
  kalle: { name: 'Kalle Klotz', role: 'Bauleiter', pitch: 0.7, look: { skin: '#e3a977', hair: '#5a3a22', hairStyle: 'short', top: '#e0652b', bottom: '#3c4a5c', hat: 'helmet', hatColor: '#ffcf3f', beard: '#5a3a22', scale: 1.12 } },
  frieda: { name: 'Frieda Feld', role: 'Bäuerin', pitch: 1.05, look: { skin: '#c98d5e', hair: '#d9a441', hairStyle: 'braids', top: '#c8433a', bottom: '#4a6fa5', hat: 'straw', hatColor: '#ecc86a' } },
  emil: { name: 'Emil Eckstein', role: 'Bäcker und Händler', pitch: 0.85, look: { skin: '#f4cfae', hair: '#c9c2b8', hairStyle: 'short', top: '#fbf7ee', bottom: '#59616b', hat: 'chef', hatColor: '#ffffff', beard: '#c9c2b8', apron: '#ffffff', scale: 1.04 } },
  mia: { name: 'Mia Möwe', role: 'Hafenmeisterin', pitch: 1, look: { skin: '#8a5a3c', hair: '#1d1a1f', hairStyle: 'curly', top: '#173a5e', bottom: '#e9e4d8', hat: 'captain', hatColor: '#ffffff' } },
  paul: { name: 'Paul Propeller', role: 'Pilot', pitch: 0.9, look: { skin: '#edb98a', hair: '#30241c', hairStyle: 'short', top: '#7a4a2a', bottom: '#4b4f3c', hat: 'pilot', hatColor: '#6b4226', scarf: '#f5f1e6' } },
  juno: { name: 'Juno Quist', role: 'Erfinderin, 14', pitch: 1.35, look: { skin: '#d79c6c', hair: '#2ab3a6', hairStyle: 'bob', top: '#ffb52e', bottom: '#3b4a7a', scale: 0.84 } },
  glimm: { name: 'Glimm', role: 'Junos Roboter', pitch: 1.9, look: { skin: '#e8eef3', hair: '#e8eef3', hairStyle: 'none', top: '#e8eef3', bottom: '#8fa3b3', robot: true, scale: 0.62 } },
  nour: { name: 'Prof. Samir Nour', role: 'Sternenkundler', pitch: 0.8, look: { skin: '#a8713f', hair: '#eceae6', hairStyle: 'curly', top: '#4d3b78', bottom: '#2e2a3a', coat: '#4d3b78', beard: '#eceae6', glasses: true } },
  grau: { name: 'Konrad Grau', role: 'Graustein AG', pitch: 0.65, look: { skin: '#e9c5a5', hair: '#8b9097', hairStyle: 'short', top: '#3a3f47', bottom: '#2a2e35', coat: '#3a3f47', tie: '#8f2f3b', scale: 1.08 } },
  ada: { name: 'Ada', role: 'Deine Großmutter', pitch: 0.95, look: { skin: '#eebd96', hair: '#f1efea', hairStyle: 'bun', top: '#c9a24a', bottom: '#6b5a7e', scarf: '#e7e1f2' } },
  du: { name: 'Du', role: 'Bürgermeisteramt', pitch: 1.1, look: { skin: '#e0a877', hair: '#4a2c1a', hairStyle: 'curly', top: '#ff7a59', bottom: '#30475e', scarf: '#ffd76a' } },
};
export const AVATAR_LOOKS: Look[] = [
  CAST.du!.look,
  { skin: '#f3cba7', hair: '#e0b04a', hairStyle: 'long', top: '#4aa8d8', bottom: '#3b3f56', scarf: '#ffffff' },
  { skin: '#8b5a3a', hair: '#17141a', hairStyle: 'short', top: '#36b37e', bottom: '#263238', glasses: true },
  { skin: '#d99b6a', hair: '#8e2f4a', hairStyle: 'bob', top: '#b86bd6', bottom: '#4a3a5e' },
  { skin: '#f0c39a', hair: '#3a2a20', hairStyle: 'short', top: '#f2c230', bottom: '#5a4634', beard: '#3a2a20', hat: 'beanie', hatColor: '#c0392b' },
  { skin: '#6f452c', hair: '#0f0d10', hairStyle: 'braids', top: '#ff5f7a', bottom: '#2f3c5a' },
  { skin: '#e9c5a5', hair: '#c9c2b8', hairStyle: 'bun', top: '#5f8f6b', bottom: '#6b5a4a', glasses: true, scarf: '#d9e8dc' },
  { skin: '#e8eef3', hair: '#e8eef3', hairStyle: 'none', top: '#9fd8ff', bottom: '#5b7a93', robot: true, scale: 0.85 },
];
