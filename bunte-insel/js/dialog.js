'use strict';
/* Bunte Insel – Sprechblasen im Rollenspiel-Stil 💬: statt der ovalen Einblendung zeigt ein Textfeld am unteren Rand das Bild der Figur, ihren Namen und den Text
   („▶ weiter“ bei mehreren Zeilen). Tippen = weiter/schließen; sonst verschwindet es nach der Lesezeit. Der Text wird vorgelesen.
   BI.DLG_LOOKS: Name → Figuren-Optionen (für das Porträt); Module tragen ihre Figuren dort ein. */
BI.DLG_LOOKS = BI.DLG_LOOKS || {};
BI.createDialog = function (G) {
  const K = { open: false }, $ = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const css = $('style'); css.textContent = '#rpgDlg{position:fixed;left:50%;transform:translateX(-50%);width:min(calc(100vw - 400px),680px);bottom:calc(max(12px,env(safe-area-inset-bottom)) + 4px);z-index:39;display:flex;gap:10px;align-items:flex-start;padding:16px 20px 12px 104px;min-height:96px;border-radius:28px;background:#f6fbff;border:0;color:#12314f;box-shadow:0 12px 34px rgba(4,24,48,.38);animation:dlgIn .28s cubic-bezier(.2,.9,.25,1.15);font-family:inherit;cursor:pointer;-webkit-user-select:none;user-select:none}#rpgDlg[hidden]{display:none}@keyframes dlgIn{from{opacity:0;transform:translate(-50%,30px) scale(.95)}}#rpgDlg .pt{position:absolute;left:-10px;bottom:-4px;width:104px;height:118px;border-radius:26px;border:5px solid #f6fbff;background:linear-gradient(#58c1f0,#0f86c9);display:flex;align-items:center;justify-content:center;font-size:52px;overflow:hidden;box-shadow:0 6px 16px rgba(4,24,48,.25)}#rpgDlg .pt img{width:100%;height:100%;object-fit:cover}#rpgDlg .tx{flex:1;min-width:0}#rpgDlg .nm{font-size:16px;font-weight:700;color:#0a6cae;margin-bottom:2px}#rpgDlg .ln{font-size:19px;line-height:1.32;font-weight:500}#rpgDlg .ln i{font-style:normal;opacity:0}#rpgDlg .nx{text-align:right;font-size:12px;opacity:.65;margin-top:2px;min-height:14px}@media (max-width:760px),(max-aspect-ratio:1/1){#rpgDlg{width:calc(100vw - 20px);max-width:560px;bottom:calc(max(12px,env(safe-area-inset-bottom)) + 190px);padding:12px 14px 9px 88px;min-height:78px}#rpgDlg .pt{left:-4px;width:86px;height:96px}#rpgDlg .ln{font-size:16px}}';
  document.head.appendChild(css);
  const el = $('div'); el.id = 'rpgDlg'; el.hidden = true; el.innerHTML = '<div class="pt"></div><div class="tx"><div class="nm"></div><div class="ln"></div><div class="nx"></div></div>'; document.body.appendChild(el);
  let queue = [], tm = 0, ti = 0, cur = null, px = 0, pz = 0;
  const portrait = (name, icon) => {
    const L = BI.DLG_LOOKS[name] || BI.DLG_LOOKS[(name || '').split(' ')[0]] || null, box = el.querySelector('.pt'); box.innerHTML = ''; box.textContent = '';
    if (L && BI.Thumb) { const u = BI.Thumb.get('dl|' + name, () => BI.Thumb.render(BI.makeChar(L).group, [.95, 1.95])); if (u) { const im = new Image(); im.src = u; im.alt = ''; box.appendChild(im); return; } }
    box.textContent = icon || '💬';
  };
  function showLine() {
    if (!cur) return; const line = cur.lines[0]; { const nm = el.querySelector('.nm'); nm.textContent = cur.name; if (cur.badge) { const b = document.createElement('span'); b.className = 'bdg'; b.textContent = ' ' + cur.badge; b.style.cssText = 'font-size:.8em;margin-left:4px;letter-spacing:-1px'; nm.appendChild(b); } } { const ln = el.querySelector('.ln'), a = document.createElement('span'), z = document.createElement('i'); clearInterval(ti); ln.textContent = ''; ln.append(a, z); let i = 0; const IN = window.BunteInselI18n; ln.dataset.biI18nSkip = '1'; const cs = [...(IN && IN.language === 'en' ? IN.t(line) : line)], t0 = performance.now(), put = () => { i = Math.min(cs.length, 1 + ((performance.now() - t0) / 17 | 0)); a.textContent = cs.slice(0, i).join(''); z.textContent = cs.slice(i).join(''); if (i >= cs.length) clearInterval(ti); }; put(); ti = setInterval(put, 34); } el.querySelector('.nx').textContent = cur.lines.length > 1 || queue.length ? '▶ weiter' : '';
    portrait(cur.name, cur.icon); el.hidden = false; K.open = true; document.body.classList.add('dlgOpen'); clearTimeout(tm); tm = setTimeout(next, Math.min(14000, 3200 + line.length * 75));
    if (G.speak) G.speak(line);
  }
  function next() { clearTimeout(tm); if (!cur) return; cur.lines.shift(); if (cur.lines.length) { showLine(); return; } cur = queue.shift() || null; if (cur) { showLine(); return; } K.close(); }
  K.close = function () { clearTimeout(tm); cur = null; queue = []; el.hidden = true; K.open = false; document.body.classList.remove('dlgOpen'); };
  /* { name, icon, text | lines } – mehrere Aufrufe nacheinander werden gereiht, ein neuer Sprecher ersetzt den alten */
  K.show = function (o) {
    const lines = (o.lines || [o.text]).filter(Boolean).map(String); if (!lines.length) return; if (o.look && o.name) BI.DLG_LOOKS[o.name] = o.look; const d = { name: o.name || '', badge: o.badge || '', icon: o.icon || '💬', lines: lines.slice(), px: G.pos ? G.pos().x : 0, pz: G.pos ? G.pos().z : 0 };
    if (cur && cur.name === d.name && o.append) { queue.push(d); return; } cur = d; queue = []; showLine();
  };
  /* erkennt „Name: „Text““-Meldungen (Figuren-Sprache) und liefert { name, icon, text } oder null */
  K.parse = function (txt) {
    const m = /^(?:(\S{1,4})\s+)?([^:„“"!?0-9+]{2,34}):\s*[„“"](.+?)[“”"]\s*(.*)$/s.exec(txt); if (!m) return null; const rest = (m[4] || '').trim(); return { name: m[2].trim(), icon: m[1] && !/^[A-Za-zÄÖÜäöü]/.test(m[1]) ? m[1] : '', text: (m[3] + (rest ? ' ' + rest : '')).trim() };
  };
  el.addEventListener('click', e => { e.stopPropagation(); next(); });
  el.addEventListener('pointerdown', e => e.stopPropagation());
  addEventListener('keydown', e => { if (K.open && (e.code === 'Enter' || e.code === 'Escape')) { next(); } });
  /* Wer weit weggeht, schließt das Fenster */
  K.update = function () { if (!K.open || !G.pos) return; const p = G.pos(); if (cur && Math.hypot(p.x - cur.px, p.z - cur.pz) > 14) K.close(); };
  return K;
};
