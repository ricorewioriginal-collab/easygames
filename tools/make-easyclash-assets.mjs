#!/usr/bin/env node
// EASYCLASH: stellt Figuren, Requisiten, Texturen, Klänge und Musik aus den anderen easygames im Ordner easyclash/assets zusammen,
// damit das Spiel für sich allein offline läuft.  node tools/make-easyclash-assets.mjs
// Danach tools/pack-easyclash-glb.mjs (verkleinern). Die Aetherion-Helden (assets/fig/aren.glb …) backt easyclash/source/bake-aetherion.html,
// die Vorschaubilder tools/make-easyclash-bilder.cjs. Mehr dazu: easyclash/source/README.md.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(R, 'easyclash/assets');
const RB = 'ricorewi-world/assets/people/', TA = 'taschi/assets/menschen/', SF = 'riftzone/client/public/assets/figuren/sf/', ZO = 'zotik/models/', RT = 'riftzone/client/public/assets/tex/', RS = 'riftzone/client/public/assets/sfx/', AS = 'anmacha-quest-rpg/assets/sfx/', AM = 'anmacha-quest-rpg/assets/music/';
const LIST = { fig: {}, env: {}, tex: {}, sfx: {}, music: {} };
for (const n of ['rico', 'marco', 'andrew', 'andy', 'teresa', 'yakuza', 'gangster', 'streetg', 'police_m', 'fire_m']) LIST.fig[n] = RB + 'pc_' + n;
for (const n of ['k01', 'r00', 'r03', 'r04', 'r06', 'r07', 'r08', 'r09', 'r10', 'r15', 'r16', 'r17', 'r20', 'r21', 'r22', 'r28', 'r29', 'r30']) { const t = TA + n; LIST.fig[n] = fs.existsSync(path.join(R, t + '.glb')) ? t : RB + 'pc_' + n; }
for (const n of ['anubis', 'artus', 'beowulf', 'dracula', 'eisenkoenig', 'holmes', 'minotaurus', 'neonlaeufer', 'ork', 'reiter', 'samurai', 'schattenmagier', 'speerwache', 'supersoldier', 'technikerin', 'wukong', 'zugriff']) LIST.fig[n] = SF + 'sf_' + n;
for (const n of ['lyra', 'mira', 'nia', 'prof', 'rovan']) LIST.fig[n] = ZO + 'vf/' + n;
Object.assign(LIST.fig, { zotik: ZO + 'zf/zotik2', imp: ZO + 'qb/imp', puglin: ZO + 'qb/puglin', troll: ZO + 'sf/m_troll', steingolem: ZO + 'sf/m_steingolem', eisgolem: ZO + 'sf/m_eisgolem', pilz: ZO + 'sf/m_pilz', ritter: ZO + 'sf/ritter', rogue: ZO + 'sf/rogue', sk_w: ZO + 'kk/sk_w', sk_m: ZO + 'kk/sk_m' });
Object.assign(LIST.env, { nature: 'riftzone/client/public/assets/nature', kb: ZO + 'kb/kb', wz: ZO + 'wz/wz', pilzhaus: ZO + 'hs/hs2', magierturm: ZO + 'hs/hs9' });
for (const n of ['asphalt', 'brick', 'cobble', 'desert', 'forest', 'grass', 'metal', 'mud', 'plaster', 'rock', 'sand', 'slate', 'snow', 'stone', 'wood']) for (const k of ['_d', '_n']) LIST.tex[n + k] = RT + n + k;
const EXT = { fig: '.glb', env: '.glb', tex: '.webp', sfx: '.mp3', music: '.mp3' };
for (const n of ['explosion-1', 'explosion-2', 'explosion-3', 'crash', 'shieldBreak', 'swing-1', 'swing-2', 'throw', 'land', 'rocket', 'splash', 'harvestStone-1', 'harvestStone-2', 'harvestWood-1', 'harvestWood-2', 'harvestMetal-1', 'harvestMetal-2', 'knock', 'step-1', 'step-2', 'step-3', 'wind', 'storm', 'heal', 'jump-1', 'pickup-1', 'busJump']) LIST.sfx[n] = RS + n;
for (const f of fs.readdirSync(path.join(R, AS))) if (/^(k_|elem_|gong|slam|musou|heavy|clash|block|hit\d)/.test(f)) LIST.sfx[f.replace('.mp3', '')] = AS + f.replace('.mp3', '');
Object.assign(LIST.music, { titel: AM + 'titel', kampf1: AM + 'kampf', kampf2: AM + 'gefahr', boss: AM + 'boss', finale: AM + 'finale', frost: AM + 'frost', glut: AM + 'glut', tiefe: AM + 'tiefe', sieg: AM + 'sieg', ende: AM + 'ende', arena: 'riftzone/client/public/assets/music/game', menu: 'riftzone/client/public/assets/music/menu' });
let sum = 0;
for (const k in LIST) for (const n in LIST[k]) { const s = path.join(R, LIST[k][n] + EXT[k]), d = path.join(OUT, k, n + EXT[k]); if (!fs.existsSync(s)) { console.log('fehlt', s); continue; } fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(s, d); sum += fs.statSync(d).size; }
console.log((sum / 1048576).toFixed(1) + ' MB');
