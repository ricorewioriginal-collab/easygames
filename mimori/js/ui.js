// Plapperpfoten – Oberflächen-Bausteine: Bilder der 3D-Dinge, Meldungen, Tafel, Tastatur/Controller-Fokus.
import { props, out } from './props.js';
export const $ = id => document.getElementById(id), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
// ---------- kleine 3D-Bilder: werden nach und nach gezeichnet, damit nichts ruckelt ----------
const icons = {}, want = []; let eng = null; export const setEngine = e => { eng = e; };
export const ico = n => `<canvas width="112" height="112" data-ico="${n}"></canvas>`;
export function fillIcons(root = document) { root.querySelectorAll('canvas[data-ico]:not([data-ok])').forEach(c => { c.dataset.ok = 1; const n = c.dataset.ico; if (icons[n]) c.getContext('2d').drawImage(icons[n], 0, 0); else want.push(c); }); }
export function stepIcons(budget = 5) { if (!eng || !props.r) return; const t = performance.now(); while (want.length && performance.now() - t < budget) { const c = want.shift(); if (!c.isConnected && !c.dataset.keep) { delete c.dataset.ok; continue; } const n = c.dataset.ico; const src = props.has(n) ? props : out.has(n) ? out : null; if (!src) { if (/^z\d/.test(n)) { want.push(c); break; } continue; } const s = icons[n] = icons[n] || src.icon(eng, n, 112, FACE[n]?.[0], FACE[n]?.[1]); c.getContext('2d').drawImage(s, 0, 0); } }
const FACE = { telefon: [.1, .4], d1: [0, .2], d21: [0, .2], a4: [.05, .35], a15: [.05, .35], a24: [.05, .5], a12: [0, Math.PI - .4], a31: [.1, Math.PI - .5], a29: [.05, Math.PI - .4], f_pizza: [.9, 0], f_ei: [.8, 0], d3: [.9, 0], plappi: [.1, .2], huerde: [.2, .3] };
// ---------- Meldungen ----------
export function toast(icon, text, sub = '', ms = 3300) { const t = h(`<div class="toast"><span class="e">${icon}</span><span>${esc(text)}${sub ? `<small>${esc(sub)}</small>` : ''}</span></div>`); const b = $('toasts'); b.append(t); while (b.children.length > 3) b.firstChild.remove(); setTimeout(() => t.remove(), ms); }
export function big(title, sub = '', ms = 2300) { const b = h(`<div class="big"><h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div>`); $('app').append(b); setTimeout(() => b.remove(), ms); return b; }
// ---------- Tafel (Laden, Aufgaben, Familie …): eine Seite rein, mit Rücksprung ----------
export const Sheet = {
  stack: [], open(page) { this.stack = this.stack.filter(p => p.id !== page.id); this.stack.push(page); this.draw(true); }, get page() { return this.stack[this.stack.length - 1]; },
  draw(fresh) {
    const p = this.page, s = $('sheet'); if (!p) return this.close(); const was = s.hidden, body = $('sheetBody'), y = body.scrollTop, f = document.activeElement, fk = f && s.contains(f) ? f.dataset.k : null; s.hidden = false; $('sheetTitle').textContent = p.title; $('sheetBack').style.visibility = this.stack.length > 1 || p.back ? '' : 'hidden';
    const tabs = p.tabs || []; $('sheetTabs').innerHTML = tabs.map(([id, t]) => `<button data-tab="${id}" data-k="tab-${id}" class="${id === p.tab ? 'on' : ''}">${t}</button>`).join(''); body.innerHTML = p.html(p); fillIcons(body); p.after && p.after(body, p); body.scrollTop = fresh ? 0 : y;
    if (fk) s.querySelector(`[data-k="${CSS.escape(fk)}"]`)?.focus({ preventScroll: true }); else if (fresh && document.documentElement.classList.contains('keys')) (body.querySelector('button') || $('sheetClose')).focus(); if (was) this.on?.(true, p);
  },
  back() { if (this.page?.back) { const b = this.page.back; this.stack.pop(); b(); } else { this.stack.pop(); this.stack.length ? this.draw(true) : this.close(); } },
  close() { if ($('sheet').hidden) return; const p = this.page; this.stack = []; $('sheet').hidden = true; this.on?.(false, p); }
};
$('sheetBack').onclick = () => Sheet.back(); $('sheetClose').onclick = () => Sheet.close();
$('sheetTabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { Sheet.page.tab = b.dataset.tab; Sheet.page.sound?.(); Sheet.draw(true); } };
$('sheetBody').addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && !b.disabled) Sheet.page?.do?.(b.dataset.do, b.dataset.v, b, e); });
// ---------- Pfeiltasten: ein Bedienkonzept für Tastatur, Fernbedienung und Controller ----------
const vis = b => { if (b.disabled) return false; const r = b.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(b).visibility !== 'hidden' && getComputedStyle(b).pointerEvents !== 'none'; };
export const topLayer = () => document.querySelector('.pola') || (!$('mini').hidden && $('mini').querySelector('.mc,.board')) || (!$('mini').hidden && $('mini')) || (!$('egg').hidden && $('egg')) || (!$('phone').hidden && $('phone')) || (!$('sheet').hidden && $('sheet')) || (!$('mode').hidden && $('mode')) || $('app');
export function moveFocus(dx, dy) {
  document.documentElement.classList.add('keys'); const L = topLayer(), all = [...L.querySelectorAll('button,input,select,a[href]')].filter(vis), cur = document.activeElement; if (!all.length) return false; if (!cur || cur === document.body || !L.contains(cur) || !vis(cur)) { (L.querySelector('[data-first]') || (L.id === 'app' ? $('dock').querySelector('button') : null) || all[0]).focus(); return true; }
  const a = cur.getBoundingClientRect(), cx = a.x + a.width / 2, cy = a.y + a.height / 2; let best = null, s0 = 1e9; for (const b of all) { if (b === cur) continue; const r = b.getBoundingClientRect(), x = r.x + r.width / 2 - cx, y = r.y + r.height / 2 - cy, m = x * dx + y * dy, q = Math.abs(x * dy) + Math.abs(y * dx); if (m < 6) continue; const s = m + q * 2.4; if (s < s0) { s0 = s; best = b; } } if (best) { best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); } return !!best;
}
export const NEED = {
  hunger: ['Hunger', '#ff9a4d', '<path d="M7 2v7a3 3 0 0 0 2 2.8V22h2.4V11.8A3 3 0 0 0 13.400 9V2h-1.700v6h-1V2H9.300v6h-1V2zM16.500 2c-1.700 1.500-2.300 4-2.300 7.500 0 2 .8 3.500 2 4V22h2.400V2z"/>'],
  clean: ['Sauberkeit', '#4fd8ff', '<path d="M12 2c4 5 7 8.500 7 12.500a7 7 0 0 1-14 0C5 10.500 8 7 12 2zm-3.700 12.500c0 2.300 1.600 4 3.700 4.200v-1.900c-1-.2-1.800-1-1.800-2.300z" fill-rule="evenodd"/>'],
  energy: ['Energie', '#ffe04a', '<path d="M13.500 1 4 13.500h6L8.500 23 20 9.500h-6.500z"/>'], joy: ['Laune', '#ff6fa3', '<path d="M12 21S2.500 15 2.500 8.500A5 5 0 0 1 12 6a5 5 0 0 1 9.500 2.500C21.500 15 12 21 12 21z"/>'],
  health: ['Gesundheit', '#6ee787', '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>'], toiletNeed: ['Klo', '#c79bff', '<path d="M6 2h9v8h5c0 4-2 6.500-5 7.500V22H8v-4.500C6.500 16 6 13.500 6 11z"/>']
};
