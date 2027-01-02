'use strict';
/* Oberfläche von Marktrausch: Symbolsatz (Lucide, ISC) statt Emojis in Knöpfen und Überschriften, Produktbilder aus den 3D-Modellen, schwebende Geld-Anzeige.
   Symbole stehen in assets/icons.js (erzeugt von tools/marktrausch/icons.cjs). */
window.MarktUI = (() => {
  const I = window.MARKT_ICONS || {}, M = window.MARKT_EMOJI || {}, $ = id => document.getElementById(id);
  const svg = (n, c) => I[n] ? `<svg class="ico${c ? ' ' + c : ''}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>` : '';
  const RX = /^\s*((?:[\u{1F300}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF\u231A-\u23FF\u25B6\u2190-\u21FF]\uFE0F?)(?:\u200D[\u{1F300}-\u{1FAFF}\u2600-\u27BF]\uFE0F?)*)\s?/u;
  const P = Data.PRODUCTS, by = {}; Object.values(P).forEach(p => { if (!by[p.e]) by[p.e] = p.id; });
  const pic = (id, c) => `<img class="pi${c ? ' ' + c : ''}" src="assets/bilder/w_${id}.webp" alt="" loading="lazy" decoding="async">`, mpic = k => `<img class="pi" src="assets/bilder/m_${k}.webp" alt="" loading="lazy" decoding="async">`;
  function lead(el) {   // führendes Emoji eines Elements durch ein Symbol ersetzen
    const t = el.firstChild; if (!t || t.nodeType !== 3) return; const m = M[t.data.trim()] ? [t.data, t.data.trim()] : RX.exec(t.data); if (!m) return; const e = m[1].replace(/\uFE0F/g, ''), n = M[e]; if (!n) return;
    const s = document.createElement('span'); s.innerHTML = svg(n); t.data = t.data.slice(m[0].length); s.className = t.data.trim() || t.nextSibling ? 'ib' : 'ib solo'; el.insertBefore(s, t);
  }
  const SEL = '.btn,h2,h3,.it>b,.cmd i,.mm-it .ic,.steps i,.badge,td,.it small>span,.lbl'; const deco = root => { if (root.matches && root.matches(SEL)) lead(root); root.querySelectorAll(SEL).forEach(lead); };
  const ob = new MutationObserver(l => { const s = new Set(); l.forEach(r => s.add(r.target)); s.forEach(t => t.nodeType === 1 && deco(t)); ob.takeRecords(); });
  ['pb', 'pt', 'mlist', 'card', 'sb', 'nb', 'io', 'po', 'co', 'mmList', 'mmInfo'].forEach(id => { const e = $(id); if (e) ob.observe(e, { childList: true, subtree: true }); });
  [...document.querySelectorAll('#dock .btn i')].forEach(lead); document.querySelectorAll('.mh h2').forEach(lead);
  // Meldungen mit Symbol bzw. Produktbild
  function msg(t) { const m = RX.exec(t); if (!m) return null; const e = m[1].replace(/\uFE0F/g, ''), r = t.slice(m[0].length), pid = Object.keys(P).find(p => P[p].e === m[1] && r.includes(P[p].name)) || null; if (pid) return [pic(pid), r]; return M[e] ? [svg(M[e]), r] : null; }
  function put(el, t) { const r = msg(t); if (!r) { el.textContent = t; return; } el.innerHTML = r[0]; const s = document.createElement('span'); s.textContent = r[1]; el.appendChild(s); }
  // +/− Geld steigt neben dem Kontostand auf
  let last = null, sum = 0, tm = 0; function money(c, fmt) { if (last == null || Math.abs(c - last) > 5e7) { last = c; return; } const d = c - last; last = c; if (!d) return; sum += d; clearTimeout(tm); tm = setTimeout(() => { if (Math.abs(sum) < 1) { sum = 0; return; } const e = document.createElement('div'); e.className = 'mfly ' + (sum > 0 ? 'up' : 'dn'); e.textContent = (sum > 0 ? '+' : '−') + fmt(Math.abs(sum)); sum = 0; $('money').parentNode.appendChild(e); setTimeout(() => e.remove(), 1500); const b = $('money'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }, 180); }
  // Große Einblendung: Stufe, Erfolg, Lieferung
  const bq = []; let bo = false; function banner(ic, t, d, pc) { bq.push([ic, t, d, pc]); if (!bo) nextB(); } function nextB() { const x = bq.shift(); if (!x) { bo = false; return; } bo = true; let e = $('banner'); if (!e) { e = document.createElement('div'); e.id = 'banner'; document.body.appendChild(e); } e.innerHTML = `<div class="bi">${x[3] ? `<img src="${x[3]}" alt="">` : svg(x[0]) || ''}</div><div><b></b><small></small></div>`; e.querySelector('b').textContent = x[1]; e.querySelector('small').textContent = x[2] || ''; e.className = ''; void e.offsetWidth; e.className = 'on'; setTimeout(() => { e.className = ''; setTimeout(nextB, 350); }, 3000); }
  const emo = e => svg(M[e.replace(/\uFE0F/g, '')]) || e;
  return { svg, emo, pic, mpic, put, money, banner, deco };
})();
