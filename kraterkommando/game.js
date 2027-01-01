(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const KEY = 'easygames.kraterkommando.match.v2';
  const SETTINGS = 'easygames.kraterkommando.settings.v1';
  const PROGRESS = 'easygames.kraterkommando.campaign.v1';
  // Gelände: 64 × 64 Einheiten, Höhenraster mit 0,5er Auflösung (129 × 129 Punkte).
  const SIZE = 64, GRID = 128, HALF = SIZE / 2, CELL = SIZE / GRID, VERTS = GRID + 1;
  const SEABED = -4, RETREAT_SECONDS = 4, G_PROJ = 13, G_UNIT = 17, STEP = 1 / 120, WIND = .9;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  const smoothstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const names = [['Nova', 'Keks', 'Pixel', 'Bolt', 'Rübe', 'Zappa', 'Krümel', 'Wumme'], ['Funk', 'Momo', 'Komet', 'Blitz', 'Boris', 'Fussel', 'Tango', 'Wanze']];
  const teamNames = ['Rot', 'Blau'], teamColors = ['#ff6f61', '#4cc3ff'];
  const worlds = {
    island: { name: 'Smaragdinsel', sky: 0x8fd3f0, water: 0x2f86b8, sand: 0xe9d8a0, low: 0x58b04a, high: 0x9cc65e, rock: 0x8b8172, dirt: 0x5e4430, bed: 0xc7b884, trunk: 0x745340, leaf: 0x3f9a4f },
    desert: { name: 'Staub-Canyon', sky: 0xf2c38f, water: 0x3c8da0, sand: 0xedcb8f, low: 0xdcaa68, high: 0xc58049, rock: 0xa0603c, dirt: 0x5d3c28, bed: 0xb88f5e, trunk: 0x6e8f4c, leaf: 0x6e8f4c },
    snow: { name: 'Frostfestung', sky: 0xbad7ea, water: 0x3d7590, sand: 0xc9dbe6, low: 0xeef5fa, high: 0xffffff, rock: 0x6f7f8f, dirt: 0x56606b, bed: 0x8aa5b3, trunk: 0x5a4636, leaf: 0x2f6a55 },
    volcano: { name: 'Lava-Krater', sky: 0x3d2b33, water: 0xe0480f, sand: 0x2e2628, low: 0x3a3234, high: 0x5a4a44, rock: 0x231e20, dirt: 0x1c1617, bed: 0x5a2a1a, trunk: 0x2a2224, leaf: 0xff8a3d, lava: true },
    wreck: { name: 'Rostwerft', sky: 0x8fb0c8, water: 0x2d6f7a, sand: 0xa89478, low: 0x7d6e60, high: 0x9a5a36, rock: 0x5e5854, dirt: 0x3a2f28, bed: 0x4a5a58, trunk: 0x5a4a40, leaf: 0x6e7f5a },
    temple: { name: 'Dschungeltempel', sky: 0xa8dcc0, water: 0x2f9a8a, sand: 0xd8c890, low: 0x3f8f3a, high: 0x6fae4a, rock: 0xa49a7c, dirt: 0x4f3a26, bed: 0x6a8a70, trunk: 0x5a4030, leaf: 0x2f7a3a },
    reef: { name: 'Korallenatoll', sky: 0x9fe4f0, water: 0x18b4c4, sand: 0xdcc694, low: 0xcdb67c, high: 0x86b05a, rock: 0xb8846e, dirt: 0x8a6450, bed: 0xd8c8a0, trunk: 0x745340, leaf: 0x3f9a4f },
    swamp: { name: 'Pilzmoor', sky: 0x4a5a6a, water: 0x3f6a3a, sand: 0x5a5238, low: 0x4f6a34, high: 0x6a7a44, rock: 0x6a665a, dirt: 0x33281c, bed: 0x3a3a24, trunk: 0x4a3a2c, leaf: 0x4a6a3a, fluid: 'Das Moor' },
    moon: { name: 'Mondstation', sky: 0x05060c, water: 0x4a2a90, sand: 0x5e5f66, low: 0x63646c, high: 0x85868e, rock: 0x55565f, dirt: 0x4c4d55, bed: 0x3a2a60, trunk: 0x666672, leaf: 0x777784, grav: .5, fluid: 'Das Plasma' },
    neon: { name: 'Neonviertel', sky: 0x1a1236, water: 0x1a2a5a, sand: 0x4a4a58, low: 0x565868, high: 0x6c6e82, rock: 0x3c3e50, dirt: 0x2a2a34, bed: 0x14182c, trunk: 0x3a3a48, leaf: 0x2f6a5a, windows: 1, fluid: 'Die Flut' }
  };
  const gravOf = () => (worlds[S.world].grav || 1);
  const fluidName = () => worlds[S.world].fluid || (worlds[S.world].lava ? 'Die Lava' : 'Das Wasser');
  // Feldzug: Kommandos pro Seite wachsen mit dem Level, der Gegner wächst schneller.
  const LEVELS = [
    [2, 2, 'island'], [2, 3, 'desert'], [3, 3, 'snow'], [3, 4, 'volcano'], [3, 4, 'temple'], [4, 5, 'wreck'],
    [4, 5, 'reef'], [4, 5, 'swamp'], [4, 6, 'moon'], [5, 6, 'neon'], [5, 6, 'temple'], [5, 7, 'wreck'],
    [6, 7, 'island'], [6, 7, 'desert'], [6, 8, 'snow'], [7, 8, 'volcano'], [7, 8, 'reef'], [7, 8, 'swamp'], [8, 8, 'moon'], [8, 8, 'neon']
  ];
  const WORLD_ORDER = ['island', 'desert', 'snow', 'volcano', 'temple', 'wreck', 'reef', 'swamp', 'moon', 'neon'];
  function levelConfig(level) {
    const row = LEVELS[Math.min(level, LEVELS.length) - 1], extra = Math.max(0, level - LEVELS.length);
    return { player: row[0], enemy: row[1], world: extra ? WORLD_ORDER[(level - 1) % WORLD_ORDER.length] : row[2], mines: Math.min(14, 2 + level), barrels: Math.min(9, 3 + (level >> 1)),
      skill: .22 + Math.min(level, 16) * .05, suddenDeath: Math.max(7, 15 - (level >> 1)), windMax: Math.min(3.2, 1 + level * .2), enemyHp: 100 + Math.min(50, extra * 10) };
  }
  const WEAPONS = [
    ['rocket', '🚀', 'Bazooka', 'Fliegt mit dem Wind'],
    ['grenade', '💣', 'Granate', '3 s Zünder, springt'],
    ['shotgun', '🔫', 'Schrotflinte', 'Zwei Schüsse'],
    ['cluster', '✨', 'Streubombe', 'Zerplatzt in 5 Bomben'],
    ['homing', '🎯', 'Zielsuchrakete', 'Ziel antippen'],
    ['airstrike', '✈️', 'Luftangriff', 'Ziel antippen'],
    ['hammer', '🔨', 'Vorschlaghammer', 'Nahkampf, schleudert weit'],
    ['dynamite', '🧨', 'Dynamit', 'Ablegen und weg!'],
    ['mine', '⚙️', 'Mine', 'Ablegen, scharf nach 2 s'],
    ['crawler', '🪲', 'Krabbelbot', 'Krabbelt los · Feuer = Bumm'],
    ['napalm', '🔥', 'Brandbombe', 'Setzt den Boden in Flammen'],
    ['meteor', '☄️', 'Meteorsplitter', 'Zerbirst in 6 Glutbrocken'],
    ['graviton', '🌌', 'Gravitonkern', 'Saugt alles an, dann Knall'],
    ['drill', '⛏️', 'Bohrrakete', 'Bohrt sich ins Gelände'],
    ['rivet', '🔩', 'Nietenschleuder', 'Zwölf schnelle Nieten'],
    ['quake', '🌋', 'Erdstoß', 'Wirft alle durcheinander'],
    ['rope', '🪝', 'Enterhaken', 'Schwingen · Zug geht weiter'],
    ['jetpack', '🎒', 'Raketenrucksack', 'Feuer halten = Schub'],
    ['glider', '🪂', 'Gleitschirm', 'Von der Klippe segeln'],
    ['wall', '🧱', 'Erdwall', 'Deckung bauen · Ziel antippen'],
    ['swap', '🔁', 'Truppwechsel', 'Anderes Kommando wählen'],
    ['teleport', '🌀', 'Teleporter', 'Ziel antippen']
  ];
  const LABEL = Object.fromEntries(WEAPONS.map(w => [w[0], w]));
  // Waffenrad: drei Ringe mit höchstens acht Plätzen
  const WHEEL = [['Waffen', ['rocket', 'grenade', 'shotgun', 'cluster', 'homing', 'drill', 'napalm', 'rivet']], ['Schwer', ['airstrike', 'dynamite', 'mine', 'crawler', 'hammer', 'meteor', 'graviton', 'quake']], ['Werkzeuge', ['rope', 'jetpack', 'glider', 'wall', 'swap', 'teleport']]];
  // Eigene Liniensymbole (24 × 24), auf allen Geräten gleich
  const ICON = {
    rocket: 'M4 15 14 5l5 5L9 20zM14 5l4-2 3 3-2 4M7 12l5 5M4 15l-1 6 6-1', grenade: 'M8 11a6 6 0 1 0 8 0zM9 11V7h6v4M9 7h8l3 5M12 7V4h5', shotgun: 'M2 9h19v3H11l-2 3H6l-3 5M2 9v5M13 12v3h5v-3', cluster: 'M12 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM5 4h.1M19 4h.1M4 17h.1M20 17h.1M12 20h.1M9 9 6 6M15 9l3-3M9.500 13 6 16M14.500 13l3.500 3',
    homing: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 1v6M12 17v6M1 12h6M17 12h6M12 11.500v1', airstrike: 'M2 10l20-5-6 6H9zM8 15v4M13 14v6M18 13v4M7 18l1 2 1-2M12 19l1 2 1-2M17 16l1 2 1-2', hammer: 'M5 4h11v6H5zM16 5l4 2-4 2M10 10v11M13 10v11M10 21h3', dynamite: 'M5 9h4v12H5zM10 9h4v12h-4zM15 9h4v12h-4zM4 14h16M12 9c0-4 3-2 4-6',
    mine: 'M4 17a8 6 0 0 1 16 0zM2 17h20v3H2zM12 11V6M9.500 6h5M6 12 4 9M18 12l2-3', crawler: 'M7 10h10v7H7zM9 10V7h6v3M10 13h.1M14 13h.1M7 12 3 9M7 15H3M7 17l-3 3M17 12l4-3M17 15h4M17 17l3 3M12 7V3', napalm: 'M12 2c1 5 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9zM12 20c-3-2-1-4 0-6 1 2 3 4 0 6', meteor: 'M9 11a5 5 0 1 0 5 5 5 5 0 0 0-5-5zM12 11l8-9M14 14l7-6M9 11l5-8M8 15h.1M11 18h.1',
    graviton: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 5c6 0 10 3 10 7s-4 7-10 7S2 16 2 12s4-7 10-7zM12 2c3 0 5 4 5 10s-2 10-5 10-5-4-5-10 2-10 5-10', drill: 'M4 4h8v6H4zM12 5l4 2-4 2M6 10l2 11 2-11M6.500 14l3-1M7 18l2.500-1M16 7h5', rivet: 'M3 8h12v5H9l-1 7H4zM15 10.500h3M20 10.500h2M18 6l2-1M18 15l2 1M6 8V5h5v3', quake: 'M2 9h6l2 4 3-8 3 9 2-5h4M3 19h5l2-3 3 4 3-4 2 3h3',
    rope: 'M12 3v10M12 3a2 2 0 1 0 .1 0M5 12c0 5 3 8 7 9 4-1 7-4 7-9M5 12l-2 3M5 12l3 2M19 12l2 3M19 12l-3 2M12 13v8', jetpack: 'M6 4h4v11H6zM14 4h4v11h-4zM10 7h4M10 12h4M6 15l-1 3h6l-1-3M14 15l-1 3h6l-1-3M8 20v2M16 20v2', glider: 'M2 10c3-8 17-8 20 0-3-2-5-2-7 0-2-2-4-2-6 0-2-2-4-2-7 0zM2 10l10 11L22 10M9 10l3 11 3-11', wall: 'M3 6h18v14H3zM3 11h18M3 15.500h18M9 6v5M15 6v5M6 11v4.500M12 11v4.500M18 11v4.500M9 15.500V20M15 15.500V20',
    swap: 'M8 4a3 3 0 1 0 .1 0M3 17c0-4 2-6 5-6M17 11a3 3 0 1 0 .1 0M12 22c0-3 2-5 5-5s5 2 5 5M14 4h6v4M20 4l-4 4M9 21H4v-3', teleport: 'M12 3v6M9 6l3 3 3-3M5 14c0-2 3-3 7-3s7 1 7 3-3 3-7 3-7-1-7-3zM3 18c1 3 5 4 9 4s8-1 9-4M12 14h.1',
    jump: 'M5 20h14M12 16V4M6 10l6-6 6 6', flip: 'M19 19a8 8 0 1 0-13-6M2 9l4 4 4-4', skip: 'M5 5l7 7-7 7M12 5l7 7-7 7', view: 'M2 12c4-8 16-8 20 0-4 8-16 8-20 0zM12 9a3 3 0 1 0 .1 0', pause: 'M8 5v14M16 5v14', close: 'M5 5l14 14M19 5 5 19', lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4', run: 'M14 4a2 2 0 1 0 .1 0M6 11l4-3 4 2 1 4 4 1M12 12l-2 4 3 2v4M9 17l-4 3', boom: 'M12 2l2 6 6-3-3 6 5 3-6 1 1 7-5-5-5 5 1-7-6-1 5-3-3-6 6 3z'
  };
  const ico = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n] || ''}"/></svg>`;
  const CHARGE = new Set(['rocket', 'grenade', 'cluster', 'homing', 'meteor', 'graviton', 'drill', 'napalm']);
  const NEEDS_TARGET = new Set(['airstrike', 'teleport', 'homing', 'wall']);
  // Hilfsmittel beenden den Zug nicht, danach kann noch geschossen werden.
  const TOOLS = new Set(['rope', 'jetpack', 'glider', 'wall', 'swap']);
  // Bonus-Kisten wirken sofort beim Einsammeln.
  const BONUS = { x2: ['💢', 'Doppelschaden in diesem Zug'], lowgrav: ['🌙', 'Mondschwerkraft in diesem Zug'], time: ['⏱️', '+15 Sekunden Zugzeit'] };
  const PROJ = {
    rocket: { wind: 1, impact: 1, r: 3.2, dmg: 50 },
    homing: { wind: 1, impact: 1, r: 3, dmg: 50, homing: 1 },
    drill: { impact: 1, r: 2.8, dmg: 42, drill: 1 },
    grenade: { bounce: .45, fuse: 3, r: 3.2, dmg: 50 },
    cluster: { bounce: .4, fuse: 3, r: 2.4, dmg: 30, split: 'bomblet' },
    meteor: { wind: 1, impact: 1, r: 3.6, dmg: 45, split: 'meteorlet' },
    graviton: { bounce: .3, fuse: 3, r: 6, dmg: 85, graviton: 1 },
    napalm: { wind: 1, impact: 1, r: 1.8, dmg: 15, fire: 1 },
    bomblet: { impact: 1, r: 1.9, dmg: 24 },
    meteorlet: { wind: 1, impact: 1, r: 2.6, dmg: 30 },
    airbomb: { wind: 1, impact: 1, r: 2.4, dmg: 30 }
  };
  const quips = {
    turn: ['So. Wer möchte heute enttäuscht werden?', 'Ich hab einen Plan. Er ist nur nicht gut.', 'Kurze Frage: Wer von euch kann schwimmen?', 'Keine Sorge, ich ziele nur ungefähr.', 'Ich bin dran. Eure Lebensentscheidungen auch.'],
    fire: ['Liefere jetzt schlechte Nachrichten per Express!', 'Das ist keine Rakete, das ist Kritik.', 'Bitte lächeln. Für den Krater.', 'Ich nenne das diplomatische Eskalation.', 'Kopf hoch. Noch.'],
    hit: ['Sogar dein Schatten ist jetzt beleidigt.', 'Treffer! Dein Schutzengel hat gekündigt.', 'Das war Absicht. Ausnahmsweise.', 'Du hast gerade Bodenhaftung beantragt.', 'Die Landschaft steht dir besser als Deckung.'],
    hurt: ['Wow. Und ich mochte dieses Körperteil.', 'War das ein Angriff oder eine Charakterstudie?', 'Okay, das war unhöflich präzise.', 'Mein Anwalt hört von dir. Wenn ich einen finde.', 'Ich hab schon sanftere Autotüren erlebt.'],
    death: ['Ich geh dann mal… sehr weit nach unten.', 'Sagt meiner Deckung, sie war nutzlos.', 'Das war strategischer Rückzug. Für immer.', 'War schön. Für euch offenbar.'],
    drown: ['Blubb.', 'Ich kann doch gar nicht schwimmen!', 'Wasser ist auch nur Boden, der nachgibt.'],
    miss: ['Der Boden hat sich wenigstens erschrocken.', 'Mein Ziel war die Atmosphäre. Getroffen.', 'Nur ein Warnschuss. Für die Physik.', 'Die Rakete hatte eigene Pläne.', 'Nicht verfehlt. Weiträumig beleidigt.'],
    victory: ['Ich nehme Dankesreden in bar.', 'Taktik? Nein. Aber es sah teuer aus.', 'Der Krater bekommt meinen Namen.', 'Für euch war das Lernen. Für mich Dienstag.'],
    pass: ['Ich schenke euch einen Zug. Bereut ihn.', 'Großzügigkeit ist meine gefährlichste Waffe.'],
    timeout: ['Die Uhr ist eindeutig gegen mich.', 'Zu spät? Ich nenne das dramatisch.'],
    teleport: ['Ich bin dann mal woanders besser.', 'Überraschung! Ich kann auch weglaufen.'],
    crate: ['Geschenk! Für mich? Wie aufmerksam.', 'Kiste gefunden. Mein Glückstag.']
  };
  const signatureQuips = { Nova: 'Ich bin nicht aggressiv. Nur sehr überzeugend bewaffnet.', Keks: 'Man hat mich unterschätzt. Ausnahmsweise ein Fehler.', Pixel: 'Ich ziele in 4K. Du weichst in 144p aus.', Funk: 'Ist das Mikro an? Gut, gleich wird’s peinlich.', Momo: 'Ich schieße erst und lese dann die Anleitung.', Komet: 'Mein Auftritt wird einschlagen. Wortwörtlich.' };

  let scene, camera, renderer, terrain, water, sun, raycaster, aimLine, aimPositions, arrow, crosshair, targetMarker;
  let S = null, H = null, scar = null, active = false, paused = false, charging = false, overview = false;
  let gameTime = 0, last = 0, acc = 0, shake = 0, camDistance = 13, cameraFocus = null, cameraAz = 0, overviewAz = .6, lastBlast = null;
  let strikeFocus = null, projectiles = [], particles = [], events = [], crawler = null, bot = null, holdUntil = 0, waitStart = 0, retreatLeft = 0, shotsLeft = 0, pausedFrames = 0;
  let sens = 'mid', invert = false, hand = 'right', vib = true, menuTab = 'campaign', wheelPage = 0, moveHeading = null, fireDrag = null;
  const SENS = { low: ['Ruhig', .6], mid: ['Normal', 1], high: ['Schnell', 1.6] };
  let thrustHeld = false, ropeLine = null, padReel = 0, touchReel = 0;
  let stickX = 0, stickY = 0, actionDamage = 0, actionFired = false, hurtActive = false, hudDirty = true, timerShown = -1, matchId = 0;
  let audioContext = null, soundEnabled = true, musicAcc = 0, musicStep = 0, lastFlash = 0, menuWorld = 'island', menuLevel = 1, progress = 1, messageTimer = 0;
  let transient = [], bodies = [], deco = [], itemMeshes = new Map();
  // Freie 3D-Modelle (siehe models/LIZENZ.md): acht Figuren je Team, gemeinsames Skelett und gemeinsame Bewegungen
  const FIG_TEAM = [['raumfahrerin', 'wukong', 'technikerin', 'beowulf', 'supersoldier', 'artus', 'neonlaeufer', 'robin'], ['ork', 'minotaurus', 'samurai', 'zugriff', 'anubis', 'schattenmagier', 'dracula', 'speerwache']];
  const ASSET = { fig: {}, clips: {}, props: {}, nature: {}, ready: false };
  let attract = null, celebrate = null, inputMode = 'touch', padKind = 'xbox';
  const pressed = new Set(), speeches = [], lastQuip = new Map(), GEO = {}, MAT = {};
  let UP, TMP, hemi, flashLight, sky, skyScene, pmrem, envTarget, heightTex, quality = 'auto';

  // ---------- Klang ----------
  function ctx() {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === 'suspended') audioContext.resume();
    return audioContext;
  }
  function sound(freq, duration = .16, type = 'square', gain = .035) {
    if (!soundEnabled) return;
    try {
      const a = ctx(), osc = a.createOscillator(), vol = a.createGain(), t = a.currentTime;
      osc.type = type; osc.frequency.setValueAtTime(freq, t); osc.frequency.exponentialRampToValueAtTime(Math.max(35, freq * .38), t + duration);
      vol.gain.setValueAtTime(gain, t); vol.gain.exponentialRampToValueAtTime(.001, t + duration);
      osc.connect(vol).connect(a.destination); osc.start(t); osc.stop(t + duration);
    } catch (_) {}
  }
  let noiseBuffer = null;
  function noiseSound(duration = .3, volume = .08, freq = 750) {
    if (!soundEnabled) return;
    try {
      const a = ctx();
      if (!noiseBuffer) {
        noiseBuffer = a.createBuffer(1, a.sampleRate, a.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      }
      const source = a.createBufferSource(), filter = a.createBiquadFilter(), gain = a.createGain(), t = a.currentTime;
      source.buffer = noiseBuffer; filter.type = 'lowpass'; filter.frequency.value = freq;
      gain.gain.setValueAtTime(volume, t); gain.gain.exponentialRampToValueAtTime(.001, t + duration);
      source.connect(filter).connect(gain).connect(a.destination); source.start(t); source.stop(t + duration);
    } catch (_) {}
  }
  function boomSound(r) { sound(70 + 40 / r, .3 + r * .04, 'sawtooth', .06); noiseSound(.3 + r * .06, .05 + r * .012, 500 + 80 * r); }
  function musicTick(dt) {
    if (!active || paused || !soundEnabled) return;
    musicAcc += dt;
    if (musicAcc < .36) return;
    musicAcc = 0;
    const notes = [196, 0, 247, 0, 294, 0, 247, 0, 220, 0, 262, 0, 330, 0, 262, 0];
    const note = notes[musicStep++ % notes.length];
    if (note) sound(note, .22, 'triangle', .007);
  }
  function setSound(enabled) {
    soundEnabled = enabled;
    $('pauseSoundBtn').textContent = 'Spielsound: ' + (enabled ? 'An' : 'Aus');
    if ($('soundVal')) $('soundVal').textContent = enabled ? 'An' : 'Aus';
    try { localStorage.setItem('easygames.kraterkommando.sound', enabled ? '1' : '0'); } catch (_) {}
    if (enabled) sound(520, .1, 'triangle', .03);
  }

  // ---------- Texte ----------
  const updateLoad = (v, s) => { $('progress').style.width = v + '%'; $('loadStatus').textContent = s; };
  function announce(s, ms = 2200) {
    $('message').textContent = s; $('message').classList.add('show');
    clearTimeout(messageTimer); messageTimer = setTimeout(() => $('message').classList.remove('show'), ms);
  }
  function clearSpeeches() { for (const item of speeches) item.el.remove(); speeches.length = 0; }
  function say(unit, event) {
    if (!unit || !quips[event] || !active) return;
    const key = unit.name + ':' + event, lines = quips[event], previous = lastQuip.get(key);
    const choices = lines.filter(line => line !== previous);
    const line = event === 'turn' && Math.random() < .35 && signatureQuips[unit.name] ? signatureQuips[unit.name] : choices[Math.floor(Math.random() * choices.length)];
    lastQuip.set(key, line);
    for (let i = speeches.length - 1; i >= 0; i--) if (speeches[i].unit === unit) { speeches[i].el.remove(); speeches.splice(i, 1); }
    if (speeches.length >= 2) speeches.shift().el.remove();
    const el = document.createElement('div'); el.className = 'speech-bubble ' + (unit.team ? 'blue' : 'red');
    const speaker = document.createElement('strong'), words = document.createElement('span');
    speaker.textContent = unit.name; words.textContent = line; el.append(speaker, words); $('game').appendChild(el);
    speeches.push({ unit, el, expires: performance.now() + (event === 'death' || event === 'victory' ? 3600 : 2600) });
    const pitch = 420 + S.units.indexOf(unit) * 30;
    sound(pitch, .08, 'triangle', .012);
  }
  const project = (x, y, z) => new THREE.Vector3(x, y, z).project(camera);
  function updateSpeeches(now) {
    for (let i = speeches.length - 1; i >= 0; i--) {
      const item = speeches[i];
      if (now > item.expires || !active) { item.el.remove(); speeches.splice(i, 1); continue; }
      const u = item.unit, p = project(u.x, u.y + 3.4, u.z);
      const x = (p.x + 1) * innerWidth / 2, y = (1 - p.y) * innerHeight / 2;
      const off = p.z > 1 || x < 20 || x > innerWidth - 20 || y < 110 || y > innerHeight - 150;
      item.el.classList.toggle('offscreen', off);
      item.el.style.left = (off ? innerWidth / 2 : clamp(x, 105, innerWidth - 105)) + 'px';
      item.el.style.top = (off ? 145 + i * 66 : y - 4) + 'px';
    }
  }
  function damageNumber(u, amount) {
    const p = project(u.x, u.y + 2.6, u.z);
    if (p.z > 1) return;
    const el = document.createElement('div'); el.className = 'damage-number' + (u.team ? ' blue' : ' red'); el.textContent = '−' + amount;
    el.style.left = ((p.x + 1) * innerWidth / 2) + 'px'; el.style.top = ((1 - p.y) * innerHeight / 2) + 'px';
    $('game').appendChild(el); setTimeout(() => el.remove(), 1200);
  }

  // ---------- Gelände ----------
  function mulberry(a) {
    return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function makeNoise(seed) {
    const hash = (x, z) => { let h = Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const sm = t => t * t * (3 - 2 * t);
    const value = (x, z) => {
      const ix = Math.floor(x), iz = Math.floor(z), fx = sm(x - ix), fz = sm(z - iz);
      const a = hash(ix, iz), b = hash(ix + 1, iz), c = hash(ix, iz + 1), d = hash(ix + 1, iz + 1);
      return (a + (b - a) * fx) * (1 - fz) + (c + (d - c) * fx) * fz;
    };
    return (x, z, oct = 4) => { let s = 0, amp = 1, f = 1, n = 0; for (let i = 0; i < oct; i++) { s += value(x * f, z * f) * amp; n += amp; amp *= .5; f *= 2.03; } return s / n * 2 - 1; };
  }
  const segDist = (x, z, a, b) => {
    const dx = b.x - a.x, dz = b.z - a.z, t = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), 0, 1);
    return Math.hypot(x - a.x - dx * t, z - a.z - dz * t);
  };
  // Jede Welt hat ein eigenes Kartenprinzip: Inseln, Canyon, Burgen, Vulkan, Tempel, Werft, Atoll, Moor, Mond, Stadt.
  function generateMap(world, seed) {
    const R = mulberry(seed), n = makeNoise(seed), h = new Float32Array(VERTS * VERTS);
    let shape;
    if (world === 'island') {
      // Inselgruppe: zwei bis drei hügelige Inseln, oft mit schmaler Landbrücke.
      const count = R() < .55 ? 3 : 2, blobs = [], start = R() * Math.PI * 2;
      for (let i = 0; i < count; i++) {
        const a = start + i / count * Math.PI * 2 + rand(-.25, .25) * 0 + (R() - .5) * .5;
        blobs.push({ x: Math.cos(a) * (count === 2 ? 14 : 14.5), z: Math.sin(a) * (count === 2 ? 9 : 13), r: 10.5 + R() * 3.5, top: 5 + R() * 4.5 });
      }
      const bridges = [];
      for (let i = 0; i < count; i++) if (R() < .7) bridges.push([blobs[i], blobs[(i + 1) % count]]);
      shape = (x, z) => {
        let land = -2, top = 0;
        for (const b of blobs) { const m = 1 - Math.hypot(x - b.x, z - b.z) / b.r; if (m > land) { land = m; top = b.top; } }
        land += n(x * .08, z * .08) * .3;
        const hills = 1.2 + top * smoothstep(0, .75, land) + n(x * .16 + 9, z * .16 - 3, 3) * 1.6 + Math.max(0, n(x * .11 - 4, z * .11 + 7)) * 4;
        let y = SEABED + (hills - SEABED) * smoothstep(-.12, .12, land);
        for (const [a, b] of bridges) { const d = segDist(x, z, a, b); if (d < 1.8) y = Math.max(y, 1.3 + n(x * .3, z * .3) * .25 - Math.max(0, d - 1) * 1.5); }
        return y;
      };
    } else if (world === 'desert') {
      // Canyon: terrassierte Tafelberge mit Steilwänden, ein Fluss teilt die Karte, Felsbrücken führen hinüber.
      const phase = R() * 6, bridgesX = [rand(-14, -6), rand(6, 14)];
      shape = (x, z) => {
        const land = 1 - Math.hypot(x / 28, z / 23) + n(x * .06, z * .06) * .22;
        let v = 1.6 + (n(x * .055 + 3, z * .055 - 2) * .5 + .5) * 11;
        const step = 2.7, t = v / step, f = Math.floor(t);
        v = (f + smoothstep(.72, .96, t - f)) * step;
        const path = Math.sin(x * .11 + phase) * 7 + n(x * .05, 3.1) * 3, d = Math.abs(z - path);
        if (d < 4.5 && !bridgesX.some(bx => Math.abs(x - bx) < 1.7)) v = -1.2 + (v + 1.2) * smoothstep(2.2, 4.5, d);
        return SEABED + (v - SEABED) * smoothstep(-.06, .1, land);
      };
    } else if (world === 'snow') {
      // Festungen: zwei Burgen mit Mauern und Tor, Tal mit Eishügeln, Turm in der Mitte.
      const fx = 17 + R() * 2, gateSide = R() < .5 ? 1 : -1;
      const fort = (x, z, cx) => {
        const dx = Math.abs(x - cx) - 7.5, dz = Math.abs(z) - 9;
        const outside = Math.hypot(Math.max(dx, 0), Math.max(dz, 0)), inside = Math.min(Math.max(dx, dz), 0);
        let y = 7.6 - outside * 2.6 + n(x * .4, z * .4, 2) * .25;
        const toCenter = Math.sign(-cx) === Math.sign(x - cx);
        if (inside > -1.1 && outside === 0 && !(toCenter && dx > -1.1 && Math.abs(z - gateSide * 3) < 2.2)) y = 10.4;
        return y;
      };
      shape = (x, z) => {
        const land = 1 - Math.max(Math.abs(x) / 29.5, Math.abs(z) / 21) + n(x * .07, z * .07) * .1;
        let y = 2.2 + n(x * .1, z * .1) * 1.6 + Math.max(0, n(x * .2 + 5, z * .2)) * 1.4;
        y = Math.max(y, fort(x, z, -fx), fort(x, z, fx), 9.5 - Math.max(0, Math.hypot(x, z) - 2.6) * 3);
        return SEABED + (y - SEABED) * smoothstep(0, .1, land);
      };
    } else if (world === 'temple') {
      // Dschungeltempel: Stufenpyramide in der Mitte, Wassergraben mit zwei Dämmen, Dschungelhügel und zwei Schreine.
      const rot = R() * Math.PI, dams = [rot, rot + Math.PI], shrines = [0, 1].map(i => { const a = rot + Math.PI / 2 + i * Math.PI + (R() - .5) * .6; return { x: Math.cos(a) * 20, z: Math.sin(a) * 15 }; });
      shape = (x, z) => {
        const land = 1 - Math.max(Math.abs(x) / 29, Math.abs(z) / 24) + n(x * .06, z * .06) * .12;
        let y = 2.4 + (n(x * .09, z * .09) * .5 + .5) * 4.5 + Math.max(0, n(x * .2 + 3, z * .2)) * 1.8;
        const c = Math.max(Math.abs(x), Math.abs(z) * 1.1), r = Math.hypot(x, z), ang = Math.atan2(z, x);
        if (c < 13.5 && c > 9.5 && !dams.some(a => Math.abs(Math.atan2(Math.sin(ang - a), Math.cos(ang - a))) * r < 1.8)) y = -2.4;   // Wassergraben
        if (c <= 9.5) { const step = Math.floor((9.5 - c) / 1.6); y = Math.min(2.6 + step * 1.9, 12.2); if (c < 1.4) y = 12.2; }   // Stufenpyramide
        for (const sh of shrines) { const d = Math.max(Math.abs(x - sh.x), Math.abs(z - sh.z)); if (d < 3.2) y = Math.max(y, d < 1.6 ? 9 : 7); }
        return SEABED + (y - SEABED) * smoothstep(0, .1, land);
      };
    } else if (world === 'reef') {
      // Korallenatoll: Sandring mit Lagune, zwei Durchfahrten, hohe Felsnadeln und eine Mittelinsel.
      const gap = R() * Math.PI, pins = Array.from({ length: 7 }, (_, i) => { const a = i / 7 * Math.PI * 2 + R() * .5, r = 15 + R() * 8; return { x: Math.cos(a) * r, z: Math.sin(a) * r, r: 1.9 + R() * 1.2, h: 7 + R() * 5 }; });
      shape = (x, z) => {
        const r = Math.hypot(x, z) + n(x * .08, z * .08) * 3, ang = Math.atan2(z, x), t = 1 - Math.abs(r - 19.5) / 7.5;
        let y = -2.6 + Math.max(0, t) * 0;
        if (t > 0) y = -2.6 + smoothstep(0, .35, t) * 4.6 + t * 2 + Math.max(0, n(x * .2, z * .2)) * 2;
        for (const a of [gap, gap + Math.PI]) { const d = Math.abs(Math.atan2(Math.sin(ang - a), Math.cos(ang - a))) * r; if (d < 3.4 && r > 9) y = Math.min(y, -2.2 + smoothstep(2, 3.4, d) * 4); }
        const c = 1 - r / 7; if (c > 0) y = Math.max(y, -2 + smoothstep(0, .3, c) * 4.4 + c * 4);
        for (const q of pins) { const d = Math.hypot(x - q.x, z - q.z) + n(x * .6, z * .6) * .5; if (d < q.r + 1) y = Math.max(y, q.h - smoothstep(q.r - .5, q.r + 1, d) * (q.h + 2)); }
        return y;
      };
    } else if (world === 'swamp') {
      // Pilzmoor: viele flache Moorinseln, durch Knüppeldämme verbunden, einzelne Hügel.
      const isl = Array.from({ length: 11 }, (_, i) => { const a = i * 2.4 + R(), r = 4 + Math.sqrt(i / 11) * 20; return { x: Math.cos(a) * r, z: Math.sin(a) * r * .85, r: 4.2 + R() * 2.6, h: 2 + R() * R() * 7 }; });
      shape = (x, z) => {
        let y = -1.6 + n(x * .1, z * .1) * .6;
        for (const q of isl) { const d = Math.hypot(x - q.x, z - q.z) + n(x * .18, z * .18) * 1.6; if (d < q.r) y = Math.max(y, -1 + (q.h + 1) * smoothstep(q.r, q.r * .45, d) + n(x * .3, z * .3) * .5); }
        for (let i = 1; i < isl.length; i++) { const d = segDist(x, z, isl[i], isl[Math.max(0, i - 3)]); if (d < 1.5) y = Math.max(y, 1.25 - Math.max(0, d - .9) * 3); }
        return y;
      };
    } else if (world === 'moon') {
      // Mondstation: graue Hochebene voller Einschlagkrater, zwei runde Landeplattformen.
      const cr = Array.from({ length: 12 }, () => ({ x: (R() - .5) * 46, z: (R() - .5) * 40, r: 2.5 + R() * 4.5 })), pads = [{ x: -18, z: (R() - .5) * 12 }, { x: 18, z: (R() - .5) * 12 }];
      shape = (x, z) => {
        const land = 1 - Math.hypot(x / 30, z / 26) + n(x * .07, z * .07) * .18;
        let y = 4.5 + n(x * .07, z * .07) * 2.6 + n(x * .3, z * .3) * .35;
        for (const c of cr) { const d = Math.hypot(x - c.x, z - c.z) / c.r; if (d < 1.5) y += d < 1 ? (d * d - .75) * c.r * .85 : (1.5 - d) * c.r * .42; }
        for (const q of pads) { const d = Math.hypot(x - q.x, z - q.z); if (d < 4.2) y = 7.5; }
        return SEABED + (y - SEABED) * smoothstep(0, .12, land);
      };
    } else if (world === 'neon') {
      // Neonviertel: Häuserblocks verschiedener Höhe, Straßen auf Kaihöhe, ein Kanal, Hochbrücken zwischen Dächern.
      const canal = R() < .5 ? -1 : 1, hs = Array.from({ length: 36 }, () => [3.5, 5, 5, 6.5, 8, 9.5, 11][Math.floor(R() * 7)]), links = Array.from({ length: 36 }, () => R() < .3);
      shape = (x, z) => {
        if (Math.max(Math.abs(x), Math.abs(z)) > 27) return -4;
        const i = Math.floor((x + 27) / 9), j = Math.floor((z + 27) / 9), u = (x + 27) / 9 - i, v = (z + 27) / 9 - j, k = clamp(j, 0, 5) * 6 + clamp(i, 0, 5), H0 = hs[k];
        let y = 1.5;
        if (u > .17 && u < .83 && v > .17 && v < .83) y = H0 + (Math.abs(u - .3) < .07 && Math.abs(v - .3) < .07 && H0 < 10 ? 1.4 : 0);
        else if (links[k] && i < 5 && Math.abs(v - .5) < .1 && u >= .83) y = Math.min(H0, hs[k + 1]);
        else if (links[k] && i < 5 && Math.abs(v - .5) < .1 && u <= .17 && i > 0 && links[k - 1]) y = Math.min(H0, hs[k - 1]);
        else if (Math.abs(x - canal * 9) < 1.1 && Math.abs(z) > 3) y = -2.5;
        return y;
      };
    } else if (world === 'wreck') {
      // Rostwerft: Festland mit Kränen, zwei Docks ins Hafenbecken, ein gestrandeter Schiffsrumpf mit hohem Bug.
      const side = R() < .5 ? 1 : -1, tilt = (R() - .5) * .35, dx = [-9 - R() * 3, 9 + R() * 3];
      shape = (x, z) => {
        const zz = z * side;
        let y = -3;
        if (zz > 14 + n(x * .1, 0) * 2) y = 3 + n(x * .15, z * .15) * .8 + Math.max(0, n(x * .3, z * .3)) * 1.2;   // Festland
        for (const d of dx) if (Math.abs(x - d) < 2.6 && zz > -6 && zz <= 16) y = Math.max(y, 2.2 + (Math.abs(x - d) < 2 ? 0 : -1));   // Docks
        for (const cx of [-20, 0, 20]) if (zz > 17 && zz < 20.5 && Math.abs(x - cx) < 1.6) y = Math.max(y, 11.5);   // Kransockel
        // Schiffsrumpf, leicht schräg
        const hx = x * Math.cos(tilt) + (zz + 9) * Math.sin(tilt), hz = -(x * Math.sin(tilt)) + (zz + 9) * Math.cos(tilt);
        const e = Math.hypot(hx / 14, hz / (5.2 - Math.max(0, hx - 6) * .45));
        if (e < 1) {
          const rim = e > .78, bow = smoothstep(4, 14, hx) * 3.5;
          y = Math.max(y, rim ? 6.2 + bow : 3.6 + bow * .4 + (Math.abs(hz) < .6 && Math.abs(hx) < 7 ? 2.5 : 0));
          if (!rim && Math.abs(hx + 3) < 1.1) y = Math.max(y, 8.5);   // Brücke/Schornstein
        }
        return y;
      };
    } else {
      // Vulkan: Kraterrand als Ring-Insel, Lavasee, Vulkankegel in der Mitte, zwei Grate als Brücken.
      const a1 = R() * Math.PI * 2, a2 = a1 + Math.PI * (.75 + R() * .5);
      shape = (x, z) => {
        const r = Math.hypot(x, z) + n(x * .09, z * .09) * 2.4, ang = Math.atan2(z, x);
        let cone = 12 - r * 1.05;
        if (r < 3) cone = Math.min(cone, 7.6 + r * .4);
        const t = (r - 12.5) / 15;
        const rim = t > 0 && t < 1 ? 1.4 + 6.4 * Math.pow(Math.sin(t * Math.PI), .7) + n(x * .15, z * .15) * 1.5 : -3;
        let y = Math.max(cone, rim, -2.2);
        for (const a of [a1, a2]) {
          const da = Math.abs(Math.atan2(Math.sin(ang - a), Math.cos(ang - a))) * r;
          if (r > 7 && r < 15 && da < 1.6) y = Math.max(y, 2.4 - Math.max(0, da - .9) * 2);
        }
        return y;
      };
    }
    for (let j = 0; j < VERTS; j++) for (let i = 0; i < VERTS; i++) {
      const x = -HALF + i * CELL, z = -HALF + j * CELL;
      const e = smoothstep(31.5, 27.5, Math.max(Math.abs(x), Math.abs(z)));
      let y = SEABED + (shape(x, z) - SEABED) * e;
      if (y < -.5) y = SEABED + (y - SEABED) * smoothstep(30, 14, Math.hypot(x, z));   // Meeresboden läuft rund aus
      h[j * VERTS + i] = clamp(y, SEABED, 14);
    }
    return h;
  }
  function height(x, z) {
    if (x <= -HALF || x >= HALF || z <= -HALF || z >= HALF) return SEABED;
    const gx = Math.min((x + HALF) / CELL, GRID - 1e-4), gz = Math.min((z + HALF) / CELL, GRID - 1e-4);
    const ix = gx | 0, iz = gz | 0, tx = gx - ix, tz = gz - iz, i = iz * VERTS + ix;
    return (H[i] * (1 - tx) + H[i + 1] * tx) * (1 - tz) + (H[i + VERTS] * (1 - tx) + H[i + VERTS + 1] * tx) * tz;
  }
  function terrainNormal(x, z) {
    const e = .3, nx = height(x - e, z) - height(x + e, z), nz = height(x, z - e) - height(x, z + e), ny = 2 * e, l = Math.hypot(nx, ny, nz);
    return { x: nx / l, y: ny / l, z: nz / l };
  }
  const palette = {};
  function setPalette() {
    const w = worlds[S.world];
    for (const k of ['sand', 'low', 'high', 'rock', 'dirt', 'bed']) palette[k] = new THREE.Color(w[k]);
  }
  function vertexColor(i, out, o) {
    const x = i % VERTS, z = (i / VERTS) | 0, h = H[i];
    const dx = (H[z * VERTS + Math.min(GRID, x + 1)] - H[z * VERTS + Math.max(0, x - 1)]) / (2 * CELL);
    const dz = (H[Math.min(GRID, z + 1) * VERTS + x] - H[Math.max(0, z - 1) * VERTS + x]) / (2 * CELL);
    const slope = Math.hypot(dx, dz), wl = S.water;
    let r, g, b;
    const mix = (c, t) => { r += (c.r - r) * t; g += (c.g - g) * t; b += (c.b - b) * t; };
    if (h < wl - .3) { r = palette.bed.r; g = palette.bed.g; b = palette.bed.b; }
    else {
      const t = clamp((h - wl - .8) / 9, 0, 1);
      r = palette.low.r; g = palette.low.g; b = palette.low.b; mix(palette.high, t);
      if (h < wl + .9) mix(palette.sand, 1 - smoothstep(wl + .4, wl + .9, h));
      mix(palette.rock, smoothstep(.9, 1.7, slope));
    }
    if (scar[i] === 2) mix(palette.dirt, .8); else if (scar[i]) mix(palette.dirt, .55);
    const v = .93 + ((Math.imul(i, 2654435761) >>> 24) / 255) * .12;
    out[o] = r * v; out[o + 1] = g * v; out[o + 2] = b * v;
  }
  function buildTerrain() {
    if (terrain) { scene.remove(terrain); terrain.geometry.dispose(); }
    setPalette();
    const pos = new Float32Array(VERTS * VERTS * 3), col = new Float32Array(VERTS * VERTS * 3), idx = new Uint16Array(GRID * GRID * 6);
    for (let i = 0; i < VERTS * VERTS; i++) {
      pos[i * 3] = -HALF + (i % VERTS) * CELL; pos[i * 3 + 1] = H[i]; pos[i * 3 + 2] = -HALF + ((i / VERTS) | 0) * CELL;
      vertexColor(i, col, i * 3);
    }
    let k = 0;
    for (let z = 0; z < GRID; z++) for (let x = 0; x < GRID; x++) {
      const a = z * VERTS + x, b = a + 1, c = a + VERTS, d = c + 1;
      idx[k++] = a; idx[k++] = c; idx[k++] = b; idx[k++] = b; idx[k++] = c; idx[k++] = d;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals();
    terrain = new THREE.Mesh(g, MAT.terrain); terrain.receiveShadow = true; terrain.castShadow = true; scene.add(terrain);
    updateHeightTex();
  }
  function refreshTerrain(i0, i1, j0, j1) {
    const g = terrain.geometry, pos = g.attributes.position.array, col = g.attributes.color.array;
    for (let j = Math.max(0, j0 - 1); j <= Math.min(GRID, j1 + 1); j++) for (let i = Math.max(0, i0 - 1); i <= Math.min(GRID, i1 + 1); i++) {
      const v = j * VERTS + i; pos[v * 3 + 1] = H[v]; vertexColor(v, col, v * 3);
    }
    g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; g.computeVertexNormals();
    updateHeightTex();
  }
  function crater(x, y, z, r) {
    const i0 = Math.max(0, Math.floor((x - r + HALF) / CELL)), i1 = Math.min(GRID, Math.ceil((x + r + HALF) / CELL));
    const j0 = Math.max(0, Math.floor((z - r + HALF) / CELL)), j1 = Math.min(GRID, Math.ceil((z + r + HALF) / CELL));
    let changed = false;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const wx = -HALF + i * CELL, wz = -HALF + j * CELL, d = Math.hypot(wx - x, wz - z);
      if (d >= r) continue;
      const s = Math.sqrt(r * r - d * d), bottom = y - s * .75, top = y + s * .9, v = j * VERTS + i, hv = H[v];
      if (hv <= bottom) continue;
      let nh;
      if (hv <= top) nh = bottom;
      else if (hv - top < 2.5) nh = hv - (top - bottom) * .3;
      else continue;
      H[v] = Math.max(SEABED, nh); scar[v] = 1; changed = true;
    }
    if (changed) refreshTerrain(i0, i1, j0, j1);
  }

  // ---------- Zustand ----------
  const alive = u => !u.dead && u.hp > 0;
  function encodeHeights(h) {
    const a = new Int16Array(h.length);
    for (let i = 0; i < h.length; i++) a[i] = Math.round(h[i] * 100);
    const bytes = new Uint8Array(a.buffer); let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
  }
  function decodeHeights(str) {
    const s = atob(str), bytes = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
    const a = new Int16Array(bytes.buffer), h = new Float32Array(a.length);
    for (let i = 0; i < a.length; i++) h[i] = a[i] / 100;
    return h;
  }
  function startAmmo(campaign, level) {
    return { rocket: -1, grenade: -1, shotgun: -1, hammer: 2, cluster: 3, homing: 2, airstrike: 1, dynamite: 2, mine: 2, crawler: 2, napalm: 2,
      meteor: !campaign || level >= 3 ? 1 : 0, graviton: !campaign || level >= 6 ? 1 : 0, drill: 2, rivet: 3, quake: 1, rope: 5, jetpack: 2, glider: 3, wall: 2, swap: 2, teleport: 2 };
  }
  function findSpot(taken, minDist, waterGap = 1.2) {
    for (let tries = 0; tries < 900; tries++) {
      const relax = tries > 600 ? .5 : tries > 300 ? .75 : 1;
      const x = rand(-28, 28), z = rand(-28, 28), y = height(x, z);
      if (y < S.water + waterGap) continue;
      const slope = Math.abs(height(x + .6, z) - height(x - .6, z)) + Math.abs(height(x, z + .6) - height(x, z - .6));
      if (slope > 1.1) continue;
      if ([0, 1, 2, 3, 4, 5].some(k => height(x + Math.cos(k * 1.05) * 2.6, z + Math.sin(k * 1.05) * 2.6) < S.water + waterGap * .4)) continue;
      if (taken.some(p => Math.hypot(p.x - x, p.z - z) < minDist * relax)) continue;
      return { x, z, y };
    }
    return null;
  }
  function newState(cfg) {
    const seed = Math.floor(Math.random() * 1e9);
    S = { version: 2, seed, world: cfg.world, mode: cfg.mode, level: cfg.level, difficulty: cfg.difficulty, water: 0, wind: 0,
      round: 0, team: 1, current: -1, lastByTeam: [-1, -1], units: [], items: [], ammo: [], winner: null,
      skill: cfg.skill, suddenDeath: cfg.suddenDeath, windMax: cfg.windMax, help: cfg.difficulty, rules: cfg.rules || null, yaw: 90, angle: 35, power: 0, weapon: 'rocket', target: null };
    H = generateMap(cfg.world, seed); scar = new Uint8Array(H.length);
    const taken = [];
    const counts = [cfg.player, cfg.enemy], order = [];
    for (let t = 0; t < 2; t++) for (let i = 0; i < counts[t]; i++) order.push([t, i]);
    order.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    for (const [team, i] of order) {
      const p = findSpot(taken, 5.5) || findSpot(taken, 2, .6) || { x: 0, z: 0, y: height(0, 0) };
      taken.push(p);
      S.units.push({ team, name: names[team][i], x: p.x, y: p.y, z: p.z, hp: team === 1 ? cfg.enemyHp : cfg.hp || 100, maxHp: team === 1 ? cfg.enemyHp : cfg.hp || 100, boss: ruleOf('goal') === 'boss' && i === 0,
        face: Math.atan2(-p.x, p.z) * 180 / Math.PI, dead: false, drowned: false, vx: 0, vy: 0, vz: 0, air: false });
    }
    S.units.sort((a, b) => a.team - b.team);
    for (let i = 0; i < cfg.mines; i++) { const p = findSpot(taken, 3.2); if (p) { taken.push(p); S.items.push({ t: 'mine', x: p.x, y: p.y, z: p.z, fuse: null, arm: 0 }); } }
    for (let i = 0; i < cfg.barrels; i++) { const p = findSpot(taken, 3); if (p) { taken.push(p); S.items.push({ t: 'barrel', x: p.x, y: p.y, z: p.z, fuse: null }); } }
    const ammo = startAmmo(cfg.mode === 'campaign', cfg.level);
    if (ruleOf('arsenal') === 'full') for (const k in ammo) ammo[k] = -1;
    if (ruleOf('arsenal') === 'basic') for (const k in ammo) ammo[k] = ['rocket', 'grenade', 'shotgun'].includes(k) ? -1 : k === 'rope' ? 5 : 0;
    S.ammo = [{ ...ammo }, { ...ammo }];
    return S;
  }
  function serialize() {
    const units = S.units.map(u => ({ team: u.team, name: u.name, x: +u.x.toFixed(2), y: +u.y.toFixed(2), z: +u.z.toFixed(2), hp: u.hp, maxHp: u.maxHp, face: Math.round(u.face), dead: u.dead, drowned: u.drowned, boss: !!u.boss }));
    const items = S.items.filter(it => it.t !== 'dynamite' && it.t !== 'fire').map(it => ({ t: it.t, x: +it.x.toFixed(2), y: +it.y.toFixed(2), z: +it.z.toFixed(2), fuse: null, arm: 0, kind: it.kind }));
    const { version, seed, world, mode, level, difficulty, water, wind, round, team, current, lastByTeam, ammo, winner, skill, suddenDeath, windMax, help, rules } = S;
    return JSON.stringify({ version, seed, world, mode, level, difficulty, water, wind, round, team, current, lastByTeam, ammo, winner, skill, suddenDeath, windMax, help, rules, units, items, heights: encodeHeights(H), scar: encodeScar() });
  }
  function encodeScar() { const out = []; for (let i = 0; i < scar.length; i++) if (scar[i]) out.push(scar[i] === 2 ? -i : i); return out; }   // negativ = Erdwall
  function save() {
    if (!S) return;
    try { localStorage.setItem(KEY, serialize()); } catch (_) { announce('Speicher voll – Gefecht konnte nicht gespeichert werden'); }
  }
  function read() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!s || s.version !== 2 || !worlds[s.world] || !Array.isArray(s.units) || !s.units.length || typeof s.heights !== 'string') return null;
      const h = decodeHeights(s.heights);
      if (h.length !== VERTS * VERTS) return null;
      return { s, h };
    } catch (_) { return null; }
  }
  function loadSaved() {
    const r = read(); if (!r) return false;
    S = r.s; H = r.h; scar = new Uint8Array(H.length);
    for (const i of S.scar || []) scar[Math.abs(i)] = i < 0 ? 2 : 1;
    // Spielstände von vor der Überarbeitung: alte Waffennamen übernehmen, neue Hilfsmittel ergänzen
    const OLD = { sheep: 'crawler', banana: 'meteor', holy: 'graviton', bat: 'hammer' };
    S.ammo = S.ammo.map(a => { const o = startAmmo(S.mode === 'campaign', S.level); for (const k in a) { const n = OLD[k] || k; if (n in o) o[n] = a[k]; } return o; });
    for (const it of S.items) if (OLD[it.kind]) it.kind = OLD[it.kind];
    delete S.scar; delete S.heights;
    for (const u of S.units) Object.assign(u, { vx: 0, vy: 0, vz: 0, air: false });
    Object.assign(S, { yaw: S.units[S.current]?.face ?? 0, angle: 35, power: 0, weapon: 'rocket', target: null });
    return true;
  }

  // ---------- 3D-Welt ----------
  function init3D() {
    if (!window.THREE) throw Error('Three.js konnte nicht geladen werden.');
    linearColors();
    scene = new THREE.Scene();
    UP = new THREE.Vector3(0, 1, 0); TMP = new THREE.Vector3();
    scene.background = new THREE.Color(0x8fd3f0);
    scene.fog = new THREE.Fog(0x8fd3f0, 60, 135);
    camera = new THREE.PerspectiveCamera(55, 1, .1, 260);
    raycaster = new THREE.Raycaster();
    const dpr = devicePixelRatio || 1;
    renderer = new THREE.WebGLRenderer({ antialias: dpr < 1.5, powerPreference: 'high-performance' });
    // Moderne Farbkette: linear rechnen, filmisch abbilden, sRGB ausgeben
    renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .86;
    renderer.physicallyCorrectLights = false;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    $('viewport').appendChild(renderer.domElement);
    hemi = new THREE.HemisphereLight(0xe8f6ff, 0x6a5a40, .55); scene.add(hemi);
    sun = new THREE.DirectionalLight(0xfff0d6, 2.3);
    sun.position.set(-26, 40, -18); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 1, far: 110 });
    sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -.0008; sun.shadow.normalBias = .04;
    scene.add(sun);
    flashLight = new THREE.PointLight(0xffa050, 0, 18, 2); scene.add(flashLight);   // bleibt immer in der Szene (kein Shader-Neubau)
    applyQuality();
    MAT.terrain = terrainMaterial();
    buildSky();
    MAT.water = waterMaterial();
    water = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), MAT.water);
    water.rotation.x = -Math.PI / 2; water.renderOrder = 5; scene.add(water);
    MAT.bed = new THREE.MeshBasicMaterial({ color: 0x1d4f6e });
    const bed = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), MAT.bed); bed.rotation.x = -Math.PI / 2; bed.position.y = SEABED + .02; scene.add(bed);
    MAT.skin = new THREE.MeshStandardMaterial({ color: 0xf6a5b4 });
    MAT.team = [new THREE.MeshStandardMaterial({ color: 0xe8453c }), new THREE.MeshStandardMaterial({ color: 0x1f8fe0 })];
    MAT.teamRing = [0xff6f61, 0x4cc3ff].map(c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .85, depthWrite: false }));
    MAT.activeRing = new THREE.MeshBasicMaterial({ color: 0xfff27a, transparent: true, opacity: .95, depthWrite: false });
    MAT.prop = new Map();
    MAT.white = new THREE.MeshBasicMaterial({ color: 0xffffff });
    MAT.black = new THREE.MeshBasicMaterial({ color: 0x15202b });
    MAT.gunmetal = new THREE.MeshStandardMaterial({ color: 0x3a434a, metalness: .55, roughness: .42, side: THREE.DoubleSide }); MAT.wood = new THREE.MeshStandardMaterial({ color: 0x7a4a26, roughness: .6 });
    MAT.metal = new THREE.MeshStandardMaterial({ color: 0x55646f, metalness: .8, roughness: .35 });
    MAT.stone = new THREE.MeshStandardMaterial({ color: 0x9aa0a6 });
    MAT.barrel = new THREE.MeshStandardMaterial({ color: 0xc8372d, metalness: .4, roughness: .45 });
    MAT.barrelBand = new THREE.MeshStandardMaterial({ color: 0x2b2b2b });
    MAT.mine = new THREE.MeshStandardMaterial({ color: 0x3a3f44 });
    MAT.mineLight = new THREE.MeshBasicMaterial({ color: 0xff2a2a, toneMapped: false });
    MAT.flame = new THREE.SpriteMaterial({ map: glowTexture('fire'), color: 0xffffff, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false });
    MAT.puff = new THREE.SpriteMaterial({ map: glowTexture('soft'), color: 0xffc27a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false });
    MAT.smoke = new THREE.SpriteMaterial({ map: glowTexture('soft'), color: 0xd8d0c4, depthWrite: false, transparent: true, opacity: .55 });
    MAT.glow = new THREE.SpriteMaterial({ map: glowTexture('soft'), color: 0xffb060, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false });
    MAT.wave = new THREE.MeshBasicMaterial({ color: 0xfff0d0, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    MAT.crate = new THREE.MeshStandardMaterial({ color: 0xc9924f });
    MAT.health = new THREE.MeshStandardMaterial({ color: 0xf4f1ea });
    MAT.cross = new THREE.MeshBasicMaterial({ color: 0xe23a3a });
    MAT.chute = new THREE.MeshStandardMaterial({ color: 0xffd36b, side: THREE.DoubleSide });
    MAT.trunk = new THREE.MeshStandardMaterial({ color: 0x745340 });
    MAT.leaf = new THREE.MeshStandardMaterial({ color: 0x4b986d, flatShading: true });
    MAT.rock = new THREE.MeshStandardMaterial({ color: 0x8a8478, flatShading: true });
    MAT.debris = new THREE.MeshStandardMaterial({ color: 0x5e4430, flatShading: true });
    MAT.proj = new THREE.MeshStandardMaterial({ color: 0x48565e, metalness: .7, roughness: .3 });
    MAT.projTip = new THREE.MeshStandardMaterial({ color: 0xff6a4d });
    MAT.yellow = new THREE.MeshStandardMaterial({ color: 0xffd23f });
    MAT.shell = new THREE.MeshStandardMaterial({ color: 0x2f7d6b, metalness: .75, roughness: .28 });
    MAT.eyeGlow = new THREE.MeshBasicMaterial({ color: 0x7dffea });
    MAT.ember = new THREE.MeshStandardMaterial({ color: 0x3a2418, emissive: 0xff6a1a, emissiveIntensity: 1.6, roughness: .8, flatShading: true });
    MAT.void = new THREE.MeshStandardMaterial({ color: 0x120a24, emissive: 0x3a1a7a, roughness: .2, metalness: .6 });
    MAT.voidGlow = new THREE.MeshBasicMaterial({ color: 0xb68cff, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false });
    MAT.napalm = new THREE.MeshStandardMaterial({ color: 0xb3261e, metalness: .5, roughness: .35 });
    MAT.dynamite = new THREE.MeshStandardMaterial({ color: 0xd8332b });
    MAT.arrow = new THREE.MeshBasicMaterial({ color: 0xfff27a });
    GEO.body = new THREE.SphereGeometry(.42, 12, 9);
    GEO.head = new THREE.SphereGeometry(.44, 14, 10);
    GEO.eye = new THREE.SphereGeometry(.14, 8, 6);
    GEO.pupil = new THREE.SphereGeometry(.065, 6, 5);
    GEO.band = new THREE.TorusGeometry(.42, .07, 6, 18);
    const LX = [[.105, .2], [.11, 0], [.1, -.1], [.1, -.62], [.13, -.66], [.14, -.95], [.12, -.96], [.085, -.9], [.085, .1], [.105, .2]].map(([r, z]) => new THREE.Vector2(r, z));
    GEO.tube = new THREE.LatheGeometry(LX, 24); GEO.tube.rotateX(Math.PI / 2);
    GEO.warhead = new THREE.ConeGeometry(.085, .2, 20); GEO.warhead.rotateX(-Math.PI / 2);
    GEO.pipe = new THREE.CylinderGeometry(.1, .1, 1, 20); GEO.pipe.rotateX(Math.PI / 2); GEO.slab = new THREE.BoxGeometry(1, 1, 1);
    GEO.grave = new THREE.BoxGeometry(.7, 1.1, .25); GEO.grave.translate(0, .55, 0);
    GEO.cross = new THREE.BoxGeometry(.18, .5, .27); GEO.cross.translate(0, 1.3, 0);
    GEO.barrel = new THREE.LatheGeometry([[0, 0], [.4, 0], [.43, .03], [.43, .07], [.4, .1], [.4, .34], [.43, .37], [.43, .41], [.4, .44], [.4, .68], [.43, .71], [.43, .75], [.4, .78], [.4, 1.02], [.43, 1.05], [.43, 1.09], [.4, 1.1], [.38, 1.06], [0, 1.06]].map(p => new THREE.Vector2(...p)), 32);
    GEO.band2 = new THREE.CylinderGeometry(.405, .405, .14, 32, 1, true);
    GEO.mine = new THREE.LatheGeometry([[0, 0], [.4, 0], [.42, .05], [.38, .13], [.24, .17], [.22, .22], [0, .23]].map(p => new THREE.Vector2(...p)), 28);
    GEO.light = new THREE.SphereGeometry(.09, 6, 5);
    GEO.crate = new THREE.BoxGeometry(1, 1, 1); GEO.crate.translate(0, .5, 0);
    GEO.chute = new THREE.SphereGeometry(1.1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2);
    GEO.trunk = new THREE.CylinderGeometry(.13, .2, 1.3, 6); GEO.trunk.translate(0, .65, 0);
    GEO.crown = new THREE.IcosahedronGeometry(.95, 0);
    GEO.pine = new THREE.ConeGeometry(.85, 2, 7);
    GEO.rock = new THREE.DodecahedronGeometry(.7, 0);
    GEO.debris = new THREE.TetrahedronGeometry(.18, 0);
    GEO.ball = new THREE.SphereGeometry(.24, 10, 8);
    GEO.rocket = new THREE.CylinderGeometry(.13, .16, .7, 8);
    GEO.tip = new THREE.ConeGeometry(.13, .26, 8); GEO.tip.translate(0, .48, 0);
    GEO.meteor = new THREE.DodecahedronGeometry(.3, 0);
    GEO.halo = new THREE.TorusGeometry(.5, .05, 6, 28);
    GEO.shell = new THREE.SphereGeometry(.42, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    GEO.leg = new THREE.CylinderGeometry(.03, .025, .42, 5);
    GEO.dynamite = new THREE.CylinderGeometry(.14, .14, .7, 8); GEO.dynamite.translate(0, .35, 0);
    GEO.ring = new THREE.RingGeometry(.75, 1, 28); GEO.ring.rotateX(-Math.PI / 2);
    arrow = new THREE.Mesh(new THREE.ConeGeometry(.24, .55, 24), MAT.arrow); arrow.rotation.x = Math.PI; scene.add(arrow);
    crosshair = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTexture('#ffffff'), depthTest: false, transparent: true }));
    crosshair.scale.set(.5, .5, 1); crosshair.renderOrder = 30; scene.add(crosshair);
    targetMarker = new THREE.Mesh(GEO.ring, new THREE.MeshBasicMaterial({ color: 0xfff27a, transparent: true, opacity: .9, depthWrite: false }));
    targetMarker.scale.setScalar(1.4); targetMarker.visible = false; scene.add(targetMarker);
    aimPositions = new Float32Array(240 * 3);
    const ag = new THREE.BufferGeometry(); ag.setAttribute('position', new THREE.BufferAttribute(aimPositions, 3)); ag.setDrawRange(0, 0);
    aimLine = new THREE.Line(ag, new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: .45, gapSize: .3, transparent: true, opacity: .85 }));
    aimLine.frustumCulled = false; scene.add(aimLine);
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
    ropeLine = new THREE.Line(rg, new THREE.LineBasicMaterial({ color: 0xf4e3b2 })); ropeLine.frustumCulled = false; ropeLine.visible = false; scene.add(ropeLine);
    addInput();
    resize(); addEventListener('resize', resize);
    requestAnimationFrame(frame);
  }
  function ringTexture(color) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'); g.strokeStyle = color; g.lineWidth = 6;
    g.beginPath(); g.arc(32, 32, 22, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(32, 2); g.lineTo(32, 18); g.moveTo(32, 46); g.lineTo(32, 62); g.moveTo(2, 32); g.lineTo(18, 32); g.moveTo(46, 32); g.lineTo(62, 32); g.stroke();
    return srgbTex(new THREE.CanvasTexture(c));
  }
  // ---------- Grafik: Farbraum, Himmel, Wasser, Qualität ----------
  // Farben im Code sind sRGB-Hexwerte; gerechnet wird linear (wie ab three.js r152 üblich).
  function linearColors() {
    const P = THREE.Color.prototype;
    if (P.__lin) return; P.__lin = true;
    const setHex = P.setHex, getHex = P.getHex, C = THREE.ShaderChunk;
    C.tonemapping_fragment = C.fog_fragment + '\n' + C.tonemapping_fragment; C.fog_fragment = '';   // Nebel linear mischen, dann abbilden
    P.setHex = function (h) { setHex.call(this, h); return this.convertSRGBToLinear(); };
    P.getHex = function () { return getHex.call(this.clone().convertLinearToSRGB()); };
  }
  function srgbTex(t) { t.encoding = THREE.sRGBEncoding; return t; }
  function readQuality() { const q = quality === 'auto' ? (matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 700 ? 'mid' : 'high') : quality; return q; }
  function applyQuality() {
    if (!renderer) return;
    const q = readQuality(), dpr = devicePixelRatio || 1; autoScale = 1;
    renderer.setPixelRatio(Math.min(dpr, q === 'high' ? 2 : q === 'mid' ? 1.5 : 1));
    const size = q === 'high' ? 2048 : q === 'mid' ? 1024 : 512;
    if (sun.shadow.mapSize.x !== size) { sun.shadow.mapSize.set(size, size); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
    renderer.shadowMap.type = q === 'low' ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    if (MAT.terrain) { MAT.terrain.defines = { STANDARD: '' }; if (q === 'low') MAT.terrain.defines.KK_LOW = 1; MAT.water.defines.KK_OCT = q === 'low' ? 2 : 4; sky.material.defines = { KK_OCT: q === 'low' ? 3 : 5 }; }
    applyEnv();
    if (scene) scene.traverse(o => { if (o.material && !Array.isArray(o.material)) o.material.needsUpdate = true; });
    resize();
  }
  // Gelände: Fototexturen (Poly Haven, CC0) – Boden von oben, Fels dreiachsig an Hängen, dazu Normalkarten.
  const GROUND = { island: ['grass', 'rock'], desert: ['sand', 'rock'], snow: ['snow', 'stone'], volcano: ['mud', 'rock'], temple: ['forest', 'brick'], wreck: ['mud', 'rock'], reef: ['sand', 'rock'], swamp: ['forest', 'rock'], moon: ['sand', 'stone'], neon: ['cobble', 'brick'] };
  const TEX_AVG = { grass: [0.31, 0.239, 0.082], rock: [0.424, 0.42, 0.341], sand: [0.51, 0.447, 0.357], snow: [0.647, 0.647, 0.655], mud: [0.369, 0.337, 0.294], brick: [0.149, 0.122, 0.051], cobble: [0.431, 0.408, 0.341], forest: [0.416, 0.353, 0.263], stone: [0.529, 0.467, 0.388], slate: [0.38, 0.361, 0.294] };   // mittlere Farbe je Textur
  const texCache = new Map(), terrainU = { gd: { value: null }, gn: { value: null }, rd: { value: null }, rn: { value: null }, win: { value: 0 }, ga: { value: null }, ra: { value: null } };
  function tex(name) {
    if (!texCache.has(name)) { const t = new THREE.TextureLoader().load('tex/' + name + '.jpg'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = readQuality() === 'high' ? 4 : 1; texCache.set(name, t); }
    return texCache.get(name);
  }
  function terrainMaterial() {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .94, metalness: 0 });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, terrainU);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp; varying vec3 vWn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(position, 1.0)).xyz; vWn = normal;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vWp; varying vec3 vWn; uniform sampler2D gd, gn, rd, rn; uniform float win; uniform vec3 ga, ra;
        vec3 kkTint(vec3 t, vec3 avg) { return mix(vec3(dot(t, vec3(.33)) / max(.02, dot(avg, vec3(.33)))), t / max(vec3(.02), avg), .35); }
        float kkRock; vec3 kkW;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 wn = normalize(vWn); kkRock = smoothstep(.82, .62, wn.y); kkW = pow(abs(wn), vec3(4.0)); kkW /= kkW.x + kkW.y + kkW.z;
          #ifdef KK_LOW
          diffuseColor.rgb *= clamp(kkTint(mix(texture2D(gd, vWp.xz * .3).rgb, texture2D(rd, (kkW.x > kkW.z ? vWp.zy : vWp.xy) * .26).rgb, kkRock), mix(ga, ra, kkRock)), 0.0, 2.2); }
          #else
          vec2 g = vWp.xz * .3; vec3 a = texture2D(gd, g).rgb, b = texture2D(gd, g * .31 + .37).rgb;
          vec3 gc = kkTint(mix(a, b, .4), ga);
          vec3 r = texture2D(rd, vWp.zy * .26).rgb * kkW.x + texture2D(rd, vWp.xz * .26).rgb * kkW.y + texture2D(rd, vWp.xy * .26).rgb * kkW.z;
          vec3 rc = kkTint(r, ra);
          diffuseColor.rgb *= clamp(mix(gc, rc, kkRock), 0.0, 2.2); }
          #endif`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        #ifndef KK_LOW
        { vec3 wn = normalize(vWn); vec2 g = (texture2D(gn, vWp.xz * .3).xy * 2.0 - 1.0) * (1.0 - kkRock);
          vec2 nx = texture2D(rn, vWp.zy * .26).xy * 2.0 - 1.0, nz = texture2D(rn, vWp.xy * .26).xy * 2.0 - 1.0;
          vec3 p = vec3(g.x, 0.0, -g.y) * .7 + (vec3(0.0, nx.y, nx.x) * kkW.x + vec3(nz.x, nz.y, 0.0) * kkW.z) * kkRock * 1.1;
          normal = normalize((viewMatrix * vec4(normalize(wn + p), 0.0)).xyz); }
        #endif`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        if (win > .5) { vec3 wn = normalize(vWn); float side = abs(wn.x) > abs(wn.z) ? vWp.z : vWp.x; vec2 c = vec2(side * 1.25, vWp.y * 1.05), id = floor(c), f = fract(c);
          float on = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5); float w = step(.22, f.x) * step(f.x, .78) * step(.25, f.y) * step(f.y, .78);
          float wall = smoothstep(.5, .25, wn.y) * step(2.2, vWp.y);
          totalEmissiveRadiance += wall * w * step(.52, on) * mix(vec3(1.0, .62, .25), mix(vec3(.2, .8, 1.0), vec3(1.0, .2, .7), step(.9, on)), step(.8, on)) * 1.3; }`);
    };
    return m;
  }
  function glowTexture(kind) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), gr = g.createRadialGradient(32, kind === 'fire' ? 40 : 32, 2, 32, 32, 31);
    if (kind === 'fire') { gr.addColorStop(0, 'rgba(255,250,210,1)'); gr.addColorStop(.35, 'rgba(255,170,60,.9)'); gr.addColorStop(.7, 'rgba(220,60,10,.45)'); gr.addColorStop(1, 'rgba(120,20,0,0)'); }
    else { gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.4, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); }
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return srgbTex(new THREE.CanvasTexture(c));
  }
  const SKY_VS = `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`;
  const SKY_FS = `uniform vec3 top; uniform vec3 horizon; uniform vec3 bottom; uniform vec3 sunDir; uniform vec3 sunCol; uniform float clouds; uniform float stars; uniform float time; varying vec3 vDir;
    float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
    float fbm(vec2 p){ float s = 0.0, a = .5; for (int i = 0; i < KK_OCT; i++) { s += vn(p) * a; p *= 2.03; a *= .5; } return s; }
    void main(){ vec3 d = normalize(vDir); float h = d.y;
      vec3 c = mix(horizon, top, pow(clamp(h, 0.0, 1.0), .55)); c = mix(c, bottom, smoothstep(0.0, -.25, h));
      float s = max(dot(d, sunDir), 0.0); c += sunCol * (pow(s, 900.0) * 14.0 + pow(s, 10.0) * .28 + pow(s, 3.0) * .08);
      if (stars > 0.0 && h > -.1) { vec3 q = d * 150.0; vec3 id = floor(q); float r = fract(sin(dot(id, vec3(12.99, 78.23, 37.72))) * 43758.5); float l = length(fract(q) - .5); c += vec3(step(.985, r) * smoothstep(.35, .0, l) * (.6 + fract(r * 91.0))) * stars * 1.6;
        float pl = dot(d, normalize(vec3(.55, .32, -.75))); if (stars > .9 && pl > .975) { float e = smoothstep(.975, .978, pl); vec3 pc = mix(vec3(.03, .12, .35), vec3(.25, .5, .7), fbm(d.xy * 14.0)) ; c = mix(c, pc * (.35 + .9 * max(0.0, dot(d, sunDir) + .7)), e); } }
      if (h > 0.0 && clouds > 0.0) { vec2 uv = d.xz / (h + .18) * 1.4 + vec2(time * .006, time * .002);
        float cl = smoothstep(.5, .78, fbm(uv)) * smoothstep(0.0, .25, h) * clouds; vec3 cc = mix(horizon * 1.05, vec3(1.0), .6) + sunCol * pow(s, 4.0) * .3; c = mix(c, cc, cl * .85); }
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <encodings_fragment>
    }`;
  function buildSky() {
    const mat = new THREE.ShaderMaterial({ defines: { KK_OCT: 5 }, vertexShader: SKY_VS, fragmentShader: SKY_FS, side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color() }, horizon: { value: new THREE.Color() }, bottom: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, clouds: { value: 1 }, stars: { value: 0 }, time: { value: 0 } } });
    sky = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 16), mat); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
    skyScene = new THREE.Scene(); skyScene.add(new THREE.Mesh(sky.geometry, mat.clone()));
    pmrem = new THREE.PMREMGenerator(renderer);
  }
  // Himmel je Welt; die Umgebungsbeleuchtung (PBR-Reflexe) wird einmal daraus gebacken
  const SKIES = {
    island: [0x3d8fe0, 0xcdeeff, 0x6fa8c8, 0xfff1cf, 1, 0xfff0d6],
    desert: [0x4b86c9, 0xffd7a3, 0xc69a6a, 0xffe0b0, .5, 0xffe2b8],
    snow: [0x7aa6cf, 0xe8f3fb, 0xb8cfdc, 0xffffff, 1.2, 0xf2f6ff],
    volcano: [0x1a0f1c, 0x7a2e1e, 0x2a1210, 0xff7a3a, .8, 0xff9a6a],
    wreck: [0x3b5f80, 0xe7b48a, 0x5a4a44, 0xffc07a, 1.1, 0xffd0a0],
    reef: [0x2f9fe0, 0xd8f6fa, 0x6fc0c8, 0xfff4d8, .9, 0xfff2da],
    swamp: [0x2a3a52, 0xa8a890, 0x3a4434, 0xffd9a0, 1.3, 0xffdcb0],
    moon: [0x010207, 0x0c1024, 0x05060c, 0xffffff, 0, 0xf4f6ff],
    neon: [0x0a0c20, 0x4a3050, 0x15131f, 0xff9ad0, .7, 0xd0d4ff],
    temple: [0x2f7fb0, 0xd7f2d8, 0x587a58, 0xfff3c0, 1.3, 0xfff2d2]
  };
  function applySky(world) {
    const k = SKIES[world] || SKIES.island, u = sky.material.uniforms;
    u.top.value.setHex(k[0]); u.horizon.value.setHex(k[1]); u.bottom.value.setHex(k[2]); u.sunCol.value.setHex(k[3]); u.clouds.value = k[4];
    u.sunDir.value.copy(sun.position).normalize();
    sun.color.setHex(k[5]); sun.intensity = { volcano: 1.5, neon: 1.1, swamp: 1.7, snow: 1.7, moon: 2.5 }[world] || 2.1;
    hemi.color.setHex(k[1]); hemi.groundColor.setHex(k[2]); u.stars.value = world === 'moon' ? 1 : world === 'neon' ? .5 : 0;
    scene.fog.color.setHex(k[1]); scene.background = null;
    const m = skyScene.children[0].material; m.uniforms = THREE.UniformsUtils.clone(u);
    if (envTarget) envTarget.dispose();
    envTarget = null;
    try { envTarget = pmrem.fromScene(skyScene, 0, .1, 300); } catch (_) {}
    applyEnv();
  }
  // Stufe „Leistung“: ohne Umgebungsreflexe, dafür mehr Himmelslicht
  function applyEnv() {
    if (!S || !hemi) return;
    const low = readQuality() === 'low', base = { volcano: .7, neon: 1.3, moon: .4, swamp: .6, snow: .25 }[S.world] || .32;
    scene.environment = low || !envTarget ? null : envTarget.texture; hemi.intensity = low ? base + .75 : base;
  }
  const WATER_VS = `varying vec3 vW;
    #include <fog_pars_vertex>
    void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
    }`;
  const WATER_FS = `uniform float time; uniform float level; uniform vec3 deep; uniform vec3 shallow; uniform vec3 skyc; uniform vec3 sunDir; uniform vec3 sunCol; uniform float lava; uniform sampler2D hmap; varying vec3 vW;
    #include <fog_pars_fragment>
    float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
    float fbm(vec2 p){ float s = 0.0, a = .5; for (int i = 0; i < KK_OCT; i++) { s += vn(p) * a; p *= 2.1; a *= .5; } return s; }
    float wav(vec2 p){ return fbm(p * .35 + vec2(time * .12, time * .07)) + fbm(p * .8 - vec2(time * .09, -time * .05)) * .5; }
    void main(){ vec2 p = vW.xz; vec2 uv = (p + 32.0) / 64.0;
      float th = (uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) ? texture2D(hmap, uv).r * 18.0 - 4.0 : -4.0;
      float depth = level - th;
      if (lava > .5) {
        float f = fbm(p * .25 + vec2(time * .03, time * .02)), cr = smoothstep(.45, .5, fbm(p * .6 - time * .02));
        vec3 c = mix(vec3(2.6, .55, .08), vec3(.25, .04, .02), cr * .85) * (.75 + f * .6);
        c += vec3(2.0, .8, .2) * (1.0 - smoothstep(0.0, .6, depth));
        gl_FragColor = vec4(c, 1.0);
      } else {
        float e = .25, c0 = wav(p), gx = wav(p + vec2(e, 0.0)) - c0, gz = wav(p + vec2(0.0, e)) - c0;
        float far = 1.0 / (1.0 + length(cameraPosition - vW) * .035); vec3 n = normalize(vec3(-gx * 1.5 * far, e, -gz * 1.5 * far));
        vec3 v = normalize(cameraPosition - vW);
        float fres = .02 + .98 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
        vec3 col = mix(shallow, deep, smoothstep(0.0, 4.0, depth));
        col = mix(col, skyc, clamp(fres, 0.0, 1.0) * .75);
        col += sunCol * pow(max(dot(reflect(-sunDir, n), v), 0.0), 180.0) * 1.6 * far;
        float shore = 1.0 - smoothstep(0.0, .55 + .25 * sin(time * 1.7 + p.x * .8 + p.y * .6), depth);
        float foam = shore * smoothstep(.35, .7, vn(p * 3.0 + time * .4)) + (1.0 - smoothstep(0.0, .12, depth)) * .8;
        col = mix(col, vec3(1.0), clamp(foam, 0.0, 1.0) * .85);
        float a = mix(.55, .93, smoothstep(0.0, 2.2, depth));
        gl_FragColor = vec4(col, max(a, foam));
      }
      #include <tonemapping_fragment>
      #include <encodings_fragment>
      #include <fog_fragment>
    }`;
  function waterMaterial() {
    heightTex = new THREE.DataTexture(new Uint8Array(VERTS * VERTS), VERTS, VERTS, THREE.LuminanceFormat);
    heightTex.magFilter = heightTex.minFilter = THREE.LinearFilter; heightTex.needsUpdate = true;
    return new THREE.ShaderMaterial({ vertexShader: WATER_VS, fragmentShader: WATER_FS, defines: { KK_OCT: 4 }, transparent: true, fog: true, depthWrite: false,
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { time: { value: 0 }, level: { value: 0 }, deep: { value: new THREE.Color() }, shallow: { value: new THREE.Color() }, skyc: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, lava: { value: 0 }, hmap: { value: null } }]) });
  }
  function updateHeightTex() {
    if (!heightTex || !H) return;
    const d = heightTex.image.data;
    for (let i = 0; i < d.length; i++) d[i] = clamp(Math.round((H[i] + 4) / 18 * 255), 0, 255);
    heightTex.needsUpdate = true;
  }
  function applyWorld() {
    const w = worlds[S.world];
    applySky(S.world);
    const wu = MAT.water.uniforms, c = new THREE.Color(w.water);
    wu.deep.value.copy(c).multiplyScalar(.5); wu.shallow.value.copy(c).lerp(new THREE.Color(0x7ff0e0), .45); wu.skyc.value.copy(sky.material.uniforms.horizon.value);
    wu.sunDir.value.copy(sun.position).normalize(); wu.sunCol.value.copy(sun.color); wu.lava.value = w.lava ? 1 : 0; wu.hmap.value = heightTex;
    MAT.bed.color.setHex(w.lava ? 0x7a1f08 : new THREE.Color(w.water).multiplyScalar(.55).getHex());
    MAT.trunk.color.setHex(w.trunk); MAT.leaf.color.setHex(w.leaf); MAT.rock.color.setHex(w.rock); MAT.debris.color.setHex(w.dirt);
    const gt = GROUND[S.world]; terrainU.gd.value = tex(gt[0] + '_d'); terrainU.gn.value = tex(gt[0] + '_n'); terrainU.rd.value = tex(gt[1] + '_d'); terrainU.rn.value = tex(gt[1] + '_n'); terrainU.win.value = w.windows ? 1 : 0;
    terrainU.ga.value = new THREE.Vector3(...TEX_AVG[gt[0]]); terrainU.ra.value = new THREE.Vector3(...TEX_AVG[gt[1]]);
    water.position.y = S.water; wu.level.value = S.water;
  }
  function addDecor() {
    for (const d of deco.concat(transient)) scene.remove(d);
    transient = [];
    deco = [];
    const R = mulberry(S.seed ^ 0x5bd1e995), world = S.world, taken = S.units.concat(S.items);
    buildGrass(R);
    const list = NATURE[world], big = list.filter(e => e[1] > 1.6), count = world === 'neon' ? 16 : world === 'moon' ? 22 : 44;
    for (let i = 0, n = 0; i < 420 && n < count; i++) {
      const x = (R() - .5) * 56, z = (R() - .5) * 56, y = height(x, z);
      if (y < S.water + .8 || taken.some(p => Math.hypot(p.x - x, p.z - z) < 2.2)) continue;
      const slope = Math.abs(height(x + .5, z) - height(x - .5, z)) + Math.abs(height(x, z + .5) - height(x, z - .5));
      if (slope > 1.3) continue;
      const e = n % 4 === 0 && big.length ? big[Math.floor(R() * big.length)] : list[Math.floor(R() * list.length)], m = nature(e[0], e[1] * (.8 + R() * .45), e[2]);
      const g = new THREE.Group();
      if (m) { m.rotation.y = R() * 6.28; g.add(m); } else { const k = new THREE.Mesh(GEO.rock, MAT.rock); k.scale.setScalar(.8); g.add(k); }
      g.position.set(x, y - .06, z); g.userData.r = Math.min(1, e[1] * .35); scene.add(g); deco.push(g); n++;
    }
  }
  // Pflanzen und Felsen je Welt: [Modell, Höhe in m, Tönung]
  const NATURE = {
    island: [['palme1', 4.2], ['laub1', 3.6], ['laub4', 3.2], ['busch1', 1.1], ['busch3', .9], ['farn1', .7], ['blume1', .5], ['moosfels1', .9]],
    desert: [['kaktus1', 3], ['kaktus2', 2.4], ['koecher1', 3.2], ['totbaum2', 1.2], ['wuestenfels1', 1.1], ['busch3', .7, 0xd8c090]],
    snow: [['tanne1', 3.8, 0xdcecf4], ['tanne2', 3, 0xdcecf4], ['kiefer1', 3.2, 0xe6f2f8], ['fels1', 1, 0xdfeaf2], ['stumpf1', .7]],
    volcano: [['kahl1', 3, 0x6a5448], ['totbaum1', 1.4, 0x6a5448], ['fels1', 1.2, 0x6a5a56], ['fels4', .9, 0x6a5a56], ['stumpf1', .8, 0x5a4a44]],
    temple: [['tropen1', 2.6], ['tropen2', 1.3], ['palme1', 4.4], ['laub5', 3.8], ['farn1', .9], ['busch1', 1.2], ['moosfels1', 1]],
    wreck: [['kiste', .9], ['fels4', .9], ['kahl1', 2.8], ['busch3', .7, 0xc8b890], ['gras1', .5, 0xd8c8a0], ['stumpf1', .6]],
    reef: [['palme1', 4.6], ['palme1', 3.4], ['tropen2', 1.2], ['busch3', .8], ['fels4', .9, 0xf0c8b0], ['blume2', .5]],
    swamp: [['pilz2', 3.4], ['pilz2', 2.1], ['pilz2', .8], ['farn1', .9], ['totbaum1', 1.6], ['kahl1', 3.2], ['stumpf1', .8], ['gras2', .7]],
    moon: [['mondfels1', 1.3], ['mondfels2', 1], ['mondfels1', .6], ['mondfels2', 1.8]],
    neon: [['kiste', .9], ['laub4', 2.2], ['busch1', .9], ['kiste', .8]]
  };
  const tintCache = new Map();
  function nature(name, h, tint) {
    const a = ASSET.nature[name]; if (!a) return null;
    const c = a.root.clone(true), k = Math.min(h / a.h, h * 2.2 / a.w), g = new THREE.Group();
    c.position.set(0, -a.y * k, 0); c.scale.copy(a.root.scale).multiplyScalar(k); g.add(c);
    c.traverse(o => { if (!o.isMesh) return; const key = o.material.uuid + (tint || ''); if (tint) { if (!tintCache.has(key)) { const m = o.material.clone(); m.color.setHex(tint); if (m.alphaTest > 0) m.onBeforeCompile = leafShader; tintCache.set(key, m); } o.material = tintCache.get(key); } });
    return g;
  }
  // Wiegendes Gras: ein einziger Zeichenaufruf für alle Büschel
  const GRASS = { island: [0x4f8a34, 1500, .42], temple: [0x3f7a2c, 1700, .55], swamp: [0x66783a, 1500, .6], reef: [0x8aa850, 500, .4], desert: [0xb8a060, 260, .35], snow: [0xc8d8dc, 200, .25] };
  const grassU = { time: { value: 0 } };
  let grass = null;
  function buildGrass(R) {
    if (grass) { scene.remove(grass); grass.dispose(); grass = null; }
    const cfg = GRASS[S.world], q = readQuality(); if (!cfg || q === 'low') return;
    if (!GEO.tuft) {
      const pos = [], nor = [], idx = [];
      for (let b = 0; b < 7; b++) {
        const a = b * 2.4, r = .05 + (b % 3) * .07, bx = Math.cos(a) * r, bz = Math.sin(a) * r, w = .035, lean = .12 + (b % 4) * .05, h = .7 + (b * 37 % 10) * .04, px = -Math.sin(a) * w, pz = Math.cos(a) * w, o = pos.length / 3;
        pos.push(bx - px, 0, bz - pz, bx + px, 0, bz + pz, bx - px * .7 + Math.cos(a) * lean * .4, h * .55, bz - pz * .7 + Math.sin(a) * lean * .4, bx + px * .7 + Math.cos(a) * lean * .4, h * .55, bz + pz * .7 + Math.sin(a) * lean * .4, bx + Math.cos(a) * lean, h, bz + Math.sin(a) * lean);
        for (let i = 0; i < 5; i++) nor.push(0, 1, 0);
        idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4);
      }
      GEO.tuft = new THREE.BufferGeometry(); GEO.tuft.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); GEO.tuft.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); GEO.tuft.setIndex(idx);
      MAT.grass = new THREE.MeshStandardMaterial({ roughness: .9, side: THREE.DoubleSide, envMapIntensity: .6 });
      MAT.grass.onBeforeCompile = sh => {
        sh.uniforms.time = grassU.time;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float time; varying float vH;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = position.y; { float ph = instanceMatrix[3].x * .5 + instanceMatrix[3].z * .35; transformed.x += sin(time * 1.9 + ph) * .14 * position.y * position.y; transformed.z += cos(time * 1.4 + ph) * .09 * position.y * position.y; }');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= .45 + vH * .95;')
          .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); vec3 geometryNormal = normal;');
      };
    }
    const max = Math.round(cfg[1] * (q === 'high' ? 1.6 : .8)), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), SC = new THREE.Vector3(), base = new THREE.Color(cfg[0]), C = new THREE.Color();
    grass = new THREE.InstancedMesh(GEO.tuft, MAT.grass, max); grass.receiveShadow = true; grass.frustumCulled = false;
    let n = 0;
    for (let i = 0; i < max * 4 && n < max; i++) {
      const x = (R() - .5) * 60, z = (R() - .5) * 60, y = height(x, z), nn = terrainNormal(x, z);
      if (y < S.water + 1 || nn.y < .8) continue;
      const k = cfg[2] * (.7 + R() * .8);
      M.compose(P.set(x, y - .03, z), Q.setFromAxisAngle(UP, R() * 6.28), SC.set(k * 1.5, k, k * 1.5)); grass.setMatrixAt(n, M); grass.setColorAt(n, C.copy(base).multiplyScalar(.75 + R() * .5)); n++;
    }
    grass.count = n; scene.add(grass);
  }
  // Nach Kratern, Wällen und steigendem Wasser: Gras am Loch entfernen, den Rest auf den Boden setzen
  function trimGrass(x, z, r, burn) {
    if (!grass) return;
    const a = grass.instanceMatrix.array; let ch = false;
    for (let i = 0; i < grass.count; i++) {
      const o = i * 16, d = Math.hypot(a[o + 12] - x, a[o + 14] - z);
      if (d > r + 1) continue;
      if (d < r * (burn ? 1 : .95)) a[o + 13] = -50; else if (a[o + 13] > -40) a[o + 13] = height(a[o + 12], a[o + 14]) - .03;
      ch = true;
    }
    if (ch) grass.instanceMatrix.needsUpdate = true;
  }
  function propMat(tint = 0xffffff) {
    if (!MAT.prop.has(tint)) MAT.prop.set(tint, new THREE.MeshStandardMaterial({ vertexColors: true, color: tint }));
    return MAT.prop.get(tint);
  }
  function propMesh(name, tint, size) {
    const src = ASSET.props[name]; if (!src) return null;
    const m = src.clone(true), mat = propMat(tint);
    m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); m.scale.setScalar(size);
    m.traverse(o => { if (o.isMesh) { o.material = mat; o.castShadow = true; } });
    return m;
  }
  function nameTag(u) {
    const c = document.createElement('canvas'); c.width = 320; c.height = 144;
    const tex = srgbTex(new THREE.CanvasTexture(c));
    // Konstante Bildschirmgröße, damit Namen und Lebenspunkte auch aus der Ferne lesbar bleiben.
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, sizeAttenuation: false }));
    sprite.scale.set(.12, .054, 1); sprite.position.y = 2.5; sprite.renderOrder = 25;
    sprite.userData = { c, tex, hp: null };
    return sprite;
  }
  function drawTag(u, sprite) {
    const d = sprite.userData;
    if (d.hp === u.hp) return;
    d.hp = u.hp;
    const g = d.c.getContext('2d'), col = teamColors[u.team], nm = (u.boss ? '♛ ' : '') + u.name, f = clamp(u.hp / u.maxHp, 0, 1);
    g.clearRect(0, 0, 320, 144); g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 11; g.strokeStyle = '#0b0e0f';
    g.font = '700 54px KK,system-ui,sans-serif'; g.textAlign = 'left'; const hp = String(Math.max(0, Math.ceil(u.hp))), w = g.measureText(nm + ' ').width, x = 160 - (w + g.measureText(hp).width) / 2;
    g.strokeText(nm, x, 62); g.fillStyle = '#ffffff'; g.fillText(nm, x, 62); g.strokeText(hp, x + w, 62); g.fillStyle = col; g.fillText(hp, x + w, 62);
    g.fillStyle = '#0b0e0f'; g.fillRect(70, 98, 180, 24); g.fillStyle = col; g.fillRect(75, 103, 170 * f, 14);
    d.tex.needsUpdate = true;
  }
  // ---------- 3D-Modelle ----------
  function loadAssets(onProgress) {
    if (!THREE.GLTFLoader) return Promise.resolve(false);
    const loader = new THREE.GLTFLoader(), names = FIG_TEAM[0].slice(0, 4).concat(FIG_TEAM[1].slice(0, 4)), rest = FIG_TEAM[0].slice(4).concat(FIG_TEAM[1].slice(4));
    let done = 0;
    const total = names.length + 3, step = () => onProgress && onProgress(++done / total);
    const load = url => new Promise((res, rej) => loader.load(url, g => { step(); res(g); }, undefined, rej));
    const fig = n => load('models/fig/' + n + '.glb').then(g => { ASSET.fig[n] = prepFigure(g, n); });
    const jobs = names.map(fig);
    jobs.push(load('models/fig/bewegung.glb').then(g => { ASSET.clips = Object.fromEntries(g.animations.map(c => [c.name, c])); }));
    // Die Figuren 5 bis 8 laden nach; bis dahin springen die vorderen ein
    Promise.all(jobs).then(() => { onProgress = null; return Promise.all(rest.map(fig)); }).catch(e => console.warn('Figuren fehlen', e));
    jobs.push(load('models/props.glb').then(g => {
      g.scene.updateMatrixWorld(true);
      g.scene.traverse(o => { if (o.geometry) { o.geometry.userData.shared = true; linearVertexColors(o.geometry); } const m = /^p:?(tree|pine|round|crooked|rocks?|barrel|chest|pinefall)$/.exec(o.name || ''); if (m) ASSET.props[m[1]] = o; });   // GLTFLoader entfernt den Doppelpunkt aus „p:<name>“
    }));
    jobs.push(load('models/natur.glb').then(g => {
      g.scene.updateMatrixWorld(true);
      for (const n of g.scene.children) {
        n.traverse(o => { if (!o.isMesh) return; o.geometry.userData.shared = true; const leaf = o.material.alphaTest > 0; o.castShadow = true; o.receiveShadow = !leaf; o.material.side = leaf ? THREE.DoubleSide : THREE.FrontSide;
          if (leaf) { o.material.alphaTest = .4; o.material.envMapIntensity = 1.3; o.material.onBeforeCompile = leafShader; leafNormals(o.geometry); o.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: o.material.map, alphaTest: .4 }); } });
        const box = new THREE.Box3().setFromObject(n); ASSET.nature[n.name.replace(/^p_/, '')] = { root: n, h: box.max.y - box.min.y || 1, w: Math.max(box.max.x - box.min.x, box.max.z - box.min.z) || 1, y: box.min.y };
      }
    }).catch(e => { console.warn('Natur-Modelle fehlen', e); step(); }));
    const timeout = new Promise(res => setTimeout(() => res('timeout'), 15000));
    return Promise.race([Promise.all(jobs).then(() => true), timeout]).then(ok => { ASSET.ready = ok === true && names.every(n => ASSET.fig[n]); return ASSET.ready; }).catch(() => false);
  }
  function leafShader(sh) { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 geometryNormal = normal;'); }
  // Blattkarten wie eine runde Krone beleuchten, sonst wirken abgewandte Karten schwarz
  function leafNormals(geo) {
    const p = geo.attributes.position, b = new THREE.Box3(), c0 = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) b.expandByPoint(c0.set(p.getX(i), p.getY(i), p.getZ(i)));
    const c = b.getCenter(new THREE.Vector3()), out = new Float32Array(p.count * 3), v = new THREE.Vector3(), h = b.max.y - b.min.y || 1;
    for (let i = 0; i < p.count; i++) { v.set(p.getX(i) - c.x, p.getY(i) - b.min.y + h * .35, p.getZ(i) - c.z).normalize(); out[i * 3] = v.x; out[i * 3 + 1] = v.y; out[i * 3 + 2] = v.z; }
    geo.setAttribute('normal', new THREE.BufferAttribute(out, 3));
  }
  // props.glb speichert Vertexfarben als sRGB → einmal in den linearen Farbraum umrechnen
  function linearVertexColors(geo) {
    const a = geo.attributes.color; if (!a || geo.userData.lin) return;
    const out = new Float32Array(a.count * 3), c = new THREE.Color(), q = a.normalized ? 1 / (a.array instanceof Uint16Array ? 65535 : 255) : 1;
    for (let i = 0; i < a.count; i++) { c.setRGB(a.getX(i) * q, a.getY(i) * q, a.getZ(i) * q).convertSRGBToLinear(); out[i * 3] = c.r; out[i * 3 + 1] = c.g; out[i * 3 + 2] = c.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(out, 3)); geo.userData.lin = true;
  }
  const FIG_SIZE = { technikerin: 1.12, raumfahrerin: 1.12, neonlaeufer: 1.1, robin: 1.06, samurai: 1.14, zugriff: 1.1, schattenmagier: 1.08 };
  const FIG_H = 1.85, HEAD = 1.28;   // etwas größerer Kopf: aus der Spielkamera besser zu erkennen
  // Lichtkante an der Silhouette: hebt die Figuren vom Gelände ab, auch im Gegenlicht
  function figRim(sh) {
    sh.fragmentShader = sh.fragmentShader.replace('gl_FragColor = vec4( outgoingLight', 'float rim = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.6);\n\toutgoingLight += (diffuseColor.rgb * .7 + .1) * rim * (.45 + .55 * saturate(normal.y + .4)) + diffuseColor.rgb * .1;\n\tgl_FragColor = vec4( outgoingLight');
  }
  function prepFigure(g, id) {
    const root = g.scene;
    root.traverse(o => {
      if (!o.isMesh) return;
      o.castShadow = true; o.frustumCulled = false; o.geometry.userData.shared = true;
      const m = o.material; m.skinning = true; m.envMapIntensity = 1; if (m.map) m.map.anisotropy = 4;
      if (id === 'raumfahrerin') { m.metalness = .05; m.roughness = .6; m.metalnessMap = null; m.color.setRGB(1.9, .42, .05); }   // Raumanzug in Signalorange
      if (m.transparent) { m.transparent = false; m.alphaTest = .5; }
      if (!m.map && m.color.r + m.color.g + m.color.b < .08) m.color.setRGB(.045, .055, .065);
      m.onBeforeCompile = figRim;
    });
    return { root, size: FIG_SIZE[id] || 1 };
  }
  // Wie SkeletonUtils.clone: Kopie mit eigenem Skelett, damit jede Figur eigene Bewegungen hat.
  function cloneSkinned(src) {
    const clone = src.clone(true), map = new Map(), pairs = [];
    (function walk(a, b) { map.set(a, b); pairs.push([a, b]); for (let i = 0; i < a.children.length; i++) walk(a.children[i], b.children[i]); })(src, clone);
    for (const [a, b] of pairs) if (b.isSkinnedMesh) { b.skeleton = new THREE.Skeleton(a.skeleton.bones.map(x => map.get(x)), a.skeleton.boneInverses); b.bind(b.skeleton, a.bindMatrix); }
    return clone;
  }
  function figureFor(u) {
    if (!ASSET.ready) return null;
    const list = FIG_TEAM[u.team], idx = S.units.filter(v => v.team === u.team).indexOf(u);
    const i = idx < 0 ? 0 : idx, f = ASSET.fig[list[i % list.length]] || ASSET.fig[list[i % 4]];
    if (!f) return null;
    const model = cloneSkinned(f.root), bones = {};
    model.traverse(o => { if (o.isBone) bones[o.name] = o; });
    model.scale.setScalar(FIG_H / 1.8 * f.size); model.rotation.y = Math.PI;
    if (bones.Head) bones.Head.scale.setScalar(HEAD);
    const mixer = new THREE.AnimationMixer(model), actions = {};
    for (const [n, c] of Object.entries(ASSET.clips)) {
      const a = mixer.clipAction(c);
      if (['death', 'jump', 'hit', 'throw', 'yes'].includes(n)) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; }
      actions[n] = a;
    }
    return { model, mixer, actions, bones, cur: null };
  }
  // Arm nach der Bewegung auf eine Weltrichtung ausrichten (Knochen zeigt zum nächsten Gelenk)
  const Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3();
  function pointBone(bone, child, dir) {
    if (!bone || !child) return;
    bone.updateWorldMatrix(true, false); child.updateWorldMatrix(false, false);
    V1.setFromMatrixPosition(bone.matrixWorld); V2.setFromMatrixPosition(child.matrixWorld).sub(V1).normalize();
    Q1.setFromUnitVectors(V2, dir); bone.parent.getWorldQuaternion(Q2);
    const inv = Q2.clone().invert();
    bone.quaternion.premultiply(Q2).premultiply(Q1).premultiply(inv);
    bone.updateMatrixWorld(true);
  }
  function playAnim(an, name, fade = .18, speed = 1) {
    const next = an.actions[name] || an.actions.idle; if (!next) return;
    next.timeScale = speed;
    if (an.cur === name) return;
    const prev = an.actions[an.cur];
    next.reset(); next.enabled = true; next.setEffectiveWeight(1); next.play();
    if (prev) prev.crossFadeTo(next, fade, false);
    an.cur = name;
  }
  // Waffen in der Hand: [Griff rechts, Griff links] im Raum der Waffe, Blickrichtung −z
  const HOLD = { launcher: [[.02, -.16, -.3], [-.06, -.14, -.68]], rifle: [[0, -.3, -.34], [-.04, -.26, -.78]], throw: [[.12, .12, -.3], null], hammer: [[.06, -.3, -.42], [-.06, -.42, -.34]], carry: [[.06, -.42, -.42], [-.42, -.42, -.42]] };
  const HELD = { rocket: 'launcher', homing: 'launcher', drill: 'launcher', meteor: 'launcher', napalm: 'launcher', rope: 'rifle', shotgun: 'rifle', rivet: 'rifle', grenade: 'throw', cluster: 'throw', graviton: 'throw', hammer: 'hammer', dynamite: 'carry', mine: 'carry', crawler: 'carry' };
  function heldMesh(kind) {
    const g = new THREE.Group(), type = HELD[kind]; if (!type) return g;
    const add = (geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.x = rx; m.castShadow = true; g.add(m); return m; };
    const accent = { homing: MAT.yellow, drill: MAT.metal, meteor: MAT.ember, napalm: MAT.ember, rivet: MAT.yellow, rope: MAT.yellow }[kind] || MAT.projTip;
    if (type === 'launcher') {
      add(GEO.tube, MAT.gunmetal); add(GEO.pipe, accent, 0, 0, -.62, 1.18, 1.18, .12); add(GEO.pipe, accent, 0, 0, .12, 1.15, 1.15, .08);
      add(GEO.slab, MAT.gunmetal, .02, -.15, -.3, .05, .17, .07, .25); add(GEO.slab, MAT.gunmetal, -.04, -.13, -.66, .05, .13, .06); add(GEO.slab, MAT.gunmetal, -.13, .07, -.4, .05, .07, .2); add(GEO.warhead, accent, 0, 0, -.95);
    } else if (type === 'rifle') {
      const two = kind === 'shotgun'; g.userData.low = true;
      for (const x of two ? [-.032, .032] : [0]) add(GEO.pipe, MAT.gunmetal, x, -.19, -.78, two ? .3 : .5, two ? .3 : .5, .7);
      add(GEO.slab, MAT.gunmetal, 0, -.21, -.36, .09, .13, .36); add(GEO.slab, two ? MAT.wood : accent, 0, -.24, -.8, .1, .07, .26); add(GEO.slab, two ? MAT.wood : MAT.gunmetal, 0, -.25, -.06, .07, .14, .28, -.15); add(GEO.slab, MAT.gunmetal, 0, -.32, -.34, .05, .14, .06, .25);
    } else if (type === 'throw') {
      const c = projMesh(kind); scene.remove(c); c.scale.multiplyScalar(.75); c.position.set(.12, .22, -.3); g.add(c);
    } else if (type === 'hammer') {
      add(GEO.pipe, MAT.wood, 0, -.05, -.5, .3, .3, 1.3, 1.1); add(GEO.slab, MAT.gunmetal, 0, .46, -.76, .24, .26, .5, 0); add(GEO.slab, MAT.yellow, 0, .46, -.76, .25, .27, .1, 0);
    } else if (kind === 'dynamite') add(GEO.dynamite, MAT.dynamite, -.18, -.62, -.5, .7);
    else if (kind === 'mine') add(GEO.mine, MAT.mine, -.18, -.45, -.5, .9);
    else { add(GEO.ball, MAT.metal, -.18, -.38, -.5, 1.3, .6, 1.5); add(GEO.ball, MAT.yellow, -.18, -.34, -.72, .5); }
    return g;
  }
  // Arme greifen die Waffe: Schulter → Ellbogen → Hand, Ellbogen nach unten
  const IKT = new THREE.Vector3(), IKS = new THREE.Vector3(), IKD = new THREE.Vector3(), IKE = new THREE.Vector3(), IKP = new THREE.Vector3();
  function reach(b, side, target) {
    const up = b['upperarm_' + side], lo = b['lowerarm_' + side], ha = b['hand_' + side]; if (!up || !lo || !ha) return;
    up.updateWorldMatrix(true, false); lo.updateWorldMatrix(false, false); ha.updateWorldMatrix(false, false);
    IKS.setFromMatrixPosition(up.matrixWorld); IKE.setFromMatrixPosition(lo.matrixWorld); IKP.setFromMatrixPosition(ha.matrixWorld);
    const a = IKS.distanceTo(IKE), c = IKE.distanceTo(IKP);
    IKD.subVectors(target, IKS); const d = clamp(IKD.length(), Math.abs(a - c) + .02, (a + c) * .995); IKD.normalize();
    const along = (a * a - c * c + d * d) / (2 * d), off = Math.sqrt(Math.max(0, a * a - along * along));
    IKP.set(0, -1, 0).addScaledVector(IKD, IKD.y).normalize();
    IKE.copy(IKD).multiplyScalar(along).addScaledVector(IKP, off);
    const hand = IKD.clone().multiplyScalar(d).sub(IKE).normalize();
    pointBone(up, lo, IKE.clone().normalize()); pointBone(lo, ha, hand);
  }
  function holdWeapon(b, an) {
    const d = b.userData, g = d.gun, type = HELD[S.weapon];
    if (d.held !== S.weapon) { while (g.children.length) g.remove(g.children[0]); g.add(heldMesh(S.weapon)); d.held = S.weapon; }
    g.rotation.x = type === 'carry' ? 0 : S.angle * Math.PI / 180;
    if (!type || !an) return;
    g.updateWorldMatrix(true, false);
    HOLD[type].forEach((p, i) => { if (p) reach(an.bones, i ? 'l' : 'r', IKT.set(p[0], p[1], p[2]).applyMatrix4(g.matrixWorld)); });
  }
  function makeUnit(u) {
    const g = new THREE.Group(), body = new THREE.Group(), fig = figureFor(u);
    if (fig) body.add(fig.model);
    else {
      for (const [y, z, s] of [[.38, .2, 1], [.72, .05, .98], [1.02, -.04, .95]]) {
        const m = new THREE.Mesh(GEO.body, MAT.skin); m.position.set(0, y, z); m.scale.set(s, .78, s); m.castShadow = true; body.add(m);
      }
      const head = new THREE.Mesh(GEO.head, MAT.skin); head.position.set(0, 1.42, -.1); head.castShadow = true; body.add(head);
      const band = new THREE.Mesh(GEO.band, MAT.team[u.team]); band.position.set(0, 1.62, -.1); band.rotation.x = Math.PI / 2; body.add(band);
      for (const dx of [-.17, .17]) {
        const eye = new THREE.Mesh(GEO.eye, MAT.white); eye.position.set(dx, 1.5, -.46); eye.scale.z = .7; body.add(eye);
        const pupil = new THREE.Mesh(GEO.pupil, MAT.black); pupil.position.set(dx, 1.5, -.56); body.add(pupil);
      }
    }
    const ring = new THREE.Mesh(GEO.ring, MAT.teamRing[u.team]); ring.position.y = .06; ring.scale.setScalar(.78); ring.renderOrder = 2;
    const gun = new THREE.Group(); gun.position.set(.2, 1.42, -.06); body.add(gun);
    const grave = new THREE.Group();
    grave.add(new THREE.Mesh(GEO.grave, MAT.stone), new THREE.Mesh(GEO.cross, MAT.stone)); grave.visible = false;
    const tag = nameTag(u);
    g.add(body, ring, grave, tag);
    g.userData = { body, gun, grave, tag, ring, anim: fig, lx: u.x, lz: u.z, deadAt: 0 };
    scene.add(g); return g;
  }
  function syncBodies() {
    for (const b of bodies) { scene.remove(b); if (b.userData.anim) b.userData.anim.mixer.stopAllAction(); }
    bodies = S.units.map(makeUnit);
  }
  function cue(u, name, ms = 900) { u.cue = name; u.cueUntil = performance.now() + ms; }
  function updateBodies(time, dt) {
    S.units.forEach((u, i) => {
      const b = bodies[i]; if (!b) return;
      const d = b.userData, an = d.anim;
      b.visible = !u.drowned;
      if (u.dead && !d.deadAt) d.deadAt = time;
      if (!u.dead) d.deadAt = 0;
      const showBody = !u.dead || (an && time - d.deadAt < 750);
      d.body.visible = showBody; d.grave.visible = u.dead && !u.drowned && !showBody; d.tag.visible = !u.dead && S.phase !== 'menu';
      b.position.set(u.x, u.y, u.z);
      d.body.rotation.y = -u.face * Math.PI / 180;
      const isActive = i === S.current && active;
      d.ring.visible = !u.dead;
      d.ring.material = isActive ? MAT.activeRing : MAT.teamRing[u.team];
      if (isActive) d.ring.scale.setScalar(.78 + Math.sin(time * .008) * .08); else d.ring.scale.setScalar(.7);
      d.gun.visible = isActive && !u.dead && (S.phase === 'aim') && !u.air;
      if (!an) { d.body.scale.y = isActive && !u.air ? 1 + Math.sin(time * .006) * .03 : 1; }
      else {
        const moved = Math.hypot(u.x - d.lx, u.z - d.lz) / Math.max(dt, 1e-3); d.lx = u.x; d.lz = u.z;
        d.speed = (d.speed || 0) * .8 + moved * .2;
        let want = 'idle', speed = 1;
        if (u.dead || (!alive(u) && !u.drowned)) want = 'death';
        else if (u.cue && performance.now() < u.cueUntil) want = u.cue;
        else if (celebrate && celebrate.team === u.team) want = 'dance';
        else if (u.air) want = 'jump';
        else if (d.speed > .4) { want = 'walk'; speed = clamp(d.speed / 2.2, .6, 1.6); }
        playAnim(an, want, want === 'hit' ? .08 : .18, speed);
        if (dt > 0 && (b.visible && d.body.visible)) an.mixer.update(dt);
      }
      if (d.gun.visible) holdWeapon(b, an);
      if (!u.dead) drawTag(u, d.tag);
    });
  }
  function itemMesh(it) {
    const g = new THREE.Group();
    const real = it.t === 'crate' && it.kind !== 'health' ? nature('kiste', 1, BONUS[it.kind] ? 0x9ac4ff : 0) : null;
    const kenney = real || ASSET.ready && (it.t === 'crate' && it.kind !== 'health' ? propMesh('chest', BONUS[it.kind] ? 0x8fb8ff : 0xffffff, 2) : null);
    if (kenney) {
      g.add(kenney);
      if (it.t === 'crate') { const chute = new THREE.Mesh(GEO.chute, MAT.chute); chute.position.y = 2.6; g.add(chute); g.userData.chute = chute; }
    } else if (it.t === 'barrel') {
      const m = new THREE.Mesh(GEO.barrel, MAT.barrel); m.castShadow = true; g.add(m);
      for (const y of [.56]) { const b = new THREE.Mesh(GEO.band2, MAT.yellow); b.position.y = y; g.add(b); }
    } else if (it.t === 'mine') {
      g.add(new THREE.Mesh(GEO.mine, MAT.mine));
      const l = new THREE.Mesh(GEO.light, MAT.mineLight); l.position.y = .24; g.add(l); g.userData.light = l;
    } else if (it.t === 'crate') {
      const m = new THREE.Mesh(GEO.crate, it.kind === 'health' ? MAT.health : MAT.crate); m.castShadow = true; g.add(m);
      if (it.kind === 'health') for (const [w, h] of [[.7, .2], [.2, .7]]) { const c = new THREE.Mesh(new THREE.BoxGeometry(w, h, 1.02), MAT.cross); c.position.y = .5; g.add(c); }
      else { const c = new THREE.Mesh(new THREE.BoxGeometry(1.02, .18, 1.02), BONUS[it.kind] ? MAT.voidGlow : MAT.yellow); c.position.y = .5; g.add(c); }
      const chute = new THREE.Mesh(GEO.chute, MAT.chute); chute.position.y = 2.6; g.add(chute); g.userData.chute = chute;
    } else if (it.t === 'dynamite') {
      g.add(new THREE.Mesh(GEO.dynamite, MAT.dynamite));
      const l = new THREE.Mesh(GEO.light, MAT.yellow); l.position.y = .78; g.add(l); g.userData.light = l;
    } else if (it.t === 'fire') {
      const f = new THREE.Sprite(MAT.flame); f.position.y = .55; f.scale.set(1.1, 1.4, 1); g.add(f); g.userData.flame = f;
    }
    scene.add(g); itemMeshes.set(it, g); return g;
  }
  function syncItems() {
    for (const m of itemMeshes.values()) scene.remove(m);
    itemMeshes.clear();
    for (const it of S.items) itemMesh(it);
  }
  function removeItem(it) {
    const i = S.items.indexOf(it); if (i >= 0) S.items.splice(i, 1);
    const m = itemMeshes.get(it); if (m) { scene.remove(m); m.traverse(o => { if (o.geometry && !o.geometry.userData.shared && !Object.values(GEO).includes(o.geometry)) o.geometry.dispose(); }); }
    itemMeshes.delete(it);
  }

  // ---------- Effekte ----------
  function addParticle(p) { if (particles.length > 260) { const old = particles.shift(); scene.remove(old.mesh); old.own && old.mesh.material.dispose(); } particles.push(p); scene.add(p.mesh); }
  function burst(x, y, z, r, color) {
    // Feuerball aus weichen, leuchtenden Ballen statt einer harten Kugel
    for (let i = 0, k = r > 1.2 ? 7 : 2; i < k; i++) {
      const f = new THREE.Sprite(MAT.flame.clone()), q = r * .42; f.material.rotation = rand(0, 6.28); if (i) f.material.color.setHex(color); f.position.set(x + rand(-q, q), y + rand(0, q * 1.3), z + rand(-q, q));
      addParticle({ mesh: f, own: true, life: rand(.3, .6), max: .6, sprite: true, base: r * rand(.9, 1.5), vx: rand(-1, 1) * r * .4, vy: rand(.5, 2), vz: rand(-1, 1) * r * .4 });
    }
    // Lichtblitz, Glühen und Druckwelle
    if (r > 1.2) {
      flashLight.color.setHex(color); flashLight.position.set(x, y + 1, z); flashLight.intensity = Math.min(9, 2 + r * 1.6); flashLight.distance = r * 6;
      const glow = new THREE.Sprite(MAT.glow.clone()); glow.material.color.setHex(color); glow.position.set(x, y + .3, z); glow.scale.setScalar(r * 2);
      addParticle({ mesh: glow, own: true, life: .5, max: .5, sprite: true, base: r * 2.2, vx: 0, vy: 0, vz: 0 });
      const wave = new THREE.Mesh(GEO.ring, MAT.wave.clone()); wave.position.set(x, Math.max(y - .2, height(x, z)) + .15, z); wave.scale.setScalar(.4);
      addParticle({ mesh: wave, own: true, life: .45, max: .45, wave: true, grow: r * 1.6 });
      for (let i = 0; i < Math.min(10, 3 + r * 1.5); i++) {
        const e = new THREE.Sprite(MAT.puff.clone()); e.position.set(x, y + .2, z); e.scale.setScalar(.25);
        addParticle({ mesh: e, own: true, vx: rand(-7, 7), vy: rand(4, 12), vz: rand(-7, 7), life: rand(.5, 1), max: 1, sprite: true, debris: true, base: .3 });
      }
    }
    const n = Math.min(14, 5 + r * 2);
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(GEO.debris, MAT.debris); m.position.set(x, y + .2, z);
      addParticle({ mesh: m, vx: rand(-6, 6), vy: rand(3, 10), vz: rand(-6, 6), life: rand(.6, 1.1), max: 1, debris: true });
    }
    for (let i = 0; i < Math.min(8, 2 + r * 1.5); i++) {
      const m = new THREE.Sprite(MAT.smoke.clone()); m.material.color.setHex(S.world === 'snow' ? 0xc8d4da : 0x5a5652); m.material.rotation = rand(0, 6.28);
      m.position.set(x + rand(-.5, .5) * r * .4, y + rand(0, .6), z + rand(-.5, .5) * r * .4); m.scale.setScalar(r * .25);
      addParticle({ mesh: m, own: true, vx: rand(-1, 1), vy: rand(1.2, 2.6), vz: rand(-1, 1), life: rand(1, 1.6), max: 1.6, smoke: true, base: r * .25 });
    }
  }
  function splash(x, z, big = 1) {
    const color = worlds[S.world].lava ? 0xffa040 : 0xe9f8ff;
    for (let i = 0; i < 10 * big; i++) {
      const m = new THREE.Mesh(GEO.debris, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: .9 }));
      m.position.set(x, S.water + .1, z);
      addParticle({ mesh: m, own: true, vx: rand(-2, 2), vy: rand(4, 8), vz: rand(-2, 2), life: rand(.5, .9), max: .9, debris: true });
    }
    noiseSound(.35, .05, 1400);
  }
  function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]; p.life -= dt;
      if (p.wave) { const k = 1 - p.life / p.max; p.mesh.scale.setScalar(.4 + p.grow * k); p.mesh.material.opacity = (1 - k) * .8; }
      else {
        if (p.debris) p.vy -= 16 * dt;
        p.mesh.position.x += p.vx * dt; p.mesh.position.y += p.vy * dt; p.mesh.position.z += p.vz * dt;
        if (p.debris) p.mesh.rotation.x += dt * 8;
        if (p.smoke) { p.mesh.scale.setScalar(p.base * 2.6 * (1 + (p.max - p.life))); p.mesh.material.opacity = Math.max(0, p.life / p.max) * .6; }
        if (p.sprite) { const k = Math.max(0, p.life / p.max); p.mesh.scale.setScalar(p.base * (.6 + k * .6)); p.mesh.material.opacity = k; }
      }
      if (p.life <= 0) { scene.remove(p.mesh); if (p.own) p.mesh.material.dispose(); particles.splice(i, 1); }
    }
  }

  // ---------- Explosionen & Schaden ----------
  function hurt(u, amount) {
    if (!alive(u) || amount <= 0) return 0;
    amount = Math.min(Math.ceil(u.hp), Math.round(amount));
    u.hp = Math.max(0, u.hp - amount);
    damageNumber(u, amount); hudDirty = true; cue(u, 'hit', 650);
    if (u === S.units[S.current]) hurtActive = true;
    return amount;
  }
  function explode(x, y, z, r, dmg, opts = {}) {
    const attacker = S.units[S.current];
    crater(x, y, z, r * (opts.crater ?? .85));
    const w = worlds[S.world];
    burst(x, y, z, r, opts.color || (w.lava ? 0xff6a2b : S.world === 'snow' ? 0xbfefff : 0xffa35c));
    boomSound(r);
    shake = Math.min(.9, .15 + r * .08);
    if (performance.now() - lastFlash > 250 && r > 2) { const f = $('impactFlash'); f.classList.remove('active'); void f.offsetWidth; f.classList.add('active'); lastFlash = performance.now(); }
    if (navigator.vibrate && r > 2 && inputMode === 'touch') try { navigator.vibrate(Math.min(120, 20 + r * 12)); } catch (_) {}
    rumble(Math.min(1, .25 + r * .12), Math.min(1, .4 + r * .1), Math.min(420, 120 + r * 50));
    lastBlast = { x, y, z, at: gameTime };
    let biggest = null, biggestAmount = 0, enemyHit = false;
    for (const u of S.units) {
      if (u.dead) continue;
      const cx = u.x - x, cy = u.y + .8 - y, cz = u.z - z, d = Math.hypot(cx, cy, cz);
      if (d >= r + .6) continue;
      const f = 1 - d / (r + .6);
      const amount = hurt(u, Math.max(1, dmg * f * (S.dmgMul || 1)));
      if (amount > biggestAmount) { biggest = u; biggestAmount = amount; }
      if (amount && attacker && u.team !== attacker.team) enemyHit = true;
      actionDamage += amount;
      const len = Math.max(.3, Math.hypot(cx, cz)), push = (1.6 + dmg * .085) * f * (opts.push ?? 1);
      u.vx += cx / len * push; u.vz += cz / len * push; u.vy = Math.max(u.vy, 2 + push * .65);
      u.air = true; u.y += .05;
    }
    if (biggest && biggestAmount >= 5 && alive(biggest)) say(biggest, 'hurt');
    if (enemyHit && attacker && Math.random() < .5) setTimeout(() => say(attacker, 'hit'), 600);
    for (const it of S.items.slice()) {
      const d = Math.hypot(it.x - x, it.y + .4 - y, it.z - z);
      if (d >= r + .7) continue;
      if (it.t === 'barrel' || it.t === 'mine' || it.t === 'dynamite') { if (it.fuse == null || it.fuse > .15) it.fuse = it.t === 'barrel' ? .2 : .12; it.arm = 0; }
      else if (it.t === 'crate') { burst(it.x, it.y + .5, it.z, 1, 0xffd36b); removeItem(it); }
    }
    for (let i = deco.length - 1; i >= 0; i--) {
      const d = deco[i];
      if (Math.hypot(d.position.x - x, d.position.z - z) < r * .8 + d.userData.r) { scene.remove(d); deco.splice(i, 1); }
      else if (Math.hypot(d.position.x - x, d.position.z - z) < r + 3) d.position.y = height(d.position.x, d.position.z) - .05;
    }
    trimGrass(x, z, r * .9);
    hudDirty = true;
  }

  // ---------- Geschosse ----------
  function projMesh(kind) {
    const g = new THREE.Group();
    if (kind === 'rocket' || kind === 'homing' || kind === 'drill' || kind === 'airbomb') {
      g.add(new THREE.Mesh(GEO.rocket, MAT.proj), new THREE.Mesh(GEO.tip, kind === 'homing' ? MAT.yellow : MAT.projTip));
    } else if (kind === 'meteor' || kind === 'meteorlet') {
      const m = new THREE.Mesh(GEO.meteor, MAT.ember); m.scale.setScalar(kind === 'meteorlet' ? .55 : 1); g.add(m);
    } else if (kind === 'graviton') {
      const core = new THREE.Mesh(GEO.ball, MAT.void); core.scale.setScalar(1.25);
      const ring = new THREE.Mesh(GEO.halo, MAT.voidGlow); ring.rotation.x = Math.PI / 2; g.add(core, ring); g.userData.spin = ring;
    } else if (kind === 'napalm') {
      const m = new THREE.Mesh(GEO.rocket, MAT.napalm); m.scale.set(1.4, .8, 1.4); g.add(m, new THREE.Mesh(GEO.tip, MAT.ember));
    } else {
      const m = new THREE.Mesh(GEO.ball, kind === 'cluster' ? MAT.projTip : MAT.proj);
      if (kind === 'bomblet') m.scale.setScalar(.6);
      g.add(m);
    }
    scene.add(g); return g;
  }
  function spawnProjectile(kind, x, y, z, vx, vy, vz, extra = {}) {
    const p = { kind, x, y, z, vx, vy, vz, age: 0, rest: false, owner: S.current, trail: 0, ...extra };
    p.mesh = projMesh(kind); p.mesh.position.set(x, y, z);
    projectiles.push(p); return p;
  }
  // Gemeinsamer Physikschritt für echte Geschosse und die Vorausberechnung der KI.
  function stepProjectile(p, dt) {
    const spec = PROJ[p.kind];
    p.age += dt;
    if (spec.fuse && p.age >= spec.fuse) return 'fuse';
    if (p.age > 12) return 'impact';
    if (p.rest) { if (p.y > height(p.x, p.z) + .05) p.rest = false; else return null; }
    if (spec.homing && p.age > .55 && p.tx != null) {
      const sp = Math.hypot(p.vx, p.vy, p.vz), dx = p.tx - p.x, dy = p.ty + .6 - p.y, dz = p.tz - p.z, l = Math.hypot(dx, dy, dz) || 1, k = Math.min(1, dt * 3.2);
      const s = Math.max(sp, 16);
      p.vx += (dx / l * s - p.vx) * k; p.vy += (dy / l * s - p.vy) * k; p.vz += (dz / l * s - p.vz) * k;
    } else {
      if (spec.wind) p.vx += S.wind * WIND * dt;
      p.vy -= G_PROJ * (S.grav || 1) * gravOf() * dt;
    }
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (p.y < S.water) return 'water';
    if (Math.abs(p.x) > HALF + 14 || Math.abs(p.z) > HALF + 14) return 'out';
    const g = height(p.x, p.z);
    if (p.y <= g) {
      if (spec.bounce) {
        const n = terrainNormal(p.x, p.z), vn = p.vx * n.x + p.vy * n.y + p.vz * n.z;
        p.y = g + .03;
        if (vn < 0) { const k = (1 + spec.bounce) * vn; p.vx -= k * n.x; p.vy -= k * n.y; p.vz -= k * n.z; p.vx *= .75; p.vz *= .75; }
        if (Math.hypot(p.vx, p.vy, p.vz) < 1.1) { p.vx = p.vy = p.vz = 0; p.rest = true; }
        return null;
      }
      return 'impact';
    }
    if (spec.impact) {
      for (let i = 0; i < S.units.length; i++) {
        const u = S.units[i];
        if (u.dead || (i === p.owner && p.age < .35)) continue;
        if (Math.hypot(u.x - p.x, u.y + .8 - p.y, u.z - p.z) < .85) return 'impact';
      }
      for (const it of S.items) if (it.t === 'barrel' && Math.hypot(it.x - p.x, it.y + .55 - p.y, it.z - p.z) < .75) return 'impact';
    }
    return null;
  }
  function removeProjectile(p) {
    const i = projectiles.indexOf(p); if (i >= 0) projectiles.splice(i, 1);
    scene.remove(p.mesh);
  }
  function detonate(p) {
    const spec = PROJ[p.kind];
    removeProjectile(p);
    if (spec.graviton) {
      // Eigenes Prinzip: der Kern saugt Kommandos und Gegenstände an, dann folgt die Druckwelle.
      const y = Math.max(p.y, height(p.x, p.z)) + .3, ghost = projMesh('graviton'); ghost.position.set(p.x, y, p.z);
      const swirl = new THREE.Mesh(GEO.ring, MAT.voidGlow.clone()); swirl.position.set(p.x, y, p.z); swirl.scale.setScalar(spec.r * 1.6); scene.add(swirl); transient.push(ghost, swirl);
      sound(90, 1.1, 'sine', .05); noiseSound(1, .03, 260);
      announce('Gravitonkern kollabiert …', 1200);
      for (let i = 1; i <= 6; i++) later(i * .13, () => {
        swirl.scale.setScalar(spec.r * 1.6 * (1 - i / 7)); swirl.rotation.y += .8; ghost.scale.setScalar(1 + i * .12);
        for (const u of S.units) {
          if (u.dead) continue;
          const dx = p.x - u.x, dz = p.z - u.z, d = Math.hypot(dx, dz);
          if (d < spec.r * 1.5 && d > .6) { u.vx += dx / d * 1.6; u.vz += dz / d * 1.6; u.vy = Math.max(u.vy, 1.4); u.air = true; u.y += .03; }
        }
      });
      later(.95, () => { scene.remove(ghost); scene.remove(swirl); swirl.material.dispose(); explode(p.x, y, p.z, spec.r, spec.dmg, { push: 1.25, color: 0xc8a2ff }); });
      return;
    }
    if (spec.drill) {
      const sp = Math.hypot(p.vx, p.vy, p.vz) || 1, dx = p.vx / sp, dy = Math.min(-.35, p.vy / sp), dz = p.vz / sp;
      for (let i = 1; i <= 5; i++) later(i * .14, () => { crater(p.x + dx * i * .9, p.y + dy * i * .9, p.z + dz * i * .9, 1.5); noiseSound(.12, .04, 300); });
      later(.85, () => explode(p.x + dx * 5, p.y + dy * 5, p.z + dz * 5, spec.r, spec.dmg));
      return;
    }
    explode(p.x, Math.max(p.y, height(p.x, p.z) + .1), p.z, spec.r, spec.dmg, spec.split === 'meteorlet' ? { color: 0xff7a2a } : {});
    if (spec.fire) spreadFire(p.x, p.z, 7, 2.6);
    const parts = spec.split === 'meteorlet' ? 6 : 5;
    if (spec.split) for (let i = 0; i < parts; i++) {
      const a = i / parts * Math.PI * 2 + rand(-.3, .3), s = spec.split === 'meteorlet' ? rand(3.5, 6.5) : rand(2.5, 5);
      spawnProjectile(spec.split, p.x, Math.max(p.y, height(p.x, p.z)) + .4, p.z, Math.cos(a) * s, rand(7, 11), Math.sin(a) * s, { owner: -1 });
    }
  }
  function updateProjectiles(dt) {
    for (const p of projectiles.slice()) {
      const r = stepProjectile(p, dt);
      if (r === 'fuse' || r === 'impact') detonate(p);
      else if (r === 'water') { splash(p.x, p.z); removeProjectile(p); }
      else if (r === 'out') removeProjectile(p);
    }
  }
  function drawProjectiles(dt) {
    for (const p of projectiles) {
      p.mesh.position.set(p.x, p.y, p.z);
      const sp = Math.hypot(p.vx, p.vy, p.vz);
      if (sp > .5) p.mesh.quaternion.setFromUnitVectors(UP, TMP.set(p.vx / sp, p.vy / sp, p.vz / sp));
      if (CHARGE.has(p.kind) || p.kind === 'airbomb') {
        p.trail += dt;
        if (p.trail > .07 && sp > 2) {
          p.trail = 0;
          const m = new THREE.Sprite(MAT.smoke.clone());
          m.position.set(p.x, p.y, p.z); m.scale.setScalar(.25);
          addParticle({ mesh: m, own: true, vx: 0, vy: .4, vz: 0, life: .6, max: .6, smoke: true, base: .25 });
        }
      }
    }
  }
  function later(sec, fn) { const id = matchId; events.push({ at: gameTime + sec, fn: () => { if (id === matchId) fn(); } }); }
  function runEvents() {
    if (!events.length) return;
    const due = events.filter(e => e.at <= gameTime);
    if (!due.length) return;
    events = events.filter(e => e.at > gameTime);
    for (const e of due) e.fn();
  }

  // ---------- Kommandos, Krabbelbot, Gegenstände ----------
  function bodyPhysics(b, dt, isUnit) {
    // Freier Fall mit Wandkollision; Rückgabe: Aufprallgeschwindigkeit bei Landung.
    b.vy -= G_UNIT * (S.grav || 1) * gravOf() * dt;
    const nx = b.x + b.vx * dt, nz = b.z + b.vz * dt, ny = b.y + b.vy * dt;
    const gNew = height(nx, nz);
    if (gNew > ny + .7 && gNew > b.y + .3) { b.vx *= -.25; b.vz *= -.25; b.y = ny; }
    else { b.x = clamp(nx, -HALF - 6, HALF + 6); b.z = clamp(nz, -HALF - 6, HALF + 6); b.y = ny; }
    const g = height(b.x, b.z);
    if (b.y <= g) {
      const impact = -b.vy;
      b.y = g;
      const n = terrainNormal(b.x, b.z), hs = Math.hypot(b.vx, b.vz);
      // Steilhang: abrutschen, aber nach einigen Versuchen sicher liegen bleiben.
      if (n.y < .62 && isUnit && (b.slides = (b.slides || 0) + 1) < 10) { b.vx = n.x * 2 + b.vx * .4; b.vz = n.z * 2 + b.vz * .4; b.vy = .5; b.y = g + .04; return 0; }
      if (impact > 9 && hs > 2 && (b.slides = (b.slides || 0) + 1) < 10) { b.vy = impact * .25; b.vx *= .45; b.vz *= .45; b.y = g + .02; return impact; }
      b.vx = b.vz = b.vy = 0; b.air = false; b.slides = 0; return impact;
    }
    return 0;
  }
  function updateUnits(dt) {
    for (const u of S.units) {
      if (u.drowned) continue;
      if (!u.air && u.y > height(u.x, u.z) + .08) { u.air = true; u.vy = 0; }
      if (u.air && u.jet > 0) {
        u.jet = Math.max(0, u.jet - dt * (thrustHeld ? 1 : .35));
        if (thrustHeld && u.jet > 0) { u.vy = Math.min(7, u.vy + 30 * dt); if (Math.random() < .5) jetPuff(u); }
        u.vx *= 1 - dt * 1.5; u.vz *= 1 - dt * 1.5;
      }
      if (u.air && u.glide && u.vy < -2.4) {
        u.glide.open = true; u.vy = -2.4; u.vx += (S.wind * WIND * 1.6 - u.vx * .4) * dt; u.vz -= u.vz * .4 * dt;
      }
      if (u.air) {
        const rope = u.rope;
        const impact = bodyPhysics(u, dt, true);
        if (rope) {
          // Der Haken zieht nach dem Einrasten zügig an, danach bestimmt der Spieler die Länge
          rope.age += dt; if (rope.pull > 0 && rope.len > 1.6) { const q = Math.min(rope.pull, 11 * dt); rope.pull -= q; rope.len -= q; }
          // Pendel: Länge halten, Geschwindigkeit nach außen wegnehmen
          const dx = u.x - rope.x, dy = u.y + 1 - rope.y, dz = u.z - rope.z, d = Math.hypot(dx, dy, dz) || 1;
          if (d > rope.len) {
            const nx = dx / d, ny = dy / d, nz = dz / d, k = rope.len / d;
            u.x = rope.x + dx * k; u.y = rope.y + dy * k - 1; u.z = rope.z + dz * k;
            const vr = u.vx * nx + u.vy * ny + u.vz * nz;
            if (vr > 0) { u.vx -= vr * nx; u.vy -= vr * ny; u.vz -= vr * nz; }
            const g = height(u.x, u.z); if (u.y < g) u.y = g + .02;
            u.air = u.y > g + .05;
          }
          if (!u.air) { if (rope.age > .8 && rope.pull <= 0) u.rope = null; else u.air = true; }   // gelandet: Seil lösen
          continue;
        }
        const safe = u.jet > 0 || (u.glide && u.glide.open);
        if (!u.air) { u.jet = 0; if (u.glide && u.glide.open) u.glide = null; }
        if (impact > 10 && !u.dead && !safe && ruleOf('fall')) {
          const dmg = hurt(u, (impact - 10) * 4.5);
          if (dmg) sound(160, .12, 'square', .03);
        }
      } else if (!u.dead) u.y = height(u.x, u.z);
      if (u.y < S.water - .45) drown(u);
    }
  }
  function drown(u) {
    if (u.drowned) return;
    const wasAlive = alive(u);
    u.hp = 0; u.dead = true; u.drowned = true; u.air = false;
    splash(u.x, u.z, 2); hudDirty = true;
    if (wasAlive) { say(u, 'drown'); announce(u.name + ' ist ertrunken!'); }
    if (u === S.units[S.current]) hurtActive = true;
  }
  function walk(u, amount, heading = S.yaw) {
    const yaw = heading * Math.PI / 180, dx = Math.sin(yaw) * amount, dz = -Math.cos(yaw) * amount;
    const nx = u.x + dx, nz = u.z + dz;
    if (Math.abs(nx) > HALF - .5 || Math.abs(nz) > HALF - .5) return;
    const g = height(nx, nz), rise = g - u.y;
    if (rise > Math.abs(amount) * 1.5 + .02) return;
    if (S.items.some(it => it.t === 'barrel' && Math.hypot(it.x - nx, it.z - nz) < .85)) return;
    u.x = nx; u.z = nz;
    if (rise < -.45) { u.air = true; u.vx = dx / Math.max(1e-3, Math.abs(amount)) * 2.4; u.vz = dz / Math.max(1e-3, Math.abs(amount)) * 2.4; u.vy = 0; }
    else u.y = g;
  }
  function jump(back) {
    const u = S.units[S.current];
    if (canMove() && u && u.rope) { releaseRope(true); return; }
    if (!canMove() || !u || u.air) return;
    const yaw = (moveHeading ?? S.yaw) * Math.PI / 180, h = back ? -1.6 : 3.6;   // Sprung in Laufrichtung, im Stand in Blickrichtung
    u.vx = Math.sin(yaw) * h; u.vz = -Math.cos(yaw) * h; u.vy = back ? 9.6 : 6.8; u.air = true; u.y += .05;
    sound(back ? 520 : 420, .12, 'triangle', .03);
  }
  function updateCrawler(dt) {
    const s = crawler; if (!s) return;
    s.age += dt;
    const yaw = s.face * Math.PI / 180, fx = Math.sin(yaw), fz = -Math.cos(yaw);
    if (!s.air) {
      const ahead = height(s.x + fx * .5, s.z + fz * .5);
      if (ahead - s.y > .55 || (s.hop -= dt) < 0) { s.vy = ahead - s.y > .55 ? 7.5 : 4; s.vx = fx * 3.2; s.vz = fz * 3.2; s.air = true; s.hop = rand(.8, 1.6); s.y += .05; if (Math.random() < .5) sound(1900, .05, 'square', .012); }
      else { s.x += fx * 3.2 * dt; s.z += fz * 3.2 * dt; const g = height(s.x, s.z); if (g < s.y - .4) { s.air = true; s.vx = fx * 3.2; s.vz = fz * 3.2; s.vy = 0; } else s.y = g; }
    } else {
      const ox = s.vx, oz = s.vz;
      bodyPhysics(s, dt, false);
      if (Math.sign(ox) !== Math.sign(s.vx) && Math.abs(ox) > .5) s.face += 180;
      if (Math.sign(oz) !== Math.sign(s.vz) && Math.abs(oz) > .5 && Math.abs(ox) <= .5) s.face += 180;
    }
    s.mesh.position.set(s.x, s.y, s.z); s.mesh.rotation.y = -s.face * Math.PI / 180;
    s.mesh.userData.legs.forEach((l, i) => { l.rotation.x = Math.sin(s.age * 22 + i * 2.1) * .5; });
    if (s.y < S.water - .2) { splash(s.x, s.z); scene.remove(s.mesh); crawler = null; announce('Der Krabbelbot schließt kurz.'); return; }
    if (s.age > 7 || s.boom) { scene.remove(s.mesh); crawler = null; explode(s.x, s.y + .4, s.z, 4.5, 70); }
  }
  function spawnCrawler(u) {
    // Krabbelbot: kleiner Metallkäfer mit Leuchtaugen, läuft und klettert über Kanten
    const g = new THREE.Group(), shell = new THREE.Mesh(GEO.shell, MAT.shell);
    shell.position.y = .32; shell.scale.set(1, .7, 1.3); shell.castShadow = true; g.add(shell);
    const belly = new THREE.Mesh(GEO.ball, MAT.metal); belly.position.y = .26; belly.scale.set(1.5, .5, 2); g.add(belly);
    for (const dx of [-.12, .12]) { const e = new THREE.Mesh(GEO.light, MAT.eyeGlow); e.position.set(dx, .36, -.55); g.add(e); }
    const legs = [];
    for (let i = 0; i < 6; i++) {
      const side = i < 3 ? -1 : 1, leg = new THREE.Mesh(GEO.leg, MAT.metal);
      leg.position.set(side * .34, .2, -.25 + (i % 3) * .25); leg.rotation.z = side * .9; g.add(leg); legs.push(leg);
    }
    g.userData.legs = legs;
    scene.add(g);
    const yaw = S.yaw * Math.PI / 180;
    crawler = { x: u.x + Math.sin(yaw) * .8, y: u.y, z: u.z - Math.cos(yaw) * .8, face: S.yaw, vx: 0, vy: 0, vz: 0, air: true, age: 0, hop: 1, mesh: g };
  }
  function spreadFire(x, z, n, r) {
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + rand(-.4, .4), d = i ? rand(.6, r) : 0, fx = x + Math.cos(a) * d, fz = z + Math.sin(a) * d, g = height(fx, fz);
      if (g < S.water + .1) continue;
      const it = { t: 'fire', x: fx, y: g, z: fz, fuse: null, ttl: rand(3.2, 4.6), tick: rand(0, .3) };
      S.items.push(it); itemMesh(it);
    }
    trimGrass(x, z, r + .4, true); noiseSound(.8, .05, 700);
  }
  function updateItems(dt) {
    const blink = Math.sin(gameTime * 18) > 0;
    for (const it of S.items.slice()) {
      const g = height(it.x, it.z), m = itemMeshes.get(it);
      if (it.t === 'crate' && it.y > g + .02) it.y = Math.max(g, it.y - dt * 4);
      else if (it.y > g + .03) { it.vy = (it.vy || 0) - G_UNIT * dt; it.y = Math.max(g, it.y + it.vy * dt); if (it.y === g) it.vy = 0; }
      else { it.y = g; it.vy = 0; }
      if (m) {
        m.position.set(it.x, it.y, it.z);
        if (m.userData.chute) m.userData.chute.visible = it.y > g + .05;
        if (m.userData.light) m.userData.light.visible = it.fuse != null ? blink : it.t === 'mine' ? Math.sin(gameTime * 2) > .6 : true;
      }
      if (it.y < S.water - .3) { removeItem(it); continue; }
      if (it.t === 'fire') {
        it.ttl -= dt; it.tick -= dt;
        if (m) { const k = Math.min(1, it.ttl / 1.2), fl = .85 + Math.sin(gameTime * 23 + it.x * 5) * .15; m.userData.flame.scale.set(1.1 * k * fl, 1.5 * k * (2 - fl), 1); }
        if (it.tick <= 0) {
          it.tick = .5;
          for (const u of S.units) if (alive(u) && Math.hypot(u.x - it.x, u.z - it.z) < 1 && Math.abs(u.y - it.y) < 1.4) { actionDamage += hurt(u, 4 * (S.dmgMul || 1)); }
          for (let i = deco.length - 1; i >= 0; i--) if (Math.hypot(deco[i].position.x - it.x, deco[i].position.z - it.z) < 1.2) { burst(deco[i].position.x, deco[i].position.y + 1, deco[i].position.z, .8, 0xff8a3d); scene.remove(deco[i]); deco.splice(i, 1); }
          for (const o of S.items) if ((o.t === 'barrel' || o.t === 'mine') && o.fuse == null && Math.hypot(o.x - it.x, o.z - it.z) < 1.1) o.fuse = .6;
        }
        if (it.ttl <= 0) removeItem(it);
        continue;
      }
      if (it.t === 'mine' && it.fuse == null) {
        if (it.arm > 0) it.arm -= dt;
        else if (S.units.some(u => !u.dead && Math.hypot(u.x - it.x, u.z - it.z) < 1.5 && Math.abs(u.y - it.y) < 1.4)) { it.fuse = 1.3; sound(1200, .08, 'square', .03); later(.25, () => sound(1200, .08, 'square', .03)); }
      }
      if (it.fuse != null) {
        it.fuse -= dt;
        if (it.fuse <= 0) {
          removeItem(it);
          if (it.t === 'barrel') explode(it.x, it.y + .5, it.z, 3.4, 40, { push: 1.1 });
          else if (it.t === 'mine') explode(it.x, it.y + .2, it.z, 2.7, 45);
          else if (it.t === 'dynamite') explode(it.x, it.y + .3, it.z, 5, 75);
        }
      }
      if (it.t === 'crate' && it.y <= g + .05) {
        const u = S.units[S.current];
        if (u && alive(u) && (S.phase === 'aim' || S.phase === 'retreat') && Math.hypot(u.x - it.x, u.z - it.z) < 1.4 && Math.abs(u.y - it.y) < 1.6) collect(u, it);
      }
    }
  }
  function collect(u, it) {
    removeItem(it);
    sound(880, .12, 'triangle', .04); later(.1, () => sound(1175, .16, 'triangle', .04));
    if (it.kind === 'health') { u.hp = Math.min(u.hp + 25, u.maxHp + 50); announce(u.name + ': +25 Lebenspunkte'); }
    else if (BONUS[it.kind]) {
      if (it.kind === 'x2') S.dmgMul = 2; else if (it.kind === 'lowgrav') S.grav = .45; else if (S.phase === 'aim') S.seconds += 15;
      announce(u.name + ': ' + BONUS[it.kind][1]);
    }
    else { const a = S.ammo[u.team]; if (a[it.kind] >= 0) a[it.kind]++; else if (a[it.kind] == null) a[it.kind] = 1; announce(u.name + ' findet: ' + LABEL[it.kind][2]); }
    say(u, 'crate'); cue(u, 'yes', 1000); hudDirty = true;
  }
  function dropCrate() {
    const mode = ruleOf('crates'), rain = mode === 'rain';
    if (mode === 'none' || S.items.filter(i => i.t === 'crate').length >= (rain ? 10 : 3) || (!rain && Math.random() > .45)) return;
    const p = findSpot(S.units.filter(u => !u.dead), 3); if (!p) return;
    const pool = ['cluster', 'meteor', 'homing', 'airstrike', 'crawler', 'dynamite', 'teleport', 'mine', 'drill', 'hammer', 'graviton', 'napalm', 'rivet', 'quake', 'rope', 'jetpack', 'glider', 'wall'];
    const r = Math.random(), bonus = Object.keys(BONUS);
    const kind = r < .3 ? 'health' : r < .45 ? bonus[Math.floor(Math.random() * bonus.length)] : pool[Math.floor(Math.random() * pool.length)];
    const it = { t: 'crate', x: p.x, y: p.y + 18, z: p.z, fuse: null, kind };
    S.items.push(it); itemMesh(it);
    announce(kind === 'health' ? 'Erste-Hilfe-Kiste im Anflug!' : BONUS[kind] ? 'Bonus-Kiste im Anflug!' : 'Waffenkiste im Anflug!');
  }

  // ---------- Zugablauf ----------
  const activeUnit = () => S && S.units[S.current];
  let autoplay = false;
  function isBotTurn() { return !!(S && S.mode !== 'local' && (S.team === 1 || autoplay)); }
  function canMove() { return active && !paused && S && (S.phase === 'aim' || S.phase === 'retreat') && !isBotTurn() && alive(activeUnit()); }
  function canAct() { return active && !paused && S && S.phase === 'aim' && alive(activeUnit()); }
  function settled() {
    if (projectiles.length || crawler || events.length) return false;
    if (S.units.some(u => !u.drowned && u.air)) return false;
    return !S.items.some(it => it.fuse != null || it.t === 'fire');
  }
  function endTurn(reason) {
    if (S.phase === 'wait' || S.phase === 'over') return;
    charging = false; setCharge(false);
    if (reason === 'timeout') { announce('Zeit abgelaufen!'); say(activeUnit(), 'timeout'); }
    if (actionFired && actionDamage === 0 && alive(activeUnit())) say(activeUnit(), 'miss');
    actionFired = false;
    S.phase = 'wait'; holdUntil = gameTime + .6; waitStart = gameTime; hudDirty = true;
  }
  function forceSettle() {
    // Notbremse, falls etwas nie zur Ruhe kommt: Kommandos landen, Zünder laufen sofort ab.
    waitStart = gameTime;
    for (const u of S.units) if (u.air) { u.air = false; u.vx = u.vy = u.vz = 0; u.y = height(u.x, u.z); }
    for (const p of projectiles.slice()) removeProjectile(p);
    if (crawler) crawler.boom = true;
    for (const it of S.items) { if (it.fuse != null) it.fuse = 0; if (it.t === 'fire') it.ttl = 0; }
    for (const u of S.units) { u.rope = null; u.jet = 0; u.glide = null; }
  }
  function startRetreat() { S.phase = 'retreat'; retreatLeft = RETREAT_SECONDS; hudDirty = true; }
  function phaseLogic(dt) {
    const u = activeUnit();
    if ((S.phase === 'aim' || S.phase === 'retreat') && (!alive(u) || (hurtActive && S.phase === 'aim'))) { hurtActive = false; endTurn(); return; }
    if (S.phase === 'aim') {
      if (!charging && !(bot && bot.stage === 'charge')) S.seconds -= dt;
      if (S.seconds <= 0) endTurn('timeout');
    } else if (S.phase === 'retreat') {
      if (!projectiles.length && !crawler) retreatLeft -= dt;
      if (retreatLeft <= 0) endTurn();
    } else if (S.phase === 'wait') {
      if (gameTime - waitStart > 12) forceSettle();
      if (gameTime < holdUntil || !settled()) return;
      const dying = S.units.find(v => !v.dead && v.hp <= 0);
      if (dying) {
        dying.dead = true; hudDirty = true;
        say(dying, 'death'); announce(dying.name + ' ist ausgeschieden!');
        lastBlast = { x: dying.x, y: dying.y, z: dying.z, at: gameTime };
        later(.7, () => explode(dying.x, dying.y + .5, dying.z, 2.2, 20, { push: .6 }));
        holdUntil = gameTime + 1.1;
        return;
      }
      const fit = t => S.units.some(v => v.team === t && alive(v)) && !S.units.some(v => v.team === t && v.boss && !alive(v)), a0 = fit(0), a1 = fit(1);
      if (!a0 || !a1) return endMatch(a0 ? 0 : a1 ? 1 : -1);
      nextTurn();
    }
  }
  function nextTurn() {
    const team = 1 - S.team;
    const list = S.units.map((u, i) => i).filter(i => S.units[i].team === team);
    const last = S.lastByTeam[team];
    let pick = list.find(i => i > last && alive(S.units[i]));
    if (pick === undefined) pick = list.find(i => alive(S.units[i]));
    if (pick === undefined) return endMatch(1 - team);
    S.team = team; S.current = pick; S.lastByTeam[team] = pick;
    if (team === 0) {
      S.round++;
      if (S.round >= S.suddenDeath) {
        if (S.round === S.suddenDeath) announce('Sudden Death! ' + fluidName() + ' steigt!', 3000);
        S.water = Math.min(6, S.water + .55); water.position.y = S.water; buildTerrain();
      }
    }
    S.wind = clamp(S.wind * .4 + rand(-S.windMax, S.windMax), -S.windMax, S.windMax);
    const u = activeUnit();
    for (const v of S.units) { v.rope = null; v.jet = 0; v.glide = null; }
    thrustHeld = false;
    Object.assign(S, { phase: 'aim', seconds: ruleOf('time'), yaw: u.face, angle: 30, power: 0, weapon: 'rocket', target: null, dmgMul: 1, grav: 1 });
    shotsLeft = 0; actionDamage = 0; actionFired = false; hurtActive = false; charging = false; overview = false; $('viewBtn').classList.remove('selected');
    targetMarker.visible = false; cameraAz = u.face;
    if (S.round > 1 || team === 1) for (let i = ruleOf('crates') === 'rain' ? 3 : 1; i--;) dropCrate();
    save(); hudDirty = true;
    turnBanner(S.mode === 'local' ? 'Team ' + (team ? 'Blau' : 'Rot') + ' ist dran' : team ? 'Der Computer ist dran' : 'Du bist dran', u.name, team);
    if (!isBotTurn()) rumble(.1, .35, 120);
    say(u, 'turn');
    bot = isBotTurn() ? { stage: 'think', at: gameTime + 1.1 } : null;
  }
  function endMatch(winner) {
    S.phase = 'over'; S.winner = winner; active = false; bot = null; charging = false; setCharge(false);
    $('game').classList.add('over');
    celebrate = winner >= 0 ? { team: winner, unit: S.units.find(u => u.team === winner && alive(u)) } : null;
    const won = winner === 0, campaign = S.mode === 'campaign';
    if (campaign && won) { progress = Math.max(progress, S.level + 1); try { localStorage.setItem(PROGRESS, JSON.stringify({ unlocked: progress })); } catch (_) {} }
    try { localStorage.removeItem(KEY); } catch (_) {}
    $('continueGame').hidden = true;
    const champion = S.units.find(u => u.team === winner && alive(u));
    const victory = quips.victory[Math.floor(Math.random() * quips.victory.length)];
    const hp = t => S.units.filter(u => u.team === t).reduce((n, u) => n + Math.max(0, Math.ceil(u.hp)), 0);
    if (campaign) {
      $('resultTitle').textContent = won ? `Mission ${S.level} geschafft!` : winner === -1 ? 'Unentschieden!' : 'Niederlage!';
      $('resultText').textContent = won ? `${champion?.name || 'Dein Trupp'}: „${victory}“ Mission ${S.level + 1} wartet mit ${levelConfig(S.level + 1).enemy} gegnerischen Kommandos.` : 'Der Computer hat diesmal die Oberhand. Versuch es nochmal!';
      $('nextLevelBtn').hidden = !won;
      $('againBtn').textContent = won ? 'Mission wiederholen' : 'Nochmal versuchen';
      $('againBtn').classList.toggle('primary', !won);
    } else {
      $('resultTitle').textContent = winner === -1 ? 'Unentschieden!' : `Team ${winner ? 'Blau' : 'Rot'} gewinnt!`;
      $('resultText').textContent = `Nach ${S.round} Runden. Rot: ${hp(0)} LP · Blau: ${hp(1)} LP.` + (champion ? ` ${champion.name}: „${victory}“` : '');
      $('nextLevelBtn').hidden = true; $('againBtn').textContent = 'Noch ein Gefecht'; $('againBtn').classList.add('primary');
    }
    if (won || S.mode === 'local') { sound(523, .2, 'triangle', .04); setTimeout(() => sound(659, .2, 'triangle', .04), 180); setTimeout(() => sound(784, .35, 'triangle', .04), 360); }
    setTimeout(() => { $('result').hidden = false; }, 900);
  }

  // ---------- Waffen ----------
  const ammoOf = (team, kind) => S.ammo[team][kind];
  const speedOf = power => 8 + power * .27;
  function dirOf(yaw, angle) {
    const y = yaw * Math.PI / 180, a = angle * Math.PI / 180;
    return { x: Math.sin(y) * Math.cos(a), y: Math.sin(a), z: -Math.cos(y) * Math.cos(a) };
  }
  function muzzle(u, d) { return { x: u.x + d.x * .9, y: u.y + 1.1 + d.y * .9, z: u.z + d.z * .9 }; }
  function nearestEnemy(u) {
    return S.units.filter(v => alive(v) && v.team !== u.team).sort((a, b) => Math.hypot(a.x - u.x, a.z - u.z) - Math.hypot(b.x - u.x, b.z - u.z))[0];
  }
  function selectWeapon(kind) {
    if (!S || S.phase !== 'aim' || shotsLeft > 0 || ammoOf(S.team, kind) === 0) return;
    S.weapon = kind; hudDirty = true;
    if (NEEDS_TARGET.has(kind) && !isBotTurn()) {
      if (kind !== 'homing') { overview = true; $('viewBtn').classList.add('selected'); }
      if (inputMode === 'pad') { if (!S.target) defaultTarget(); announce(kind === 'homing' ? 'LT halten + Stick = Ziel · RT = Feuer' : 'Rechter Stick = Ziel bewegen · RT = Feuer', 2600); }
      else announce(kind === 'homing' ? 'Ziel antippen (sonst nächster Gegner)' : 'Ziel auf der Karte antippen', 2600);
    }
  }
  function useWeapon() {
    if (!canAct()) return;
    const u = activeUnit(), kind = S.weapon, team = S.team;
    if (ammoOf(team, kind) === 0) { announce('Keine Munition mehr'); return; }
    if (kind === 'homing' && !S.target) { const e = nearestEnemy(u); if (e) S.target = { x: e.x, y: e.y, z: e.z }; }
    if (NEEDS_TARGET.has(kind) && !S.target) { announce('Erst ein Ziel auf der Karte antippen'); overview = true; $('viewBtn').classList.add('selected'); return; }
    if (kind === 'teleport') {
      const t = S.target, g = height(t.x, t.z);
      if (g < S.water + .3 || Math.abs(t.x) > HALF - 1 || Math.abs(t.z) > HALF - 1) { announce('Dort kann man nicht landen'); return; }
    }
    if (TOOLS.has(kind)) { useTool(kind, u, team); return; }
    if (ammoOf(team, kind) > 0) S.ammo[team][kind]--;
    const d = dirOf(S.yaw, S.angle), m = muzzle(u, d);
    actionFired = !['teleport', 'mine', 'dynamite'].includes(kind);
    if (kind !== 'shotgun' || shotsLeft === 0) say(u, kind === 'teleport' ? 'teleport' : 'fire');
    cue(u, 'throw', 650); rumble(.35, .2, 90);
    overview = false; $('viewBtn').classList.remove('selected'); targetMarker.visible = false;
    if (CHARGE.has(kind)) {
      const sp = speedOf(S.power);
      const p = spawnProjectile(kind, m.x, m.y, m.z, d.x * sp, d.y * sp, d.z * sp);
      if (kind === 'homing') Object.assign(p, { tx: S.target.x, ty: S.target.y, tz: S.target.z });
      sound(kind === 'rocket' || kind === 'homing' || kind === 'drill' ? 300 : 520, .2, 'sawtooth', .03); noiseSound(.2, .04, 900);
      startRetreat(); return;
    }
    if (kind === 'airstrike') {
      const t = S.target, yaw = Math.atan2(t.x - u.x, -(t.z - u.z)), fx = Math.sin(yaw), fz = -Math.cos(yaw);
      announce('Luftangriff!'); sound(220, .9, 'sawtooth', .02); strikeFocus = { x: t.x, y: Math.max(t.y, S.water) + 1, z: t.z };
      for (let i = -2; i <= 2; i++) later(.5 + (i + 2) * .12, () => spawnProjectile('airbomb', t.x + fx * (i * 1.7 - 5), 26, t.z + fz * (i * 1.7 - 5), fx * 4.5, -6, fz * 4.5, { owner: -1 }));
      startRetreat(); return;
    }
    if (kind === 'teleport') {
      const t = S.target;
      burst(u.x, u.y + 1, u.z, 1, 0x9eefff);
      u.x = t.x; u.z = t.z; u.y = height(t.x, t.z) + .3; u.air = true; u.vx = u.vz = u.vy = 0;
      burst(u.x, u.y + 1, u.z, 1, 0x9eefff); sound(900, .3, 'sine', .04);
      announce('Teleportiert!'); endTurn(); return;
    }
    if (kind === 'dynamite' || kind === 'mine') {
      const it = { t: kind, x: u.x + d.x * .2, y: u.y + .6, z: u.z + d.z * .2, fuse: kind === 'dynamite' ? 5 : null, arm: 2.2, vy: 0 };
      S.items.push(it); itemMesh(it);
      announce(kind === 'dynamite' ? 'Dynamit! Lauf!' : 'Mine gelegt'); sound(300, .1, 'square', .03);
      startRetreat(); return;
    }
    if (kind === 'rivet') {
      const yaw = S.yaw, ang = S.angle;
      for (let i = 0; i < 12; i++) later(i * .07, () => {
        const q = dirOf(yaw + gauss() * 3, ang + gauss() * 2.5), o = muzzle(u, q); let { x, y, z } = o, hit = null;
        for (let k = 0; k < 130 && !hit; k++) { x += q.x * .25; y += q.y * .25; z += q.z * .25; if (y <= height(x, z) || y < S.water) break; hit = S.units.find(v => v !== u && !v.dead && Math.hypot(v.x - x, v.y + .8 - y, v.z - z) < .7); }
        sound(900, .04, 'square', .03); noiseSound(.05, .04, 3500);
        if (hit) { actionDamage += hurt(hit, 4 * (S.dmgMul || 1)); hit.vx += q.x * .9; hit.vz += q.z * .9; hit.vy = Math.max(hit.vy, 1); hit.air = true; hit.y += .03; burst(x, y, z, .35, 0xffe08a); }
        else if (y > S.water) { crater(x, y, z, .55); burst(x, y, z, .35, 0xffd9a0); }
      });
      startRetreat(); return;
    }
    if (kind === 'quake') {
      announce('Erdstoß!'); sound(45, 1.4, 'sawtooth', .06); noiseSound(1.6, .07, 180); rumble(1, 1, 900);
      for (let i = 0; i < 6; i++) later(i * .28, () => { shake = .6; for (const v of S.units) if (!v.dead) { const a = Math.random() * 6.28; v.vx += Math.cos(a) * 2.6; v.vz += Math.sin(a) * 2.6; v.vy = Math.max(v.vy, rand(2.5, 4.5)); v.air = true; v.y += .04; } for (const it of S.items) if (it.t === 'mine' && it.fuse == null && Math.random() < .12) it.fuse = .8; });
      startRetreat(); return;
    }
    if (kind === 'crawler') { spawnCrawler(u); announce('Krabbelbot los! Feuer drücken = Bumm'); sound(1400, .12, 'square', .02); later(.15, () => sound(1700, .1, 'square', .02)); startRetreat(); return; }
    if (kind === 'hammer') {
      sound(240, .15, 'square', .05); noiseSound(.12, .05, 2000);
      const hd = dirOf(S.yaw, 0), push = dirOf(S.yaw, Math.max(S.angle, 25));
      let hit = false;
      for (const v of S.units) {
        if (v === u || !alive(v)) continue;
        const dx = v.x - u.x, dz = v.z - u.z, dist = Math.hypot(dx, dz);
        if (dist < 1.9 && Math.abs(v.y - u.y) < 1.6 && (dx * hd.x + dz * hd.z) / Math.max(.01, dist) > .35) {
          actionDamage += hurt(v, 30); v.vx = push.x * 17; v.vy = push.y * 17 + 2; v.vz = push.z * 17; v.air = true; v.y += .1; hit = true;
          if (alive(v)) say(v, 'hurt');
        }
      }
      announce(hit ? 'Volltreffer mit dem Hammer!' : 'Der Hammer trifft nur Luft.');
      startRetreat(); return;
    }
    if (kind === 'shotgun') {
      shotsLeft = shotsLeft ? shotsLeft - 1 : 1;
      sound(150, .18, 'sawtooth', .06); noiseSound(.15, .07, 2500);
      let x = m.x, y = m.y, z = m.z, hitUnit = null;
      for (let i = 0; i < 160 && !hitUnit; i++) {
        x += d.x * .2; y += d.y * .2; z += d.z * .2;
        if (y <= height(x, z) || y < S.water) break;
        hitUnit = S.units.find(v => v !== u && !v.dead && Math.hypot(v.x - x, v.y + .8 - y, v.z - z) < .75);
        if (S.items.some(it => it.t === 'barrel' && Math.hypot(it.x - x, it.y + .55 - y, it.z - z) < .7)) break;
      }
      if (hitUnit) { actionDamage += hurt(hitUnit, 25); hitUnit.vx += d.x * 5; hitUnit.vz += d.z * 5; hitUnit.vy = 3; hitUnit.air = true; hitUnit.y += .05; burst(x, y, z, .6, 0xffe08a); }
      else explode(x, y, z, 1.2, 12, { push: .5 });
      if (shotsLeft > 0) { announce('Noch ein Schuss!'); hudDirty = true; return; }
      startRetreat(); return;
    }
  }
  // ---------- Hilfsmittel (beenden den Zug nicht) ----------
  function useTool(kind, u, team) {
    const spend = () => { if (ammoOf(team, kind) > 0) S.ammo[team][kind]--; S.weapon = 'rocket'; hudDirty = true; };
    if (kind === 'rope') {
      const d = dirOf(S.yaw, clamp(S.angle, 12, 88)), m = muzzle(u, d);
      let hit = null;
      for (let t = .5; t < 24 && !hit; t += .25) { const x = m.x + d.x * t, y = m.y + d.y * t, z = m.z + d.z * t; if (Math.abs(x) > HALF || Math.abs(z) > HALF) break; if (y <= height(x, z)) hit = { x, y, z }; }
      if (!hit) { announce('Kein Halt in Reichweite · steiler nach oben zielen'); sound(200, .1, 'square', .02); return; }
      spend();
      const dist = Math.hypot(u.x - hit.x, u.y + 1 - hit.y, u.z - hit.z);
      u.rope = { x: hit.x, y: hit.y, z: hit.z, len: dist, pull: dist * .35, age: 0 };
      u.air = true; u.y += .15; u.vy = Math.max(u.vy, 2);
      sound(1500, .08, 'square', .025); noiseSound(.15, .04, 3000); cue(u, 'throw', 500);
      announce('Enterhaken sitzt · Stick = schwingen · ' + (inputMode === 'pad' ? GLYPH[padKind].rs + ' ↕ = Seil' : inputMode === 'touch' ? 'Ziehen ↕ = Seil' : '↑/↓ = Seil') + ' · Sprung/Feuer = loslassen', 3200);
      return;
    }
    if (kind === 'jetpack') {
      spend(); u.jet = 6; u.air = true; u.y += .1; u.vy = 4; thrustHeld = false;
      sound(180, .4, 'sawtooth', .03);
      announce('Raketenrucksack · Feuer halten = Schub · Stick = Richtung', 2800);
      return;
    }
    if (kind === 'glider') {
      spend(); u.glide = { open: false };
      announce('Gleitschirm bereit · spring von einer Kante, der Wind trägt dich', 2800);
      sound(700, .15, 'triangle', .03);
      return;
    }
    if (kind === 'swap') {
      const mates = S.units.map((v, i) => i).filter(i => i !== S.current && S.units[i].team === team && alive(S.units[i]));
      if (!mates.length) { announce('Kein anderes Kommando verfügbar'); return; }
      spend();
      const next = mates.find(i => i > S.current) ?? mates[0];
      S.current = next; S.lastByTeam[team] = next;
      const v = activeUnit(); S.yaw = v.face; cameraAz = v.face;
      announce('Truppwechsel: ' + v.name + ' übernimmt'); say(v, 'turn'); sound(880, .1, 'triangle', .03);
      return;
    }
    if (kind === 'wall') {
      const t = S.target; if (!t) return;
      spend(); buildWall(u, t);
      targetMarker.visible = false; overview = false; $('viewBtn').classList.remove('selected'); S.target = null;
      return;
    }
  }
  // Erdwall: quer zur Blickrichtung, 6 m lang, ragt 2,4 m über den höchsten Boden unter ihm
  function buildWall(u, t) {
    const yaw = Math.atan2(t.x - u.x, -(t.z - u.z)), px = Math.cos(yaw), pz = Math.sin(yaw), fx = Math.sin(yaw), fz = -Math.cos(yaw);
    let top = -Infinity;
    for (let k = -3; k <= 3; k += .5) top = Math.max(top, height(t.x + px * k, t.z + pz * k));
    top = Math.min(13.5, Math.max(top, S.water + 1) + 2.4);
    const R = 4, i0 = Math.max(0, Math.floor((t.x - R + HALF) / CELL)), i1 = Math.min(GRID, Math.ceil((t.x + R + HALF) / CELL));
    const j0 = Math.max(0, Math.floor((t.z - R + HALF) / CELL)), j1 = Math.min(GRID, Math.ceil((t.z + R + HALF) / CELL));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const wx = -HALF + i * CELL - t.x, wz = -HALF + j * CELL - t.z, along = wx * px + wz * pz, across = wx * fx + wz * fz;
      if (Math.abs(along) > 3.2) continue;
      const w = smoothstep(1.4, .5, Math.abs(across)) * smoothstep(3.2, 2.6, Math.abs(along)), v = j * VERTS + i;
      if (w <= 0) continue;
      const nh = H[v] + (top - H[v]) * w;
      if (nh > H[v]) { H[v] = nh; scar[v] = 2; }
    }
    refreshTerrain(i0, i1, j0, j1); trimGrass(t.x, t.z, 3.6);
    burst(t.x, top - 1, t.z, 1.6, 0xd8c8a8); noiseSound(.6, .07, 300); shake = .3;
    for (const v of S.units) if (!v.air && !v.dead) v.y = height(v.x, v.z);
    announce('Erdwall errichtet');
  }
  function jetPuff(u) {
    const m = new THREE.Sprite(MAT.puff.clone()); m.position.set(u.x + rand(-.15, .15), u.y + .4, u.z + rand(-.15, .15)); m.scale.setScalar(.5);
    addParticle({ mesh: m, own: true, vx: rand(-.4, .4), vy: -3, vz: rand(-.4, .4), life: .4, max: .4, sprite: true, base: .5 });
  }
  function releaseRope(boost) {
    const u = activeUnit(); if (!u || !u.rope) return false;
    u.rope = null;
    if (boost) { u.vy += 3; }
    sound(900, .06, 'square', .02);
    return true;
  }
  // Steuerung in der Luft: Seil schwingen/einholen, Rucksack lenken, Schirm steuern
  function airControl(u, dt, fwd, reel) {
    const a = (moveHeading ?? S.yaw) * Math.PI / 180, fx = Math.sin(a), fz = -Math.cos(a);
    if (moveHeading != null) u.face = moveHeading;
    if (u.rope) {
      if (Math.abs(fwd) > .15) { u.vx += fx * fwd * 9 * dt; u.vz += fz * fwd * 9 * dt; }
      if (Math.abs(reel) > .15) u.rope.len = clamp(u.rope.len - reel * 7 * dt, 1.2, 22);
    } else if (u.jet > 0) {
      if (Math.abs(fwd) > .15) { u.vx += (fx * fwd * 6 - u.vx) * dt * 2.5; u.vz += (fz * fwd * 6 - u.vz) * dt * 2.5; }
    } else if (u.glide && u.glide.open) {
      if (Math.abs(fwd) > .15) { u.vx += fx * fwd * 3 * dt; u.vz += fz * fwd * 3 * dt; }
    }
  }
  function aimTilt(d) { S.angle = clamp(S.angle + (invert ? -d : d), -80, 85); }
  function aimDrag(dx, dy) {
    const u = activeUnit(), k = SENS[sens][1]; S.yaw += dx * .2 * k;
    if (u.rope) touchReel -= dy * .12; else aimTilt(-dy * .22 * k);
  }
  function cancelCharge() {
    if (!charging) return false;
    charging = false; S.power = 0; setCharge(false); announce('Schuss abgebrochen', 1200); sound(260, .08, 'triangle', .02); return true;
  }
  function pressFire() {
    if (!active || paused || isBotTurn()) return;
    if (S.phase === 'retreat' && crawler) { crawler.boom = true; return; }
    const u = activeUnit();
    if (u && u.rope && (S.phase === 'aim' || S.phase === 'retreat')) { releaseRope(false); return; }
    if (u && u.jet > 0 && u.air) { thrustHeld = true; return; }
    if (!canAct()) return;
    if (CHARGE.has(S.weapon)) { charging = true; S.power = 0; setCharge(true); }
  }
  function releaseFire() {
    if (!active || paused || isBotTurn()) return;
    if (thrustHeld) { thrustHeld = false; return; }
    if (charging) { charging = false; setCharge(false); useWeapon(); }
    else if (canAct() && !CHARGE.has(S.weapon)) useWeapon();
  }
  function setCharge(on) { $('game').classList.toggle('charging', on); }

  // ---------- Computergegner ----------
  function simulate(kind, yaw, angle, power, u) {
    const d = dirOf(yaw, angle), m = muzzle(u, d), sp = speedOf(power);
    const p = { kind, x: m.x, y: m.y, z: m.z, vx: d.x * sp, vy: d.y * sp, vz: d.z * sp, age: 0, rest: false, owner: S.current };
    for (let i = 0; i < 260; i++) {
      const r = stepProjectile(p, 1 / 40);
      if (r === 'impact' || r === 'fuse') return p;
      if (r) return null;
    }
    return null;
  }
  function blastScore(x, y, z, r, dmg, u) {
    let score = 0;
    for (const v of S.units) {
      if (!alive(v)) continue;
      const d = Math.hypot(v.x - x, v.y + .8 - y, v.z - z);
      if (d >= r + .6) continue;
      const amount = Math.min(v.hp, dmg * (1 - d / (r + .6))), kill = amount >= v.hp;
      const nearWater = v.y < S.water + 2.5 && S.skill > .6 ? 12 : 0;
      if (v.team !== u.team) score += amount + (kill ? 35 : 0) + nearWater;
      else score -= (amount + (kill ? 50 : 0)) * (v === u ? 2.2 : 1.6);
    }
    for (const it of S.items) if (it.t === 'barrel' && Math.hypot(it.x - x, it.z - z) < r + .7) score += 6;
    return score;
  }
  function* planBot() {
    const u = activeUnit(), team = S.team, enemies = S.units.filter(v => alive(v) && v.team !== team);
    enemies.sort((a, b) => Math.hypot(a.x - u.x, a.z - u.z) - Math.hypot(b.x - u.x, b.z - u.z));
    const have = k => ammoOf(team, k) !== 0, az = v => Math.atan2(v.x - u.x, -(v.z - u.z)) * 180 / Math.PI;
    let best = { score: -Infinity }, miss = { err: Infinity };
    const consider = c => { if (c.score > best.score) best = c; };
    for (const e of enemies) {
      const dist = Math.hypot(e.x - u.x, e.z - u.z);
      if (have('hammer') && dist < 1.8 && Math.abs(e.y - u.y) < 1.5) consider({ kind: 'hammer', yaw: az(e), angle: 40, score: 30 + (e.hp <= 30 ? 40 : 0) + 25 });
      if (dist < 22 && S.skill > .35) {
        const elev = Math.atan2(e.y - u.y, dist) * 180 / Math.PI, d = dirOf(az(e), elev), m = muzzle(u, d);
        let x = m.x, y = m.y, z = m.z, clear = false;
        for (let i = 0; i < 160; i++) {
          x += d.x * .2; y += d.y * .2; z += d.z * .2;
          if (y <= height(x, z)) break;
          if (S.units.some(v => v !== u && !v.dead && v !== e && Math.hypot(v.x - x, v.y + .8 - y, v.z - z) < .8)) break;
          if (Math.hypot(e.x - x, e.y + .8 - y, e.z - z) < .7) { clear = true; break; }
        }
        if (clear) consider({ kind: 'shotgun', yaw: az(e), angle: elev, score: Math.min(e.hp, 50) * .85 + (e.hp <= 50 ? 30 : 0) });
      }
    }
    const kinds = ['rocket', 'grenade'];
    if (have('cluster') && S.skill > .4) kinds.push('cluster');
    if (have('meteor') && S.skill > .5) kinds.push('meteor');
    if (have('graviton') && S.skill > .55) kinds.push('graviton');
    const cost = { rocket: 0, grenade: 2, cluster: 12, meteor: 25, graviton: 30 };
    for (const kind of kinds) for (const e of enemies.slice(0, 3)) {
      const base = az(e);
      for (const yo of [-4, 0, 4]) for (let angle = 10; angle <= 80; angle += 7) {
        for (let power = 20; power <= 100; power += 5) {
          const end = simulate(kind, base + yo, angle, power, u);
          if (!end) continue;
          const spec = PROJ[kind];
          let sc = blastScore(end.x, end.y, end.z, spec.r, spec.dmg, u);
          if (spec.split) sc *= 1.6;
          sc -= cost[kind];
          if (sc > 0) consider({ kind, yaw: base + yo, angle, power, score: sc });
          if (kind === 'rocket') { const err = Math.hypot(end.x - e.x, end.z - e.z); if (err < miss.err) miss = { err, kind, yaw: base + yo, angle, power }; }
        }
        yield;
      }
    }
    if (have('airstrike')) for (const e of enemies) {
      const sc = blastScore(e.x, e.y + .5, e.z, 4, 45, u) * .75 - 18;
      consider({ kind: 'airstrike', target: { x: e.x, y: e.y, z: e.z }, yaw: az(e), angle: 30, score: sc });
    }
    if (have('homing') && enemies[0]) { const e = enemies[0]; consider({ kind: 'homing', target: { x: e.x, y: e.y, z: e.z }, yaw: az(e), angle: 55, power: 70, score: Math.min(e.hp, 50) * .7 - 14 }); }
    if (have('rivet') && best.kind === 'shotgun' && S.skill > .5 && Math.random() < .4) best = { ...best, kind: 'rivet' };
    if (best.score <= 0) best = miss.err < Infinity ? miss : { kind: 'rocket', yaw: enemies[0] ? az(enemies[0]) : u.face, angle: 45, power: 60 };
    return best;
  }
  function botUpdate(dt) {
    if (!bot || !isBotTurn() || paused) return;
    const u = activeUnit();
    if (bot.stage === 'think') {
      $('botAction').textContent = u.name + ' überlegt …';
      if (gameTime < bot.at) return;
      bot.gen ||= planBot();
      const until = performance.now() + 5;
      while (performance.now() < until) {
        const r = bot.gen.next();
        if (r.done) {
          const plan = r.value, err = 1 - S.skill;
          plan.yaw += gauss() * err * 14; plan.angle = clamp(plan.angle + gauss() * err * 10, -80, 85);
          if (plan.power != null) plan.power = clamp(plan.power + gauss() * err * 28, 5, 100);
          if (plan.target) { plan.target.x += gauss() * err * 4; plan.target.z += gauss() * err * 4; }
          bot = { stage: 'turn', plan, t: 0, fromYaw: S.yaw, fromAngle: S.angle };
          selectWeapon(plan.kind); S.target = plan.target || null;
          $('botAction').textContent = u.name + ' greift zu: ' + LABEL[plan.kind][2];
          break;
        }
      }
    } else if (bot.stage === 'turn') {
      bot.t += dt / .8;
      const k = smoothstep(0, 1, bot.t), dy = ((bot.plan.yaw - bot.fromYaw + 540) % 360) - 180;
      S.yaw = bot.fromYaw + dy * k; S.angle = bot.fromAngle + (bot.plan.angle - bot.fromAngle) * k; u.face = S.yaw;
      if (S.target) { targetMarker.visible = true; targetMarker.position.set(S.target.x, height(S.target.x, S.target.z) + .1, S.target.z); }
      if (bot.t >= 1) { bot.stage = CHARGE.has(bot.plan.kind) ? 'charge' : 'fire'; S.power = 0; }
    } else if (bot.stage === 'charge') {
      S.power = Math.min(bot.plan.power, S.power + dt * 62);
      if (S.power >= bot.plan.power) bot.stage = 'fire';
    } else if (bot.stage === 'fire') {
      useWeapon();
      if (S.phase === 'aim' && shotsLeft > 0) { bot.stage = 'turn'; bot.t = .5; bot.fromYaw = S.yaw; bot.fromAngle = S.angle; return; }
      bot.stage = 'retreat'; bot.away = Math.random() < .7;
    } else if (bot.stage === 'retreat' && S.phase === 'retreat') {
      if (crawler && crawler.age > 2.5 && enemiesNear(crawler, 2.5)) crawler.boom = true;
      if (bot.away && !u.air && retreatLeft > 1) {
        // Nur zurückweichen, solange dahinter fester Boden ohne Absturz liegt.
        const y = u.face * Math.PI / 180, bx = u.x - Math.sin(y) * 1.2, bz = u.z + Math.cos(y) * 1.2, g = height(bx, bz);
        if (g > S.water + 1.5 && g > u.y - .4 && !S.items.some(it => it.t === 'mine' && Math.hypot(it.x - bx, it.z - bz) < 2)) { S.yaw = u.face; walk(u, -dt * 1.6); } else bot.away = false;
      }
    }
  }
  const enemiesNear = (p, r) => S.units.some(v => alive(v) && v.team !== S.team && Math.hypot(v.x - p.x, v.z - p.z) < r);

  // ---------- HUD ----------
  function updateHud() {
    hudDirty = false;
    const u = activeUnit(); if (!u) return;
    const bot = isBotTurn();
    const total = t => S.units.filter(v => v.team === t).reduce((n, v) => n + Math.max(0, v.hp), 0);
    const full = t => S.units.filter(v => v.team === t).reduce((n, v) => n + v.maxHp, 0);
    $('teamHud').innerHTML = [0, 1].map(t => {
      const label = S.mode === 'local' ? 'Team ' + teamNames[t] : t ? 'Computer' : 'Dein Trupp', pips = S.units.filter(v => v.team === t).map(v => `<i class="${alive(v) ? '' : 'x'}"></i>`).join('');
      const row = [`<span>${label}</span>`, `<span class="pips">${pips}</span>`];
      return `<div class="team-card ${t ? 'blue' : 'red'}"><span class="bar"><i style="--hp:${Math.round(clamp(total(t) / full(t), 0, 1) * 100)}%"></i></span><span class="row">${(t ? row.reverse() : row).join('')}</span></div>`;
    }).join('');
    $('game').classList.toggle('blue-turn', S.team === 1);
    $('game').classList.toggle('bot-turn', bot && active);
    $('game').classList.toggle('retreat', S.phase === 'retreat');
    $('turnInfo').textContent = (S.mode === 'campaign' ? 'Mission ' + S.level + ', ' : '') + 'Runde ' + Math.max(1, S.round) + (S.round >= S.suddenDeath ? ', Sudden Death' : '');
    $('unitName').textContent = u.name; $('unitHp').textContent = Math.ceil(u.hp) + ' LP'; $('unitBar').style.setProperty('--hp', clamp(u.hp / u.maxHp * 100, 0, 100) + '%');
    $('wind').textContent = Math.abs(S.wind) < .15 ? 'windstill' : Math.abs(S.wind).toFixed(1); $('windBox').classList.toggle('calm', Math.abs(S.wind) < .15);
    const [id, , name] = LABEL[S.weapon], ammo = ammoOf(S.team, id);
    $('weaponIcon').innerHTML = ico(id); $('weaponName').textContent = name; $('weaponAmmo').textContent = ammo < 0 ? 'unbegrenzt' : ammo + ' übrig';
    const tool = u.rope ? ['rope', 'Lösen'] : u.jet > 0 && u.air ? ['jetpack', 'Schub'] : null;
    $('fireIcon').innerHTML = ico(tool ? tool[0] : S.phase === 'retreat' ? (crawler ? 'boom' : 'run') : id);
    $('fireLabel').textContent = tool ? tool[1] : S.phase === 'retreat' ? (crawler ? 'Bumm' : 'Lauf!') : shotsLeft ? '2. Schuss' : TOOLS.has(id) ? 'Einsetzen' : 'Feuer';
    renderPadLegend();
    if (!$('weaponPanel').hidden) renderWheel();
    const lock = bot || !active;
    for (const id2 of ['weaponBtn', 'prevWeapon', 'nextWeapon', 'skipBtn']) $(id2).disabled = lock || S.phase !== 'aim' || shotsLeft > 0;
    for (const id2 of ['jumpBtn', 'flipBtn']) $(id2).disabled = lock || !(S.phase === 'aim' || S.phase === 'retreat');
    $('fireBtn').disabled = lock || !(S.phase === 'aim' || (S.phase === 'retreat' && (crawler || u.rope || u.jet > 0)));
  }
  function updateTimerText() {
    const v = S.phase === 'retreat' ? Math.ceil(retreatLeft) : S.phase === 'aim' ? Math.ceil(S.seconds) : '…';
    if (v !== timerShown) { timerShown = v; $('timer').textContent = v; $('timer').classList.toggle('urgent', S.phase === 'retreat' || (S.phase === 'aim' && S.seconds <= 10)); }
    $('angleVal').textContent = Math.round(S.angle) + '°';
    $('powerVal').textContent = Math.round(S.power);
    $('padPower').style.width = (charging ? Math.round(S.power) : 0) + '%';
    $('chargeArc').style.setProperty('--charge', charging ? Math.round(S.power) : 0);
    // Windpfeil zeigt im Bild dorthin, wohin der Wind weht (Wind läuft entlang der x-Achse)
    $('windBox').style.setProperty('--dir', Math.round((S.wind < 0 ? 180 : 0) - cameraAz) + 'deg');
  }
  function updateAim() {
    const u = activeUnit(), show = active && S.phase === 'aim' && alive(u) && !u.air;
    const d = dirOf(S.yaw, S.angle);
    crosshair.visible = show && !['airstrike', 'teleport', 'dynamite', 'mine', 'crawler', 'jetpack', 'glider', 'swap', 'wall', 'quake'].includes(S.weapon);
    if (crosshair.visible) crosshair.position.set(u.x + d.x * 3.4, u.y + 1.1 + d.y * 3.4, u.z + d.z * 3.4);
    arrow.visible = active && alive(u) && S.phase !== 'wait' && (overview || isBotTurn());
    if (arrow.visible) arrow.position.set(u.x, u.y + 3.3 + Math.sin(gameTime * 5) * .2, u.z);
    // Zielhilfe: Locker = ganze Flugbahn, Normal = Anfang der Flugbahn, Knifflig = nur Fadenkreuz.
    let n = 0;
    if (show && !isBotTurn() && CHARGE.has(S.weapon) && S.help !== 'hard') {
      const m = muzzle(u, d), sp = speedOf(charging ? S.power : 60);
      const p = { kind: S.weapon === 'homing' ? 'rocket' : S.weapon, x: m.x, y: m.y, z: m.z, vx: d.x * sp, vy: d.y * sp, vz: d.z * sp, age: 0, rest: false, owner: S.current };
      const steps = S.help === 'easy' ? 200 : 22;
      for (let i = 0; i < steps && n < 240; i++) {
        aimPositions[n * 3] = p.x; aimPositions[n * 3 + 1] = p.y; aimPositions[n * 3 + 2] = p.z; n++;
        let r = null;
        for (let k = 0; k < 2 && !r; k++) r = stepProjectile(p, 1 / 50);
        if (r) break;
      }
    }
    aimLine.geometry.setDrawRange(0, n); aimLine.geometry.attributes.position.needsUpdate = true;
    if (n > 1) aimLine.computeLineDistances();
    aimLine.visible = n > 1;
  }

  // ---------- Kamera ----------
  function cameraUpdate(dt) {
    if (camera.view && camera.view.enabled) camera.clearViewOffset();
    const u = activeUnit();
    let focus, dist = camDistance, az = cameraAz;
    const p = projectiles[0];
    if (S.phase === 'over' && celebrate && celebrate.unit && !p) { const c = celebrate.unit; focus = { x: c.x, y: c.y + 1, z: c.z }; dist = 7.5; cameraAz += dt * 14; az = cameraAz; }
    else if (p && p.kind === 'airbomb' && strikeFocus) { focus = strikeFocus; dist = Math.max(camDistance, 20); }
    else if (p) { focus = { x: p.x, y: Math.max(p.y, height(p.x, p.z) + 2), z: p.z }; dist = Math.max(camDistance, 18); }
    else if (crawler) { focus = { x: crawler.x, y: crawler.y + 1, z: crawler.z }; }
    else if (lastBlast && gameTime - lastBlast.at < 1.4 && S.phase !== 'aim') { focus = lastBlast; dist = Math.max(camDistance, 14); }
    else if (overview) { focus = { x: 0, y: 2, z: 0 }; dist = innerWidth < innerHeight ? 70 : 52; az = overviewAz * 180 / Math.PI; }
    else if (u) { const a = S.yaw * Math.PI / 180, ahead = S.phase === 'aim' ? 2.5 : 0; const side = S.phase === 'aim' && !isBotTurn() ? dist * .085 : 0; focus = { x: u.x + Math.sin(a) * ahead + Math.cos(a) * side, y: u.y + 1.7, z: u.z - Math.cos(a) * ahead + Math.sin(a) * side }; }
    else focus = { x: 0, y: 2, z: 0 };
    if (!overview && u && S.phase !== 'wait' && S.phase !== 'over') cameraAz += (((S.yaw - cameraAz + 540) % 360) - 180) * Math.min(1, dt * (isBotTurn() ? 3 : 14));
    if (!cameraFocus) cameraFocus = new THREE.Vector3(focus.x, focus.y, focus.z);
    cameraFocus.lerp(new THREE.Vector3(focus.x, focus.y, focus.z), Math.min(1, dt * (p ? 5 : isBotTurn() ? 3.5 : 9)));
    const a = (overview ? az : cameraAz) * Math.PI / 180, elev = overview ? .9 : p ? .5 : isBotTurn() ? .36 : .27;
    const tx = cameraFocus.x - Math.sin(a) * Math.cos(elev) * dist, tz = cameraFocus.z + Math.cos(a) * Math.cos(elev) * dist;
    let ty = cameraFocus.y + Math.sin(elev) * dist;
    ty = Math.max(ty, height(tx, tz) + 1.5, S.water + 1);
    // Sicht frei halten: bei Hügeln, Mauern oder Häusern im Weg höher steigen
    if (!overview) for (let k = .25; k < 1; k += .125) { const need = height(cameraFocus.x + (tx - cameraFocus.x) * k, cameraFocus.z + (tz - cameraFocus.z) * k) + .9; ty = Math.max(ty, Math.min(cameraFocus.y + dist * 1.5, cameraFocus.y + (need - cameraFocus.y) / k)); }
    camera.position.lerp(new THREE.Vector3(tx, ty, tz), Math.min(1, dt * (p || isBotTurn() ? 6 : 12)));
    if (shake > 0) { camera.position.x += rand(-shake, shake); camera.position.y += rand(-shake, shake); shake = Math.max(0, shake - dt * 1.6); }
    camera.lookAt(cameraFocus.x, cameraFocus.y + (overview ? 0 : .35), cameraFocus.z);
    if (S.phase === 'over' && celebrate && celebrate.unit) camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * .22, innerWidth, innerHeight);   // Sieger über dem Ergebnisfenster
    // Bäume und Felsen direkt vor der Kamera ausblenden, damit sie nicht die Sicht verdecken.
    const cx = camera.position.x, cz = camera.position.z, vx = cameraFocus.x - cx, vz = cameraFocus.z - cz, vl = vx * vx + vz * vz || 1;
    for (const d of deco) { const t = clamp(((d.position.x - cx) * vx + (d.position.z - cz) * vz) / vl, 0, .88); d.visible = overview || Math.hypot(d.position.x - cx - vx * t, d.position.z - cz - vz * t) > (t < .2 ? 3.2 : 1.3); }
  }
  // Automatik: läuft das Gerät zu langsam, wird die Auflösung stufenweise gesenkt
  let autoScale = 1, slow = 0, slowT = 0;
  function autoQuality(ms) {
    if (quality !== 'auto' || document.hidden) return;
    slowT++; if (ms > 27) slow++;
    if (slowT < 90) return;
    if (slow > 55 && autoScale > .55) { autoScale = Math.max(.5, autoScale - .2); const b = (Math.min(devicePixelRatio || 1, readQuality() === 'high' ? 2 : 1.5)); renderer.setPixelRatio(b * autoScale); resize(); }
    slow = slowT = 0;
  }
  function resize() {
    if (!renderer) return;
    renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    camDistance = camBase();
  }
  const camBase = () => innerWidth < innerHeight ? 11.5 : 9;

  // ---------- Schleife ----------
  function update(dt) {
    gameTime += dt;
    runEvents();
    const u = activeUnit();
    // Laufen wie in aktuellen Konsolenspielen: Stick/WASD relativ zur Kamera, Zielen bleibt davon unberührt
    const mx = stickX + padX + (pressed.has('d') ? 1 : 0) - (pressed.has('a') ? 1 : 0), mz = -stickY - padY + (pressed.has('w') ? 1 : 0) - (pressed.has('s') ? 1 : 0), mag = Math.min(1, Math.hypot(mx, mz));
    moveHeading = canMove() && mag > .2 ? S.yaw + Math.atan2(mx, mz) * 180 / Math.PI : null;
    const toward = (from, to, k) => from + (((to - from + 540) % 360 + 360) % 360 - 180) * Math.min(1, k);
    if (canMove() && !u.air) {
      if (moveHeading != null) { walk(u, mag * dt * 3.1, moveHeading); u.face = toward(u.face, moveHeading, dt * 14); } else if (S.phase === 'aim') u.face = toward(u.face, S.yaw, dt * 12);
    }
    if (canMove() && u.air && (u.rope || u.jet > 0 || u.glide)) {
      const reel = (pressed.has('arrowup') ? 1 : 0) - (pressed.has('arrowdown') ? 1 : 0) + padReel + touchReel;
      touchReel = 0;
      airControl(u, dt, moveHeading != null ? mag : 0, reel);
    }
    if (canAct() && !isBotTurn()) {
      const turn = (pressed.has('arrowright') ? 1 : 0) - (pressed.has('arrowleft') ? 1 : 0), tilt = (pressed.has('arrowup') ? 1 : 0) - (pressed.has('arrowdown') ? 1 : 0);
      if (turn) S.yaw += turn * 75 * SENS[sens][1] * dt;
      if (tilt && !u.rope) aimTilt(tilt * 55 * SENS[sens][1] * dt);
    }
    if (thrustHeld && !(u && u.jet > 0 && u.air)) thrustHeld = false;
    if (charging) { S.power = Math.min(100, S.power + dt * 62); if (S.power >= 100) releaseFire(); }
    acc += dt;
    let steps = 0;
    while (acc >= STEP && steps < 14) { acc -= STEP; steps++; updateProjectiles(STEP); }
    if (steps >= 14) acc = 0;
    drawProjectiles(dt);
    for (let t = dt; t > 0; t -= 1 / 60) { const s = Math.min(t, 1 / 60); updateUnits(s); updateCrawler(s); }
    updateItems(dt);
    botUpdate(dt);
    phaseLogic(dt);
  }
  function frame(time) {
    requestAnimationFrame(frame);
    if (last) autoQuality(time - last);
    const dt = Math.min(.05, last ? (time - last) / 1000 : .016); last = time;
    padPoll(time, dt);
    if (!S) return;
    if ($('menu').classList.contains('active')) { attractFrame(time, dt); return; }
    updatePrompts();
    if (!$('game').classList.contains('active')) return;
    if (paused) { if (pausedFrames++ > 1) return; } else pausedFrames = 0;
    if (active && !paused) { update(dt); musicTick(dt); }
    updateParticles(dt);
    updateBodies(time, paused ? 0 : dt);
    if (hudDirty) updateHud();
    updateTimerText(); updateAim();
    worldFx(time, dt);
    cameraUpdate(dt); updateSpeeches(time);
    sky.position.copy(camera.position);
    renderer.render(scene, camera);
  }

  function worldFx(time, dt) {
    const t = time / 1000; grassU.time.value = t;
    water.position.y = S.water + Math.sin(t * 1.2) * .05;
    MAT.water.uniforms.time.value = t; MAT.water.uniforms.level.value = water.position.y; sky.material.uniforms.time.value = t;
    flashLight.intensity = Math.max(0, flashLight.intensity - dt * 14);
    const u = activeUnit();
    ropeLine.visible = !!(u && u.rope);
    if (ropeLine.visible) { const a = ropeLine.geometry.attributes.position; a.setXYZ(0, u.x, u.y + 1.05, u.z); a.setXYZ(1, u.rope.x, u.rope.y, u.rope.z); a.needsUpdate = true; }
    for (const p of projectiles) if (p.mesh.userData.spin) p.mesh.userData.spin.rotation.z += dt * 6;
  }
  // ---------- Eingabe ----------
  function pickGround(cx, cy) {
    const rect = renderer.domElement.getBoundingClientRect();
    raycaster.setFromCamera(new THREE.Vector2((cx - rect.left) / rect.width * 2 - 1, -((cy - rect.top) / rect.height * 2 - 1)), camera);
    const o = raycaster.ray.origin, d = raycaster.ray.direction;
    let prev = 0;
    for (let t = .5; t < 220; t += .4) {
      const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t;
      if (y <= Math.max(height(x, z), S.water)) {
        let a = prev, b = t;
        for (let i = 0; i < 8; i++) { const m = (a + b) / 2; if (o.y + d.y * m <= Math.max(height(o.x + d.x * m, o.z + d.z * m), S.water)) b = m; else a = m; }
        return { x: o.x + d.x * b, z: o.z + d.z * b };
      }
      prev = t;
    }
    return null;
  }
  function tapTarget(cx, cy) {
    if (!canAct() || isBotTurn()) return;
    const u = activeUnit(), rect = renderer.domElement.getBoundingClientRect();
    if (NEEDS_TARGET.has(S.weapon)) {
      const p = pickGround(cx, cy); if (!p) return;
      S.target = { x: p.x, y: height(p.x, p.z), z: p.z };
      targetMarker.visible = true; targetMarker.position.set(p.x, Math.max(S.target.y, S.water) + .1, p.z);
      S.yaw = Math.atan2(p.x - u.x, -(p.z - u.z)) * 180 / Math.PI; u.face = S.yaw;
      announce('Ziel gesetzt · ' + (S.weapon === 'homing' ? 'Feuer halten' : 'Feuer drücken'), 1600); sound(660, .08, 'triangle', .03);
      return;
    }
    let nearest = null, best = Infinity;
    for (const v of S.units) {
      if (!alive(v) || v.team === S.team) continue;
      const p = project(v.x, v.y + 1.2, v.z); if (p.z > 1) continue;
      const d = Math.hypot(rect.left + (p.x + 1) * rect.width / 2 - cx, rect.top + (1 - p.y) * rect.height / 2 - cy);
      if (d < best) { best = d; nearest = v; }
    }
    let target = nearest && best < Math.max(50, Math.min(rect.width, rect.height) * .1) ? nearest : null;
    if (!target) { const p = pickGround(cx, cy); if (p) target = p; }
    if (!target || Math.hypot(target.x - u.x, target.z - u.z) < 1) return;
    S.yaw = Math.atan2(target.x - u.x, -(target.z - u.z)) * 180 / Math.PI; u.face = S.yaw;
    if (overview) { overview = false; $('viewBtn').classList.remove('selected'); }
    if (nearest && target === nearest) announce('Blick auf ' + nearest.name, 1200);
  }
  const capture = (el, e) => { try { el.setPointerCapture(e.pointerId); } catch (_) {} };
  function addInput() {
    const el = renderer.domElement, pointers = new Map();
    let drag = null, pinch = 0;
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('pointerdown', e => {
      if (!active || paused) return;
      e.preventDefault(); capture(el, e);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); drag = null; return; }
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 };
    });
    el.addEventListener('pointermove', e => {
      const p = pointers.get(e.pointerId); if (!p) return;
      p.x = e.clientX; p.y = e.clientY;
      if (pointers.size === 2 && pinch) {
        const [a, b] = [...pointers.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
        camDistance = clamp(camDistance * pinch / Math.max(20, d), 7, 34); pinch = d; return;
      }
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
      drag.moved += Math.hypot(dx, dy);
      if (drag.moved < 8) return;
      if (overview) { overviewAz -= dx * .006; return; }
      if (!canAct() || isBotTurn()) return;
      aimDrag(dx, dy);
    });
    const up = e => {
      if (!pointers.has(e.pointerId)) return;
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinch = 0;
      if (drag && drag.id === e.pointerId) {
        if (e.type === 'pointerup' && drag.moved < 8) tapTarget(e.clientX, e.clientY);
        drag = null;
      }
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); camDistance = clamp(camDistance + Math.sign(e.deltaY) * 1.5, 7, 34); }, { passive: false });
    // Schwebender Stick: entsteht dort, wo der Daumen aufsetzt. Kurzes Antippen zählt als Tippen auf die Karte.
    const zone = $('stickZone'), stick = $('stick'), thumb = $('stickThumb');
    let st = null;
    const stickMove = e => {
      if (!st || st.id !== e.pointerId) return;
      const r = st.r, dx = e.clientX - st.x, dy = e.clientY - st.y, l = Math.max(r, Math.hypot(dx, dy));
      st.moved = Math.max(st.moved, Math.hypot(dx, dy)); stickX = dx / l; stickY = dy / l;
      thumb.style.transform = `translate(${stickX * r}px,${stickY * r}px)`;
    };
    zone.addEventListener('pointerdown', e => {
      if (!active || paused || st) return;
      e.preventDefault(); capture(zone, e);
      const b = stick.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2, onStick = Math.hypot(e.clientX - cx, e.clientY - cy) < b.width / 2;
      st = { id: e.pointerId, x: onStick ? cx : e.clientX, y: onStick ? cy : e.clientY, r: b.width * .36, moved: 0, at: performance.now(), onStick };
      if (!onStick) stick.style.transform = `translate(${e.clientX - cx}px,${e.clientY - cy}px)`;
      stickMove(e);
    });
    zone.addEventListener('pointermove', stickMove);
    const stopStick = e => {
      if (!st || st.id !== e.pointerId) return;
      const tap = e.type === 'pointerup' && !st.onStick && st.moved < 8 && performance.now() - st.at < 260;
      st = null; stickX = stickY = 0; thumb.style.transform = stick.style.transform = ''; if (tap) tapTarget(e.clientX, e.clientY);
    };
    zone.addEventListener('pointerup', stopStick); zone.addEventListener('pointercancel', stopStick);
    document.addEventListener('keydown', e => {
      const scope = navScope();
      if (scope) { if (navKey(e, scope)) e.preventDefault(); return; }
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      if (e.isTrusted && !e.repeat) setInputMode('kbd');
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab', 'backspace'].includes(k) && $('game').classList.contains('active')) e.preventDefault();
      if ((k === 'escape' || k === 'backspace') && cancelCharge()) return;
      if (k === 'escape') { if (!$('weaponPanel').hidden) $('weaponPanel').hidden = true; else togglePause(); return; }
      if (!active || paused) return;
      pressed.add(k);
      if (e.repeat) return;
      if (k === ' ') pressFire();
      if (k === 'enter') jump(false);
      if (k === 'backspace') jump(true);
      if (k === 'v') { overview = !overview; $('viewBtn').classList.toggle('selected', overview); }
      if (k === 'tab' && !isBotTurn()) openWeapons();
      if (/^[0-9]$/.test(k) && !isBotTurn()) { const w = WEAPONS[(+k + 9) % 10]; if (w) selectWeapon(w[0]); }
    });
    document.addEventListener('keyup', e => {
      const k = e.key.toLowerCase(); pressed.delete(k);
      if (k === ' ') releaseFire();
    });
    addEventListener('blur', () => { pressed.clear(); if (charging) releaseFire(); });
    document.addEventListener('pointerdown', e => { if (e.isTrusted) setInputMode(e.pointerType === 'touch' || e.pointerType === 'pen' ? 'touch' : 'mouse'); }, true);
    const fb = $('fireBtn');
    let fireId = null;
    // Feuer halten lädt, dabei mit demselben Finger nachzielen; auf „Abbrechen“ loslassen verwirft den Schuss
    const overCancel = e => { const r = $('cancelBtn').getBoundingClientRect(); return charging && r.width > 0 && e.clientX > r.left - 12 && e.clientX < r.right + 12 && e.clientY > r.top - 12 && e.clientY < r.bottom + 12; };
    fb.addEventListener('pointerdown', e => { if (!active || paused || isBotTurn()) return; e.preventDefault(); fireId = e.pointerId; fireDrag = { x: e.clientX, y: e.clientY, moved: 0 }; capture(fb, e); pressFire(); });
    fb.addEventListener('pointermove', e => {
      if (fireId !== e.pointerId || !fireDrag) return;
      const dx = e.clientX - fireDrag.x, dy = e.clientY - fireDrag.y; fireDrag.x = e.clientX; fireDrag.y = e.clientY; fireDrag.moved += Math.hypot(dx, dy);
      const over = overCancel(e); $('cancelBtn').classList.toggle('over', over);
      if (charging && !over && fireDrag.moved > 10 && canAct()) aimDrag(dx * .6, dy * .6);
    });
    fb.addEventListener('pointerup', e => { if (fireId !== e.pointerId) return; e.preventDefault(); fireId = null; $('cancelBtn').classList.remove('over'); if (overCancel(e)) cancelCharge(); else releaseFire(); });
    fb.addEventListener('pointercancel', e => { if (fireId === e.pointerId) { fireId = null; if (!cancelCharge()) releaseFire(); } });
  }
  function togglePause(force) {
    if (!active || !S) return;
    paused = force === undefined ? !paused : force;
    if (paused && charging) { charging = false; setCharge(false); }
    if (paused) $('weaponPanel').hidden = true;
    $('pause').hidden = !paused;
    $('pauseSoundBtn').textContent = 'Spielsound: ' + (soundEnabled ? 'An' : 'Aus');
    afterOverlay();
  }

  // ---------- Eingabe: Controller, Fokus-Navigation, Tasten-Hinweise ----------
  const PAD = { lock: -1, prev: [], ready: false, dir: null, dirNext: 0, selectAt: 0, ltHeld: false, ltOverview: false, zoom: 1, idx: -1, legendKey: '' };
  let padX = 0, padY = 0;
  const GLYPH = {
    xbox: { a: 'A', b: 'B', x: 'X', y: 'Y', lb: 'LB', rb: 'RB', lt: 'LT', rt: 'RT', select: '⧉', start: '☰', ls: 'L', rs: 'R', r3: 'R3', l3: 'L3', dpad: '✚' },
    ps: { a: '✕', b: '○', x: '□', y: '△', lb: 'L1', rb: 'R1', lt: 'L2', rt: 'R2', select: 'Create', start: 'Options', ls: 'L', rs: 'R', r3: 'R3', l3: 'L3', dpad: '✚' },
    nin: { a: 'A', b: 'B', x: 'Y', y: 'X', lb: 'L', rb: 'R', lt: 'ZL', rt: 'ZR', select: '−', start: '+', ls: 'L', rs: 'R', r3: 'R3', l3: 'L3', dpad: '✚' }
  };
  // Nintendo: Bestätigen rechts (A), Zurück unten (B) – gamepad.js tauscht die Knöpfe 0/1 dafür; ohne Tausch liegt B unten auf Knopf 0
  function padStyle(gp) {
    const N = window.EasyGamesPadNormal;
    let kind = N && N.kind ? N.kind() : null;
    if (!kind) { const id = (gp && gp.id || '').toLowerCase(); kind = /054c|playstation|dualshock|dualsense|sony|wireless controller/.test(id) ? 'ps' : /057e|nintendo|switch|joy-con|pro controller/.test(id) ? 'switch' : 'xbox'; }
    const swapped = kind === 'switch' && (N && N.swapped ? N.swapped() : true);
    Object.assign(GLYPH.nin, swapped ? { a: 'A', b: 'B' } : { a: 'B', b: 'A' });
    return kind === 'switch' ? 'nin' + (swapped ? '' : '0') : kind;
  }
  let padStyleKey = 'xbox';
  const g = n => `<kbd class="g ${padKind}" data-g="${n}">${GLYPH[padKind][n] || n}</kbd>`;
  const k = t => `<kbd class="g k">${t}</kbd>`;
  function setInputMode(mode) {
    if (mode === inputMode) return false;
    inputMode = mode;
    document.body.classList.remove('input-touch', 'input-pad', 'input-kbd', 'input-mouse');
    document.body.classList.add('input-' + mode);
    if (mode === 'touch' || mode === 'mouse') for (const el of document.querySelectorAll('.nav-focus')) el.classList.remove('nav-focus');
    else { const sc = navScope(); if (sc) ensureFocus(sc); }
    promptsDirty = true; hudDirty = true; PAD.legendKey = ''; padInfo();
    return true;
  }
  let promptsDirty = true, promptScope = null;
  function firstPad() {
    const list = navigator.getGamepads ? navigator.getGamepads() : [];
    if (PAD.idx >= 0 && list[PAD.idx] && list[PAD.idx].connected !== false) return list[PAD.idx];
    for (let i = 0; i < list.length; i++) if (list[i] && list[i].connected !== false && list[i].buttons && list[i].buttons.length >= 10) { PAD.idx = i; return list[i]; }
    PAD.idx = -1; return null;
  }
  function rumble(strong, weak, ms) {
    if (inputMode !== 'pad' || !vib) return;
    const gp = firstPad(), va = gp && gp.vibrationActuator;
    if (va && va.playEffect) try { va.playEffect('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak }).catch(() => {}); } catch (_) {}
  }
  const dz = v => Math.abs(v) < .2 ? 0 : (v - Math.sign(v) * .2) / .8;
  function padPoll(time, dt) {
    const gp = firstPad();
    if (!gp) { PAD.prev = []; PAD.ready = false; padX = padY = 0; return; }
    const now = gp.buttons.map(b => !!b && (b.pressed || b.value > .5));
    for (const i of [6, 7]) { const b = gp.buttons[i], v = b ? (b.value > 0 ? b.value : b.pressed ? 1 : 0) : 0; now[i] = v > (PAD.prev[i] ? .12 : .35); }
    const ax = gp.axes.map(v => dz(v || 0));
    if (!PAD.ready) { PAD.prev = []; PAD.ready = true; }
    const hit = i => now[i] && !PAD.prev[i], rel = i => !now[i] && PAD.prev[i];
    const dir = now[12] || ax[1] < -.6 ? 'up' : now[13] || ax[1] > .6 ? 'down' : now[14] || ax[0] < -.6 ? 'left' : now[15] || ax[0] > .6 ? 'right' : null;
    const any = now.some((b, i) => b && !PAD.prev[i]) || ax.some(v => Math.abs(v) > .5);
    if (any) {
      const style = padStyle(gp), kind = style.slice(0, 3) === 'nin' ? 'nin' : style;
      if (style !== padStyleKey) { padStyleKey = style; padKind = kind; promptsDirty = true; PAD.legendKey = ''; padInfo(gp); if (helpOpen()) renderHelp(); }
      // Wechsel zum Controller: erster Druck zeigt nur den Fokusrahmen
      if (setInputMode('pad') && navScope()) { PAD.prev = now; PAD.dir = dir; return; }
    }
    const scope = navScope();
    // Richtung fürs Menü: Steuerkreuz oder linker Stick, mit Wiederholung beim Halten
    if (scope) {
      padX = padY = 0;
      if (charging) releaseFire();
      const wheel = scope.id === 'weaponPanel';
      if (wheel && Math.hypot(ax[0], ax[1]) > .5) { wheelPoint(ax[0], ax[1]); PAD.dir = dir; }
      else if (dir !== PAD.dir) { PAD.dir = dir; PAD.dirNext = time + 380; if (dir) navDir(dir); }
      else if (dir && time > PAD.dirNext) { PAD.dirNext = time + 110; navDir(dir); }
      if (hit(0)) navActivate();
      else if (hit(1)) navBack();
      else if (hit(9)) { if (scope.id === 'pause') togglePause(false); else if (scope.id === 'weaponPanel') $('weaponPanel').hidden = true; }
      else if (scope.id === 'weaponPanel' && (hit(2) || hit(3))) $('weaponPanel').hidden = true;
      else if (hit(4) || hit(5)) stepTab(scope, hit(4) ? -1 : 1);
      if (rs(ax[3])) scope.querySelector('.dialog.wide')?.scrollBy(0, ax[3] * dt * 600);
      PAD.prev = now; PAD.selectAt = 0; return;
    }
    PAD.dir = dir;
    const playing = $('game').classList.contains('active') && S && active && !paused;
    if (hit(9) && $('game').classList.contains('active') && active) { togglePause(true); PAD.prev = now; return; }
    if (!playing) { padX = padY = 0; PAD.prev = now; return; }
    const mine = !isBotTurn();
    padReel = 0;
    padX = mine && !charging ? ax[0] : 0; padY = mine && !charging ? ax[1] : 0;   // beim Kraft-Laden steht das Kommando still (wie in klassischen Artillerie-Spielen)
    if (mine) {
      const targeting = NEEDS_TARGET.has(S.weapon) && S.phase === 'aim' && (now[6] || S.weapon !== 'homing');
      // LT halten: Übersicht zum Zielen
      if (now[6] && NEEDS_TARGET.has(S.weapon) && !PAD.ltHeld) { PAD.ltHeld = true; if (!overview) { overview = true; PAD.ltOverview = true; $('viewBtn').classList.add('selected'); } if (!S.target) defaultTarget(); }
      if (!now[6] && PAD.ltHeld) { PAD.ltHeld = false; if (PAD.ltOverview && S.weapon === 'homing') { overview = false; $('viewBtn').classList.remove('selected'); } PAD.ltOverview = false; }
      const rx = ax[2] || 0, ry = ax[3] || 0;
      if (targeting && S.target) {
        moveTarget((rx + (now[6] ? ax[0] : 0)) * dt * 16, (ry + (now[6] ? ax[1] : 0)) * dt * 16);
        if (now[6]) padX = padY = 0;
      } else if (overview) overviewAz -= rx * dt * 1.8;
      else if (canAct() && activeUnit().rope) { padReel = -ry; if (rx) S.yaw += rx * Math.abs(rx) * 110 * dt; }
      else if (canAct()) {
        const u = activeUnit();
        // Kurve: kleiner Ausschlag = feines Zielen, voller Ausschlag = schnelles Drehen
        if (rx) { S.yaw += rx * Math.abs(rx) * (charging ? 45 : 120) * SENS[sens][1] * dt; PAD.lock = -1; }
        if (ry) aimTilt(-ry * Math.abs(ry) * (charging ? 30 : 64) * SENS[sens][1] * dt);
      }
      if (canAct()) {
        if (now[12] || now[13]) S.angle = clamp(S.angle + (now[12] ? 1 : -1) * 22 * dt, -80, 85);
        if (now[14] || now[15]) { S.yaw += (now[15] ? 1 : -1) * 30 * dt; }
      }
      if (hit(6) && !NEEDS_TARGET.has(S.weapon) && canAct()) lockNext();
      if (hit(0)) jump(false);
      if (hit(1) && !cancelCharge()) jump(true);
      if (hit(2) && canAct() && shotsLeft === 0) openWeapons();
      if (hit(3)) { overview = !overview; PAD.ltOverview = false; $('viewBtn').classList.toggle('selected', overview); }
      if (hit(4)) cycleWeapon(-1);
      if (hit(5)) cycleWeapon(1);
      if (hit(7)) pressFire();
      if (charging) padX = padY = 0;
      if (rel(7)) releaseFire();
      if (hit(11)) { PAD.zoom = (PAD.zoom + 1) % 3; camDistance = [6.5, camBase(), 16][PAD.zoom]; }
      if (hit(10)) { overview = false; $('viewBtn').classList.remove('selected'); cameraAz = S.yaw; }
      // Select halten: Zug beenden
      if (now[8] && !now[9] && canAct() && shotsLeft === 0) {
        if (!PAD.selectAt) PAD.selectAt = time;
        const p = Math.min(1, (time - PAD.selectAt) / 700);
        const bar = document.querySelector('#padLegend .hold b'); if (bar) bar.style.setProperty('--p', Math.round(p * 100) + '%');
        if (p >= 1) { PAD.selectAt = 0; passTurn(); }
      } else if (PAD.selectAt) { PAD.selectAt = 0; const bar = document.querySelector('#padLegend .hold b'); if (bar) bar.style.setProperty('--p', '0%'); }
    }
    PAD.prev = now;
  }
  const rs = v => Math.abs(v || 0) > .3;
  // Zielhilfe: dreht zum nächsten Gegner, jeder weitere Druck zum nächsten (nach Entfernung sortiert)
  function lockNext() {
    const u = activeUnit(); if (!u) return;
    const foes = S.units.filter(v => alive(v) && v.team !== u.team).sort((a, b) => Math.hypot(a.x - u.x, a.z - u.z) - Math.hypot(b.x - u.x, b.z - u.z));
    if (!foes.length) return;
    PAD.lock = (PAD.lock + 1) % foes.length;
    const v = foes[PAD.lock], d = Math.hypot(v.x - u.x, v.z - u.z);
    S.yaw = Math.atan2(v.x - u.x, -(v.z - u.z)) * 180 / Math.PI; u.face = S.yaw;
    if (overview) { overview = false; $('viewBtn').classList.remove('selected'); }
    announce(v.name + ', ' + Math.round(d) + ' m entfernt', 1300);
    sound(760, .05, 'triangle', .02); rumble(.05, .2, 40);
  }
  function defaultTarget() {
    const u = activeUnit(); if (!u) return;
    let t;
    if (S.weapon === 'teleport') { const a = S.yaw * Math.PI / 180; t = { x: u.x + Math.sin(a) * 8, z: u.z - Math.cos(a) * 8 }; }
    else { const e = nearestEnemy(u); t = e ? { x: e.x, z: e.z } : { x: u.x, z: u.z }; }
    setTarget(t.x, t.z);
  }
  function setTarget(x, z) {
    x = clamp(x, -HALF + 1.5, HALF - 1.5); z = clamp(z, -HALF + 1.5, HALF - 1.5);
    S.target = { x, y: height(x, z), z };
    targetMarker.visible = true; targetMarker.position.set(x, Math.max(S.target.y, S.water) + .1, z);
    if (S.weapon !== 'homing') { const u = activeUnit(); S.yaw = Math.atan2(x - u.x, -(z - u.z)) * 180 / Math.PI; u.face = S.yaw; }
  }
  function moveTarget(mx, mz) {
    if (!mx && !mz) return;
    // relativ zur Kamera: Stick nach oben = vom Betrachter weg
    const fx = cameraFocus ? cameraFocus.x - camera.position.x : 0, fz = cameraFocus ? cameraFocus.z - camera.position.z : -1, l = Math.hypot(fx, fz) || 1;
    const f = { x: fx / l, z: fz / l }, r = { x: -f.z, z: f.x };
    setTarget(S.target.x + r.x * mx - f.x * mz, S.target.z + r.z * mx - f.z * mz);
  }
  function cycleWeapon(d) {
    if (!S || S.phase !== 'aim' || shotsLeft > 0 || isBotTurn()) return;
    let i = WEAPONS.findIndex(w => w[0] === S.weapon);
    for (let n = 0; n < WEAPONS.length; n++) {
      i = (i + d + WEAPONS.length) % WEAPONS.length;
      if (ammoOf(S.team, WEAPONS[i][0]) !== 0) { selectWeapon(WEAPONS[i][0]); break; }
    }
    sound(560 + d * 40, .05, 'triangle', .02);
    const el = document.querySelector('.h-weapon'); el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap');
  }
  function openWeapons() {
    if (!canAct() || isBotTurn() || shotsLeft > 0) return;
    wheelPage = Math.max(0, WHEEL.findIndex(w => w[1].includes(S.weapon))); $('weaponPanel').hidden = false; renderWheel();
    if (inputMode === 'pad' || inputMode === 'kbd') { const b = $('weaponGrid').querySelector('.chosen') || $('weaponGrid').querySelector('button:not(:disabled)'); if (b) navFocus(b); }
  }
  function renderWheel() {
    const keep = document.querySelector('#weaponGrid .nav-focus')?.dataset.weapon, list = WHEEL[wheelPage][1];
    $('wheelTabs').innerHTML = WHEEL.map((w, i) => `<button data-wheel="${i}" tabindex="-1" class="${i === wheelPage ? 'on' : ''}">${w[0]}</button>`).join('');
    $('wheelL').innerHTML = g('lb'); $('wheelR').innerHTML = g('rb');
    $('weaponGrid').innerHTML = list.map((k, i) => {
      const a = ammoOf(S.team, k), t = i / list.length * Math.PI * 2;
      return `<button data-weapon="${k}" style="--x:${Math.sin(t).toFixed(3)};--y:${(-Math.cos(t)).toFixed(3)}" class="${S.weapon === k ? 'chosen' : ''}" aria-label="${LABEL[k][2]}" ${a === 0 ? 'disabled' : ''}>${ico(k)}<small>${a < 0 ? '∞' : a + '×'}</small></button>`;
    }).join('');
    const f = keep && $('weaponGrid').querySelector(`[data-weapon="${keep}"]:not(:disabled)`); if (f) navFocus(f);
    wheelInfo(f ? keep : list.includes(S.weapon) ? S.weapon : list[0]);
  }
  function wheelInfo(k) { const w = LABEL[k]; if (w) $('wheelMid').innerHTML = `<strong>${w[2]}</strong><p>${w[3]}</p>`; }
  function wheelTurn(d) {
    wheelPage = (wheelPage + d + WHEEL.length) % WHEEL.length; renderWheel(); sound(620, .04, 'triangle', .015);
    const b = $('weaponGrid').querySelector('.chosen') || $('weaponGrid').querySelector('button:not(:disabled)');
    if (b) { if (inputMode === 'pad' || inputMode === 'kbd') navFocus(b); wheelInfo(b.dataset.weapon); }
  }
  // Stick zeigt direkt auf das Feld im Rad
  function wheelPoint(x, y) {
    let best = null, top = -2;
    for (const b of $('weaponGrid').children) { if (b.disabled) continue; const v = (+b.style.getPropertyValue('--x') * x + +b.style.getPropertyValue('--y') * y) / Math.hypot(x, y); if (v > top) { top = v; best = b; } }
    if (best && !best.classList.contains('nav-focus')) { navFocus(best); sound(720, .03, 'triangle', .012); }
  }
  function stepTab(scope, d) {
    if (scope.id === 'help') helpTab(d); else if (scope.id === 'weaponPanel') wheelTurn(d);
    else if (scope.id === 'menu') { const t = ['campaign', 'cpu', 'local', 'options']; setTab(t[(t.indexOf(menuTab) + d + 4) % 4]); sound(620, .04, 'triangle', .015); }
  }
  function passTurn() {
    if (canAct() && !isBotTurn() && shotsLeft === 0) { announce('Zug beendet'); say(activeUnit(), 'pass'); endTurn(); }
  }
  function turnBanner(head, name, team) {
    const el = $('turnBanner');
    $('turnBannerTeam').textContent = head; $('turnBannerName').textContent = name;
    el.classList.toggle('blue', team === 1); el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  }
  function renderPadLegend() {
    if (!S || inputMode === 'touch') return;
    const tgt = NEEDS_TARGET.has(S.weapon), pad = inputMode === 'pad', key = inputMode + padKind + S.weapon + charging;
    if (key === PAD.legendKey) return; PAD.legendKey = key;
    const items = pad ? [[g('rt'), TOOLS.has(S.weapon) ? 'Einsetzen' : 'Feuer'], [g(tgt ? 'rs' : 'lt'), tgt ? 'Ziel bewegen' : 'Nächster Gegner'], [g('x'), 'Waffenrad'], [g('a'), 'Sprung']]
      : [[k('Leertaste'), TOOLS.has(S.weapon) ? 'Einsetzen' : 'Feuer'], [inputMode === 'mouse' ? 'Ziehen' : k('← ↑ → ↓'), 'Zielen'], [k('Tab'), 'Waffenrad'], [k('Enter'), 'Sprung']];
    if (charging) items.splice(1, 3, [pad ? g('b') : k('Esc'), 'Abbrechen']);
    $('padLegend').innerHTML = items.map(([a, b]) => `<span>${b}${a}</span>`).join('') + (pad && !charging ? `<span class="hold"><i><b></b></i>Zug beenden${g('select')}</span>` : '');
  }
  // Fokus-Navigation (Controller, Tastatur, TV-Fernbedienung)
  const OVERLAYS = ['confirm', 'rules', 'help', 'cloud', 'pause', 'result'];
  function navScope() {
    for (const id of OVERLAYS) if (!$(id).hidden) return $(id);
    if ($('game').classList.contains('active') && !$('weaponPanel').hidden) return $('weaponPanel');
    if ($('menu').classList.contains('active')) return $('menu');
    return null;
  }
  function focusables(scope) {
    return [...scope.querySelectorAll('button, a[href], input, textarea, select, [tabindex="0"]')].filter(e => !e.disabled && !e.closest('[hidden]') && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
  }
  function navFocus(el) {
    for (const o of document.querySelectorAll('.nav-focus')) if (o !== el) o.classList.remove('nav-focus');
    el.classList.add('nav-focus');
    try { el.focus({ preventScroll: true }); } catch (_) {}
    if (el.dataset.weapon) wheelInfo(el.dataset.weapon);
    if (el.classList.contains('card')) { showCard(el); pickCard(el); } else el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    promptsDirty = true;
  }
  function current(scope) {
    const a = document.querySelector('.nav-focus');
    return a && scope.contains(a) && focusables(scope).includes(a) ? a : null;
  }
  function ensureFocus(scope) {
    const cur = current(scope); if (cur) return cur;
    const list = focusables(scope); if (!list.length) return null;
    const pref = list.find(e => e.matches('[data-autofocus]')) || list.find(e => e.matches('.primary')) || list[0];
    navFocus(pref); return pref;
  }
  function navDir(dir) {
    const scope = navScope(); if (!scope) return;
    const cur = current(scope);
    if (!cur) { ensureFocus(scope); return; }
    if ((dir === 'left' || dir === 'right') && cur.classList.contains('cycler')) { cycleOpt(cur, dir === 'left' ? -1 : 1); return; }
    // Regelzeilen: links/rechts ändern den Wert, hoch/runter gehen deshalb der Reihe nach durch (auch zweispaltig)
    const group = cur.classList.contains('opt') && (dir === 'up' || dir === 'down') && cur.closest('#setup, #rulesList, #optionsPage');
    if (group) { const row = focusables(scope).filter(e => group.contains(e)), next = row[row.indexOf(cur) + (dir === 'up' ? -1 : 1)]; if (next) { navFocus(next); sound(720, .03, 'triangle', .012); return; } }
    const r0 = cur.getBoundingClientRect(), cx = r0.left + r0.width / 2, cy = r0.top + r0.height / 2;
    const v = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[dir];
    let best = null, bestScore = Infinity;
    const list = focusables(scope);
    for (const e of list) {
      if (e === cur) continue;
      const r = e.getBoundingClientRect(), ex = r.left + r.width / 2, ey = r.top + r.height / 2;
      const dx = ex - cx, dy = ey - cy, main = dx * v[0] + dy * v[1];
      if (main <= 4) continue;
      const side = Math.abs(dx * v[1]) + Math.abs(dy * v[0]);
      const score = main + side * 2.2;
      if (score < bestScore) { bestScore = score; best = e; }
    }
    if (!best && (dir === 'up' || dir === 'down')) {   // am Rand: einmal herum
      const sorted = list.slice().sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
      best = dir === 'down' ? sorted[0] : sorted[sorted.length - 1];
      if (best === cur) best = null;
    }
    if (best) { navFocus(best); sound(720, .03, 'triangle', .012); }
  }
  function navActivate() {
    const scope = navScope(); if (!scope) return;
    const cur = current(scope) || ensureFocus(scope); if (!cur) return;
    sound(880, .05, 'triangle', .018);
    if (cur.classList.contains('card')) $('newGame').click(); else cur.click();
  }
  function navBack() {
    const scope = navScope(); if (!scope) return;
    if (scope.id === 'pause') { togglePause(false); return; }
    if (scope.id === 'weaponPanel') { $('weaponPanel').hidden = true; return; }
    const b = [...scope.querySelectorAll('[data-back]')].find(e => !e.closest('[hidden]') && e.getClientRects().length);
    if (b) { sound(420, .05, 'triangle', .015); b.click(); }
  }
  function navKey(e, scope) {
    const key = e.key, t = document.activeElement;
    const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT');
    if (typing && key !== 'Escape') return false;
    const dirs = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
    if (dirs[key]) { if (!setInputMode('kbd')) navDir(dirs[key]); return true; }
    if (key === 'Enter' || key === ' ') { if (!setInputMode('kbd') && !e.repeat) navActivate(); return true; }
    if (key === 'Escape' || key === 'Backspace' || key === 'GoBack' || key === 'BrowserBack') { navBack(); return true; }
    if (scope.id === 'weaponPanel') {
      if (key === 'Tab') { $('weaponPanel').hidden = true; return true; }
      if (/^[qe]$/i.test(key)) { wheelTurn(/q/i.test(key) ? -1 : 1); return true; }
      if (/^[0-9]$/.test(key)) { const w = WEAPONS[(+key + 9) % 10]; if (w) { selectWeapon(w[0]); $('weaponPanel').hidden = true; } return true; }
    }
    if (/^[qe]$/i.test(key)) { setInputMode('kbd'); stepTab(scope, /q/i.test(key) ? -1 : 1); return true; }
    if (key === 'Tab') { navDir(e.shiftKey ? 'up' : 'down'); return true; }
    return false;
  }
  function updatePrompts() {
    const scope = navScope(), show = !!scope && (inputMode === 'pad' || inputMode === 'kbd');
    document.body.classList.toggle('prompts', show);
    if (!show || (!promptsDirty && promptScope === scope)) return;
    promptsDirty = false; promptScope = scope;
    const pad = inputMode === 'pad', cur = current(scope);
    const parts = [[pad ? g('a') : k('Enter'), cur && cur.classList.contains('card') ? 'Starten' : 'Auswählen']];
    if (cur && cur.classList.contains('cycler')) parts.unshift([pad ? g('dpad') : k('← →'), 'Ändern']);
    if (scope.id !== 'menu' && scope.id !== 'result') parts.push([pad ? g('b') : k('Esc'), scope.id === 'pause' ? 'Weiter' : 'Zurück']);
    if (['help', 'menu', 'weaponPanel'].includes(scope.id)) parts.push([pad ? g('lb') + g('rb') : k('Q') + k('E'), scope.id === 'weaponPanel' ? 'Nächstes Rad' : 'Bereich']);
    $('menuL').innerHTML = g('lb'); $('menuR').innerHTML = g('rb');
    $('promptBar').innerHTML = parts.map(([a, b]) => `<span>${a}${b}</span>`).join('');
  }
  // Bestätigung ohne Browser-Dialog (Controller-tauglich)
  let confirmResolve = null;
  function ask(text, yes = 'Ja') {
    return new Promise(res => {
      $('confirmText').textContent = text; $('confirmYes').textContent = yes;
      confirmResolve = res; $('confirm').hidden = false;
      if (inputMode !== 'touch' && inputMode !== 'mouse') navFocus($('confirmNo'));
    });
  }
  function closeConfirm(v) { $('confirm').hidden = true; const r = confirmResolve; confirmResolve = null; if (r) r(v); afterOverlay(); }
  function afterOverlay() { const sc = navScope(); if (sc && (inputMode === 'pad' || inputMode === 'kbd')) ensureFocus(sc); promptsDirty = true; }
  // Steuerungs-Übersicht
  let helpMode = 'pad';
  function helpTab(d) { const order = ['pad', 'kbd', 'touch']; helpMode = order[(order.indexOf(helpMode) + d + 3) % 3]; renderHelp(); }
  function renderHelp() {
    for (const b of document.querySelectorAll('[data-help]')) b.classList.toggle('on', b.dataset.help === helpMode);
    $('tabL').innerHTML = g('lb'); $('tabR').innerHTML = g('rb');
    const rows = {
      pad: [[g('ls'), 'Laufen, unabhängig vom Zielen'], [g('rs'), 'Zielen: Richtung und Winkel'], [g('rt'), 'Halten lädt, Loslassen feuert'], [g('b'), 'Salto rückwärts, beim Laden: Schuss abbrechen'], [g('a'), 'Sprung in Laufrichtung'], [g('lt'), 'Zum nächsten Gegner drehen, bei Luftangriff und Co. Ziel setzen'],
        [g('x'), 'Waffenrad: Stick zeigt auf die Waffe'], [g('lb') + g('rb'), 'Waffe oder Bereich wechseln'], [g('y'), 'Übersicht der Karte'], [g('dpad'), 'Feinzielen'], [g('l3') + g('r3'), 'Kamera zurücksetzen, Zoom'], [g('select'), 'Halten: Zug beenden'], [g('start'), 'Pause'], [g('ls') + g('rs'), 'Am Seil: schwingen, Seil kürzen']],
      kbd: [[k('W') + k('A') + k('S') + k('D'), 'Laufen, unabhängig vom Zielen'], [k('← ↑ → ↓'), 'Zielen'], ['Maus', 'Ziehen zielt, Klick dreht zum Gegner oder setzt das Ziel, Rad zoomt'], [k('Leertaste'), 'Halten lädt, Loslassen feuert'], [k('Esc') + k('⌫'), 'Beim Laden: Schuss abbrechen'], [k('Enter'), 'Sprung in Laufrichtung'], [k('⌫'), 'Salto rückwärts'],
        [k('Tab'), 'Waffenrad'], [k('1') + k('0'), 'Waffe direkt'], [k('V'), 'Übersicht'], [k('Esc'), 'Pause'], [k('Q') + k('E'), 'Menübereich wechseln'], [k('↑') + k('↓'), 'Am Seil: kürzen, verlängern'], [k('← ↑ → ↓') + k('Enter'), 'TV-Fernbedienung: Menüs']],
      touch: [['Links', 'Daumen auflegen und laufen, der Stick kommt zum Finger'], ['Wischen', 'Überall sonst: zielen'], ['Feuer', 'Halten lädt, mit demselben Finger nachzielen, Loslassen feuert'], ['Abbrechen', 'Finger beim Laden auf „Abbrechen“ ziehen'], ['Antippen', 'Gegner: hindrehen. Karte: Ziel setzen'], ['Waffe', 'Antippen öffnet das Waffenrad, die Pfeile wechseln direkt'], ['Zwei Finger', 'Zoom'], ['Am Seil', 'Stick schwingt, Wischen hoch/runter kürzt das Seil, Feuer löst']]
    }[helpMode];
    $('helpBody').innerHTML = rows.map(([a, b]) => `<div><span>${a}</span><span>${b}</span></div>`).join('');
  }
  function helpOpen() { return !$('help').hidden; }
  // Statusleiste wie an der Konsole: Eingabegerät und Uhrzeit
  const PAD_NAMES = { xbox: 'Xbox-Controller', ps: 'PlayStation-Controller', nin: 'Switch-Controller' };
  function padInfo() {
    const el = $('sysPad'); if (!el) return;
    const t = { pad: PAD_NAMES[padKind], kbd: 'Tastatur', mouse: 'Maus', touch: 'Touch' }[inputMode] || '';
    if (el.textContent !== t) el.textContent = t;
    document.body.dataset.pad = padKind;
  }
  function clockTick() { const d = new Date(), el = $('sysClock'); if (el) el.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function openHelp() { helpMode = inputMode === 'pad' ? 'pad' : inputMode === 'touch' ? 'touch' : 'kbd'; renderHelp(); $('help').hidden = false; afterOverlay(); }

  // ---------- Menü & Start ----------
  const WORLD_INFO = { island: ['', 'Inselgruppe & Brücken'], desert: ['', 'Tafelberge & Fluss'], snow: ['', 'Zwei Burgen mit Mauern'], volcano: ['', 'Ringinsel im Lavasee'], temple: ['', 'Stufentempel im Wassergraben'], wreck: ['', 'Docks, Kräne & Schiffswrack'], reef: ['', 'Ringatoll mit Lagune & Felsnadeln'], swamp: ['', 'Kleine Moorinseln & Riesenpilze'], moon: ['', 'Krater & halbe Schwerkraft'], neon: ['', 'Dächer & Straßenschluchten bei Nacht'] };
  const QUALITY = { auto: 'Automatisch', high: 'Hoch', mid: 'Ausgewogen', low: 'Leistung' };
  function readSettings() { try { return JSON.parse(localStorage.getItem(SETTINGS) || '{}'); } catch (_) { return {}; } }
  function writeSettings() {
    try { localStorage.setItem(SETTINGS, JSON.stringify({ mode: $('mode').value, difficulty: $('difficulty').value, world: menuWorld, worms: $('worms').value, level: menuLevel, quality, rules, sens, invert, hand, vib })); } catch (_) {}
  }
  function stepSelect(sel, d) { const n = sel.options.length; sel.selectedIndex = (sel.selectedIndex + d + n) % n; }
  function cycleOpt(el, d) {
    const opt = el.dataset.opt;
    if (opt.startsWith('rule:')) cycleRule(opt.slice(5), d);
    if (opt === 'difficulty') stepSelect($('difficulty'), d);
    else if (opt === 'worms') stepSelect($('worms'), d);
    else if (opt === 'sens') { const q = Object.keys(SENS); sens = q[(q.indexOf(sens) + d + 3) % 3]; }
    else if (opt === 'invert') invert = !invert;
    else if (opt === 'hand') hand = hand === 'right' ? 'left' : 'right';
    else if (opt === 'vib') { vib = !vib; if (vib) rumble(.4, .6, 180); }
    else if (opt === 'sound') setSound(!soundEnabled);
    else if (opt === 'quality') { const q = Object.keys(QUALITY); quality = q[(q.indexOf(quality) + d + q.length) % q.length]; applyQuality(); }
    sound(d > 0 ? 620 : 540, .06, 'triangle', .02);
    refreshMenu(); writeSettings();
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  }
  const previewWorld = () => $('mode').value === 'campaign' ? levelConfig(menuLevel).world : menuWorld;
  let cardsKey = '';
  // Karten: im Feldzug die Missionen, sonst die Welten
  function renderCards() {
    const campaign = $('mode').value === 'campaign', key = (campaign ? 'c' + progress : 'w');
    if (key !== cardsKey) {
      cardsKey = key;
      const list = campaign ? LEVELS.map((l, i) => [i + 1, l[2]]) : WORLD_ORDER.map(w => [0, w]);
      if (campaign && progress > LEVELS.length) list.push([progress, levelConfig(progress).world]);
      $('cards').innerHTML = list.map(([lv, w]) => `<button class="card${lv && lv < progress ? ' done' : ''}" role="option" data-${lv ? 'level="' + lv + '"' : 'world="' + w + '"'} style="background-image:url(karten/${w}.webp)" ${lv > progress ? 'disabled' : ''}>${lv ? `<em>${lv > LEVELS.length ? '∞' : lv}</em>` : ''}${lv > progress ? ico('lock') : ''}<span>${worlds[w].name}</span></button>`).join('');
    }
    for (const c of $('cards').children) { const on = campaign ? +c.dataset.level === menuLevel : c.dataset.world === menuWorld; c.classList.toggle('on', on); c.setAttribute('aria-selected', on); }
  }
  function showCard(el, smooth = true) { const b = $('cards'); b.scrollTo({ left: el.offsetLeft - (b.clientWidth - el.offsetWidth) / 2, behavior: smooth ? 'smooth' : 'auto' }); }
  function pickCard(el) {
    if (el.disabled || el.classList.contains('on')) return;
    if (el.dataset.level) menuLevel = +el.dataset.level; else menuWorld = el.dataset.world;
    refreshMenu(); writeSettings();
  }
  function setTab(t) {
    menuTab = t; const opts = t === 'options';
    if (!opts) $('mode').value = t;
    $('playPage').hidden = opts; $('optionsPage').hidden = !opts;
    refreshMenu(); writeSettings();
    if (!opts) { const on = $('cards').querySelector('.on'); if (on) showCard(on, false); }
    const had = document.querySelector('.nav-focus'); if (had && !had.getClientRects().length) had.classList.remove('nav-focus');
    afterOverlay();
  }
  const rulesChanged = () => Object.keys(RULES).filter(k => rules[k] !== RULES[k][2]).length;
  function refreshMenu() {
    const mode = $('mode').value, campaign = mode === 'campaign';
    menuLevel = clamp(menuLevel, 1, progress);
    for (const b of document.querySelectorAll('[data-tab]')) { b.classList.toggle('on', b.dataset.tab === menuTab); b.setAttribute('aria-current', b.dataset.tab === menuTab ? 'page' : 'false'); }
    $('wormsRow').hidden = campaign; $('rulesBtn').hidden = campaign;
    const c = levelConfig(menuLevel), world = previewWorld(), w = +$('worms').value || 4;
    renderCards();
    $('wormsVal').textContent = w; $('difficultyVal').textContent = $('difficulty').selectedOptions[0].textContent;
    const n = rulesChanged(); $('rulesVal').textContent = n ? n + ' geändert' : 'Standard';
    $('soundVal').textContent = soundEnabled ? 'An' : 'Aus'; $('qualityVal').textContent = QUALITY[quality];
    $('sensVal').textContent = SENS[sens][0]; $('invertVal').textContent = invert ? 'An' : 'Aus'; $('handVal').textContent = hand === 'left' ? 'Links' : 'Rechts'; $('vibVal').textContent = vib ? 'An' : 'Aus';
    $('game').classList.toggle('left-hand', hand === 'left');
    $('infoEyebrow').textContent = campaign ? (menuLevel > LEVELS.length ? 'Endlosmodus, Mission ' : 'Mission ') + menuLevel : mode === 'local' ? 'Zu zweit an einem Gerät' : 'Gegen den Computer';
    $('infoTitle').textContent = worlds[world].name;
    $('infoText').textContent = WORLD_INFO[world][1] + '. ' + (campaign ? `${c.mines} Minen, Sudden Death ab Runde ${c.suddenDeath}.` : `${rules.time} Sekunden je Zug, ${rules.hp} Lebenspunkte.`);
    $('infoRed').textContent = campaign ? c.player : w; $('infoBlue').textContent = campaign ? c.enemy : w;
    $('infoRedName').textContent = mode === 'local' ? 'Team Rot' : 'Dein Trupp'; $('infoBlueName').textContent = mode === 'local' ? 'Team Blau' : 'Computer';
    $('startLabel').textContent = campaign ? 'Mission starten' : 'Gefecht starten';
    promptsDirty = true;
    if ($('menu').classList.contains('active')) scheduleAttract();
  }
  // Menü-Hintergrund: die gewählte Karte in 3D, beide Trupps stehen bereit
  let attractTimer = 0;
  function scheduleAttract() { clearTimeout(attractTimer); attractTimer = setTimeout(() => buildAttract(), 220); }
  function buildAttract(force) {
    const world = previewWorld();
    if (!force && (!$('menu').classList.contains('active') || (attract && attract.world === world))) return;
    matchId++; active = false; paused = false; celebrate = null; bot = null;
    for (const p of projectiles.slice()) removeProjectile(p);
    for (const p of particles) { scene.remove(p.mesh); if (p.own) p.mesh.material.dispose(); }
    particles = []; events = []; if (crawler) { scene.remove(crawler.mesh); crawler = null; }
    newState({ mode: 'cpu', level: 0, difficulty: 'normal', world, player: 4, enemy: 4, mines: 2, barrels: 4, skill: .5, suddenDeath: 99, windMax: 1, enemyHp: 100 });
    S.phase = 'menu'; S.current = -1;
    targetMarker.visible = false; crosshair.visible = false; arrow.visible = false; aimLine.visible = false;
    applyWorld(); buildTerrain(); addDecor(); syncBodies(); syncItems();
    attract = { world, t: Math.random() * 40, next: 1 };
  }
  function attractFrame(time, dt) {
    if (!attract) return;
    attract.t += dt; attract.next -= dt;
    if (attract.next < 0 && S.units.length) {
      attract.next = rand(.8, 1.8);
      const u = S.units[Math.floor(Math.random() * S.units.length)];
      cue(u, ['dance', 'yes', 'no', 'throw', 'jump'][Math.floor(Math.random() * 5)], 1600);
    }
    updateParticles(dt); updateBodies(time, dt);
    const a = attract.t * .07, wide = innerWidth > innerHeight;
    const d = wide ? 21 : 27, cx = Math.sin(a) * d, cz = Math.cos(a) * d;
    camera.position.set(cx, Math.max(wide ? 10 : 15, height(cx, cz) + 4, height(cx * .7, cz * .7) + 4), cz);
    camera.lookAt(0, 1.5, 0);
    camera.setViewOffset(innerWidth, innerHeight, wide ? -innerWidth * .13 : 0, innerHeight * (wide ? .06 : .17), innerWidth, innerHeight);
    worldFx(time, dt);
    for (const d of deco) d.visible = true;
    sky.position.copy(camera.position);
    renderer.render(scene, camera);
    updatePrompts();
  }
  // Gefechtsregeln (Schnelles Gefecht und zu zweit)
  const RULES = {
    time: ['Zugzeit', [[20, '20 s'], [30, '30 s'], [45, '45 s'], [60, '60 s'], [90, '90 s']], 45],
    hp: ['Lebenspunkte', [[50, '50'], [100, '100'], [150, '150'], [200, '200']], 100],
    sudden: ['Sudden Death', [[5, 'ab Runde 5'], [12, 'ab Runde 12'], [20, 'ab Runde 20'], [999, 'Aus']], 12],
    arsenal: ['Arsenal', [['normal', 'Normal'], ['full', 'Unbegrenzt'], ['basic', 'Nur Grundwaffen']], 'normal'],
    crates: ['Kisten', [['none', 'Keine'], ['normal', 'Normal'], ['rain', 'Kistenregen']], 'normal'],
    mines: ['Minen', [[0, 'Keine'], [6, '6'], [14, '14']], 6],
    wind: ['Wind', [[0, 'Windstill'], [2.6, 'Normal'], [4.5, 'Sturm']], 2.6],
    goal: ['Ziel', [['all', 'Alle ausschalten'], ['boss', 'Anführer ausschalten']], 'all'],
    fall: ['Fallschaden', [[1, 'An'], [0, 'Aus']], 1]
  };
  let rules = Object.fromEntries(Object.entries(RULES).map(([k, v]) => [k, v[2]]));
  const ruleText = k => RULES[k][1].find(o => o[0] === rules[k])[1];
  function buildRules() {
    $('rulesList').innerHTML = Object.keys(RULES).map((k, i) => `<button class="opt cycler" data-opt="rule:${k}" ${i ? '' : 'data-autofocus'} aria-label="${RULES[k][0]}"><span class="opt-label">${RULES[k][0]}</span><span class="opt-value"><i>‹</i><b>${ruleText(k)}</b><i>›</i></span></button>`).join('');
  }
  function cycleRule(k, d) {
    const o = RULES[k][1], i = o.findIndex(v => v[0] === rules[k]); rules[k] = o[(i + d + o.length) % o.length][0];
    $('rulesList').querySelector(`[data-opt="rule:${k}"] b`).textContent = ruleText(k);
  }
  const ruleOf = k => S.rules && S.rules[k] != null ? S.rules[k] : RULES[k][2];
  function config(level) {
    const mode = $('mode').value, difficulty = $('difficulty').value, adj = { easy: -.15, normal: 0, hard: .15 }[difficulty] || 0;
    if (mode === 'campaign') {
      const c = levelConfig(level);
      return { ...c, mode, level, difficulty, skill: clamp(c.skill + adj, .1, .97) };
    }
    const w = clamp(+$('worms').value || 4, 2, 8);
    return { mode, level: 0, difficulty, world: menuWorld, player: w, enemy: w, mines: rules.mines, barrels: 5, rules: { ...rules }, skill: { easy: .3, normal: .6, hard: .85 }[difficulty] || .6, suddenDeath: rules.sudden, windMax: rules.wind, enemyHp: rules.hp, hp: rules.hp };
  }
  function startGame(continued, level = menuLevel) {
    matchId++; clearTimeout(attractTimer);
    for (const p of projectiles.slice()) removeProjectile(p);
    for (const p of particles) { scene.remove(p.mesh); if (p.own) p.mesh.material.dispose(); }
    particles = []; events = []; bot = null; lastBlast = null; cameraFocus = null;
    if (crawler) { scene.remove(crawler.mesh); crawler = null; }
    if (continued) { if (!loadSaved()) return; }
    else newState(config(level));
    sound(660, .18, 'triangle', .032);
    clearSpeeches(); actionDamage = 0; actionFired = false; hurtActive = false; shotsLeft = 0; gameTime = 0; acc = 0;
    active = true; paused = false; charging = false; overview = false; $('viewBtn').classList.remove('selected'); stickX = stickY = 0;
    $('pause').hidden = true; $('result').hidden = true; $('weaponPanel').hidden = true; $('confirm').hidden = true;
    celebrate = null; attract = null; camera.clearViewOffset(); $('game').classList.remove('over'); PAD.ltHeld = false; padX = padY = 0; PAD.legendKey = '';
    applyWorld(); buildTerrain(); addDecor(); syncBodies(); syncItems();
    show('game');
    if (continued) {
      Object.assign(S, { phase: 'aim', seconds: ruleOf('time') });
      cameraAz = S.yaw; hudDirty = true;
      announce(worlds[S.world].name + ' · weiter geht’s!');
      bot = isBotTurn() ? { stage: 'think', at: 1.2 } : null;
    } else {
      S.phase = 'wait'; holdUntil = .3;
      announce((S.mode === 'campaign' ? 'Mission ' + S.level + ' · ' : '') + worlds[S.world].name + ' · ' + S.units.filter(u => u.team === 0).length + ' gegen ' + S.units.filter(u => u.team === 1).length, 2600);
      nextTurn();
    }
  }
  function show(which) {
    for (const el of document.querySelectorAll('.screen')) el.classList.toggle('active', el.id === which);
    if (which === 'menu') { buildAttract(); $('continueGame').hidden = !read(); setTab($('mode').value); }
    for (const el of document.querySelectorAll('.nav-focus')) el.classList.remove('nav-focus');
    afterOverlay();
  }
  function toMenu() {
    paused = false; active = false; bot = null; charging = false;
    for (const id of ['pause', 'result', 'confirm', 'help']) $(id).hidden = true;
    $('weaponPanel').hidden = true; clearSpeeches();
    show('menu');
  }
  function boot() {
    updateLoad(20, 'Lade Spielregeln');
    try { setSound(localStorage.getItem('easygames.kraterkommando.sound') !== '0'); } catch (_) {}
    try { progress = Math.max(1, +JSON.parse(localStorage.getItem(PROGRESS) || '{}').unlocked || 1); } catch (_) {}
    const st = readSettings();
    $('mode').value = ['campaign', 'cpu', 'local'].includes(st.mode) ? st.mode : 'campaign'; menuTab = $('mode').value;
    if (SENS[st.sens]) sens = st.sens; invert = !!st.invert; hand = st.hand === 'left' ? 'left' : 'right'; vib = st.vib !== false;
    for (const [id, n] of [['viewBtn', 'view'], ['pauseBtn', 'pause'], ['jumpBtn', 'jump'], ['flipBtn', 'flip'], ['skipBtn', 'skip'], ['closeWeapon', 'close'], ['helpClose', 'close'], ['rulesClose', 'close'], ['cloudClose', 'close']]) $(id).innerHTML = ico(n);
    for (const b of document.querySelectorAll('[data-tab]')) b.onclick = () => setTab(b.dataset.tab);
    $('cards').onclick = e => { const c = e.target.closest('.card'); if (c) { pickCard(c); showCard(c); } };
    $('wheelTabs').onclick = e => { const b = e.target.closest('[data-wheel]'); if (b) wheelTurn(+b.dataset.wheel - wheelPage); };
    $('weaponGrid').addEventListener('pointerover', e => { const b = e.target.closest('[data-weapon]'); if (b) wheelInfo(b.dataset.weapon); });
    $('prevWeapon').onclick = () => cycleWeapon(-1); $('nextWeapon').onclick = () => cycleWeapon(1);
    if (st.difficulty) $('difficulty').value = st.difficulty;
    if (st.worms) $('worms').value = st.worms;
    if (worlds[st.world]) menuWorld = st.world;
    if (QUALITY[st.quality]) quality = st.quality;
    for (const k in RULES) if (st.rules && RULES[k][1].some(o => o[0] === st.rules[k])) rules[k] = st.rules[k];
    buildRules(); $('rulesBtn').onclick = () => { $('rules').hidden = false; afterOverlay(); }; $('rulesClose').onclick = () => { $('rules').hidden = true; refreshMenu(); afterOverlay(); };
    menuLevel = clamp(+st.level || progress, 1, progress);
    for (const el of document.querySelectorAll('.cycler')) el.addEventListener('click', e => {
      const arrows = el.querySelectorAll('.opt-value i');
      cycleOpt(el, e.target === arrows[0] ? -1 : 1);
    });
    $('pauseSoundBtn').onclick = () => { setSound(!soundEnabled); $('pauseSoundBtn').textContent = 'Spielsound: ' + (soundEnabled ? 'An' : 'Aus'); };
    init3D(); applyQuality();
    updateLoad(35, 'Lade 3D-Figuren');
    const ready = () => {
      updateLoad(95, 'Baue Welten');
      buildAttract(true);
      updateLoad(100, 'Bereit');
      setTimeout(() => show('menu'), 250);
    };
    loadAssets(f => updateLoad(35 + Math.round(f * 55), 'Lade 3D-Figuren')).then(ready, ready);
    $('newGame').onclick = async () => {
      if (read() && !(await ask('Das gespeicherte Gefecht durch ein neues ersetzen?', 'Neues Gefecht'))) return;
      writeSettings(); startGame(false);
    };
    $('continueGame').onclick = () => startGame(true);
    $('helpBtn').onclick = openHelp; $('pauseHelpBtn').onclick = openHelp;
    $('helpClose').onclick = () => { $('help').hidden = true; afterOverlay(); };
    for (const b of document.querySelectorAll('[data-help]')) b.onclick = () => { helpMode = b.dataset.help; renderHelp(); };
    $('cloudBtn').onclick = () => { $('cloud').hidden = false; afterOverlay(); };
    $('cloudClose').onclick = () => { $('cloud').hidden = true; afterOverlay(); };
    $('confirmYes').onclick = () => closeConfirm(true);
    $('confirmNo').onclick = () => closeConfirm(false);
    $('pauseBtn').onclick = () => togglePause();
    $('viewBtn').onclick = () => { if (!active) return; overview = !overview; $('viewBtn').classList.toggle('selected', overview); };
    $('resumeBtn').onclick = () => togglePause(false);
    $('saveQuitBtn').onclick = toMenu;
    $('restartBtn').onclick = async () => { if (await ask('Dieses Gefecht neu starten?', 'Neu starten')) startGame(false, S.level || menuLevel); };
    $('surrenderBtn').onclick = async () => { if (await ask('Wirklich aufgeben? Der Gegner gewinnt.', 'Aufgeben')) { togglePause(false); endMatch(S.mode === 'local' ? 1 - S.team : 1); } };
    $('againBtn').onclick = () => startGame(false, S.level || menuLevel);
    $('nextLevelBtn').onclick = () => { menuLevel = Math.min(progress, S.level + 1); writeSettings(); startGame(false, menuLevel); };
    $('resultMenuBtn').onclick = toMenu;
    $('jumpBtn').onclick = () => jump(false);
    $('flipBtn').onclick = () => jump(true);
    $('skipBtn').onclick = passTurn;
    $('weaponBtn').onclick = openWeapons;
    $('closeWeapon').onclick = () => $('weaponPanel').hidden = true;
    $('weaponPanel').addEventListener('click', e => { if (e.target === $('weaponPanel')) $('weaponPanel').hidden = true; });
    $('weaponGrid').onclick = e => { const b = e.target.closest('[data-weapon]'); if (!b || b.disabled) return; selectWeapon(b.dataset.weapon); $('weaponPanel').hidden = true; };
    new MutationObserver(() => afterOverlay()).observe($('weaponPanel'), { attributes: true, attributeFilter: ['hidden'] });
    new MutationObserver(() => afterOverlay()).observe($('result'), { attributes: true, attributeFilter: ['hidden'] });
    addEventListener('pagehide', () => { if (active && S && S.phase !== 'over') writeSettings(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && active && !paused) togglePause(true); });
    addEventListener('gamepadconnected', () => { PAD.ready = false; });
    $('continueGame').hidden = !read();
    refreshMenu(); padInfo(); clockTick(); setInterval(clockTick, 15000);
    // Eigene Hilfe statt der allgemeinen Belegungs-Einblendung von gamepad.js
    addEventListener('easygames:pad', e => { if (e.detail && e.detail.on) setTimeout(() => { try { window.EasyGamesPad && EasyGamesPad.showLegend(0); } catch (_) {} }, 0); });
    if (/[?&]test\b/.test(location.search)) window.KK = { get S() { return S; }, get parts() { return { scene, sky, water, terrain, grass, deco, sun, renderer, bodies }; }, startGame, useWeapon, selectWeapon, endTurn, explode, height, get phase() { return S && S.phase; }, set yaw(v) { S.yaw = v; }, setTime: v => { S.seconds = v; }, set autoplay(v) { autoplay = v; },
      get fx() { return { thrustHeld, crawler: !!crawler, err: renderer.info.programs.filter(p => p.diagnostics && !p.diagnostics.runnable).length, calls: renderer.info.render.calls, tris: renderer.info.render.triangles }; }, pressFire, releaseFire, collect, spreadFire, world(w) { menuWorld = w; $('mode').value = 'cpu'; startGame(false); }, get rules() { return rules; }, cam(d) { camDistance = d; }, unit: () => activeUnit(), quality(q) { quality = q; applyQuality(); }, serialize, preview(w) { menuWorld = w; $('mode').value = 'cpu'; buildAttract(true); attract.t = 9; }, render() { camera.clearViewOffset(); camera.position.set(19, Math.max(12, height(17, 17) + 5), 19); camera.lookAt(0, .5, 0); sky.position.copy(camera.position); renderer.render(scene, camera); }, setTab, cancelCharge, tick(n, dt = 1 / 30) { for (let i = 0; i < n && active; i++) { update(dt); updateParticles(dt); if (hudDirty) updateHud(); } return S.phase; },
      stats: () => ({ projectiles: projectiles.length, particles: particles.length, events: events.length, scene: scene.children.length, bot: bot && bot.stage }),
      get assets() { return ASSET.ready; }, get input() { return inputMode; }, get focus() { const f = document.querySelector('.nav-focus'); return f && (f.id || f.dataset.opt || f.dataset.weapon || f.textContent.trim().slice(0, 30)); },
      anim: i => bodies[i] && bodies[i].userData.anim && bodies[i].userData.anim.cur, get target() { return S.target; }, get overview() { return overview; } };
  }
  addEventListener('load', () => {
    try { boot(); }
    catch (e) { updateLoad(100, 'Fehler beim Laden'); $('loading').querySelector('p').textContent = e.message || '3D-Grafik konnte nicht gestartet werden.'; }
  });
})();
