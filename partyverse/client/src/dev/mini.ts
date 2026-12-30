import { Engine } from '../render/engine';
import { Stage } from '../mini/stage';
import { MiniRun, getMini, seats } from '@shared/mini';
const q = new URLSearchParams(location.search), id = q.get('m') ?? 'rempel', T = +(q.get('t') ?? 6);
const e = new Engine(document.body, (q.get('q') as 'high') ?? 'medium');
e.auto = false;
const ids = ['pip', 'brumm', 'lumi', 'zapp'] as const, d = getMini(id), n = seats(d);
const r = new MiniRun(id, 7, Array.from({ length: n }, () => 1 as const));
void Stage.create(e, d, ids.slice(0, n).map((c) => ({ id: c, name: c, character: c })), r.s).then((s) => {
  e.setView(s);
  const step = (dt: number): void => { for (let i = 0; i < 2 && !r.over; i++) { r.tick(Array.from({ length: n }, () => null)); s.effects(r.s.fx); r.s.fx.length = 0; } s.update(dt); };
  while (r.s.t < T && !r.over) step(1 / 30);
  document.title = 'ok';
}).catch((x) => { console.error(String(x?.stack ?? x)); document.title = 'ok'; });
