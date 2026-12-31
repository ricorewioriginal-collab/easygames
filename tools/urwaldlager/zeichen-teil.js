  const RE = /[\u{1F300}-\u{1F3FA}\u{1F400}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF\u25B6\u23E9-\u23FF\u2139\u266A]\uFE0F?(?:[\u{1F3FB}-\u{1F3FF}])?(?:\u200D[\u{1F300}-\u{1FAFF}\u2640-\u27BF]\uFE0F?)*/gu, HAT = /[\u{1F300}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF\u25B6\u23E9-\u23FF\u2139\u266A]/u;
  const name = e => EM[e.replace(/\uFE0F/g, '')] || EM[String.fromCodePoint(e.codePointAt(0))], bleibt = e => e.startsWith('🌐') || /^[✔✖]/.test(e);
  const svg = (n, c = '') => `<svg class="ic ic-${n.replace(/^_/, '')} ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${PFAD[n] || PFAD.star}"/></svg>`;
  const Z = window.UL.Zeichen = { svg, pfad: PFAD, ohne: t => String(t).replace(RE, e => bleibt(e) ? e : '').replace(/ {2,}/g, ' ').trim() };
  // Ein Beobachter für die ganze Oberfläche: jedes Emoji in einem Text wird zum gezeichneten Symbol (🌐 bleibt für Online)
  const vorlage = document.createElement('template');
  const text = n => {
    const t = n.nodeValue, p = n.parentNode; if (!p || !HAT.test(t) || p.closest('svg,script,style,textarea')) return;
    if (p.tagName === 'OPTION') { const o = Z.ohne(t); if (o !== t) n.nodeValue = o; return; }
    let nur = true, html = t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]).replace(/❚❚/g, svg('pause')).replace(RE, e => { if (bleibt(e)) return e; nur = false; const k = name(e); return k ? svg(k) : ''; });
    if (nur && !/<svg/.test(html)) return; vorlage.innerHTML = html; p.replaceChild(vorlage.content.cloneNode(true), n);
  };
  const lauf = n => { if (n.nodeType === 3) return text(n); if (n.nodeType !== 1 || /^(SVG|SCRIPT|STYLE|CANVAS)$/i.test(n.tagName)) return; const w = document.createTreeWalker(n, 4), l = []; while (w.nextNode()) if (HAT.test(w.currentNode.nodeValue)) l.push(w.currentNode); l.forEach(text); };
  Z.lauf = lauf; const ui = document.getElementById('ui');
  if (ui) { lauf(ui); new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') text(m.target); else m.addedNodes.forEach(lauf); } }).observe(ui, { childList: true, subtree: true, characterData: true }); }
