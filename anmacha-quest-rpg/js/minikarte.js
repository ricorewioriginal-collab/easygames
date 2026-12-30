// Minikarte oben rechts im Feld: dreht sich mit der Kamera (oben = Blickrichtung).
// Welt: Ausschnitt der Weltkarte mit Orten, Ziel und Glanzschätzen. Orte/Dungeons: Grundriss mit Türen, Truhen, Monstern, Leuten.
import { PUNKT, WC, SCHATZ } from './weltdaten.js';
import { ziel } from './story.js';
import { C } from './level.js';
import { cfg } from './save.js';

const PX = 128, R = PX / 2;
let cv = null, cx = null, ti = 0, grund = null, grundL = null;

function grundriss(L) {
  const K = L.K, s = 6, c = document.createElement('canvas'); c.width = K.w * s; c.height = K.h * s; const x = c.getContext('2d');
  for (let j = 0; j < K.h; j++) for (let i = 0; i < K.w; i++) { const q = L.at(i, j); if (q == null || q === '#') continue; const z = +(K.z?.[j]?.[i] || 0); x.fillStyle = q === '~' ? (K.offen ? '#7fa8c8' : '#3c6f8e') : q === '=' ? '#8a6a48' : K.z ? ['#7f8a5c', '#a3a874', '#c8c594', '#e8e2bd', '#fffbe6'][Math.min(4, z)] : '#d9cfb4'; if (q === 'Y') { x.fillRect(i * s, j * s, s, s); x.fillStyle = '#e8553a'; x.fillRect(i * s + 1, j * s + 1, s - 2, 1); x.fillRect(i * s + 1, j * s + 3, s - 2, 1); x.fillRect(i * s + 1, j * s + 5, s - 2, 1); continue; } x.fillRect(i * s, j * s, s, s); }
  x.fillStyle = '#7fe0ff'; for (const k in K.door || {}) { const [i, j] = K.door[k]; x.fillRect(i * s - 1, j * s - 1, s + 2, s + 2); }
  return { c, s };
}

function punkt(x, y, r, f, rand) { cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fillStyle = f; cx.fill(); if (rand) { cx.lineWidth = 1.5; cx.strokeStyle = rand; cx.stroke(); } }

export function minikarte(G, dt) {
  const X = G.X, S = G.S, an = G.S && cfg.mini !== false && X && !X.regie && !X.flug && ['welt', 'ort', 'innen', 'raum', 'tiefe'].includes(X.kind);
  if (!cv) { cv = document.getElementById('minik'); if (!cv) return; cv.width = cv.height = PX * 2; cx = cv.getContext('2d'); }
  cv.classList.toggle('an', !!an); document.documentElement.classList.toggle('mk', !!an); if (!an) return;
  if ((ti -= dt) > 0) return; ti = 0.1;
  cx.setTransform(2, 0, 0, 2, 0, 0); cx.clearRect(0, 0, PX, PX); cx.save(); cx.beginPath(); cx.arc(R, R, R - 2, 0, 7); cx.clip();
  cx.fillStyle = 'rgba(12,20,40,.82)'; cx.fillRect(0, 0, PX, PX);
  cx.translate(R, R); cx.rotate(X.yaw || 0);
  if (X.kind === 'welt') {
    const wb = G.ui.weltbild(), u = 3.2, px = X.p.x / WC, py = X.p.z / WC; // u = Pixel je Kartenfeld
    cx.imageSmoothingEnabled = true; cx.drawImage(wb, -px * u, -py * u, wb.width / 4 * u, wb.height / 4 * u);
    const z = ziel(S.flags), P = (x, y) => [(x - px) * u, (y - py) * u];
    SCHATZ.forEach((t, k) => { if (S.flags['sz_' + k]) return; const [a, b] = P(t.x, t.y); if (Math.hypot(a, b) < R * 0.55) punkt(a, b, 2, 'rgba(255,240,170,.9)'); });
    for (const k in PUNKT) { const p = PUNKT[k]; if (p.flag && !S.flags[p.flag]) continue; const [a, b] = P(p.x, p.y); if (Math.hypot(a, b) > R * 1.5) continue; punkt(a, b, k[1] === '_' ? 2.2 : 3.4, S.seen[k] ? '#f4ead0' : '#9aa6c0', '#2a1a10'); }
    if (z && PUNKT[z[2]]) { const [a, b] = P(PUNKT[z[2]].x, PUNKT[z[2]].y), d = Math.hypot(a, b), m = Math.min(1, (R - 9) / d); punkt(a * m, b * m, 4.5, '#ffcf4a', '#5a2a00'); }
  } else if (X.L) {
    if (grundL !== X.L) { grundL = X.L; grund = grundriss(X.L); }
    const u = 4.4, s = grund.s, px = X.p.x / C, py = X.p.z / C, P = (wx, wz) => [(wx / C - px) * u, (wz / C - py) * u];
    cx.imageSmoothingEnabled = false; cx.drawImage(grund.c, (-0.5 - px) * u, (-0.5 - py) * u, grund.c.width / s * u, grund.c.height / s * u);
    for (const k in X.L.obj.chest || {}) { const q = X.L.obj.chest[k]; if (q.open) continue; const [a, b] = P(q.x * C, q.y * C); punkt(a, b, 2.6, '#ffcf4a', '#5a2a00'); }
    for (const b of X.L.bahn) { const [a, e] = P(b.g.position.x, b.g.position.z); punkt(a, e, 3, '#ffd27a', '#5a4a3a'); }
    for (const n of X.npc || []) { const [a, b] = P(n.X, n.Z); punkt(a, b, 2.4, '#ffffff', '#20304a'); }
    for (const m of X.mon || []) { const [a, b] = P(m.X, m.Z); punkt(a, b, 2.4, '#ff5a4a', '#3a0a08'); }
  }
  cx.restore();
  // Spieler (Mitte, Blickrichtung oben) und Rand
  cx.save(); cx.translate(R, R); cx.beginPath(); cx.moveTo(0, -7); cx.lineTo(5, 5); cx.lineTo(0, 2.5); cx.lineTo(-5, 5); cx.closePath(); cx.fillStyle = '#ffffff'; cx.fill(); cx.lineWidth = 1.5; cx.strokeStyle = '#ff7a59'; cx.stroke();
  cx.rotate(X.yaw || 0); cx.font = '800 10px Fira, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = '#ffcf4a'; cx.fillText('N', 0, -(R - 9)); cx.restore();
  cx.beginPath(); cx.arc(R, R, R - 2, 0, 7); cx.lineWidth = 2.5; cx.strokeStyle = 'rgba(244,234,208,.7)'; cx.stroke();
}
