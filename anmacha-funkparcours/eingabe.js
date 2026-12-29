/* Titanparcours – Eingaben für mehrere Leute am selben Gerät: Handys als Pads, Gamepads, zwei Tastaturhälften, Touch. read(i) → { l,r,j,d,g, mx,mz }
   (seitliche Bits für den Parcours, mx/mz für die freie Bewegung in der Burg). */
export const packVec = (bits, x, y) => { const m = Math.hypot(x, y); return (bits & 31) | (m > 0.25 ? 32 | ((Math.round((Math.atan2(y, x) + Math.PI) / (2 * Math.PI) * 32) & 31) << 6) : 0); };
export const unpackVec = v => { const a = v & 32 ? ((v >> 6) & 31) / 32 * 2 * Math.PI - Math.PI : null; return { bits: v & 31, x: a == null ? 0 : Math.cos(a), y: a == null ? 0 : Math.sin(a) }; };
export function makeInputs({ auto, phone, hasPhone, touch, touchState }) {
  const K = new Set(); addEventListener('keydown', e => { if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return; K.add(e.code); }); addEventListener('keyup', e => K.delete(e.code)); addEventListener('blur', () => K.clear()); const k = (...c) => c.some(x => K.has(x));
  let n = 1, free = false, map = [];
  const pads = () => [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(g => g && g.connected);
  function assign() { const P = pads().map((g, i) => i); map = []; let kb = 0, t = touch; for (let i = 0; i < n; i++) { if (hasPhone(i)) map.push(['tel', i]); else if (t && n > 0) { map.push(['touch']); t = false; } else if (P.length) map.push(['pad', P.shift()]); else map.push(['kb', kb++]); } if (n === 1 && map[0][0] !== 'tel') map = [['alle']]; }
  const kbd = (s, all) => { const A = s === 0 || all, B = s === 1 || all, up = (A && k('KeyW')) || (B && k('ArrowUp')), dn = (A && k('KeyS')) || (B && k('ArrowDown')), l = (A && k('KeyA')) || (B && k('ArrowLeft')), r = (A && k('KeyD')) || (B && k('ArrowRight')); return { l, r, x: (r ? 1 : 0) - (l ? 1 : 0), y: (dn ? 1 : 0) - (up ? 1 : 0), j: (A && k('Space')) || (B && k('Enter', 'Numpad0', 'NumpadEnter')) || (!free && up), d: (A && k('ShiftLeft', 'KeyC')) || (B && k('ShiftRight', 'ControlRight')) || (free ? A && k('KeyE', 'KeyF') : dn), g: (A && k('KeyE', 'KeyF', 'KeyX')) || (B && k('Period', 'Minus', 'NumpadDecimal', 'Slash')) }; };
  const pad = i => { const g = pads()[i]; if (!g) return null; const b = q => !!(g.buttons[q] && g.buttons[q].pressed), x = Math.abs(g.axes[0] || 0) > 0.25 ? g.axes[0] : (b(15) ? 1 : 0) - (b(14) ? 1 : 0), y = Math.abs(g.axes[1] || 0) > 0.25 ? g.axes[1] : (b(13) ? 1 : 0) - (b(12) ? 1 : 0); return { l: x < -0.35, r: x > 0.35, x, y, j: b(0) || b(3) || (free && b(7)), d: b(1) || (free && b(2)) || (!free && y > 0.6), g: b(2) || b(5) || b(7) }; };
  const tch = () => { const s = touchState(); return { l: s.m & 1, r: s.m & 2, x: s.x, y: s.y, j: s.m & 4, d: s.m & 8, g: s.m & 16 }; };
  const mix = L => { const o = { l: 0, r: 0, x: 0, y: 0, j: 0, d: 0, g: 0 }; for (const q of L) if (q) { o.l |= !!q.l; o.r |= !!q.r; o.j |= !!q.j; o.d |= !!q.d; o.g |= !!q.g; if (Math.hypot(q.x, q.y) > Math.hypot(o.x, o.y)) { o.x = q.x; o.y = q.y; } } return o; };
  return {
    /** Zahl der Leute an diesem Gerät, frei = Burg-Steuerung */
    setup(m, f) { n = m; free = f; assign(); }, assign,
    read(i) { const m = map[i] || ['kb', 0]; let o; if (m[0] === 'alle') o = mix([kbd(0, true), pad(0), tch(), hasPhone(0) ? tel(0) : null]); else if (m[0] === 'tel') o = hasPhone(i) ? tel(i) : { x: 0, y: 0 }; else if (m[0] === 'touch') o = mix([tch(), n === 1 ? kbd(0, true) : null]); else if (m[0] === 'pad') o = pad(m[1]) || kbd(i, false); else o = m[1] < 2 ? kbd(m[1], false) : { x: 0, y: 0 }; return { l: o.l, r: o.r, j: !!o.j, d: !!o.d, g: !!o.g, mx: o.x || 0, mz: o.y || 0 }; },
/** greift der Läufer an diesem Eingabegerät von selbst? */
    auto(i) { const m = map[i] || []; return (m[0] === 'touch' || m[0] === 'tel' || m[0] === 'alle') && auto(i); },
    name(i) { const m = map[i] || []; return { alle: '', tel: '📱 Handy', touch: '👆 Bildschirm', pad: '🎮 Gamepad', kb: m[1] === 0 ? (free ? '⌨️ WASD + Leertaste + E' : '⌨️ A/D · Leertaste · E · S') : m[1] === 1 ? (free ? '⌨️ Pfeile + Enter + Strg' : '⌨️ Pfeile · Enter · Punkt') : '⚠️ Handy koppeln' }[m[0]] || ''; }, ok(i) { const m = map[i] || []; return !(m[0] === 'kb' && m[1] > 1); }
  };
  function tel(i) { const v = unpackVec(phone(i)); return { l: v.bits & 1, r: v.bits & 2, x: v.x || (v.bits & 1 ? -1 : v.bits & 2 ? 1 : 0), y: v.y, j: v.bits & 4, d: v.bits & 8, g: v.bits & 16 }; }
}
