/* Ansicht „🎁 TikTok LIVE“: Spiele mit eigener, vollwertiger TikTok-Steuerung, Einrichtung und Screenshots aus dem Einsatz.
   Eine Quelle für die Startseite (index.html) und den Spiele-Hub (hub/anmacha-hub.js → RicoReWi Radio, ricorewi.de, alle einbindenden Seiten).
   Neues Spiel mit <spiel>/tiktok.js: hier unter „full“ eintragen, zwei Screenshots nach shots/tiktok/ (Regeln: TIKTOK-SPIELE.md); tools/check-games.js prüft das.
   EASYGAMES_TIKTOK.mount(element, { base: '<easygames-Adresse>', games: [Katalog], play: function (id) {} }) – Farben über --egh-* (wie im Hub). */
(function (root) {
  'use strict';
  var T = root.EASYGAMES_TIKTOK = {
    full: [
      { id: 'rico-flap', title: 'Flattersturm', kind: 'Flatter-Action', shots: ['flattersturm-quer', 'flattersturm-hoch'], alt: ['Chat-Jagd quer: Zuschauer fliegen als kleine Vögel mit Namen neben Rico, oben läuft die Flugzeit', 'Chat-Jagd hochkant: Eine Zuschauerin schenkt Rico eine Minute Flugzeit'],
        text: 'Rico fliegt nur, solange dein LIVE etwas schickt. Kommentare, Geschenke, Likes und Follows füllen seine Flugzeit, gesteuert wird er automatisch. Kommt nichts mehr, landet er und schläft, bis ihn jemand weckt. Du kannst einfach zuschauen und moderieren.',
        chat: ['irgendein Kommentar = +3 Sekunden Flugzeit', 'Spielart Flügelschlag: jede Interaktion ist ein Flügelschlag', 'Spielart Chat-Jagd: jeder Kommentar schießt auf fremde Vögel', 'auf Wunsch zählt nur ein festes Wort, zum Beispiel flieg'],
        gifts: [['🌹', 'Rose: +10 Sekunden'], ['🫰', 'Finger Heart: +30 Sekunden'], ['🍩', 'Doughnut: +1 Minute, Schutzblase'], ['🎊', 'Confetti: +3 Minuten, Notenregen'], ['🌌', 'Galaxy: +10 Minuten, neue Welt'], ['🦁', 'Lion: eine Stunde']],
        start: 'Im Hauptmenü auf „TikTok LIVE“ tippen, Spielart und Chat-Größe wählen, Flug starten. Der Probelauf zeigt alles ohne LIVE.' },
      { id: 'mimori', title: 'Plapperpfoten', kind: 'Sprechendes 3D-Haustier', shots: ['plapperpfoten-quer', 'plapperpfoten-hoch'], alt: ['Wohnzimmer quer: Zuschauer sitzen als bunte Plappis mit Namen neben dem Haustier und stimmen ab', 'Hochkant mit Frage aus dem Chat, Antwort des Haustiers und Abstimmung'],
        text: 'Deine Zuschauer ziehen als kleine Plappis mit Name und Profilbild ins Zimmer ein. Sie füttern, kitzeln und ärgern dein Mimori, stellen ihm Fragen, die es laut beantwortet, und stimmen ab, was als Nächstes passiert.',
        chat: ['!rein = als Plappi einziehen, dann !hüpf, !roll oder !kuss', '!frage Bin ich schön? = das Haustier antwortet laut', '!pizza, !kitzeln, !tanz, !pups = füttern und Quatsch machen', '1, 2, 3 = abstimmen, was als Nächstes passiert'],
        gifts: [['🌹', 'Rose: Leckerbissen'], ['🍰', 'Cake Slice: Torte ins Gesicht'], ['🫰', 'Finger Heart: Herzregen'], ['🕶️', 'Sunglasses: Riesen-Mimori'], ['🐶', 'Corgi: drei Klone'], ['🌌', 'Galaxy: Galaxie-Fell'], ['🦁', 'Lion: Mega-Show']],
        start: 'Im Spiel im PfotenPhone auf „TikTok LIVE“ tippen. Mit „Probelauf“ kannst du alles ohne LIVE ausprobieren.' },
      { id: 'brainrot-parkour', title: 'Brainrot Parkour', kind: 'Himmelstreppe', shots: ['brainrot-parkour-quer', 'brainrot-parkour-hoch'], alt: ['Himmelstreppe quer: Luftballons tragen die Figur nach oben, links stehen Helfer und rechts Bremser', 'Himmelstreppe hochkant mit Stufenzähler, Tor und Zuschauernamen'],
        text: 'Deine Figur klettert die Himmelstreppe hoch, und dein Chat entscheidet, wie weit sie kommt. Geschenke tragen sie mit Ballons, Wolken und Pizza-UFO nach oben oder werfen sie mit Tomaten, Tornado und Falltür zurück. Jedes Himmelstor zählt als Sieg.',
        chat: ['hoch = eine Stufe hinauf', 'runter = eine Stufe hinunter', 'eis = Rutsch-Eis, 10 Stufen zurück', '20 Likes = eine Stufe hinauf'],
        gifts: [['🌹', 'Rose: +1 Stufe'], ['🫰', 'Finger Heart: +10 Stufen'], ['🫶', 'Hand Heart: +100 Stufen'], ['🌌', 'Galaxy: Himmelstor, +1 Sieg'], ['🎮', 'GG: −1 Stufe'], ['🎩', 'Hat and Mustache: −50 Stufen'], ['🎊', 'Confetti: −100 Stufen']],
        start: 'Im Hauptmenü „Scala Paradiso“ wählen und auf „🔴 LIVE starten“ tippen. Mit „🧪 Probelauf“ kannst du alles ohne LIVE ausprobieren.' },
      { id: 'anmacha-kart', title: 'Kart Rush', kind: 'Kartrennen', shots: ['kart-rush-quer', 'kart-rush-hoch'], alt: ['Rennen quer: Zuschauer fahren mit Name und Profilbild über dem Kart', 'Rennen hochkant mit Zuschauer-Karts und Geschenk-Einblendung'],
        text: 'Dein Chat fährt mit: Zuschauer übernehmen die Gegner-Karts oder lenken sogar dich. Geschenke machen Karts riesig, schicken Raketen oder lösen Chaos aus, danach wählt der Chat die nächste Strecke.',
        chat: ['!rein oder ein Fahrername = mitfahren', 'links, rechts, turbo, item = eigenes Kart steuern', '1, 2, 3 = nächste Strecke wählen'],
        gifts: [['🌹', '+10 Münzen'], ['🦖', 'Riesen-Kart'], ['🎯', 'Rakete auf dich'], ['👑', 'Superfan']],
        start: 'Im Hauptmenü auf „🎵 TikTok LIVE“ tippen und eine der drei Spielarten wählen.' },
      { id: 'anmacha-funkparcours', title: 'Titanparcours', kind: 'Hindernis-Show', shots: ['titanparcours-quer', 'titanparcours-hoch'], alt: ['Duell-Rennen quer: Zuschauer laufen im TV-Studio mit eigenem Namen mit', 'Chaos-Burg hochkant: Zuschauer rennen den Hügel hinauf, Geschenk-Einblendung mit Profilbild'],
        text: 'Zuschauer laufen im Duell-Rennen und in der Chaos-Burg mit eigenem Namen gegen dich. Geschenke geben dir Turbo und Schutzengel – oder schubsen dich, machen Gegenwind und knipsen das Licht aus.',
        chat: ['rein = im nächsten Rennen mitlaufen', 'turbo, hüpf = dir helfen', 'schubs, wind = dich ärgern', 'jubel, gruss = Halle toben lassen, Name auf die Leinwand'],
        gifts: [['🌹', 'Turbo'], ['🎮', 'Schubser'], ['🍩', 'Schutzengel / +1 Herz'], ['🌌', 'Kanonenschlag']],
        start: 'Show, Duell-Rennen oder Chaos-Burg starten. Zum Mitlaufen eignen sich Duell-Rennen mit Computer-Gegnern und die Chaos-Burg.' },
      { id: 'zeitsprung', title: 'ZEITSPRUNG', kind: 'Quizshow', shots: ['zeitsprung-quer', 'zeitsprung-hoch'], alt: ['Quizrunde quer: Der Chat hat abgestimmt, die Lösung ist aufgedeckt', 'Quizrunde hochkant: Zuschauer decken die Chat-Stimmung auf'],
        text: 'Dein Chat tritt gegen dich an oder spielt allein. Jede richtige Antwort bringt Punkte, am Ende steht ein Siegertreppchen mit den Namen deiner Zuschauer.',
        chat: ['A, B, C oder D schreiben = Antwort geben', '„Punkte“ schreiben = eigenen Rang sehen'],
        gifts: [['🫰', '+10 Sekunden'], ['🍩', 'Chat-Stimmung zeigen'], ['🫶', 'Doppelte Punkte'], ['🌌', 'Dreifache Punkte']],
        start: 'Im Spiel auf „🎵 TikTok LIVE“ tippen und vor der Show „Studio gegen Chat“ oder „Der Chat spielt allein“ wählen.' },
      { id: 'FunkhausReality', title: 'Funkhaus Reality', kind: 'Reality-Show', shots: ['funkhaus-quer', 'funkhaus-hoch'], alt: ['Live-Show quer: Der Chat stimmt ab, wer gehen muss', 'Live-Show hochkant mit Abstimmung und Geschenke-Legende'],
        text: 'Zuschauer ziehen selbst als Bewohner ein, steuern ihre Figur und entscheiden mit echten Stimmen, wer das Haus verlässt.',
        chat: ['!rein = als Bewohner einziehen', '1, 2, 3, 4 oder Name = abstimmen', '!tanz, !pool, !sofa, !essen = eigene Figur steuern'],
        gifts: [['🌹', 'Fan-Power'], ['🎉', 'Hausparty'], ['🪣', 'Eimer Wasser auf dich'], ['👑', 'Superfan']],
        start: 'Einfach eine Staffel starten. Sobald TikTok verbunden ist, macht der Chat mit.' },
      { id: 'anmacha-urwaldlager', title: 'Urwaldlager', kind: 'Dschungel-Show', shots: ['urwaldlager-quer', 'urwaldlager-hoch'], alt: ['Prüfung quer: Eine Zuschauerin kippt Schleim über die Figur', 'Prüfung hochkant: Zuschauer-Joker mit Live-Abstimmung'],
        text: 'Der Chat entscheidet, wer in die Prüfung muss, und schickt dir mittendrin Schleim, Kakerlaken oder zum Glück auch mal extra Zeit.',
        chat: ['1, 2, 3 oder Name = abstimmen', '!schleim, !kakerlaken = Plage schicken', '!ruhe, !klatschen = dir helfen'],
        gifts: [['🌸', 'Kakerlaken'], ['🧴', 'Schleim'], ['🍩', '+10 Sekunden'], ['🧢', 'Riesenspinne']],
        start: 'Show starten. In den Einstellungen steht „TikTok-Zuschauer stimmen ab“ schon auf „Automatisch“.' },
      { id: 'anmacha-markthalle', title: 'Marktrausch', kind: 'Supermarkt', shots: ['marktrausch-quer', 'marktrausch-hoch'], alt: ['Laden quer: Zuschauer lassen es Geld regnen und kommen einkaufen', 'Laden hochkant mit Geldregen und Geschenke-Legende'],
        text: 'Zuschauer kommen mit ihrem Namen als Kunden in deinen Laden. Geschenke bringen Geldregen, Kundenansturm oder eine Diebesbande.',
        chat: ['!kaufen = als Kunde kommen', '!regen, !sonne, !schnee = Wetter ändern', '!werbung = mehr Kundschaft'],
        gifts: [['🌹', 'Du kommst als Kunde'], ['🎊', 'Kundenansturm'], ['💸', 'Geldregen +250 €'], ['🌌', 'Diebesbande']],
        start: 'Laden öffnen, dann geht es los. Kunden und Diebe kommen nur bei offenem Laden.' },
      { id: 'sendemast-sumo', title: 'WUCHTKRONE', kind: '3D-Sumo-Arena', shots: ['wuchtkrone-quer', 'wuchtkrone-hoch'], alt: ['Ring quer: Eine Zuschauerin kämpft als Ringer mit ihrem Namen mit', 'Ring hochkant: Zuschauer machen den Ringer riesig und frieren Gegner ein'],
        text: 'Zuschauer springen mit ihrem Namen selbst in den Ring und kämpfen mit. Geschenke füllen deine Wucht, machen dich riesig oder lassen Blitze und Sterne einschlagen.',
        chat: ['!ringer = selbst in den Ring springen', '!wucht, !schild, !gaben = helfen', '!wind, !blitz = Chaos'],
        gifts: [['🌹', 'Du springst in den Ring'], ['🫶', 'Volle Wucht'], ['🧢', 'Riesenringer'], ['🦁', 'Der Ring bebt']],
        start: 'Einen Kampf starten. Die Aktionen wirken, sobald die Runde läuft.' },
      { id: 'funkelfall', title: 'FUNKELFALL', kind: '3D-Inselabenteuer', shots: ['funkelfall-quer', 'funkelfall-hoch'], alt: ['Insel quer: Eine Zuschauerin schickt fünf Gegner mit ihrem Namen', 'Insel hochkant: Ein Zuschauer macht die Figur riesig'],
        text: 'Zuschauer hüpfen mit ihrem Namen als Gegner in dein Level. Geschenke bringen Herzen, Schilde und Funkenregen, oder sie knipsen das Licht aus.',
        chat: ['!hopsa, !flatter, !rollo = als Gegner mitspielen', '!herz = ein Herz schenken', '!wind, !sprung, !nacht = Chaos'],
        gifts: [['🌹', 'Du hüpfst als Hopsa ins Level'], ['🫶', 'Funkenregen'], ['🧢', 'Riesenfigur'], ['🦁', 'Eine ganze Bande']],
        start: 'Ein Level starten. Die Aktionen wirken nur im laufenden Level, nicht im Menü oder in der Pause.' },
      { id: 'anmacha-quest-rpg', title: 'Aetherion', kind: 'Rollenspiel', shots: ['aetherion-quer', 'aetherion-hoch'], alt: ['Kampf quer: Zuschauer füllen die IP-Leisten und lassen Blitze einschlagen', 'Höhle hochkant: Heilung und ein geschickter Gegner'],
        text: 'Zuschauer reisen mit: Sie heilen die Gruppe, füllen die IP-Leisten, werfen Gold zu oder stellen euch einen Gegner in den Weg.',
        chat: ['!heilung, !gold, !trank = euch helfen', '!gegner = einen Gegner schicken'],
        gifts: [['🌹', 'Heilung'], ['🫰', 'Goldregen'], ['🎮', 'Gegner'], ['🍩', 'IP voll'], ['🌌', 'Blitzgewitter']],
        start: 'Spielstand laden oder neu beginnen. Während Gesprächen und Filmszenen ruhen die Aktionen.' },
      { id: 'tausend-banner', title: 'Tausend Banner', kind: 'Schlachten-Action', shots: ['tausendbanner-quer', 'tausendbanner-hoch'], alt: ['Schlacht quer: Zuschauer schicken Leibgarde, Hinterhalt und einen Offizier mit eigenem Namen', 'Schlacht hochkant mit Zuschauer-Aktionen'],
        text: 'Zuschauer greifen in deine Schlacht ein: mit Heilung und Leibgarde oder mit einem Hinterhalt. Mit dem passenden Geschenk stehen sie dir als feindlicher Offizier mit eigenem Namen gegenüber.',
        chat: ['!heilung, !garde, !eile = dir helfen', '!hinterhalt = Gegner schicken'],
        gifts: [['🌹', 'Heilung'], ['🫰', 'Leibgarde'], ['🎮', 'Hinterhalt'], ['🐕', 'Offizier mit deinem Namen']],
        start: 'Eine Schlacht starten. Die Aktionen wirken nur im laufenden Kampf, bei zwei Geräten beim Gastgeber.' }
    ],
    // eigene Aktionen, aber ohne Chat-Modus und empfohlene Geschenke-Belegung
    extra: [
      { id: 'ricopoly', title: 'Ricopoly', text: 'Geldregen, Steuer oder „Pleite!“ für den Spieler am Zug' },
      { id: 'anmacha-podcast-tycoon', title: 'AnMaCha Podcast Studio', text: 'Springen, Schallwelle, Senderwechsel und Applaus' }
    ]
  };
  var WIN = 'https://github.com/ricorewioriginal-collab/easygames/releases/download/windows/easygames-Setup-x64.exe', HOME = 'https://ricorewioriginal-collab.github.io/easygames/';
  var CSS = '.ttl{--a:var(--egh-accent,#fe2c55);--c:var(--egh-card,rgba(255,255,255,.06));--m:var(--egh-muted,#b8c7d8);--l:var(--egh-line,rgba(255,255,255,.14));--r:var(--egh-radius,16px);display:block;font-size:1rem;line-height:1.5;text-align:left}' +
    '.ttl *{box-sizing:border-box}.ttl h3{margin:0;font-size:1.35rem;line-height:1.2}.ttl h4{margin:0 0 6px;font-size:.95rem}.ttl p{margin:0;color:var(--m)}' +
    '.ttl-top{display:grid;gap:8px;margin:0 0 20px}.ttl-top h2{margin:0;font-size:clamp(1.5rem,4vw,2.1rem);line-height:1.15}.ttl-top p{max-width:68ch}' +
    '.ttl-g{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:16px 20px;align-items:start;padding:16px;margin:0 0 18px;border:1px solid var(--l);border-radius:var(--r);background:var(--c)}' +
    '.ttl-s{display:grid;grid-template-columns:minmax(0,3.16fr) minmax(0,1fr);gap:10px;align-items:start}.ttl-s button,.ttl-set button{display:block;width:100%;padding:0;margin:0;border:0;border-radius:10px;overflow:hidden;background:#05070f;cursor:zoom-in;line-height:0}' +
    '.ttl-s img,.ttl-set img{display:block;width:100%;height:auto}.ttl button:focus-visible,.ttl a:focus-visible{outline:3px solid #25f4ee;outline-offset:2px}' +
    '.ttl-t{display:flex;flex-direction:column;gap:12px;min-width:0}.ttl-t small{color:var(--m);font-size:.85rem}.ttl ul,.ttl ol{margin:0;padding-left:1.2em;color:var(--m)}.ttl li{margin:2px 0}.ttl li b{color:inherit}' +
    '.ttl-gi{display:flex;flex-wrap:wrap;gap:6px;list-style:none;padding:0!important}.ttl-gi li{margin:0;padding:4px 10px;border:1px solid var(--l);border-radius:999px;font-size:.85rem}' +
    '.ttl-b{display:flex;flex-wrap:wrap;gap:8px;margin-top:auto}.ttl .ttl-k{display:inline-flex;align-items:center;justify-content:center;width:auto;min-height:44px;margin:0;padding:9px 16px;border:1px solid var(--l);border-radius:999px;background:transparent;color:inherit;font:inherit;font-weight:700;font-size:.92rem;line-height:1.2;text-decoration:none;text-transform:none;letter-spacing:normal;cursor:pointer}' +
    '.ttl .ttl-k.p{border-color:transparent;background:#fe2c55;color:#fff}.ttl .ttl-k:hover{border-color:#25f4ee}' +
    '.ttl,.ttl-set{scroll-margin-top:150px}.ttl-set:focus{outline:none}.ttl-set{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:20px;padding:18px;margin:0 0 18px;border:1px solid rgba(37,244,238,.45);border-radius:var(--r);background:rgba(37,244,238,.06)}.ttl-set>div{display:flex;flex-direction:column;gap:12px;min-width:0}.ttl-set ol{color:inherit}.ttl-set li{margin:6px 0}.ttl-set details{border-top:1px solid var(--l);padding-top:10px}.ttl-set summary{cursor:pointer;font-weight:700}.ttl-set summary~*{margin-top:8px}' +
    '.ttl-x{display:grid;gap:8px;padding:0;margin:0 0 12px}.ttl-x div{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;padding:10px 14px;border:1px solid var(--l);border-radius:12px}.ttl-x div span{flex:1;min-width:180px;color:var(--m)}' +
    '.ttl-z{position:fixed;inset:0;z-index:2147482600;display:grid;place-items:center;padding:14px;background:rgba(3,5,14,.92);cursor:zoom-out}.ttl-z img{max-width:100%;max-height:calc(100vh - 90px);max-height:calc(100dvh - 90px);border-radius:12px}.ttl-z button{position:absolute;right:14px;bottom:14px;min-height:44px;padding:10px 18px;border:0;border-radius:999px;background:#fff;color:#0a0a12;font:700 15px system-ui,sans-serif;cursor:pointer}' +
    '@media(max-width:820px){.ttl-g,.ttl-set{grid-template-columns:minmax(0,1fr);gap:14px;padding:14px}.ttl .ttl-b .ttl-k{flex:1 1 auto}}';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function img(base, name, alt, w, h) { return '<button type="button" data-ttz="' + esc(name) + '" aria-label="Bild vergrößern: ' + esc(alt) + '"><img src="' + esc(base + 'shots/tiktok/' + name + '.webp') + '" alt="' + esc(alt) + '" width="' + w + '" height="' + h + '" loading="lazy" decoding="async"></button>'; }
  T.overlay = function (id) { return HOME + 'stream.html?game=' + encodeURIComponent(id) + '&tiktok=1'; };
  T.has = function (id) { return T.full.some(function (g) { return g.id === id; }); };
  T.html = function (base, games) {
    var known = function (g) { return !games || !games.length || games.some(function (x) { return x.id === g.id; }); }, li = function (a) { return a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join(''); };
    var full = T.full.filter(known), extra = T.extra.filter(known);
    return '<div class="ttl"><div class="ttl-top"><h2>TikTok LIVE: Dein Chat spielt mit</h2><p>Diese ' + full.length + ' Spiele sind komplett für TikTok LIVE gebaut. Kommentare, Geschenke und Likes lösen echte Ereignisse im Spiel aus, und deine Zuschauer sehen ihren Namen dabei im Bild.</p>' +
      '<div class="ttl-b"><button type="button" class="ttl-k p" data-ttset>So richtest du es ein</button></div></div>' +
      full.map(function (g) {
        return '<article class="ttl-g"><div class="ttl-s">' + img(base, g.shots[0], g.alt[0], 1120, 630) + img(base, g.shots[1], g.alt[1], 540, 960) + '</div><div class="ttl-t"><div><h3>' + esc(g.title) + '</h3><small>' + esc(g.kind) + '</small></div><p>' + esc(g.text) + '</p>' +
          '<div><h4>Das schreibt dein Chat</h4><ul>' + li(g.chat) + '</ul></div></div><div><h4>Das bewirken Geschenke</h4><ul class="ttl-gi">' + g.gifts.map(function (x) { return '<li>' + x[0] + ' ' + esc(x[1]) + '</li>'; }).join('') + '</ul></div><div class="ttl-t">' +
          '<p><b>Start:</b> ' + esc(g.start) + '</p><div class="ttl-b"><button type="button" class="ttl-k p" data-ttplay="' + esc(g.id) + '">▶ Spielen</button><button type="button" class="ttl-k" data-ttcopy="' + esc(g.id) + '">Overlay-Link kopieren</button><a class="ttl-k" target="_blank" rel="noopener" href="' + esc(T.overlay(g.id) + '&setup=1') + '">Geschenke einstellen</a></div></div></article>';
      }).join('') +
      '<section class="ttl-set" data-ttsetup tabindex="-1"><div><h3>So richtest du es ein</h3><p>Du brauchst einen Windows-PC und einen TikTok-Account, der live gehen darf.</p><ol>' +
      '<li><b>easygames für Windows</b> herunterladen und installieren.</li><li>In der App links unten auf <b>„🎁 TikTok LIVE“</b> klicken. Fehlt noch Node.js, bietet die App die Installation an. Danach easygames neu starten.</li>' +
      '<li>Deinen <b>TikTok-Namen</b> eintragen und auf <b>„▶ Verbinden“</b> klicken. Die Verbindung steht, sobald du live bist.</li><li>Spiel starten und in TikTok LIVE Studio oder OBS das <b>Spielfenster aufnehmen</b>.</li></ol>' +
      '<div class="ttl-b"><a class="ttl-k p" href="' + WIN + '">⬇ Windows-App laden</a><a class="ttl-k" target="_blank" rel="noopener" href="' + HOME + 'einbinden.html#tiktok">Ausführliche Anleitung</a></div>' +
      '<details><summary>Lieber ohne App, direkt als Overlay?</summary><p>Lade die <a style="color:inherit" href="' + HOME + 'tools/TikTok-Start.bat" download>TikTok-Start.bat</a>, starte sie per Doppelklick und lass das Fenster offen. Kopiere dann oben beim Spiel den Overlay-Link und füge ihn in OBS oder TikTok LIVE Studio als Browserquelle ein.</p></details>' +
      '<p>Welches Geschenk was auslöst, kannst du je Spiel selbst ändern. Die Verbindung zu TikTok ist inoffiziell und kann zeitweise ausfallen, wenn TikTok etwas umstellt.</p></div>' +
      '<div>' + img(base, 'einstellungen', 'Einstellungen: Geschenke den Aktionen im Spiel zuweisen', 1000, 900) + '<small style="color:var(--m)">Hier legst du fest, was jedes Geschenk auslöst.</small></div></section>' +
      (extra.length ? '<h3 style="margin:22px 0 4px">Mit einzelnen TikTok-Aktionen</h3><p style="margin:0 0 10px">Hier gibt es ein paar eigene Aktionen, die du Geschenken selbst zuweist.</p><div class="ttl-x">' + extra.map(function (g) { return '<div><b>' + esc(g.title) + '</b><span>' + esc(g.text) + '</span><button type="button" class="ttl-k" data-ttplay="' + esc(g.id) + '">▶ Spielen</button></div>'; }).join('') + '</div>' : '') +
      '<p>Alle anderen easygames-Spiele kann dein Chat ebenfalls steuern, dort drücken Kommentare und Geschenke die Knöpfe des Controllers.</p><p style="margin-top:8px"><small>Die Bilder sind echte Aufnahmen aus den Spielen. Die Zuschauer darauf sind Test-Zuschauer.</small></p></div>';
  };
  function zoom(src, alt, back) {
    var d = document.createElement('div'); d.className = 'ttl-z'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', alt);
    d.innerHTML = '<img src="' + esc(src) + '" alt="' + esc(alt) + '"><button type="button">Schließen</button>';
    var shut = function () { d.remove(); document.removeEventListener('keydown', key, true); if (back) back.focus({ preventScroll: true }); }, key = function (e) { if (e.key === 'Escape' || e.key === 'GoBack' || e.key === 'BrowserBack') { e.preventDefault(); e.stopPropagation(); shut(); } else if (e.key === 'Tab') { e.preventDefault(); } };
    d.addEventListener('click', shut); document.addEventListener('keydown', key, true); document.body.appendChild(d); d.querySelector('button').focus();
  }
  T.mount = function (el, o) {
    o = o || {}; var base = o.base || HOME;
    if (!document.getElementById('ttl-css')) { var s = document.createElement('style'); s.id = 'ttl-css'; s.textContent = CSS; document.head.appendChild(s); }
    el.innerHTML = T.html(base, o.games);
    if (el.__ttl) return; el.__ttl = 1;
    el.addEventListener('click', function (e) {
      var q = function (k) { return e.target.closest('[data-' + k + ']'); }, p = q('ttplay'), z = q('ttz'), c = q('ttcopy');
      if (p) { if (o.play) o.play(p.getAttribute('data-ttplay')); }
      else if (z) { var i = z.querySelector('img'); zoom(i.src, i.alt, z); }
      else if (q('ttset')) { var t = el.querySelector('[data-ttsetup]'); t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' }); t.focus({ preventScroll: true }); }
      else if (c) {
        var url = T.overlay(c.getAttribute('data-ttcopy')), ok = function () { var x = c.textContent; if (c.__t) return; c.__t = 1; c.textContent = 'Link kopiert'; setTimeout(function () { c.textContent = x; c.__t = 0; }, 1800); }, ask = function () { root.prompt('Overlay-Link:', url); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, ask); else ask();
      }
    });
  };
})(window);
