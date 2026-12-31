/* Aetherion – Das Lied der Vergessenen: Drehbuch, Ziele, Auslöser, Lagerfeuer-Gespräche.
   Zeilen:  name(haltung): Text   |  : Erzähler  |  @befehl …  |  [flagge] / [!flagge] / [wahl=1] davor = nur wenn
   Befehle: mus sfx wait auf(id dx dy) ab(id) geh(id dx dy) pose(id clip) schau(id ziel) nah weit beben blitz(farbe) schwarz hell karte(Titel|Text) wahl(merker: A | B) flag join leave gibt gear geld kampf szene tafel(Bildtext) */
const S = {}; export const SZENE = S;
S.intro = `
@schwarz
@mus isra
@tafel Am Anfang war kein Licht. Am Anfang war ein Ton.
@tafel Er war so schön, dass die Stille ihn behalten wollte. Also gab er ihr die Hand, und aus beiden wurde ein Lied: Berge für die tiefen Töne, Meere für die langen, Menschen für die, die zittern.
@tafel Seitdem trägt jeder, der geboren wird, einen Klang in sich. Seinen Grundton. An ihm erkennen dich die, die dich lieben, sogar im Dunkeln.
@tafel Jeder trägt ihn. Bis auf einen.
@karte Prolog|Der Tonlose`;
S.morgen = `
@mus hafenau
@auf mira 3 1
@schau aren mira
mira: Aren! Du bist wach! Das ist … ehrlich gesagt neu.
aren: Du klopfst seit einer Viertelstunde gegen meine Tür. Mit einem Glasofen-Haken.
mira: Mit Gefühl! Ich habe mit Gefühl geklopft. Heute ist das Fest der Töne, und du wirst einundzwanzig. Weißt du, was das heißt?
aren: Dass sich ganz Hafenau an die Mole stellt, jeder singt seinen Ton ins Meer, und ich stehe daneben und halte die Mäntel.
mira(traurig): …
mira: Die Mäntel hältst du ausgezeichnet. Niemand hält Mäntel wie du.
aren: Mira.
mira: Ich weiß. Ich mach nur Quatsch, weil ich nicht weiß, was ich sagen soll.
: Sie zieht etwas aus der Tasche. Eine kleine Pfeife aus grünem Glas, noch warm vom Ofen.
mira: Hier. Zum Geburtstag. Du pfeifst doch immer diese Melodie. Die von deiner Mutter, mit dem einen Ton, der schief ist.
aren: Der ist nicht schief. Der gehört so.
mira(cheer): Er ist *so* schief, Aren. Aber jetzt ist er aus Glas.
aren: … Danke. Wirklich.
mira: Komm, Mutter Oda sucht einen Boten. Und der einzige Bote, der heute nicht singt, bist du. Sie wartet in ihrem Haus, unten rechts am Dorfplatz.
@join mira 1
@flag morgen`;
S.oda1 = `
@auf @oda 0 -2
@schau aren @oda
@oda: Aren, Junge. Und Mira, natürlich. Euch gibt es ja nur im Doppelpack.
aren: Mira sagt, Ihr braucht einen Boten.
@oda: Ich brauche jemanden, der hinsieht. Im Westen, in der Gezeitengrotte, steht der Tonstein. Seit unsere Ururgroßmütter hier Netze flickten, summt er bei Flut. Man hört ihn bis ins Bett.
@oda: Heute Nacht hat er aufgehört.
mira: Aufgehört? Vielleicht … ist er müde?
@oda: Steine werden nicht müde, Kind. Und ohne seinen Ton gibt es kein Fest. Die Fischer sagen, etwas Großes sei in die Grotte gekrochen.
aren: Und da schickt Ihr den Einzigen im Dorf, der keinen Ton hat.
@oda: Ich schicke den Einzigen, der noch nie zu spät kam. Geht durch die Straße nach Süden aus der Stadt, dann nach Westen. Und nehmt das hier.
@gibt trank 3
@geld 80
@oda: Kauft euch etwas Ordentliches zum Anziehen. Und Aren? Deine Mutter hat immer gesagt: „Wer leise ist, hört mehr.“
@flag auftrag`;
S.grotte1 = `
@auf mira 1 1
mira: Hier unten riecht es nach Seetang und schlechten Entscheidungen.
aren: Du musst nicht mit.
mira: Du auch nicht. Also gehen wir beide freiwillig, wie zwei sehr dumme Leute.
: Gegner in Höhlen siehst du, bevor sie dich sehen. Sie bewegen sich nur, wenn du dich bewegst. Triffst du sie zuerst mit dem Schwert, gehört dir der erste Zug.
@flag grotte1`;
S.boss_krabbe = `
@schau aren P
mira: Aren. Der Tonstein. Da sitzt etwas drauf.
aren: Das ist eine Krabbe.
mira: Das ist ein *Haus* mit Scheren!
@beben
@mus boss
@kampf b_krabbe
@mus isra
: Die Königskrabbe sinkt ins Wasser. Unter ihr liegt der Tonstein, grau und stumm.
mira: Er ist nicht kaputt. Er ist nur … leer. Wie ein Glas, aus dem jemand getrunken hat.
@blitz #ffffff
@auf isra 0 -4
@schau aren isra
isra: Du atmest leise. Das ist selten geworden.
aren: Wer bist du?
isra: Jemand, der sich erinnert. Es ist eine einsame Arbeit.
isra: Vier Stimmen waren einmal Teil des Liedes. Man hat sie eingesperrt, weil sie wehtaten: der Zorn, die Sehnsucht, die Trauer, die Hoffnung. Jetzt weckt sie jemand auf. Und sie schreien.
mira: Die Hoffnung tut weh?
isra: Am meisten von allen.
isra(zeigen): Tonloser. Leg die Hand auf den Stein.
: Du legst die Hand auf den Stein. Kein Ton kommt aus dir. Aber der Stein … atmet auf. Als hätte er nur jemanden gebraucht, der zuhört.
@sfx geloest
@blitz #8af0ff
@ab isra
aren: Sie ist weg. Hast du gesehen, wie sie …
mira: Wie wer was?
aren: Die Frau. Die Frau in Weiß. Du hast eben mit ihr geredet!
mira: Aren, hier war niemand. Hast du dir den Kopf gestoßen? Zeig mal her.
: Sie meint es ernst. In ihren Augen ist kein Funke Erinnerung.
@flag grotte
@flag b_krabbe`;
S.oda2 = `
@auf @oda 0 -2
@oda: Der Stein summt wieder! Halb Hafenau weint vor Glück, die andere Hälfte tut so, als sei es der Wind.
mira: Er hat nur die Hand draufgelegt. Ich habe die Krabbe erledigt. Fürs Protokoll.
@beben
@wait 1
@beben
@oda: … Das war kein Donner. Das kam aus der Ebene. Aus der Echogruft.
aren: „Vier Stimmen, und sie schreien.“
@oda: Wer hat dir das gesagt?
aren: Jemand, an den sich nur ich erinnere.
@oda: Dann hör zu, Bote. Dieser Brief muss nach Lindmark, zur Regentin. Darin steht, was meine Großmutter mir auf dem Sterbebett erzählt hat, und was ich mein Leben lang für ein Märchen hielt. Zeig ihn an der Brücke im Osten, dann lassen sie dich durch.
mira: Lindmark! Tausend Laternen, Zuckermandeln, *richtige* Öfen! … Ich meine: wie furchtbar. Ich komme natürlich mit.
@oda: Aren. Deine Mutter kam auch als Botin hierher. Mit dir auf dem Arm und einem Lied, das niemand kannte. Vergiss nicht zu essen.
@flag prolog
@karte Erstes Kapitel|Der Zorn unter der Erde`;
S.gruft1 = `
@auf borin 0 -4
@schau aren borin
borin: Halt! Wer da? Wenn ihr Knochen seid, sagt „klapper“.
mira: … Klapper?
borin(zeigen): Haha! Endlich jemand mit Humor. Borin. Hauptmann der Brückenwache. Ehemals siebenundzwanzig Mann. Derzeit: ich.
aren: Was ist passiert?
borin: Der Boden hat gebrüllt. Ich habe meine Leute hineingeschickt, um nachzusehen. Das ist zwei Tage her. Man soll niemanden irgendwo hineinschicken, wo man selbst nicht zuerst war. Das wusste ich mal.
mira: Dann gehen wir zusammen.
borin: Mädchen, ich habe eine Tochter in deinem Alter. Nun ja. Sie ist sechs. Aber sie sagt auch immer solche Sachen.
@join borin 5
: Borin schließt sich euch an!
borin: Schwere Steine kann man schieben. Und wenn ihr euch verrannt habt: Mit der Zeitglocke fängt der Raum von vorne an. Habe ich von einem Händler. Funktioniert leider nicht bei Ehen.
@flag gruft1`;
S.krypta1 = `
@mus hoehle
: Unter Lindmark ist es still. Hunderte erloschene Laternen hängen an rostigen Ketten, jede mit einem Namen auf dem Glas.
: Manche Namen sind so verblasst, dass nur noch ein Buchstabe übrig ist.
aren: Hier unten zünden sie die Lichter für die an, die keiner mehr kennt.
: Aus der Tiefe kommt ein Geräusch. Ein Streichholz, das immer wieder angerissen wird und nie brennt.
@flag krypta1`;
S.boss_docht = `
@schau aren P
: Ein hagerer Mann in Rüstung steht zwischen den Ketten. Er zählt. Bei jeder Zahl erlischt eine Laterne.
: Der Lampenwärter: „Dreitausendvierhundertzwölf. Dreitausendvierhundertdreizehn. Wer nicht gezählt wird, muss auch nicht vermisst werden.“
aren: Du machst sie aus. Warum?
: Der Lampenwärter: „Weil es weh tut, Bote. Jedes Licht ist jemand, der fehlt. Ich mache es leichter. Für alle da oben.“
@mus boss
@kampf b_docht
@mus abschied
: Der Lampenwärter: „Dreitausend … ich habe mich verzählt. Zum ersten Mal seit hundert Jahren.“
: Er hebt eine Laterne vom Boden auf und haucht hinein. Ein winziges Licht geht an. Auf dem Glas steht sein eigener Name.
: Der Lampenwärter: „Weiter unten brennt die Flamme, die alle anderen nährt. Sie ist müde. Sei freundlich zu ihr.“
@flag b_docht`;
S.boss_kapitaen = `
@schau aren P
: Am Steuer steht ein Skelett in Kapitänsmantel. Es dreht das Rad, obwohl das Schiff kein Ruder mehr hat.
: Kapitän Ohneklang: „Land in Sicht? Nein. Nie. Ich habe vergessen, wo wir zu Hause sind. Also fahren wir, bis es mir einfällt.“
aren: Dein Hafen hieß bestimmt irgendwie. Wir finden ihn.
: Kapitän Ohneklang: „Finden? Dann müsste ich ankommen. Und wer ankommt, hört auf.“
@mus boss
@kampf b_kapitaen
@mus abschied
: Der Kapitän lässt das Steuer los. Er lacht leise, wie jemand, dem ein Wort auf der Zunge liegt.
: Kapitän Ohneklang: „Muschelruh. Wir kamen aus Muschelruh. Sag dem Leuchtturm, er darf jetzt ausgehen.“
@flag b_kapitaen`;
S.see_levi = `
: Das Wasser wird schwarz. Etwas Riesiges hebt sich unter der Libelle.
aren: Festhalten!
@mus boss
@kampf b_levi
@mus flug
: Der Schlund sinkt zurück in die Tiefe. Das Meer ist plötzlich sehr still. Dann schlagen wieder Wellen gegen den Rumpf, ganz gewöhnliche.
@flag b_levi`;
S.grat1 = `
@mus flug
: Der Pfad führt steil nach oben. Unter euch liegen die Wolken wie ein Meer, das vergessen hat, nass zu sein.
silas: Faszinierend! Je höher wir steigen, desto kleiner werden die Probleme da unten.
borin: Ich schaue nicht runter. Ich habe *Tiefenrespekt*.
fenn: Oben hängt die Regenglocke. Wer sie läutet, ruft den Regen ins Aschenland. Mein Großvater hat es einmal versucht.
aren: Und?
fenn: Er hat vergessen, vorher Guten Tag zu sagen.
: Leitern bringen euch hinauf und hinunter. Von Kanten könnt ihr abspringen. Schwebende Klangplatten tragen euch über die Schlucht.
@flag grat1`;
S.boss_kranich = `
@schau aren P
@mus gefahr
: Auf dem Gipfel steht eine Glocke. Davor steht … etwas Großes mit Federn. Es tut so, als hätte es euch nicht bemerkt.
borin: Das ist ein Huhn.
: Frau von Kranich: „KRANICH! Von KRANICH! Das steht sogar am Berg!“
borin: Ein sehr großes Huhn.
: Frau von Kranich: „Hundert Jahre. Hundert Jahre klettern sie hier hoch, läuten meine Glocke und gehen. Und was sagt keiner?“
borin: … Ist das eine Fangfrage?
@wahl kranich: Guten Tag, Frau von Kranich.|Schöne Glocke haben Sie da.|Wir hätten gern Regen. Bitte schnell.
[kranich=1] : Frau von Kranich: „…“
[kranich=1] : Frau von Kranich: „Oh.“
[kranich=1] : Frau von Kranich: „Darauf war ich jetzt nicht vorbereitet. Ich habe einen ganzen Wutanfall geübt. Den mache ich trotzdem, ja? Er ist wirklich gut geworden.“
[kranich=2] : Frau von Kranich: „DIE GLOCKE! Immer nur die Glocke! Und mein neues Gefieder? Das sieht wieder KEINER!“
[kranich=3] : Frau von Kranich: „Schnell. SCHNELL, sagt er. Ohne Guten Tag. Na warte.“
@beben
@mus boss
@kampf b_kranich
@mus flug
: Frau von Kranich ordnet ihre Federn. Sie sieht sehr zufrieden aus.
: Frau von Kranich: „Das hat gutgetan. Wisst ihr, man wird so schnell vergessen hier oben. Kommt mal wieder vorbei. Mit Kuchen.“
@sfx phase
@blitz #d8f0ff
: Du ziehst am Seil. Der Ton rollt über die Wolken, einmal, zweimal, und kommt als Donner zurück.
fenn: Riecht ihr das?
silas: Regen. Über der Asche. Zum ersten Mal seit dreißig Jahren!
borin: Können wir jetzt wieder runter?
: Der Aschesturm legt sich. Der Weg nach Aschgrund ist frei.
@flag b_kranich
@flag gipfel`;
S.boss_riff = `
@schau aren P
: Zwischen rosa Korallen windet sich eine riesige Seeschlange. Sie summt. Mit jedem Ton wird eine Koralle grau.
: Die Riffmutter: „Schlaft, meine Kleinen. Wer schläft, vermisst nicht.“
aren: Sie sind nicht müde. Sie verblassen.
: Die Riffmutter: „Das ist dasselbe, Bote. Nur langsamer.“
@mus boss
@kampf b_riff
@mus abschied
: Die Riffmutter rollt sich zusammen. Die Korallen um sie herum leuchten wieder, eine nach der anderen.
: Die Riffmutter: „Sie singen … falsch. Und laut. Ich hatte vergessen, wie schön falsch klingt.“
@flag b_riff`;
S.boss_lampe = `
@schau aren P
@mus gefahr
: In der tiefsten Kammer schwebt ein Auge aus Feuer. Es blinzelt nicht. Es hat Angst, dass es dann etwas übersieht.
: Die Ewige Flamme: „Noch jemand, der vergessen werden will? Nein. Du riechst nach Regen und Briefpapier. Du bist der, den die Welt vergisst.“
aren: Und du bist die, die sich an alle erinnert.
: Die Ewige Flamme: „An jeden. Seit dem ersten Lied. Ich bin so voll, Bote, dass ich überlaufe.“
@beben
@mus boss
@kampf b_lampe
@mus abschied
@blitz #ffc070
: Die Flamme sinkt in sich zusammen, bis sie so klein ist wie eine Kerze. Sie sieht erleichtert aus.
: Die Ewige Flamme: „Lass mir ein paar Namen da. Nur die schönen. Den Rest tragt ihr da oben. Das ist gerecht.“
: Über dir, in ganz Lindmark, gehen in dieser Nacht dreitausend Laternen auf einmal an. Niemand weiß, warum. Alle schauen hinauf.
@flag b_lampe`;
S.boss_weberin = `
@schau aren P
borin: Da hinten! Das sind meine Leute! Eingewickelt wie Sonntagsbraten!
mira: Und da ist die Köchin.
@mus boss
@kampf b_weberin
@mus ruine
borin: Elf … zwölf … siebenundzwanzig. Alle. Alle atmen.
borin(traurig): Entschuldigt mich kurz. Mir ist da Staub in beide Augen geflogen.
mira: Das ist ein sehr staubiger Raum.
borin: Männer! Ab nach Hause! Und Harald: Das mit den Karten klären wir noch.
@flag b_weberin`;
S.boss_vorgal = `
@mus gefahr
@schau aren P
@auf !vorgal P
@weit
!vorgal: LAUTER.
borin: Bei allen Hämmern …
!vorgal: SIE HÖREN MICH NICHT. ICH RUFE SEIT DREIHUNDERT JAHREN. LAUTER!
aren: Wer hört dich nicht?
!vorgal: DER STOLLEN BRACH. VIERZIG MÄNNER. DARIN MEIN SOHN. OBEN HABEN SIE DEN EINGANG ZUGEMAUERT, WEIL UNSER KLOPFEN SIE NICHT SCHLAFEN LIESS.
!vorgal: ALSO KLOPFE ICH.
@beben
borin: Er ist kein Ungeheuer. Er ist ein Vater.
mira: Er bringt die ganze Ebene zum Einsturz, Borin. Oben schlafen jetzt auch Kinder.
borin: … Ich weiß. Darum tut es ja weh.
@mus boss
@kampf vorgal
@mus abschied
!vorgal: Es ist … leise. Hört ihr das? Niemand klopft mehr.
aren: Sie sind längst vorausgegangen. Sie warten.
!vorgal: Dann … sing ihm das Lied, Fremder. Das zum Einschlafen. Ich habe … den Text …
@blitz #ffb060
@ab !vorgal
: Etwas geht durch dich hindurch. Kein Schlag. Eher tausend Mütter, die gleichzeitig Luft holen. Dann ist es fort. Nein. Nicht fort. Es ist jetzt *in dir*.
mira: Aren? Du weinst.
aren: Ich weiß nicht, warum.
borin: Komm, Junge. Wir haben gewonnen. Weißt du, was ich jetzt mache? Ich gehe nach Hause und singe meiner Nele ihr Schlaflied. Das mit dem … mit den … 
borin: …
borin(traurig): Ich singe es ihr jeden Abend. Seit sechs Jahren. Wie … wie geht es?
mira: „Schlaf, mein“ … Nein. Komisch. Bei mir ist da auch nichts.
: Nirgendwo auf der Welt weiß heute Abend noch jemand ein Wiegenlied. Nur du. Du kennst sie plötzlich alle.
aren: Borin. Hör zu. Ich glaube, es geht so …
@schwarz
@wait 1
@flag vorgal
@flag b_vorgal
@karte Zweites Kapitel|Die Königin, die niemanden gehen lässt
@hell`;
S.lind1 = `
@mus lindmark
@auf lyra 0 -4
@schau aren lyra
lyra: Boten sind sonst schneller.
mira: Boten werden sonst auch nicht von Spinnen gegessen!
lyra: Kommandantin Lyra. Quellhüterin. Die Regentin hat euren Brief gelesen. Sie hat ihn zweimal gelesen, und dann hat sie den Hof hinausgeschickt. Das hat sie noch nie getan.
aren: Was stand darin?
lyra: Dass die Verfemten keine Sage sind. Und dass ihr einen besiegt habt. Ein Glasmädchen, ein Brückenwächter und …
aren: Ein Bote.
lyra: … und ein Mann ohne Ton. Verzeihung. Hüterinnen hören so etwas. Bei jedem Menschen klingt etwas. Bei dir ist es, als stünde man im Schnee.
borin: Sie meint das nett. Glaube ich.
lyra: Im Westen, in Rosenweiler, schlafen die Leute ein und wachen nicht mehr auf. Über Nacht ist dort eine Dornenhecke gewachsen. Meine Vorhut meldet sich nicht. Ich breche im Morgengrauen auf.
lyra: Heute ist Laternenfest. Schlaft hier. Der Gasthof steht oben links am Platz. Und falls ihr mitkommen wollt: Seid pünktlich. Ich warte auf niemanden.
@flag lind1`;
S.fest = `
@schwarz
@mus fest
@karte Laternenfest|Lindmark, kurz vor Mitternacht
@hell
@auf mira 1.2 0
@schau aren mira
: Tausend Lichter treiben über den Dächern. Auf jedem steht ein Wunsch.
mira: Du musst deinen aufschreiben, dann falten, dann loslassen. Nicht mir zeigen! Sonst gilt es nicht.
aren: Was hast du geschrieben?
mira: *Aren.* Was habe ich GERADE gesagt?
aren: Du hast „Aren“ geschrieben?
mira(traurig): … Nein! Ich meinte doch … Ach, halt den Mund.
: Ein paar Schritte weiter lässt eine Mutter ihr Kind in den Schlaf wippen. Sie summt nichts. Sie sieht aus, als hätte sie etwas verlegt.
aren: Es fehlt überall. Merkst du es auch?
mira: Ich merke, dass du müde aussiehst. Seit der Gruft redest du nachts. Du singst, Aren. Du. Im Schlaf. Lieder, die du nicht kennen kannst.
mira: Falls das zu viel wird … dann gib mir etwas ab, ja? Ich trage auch deine Post, wenn du krank bist.
@wahl herz: „Du bist mein Zuhause, Mira.“ | „Ich bin froh, dass du da bist.“
[herz=1] mira: … Das kannst du nicht einfach so sagen. Neben Zuckermandeln.
[herz=1] : Sie lehnt den Kopf an deine Schulter. Ihre Laterne ist die einzige, die nicht nach oben will.
[herz=2] mira: Klar bin ich da. Wo soll ich sonst sein? Einer muss ja klopfen.
[herz=2] : Sie lächelt. Ihre Laterne ist die einzige, die nicht nach oben will.
mira: Wenn das alles vorbei ist, blase ich eine Glaskugel, so groß wie ein Haus. Und da kommt alles rein, was wir nicht vergessen dürfen. Versprochen?
aren: Versprochen.
@schwarz
@wait 1
@flag fest
@hell
@mus lindmark`;
S.rosen1 = `
@mus gefahr
@auf lyra 0 -3
@schau aren lyra
lyra: Ihr seid zu spät.
borin: Es ist noch dunkel!
lyra: Ihr seid weniger zu spät, als ich dachte. Gut.
: Vor den Häusern sitzen Menschen auf Bänken und Treppen. Alle schlafen. Alle lächeln.
mira: Sie sehen … glücklich aus.
lyra: Das ist das Schlimmste daran. Ich habe versucht, meine Leute zu wecken. Einer hat im Schlaf gesagt: „Noch nicht. Sie ist gerade zurückgekommen.“ Seine Frau ist seit zehn Jahren tot.
aren: Sehnsucht. Isra hat es gesagt: der Zorn, die Sehnsucht …
lyra: Wer ist Isra?
borin: Fragt nicht. Die kennt nur er.
lyra: … Der Rosenhain liegt im Nordwesten. Ich komme mit euch. Nicht andersherum, damit das klar ist.
@join lyra 9
: Lyra schließt sich euch an!
@flag rosen_auf`;
S.boss_treant = `
@schau aren P
lyra: Das ist der Urhirte. Er hat diesen Wald gepflanzt. Meine Großmutter hat ihm als Kind die Moosnester aus dem Bart gezupft.
mira: Und jetzt will er uns als Dünger.
lyra: Er weint Harz. Seht ihr das? Er will nicht. Er kann nur nicht loslassen.
@mus boss
@kampf b_treant
@mus ruine
: Der Urhirte setzt sich langsam hin, wie ein sehr alter Mann nach einem sehr langen Tag. Zwischen seinen Wurzeln glimmt etwas.
lyra: Eine Glutknospe. Er schenkt sie uns. Damit wir durch die Dornen kommen … zu ihr.
@flag b_treant`;
S.boss_seraphine = `
@mus isra
@schau aren P
@auf !seraphine P
@weit
!seraphine: Leise, bitte. Sie träumen gerade so schön.
lyra: Lass sie gehen, Königin.
!seraphine: Gehen? Ja. Das tun sie alle so gern, nicht wahr? „Nur bis zum Frühling, Seraphine.“ Ich habe ihm das Fenster offen gelassen. Hundert Winter lang. Der Schnee lag auf unserem Bett.
!seraphine: Er kam nicht zurück. Und weißt du, was das Grausame ist? Er hatte mich nicht verlassen. Er hatte mich *vergessen*.
!seraphine: Hier drin vergisst niemand. Hier geht niemand fort. Komm herein, kleiner Bote. Wen vermisst du?
: Es riecht plötzlich nach Seife und Brot. Eine Frau steht in der Blüte, den Rücken zu dir, und pfeift ein Lied mit einem schiefen Ton.
aren: … Mama?
mira(zeigen): AREN! Nicht umdrehen! Ich meine: Dreh dich um! Zu mir!
aren(traurig): Sie hat sich nie verabschiedet.
mira: Ich weiß. Aber ich bin die, die noch da ist.
!seraphine: Dann bleib eben *so* hier.
@mus boss
@kampf seraphine
@mus abschied
!seraphine: Ich habe das Fenster … jetzt zugemacht.
!seraphine: Es ist gar nicht … so kalt …
@blitz #ff8ab0
@ab !seraphine
: Wieder holt etwas Atem in dir. Tausend leere Stühle an tausend Tischen. Du spürst jeden einzelnen.
lyra: Die Dornen welken. Sie wachen auf. Wir haben es geschafft!
mira: …
aren: Mira?
mira: Ich habe an meine Eltern gedacht. An das Boot. Ich mache das immer, wenn etwas vorbei ist. Und dann tut es weh, und dann ist es wieder gut.
mira(traurig): Es tut nicht mehr weh, Aren. Ich weiß, dass sie tot sind. Ich vermisse sie nur nicht mehr. Warum vermisse ich sie nicht mehr?
lyra: … Ich auch nicht. Meinen Bruder. Da ist nur eine glatte Stelle.
borin: Erst die Schlaflieder. Jetzt das. Junge, sag mir, dass das Zufall ist.
aren: Ich vermisse sie. Alle. Auch die, die ich nie gekannt habe.
@schwarz
@wait 1
@flag seraphine
@flag b_seraphine
@karte Drittes Kapitel|Was in den Büchern fehlt
@hell`;
S.lind2 = `
@auf lyra 0 -3
@schau aren lyra
lyra: Ich war bei der Regentin. In den Straßen feiern sie uns. Niemand hat gemerkt, dass etwas fehlt. Wie auch? Man vermisst nicht, dass man nichts vermisst.
aren: Isra hat gesagt, sie waren ein Teil des Liedes. Was, wenn wir es gar nicht retten? Was, wenn wir es kürzer machen?
lyra: Dann brauchen wir jemanden, der den ganzen Text kennt. Unter dem Spiegelsee im Osten liegt die Versunkene Bibliothek. Alles, was je geschrieben wurde. Die Seestraße ist offen, ich habe die Sperre aufheben lassen.
borin: Eine Bibliothek unter Wasser. Wer baut denn so etwas?
lyra: Leute, die nicht wollten, dass man sie findet.
@flag lind2`;
S.biblio1 = `
@auf silas 0 -4
@pose silas traurig
@schau aren silas
silas: „… und somit, werte Regale, folgt zwingend: Der Zwieback ist seit gestern alle.“
mira: Hallo?
silas(zeigen): Menschen! Echte! Moment. Beweist es. Was ist die Wurzel aus Zwieback?
borin: Hunger.
silas: Das ist … bestechend. Silas! Tüftler, Doktor der angewandten Sphärik, seit drei Wochen hier eingesperrt. Der Archivar hält mich für ein verspätetes Buch.
lyra: Silas aus Lindmark? Der den Glockenturm in die Luft gesprengt hat?
silas: *Gehoben!* Ich habe ihn gehoben. Dass er wieder herunterkam, war nicht Teil des Entwurfs.
aren: Wir müssen wissen, was die vier Stimmen wirklich sind.
silas: Oh. OH. Ihr seid das. Dann habt ihr das Problem schon bemerkt? In den Büchern hier fehlen Wörter. Nicht herausgerissen, nicht verblasst. Sie sind einfach … nie da gewesen. Seit drei Wochen: alle Wiegenlieder. Seit ein paar Tagen: das Wort „Heimweh“.
silas: Der Archivar weiß mehr. Er sitzt ganz hinten. Ich komme mit. Ich habe einen Stab, drei Theorien und keinen Zwieback.
@join silas 14
: Silas schließt sich euch an!
@flag biblio1`;
S.boss_mimik = `
@schau aren P
silas: Vorsicht. Diese Truhe hat gestern „Guten Abend“ gesagt.
mira: Truhen sagen nicht Guten Abend.
silas: Eben!
@mus boss
@kampf b_mimik
@mus isra
silas: Sie hat meinen Zugpfosten-Haken gefressen! Ich wusste es! … Den könnt ihr behalten. Ich fasse da nicht rein.
@flag b_mimik`;
S.boss_archivar = `
@schau aren P
@auf @archivar P
@archivar: Das Ausleihen ist seit neunhundert Jahren eingestellt.
lyra: Wir wollen nichts ausleihen. Wir wollen die Wahrheit.
@archivar: Die ist vergriffen.
@archivar: Ihr riecht nach Rosen und nach Grubenstaub. Ihr habt zwei Verse getötet. Ich bewahre, was war. Ihr löscht es. Es ist nichts Persönliches. Ich muss euch zuklappen.
@mus boss
@kampf b_hueter
@mus isra
@archivar: Genug. Setzt euch. Wer mich besiegt, hat ein Recht auf die letzte Seite.
@archivar: Als die Welt gesungen wurde, brauchte sie fünf Stimmen. Den Zorn, der sagt: So nicht. Die Sehnsucht, die sagt: Komm zurück. Die Trauer, die sagt: Es war wertvoll. Die Hoffnung, die sagt: Morgen.
silas: Das sind vier.
@archivar: Die fünfte hält sie zusammen: das Gedächtnis. Ohne sie wäre jeder Ton allein.
@archivar: Aber es gibt noch einen im Raum. Die Stille. *Nihl.* Er war zuerst da. Und er ist nicht böse. Er kann nur nicht mehr mit anhören, wie ihr leidet. Also nimmt er euch weg, was wehtut. Stimme für Stimme.
borin: Und wir … haben ihm geholfen.
@archivar: Er macht sie wahnsinnig, und dann müssen Menschen sie töten. Stirbt eine Stimme, fällt ihr Vers aus der Welt. Bis nur noch Frieden übrig ist. Vollkommen. Leer.
aren: Aber ich weiß die Lieder noch. Ich vermisse noch.
@archivar: … Komm näher, Junge. Kein Ton. Kein einziger. Natürlich. In ein volles Glas kann man nichts gießen.
@archivar: Du bist ein Gefäß. Was aus der Welt fällt, fällt in dich. Deine Mutter wusste es. Sie hat dich versteckt und dir ein Lied mit einem falschen Ton gegeben, damit die Stille dich nicht findet. Ein perfektes Lied hätte er gehört.
mira: Kann man es zurückgeben? Alles?
@archivar: Vielleicht. Am Ende, dort, wo es begann. Im Turm der Stille. Aber der Turm öffnet sich erst, wenn alle vier schweigen. Und Aren? Ein Gefäß, das man füllt … läuft irgendwann über. Es nimmt sich zuerst, was am nächsten steht.
aren: Was heißt das?
@archivar: Dass du aufpassen solltest, wen du lieb hast.
@flag biblio
@flag b_hueter
@karte Viertes Kapitel|Der Winter, der nicht weinen darf`;
S.lager_mira = `
@schwarz
@mus abschied
@karte |Am Rand des Weißen Nordens. Nacht.
@hell
@auf mira 1.3 0
@schau aren mira
mira: Kannst du auch nicht schlafen?
aren: Es ist laut in meinem Kopf. Wie ein Hafen, in den alle Schiffe gleichzeitig einlaufen.
mira: Erzähl mir was Schönes. Was von früher.
aren: Du bist ins Hafenbecken gefallen, weil du einem Fisch Guten Tag sagen wolltest. Du warst sieben. Ich bin hinterher, und dann ist uns eingefallen, dass ich nicht schwimmen kann.
mira(cheer): Haha! Das klingt nach mir.
aren: … Es klingt nach dir?
mira: Ja, ich … Ich kann mich gerade nicht daran erinnern. Bin wohl müde. War das im Sommer?
: Der Wind nimmt ihr die Worte weg. Sie reibt sich die Stirn, als hätte sie dort etwas abgelegt und fände es nicht wieder.
mira: Aren? Versprich mir, dass du morgen noch einmal klopfst. Falls ich mal nicht wach werde.
aren: Versprochen.
@schwarz
@wait 1
@flag lager_mira
@hell`;
S.frost1 = `
@schwarz
@mus isra
@karte |Hohenfrost, am nächsten Morgen
@hell
@auf mira 1.6 -1
@auf @tilda 3 -2
@schau aren mira
aren: Klopf, klopf. Mit Gefühl. Guten Morgen, Mira.
mira: Oh! Guten Morgen!
mira: …
mira: Entschuldigung. Kennen wir uns?
@wait 1.5
@mus abschied
borin: Mädchen, das ist nicht lustig.
mira: Was denn? Borin, wer ist das? Warum guckt ihr alle so?
lyra: Mira. Das ist Aren.
mira: Freut mich! Mira. Glasbläserin. Ich … Seltsam. Ich weiß noch, dass ich aus Hafenau weg bin. Ich weiß nur nicht mehr, weswegen.
: Du siehst es in ihren Augen. Da ist kein Riss, kein Schatten. Da, wo du warst, ist die Wand frisch gestrichen.
silas(traurig): „Es nimmt sich zuerst, was am nächsten steht.“
aren: … Ihr seid mit einer Karawane gekommen. Die fährt heute zurück. Euer Ofen wartet. Und die Leute dort brauchen Euch.
mira: Da habt Ihr recht. Hier friert mir sowieso alles ab. Danke, äh … Aren, ja? Schöner Name.
@geh mira 5 4
mira: Ach, und Aren? Ihr habt vorhin so gepfiffen, draußen. Da war ein Ton schief.
aren(traurig): Der … gehört so.
mira(cheer): Habe ich mir gedacht. Klingt nach jemandem.
@ab mira
@leave mira
@wait 1.5
borin: Junge. Lauf ihr nach. Sag es ihr.
aren: Und dann? Bleibt sie, und morgen vergisst sie, wie man Glas bläst? Oder wie sie heißt? Sie ist sicherer, je weiter sie von mir weg ist.
: Niemand sagt etwas. Lyra legt dir die Hand auf den Rücken und nimmt sie nicht weg.
@auf fenn -3 -2
@schau aren fenn
fenn: Störe ich? Ja, ich störe. Ihr wollt auf die Frostzinne. Das wollen nur Leute, die nichts mehr zu verlieren haben. Fenn. Ich führe euch hin.
lyra: Und was habt Ihr verloren?
fenn: Meine Schwester steht dort oben. Seit elf Jahren. Im Eis. Kryos sammelt die, um die jemand weint.
@join fenn 17
: Fenn schließt sich euch an!
@flag frost_auf`;
S.boss_troll = `
@schau aren P
fenn: Hrungar. Herr des Passes. Verlangt Wegzoll.
borin: Wie viel?
fenn: Einen Arm.
borin: In Münzen oder am Stück?
@mus boss
@kampf b_troll
@mus frost
borin: Das Wechselgeld darf er behalten.
@flag b_troll`;
S.boss_kryos = `
@mus frost
@schau aren P
@auf @kryos P
@weit
: In den Wänden stehen Menschen. Hunderte. Sie sehen aus, als hätte jemand die Zeit gebeten, kurz zu warten.
fenn: Enna.
@kryos: Leise, Kind. Sie friert nicht. Hier friert niemand. Kälte ist nur Wärme, die stehen geblieben ist.
@kryos: Ich war König. Als die Seuche meine Tochter nahm, befahl ich dem Winter, zu bleiben. Solange kein Frühling kommt, ist sie nicht *gestorben*. Dann ist sie nur … noch nicht wach.
fenn: Du hast allen anderen den Frühling auch genommen.
@kryos: Ich habe ihnen erspart, was danach kommt. Wisst ihr, was das Schlimmste ist? Nicht der Tag, an dem man weint. Der erste Tag, an dem man es *vergisst*.
aren: Ich weiß, was du meinst. Ich habe heute Morgen jemanden verloren, der noch lebt.
@kryos: Dann komm zu mir ins Eis, Gefäß. Du bist so müde.
lyra(zeigen): Er ist nicht allein, alter König. Das ist der Unterschied.
@mus boss
@kampf kryos
@mus abschied
@kryos: Es tropft. Hört ihr? Es … taut.
@kryos: Ich hätte sie … so gern … noch einmal schimpfen gehört …
@blitz #a8e8ff
@ab @kryos
: Du trägst jetzt jeden Namen, der je auf einen Grabstein geschrieben wurde. Draußen, auf allen Friedhöfen der Welt, sind die Steine glatt.
fenn: Das Eis bricht. Sie ist frei. Sie … liegt da ganz ruhig. Ich sollte ihren Namen sagen. Man sagt doch den Namen.
fenn(traurig): Ich … Ich habe ihn elf Jahre lang jeden Tag gesagt. Wie heißt sie? Wie heißt meine Schwester?
aren: Enna. Sie hieß Enna.
aren: Sie hat dich „Federkopf“ genannt, weil du einmal in ein Gänsenest gefallen bist. Sie mochte Birnen lieber als Äpfel. Und sie hatte keine Angst, am Schluss. Sie wusste, dass du kommst.
@wait 1
fenn: … Trag sie für mich. Bis ich sie wiederhaben darf.
aren: Ich trage sie.
@schwarz
@wait 1
@flag kryos
@flag b_kryos
@karte Fünftes Kapitel|Die Sonne, die nie wieder aufgehen will
@hell`;
S.asch1 = `
@auf @rasim 0 -3
@schau aren @rasim
@rasim: Reisende! Mit Eis an den Stiefeln! Haltet sie bitte in den Brunnen, das ist hier Folklore.
silas: Der Kern des ewigen Eises von Kryos. Ohne ihn wären wir unterwegs verdampft. Ich habe es ausgerechnet. Zweimal, das erste Blatt ist verbrannt.
@rasim: Dann seid ihr die, die zum Glutschlund wollen. Zu Pyrax. Früher haben wir ihm Lieder gesungen. Er hat jeden Morgen die Sonne gerufen. So sagt man.
@rasim: Jetzt ruft er sie jede *Stunde*. Er hat Angst, dass sie nicht mehr kommt. Und jedes Mal wird es heißer.
lyra: Hoffnung, die nicht mehr aufhören kann.
@rasim: Der Berg liegt im Nordosten. Ich habe dort zwei Söhne. Gehabt. Ich wollte ihre Namen in den Stein hauen, letzte Woche. Aber ich stand nur da, mit dem Meißel.
aren: Tarik und Sami.
@rasim: … Was?
aren: Sie hießen Tarik und Sami. Sami hat gestottert, wenn er sich gefreut hat.
@rasim(traurig): … Ja. Ja, das hat er.
: Der alte Mann nimmt deine Hand und lässt sie lange nicht los.
@flag glut_auf`;
S.boss_skorpion = `
@schau aren P
silas: Statistisch gesehen haben Königinnen selten gute Laune.
@mus boss
@kampf b_skorpion
@mus glut
silas: Ich nehme alles zurück. *Nie*. Sie haben nie gute Laune.
@flag b_skorpion`;
S.boss_pyrax = `
@mus glut
@schau aren P
@auf !pyrax P
@weit
!pyrax: IST ES SCHON MORGEN?
lyra: Es ist Mittag, Großer.
!pyrax: ABER KOMMT SIE WIEDER? SAGT MIR, DASS SIE WIEDERKOMMT. ICH HABE ES IHNEN DOCH VERSPROCHEN. JEDEN TAG HABE ICH ES VERSPROCHEN.
silas: Er zittert. Ein Berg von einem Drachen, und er zittert.
!pyrax: DIE STILLE SAGT, EINES TAGES GEHT SIE NICHT MEHR AUF. DIE STILLE LÜGT NIE. ALSO DARF SIE NICHT UNTERGEHEN. NIE MEHR. ICH HALTE SIE FEST!
aren: Pyrax. Niemand kann dir versprechen, dass sie aufgeht.
!pyrax: DANN IST ES EINE LÜGE!
aren: Nein. Dann ist es *Hoffnung*.
@beben
@mus boss
@kampf pyrax
@mus abschied
!pyrax: Oh. Sie geht unter. Wie … schön das ist. Ich hatte vergessen, … wie schön das ist.
!pyrax: Kleiner Bote. Sag ihr … dass ich gewartet habe.
@blitz #ffb050
@ab !pyrax
: Es ist, als hättest du alle Morgen der Welt verschluckt. In deiner Brust ist es hell und viel zu eng.
borin: Und jetzt?
silas: Jetzt? Jetzt setzen wir uns hin.
lyra: Der Turm. Wir müssen zum Turm.
silas: Wozu?
silas(traurig): Ich wollte ein Schiff bauen. Eins, das fliegt. Ich habe Pläne, hier, siebenundvierzig Seiten. Ich sehe sie an und verstehe jede Zahl. Ich weiß nur nicht mehr, warum man etwas *anfangen* sollte.
: Es gibt kein Wort mehr für den Tag nach heute.
aren: Seite eins. Darf ich? „Der Sphärensegler. Für meine Mutter, die nie das Meer gesehen hat, und für das Gesicht, das sie machen wird.“
silas: … Das habe ich geschrieben?
aren: Mit einem Tintenklecks. Du hast dabei gegrinst.
silas: Das Gesicht, das sie machen wird. *Wird.* Was für ein merkwürdiges kleines Wort. … Hat jemand die Glut da liegen lassen? Die ist noch warm. Damit bekäme man glatt einen Kessel zum … Moment. MOMENT.
silas(zeigen): Nach Lindmark! In meine Werkstatt, oben rechts am Schlossplatz! Ich weiß nicht warum, aber *schnell*!
@flag pyrax
@flag b_pyrax`;
S.krone1 = `
@auf @koenigin -1 -3
@schau aren @koenigin
@mus lindmark
@koenigin: Näher, Bote. Ich beiße nicht. Das überlasse ich meinem Kanzler.
borin: Majestät! Ich, äh. Borin. Schmied. Schmied im Ruhestand. Euer. Untertan.
mira: Er übt das seit dem Stadttor.
@koenigin: Man sagt, du hast den Zorn unter der Ebene schlafen gelegt. Mit einem Lied.
aren: Mit dem Lied von jemand anderem, Majestät. Ich habe es nur getragen.
@koenigin: „Nur getragen“. Weißt du, was ich den ganzen Tag tue?
: Sie sieht zu dem Thron neben ihrem. Er ist etwas größer. Er ist leer. Jemand hat das Kissen glatt gestrichen.
aren: Für wen ist der zweite Thron?
@koenigin(traurig): Das ist die Frage, die an meinem Hof niemand stellt. Ich weiß es nicht. Der Kanzler weiß es nicht. Die Schneiderin sagt, ich lasse jeden Winter einen zweiten Mantel nähen. In einer Größe, die niemandem passt.
@wait 1
lyra: … So klingt es, wenn etwas herausgeschnitten wurde.
@koenigin: Dann such, Bote. Such, was meinem Reich fehlt. Du reist im Auftrag der Krone. Und wenn du Zeit hast: Es gibt Arbeit, die ich nur Leuten gebe, die ehrlich fragen.
@geld 400
@gibt trank2 3
@flag krone1
: Königin Adelind hat Kronaufträge für dich. Auch andere Herrscher werden dich um Hilfe bitten.`;
S.boot = `
@auf silas 1 -1
@mus lindmark
silas: Da seid ihr! Nicht hinsehen! Doch, hinsehen! Nein, erst die Augen zu!
fenn: Es riecht nach Fisch und Schießpulver.
silas: Das ist der Geruch des FORTSCHRITTS. Die Königin hat mir die alte Werft überlassen. Der Schatzmeister hat geweint. Vor Glück, nehme ich an. Willkommen in meinem Labor!
borin: Das da ist ein Badezuber mit Schornstein.
silas: Das ist die *Libelle*! Dampfkessel, Schaufelräder, eine Teemaschine, und wenn man diesen Hebel zieht … zieht bitte niemals diesen Hebel.
silas: Pim! Die letzten Nieten!
@umbau 1
lyra: Und sie schwimmt?
silas: Theoretisch! Praktisch auch, seit gestern Nachmittag. Wollt ihr mal? Kommt, kommt, kommt!
@schwarz
@sfx splash
@karte Die Libelle|Das Meer gehört jetzt euch
@hell
silas: Meine Mutter hätte sie „unverantwortlich“ genannt. Das ist das Netteste, was sie je über eine Maschine gesagt hat.
: Die Libelle liegt am Binnenmeer. Steh auf der Weltkarte in der Nähe von Wasser und drücke die Werkzeugtaste, dann kommt sie zu dir. An jedem Ufer kannst du anlegen. Auf den Inseln warten Schreine.
@flag boot`;
S.uboot = `
@auf silas 1 -1
@mus lindmark
silas: Problem! Großes, wunderschönes Problem! Ich weiß, wie wir fliegen.
fenn: Und das Problem?
silas: Uns fehlt etwas, das *aufsteigen will*. Kein Gas, keine Hitze. Ein Ton, der nach oben zieht. So etwas gab es genau einmal: das Glockenherz von Thalvara.
borin: Nie gehört.
silas: Eben! Niemand hat davon gehört! Aber in meinen Bauplänen steht der Name, in *meiner* Handschrift. „Schloss Thalvara, Sommerresidenz, Turmglocke schwebt.“ Und auf der Karte ist an der Stelle nur Wasser.
lyra: Ein ganzes Schloss. Einfach vergessen.
silas: Also habe ich die Libelle ein bisschen … abgedichtet.
borin: Silas. Ein Schiff, das untergeht, ist kein Schiff.
silas: Ein Schiff, das *absichtlich* untergeht, ist ein U-BOOT! Pim, die Taucherglocke!
@umbau 2
@schwarz
@sfx splash
@beben 0.6
@karte Libelle, die Zweite|Sie taucht. Meistens freiwillig.
@hell
aren: Wo ist die Teemaschine?
silas: Man muss Opfer bringen. … Sie ist jetzt im Maschinenraum.
: Fahre mit der Libelle zum leuchtenden Strudel im Norden des Binnenmeers und tauche dort hinab.
@flag uboot
@karte Zwischenspiel|Die Glocke unter dem Meer`;
S.thal1 = `
@mus tiefe
: Es ist trocken. Eine Blase aus altem Klang hält das Wasser draußen. Hinter den Fenstern ziehen Fische vorbei wie Spaziergänger.
silas: Theorie eins: Wir sind tot. Theorie zwei: Das ist das Schönste, was ich je gesehen habe.
lyra: Hier wurde getanzt. Seht euch den Boden an.
borin: Da hängt ein Mantel. Königsblau. Der passt … niemandem, den ich kenne.
aren: Doch. Jemandem, für den man jeden Winter einen neuen nähen lässt.
@flag thal1`;
S.boss_krake = `
@schau aren P
@mus isra
: Ein Thronsaal voller Muscheln. In der Mitte schläft etwas Großes. Es trägt eine Krone.
@auf isra 3 -2
@schau aren isra
isra: Zwölf Jahre. Das Meer stieg in einer einzigen Nacht. Er schickte alle in die Boote und blieb bei der Glocke, damit die Boote im Nebel den Weg finden.
aren: Der König.
isra: Alaric. Er hat geläutet, bis das letzte Boot am Ufer war. Und dann noch ein bisschen länger, weil er nicht wissen konnte, dass es das letzte war.
lyra(traurig): Und danach hat ihn einfach … niemand mehr gekannt?
isra: Mein Bruder fand den Schmerz der Königin zu groß. Also nahm er ihn weg. Und mit ihm den Mann.
@wait 1
isra: Die Krone ist zu schwer für ein Tier. Es hat sie aufgesetzt, weil sie so traurig geklungen hat. Seid nicht grausam zu ihm.
@ab isra
@mus boss
@beben 1
@kampf b_krake
@mus abschied
: Die Krake lässt die Krone los, ganz vorsichtig, als hätte sie sie nur aufbewahrt. Dann schwimmt sie durch das zerbrochene Fenster davon.
: Über euch schwebt eine kleine silberne Glocke. Sie zieht nach oben. Sie hat zwölf Jahre lang nach oben gezogen.
silas: Das Glockenherz. … Sie läutet ja immer noch.
aren: Dann war es nicht umsonst. Komm. Wir bringen ihn nach Hause.
@flag tiefsee
@flag b_krake`;
S.krone2 = `
@auf @koenigin -1 -3
@schau aren @koenigin
@mus abschied
@koenigin: Bote. Du tropfst auf meinen Teppich.
: Aren sagt nichts. Er hält ihr die Krone hin. Sie ist voller Kalk und Muscheln und etwas größer als ihre.
@koenigin: Was ist das? Das ist nicht … Warum zittern meine Hände?
aren: Er hat geläutet, bis das letzte Boot am Ufer war, Majestät.
@wait 1.4
@blitz #fff4d8
@koenigin(traurig): … Er hat immer die Schuhe im Gang stehen lassen. Ich bin jeden Morgen darüber gestolpert. Und eines Morgens bin ich *nicht* gestolpert und wusste nicht, warum ich weine.
@koenigin(traurig): Alaric. Er hieß Alaric.
: Der Kanzler nimmt die Brille ab. Eine Wache nimmt den Helm ab. Dann noch eine.
@koenigin: Du hast mir den größten Schmerz meines Lebens zurückgebracht, Bote.
aren: Es tut mir leid.
@koenigin: Wage es nicht. Er gehört mir. Er ist das Letzte, was ich von ihm habe, und ich gebe ihn nie wieder her.
@wait 1
@koenigin: Das war seine Klinge. Sie ist für jemanden, der Dinge trägt, die ihm nicht gehören. Knie nieder, Aren von Hafenau. … Nein, steh wieder auf. Er hat das Knien gehasst.
@gear k_koenig
@geld 5000
@flag krone2
@karte |Aren, Bote der Krone`;
S.werft = `
@auf silas 1 -1
@mus flug
silas: Libelle, die Dritte! Pyrax’ Glut in den Kessel. Kryos’ Eis in den Kühler. Ein Segel aus Rosenseide, Ballast aus Gruftstein. Und ganz oben, da wo andere eine Flagge haben, das Glockenherz. Merkt ihr was? Alle haben mitgebaut.
@umbau 3
borin: Vom Badezuber zum Luftschiff. Und du bist sicher, dass es hält?
silas: Nein!
borin: Ich meine es ernst.
silas: Ich auch! Kommt, kommt, kommt!
@schwarz
@sfx airship
@karte Der Sphärensegler|Die Welt steht dir offen
@hell
silas: Sie fliegt. Sie FLIEGT! Mama, sie fliegt!
lyra: Über den Wolken im Nordosten hat man früher eine Stadt gesehen. Wolkenheim. Wenn jemand weiß, wie man in den Turm kommt, dann die Leute, die von oben zuschauen.
: Der Sphärensegler wartet draußen. Auf der Weltkarte steigst du mit der Werkzeugtaste ein und landest mit der Aktionstaste.
@flag schiff
@karte Sechstes Kapitel|Über den Wolken`;
S.wolke1 = `
@auf @sel 0 -3
@schau aren @sel
@sel: Besuch. Der letzte war vor zweihundert Jahren. Er war sehr höflich, aber er hatte einen Fallschirm vergessen.
fenn: Hier oben kann man bis nach Hause sehen.
@sel: Wir sind die, die man vergessen hat, Junge. Als die Städte fielen, dachte unten jeder, wir wären mitgefallen. Das ist nicht so schlimm, wie es klingt. Man gewöhnt sich an die Ruhe. *Zu* sehr.
aren: Wir müssen in den Turm der Stille.
@sel: Ein Schloss, das aus Schweigen gemacht ist, öffnet man nur mit einem Ton. Die alte Stimmgabel der Welt. Sie liegt im Himmelswrack, westlich von hier. Und drumherum liegt der, der von ihr träumt.
borin: Lasst mich raten. Groß?
@sel: Oh ja.
@flag wolken_auf`;
S.boss_wolke = `
@schau aren P
lyra: Er schläft. Müssen wir ihn wirklich wecken?
silas: Die Stimmgabel steckt in seinem … Ist das ein Bauch?
fenn: Er ist wach.
@mus boss
@kampf b_wolke
@mus isra
: Die Stimmgabel ist kalt und klein und klingt nach gar nichts. Dann merkst du: Sie klingt nach dir.
@blitz #ffffff
@auf isra 0 -4
@schau aren isra
isra: Nun habt ihr alles, um es zu beenden. Ich habe gehofft, ihr braucht länger.
aren: Du bist die fünfte Stimme. Das Gedächtnis.
isra: Und Nihl ist mein Bruder. Wir waren zusammen, bevor es irgendetwas gab. Er hielt die Pausen, ich hielt die Töne. Dann fingt ihr an zu leiden, und er fragte mich: Warum erinnerst du sie auch noch daran?
isra: Ich hatte keine Antwort.
lyra: Was passiert mit Aren, wenn er alles zurückgibt?
isra(traurig): Ein Gefäß gießt man aus. Alles, was darin ist. Auch das, was ihm selbst gehört.
borin: Rede Klartext, Mädchen.
isra: Die Welt bekommt ihre Lieder zurück, ihre Namen, ihren Morgen. Und niemand, der lebt, wird wissen, dass es ihn je gegeben hat.
@wait 1.5
aren: … Aber es wird alles wieder da sein? Neles Schlaflied? Enna?
isra: Alles. Außer dir.
aren: Das ist ein guter Brief. Den stelle ich zu.
@ab isra
@flag wolke
@flag b_wolke
@karte Siebtes Kapitel|Das Lied der Vergessenen`;
S.deck = `
@schwarz
@mus abschied
@karte |An Deck des Sphärenseglers. Die letzte Nacht.
@hell
@auf lyra 1.3 0
@schau aren lyra
lyra: Du solltest schlafen.
aren: Du auch, Kommandantin.
lyra: Lyra. Hier oben reicht Lyra.
: Unter euch zieht die Welt vorbei, klein und dunkel, mit ein paar Lichtern, die nicht wissen, dass man sie zählt.
lyra: Am ersten Tag habe ich gesagt, bei dir sei es, als stünde man im Schnee. Das war gemein. Ich wollte sagen: Es war das erste Mal, dass es in meinem Kopf still war. Und es hat sich angefühlt wie … ankommen.
@wahl lyraherz: Ihre Hand nehmen | „Du warst mir der beste Freund.“
[lyraherz=1] : Ihre Finger sind kalt. Sie hält fest, wie man einen Speer hält: als hinge das Leben daran.
[lyraherz=2] lyra: Freund. Ja. Das ist ein gutes Wort. Es hält viel aus.
lyra: Ich werde dich vergessen. In ein paar Tagen vielleicht. Ich habe überlegt, es mir auf den Arm zu schreiben, aber dann würde ich nur denken, ich hätte eine schöne Schrift.
aren: Es ist in Ordnung.
lyra(traurig): Nein. Ist es nicht. Sag nicht, dass es in Ordnung ist. Sag, dass es ungerecht ist!
aren: … Es ist ungerecht.
lyra: Gut. Danke.
@gear r_versprechen
lyra: Hier. Der Ring meines Bruders. Dann vergesse ich dich eben. Und dann lerne ich dich noch einmal kennen. Ich bin sehr stur, das wissen sogar Leute, die mich nicht mögen.
@schwarz
@wait 1
@flag deck
@hell`;
S.turm1 = `
@mus stille
: Kein Wind. Kein Schritt. Nicht einmal dein eigener Herzschlag.
borin: Ich habe gerade etwas sehr Lustiges gesagt. Habt ihr es gehört?
fenn: Nein.
borin: Schade. Es war wirklich gut.
silas: Der Turm schluckt den Schall. Redet einfach weiter. Er kann nicht alles schlucken, wenn wir genug Unsinn reden. Das ist Physik.
aren: Vier Säle. Für jede Stimme einer. Danach er.
@flag turm1`;
S.turm_zorn = `
: Auf der Wand steht, tief in den Stein geschlagen: SO NICHT.
borin: Vorgal. Hallo, alter Mann. Nele schläft wieder, weißt du? Der Junge singt es ihr durch mich.
borin: Wer nie zornig wird, dem ist alles egal. Das wollte ich dir noch sagen.
@flag turm_zorn`;
S.turm_sehnsucht = `
: Ein Fenster. Mitten im Raum, ohne Haus. Es steht offen.
lyra: Lassen wir es offen. Nicht, weil jemand kommen *muss*. Sondern weil jemand kommen *darf*.
@flag turm_sehnsucht`;
S.turm_trauer = `
: Schnee fällt von einer Decke, die es nicht gibt. Auf jeder Flocke steht ein Name.
fenn: Ich kann sie nicht lesen. Aber ich weiß, dass eine davon ihre ist. Das reicht heute.
@flag turm_trauer`;
S.turm_hoffnung = `
: An der Wand lehnen Kalender. Alle zeigen denselben Tag. Heute. Heute. Heute.
silas(zeigen): Seite achtundvierzig. Ich habe gestern Nacht weitergeschrieben! „Entwurf: ein Morgenmacher.“ Keine Ahnung, was das heißt. Aber ich fange an.
@flag turm_hoffnung`;
S.mira2 = `
@mus isra
: Schritte. Hinter euch, auf der Treppe. In einem Turm, in dem es keine Geräusche gibt.
lyra: Wer da?
@auf mira 0 4
@schau aren mira
mira: Hu… Huh. Moment. Das sind sehr viele … Treppen.
borin: MÄDCHEN!
mira: Ich weiß, ich weiß, das ist verrückt. Ich kenne euch, und dich kenne ich nicht. Aber hör zu. Ich stehe in meinem Laden. Ich blase Glas. Und ich pfeife. Immer dieselbe Melodie, seit Wochen.
mira: Und immer an derselben Stelle ist ein Ton falsch. Ich habe versucht, ihn richtig zu pfeifen. Es *geht* nicht. Es klingt tot, wenn er richtig ist.
mira(traurig): Ich habe nie falsch gepfiffen. Also gehört der Ton jemandem. Und wer so einen Ton hat, den … den lässt man doch nicht allein in einen Turm gehen.
@wait 1
aren: Du bist auf einem Fischerboot hergekommen. Über das Binnenmeer. Du hast Angst vor Wasser.
mira: Schreckliche! Woher weißt du das?
aren: Du hast es mir erzählt.
mira: Dann waren wir wohl Freunde.
@wahl mira2: „Mehr als das.“ | „Die besten.“
mira: … Gut. Dann stell dich hinter mich, Fremder. Oder neben mich. Neben mich ist besser.
@join mira 33
: Mira ist zurück!
@flag mira2`;
S.boss_nihl = `
@mus stille
@schau aren P
@auf !nihl P
@weit
!nihl: Ihr seid müde.
!nihl: Ich mache euch keinen Vorwurf. Ihr seid so viele, und jeder von euch tut sich weh. Ich habe jahrtausendelang zugehört. Wisst ihr, was eine Mutter für ein Geräusch macht, wenn sie … Nein. Das wisst ihr nicht mehr. Bitte sehr.
lyra: Du hast uns bestohlen!
!nihl: Ich habe euch *getröstet*. Seht euch um. Kein Krieg ohne Zorn. Kein leerer Stuhl ohne Sehnsucht. Kein Grab, an dem jemand kniet. Niemand wird mehr enttäuscht.
!nihl: Nur einer trägt noch alles. Du, Kind. Es zerreißt dich. Leg es ab. Ich bin so gut im Tragen von nichts.
aren: Neles Schlaflied handelt von einem Schaf, das nicht über den Zaun will.
!nihl: … Was?
aren: Seraphine hat ihrem Mann Pfefferminze in die Stiefel gelegt. Enna hat gelogen, sie hatte doch Angst. Sami hat gestottert. Pyrax hat zugesehen, wie die Sonne untergeht, und fand es *schön*.
aren: Es tut weh. Ja. Alles davon. Und ich würde kein einziges Wort davon hergeben.
!nihl: Dann muss ich dich aufhören lassen. Es tut mir leid. Es tut mir … nein. Mir tut nichts leid. Das ist ja das Schöne.
@mus finale
@kampf nihl
@mus stille
!nihl: Warum … steht ihr wieder auf?
mira: Weil er neben mir steht.
!nihl: Ich höre es. Nach all der Zeit. Ihr seid so … LAUT.
@beben
@blitz #ffffff
@auf isra 0 -3
isra: Nihl. Es reicht. Komm nach Hause.
!nihl: Schwester. Ich kann nicht mehr. Es sind so viele. Es hört nie auf.
@ab !nihl
@beben
: Was übrig bleibt, wenn alle schweigen, ist kein Frieden. Es ist ein Herz, das vergessen hat, wofür es schlägt.
: Isra legt euch im Vorbeigehen die Hand auf die Schulter. Ihr erinnert euch wieder daran, wie sich Kraft anfühlt.
@heilen
@ab isra
@mus finale
@kampf herz
@szene ende`;
S.ende = `
@mus abschied
@flag nihl
@flag b_nihl
@auf isra 0 -3
@schau aren isra
isra: Es ist so weit. Der Turm hört zu. Er wird jeden Ton weitertragen, den du ihm gibst.
borin: Junge.
borin(traurig): Ich habe mir eine Rede überlegt. Sie war lustig. Ich … Verdammt. Nele hätte dich gemocht.
silas: Ich habe dich in den Plan des Schiffs gezeichnet. Am Bug. Falls ich mich frage, wer das ist, denke ich mir einfach etwas Großartiges aus.
fenn: Danke, dass du sie getragen hast. Federkopf vergisst dich nicht. Er weiß es dann nur nicht.
lyra: Ich lerne dich wieder kennen. Das ist keine Bitte.
mira: Ich habe dich ja schon einmal vergessen. Es war furchtbar, und ich wusste nicht einmal, warum. … Pfeif es noch mal? Damit ich weiß, wo der Ton hingehört.
aren: Er ist schief.
mira: Er gehört so.
: Du legst die Hand auf den Boden des Turms. Du hast nie einen eigenen Ton gehabt. Du hast immer gedacht, das sei ein Loch. Es war Platz.
@blitz #ffffff
@schwarz
@mus isra
@tafel Zuerst gibst du die Wiegenlieder zurück. In tausend Häusern hebt jemand den Kopf und summt.
@tafel Dann das Vermissen. Stühle werden wieder leer. Briefe werden zu Ende geschrieben.
@tafel Dann die Namen. Sie steigen auf wie Schnee, der es sich anders überlegt hat, und legen sich auf jeden Stein.
@tafel Dann den Morgen.
@tafel Und ganz zuletzt, ganz unten, liegt noch etwas Kleines. Eine Glaspfeife. Ein Haken, der gegen eine Tür klopft. „Aren! Du bist wach!“
@tafel Du hältst es einen Augenblick länger, als du müsstest. Dann lässt du los.
@flag ende
@szene epilog`;
S.epilog = `
@schwarz
@wait 1.5
@mus hafenau
@karte Epilog|Hafenau. Ein Jahr später.
@ort hafenau 14 17
@solo
@hell
: Ein Bote kommt in die Stadt. Niemand kennt ihn. Das ist nicht schlimm, er ist es gewohnt.
@auf @nele -3 -1
@auf borin -4 -2
@schau aren @nele
@nele: Papa, noch mal! Das mit dem Schaf!
borin: Aber dann ist Schluss. „Schaf, Schaf, über den Zaun“ … Guten Tag, der Herr! Verzeihung, ich singe nur vor Leuten, die sich nicht wehren können.
aren: Es ist ein schönes Lied.
borin: Nicht wahr? Hat mir einmal jemand beigebracht. Weiß der Himmel, wer.
@ab borin
@ab @nele
@auf mira 1 -4
@schau aren mira
: Vor dem Glasladen steht eine Leiter. Auf der Leiter steht eine Frau und hängt eine Kugel auf, so groß wie ein Fass. Sie pfeift.
: Eine alte Melodie. Mit einem Ton, der …
aren: Der ist schief.
mira: Der *gehört* so.
@wait 1.5
[!alle_er] mira: … Sagt mal. Kennen wir uns?
[!alle_er] aren: Nein. Ich glaube nicht.
[!alle_er] mira: Komisch. Ihr seht aus wie jemand, dem ich eine Tasse Kaffee schulde.
[!alle_er] : Sie steigt von der Leiter. In der Glaskugel über ihr bricht sich das Licht, und für einen Moment sind darin sehr viele Farben.
[!alle_er] mira: Mira. Glasbläserin. Und du?
[!alle_er] aren: Aren.
[!alle_er] mira: Freut mich, Aren. Kommst du rein? Es ist noch warm am Ofen.
[!alle_er] @schwarz
[!alle_er] @tafel Manche Geschichten hören auf. Und manche fangen einfach noch einmal an.
[!alle_er] @tafel ENDE. (Irgendwo da draußen liegen zehn Erinnerungssplitter. Wer sie alle findet, muss nicht von vorn anfangen.)
[alle_er] : Etwas klirrt in deiner Tasche. Zehn Splitter, aus zehn vergessenen Truhen. Sie werden warm.
[alle_er] @sfx geloest
[alle_er] @blitz #8af0ff
[alle_er] mira: …
[alle_er] mira: Ich bin ins Hafenbecken gefallen.
[alle_er] mira: Ich war sieben. Ich wollte einem Fisch Guten Tag sagen. Und du bist hinterhergesprungen und konntest nicht … du konntest nicht …
[alle_er] mira(traurig): *Aren.*
[alle_er] aren: Klopf, klopf.
[alle_er] mira: Du bist zu SPÄT! Du bist ein ganzes Jahr zu spät, du furchtbarer, furchtbarer Bote!
[alle_er] : Sie rennt dich fast um. Hinter ihr geht eine Tür auf, und noch eine. Ein Hammer fällt zu Boden. Jemand ruft: „JUNGE!“
[alle_er] @auf lyra 3 -2
[alle_er] @auf borin -3 -2
[alle_er] @auf silas -2 -3
[alle_er] @auf fenn 4 0
[alle_er] lyra: Ich habe gesagt, ich lerne dich noch einmal kennen. Und jetzt nimmst du mir sogar *das* weg.
[alle_er] [lyraherz=1] : Sie weint und lacht, und sie nimmt deine Hand, und sie hält sie, wie man einen Speer hält.
[alle_er] silas: SEITE ACHTUNDVIERZIG! Ich wusste, dass am Bug jemand steht!
[alle_er] fenn: Willkommen zu Hause, Federkopf der Zweite.
[alle_er] borin: Staub. Überall dieser Staub.
[alle_er] : Du hast keinen Grundton. Hattest nie einen. Aber sechs Leute stehen um dich herum und reden alle durcheinander, und wenn man ganz leise ist, dann hört man es.
[alle_er] @tafel Es klingt schief. Es gehört so.
[alle_er] @tafel DAS WAHRE ENDE.
@abspann`;
/* ==================== Kapitel 8: Der Nachhall (nach dem Ende, alte Spielstände landen direkt hier) */
S.insel1 = `
@mus stille
@karte Neuklang|Eine Insel ohne Namen
: Eine Insel. Kein Steg, der nicht wackelt. Kein Haus. Nur Gras, Wind und ein Mann mit einem Zollstock.
@auf @ottokar 0 -2
@schau aren @ottokar
@ottokar: Vier Schritt vierzig. Vier Schritt vierzig. Oh! Kundschaft! Oder Schiffbrüchige? Bei mir sind das meistens dieselben.
aren: Wohnst du hier?
@ottokar: Noch nicht. Es fehlt das Haus. Ich bin Ottokar, Baumeister. Früher habe ich ganze Städte gebaut. Dann kam die Stille, und die Leute vergaßen, wozu sie Türen haben.
@ottokar: Aber diese Insel, die hat nie jemand vergessen. Weil nie jemand hier war. Verstehst du? Hier kann man *anfangen*.
aren: Dann fangen wir an.
@ottokar: Ha! Das wollte ich hören. Ihr bringt mir Holz von Land, Stein aus den Höhlen und Perlen aus dem Meer. Ich mache daraus ein Zuhause.
@ottokar: Und Leute brauchen wir. Ein Haus ohne Leute ist nur eine Kiste mit Fenstern. In allen Städten gibt es welche, die nicht mehr wissen, wohin sie gehören. Frag sie.
: Aren steckt einen Stock in den Sand. Es ist kein besonderer Stock. Aber es ist der erste.
@ottokar: Sie braucht einen Namen. Ich schlage vor: *Neuklang*.
@sfx geloest
@mus hafenau
@flag insel`;
S.insel_flut1 = `
@mus gefahr
@beben
: Die Wellen brechen, aber man hört sie nicht. Das Wasser steigt ganz leise den Strand hinauf. Und etwas läuft darin mit.
@auf @ottokar 1 -1
@ottokar: Das ist ein Rest der Stille. Das Meer hat ihn all die Jahre festgehalten. Jetzt will er an Land. Auf MEIN Land!
aren: Hinter mich, Ottokar.
@ottokar: Gern. Sehr gern. Ich halte solange den Zollstock.`;
S.insel_flut2 = `
@mus gefahr
@beben
: Diesmal kommt die Flut nachts. In den neuen Fenstern gehen die Lichter an, eins nach dem anderen. Niemand läuft weg.
@auf @ottokar 1 -1
@ottokar: Siehst du das? Sie haben Pfannen geholt. Alle neunzehn.
aren: Sie sollen drinnen bleiben. Wir machen das.
@ottokar: Das habe ich ihnen gesagt. Sie haben geantwortet: Das hier ist jetzt unser Zuhause.`;
S.insel_flut3 = `
@mus gefahr
@beben
: Das Meer zieht sich zurück. Weit, viel zu weit. Am Horizont steht eine Wand aus Wasser, und in der Wand steht jemand.
@auf @ottokar 1 -1
@ottokar: Morrak. Die alten Fischer haben von ihm erzählt. Er holt sich jedes Ufer zurück, das jemand *mein* nennt.
aren: Dann hat er sich das falsche Ufer ausgesucht.
@blitz
: Hinter Aren beginnt jemand zu singen. Dann noch jemand. Die ganze Insel singt, schief und laut. Die Wand aus Wasser zögert.
@ottokar: Jetzt, Junge! Solange es zuhört!`;
S.insel_fest = `
@schwarz
@mus fest
@karte Das Hafenfest|Neuklang, am längsten Abend des Jahres
@hell
: Laternen auf dem Wasser. Berta hat Fisch gemacht, neunzehn Sorten, eine Pfanne für jede. Anselm hat ein Glücksrad gebaut, bei dem jeder gewinnt.
@auf @ottokar 0 -2
@schau aren @ottokar
@ottokar: Sieben Häuser. Keins ist gerade. Ich habe nachgemessen und dann beschlossen, nie wieder nachzumessen.
aren: Es ist schön geworden.
@ottokar: Weißt du, was ich früher gebaut habe? Mauern. Dicke. Damit nichts hereinkommt. Hier habe ich zum ersten Mal nur Türen gebaut.
@auf @fidel 2 -2
@fidel: Eine Bitte, Bote! Einmal die erste Strophe. Wir anderen kennen sie ja nur von dir.
: Aren singt. Nicht laut. Die Insel hört zu, und dann singt sie zurück.
: Der Stock vom ersten Tag steht noch im Sand. Jemand hat ein Schild daran gehängt. Darauf steht: *Hier hat es angefangen.*
@ottokar: Den hier haben wir alle zusammen gemacht. Aus dem ersten Nagel, der übrig war. Damit du immer weißt, wohin du zurückkommen kannst.
@schwarz
@wait 900
@hell`;
S.nh_ruf = `
@mus hafenau
@karte Kapitel 8|Der Nachhall
: Hafenau ist laut. Nicht fröhlich laut. Laut wie ein Topf, der seit drei Tagen überkocht.
: Die Fischer singen beim Netzeflicken. Sie singen beim Essen. Sie singen im Schlaf, und schlafen tun sie nicht.
@auf @oda 0 -2
@schau aren @oda
@oda: Aren! Gut, dass du da bist. Seit dem Morgen, an dem das Lied zurückkam, hört es nicht mehr auf.
@oda: Die Hafenglocke läutet von allein. Die Möwen lachen nachts. Und der alte Fischer Jorin erzählt seit vier Tagen denselben Witz, weil er das Ende nicht findet.
aren: Hat der Witz denn ein Ende?
@oda: Das ist ja das Schlimme. Keiner weiß es mehr.
@beben
@auf isra 1 -3
@schau aren isra
isra: Du hast das Lied zurückgegeben, Aren. Jeden Ton. Aber ein Lied besteht nicht nur aus Tönen.
isra: Zwischen den Tönen liegen Pausen. Mein Bruder hat sie gehalten, all die Jahrtausende. Als Nihl losließ, hat niemand sie aufgefangen.
isra: Ohne Pausen hallt alles nach. Jedes Wort, jedes Lachen, jeder Streit. Die Welt ertrinkt nicht mehr in Stille. Sie ertrinkt im Nachhall.
[!alle_er] : Hinter dir ruft jemand deinen Namen. Dann noch jemand. Der Nachhall trägt alles zurück, auch das, was vergessen war.
[!alle_er] @auf mira -1 -3
[!alle_er] mira: Aren? Aren. Aren! Das hallt in meinem Kopf, seit ich wach bin. Dein Name. Er hört nicht auf.
[!alle_er] mira: Ich weiß wieder alles. Das Hafenbecken, den Fisch, den schiefen Ton. Ich kann mich nicht einmal richtig freuen, so laut ist es!
@auf borin -3 -1
borin: Junge! Nele hat seit drei Tagen Schluckauf. Im Takt! Mach, dass es aufhört!
@auf silas 3 -1
silas: Ich habe es gemessen. Die Welt wird jeden Tag ein kleines bisschen lauter. In vierzig Tagen versteht man sein eigenes Wort nicht mehr. In einundvierzig kein fremdes.
@auf lyra 2 0
@auf fenn -2 0
lyra: Was müssen wir tun?
isra: Nihl hat drei Pausen zurückgelassen, als er ging. Eine liegt unter dem Tonstein, wo der erste Ton der Welt begann. Eine auf einer Insel, auf der die Zeit nie stehen bleiben darf.
isra: Die dritte trägt er noch bei sich. Unter dem Turm der Stille. Auf der Seite, die niemand sieht.
fenn: In meinem Volk sagt man: Wer zu viel redet, dem hört der Wind nicht mehr zu.
borin: Und was sagt man in deinem Volk gegen Schluckauf?
fenn: Nichts. Wir lassen ihn ausreden.
aren: Dann holen wir die Pausen zurück.
isra: Fang dort an, wo alles anfing. In der Gezeitengrotte, unter dem Tonstein. Dort hallt es am lautesten.
@ab isra
@flag nh_ruf
@karte |Am Eingang der Gezeitengrotte führt jetzt ein Weg unter den Tonstein.`;
S.unterton1 = `
@mus hoehle
: Unter dem Tonstein geht es tiefer hinab, als du je gedacht hättest. Die Wände summen. Jeder Schritt kommt dreimal zurück.
mira: Hallo? … Hallo … hallo …
mira: Das wollte ich schon immer mal machen.
silas: Die ganze Grotte ist ein Klangkörper. Wie eine Laute. Wir stehen in einer riesigen Laute, Leute.
borin: Dann hoffe ich, dass gerade niemand auf uns spielen will.
@flag unterton1`;
S.boss_widerhall = `
@schau aren P
: In der Mitte der Höhle steht eine Gestalt aus nassem Stein. Sie spricht mit hundert Stimmen, und keine davon ist ihre eigene.
: Der Widerhall: „Komm zurück! … zurück … Du bist zu spät! … zu spät … Schaf, Schaf, über den Zaun …“
borin: Das ist mein Lied. Das ist MEIN Lied!
lyra: Er wiederholt alles, was je in dieser Grotte gerufen wurde.
aren: Und er hört nie auf, weil ihm niemand eine Pause lässt.
@mus boss
@kampf b_widerhall
@mus abschied
: Der Widerhall sinkt in sich zusammen. Zum ersten Mal seit Tagen ist es in der Grotte ganz still. Ein Tropfen fällt. Dann ein zweiter, eine Weile später.
: Wo der Widerhall stand, liegt etwas, das man nicht sehen kann. Man hört es nur: ein kurzes, weiches Nichts.
mira: Ist das … eine Pause?
silas: Eine Viertelpause, würde ich schätzen. Darf ich sie halten? Ich halte sie auch ganz vorsichtig.
fenn: Du hältst gerade gar nichts.
silas: Genau so hält man sie.
silas: Und die Insel, auf der die Zeit nie stehen bleiben darf? Die kenne ich. Taktmoor, die Uhrwerkinsel. Im Südosten, zwischen der Bibliothek und Jubelhafen. Kein Mensch fährt hin, weil man vom Ticken seekrank wird.
borin: Dann nehmen wir Zwieback mit.
@flag b_widerhall
@flag nh_stein
@karte |Die erste Pause`;
S.takt1 = `
@mus ruine
: Die Insel tickt. Der Sand tickt. Sogar die Möwen fliegen im Takt, eins, zwei, eins, zwei.
lyra: Hier sind Uhren in die Felsen gebaut. Tausende. Und keine geht nach.
silas: Wer hat das gebaut? Und warum hat mich keiner eingeladen?
fenn: Vielleicht, weil du das Ticken lauter gemacht hättest.
silas: … Vielleicht ein bisschen.
@flag takt1`;
S.boss_takt = `
@schau aren P
: Über dem großen Zifferblatt hängt ein Drache aus Messing. Zwischen seinen Zähnen zappelt etwas Unsichtbares, und jedes Mal, wenn er zubeißt, schlägt die Uhr.
: Der Taktfresser: „Keine Pause! Wer innehält, verpasst etwas! Weiter, weiter, weiter!“
mira: Der hat ja gar keine Zeit für uns.
aren: Er hat auch keine Zeit für sich.
@mus boss
@kampf b_takt
@mus abschied
: Der Messingdrache bleibt stehen. Mitten im Biss. Dann atmet er aus, zum ersten Mal, und klappert zufrieden in sich zusammen.
: Alle Uhren der Insel halten an. Eine Sekunde lang. Es ist die schönste Sekunde, die ihr je gehört habt.
borin: Hört ihr das?
lyra: Ich höre nichts.
borin: Eben.
silas: Zwei Pausen! Mit zwei Pausen kann ich arbeiten. Kommt mit in mein Labor. Pim hat bestimmt schon Tee gekocht. Pim kocht immer Tee, wenn sie nervös ist. Ich habe ihr nicht gesagt, dass wir gehen.
@flag b_takt
@flag nh_insel
@karte |Die zweite Pause`;
S.nh_labor = `
@mus lindmark
@auf @pim 2 -2
@schau aren @pim
@pim: Professor! Sie waren drei Tage weg! Ich habe neun Kannen Tee gekocht. Und drei Teekannen erfunden.
silas: Sehr gut, Pim. Lass sie stehen. Wir brauchen jetzt die Werkbank.
: Silas legt die beiden Pausen auf die Werkbank. Man sieht nichts. Aber im Labor wird es ruhiger, als hätte jemand eine dicke Decke über den Lärm gelegt.
silas: Eine Pause allein ist ein Loch. Zwei Pausen hintereinander sind ein Rhythmus. Und ein Rhythmus ist ein Schlüssel.
silas: Ich baue euch eine Fermate. Das ist das Zeichen über einer Note, das sagt: Halte an, so lange du willst. Damit kommen wir unter den Turm.
@beben
@pim: Professor, das Bücherregal schwebt.
silas: Lass es schweben. Das hat es sich verdient.
: Als die Fermate fertig ist, sieht sie aus wie ein kleiner silberner Bogen mit einem Punkt darunter. Aren hält sie, und um ihn herum ist es einen Atemzug lang still.
lyra: Und unter dem Turm wartet Nihl?
silas: Unter dem Turm wartet alles, was er nicht mehr halten wollte. Das wird laut.
fenn: Dann reden wir einfach lauter. Hat Silas im Turm auch gesagt.
silas: Und es hat funktioniert!
[!wunsch] @pim: Ach ja, Professor: In Muschelruh sucht eine Frau nach Dracheneiern. Und im Gasthof hat jemand gesagt, in den Schreinen draußen schlafen noch Kapselgeister.
[wunsch] @pim: Ach ja: Ich habe für euch aufgeschrieben, was es da draußen noch zu entdecken gibt. Es steht im Journal unter „100 %“.
@flag nh_labor
@karte |Unter dem Turm der Stille öffnet sich die Kehrseite.`;
S.kehr1 = `
@mus stille
: Unter dem Turm hängt ein zweiter Turm, mit der Spitze nach unten. Die Treppen führen hinauf, wenn man hinabsteigt. Die Fackeln brennen nach unten.
borin: Mir ist schlecht.
mira: Das liegt nicht am Turm, Borin. Du hast neun Kannen von Pims Tee getrunken.
borin: Es wäre unhöflich gewesen, nur acht zu trinken.
aren: Hier ist es laut. Lauter als in Hafenau. Alles, was Nihl je gehört hat, ist hier unten.
@flag kehr1`;
S.kehr_vor = `
@schau aren P
: Die letzte Treppe. Von oben dringt ein Rauschen herab, wie Regen auf tausend Dächern. Darin Stimmen. Lachen. Weinen. Jemand, der ruft, dass das Essen fertig ist.
lyra: Aren. Wenn er dich wieder vergessen lassen will …
aren: Diesmal nimmt niemand etwas weg. Diesmal bringen wir etwas hin.
mira: Was denn?
aren: Eine Pause. Für ihn.
@flag kehr_vor`;
S.boss_nachhall = `
@schau aren P
: Oben sitzt Nihl auf dem Boden, die Arme um die Knie. Über ihm dreht sich ein Herz aus Licht und Lärm. Jeder Ton, den die Welt je gemacht hat, schlägt darin.
!nihl: Ihr schon wieder. Ich habe getan, was ihr wolltet. Ich habe losgelassen.
aren: Du hast nicht losgelassen. Du hast alles fallen lassen.
!nihl: Ist das nicht dasselbe?
@auf isra 0 -3
isra: Nein, Bruder. Loslassen ist eine Pause. Fallenlassen ist ein Sturz.
!nihl: Ich kann es nicht mehr halten, Isra. Es ist zu viel. Hör doch hin!
: Das Herz über ihm zieht sich zusammen. Der Nachhall hat eine Gestalt bekommen, und er will nicht wieder still werden.
@ab isra
@mus finale
@kampf b_nachhall
@szene nh_ende`;
S.nh_ende = `
@mus abschied
@flag b_nachhall
: Der Nachhall zerspringt nicht. Er wird leiser. Ton für Ton legt er sich, wie Staub, der endlich auf den Boden darf.
@auf isra 0 -3
@schau aren !nihl
!nihl: Es ist … ruhig. Nicht still. Ruhig.
aren: Hier. Die hast du vergessen.
: Aren legt die Fermate in Nihls Hände. Für einen Atemzug hält die ganze Welt an. Dann geht sie weiter. Gemächlicher.
!nihl: Ich soll die Pausen wieder halten? Allein?
isra: Nicht allein. Ich halte die Töne, du die Pausen. Wie früher. Nur dass wir diesmal miteinander reden.
borin: Und wenn es dir zu viel wird, kommst du nach Hafenau. Da gibt es Fisch und schlechte Lieder.
mira: Und Kaffee. Den schulde ich jemandem.
!nihl: … Ihr seid seltsam.
fenn: Das sagt der Richtige.
!nihl: Danke, Bote. Ich werde mir deinen Ton merken.
aren: Ich habe keinen.
!nihl: Doch. Er ist schief. Er gehört so.
@ab !nihl
@ab isra
@schwarz
@ort hafenau 14 17
@mus hafenau
@hell
: Hafenau, am selben Abend. Die Glocke schweigt, bis jemand an ihr zieht. Die Möwen lachen nur noch tagsüber.
: Und der alte Jorin hat das Ende seines Witzes gefunden. Es ist nicht gut. Alle lachen trotzdem.
@auf @oda 0 -2
@oda: Ihr habt die Pausen zurückgebracht. Weißt du, was ich jetzt mache, Aren?
aren: Was denn?
@oda: Gar nichts. Eine ganze Stunde lang. Herrlich.
@ab @oda
@tafel Die Welt hat wieder Töne und Pausen. Und wer genau hinhört, hört zwischen zwei Wellen am Hafen jemanden summen. Ganz leise. Mit Pausen.
@karte Kapitel 8 beendet|Der Nachhall ist verklungen
@flag nh_ende
@fortschritt`;

// Erinnerungssplitter (Truhen „er“), in Fundreihenfolge
export const ERINN = ['Ein Junge steht im Regen vor einer Glaswerkstatt. Ein Mädchen macht auf. „Du tropfst“, sagt sie. „Komm rein und tropf hier.“', 'Mira hat dem Bäcker erzählt, du hättest die Brötchen gegessen. Es waren ihre Krümel. Du hast nichts gesagt. Sie hat es nie vergessen.', 'Eine Frau pfeift am Fenster. Einmal pfeift sie den Ton richtig. Sie erschrickt, sieht zu deinem Bett und pfeift ihn schnell wieder falsch.', 'Borin schreibt an Nele: „Hier ist ein Junge, der redet wenig. Wenn du groß bist, such dir so einen als Freund.“', 'Lyra hat ihren Bericht viermal angefangen. Dreimal steht dein Name in der ersten Zeile. Dreimal hat sie das Blatt zerknüllt.', 'Mutter Oda weiß, dass du manchmal nachts an der Mole übst. Sie hat allen Fischern verboten, darüber zu lachen.', 'Silas’ Notizbuch, Rand von Seite zwölf: „A. fragt nie, ob es funktioniert. A. fragt, ob ich gegessen habe.“', 'Fenn steht an einer Wegkreuzung im Schnee. Er hätte allein gehen können. „Der mit der Pfeife“, denkt er. „Der sieht aus, als wüsste er, wie das ist.“', 'Isra hat in neunhundert Jahren mit keinem Menschen zweimal geredet. Sie steht hinter einem Baum in Hafenau und sieht zwei Kindern zu, die Post spielen.', 'Eine Laterne steigt über Lindmark. Auf ihr steht in krakeliger Schrift: „Dass er merkt, dass er genug ist.“'];
/* Ziele: das erste offene gilt */
export const ZIEL = [['morgen', 'Steh auf. Mira klopft schon.', 'hafenau'], ['auftrag', 'Sprich mit Mutter Oda in ihrem Haus unten rechts am Dorfplatz.', 'hafenau'], ['grotte', 'Finde in der Gezeitengrotte westlich von Hafenau heraus, warum der Tonstein schweigt.', 'grotte'], ['prolog', 'Kehre zu Mutter Oda nach Hafenau zurück.', 'hafenau'], ['vorgal', 'Steige in die Echogruft in der Ebene hinab und stelle dich dem Grollen.', 'gruft'], ['lind1', 'Bring den Brief nach Lindmark, die Stadt der tausend Laternen.', 'lindmark'], ['krone1', 'Königin Adelind bittet dich ins Schloss, ganz oben am Schlossplatz von Lindmark.', 'lindmark'], ['fest', 'Übernachte im Gasthof von Lindmark. Heute ist Laternenfest.', 'lindmark'], ['rosen_auf', 'Triff Lyra in Rosenweiler im Westen.', 'rosenweiler'], ['seraphine', 'Dringe in den Rosenhain vor und wecke die Schlafenden.', 'hain'], ['lind2', 'Berichte in Lindmark.', 'lindmark'], ['biblio', 'Suche die Wahrheit in der Versunkenen Bibliothek am Spiegelsee.', 'biblio'], ['frost_auf', 'Reise nach Norden, nach Hohenfrost.', 'hohenfrost'], ['kryos', 'Erklimme die Frostzinne.', 'frost'], ['boot', 'Silas ruft euch in seine Werkstatt in Lindmark, oben rechts am Schlossplatz. Er hat etwas gebaut.', 'lindmark'], ['gipfel', 'Ein Aschesturm versperrt den Osten. Steige auf den Kranichgrat östlich von Lindmark und läute die Regenglocke.', 'grat'], ['glut_auf', 'Durchquere das Aschenland bis nach Aschgrund.', 'aschgrund'], ['pyrax', 'Steige in den Glutschlund hinab.', 'glut'], ['uboot', 'Geh mit Silas in seine Werkstatt in Lindmark. Er hat ein Problem, sagt er. Ein wunderschönes.', 'lindmark'], ['tiefsee', 'Tauche mit der Libelle im Norden des Binnenmeers hinab nach Thalvara.', 'see'], ['krone2', 'Bring Königin Adelind in Lindmark, was ihr im versunkenen Schloss gefunden habt.', 'lindmark'], ['schiff', 'Geh mit Silas in seine Werkstatt in Lindmark, oben rechts am Schlossplatz.', 'lindmark'], ['wolken_auf', 'Fliege mit dem Sphärensegler nach Wolkenheim im Nordosten.', 'wolkenheim'], ['wolke', 'Finde die Stimmgabel im Himmelswrack.', 'himmel'], ['deck', 'Ruht euch in einem Gasthof aus. Es ist die letzte Nacht.', 'lindmark'], ['ende', 'Betritt den Turm der Stille.', 'turm'], ['nh_ruf', 'In Hafenau ist es viel zu laut. Sieh nach, was los ist.', 'hafenau'], ['nh_stein', 'Geh zur Gezeitengrotte westlich von Hafenau und wähle am Eingang „Unter dem Tonstein“.', 'grotte'], ['nh_insel', 'Fahre mit der Libelle zur Uhrwerkinsel Taktmoor im Südosten, zwischen Bibliothek und Jubelhafen.', 'uhrinsel'], ['nh_labor', 'Bring beide Pausen zu Silas in sein Labor in Lindmark, oben rechts am Schlossplatz.', 'lindmark'], ['nh_ende', 'Fahre zum Turm der Stille und wähle am Eingang „Kehrseite der Stille“.', 'turm']];
/* Auslöser beim Betreten: [Ort, wenn, nicht, Szene] */
export const TRIG = [['h_aren', null, 'morgen', 'morgen'], ['h_rat', 'morgen', 'auftrag', 'oda1'], ['h_rat', 'grotte', 'prolog', 'oda2'], ['a1', 'auftrag', 'grotte1', 'grotte1'], ['g1', 'prolog', 'gruft1', 'gruft1'], ['lindmark', 'vorgal', 'lind1', 'lind1'], ['rosenweiler', 'fest', 'rosen_auf', 'rosen1'], ['lindmark', 'seraphine', 'lind2', 'lind2'], ['l1', 'lind2', 'biblio1', 'biblio1'], ['hohenfrost', 'lager_mira', 'frost_auf', 'frost1'], ['aschgrund', 'gipfel', 'glut_auf', 'asch1'], ['q1', 'kryos', 'grat1', 'grat1'], ['l_schloss', 'lind1', 'krone1', 'krone1'], ['l_werft', 'kryos', 'boot', 'boot'], ['l_werft', 'pyrax', 'uboot', 'uboot'], ['neuklang', 'boot', 'insel', 'insel1'], ['k1', 'uboot', 'thal1', 'thal1'], ['l_schloss', 'tiefsee', 'krone2', 'krone2'], ['l_werft', 'tiefsee', 'schiff', 'werft'], ['wolkenheim', 'schiff', 'wolken_auf', 'wolke1'], ['t1', 'wolke', 'turm1', 'turm1'], ['t7', 'turm1', 'mira2', 'mira2'], ['c1', 'kryos', 'krypta1', 'krypta1'], ['hafenau', 'ende', 'nh_ruf', 'nh_ruf'], ['u1', 'nh_ruf', 'unterton1', 'unterton1'], ['z1', 'nh_stein', 'takt1', 'takt1'], ['l_werft', 'nh_insel', 'nh_labor', 'nh_labor'], ['e1', 'nh_labor', 'kehr1', 'kehr1']];
// Szenen, die beim Übernachten laufen
export const NACHT = [['lind1', 'fest', 'fest', 'lindmark'], ['wolke', 'deck', 'deck', null]];
/* Lagerfeuer: kurze Gespräche beim Rasten [wenn, nicht, Text] */
export const RAST = [['prolog', 'vorgal', `mira: Glaubst du, die Frau in Weiß war echt?\naren: Du hast mit ihr geredet.\nmira: Das macht es nicht besser, Aren!`], ['gruft1', 'vorgal', `borin: Nele hat mir einen Kiesel mitgegeben. „Damit du schwer bist und nicht wegfliegst.“\nmira: Funktioniert es?\nborin: Bisher bin ich noch nie weggeflogen.`], ['vorgal', 'seraphine', `borin: Sing es noch mal, Junge. Langsam. Ich schreibe mit.\naren: „Schaf, Schaf, über den Zaun …“\nborin: Warum will das Schaf denn nicht?\naren: Es hat Angst, dass die Wiese drüben nicht nach zu Hause riecht.`], ['rosen_auf', 'seraphine', `lyra: Mein Bruder hieß Emil. Er war auch Bote.\naren: Was ist passiert?\nlyra: Er kam nicht zu spät. Er kam nur nicht an.`], ['seraphine', 'biblio', `lyra: Ich habe heute Emils Mantel gefunden und mich gefragt, warum ich einen Männermantel mitschleppe.\naren: Weil er noch nach Regen riecht.\nlyra: … Danke.`], ['biblio1', 'frost_auf', `silas: Theorie vier: Alles wird gut.\nborin: Und Theorie eins bis drei?\nsilas: Über die reden wir nicht.`], ['frost_auf', 'kryos', `borin: Du hast heute wieder für zwei Leute Tee gekocht, Junge.\naren: Ich weiß.\nborin: Ich trinke ihn. Ich mag Tee. Seit eben.`], ['frost_auf', 'kryos', `fenn: In meinem Volk sagt man den Toten jeden Abend, wie der Tag war.\naren: Und wie war er?\nfenn: Kalt. Aber ich hatte Gesellschaft.`], ['kryos', 'pyrax', `lyra: Wie viele sind es jetzt? In dir?\naren: Alle.\nlyra: Und wie viel Platz bleibt für dich?\naren: Frag mich etwas Leichteres.`], ['glut_auf', 'pyrax', `silas: Meine Mutter hat nie das Meer gesehen. Sie sagt, sie glaubt es erst, wenn sie nasse Füße hat.\nfenn: Kluge Frau.`], ['boot', 'pyrax', `borin: Ein Hebel, an dem „niemals“ steht. Wer baut so was?\nsilas: Jemand, der wissen will, ob ihr lesen könnt.\nlyra: Fenn hat ihn gezogen.\nfenn: Es kam Tee heraus.`], ['tiefsee', 'wolke', `aren: Zwölf Jahre lang hat sie einen Mantel nähen lassen, ohne zu wissen, für wen.\nlyra: Vielleicht ist Liebe das, was übrig bleibt, wenn man den Namen wegnimmt.`], ['schiff', 'wolke', `borin: Nur damit das klar ist: Ich habe keine Höhenangst. Ich habe *Tiefenrespekt*.`], ['deck', 'ende', `mira: Erzähl mir von uns. Auch das Peinliche.\naren: Vor allem das Peinliche.\nmira: Oh nein.`], ['mira2', 'ende', `borin: Alle da. Weißt du was, Junge? Egal was morgen ist. Heute sind alle da.`], ['wolke', 'ende', `fenn: Wenn ich es vergesse, sag Enna … Nein. Ich sage es ihr dann selbst.`], ['nh_ruf', 'nh_insel', `borin: Nele hat wieder Schluckauf.\nmira: Im Takt?\nborin: Nein. Ganz durcheinander. Ich war noch nie so froh über Schluckauf.`], ['nh_ruf', 'nh_ende', `lyra: Weißt du, was das Schönste am Nachhall ist?\naren: Dass er aufhört?\nlyra: Dass ich deinen Namen nicht mehr vergessen kann. Er hallt einfach immer wieder.`], ['nh_stein', 'nh_ende', `silas: Theorie fünf: Stille ist nur eine sehr lange Pause.\nfenn: Und Theorie sechs?\nsilas: Silas sollte manchmal eine machen.`], ['nh_labor', 'nh_ende', `mira: Wenn das hier vorbei ist, schulde ich dir immer noch einen Kaffee.\naren: Ich weiß.\nmira: Gut. Dann musst du wiederkommen.`]];
export const parse = t => t.trim().split('\n').map(l => { const c = []; l = l.trim(); let m; while ((m = /^\[([^\]]+)\]\s*/.exec(l))) { c.push(m[1]); l = l.slice(m[0].length); } if ((m = /^@(\w+)\s*(.*)$/.exec(l)) && !/^@\w+(\(\w+\))?:/.test(l)) return { c, b: m[1], a: m[2] }; if ((m = /^([@!]?\w*)(?:\((\w+)\))?:\s*(.*)$/.exec(l))) return { c, wer: m[1], pose: m[2], t: m[3] }; throw new Error('Zeile: ' + l); });
/* Alte Spielstände: Wer weiter war, muss die neuen Kapitel nicht nachholen */
export function nachtragen(f) { if (f.glut_auf) f.gipfel = f.gipfel || 1; if (f.fest) f.krone1 = f.krone1 || 1; if (f.pyrax && f.glut_auf) f.boot = f.boot || 1; if (f.schiff && !f.tiefsee) { f.uboot = f.uboot || 1; f.tiefsee = 1; f.krone2 = 1; } if (f.nihl || f.ende) f.krone2 = f.krone2 || 1; }
export const gilt = (c, f) => c.every(k => k[0] === '!' ? !f[k.slice(1)] : k.includes('=') ? String(f[k.split('=')[0]]) === k.split('=')[1] : f[k]);
export const ziel = f => ZIEL.find(z => !f[z[0]]);
export const phase = f => f.nh_ende ? 11 : f.nh_ruf ? 10 : f.ende ? 9 : f.wolke ? 8 : f.schiff ? 7 : f.pyrax ? 6 : f.kryos ? 5 : f.biblio ? 4 : f.seraphine ? 3 : f.vorgal ? 2 : f.prolog ? 1 : 0;
