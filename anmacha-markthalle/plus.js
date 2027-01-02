'use strict';
/* Erweiterung des Spielkerns von Marktrausch: Online-Shop (Packtisch, Kurier), Snackautomat, Eisbar, Talentbaum, Personal-Erfahrung,
   Geschichten der Stammgäste und Verhandeln bei Vorbestellungen. Ohne DOM – sim.js ruft Plus(X) auf und hängt die Funktionen ein. */
const PlusData = {
  // id: Name, Symbol, Ast, Stufen, Voraussetzung, Wirkung je Stufe
  TALENTS: {
    tempo: { n: 'Flinke Füße', e: '👟', b: 0, max: 3, d: 'Du läufst 8 % schneller.' }, haende: { n: 'Schnelle Hände', e: '🙌', b: 0, max: 2, d: 'Regale füllen sich 30 % schneller.' },
    kraft: { n: 'Starke Arme', e: '💪', b: 0, max: 1, req: 'tempo', d: 'Du trägst einen Karton mehr.' }, oeko: { n: 'Stromsparer', e: '🔋', b: 0, max: 2, req: 'haende', d: 'Die Stromrechnung sinkt um 12 %.' },
    charme: { n: 'Charme', e: '😊', b: 1, max: 3, d: 'Kunden sind zufriedener (+2 %).' }, werbe: { n: 'Bekannt im Viertel', e: '📣', b: 1, max: 2, d: '+4 % Kundschaft.' },
    tip: { n: 'Trinkgeld-Glas', e: '🪙', b: 1, max: 2, req: 'charme', d: 'Glückliche Kunden geben öfter Trinkgeld.' }, versand: { n: 'Versandprofi', e: '📦', b: 1, max: 2, req: 'werbe', d: 'Online-Aufträge: 20 % mehr Zeit, 8 % mehr Geld.' },
    handel: { n: 'Verhandler', e: '🤝', b: 2, max: 3, d: 'Der Großhandel wird 2 % günstiger.' }, chef: { n: 'Gute Chefin, guter Chef', e: '👥', b: 2, max: 3, d: 'Die Laune im Team sinkt 15 % langsamer.' },
    lehre: { n: 'Ausbilder', e: '🎓', b: 2, max: 2, req: 'chef', d: 'Personal sammelt 50 % schneller Erfahrung.' }, auge: { n: 'Adlerauge', e: '👀', b: 2, max: 2, req: 'handel', d: '15 % weniger Diebe trauen sich herein.' }
  },
  BRANCHES: ['Anpacken', 'Verkaufen', 'Führen'],
  WEB_NAMES: ['Familie Kranz', 'Büro Pixelwerk', 'WG Dachgeschoss', 'Praxis Dr. Ahrens', 'Nachtschicht Station 4', 'Kita Sonnenschein', 'Studio Nordlicht', 'Frau Özdemir', 'Herr Baumann', 'Hausmeister Kolb', 'Tanzschule Takt', 'Bootshaus Ost'],
  VEND_CAP: 60, ICE_CAP: 160, SCOOP: 150, WEB_FEE: 290,
  // Stammgäste mit Geschichte: je drei Kapitel. g = Ziel (sold: Ware verkaufen, stat: Zähler, rep: Sterne, have: Möbel/Ausbau, staff: Personal)
  LEUTE: {
    gerda: { n: 'Gerda Lindner', r: 'Rentnerin, 78', e: '👵', t: 'sen', lvl: 1, ch: [
      { t: 'Früher gab es hier an der Ecke jeden Morgen warme Brötchen. Bekommen Sie das wieder hin?', g: ['sold', 'broetchen', 30], ok: 'Das duftet ja wie damals! Ich habe es gleich im ganzen Haus erzählt.', c: 8000, x: 40 },
      { t: 'Mein Rücken, ach … Ein paar Pflanzen im Laden, und ich bleibe gern auf ein Schwätzchen.', g: ['have', 'deko', 3], ok: 'Wunderschön grün. Hier fühlt man sich willkommen.', c: 10000, x: 60 },
      { t: 'Mein Kaffeekränzchen sucht einen neuen Treffpunkt. Haben Sie Kaffee und Kuchen?', g: ['stat', 'cafe', 40], ok: 'Zwölf Damen, zwölf Stück Kuchen, und alle wollen wiederkommen!', c: 25000, x: 120, p: 1 }] },
    jonas: { n: 'Jonas Petri', r: 'Student, 21', e: '🎒', t: 'stud', lvl: 2, ch: [
      { t: 'Lernnacht! Wir sind zu sechst und haben null Snacks. Kannst du Chips auf Vorrat legen?', g: ['sold', 'chips', 25], ok: 'Klausur bestanden – und die Chips waren schuld.', c: 9000, x: 50 },
      { t: 'Ich lebe quasi online. Liefert ihr auch? Dann bestellt die ganze WG bei dir.', g: ['stat', 'web', 5], ok: 'Fünf Sterne von der WG Dachgeschoss!', c: 15000, x: 90 },
      { t: 'Nachts um elf ist alles zu. Ein Snackautomat wäre meine Rettung.', g: ['stat', 'vend', 60], ok: 'Du hast Leben gerettet. Also, meins.', c: 30000, x: 140, p: 1 }] },
    rosa: { n: 'Rosa Bianchi', r: 'Köchin', e: '🧑‍🍳', t: 'job', lvl: 3, ch: [
      { t: 'Für meine Trattoria brauche ich Tomaten, die nach Tomate schmecken. Zeig mir, was du hast.', g: ['sold', 'tomate', 40], ok: 'Bellissimo! Die Soße war ein Gedicht.', c: 12000, x: 60 },
      { t: 'Gute Küche beginnt beim Einkaufszettel. Hilf den Leuten, ganze Rezepte zu finden.', g: ['stat', 'recipes', 12], ok: 'Jetzt kocht das ganze Viertel. Ich sollte nervös werden.', c: 18000, x: 100 },
      { t: 'Frisch heißt frisch. Nichts wegwerfen – rette, was noch gut ist!', g: ['stat', 'saved', 40], ok: 'So macht man das. Mein Koch-Ehrenwort: Ich kaufe nur noch hier.', c: 35000, x: 150, p: 1 }] },
    voss: { n: 'Kommissarin Voss', r: 'Polizei', e: '👮', t: 'job', lvl: 4, ch: [
      { t: 'Im Viertel wird geklaut wie nie. Halten Sie mir ein paar Langfinger fest?', g: ['stat', 'caught', 3], ok: 'Saubere Arbeit. Auf der Wache spricht man über Sie.', c: 15000, x: 80 },
      { t: 'Vorbeugen ist besser als rennen. Besorgen Sie eine Warensicherung für den Eingang.', g: ['up', 'schranke'], ok: 'Das Piepen wird manchem den Tag verderben. Gut so.', c: 20000, x: 100 },
      { t: 'Ein letzter Gefallen: Kein Alkohol an Minderjährige. Ich verlasse mich auf Sie.', g: ['stat', 'refused', 4], ok: 'Vorbildlich. Den Kaffee nach der Schicht trinke ich ab jetzt hier.', c: 35000, x: 160, p: 1 }] },
    familie: { n: 'Aylin Demir', r: 'Mutter von drei Kindern', e: '👩', t: 'fam', lvl: 5, ch: [
      { t: 'Drei Kinder, eine Packliste, kein Nerv mehr. Milch muss einfach immer da sein!', g: ['sold', 'milch', 50], ok: 'Endlich ein Laden, auf den man sich verlassen kann.', c: 14000, x: 90 },
      { t: 'Wenn es heiß wird, gibt es nur ein Wort: Eis! Eine Eisbar wäre ein Traum.', g: ['stat', 'eis', 60], ok: 'Drei Kinder, drei Kugeln, zehn Minuten Ruhe. Danke!', c: 22000, x: 120 },
      { t: 'Wir feiern Geburtstag und laden die halbe Schule ein. Erfüllst du uns ein paar Wünsche?', g: ['stat', 'wishes', 6], ok: 'Das beste Fest aller Zeiten. Du bekommst das größte Stück Torte.', c: 45000, x: 180, p: 1 }] },
    ben: { n: 'Ben „Marktblick“ Sauer', r: 'Testet Läden vor der Kamera', e: '🤳', t: 'infl', lvl: 7, ch: [
      { t: 'Ich drehe über den besten Laden der Stadt. Unter vier Sternen stelle ich die Kamera gar nicht erst an.', g: ['rep', 80], ok: 'Und … Kamera läuft! Das Video geht gerade durch die Decke.', c: 25000, x: 150 },
      { t: 'Mein Publikum liebt Service. Ich will Leute sehen, die glücklich rausgehen – viele!', g: ['stat', 'happy', 250], ok: 'Der Kommentarbereich ist ein einziges Herz.', c: 40000, x: 200 },
      { t: 'Finale: Billigo gegen dich. Gewinn zwei Wochenduelle, und ich nenne dich Laden des Jahres.', g: ['duel', 2], ok: 'Laden des Jahres! Das Schild hängst du bitte gut sichtbar auf.', c: 100000, x: 300, p: 2 }] }
  }
};
const Plus = X => {
  const { D, P, R, ri, pick, clamp, note, obj, isShelf, cap, effPrice, wholesale, ref, offered, rectDist, pathToObj, setPath, sfollow, moodF, bub, spawn, curve, dayLen, lvUp } = X, L = PlusData;
  const tal = (S, k) => (S.tal && S.tal[k]) || 0, packs = S => S.objs.filter(o => o.k === 'pack');
  function defaults(S) {
    S.web = Object.assign({ orders: [], acc: 0, rate: .75, act: null, done: 0, late: 0 }, S.web || {}); S.tal = S.tal || {}; S.talX = S.talX || 0; S.sold = S.sold || {}; S.leute = S.leute || {}; S.heute = S.heute || [];
    S.tot = Object.assign({ web: 0, eis: 0, vend: 0, happy: 0, caught: 0, recipes: 0, refused: 0 }, S.tot || {}); return S;
  }
  const mul = {   // Talente wirken als Faktoren in sim.js
    speed: S => 1 + .08 * tal(S, 'tempo'), stock: S => 1 + .3 * tal(S, 'haende'), buy: S => 1 - .02 * tal(S, 'handel'), power: S => 1 - .12 * tal(S, 'oeko'), mood: S => 1 - .15 * tal(S, 'chef'),
    spawn: S => 1 + .04 * tal(S, 'werbe') + Math.min(.06, S.objs.filter(o => o.k === 'eisbar' && o.vq > 0).length * .03), sat: S => .02 * tal(S, 'charme'), thief: S => (1 - .15 * tal(S, 'auge')) * (S.up.schranke ? .7 : 1)
  };
  // ---------- Talentbaum: ein Punkt je Stufe, dazu Punkte aus Geschichten ----------
  const talSpent = S => Object.values(S.tal).reduce((a, n) => a + n, 0), talFree = S => S.level - 1 + S.talX - talSpent(S);
  const talOk = (S, id) => { const t = L.TALENTS[id]; return !!t && tal(S, id) < t.max && talFree(S) > 0 && (!t.req || tal(S, t.req) > 0); };
  function talBuy(S, id) { if (!talOk(S, id)) return false; S.tal[id] = tal(S, id) + 1; return true; }
  function talReset(S) { const c = 20000; if (!talSpent(S)) return false; if (S.money < c) { note(S, 'Nicht genug Geld zum Umlernen.', 'bad'); return false; } S.money -= c; S.tal = {}; return true; }

  // ---------- Online-Shop ----------
  const webOpen = S => packs(S).length > 0, webMax = S => 2 + packs(S).length * 2 + (S.level > 9 ? 1 : 0), webBy = (S, id) => S.web.orders.find(o => o.id === id) || null;
  const webLine = l => l.q - l.got, webAll = o => o.items.every(l => l.got >= l.q), stockOf = (S, p) => S.objs.filter(o => isShelf(o) && o.p === p && o.qty > 0 && !o.exp);
  function webNew(S, who, pic) {   // who/pic: Zuschauer aus dem TikTok-LIVE
    if (!webOpen(S)) return null; const off = offered(S), ps = Object.keys(off).filter(p => off[p] >= 2 && !(P[p].age)); if (!ps.length || S.web.orders.length >= webMax(S) + (who ? 2 : 0)) return null;
    const n = Math.min(ps.length, ri(1, 2 + (S.level > 5 ? 1 : 0) + (S.level > 11 ? 1 : 0))), items = []; while (items.length < n) { const p = pick(ps); if (!items.some(i => i.p === p)) items.push({ p, q: Math.min(ri(1, 3), off[p]), got: 0 }); }
    const len = (130 + items.reduce((a, i) => a + i.q, 0) * 9) * (1 + .2 * tal(S, 'versand')), o = { id: S.nid++, n: who || pick(L.WEB_NAMES), items, left: len, len, by: null }; if (pic) o.pic = pic; if (who) o.fan = 1; S.web.orders.push(o); S.fx.push({ t: 'webnew', n: o.n }); return o;
  }
  const webValue = (S, o) => o.items.reduce((a, l) => a + l.got * (S.price[l.p] || ref(S, l.p)), 0);
  function webBack(S, o) { o.items.forEach(l => { let n = l.got; S.objs.forEach(s => { if (n && isShelf(s) && s.p === l.p) { const k = Math.min(n, Math.max(0, cap(S, s) - s.qty)); s.qty += k; n -= k; } }); if (n > 0) S.ramp.push({ p: l.p, n, age: 0 }); l.got = 0; }); }
  function webDrop(S, o) { S.web.orders = S.web.orders.filter(x => x !== o); if (S.web.act === o.id) S.web.act = null; }
  function webSend(S, o) {   // Paket zukleben und dem Kurierdienst übergeben
    const got = o.items.reduce((a, l) => a + l.got, 0), want = o.items.reduce((a, l) => a + l.q, 0); if (!got) return 0; const T = S.today, full = got === want, fast = o.left > o.len * .45;
    const v = webValue(S, o), sum = Math.round((v * 1.05 + L.WEB_FEE) * (1 + .08 * tal(S, 'versand')) * (full && fast ? 1.08 : 1)); S.money += sum; T.rev += sum; T.web = (T.web || 0) + sum; T.webN = (T.webN || 0) + 1; T.items += got; T.cogs += 35;
    o.items.forEach(l => { if (!l.got) return; T.cogs += wholesale(S, l.p) * l.got; T.units[l.p] = (T.units[l.p] || 0) + l.got; T.revBy[l.p] = (T.revBy[l.p] || 0) + l.got * S.price[l.p]; });
    S.web.rate = clamp(S.web.rate + (full ? fast ? .05 : .03 : -.04), .1, 1); S.web.done++; S.tot.web++; S.xp += 5 + got; S.buzz = clamp(S.buzz + (full ? .004 : 0), -.25, .5); webDrop(S, o); S.fx.push({ t: 'web', n: o.n, v: sum, fast: full && fast }); return sum;
  }
  function webTake(S, id) { const o = id != null ? webBy(S, id) : S.web.orders.filter(x => !x.by).sort((a, b) => a.left - b.left)[0]; if (!o || o.by) return false; S.web.act = o.id; S.fx.push({ t: 'webtake', n: o.n }); return true; }
  function webCancel(S, id) { const o = webBy(S, id); if (!o) return false; webBack(S, o); webDrop(S, o); S.web.rate = clamp(S.web.rate - .05, .1, 1); return true; }
  function webTick(S, d) {
    const w = S.web; w.acc += d * .0085 * (1 + .05 * S.level) * (.5 + w.rate * .8) * curve(S.t) * packs(S).length; if (w.acc >= 1) { w.acc -= 1; if (webOpen(S)) webNew(S); }
    w.orders.slice().forEach(o => { o.left -= d; if (o.left > 0) return; webBack(S, o); webDrop(S, o); w.late++; w.rate = clamp(w.rate - .08, .1, 1); S.rep = clamp(S.rep - .5, 5, 100); note(S, `📦 Zu spät: ${o.n} hat die Online-Bestellung storniert.`, 'bad'); S.fx.push({ t: 'bad' }); });
  }
  const near = (S, o, m) => rectDist(S.player.x, S.player.y, o) < (m || 1.5);
  // Aktionstaste: liefert { a, label, … } oder null. Nur ohne Karton in der Hand, damit Einräumen wie gewohnt geht
  function context(S, fd) {
    const pl = S.player, w = S.web; const h = S.customers.find(c => c.hero && ['shop', 'queue', 'leave'].includes(c.st) && !c.told && Math.hypot(c.x - pl.x, c.y - pl.y) < 1.7); if (h) return { a: 'talk', c: h, label: `💬 Mit ${L.LEUTE[h.hero].n.split(' ')[0]} reden` };
    const b = pl.carry.find(x => !x.empty); if (b) { const v = S.objs.find(o => near(S, o) && canFill(S, o, b)); return v ? { a: 'vend', o: v, label: v.k === 'eisbar' ? `🍦 Eisbar auffüllen (${b.n} Packungen)` : `🍫 Automat befüllen (${b.n} Stück)` } : null; }
    if (pl.carry.length) return null; const act = webBy(S, w.act), pk = packs(S).find(o => near(S, o));
    if (pk) { if (act) { const g = act.items.reduce((a, l) => a + l.got, 0); if (webAll(act)) return { a: 'websend', label: '📦 Paket zukleben und abschicken' }; if (g && !act.items.some(l => webLine(l) && stockOf(S, l.p).length)) return { a: 'websend', label: '📦 Teillieferung abschicken' }; } else { const n = w.orders.filter(o => !o.by).length; return n ? { a: 'webtake', label: `📦 Online-Auftrag annehmen (${n} offen)` } : { a: 'webinfo', label: '📦 Online-Shop' }; } }
    if (act) { const c = S.objs.filter(o => isShelf(o) && o.qty > 0 && !o.exp && near(S, o) && act.items.some(l => l.p === o.p && webLine(l) > 0)).sort((x, y) => fd(x) - fd(y))[0]; if (c) { const l = act.items.find(i => i.p === c.p); return { a: 'webget', o: c, l, label: `📦 Ins Paket: ${P[c.p].name.split(' ').slice(0, 2).join(' ')} (${l.got}/${l.q})` }; } }
    return null;
  }
  function act(S, c) {
    const pl = S.player; if (c.a === 'webtake') webTake(S); else if (c.a === 'webget') { c.o.qty--; c.l.got++; S.fx.push({ t: 'webget', p: c.o.p, o: c.o.id, done: webAll(webBy(S, S.web.act)) }); } else if (c.a === 'websend') webSend(S, webBy(S, S.web.act)); else if (c.a === 'webinfo') S.fx.push({ t: 'panel', n: 'web' });
    else if (c.a === 'vend') fill(S, c.o, pl.carry.find(b => !b.empty)); else if (c.a === 'talk') talk(S, c.c); else return false; return true;
  }
  function hint(S) {
    const a = webBy(S, S.web.act), pk = packs(S)[0]; if (!pk || S.phase !== 'open') return null; const pt = { x: pk.x + pk.w / 2, y: pk.y + pk.h / 2 };
    if (a) { const l = a.items.find(i => webLine(i) > 0 && stockOf(S, i.p).length); if (l) { const s = stockOf(S, l.p).sort((x, y) => rectDist(S.player.x, S.player.y, x) - rectDist(S.player.x, S.player.y, y))[0]; return { txt: `📦 Auftrag ${a.n}: hol ${webLine(l)}× ${P[l.p].name}`, x: s.x + s.w / 2, y: s.y + s.h / 2, e: P[l.p].e }; } return { txt: `📦 Alles da! Bring das Paket für ${a.n} zum Packtisch`, x: pt.x, y: pt.y, e: '📦' }; }
    const o = S.web.orders.filter(x => !x.by)[0]; return o && !S.player.carry.length && !S.staff.some(s => s.k === 'kurier' && !s.off) ? { txt: `📦 Online-Auftrag von ${o.n} – nimm ihn am Packtisch an`, x: pt.x, y: pt.y, e: '📦' } : null;
  }
  // Kurier: sammelt Aufträge selbstständig ein und packt sie
  function kurier(S, s, d) {
    const pk = packs(S)[0]; if (!pk) return; let o = S.web.orders.find(x => x.by === s.id);
    if (!o) { o = S.web.orders.find(x => !x.by && x.id !== S.web.act); if (!o) { if (rectDist(s.x, s.y, pk) > 1.2 && s.pi >= s.path.length) setPath(s, pathToObj(S, s.x, s.y, pk) || []); sfollow(s, d); return; } o.by = s.id; s.task = null; s.wt = 0; }
    if (!sfollow(s, d)) return;
    if (!s.task) { let t = null; for (const l of o.items) { if (webLine(l) <= 0 || l.no) continue; const sh = stockOf(S, l.p)[0], p = sh && pathToObj(S, s.x, s.y, sh); if (!p) { l.no = 1; continue; } setPath(s, p); t = { t: 'get', shelf: sh.id, p: l.p }; break; } if (!t) { const p = pathToObj(S, s.x, s.y, pk); if (!p) return; setPath(s, p); t = { t: 'pack' }; } s.task = t; s.wt = t.t === 'pack' ? 3.5 : 1; return; }
    s.wt -= d * (s.rate || 1) * moodF(s); if (s.wt > 0) return;
    if (s.task.t === 'get') { const sh = obj(S, s.task.shelf), l = o.items.find(i => i.p === s.task.p); if (sh && sh.p === l.p) { const k = Math.min(webLine(l), sh.qty); sh.qty -= k; l.got += k; } s.task = null; }
    else { if (!webSend(S, o)) { webDrop(S, o); note(S, `📦 ${s.name} findet nichts für ${o.n} im Regal – Auftrag storniert.`, 'bad'); S.web.rate = clamp(S.web.rate - .04, .1, 1); } s.task = null; }
  }
  // ---------- Snackautomat & Eisbar ----------
  const canFill = (S, o, b) => o.k === 'eisbar' ? b.p === 'eis' && (o.vq || 0) + 6 <= L.ICE_CAP : o.k === 'automat' && ['snack', 'getr'].includes(P[b.p].cat) && P[b.p].ref < 300 && (o.vq || 0) < L.VEND_CAP;
  function fill(S, o, b) {
    const pl = S.player, ice = o.k === 'eisbar', per = ice ? 6 : 1, n = Math.min(b.n, Math.floor(((ice ? L.ICE_CAP : L.VEND_CAP) - (o.vq || 0)) / per)); if (n <= 0) return false; const q = o.vq || 0, c = wholesale(S, b.p) / per, v = ice ? L.SCOOP : Math.ceil(ref(S, b.p) * 1.45 / 10) * 10;
    o.vc = ((o.vc || 0) * q + c * n * per) / (q + n * per); o.vp = ((o.vp || 0) * q + v * n * per) / (q + n * per); o.vq = q + n * per; b.n -= n; S.fx.push({ t: 'boxfill', k: o.k, n: n * per });
    if (b.n <= 0) { if (S.objs.some(x => x.k === 'container')) b.empty = true; else pl.carry.splice(pl.carry.indexOf(b), 1); } return true;
  }
  function vendSell(S, o, n) { n = Math.min(n, o.vq || 0); if (!n) return 0; const v = Math.round(n * o.vp), T = S.today, k = o.k === 'eisbar' ? 'eis' : 'vend'; o.vq -= n; S.money += v; T.rev += v; T.cogs += Math.round(n * o.vc); T[k] = (T[k] || 0) + v; S.tot[k] += n; S.xp += .3 * n; return v; }
  function served(S, c, sat) {   // nach dem Bezahlen: Eis, Trinkgeld
    if (sat > .8) { S.tot.happy++; if (tal(S, 'tip') && R() < .08 * tal(S, 'tip')) { const t = ri(1, 4) * 50; S.money += t; S.today.rev += t; S.today.tips = (S.today.tips || 0) + t; bub(c, '🪙'); } }
    const e = S.objs.find(o => o.k === 'eisbar' && o.vq > 0); if (!e) return; const w = { heiss: .5, sonne: .2, wolke: .12 }[S.weather] || .05;
    if (R() < w * (c.type === 'fam' || c.type === 'stud' ? 1.5 : 1)) { const n = c.type === 'fam' ? ri(2, 4) : ri(1, 2); if (vendSell(S, e, n)) { bub(c, '🍦'); e.ft = S.simT; S.fx.push({ t: 'eis', o: e.id }); } }
  }
  // ---------- Stammgäste mit Geschichte ----------
  const kap = (S, id) => S.leute[id] || (S.leute[id] = { k: 0, on: false, base: 0 }), cur = (S, id) => L.LEUTE[id].ch[kap(S, id).k] || null;
  function raw(S, g) { if (g[0] === 'sold') return (S.sold[g[1]] || 0) + (S.phase === 'summary' ? 0 : S.today.units[g[1]] || 0); if (g[0] === 'stat') return S.tot[g[1]] || 0; if (g[0] === 'duel') return S.rv.wins; return 0; }
  function goal(S, id) {   // { v, n, txt, ok }
    const c = cur(S, id); if (!c) return null; const g = c.g, st = kap(S, id); let v, n, txt;
    if (g[0] === 'have') { n = g[2] || 1; v = S.objs.filter(o => o.k === g[1]).length; txt = `${n}× ${D.OBJ[g[1]].name} aufstellen`; } else if (g[0] === 'up') { n = 1; v = S.up[g[1]] ? 1 : 0; txt = `Ausbau „${D.UPGRADES.find(u => u.id === g[1]).name}“ kaufen`; } else if (g[0] === 'rep') { n = g[1]; v = Math.round(S.rep); txt = `Ruf auf ${(g[1] / 20).toFixed(1).replace('.', ',')} Sterne bringen`; }
    else { n = g[2] || g[1]; v = st.on ? raw(S, g) - st.base : 0; txt = g[0] === 'sold' ? `${n}× ${P[g[1]].name} verkaufen` : g[0] === 'duel' ? `${n} Wochenduelle gegen Billigo gewinnen` : { cafe: `${n} Tassen oder Kuchen im Café verkaufen`, web: `${n} Online-Aufträge verschicken`, vend: `${n} Snacks am Automaten verkaufen`, recipes: `${n} Rezept-Einkäufe erfüllen`, saved: `${n} Artikel vor der Tonne retten`, caught: `${n} Ladendiebe fangen`, refused: `${n} Verkäufe an Minderjährige ablehnen`, eis: `${n} Kugeln Eis verkaufen`, wishes: `${n} Kundenwünsche erfüllen`, happy: `${n} Kunden glücklich machen` }[g[1]]; }
    return { v: clamp(v, 0, n), n, txt, ok: st.on && v >= n };
  }
  const need = (S, id) => { const c = cur(S, id); return !!c && S.level >= L.LEUTE[id].lvl && (!kap(S, id).on || goal(S, id).ok); };
  function talk(S, c) {
    const id = c.hero, H = L.LEUTE[id], st = kap(S, id), ch = cur(S, id); c.told = 1; c.mood = 100; bub(c, '💬'); if (!ch) return; const g = goal(S, id); let m = { t: 'talk', id, n: H.n };
    if (!st.on) { st.on = true; st.base = raw(S, ch.g); m.txt = ch.t; m.goal = goal(S, id).txt; }
    else if (g.ok) { S.money += ch.c; S.xp += ch.x; S.rep = clamp(S.rep + 1.5, 5, 100); S.talX += ch.p || 0; st.k++; st.on = false; m.txt = ch.ok; m.win = ch.c; m.pt = ch.p || 0; m.end = st.k >= H.ch.length; }
    else { m.txt = ch.t; m.goal = `${g.txt} (${g.v}/${g.n})`; } S.fx.push(m); return m;
  }
  function heroTick(S) {
    S.heute.forEach(h => { if (h.done || S.t < h.t) return; h.done = 1; if (!need(S, h.id)) return; const H = L.LEUTE[h.id], c = spawn(S, H.t); if (!c) return; c.hero = h.id; c.name = H.n; c.thief = false; c.reg = -1; c.age = Math.max(c.age, 30); note(S, `💬 ${H.n} ist im Laden und möchte dich sprechen.`, 'good'); S.fx.push({ t: 'hero' }); });
  }
  // ---------- Verhandeln bei Vorbestellungen ----------
  function haggle(S, id) {
    const o = (S.pre || []).find(x => x.id === id); if (!o || o.hag) return false; o.hag = 1; const r = R() - .04 * tal(S, 'charme');
    if (r < .55) { o.pay = Math.round(o.pay * 1.12); note(S, `🤝 ${o.name} zahlt 12 % mehr: ${D.fmt(o.pay)}.`, 'good'); } else if (r < .85) note(S, `🤝 ${o.name} bleibt beim Preis.`, 'info'); else { S.pre = S.pre.filter(x => x !== o); note(S, `😤 ${o.name} fand das frech und bestellt woanders.`, 'bad'); } return true;
  }
  // ---------- Personal: Erfahrung und Name ----------
  function staffXp(S, s, d) { if (s.k === 'robo' || (s.lv || 1) >= 5) return; s.sx = (s.sx || 0) + d / 600 * (1 + .5 * tal(S, 'lehre')); if (s.sx >= 2.5 * (s.lv || 1)) { s.sx = 0; lvUp(S, s); } }
  function rename(S, id, n) { const s = S.staff.find(x => x.id === id); n = String(n || '').replace(/[<>&"]/g, '').trim().slice(0, 14); if (!s || !n) return false; s.name = n; return true; }
  // ---------- Tageslauf ----------
  function tick(S, d) { webTick(S, d); heroTick(S); S.objs.forEach(o => { if (o.k !== 'automat' || !o.vq) return; o.va = (o.va || 0) + d * .03 * curve(S.t); if (o.va >= 1) { o.va -= 1; vendSell(S, o, 1); o.ft = S.simT; S.fx.push({ t: 'vend', o: o.id }); } }); }
  function day(S) {
    S.web.acc = 0; S.web.orders.forEach(o => { o.by = null; o.left = Math.max(o.left, o.len); o.items.forEach(l => { delete l.no; }); }); if (webOpen(S) && R() < .6) webNew(S);
    let night = 0; S.objs.forEach(o => { if (o.k === 'automat') night += vendSell(S, o, ri(4, 10)); }); if (night) note(S, `🌙 Der Snackautomat hat über Nacht ${D.fmt(night)} verdient.`, 'good');
    const ids = Object.keys(L.LEUTE).filter(id => need(S, id)).sort(() => R() - .5).slice(0, 2); S.heute = ids.map((id, i) => ({ id, t: ri(60, 200) + i * 190 }));
  }
  function end(S) { const T = S.today; Object.keys(T.units).forEach(p => { S.sold[p] = (S.sold[p] || 0) + T.units[p]; }); S.web.orders.forEach(o => { o.by = null; }); const e = T.ext = T.ext || {}; ['web', 'webN', 'eis', 'vend', 'tips'].forEach(k => { if (T[k]) e[k] = T[k]; }); S.staff.forEach(s => { if (s.k === 'kurier') { s.task = null; s.path = []; s.pi = 0; } }); }
  return { defaults, mul, tal, talFree, talSpent, talOk, talBuy, talReset, webOpen, webNew, webTake, webCancel, webSend, webBy, webMax, context, act, hint, kurier, canFill, fill, served, goal, kap, cur, need, talk, haggle, staffXp, rename, tick, day, end, vendSell };
};
if (typeof module !== 'undefined') module.exports = { Plus, PlusData };
