// FUNKHAUS – Die Live-WG: Spiel-Inhalte (Deutsch)
export const TRAITS = ['ehrgeizig','herzlich','intrigant','lustig','ruhig','chaot','ehrlich','eitel'];

// m = Modell (menschen.js), g = Geschlecht für die Stimme. Alle Bewohner sind erfunden und volljährig.
export const CAST = [
  { n:'Mira', age:24, job:'Podcast-Produzentin', bio:'Will unbedingt ganz nach oben und prüft dafür jedes Spiegelbild.', traits:['ehrgeizig','eitel'], g:'f', m:'r08' },
  { n:'Jonas', age:31, job:'Altenpfleger', bio:'Hört zu, bleibt gelassen und umarmt auch den schlimmsten Morgenmuffel.', traits:['herzlich','ruhig'], g:'m', m:'r03' },
  { n:'Leyla', age:27, job:'Stand-up-Comedienne', bio:'Hat auf alles eine Pointe und sagt trotzdem, was sie denkt.', traits:['lustig','ehrlich'], g:'f', m:'r14' },
  { n:'Tobi', age:22, job:'Student der Medienkunde', bio:'Sein Bett ist ein Schlachtfeld, seine Laune bombig.', traits:['chaot','lustig'], g:'m', m:'r05' },
  { n:'Hanna', age:35, job:'Hebamme', bio:'Sagt dir die Wahrheit mit einer Tasse Tee in der Hand.', traits:['ehrlich','herzlich'], g:'f', m:'r04' },
  { n:'Kemal', age:29, job:'Fitnesstrainer', bio:'Steht um fünf auf, bleibt cool und will am Ende die Krone.', traits:['ehrgeizig','ruhig'], g:'m', m:'r12' },
  { n:'Svenja', age:26, job:'Influencerin', bio:'Für das perfekte Foto flüstert sie auch mal ein Gerücht ins Ohr.', traits:['eitel','intrigant'], g:'f', m:'r06' },
  { n:'Pia', age:23, job:'Floristin', bio:'Bringt gute Laune mit und verteilt Herzlichkeit wie Konfetti.', traits:['lustig','herzlich'], g:'f', m:'r00' },
  { n:'Dario', age:33, job:'Friseur', bio:'Sein Haar sitzt immer, sein Chaos findet man trotzdem überall.', traits:['eitel','chaot'], g:'m', m:'r21' },
  { n:'Fenja', age:28, job:'Rechtsreferendarin', bio:'Hat große Ziele und sagt dir offen, wenn du im Weg stehst.', traits:['ehrgeizig','ehrlich'], g:'f', m:'r02' },
  { n:'Lukas', age:38, job:'Bibliothekar', bio:'Ruhig wie ein Lesesaal, mit trockenem Humor im Gepäck.', traits:['ruhig','lustig'], g:'m', m:'r28' },
  { n:'Yara', age:30, job:'Start-up-Gründerin', bio:'Webt Netze im Hintergrund und kennt nur ein Ziel: gewinnen.', traits:['intrigant','ehrgeizig'], g:'f', m:'r19' },
  { n:'Malik', age:25, job:'DJ und Kellner', bio:'Stolpert in jede Situation und sagt frei heraus, was Sache ist.', traits:['chaot','ehrlich'], g:'m', m:'r09' },
  { n:'Naomi', age:27, job:'Tänzerin', bio:'Herzensgut, und findet in jedem Raum das beste Licht.', traits:['herzlich','eitel'], g:'f', m:'r16' },
  { n:'Vincent', age:41, job:'Anwalt und Hobby-Zauberer', bio:'Spricht leise, lächelt fein und hat immer ein Ass im Ärmel.', traits:['intrigant','ruhig'], g:'m', m:'r07' },
  { n:'Samuel', age:32, job:'Marathonläufer', bio:'Sagt, was er denkt, und rennt dem Sieg hinterher.', traits:['ehrlich','ehrgeizig'], g:'m', m:'r23' },
];

export const ROOMS = { schlaf:'im Schlafzimmer', bad:'im Bad', sprech:'im Sprechzimmer', chef:'in der Chef-Suite', kueche:'in der Küche', wohn:'im Loft', garten:'im Garten', bau:'auf der Baustelle', bauschlaf:'im Schlaflager', baugarten:'im Hinterhof', geheim:'im Geheimraum', markt:'im Supermarkt', '':'im Haus' };

export const TEXT = {
  talk: {
    ok: [
      '{a} und {b} plaudern {r} stundenlang und verstehen sich blendend.',
      '{a} erzählt {b} {r} eine Anekdote, und beide lachen Tränen.',
      '{a} und {b} entdecken {r}, dass sie dieselbe Lieblingsserie haben.',
      'Ein tiefes Gespräch {r}: {a} öffnet sich, {b} hört aufmerksam zu.',
      '{a} und {b} teilen {r} ein Stück Schokolade und ein paar Sorgen.',
      '{b} gibt {a} {r} einen Rat, und der sitzt wirklich.',
    ],
    bad: [
      '{a} redet {r} so lange, dass {b} mit offenen Augen einschläft.',
      '{a} und {b} missverstehen sich {r} komplett und reden aneinander vorbei.',
      '{a} fragt {b} {r} etwas Dummes, und die Stimmung kippt.',
      '{b} verdreht {r} die Augen, als {a} zum dritten Mal dieselbe Story erzählt.',
      'Das Gespräch {r} läuft aus dem Ruder: {a} und {b} schweigen sich an.',
    ],
  },
  cook: {
    ok: [
      '{a} und {b} zaubern {r} ein Festmahl, das nach Sieg schmeckt.',
      '{a} schnippelt, {b} rührt, und {r} duftet das ganze Haus.',
      '{a} und {b} kochen {r} Hand in Hand, und das Salz sitzt perfekt.',
      '{b} lobt {a} {r} für die Soße, und {a} strahlt wie ein Scheinwerfer.',
      '{a} und {b} backen {r} Pfannkuchen, und alle stehen Schlange.',
      'Beim Kochen {r} wird gelacht: {a} und {b} naschen und würzen die Freundschaft.',
    ],
    bad: [
      '{a} verwechselt {r} Zucker und Salz, und {b} schluckt tapfer.',
      '{a} und {b} streiten {r} über das Rezept, und die Nudeln kleben.',
      '{a} lässt {r} den Reis anbrennen, und {b} reißt die Fenster auf.',
      '{b} schneidet {r} Zwiebeln und weint, {a} lacht und fängt sich einen Blick.',
      'Das Essen {r} wird ungenießbar, und {a} schiebt es auf {b}.',
    ],
  },
  alliance: {
    ok: [
      '{a} und {b} besiegeln {r} per Handschlag eine Allianz.',
      '{a} flüstert {b} {r} einen Plan zu, und {b} nickt entschlossen.',
      '{a} und {b} schwören {r}, sich gegenseitig durch die Woche zu tragen.',
      'Neues Bündnis {r}: {a} und {b} halten ab jetzt zusammen.',
      '{b} sagt {r} ja zu {a}, und ein geheimes Zeichen wird vereinbart.',
      '{a} und {b} stoßen {r} mit Saft auf ihre neue Allianz an.',
    ],
    bad: [
      '{a} bietet {b} {r} ein Bündnis an, doch {b} lehnt kühl ab.',
      'Jemand lauscht {r}, als {a} und {b} ihre Allianz planen.',
      '{b} verplappert sich {r}, und {a}s Plan ist kein Geheimnis mehr.',
      '{a} und {b} geraten {r} wegen der Rollenverteilung aneinander.',
      '{b} sagt {r} zu, grinst aber, und {a} ahnt nichts Gutes.',
    ],
  },
  tease: {
    ok: [
      '{a} stichelt {r} gegen {b}, und der Spruch sitzt, ohne zu verletzen.',
      '{a} nimmt {b} {r} liebevoll auf die Schippe, und alle lachen.',
      '{a} und {b} liefern sich {r} ein Wortgefecht mit Applaus.',
      '{a} gibt {b} {r} einen frechen Spitznamen, der sofort hängen bleibt.',
      '{b} kontert {r} spitz, aber {a} nimmt es mit Humor.',
      '{a} ärgert {b} {r} mit einem Streich, und der Haussegen hängt nur leicht schief.',
    ],
    bad: [
      '{a} geht {r} zu weit, und {b} verlässt wortlos den Raum.',
      'Der Spruch von {a} {r} trifft {b} tiefer als gedacht.',
      '{b} kontert {r} so scharf, dass {a} sprachlos bleibt.',
      '{a} stichelt {r} gegen {b}, und die ganze WG geht auf Abstand.',
      'Der Scherz {r} geht nach hinten los, und {a} muss sich bei {b} entschuldigen.',
    ],
  },
  secret: {
    ok: [
      '{a} vertraut {b} {r} ein Geheimnis an, und {b} schweigt wie ein Grab.',
      '{a} flüstert {b} {r} ein Geheimnis, und die beiden rücken näher zusammen.',
      '{b} verspricht {a} {r}, nichts zu verraten, und hält Wort.',
      '{a} gesteht {b} {r} eine alte Peinlichkeit und fühlt sich leichter.',
      '{a} beichtet {b} {r} sein Lampenfieber, und {b} macht Mut.',
      'Ein stiller Moment {r}: {a} teilt ein Geheimnis, {b} nimmt es dankbar an.',
    ],
    bad: [
      '{a} vertraut {b} {r} ein Geheimnis an, doch {b} plaudert es sofort aus.',
      'Die Wand ist dünn: {b} hört {r} das Geheimnis von {a} und erzählt es weiter.',
      '{b} lacht {r} über das Geheimnis von {a}, und das tut weh.',
      '{a} bereut {r}, {b} etwas erzählt zu haben, denn {b} grinst verdächtig.',
      'Ein Mikrofon {r} läuft mit, und das Geheimnis von {a} und {b} ist auf Sendung.',
    ],
  },
  rumor: {
    ok: [
      '{a} streut {r} ein Gerücht über {b}, und niemand ahnt die Quelle.',
      '{a} flüstert {r} Halbwahrheiten über {b}, und die Runde glaubt jedes Wort.',
      '{a} deutet {r} an, {b} spiele falsch, und die Zweifel wachsen.',
      'Das Gerücht über {b} wandert {r} von Ohr zu Ohr, dank {a}.',
      '{a} lässt {r} beiläufig fallen, {b} lästere über alle, und es wirkt.',
      '{b} merkt {r} nichts, während {a} das Gerücht genüsslich weiterspinnt.',
    ],
    bad: [
      '{b} belauscht {r}, wie {a} das Gerücht streut, und stellt {a} zur Rede.',
      'Das Gerücht von {a} über {b} fliegt {r} auf, und alle blicken auf {a}.',
      '{a} verhaspelt sich {r} beim Gerücht über {b} und macht sich lächerlich.',
      '{b} dreht {r} den Spieß um und deckt die Lüge von {a} auf.',
      'Niemand glaubt {r} {a}s Gerede über {b}, und {a} verliert Sympathien.',
    ],
  },
  show: {
    ok: [
      '{a} legt {r} einen Auftritt hin, bei dem das Publikum applaudiert.',
      '{a} rockt {r} das Mikrofon, und die Hörer drehen auf.',
      '{a} liefert {r} eine Moderation wie aus dem Bilderbuch.',
      'Die Hörer lieben es: {a} erzählt {r} eine Geschichte mit Gänsehaut.',
      '{a} improvisiert {r} einen Song, und die Anrufleitung glüht.',
      '{a} strahlt {r} ins Mikro und gewinnt jede Menge neue Fans.',
    ],
    bad: [
      '{a} verpatzt {r} den Einsatz, und die Hörer schalten genervt um.',
      '{a} vergisst {r} den Text und stammelt sich durch die Sendung.',
      'Das Mikrofon pfeift {r} laut, und {a} verliert den Faden.',
      '{a} versteht die Frage {r} falsch, und der Auftritt wird peinlich.',
      '{a} hustet {r} mitten in den Jingle, und die Regie seufzt.',
    ],
  },
  relax: {
    ok: [
      '{a} streckt sich {r} aus und lädt die Akkus wieder auf.',
      '{a} liest {r} ein Buch und vergisst den ganzen Trubel.',
      '{a} atmet {r} tief durch und findet die innere Ruhe.',
      '{a} summt {r} leise vor sich hin und fühlt sich pudelwohl.',
      '{a} legt {r} die Füße hoch und gönnt sich eine Auszeit.',
      '{a} schließt {r} die Augen und tankt neue Energie.',
    ],
    bad: [
      '{a} will {r} entspannen, doch der Lärm der Mitbewohner nervt.',
      '{a} schläft {r} ein und verpasst die Hälfte vom Tag.',
      '{a} grübelt {r} nur über die nächste Nominierung nach.',
      'Kaum liegt {a} {r} bequem, klingelt schon der Wecker der Redaktion.',
      '{a} streckt sich {r} aus und rutscht unsanft vom Sofa.',
    ],
  },
};

export const EVENTS = {
  party: [
    'Küchenparty! Alle tanzen zwischen Töpfen und Pfannen, und die Stimmung kocht über.',
    'Jemand dreht das Radio auf, und die Küche verwandelt sich in einen Club.',
    'Spontane Party in der Küche: Löffel werden zu Mikrofonen, die Laune steigt.',
    'Chips, Musik und gute Laune: Das Funkhaus feiert in der Küche bis spät.',
  ],
  fight: [
    '{a} und {b} geraten wegen des Abwaschs aneinander, und die Türen knallen.',
    'Dicke Luft: {a} wirft {b} vor, immer das letzte Wort zu haben.',
    '{a} und {b} streiten über die Fernbedienung, und der Rest hält Popcorn bereit.',
    'Zwischen {a} und {b} fliegen die Fetzen, und das ganze Haus lauscht.',
  ],
  birthday: [
    '{a} hat heute Geburtstag, und das Haus singt schief, aber laut.',
    'Alles Gute, {a}! Die Mitbewohner basteln eine Torte aus Keksen.',
    'Geburtstag im Funkhaus: {a} bekommt eine Krone aus Alufolie.',
    '{a} wird ein Jahr älter, und die Hörer schicken eine Glückwunschsendung.',
  ],
  blackout: [
    'Stromausfall! Das Funkhaus liegt im Dunkeln, und Taschenlampen tanzen durch die Flure.',
    'Es wird stockfinster, und jemand schreit im Flur. Es war nur der Kühlschrank.',
    'Das Licht fällt aus, und alle rücken im Kerzenschein zusammen.',
    'Blackout im Haus: Man hört nur Gekicher und das Tapsen der Füße.',
  ],
  rain: [
    'Regen im Garten! Alle rennen mit Decken über dem Kopf zurück ins Haus.',
    'Ein Platzregen fegt über den Garten, und die Wäsche hängt klatschnass.',
    'Es schüttet in Strömen, und die Gartenstühle schwimmen davon.',
    'Der Garten wird zum Matschfeld, und die Gummistiefel haben ihren großen Auftritt.',
  ],
  gift: [
    'Überraschungspaket der Hörer! Darin: Süßigkeiten, Socken und eine Karte voller Grüße.',
    'Die Hörer schicken ein Paket, und das Haus jubelt über Kekse und Brettspiele.',
    'Post von draußen! Ein Karton voller Snacks sorgt für Freudentänze.',
    'Ein Paket der Hörer landet im Flur, und alle stürzen sich neugierig darauf.',
  ],
  gossip: [
    '{a} belauscht zufällig, wie {b} über einen Mitbewohner tuschelt.',
    'Hinter der Tür hört {a}, was {b} wirklich über die anderen denkt.',
    '{a} steht lauschend am Fenster, als {b} ein pikantes Geheimnis ausplaudert.',
    '{a} schnappt ein Telefonat von {b} auf und schweigt vielsagend.',
  ],
  burnt: [
    'Es riecht verbrannt: Das Abendessen ist ein Fall für die Mülltonne.',
    'Der Rauchmelder schlägt Alarm, denn der Auflauf ist pechschwarz.',
    'Angebranntes Essen! Heute gibt es Toast und viel Humor.',
    'In der Küche qualmt es, und die Pizza hat sich in Kohle verwandelt.',
  ],
  karaoke: [
    'Karaoke-Abend! Das Wohnzimmer bebt, und niemand trifft einen Ton.',
    'Beim Karaoke singt das ganze Haus aus voller Kehle, aber ohne Gnade.',
    'Das Mikrofon wandert von Hand zu Hand, und jede Nummer wird gefeiert.',
    'Karaoke im Funkhaus: Die Nachbarn klopfen, doch der Refrain muss sein.',
  ],
  insomnia: [
    '{a} kann nicht schlafen und tigert nachts durchs dunkle Haus.',
    'Um drei Uhr nachts sitzt {a} wach in der Küche und starrt in den Kühlschrank.',
    '{a} wälzt sich hin und her und zählt Schäfchen, aber die streiken.',
    'Schlaflos im Funkhaus: {a} lauscht dem Rauschen der Heizung.',
  ],
};

export const VOICE = {
  weekStart: [
    'Woche {w} im Funkhaus beginnt: Die Mikrofone sind an, die Nerven blank.',
    'Woche {w} bricht an, und das Funkhaus knistert vor Spannung.',
    'Willkommen zu Woche {w}: Wer sendet, bleibt. Wer patzt, wackelt.',
    'Woche {w} im Funkhaus beginnt, und die Hörer sind wach wie nie.',
    'Der Zeiger springt: Woche {w} geht auf Sendung.',
  ],
  task: [
    'Eure Wochenaufgabe: Zeigt, dass ihr als Team ein Programm füllen könnt.',
    'Die Aufgabe dieser Woche lautet: Unterhaltet die Hörer, ohne zu streiten.',
    'Heute wartet eine Aufgabe, die Mut, Humor und Teamgeist verlangt.',
    'Die Wochenaufgabe steht an: Wer glänzt, wird belohnt.',
    'Hört gut zu, Bewohner: Die Hörer haben sich eine knifflige Aufgabe ausgedacht.',
  ],
  taskWin: [
    '{a} hat die Aufgabe gemeistert und sichert sich den Applaus der Hörer.',
    'Die Aufgabe geht an {a}, und der Jubel hallt durchs Funkhaus.',
    'Bravo, {a}! Diese Runde gehört dir.',
    '{a} hat gewonnen und darf sich diese Woche besonders sicher fühlen.',
  ],
  nomIntro: [
    'Nun geht jeder Bewohner einzeln ins Sprechzimmer und nennt seine Namen.',
    'Die Nominierungen beginnen: Einer nach dem anderen betritt das Sprechzimmer.',
    'Es wird ernst, denn jeder Bewohner muss im Sprechzimmer Farbe bekennen.',
    'Die Tür zum Sprechzimmer geht auf, und die Wahl der Namen beginnt.',
  ],
  nomResult: [
    '{a} und {b} sind nominiert, und die Hörer entscheiden über ihr Schicksal.',
    'Die Entscheidung ist gefallen: {a} und {b} stehen zur Wahl.',
    'Zittern müssen diese Woche {a} und {b}.',
    'Es trifft {a} und {b}, und nun hat das Publikum das Wort.',
  ],
  nomResult3: [
    '{a}, {b} und {c} sind nominiert, und die Hörer haben nun die Wahl.',
    'Drei Namen stehen zur Wahl: {a}, {b} und {c}.',
    'Zittern müssen diese Woche {a}, {b} und {c}.',
    'Es trifft {a}, {b} und {c}, und das Publikum spricht das Machtwort.',
  ],
  voteIntro: [
    'Die Hörer haben abgestimmt, und die Leitungen glühen noch.',
    'Das Votum der Hörer liegt vor, und es wird still im Funkhaus.',
    'Die Stimmen sind gezählt, und die Spannung ist zum Greifen nah.',
    'Die Hörer haben entschieden, und gleich wissen wir mehr.',
  ],
  leave: [
    '{a}, die Hörer haben entschieden: Du musst das Funkhaus verlassen.',
    'Das war es für {a}, denn das Funkhaus muss ohne dich weitersenden.',
    '{a} muss das Funkhaus verlassen, und die Tür fällt leise ins Schloss.',
    'Schluss für {a}: Dein Mikrofon wird abgeschaltet.',
    'Die Hörer haben gesprochen, {a}. Pack deine Sachen, es ist vorbei.',
    'Auf Wiederhören, {a}! Du musst das Funkhaus verlassen.',
  ],
  safe: [
    '{a} darf bleiben, und die Hörer atmen auf.',
    'Aufatmen im Funkhaus: {a} bleibt im Spiel.',
    'Die Hörer geben {a} eine weitere Chance.',
  ],
  finalIntro: [
    'Nur noch drei Bewohner sind übrig: {a}, {b} und {c} stehen im Finale.',
    'Das große Finale naht, denn {a}, {b} und {c} kämpfen um die Krone.',
    'Die letzten drei im Funkhaus: {a}, {b} und {c}. Wer wird Hörerliebling?',
  ],
  winner: [
    '{a} ist der Hörerliebling und wird zum Sieger des Funkhauses gekrönt.',
    'Der Sieger steht fest: {a} hat die Herzen der Hörer erobert.',
    'Applaus für {a}, den strahlenden Gewinner im Funkhaus.',
    '{a} gewinnt, und im ganzen Land drehen sich die Radios auf Anschlag.',
    'Das Publikum hat entschieden: {a} ist der Hörerliebling!',
  ],
  night: [
    'Es wird still im Funkhaus: Die Nachtruhe beginnt.',
    'Die Lichter gehen aus, und nur das Radio flüstert leise weiter.',
    'Gute Nacht, Funkhaus. Morgen wartet ein neuer Tag voller Überraschungen.',
    'Nachtruhe im Funkhaus: Wer jetzt noch tuschelt, tut das auf eigene Gefahr.',
  ],
  morning: [
    'Guten Morgen im Funkhaus! Der Kaffee läuft, und die Laune schwankt.',
    'Ein neuer Tag bricht an, und das Funkhaus gähnt herzhaft.',
    'Guten Morgen, ihr Langschläfer. Die Hörer sind schon seit Stunden wach.',
    'Die Sonne kitzelt die Antenne: Guten Morgen im Funkhaus!',
  ],
  welcome: [
    'Willkommen im Funkhaus! Die neuen Bewohner ziehen ein, und die Show beginnt.',
    'Herzlich willkommen: Fremde Menschen, ein Haus, unzählige Hörer.',
    'Das Funkhaus öffnet seine Tür, und die neuen Bewohner stolpern hinein.',
  ],
};

export const TIPS = [
  'Das Glücksrad bestimmt das Einkaufsgeld: ein bis drei Euro je Bewohner. Im Laden hast du 60 Sekunden und darfst nur ein Teil tragen.',
  'Nudeln allein machen niemanden glücklich. Mit Soße und Käse wird daraus ein Essen für alle.',
  'Auf den Bildschirmen siehst du, was im anderen Bereich passiert. Manchmal verrät dort jemand seinen Plan.',
  'Zwischen den Waren kann ein Umschlag liegen. Schutz, Zwangsnominierung oder ein Partyabend, du weißt es erst danach.',
  'Nach Pool, Whirlpool und Dusche: Mikrofon wieder anlegen, sonst gibt es eine Verwarnung.',
  'Beim Lästern hört immer jemand mit. Zuhören ist oft klüger als mitreden.',
  'Schlafen am Tag ist verboten. Die Regie weckt jeden.',
  'Lies die Eigenschaften deiner Mitbewohner: Wer lustig ist, will lachen, wer ehrlich ist, will Klartext.',
  'Wer beliebt ist, übersteht das Votum. Studio-Momente und gute Szenen bringen Fans.',
  'Hungrig und müde läufst du in der Arena langsamer. Iss und schlaf vor der Show.',
  'Gerüchte wirken schnell, können aber auf dich zurückfallen.',
  'Sprich dich vor der Nominierung ab: Zwei Stimmen auf denselben Namen sind Gold wert.',
  'Am roten Telefon wartet Glück oder Pech. Wer abhebt, kann nicht mehr zurück.',
  'Als Haus-Chef bist du sicher, aber wer nominiert wird, vergisst das nicht.',
  'Geschenke vom Kiosk öffnen Türen, die Worte nicht öffnen.',
];

/* Gespräche: Bewohner sagt etwas (f), drei Antworten [Text, Eigenschaften, denen das gefällt, Eigenschaften, die es stört] */
export const TOPICS = [
  { f:'Ich hab die halbe Nacht wach gelegen. Dieses Haus macht was mit mir.', a:[['Komm her, ich hör dir zu.',['herzlich','ruhig','ehrlich'],['ehrgeizig']],['Schlaf ist für Leute ohne Kameras!',['lustig','chaot','eitel'],['ruhig']],['Dann bist du in der Arena leichte Beute.',['ehrgeizig','intrigant'],['herzlich']]] },
  { f:'Wer hat eigentlich schon wieder nicht abgewaschen?', a:[['Ich mach das schnell. Kein Ding.',['herzlich','ruhig'],['intrigant']],['Ehrlich? Das warst du selbst.',['ehrlich','lustig'],['eitel']],['Ich sag dir, wer’s war. Aber psst.',['intrigant','chaot'],['ehrlich']]] },
  { f:'Was machst du, wenn du das Ding hier gewinnst?', a:[['Eine Party, bei der alle eingeladen sind!',['lustig','herzlich','chaot'],[]],['Ich hab einen Plan. Und der ist groß.',['ehrgeizig','eitel'],['ruhig']],['Erst mal ganz lange schweigen.',['ruhig','ehrlich'],['eitel']]] },
  { f:'Sag mal, wie sehe ich heute aus?', a:[['Umwerfend. Die Kamera klebt an dir.',['eitel','herzlich'],['ehrlich']],['Wie jemand, der hier zwei Wochen wohnt.',['lustig','ehrlich'],['eitel']],['Aussehen gewinnt keine Challenge.',['ehrgeizig','ruhig'],['eitel']]] },
  { f:'Ich vermisse mein Zuhause. Mehr, als ich dachte.', a:[['Erzähl mir von deinen Leuten.',['herzlich','ehrlich','ruhig'],[]],['Wir sind doch jetzt deine schräge Familie!',['lustig','chaot'],['intrigant']],['Heimweh kostet Punkte. Reiß dich zusammen.',['ehrgeizig'],['herzlich','ruhig']]] },
  { f:'Manche hier spielen doch nur eine Rolle.', a:[['Stimmt. Ich mag dich, weil du echt bist.',['ehrlich','herzlich'],['intrigant']],['Wen meinst du? Mir kannst du’s sagen.',['intrigant','chaot'],['ruhig']],['Rolle? Ich spiele Hauptrolle!',['eitel','lustig'],['ehrlich']]] },
  { f:'Hast du auch so einen Hunger? Ich könnte ein Klavier essen.', a:[['Setz dich, ich koch uns was.',['herzlich','ruhig'],[]],['Mit oder ohne Pedale?',['lustig','chaot'],['ehrgeizig']],['Hunger macht wach. Nutz das.',['ehrgeizig'],['herzlich','lustig']]] },
  { f:'Was denkst du, wer hier am gefährlichsten ist?', a:[['Die, die immer lächeln.',['intrigant','ruhig'],['herzlich']],['Ich. Mit Abstand.',['eitel','ehrgeizig','lustig'],['ruhig']],['Keiner. Wir sind doch Menschen.',['herzlich','ehrlich'],['intrigant']]] },
  { f:'Ich glaub, die da draußen mögen mich nicht.', a:[['Bleib du selbst, das merken die Leute.',['ehrlich','ruhig','herzlich'],[]],['Dann gib ihnen eine Show!',['eitel','chaot','ehrgeizig'],['ruhig']],['Vielleicht mögen sie deine Socken nicht.',['lustig'],['eitel']]] },
  { f:'Ich könnte heute einfach mal nichts tun.', a:[['Perfekt. Wir tun zusammen nichts.',['ruhig','herzlich','lustig'],['ehrgeizig']],['Nichts da, ab zum Training!',['ehrgeizig'],['ruhig','chaot']],['Dann klauen wir Schokolade!',['chaot','lustig'],['ehrlich']]] },
  { f:'Letzte Nacht hat jemand geschnarcht wie ein Traktor.', a:[['Das war ich. Tut mir leid!',['ehrlich','herzlich'],[]],['Das war Musik! Feldfunk FM.',['lustig','chaot'],['eitel']],['Merk dir, wer. Das kann man nutzen.',['intrigant','ehrgeizig'],['ehrlich']]] },
  { f:'Würdest du jemanden verraten, um ins Finale zu kommen?', a:[['Nein. Dann lieber nach Hause.',['ehrlich','herzlich','ruhig'],['intrigant']],['Es ist ein Spiel. Also ja.',['ehrgeizig','intrigant'],['herzlich']],['Kommt drauf an, wie viel Pizza es gibt.',['lustig','chaot'],['ehrgeizig']]] },
  { f:'Ich hab vorhin im Garten geweint. Sag’s keinem.', a:[['Bei mir ist das sicher. Umarmung?',['herzlich','ruhig','ehrlich'],[]],['Tränen bringen Fans, wusstest du das?',['intrigant','eitel'],['herzlich','ehrlich']],['Der Rasen brauchte eh Wasser.',['lustig','chaot'],['eitel']]] },
  { f:'Welche Musik läuft bei dir, wenn du aufräumst?', a:[['Schlager. Volle Lautstärke!',['lustig','herzlich','chaot'],['eitel']],['Etwas Ruhiges, zum Nachdenken.',['ruhig','ehrlich'],['chaot']],['Aufräumen lasse ich andere.',['eitel','intrigant'],['ehrlich','herzlich']]] },
  { f:'Ich hab das Gefühl, hinter meinem Rücken wird geredet.', a:[['Dann frag offen. Ich komm mit.',['ehrlich','herzlich'],['intrigant']],['Klar wird geredet. Du bist interessant!',['eitel','lustig'],['ruhig']],['Ich hör mich mal um. Für dich.',['intrigant','ehrgeizig'],[]]] },
  { f:'Wollen wir heute Abend was Verrücktes machen?', a:[['Bin dabei! Arschbombe in den Pool!',['chaot','lustig'],['ruhig']],['Lagerfeuer und Geschichten?',['ruhig','herzlich','ehrlich'],[]],['Nur, wenn es gut aussieht.',['eitel','ehrgeizig'],['chaot']]] },
  { f:'Ich vertraue hier eigentlich niemandem.', a:[['Verstehe ich. Lass dir Zeit.',['ruhig','ehrlich','herzlich'],[]],['Kluge Entscheidung. Außer bei mir.',['intrigant','lustig'],['ehrlich']],['Vertrauen ist Schwäche.',['ehrgeizig'],['herzlich','ruhig']]] },
  { f:'Was war der peinlichste Moment deines Lebens?', a:[['Oh, da muss ich dir was erzählen …',['lustig','chaot','ehrlich'],[]],['Ich hatte keine. Nächste Frage.',['eitel','ehrgeizig'],['ehrlich','lustig']],['Erst du. Dann ich.',['ruhig','intrigant'],[]]] },
  { f:'Die Regie beobachtet uns doch die ganze Zeit.', a:[['Dann winken wir mal freundlich!',['lustig','herzlich','eitel'],[]],['Ich vergesse die Kameras einfach.',['ruhig','ehrlich'],['eitel']],['Gut so. Sollen sie sehen, wer gewinnt.',['ehrgeizig','chaot'],[]]] },
  { f:'Ich hab mich mit jemandem gestritten. War ich zu hart?', a:[['Ein bisschen. Entschuldige dich.',['ehrlich','herzlich','ruhig'],['eitel']],['Nein! Endlich mal Action.',['chaot','lustig'],['ruhig','herzlich']],['Hart ist gut. Bleib dabei.',['ehrgeizig','intrigant'],['herzlich']]] },
];

/* Szenen: Bewohner kommen auf dich zu. w = Wirkung: s Sympathie bei a, o Sympathie bei b, p Beliebtheit, m Stimmung, f Funken */
export const SZENEN = [
  { t:'{a} zieht dich zur Seite: „{b} redet schlecht über dich. Was machen wir?“', o:[['Ich rede offen mit {b}.',{s:3,o:8,p:4}],['Rache ist süß. Wir halten zusammen.',{s:12,o:-14,p:-2}],['Ich glaub dir kein Wort.',{s:-12,o:4,p:1}]] },
  { t:'{a} hat Schokolade gefunden, die eigentlich {b} gehört. „Halbe-halbe?“', o:[['Her damit!',{s:8,o:-10,m:8}],['Die geben wir {b} zurück.',{s:-3,o:12,p:4}],['Wir teilen sie mit allen.',{s:3,o:3,p:5}]] },
  { t:'{a} und {b} streiten lautstark. Beide sehen dich an: „Sag du doch mal was!“', o:[['{a} hat recht.',{s:14,o:-14}],['{b} hat recht.',{s:-14,o:14}],['Ihr umarmt euch jetzt. Beide.',{s:4,o:4,p:6}]] },
  { t:'{a} flüstert: „Wenn du mich schützt, schütze ich dich. Deal?“', o:[['Deal!',{s:16,p:-1,ally:1}],['Ich verspreche nichts.',{s:-4,p:2}],['Das erzähl ich {b}.',{s:-20,o:10,p:-3}]] },
  { t:'{a} will dir einen neuen Look verpassen. Mitten im Loft, vor allen Kameras.', o:[['Leg los!',{s:10,p:5,m:4}],['Nur, wenn ich dich auch darf!',{s:6,p:7}],['Finger weg von meinen Haaren.',{s:-6,p:-1}]] },
  { t:'{a} sitzt still in der Ecke. „Ich glaube, ich pack meine Sachen.“', o:[['Bleib. Wir schaffen das zusammen.',{s:18,p:5}],['Atme durch. Entscheide morgen.',{s:10,p:3}],['Reisende soll man nicht aufhalten.',{s:-18,p:-6}]] },
  { t:'{a} plant einen Streich: Zahnpasta in die Kekse von {b}. „Machst du mit?“', o:[['Natürlich!',{s:10,o:-9,p:3,m:6}],['Ich warne {b}.',{s:-8,o:12}],['Kekse sind heilig!',{s:0,p:4}]] },
  { t:'{a} fragt dich vor allen: „Wen würdest du als Nächstes rauswerfen?“', o:[['Ganz ehrlich? {b}.',{s:4,o:-20,p:3}],['Dich, wenn du so weiterfragst!',{s:-2,p:5}],['Das bleibt mein Geheimnis.',{s:-1,p:-1}]] },
  { t:'{a} hat Rückenschmerzen und schafft den Küchendienst nicht.', o:[['Ich übernehme.',{s:14,p:4,e:-10}],['Wir machen es zu zweit.',{s:9,p:3,e:-5}],['Netter Versuch.',{s:-9,p:-1}]] },
  { t:'{a} hat einen Song geschrieben und will ihn dir vorsingen. Er ist … speziell.', o:[['Zugabe! Zugabe!',{s:12,p:2,m:3}],['Ehrlich? Der Refrain muss weg.',{s:-3,p:4}],['Ich sing die zweite Stimme!',{s:10,p:6}]] },
  { t:'{a} zeigt dir einen Zettel aus dem Müll: „{b} hat eine Liste, wer fliegen soll. Du stehst drauf.“', o:[['Zettel zeigen. Vor allen.',{s:4,o:-18,p:4}],['Ruhig bleiben, {b} im Auge behalten.',{s:5,o:-6}],['Den hast du selbst geschrieben!',{s:-14,p:2}]] },
  { t:'{a} möchte mit dir eine Radiosendung aus dem Badezimmer machen.', o:[['Hallo, hier ist Dusch-FM!',{s:10,p:8,m:5}],['Ich mach die Technik.',{s:7,p:3}],['Im Bad will ich meine Ruhe.',{s:-6}]] },
  { t:'{a} gesteht dir leise: „Ich finde {b} ziemlich toll. Sag nichts!“', o:[['Dein Geheimnis ist sicher.',{s:14}],['Ich arrangiere ein Date!',{s:6,o:4,p:6}],['{b}! Komm mal her!',{s:-16,o:2,p:5}]] },
  { t:'Die letzte Portion Nudeln. {a} hat die Gabel schon in der Hand.', o:[['Guten Appetit!',{s:9,h:-6}],['Schere, Stein, Papier?',{s:4,p:4,h:8}],['Die gehört mir.',{s:-10,h:18,p:-2}]] },
];

/* Tagesaufträge der Regie: k = Zähler (siehe spiel.js), n = wie oft */
export const AUFTRAEGE = [
  { k:'talk', n:3, t:'Führe heute drei Gespräche.' }, { k:'koch', n:1, t:'Koche für deine Mitbewohner.' }, { k:'tanz', n:1, t:'Tanz auf dem LED-Boden, bis die Kamera glüht.' }, { k:'sport', n:1, t:'Trainiere im Garten oder an den Reifen.' },
  { k:'tease', n:1, t:'Spiel jemandem einen kleinen Streich (Sticheln).' }, { k:'beichte', n:1, t:'Erzähl dem Publikum im Sprechzimmer, was dich bewegt.' }, { k:'secret', n:1, t:'Teile ein Geheimnis mit jemandem.' }, { k:'flirt', n:2, t:'Verteile zwei Komplimente.' },
  { k:'relax', n:2, t:'Gönn dir zwei Pausen: Pool, Feuer, Sofa oder Whirlpool.' }, { k:'frag', n:1, t:'Finde heraus, wen jemand nominieren will.' }, { k:'geschenk', n:1, t:'Mach jemandem ein Geschenk vom Kiosk.' }, { k:'plan', n:1, t:'Sprich dich mit jemandem für die Nominierung ab.' }, { k:'laester', n:1, t:'Mach bei einer Lästerrunde mit oder starte selbst eine.' },
];
export const KIOSK = [
  { id:'schoko', i:'🍫', n:'Schokolade', p:8, d:'Geschenk: macht fast jeden weich' }, { id:'blume', i:'💐', n:'Blumenstrauß', p:12, d:'Geschenk: großer Eindruck' }, { id:'kaffee', i:'☕', n:'Doppelter Espresso', p:6, d:'Sofort: Energie +35' }, { id:'pizza', i:'🍕', n:'Pizza für alle', p:18, d:'Sofort: alle satt, alle mögen dich mehr' }, { id:'brief', i:'💌', n:'Brief von daheim', p:10, d:'Sofort: Stimmung +40' }, { id:'werbung', i:'📣', n:'Radio-Spot', p:20, d:'Sofort: Beliebtheit steigt' },
];
export const GRUENDE = ['weil wir einfach nicht auf einer Welle sind.', 'weil im Haus schlecht über mich geredet wurde.', 'weil das hier ein Spiel ist und ich gewinnen will.', 'weil der Abwasch seit Tagen steht.', 'weil ich das Gefühl habe, dass da eine Maske sitzt.', 'weil mir das Schnarchen den letzten Nerv raubt.', 'weil diese Person in der Arena zu stark ist.', 'weil irgendjemand ja gehen muss. Tut mir leid.'];
export const BEICHTE = [
  { t:'Ich sag euch ehrlich, wie es mir geht.', l:['ehrlich','herzlich','ruhig'], p:5, m:8 }, { t:'Ich mach mal die Mitbewohner nach!', l:['lustig','chaot'], p:6, m:4 }, { t:'Unter uns: Die anderen haben keine Chance.', l:['ehrgeizig','eitel'], p:4, m:5 }, { t:'Ich lästere jetzt ein bisschen …', l:['intrigant'], p:3, m:6 },
];
/* Quiz: [Frage, richtig, falsch, falsch, falsch] */
export const QUIZ = [
  ['Welche Einheit misst die Frequenz im Radio?','Hertz','Watt','Volt','Liter'], ['Wofür steht UKW?','Ultrakurzwelle','Unterkanal West','Umkehrwelle','Universalkanal'], ['Wie heißt die Hauptstadt von Australien?','Canberra','Sydney','Melbourne','Perth'], ['Wie viele Saiten hat eine normale Gitarre?','Sechs','Vier','Acht','Zehn'],
  ['Welcher Planet ist der Sonne am nächsten?','Merkur','Venus','Mars','Erde'], ['Wie viele Minuten hat ein Tag?','1440','1240','1640','2400'], ['Welches Tier schläft im Stehen?','Pferd','Katze','Hase','Igel'], ['Was ist 7 mal 8?','56','54','63','48'],
  ['Welche Farbe entsteht aus Blau und Gelb?','Grün','Lila','Orange','Braun'], ['In welcher Stadt steht das Brandenburger Tor?','Berlin','Hamburg','München','Dresden'], ['Wie viele Bundesländer hat Deutschland?','16','14','18','12'], ['Welches Metall ist bei Raumtemperatur flüssig?','Quecksilber','Zinn','Blei','Silber'],
  ['Wie viele Herzen hat ein Oktopus?','Drei','Eins','Zwei','Acht'], ['Was misst ein Barometer?','Luftdruck','Temperatur','Wind','Regen'], ['Welcher Ozean ist der größte?','Pazifik','Atlantik','Indischer Ozean','Arktischer Ozean'], ['Wer schrieb „Faust“?','Goethe','Schiller','Lessing','Heine'],
  ['Wie viele Tasten hat ein Klavier meistens?','88','76','66','96'], ['Welche Stadt heißt „Ewige Stadt“?','Rom','Athen','Paris','Kairo'], ['Was macht aus Milch Butter?','Schlagen','Kochen','Einfrieren','Salzen'], ['Wie viele Ecken hat ein Würfel?','Acht','Sechs','Zwölf','Zehn'],
  ['Welches Land hat ein Ahornblatt in der Flagge?','Kanada','Irland','Schweden','Libanon'], ['Wie heißt das größte Organ des Menschen?','Haut','Leber','Lunge','Herz'], ['In welchem Jahr fiel die Berliner Mauer?','1989','1987','1991','1985'], ['Welches Instrument spielt man mit Schlägeln?','Xylofon','Geige','Flöte','Orgel'],
  ['Welcher Fluss fließt durch Köln?','Rhein','Elbe','Donau','Main'], ['Wie viele Ringe hat das olympische Symbol?','Fünf','Vier','Sechs','Sieben'], ['Was ist H2O?','Wasser','Salz','Luft','Zucker'], ['Welcher Vogel legt die größten Eier?','Strauß','Adler','Schwan','Pinguin'],
  ['Wie viele Spieler hat ein Fußballteam auf dem Feld?','Elf','Zehn','Neun','Zwölf'], ['Welche Sprache spricht man in Brasilien?','Portugiesisch','Spanisch','Französisch','Italienisch'], ['Was bedeutet „On Air“?','Auf Sendung','Im Flugzeug','Pause','Leise'], ['Wie heißt der höchste Berg Deutschlands?','Zugspitze','Watzmann','Brocken','Feldberg'],
];
