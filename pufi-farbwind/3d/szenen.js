/* Pufi 3D – Zwischensequenzen in Spielgrafik: Kamerafahrten, Dialoge mit Brabbelstimmen, jederzeit überspringbar. Eigene Geschichte. */
(function (root) {
  'use strict';
  root.PufiSzenen = function (X) {
    const { T, G, K, S, P } = X, Z = {}, V = (x, y, z) => new T.Vector3(x, y, z), $ = id => document.getElementById(id), sm = f => f * f * (3 - 2 * f), TAU = Math.PI * 2;
    const isl = (x, y, z, r, h = 5) => ({ k: 'insel', x, y, z, r, h }), dk = (typ, x, y, z, s = 1) => ({ k: 'deko', typ, x, y, z, s });
    const BUEHNE = {
      wiese: { theme: 'wiese', items: [isl(0, 0, 0, 9), isl(16, 1, -12, 5), isl(-15, 2, -14, 4), dk('baum', -5, 0, -4, 1.2), dk('baum', 6, 0, -4), dk('blumen', 3, 0, 1), dk('blumen', -3, 0, 2), dk('busch', 5, 0, 2), dk('blumen', 0, 0, -5), dk('laterne', -6.5, 0, 1)] },
      turm: { theme: 'kristall', items: [isl(0, 0, 0, 9), dk('saeule', -5, 0, -4), dk('saeule', 5, 0, -4), dk('kristall', -6, 0, 1), dk('kristall', 6, 0, 0, 1.2), dk('laterne', -3.5, 0, -5), dk('laterne', 3.5, 0, -5)] },
      boden: th => ({ theme: th, items: [isl(0, 0, 0, 8.5), dk(th === 'eis' ? 'tanne' : th === 'dschungel' ? 'palme' : th === 'burg' ? 'saeule' : 'baum', -5, 0, -3.5), dk(th === 'eis' ? 'schneemann' : th === 'dschungel' ? 'riesenpilz' : th === 'burg' ? 'laterne' : 'busch', 5, 0, -3.5), dk('fels', 6, 0, 1), dk('blumen', -4, 0, 3)] })
    };
    // Schritt: [Sekunden, Kamera von, nach (x,y,z,zielx,ziely,zielz), Sprecher, Text, beim Start, je Bild(f, dt)]
    const pufi = (x, z, face = 0) => { P.pos.set(x, 0, z); P.face = face; P.vel.set(0, 0, 0); P.cheer = 0; };
    const zauber = p => { G.rainbow(p.x, p.y + 1, p.z, 10, 4); };
    const SZ = {
      intro: { titel: 'Der graue Morgen', b: 'wiese', musik: 'titel', los: a => { S.grau = 1; pufi(0, 1.5); a.farb = a.neu(G.makeFarbwind(), 0, 3, 0); a.malva = a.neu(G.makeMalva(), 3, 9, -9); a.kessel = a.neu(G.makeKessel(0.9), 0, -50, 0); a.weg = f => V(Math.sin(f * 1.3) * 5, 3 + Math.sin(f * 2.1), Math.cos(f * 1.1) * 4 - 2); }, s: [
        [5.5, [13, 9, 15, 0, 1, -3], [6, 4, 10, 0, 1.5, -1], '', 'Hoch über dem Meer treiben die sechs Farbwind-Inseln. Jeden Morgen malt der Farbwind sie neu an.'],
        [4.5, [3, 1.8, 6, 0, 1.2, 1], [1.6, 1.5, 5, 0, 1.2, 1], 'Pufi', 'Guten Morgen, Farbwind! Tamo, schau: Heute nimmt er extra viel Himbeerrot!'],
        [3.6, [-2, 1.6, 4.4, 0.5, 1.4, 1], [-1.6, 1.7, 4, 0.5, 1.4, 1], 'Tamo', 'Mjamm! Blau schmeckt aber auch gut. Und Gelb. Und … huch, wer ist das?'],
        [5, [2, 2, 5, 3, 4, -5], [4, 2, 3, 3, 3.4, -4], 'Malva', 'Farben, Farben, überall Farben! Nur auf meinem Bild wird alles grau. Jetzt nehme ICH sie mir!', a => K.sfx('hexe'), (f, dt, a) => { a.malva.position.lerp(V(3, 2.4, -4), dt * 1.6); }],
        [4.5, [0, 3, 9, 1, 3, -3], [-3, 5, 11, 1, 3, -3], '', 'Malva Mottenhut hebt den Stab. Der Farbwind wirbelt – und verschwindet in ihrem Nebelkessel.', a => { a.kessel.position.set(3, 0, -2.5); K.sfx('wind'); }, (f, dt, a) => { a.sog = f; S.grau = 1 - 0.95 * f; if (Math.random() < 0.6) zauber(V(3, 1, -2.5)); }],
        [4, [5, 2, 4, 3, 2.6, -3], [6, 3, 3, 3, 6, -5], 'Malva', 'Sechs Inseln, sechs Wächter, ein Turm. Und keiner holt sie zurück!', a => { a.farb.visible = false; a.kessel.visible = false; K.sfx('hexe'); }, (f, dt, a) => { a.malva.position.y += dt * 1.8; a.malva.position.z -= dt * 1.6; }],
        [5, [2, 1.4, 5, 0, 1.1, 1.5], [1, 1.3, 3.6, 0, 1.2, 1.5], 'Pufi', 'Doch. Wir! Tamo, du kannst pusten, ich kann werfen – und Farbeier haben wir auch noch.'],
        [3.5, [0, 2, 6, 0, 1.2, 1], [0, 4, 12, 0, 1.2, 0], 'Tamo', 'Auf geht’s! Aber erst nach dem Frühstück … na gut. Sofort!', a => { P.cheer = 0.01; K.sfx('start'); }, (f, dt) => { P.cheer += dt; }]] },
      ende: { titel: 'Alle Farben', b: 'turm', musik: 'titel', los: a => { S.grau = 0.1; pufi(-1.2, 2, 0.5); a.malva = a.neu(G.makeMalva(), 1.6, 0, 0); a.malva.rotation.y = -0.5; a.farb = a.neu(G.makeFarbwind(), 0, -40, 0); a.farb.visible = false; a.weg = f => V(Math.sin(f * 1.5) * 4.5, 3 + Math.sin(f * 2.3) * 1.2, Math.cos(f * 1.2) * 4); a.kessel = a.neu(G.makeKessel(1.3), 0, 0, -3); }, s: [
        [4.5, [6, 3, 8, 0, 1, 0], [4, 2.2, 6, 0.5, 1.2, 0], 'Malva', 'Der Sturm ist weg … und mein Kessel hat einen Sprung. Ich wollte doch nur ein einziges schönes Bild malen.'],
        [4.8, [-3, 1.6, 5, -1, 1.2, 1.6], [-2.4, 1.6, 4.4, -1, 1.2, 1.6], 'Pufi', 'Farben kann man nicht einsperren. Man muss sie einladen. Komm, wir lassen ihn zusammen frei!'],
        [4.8, [0, 2.4, 7, 0, 1.4, -3], [0, 4, 10, 0, 3, -2], '', 'Pufi, Tamo und Malva heben den Deckel – und der Farbwind weht heim.', a => { a.farb.visible = true; a.sog = undefined; K.sfx('flower'); X.farbwelle(); }, (f) => { S.grau = 0.1 + 0.95 * Math.min(1, f * 1.4); if (Math.random() < 0.5) zauber(V(0, 1, -3)); }],
        [4.5, [3.5, 1.9, 3.6, 1.5, 1.5, 0], [3, 1.9, 3, 1.5, 1.5, 0], 'Malva', 'Oh! Er kitzelt! Seht nur … mein Hut ist ja himmelblau!'],
        [4, [-4, 1.6, 4, -1, 1.3, 1.5], [-3, 1.8, 3.6, -1, 1.3, 1.5], 'Tamo', 'Und jetzt? Frühstück. Mit allen Farben. Ich hab’s mir verdient!', a => { P.cheer = 0.01; }, (f, dt) => { P.cheer += dt; }],
        [6, [0, 3, 9, 0, 1.5, 0], [0, 9, 20, 0, 3, -4], '', 'Seitdem weht über den sechs Inseln ein Wind, der nie wieder grau wurde. Und Malva? Die malt jeden Tag.', a => { K.jingle('clear'); }, (f, dt) => { P.cheer += dt; }]] },
      finale: { titel: 'Der Nebelturm', b: 'turm', musik: 'burg', los: a => { S.grau = 0.35; pufi(0, 4, Math.PI); a.kessel = a.neu(G.makeKessel(1.6), 0, 0, -3.5); a.malva = a.neu(G.makeMalva(), 2.2, 0.2, -3); a.malva.rotation.y = -0.2; }, s: [
        [4.5, [-8, 5, 9, 0, 1, -2], [-4, 3, 7, 0, 1.4, -2], '', 'Ganz oben über den Sternen brodelt der Nebelkessel. Fünf Wächter sind besiegt. Einer fehlt.'],
        [4.6, [3.6, 2, 1.4, 2, 1.7, -3], [3.2, 2, 0.8, 2, 1.7, -3], 'Malva', 'Du schon wieder! Noch EINE Prise Himmelblau, dann ist mein Meisterwerk fertig!'],
        [4, [-2, 1.4, 1.4, 0, 1.2, 4], [-1.6, 1.4, 1, 0, 1.2, 4], 'Pufi', 'Malva, schau in den Kessel! Da ist kein Bild. Da ist ein Sturm!'],
        [4, [0, 3, 3, 0, 1.6, -3.5], [0, 2.4, 1, 0, 1.8, -3.5], 'Malva', 'Papperlapapp! Kessel – flieg!', a => { K.sfx('hexe'); }, (f, dt, a) => { a.malva.position.y += dt * 1.2; a.kessel.position.y += dt * 0.9; if (Math.random() < 0.5) G.burst(0, 1.5, -3.5, 4, '#b06aff', 5, 0.6); }]] }
    };
    // Nach jedem Inselwächter: eine Farbe kehrt heim
    [['w1', 'abend', 'Himbeerrot', '#ff5a7a', 'Rumbold', 'Uff. Danke! Unter dem Nebel hab ich immer nur denselben Takt getrommelt.', 'Das Zauberzelt da drüben? Malvas Spielzeug. Gewinn ruhig alles, was drin ist!'],
      ['w2', 'wolken', 'Honiggold', '#ffc23a', 'Klebora', 'Ach herrje, ich klebe ja gar nicht mehr überall! Nur noch hier. Und da.', 'Im Süden glüht es. Nehmt Gluteier mit, ihr Süßen, die brennen durch jede Dorne.'],
      ['w3', 'burg', 'Glutorange', '#ff8a3a', 'Brummnebel', 'Brumm. Bin gar kein böser Nebel. Bin Morgennebel. Will nach Hause.', 'Auf den Frostgipfeln wohnt Klirr. Der war mal mein bester Freund. Brumm.'],
      ['w4', 'eis', 'Himmelblau', '#5ac0ff', 'Klirr', 'Mir … ist … warm. Das ist … schön.', 'Der Wühler im Dschungel trägt seine Kappe nicht freiwillig. Zieht sie ihm ab!'],
      ['w5', 'dschungel', 'Moosgrün', '#6ad860', 'Sporax', 'Frische Luft! Endlich! Diese Kappe hat fürchterlich gejuckt.', 'Malva sitzt im Nebelturm über den Sternen. Sie ist nicht böse, wisst ihr. Nur allein.']
    ].forEach(([id, th, farbe, col, wer, t1, t2], i) => {
      const arts = ['pauke', 'honig', 'nebel', 'eis', 'spore'], cols = ['#e0607a', '#ffb52e', '#8a7ab8', '#7ab8e8', '#e0554a'];
      SZ[id] = { titel: farbe + ' kehrt heim', b: th, musik: 'wolken', los: a => { S.grau = 0.35; pufi(-2, 2.5, 0.9); a.boss = a.neu(G.makeBoss(cols[i], arts[i]), 2.4, 0, -1.5); a.boss.scale.setScalar(0.62); a.boss.rotation.y = -0.6; if (a.boss.userData.kappe) a.boss.userData.kappe.visible = false; if (a.boss.userData.panzer) a.boss.userData.panzer.visible = false; a.boss.traverse(o => { if (o.name === 'braue') { o.rotation.z *= -0.7; o.position.y += 0.08; } }); a.tr = a.neu(new T.Mesh(G.sph(0.42), new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.1 })), 2, 2, -1); }, s: [
        [4.4, [7, 4, 9, 0, 1, 0], [4, 2.6, 7, 0, 1.4, 0], '', 'Der Wächter schüttelt den Nebel ab. Ein Tropfen ' + farbe + ' steigt aus ihm auf.', a => K.sfx('flower'), (f, dt, a) => { a.tr.position.set(2 - f * 2, 2 + f * 2.4, -1 + f); }],
        [4.6, [-1.5, 1.8, 4, 2.4, 1.6, -1.5], [-0.8, 1.8, 3.4, 2.4, 1.6, -1.5], wer, t1],
        [3.8, [0, 2, 7, 0, 3, 0], [0, 4, 11, 0, 3, 0], '', farbe + ' weht zurück über die Insel!', a => { X.farbwelle(); K.sfx('ring'); }, (f, dt, a) => { S.grau = 0.35 + f * 0.75; a.tr.position.set(Math.sin(f * 6) * 4, 4.4 + f * 5, Math.cos(f * 6) * 3); if (Math.random() < 0.7) G.burst(a.tr.position.x, a.tr.position.y, a.tr.position.z, 4, col, 3, 0.6); }],
        [4.8, [-1.5, 2, 3.6, 2.4, 1.6, -1.5], [-1, 2, 3, 2.4, 1.6, -1.5], wer, t2],
        [3, [-3.4, 1.5, 6, -1.8, 1.2, 2.4], [-3, 1.4, 5.4, -1.8, 1.2, 2.4], 'Pufi', ['Eine Farbe haben wir. Fünf fehlen noch!', 'Zwei geschafft! Tamo, nicht am Honig schlecken!', 'Komm gut heim, Morgennebel!', 'Vier! Und jetzt ab ins Warme.', 'Dann besuchen wir sie. Auf zum Nebelturm!'][i], a => { P.cheer = 0.01; }, (f, dt) => { P.cheer += dt; }]] };
    });
    Z.SZ = SZ; Z.ORDER = ['intro', 'w1', 'w2', 'w3', 'w4', 'w5', 'finale', 'ende'];
    const STIMME = { Pufi: 620, Tamo: 820, Malva: 330, Rumbold: 150, Klebora: 430, Brummnebel: 110, Klirr: 190, Sporax: 240 };
    let cur = null;
    Z.aktiv = () => cur && cur.id;
    Z.play = function (id, done) {
      const sz = SZ[id]; X.closeScreen(); S.mini = null; S.hudText = ''; X.setRetro(false); const b = BUEHNE[sz.b] || BUEHNE.boden(sz.b); X.buildLevel(Object.assign({ id: 'Szene', name: sz.titel, welt: 0, start: [0, 0, 2], startYaw: 0, tipp: '' }, b)); S.mode = 'szene'; S.attract = false; $('hud').hidden = true; $('touch').hidden = true;
      const a = { neu: (m, x, y, z) => { m.position.set(x, y, z); S.L.group.add(m); return m; } }; cur = { id, sz, a, i: -1, t: 0, done, chars: 0 }; X.save.szenen[id] = 1; X.store(); P.mouth = null; P.inv = 0; sz.los(a); K.playMusic(sz.musik); K.muffle(false); G.setCave(0); G.post.satNow = S.grau; $('cine').hidden = false; document.body.classList.add('kino'); next();
    };
    function next() {
      const c = cur; if (!c) return; if (c.i >= 0) { const s = c.sz.s[c.i]; if (s[6]) s[6](1, 0, c.a); } c.i++; c.t = 0; c.chars = 0; if (c.i >= c.sz.s.length) return Z.stop();
      const s = c.sz.s[c.i]; $('cineWho').textContent = s[3]; $('cineWho').hidden = !s[3]; $('cineText').textContent = ''; $('cineBox').classList.toggle('erz', !s[3]); if (s[5]) s[5](c.a);
    }
    Z.stop = function () { const c = cur; if (!c) return; cur = null; $('cine').hidden = true; document.body.classList.remove('kino'); S.grau = null; P.cheer = 0; P.phase = 0; S.mode = 'menu'; if (c.done) c.done(); };
    Z.weiter = function () { const c = cur; if (!c || c.t < 0.25) return; const s = c.sz.s[c.i]; if (c.chars < s[4].length) { c.chars = s[4].length; $('cineText').textContent = s[4]; } else { K.sfx('select'); next(); } };
    Z.update = function (dt) {
      const c = cur; if (!c) return; const s = c.sz.s[c.i], a = c.a; c.t += dt; const f = Math.min(1, c.t / s[0]), e = sm(f), p = s[1], q = s[2], m = k => p[k] + (q[k] - p[k]) * e;
      X.camera.position.set(m(0), m(1), m(2)); X.camera.lookAt(m(3), m(4) - Math.hypot(m(0) - m(3), m(1) - m(4), m(2) - m(5)) * 0.14, m(5)); P.ground = P.ground || {}; if (c.t <= s[0] && s[6]) s[6](f, dt, a);
      if (a.farb && a.farb.visible) { a.zt = (a.zt || 0) + dt; a.farb.position.set(0, 0, 0); a.farb.children.forEach((o, i) => { const w = a.weg(a.zt - i * 0.13); if (a.sog !== undefined) w.lerp(V(3, 1, -2.5), Math.min(1, a.sog * 1.5)); o.position.copy(w); }); if (Math.random() < 0.5) { const o = a.farb.children[Math.floor(Math.random() * 7)], k = o.material.color; G.particles.emit(o.position.x, o.position.y, o.position.z, 0, -0.3, 0, 1, 0.4, k.r, k.g, k.b, 0.8, 0); } }
      if (a.malva) { const w = a.malva.userData; w.wl.rotation.z = Math.sin(c.t * 8) * 0.25; w.wr.rotation.z = -w.wl.rotation.z; w.body.position.y = Math.sin(S.time * 2) * 0.05; if (s[3] === 'Malva') w.staff.rotation.x = Math.sin(c.t * 5) * 0.15; }
      if (a.boss) a.boss.userData.body.scale.y = 1 + Math.sin(S.time * (s[3] && s[3] !== 'Pufi' ? 9 : 2.5)) * 0.03;
      const old = c.chars; c.chars = Math.min(s[4].length, c.chars + dt * 38); if (Math.floor(c.chars) !== Math.floor(old)) { $('cineText').textContent = s[4].slice(0, Math.ceil(c.chars)); if (s[3] && Math.floor(c.chars) % 3 === 0 && /[a-zäöüß]/i.test(s[4][Math.floor(c.chars)] || '')) K.brabbel(STIMME[s[3]] || 400); }
      if (c.t > Math.max(s[0], s[4].length / 38 + 2.2)) next();
    };
    return Z;
  };
})(window);
