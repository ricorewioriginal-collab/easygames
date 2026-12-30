// Aktionen, die Zuschauer im Stream ausloesen (aufgerufen von funkelfall/tiktok.js). Jede wirkt im 3D-Spiel, nicht nur als Einblendung.
import * as THREE from 'three';
import { makeFoe } from '../core/foes.js';
import { edge, top, toWorld } from '../core/solids.js';
import { U } from '../gfx/material.js';
import { t, esc } from './ui.js';
const clean = u => String(u || '').replace(/[\u0000-\u001f<>&"']/g, '').trim().slice(0, 18) || t('Jemand', 'Someone');
function label(text) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), F = '700 44px Fredoka, system-ui, sans-serif'; x.font = F; c.width = Math.ceil(x.measureText(text).width) + 44; c.height = 68; x.font = F; x.fillStyle = '#2b2358e0'; x.beginPath(); x.roundRect(2, 2, c.width - 4, 64, 32); x.fill(); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.fillText(text, 22, 36);
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, depthWrite: false, transparent: true, toneMapped: false })); s.scale.set(c.width / 68 * .42, .42, 1); return s;
}
/** ctx: { world, view, playing, slow(k), snd, big } */
export function live(ctx) {
  const timers = []; let el = null; const W = () => ctx.world(), V = () => ctx.view(), P = () => { const w = W(); if (!w) return null; return w.lead && !w.lead.out ? w.lead : w.alive[0]; };
  const gold = ['#ffffff', '#ffe27a', '#ffc12e'], bunt = ['#ff6a88', '#ffd23f', '#5ee36c', '#4fb7ff', '#c77dff'];
  const puff = (c, n = 26, v = 6) => { const p = P(); V().fx.burst(n, { x: p.x, y: p.y + .8, z: p.z, c, sh: 2, s: .32, l: .9 }, v, 3); };
  const spawn = (type, name, n = 1) => {
    const w = W(), p = P(), s = p.on && p.on.i !== undefined && !p.on.crate && !p.on.path ? p.on : w.solids[p.lastS ?? -1]; if (!s || s.w * s.d < 20 || w.foes.filter(f => !f.dead).length > 40) return false; let k = 0;
    for (let i = 0; i < 40 && k < n; i++) { const a = Math.random() * 6.28, r = 2.6 + Math.random() * 3, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (edge(s, x, z).d > -1.1 || w.springs.some(q => Math.hypot(q.x - x, q.z - z) < 1.2)) continue; const u = toWorld(s, 1, 0), v = toWorld(s, 0, 1), dx = x - s.x, dz = z - s.z; const o = makeFoe({ s: s.i, type, u: dx * (u[0] - s.x) + dz * (u[1] - s.z), v: dx * (v[0] - s.x) + dz * (v[1] - s.z), x, y: top(s, x, z), z }, w); o.tm = 1.2; w.foes.push(o); const m = V().foe(o), tag = label(name); tag.position.y = o.h + .55; m.g.add(tag); V().fx.burst(18, { x, y: o.y + .5, z, c: ['#ffffff', '#c9b8ff'], sh: 1, s: .5, l: .6 }, 3, 1); k++; }
    return k > 0;
  };
  /** Wirkung auf Zeit: on() sofort, off() nach s Sekunden Spielzeit; ein Levelwechsel raeumt auf */
  const during = (key, s, on, off) => { const o = timers.find(q => q.key === key); if (o) { o.left = s; return true; } on(); timers.push({ key, left: s, off, w: W() }); return true; };
  const A = {
    funken: () => { const w = W(); w.coinN += 10; puff(gold); ctx.snd.play('coin'); return [t('schenkt dir 10 Funken!', 'gives you 10 sparks!')]; },
    regen: () => { const w = W(); w.coinN += 50; for (let i = 0; i < 6; i++) setTimeout(() => V() && P() && puff(gold, 30, 8), i * 130); ctx.snd.play('star'); return [t('lässt 50 Funken regnen!', 'makes it rain 50 sparks!')]; },
    herz: () => { const w = W(), p = P(); if (p.hearts >= 3) return false; w.heal(p); puff(['#ff6a88', '#ffffff']); return [t('schenkt dir ein Herz!', 'gives you a heart!')]; },
    schild: () => { const p = P(); if (p.shield) return false; p.shield = 1; puff('#ffc56b'); ctx.snd.play('heal'); return [t('legt einen Schild um dich!', 'puts a shield around you!'), t('Der nächste Treffer prallt ab.', 'The next hit bounces off.')]; },
    puls: () => { const w = W(), p = P(); w.pulse(p, 7); return [t('zündet einen Riesenpuls!', 'fires a giant pulse!'), t('Alle Gegner in der Nähe sind betäubt.', 'All foes nearby are stunned.')]; },
    hopsa: u => spawn('hopsa', u) && [t('hüpft als Hopsa ins Level!', 'hops in as a Hopsa!'), t('Spring drauf!', 'Jump on it!')],
    flatter: u => spawn('flatter', u) && [t('flattert dir um die Ohren!', 'flutters around your ears!')],
    rollo: u => spawn('rollo', u) && [t('rollt als Rollo an!', 'rolls in as a Rollo!'), t('Achtung, der nimmt Anlauf.', 'Careful, it charges.')],
    bande: u => spawn('hopsa', u, 5) && [t('schickt eine ganze Bande!', 'sends a whole gang!'), t('Fünf auf einmal.', 'Five at once.')],
    sprung: () => { const p = P(); if (!p.on) return false; p.launch(16); puff('#ff8ad0'); ctx.snd.play('spring'); return [t('katapultiert dich in die Luft!', 'launches you into the air!')]; },
    wind: () => { const p = P(), a = Math.random() * 6.28; p.vx += Math.sin(a) * 9; p.vz += Math.cos(a) * 9; if (p.on) p.launch(4); puff('#dff4ff', 40, 9); ctx.snd.play('dash'); return [t('pustet dich um!', 'blows you over!')]; },
    zeitlupe: () => during('slow', 6, () => ctx.slow(.45), () => ctx.slow(1)) && [t('bremst die Zeit!', 'slows down time!')],
    nacht: () => { if (W().L.dark) return false; const e = U.uExp.value; return during('nacht', 12, () => { U.uExp.value = e * .3; U.uLamp.value.w = 1.15; dim(true); }, alt => { if (!alt) { U.uExp.value = e; U.uLamp.value.w = 0; } dim(false); }) && [t('macht das Licht aus!', 'turns off the light!'), t('Dein Stern leuchtet dir den Weg.', 'Your star lights the way.')]; },
    riese: () => during('riese', 14, () => { for (const a of V().actors) a.big = 1.9; }, () => { for (const a of V()?.actors || []) a.big = 1; }) && [t('macht dich riesig!', 'makes you huge!')],
    feuerwerk: () => { for (let i = 0; i < 9; i++) setTimeout(() => { const v = V(), p = v && W()?.players && P(); if (!p) return; v.fx.burst(44, { x: p.x + (Math.random() - .5) * 12, y: p.y + 4 + Math.random() * 4, z: p.z + (Math.random() - .5) * 12, c: bunt[i % 5], sh: 2, s: .4, l: 1.2 }, 8, 1); ctx.snd.play('kill'); }, i * 220); return [t('zündet ein Feuerwerk!', 'sets off fireworks!')]; },
  };
  let veil = null; function dim(on) { if (!veil) { veil = document.createElement('div'); veil.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 50% 58%,transparent 14%,#07051ecc 60%);opacity:0;transition:opacity .6s;z-index:1'; document.getElementById('c').after(veil); } veil.style.opacity = on ? 1 : 0; }
  function show(icon, name, text, sub, pf) {
    if (!el) { el = document.createElement('div'); el.id = 'live'; document.getElementById('app').append(el); } const d = document.createElement('div'), pic = /^https:\/\//.test(pf?.pic || '') ? pf.pic : ''; d.innerHTML = `<span class="av">${esc(name[0].toUpperCase())}<i>${icon}</i></span><p><b>${esc(name)}</b> ${esc(text)}${sub ? `<small>${esc(sub)}</small>` : ''}</p>`; if (pic) { const im = new Image(); im.referrerPolicy = 'no-referrer'; im.alt = ''; im.onload = () => d.firstChild.prepend(im); im.src = pic; }
    el.append(d); while (el.children.length > 3) el.firstChild.remove(); setTimeout(() => d.remove(), 4600);
  }
  return {
    run(id, icon, user, pf) { if (!ctx.playing() || !P() || P().fly || !A[id]) return false; const n = clean(user), r = A[id](n); if (!r) return false; show(icon, n, r[0], r[1], pf); return true; },
    step(dt) { for (let i = timers.length - 1; i >= 0; i--) { const o = timers[i]; if (o.w !== W() || (o.left -= dt) <= 0) { timers.splice(i, 1); o.off(o.w !== W()); } } },
  };
}
