/* Brainrot Parkour – Einblendungen für Zuschauer-Aktionen (Profilbild, Name, Text), Bildschirm-Effekte und der Probelauf, der ein
 * TikTok-LIVE nachspielt: erfundene Zuschauer schicken Geschenke, Likes und Kommentare. Die echte Anbindung steht in ../tiktok.js. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clean = u => String(u || 'Jemand').replace(/[<>&"]/g, '').trim().slice(0, 18) || 'Jemand';
  const face = (user, pf, cls) => { const pic = pf && /^https:\/\//.test(pf.pic || '') ? pf.pic : '', ch = Array.from(clean(user))[0].toUpperCase(), hue = Array.from(clean(user)).reduce((a, c) => a + c.charCodeAt(0) * 7, 0) % 360; return `<span class="${cls || 'av'}" style="--h:${hue}"><em>${esc(ch)}</em>${pic ? `<img src="${esc(pic)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</span>`; };
  const cards = new Map();
  // Gleiche Aktion vom selben Zuschauer zählt in seiner Karte hoch, statt neue zu stapeln
  function alert(icon, user, text, n, good, pf) {
    const box = $('ttAlerts'); if (!box) return; user = clean(user); const key = user + '|' + text; let c = cards.get(key);
    if (c && c.el.isConnected) { c.n += n || 1; c.el.querySelector('.n').textContent = '×' + c.n; clearTimeout(c.t); } else { const el = document.createElement('div'); el.className = 'ta ' + (good ? 'good' : 'bad'); el.innerHTML = `${face(user, pf)}<span class="tx"><b>${esc(user)}</b><small>${esc(text)}</small></span><i>${icon}</i><span class="n">${n > 1 ? '×' + n : ''}</span>`; c = { el, n: n || 1 }; cards.set(key, c); box.appendChild(el); while (box.children.length > 3) box.firstChild.remove(); }
    c.t = setTimeout(() => { c.el.classList.add('out'); setTimeout(() => { c.el.remove(); cards.delete(key); }, 400); }, 4600);
  }
  function rain(icon, n, up) { const L = $('ttFx'); if (!L) return; for (let i = 0; i < Math.min(26, n) && L.children.length < 60; i++) { const d = document.createElement('span'), t = 1.3 + Math.random() * 1.3; d.textContent = icon; d.className = up ? 'up' : ''; d.style.cssText = `left:${Math.random() * 94}%;animation-duration:${t}s;animation-delay:${Math.random() * .6}s`; L.appendChild(d); setTimeout(() => d.remove(), (t + .7) * 1000); } }
  const clear = () => { cards.clear(); ['ttAlerts', 'ttFx'].forEach(i => { if ($(i)) $(i).innerHTML = ''; }); };

  /* ---------- Probelauf ---------- */
  const NAMES = ['LunaLacht', 'PizzaPaul', 'Mimi_04', 'KeksKönig', 'TanteTrudi', 'NoahZockt', 'Glitzerfee', 'OpaHeinz', 'SuperSami', 'NudelNina', 'BroccoliBen', 'FlauschiFlo', 'Jojo', 'MetaMila', 'Kaktus-Kai'];
  const POOL = [['hoch', 12, 6], ['herz', 9, 4], ['ballon', 6, 2], ['fluegel', 5, 1], ['wolke', 2, 1], ['ufo', 1, 1], ['schild', 2, 1], ['espresso', 2, 1], ['engel', 1, 1], ['runter', 5, 3], ['bombe', 7, 2], ['eis', 4, 1], ['handschuh', 4, 1], ['polpetta', 3, 1], ['rutsche', 2, 1], ['tornado', 1.4, 1], ['falltuer', .7, 1], ['kaefig', 1.2, 1], ['schwindel', 1.2, 1], ['zurueck', .3, 1]];
  let T = 0, on = false; const sum = POOL.reduce((a, p) => a + p[1], 0);
  function tick(dt, send) { if (!on || (T -= dt) > 0) return; T = .35 + Math.random() * 1.9; let r = Math.random() * sum, p = POOL[0]; for (p of POOL) if ((r -= p[1]) <= 0) break; send(p[0], NAMES[(Math.random() * NAMES.length) | 0], 1 + ((Math.random() * p[2]) | 0)); }
  const linked = () => { for (const w of [window, parent]) try { const t = w.EG_TIKTOK; if (t && t.online && t.online()) return true; } catch (e) { } return false; };
  window.BRLive = { alert, rain, clear, face, clean, esc, tick, linked, get demo() { return on; }, set demo(v) { on = !!v; T = .6; } };
})();
