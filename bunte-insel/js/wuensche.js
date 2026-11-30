'use strict';
/* Bunte Insel – Bewohner-Wünsche 💭 (Tagesrhythmus): Jeden Tag wünschen sich 3 Bewohner der Hauptinsel etwas, das man fangen oder finden kann
   (Fisch, Käfer oder Fund aus dem Sammelbuch). Über ihrem Kopf schwebt eine Gedankenblase mit dem Bild – man muss nichts lesen.
   Ansprechen: Hat man das Gewünschte (Sammelbuch-Anzahl minus schon verschenkte), wird es übergeben: +3 ⭐ und Freundschaft (+2 Punkte).
   Sonst sagt der Bewohner, was er sich wünscht und wo man es findet. Alle 3 am Tag erfüllt: +5 ⭐ und Sticker „Wunscherfüller“.
   Spielstand: save.wish = { d: Tag, w: [{ n: Name, g, id, ok }], used: { 'g:id': Anzahl }, days } (nur ergänzt). Test: tests/wuensche.mjs */
BI.createWuensche = function (G) {
  const { save, persist, say, A, fx } = G, K = {}, D = BI.SAMMEL;
  const day = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const S = () => { const s = save.wish || (save.wish = {}); s.used = s.used || {}; s.w = s.w || []; return s; };
  const hash = t => { let a = 2166136261; for (const c of t) a = Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0; return a; };
  const WHERE = { fish: '🎣 Angeln am See oder Meer', bug: '🥅 Käfer fangen im Gras', dig: '⛏️ Buddeln an glitzernden Stellen am Strand' };
  const pool = () => { const out = []; for (const g of ['fish', 'bug', 'dig']) for (const q of D[g]) if (q[3] <= 1 && !/region:|night|rainbow/.test(q[4] || '')) out.push([g, q]); return out; };
  const residents = () => (G.folk ? G.folk() : []).filter(n => n && !n.guest && n.p && n.p.name && Math.hypot(n.x, n.z) < 150);
  /* Heute: 3 Bewohner und je ein Wunsch (fest für den Tag, gleich auf allen Geräten) */
  function ensure() {
    const s = S(), d = day(); if (s.d === d && s.w.length) return s;
    const names = [...new Set(residents().map(n => n.p.name))].sort(); if (!names.length) return s;
    const P = pool(), h = hash(d); s.d = d; s.w = []; s.bonus = 0;
    for (let i = 0; i < Math.min(3, names.length); i++) { let k = (h + i * 7919) % names.length; while (s.w.some(w => w.n === names[k])) k = (k + 1) % names.length; const [g, q] = P[(hash(d + names[k]) + i) % P.length]; s.w.push({ n: names[k], g, id: q[0], ok: 0 }); }
    persist(); return s;
  }
  const item = w => D[w.g].find(q => q[0] === w.id) || [w.id, '❔', w.id];
  const avail = w => { const s = S(), have = ((save.sammel || {})[w.g] || {})[w.id] | 0; return have - (s.used[w.g + ':' + w.id] | 0); };
  K.today = () => ensure().w.map(w => Object.assign({ icon: item(w)[1], name: item(w)[2], have: avail(w) }, w));
  K.wishOf = name => { const s = ensure(); return s.w.find(w => w.n === name && !w.ok) || null; };
  /* beim Ansprechen eines Bewohners: Zeile für das Gespräch (oder null) */
  K.talk = function (name, npc) {
    const w = K.wishOf(name); if (!w) return null; const q = item(w);
    if (avail(w) > 0) {
      const s = S(); s.used[w.g + ':' + w.id] = (s.used[w.g + ':' + w.id] | 0) + 1; w.ok = 1; persist(); G.addStars(3); if (G.friend) G.friend(name);
      A.fanfare && A.fanfare(); if (npc && fx) fx.burst(npc.x, 2.2, npc.z, 24, [BI.C.gold, BI.C.pink, BI.C.white], 5, 1.2, 28, 4);
      let extra = ''; if (s.w.every(x => x.ok) && !s.bonus) { s.bonus = 1; s.days = (s.days | 0) + 1; persist(); G.addStars(5); extra = ' 🌟 Alle Wünsche von heute erfüllt! +5 ⭐'; if (G.earn) G.earn('wunscherfueller'); }
      setTimeout(() => say('💭 ' + name + ' bekommt ' + q[1] + ' ' + q[2] + ' – +3 ⭐' + extra, 4200), 900);
      return 'Oh! ' + q[1] + ' ' + q[2] + ' – genau das habe ich mir gewünscht! Vielen, vielen Dank! 💝';
    }
    return 'Weißt du, was ich mir heute wünsche? ' + q[1] + ' ' + q[2] + '! Das bekommst du beim ' + WHERE[w.g].replace(/^\S+ /, '') + '. Bringst du es mir?';
  };
  /* Gedankenblasen über den Köpfen der Wünschenden */
  const tex = {}, bubbleTex = e => tex[e] || (tex[e] = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.strokeStyle = 'rgba(40,60,100,.35)'; g.lineWidth = 5; g.beginPath(); g.arc(64, 54, 44, 0, Math.PI * 2); g.fill(); g.stroke(); g.beginPath(); g.arc(34, 108, 9, 0, Math.PI * 2); g.fill(); g.stroke(); g.beginPath(); g.arc(20, 122, 5, 0, Math.PI * 2); g.fill();
    g.font = '54px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 64, 58); const t = new THREE.CanvasTexture(c); return t; })());
  const bubbles = new Map(); let tmr = 0;
  K.update = function (dt, t) {
    tmr -= dt; if (tmr <= 0) {
      tmr = 1; const s = ensure(), want = new Map(); for (const w of s.w) if (!w.ok) want.set(w.n, w);
      for (const n of residents()) { const w = want.get(n.p.name); let b = bubbles.get(n);
        if (w && !b) { const e = item(w)[1], sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: bubbleTex(e), depthWrite: false, transparent: true })); sp.scale.set(.9, .9, 1); sp.position.set(.35, 2.65, 0); sp.renderOrder = 7; n.c.group.add(sp); bubbles.set(n, { sp, e, ph: Math.random() * 6 }); }
        else if (!w && b) { n.c.group.remove(b.sp); bubbles.delete(n); } }
    }
    for (const [n, b] of bubbles) b.sp.position.y = 2.65 + Math.sin(t * 2 + b.ph) * .06;
  };
  K.count = () => S().days | 0;
  K.bubbles = () => bubbles.size;
  K.log = function () { const L = K.today(); if (!L.length) return null; return { title: '💭 Wünsche der Bewohner (heute)', count: L.filter(w => w.ok).length + ' von ' + L.length + ' erfüllt', rows: L.map(w => ({ ok: !!w.ok, icon: w.icon, text: w.n + ' wünscht sich ' + w.name + (w.ok ? ' – erfüllt!' : w.have > 0 ? ' – du hast es dabei, sprich ' + w.n + ' an!' : ' – ' + WHERE[w.g]), dest: null })) }; };
  return K;
};
