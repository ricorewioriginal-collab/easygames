/* RicoReWi World – Spieldaten: Sender, Spielhalle, Shop, Aufgaben, Bewohner, Sätze. */
(function (root) {
  'use strict';
  const W = root.RW = root.RW || {};
  const D = W.Data = {};

  // Die 13 Sender des Netzwerks (laut.fm). deco: Einrichtung des Clubs.
  D.STATIONS = [
    { slug: 'ricorewi', name: 'RicoReWi Radio', desc: 'Der Sender der RicoReWi-Familie.', color: '#ffd45a', color2: '#ff3d8b', deco: 'ricorewi' },
    { slug: 'anmacha24', name: 'AnMaCha24', desc: 'Musik, die mich anmacht!', color: '#ff8a1e', color2: '#ffd45a', deco: 'anmacha' },
    { slug: 'chartradio24', name: 'Chartradio24', desc: 'Deine Charts immer und überall.', color: '#ff4f6d', color2: '#ffd45a', deco: 'charts' },
    { slug: 'clubradio24', name: 'Clubradio24', desc: '… erlebe den Beat!', color: '#a46cff', color2: '#22d3ee', deco: 'rave' },
    { slug: 'schlagerpop24', name: 'Schlagerpop24', desc: 'Bester Schlagerpop für dich!', color: '#ff6fb0', color2: '#ffd45a', deco: 'schlager' },
    { slug: 'rapradio24', name: 'Rapradio24', desc: 'Dein Rapradio.', color: '#ffcf3a', color2: '#ff4f4f', deco: 'street' },
    { slug: 'rockradio24', name: 'Rockradio24', desc: 'Wir rocken das!', color: '#e0503a', color2: '#ffb347', deco: 'rock' },
    { slug: 'kultradio24', name: 'Kultradio24', desc: 'Da läuft meine Lieblingsmusik!', color: '#ff9fd0', color2: '#5fd7ff', deco: 'disco' },
    { slug: 'yourtime-fm', name: 'YourTime-FM', desc: 'Zeit für dein nächstes Abenteuer!', color: '#2fd3a0', color2: '#5fb8ff', deco: 'travel' },
    { slug: 'special-radio', name: 'Special-Radio', desc: 'Zeit für andere Musik!', color: '#5fb8ff', color2: '#a46cff', deco: 'art' },
    { slug: 'zockerfm', name: 'Zocker-FM', desc: 'Die beste Musik zum Zocken.', color: '#6cff8a', color2: '#22d3ee', deco: 'gaming' },
    { slug: 'christmasradio24', name: 'Christmasradio24', desc: 'Dein Weihnachtsradio.', color: '#4fd06a', color2: '#ff4f4f', deco: 'xmas' },
    { slug: 'radiofloh', name: 'RadioFloh!', desc: 'Dein Kinder- und Familienradio.', color: '#ffa94d', color2: '#6cff8a', deco: 'family' }
  ];
  // RicoReWi im Netz (ricorewi.de, Social Media) – Social-Wand in der Stadt und Menü „RicoReWi & Social“
  D.SOCIAL = [
    { icon: '🎵', name: 'TikTok', who: '@ricorewi', url: 'https://www.tiktok.com/@ricorewi', note: 'Videos, Musik & LIVE von RicoReWi' },
    { icon: '🎬', name: 'TikTok', who: '@ricorewi_musicandmedia', url: 'https://www.tiktok.com/@ricorewi_musicandmedia', note: 'Musik & Media' },
    { icon: '📸', name: 'Instagram', who: '@ricorewi_official', url: 'https://www.instagram.com/ricorewi_official/', note: 'Bilder & Storys' },
    { icon: '🎙️', name: 'TikTok', who: '@anmacha.radioproduktion', url: 'https://www.tiktok.com/@anmacha.radioproduktion', note: 'AnMaCha Radioproduktion' },
    { icon: '📷', name: 'Instagram', who: '@dieanmacha', url: 'https://www.instagram.com/dieanmacha/', note: 'AnMaCha – Andrew & Marco' },
    { icon: '🤖', name: 'Telegram', who: '@easygames_ricorewiBot', url: 'https://t.me/easygames_ricorewiBot', note: 'easygames-Bot' }
  ];
  D.SITES = [
    { icon: '📻', name: 'ricorewi-radio.de', url: 'https://www.ricorewi-radio.de/', note: 'Das Radioportal: 13 Sender, Wünsche, Charts, Mach mit' },
    { icon: '✳️', name: 'RicoReWi.de', url: 'https://www.ricorewi.de/', note: 'Ich bin RicoReWi – kreativ, echt, vielseitig' },
    { icon: '🎶', name: 'Musik', url: 'https://www.ricorewi.de/musik/', note: 'Songs von RicoReWi mit Player und Texten' },
    { icon: '📚', name: 'Bücher', url: 'https://www.ricorewi.de/buecher/', note: 'Die Bücher von RicoReWi' },
    { icon: '🎮', name: 'Games', url: 'https://www.ricorewi.de/games.html', note: 'Alle easygames im Browser' },
    { icon: '🎤', name: 'Show Me Your Voice', url: 'https://smyv.ricorewi.de/', note: 'Die Voice-Casting-Show' },
    { icon: '🎧', name: 'AnMaCha', url: 'https://anmacha.de/', note: 'Das AnMaCha-Radionetzwerk' },
    { icon: '⬇️', name: 'Downloads', url: 'https://www.ricorewi.de/#downloads', note: 'Apps und Software' }
  ];
  D.station = slug => D.STATIONS.find(s => s.slug === slug) || D.STATIONS[0];

  // Spielhalle: Automaten für andere easygames. eg = Ordner auf easygames, rr = Spiel-ID im Radioportal/App-Bündel.
  D.ARCADE = [
    { eg: 'anmacha-kart', ext: 'jpg', rr: 'kart-rush', title: 'Kart Rush', color: '#ff4f6d' },
    { eg: 'anmacha-quiz', ext: 'png', rr: 'quiz', title: 'Das Quiz!', color: '#ffd45a' },
    { eg: 'funkgolf', ext: 'jpg', rr: 'funkgolf', title: 'Funk-Minigolf', color: '#6cff8a' },
    { eg: 'anmacha-gold-reels', ext: 'png', rr: 'gold-reels', title: 'AnMaCha Casino', color: '#ffcf3a' },
    { eg: 'anmacha-snake', ext: 'jpg', rr: 'snake', title: 'Snake 3D', color: '#22d3ee' },
    { eg: 'anmacha-radio-match', ext: 'jpg', rr: 'radio-match', title: 'Royal Radio Match', color: '#a46cff' },
    { eg: 'anmacha-flipper', ext: 'jpg', rr: 'flipper', title: 'Flipper', color: '#ff8a1e' },
    { eg: 'anmacha-tower-defense', ext: 'jpg', rr: 'tower-defense', title: 'Tower Defense', color: '#5fb8ff' },
    { eg: 'krawallvoegel', ext: 'svg', rr: 'krawallvoegel', title: 'Krawallvögel', color: '#e0503a' },
    { eg: 'anmacha-koffer-dealer', ext: 'png', rr: 'koffer-dealer', title: 'Koffer DEALER', color: '#2fd3a0' },
    { eg: 'radio-maze', ext: 'svg', rr: 'radio-maze', title: 'Radio Maze', color: '#ff9fd0' },
    { eg: 'anmacha-undercover', ext: 'png', rr: 'undercover', title: 'Undercover', color: '#ff6fb0' }
  ];
  D.PODCAST_GAME = { eg: 'anmacha-podcast-tycoon', ext: 'svg', rr: 'podcast-tycoon', title: 'AnMaCha – Der Podcast' };

  // Aussehen: Auswahl im Avatar-Studio (frei) und Shop (mit Funken).
  D.SKIN = ['#f3d2b3', '#e8b88a', '#d39a6a', '#b07a4e', '#8a5a36', '#5e3b22'];
  D.HAIRCOL = ['#1d1612', '#3a2a1a', '#6b4423', '#a8743a', '#d9b26a', '#e8e0d0', '#b8312f', '#ff6fb0', '#5fb8ff', '#6cff8a'];
  D.COLORS = ['#ffffff', '#161d3a', '#1d1d22', '#ff3d8b', '#ffd45a', '#22d3ee', '#6cff8a', '#a46cff', '#ff8a1e', '#e0503a', '#2fd3a0', '#c0c6d8'];
  D.HAIR = [
    { id: 'short', name: 'Kurz' }, { id: 'buzz', name: 'Buzz' }, { id: 'spiky', name: 'Stachel' }, { id: 'mohawk', name: 'Irokese' },
    { id: 'curly', name: 'Locken' }, { id: 'bob', name: 'Bob' }, { id: 'long', name: 'Lang' }, { id: 'pony', name: 'Zopf' }, { id: 'bun', name: 'Dutt' }, { id: 'bald', name: 'Glatze' }
  ];
  D.TOPS = [{ id: 'tee', name: 'T-Shirt' }, { id: 'tank', name: 'Tanktop' }, { id: 'long', name: 'Langarm' }];
  D.BOTTOMS = [{ id: 'pants', name: 'Lange Hose' }, { id: 'shorts', name: 'Shorts' }];

  // Shop: Hüte, Farben, Tänze und Möbel für die eigene Wohnung. price in Funken.
  D.SHOP = [
    { id: 'hat-cap', kind: 'hat', hat: 'cap', name: 'Basecap', price: 40, icon: '🧢' },
    { id: 'hat-beanie', kind: 'hat', hat: 'beanie', name: 'Mütze', price: 40, icon: '🧶' },
    { id: 'hat-sunglasses', kind: 'hat', hat: 'sunglasses', name: 'Sonnenbrille', price: 60, icon: '🕶️' },
    { id: 'hat-band', kind: 'hat', hat: 'band', name: 'Stirnband', price: 50, icon: '🎽' },
    { id: 'hat-tophat', kind: 'hat', hat: 'tophat', name: 'Zylinder', price: 120, icon: '🎩' },
    { id: 'hat-helmet', kind: 'hat', hat: 'helmet', name: 'Helm', price: 90, icon: '⛑️' },
    { id: 'hat-crown', kind: 'hat', hat: 'crown', name: 'Krone', price: 400, icon: '👑' },
    { id: 'hat-headphones', kind: 'hat', hat: 'headphones', name: 'Studio-Kopfhörer', price: 150, icon: '🎧' },
    { id: 'hat-party', kind: 'hat', hat: 'party', name: 'Partyhut', price: 60, icon: '🥳' },
    { id: 'hat-cowboy', kind: 'hat', hat: 'cowboy', name: 'Cowboyhut', price: 120, icon: '🤠' },
    { id: 'hat-bunny', kind: 'hat', hat: 'bunny', name: 'Hasenohren', price: 90, icon: '🐰' },
    { id: 'hat-flowers', kind: 'hat', hat: 'flowers', name: 'Blumenkranz', price: 80, icon: '🌸' },
    { id: 'hat-beret', kind: 'hat', hat: 'beret', name: 'Baskenmütze', price: 70, icon: '🎨' },
    { id: 'hat-santa', kind: 'hat', hat: 'santa', name: 'Weihnachtsmütze', price: 70, icon: '🎅' },
    { id: 'hat-horns', kind: 'hat', hat: 'horns', name: 'Teufelshörner', price: 90, icon: '😈' },
    { id: 'hat-halo', kind: 'hat', hat: 'halo', name: 'Heiligenschein', price: 250, icon: '😇' },
    { id: 'pat-stripes', kind: 'pattern', pat: 1, name: 'Ringel', price: 40, icon: '〰️' },
    { id: 'pat-pin', kind: 'pattern', pat: 2, name: 'Längsstreifen', price: 40, icon: '📏' },
    { id: 'pat-dots', kind: 'pattern', pat: 3, name: 'Punkte', price: 50, icon: '⚫' },
    { id: 'pat-check', kind: 'pattern', pat: 4, name: 'Karo', price: 60, icon: '🏁' },
    { id: 'pat-diag', kind: 'pattern', pat: 5, name: 'Diagonal', price: 50, icon: '↗️' },
    { id: 'pat-camo', kind: 'pattern', pat: 6, name: 'Tarnmuster', price: 80, icon: '🪖' },
    { id: 'pat-wave', kind: 'pattern', pat: 7, name: 'Radiowellen', price: 70, icon: '📻' },
    { id: 'pat-stars', kind: 'pattern', pat: 8, name: 'Sterne', price: 90, icon: '⭐' },
    { id: 'col-neon', kind: 'colors', name: 'Neonfarben', price: 80, icon: '🌈', colors: ['#39ff14', '#ff00e6', '#00f0ff', '#fff700'] },
    { id: 'col-gold', kind: 'colors', name: 'Gold & Silber', price: 150, icon: '✨', colors: ['#d4af37', '#c0c0c0', '#b87333'] },
    { id: 'emote-ninja', kind: 'emote', emote: 'ninja', name: 'Ninja-Pose', price: 60, icon: '🥷' },
    { id: 'emote-punch', kind: 'emote', emote: 'punch', name: 'Tanz „Boxer“', price: 80, icon: '🥊' },
    { id: 'emote-roll', kind: 'emote', emote: 'roll', name: 'Rolle', price: 100, icon: '🤸' },
    { id: 'f-sofa', kind: 'furn', furn: 'sofa_02', name: 'Sofa', price: 120, icon: '🛋️' },
    { id: 'f-arm', kind: 'furn', furn: 'modern_arm_chair_01', name: 'Sessel', price: 80, icon: '💺' },
    { id: 'f-table', kind: 'furn', furn: 'modern_coffee_table_01', name: 'Couchtisch', price: 60, icon: '🪵' },
    { id: 'f-side', kind: 'furn', furn: 'side_table_01', name: 'Beistelltisch', price: 40, icon: '🟫' },
    { id: 'f-plant1', kind: 'furn', furn: 'potted_plant_01', name: 'Zimmerpflanze', price: 50, icon: '🪴' },
    { id: 'f-plant2', kind: 'furn', furn: 'potted_plant_02', name: 'Große Pflanze', price: 70, icon: '🌿' },
    { id: 'f-lamp', kind: 'furn', furn: 'industrial_pipe_lamp', name: 'Industrielampe', price: 60, icon: '💡' },
    { id: 'f-chair', kind: 'furn', furn: 'dining_chair_02', name: 'Stuhl', price: 30, icon: '🪑' },
    { id: 'f-cabinet', kind: 'furn', furn: 'modern_wooden_cabinet', name: 'Holzschrank', price: 150, icon: '🗄️' },
    { id: 'f-radio', kind: 'furn', furn: 'radio', name: 'Radio-Box (spielt deinen Sender)', price: 100, icon: '📻' },
    { id: 'f-poster', kind: 'furn', furn: 'poster', name: 'Sender-Poster', price: 40, icon: '🖼️' }
  ];

  // ---------------------------------------------------------------- Das AnMaCha-Team (ricorewi-radio.de/#team) als eigene Figuren
  // Aussehen nach den Team-Fotos nachempfunden; stations = Streammanager von (dort trifft man sie im Club).
  D.TEAM = {
    andrew: { name: 'Andrew', badge: 'Leitung', role: 'Gründer & Leitung', tasks: 'AnMaCha-Gründer und Leitung, Radiostreams, Programmentwicklung, Marketing, Social Media, Musikredaktion und Moderation',
      stations: ['anmacha24', 'yourtime-fm', 'chartradio24', 'clubradio24', 'special-radio', 'christmasradio24'],
      look: { people: 'pc_c03', body: 'm', skin: '#f0c8a8', hair: { style: 'short', color: '#8a6a4a' }, top: '#e9ebf2', topStyle: 'tee', bottom: '#1d1d22', bottomStyle: 'pants', shoes: '#f5f5ff', hat: { type: 'headphones', color: '#1d1d22' } } },
    marco: { name: 'Marco', badge: 'Senderinhaber', role: 'Gründer & Leitung', tasks: 'AnMaCha-Gründer und Leitung, AnMaCha-Podcast, Jingleproduktion, On-Air-Design, StationVoice, IT, Webdesign und Social Media',
      stations: ['zockerfm'],
      look: { people: 'pc_c06', body: 'm', skin: '#e8b88a', hair: { style: 'short', color: '#4a3222' }, top: '#7a2b22', topStyle: 'tee', bottom: '#2a2f45', bottomStyle: 'pants', shoes: '#1d1d22' } },
    teresa: { name: 'Teresa', badge: 'Senderinhaberin', role: 'Musikredaktion', tasks: 'Musikredaktion, Programmentwicklung und Moderation',
      stations: ['rockradio24', 'radiofloh'],
      look: { people: 'pc_c14', body: 'w', skin: '#f3d2b3', hair: { style: 'long', color: '#d9b26a' }, top: '#3a6fd8', topStyle: 'long', bottom: '#1d1d22', bottomStyle: 'pants', shoes: '#f5f5ff' } },
    andy: { name: 'Andy', badge: 'Senderinhaber', role: 'Moderation', tasks: 'Moderation',
      stations: ['kultradio24'],
      look: { people: 'pc_c10', body: 'm', skin: '#f0c8a8', hair: { style: 'buzz', color: '#b89870' }, top: '#f5f5ff', topStyle: 'long', bottom: '#2a2f45', bottomStyle: 'pants', shoes: '#1d1d22' } },
    ricorewi: { name: 'ricorewi', badge: 'Leitung', role: 'Creator', tasks: 'Management RicoReWi Radio, IT, Entwicklung und Brain',
      stations: ['ricorewi', 'rapradio24', 'schlagerpop24', 'anmacha24', 'yourtime-fm'],
      look: { people: 'pc_rico', body: 'm', skin: '#e8b88a', hair: { style: 'short', color: '#1d1612' }, beard: '#1d1612', top: '#1d1d22', topStyle: 'long', bottom: '#161d3a', bottomStyle: 'pants', shoes: '#1d1d22', hat: { type: 'headphones', color: '#1d1d22' } } }
  };
  // Wer steht in welchem Club (einer je Club, nach Streammanager)
  D.CLUB_HOST = { anmacha24: 'andrew', 'yourtime-fm': 'ricorewi', chartradio24: 'andrew', clubradio24: 'andrew', 'special-radio': 'andrew', christmasradio24: 'andrew', zockerfm: 'marco', rockradio24: 'teresa', radiofloh: 'teresa', kultradio24: 'andy', rapradio24: 'ricorewi', ricorewi: 'ricorewi', schlagerpop24: 'ricorewi' };
  D.TEAM_URL = 'https://www.ricorewi-radio.de/#team';

  // ---------------------------------------------------------------- Gastfiguren aus anderen easygames
  D.GUESTS = [
    { id: 'zotik', name: 'Zotik', model: 'guests/zotik.glb', height: 1.25, game: { eg: 'zotik', rr: 'zotik', title: 'Zotik – Die Splitter der Welten' }, x: -24, z: 20,
      lines: ['Hallo! Ich bin Zotik, der Fuchs aus „Die Splitter der Welten“.', 'Ich reise durch die Welten und sammle Kristallsplitter – hier in RicoReWi City mache ich gerade Urlaub.', 'Lust auf ein Abenteuer? Komm mit in meine Welt!'] },
    { id: 'jannis', name: 'Jannis', look: { body: 'm', skin: '#f3d2b3', hair: { style: 'bob', color: '#e3c27a' }, top: '#d62828', topStyle: 'tee', bottom: '#6b4423', bottomStyle: 'pants', shoes: '#1d1d22', size: 0.78 }, pet: 'guests/taschi.glb',
      game: { eg: 'bunte-insel', rr: 'bunte-insel', title: 'Bunte Insel' }, x: 21, z: 21,
      lines: ['Hi, ich bin Jannis von der Bunten Insel! Das hier ist mein Taschi.', 'Auf der Bunten Insel fahren wir RC-Auto, besuchen den Bauernhof und erleben jeden Tag was Neues.', 'Willst du mal vorbeikommen?'] },
    { id: 'velvet', name: 'Velvet', look: { body: 'w', skin: '#b07a4e', hair: { style: 'long', color: '#c9a2ff' }, top: '#c9a2ff', topStyle: 'tank', bottom: '#2a1a3a', bottomStyle: 'pants', shoes: '#ffd45a', hat: { type: 'sunglasses', color: '#111' } },
      game: { eg: 'pride-city', rr: 'pride-city', title: 'Pride City' }, x: 23, z: -16,
      lines: ['Hallo Darling! Ich bin Velvet aus Pride City. 🌈', 'Bei uns ist jede und jeder willkommen – genau wie hier.', 'Schau doch mal in Pride City vorbei!'] },
    { id: 'aeru', name: 'AERU', proc: 'aeru', game: { eg: 'aeru', rr: 'aeru', title: 'AERU – Die Sterneninseln' }, x: -22, z: -16, hi: ['Fiuuu! 🌬️', 'Hallo! Spürst du den Wind?'],
      lines: ['Hallo! Ich bin Aeru, der kleine Winddrache von den Sterneninseln. 🐉', 'Die Stille hatte unseren Himmel verstummen lassen – mit meinem Wind habe ich die Alten aus dem Kristall befreit.', 'Hier unten hört man überall Radio. Bei uns singt nur der Wind!', 'Flieg doch mal mit mir über die Sterneninseln!'] }
  ];
  // RadioFloh!-Club: gemeinfreie Kinderbuch- und Märchenfiguren (Autoren seit über 70 Jahren tot, Aussehen nach den Original-Büchern,
  // nicht nach späteren Film- oder Zeichentrick-Fassungen). kid = Kindergröße, anim = Tier aus pets.js (RW.Pets.story), nose = Pinocchio-Nase.
  const kidL = (o) => Object.assign({ body: 'm', skin: '#f1c8a0', bottomStyle: 'pants', shoes: '#2a2624' }, o);
  D.FLOH = [
    { id: 'max', name: 'Max', from: 'Max und Moritz (Wilhelm Busch, 1865)', x: -8, z: 7, kid: 0.7, look: kidL({ hair: { style: 'bowl', color: '#2a1a12' }, top: '#2a5aa8', topStyle: 'long', bottom: '#3a3a40' }),
      hi: ['Psst! 🤫', 'Ritzeratze!'], lines: ['Ich bin Max – und das da ist Moritz. Wilhelm Busch hat 1865 sieben Streiche über uns geschrieben.', 'Bei Witwe Bolte, Schneider Böck und Lehrer Lämpel haben wir’s ziemlich übertrieben … heute machen wir nur noch harmlose Späße!', 'Unser neuester Streich: Wir haben den RadioFloh!-Lautsprecher auf Lieblingslied gestellt. Hör mal rein! 📻'] },
    { id: 'moritz', name: 'Moritz', from: 'Max und Moritz (Wilhelm Busch, 1865)', x: -7, z: 8.2, kid: 0.7, look: kidL({ hair: { style: 'spiky', color: '#e8c66a' }, top: '#c2410c', topStyle: 'long', bottom: '#4a3a2a' }),
      hi: ['Hihi! 😁', 'Moritz hier!'], lines: ['Moritz mein Name, Streiche mein Spiel! Erkennst du mich an der Haarlocke?', '„Dieses war der erste Streich, doch der zweite folgt sogleich!“ – so steht’s im Buch.', 'Aber psst: Im RadioFloh!-Club wird nur getanzt, nicht geärgert. Versprochen! 🤞'] },
    { id: 'struwwel', name: 'Struwwelpeter', from: 'Der Struwwelpeter (Heinrich Hoffmann, 1845)', x: -10, z: -2, kid: 0.75, look: kidL({ hair: { style: 'curly', color: '#d8b26a' }, top: '#7a2a2a', topStyle: 'long', bottom: '#2a2a4a' }),
      hi: ['Kamm? Nö! 😜', 'Haare? Wild!'], lines: ['„Sieh einmal, hier steht er, pfui! Der Struwwelpeter!“ – so beginnt mein Buch von 1845.', 'Haare kämmen und Nägel schneiden fand ich nie so toll. Aber Musik hören, das mag ich!', 'Mein Tipp: Bei RadioFloh! gibt’s Lieder zum Mitsingen – da wackeln sogar meine Locken. 🎶'] },
    { id: 'heidi', name: 'Heidi', from: 'Heidi (Johanna Spyri, 1880)', x: 8, z: -7, kid: 0.75, look: kidL({ body: 'w', hair: { style: 'curly', color: '#2a1a12' }, top: '#c2302a', topStyle: 'tee', bottom: '#2a3a6a' }),
      hi: ['Grüezi! 🏔️', 'Hallo du!'], lines: ['Grüezi! Ich bin Heidi und wohne beim Großvater oben auf der Alm.', 'Mit dem Geißenpeter hüte ich die Ziegen, und meine Freundin Klara besucht uns aus Frankfurt.', 'Weißt du, was oben in den Bergen am schönsten klingt? Der Wind – und RadioFloh! im Radio. 🐐'] },
    { id: 'pinocchio', name: 'Pinocchio', from: 'Pinocchio (Carlo Collodi, 1883)', x: 9, z: -2, kid: 0.72, nose: true, look: kidL({ skin: '#d9a066', hair: { style: 'short', color: '#5a3a26' }, top: '#e0302a', topStyle: 'tee', bottomStyle: 'shorts', bottom: '#ffd23a', hat: { type: 'party', color: '#e0302a' } }),
      hi: ['Buongiorno! 🪵', 'Ciao!'], lines: ['Ich bin Pinocchio! Meister Geppetto hat mich aus einem sprechenden Holzscheit geschnitzt.', 'Ich bin übrigens der beste Tänzer im ganzen Club … oh, meine Nase wird länger. 😅', 'Na gut: Ich übe noch. Aber zusammen mit dir klappt das bestimmt – lass uns tanzen! 💃'] },
    { id: 'alice', name: 'Alice', from: 'Alice im Wunderland (Lewis Carroll, 1865)', x: 4, z: 9, kid: 0.78, look: kidL({ body: 'w', hair: { style: 'long', color: '#e8c66a' }, top: '#6ab0e0', topStyle: 'tee', bottom: '#ffffff', hat: { type: 'band', color: '#1d1d22' } }),
      hi: ['Wie seltsam! 🐇', 'Hallo!'], lines: ['Ich bin Alice! Ich bin einem weißen Kaninchen in einen Bau gefolgt – und im Wunderland gelandet.', 'Dort trinkt man Tee mit dem Hutmacher, und die Grinsekatze verschwindet einfach – bis auf ihr Grinsen.', '„Immer seltsamer!“ – genau wie dieser Club. Ich finde es wunderbar! 🫖'] },
    { id: 'cheshire', name: 'Grinsekatze', from: 'Alice im Wunderland (Lewis Carroll, 1865)', x: 5.6, z: 9.6, anim: 'cheshire', fade: true,
      hi: ['😸', 'Wir sind alle verrückt hier.'], lines: ['Wohin du gehst? Das hängt davon ab, wohin du willst. 😸', 'Ich verschwinde manchmal. Das Grinsen bleibt. Probier’s nicht nach!'] },
    { id: 'nils', name: 'Nils Holgersson', from: 'Nils Holgersson (Selma Lagerlöf, 1906)', x: -3, z: -10, kid: 0.48, look: kidL({ hair: { style: 'short', color: '#e8c66a' }, top: '#2a5aa8', topStyle: 'long', bottom: '#c8a27a', hat: { type: 'beanie', color: '#e0302a' } }),
      hi: ['Hej! 🪿', 'Hier unten!'], lines: ['Hej! Ich bin Nils. Ein Wichtel hat mich klein gezaubert – deshalb bin ich so winzig.', 'Auf dem Rücken des Gänserichs Martin bin ich mit den Wildgänsen über ganz Schweden geflogen.', 'Von oben sieht man alles – und hört bestimmt auch jedes Radio. 😄'] },
    { id: 'martin', name: 'Gänserich Martin', from: 'Nils Holgersson (Selma Lagerlöf, 1906)', x: -1.8, z: -10.5, anim: 'goose', hi: ['Schnatter! 🪿'], lines: ['Schnatter! Ich bin Martin, der Hausgänserich, der mit den Wildgänsen geflogen ist. Nils ist mein bester Freund.'] },
    { id: 'rotkaeppchen', name: 'Rotkäppchen', from: 'Grimms Märchen (1812)', x: -10, z: -8, kid: 0.74, look: kidL({ body: 'w', hair: { style: 'long', color: '#5a3a26' }, top: '#ffffff', topStyle: 'tee', bottom: '#c2302a', hat: { type: 'beanie', color: '#d0202a' } }),
      hi: ['Hallo! 🧺', 'Kuchen?'], lines: ['Ich bin Rotkäppchen und bringe der Großmutter Kuchen und Wein … heute aber Saft. 🧃', 'Und keine Sorge wegen des Wolfs da drüben: Der hat sich gebessert und hört jetzt nur noch Musik.'] },
    { id: 'wolf', name: 'Der Wolf', from: 'Grimms Märchen (1812)', x: -8.6, z: -9.5, anim: 'wolf', hi: ['Ganz friedlich! 🐺', 'Aaauuuu-ups.'], lines: ['Keine Angst! Ich bin jetzt Vegetarier und Fan von RadioFloh!. 🥕', 'Warum ich so große Ohren habe? Damit ich die Musik besser hören kann!'] },
    { id: 'musikanten', name: 'Bremer Stadtmusikanten', from: 'Grimms Märchen (1819)', x: 10.5, z: -9.5, anim: 'musicians', stay: true, hi: ['I-Ah! Wau! Miau! Kikeriki! 🎶'], lines: ['Esel, Hund, Katze und Hahn – wir wollten nach Bremen, um Stadtmusikanten zu werden.', 'Unterwegs haben wir mit unserem Gesang eine ganze Räuberbande verjagt! 🎺', 'Unser Motto: Zusammen klingt es am schönsten – genau wie bei RadioFloh!. 📻'] },
    { id: 'kater', name: 'Der gestiefelte Kater', from: 'Grimms Märchen (1812)', x: 10, z: 4, anim: 'puss', hi: ['Habe die Ehre! 🎩'], lines: ['Mit Stiefeln und Federhut habe ich meinem Müllerssohn zu einem Schloss verholfen.', 'Mein Trick: höflich sein, klug sein – und gute Stiefel tragen. 😼'] },
    { id: 'frosch', name: 'Der Froschkönig', from: 'Grimms Märchen (1812)', x: 6, z: -10, anim: 'frog', hi: ['Quak! 👑'], lines: ['Quak! Eigentlich bin ich ein Prinz. Die Königstochter hat ihre goldene Kugel in meinen Brunnen fallen lassen …', 'Wenn du hier eine goldene Kugel findest: Sie gehört der Prinzessin! 🟡'] }
  ];

  // Brainrot-Figuren aus „Brainrot Parkour“ (BRChars-Kennung in br); sie reimen auf Italienisch wie im Spiel
  const BR_GAME = { eg: 'brainrot-parkour', rr: 'brainrot-parkour', title: 'Brainrot Parkour' };
  D.BRAINROT = [
    { br: 'pinguino', x: -12, z: 14 }, { br: 'toastini', x: 13, z: 14 }, { br: 'hippo', x: -14, z: -2 }, { br: 'raccoon', x: 14, z: -2 },
    { br: 'espressino', x: 17, z: -20 }, { br: 'cactopudel', x: -26, z: 6 },
    { br: 'fenicottero', x: -20, z: 10, area: 'pool' }, { br: 'gelatone', x: 8, z: 8, area: 'pool' }, { br: 'pturbo', x: 24, z: 6, area: 'pool' },
    { br: 'lavatrice', x: -3, z: 2, area: 'mall' }
  ];
  D.brainrotGuest = b => {
    const c = root.BRChars && root.BRChars.byId(b.br), name = c ? c.name : b.br, say = c ? c.say : ['Mamma mia!'];
    return { id: 'br-' + b.br, name, br: b.br, game: BR_GAME, x: b.x, z: b.z, area: b.area || 'city', hi: say,
      lines: [say[0], 'Ciao! Ich bin ' + name + ' – ein echter Brainrot aus „Brainrot Parkour“. 😂', 'Ich liebe Radio! Am liebsten singe ich mit: „' + say[1] + '“', 'Hüpf mit mir über die Dächer – wer schafft den Parkour?'] };
  };

  // ---------------------------------------------------------------- Schlaue Bewohner
  // Fans: Lieblingssender + Live-Song; Superfan folgt dir (harmlos, will Autogramm); Journalisten mit Interview + echten Musikfakten (Wikipedia, Magazin)
  D.FAN_LINES = [
    'Auf {st} läuft gerade „{song}“ von {artist} – mein Lieblingssender, den hör ich den ganzen Tag!',
    'Kennst du {st}? Gerade kommt „{song}“ – dreh mal auf! 🎶',
    'Ich bin großer {st}-Fan. Im Club ist heute richtig was los!',
    '{listeners} Leute hören gerade {st} – und ich bin einer davon! 😄'
  ];
  D.SUPERFAN = { name: 'Fan-Fritzi', look: { body: 'm', skin: '#f3d2b3', hair: { style: 'curly', color: '#b8312f' }, top: '#ffd45a', topStyle: 'tee', bottom: '#2a6fdb', bottomStyle: 'shorts', shoes: '#ff3d8b', hat: { type: 'cap', color: '#ff3d8b' } },
    calls: ['Hey, warte mal! 😍', 'Darf ich ein Selfie? 📸', 'Ich bin dein größter Fan!', 'Krieg ich ein Autogramm? ✍️', 'Wo gehst du hin? Ich komm mit! 🏃'] };
  D.JOURNALISTS = [
    { id: 'jana', name: 'Jana Funk', job: 'Reporterin beim RicoReWi-Magazin', look: { body: 'w', skin: '#e8b88a', hair: { style: 'bob', color: '#1d1612' }, top: '#ff3d8b', topStyle: 'long', bottom: '#1d1d22', bottomStyle: 'pants', shoes: '#1d1d22', hat: { type: 'sunglasses', color: '#111' } }, x: 6, z: 26 },
    { id: 'ole', name: 'Ole Beat', job: 'Musikjournalist', look: { body: 'm', skin: '#d39a6a', hair: { style: 'spiky', color: '#3a2a1a' }, beard: '#3a2a1a', top: '#2fd3a0', topStyle: 'long', bottom: '#2a2f45', bottomStyle: 'pants', shoes: '#f5f5ff', hat: { type: 'beanie', color: '#161d3a' } }, x: -26, z: -22 }
  ];
  D.INTERVIEW = [
    { q: 'Welcher Sender läuft bei dir am meisten?', a: 'stations' },
    { q: 'Wann hörst du am liebsten Radio?', a: ['Morgens zum Aufwachen', 'Bei der Arbeit oder Schule', 'Abends zum Entspannen', 'Beim Zocken'] },
    { q: 'Was macht für dich ein gutes Radio aus?', a: ['Die Musik', 'Die Moderation', 'Wünsche und Mitmachen', 'Die Community'] },
    { q: 'Wie hast du RicoReWi Radio entdeckt?', a: ['Über TikTok', 'Über Freunde', 'Über laut.fm', 'Über die Spiele'] }
  ];
  D.shopItem = id => D.SHOP.find(s => s.id === id);

  // Tägliche Aufgaben (3 je Tag aus diesem Pool, belohnt mit Funken).
  D.QUESTS = [
    { id: 'clubs', text: 'Besuche 3 verschiedene Sender-Clubs', goal: 3, reward: 30 },
    { id: 'dance', text: 'Tanze 60 Sekunden auf einer Tanzfläche', goal: 60, reward: 30 },
    { id: 'sparks', text: 'Sammle 15 Funken in der Stadt', goal: 15, reward: 25 },
    { id: 'wish', text: 'Öffne ein Wunsch-Terminal', goal: 1, reward: 20 },
    { id: 'talk', text: 'Sprich mit 3 Bewohnern', goal: 3, reward: 20 },
    { id: 'arcade', text: 'Starte ein Spiel in der Spielhalle', goal: 1, reward: 25 },
    { id: 'emote', text: 'Zeig 5 Emotes', goal: 5, reward: 15 },
    { id: 'studio', text: 'Besuche das AnMaCha-Podcast-Studio', goal: 1, reward: 20 },
    { id: 'walk', text: 'Laufe 500 Meter durch die Stadt', goal: 500, reward: 25 },
    { id: 'style', text: 'Lass dich in der Mall stylen (Merch, Friseur oder Tattoo)', goal: 1, reward: 20 },
    { id: 'swim', text: 'Schwimm 100 Meter im Freibad', goal: 100, reward: 25 },
    { id: 'chat', text: 'Schreib 3 Nachrichten im Raum-Chat', goal: 3, reward: 15 },
    { id: 'cook', text: 'Koch zu Hause ein Gericht', goal: 1, reward: 20 },
    { id: 'pet', text: 'Spiel 3-mal mit deinem Haustier (Ball oder Tricks)', goal: 3, reward: 20 },
    { id: 'esc', text: 'Mach das ESC-Quiz in der Douze Points Arena', goal: 1, reward: 20 },
    { id: 'work', text: 'Arbeite eine Schicht in deinem Job', goal: 1, reward: 25 },
    { id: 'build', text: 'Stell ein neues Möbelstück auf oder bau eine Wand', goal: 1, reward: 15 },
    { id: 'social', text: 'Unterhalte dich 3-mal mit Bewohnern (💬 Mehr …)', goal: 3, reward: 20 }
  ];

  // Feste Sätze für Online-Treffen (schnell per Controller; freier Text geht über den Raum-Chat).
  D.PHRASES = ['Hallo! 👋', 'Cooler Sender! 📻', 'Lass tanzen! 💃', 'Komm mit! ➡️', 'Gute Musik! 🎶', 'Haha 😂', 'Danke! 🙏', 'Bis gleich! 👋', 'Wo bist du? 🗺️', 'Nice Outfit! 😎', 'Wünsch dir was! 💖', 'Gute Nacht! 🌙'];
  D.EMOTES = [
    { id: 'wave', icon: '👋', name: 'Winken', anim: 'yes', free: true },
    { id: 'dance', icon: '💃', name: 'Tanzen', anim: 'dance', free: true, loop: true },
    { id: 'cheer', icon: '🎉', name: 'Jubeln', anim: 'arms', free: true, loop: true },
    { id: 'jump', icon: '⬆️', name: 'Springen', anim: 'jump', free: true },
    { id: 'ninja', icon: '🥷', name: 'Ninja-Pose', anim: 'ninja', shop: 'emote-ninja', loop: true },
    { id: 'punch', icon: '🥊', name: 'Boxer', anim: 'punch', shop: 'emote-punch', loop: true },
    { id: 'roll', icon: '🤸', name: 'Rolle', anim: 'roll', shop: 'emote-roll' },
    // nur echte Figuren (Rocketbox-Bewegungen)
    { id: 'shuffle', icon: '🕺', name: 'Shuffle', anim: 'dance2', free: true, loop: true, real: true },
    { id: 'disco', icon: '🪩', name: 'Disco-Tanz', anim: 'dance3', free: true, loop: true, real: true },
    { id: 'clap', icon: '👏', name: 'Klatschen', anim: 'clap', free: true, loop: true, real: true },
    { id: 'laugh', icon: '😂', name: 'Lachen', anim: 'laugh', free: true, real: true },
    { id: 'selfie', icon: '🤳', name: 'Selfie', anim: 'phone', free: true, loop: true, real: true },
    { id: 'erzaehlen', icon: '🗣️', name: 'Erzählen', anim: 'talk', free: true, loop: true, real: true },
    { id: 'cheers', icon: '🥂', name: 'Anstoßen', anim: 'drink', free: true, real: true }
  ];

  // Bewohner: Andrew & Marco (AnMaCha-Podcast) und Leute in der Stadt.
  D.HOSTS = {
    andrew: { name: 'Andrew', look: { body: 'm', skin: '#e8b88a', hair: { style: 'short', color: '#3a2a1a' }, beard: '#3a2a1a', top: '#ff8a1e', topStyle: 'tee', bottom: '#1d1d22', bottomStyle: 'pants', shoes: '#f5f5ff' } },
    marco: { name: 'Marco', look: { body: 'm', skin: '#f3d2b3', hair: { style: 'spiky', color: '#1d1612' }, top: '#161d3a', topStyle: 'long', bottom: '#2a2f45', bottomStyle: 'pants', shoes: '#1d1d22', hat: { type: 'cap', color: '#ffd45a' } } }
  };
  // abwechselnd weiblich (gerade Stelle) und männlich – game.js wählt danach den passenden Namen zum Körper
  D.NAMES = ['Lena', 'Jonas', 'Mia', 'Ben', 'Emma', 'Paul', 'Sofia', 'Elias', 'Hannah', 'Noah', 'Lea', 'Finn', 'Clara', 'Luis', 'Ida', 'Tom', 'Nele', 'Max', 'Ayla', 'Can'];
  D.TALK = [
    'Hast du schon den Club von {st} gesehen? Da ist heute richtig was los!',
    'Am Funkturm kannst du sehen, was gerade auf deinem Sender läuft.',
    'In der Spielhalle stehen Automaten mit allen easygames – probier mal Kart Rush!',
    'Andrew und Marco nehmen drüben in AnMaCha City gerade eine neue Folge auf.',
    'Sammle die leuchtenden Funken – im Shop gibt es dafür Hüte, Tänze und Möbel.',
    'Auf der Tanzfläche bekommst du Funken, solange du tanzt.',
    'Deine eigene Wohnung ist im Haus mit dem grünen Schild – richte sie ein!',
    'Mit „Online“ lädst du Freunde in deine Welt ein, per Link oder QR-Code.',
    'Am Wunsch-Terminal im Club kannst du dir beim Sender einen Song wünschen.',
    'Der Kiosk am Platz hat das neue Magazin von RicoReWi Radio.'
  ];
  D.HOST_TALK = {
    andrew: ['Hey, ich bin Andrew! Willkommen in AnMaCha City.', 'Wir nehmen hier den AnMaCha-Podcast auf – willst du selbst mal ans Mikro?', 'Tipp: Im Podcast-Spiel jagst du Themen-Funken und schaltest Störsender ab.'],
    marco: ['Moin, Marco hier! Schön, dass du vorbeischaust.', 'Auf AnMaCha24 läuft Musik, die mich anmacht – hör mal rein!', 'Wenn du Lust auf Action hast: Drück auf „Podcast-Spiel starten“.']
  };
})(typeof window !== 'undefined' ? window : globalThis);
