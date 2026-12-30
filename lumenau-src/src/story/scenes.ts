// Drehbuch von Lumenau: acht Kapitel, erzählt in der eigenen Stadt. Reine Daten, abgespielt von ui/cinema.ts.
export type Anchor = 'hall' | 'light' | 'beach' | 'pier' | 'field' | 'station' | 'harbor' | 'airport' | 'sky';
export type Mood = 'normal' | 'happy' | 'sad' | 'angry' | 'think' | 'wow';
export type Fx = 'day' | 'dusk' | 'night' | 'storm' | 'calm' | 'beam' | 'beamoff' | 'fireworks' | 'shake' | 'flash' | 'black' | 'clear' | 'splinter';
export interface Step {
  /** Kamera: Position und Blickpunkt relativ zum Ort [x,y,z, x,y,z]; t = Fahrtdauer, 0 = harter Schnitt */
  cam?: number[];
  t?: number;
  at?: Anchor;
  put?: Record<string, [number, number, number?]>;
  walk?: Record<string, [number, number]>;
  say?: string;
  text?: string;
  mood?: Mood;
  act?: 'wave' | 'cheer' | 'point' | 'nod' | 'shrug';
  fx?: Fx;
  wait?: number;
  title?: string;
  sub?: string;
  letter?: string;
  hide?: string[];
  choice?: { key: string; options: { id: string; label: string; then: Step[] }[] };
  /** Nur abspielen, wenn die frühere Entscheidung so gefallen ist: "schlüssel=wert" */
  if?: string;
}
export interface Scene {
  id: string;
  chapter: number;
  title: string;
  /** 'start' = neue Stadt, sonst: nach dem Abholen dieser Aufgabe */
  after: string;
  steps: Step[];
}
export const CHAPTERS = ['Die Ankunft', 'Kleine Lichter', 'Neues Land', 'Gleise nach Hause', 'Graue Post', 'Ahoi', 'Die fehlende Seite', 'Das Große Licht'];

const say = (who: string, text: string, mood: Mood = 'normal', act?: Step['act']): Step => ({ say: who, text, mood, act });

export const SCENES: Scene[] = [
  {
    id: 'k1a', chapter: 1, title: 'Der Brief', after: 'start', steps: [
      { fx: 'black' }, { fx: 'dusk', at: 'light', cam: [16, 5, 12, 0, 3, 0], t: 0 }, { fx: 'clear' },
      { cam: [11, 3.2, 8, 0, 2.6, 0], t: 9, letter: 'Mein liebes Kind, wenn du das liest, bin ich nicht mehr da. Das Licht von Lumenau aber könnte es wieder sein.' },
      { letter: 'Dreißig Jahre lang ist kein Schiff mehr zu uns gekommen. Bring sie nach Hause. Alle. – Ada' },
      { title: 'LUMENAU', sub: 'Stadt am Licht', wait: 3.2 },
      { at: 'hall', fx: 'dusk', put: { lotte: [-0.7, 2.6, 60], du: [3.4, 2.7, 270] }, cam: [3.5, 2.2, 7.5, 0, 0.8, 2], t: 0 },
      { walk: { du: [0.5, 2.6] }, cam: [1.6, 1.3, 5.6, -0.1, 0.62, 2.6], t: 2.6 },
      say('lotte', 'Du hast ihren Brief also bekommen. Ich bin Lotte, die Stadtschreiberin. Heute vor allem die, die den Schlüssel hat.', 'happy', 'wave'),
      say('du', 'Ich dachte, hier wohnt niemand mehr.', 'think'),
      say('lotte', 'Fast. Ein paar von uns sind geblieben, aus Trotz und wegen Emils Brötchen.', 'happy'),
      { at: 'light', cam: [12, 2.5, 5, 0, 3, 0], t: 0 },
      say('lotte', 'Als der Leuchtturm ausging, blieben die Schiffe weg. Dann die Arbeit. Dann die Leute.', 'sad'),
      { at: 'hall', cam: [-1.8, 1.2, 5.2, 0, 0.6, 2.6], t: 0 },
      say('du', 'Und Ada?', 'think'),
      say('lotte', 'Hat jeden Abend eine Kerze ins Rathausfenster gestellt. Falls doch jemand kommt.', 'normal', 'nod'),
      { choice: { key: 'warum', options: [
        { id: 'ada', label: 'Ich mache das für Ada.', then: [say('du', 'Dann stelle ich jetzt die Kerze auf.', 'happy'), say('lotte', 'Sie hätte so getan, als hätte sie Staub im Auge.', 'happy')] },
        { id: 'stadt', label: 'Ich will sehen, was hier möglich ist.', then: [say('du', 'Eine ganze Stadt, und sie wartet nur? Das reizt mich.', 'happy'), say('lotte', 'Genau dieser Blick. Den hatte sie auch.', 'happy')] },
      ] } },
      { cam: [5, 6, 11, 0, 0, 1], t: 4 },
      say('lotte', 'Fangen wir klein an, Bürgermeisteramt. Mit einem Haus.', 'happy', 'point'),
    ],
  },
  {
    id: 'k1b', chapter: 1, title: 'Die erste Kasse', after: 'm08', steps: [
      { at: 'hall', fx: 'day', put: { emil: [-0.8, 2.6, 70], du: [0.6, 2.7, 270], juno: [5, 3.2, 270], glimm: [5.7, 3, 270] }, cam: [1.4, 1.2, 5.4, 0, 0.6, 2.6], t: 0 },
      say('emil', 'Ausverkauft! Weißt du, wann ich das zuletzt gesagt habe? Da hatte ich noch Haare.', 'happy', 'cheer'),
      { walk: { juno: [1.6, 3], glimm: [2.2, 2.8] }, cam: [3.4, 1.3, 6, 1.3, 0.55, 2.8], t: 2.4 },
      say('juno', 'Hallo. Ich bin Juno, das ist Glimm. Er findet Sachen. Heute das hier.', 'happy', 'wave'),
      { fx: 'splinter', wait: 1.2 },
      say('du', 'Ein Stück Glas?', 'think'),
      say('juno', 'Es leuchtet, wenn man es Richtung Leuchtturm hält. Glas macht das nicht. Normalerweise.', 'wow', 'point'),
      say('glimm', 'Bip. Heimweh erkannt.', 'normal'),
      say('emil', 'Das ist ein Splitter der alten Linse. Die Kinder haben sie früher gesammelt.', 'think'),
      { title: 'Kapitel 2', sub: 'Kleine Lichter', wait: 2.6 },
    ],
  },
  {
    id: 'k2a', chapter: 2, title: 'Hundert Stufen', after: 'l1', steps: [
      { at: 'light', fx: 'dusk', put: { juno: [2.1, 1.2, 230], du: [2.8, 0.6, 250], glimm: [1.4, 1.7, 200] }, cam: [6.5, 1.8, 4.2, 1.6, 0.9, 0.8], t: 0 },
      say('juno', 'Achtundneunzig, neunundneunzig … die hundertste Stufe fehlt. Da stand das hier.', 'think'),
      { letter: 'Logbuch, 3. November. Das Licht ist nicht kaputtgegangen. Jemand hat es ausgemacht. Ich weiß, wer. Und ich werde es niemandem sagen. – A.' },
      say('du', 'Ada wusste es die ganze Zeit?', 'wow'),
      say('juno', 'Und die nächste Seite ist herausgerissen.', 'think', 'shrug'),
      { cam: [9, 4.5, 7, 0, 2.6, 0], t: 4 },
      say('glimm', 'Bip. Rätsel hinzugefügt.', 'normal'),
      { title: 'Kapitel 3', sub: 'Neues Land', wait: 2.6 },
    ],
  },
  {
    id: 'k3a', chapter: 3, title: 'Der Mann im grauen Mantel', after: 'm17', steps: [
      { at: 'hall', fx: 'day', put: { lotte: [-1.4, 2.4, 80], du: [-0.5, 2.7, 80], grau: [5.5, 2.8, 270] }, cam: [-2.6, 1.4, 5.6, 0.6, 0.6, 2.6], t: 0 },
      { walk: { grau: [0.8, 2.7] }, cam: [2.8, 1.2, 5.4, 0.2, 0.7, 2.6], t: 3 },
      say('grau', 'Hübsch haben Sie es hier. Konrad Grau, Graustein AG. Ich kaufe Ihre Küste.', 'normal'),
      say('lotte', 'Sie ist nicht zu verkaufen.', 'angry'),
      say('grau', 'Alles hat einen Preis. Ein Containerhafen, sauber und ohne … Romantik. Der Turm müsste natürlich weg.', 'normal', 'point'),
      { choice: { key: 'grau1', options: [
        { id: 'hoeflich', label: 'Trinken Sie erst einmal einen Kaffee mit uns.', then: [say('du', 'Bleiben Sie zum Kaffee. Danach sagen wir immer noch Nein, nur satter.', 'happy'), say('grau', 'Das … hat mir hier lange niemand angeboten.', 'think')] },
        { id: 'bestimmt', label: 'Der Turm bleibt stehen.', then: [say('du', 'Der Turm bleibt. Schönen Tag noch.', 'angry'), say('grau', 'Sie klingen wie sie. Das ist kein Kompliment.', 'angry')] },
      ] } },
      { walk: { grau: [6, 3] }, cam: [-1.8, 1.2, 4.6, 1, 0.6, 2.6], t: 2.5 },
      say('lotte', 'Hast du es bemerkt? Er hat kein einziges Mal zum Leuchtturm gesehen.', 'think'),
    ],
  },
  {
    id: 'k3b', chapter: 3, title: 'Sturmnacht', after: 'l2', steps: [
      { fx: 'storm' }, { at: 'light', fx: 'night', put: { kalle: [2.3, 1, 240], du: [3, 0.5, 250] }, cam: [10, 2, 7, 0, 2.4, 0], t: 0 },
      { cam: [6, 1.4, 4, 1.4, 1.2, 0.6], t: 4 },
      say('kalle', 'HÄLT ER?', 'wow'), { fx: 'flash' }, { fx: 'shake', wait: 1 },
      say('du', 'ER HÄLT!', 'wow', 'cheer'),
      say('kalle', 'Natürlich hält er. Ich habe nur gefragt, damit du dich freust.', 'happy'),
      { fx: 'calm' }, { fx: 'dusk', cam: [9, 4, 9, 0, 2.6, 0], t: 4 },
      say('kalle', 'In den alten Fugen steckte eine Kinderzeichnung. Ein Turm, ein Junge, viele Sterne. Unterschrift: K.', 'think'),
      { title: 'Kapitel 4', sub: 'Gleise nach Hause', wait: 2.6 },
    ],
  },
  {
    id: 'k4a', chapter: 4, title: 'Der erste Zug', after: 'm18', steps: [
      { at: 'station', fx: 'day', put: { nour: [1.2, 2.6, 180], kalle: [-0.9, 2.8, 70], du: [0, 3, 40] }, cam: [3.4, 1.6, 6.4, 0.2, 0.6, 2.7], t: 0 },
      say('kalle', 'Zwölf Leute sind ausgestiegen. Zwölf! Und nur drei haben sich verfahren.', 'happy', 'cheer'),
      say('nour', 'Vier. Ich wollte zur Sternwarte Lindau. Aber dann sah ich die Küste und blieb sitzen.', 'happy'),
      say('nour', 'Ich kenne diesen Turm. Als Junge stand ich an Deck der „Morgenstern“ und zählte seine Blitze.', 'think'),
      say('du', 'Was ist aus dem Schiff geworden?', 'think'),
      say('nour', 'Es war die Nacht, in der das Licht verschwand. Wir liefen auf Sand. Niemand starb. Aber niemand fuhr je wieder diese Route.', 'sad'),
    ],
  },
  {
    id: 'k4b', chapter: 4, title: 'Ein Herz aus Zahnrädern', after: 'l3', steps: [
      { at: 'light', fx: 'night', put: { juno: [2, 1.2, 230], glimm: [2.6, 1.6, 230], nour: [3, 0.6, 250], du: [2.6, 0, 260] }, cam: [6.4, 1.6, 3.8, 2, 0.8, 0.7], t: 0 },
      say('juno', 'Achtung, ich drehe jetzt am Schwungrad …', 'think'), { fx: 'shake', wait: 1.2 },
      say('glimm', 'Bip! Es tickt! Es tickt!', 'happy', 'cheer'),
      say('nour', 'Ein Uhrwerk von 1891, und eine Vierzehnjährige bringt es zum Laufen. Ich brauche einen Stuhl.', 'wow'),
      { cam: [8, 4.5, 6, 0, 3.4, 0], t: 4 },
      say('juno', 'Jetzt fehlt nur noch das Schwierige. Die Linse.', 'normal'),
      { title: 'Kapitel 5', sub: 'Graue Post', wait: 2.6 },
    ],
  },
  {
    id: 'k5a', chapter: 5, title: 'Einschreiben', after: 'm23', steps: [
      { at: 'hall', fx: 'dusk', put: { lotte: [-0.8, 2.6, 70], emil: [-1.6, 3, 60], du: [0.6, 2.7, 270] }, cam: [1.8, 1.2, 5.6, -0.3, 0.6, 2.7], t: 0 },
      { letter: 'Die Graustein AG hat Lumenaus alte Schulden aufgekauft. Ohne 500 Einwohner gilt die Stadt als aufgegeben, und die Küste fällt an uns. Hochachtungsvoll, K. Grau' },
      say('emil', 'Fünfhundert! So viele Teller habe ich gar nicht.', 'wow'),
      say('lotte', 'Dann kauf Teller. Wir haben auch schon mit fünf angefangen.', 'angry', 'point'),
      { if: 'grau1=hoeflich', say: 'emil', text: 'Unten steht noch etwas, mit Hand geschrieben: „Der Kaffee war gut.“', mood: 'think' },
      { if: 'grau1=bestimmt', say: 'emil', text: 'Unten hat er seinen Namen so fest aufgedrückt, dass das Papier gerissen ist.', mood: 'think' },
      say('du', 'Also gut. Ein Krankenhaus, ein Hafen, fünfhundert Menschen. In dieser Reihenfolge.', 'happy', 'nod'),
    ],
  },
  {
    id: 'k5b', chapter: 5, title: 'Gesund und munter', after: 'm24', steps: [
      { at: 'hall', fx: 'day', put: { frieda: [-0.8, 2.6, 70], du: [0.6, 2.7, 270], kalle: [-1.8, 3, 60] }, cam: [2, 1.3, 5.6, -0.2, 0.6, 2.7], t: 0 },
      say('frieda', 'Heute Nacht ist im Krankenhaus das erste Kind geboren worden. Das erste in Lumenau seit elf Jahren.', 'happy', 'cheer'),
      say('kalle', 'Ich habe nicht geweint. Das war Baustaub.', 'sad'),
      say('frieda', 'Sie heißt Ada.', 'happy'),
      { cam: [4, 5, 9, 0, 0.5, 1], t: 4 },
      { title: 'Kapitel 6', sub: 'Ahoi', wait: 2.6 },
    ],
  },
  {
    id: 'k6a', chapter: 6, title: 'Die Hafenmeisterin', after: 'm25', steps: [
      { at: 'harbor', fx: 'day', put: { mia: [-0.6, 2.4, 80], du: [0.8, 2.5, 270] }, cam: [2.6, 1.4, 5.8, 0, 0.6, 2.4], t: 0 },
      say('mia', 'Mia Möwe, Hafenmeisterin. Bis gestern ohne Hafen. Ein schwieriger Beruf.', 'happy', 'wave'),
      say('mia', 'Ich sage es, wie es ist: Kein Kapitän läuft nachts hier ein. Auf den Karten steht neben Lumenau ein Totenkopf.', 'sad'),
      say('du', 'Ein ganzer Totenkopf?', 'wow'),
      say('mia', 'Ein kleiner. Aber mit Schleife. Bring das Licht zurück, dann radiere ich ihn eigenhändig weg.', 'happy', 'point'),
    ],
  },
  {
    id: 'k6b', chapter: 6, title: 'Tausend Prismen', after: 'l4', steps: [
      { at: 'light', fx: 'dusk', put: { juno: [2, 1.2, 230], mia: [2.9, 0.7, 250], du: [2.5, 0, 260] }, cam: [6.4, 1.6, 3.8, 1.8, 0.8, 0.7], t: 0 },
      say('juno', 'Jedes Prisma sitzt. Bis auf eines, genau in der Mitte. Da gehört der Funke hin.', 'think'),
      say('mia', 'Der Funke?', 'think'),
      say('juno', 'Ein Kristall, faustgroß. Ohne ihn ist das die teuerste Vase der Küste.', 'sad', 'shrug'),
      { cam: [5, 5.2, 4, 0, 4, 0], t: 4 }, { fx: 'splinter', wait: 1.4 },
      say('glimm', 'Bip. Lücke hat Form von … Kinderhand.', 'think'),
      { title: 'Kapitel 7', sub: 'Die fehlende Seite', wait: 2.6 },
    ],
  },
  {
    id: 'k7a', chapter: 7, title: 'Fünfhundert', after: 'm28', steps: [
      { at: 'hall', fx: 'dusk', put: { lotte: [-0.9, 2.5, 60], emil: [-1.8, 2.9, 60], frieda: [1.6, 2.9, 300], kalle: [2.5, 2.6, 290], du: [0.4, 2.8, 0] }, cam: [2.4, 1.8, 7, 0.2, 0.6, 2.7], t: 0 },
      say('lotte', 'Vierhundertneunundneunzig … fünfhundert! Und der Letzte ist Frau Yilmaz’ Papagei, den zähle ich mit.', 'happy', 'cheer'),
      { fx: 'fireworks', wait: 1.5 }, { cam: [6, 6, 13, 0, 2, 0], t: 4 },
      say('emil', 'Und ich habe jetzt sechshundert Teller.', 'happy'),
    ],
  },
  {
    id: 'k7b', chapter: 7, title: 'Die fehlende Seite', after: 'm29', steps: [
      { at: 'hall', fx: 'night', put: { nour: [-0.8, 2.6, 70], du: [0.6, 2.7, 270] }, cam: [1.6, 1.2, 5.3, -0.1, 0.65, 2.6], t: 0 },
      say('nour', 'Im Museumskeller lag sie. In einem Kinderbuch über Sterne.', 'think'),
      { letter: 'Er ist neun. Er wollte die Milchstraße sehen, und das Licht war zu hell. Er dachte, eine Minute schadet nicht. Sein Vater war auf der „Morgenstern“.' },
      { letter: 'Ich habe gesagt, ich sei es gewesen. Ein Kind trägt so etwas nicht. Eine alte Frau schon. Falls du es liest, Konrad: Ich war dir nie böse.' },
      say('du', 'Konrad. Konrad Grau.', 'wow'),
      say('nour', 'Er will den Turm nicht abreißen, weil er wertlos ist. Er will ihn nicht mehr sehen müssen.', 'sad', 'nod'),
      { choice: { key: 'grau2', options: [
        { id: 'privat', label: 'Ich spreche allein mit ihm.', then: [say('du', 'Das geht die Stadt nichts an. Nur ihn.', 'normal'), say('nour', 'Sie hätte es genauso gemacht.', 'happy', 'nod')] },
        { id: 'brief', label: 'Ich schicke ihm Adas Seite.', then: [say('du', 'Es ist ihr Brief. Sie soll es ihm selbst sagen.', 'normal'), say('nour', 'Dreißig Jahre Porto. Es wird Zeit.', 'happy', 'nod')] },
      ] } },
    ],
  },
  {
    id: 'k7c', chapter: 7, title: 'Am Strand', after: 'm30', steps: [
      { at: 'pier', fx: 'dusk', put: { grau: [0, 0, 270], du: [3.4, 0.5, 270] }, cam: [2.8, 1.3, 3, 0, 0.6, 0], t: 0 },
      { walk: { du: [0.9, 0.2] }, cam: [1.9, 1.1, 2.7, 0.3, 0.6, 0], t: 2.8 },
      { if: 'grau2=privat', say: 'grau', text: 'Sie kommen allein. Keine Zeitung, kein Rathaus. Warum?', mood: 'think' },
      { if: 'grau2=brief', say: 'grau', text: 'Ich habe die Seite siebzehnmal gelesen. Sie macht immer noch denselben Punkt am Ende.', mood: 'sad' },
      say('du', 'Weil Sie neun waren.', 'normal'),
      say('grau', 'Eine Minute. Ich wollte nur eine Minute lang die Sterne sehen. Und dann bekam ich den Hebel nicht mehr hoch.', 'sad'),
      { cam: [-2.2, 1.1, 2.2, 0.4, 0.6, 0], t: 3 },
      say('grau', 'Ich habe mein Leben lang Dinge gekauft und grau gestrichen. Es hat nicht geholfen.', 'sad'),
      { choice: { key: 'grau3', options: [
        { id: 'komm', label: 'Dann helfen Sie uns, es wieder anzumachen.', then: [say('grau', 'Sie würden mich da hochlassen?', 'wow'), say('du', 'Hundert Stufen. Kalle hat sie extra breit gebaut.', 'happy')] },
        { id: 'zeit', label: 'Sie müssen heute nichts entscheiden.', then: [say('grau', 'Doch. Ich glaube, genau heute.', 'think'), say('du', 'Dann gehe ich ein Stück mit.', 'happy')] },
      ] } },
      { title: 'Kapitel 8', sub: 'Das Große Licht', wait: 2.6 },
    ],
  },
  {
    id: 'k8a', chapter: 8, title: 'Luftpost', after: 'm31', steps: [
      { at: 'airport', fx: 'day', put: { paul: [-0.7, 3, 70], mia: [1.8, 3.2, 290], du: [0.6, 3.1, 270] }, cam: [2.2, 1.4, 6.6, 0, 0.6, 3], t: 0 },
      say('paul', 'Von oben sieht man es am besten. Rundherum Lichterketten, und bei uns ein Loch in der Mitte.', 'think', 'point'),
      say('mia', 'Nicht mehr lange. Ich habe siebzehn Kapitänen geschrieben. Heute Nacht liegen sie draußen und warten.', 'happy'),
      say('paul', 'Siebzehn? Dann muss es aber auch angehen.', 'wow'),
      say('du', 'Kein Druck.', 'think', 'shrug'),
    ],
  },
  {
    id: 'k8b', chapter: 8, title: 'Das Große Licht', after: 'l5', steps: [
      { fx: 'black' }, { fx: 'night', at: 'light', put: { juno: [2, 1.3, 230], glimm: [1.4, 1.8, 210], nour: [3.6, 1.2, 250], lotte: [3.4, -0.2, 260], kalle: [4.2, 0.5, 260], emil: [4.4, 1.3, 250], frieda: [4.1, -0.5, 265], mia: [2.7, -0.7, 270], du: [2.7, 0.5, 250], grau: [8.5, 0.1, 270] }, cam: [9.5, 2.2, 6, 2.4, 0.7, 0.3], t: 0 }, { fx: 'clear' },
      say('juno', 'Alles sitzt, alles dreht sich. Nur in der Mitte ist immer noch die Lücke.', 'sad'),
      { walk: { grau: [2, 0.2] }, cam: [5.4, 1.4, 3.6, 2.4, 0.7, 0.4], t: 4 },
      say('grau', 'Ich habe ihn damals eingesteckt. Damit niemand merkt, dass er fehlt. Er passt übrigens in jede Manteltasche.', 'sad'),
      { fx: 'splinter', wait: 1.6 },
      say('lotte', 'Der Funke!', 'wow'),
      say('grau', 'Er war all die Jahre warm.', 'think'),
      { choice: { key: 'funke', options: [
        { id: 'grau', label: 'Konrad soll das Licht entzünden.', then: [say('du', 'Sie haben es ausgemacht, Konrad. Machen Sie es wieder an.', 'happy'), say('grau', '… Eine Minute hätte ich gern.', 'sad')] },
        { id: 'juno', label: 'Juno soll das Licht entzünden.', then: [say('du', 'Juno. Du hast es zum Ticken gebracht.', 'happy', 'point'), say('juno', 'Ich? ICH? Glimm, halt meinen Schraubenschlüssel!', 'wow', 'cheer')] },
        { id: 'alle', label: 'Wir alle zusammen.', then: [say('du', 'Jeder eine Hand an den Hebel. Sie auch, Konrad.', 'happy'), say('emil', 'Moment, ich habe Teig an den Fingern. Egal!', 'happy', 'cheer')] },
      ] } },
      { fx: 'black', wait: 1.2 }, { cam: [14, 4, 12, 0, 3.6, 0], t: 0 }, { fx: 'clear', wait: 1.4 },
      { fx: 'beam', wait: 1 }, { fx: 'flash' }, { cam: [22, 9, 20, 0, 3, 2], t: 6, wait: 2 },
      { letter: 'Draußen auf dem Meer antwortet ein Schiffshorn. Dann noch eines. Dann siebzehn.' },
      { fx: 'fireworks', wait: 2.5 },
      { cam: [5.6, 1.5, 3.4, 2.6, 0.7, 0.4], t: 0 },
      say('nour', 'Dreiundzwanzig, vierundzwanzig … Entschuldigung. Ich zähle die Blitze.', 'happy'),
      say('mia', 'Der Totenkopf ist weg. Ich habe stattdessen einen Stern hingemalt.', 'happy', 'cheer'),
      say('lotte', 'Die Kerze am Rathausfenster lasse ich trotzdem stehen.', 'happy'),
    ],
  },
  {
    id: 'k8c', chapter: 8, title: 'Die Stadt am Licht', after: 'm32', steps: [
      { at: 'hall', fx: 'dusk', put: { lotte: [-0.9, 2.5, 60], juno: [-1.8, 3, 60], glimm: [-2.4, 3.3, 60], grau: [1.6, 2.9, 300], nour: [2.5, 2.6, 290], du: [0.3, 2.8, 0] }, cam: [2.4, 1.8, 7, 0.2, 0.6, 2.7], t: 0 },
      say('lotte', 'Fünfzehnhundert Menschen. Ich brauche ein größeres Buch.', 'happy'),
      say('grau', 'Die Schulden der Stadt sind getilgt. Ich habe die Papiere verloren. Im Ofen.', 'happy'),
      { if: 'warum=ada', letter: 'Mein liebes Kind, siehst du? Ich wusste, dass du die Kerze findest. – A.' },
      { if: 'warum=stadt', letter: 'Mein liebes Kind, eine Stadt wird nie fertig. Das ist das Schöne daran. – A.' },
      { cam: [10, 9, 18, 0, 1, 0], t: 6 }, { fx: 'fireworks', wait: 2 },
      say('du', 'Also dann. Was bauen wir als Nächstes?', 'happy', 'cheer'),
      { title: 'LUMENAU', sub: 'Danke fürs Spielen. Die Stadt bleibt hell – bau weiter!', wait: 4.5 },
    ],
  },
];
export const SCENE = new Map(SCENES.map((s) => [s.id, s]));
export const sceneAfter = (questId: string): Scene | undefined => SCENES.find((s) => s.after === questId);
