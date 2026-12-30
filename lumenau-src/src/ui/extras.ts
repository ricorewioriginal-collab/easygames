// Fenster der neuen Systeme: Tagesbonus, Schwarzes Brett, Sammelalbum, Großes Licht, Stadtmomente, Filialen, Personal, Kino.
import type { App } from '../app';
import { BUILDING } from '../catalogs/buildings';
import { COLLECTIONS, CUSTOMERS, DAILY, franchiseSlots, heartLevel, LIGHT_STAGES, MASTERY, masteryStars, MOMENT, pieceInfo } from '../catalogs/extras';
import { CROPS, ITEM, MARKET } from '../catalogs/items';
import { STAFF_MAX } from '../core/city';
import type { Building } from '../core/types';
import { CAST } from '../story/cast';
import { CHAPTERS, SCENES } from '../story/scenes';
import { fmtTime, h, num } from './dom';

export const coins = (n: number | string): HTMLElement => h('span', { class: 'cn' }, typeof n === 'number' ? num(n) : n);
export const items = (r: Record<string, number>, have?: (id: string) => number): HTMLElement =>
  h('span', { class: 'its' }, ...Object.entries(r).map(([k, v]) => {
    const n = have?.(k);
    return h('span', { class: `it ${n === undefined ? '' : n >= v ? 'ok' : 'no'}`, title: ITEM.get(k)?.name }, `${ITEM.get(k)?.icon ?? '❔'} ${n === undefined ? v : `${Math.min(n, 999)}/${v}`}`);
  }));
const bar = (have: number, need: number): HTMLElement => h('div', { class: 'prog' }, h('i', { style: `width:${Math.min(100, (have / Math.max(1, need)) * 100)}%` }));

export function dailyPanel(app: App): void {
  const c = app.city, idx = c.bonusIndex(), ready = c.bonusReady();
  const g = h('div', { class: 'week' }, ...DAILY.map((d, i) => h('div', { class: `day ${i < idx ? 'past' : i === idx ? 'now' : ''}` }, h('small', {}, `Tag ${i + 1}`), h('span', {}, d.icon), h('b', {}, d.label))));
  app.openPanel('Schön, dass du da bist!', h('div', {},
    h('div', { class: 'npc' }, h('img', { src: app.portrait('lotte', 'happy'), alt: '' }), h('div', {}, h('b', {}, 'Lotte Lindner'), h('p', {}, ready ? 'Die Kerze am Rathausfenster brennt noch. Hier ist etwas für dich.' : 'Morgen liegt das nächste Päckchen bereit. Bleib neugierig!'))),
    g,
    h('div', { class: 'btns' }, h('button', { class: 'btn good', id: 'btn-daily', disabled: !ready, onclick: () => {
      const r = c.claimBonus();
      if (!r.ok) return app.fail(r.msg);
      app.audio.play('combo');
      app.confetti(80);
      app.closePanel();
      app.scheduleSave();
      app.hud();
    } }, ready ? 'Abholen' : 'Heute schon abgeholt'))));
}

export function boardPanel(app: App): void {
  const render = (): HTMLElement => {
    const c = app.city;
    if (c.creative) return h('p', {}, 'Im Kreativ-Sandkasten hängt nichts am Brett.');
    const wrap = h('div', { class: 'orders' });
    c.s.board.forEach((o, i) => {
      const [who, line] = CUSTOMERS[o.who % CUSTOMERS.length]!;
      const wait = o.at - c.now();
      if (wait > 0) return void wrap.append(h('div', { class: 'note wait' }, h('b', {}, 'Zettel folgt'), h('p', {}, `Der nächste Auftrag kommt in ${fmtTime(wait)}.`)));
      wrap.append(h('div', { class: `note ${c.orderReady(i) ? 'ready' : ''}` }, h('i', { class: 'pin' }), h('b', {}, who), h('p', {}, `„${line}“`), items(o.items, (id) => c.item(id)),
        h('div', { class: 'rw' }, coins(o.coins), h('span', { class: 'xp' }, `+${o.xp}`)),
        h('div', { class: 'btns' }, h('button', { class: 'btn good', 'data-order-go': i, disabled: !c.orderReady(i), onclick: () => {
          const r = c.fulfilOrder(i);
          if (!r.ok) return app.fail(r.msg);
          app.audio.play('deliver');
        } }, 'Liefern'), h('button', { class: 'btn alt', onclick: () => { c.declineOrder(i); app.audio.play('page'); app.hud(); app.scheduleSave(); } }, 'Ablehnen'))));
    });
    return h('div', {}, h('p', { class: 'meta' }, 'Kunden zahlen deutlich mehr als der Wochenmarkt. Ablehnen kostet nichts, nur etwas Zeit.'), wrap);
  };
  app.livePanel('Schwarzes Brett', render, true);
}

export function albumPanel(app: App, tab: 'sets' | 'crops' = 'sets'): void {
  const tabs = h('div', { class: 'tabs' }, h('button', { class: `tab ${tab === 'sets' ? 'on' : ''}`, onclick: () => albumPanel(app, 'sets') }, 'Sammlungen'), h('button', { class: `tab ${tab === 'crops' ? 'on' : ''}`, onclick: () => albumPanel(app, 'crops') }, 'Meisterschaft'));
  const render = (): HTMLElement => {
    const c = app.city;
    const wrap = h('div', { class: 'album' });
    if (tab === 'crops') {
      for (const cr of CROPS) {
        const n = c.s.mastery[cr.id] ?? 0, st = masteryStars(n), next = MASTERY[st];
        wrap.append(h('div', { class: 'row' }, h('div', { class: 'big' }, cr.icon), h('div', { class: 'f' }, h('b', {}, `${cr.name} ${'★'.repeat(st)}${'☆'.repeat(3 - st)}`), h('small', {}, next ? `${num(n)} von ${num(next)} geerntet · nächster Stern: +1 Ertrag` : `Gemeistert! Ertrag ${c.cropYield(cr.id)} statt ${cr.yield}`), bar(n, next ?? n))));
      }
      return wrap;
    }
    for (const col of COLLECTIONS) {
      const ready = c.setReady(col.id), un = col.reward.unlock && !c.s.unlocks?.includes(col.reward.unlock) ? BUILDING.get(col.reward.unlock) : undefined;
      wrap.append(h('section', { class: `set ${ready ? 'ready' : ''}` },
        h('header', {}, h('b', {}, `${col.icon} ${col.name}`), h('small', {}, c.s.sets[col.id] ? `${c.s.sets[col.id]}× eingetauscht` : 'noch nie eingetauscht')),
        h('div', { class: 'pieces' }, ...col.items.map(([ic, name], i) => {
          const n = c.s.pieces[`${col.id}.${i}`] ?? 0;
          return h('div', { class: `pc ${n ? '' : 'miss'}`, title: name }, h('span', {}, ic), h('small', {}, n ? name : '???'), n > 1 ? h('em', {}, `×${n}`) : null);
        })),
        h('footer', {}, h('span', {}, coins(col.reward.coins), ` +${col.reward.xp} EP`, col.reward.energy ? ` · ⚡${col.reward.energy}` : '', col.reward.items ? ' · ' : '', col.reward.items ? items(col.reward.items) : null, un ? ` · Deko: ${un.name}` : ''),
          h('button', { class: 'btn good', disabled: !ready, 'data-set': col.id, onclick: () => {
            const r = c.claimSet(col.id);
            if (!r.ok) return app.fail(r.msg);
            app.audio.play('combo');
            app.confetti(90);
          } }, 'Eintauschen'))));
    }
    return wrap;
  };
  app.livePanel('Sammelalbum', render, true, tabs);
}

export function lightPanel(app: App): void {
  const render = (): HTMLElement => {
    const c = app.city, n = c.s.light.stage, st = LIGHT_STAGES[n];
    const steps = h('div', { class: 'steps' }, ...LIGHT_STAGES.map((x, i) => h('div', { class: i < n ? 'done' : i === n ? 'now' : '' }, h('i', {}, i < n ? '✓' : i + 1), h('small', {}, x.title))));
    if (!st) return h('div', {}, steps, h('p', {}, 'Das Große Licht brennt. Jede Nacht zieht sein Strahl über die Stadt, und die Schiffe sind zurück.'));
    const open = c.lightOpen(), miss = c.lightMissing(), full = !Object.keys(miss).length;
    return h('div', {}, steps,
      h('div', { class: 'npc' }, h('img', { src: app.portrait('juno', open ? 'happy' : 'think'), alt: '' }), h('div', {}, h('b', {}, st.title), h('p', {}, open ? st.text : 'Geduld! Erst brauchen wir die Stadt weiter. Folge der Geschichte, dann geht es hier weiter.'))),
      open ? h('div', {}, ...Object.entries(st.items).map(([k, need]) => {
        const got = c.s.light.got[k] ?? 0, left = need - got, it = ITEM.get(k)!;
        return h('div', { class: 'row' }, h('div', { class: 'big' }, it.icon), h('div', { class: 'f' }, h('b', {}, `${it.name}: ${got}/${need}`), h('small', {}, `Im Lager: ${c.item(k)}`), bar(got, need)),
          left > 0 && MARKET[k] && c.item(k) < left ? h('button', { class: 'btn alt', onclick: () => app.act(c.buyMaterial(k, left - c.item(k))) }, `${left - c.item(k)}× kaufen · `, coins(MARKET[k]! * (left - c.item(k)))) : null);
      }), h('div', { class: 'btns' },
        h('button', { class: 'btn', id: 'btn-light-deliver', disabled: full, onclick: () => app.act(c.deliverLight()) }, 'Material liefern'),
        h('button', { class: 'btn good', id: 'btn-light-build', disabled: !full || (!c.creative && c.s.coins < st.coins), onclick: () => {
          const r = c.buildLight();
          if (!r.ok) return app.fail(r.msg);
          app.closePanel();
          app.world.focusLight();
          app.world.fireworks(3);
          app.audio.play('level');
        } }, 'Abschnitt bauen · ', coins(st.coins)))) : null,
      h('div', { class: 'btns' }, h('button', { class: 'btn alt', onclick: () => { app.closePanel(); app.world.focusLight(); } }, 'Zum Leuchtturm')));
  };
  app.livePanel('Das Große Licht', render);
}

export function momentPanel(app: App): void {
  const m = app.city.s.moment, d = m && MOMENT.get(m.id);
  if (!d) return;
  app.audio.play('pop');
  const body = h('div', { class: 'moment' }, h('div', { class: 'mi' }, d.icon), h('p', {}, d.text),
    h('div', { class: 'btns col' }, ...d.choices.map(([label], i) => h('button', { class: `btn ${i ? 'alt' : 'good'}`, 'data-moment': i, onclick: () => {
      const r = app.city.answerMoment(i);
      if (!r.ok) { app.closePanel(); return app.fail(r.msg); }
      app.audio.play('quest');
      body.replaceChildren(h('div', { class: 'mi' }, d.icon), h('p', {}, r.text ?? ''), h('div', { class: 'btns' }, h('button', { class: 'btn', onclick: () => app.closePanel() }, 'Schön!')));
      app.world.sync();
      app.hud();
      app.scheduleSave();
    } }, label))));
  app.openPanel(d.title, body);
}

export function franchisePanel(app: App): void {
  const render = (): HTMLElement => {
    const c = app.city, pend = c.franchisePending(), hl = heartLevel(c.s.hearts);
    return h('div', {},
      h('div', { class: 'row' }, h('div', { class: 'big' }, '❤️'), h('div', { class: 'f' }, h('b', {}, `Ruf: Stufe ${hl.lvl}`), h('small', {}, `${hl.have}/${hl.need} Herzen bis zur nächsten Stufe. Je Stufe +5 % Filialgewinn und mehr Tagesbonus.`), bar(hl.have, hl.need))),
      h('p', { class: 'meta' }, `Du kannst ${franchiseSlots(c.s.level)} Filialen führen (eine je Freundesstadt). Eröffnen: Freunde besuchen und „Filiale“ wählen.`),
      ...c.s.franchises.map((f) => h('div', { class: 'row' }, h('img', { class: 'th', src: app.thumbUrl(f.shop), alt: '' }), h('div', { class: 'f' }, h('b', {}, BUILDING.get(f.shop)?.name ?? f.shop), h('small', {}, `in ${f.city} · bringt täglich `, coins(c.franchiseIncome(f.shop)))),
        h('button', { class: 'btn alt', onclick: () => { c.closeFranchise(f.nid); app.scheduleSave(); app.hud(); } }, 'Schließen'))),
      c.s.franchises.length ? h('div', { class: 'btns' }, h('button', { class: 'btn good', id: 'btn-franchise', disabled: !pend, onclick: () => { const r = c.collectFranchises(); if (!r.ok) return app.fail(r.msg); app.audio.play('combo'); } }, pend ? h('span', {}, 'Gewinn abholen · ', coins(pend)) : 'Morgen gibt es neuen Gewinn')) : h('p', {}, 'Noch keine Filialen. Dein bestes Geschäft wartet auf eine zweite Heimat!'));
  };
  app.livePanel('Filialen und Ruf', render);
}

export function staffRow(app: App, b: Building): HTMLElement | null {
  const c = app.city;
  if (!BUILDING.get(b.def)?.popCap || b.state !== 'done') return null;
  const st = b.staff ?? [];
  return h('div', { class: 'row' }, h('div', { class: 'big' }, '🧑‍💼'), h('div', { class: 'f' }, h('b', {}, `Personal ${st.length}/${STAFF_MAX}`), h('small', {}, st.length ? `${st.join(', ')} · Einwohnergrenze +${c.popCapOf(b)}` : 'Je Person +10 % Einwohnergrenze. Freunde übernehmen Stellen beim Besuch kostenlos.')),
    c.canHire(b) ? h('button', { class: 'btn', 'data-hire': b.uid, onclick: () => app.act(c.hire(b.uid, freeName(st))) }, 'Einstellen · ', coins(c.creative ? 0 : c.hireCost(b))) : null);
}
const NAMES = ['Hedwig', 'Bogdan', 'Ilse', 'Amira', 'Jonte', 'Rosa', 'Tarek', 'Swantje', 'Mei', 'Olaf', 'Pina', 'Kofi'];
const freeName = (st: string[]): string => NAMES.filter((n) => !st.includes(n))[Math.floor(Math.random() * (NAMES.length - st.length))] ?? 'Hedwig';

export function cinemaPanel(app: App): void {
  const seen = new Set(app.city.s.scenes);
  const wrap = h('div', {});
  CHAPTERS.forEach((t, i) => {
    const list = SCENES.filter((s) => s.chapter === i + 1);
    wrap.append(h('h3', {}, `Kapitel ${i + 1}: ${t}`), h('div', { class: 'grid' }, ...list.map((s) => {
      const ok = seen.has(s.id);
      return h('button', { class: `card film ${ok ? '' : 'locked'}`, 'data-scene': s.id, onclick: () => (ok ? void app.playScene(s, true) : app.fail('Diese Szene siehst du, sobald die Geschichte dort ankommt.')) }, h('div', { class: 'pic' }, ok ? h('img', { src: app.portrait(s.steps.flatMap((x) => (x.say ? [x.say] : [])).find((x) => x !== 'du') ?? 'ada', 'happy'), alt: '' }) : '🎬'), h('b', {}, ok ? s.title : '???'));
    })));
  });
  wrap.append(h('h3', {}, 'Figuren'), h('div', { class: 'grid' }, ...Object.entries(CAST).filter(([k]) => k !== 'du').map(([k, a]) => h('div', { class: 'card film' }, h('div', { class: 'pic' }, h('img', { src: app.portrait(k, 'happy'), alt: '' })), h('b', {}, a.name), h('div', { class: 'meta' }, a.role)))));
  app.openPanel('Kino', wrap, true, true);
}
export { pieceInfo };
