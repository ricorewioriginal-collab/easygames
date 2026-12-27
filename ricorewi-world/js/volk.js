/* RicoReWi World – Volk: Menschen an festen Orten (Gäste, Personal, Publikum), die erst geladen werden, wenn jemand in die Nähe kommt.
 *  RW.Volk.add({ x, z, y, ry, id | look, anim | f(t), sitz, liegt, name, reden, tun, wann(), r, bade, weg: [[x,z]…] })
 *  Damit es überall voll wirkt, ohne das Handy zu belasten, gilt eine Obergrenze; die Nächsten gewinnen. */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {}; let C, T, E, G, A = null; const L = [], hyp = Math.hypot, pick = l => l[Math.random() * l.length | 0], ang = d => Math.atan2(Math.sin(d), Math.cos(d)); let lad = 0, tk = 0, n = 0;
  const add = o => { o = Object.assign({ r: 40, anim: 'idle', ry: 0, i: L.length }, o); L.push(o); return o; };
  function look(o) { const l = Object.assign(C.randLook((o.i * 31 + 11) | 0), o.look || {}); l.people = o.id || RW.People.zufall(o.i * 7 + 3); if (o.bade) { l.sport = 'bade'; l.hat = o.look && o.look.hat || null; } return l; }
  async function auf(o) {
    lad++; let f = null; try { const l = look(o); f = o.bade ? await E.kit.make(l) : await RW.People.make(o.id || RW.People.zufall(o.i * 7 + 3), { look: l, anim: typeof o.anim === 'string' ? o.anim : 'idle', seed: o.i * 1.7, form: o.form }); } catch (e) { f = null; } lad--; if (!f) { o.aus = G.t + 20; return; } if (o.ab) { f.dispose(); return; }
    const y = o.y != null ? o.y : A.groundAt(o.x, o.z); o.f = f; o.n = { fig: f, pos: new T.Vector3(o.x, y, o.z), ry: o.ry, kind: 'leute', name: o.name || pick(C.D.NAMES), wait: 0, eig: 1, always: true, volk: o, pose: o.sitz != null ? 'sit' : o.liegt != null ? 'lie' : null, poseY: y + (o.sitz != null ? o.sitz : o.liegt || 0), poseVar: o.lage || (o.liegt != null ? 'chill' : null) }; f.root.position.copy(o.n.pos); f.root.rotation.y = o.ry; A.group.add(f.root); A.npcs.push(o.n); f.root.traverse(q => { if (q.isMesh) q.castShadow = E.q > 0; }); n++; o.k = 0; o.halt = 0; if (o.halter && RW.Koerper) o.h = RW.Koerper._.halter(f, o.halter);
  }
  function ab(o) { const i = A.npcs.indexOf(o.n); if (i >= 0) A.npcs.splice(i, 1); if (o.h) { RW.Koerper._.los(o.h); o.h = null; } o.f.dispose(); o.f = o.n = null; n--; }
  function tick(dt) {
    if (!A || !G.player || !G.started) return; if (!G.area || G.area.id !== 'city') { if (n) for (const o of L) if (o.f) ab(o); return; } const p = G.player.pos;
    if ((tk -= dt) <= 0) { tk = .45; const max = Math.round([13, 22, 34][E.q] * [1, 1, .8, .62][E.last || 0]), q = []; for (const o of L) { o.d = hyp(o.x - p.x, o.z - p.z) + Math.abs((o.y || 0) - G.player.y) * (o.y ? 2 : 0); const w = o.d < o.r * [.72, .9, 1][E.q] && !(o.wann && !o.wann()) && !(o.aus > G.t); if (w) q.push(o); else if (o.f && (o.d > o.r + 14 || o.wann && !o.wann())) ab(o); } q.sort((a, b) => a.d - b.d); let frei = max; for (const o of q) { if (frei-- > 0) { if (!o.f && lad < 2 && !o.lz) { o.lz = 1; auf(o).finally(() => { o.lz = 0; }); } } else if (o.f && o.d > 14) ab(o); } }
    for (const o of L) {
      if (!o.f) continue; const m = o.n; if (m.down || m.flee > 0) continue; const dx = p.x - m.pos.x, dz = p.z - m.pos.z, d = hyp(dx, dz); if (m.talking) { m.fig.root.rotation.y = m.ry; m.fig.update(dt); if (m.pose) RW.Life.pose(m); continue; }
      if (o.weg) { if (o.halt > 0) { o.halt -= dt; o.f.play(o.pause || 'idle'); } else { const z = o.weg[o.k % o.weg.length], ex = z[0] - m.pos.x, ez = z[1] - m.pos.z, e = hyp(ex, ez), v = o.v || 1.2; if (e < .35) { o.k++; if (Math.random() < .5) o.halt = 2 + Math.random() * 5; } else { m.ry += ang(Math.atan2(ex, ez) - m.ry) * Math.min(1, dt * 5); if (d > .9 || Math.cos(Math.atan2(dx, dz) - m.ry) < .2) { m.pos.x += ex / e * v * dt; m.pos.z += ez / e * v * dt; o.f.play(v > 2 ? 'jog' : 'walk'); } else o.f.play('idle'); } } m.pos.y = o.y != null ? o.y : A.groundAt(m.pos.x, m.pos.z); }
      else { const an = typeof o.anim === 'function' ? o.anim(RW.Reise.now(), o) : o.anim; if (o.f.curName !== an) o.f.play(an); if (o.blick && d < 3.2 && !m.pose) m.ry += ang(Math.atan2(dx, dz) - m.ry) * Math.min(1, dt * 4); else m.ry += ang(o.ry - m.ry) * Math.min(1, dt * 2); }
      const neu = RW.Tempo.fig(o.f, dt, d); if (!m.pose || neu) { m.fig.root.position.copy(m.pos); m.fig.root.rotation.y = m.ry; if (m.pose) RW.Life.pose(m); }
      if (o.sagt && d < 9 && !(o.b > G.t) && !G.panel) { o.b = G.t + 12 + Math.random() * 16; C.bubble(m, pick(o.sagt), 3); }
    }
  }
  const near = p => { if (G.drive || G.ride) return null; let b = null, bd = 2.3; for (const o of L) if (o.f && (o.reden || o.tun) && Math.abs(o.n.pos.y - G.player.y) < 1.6) { const d = hyp(o.n.pos.x - p.x, o.n.pos.z - p.z); if (d < bd) { bd = d; b = o; } } return b ? { kind: 'volk', o: b, label: '💬 ' + b.n.name } : null; };
  function act(it) { if (it.kind !== 'volk') return false; const o = it.o; if (o.tun) o.tun(o); else RW.Reise.talkTo(o.n.name, [pick(o.reden)]); return true; }
  RW.Volk = { init(ctx) { C = ctx; T = root.THREE; E = RW.Engine; G = C.G; }, build(a) { A = a; }, add, tick, near, act, get n() { return n; }, L };
})(typeof window !== 'undefined' ? window : globalThis);
