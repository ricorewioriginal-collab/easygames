// Kleine DOM-Helfer ohne Framework.
type Child = Node | string | number | null | undefined | false | Child[];
type Attrs = Record<string, unknown> & { class?: string; style?: string };

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs | null = null, ...children: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v as EventListener);
    else if (k === 'class') el.className = String(v);
    else if (k === 'style') el.setAttribute('style', String(v));
    else if (k in el && typeof v !== 'string') (el as unknown as Record<string, unknown>)[k] = v;
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  add(el, children);
  return el;
}

function add(el: Node, c: Child) {
  if (c === null || c === undefined || c === false) return;
  if (Array.isArray(c)) { for (const x of c) add(el, x); return; }
  el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
}

export function clear(el: Element) { while (el.firstChild) el.removeChild(el.firstChild); }

export function btn(label: Child, onclick: () => void, cls = 'btn', extra: Attrs = {}) {
  return h('button', { class: cls, type: 'button', onclick: (e: Event) => { e.stopPropagation(); onclick(); }, ...extra }, label);
}

/** Uhrzeit HH:MM aus Sekunden */
export const hhmm = (t: number) => { const s = ((Math.floor(t) % 86400) + 86400) % 86400; return `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}`; };
export const hhmmss = (t: number) => `${hhmm(t)}:${String(Math.floor(((t % 60) + 60) % 60)).padStart(2, '0')}`;

let toastHost: HTMLElement | null = null;
export function toast(msg: string, sev: 'info' | 'warn' | 'error' = 'info', ms = 3500) {
  if (!toastHost) { toastHost = h('div', { class: 'toasts', 'aria-live': 'polite' }); document.body.appendChild(toastHost); }
  const t = h('div', { class: `toast ${sev}` }, msg);
  toastHost.appendChild(t);
  while (toastHost.children.length > 4) toastHost.removeChild(toastHost.firstChild!);
  setTimeout(() => t.remove(), ms);
}

/** Modaler Dialog mit Knöpfen; liefert Index des gewählten Knopfs */
export function dialog(title: string, body: Child, buttons: string[]): Promise<number> {
  return new Promise((res) => {
    const close = (i: number) => { ov.remove(); res(i); };
    const ov = h('div', { class: 'overlay dlg', role: 'dialog', 'aria-modal': 'true' },
      h('div', { class: 'panel' }, h('h2', null, title), h('div', { class: 'dlg-body' }, body),
        h('div', { class: 'row end' }, buttons.map((b, i) => btn(b, () => close(i), i === 0 ? 'btn primary' : 'btn')))));
    document.body.appendChild(ov);
    (ov.querySelector('button') as HTMLButtonElement | null)?.focus();
  });
}

export const CSS = `
:root{--bg:#0d1726;--bg2:#13233a;--panel:rgba(16,30,50,.94);--line:#2a4466;--txt:#eef3f9;--muted:#9fb3c8;--acc:#f2a900;--acc2:#2ec4b6;--red:#e5484d;--green:#3ccf6e;--yellow:#f2c94c;--fs:1}
*{box-sizing:border-box}
html,body{margin:0;height:100%;background:var(--bg);color:var(--txt);font:calc(15px*var(--fs))/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow:hidden;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;touch-action:none}
canvas#scene{position:fixed;inset:0;width:100%;height:100%;display:block}
#ui{position:fixed;inset:0;pointer-events:none}
#ui>*{pointer-events:auto}
.screen{position:fixed;inset:0;overflow:auto;padding:max(16px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));background:radial-gradient(1200px 600px at 70% -10%,#24456e 0,transparent 60%),linear-gradient(180deg,#0d1726,#0a1220);touch-action:pan-y}
.screen.clear{background:rgba(6,12,22,.55)}
.wrap{max-width:1100px;margin:0 auto}
h1{font-size:calc(30px*var(--fs));margin:.2em 0}
h2{font-size:calc(20px*var(--fs));margin:.3em 0 .5em}
h3{font-size:calc(16px*var(--fs));margin:.6em 0 .3em;color:var(--acc)}
.logo{font-weight:800;letter-spacing:.02em}
.logo b{color:var(--acc)}
.sub{color:var(--muted)}
.btn{appearance:none;border:1px solid var(--line);background:#1b3150;color:var(--txt);border-radius:12px;padding:12px 16px;font:inherit;font-weight:600;cursor:pointer;min-height:46px;touch-action:manipulation}
.btn:hover{background:#244068}.btn:active{transform:translateY(1px)}
.btn:focus-visible{outline:3px solid var(--acc);outline-offset:2px}
.btn.primary{background:var(--acc);color:#1a1300;border-color:#ffcb3a}
.btn.primary:hover{background:#ffbe1a}
.btn.ghost{background:transparent}
.btn.small{min-height:36px;padding:6px 10px;border-radius:9px;font-size:.9em}
.btn[disabled]{opacity:.45;cursor:not-allowed}
.menu{display:grid;gap:10px;max-width:420px}
.menu .btn{text-align:left;display:flex;gap:12px;align-items:center;font-size:1.05em}
.menu .btn small{display:block;font-weight:400;color:var(--muted);font-size:.8em}
.menu .btn.dis{opacity:.55}
.hero{border-radius:18px;padding:16px 18px 10px;margin-bottom:14px;background:linear-gradient(90deg,rgba(10,20,36,.92) 0,rgba(10,20,36,.55) 60%,rgba(10,20,36,.35)),url(card.svg) center 25%/cover;border:1px solid var(--line)}
.hero .logo{margin:0;font-size:calc(28px*var(--fs));line-height:1.1}.hero .logo b{display:block;font-size:.55em;letter-spacing:.12em;text-transform:uppercase;margin-top:2px}.hero .sub{margin:4px 0 2px;color:var(--txt);font-size:1.05em}.hero .small{margin:0}
.menu2{display:grid;gap:12px;max-width:760px}
.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}
.btn.tile{display:flex;gap:12px;align-items:center;text-align:left;padding:12px 14px;min-height:64px;border-radius:14px}
.btn.tile b{display:block;font-size:1.05em}.btn.tile small{display:block;font-weight:400;color:var(--muted);font-size:.8em;line-height:1.25}
.btn.tile.primary small{color:#3a2a00}
.btn.tile .ti{font-size:1.6em;width:1.5em;text-align:center;flex:none}
.btn.tile.big{min-height:76px}.btn.tile.big b{font-size:1.25em}
.btn.tile .ti{display:inline-flex;align-items:center;justify-content:center;color:var(--acc)}.btn.tile.primary .ti{color:inherit}
.btn.ib{display:inline-flex;align-items:center;gap:8px}
.homebg{background:linear-gradient(180deg,rgba(9,17,29,.62) 0,rgba(9,17,29,.3) 34%,rgba(9,17,29,.93) 82%),url(./assets/ui/home.webp) center/cover no-repeat fixed,#0d1726}
.home{display:grid;gap:14px;max-width:980px;margin:0 auto}.home .logo{margin:0;font-size:calc(30px*var(--fs));line-height:1.05;text-shadow:0 2px 10px #000a}.home .logo b{display:block;font-size:.6em;margin-top:5px}
.home .menu2{max-width:none;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr))}.homebg .notice{max-width:980px;margin-left:auto;margin-right:auto}.modes,.pics{display:grid;gap:12px}.modes{grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr))}.pics{grid-template-columns:repeat(auto-fill,minmax(min(46%,215px),1fr))}
.btn.pic{position:relative;padding:0;overflow:hidden;border-radius:18px;border:2px solid #ffffff2e;aspect-ratio:16/10;text-align:left;background:#13233a}.btn.pic.mode{aspect-ratio:16/9;max-height:42vh;width:100%}
.btn.pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .35s ease}.btn.pic:hover img,body.pad .btn.pic:focus img{transform:scale(1.05)}
.btn.pic .pt{position:absolute;left:0;right:0;bottom:0;padding:34px 14px 11px;background:linear-gradient(0deg,rgba(6,12,22,.93) 0,rgba(6,12,22,.74) 55%,transparent);color:#fff}
.btn.pic b{display:block;font-size:1.15em;line-height:1.2}.btn.pic small{display:block;font-weight:500;color:#dbe6f2;font-size:.85em;line-height:1.3}.btn.pic.mode b{font-size:1.6em;color:#ffd35c}.btn.pic.mode small{font-size:.95em}
.btn.pic:hover{border-color:var(--acc)}.pst{position:absolute;right:8px;top:8px;display:inline-flex;align-items:center;gap:4px;background:#ffc400;color:#3b2600;border-radius:99px;padding:3px 10px;font-weight:800}.pst svg{fill:#fff;color:#fff}
.kidq{font-size:1.25em;font-weight:700;margin:.2em 0 .7em}
.btn.tile.dis{opacity:.55}
.foot{margin-top:4px}
.tag{display:inline-block;font-size:.75em;padding:2px 8px;border-radius:99px;background:#24405f;color:var(--muted);margin-left:6px;font-weight:600}
.tag.real{background:#3a2a10;color:#ffcf70}.tag.fant{background:#10333a;color:#7ff3e6}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}
.card{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:14px;cursor:pointer;position:relative}
.card:hover{border-color:var(--acc)}
.card.sel{border-color:var(--acc);box-shadow:0 0 0 2px var(--acc) inset}
.card.locked{opacity:.5}
.card h3{margin-top:0}
.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.row.end{justify-content:flex-end}
.spacer{flex:1}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:16px;max-width:640px;width:100%}
.overlay{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(3,8,16,.6);padding:16px;z-index:50}
.dlg-body{max-height:60vh;overflow:auto;margin-bottom:12px}
label.f{display:flex;flex-direction:column;gap:4px;margin:8px 0;color:var(--muted);font-size:.9em}
select,input[type=text],input[type=number]{font:inherit;background:#0f2034;color:var(--txt);border:1px solid var(--line);border-radius:10px;padding:10px;min-height:44px}
input[type=range]{width:100%}
.toasts{position:fixed;left:50%;top:max(10px,env(safe-area-inset-top));transform:translateX(-50%);display:flex;flex-direction:column;gap:6px;z-index:80;pointer-events:none;max-width:min(92vw,560px)}
.toast{background:rgba(14,28,46,.95);border:1px solid var(--line);border-left:4px solid var(--acc2);padding:8px 12px;border-radius:10px;font-size:.92em}
.toast.warn{border-left-color:var(--yellow)}.toast.error{border-left-color:var(--red)}
.stars{color:var(--acc);font-size:1.3em;letter-spacing:2px}
.muted{color:var(--muted)}
.bar{height:8px;background:#0a1626;border-radius:9px;overflow:hidden;border:1px solid var(--line)}
.bar i{display:block;height:100%;background:linear-gradient(90deg,var(--acc),#ffd36b);width:0}
.notice{font-size:.8em;color:var(--muted);margin-top:14px}
table.t{border-collapse:collapse;width:100%;font-size:.92em}
table.t td,table.t th{padding:5px 6px;border-bottom:1px solid #22395a;text-align:left}
.kbd{display:inline-block;border:1px solid var(--line);border-bottom-width:3px;border-radius:6px;padding:0 6px;font-family:ui-monospace,monospace;font-size:.85em;background:#0f2034}
/* HUD */
.hud{position:fixed;inset:0;pointer-events:none;font-variant-numeric:tabular-nums;--g:rgba(9,17,29,.72);--gl:rgba(150,185,225,.22);--pt:max(10px,env(safe-area-inset-top));--pb:max(12px,env(safe-area-inset-bottom));--pl:max(12px,env(safe-area-inset-left));--pr:max(12px,env(safe-area-inset-right));--dk:210px;--lv:270px;--tb:54px;text-shadow:0 1px 2px #0008}
.ic{display:block;flex:none}
.hud .box{pointer-events:auto;background:var(--g);border:1px solid var(--gl);border-radius:14px;padding:8px 10px}
.hud .top{position:absolute;left:var(--pl);right:var(--pr);top:var(--pt);display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.hud .tg{display:flex;gap:7px;flex:none}
.tbtn{pointer-events:auto;width:var(--tb,54px);height:var(--tb,54px);border-radius:15px;border:1px solid rgba(150,185,225,.26);background:rgba(9,17,29,.72);color:#eef4fb;font:700 1em system-ui,sans-serif;display:inline-flex;align-items:center;justify-content:center;touch-action:none;cursor:pointer;padding:0;position:relative;transition:background .12s,transform .08s}
.tbtn:hover{background:rgba(32,54,84,.86)}.tbtn:active{transform:scale(.94)}
.tbtn.on{background:var(--acc);color:#1a1300;border-color:#ffd36b;text-shadow:none}
.tbtn .wx{position:absolute;left:0;right:0;bottom:3px;text-align:center;font:800 10px/1 system-ui;font-style:normal}
.tbtn.lab{flex-direction:column;gap:1px;height:60px;width:60px}.tbtn.lab small{font:700 10.5px/1.1 system-ui;opacity:.92}.tbtn.red{background:rgba(150,24,32,.82);border-color:#ff8a8f88}.tbtn.call{background:#ffd23c;color:#1a1300;animation:blink .7s infinite}
.hud .route{pointer-events:auto;cursor:pointer;min-width:min(340px,40vw);max-width:440px;background:var(--g);border:1px solid var(--gl);border-radius:16px;padding:8px 14px 9px;flex:0 1 auto}
.hud .rl{display:flex;align-items:baseline;gap:9px;white-space:nowrap}.hud .rk{font-size:.74em;color:#a9bfd6;text-transform:uppercase;letter-spacing:.07em}.hud .rn{font-size:1.16em;overflow:hidden;text-overflow:ellipsis;flex:1}.hud .rd{font-weight:700;color:#ffcf6a}
.hud .rbar{height:5px;border-radius:4px;background:#ffffff24;margin:6px 0 5px;overflow:hidden}.hud .rbar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#35c98b,#b7f0d6);border-radius:4px}
.hud .rs{display:flex;justify-content:space-between;gap:12px;font-size:.84em;color:#c3d3e4}.hud .rs .late{color:#ff9d8a}.hud .pts{color:#ffcf6a;font-weight:700}
.hud .more{display:none;margin-top:7px;padding-top:7px;border-top:1px solid #ffffff1f;font-size:.86em}.hud .more.on{display:block}
.hud .ts{display:flex;gap:12px;padding:2px 0}.hud .ts span{color:#a9bfd6}.hud .ts.done{opacity:.5}.hud .ts.cur{color:#ffcf6a;font-weight:700}
.hud .goal{display:flex;gap:7px;padding:2px 0;color:#d5e1ee}.hud .goal i{width:15px;height:15px;border-radius:50%;border:1.5px solid #8fa5bd;font:800 10px/13px system-ui;text-align:center;flex:none;margin-top:2px}.hud .goal.ok i{background:#35c98b;border-color:#35c98b;color:#042}.hud .goal.bad i{background:var(--red);border-color:var(--red)}
.hud .tl{position:absolute;left:50%;top:calc(var(--pt) + 84px);transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:7px;width:min(94vw,600px)}
.hud .guide{display:flex;gap:8px;align-items:stretch;justify-content:center;flex-wrap:wrap}
.hud .gi{display:flex;align-items:center;gap:11px;padding:8px 16px 8px 12px;border-radius:14px;background:var(--g);border:1px solid var(--gl);border-left:5px solid #6fb1ff}.hud .gi b{display:block;font-size:1.06em;line-height:1.2}.hud .gi small{color:#c3d3e4}
.hud .gi.go{border-left-color:#35c98b}.hud .gi.go .ic{color:#5fe0ab}.hud .gi.warn{border-left-color:#ffc02e}.hud .gi.warn .ic{color:#ffc02e}.hud .gi.stop{border-left-color:var(--red);background:rgba(74,14,20,.8)}.hud .gi.stop .ic{color:#ff8a8f}
.btn.ga{display:inline-flex;align-items:center;gap:7px;pointer-events:auto;text-shadow:none}
.hud .msgs{display:flex;flex-direction:column;gap:3px;align-items:center;font-size:.86em}.hud .msgs.min .info{display:none}
.hud .msgs div{background:rgba(9,17,29,.62);border-radius:9px;padding:3px 10px;border-bottom:2px solid #6fb1ff77}.hud .msgs .warn{border-color:var(--yellow)}.hud .msgs .error{border-color:var(--red)}
.hud .warnbig{position:absolute;left:50%;top:38%;transform:translateX(-50%);font-weight:800;font-size:1.3em;padding:12px 22px;border-radius:14px;background:rgba(190,24,34,.9);border:2px solid #ff9a9e;display:none;text-align:center;max-width:90vw}
.hud .warnbig.on{display:block;animation:blink 1s infinite}.hud .warnbig.rep{top:auto;bottom:18px;font-size:1em;background:rgba(30,90,160,.85);animation:none;border-color:#9cc8ff}
.hud .praise{position:absolute;left:50%;top:31%;transform:translateX(-50%);font-weight:800;font-size:1.1em;padding:10px 20px;border-radius:16px;background:rgba(14,84,58,.88);border:1.5px solid #6ff0b9;display:none;text-align:center;max-width:88vw}
.hud .praise.on{display:block;animation:pop .35s ease-out}.hud .praise.top{background:linear-gradient(180deg,#c98a00ee,#8a5a00ee);border-color:#ffe08a}
@keyframes pop{0%{transform:translateX(-50%) scale(.7);opacity:0}100%{transform:translateX(-50%) scale(1);opacity:1}}
@keyframes blink{50%{opacity:.45}}
/* Tacho, Signal, Leuchtmelder */
.hud .dash{position:absolute;left:var(--pl);bottom:var(--pb);display:flex;align-items:flex-end;gap:10px}
.hud .dash.left{left:auto;right:var(--pr);flex-direction:row-reverse}
.hud .gauge{position:relative;width:var(--dk);height:var(--dk);filter:drop-shadow(0 6px 16px #0009)}.hud .gauge svg{width:100%;height:100%;display:block}
.hud .speed{position:absolute;left:0;right:0;top:39.5%;text-align:center;font-weight:800;font-size:calc(var(--dk)*.155);line-height:1;letter-spacing:-.02em}.hud .speed.bad{color:#ff8a8f}
.hud .kmh{position:absolute;left:0;right:0;top:55.5%;text-align:center;font-size:calc(var(--dk)*.052);color:#a9bfd6}
.hud .lim{display:flex;align-items:center;justify-content:center;box-sizing:border-box;border-radius:50%;border:calc(var(--dk)*.022) solid #d8232c;background:#fff;color:#111;font-weight:800;text-shadow:none}
.hud .gauge .lim{position:absolute;left:50%;top:68%;width:calc(var(--dk)*.2);height:calc(var(--dk)*.2);transform:translateX(-50%);font-size:calc(var(--dk)*.077)}
.hud .lampsr{position:absolute;left:0;right:0;bottom:2.5%;display:flex;justify-content:center;gap:3px}.hud .lampsr s{text-decoration:none;font:800 calc(var(--dk)*.042)/1 system-ui;padding:3px 4px;border-radius:4px;background:#0d1622;color:#55687d;border:1px solid #22334a;text-shadow:none}
.hud .lampsr s.on{background:#ffb000;color:#1a1300}.hud .lampsr s.w.on{background:#fff}.hud .lampsr s.y.on{background:#ffd800}.hud .lampsr s.r.on{background:var(--red);color:#fff}.hud .lampsr s.bl{animation:blink .5s infinite}
.hud.simple .lampsr s.w,.hud.simple .lampsr s.y{display:none}
.hud .sigc{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:52px;font-weight:700;padding-bottom:6px}.hud .sigc small{font-size:.8em}
.ks{display:flex;flex-direction:column;align-items:center}.ks em{font:800 19px/22px system-ui;font-style:normal;background:#0b0f14;color:#fff;border-radius:4px;width:24px;height:23px;text-align:center;border:1px solid #3a4756;margin-bottom:2px}.ks em:empty{visibility:hidden}
.ks .plate{position:relative;width:42px;height:64px;background:linear-gradient(180deg,#1b2129,#07090c);border:2px solid #46525f;border-radius:11px;display:block}
.ks u{position:absolute;width:13px;height:13px;border-radius:50%;background:#222a33}.ks .r u.r,.ks u.r{left:12.500px;top:8px}.ks u.g{left:4px;top:33px}.ks u.y{right:4px;top:33px}
.ks.r u.r{background:#ff2a2a;box-shadow:0 0 14px 3px #ff2a2a}.ks.g u.g{background:#2dff8c;box-shadow:0 0 14px 3px #2dff8c}.ks.y u.y{background:#ffc21c;box-shadow:0 0 14px 3px #ffc21c}.ks.none{opacity:.45}
body.cb .ks.g u.g{background:#4aa3ff;box-shadow:0 0 14px 3px #4aa3ff}
.hud .nl{display:flex;flex-direction:column;align-items:center;gap:1px;margin-top:5px;visibility:hidden}.hud .nl.on{visibility:visible}.hud .nl .lim{width:40px;height:40px;border-width:4px;font-size:.92em}
.hud .air{position:absolute;left:4px;bottom:calc(100% + 5px);font-size:.78em;color:#d5e1ee;white-space:nowrap;background:var(--g);border-radius:8px;padding:3px 8px}.hud .air:empty{display:none}
/* Kombihebel */
.hud .ctl{position:absolute;right:var(--pr);bottom:var(--pb);display:flex;align-items:flex-end;gap:10px}.hud .ctl.left{right:auto;left:var(--pl);flex-direction:row-reverse}
.hud .tbtns{display:grid;gap:8px}.hud .tbtns.real{grid-template-columns:60px 60px}
.lever{pointer-events:auto;position:relative;width:92px;height:var(--lv);border-radius:22px;background:linear-gradient(90deg,rgba(13,22,35,.86),rgba(28,42,62,.86) 50%,rgba(13,22,35,.86));border:1px solid var(--gl);touch-action:none;cursor:grab;box-shadow:inset 0 2px 14px #0009,0 6px 18px #0007}
.lever .slot{position:absolute;left:50%;top:20px;bottom:20px;width:12px;margin-left:-6px;border-radius:7px;background:#04070c;box-shadow:inset 0 0 6px #000}.lever .slot i{position:absolute;left:2px;right:2px;border-radius:5px;background:linear-gradient(0deg,#1fa772,#6ff0b9);margin-top:-6px}.lever .slot i.b{background:linear-gradient(180deg,#c22c22,#ff9a6b)}
.lever .notch{position:absolute;left:14px;right:14px;height:0;border-top:2px solid #ffffff2b}.lever .notch::after{content:"";position:absolute;left:21px;right:21px;top:-3px;height:4px;background:transparent}.lever .notch.z{border-top:3px solid #fff;left:8px;right:8px}
.lever .lt,.lever .lb{position:absolute;left:0;right:0;text-align:center;font:800 10px/1 system-ui;letter-spacing:.08em;color:#8feec4;pointer-events:none}.lever .lt{top:6px}.lever .lb{bottom:6px;color:#ffb09a}
.lever .knob{position:absolute;left:5px;right:5px;top:6px;height:48px;border-radius:15px;background:linear-gradient(180deg,#5a6470,#23292f 45%,#15191e);border:1px solid #8b98a6;box-shadow:0 7px 14px #000a,inset 0 1px 0 #ffffff55;display:flex;align-items:center;justify-content:center;color:#fff;will-change:transform}.lever .knob::before,.lever .knob::after{content:"";position:absolute;top:12px;bottom:12px;width:3px;background:#ffffff26;left:11px;box-shadow:5px 0 #ffffff26}.lever .knob::after{left:auto;right:16px}
.lever .knob b{font:800 16px/1 system-ui}.lever.go .knob{border-color:#6ff0b9;color:#8ff5cc}.lever.br .knob{border-color:#ff9a6b;color:#ffb99d}.lever:active{cursor:grabbing}
.lever .lk{position:absolute;left:50%;transform:translateX(-50%)}.lever .lk.u{top:22px;left:18px}.lever .lk.d{bottom:22px;left:18px}:root[data-in=touch] .lever .lk{display:none}
.hud .bl{position:absolute;left:var(--pl);bottom:var(--pb)}.hud .br{position:absolute;right:var(--pr);bottom:var(--pb)}
.hud .bc{position:absolute;left:50%;bottom:var(--pb);transform:translateX(-50%);display:flex;gap:6px;flex-wrap:wrap;justify-content:center;max-width:40vw}
.hud .btn{pointer-events:auto}
.hud .cond{display:flex;flex-direction:column;gap:6px;align-items:flex-end;max-width:min(380px,92vw)}.hud .cond.bl{align-items:flex-start}
.hud .cbtns{display:grid;grid-template-columns:54px 54px auto;gap:6px;align-items:center}.hud .cbtns .btn:disabled{opacity:.5}
.ticket{background:linear-gradient(#fdfaf0,#efe6cf);color:#222;border-radius:10px;padding:10px 14px;border:2px dashed #b9a77a;max-width:340px}
.ticket .thead{font-weight:800;color:#a8323e;margin-bottom:6px;letter-spacing:.04em}
.ticket .trow{display:flex;justify-content:space-between;gap:14px;padding:2px 0;border-bottom:1px solid rgba(0,0,0,.08)}
.ticket.none{text-align:center;color:#a8323e;font-weight:800}
/* Handy quer */
@media (max-height:480px){.hud{--dk:min(41vh,158px);--lv:min(62vh,230px);--tb:44px;font-size:.88em}.hud .tl{top:calc(var(--pt) + 70px)}.hud .tbtn.lab{width:50px;height:50px}.hud .tbtns.real{grid-template-columns:50px 50px}.hud .route{padding:5px 12px 6px;min-width:260px}.hud .rbar{margin:3px 0}.lever{width:82px}.ks .plate{transform:scale(.85);margin:-5px 0}.hud .nl .lim{width:32px;height:32px;border-width:3px}.hud .more{max-height:46vh;overflow:auto}}
/* Handy hoch */
@media (orientation:portrait) and (max-width:760px){.hud{--dk:min(37vw,170px);--lv:min(33vh,270px);--tb:46px;font-size:.92em}.hud .top{flex-wrap:wrap;row-gap:8px}.hud .route{order:3;flex:1 1 100%;max-width:none;min-width:0}.hud .tl{top:calc(var(--pt) + 146px)}.lever{width:88px}.hud .tbtn.lab{width:56px;height:56px}.hud .ctl{gap:8px}.hud .tbtns.real{grid-template-columns:52px 52px}.hud .tbtns.real .tbtn.lab{width:52px;height:52px}.hud .dash{gap:4px}.hud .sigc{min-width:46px}.hud .dash:has(+.ctl .real) .sigc{position:absolute;left:0;bottom:calc(100% + 26px);flex-direction:row;gap:9px}.hud .bc{bottom:calc(var(--pb) + var(--lv) + 16px);left:var(--pl);transform:none;justify-content:flex-start;max-width:60vw}.hud .gi b{font-size:1em}}
@media (orientation:portrait) and (max-width:360px){.hud{--dk:32vw}.lever{width:76px}}
.pausebtn{position:absolute;right:max(8px,env(safe-area-inset-right));top:max(8px,env(safe-area-inset-top))}
.loading{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:var(--bg);z-index:90}
.loading .bar{width:min(80vw,420px)}
.box2d{position:fixed;inset:0;background:#08111d;touch-action:none}
.box2d canvas{width:100%;height:100%;display:block}
.small{font-size:.85em}
@media (max-width:700px){.menu{max-width:none}}
body:has(.hud) .toasts{top:auto;bottom:calc(max(12px,env(safe-area-inset-bottom)) + 8px);max-width:min(44vw,520px)}
@media (orientation:portrait) and (max-width:760px){body:has(.hud) .toasts{bottom:calc(33vh + 34px);max-width:86vw}}
/* Befehlsmenü */
.cmdgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:6px}
.cmdmenu .panel{max-height:88vh;overflow:auto}
/* Konsolen-Bedienung (Gamepad/Pfeiltasten): deutlicher Fokus, Tastenleiste */
.btn,.card,select{transition:transform .12s ease,box-shadow .12s ease,background .12s ease}
body.pad .btn:focus,body.pad .card:focus,body.pad select:focus,body.pad input:focus{outline:3px solid var(--acc);outline-offset:2px;box-shadow:0 0 0 6px rgba(242,169,0,.22),0 10px 28px rgba(0,0,0,.55);transform:scale(1.03);position:relative;z-index:2}
body.pad .btn.tile:focus{background:linear-gradient(90deg,#2c5287,#1b3150)}
body.pad .btn.tile.primary:focus{background:#ffbe1a}
.padhint{position:fixed;left:50%;bottom:max(10px,env(safe-area-inset-bottom));transform:translateX(-50%);display:none;gap:16px;padding:7px 16px;border-radius:999px;background:rgba(6,12,22,.86);border:1px solid var(--line);font-size:.85em;color:var(--txt);z-index:80;pointer-events:none;white-space:nowrap}
.padhint.on{display:flex}
.padhint i{font-style:normal;display:inline-flex;align-items:center;justify-content:center;min-width:22px;height:22px;border-radius:50%;margin-right:5px;background:#2a4466;font-weight:800;font-size:.85em}
.padhint i.a{background:#3ccf6e;color:#062}.padhint i.b{background:#e5484d;color:#fff}
body.pad .screen{padding-bottom:64px}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;
