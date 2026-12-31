// Moderator-Stimme auf Deutsch (Web Speech; in den Apps über die Android-Sprachausgabe), mit Untertiteln und ohne direkte Wiederholung.
const TTS = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
export const PH = {
  hello: ['Willkommen bei Kronensturm! Dreizehn Welten, eine Krone!', 'Guten Abend und willkommen im Kronenpalast! Der Sturm beginnt!', 'Applaus für unsere Kandidaten! Heute wird eine Krone vergeben!'],
  ampel: ['Willkommen in der Neonstadt! Bei Grün rennen, bei Rot einfrieren!', 'Ampel-Lauf! Der Robo-Boss sieht jede Bewegung!'],
  bruecke: ['Die Wackelbrücke über der Zuckerschlucht! Links oder rechts?', 'Nur eine Platte pro Reihe hält! Merkt euch die Sprünge der anderen!'],
  seil: ['Seilziehen im Himmelshafen! Zieht im Takt, dann seid ihr stärker!', 'Zwei Teams, ein Seil, und ganz viel Luft dazwischen!'],
  keks: ['Die Riesen-Backstube! Fahrt die Form nach, aber vorsichtig!', 'Ganz ruhige Hände jetzt! Der Keks muss heil bleiben!'],
  stuhl: ['Der goldene Ballsaal! Wenn die Musik stoppt, schnell auf einen Stuhl!', 'Darf ich bitten? Tanzt, solange die Musik spielt!'],
  hex: ['Kristallfall! Bleibt in Bewegung, die Platten halten nur einen Moment!', 'Der Kristallhimmel bricht! Nicht stehen bleiben!'],
  parcours: ['Der Dschungel-Sprint! Hämmer, Baumstämme, Trampolin-Pilze. Los, los, los!', 'Durch den Dschungeltempel! Die Schnellsten kommen weiter!'],
  walze: ['Die Zeigerwalze! Springt über die Uhrzeiger, wenn sie kommen!', 'Tick, tack! Wer den Zeiger verpasst, fliegt aus der Zeit!'],
  symbol: ['Die Sternwarte! Merkt euch die Zeichen auf den Platten!', 'Gut aufpassen! Gleich verschwinden die Zeichen!'],
  kanonen: ['Kanonenbucht! Weg aus den roten Kreisen!', 'Volle Breitseite! Bleibt auf dem Floß!'],
  schatz: ['Der Eisschatz! Sammelt Kristalle, aber Vorsicht, es ist glatt!', 'Im Eispalast glitzert es! Rempeln ist erlaubt!'],
  finale: ['Das große Finale auf der Vulkankrone! Schubst euch von der Plattform!', 'Finale! Der Boden wird kleiner, die Lava kommt näher!'],
  gipfel: ['Finale! Wer zuerst oben ist, holt sich die Krone vom Gipfel!', 'Der Kronengipfel! Nur einer kommt rechtzeitig an!'],
  green: ['Grünes Licht!', 'Grün! Lauft!', 'Und los!'], red: ['Rotes Licht!', 'Stopp!', 'Rot! Einfrieren!'],
  out: ['Und raus!', 'Oh nein, ausgeschieden!', 'Das war es leider!', 'Puff, Konfetti-Abflug!', 'Schade, aber tapfer gekämpft!', 'Tschüss und danke fürs Mitmachen!'],
  meOut: ['Oh nein! Du bist ausgeschieden! Aber feuere die anderen an!', 'Das war knapp! Für dich ist die Show vorbei.'], safe: ['Geschafft!', 'Sicher im Ziel!', 'Super gemacht!', 'Weiter geht es!'], joker: ['Der Schutzengel rettet dich!', 'Glück gehabt! Dein Schutzengel war da!'], saved: ['Das Publikum hat dich gerettet!'],
  tileOk: ['Die hält!', 'Glück gehabt!', 'Sicher!'], tileBad: ['Knack und weg!', 'Die war es nicht!', 'Ab in den Zuckerschaum!'], crack: ['Knacks! Der Keks ist gebrochen!', 'Oh nein, Krümel überall!'],
  stop: ['Musik aus! Hinsetzen!', 'Stühle! Schnell!'], music: ['Musik! Tanzt im Kreis!', 'Und weiter geht der Tanz!'], rev: ['Richtungswechsel!', 'Andersherum!'], bar2: ['Ein zweiter Zeiger kommt dazu!'], symgo: ['Lauft zum richtigen Zeichen!', 'Schnell auf die richtige Platte!'], gold: ['Ein Goldkristall!', 'Gold ist im Spiel!'], pu: ['Ein Stern! Wer holt ihn sich?'], big: ['Achtung, Riesen-Alarm!'],
  roundEnd: ['Die Runde ist vorbei!', 'Was für eine Runde!', 'Applaus für alle, die weiter sind!'], winner: ['Wir haben einen Sieger! Die Krone geht an', 'Unglaublich! Den Kronensturm gewinnt', 'Konfetti für'], youWin: ['Du hast den Kronensturm gewonnen! Wahnsinn!', 'Die Krone gehört dir! Du bist der Champion!'], hurry: ['Die Zeit läuft ab!', 'Schneller, schneller!', 'Nur noch wenige Sekunden!'],
};
let voices = [], last = 0; export const VO = { on: true, onSub: null, onTalk: null, available: TTS };
const loadV = () => { try { voices = speechSynthesis.getVoices() || []; } catch (e) { voices = []; } }; if (TTS) { loadV(); try { speechSynthesis.onvoiceschanged = loadV; } catch (e) { } }
const DE = v => /^de(-|_|$)/i.test(v.lang), MALE = /stefan|markus|conrad|killian|florian|jonas|hans|yannick|bernd|klaus|\bmale\b|männ|x-de[bd]\b|smtm\d/i, FEM = /anna|katja|hedda|petra|marlene|vicki|amala|seraphina|helena|female|frau|google deutsch/i;
function voice() { const de = voices.filter(DE); if (!de.length) return null; return de.find(v => MALE.test(v.name) && /natural|online|neural/i.test(v.name)) || de.find(v => MALE.test(v.name)) || de.find(v => !FEM.test(v.name)) || de[0]; }
export function say(text, prio) { if (VO.onSub) VO.onSub(text); if (!VO.on || !TTS) return; const now = performance.now(); if (!prio && now - last < 1200 && speechSynthesis.speaking) return; last = now; try { if (prio) speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text), v = voice(); u.lang = 'de-DE'; if (v) u.voice = v; u.pitch = v && MALE.test(v.name) ? .95 : .74; u.rate = 1.08; u.onstart = () => VO.onTalk && VO.onTalk(true); u.onend = u.onerror = () => VO.onTalk && VO.onTalk(false); speechSynthesis.speak(u); } catch (e) { } }
const bag = {}; export function line(k) { const a = PH[k] || [k], used = bag[k] || (bag[k] = []); let p = a.filter(x => !used.includes(x)); if (!p.length) { used.length = 0; p = a; } const x = p[Math.floor(Math.random() * p.length)]; used.push(x); if (used.length >= a.length && a.length > 1) used.shift(); return x; }
export const ann = (k, prio, extra) => say(line(k) + (extra ? ' ' + extra : ''), prio), hush = () => { if (TTS) try { speechSynthesis.cancel(); } catch (e) { } if (VO.onTalk) VO.onTalk(false); };
