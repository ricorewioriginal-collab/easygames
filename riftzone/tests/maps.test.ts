// Alle Inseln: Gelände, Orte, Bebauung und ein komplettes Bot-Match je Insel.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { botThink } from '../shared/src/bot';
import { WATER_LEVEL } from '../shared/src/constants';
import { MAPS, POIS, useMap } from '../shared/src/mapdef';
import { Match } from '../shared/src/match';
import { Terrain, setTerrain } from '../shared/src/terrain';
import { Phase, defaultConfig, defaultCosmetics } from '../shared/src/types';
import { World } from '../shared/src/world';
import { generateWorld } from '../shared/src/worldgen';
import { sharedTerrain } from './helpers';

for (const m of MAPS) {
  test(`Insel ${m.name}: Orte an Land, Bebauung, Bot-Match endet`, () => {
    useMap(m.id);
    const t = new Terrain();
    setTerrain(t);
    try {
      for (const p of POIS) if (p.kind !== 'dam') assert.ok(t.height(p.x, p.z) > WATER_LEVEL + 1, `${p.name} liegt unter Wasser`);
      const w = new World(t);
      const c = generateWorld(w);
      assert.ok(c.buildings.length > 60, 'zu wenige Gebäude');
      assert.ok(c.loot.length > 400, 'zu wenig Beute');
      assert.ok(c.vehicles.length >= 8, 'zu wenige Fahrzeuge');
      const match = new Match(defaultConfig({ seed: 5, teamSize: 1, maxPlayers: 20, zoneScale: 0.4, map: m.id }), w, c);
      for (let i = 0; i < 20; i++) match.addPlayer('B' + i, i, true, defaultCosmetics());
      match.botThink = botThink;
      match.start();
      while (match.phase !== Phase.Ended && match.tick < 30 * 900) match.step();
      assert.equal(match.phase, Phase.Ended);
      assert.equal(match.results.filter((r) => r.won).length, 1);
    } finally {
      // andere Tests rechnen mit Aurelia
      useMap('aurelia');
      setTerrain(sharedTerrain());
    }
  });
}
