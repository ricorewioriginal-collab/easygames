// Messung des Bot-Verhaltens (nicht Teil der Testsuite): npx tsx tests/botsim.ts [seed] [skill] [teamSize]
import { botThink } from '../shared/src/bot';
import { Match } from '../shared/src/match';
import { World } from '../shared/src/world';
import { generateWorld } from '../shared/src/worldgen';
import { EYE_HEIGHT } from '../shared/src/constants';
import { Btn, Mode, Phase, defaultConfig, defaultCosmetics } from '../shared/src/types';
import { weapon, GRENADE_ID } from '../shared/src/items';
import { outsideZone } from '../shared/src/zone';
import { sharedTerrain } from './helpers';

const seeds = (process.argv[2] ?? '7,8,9').split(',').map(Number);
const skill = Number(process.argv[3] ?? 1);
const ts = Number(process.argv[4] ?? 1) as 1 | 2 | 4;
const tot: Record<string, number> = {};
const add = (k: string, v: number) => (tot[k] = (tot[k] ?? 0) + v);
const t0 = Date.now();
let think = 0;
for (const seed of seeds) {
  const w = new World(sharedTerrain());
  const c = generateWorld(w);
  const m = new Match(defaultConfig({ seed, teamSize: ts, maxPlayers: 40, zoneScale: 0.5, botSkill: skill }), w, c);
  for (let i = 0; i < 40; i++) m.addPlayer('B' + i, Math.floor(i / ts), true, defaultCosmetics());
  m.botThink = (mm, p) => {
    if (p.npc) return botThink(mm, p);
    const a = performance.now();
    const r = botThink(mm, p);
    think += performance.now() - a;
    if (p.body.mode === Mode.Ground && mm.phase === Phase.Play) {
      add('groundTicks', 1);
      if (outsideZone(mm.zone, p.body.x, p.body.z)) { add('stormTicks', 1); const bb: any = mm.botBrains.get(p.id); add('storm_st' + bb.st + (mm.zone.shrinking ? 's' : ''), 1); }
      add('mats', (p.mats[0]! + p.mats[1]! + p.mats[2]!) / 1000);
      if ((mm.botBrains.get(p.id) as any).harvestPc >= 0) add('harvestTicks', 1);
      if (r.buttons & Btn.Fire && p.sel > 0 && !p.build && weapon(p.slots[p.sel]!.id) && p.slots[p.sel]!.id !== GRENADE_ID) {
        add('fireTicks', 1);
        // Feuern ohne Sichtlinie zu irgendeinem Gegner
        let seen = false;
        for (const q of mm.players) if (q.alive && q.team !== p.team && Math.hypot(q.body.x - p.body.x, q.body.z - p.body.z) < 250 && mm.world.lineOfSight(p.body.x, p.body.y + EYE_HEIGHT, p.body.z, q.body.x, q.body.y + 1.2, q.body.z)) { seen = true; break; }
        if (!seen) add('blindFire', 1);
      }
      const st = (p as any)._st ?? { x: p.body.x, z: p.body.z, t: 0 };
      if ((r.mz || r.mx) && Math.hypot(p.body.x - st.x, p.body.z - st.z) < 1.5) st.t++;
      else { st.t = 0; st.x = p.body.x; st.z = p.body.z; }
      if (st.t === 30 * 4) add('stuck4s', 1);
      (p as any)._st = st;
    }
    return r;
  };
  m.start();
  while (m.phase !== Phase.Ended && m.tick < 30 * 1200) {
    m.step();
    for (const e of m.events) if (e.t === 'feed' && !e.knock) { add('cause' + e.cause, 1); if (e.cause === 7) { const k = m.byId.get(e.killer)!; let n = 0; for (let s = 1; s < 6; s++) { const ww = weapon(k.slots[s]!.id); if (ww && k.slots[s]!.id !== GRENADE_ID) n++; } add('meleeKillerArmed', n > 0 ? 1 : 0); } }
    m.events.length = 0;
  }
  add('matchSec', m.tick / 30);
  for (const p of m.players) { add('damage', p.stats.damage); add('kills', p.stats.kills); add('built', p.stats.built); add('chests', p.stats.chests); add('harvested', p.stats.harvested); add('heads', p.stats.headshots); }
}
for (const k of Object.keys(tot)) tot[k] = Math.round((tot[k]! / seeds.length) * 10) / 10;
console.log(JSON.stringify(tot), 'thinkMs/match', Math.round(think / seeds.length), 'wall', Date.now() - t0);
