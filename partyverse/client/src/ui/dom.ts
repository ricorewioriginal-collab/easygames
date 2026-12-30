/** Kleine DOM-Helfer und Tastatur-Führung für alle Menüs (Controller übernimmt gamepad.js über .pv-menu) */
type Kid = Node | string | number | null | undefined | false | Kid[];
type Props = Record<string, unknown> & { class?: string; on?: Partial<Record<string, (e: Event) => void>>; style?: string };
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, p: Props | null = null, ...kids: Kid[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(p ?? {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') e.className = v as string;
    else if (k === 'on') for (const [n, f] of Object.entries(v as Record<string, EventListener>)) e.addEventListener(n, f);
    else if (k === 'html') e.innerHTML = v as string;
    else e.setAttribute(k, v === true ? '' : String(v));
  }
  const add = (c: Kid): void => {
    if (Array.isArray(c)) c.forEach(add);
    else if (c || c === 0) e.append(c instanceof Node ? c : String(c));
  };
  kids.forEach(add);
  return e;
}
export const GLIMMER = '<svg class="ic" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#f59b00"/><circle cx="16" cy="15" r="13" fill="#ffc933"/><circle cx="16" cy="15" r="9.6" fill="#ffe27a"/><path d="M16 7.6l2.6 4.8 4.8 2.6-4.8 2.6L16 22.4l-2.6-4.8L8.600 15l4.800-2.600z" fill="#f59b00"/></svg>';
export const CROWN = '<svg class="ic" viewBox="0 0 32 32" aria-hidden="true"><path d="M3 9l7 6 6-11 6 11 7-6-3 17H6z" fill="#ffc933" stroke="#c46a00" stroke-width="2" stroke-linejoin="round"/><circle cx="16" cy="20" r="3" fill="#ff4d7a"/><circle cx="9.500" cy="20.500" r="1.800" fill="#4fc3ff"/><circle cx="22.500" cy="20.500" r="1.800" fill="#4fc3ff"/></svg>';
export const gl = (n: number | string): HTMLElement => h('span', { class: 'gl', html: GLIMMER + `<b>${n}</b>` });
export const cr = (n: number | string): HTMLElement => h('span', { class: 'gl', html: CROWN + `<b>${n}</b>` });

let click: (name: string) => void = () => undefined;
export const setClick = (f: (name: string) => void): void => { click = f; };
export function btn(label: Kid, fn: () => void, cls = '', extra: Props = {}): HTMLButtonElement {
  return h('button', { type: 'button', class: 'btn ' + cls, ...extra, on: { click: (e) => { e.stopPropagation(); click(/back/.test(cls) ? 'back' : 'click'); fn(); } } }, label);
}

const shown = (e: HTMLElement): boolean => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== 'hidden'; };
/** Oberstes sichtbares Menü */
export function topMenu(): HTMLElement | null {
  const l = [...document.querySelectorAll<HTMLElement>('.pv-menu')].filter(shown);
  return l.at(-1) ?? null;
}
const items = (m: HTMLElement): HTMLElement[] => [...m.querySelectorAll<HTMLElement>('button:not([disabled]),input,select,a[href],[tabindex="0"]')].filter(shown);
export function focusFirst(m: HTMLElement | null = topMenu()): void {
  if (!m || matchMedia('(pointer: coarse)').matches) return;
  const l = items(m);
  (l.find((e) => e.classList.contains('primary')) ?? l.find((e) => !e.classList.contains('back')) ?? l[0])?.focus({ preventScroll: true });
}
export function installNav(): void {
  addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const m = topMenu();
    if (!m) return;
    const a = document.activeElement as HTMLElement | null, txt = a instanceof HTMLInputElement && a.type !== 'range' && a.type !== 'checkbox', inside = !!a && m.contains(a);
    if (e.code === 'Escape') {
      const b = m.querySelector<HTMLElement>('[data-back]');
      if (b) { e.preventDefault(); b.click(); }
      return;
    }
    const dir: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], ...(txt ? {} : { KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] }) };
    const d = dir[e.code];
    if (!d) {
      if ((e.code === 'Space' || e.code === 'Enter') && !inside) { e.preventDefault(); if (!e.repeat) { focusFirst(m); } }
      return;
    }
    if (d[0] && a instanceof HTMLInputElement) return;
    e.preventDefault();
    const l = items(m);
    if (!inside) return void focusFirst(m);
    const r = a!.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
    let best: HTMLElement | null = null, bv = 1e9;
    for (const o of l) {
      if (o === a) continue;
      const q = o.getBoundingClientRect();
      // nächster Rand zählt, damit breite Knöpfe gut erreichbar sind
      const dx = d[0] ? q.x + q.width / 2 - x : Math.max(q.left - x, 0) + Math.min(q.right - x, 0), dy = d[1] ? q.y + q.height / 2 - y : Math.max(q.top - y, 0) + Math.min(q.bottom - y, 0);
      const f = dx * d[0] + dy * d[1], s = Math.abs(dx * d[1]) + Math.abs(dy * d[0]);
      if (f < 4) continue;
      const v = f + s * 2.5;
      if (v < bv) { bv = v; best = o; }
    }
    if (best) { best.focus(); best.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  });
}
