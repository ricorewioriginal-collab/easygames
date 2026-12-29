/* Titanparcours – die wählbaren Läufer (reine Daten, ohne DOM/Three.js). Erfundene Figuren, keine echten Personen.
   Eigene Läufer: Kopf, Nummer und Hosenfarbe für die Athleten (athlet.js); dazu kommen alle Figuren aus anderen easygames
   (easyclash/js/roster.js, window.EC_ROSTER): Menschen als realistische Figur, Tiere/Wesen im Look ihres Spiels.
   Schlüssel einer Figur: Zahl = eigener Läufer (Index in CHARS), Text = id aus dem Roster. */
export const CHARS = [
  { n: 'Kira', head: 'w20', no: '24', bottom: '#14161f', role: 'Sprinterin', from: 'Hamburg', motto: 'Erst rennen, dann denken.', st: [5, 4, 3, 3] },
  { n: 'Tobi', head: 'm05', no: '11', bottom: '#1b2a4a', role: 'Allrounder', from: 'Köln', motto: 'Jedes Hindernis ist nur ein Spielplatz.', st: [4, 4, 4, 3] },
  { n: 'Mo', head: 'm07', no: '8', bottom: '#0f1014', role: 'Kraftpaket', from: 'Berlin', motto: 'Die Wand gehört mir.', st: [3, 4, 5, 3] },
  { n: 'Lena', head: 'w00', no: '17', bottom: '#2a1f3d', role: 'Kletterin', from: 'München', motto: 'Griffkraft schlägt Muskelkraft.', st: [3, 4, 5, 4] },
  { n: 'Jonas', head: 'm11', no: '5', bottom: '#20242e', role: 'Techniker', from: 'Leipzig', motto: 'Saubere Technik, saubere Zeit.', st: [3, 3, 4, 5] },
  { n: 'Aylin', head: 'w17', no: '33', bottom: '#101828', role: 'Turnerin', from: 'Frankfurt', motto: 'Leicht wie eine Feder.', st: [4, 5, 3, 4] },
  { n: 'Ole', head: 'm21', no: '77', bottom: '#111111', role: 'Showtalent', from: 'Rostock', motto: 'Hauptsache, das Publikum tobt.', st: [4, 5, 3, 2] },
  { n: 'Bruno', head: 'm22', no: '4', bottom: '#232323', role: 'Kraftpaket', from: 'Dortmund', motto: 'Was hält, wird gehalten.', st: [2, 3, 5, 3] },
  { n: 'Zoe', head: 'w13', no: '19', bottom: '#0e0f16', role: 'Parkour-Läuferin', from: 'Stuttgart', motto: 'Der kürzeste Weg führt drüber.', st: [5, 5, 3, 3] },
  { n: 'Kenji', head: 'm01', no: '3', bottom: '#14161f', role: 'Ninja-Techniker', from: 'Düsseldorf', motto: 'Ruhig atmen, schnell sein.', st: [4, 4, 4, 5] },
  { n: 'Amara', head: 'w16', no: '9', bottom: '#1a1424', role: 'Sprinterin', from: 'Bremen', motto: 'Tempo ist meine Sprache.', st: [5, 4, 4, 3] },
  { n: 'Finn', head: 'm03', no: '12', bottom: '#1d2433', role: 'Newcomer', from: 'Kiel', motto: 'Heute ist mein erster Buzzer.', st: [4, 4, 3, 3] },
  { n: 'Samir', head: 'm12', no: '10', bottom: '#14161f', role: 'Streetrunner', from: 'Essen', motto: 'Die Stadt ist mein Trainingslager.', st: [4, 4, 4, 3] },
  { n: 'Malik', head: 'm09', no: '21', bottom: '#1a1a22', role: 'Sprungwunder', from: 'Hannover', motto: 'Schwerkraft ist nur ein Vorschlag.', st: [4, 5, 3, 3] },
  { n: 'Leo', head: 'm27', no: '7', bottom: '#0f1014', role: 'Ringkönig', from: 'Nürnberg', motto: 'Schwung holen, loslassen, fliegen.', st: [3, 4, 5, 4] },
  { n: 'Dre', head: 'm23', no: '1', bottom: '#14161f', role: 'Veteran', from: 'Mannheim', motto: 'Zehn Jahre Training für zwei Minuten.', st: [3, 3, 5, 5] },
  { n: 'Deniz', head: 'm40', no: '34', bottom: '#1b2030', role: 'Boulder-Profi', from: 'Duisburg', motto: 'Fingerkraft regelt das.', st: [3, 4, 5, 4] },
  { n: 'Paul', head: 'm28', no: '15', bottom: '#232838', role: 'Feuerwehrmann', from: 'Erfurt', motto: 'Wasser? Kenne ich nur von der Arbeit.', st: [3, 4, 5, 3] },
  { n: 'Max', head: 'm29', no: '99', bottom: '#f0f2f8', role: 'Zehnkämpfer', from: 'Mainz', motto: 'Zehn Disziplinen, jetzt kommt die elfte.', st: [4, 4, 4, 4] },
  { n: 'Svea', head: 'w10', no: '6', bottom: '#14161f', role: 'Stuntfrau', from: 'Potsdam', motto: 'Fallen kann ich. Heute nicht.', st: [4, 5, 4, 3] },
  { n: 'Mila', head: 'w15', no: '28', bottom: '#1d2433', role: 'Tänzerin', from: 'Dresden', motto: 'Rhythmus ist die halbe Miete.', st: [4, 4, 3, 5] },
  { n: 'Nia', head: 'w19', no: '2', bottom: '#101018', role: 'Kapitänin', from: 'Wiesbaden', motto: 'Fokus. Atmen. Buzzer.', st: [4, 4, 4, 5] },
  { n: 'Carla', head: 'w06', no: '88', bottom: '#2a1630', role: 'Showtalent', from: 'Bochum', motto: 'Wenn schon baden gehen, dann mit Stil.', st: [4, 4, 3, 3] },
  { n: 'Ronja', head: 'w04', no: '13', bottom: '#14201c', role: 'Kletterin', from: 'Freiburg', motto: 'Der Fels war härter.', st: [3, 4, 5, 4] },
  { n: 'Ida', head: 'w18', no: '16', bottom: '#1b1f2a', role: 'Triathletin', from: 'Münster', motto: 'Ausdauer schlägt Angst.', st: [5, 3, 4, 4] },
  { n: 'Yuki', head: 'w08', no: '30', bottom: '#14161f', role: 'Akrobatin', from: 'Bonn', motto: 'Leise landen, laut jubeln.', st: [4, 5, 3, 5] }
];
/** Stars & Originale aus den easygames: originalgetreue Figuren (Gesicht, Frisur, Kleidung wie im Ursprungsspiel).
   Mehrere Versionen von RicoReWi/Rico. ath = Figur für athlet.js (full = eigene Kleidung, sonst Trikot in Läuferfarbe).
   Zotik (Fuchs) kommt als Original-Figur aus dem Roster (Schlüssel 'zo-zotik'). */
export const STARS = [
  { id: 'st-ricorewi', n: 'RicoReWi', game: 'RicoReWi Radioportal', role: 'Moderator', from: 'Original', motto: 'Social-Media-Junkie, Dauerplaner und Tool-Bastler – und heute selbst auf der Strecke.', st: [4, 4, 4, 5], ath: { full: 'rico', head: 'rico' } },
  { id: 'st-ricorewi-run', n: 'RicoReWi Sport', game: 'RicoReWi Radioportal', role: 'Läufer-Version', from: 'Original', motto: 'Lila Shirt aus, Trikot an – jetzt wird gelaufen.', st: [4, 5, 4, 4], ath: { head: 'rico', no: '1', bottom: '#14161f' } },
  { id: 'st-rico-2048', n: 'Rico', game: '2048 Deluxe', role: 'Hausherr', from: '2048 Deluxe', motto: 'Moderator mit Mikro – seine Schallwelle trifft auf Distanz.', st: [3, 4, 4, 5], ath: { head: 'rico', no: '48', top: '#8645e0', bottom: '#2c3554' } },
  { id: 'st-andrew', n: 'Andrew', game: 'AnMaCha – Der Podcast', role: 'Podcast-Host', from: 'AnMaCha', motto: 'Musikgefühl, gute Laune und ein Lachen bis in die Kaffeeküche.', st: [5, 5, 3, 3], ath: { full: 'andrew', head: 'andrew' } },
  { id: 'st-andrew-run', n: 'Andrew Sport', game: 'AnMaCha – Der Podcast', role: 'Läufer-Version', from: 'AnMaCha', motto: 'Vom Mikro direkt an den Ring.', st: [5, 5, 3, 3], ath: { head: 'andrew', no: '24', bottom: '#14161f' } },
  { id: 'st-marco', n: 'Marco', game: 'AnMaCha – Der Podcast', role: 'Podcast-Host', from: 'AnMaCha', motto: 'Technik-Herz, Serienkenner und Hüter von Marcos Tagebuch.', st: [3, 3, 5, 5], ath: { full: 'marco', head: 'marco' } },
  { id: 'st-marco-run', n: 'Marco Sport', game: 'AnMaCha – Der Podcast', role: 'Läufer-Version', from: 'AnMaCha', motto: 'Das kommt heute alles ins Tagebuch.', st: [3, 3, 5, 5], ath: { head: 'marco', no: '42', bottom: '#14161f' } },
  { id: 'st-andy', n: 'Andy', game: 'AnMaCha – Der Podcast', role: 'Team', from: 'AnMaCha', motto: 'Hemd bleibt drin, Zeit bleibt gut.', st: [4, 3, 4, 4], ath: { full: 'andy', head: 'andy' } },
  { id: 'st-teresa', n: 'Teresa', game: 'AnMaCha – Der Podcast', role: 'Team', from: 'AnMaCha', motto: 'Erst lächeln, dann gewinnen.', st: [4, 4, 4, 4], ath: { full: 'teresa', head: 'teresa' } },
  { id: 'st-teresa-run', n: 'Teresa Sport', game: 'AnMaCha – Der Podcast', role: 'Läufer-Version', from: 'AnMaCha', motto: 'Jetzt wird es sportlich.', st: [4, 5, 4, 3], ath: { head: 'teresa', no: '20', bottom: '#14161f' } },
  { id: 'st-yukoo', n: 'Yukoo', game: 'Titanparcours', role: 'Co-Kommentator', from: 'Kommentatorenpult', motto: 'Ich sag nur: Buzzer!', st: [4, 3, 4, 4], ath: { head: 'yukoo', no: '2', top: '#f2f2f4', bottom: '#20242e', trim: '#ff6a1a' } }
];
const star = k => STARS.find(c => c.id === k);
/** Stil-Profil (nur Show, alle Figuren haben dieselbe Physik): Tempo, Sprung, Griff, Technik je 1–5 */
export const STATS = ['Tempo', 'Sprung', 'Griff', 'Technik'];
const roster = () => (typeof window !== 'undefined' && window.EC_ROSTER) || [];
const own = k => typeof k === 'number' || /^\d+$/.test(String(k));
/** Frisur-Namen der easygames-Figuren → Gesichts-Figuren (AMC.People) */
const HAIR = { spiky: 'spike', mohawk: 'spike' };
/** gibt es die Figur (noch)? */
export const validChar = k => own(k) ? +k >= 0 && +k < CHARS.length : !!star(k) || roster().some(c => c.id === k);
export const charName = k => own(k) ? (CHARS[+k] || CHARS[0]).n : star(k) ? star(k).n : ((roster().find(c => c.id === k) || {}).n || CHARS[0].n);
/** Herkunft einer Roster-Figur (Spielname) oder '' */
export const charGame = k => own(k) ? '' : star(k) ? star(k).game : ((roster().find(c => c.id === k) || {}).gameN || '');
/** Aussehen für die Arena: { look } für die realistische Figur oder { toon } (Roster-Eintrag) für Tiere/Wesen. color = Trikotfarbe des Läufers */
/* Menschen aus anderen easygames laufen als echte Athleten (Kopf passend zu Hautton und Frisur, Hose und Name wie im Original) */
const GAST = { rico: 'rico', 'pt-marco': 'marco', 'pt-andrew': 'andrew', 'sumo-bella': 'w17', 'sumo-mimi': 'w06', 'sumo-frieda': 'w10', 'sumo-nova': 'w19', 'hs-wanderin': 'w04', 'hs-star': 'm21', 'hs-fan': 'w02', 'kart-mia': 'w00', 'wf-rosa': 'w04', 'wf-lotte': 'w20', 'ul-tina': 'w10', 'ul-gisela': 'w08', 'pw-mira': 'w18', 'sw-zoe': 'w13', 'sw-suki': 'w15', 'sumo-toni': 'm03', 'sumo-kalle': 'm28', 'sumo-ole': 'm09', 'sumo-bruno': 'm22', 'wf-jaro': 'm12', 'ul-bernd': 'm05', 'ul-kalle': 'm27', 'ul-rocco': 'm07', 'ul-egon': 'm29', 'pw-brand': 'm40', 'pw-jorin': 'm11', 'pw-ottokar': 'm05', 'sw-rasmus': 'm28' };
export function charLook(k, color, fromRoster) {
  const hex = c => '#' + ('00000' + (c >>> 0).toString(16)).slice(-6), col = typeof color === 'number' ? hex(color) : color;
  const A = (c, o) => ({ ath: Object.assign({ head: c.head, no: c.no || '7', top: col, bottom: c.bottom || '#14161f', trim: '#ffffff' }, o), name: c.n });
  if (own(k)) return A(CHARS[+k] || CHARS[0]);
  const sc = star(k); if (sc) return A(sc, sc.ath);
  const e = roster().find(c => c.id === k); if (!e) return charLook(0, color, fromRoster);
  if (GAST[k]) return A({ n: e.n, head: GAST[k], no: String(1 + [...k].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) % 98 + 98).slice(-2), bottom: e.look.bottom });
  const look = fromRoster && fromRoster(e.look); if (look && look.hair) look.hair = Object.assign({}, look.hair, { style: HAIR[look.hair.style] || look.hair.style });
  return look ? { look, name: e.n } : { toon: e, name: e.n };
}
/** Auswahl-Liste: eigene Läufer, dann die Figuren der anderen Spiele, nach Spiel gruppiert */
export function charGroups() {
  const z = roster().find(c => c.id === 'zo-zotik');
  const g = [{ n: 'Stars & Originale', list: STARS.map(c => ({ k: c.id, n: c.n, c: '#ff6a1a' })).concat(z ? [{ k: z.id, n: z.n, c: z.look.top }] : []) }, { n: 'Titanparcours', list: CHARS.map((c, i) => ({ k: i, n: c.n, c: '#45a0ff' })) }], by = new Map();
  for (const c of roster()) { if (!by.has(c.gameN)) by.set(c.gameN, []); by.get(c.gameN).push({ k: c.id, n: c.n, c: (c.look && (c.look.top || c.look.skin)) || '#888' }); }
  for (const [n, list] of by) g.push({ n, list });
  return g;
}

/** Steckbrief für die Figurenwahl: Name, Herkunft, Rolle, Motto, Stil-Profil, Farbe */
export function charInfo(k) {
  if (own(k)) { const c = CHARS[+k] || CHARS[0]; return { k: +k, n: c.n, game: 'Titanparcours', role: c.role, from: c.from, motto: c.motto, st: c.st, c: '#ff6a1a' }; }
  const sc = star(k); if (sc) return { k, n: sc.n, game: sc.game, role: sc.role, from: sc.from, motto: sc.motto, st: sc.st, c: '#ff6a1a' };
  const e = roster().find(c => c.id === k); if (!e) return charInfo(0);
  let h = 0; for (const ch of String(k)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;   // feste Werte je Figur
  const st = STATS.map((_, i) => 2 + ((h >>> (i * 3)) % 4)), human = !(e.look && e.look.kind && e.look.kind !== 'human');
  return { k, n: e.n, game: e.gameN || '', role: k === 'zo-zotik' ? 'Held von Lunaris' : human ? 'Gaststar' : 'Maskottchen', from: e.gameN || '', motto: e.d || 'Zu Gast im Titanparcours.', st, c: (e.look && (e.look.top || e.look.skin)) || '#888' };
}
