'use strict';
/* Bunte Insel – „Die Inselreise“: ein roter Faden durchs Spiel. 9 Kapitel mit je 3 kleinen Zielen, danach das Insel-Fest.
   Nichts wird gesperrt – die Welt bleibt frei. Die Ziele hängen an Stickern (kids.earn) bzw. an Ereignissen (z. B. „mit jemandem reden“),
   bereits Geschafftes wird automatisch abgehakt. Sehr sparsam: nur eine kleine Anzeige + ein Fenster, keine 3D-Objekte. */
BI.STORY = [
  { icon: '🏝️', name: 'Ankommen', intro: 'Willkommen auf der Bunten Insel! Ich bin Rosi, die Bürgermeisterin. Hilf mir beim großen Insel-Fest! Sag erst mal Hallo – der Pfeil ⬇️ zeigt dir, zu wem.', /* kurz: Kinder sollen gleich loslegen */
    tasks: [['ev', 'talk', '💬', 'Sprich mit jemandem (tippe auf eine Person)'], ['stk', 'pack', '🎒', 'Öffne deinen Rucksack (🎒 oben links)'], ['stk', 'guide', '🧭', 'Lass dir den Weg zeigen (🧭 oben links)']] },
  { icon: '🚗', name: 'Unterwegs', intro: 'Die Einladungen zum Fest müssen verteilt werden! Steig in ein Fahrzeug, erledige einen Auftrag für die Leute – und hol mit dem Zug die Festmusiker vom Bahnhof ab.',
    tasks: [['stk', 'ride', '🚗', 'Steig in ein Fahrzeug'], ['ev', 'mission', '📦', 'Erledige einen Auftrag (im Fahrzeug „Ja“ sagen)'], ['stk', 'train', '🚂', 'Fahr mit dem Zug', 'station']] },
  { icon: '🏠', name: 'Zuhause', intro: 'Zum Fest kommen Gäste – auch zu dir nach Hause! Richte dein Zimmer schön ein, ernte etwas im Garten für die Gäste und schlaf dich gut aus.',
    tasks: [['stk', 'room', '🛋️', 'Richte dein Zimmer ein', 'home'], ['stk', 'garden', '🌻', 'Ernte etwas im Garten', 'garden'], ['stk', 'sleep', '😴', 'Schlaf in deinem Bett', 'home']] },
  { icon: '🚜', name: 'Auf dem Bauernhof', intro: 'Ohne Essen kein Fest! Bauer Heinz braucht Hilfe: Streichle die Tiere, mäh ein Feld für frisches Heu und koch etwas Leckeres in der Hofküche.',
    tasks: [['stk', 'animal', '🐄', 'Streichle ein Tier auf dem Hof', 'zoo'], ['stk', 'farm', '🌾', 'Mäh ein Feld mit dem Traktor', 'fields'], ['stk', 'cook', '🍳', 'Koche etwas in der Hofküche', 'hof']] },
  { icon: '🛍️', name: 'Im Ort', intro: 'Jetzt schmücken wir den Ort! Kauf etwas für die Deko, gewinn in der Schießbude Preise für die Tombola und mach ein schönes Foto für das Fest-Plakat.',
    tasks: [['stk', 'shopper', '🛒', 'Kaufe etwas in einem Laden', 'shop'], ['stk', 'shoot', '🎯', 'Spiel in der Schießbude', 'range'], ['stk', 'photo', '📸', 'Mach ein Foto (📷 oben links)']] },
  { icon: '🗺️', name: 'Abenteuer', intro: 'Für die Festbühne brauchen wir Holz – hau einen Baum! Die alte Fest-Schatzkiste ist auch verschwunden: Such einen Schatz. Und hoch über der Insel, im Himmels-Parcours, hängen wir die Fest-Fahnen auf.',
    tasks: [['stk', 'tree', '🌳', 'Hau einen Baum (geh nah ran und tippe 🪓)'], ['stk', 'treasure', '🗺️', 'Finde einen Schatz (🎉 → Spiele → Schatzsuche)'], ['stk', 'obby', '🏁', 'Schaffe den Himmels-Parcours', 'obby']] },
  { icon: '🛡️', name: 'Mutprobe', intro: 'Jedes Fest braucht einen mutigen Helden! Gewinne einen Kampf in der Arena, segle aufs Meer, um das Feuerwerk vom Schiff zu holen, und flieg mit dem Hubschrauber über die Insel, um alle einzuladen.',
    tasks: [['stk', 'fight', '🥊', 'Gewinne einen Kampf in der Arena', 'arena'], ['stk', 'boat', '⛵', 'Segle mit dem Boot', 'pier'], ['stk', 'heli', '🚁', 'Flieg mit dem Hubschrauber', 'heli']] },
  { icon: '🎉', name: 'Spaß-Tag', intro: 'Fast fertig! Jetzt testen wir die Fest-Attraktionen: Fahr Karussell im Freizeitpark, schau den Festfilm im Kino und spring ins Freibad.',
    tasks: [['stk', 'park', '🎡', 'Fahr eine Attraktion im Freizeitpark', 'park'], ['stk', 'cinema', '🎬', 'Schau einen Film im Kino', 'cinema'], ['stk', 'swim', '🏊', 'Spring ins Freibad', 'pool']] },
  { icon: '🎢', name: 'Parkdirektor', intro: 'Das Fest findet im Freizeitpark statt – und der gehört jetzt dir! Geh ins Park-Büro am Eingang, bau Wege, Fahrgeschäfte und Buden und mach den Park richtig beliebt. Dann kann das Fest beginnen!',
    tasks: [['stk', 'tybuild', '🔨', 'Baue etwas im Freizeitpark (Park-Büro am Eingang)', 'park'], ['stk', 'tymis', '📋', 'Schließe eine Park-Mission ab', 'park'], ['stk', 'tystar', '🌟', 'Erreiche 3 Sterne Parkbewertung', 'park']] }
];
BI.createStory = function (G) {
  const { A, fx, P, save, say } = G, $ = id => document.getElementById(id), K = { open: false }, ST = BI.STORY;
  const S = () => save.story || (save.story = { c: 0, ev: {}, seen: false });
  const done = t => t[0] === 'stk' ? (save.stk || []).includes(t[1]) : !!(S().ev[t[1]]) || (t[1] === 'talk' && (save.talked || []).length > 0); // alte Gespräche zählen mit
  const rw = () => S().rw || (S().rw = {}); // Ziele, für die es schon den Stern gab
  K.chapter = () => ST[S().c] || null;
  K.finished = () => S().c >= ST.length;
  K.index = () => S().c;
  K.data = () => ST.map(c => ({ icon: c.icon, name: c.name, intro: c.intro, tasks: c.tasks.map(t => ({ icon: t[2], text: t[3] })) }));
  /* Bewohner erzählen vom Fest und geben einen Tipp zum nächsten Ziel – so hängen Gespräche und Inselreise zusammen */
  K.hintLine = function () { if (save.mode !== 'story') return null; const c = K.chapter(); if (!c) { const L = G.lights && G.lights(); return L && L.n < L.of ? ['Rosi plant das Fest der Welten!', 'Alle Welten wollen mitfeiern!', 'Hast du schon ein Weltenlicht gefunden?'][(Math.random() * 3) | 0] + ' 🌟 ' + L.n + '/' + L.of + ' Weltenlichter – jede Inselgeschichte bringt eins.' : null; } const n = next(); if (!n) return null; const T = ['Hast du schon gehört? Bürgermeisterin Rosi bereitet das große Insel-Fest vor!', 'Ich freu mich so aufs Insel-Fest!', 'Rosi sagt, du hilfst beim Insel-Fest – toll!'];
    return T[(Math.random() * T.length) | 0] + ' Tipp: ' + n[3].replace(/ \(.*\)$/, '') + '.'; };
  const storyOn = () => save.mode === 'story'; /* Hauptgeschichte (Kapitel, Rosi, Ansagen) nur im Story-Modus; in der Freien Welt zählt der Fortschritt still mit */
  K.storyOn = storyOn;
  K.total = () => ST.length + (BI.INSELSTORY ? BI.INSELSTORY.length : 0); /* Inselreise + eine Geschichte je Welt = ganze Hauptgeschichte */
  K.finish = () => { S().c = ST.length; G.persist(); renderChip(); };
  const chip = $('questChip'); BI.injectLogCss();
  /* Story-Modus: ein Ziel in einer noch gesperrten Welt (z. B. Freizeitpark) nicht als Erstes anzeigen, solange es offene Ziele gibt */
  const locked = t => { try { return !!(t[4] && G.destLocked && G.destLocked(t[4])); } catch (e) { return false; } };
  function next() { const c = K.chapter(); return c ? c.tasks.find(t => !done(t) && !locked(t)) || c.tasks.find(t => !done(t)) : null; }
  /* Nach der Inselreise (nur Story-Modus): oben die Welt zeigen, die als Nächstes aufgeht – roter Faden bis zur letzten Insel */
  function worldGoal() {
    const L = G.worldLog ? G.worldLog() : null; if (!L) return null; const ws = L.worlds.filter(w => !w.open).sort((a, b) => b.p / b.of - a.p / a.of); if (!ws.length) return null;
    const w = ws[0], r = w.reqs.find(q => !q.ok); return { icon: r ? r.icon : w.icon, title: '🔓 ' + w.icon + ' ' + w.name + ' freischalten (' + w.p + '/' + w.of + ')', text: r ? r.text : '' };
  }
  function renderChip() {
    /* EINE Hauptgeschichte oben: Inselgeschichte der Welt, auf der man steht → Inselreise-Kapitel → nächste Welt der Hauptgeschichte → Hof-Aufgabe */
    const put = (i, t, x) => { $('qcIcon').textContent = i; $('qcTitle').textContent = t; $('qcText').textContent = x; };
    if (!storyOn()) { const ig = G.islandGoal ? G.islandGoal() : null; if (ig) return put(ig.icon, '📜 ' + ig.title, ig.text); const fq = G.farmGoal ? G.farmGoal() : ''; if (fq) return put('🚜', 'Hof-Aufgabe', fq); return; } /* Freie Welt: keine Hauptgeschichte, nur was hier vor Ort zu tun ist */
    { const ig = G.islandGoal ? G.islandGoal() : null; if (ig) { const mg = G.mainGoal ? G.mainGoal(ST.length, K.total()) : null; if (mg && mg.key === ig.key) return put(mg.icon, mg.title, ig.text); return put(ig.icon, '📜 ' + ig.title, ig.text); } }
    const c = K.chapter(); if (!c) { const mg = G.mainGoal ? G.mainGoal(ST.length, K.total()) : null; if (mg && !mg.locked) return put(mg.icon, mg.title, mg.text); const wg = worldGoal(); if (wg) return put(wg.icon, wg.title, wg.text); const fq = G.farmGoal ? G.farmGoal() : ''; if (fq) return put('🚜', 'Hof-Aufgabe', fq); chip.hidden = true; return; } const n = next(), k = c.tasks.filter(done).length;
    $('qcIcon').textContent = n ? n[2] : c.icon; $('qcTitle').textContent = 'Kapitel ' + (S().c + 1) + '/' + K.total() + ' · ' + c.name + ' (' + k + '/3)'; $('qcText').textContent = n ? n[3] : '';
  }
  /* Fortschritt prüfen: abgehakte Ziele melden, Kapitel abschließen (beim Laden still nachholen) */
  function check(quiet) {
    const s = S(); let moved = 0;
    while (s.c < ST.length) {
      const c = ST[s.c]; if (!c.tasks.every(done)) break;
      let extra = 0; for (const t of c.tasks) if (!rw()[t[1]]) { rw()[t[1]] = 1; if (!quiet) extra++; } /* vorher (z. B. in einem früheren Kapitel) erledigte Ziele bekommen ihren Stern jetzt */
      s.c++; moved++; s.last = 5 + extra; if (!quiet) G.addStars(5 + extra); if (!quiet && storyOn()) { A.fanfare && A.fanfare(); fx.burst(P.x, 2.6, P.z, 50, [BI.C.gold, BI.C.pink, BI.C.blue, BI.C.green], 9, 1.6, 28, 7); }
      if (s.c >= ST.length) { finale(quiet); break; }
    }
    if (moved) { G.persist(); const c = K.chapter(); if (!storyOn()) { /* still */ } else if (!quiet && c) { const n = s.last; setTimeout(() => announce(c, '✅ Kapitel geschafft! +' + n + ' ⭐ · '), 900); } else if (quiet && c) say('📖 Du warst schon fleißig! Weiter geht’s mit Kapitel ' + (s.c + 1) + ': ' + c.icon + ' ' + c.name, 4200); }
    renderChip(); if (K.open) render(); return moved;
  }
  function announce(c, pre) { const head = (pre || '').replace('👩‍💼 Bürgermeisterin Rosi: ', '') + '📖 Kapitel ' + (S().c + 1) + ': ' + c.icon + ' ' + c.name; if (G.talk) { G.talk('Bürgermeisterin Rosi', '👩‍💼', [head + ' – ' + c.intro]); return; } say((pre || '') + head, 4200); if (A.speak) A.speak(c.intro); }
  function finale(quiet) {
    const again = (save.stk || []).includes('hero'); /* wer die Reise schon vor dem Parkdirektor-Kapitel geschafft hat, bekommt den Festpreis nicht doppelt */
    if (!storyOn()) { if (!quiet && !again) G.addStars(20); if (G.earn) G.earn('hero'); return; }
    if (!quiet && !again) { G.addStars(20); A.fanfare && A.fanfare(); for (let i = 0; i < 4; i++) setTimeout(() => fx.burst(P.x + (Math.random() - .5) * 8, 6 + Math.random() * 4, P.z + (Math.random() - .5) * 8, 60, [BI.C.gold, BI.C.pink, BI.C.blue, BI.C.green, BI.C.orange], 12, 1.8, 26, 6), i * 450); }
    if (G.earn) G.earn('hero');
    say('🏆 Die Inselreise ist geschafft! Großes Insel-Fest – du bist jetzt Inselheld! ' + (quiet || again ? '' : '+20 ⭐ ') + '· Das Feuerwerk hat man in allen Welten gesehen: Hilf jeder Welt bei ihrer Geschichte, dann feiern alle das 🌟 Fest der Welten!', 7000);
    if (!quiet && !again && G.bridge) setTimeout(() => G.bridge(), 11000); /* roter Faden: Rosi schickt einen gleich zur ersten Welt */
    if (!quiet && !again && A.speak) A.speak('Hurra! Das große Insel-Fest beginnt, und du bist unser Inselheld! Unser Feuerwerk hat man in allen Welten gesehen – jetzt möchten alle mitfeiern. Hilf jeder Welt bei ihrer Geschichte, dann feiern wir zusammen das Fest der Welten!');
  }
  /* Ereignisse von außen */
  K.note = function (k) { const s = S(); if (s.ev[k]) return; const c = K.chapter(); if (!c || !c.tasks.some(t => t[0] === 'ev' && t[1] === k)) { s.ev[k] = 1; return; } s.ev[k] = 1; tick(c, k); };
  K.onEarn = function (id) { const c = K.chapter(); if (c && c.tasks.some(t => t[0] === 'stk' && t[1] === id)) tick(c, id); };
  function tick(c, k) { const t = c.tasks.find(q => q[1] === k); if (!rw()[k]) { rw()[k] = 1; G.addStars(1); } A.ding && A.ding(); G.persist(); if (!check(false) && storyOn()) { setTimeout(() => say('📖 ✔ ' + t[2] + ' ' + t[3].replace(/ \(.*\)$/, '') + ' +1 ⭐', 2600), 1200); renderChip(); if (K.open) render(); } } // schließt das Ziel das Kapitel ab, spricht nur die Kapitel-Ansage (sonst würde sie abgeschnitten)
  /* ---------- Fenster ---------- */
  function render() {
    const s = S(), box = $('questNow'), list = $('questList'); box.innerHTML = ''; list.innerHTML = '';
    const L = G.log ? G.log() : {};
    BI.renderTaskLog(box, { story: { finished: K.finished(), chapters: ST.map((c, i) => ({ icon: c.icon, name: c.name, intro: c.intro, cur: i === s.c, done: i < s.c, tasks: c.tasks.map(t => ({ icon: t[2], text: t[3], ok: done(t), dest: t[4] })) })) },
      farm: L.farm, einsatz: L.einsatz, mission: L.mission, daily: L.daily, extras: L.extras, world: G.worldLog ? G.worldLog() : null, guide: id => { K.close(); G.guideTo(id); } });
  }
  K.show = function () { if (K.open) return; K.open = true; G.setStick(0, 0); S().seen = true; G.persist(); render(); $('questPanel').hidden = false; };
  K.close = function () { if (!K.open) return; K.open = false; $('questPanel').hidden = true; G.updateButtons(true); };
  $('questClose').addEventListener('click', K.close); chip.addEventListener('click', () => K.show());
  $('questRead').addEventListener('click', () => { const c = K.chapter(); if (c && A.speak) A.speak(c.intro); });
  /* Start: bereits Geschafftes nachholen; beim allerersten Mal das erste Kapitel ansagen (kein Fenster, damit nichts im Weg ist) */
  let introT = S().seen ? -1 : (save.intro ? 2.5 : 5.5), fgT = 0; /* beim allerersten Start erst den Steuerungs-Hinweis lesen lassen */
  K.introPending = () => introT > 0 && storyOn(); /* Freie Welt: keine Begrüßung, die auf sich warten lässt */
  K.start = function () { check(true); renderChip(); };
  K.update = function (dt, playing, free) {
    fgT -= dt; if (fgT <= 0) { fgT = .5; renderChip(); } chip.hidden = !playing || !free.hud || (!storyOn() ? !((G.islandGoal && G.islandGoal()) || (G.farmGoal && G.farmGoal())) : false) || (K.finished() && !(G.farmGoal && G.farmGoal()) && !(G.islandGoal && G.islandGoal()) && !(G.mainGoal && G.mainGoal(ST.length, K.total())) && !worldGoal()) || !free.hud; /* nach der Inselreise: Inselgeschichte bzw. nächste Welt */
    if (introT > 0 && playing && free.idle && storyOn() && !document.body.classList.contains('fighting')) { /* nicht mitten in einen Kampf hineinreden */ introT -= dt; if (introT <= 0) { introT = -1; S().seen = true; const c = K.chapter(); if (c) announce(c, '👩‍💼 Bürgermeisterin Rosi: '); } }
  };
  return K;
};
