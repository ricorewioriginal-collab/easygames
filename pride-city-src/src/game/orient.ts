/* Sexuelle Orientierung der Spielfigur: beim Spielstart gewählt, jederzeit im Spiel änderbar (Pause → Orientierung oder
   Figur-Editor). Sie steuert, wen du in Rainbow Match siehst und wer dir dort gefällt, wen du auf der Straße anflirtest,
   wie Ace-Nächte aussehen (Tee und Kuscheln statt Bett), ein paar Sätze der Story (Ankunft, Tarek, Spielende) und
   einen eigenen Nebenauftrag: Eine Person aus der Wahlfamilie lädt zu „deinem“ Treff ein. Wechselst du, ruft sie an.
   Alte Spielstände ohne Wahl gelten als „queer/offen“: Es bleibt alles, wie es war. Stand in flags.ori, oriCall, oriTreff_<id>. */
import type { SaveData } from '../engine/Save';
import type { Line } from '../ui/ui';
import type { Goal, StoryCtx } from './story';
import type { Profile } from './social';
import { FLAG_INFO } from './wissen';

export type OriId = 'schwul' | 'lesbisch' | 'bi' | 'pan' | 'ace' | 'queer' | 'hetero';
export interface Ori {
  id: OriId; icon: string; label: string; flag: string; text: string;
  /** Nebenauftrag: wer einlädt, wohin, was dort passiert */
  treff: { who: string; color: string; title: string; poi: string; place: string; call: string[]; lines: Array<[string, string]>; reward: [number, number] };
}
export const ORIS: Ori[] = [
  { id: 'schwul', icon: '💙', label: 'Schwul', flag: 'gay', text: 'Du liebst Männer. In Rainbow Match und beim Flirten triffst du vor allem Männer.',
    treff: { who: 'Bruno', color: '#d56300', title: 'Probe beim Chor „Die Zartbitter“', poi: 'center', place: 'im Regenbogenhaus',
      call: ['Hey, hier ist Bruno. Der schwule Chor „Die Zartbitter“ probt heute im Regenbogenhaus und uns fehlt ein Bariton. Oder ein Tenor. Oder einfach jemand, der mitbrummt.', 'Komm vorbei, wenn du magst. Es gibt Kekse, und keiner singt richtig.'],
      lines: [['Bruno', 'Da ist ja unser Neuzugang! Stell dich neben Henri, der kennt alle Texte.'], ['Henri', 'Wir singen seit 1987. Damals hat uns kaum ein Saal genommen. Heute singen wir im Rathaus.'], ['Bruno', 'Einmal noch, von vorn, mit Gefühl! … Na also. Willkommen bei den Zartbittern.']], reward: [40, 4] } },
  { id: 'lesbisch', icon: '🧡', label: 'Lesbisch', flag: 'lesbian', text: 'Du liebst Frauen. In Rainbow Match und beim Flirten triffst du vor allem Frauen.',
    treff: { who: 'Mo', color: '#ff7a3d', title: 'Lesbenstammtisch im Café', poi: 'cafe', place: 'im Café Kaffeeklatsch',
      call: ['Mo hier! Donnerstags ist bei mir Lesbenstammtisch, aber ehrlich, wir treffen uns, wann wir wollen. Heute zum Beispiel.', 'Ella bringt Kuchen, Aylin bringt Streit über Fußball mit. Komm ins Café, ich halte dir einen Platz frei.'],
      lines: [['Mo', 'Leute, das ist die, von der ich euch erzählt habe. Seid nett. Oder wenigstens ehrlich.'], ['Aylin', 'Willkommen! Erste Regel: Niemand fragt, „wer von euch ist der Mann“. Zweite Regel: Der Kuchen wird geteilt.'], ['Ella', 'Wir planen gerade den Dyke March vor der Pride. Lauf vorne mit, wenn du willst.']], reward: [40, 4] } },
  { id: 'bi', icon: '💜', label: 'Bi', flag: 'bi', text: 'Du liebst mehr als ein Geschlecht. Du triffst Männer, Frauen und nichtbinäre Menschen.',
    treff: { who: 'Tariq', color: '#9b4f96', title: 'Bi-Treff „Beides und mehr“', poi: 'onelove', place: 'in der One Love Bar',
      call: ['Tariq hier. Kurze Frage: Hast du auch schon mal gehört, dass Bi nur eine Phase ist? Dann komm heute in die One Love Bar. Bi-Treff.', 'Wir sind zu acht, wir lachen viel, und keiner muss sich entscheiden. Außer beim Cocktail.'],
      lines: [['Tariq', 'Unser Neuzugang! Hier musst du niemandem erklären, warum du gestern ein Date mit einem Mann und heute mit einer Frau hattest.'], ['Noa', 'Mein Opa sagt immer, ich soll mich entscheiden. Ich hab mich entschieden: für beide. Und für Pizza.'], ['Tariq', 'Bi-Sichtbarkeit ist jedes Jahr am 23. September. Dann hängen wir die Flagge hier ins Fenster. Hilfst du?']], reward: [40, 4] } },
  { id: 'pan', icon: '💛', label: 'Pan', flag: 'pan', text: 'Das Geschlecht spielt für dich keine Rolle. Alle Menschen können dir gefallen.',
    treff: { who: 'Lena', color: '#ff218c', title: 'Pan-Picknick im Park', poi: 'park', place: 'im Regenbogenpark',
      call: ['Hier ist Lena! Wir machen ein Pan-Picknick im Regenbogenpark. Pink, Gelb, Blau, Decken, Erdbeeren.', 'Und bevor du fragst: Nein, Pan hat nichts mit Pfannen zu tun. Aber ich bring trotzdem Pfannkuchen mit.'],
      lines: [['Lena', 'Da bist du! Setz dich. Hier ist jeder Mensch willkommen, so wie bei uns im Herzen.'], ['Mateo', 'Mich hat mal jemand gefragt, worauf ich stehe. Ich hab gesagt: auf Menschen mit gutem Humor.'], ['Lena', 'Pfannkuchen? Ich hab doch gesagt, ich bring welche mit. Ein Pan-Witz pro Picknick ist Pflicht.']], reward: [40, 4] } },
  { id: 'ace', icon: '🖤', label: 'Ace (asexuell)', flag: 'ace', text: 'Wenig oder keine sexuelle Anziehung. Du datest, kuschelst und liebst, aber Nächte enden bei Tee statt im Bett.',
    treff: { who: 'Hilde', color: '#a3a3a3', title: 'Ace-Spieleabend „Kuchen statt Kink“', poi: 'plaza', place: 'auf der Pride Plaza',
      call: ['Kind, hier ist Hilde. Ich habe Kuchen gebacken, und du weißt ja: Wir Aces nehmen Kuchen sehr ernst.', 'Heute ist Spieleabend auf der Plaza. Ash bringt Brettspiele, ich bring die Schwarzwälder. Komm vorbei.'],
      lines: [['Hilde', 'Ich habe mit über siebzig erst ein Wort dafür gefunden. Vorher dachte ich, ich bin eben komisch. Jetzt weiß ich: Ich bin ace.'], ['Ash', 'Asexuell heißt nicht, dass man niemanden liebt. Ich hab einen Partner, eine Katze und eine sehr große Spielesammlung.'], ['Hilde', 'Und jetzt: Kuchen. Das ist bei uns Tradition. Ganz im Ernst, frag mal nach, das ist ein echter Insiderwitz.']], reward: [40, 4] } },
  { id: 'queer', icon: '🌈', label: 'Queer / offen', flag: 'rainbow', text: 'Du legst dich nicht fest. Alles ist möglich, so wie bisher.',
    treff: { who: 'Jules', color: '#9c59d1', title: 'Plenum im queeren Kollektiv', poi: 'center', place: 'im Regenbogenhaus',
      call: ['Jules hier. Heute ist Plenum im Regenbogenhaus. Das klingt langweilig, ist es auch ein bisschen, aber mit Glitzer.', 'Wir planen die nächste Soli-Party. Komm vorbei, jede Stimme zählt, auch die, die nur „Ja, Pizza“ sagt.'],
      lines: [['Jules', 'Schön, dass du da bist. Bei uns muss niemand ein Etikett tragen. Queer reicht völlig, oder gar nichts.'], ['Kim', 'Ich bin aro und ace und queer und müde. Aber für Soli-Partys reicht es immer.'], ['Jules', 'Beschlossen: Samstag Soli-Party im Prisma, Erlös fürs Regenbogenhaus. Danke für deine Stimme.']], reward: [40, 4] } },
  { id: 'hetero', icon: '🤍', label: 'Hetero (Ally)', flag: 'rainbow', text: 'Du liebst das andere Geschlecht und stehst als Ally an der Seite deiner queeren Freund*innen.',
    treff: { who: 'Kim', color: '#3da542', title: 'Ally-Workshop im Regenbogenhaus', poi: 'center', place: 'im Regenbogenhaus',
      call: ['Hi, hier ist Kim. Wir machen heute einen Ally-Workshop im Regenbogenhaus: Wie stehe ich jemandem bei, ohne mich in den Mittelpunkt zu stellen?', 'Du bist schon ziemlich gut darin. Aber komm trotzdem, es gibt Tee.'],
      lines: [['Kim', 'Erste Regel als Ally: zuhören. Zweite Regel: Wenn jemand angepöbelt wird, nicht wegsehen.'], ['Jules', 'Dritte Regel: Pronomen erfragen und dann einfach benutzen. Kein großes Ding draus machen.'], ['Kim', 'Du hast bestanden. Hier, dein Anstecker: „Ally“ in Regenbogenschrift. Trag ihn mit Stolz.']], reward: [40, 4] } },
];
export const oriOf = (s: SaveData): Ori | null => ORIS.find((o) => o.id === s.flags.ori) || null;
export const oriLabel = (s: SaveData) => { const o = oriOf(s); return o ? `${o.icon} ${o.label}` : '🌈 Nicht festgelegt'; };
export const isAce = (s: SaveData) => s.flags.ori === 'ace';

/** Pronomen vereinheitlichen: er/sie/they */
const norm = (p: string): 'er' | 'sie' | 'they' => (/^(er|he)/i.test(p) ? 'er' : /^(sie|she)/i.test(p) ? 'sie' : 'they');
/** Gefällt dir eine Person mit diesen Pronomen? (ohne Wahl: alle) */
export function likes(s: SaveData, pron: string): boolean {
  const p = norm(pron), me = norm(s.pronouns || 'they');
  switch (s.flags.ori) {
    case 'schwul': return p === 'er';
    case 'lesbisch': return p === 'sie';
    case 'hetero': return me === 'er' ? p === 'sie' : me === 'sie' ? p === 'er' : p !== 'they';
    default: return true;
  }
}
/** Mag ein Rainbow-Match-Profil dich zurück? (nach der Flagge im Profil) */
function likesMe(s: SaveData, p: Profile) {
  const me = norm(s.pronouns || 'they');
  if (p.palette === 'lesbian') return me !== 'er';
  if (['gay', 'bear', 'leather', 'neon'].includes(p.palette)) return me !== 'sie';
  return true;
}
/** Profile, die dir in Rainbow Match angezeigt werden: beide Seiten passen (sonst wenigstens deine Seite) */
export function matchPool<T extends Profile>(s: SaveData, all: T[]): T[] {
  if (!oriOf(s)) return all;
  const both = all.filter((p) => likes(s, p.pron) && likesMe(s, p));
  return both.length ? both : all.filter((p) => likes(s, p.pron));
}

/** Erster Gedanke bei der Ankunft (Kapitel 1) */
export function oriArrive(s: SaveData): string | null {
  switch (s.flags.ori) {
    case 'schwul': return 'Und irgendwo hier gibt es einen Chor, Bärenpartys und Männer, die sich auf der Straße an der Hand halten. Ich hab es gelesen.';
    case 'lesbisch': return 'Mo hat geschrieben, es gibt einen Lesbenstammtisch und einen Dyke March. Ich hab extra meine beste Jeansjacke eingepackt.';
    case 'bi': return 'Hier muss ich mich hoffentlich nicht mehr entscheiden, wen ich mag. Und niemand sagt „Phase“.';
    case 'pan': return 'Neue Stadt, neue Menschen. Und mir ist egal, welches Geschlecht sie haben, solange sie lachen können.';
    case 'ace': return 'Dates, ja. Kuscheln, gern. Alles andere: Mal sehen, ob die Leute hier verstehen, dass auch das Liebe ist.';
    case 'hetero': return 'Ich bin vielleicht nicht queer, aber hier wohnen die Menschen, die ich am liebsten mag. Ich will dazugehören, als Ally.';
    default: return null;
  }
}
/** Tarek (Story-Modus) ist Partner, wenn er dir gefällt, sonst dein bester Freund */
export const tarekLove = (s: SaveData) => likes(s, 'er');
/** Satz fürs Spielende: wie du liebst */
export function oriEnd(s: SaveData): string {
  const o = oriOf(s);
  if (!o) return 'Du hast geliebt, wen du wolltest, und die Stadt hat dich dafür gefeiert.';
  if (o.id === 'ace') return 'Du hast gezeigt, dass Liebe nicht im Schlafzimmer anfängt. Und dass Kuchen ein Grundnahrungsmittel ist.';
  if (o.id === 'hetero') return 'Du warst die beste Verbündete, die sich Rainbow City wünschen konnte: immer da, nie im Mittelpunkt.';
  return `${o.icon} ${o.label} und stolz darauf: Rainbow City hat dich so geliebt, wie du bist.`;
}

/* ---------- Nebenauftrag: Treff zur eigenen Orientierung ---------- */
/** Ziel, wenn die Einladung da ist und du noch nicht dort warst */
export function oriGoal(s: SaveData): Goal | null {
  const o = oriOf(s); if (!o || s.flags.oriCall !== o.id || s.flags['oriTreff_' + o.id]) return null;
  return { title: `${o.icon} ${o.treff.title}`, sub: `${o.treff.who} wartet ${o.treff.place}. Ab 17 Uhr.`, poi: o.treff.poi };
}
const call = (who: string, color: string, text: string[]): Line[] => text.map((t) => ({ who: `📞 ${who}`, color, text: t }));
let calm = 0;
/** Einladung (aus storyTick): nach Kapitel 1 oder einen Moment nach einem Wechsel im Spiel. true = angerufen */
export function oriTick(c: StoryCtx): boolean {
  const s = c.s, f = s.flags, o = oriOf(s);
  if (!o || f.oriCall === o.id || f['oriTreff_' + o.id] || c.gigOn?.()) { calm = 0; return false; }
  if (s.chapter < 2 && f.mode !== 'frei') return false;
  if (++calm < 16) return false;
  calm = 0; f.oriCall = o.id;
  const changed = !!f.oriWas && f.oriWas !== o.id;
  const pre = changed ? [`Du hast es mir erzählt, und ich will nur sagen: Danke, dass du mir das anvertraust. Du bist und bleibst du. ${o.icon}`] : [];
  c.phone(call(o.treff.who, o.treff.color, [...pre, ...o.treff.call]));
  return true;
}
/** Am Treffpunkt – true, wenn der Treff es übernommen hat */
export function oriPoi(c: StoryCtx, id: string): boolean {
  const s = c.s, o = oriOf(s);
  if (!o || id !== o.treff.poi || s.flags.oriCall !== o.id || s.flags['oriTreff_' + o.id]) return false;
  const h = c.hour();
  if (h < 17 && h > 4) { c.say([{ who: o.treff.who, color: o.treff.color, text: 'Wir fangen um 17 Uhr an. Bis gleich?', choices: [{ label: 'Bis 17 Uhr warten', fn: () => c.skipToHour(17) }, { label: 'Später', fn: () => {} }] }]); return true; }
  const colors: Record<string, string> = { Henri: '#c9a227', Aylin: '#d362a4', Ella: '#ff6ad5', Noa: '#d60270', Mateo: '#ff9e3d', Ash: '#a3a3a3', Kim: '#3da542', Jules: '#9c59d1' };
  c.say(o.treff.lines.map(([who, text]) => ({ who, color: who === o.treff.who ? o.treff.color : colors[who] || '#444', text })), () => {
    s.flags['oriTreff_' + o.id] = s.day;
    c.reward(o.treff.reward[0], o.treff.reward[1], o.treff.title);
    const info = FLAG_INFO[o.flag];
    if (info) void c.card(`${o.icon} ${o.label}`, 'Deine Flagge', info);
  });
  return true;
}
