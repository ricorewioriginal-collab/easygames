import * as THREE from 'three';

/** Gemalte Bodenmuster (Canvas, werden zwischengespeichert) */
export type Pattern = 'checker' | 'planks' | 'grass' | 'sand' | 'ice' | 'tiles' | 'stripes' | 'metal' | 'dirt' | 'carpet' | 'stone';
const cache = new Map<string, THREE.CanvasTexture>();
const css = (c: number): string => '#' + c.toString(16).padStart(6, '0');
export function pattern(p: Pattern, a: number, b: number, rx: number, ry = rx): THREE.CanvasTexture {
  const key = [p, a, b, rx, ry].join();
  let t = cache.get(key);
  if (t) return t;
  const c = document.createElement('canvas'), N = 512;
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  g.fillStyle = css(a);
  g.fillRect(0, 0, N, N);
  g.fillStyle = g.strokeStyle = css(b);
  const blob = (n: number, r: number, al: number): void => { g.globalAlpha = al; for (let i = 0; i < n; i++) { const x = Math.random() * N, y = Math.random() * N, q = r * (0.5 + Math.random()); for (const dx of [-N, 0, N]) for (const dy of [-N, 0, N]) { g.beginPath(); g.ellipse(x + dx, y + dy, q, q * 0.7, i, 0, 7); g.fill(); } } g.globalAlpha = 1; };
  switch (p) {
    case 'checker': g.fillRect(0, 0, N / 2, N / 2); g.fillRect(N / 2, N / 2, N / 2, N / 2); break;
    case 'stripes': g.fillRect(0, 0, N / 2, N); break;
    case 'planks': g.lineWidth = 6; for (let i = 0; i < 4; i++) { g.globalAlpha = 0.18 * (i % 2); g.fillRect(0, i * 128, N, 128); g.globalAlpha = 1; g.strokeRect(-10, i * 128, N + 20, 128); const x = (i * 197) % N; g.beginPath(); g.moveTo(x, i * 128); g.lineTo(x, i * 128 + 128); g.stroke(); g.globalAlpha = 0.25; for (let k = 0; k < 5; k++) { g.lineWidth = 2; g.beginPath(); g.moveTo(0, i * 128 + 16 + k * 24); g.bezierCurveTo(170, i * 128 + 8 + k * 26, 340, i * 128 + 28 + k * 22, N, i * 128 + 16 + k * 24); g.stroke(); } g.globalAlpha = 1; g.lineWidth = 6; } break;
    case 'grass': blob(26, 60, 0.22); g.lineWidth = 3; for (let i = 0; i < 260; i++) { const x = Math.random() * N, y = Math.random() * N; g.globalAlpha = 0.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5, y - 12); g.stroke(); } g.globalAlpha = 1; break;
    case 'sand': blob(30, 50, 0.16); for (let i = 0; i < 900; i++) { g.globalAlpha = 0.35; g.fillRect(Math.random() * N, Math.random() * N, 3, 3); } g.globalAlpha = 1; break;
    case 'dirt': blob(40, 40, 0.25); for (let i = 0; i < 5; i++) { g.globalAlpha = 0.3; g.fillRect(0, i * 102 + 30, N, 34); } g.globalAlpha = 1; break;
    case 'ice': blob(10, 80, 0.25); g.lineWidth = 3; g.globalAlpha = 0.7; for (let i = 0; i < 12; i++) { const x = Math.random() * N, y = Math.random() * N; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - 0.5) * 220, y + (Math.random() - 0.5) * 220); g.stroke(); } g.globalAlpha = 1; break;
    case 'tiles': g.lineWidth = 10; g.strokeRect(0, 0, N, N); break;
    case 'stone': g.lineWidth = 10; for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { const o = i % 2 ? 64 : 0; g.globalAlpha = Math.random() * 0.22; g.fillRect(k * 128 + o, i * 128, 128, 128); g.globalAlpha = 0.8; g.strokeRect(k * 128 + o - (k === 3 && o ? 0 : 0), i * 128, 128, 128); if (o) g.strokeRect(-64, i * 128, 128, 128); } g.globalAlpha = 1; break;
    case 'metal': g.lineWidth = 6; g.strokeRect(0, 0, N, N); g.strokeRect(0, 0, N / 2, N / 2); g.strokeRect(N / 2, N / 2, N / 2, N / 2); for (const [x, y] of [[24, 24], [488, 24], [24, 488], [488, 488]]) { g.beginPath(); g.arc(x!, y!, 8, 0, 7); g.fill(); } break;
    case 'carpet': g.lineWidth = 14; for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { g.save(); g.translate(i * 128 + 64, k * 128 + 64); g.rotate(Math.PI / 4); g.strokeRect(-28, -28, 56, 56); g.restore(); } break;
  }
  t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 8;
  t.userData['shared'] = true;
  cache.set(key, t);
  return t;
}
