import { describe, expect, it } from 'vitest';
import { BUILDINGS } from '../src/catalogs/buildings';
import { COLLECTIONS, CUSTOMERS, heartLevel, LIGHT_STAGES, MOMENTS, VALUE } from '../src/catalogs/extras';
import { ITEM, RECIPES } from '../src/catalogs/items';
import { QUEST, QUESTS } from '../src/catalogs/quests';
import { City, itemLevel, newCityState } from '../src/core/city';
import { SaveManager, serialize, type KV } from '../src/core/save';
import { CAST } from '../src/story/cast';
import { SCENES, type Step } from '../src/story/scenes';

const T0 = Date.UTC(2026, 5, 10, 10);
function setup(mode: 'nostalgic' | 'relaxed' = 'relaxed') {
  let t = T0;
  const city = new City(newCityState('Test', mode, T0), () => t);
  city.update();
  return { city, adv: (s: number) => ((t += s * 1000), city.update()) };
}

describe('Inhalte passen zusammen', () => {
  it('Sammlungen, Leuchtturm, Momente und Aufträge nutzen nur bekannte Waren und Gebäude', () => {
    const ids = new Set(BUILDINGS.map((b) => b.id));
    for (const c of COLLECTIONS) {
      expect(c.items).toHaveLength(5);
      for (const k of Object.keys(c.reward.items ?? {})) expect(ITEM.has(k), k).toBe(true);
      if (c.reward.unlock) expect(ids.has(c.reward.unlock), c.reward.unlock).toBe(true);
    }
    for (const l of LIGHT_STAGES) for (const k of Object.keys(l.items)) expect(ITEM.has(k), k).toBe(true);
    for (const m of MOMENTS) for (const [, r] of m.choices) for (const k of Object.keys(r.items ?? {})) expect(ITEM.has(k), k).toBe(true);
    for (const k of Object.keys(VALUE)) expect(ITEM.has(k), k).toBe(true);
    for (const r of RECIPES) expect([...Object.keys(r.inputs), r.output].every((i) => ITEM.has(i)), r.id).toBe(true);
    expect(CUSTOMERS.length).toBeGreaterThan(5);
  });
  it('jede Belohnungs-Deko ist irgendwo zu bekommen', () => {
    const got = new Set([...COLLECTIONS.map((c) => c.reward.unlock), ...QUESTS.map((q) => q.reward.unlock)]);
    for (const b of BUILDINGS.filter((x) => x.reward || x.event)) expect(got.has(b.id), b.id).toBe(true);
  });
  it('Drehbuch: alle Figuren, Auslöser und Bedingungen existieren', () => {
    const keys = new Map<string, string[]>();
    const walk = (steps: Step[]): void => {
      for (const s of steps) {
        for (const a of [s.say, ...Object.keys(s.put ?? {}), ...Object.keys(s.walk ?? {}), ...(s.hide ?? [])]) if (a) expect(CAST[a], a).toBeTruthy();
        if (s.cam) expect(s.cam).toHaveLength(6);
        if (s.if) {
          const [k, v] = s.if.split('=');
          expect(keys.get(k!), s.if).toContain(v);
        }
        if (s.choice) {
          keys.set(s.choice.key, s.choice.options.map((o) => o.id));
          s.choice.options.forEach((o) => walk(o.then));
        }
      }
    };
    for (const sc of SCENES) {
      if (sc.after !== 'start') expect(QUEST.has(sc.after), sc.after).toBe(true);
      walk(sc.steps);
    }
    for (const q of QUESTS) expect(CAST[q.giver], q.id).toBeTruthy();
  });
});

describe('Neue Regeln', () => {
  it('Fundstücke kommen regelmäßig und Sammlungen lassen sich eintauschen', () => {
    const { city } = setup();
    const c = COLLECTIONS[0]!;
    expect(city.claimSet(c.id).ok).toBe(false);
    for (let i = 0; i < 5; i++) city.givePiece(`${c.id}.${i}`);
    city.givePiece(`${c.id}.0`);
    const earned = city.s.stats.earned ?? 0;
    expect(city.claimSet(c.id).ok).toBe(true);
    expect(city.s.stats.earned).toBe(earned + c.reward.coins);
    expect(city.s.pieces).toEqual({ [`${c.id}.0`]: 1 });
    expect(city.takeDuplicate(`${c.id}.0`).ok).toBe(false);
  });
  it('spätestens nach neun Nieten gibt es ein Fundstück', () => {
    const { city, adv } = setup();
    const home = city.s.buildings.find((b) => b.def === 'haus_rot')!;
    for (let i = 0; i < 40; i++) {
      adv(400);
      expect(city.collect(home.uid).ok).toBe(true);
    }
    expect(Object.values(city.s.pieces).reduce((a, b) => a + b, 0)).toBeGreaterThanOrEqual(4);
  });
  it('Verwelktes gibt die halbe Ernte, Freunde beleben es wieder; Entspannt welkt nie', () => {
    const { city, adv } = setup('nostalgic');
    const f = city.s.buildings.find((b) => b.def === 'acker')!;
    expect(city.plant(f.uid, 'weizen').ok).toBe(true);
    adv(13 * 3600);
    expect(city.status(f).kind).toBe('withered');
    expect(city.friendHelp(f.uid).ok).toBe(true);
    expect(city.status(f).kind).toBe('harvest');
    adv(13 * 3600);
    const w = city.item('weizen');
    expect(city.collect(f.uid).ok).toBe(true);
    expect(city.item('weizen')).toBe(w + 2);
    const r = setup('relaxed');
    const g = r.city.s.buildings.find((b) => b.def === 'acker')!;
    r.city.plant(g.uid, 'weizen');
    r.adv(9 * 864e2);
    expect(r.city.status(g).kind).toBe('harvest');
  });
  it('Meisterschaft erhöht den Ertrag', () => {
    const { city } = setup();
    expect(city.cropYield('weizen')).toBe(4);
    city.s.mastery.weizen = 160;
    expect(city.cropYield('weizen')).toBe(6);
  });
  it('Großes Licht: nur in der richtigen Reihenfolge, mit Material und Münzen', () => {
    const { city } = setup();
    expect(city.deliverLight().ok).toBe(false);
    for (const q of QUESTS.filter((x) => x.chapter && x.chapter <= 2 && x.id !== 'l1')) city.s.quests[q.id] = { c: [], done: true, claimed: true };
    city.refreshQuests();
    expect(city.lightOpen()).toBe(true);
    expect(city.buildLight().ok).toBe(false);
    city.s.inv = { bretter: 4, holz: 4 };
    city.s.coins = 1000;
    expect(city.deliverLight().ok).toBe(true);
    expect(city.buildLight().ok).toBe(true);
    expect(city.s.light.stage).toBe(1);
    expect(city.s.quests.l1?.done).toBe(true);
    expect(city.lightOpen()).toBe(false);
  });
  it('Schwarzes Brett: Aufträge sind mit dem aktuellen Level erfüllbar und werden ersetzt', () => {
    const { city, adv } = setup();
    for (const lvl of [1, 5, 12, 30]) {
      city.s.level = lvl;
      city.s.board = [];
      city.update();
      expect(city.s.board).toHaveLength(3);
      for (const o of city.s.board) for (const i of Object.keys(o.items)) expect(itemLevel(i)).toBeLessThanOrEqual(lvl);
    }
    const o = city.s.board[0]!;
    city.s.inv = { ...o.items };
    const coins = city.s.coins;
    expect(city.fulfilOrder(0).ok).toBe(true);
    expect(city.s.coins).toBeGreaterThanOrEqual(coins + o.coins);
    expect(city.fulfilOrder(0).ok).toBe(false);
    adv(200);
    expect(city.s.board[0]!.at).toBeLessThanOrEqual(city.now());
  });
  it('Tagesbonus: einmal je Tag, Serie läuft weiter und reißt nach einer Pause', () => {
    const { city, adv } = setup();
    expect(city.claimBonus().ok).toBe(true);
    expect(city.claimBonus().ok).toBe(false);
    adv(86400);
    expect(city.bonusIndex()).toBe(1);
    expect(city.claimBonus().ok).toBe(true);
    adv(3 * 86400);
    expect(city.bonusIndex()).toBe(0);
  });
  it('Stadtmomente erscheinen, laufen ab und belohnen genau einmal', () => {
    const { city, adv } = setup();
    adv(300);
    expect(city.s.moment).toBeTruthy();
    expect(city.answerMoment(0).ok).toBe(true);
    expect(city.answerMoment(0).ok).toBe(false);
    adv(700);
    expect(city.s.moment).toBeTruthy();
    adv(250);
    expect(city.s.moment).toBeUndefined();
  });
  it('Filialen: eigenes Geschäft nötig, eine je Freund, Gewinn einmal täglich', () => {
    const { city, adv } = setup();
    expect(city.canFranchise('f1', 'baeckerei').ok).toBe(false);
    city.s.coins = 5000;
    city.s.buildings.push({ uid: 900, def: 'baeckerei', x: 28, y: 26, rot: 0, state: 'done', readyAt: 0 });
    expect(city.openFranchise('f1', 'Nachbarstadt', 'baeckerei').ok).toBe(true);
    expect(city.openFranchise('f1', 'Nachbarstadt', 'baeckerei').ok).toBe(false);
    expect(city.franchisePending()).toBe(0);
    adv(86400);
    expect(city.franchisePending()).toBe(city.franchiseIncome('baeckerei'));
    adv(10 * 86400);
    expect(city.franchisePending()).toBe(3 * city.franchiseIncome('baeckerei'));
    expect(city.collectFranchises().ok).toBe(true);
    expect(city.collectFranchises().ok).toBe(false);
  });
  it('Freunde stellen nur Erlaubtes auf', () => {
    const { city } = setup();
    expect(city.placeFromFriend('rathaus', 28, 27, 0, 'Ina', true).ok).toBe(false);
    expect(city.placeFromFriend('baeckerei', 28, 26, 0, 'Ina', true).ok).toBe(true);
    expect(city.placeFromFriend('minimarkt', 24, 26, 0, 'Ina', true).ok).toBe(false);
    expect(city.placeFromFriend('eiche', 30, 28, 0, 'Ina', false).ok).toBe(true);
    expect(city.placeFromFriend('lichtbaum', 30, 29, 0, 'Ina', false).ok).toBe(false);
  });
  it('Personal erhöht die Einwohnergrenze', () => {
    const { city } = setup();
    const hall = city.s.buildings.find((b) => b.def === 'rathaus')!;
    const cap = city.popCap();
    expect(city.hire(hall.uid, 'Ina', true).ok).toBe(true);
    expect(city.hire(hall.uid, 'Ina', true).ok).toBe(false);
    expect(city.popCap()).toBe(cap + 6);
  });
  it('Lichterjagd und Lichtrausch sind gedeckelt', () => {
    const { city } = setup();
    expect(city.huntReward(1e9, 1e9).coins).toBe(400 * 15);
    expect(city.comboReward(11)).toBe(0);
    expect(city.comboReward(10)).toBeGreaterThan(0);
  });
  it('Herzstufen', () => {
    expect(heartLevel(0)).toEqual({ lvl: 0, have: 0, need: 5 });
    expect(heartLevel(5).lvl).toBe(1);
    expect(heartLevel(15).lvl).toBe(2);
  });
  it('übernimmt eine RicoVille-Stadt, ohne sie zu verändern', () => {
    const m = new Map<string, string>();
    const kv: KV = { get: (k) => m.get(k) ?? null, set: (k, v) => void m.set(k, v) };
    const old = newCityState('Altstadt', 'nostalgic', T0) as unknown as Record<string, unknown>;
    for (const k of ['pieces', 'sets', 'mastery', 'light', 'hearts', 'franchises', 'board', 'bonus', 'momentAt', 'scenes', 'choices']) delete old[k];
    old.v = 1;
    old.level = 9;
    const text = serialize(old as never);
    m.set('ricoville.save.main', text);
    expect(SaveManager.adoptLegacy(kv)).toBe(true);
    const s = new SaveManager(kv, 'main').load()!;
    expect(s.name).toBe('Altstadt');
    expect(s.level).toBe(9);
    expect(s.light.stage).toBe(0);
    expect(m.get('ricoville.save.main')).toBe(text);
    expect(SaveManager.adoptLegacy(kv)).toBe(false);
  });
});

describe('Die Geschichte ist durchspielbar', () => {
  it('ein fleißiger Spieler erreicht das Ende der Hauptgeschichte', () => {
    const { city, adv } = setup('relaxed');
    const main = QUESTS.filter((q) => q.chapter);
    const spot = (id: string): boolean => {
      for (let y = 0; y < 48; y++) for (let x = id === 'hafen' ? 0 : id === 'flughafen' ? 8 : 12; x < 48; x++) if (city.canPlace(id, x, y, 0).ok) return city.place(id, x, y, 0).ok;
      return false;
    };
    // Straßenraster in jedem eigenen Gebiet: eine Reihe je acht Felder
    const grid = (): void => {
      for (const k of city.s.sectors) {
        const [sx, sy] = k.split(',').map(Number) as [number, number];
        for (let i = 0; i < 8; i++) if (city.s.coins > 400) {
          city.placeRoad(sx * 8 + i, sy * 8 + 1);
        }
      }
    };
    const own = (id: string) => city.count(id);
    const need = (id: string): void => void (own(id) === 0 && spot(id));
    let rounds = 0;
    while (!main.every((q) => city.s.quests[q.id]?.claimed) && rounds++ < 2500) {
      adv(900);
      grid();
      city.collectAll();
      for (let i = 0; i < 3; i++) city.fulfilOrder(i);
      if (city.storageUsed() > city.storageCap() - 30) for (const [k, v] of Object.entries(city.s.inv)) if (v > 12) city.sell(k, v - 12);
      if (city.bonusReady()) city.claimBonus();
      for (const q of city.activeQuests()) if (city.questDone(q)) city.claimQuest(q.id);
      if (city.lightOpen()) {
        for (const [k, v] of Object.entries(city.lightMissing())) if (['bretter', 'holz', 'ziegel', 'stahl', 'glas'].includes(k) && city.s.coins > 300) city.buyMaterial(k, v);
        city.deliverLight();
        city.buildLight();
      }
      for (const b of city.s.buildings) {
        const st = city.status(b).kind;
        if (st === 'materials') {
          for (const [k, v] of Object.entries(city.materialsMissing(b))) if (city.s.coins > 1500) city.buyMaterial(k, v);
          city.deliver(b.uid);
        } else if (st === 'supply') city.supply(b.uid);
        else if (st === 'plant') {
          const crops = city.availableCrops();
          const want = city.item('weizen') < 12 ? 'weizen' : city.item('erdbeere') < 8 ? 'erdbeere' : city.item('baumwolle') < 6 && crops.includes('baumwolle') ? 'baumwolle' : crops[(b.uid + rounds) % crops.length]!;
          if (city.item(want) < 24) city.plant(b.uid, want);
        } else if (st === 'idle') {
          const d = city.def(b);
          const st2 = d.station;
          const goal = city.activeQuests().find((q) => q.goals.some((g) => 'ev' in g && g.ev === 'order' && g.id === st2));
          const orders: Record<string, string> = { rail: 'o_holz', sea: 'o_fisch', air: 'o_elektronik' };
          if (st2) { if (goal || (st2 === 'sea' && city.item('fisch') < 8) || (st2 === 'air' && city.item('elektronik') < 6) || (st2 === 'rail' && city.item('holz') < 4)) city.startOrder(b.uid, orders[st2]!); }
          else for (const r of d.recipes ?? []) if (city.startProduction(b.uid, r).ok) break;
        }
      }
      const c = city.s.coins - (city.lightOpen() ? LIGHT_STAGES[city.s.light.stage]!.coins + 900 : 0);
      if (own('acker') < 6) spot('acker');
      for (const id of ['muehle', 'baeckerei', 'minimarkt', 'scheune', 'saftpresse', 'saftbar', 'schule']) if (c > 500) need(id);
      if (city.s.level >= 8 && c > 1500) for (const id of ['polizei', 'feuerwehr', 'silo', 'pizzeria', 'feinkueche', 'post', 'parkamt']) need(id);
      for (const q of city.activeQuests()) for (const g of q.goals) if (q.chapter && 'own' in g && own(g.own) === 0) {
        const d = BUILDINGS.find((b) => b.id === g.own)!;
        // Kein Platz mehr? Wie ein Mensch: das kleinste Haus weicht dem Neubau.
        if (!spot(g.own) && d.level <= city.s.level && d.cost < city.s.coins && rounds % 4 === 0) {
          const small = city.s.buildings.filter((b) => (city.def(b).pop ?? 99) < 30).sort((a, b) => a.x * 100 + a.y - b.x * 100 - b.y)[0];
          if (small) city.demolish(small.uid);
        }
      }
      if (city.s.quests.m19) { need('saegewerk'); need('weberei'); }
      if (city.s.quests.m27) need('fischrest');
      if (city.s.level > 14) need('lagerhaus');
      if (c > 2500) for (const [x, y] of [[1, 2], [1, 3], [0, 2], [0, 3], [2, 1], [3, 1], [4, 2], [4, 3], [2, 4], [3, 4], [1, 1], [1, 4], [4, 1], [4, 4], [5, 2], [5, 3], [2, 5], [3, 5], [1, 0], [2, 0], [3, 0]]) city.expand(x!, y!);
      if (city.plannedPopulation() < 1560 && city.plannedPopulation() + 30 > city.popCap() && city.popCap() < 1800) for (const id of ['marktplatz', 'quartierzentrum', 'krankenhaus', 'sporthalle', 'schule', 'polizei', 'feuerwehr']) if (c > 3000 && spot(id)) break;
      const goalPop = (city.s.quests.m28?.claimed ? (city.s.quests.l5?.claimed ? 1560 : 520) : 520);
      if (city.plannedPopulation() < goalPop) for (const id of ['hochhaus', 'wohnturm', 'apartment', 'mehrfamilien', 'stadthaus', 'fachwerk', 'haus_rot', 'gartenhaus']) if (c > 700 && spot(id)) break;
    }
    const open = main.filter((q) => !city.s.quests[q.id]?.claimed).map((q) => q.id);
    if (open.length) console.log('BOT', open[0], city.s.level, city.population(), city.popCap(), city.s.coins, city.storageUsed(), city.storageCap(), JSON.stringify(city.s.inv), JSON.stringify(city.lightMissing()));
    expect({ open, level: city.s.level, pop: city.population(), cap: city.popCap() }).toMatchObject({ open: [] });
    expect(city.s.light.stage).toBe(5);
    expect(city.s.unlocks).toContain('adastatue');
  }, 60000);
});
