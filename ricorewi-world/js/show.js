/* RicoReWi World – Bühnen-Show: Sänger, Tänzer und Band passend zum Song.
 * Für die ESC-Arena und die Open-Air-Bühne in der Stadt. Aus Künstler, Titel, Genre oder Sender wird ein Stil
 * (Ballade, Pop, Dance, Rock, Rap, Schlager, Disco, Folk); danach richten sich Bühnenoutfits (Pailletten, Leder,
 * Streetwear), Zahl und Bewegungen der Tänzer (synchron), Band mit Gitarren und Schlagzeug, DJ-Pult, Licht und Nebel.
 * Mikrofone: Hand-Mikro – die Hand des Sängers wird per Zwei-Knochen-IK zum Mund geführt – oder Mikroständer.
 * RW.Show.crew(eltern, opt) liefert eine Truppe mit set(info), tick(dt,t), lead, dispose(). */
(function (root) {
  'use strict';
  const RW = root.RW = root.RW || {};
  const T = root.THREE;
  const V = () => new T.Vector3(), Q = () => new T.Quaternion();
  // ---------------------------------------------------------------- Stile
  // col: Lichtfarben, lead/dancer: Bühnenoutfit (Farbe, Glanz) je Geschlecht, n: Tänzer je Qualitätsstufe, moves: synchrone Choreo
  const STYLES = {
    ballad: { name: 'Ballade', col: ['#ffe2b0', '#8fb8ff'], n: [0, 0, 0], back: 2, mic: 'hand', stand: true, haze: true, slow: true,
      lead: { f: ['#f4f1ff', 0.55, 1], m: ['#14141a', 0.35, 0] }, moves: ['t_s_back'], leadMoves: ['t_s_ballad'] },
    pop: { name: 'Pop', col: ['#ff4f9d', '#38e1ff'], n: [2, 2, 4], mic: 'hand', lead: { f: ['#ff3d8b', 0.6, 1], m: ['#2a7bff', 0.45, 1] }, dancer: ['#f2f2f8', 0.4, 0],
      moves: ['t_s_pop', 't_s_pop', 't_s_dance'], leadMoves: ['t_s_sing'] },
    dance: { name: 'Dance', col: ['#b46cff', '#22d3ee'], n: [2, 4, 4], mic: 'hand', lead: { f: ['#ffd45a', 0.8, 1], m: ['#d9dbe6', 0.8, 1] }, dancer: ['#121218', 0.6, 1],
      moves: ['t_s_dance', 't_s_pop', 't_running'], leadMoves: ['t_s_sing'], dj: true },
    rock: { name: 'Rock', col: ['#ff4a2a', '#ffb347'], n: [0, 0, 0], band: true, mic: 'stand', lead: { f: ['#18161a', 0.15, 0, true], m: ['#18161a', 0.15, 0, true] },
      moves: ['t_s_jubel'], leadMoves: ['t_s_rock'] },
    rap: { name: 'Rap', col: ['#ffcf3a', '#ff4f4f'], n: [2, 2, 3], mic: 'hand', street: true, moves: ['t_s_rap', 't_s_rap', 't_running'], leadMoves: ['t_s_rapper'], dj: true },
    schlager: { name: 'Schlager', col: ['#ff6fb0', '#ffd45a'], n: [2, 4, 4], mic: 'hand', lead: { f: ['#ff4fae', 0.85, 1], m: ['#f6f6fb', 0.6, 1] }, dancer: ['#ffd45a', 0.75, 1],
      moves: ['t_s_schlager', 't_s_schlager', 't_flieger'], leadMoves: ['t_s_sing'] },
    disco: { name: 'Disco', col: ['#ff9fd0', '#5fd7ff'], n: [2, 4, 4], mic: 'hand', lead: { f: ['#cfd3e6', 0.9, 1], m: ['#ffd45a', 0.85, 1] }, dancer: ['#cfd3e6', 0.9, 1],
      moves: ['t_disco', 't_s_pop', 't_twist'], leadMoves: ['t_s_sing'] },
    folk: { name: 'Folk-Pop', col: ['#ff5a3a', '#ffe08a'], n: [2, 2, 4], mic: 'hand', lead: { f: ['#c8202e', 0.35, 1], m: ['#f2efe6', 0.25, 0] }, dancer: ['#c8202e', 0.35, 0],
      moves: ['t_s_folk', 't_jerusalema', 't_s_folk'], leadMoves: ['t_s_sing'] }
  };
  const has = (s, re) => re.test(String(s || '').toLowerCase());
  /** Stil aus Genre-Feld, Titel/Künstler und Sender (deco) */
  function classify(i) {
    const g = (i.genre || '') + ' ' + (i.title || ''), d = i.deco || '';
    if (has(g, /ballad|ballade|acoustic|akustik|unplugged|piano|klavier|orchestral/)) return 'ballad';
    if (has(g, /rock|metal|punk|grunge|indie/)) return 'rock';
    if (has(g, /rap|hip.?hop|trap|drill|r&b|rnb/)) return 'rap';
    if (has(g, /schlager|volksmusik|party.?schlager|ballermann/)) return 'schlager';
    if (has(g, /disco|funk|80s|70s/)) return 'disco';
    if (has(g, /edm|techno|house|trance|dance|club|electro|eurodance/)) return 'dance';
    if (has(g, /folk|country|irish|balkan/)) return 'folk';
    return { rock: 'rock', street: 'rap', ricorewi: 'rap', rave: 'dance', schlager: 'schlager', disco: 'disco', charts: 'pop', anmacha: 'pop' }[d] || 'pop';
  }
  // Geschlecht der Stimme aus dem Künstlernamen (Vornamen-Liste, sonst stabil per Zufall aus dem Namen)
  const FEM = 'helene|andrea|vanessa|beatrice|michelle|nena|lena|sarah|sara|anna|maria|marie|julia|laura|lisa|nicole|sandra|celine|madonna|rihanna|beyonce|adele|dua|ava|billie|taylor|ariana|katy|lady|shakira|kylie|loreen|carola|sertab|ruslana|helena|marija|emmelie|jamala|netta|conchita|niamh|eimear|linda|charlotte|katrina|dana|sandie|nina|nora|mia|emma|lea|leonie|lina|ella|kim|vicky|vicki|mary|amy|alice|ann|anne|claudia|kerstin|petra|ina|lou|sophie|zoe|yvonne|jessica|christina|kristina|natalie|nathalie|olivia|selena|miley|pink|cher|tina|whitney|mariah|britney|jennifer|anastacia|sarah|alexandra|ireen|eva|giovanna|nadine|melanie|stefanie|stephanie|ute|daniela|denise|sabrina|sabine|silke|jasmin|joana|kate|grace|ivy|aria|maja|luma|nova|kira|linnea|vela|solene'.split('|');
  const MAL = 'udo|roland|andreas|michael|thomas|peter|wolfgang|matthias|max|ben|mark|marc|mike|tim|tom|johnny|johnny|ed|justin|bruno|robbie|david|daniel|alexander|mans|duncan|salvador|dima|nemo|jj|tanel|toto|elio|tarek|davor|mikkel|oskar|andre|pierre|rene|uwe|dieter|heino|jürgen|juergen|florian|ross|semino|vincent|kay|jonas|luca|felix|james|harry|sam|shawn|drake|eminem|cro|sido|bushido|capital|apache|luciano|kontra|marteria|clueso|mark|joris|wincent|rea|nico|giant|rico|andrew|marco|andy'.split('|');
  function voice(artist, seed) {
    const a = String(artist || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    if (/\b(band|the |boys|brothers|crew|orchestra|allstars)\b/.test(a) && !/girls|sisters/.test(a)) return 'm';
    if (/girls|sisters|ladies/.test(a)) return 'f';
    const w = a.split(/[^a-z]+/).filter(Boolean)[0] || '';
    if (FEM.includes(w)) return 'f'; if (MAL.includes(w)) return 'm';
    let h = seed | 0; for (const ch of a) h = (h * 31 + ch.charCodeAt(0)) | 0; return (h >>> 0) % 2 ? 'f' : 'm';
  }
  const hash = s => { let h = 7; for (const ch of String(s || '')) h = (h * 31 + ch.charCodeAt(0)) | 0; return h >>> 0; };
  // ESC-Sieger ab 1974: [Stimme, Stil] – damit Figur und Show zum Video passen
  const ESC = { 1974: ['f', 'disco'], 1975: ['f', 'pop'], 1976: ['f', 'pop'], 1977: ['f', 'ballad'], 1978: ['m', 'pop'], 1979: ['f', 'pop'], 1980: ['m', 'ballad'], 1981: ['f', 'pop'],
    1982: ['f', 'ballad'], 1983: ['f', 'ballad'], 1984: ['m', 'pop'], 1985: ['f', 'disco'], 1986: ['f', 'pop'], 1987: ['m', 'ballad'], 1988: ['f', 'ballad'], 1989: ['f', 'rock'],
    1990: ['m', 'ballad'], 1991: ['f', 'pop'], 1992: ['f', 'ballad'], 1993: ['f', 'ballad'], 1994: ['m', 'ballad'], 1995: ['f', 'ballad'], 1996: ['f', 'ballad'], 1997: ['f', 'pop'],
    1998: ['f', 'dance'], 1999: ['f', 'schlager'], 2000: ['m', 'ballad'], 2001: ['m', 'dance'], 2002: ['f', 'pop'], 2003: ['f', 'dance'], 2004: ['f', 'folk'], 2005: ['f', 'dance'],
    2006: ['m', 'rock'], 2007: ['f', 'ballad'], 2008: ['m', 'pop'], 2009: ['m', 'folk'], 2010: ['f', 'pop'], 2011: ['f', 'ballad'], 2012: ['f', 'dance'], 2013: ['f', 'folk'],
    2014: ['f', 'ballad'], 2015: ['m', 'pop'], 2016: ['f', 'ballad'], 2017: ['m', 'ballad'], 2018: ['f', 'dance'], 2019: ['m', 'ballad'], 2021: ['m', 'rock'], 2022: ['m', 'rap'],
    2023: ['f', 'dance'], 2024: ['m', 'pop'], 2025: ['m', 'ballad'] };
  // Figuren je Stil: Sänger-/Tänzer-Modelle (Kleid/Rock für Frauen, Anzug/Jacke für Männer, Streetwear für Rap)
  const MOD = { f: { lead: ['pc_c02', 'pc_c09', 'pc_c07', 'pc_c13'], dancer: ['pc_c09', 'pc_c14', 'pc_c02'] }, m: { lead: ['pc_c04', 'pc_c01', 'pc_c08', 'pc_c03'], dancer: ['pc_c03', 'pc_c10', 'pc_c06'] },
    street: { lead: ['pc_streetg', 'pc_gangster'], dancer: ['pc_gangster', 'pc_c03', 'pc_streetg'] }, rock: { f: ['pc_c07', 'pc_c13'], m: ['pc_c12', 'pc_c03', 'pc_c06'] } };

  // ---------------------------------------------------------------- Bühnenoutfits: Kleidung im Textur-Bild umfärben, Haut bleibt
  const costumeCache = {}, skinTone = {};
  function costume(fig, spec, key) {
    if (!spec || !fig || !fig.people) return;
    fig.root.traverse(o => {
      if (!o.isMesh || !o.material || !/_body$/.test(o.material.name || '') || !o.material.map) return;
      const src = o.material, k = src.name + '|' + key;
      let m = costumeCache[k];
      if (!m) {
        const img = src.map.image, w = Math.min(1024, img.width || 1024), h = Math.min(1024, img.height || 1024), cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        const g = cv.getContext('2d'); g.drawImage(img, 0, 0, w, h); const id = g.getImageData(0, 0, w, h), p = id.data, c = new T.Color(spec[0]), cr = c.r * 255, cg = c.g * 255, cb = c.b * 255;
        // Hautton des Modells aus dem Kopf-Bild (Gesicht) bestimmen – so bleiben rote/orange Kleider nicht fälschlich „Haut“
        let sr = 0.42, sg = 0.33, sl = 170;
        fig.root.traverse(h2 => { if (h2.isMesh && /_head$/.test(h2.material.name || '') && h2.material.map && h2.material.map.image && !skinTone[h2.material.name]) {
          const hi = h2.material.map.image, c2 = document.createElement('canvas'); c2.width = c2.height = 64; const x2 = c2.getContext('2d'); x2.drawImage(hi, 0, 0, 64, 64); const d2 = x2.getImageData(0, 0, 64, 64).data;
          let R = 0, G2 = 0, Bb = 0, n2 = 0; for (let i = 0; i < d2.length; i += 4) { const r = d2[i], gg = d2[i + 1], b = d2[i + 2]; if (r > 60 && r > gg && gg > b * 0.8 && r - b > 15 && r - b < 120) { R += r; G2 += gg; Bb += b; n2++; } }
          if (n2 > 40) { const S2 = R + G2 + Bb; skinTone[h2.material.name] = [R / S2, G2 / S2, S2 / n2 / 3]; } } });
        for (const k2 in skinTone) if (k2.replace('_head', '') === src.name.replace('_body', '')) { [sr, sg, sl] = skinTone[k2]; }
        let rs = hash(key) || 1; const rnd = () => ((rs = (rs * 1103515245 + 12345) >>> 0) / 4294967296);
        for (let i = 0; i < p.length; i += 4) {
          const r = p[i], gg = p[i + 1], b = p[i + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
          const sum = r + gg + b + 1, lum3 = sum / 3;
          if (mx - mn > 8 && r >= gg && r > b && Math.hypot(r / sum - sr, gg / sum - sg) < 0.04 && lum3 > sl * 0.45 && lum3 < sl * 1.6) continue;   // Haut (nah am Hautton des Gesichts)
          const l = (0.3 * r + 0.59 * gg + 0.11 * b) / 255, f = spec[3] ? 0.25 + l * 0.9 : 0.55 + l * 0.75;
          let nr = cr * f, ng = cg * f, nb = cb * f;
          if (spec[2] && rnd() < 0.035) { const s = 1.6 + rnd(); nr = Math.min(255, nr * s + 40); ng = Math.min(255, ng * s + 40); nb = Math.min(255, nb * s + 40); }   // Pailletten
          p[i] = nr; p[i + 1] = ng; p[i + 2] = nb;
        }
        g.putImageData(id, 0, 0);
        const tex = new T.CanvasTexture(cv); tex.flipY = src.map.flipY; tex.encoding = src.map.encoding; tex.wrapS = src.map.wrapS; tex.wrapT = src.map.wrapT; tex.anisotropy = 4;
        m = costumeCache[k] = src.clone(); m.map = tex; m.metalness = spec[1] * 0.55; m.roughness = 1 - spec[1] * 0.7;
        if (spec[2]) { m.emissive = new T.Color(spec[0]); m.emissiveMap = tex; m.emissiveIntensity = 0.12; }
      }
      o.material = m;
    });
  }

  // ---------------------------------------------------------------- Körper und Arme (Zwei-Knochen-IK in Weltkoordinaten)
  function bones(f) {
    if (f._sb !== undefined) return f._sb;
    const R = RW.Tanz && RW.Tanz.rig(f); const o = R ? { head: R.head, sp: R.sp[2], pel: R.hip, R: R.arm.R, L: R.arm.L } : {};
    return (f._sb = o.head ? o : null);
  }
  const _a = V(), _b = V(), _c = V(), _e = V(), _d = V(), _p = V(), _q = Q(), _q2 = Q(), _wq = Q();
  /** Körperachsen in Welt: Kopf, vorne, rechts, oben, Brust */
  function frame(f) {
    const B = bones(f); if (!B) return null;
    const head = B.head.getWorldPosition(V()), rs = B.R[0].getWorldPosition(V()), ls = B.L[0].getWorldPosition(V()), up = V().set(0, 1, 0);
    const right = rs.sub(ls).setY(0).normalize(), fwd = V().crossVectors(up, right).normalize(), chest = B.sp.getWorldPosition(V());
    return { head, right, fwd, up, chest };
  }
  function turn(bone, from, to, w) {
    _q.setFromUnitVectors(from, to); bone.getWorldQuaternion(_wq); _q.multiply(_wq);
    bone.parent.getWorldQuaternion(_q2); _q2.invert().multiply(_q);
    if (w < 1) bone.quaternion.slerp(_q2, w); else bone.quaternion.copy(_q2);
    bone.updateMatrixWorld(true);
  }
  /** Hand (Seite 'R'|'L') zum Ziel t führen, Ellbogen Richtung pole; w = Gewicht 0..1 */
  function ik(f, side, t, pole, w) {
    const B = bones(f); if (!B || w <= 0.001) return; const [u, fo, h] = B[side];
    u.getWorldPosition(_a); fo.getWorldPosition(_b); h.getWorldPosition(_c);
    const l1 = _a.distanceTo(_b), l2 = _b.distanceTo(_c); _d.subVectors(t, _a); let dist = _d.length(); if (dist < 1e-4) return;
    dist = Math.min(dist, (l1 + l2) * 0.999); _d.normalize();
    const x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist), hh = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    _p.subVectors(pole, _a); _p.addScaledVector(_d, -_p.dot(_d)); if (_p.lengthSq() < 1e-6) _p.set(0, -1, 0); _p.normalize();
    _e.copy(_a).addScaledVector(_d, x).addScaledVector(_p, hh);
    turn(u, _b.clone().sub(_a).normalize(), _e.clone().sub(_a).normalize(), w);
    fo.getWorldPosition(_b); h.getWorldPosition(_c);
    const tt = _a.clone().addScaledVector(_d, dist);
    turn(fo, _c.clone().sub(_b).normalize(), tt.sub(_b).normalize(), w);
  }
  /** Objekt (Kind von par) an Weltposition/-richtung setzen: lokale +Y-Achse zeigt nach dir */
  function place(obj, par, pos, dir, side) {
    par.updateMatrixWorld(); obj.position.copy(par.worldToLocal(pos.clone()));
    par.getWorldQuaternion(_wq); _q.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().normalize());
    if (side) { const s = new T.Vector3(1, 0, 0).applyQuaternion(_q); const want = side.clone().projectOnPlane(dir).normalize(); if (want.lengthSq() > 0.1) { const ang = Math.atan2(new T.Vector3().crossVectors(s, want).dot(dir.clone().normalize()), s.dot(want)); _q.premultiply(new T.Quaternion().setFromAxisAngle(dir.clone().normalize(), ang)); } }
    obj.quaternion.copy(_wq.invert().multiply(_q));
  }

  // ---------------------------------------------------------------- Requisiten (detailliert, keine Klötze)
  const mats = {};
  const mat = (k, f) => mats[k] || (mats[k] = f());
  const metal = () => mat('metal', () => new T.MeshStandardMaterial({ color: '#c9ced8', metalness: 0.95, roughness: 0.22 }));
  const black = () => mat('black', () => new T.MeshStandardMaterial({ color: '#141418', metalness: 0.3, roughness: 0.55 }));
  const grilleTex = () => mat('grille', () => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#9aa0ac'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#2a2d33'; for (let y = 0; y < 64; y += 4) for (let x = (y / 4 % 2) * 2; x < 64; x += 4) g.fillRect(x, y, 2, 2); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(4, 2); return t; });
  function micHand() {
    const g = new T.Group();
    const body = new T.Mesh(new T.CylinderGeometry(0.019, 0.014, 0.17, 18), black()); body.position.y = 0.085; g.add(body);
    const ring = new T.Mesh(new T.CylinderGeometry(0.022, 0.021, 0.018, 18), metal()); ring.position.y = 0.17; g.add(ring);
    const head = new T.Mesh(new T.SphereGeometry(0.032, 20, 14), new T.MeshStandardMaterial({ map: grilleTex(), metalness: 0.85, roughness: 0.35 })); head.position.y = 0.2; head.scale.y = 1.12; g.add(head);
    const led = new T.Mesh(new T.SphereGeometry(0.004, 6, 4), new T.MeshBasicMaterial({ color: '#ff2a2a', toneMapped: false })); led.position.set(0, 0.12, 0.019); g.add(led);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
  }
  function micStand(h) {
    const g = new T.Group();
    for (let i = 0; i < 3; i++) { const leg = new T.Mesh(new T.CylinderGeometry(0.01, 0.01, 0.42, 8), black()); const a = i / 3 * Math.PI * 2; leg.position.set(Math.cos(a) * 0.17, 0.08, Math.sin(a) * 0.17); leg.rotation.set(Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15); g.add(leg); }
    const pole = new T.Mesh(new T.CylinderGeometry(0.011, 0.011, h - 0.15, 10), black()); pole.position.y = 0.15 + (h - 0.15) / 2; g.add(pole);
    const clip = new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 0.06, 10), black()); clip.position.set(0, h, 0.04); clip.rotation.x = 1.1; g.add(clip);
    const mic = micHand(); mic.position.set(0, h - 0.05, 0.02); mic.rotation.x = 1.1; g.add(mic); g.userData.mic = mic;
    return g;
  }
  function guitar(col, bass) {
    const g = new T.Group(), s = new T.Shape();
    // Korpus-Umriss (Double-Cut), in Metern
    s.moveTo(0, -0.24); s.bezierCurveTo(0.2, -0.24, 0.21, -0.06, 0.13, 0.0); s.bezierCurveTo(0.17, 0.08, 0.16, 0.2, 0.08, 0.17); s.bezierCurveTo(0.05, 0.12, 0.03, 0.1, 0, 0.1);
    s.bezierCurveTo(-0.04, 0.1, -0.06, 0.16, -0.1, 0.19); s.bezierCurveTo(-0.17, 0.2, -0.17, 0.07, -0.13, 0.0); s.bezierCurveTo(-0.21, -0.06, -0.2, -0.24, 0, -0.24);
    const bodyM = new T.MeshPhysicalMaterial({ color: col, metalness: 0.2, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 });
    const body = new T.Mesh(new T.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 3, curveSegments: 18 }), bodyM); body.position.z = -0.02; g.add(body);
    const pg = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.004, 20), new T.MeshStandardMaterial({ color: '#f2efe8', roughness: 0.4 })); pg.rotation.x = Math.PI / 2; pg.position.set(0.03, -0.1, 0.03); g.add(pg);
    const L = bass ? 0.62 : 0.5, neckM = new T.MeshStandardMaterial({ color: '#6b4426', roughness: 0.5 });
    const neck = new T.Mesh(new T.BoxGeometry(0.048, L, 0.022), neckM); neck.position.set(0, 0.1 + L / 2, 0.012); g.add(neck);
    const fb = new T.Mesh(new T.BoxGeometry(0.05, L, 0.006), new T.MeshStandardMaterial({ color: '#241811', roughness: 0.6 })); fb.position.set(0, 0.1 + L / 2, 0.026); g.add(fb);
    for (let k = 1; k < 12; k++) { const fr = new T.Mesh(new T.BoxGeometry(0.052, 0.002, 0.003), metal()); fr.position.set(0, 0.1 + L - k * L / 13, 0.03); g.add(fr); }
    const hs = new T.Mesh(new T.BoxGeometry(0.07, 0.16, 0.018), bodyM); hs.position.set(0, 0.1 + L + 0.08, 0.01); g.add(hs);
    for (let k = 0; k < (bass ? 4 : 6); k++) { const st = new T.Mesh(new T.CylinderGeometry(0.0009, 0.0009, L + 0.32, 4), metal()); st.position.set(-0.018 + k * 0.036 / ((bass ? 4 : 6) - 1), 0.1 + (L - 0.32) / 2 + 0.05, 0.032); g.add(st); }
    for (let k = 0; k < 2; k++) { const pu = new T.Mesh(new T.BoxGeometry(0.07, 0.022, 0.008), black()); pu.position.set(0, -0.04 - k * 0.09, 0.032); g.add(pu); }
    const strap = new T.Mesh(new T.TorusGeometry(0.3, 0.012, 6, 30, Math.PI), black()); strap.position.set(0, 0.04, -0.03); strap.rotation.z = Math.PI / 2 + 0.25; strap.visible = false; g.add(strap);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.userData.neckY = 0.1 + L * 0.75;
    return g;
  }
  function drums(col) {
    const g = new T.Group(), shell = new T.MeshPhysicalMaterial({ color: col, metalness: 0.4, roughness: 0.25, clearcoat: 1 }), skin = new T.MeshStandardMaterial({ color: '#efeae0', roughness: 0.7 });
    const drum = (r, d, x, y, z, rx) => { const dg = new T.Group(); const c = new T.Mesh(new T.CylinderGeometry(r, r, d, 28, 1, true), shell); dg.add(c); for (const sy of [-1, 1]) { const sk = new T.Mesh(new T.CircleGeometry(r, 28), skin); sk.rotation.x = sy * -Math.PI / 2; sk.position.y = sy * d / 2; dg.add(sk); const rim = new T.Mesh(new T.TorusGeometry(r, 0.008, 6, 28), metal()); rim.rotation.x = Math.PI / 2; rim.position.y = sy * d / 2; dg.add(rim); } dg.position.set(x, y, z); dg.rotation.x = rx || 0; g.add(dg); return dg; };
    const kick = drum(0.28, 0.4, 0, 0.29, 0.2, Math.PI / 2);
    drum(0.17, 0.14, 0.24, 0.62, 0.12, -0.25); drum(0.12, 0.14, -0.1, 0.78, 0.25, -0.5); drum(0.12, 0.14, 0.12, 0.78, 0.26, -0.5); drum(0.2, 0.3, -0.42, 0.42, 0.05, 0);
    const cym = (r, x, y, z) => { const cm = new T.Mesh(new T.CylinderGeometry(0.004, r, 0.02, 30), new T.MeshStandardMaterial({ color: '#d8b45a', metalness: 1, roughness: 0.25 })); cm.position.set(x, y, z); cm.rotation.x = -0.25; g.add(cm); const st = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, y, 8), metal()); st.position.set(x, y / 2, z - 0.02); g.add(st); return cm; };
    const c1 = cym(0.2, 0.42, 1.05, 0.25), c2 = cym(0.22, -0.38, 1.15, 0.2), hh = cym(0.17, 0.42, 0.82, 0.0);
    const seat = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 0.08, 18), black()); seat.position.set(0, 0.5, -0.45); g.add(seat); const sl = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.48, 8), metal()); sl.position.set(0, 0.24, -0.45); g.add(sl);
    g.userData = { snare: V().set(0.24, 0.72, 0.1), hat: V().set(0.4, 0.86, 0.0), cym: [c1, c2, hh], kick };
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
  }
  function riser(w, d, h, col) {
    const g = new T.Group(); const b = new T.Mesh(new T.BoxGeometry(w, h, d), black()); b.position.y = h / 2; g.add(b);
    const e = new T.Mesh(new T.BoxGeometry(w + 0.02, 0.04, d + 0.02), new T.MeshBasicMaterial({ color: col, toneMapped: false })); e.position.y = h - 0.02; g.add(e); return g;
  }
  let hazeTex = null;
  function haze(w) {
    if (!hazeTex) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); hazeTex = new T.CanvasTexture(c); }
    const g = new T.Group();
    for (let i = 0; i < 14; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: hazeTex, color: '#cfd8ff', transparent: true, opacity: 0.22, depthWrite: false })); s.scale.set(2.6, 1.1, 1); s.position.set((i / 13 - 0.5) * w, 0.35, (i % 3) * 0.8 - 0.8); s.userData.ph = i * 1.7; g.add(s); }
    return g;
  }

  // ---------------------------------------------------------------- Truppe
  /**
   * par: Gruppe der Bühne (lokal: +z = zum Publikum), opt: { y, lead:[x,z], dancers:[[x,z]…], band:{gtr:[x,z], bass:[x,z], drums:[x,z]}, dj:[x,z]|null, w, q }
   */
  const crews = [];
  /** Tänzer wechseln alle 16 Schläge die Plätze (Reihe, Keil, Tausch) und bleiben dabei im Takt */
  function formation(C, dt) {
    const D = C.dancers.filter(f => !f.back && f.hx != null); if (D.length < 2 || C.S.slow) return; const k = C.bow ? 0 : Math.floor(C.t / 7.85) % 4; D.forEach((f, i) => { const m = D[(i % 2 ? i - 1 : i + 1)] || f, tx = k === 0 ? f.hx : k === 1 ? f.hx * .66 : k === 2 ? m.hx * .85 : f.hx * 1.05, tz = k === 0 ? f.hz : k === 1 ? f.hz + (Math.abs(f.hx) > 3.5 ? -.5 : .35) : k === 2 ? m.hz + (i % 2 ? .3 : -.3) : f.hz - .2, u = Math.min(1, dt * 1.5); f.root.position.x += (tx - f.root.position.x) * u; f.root.position.z += (tz - f.root.position.z) * u; });
  }
  /** Verfolger auf den Star, Gegenlicht und Nebelstöße im Takt */
  let beamT = null; function buehnenlicht(C, S) {
    if (!beamT) { const c = document.createElement('canvas'); c.width = 4; c.height = 128; const g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, '#fff'); q.addColorStop(1, '#000'); g.fillStyle = q; g.fillRect(0, 0, 4, 128); beamT = new T.CanvasTexture(c); }
    const kegel = (r, h, c, o) => { const g = new T.ConeGeometry(r, h, 26, 1, true); g.translate(0, -h / 2, 0); return new T.Mesh(g, RW.Echt.strahl(new T.MeshBasicMaterial({ color: new T.Color(c).convertSRGBToLinear(), transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false }))); };
    const sp = C.spot = new T.Group(), a = kegel(.95, 8.6, '#fff4dc', .22), d = new T.Mesh(new T.CircleGeometry(.95, 32), new T.MeshBasicMaterial({ color: '#fff0d0', transparent: true, opacity: .28, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); d.rotation.x = -Math.PI / 2; d.position.y = .03; a.position.y = 8.6; sp.add(a, d); C.props.add(sp); C.jets = []; const W2 = (C.opt.w || 10) / 2 - .6; if (!S.slow) for (const x of [-W2, -W2 * .55, W2 * .55, W2]) { const j = kegel(.5, 3.6, S.col[C.jets.length % 2], 0); j.rotation.x = Math.PI; j.position.set(x, C.opt.y, C.opt.lead[1] + .5); C.props.add(j); C.jets.push(j); }
  }
  function licht(C, dt, tt) { if (C.spot && C.lead) { const p = C.lead.root.position; C.spot.position.x += (p.x - C.spot.position.x) * Math.min(1, dt * 5); C.spot.position.z += (p.z - C.spot.position.z) * Math.min(1, dt * 5); C.spot.position.y = p.y; } if (C.jets) { const b = tt * 124 / 60 % 32, e = b < 3 ? Math.exp(-(b % 1) * 3.2) : 0; C.jets.forEach((j, i) => { j.material.opacity = e * .5; j.visible = e > .02; j.scale.set(1, .5 + e * .7, 1); j.rotation.z = (i - 1.5) * .06; }); } }
  /** Mikrofon für beliebige Figuren (Karaoke): Hand zum Mund, Mikro folgt */
  function mikro(f, mic, par) { const F = frame(f), B = bones(f); if (!F || !B) return; const mouth = F.head.clone().addScaledVector(F.fwd, 0.1).addScaledVector(F.up, 0.03); ik(f, 'R', mouth.clone().addScaledVector(F.fwd, 0.07).addScaledVector(F.up, -0.17).addScaledVector(F.right, 0.03), F.chest.clone().addScaledVector(F.right, 0.5).addScaledVector(F.up, -0.6), 1); const hp = B.R[2].getWorldPosition(V()), dir = mouth.sub(hp).normalize(); place(mic, par, hp.addScaledVector(dir, -0.03).addScaledVector(F.fwd, 0.015), dir); }
  function crew(par, opt) {
    const C = { par, opt, figs: [], lead: null, dancers: [], band: [], props: new T.Group(), style: null, info: null, busy: 0, t: 0, sing: true, auto: true, leadMove: 'idle' };
    par.add(C.props); crews.push(C);
    const clear = () => { C.figs.forEach(f => { f.root.parent && f.root.parent.remove(f.root); f.dispose(); }); C.figs = []; C.dancers = []; C.band = []; C.lead = null; while (C.props.children.length) C.props.remove(C.props.children[0]); C.mic = C.stand = C.kit = C.dj = C.haze = C.spot = C.jets = null; };
    const mk = async (id, x, z, ry, anim, spec, key, tok) => {
      const f = await RW.People.make(id, { anim }); if (!f) return null; if (tok !== C.busy) { f.dispose(); return null; }
      f.root.position.set(x, opt.y, z); f.root.rotation.y = ry || 0; par.add(f.root); f.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
      if (spec) costume(f, spec, key); C.figs.push(f); return f;
    };
    /** info: { artist, title, genre, deco, style?, voice?, seed?, colors? } */
    C.set = async info => {
      const tok = ++C.busy; clear(); C.info = info; C.bow = false;
      const sk = info.style || classify(info), S = STYLES[sk] || STYLES.pop; C.style = sk; C.S = S;
      const seed = info.seed != null ? info.seed : hash(info.artist + info.title), v = info.voice || voice(info.artist, seed), q = opt.q != null ? opt.q : 1;
      const pick = (arr, k) => arr[(seed + k) % arr.length];
      const leadId = S.street ? pick(MOD.street.lead, 0) : S.band ? pick(MOD.rock[v], 0) : pick(MOD[v].lead, 0);
      const lspec = info.colors ? [info.colors[0], 0.7, 1] : S.lead && S.lead[v];
      // Sänger
      C.lead = await mk(leadId, opt.lead[0], opt.lead[1], 0, 'idle', lspec, sk + v + (info.colors ? info.colors[0] : ''), tok); if (tok !== C.busy) return;
      if (C.lead) C.lead._lead = true;
      // Mikrofon
      if (S.mic === 'stand') { C.stand = micStand(1.55); C.stand.position.set(opt.lead[0], opt.y, opt.lead[1] + 0.42); C.stand.rotation.y = Math.PI; C.props.add(C.stand); }
      else { C.mic = micHand(); C.props.add(C.mic); if (S.stand) { C.stand = micStand(1.5); C.stand.position.set(opt.lead[0] + 0.9, opt.y, opt.lead[1] + 0.5); C.stand.rotation.y = Math.PI; C.props.add(C.stand); } }
      // Tänzer (synchron, gleiches Outfit)
      const n = S.n[Math.max(0, Math.min(2, q))], dspec = info.colors ? [info.colors[1] || info.colors[0], 0.6, 1] : S.dancer;
      for (let i = 0; i < Math.min(n, opt.dancers.length); i++) {
        const dv = S.street ? 'street' : i % 2 ? 'm' : 'f', id = S.street ? pick(MOD.street.dancer, i) : pick(MOD[dv].dancer, i);
        const [x, z] = opt.dancers[i]; const f = await mk(id, x, z, 0, S.moves[0], dspec, sk + 'd' + dv + (info.colors ? info.colors.join() : ''), tok); if (tok !== C.busy) return; if (f) C.dancers.push(f);
      }
      // Background-Sänger mit Ständer (Ballade)
      if (S.back && opt.back) for (let i = 0; i < S.back; i++) {
        const [x, z] = opt.back[i], id = pick(MOD.f.dancer, i + 1);
        const f = await mk(id, x, z, 0, 'idle', ['#1a1a24', 0.4, 0], 'back', tok); if (tok !== C.busy) return; if (f) { f.back = true; C.dancers.push(f); const st = micStand(1.48); st.position.set(x, opt.y, z + 0.4); st.rotation.y = Math.PI; C.props.add(st); }
      }
      // Band
      if (S.band && opt.band) {
        const gc = ['#b3121f', '#111', '#e9e2d0', '#1f4fd8'][seed % 4];
        for (const [k, bass] of [['gtr', false], ['bass', true]]) {
          const [x, z] = opt.band[k]; const f = await mk(pick(MOD.rock.m, bass ? 1 : 2), x, z, bass ? -0.35 : 0.35, 't_s_gtr', ['#16161a', 0.15, 0, true], 'band', tok); if (tok !== C.busy) return;
          if (f) { f.instr = guitar(bass ? '#111' : gc, bass); C.props.add(f.instr); f.bass = bass; C.band.push(f); }
        }
        const [dx, dz] = opt.band.drums; C.kit = drums(gc); C.kit.position.set(dx, opt.y + 0.35, dz); C.props.add(C.kit);
        const r = riser(2.4, 2.2, 0.35, S.col[0]); r.position.set(dx, opt.y, dz - 0.2); C.props.add(r);
        const f = await mk(pick(MOD.rock.m, 0), dx, dz - 0.45, 0, 'sit', ['#16161a', 0.15, 0, true], 'band', tok); if (tok !== C.busy) return;
        if (f) { f.root.position.y = opt.y + 0.35 + 0.08; f.drummer = true; C.band.push(f); }
      }
      // DJ
      if (S.dj && opt.dj) { const [x, z] = opt.dj; const f = await mk(pick(S.street ? MOD.street.dancer : MOD.m.dancer, 3), x, z, 0, 't_s_dj', S.street ? null : ['#101014', 0.5, 1], 'dj', tok); if (tok !== C.busy) return; if (f) { f.dj = true; C.band.push(f); } }
      if (S.haze) { C.haze = haze(opt.w || 10); C.haze.position.set(0, opt.y, opt.lead[1] - 1); C.props.add(C.haze); }
      buehnenlicht(C, S); C.t = 0; for (const f of C.dancers) { f.hx = f.root.position.x; f.hz = f.root.position.z; f.jit = (Math.random() - .5) * .03; } C.onSet && C.onSet(C);
    };
    C.tick = (dt, t) => {
      if (!C.lead && !C.figs.length) return; C.t += dt; const S = C.S || STYLES.pop, beat = Math.floor(C.t / 15.7), TT = RW.Tanz.now();
      // synchrone Choreo: alle Tänzer gleiche Bewegung, Wechsel im Takt
      const mv = S.moves[beat % S.moves.length];
      for (const f of C.dancers) { const want = C.bow ? 't_s_bogen' : f.back ? 't_s_back' : mv; if (f.curName !== want) f.play(want, { fade: 0.35, restart: true }); }
      formation(C, dt);
      if (C.auto && C.lead) { const lm = S.leadMoves[Math.floor(C.t / 9) % S.leadMoves.length]; if (C.lead.curName !== lm) C.lead.play(lm, { fade: 0.4 }); }
      for (const f of C.figs) f.update(dt);
      if (C.lead && C.sing && !C.bow) RW.Tanz.mund(C.lead, RW.Tanz.silbe(TT * (S.slow ? 1.2 : 2)));
      licht(C, dt, TT);
      // Sänger: Hand mit Mikro zum Mund (bzw. beide Hände am Ständer)
      const L = C.lead; if (L) {
        const F = frame(L);
        const wTarget = C.sing && !/wave|clap|bogen|yes/.test(L.curName || '') ? 1 : 0; L._sw = (L._sw || 0) + (wTarget - (L._sw || 0)) * Math.min(1, dt * 5);
        if (F) {
          const mouth = F.head.clone().addScaledVector(F.fwd, 0.1).addScaledVector(F.up, 0.03);
          if (C.mic) {
            const tgt = mouth.clone().addScaledVector(F.fwd, 0.07).addScaledVector(F.up, -0.17).addScaledVector(F.right, 0.03);
            ik(L, 'R', tgt, F.chest.clone().addScaledVector(F.right, 0.5).addScaledVector(F.up, -0.6).addScaledVector(F.fwd, 0.1), L._sw);
            const B = bones(L), hp = B.R[2].getWorldPosition(V()), fp = B.R[1].getWorldPosition(V());
            const dir = hp.clone().sub(fp).normalize().lerp(mouth.clone().sub(hp).normalize(), L._sw).normalize();
            place(C.mic, C.props, hp.clone().addScaledVector(dir, -0.03).addScaledVector(F.fwd, 0.015), dir);
          } else if (C.stand && S.mic === 'stand') {
            const mp = C.stand.userData.mic.getWorldPosition(V()); if (mp.distanceTo(F.head) > 0.9) L._sw = 0;
            ik(L, 'R', mp.clone().addScaledVector(F.up, -0.06).addScaledVector(F.right, 0.03), F.chest.clone().addScaledVector(F.right, 0.6).addScaledVector(F.up, -0.5), L._sw);
            ik(L, 'L', mp.clone().addScaledVector(F.up, -0.13).addScaledVector(F.right, -0.03), F.chest.clone().addScaledVector(F.right, -0.6).addScaledVector(F.up, -0.5), L._sw);
          }
        }
      }
      // Band: Gitarren am Körper, Griffhand am Hals, Schlaghand schlägt; Schlagzeuger trommelt
      for (const f of C.band) {
        const F = frame(f); if (!F) continue;
        if (f.instr) {
          const B = bones(f), pel = B.pel.getWorldPosition(V()), base = pel.clone().addScaledVector(F.fwd, 0.17).addScaledVector(F.up, 0.08);
          const neckDir = F.right.clone().negate().addScaledVector(F.up, 0.55).normalize();
          place(f.instr, C.props, base, neckDir, new T.Vector3().crossVectors(neckDir, F.fwd));
          const neckPt = base.clone().addScaledVector(neckDir, f.instr.userData.neckY).addScaledVector(F.fwd, 0.05).addScaledVector(F.up, -0.04);
          ik(f, 'L', neckPt, F.chest.clone().addScaledVector(F.right, -0.5).addScaledVector(F.up, -0.6), 1);
          const strum = base.clone().addScaledVector(F.fwd, 0.08).addScaledVector(F.right, 0.03).addScaledVector(F.up, 0.03 + Math.sin(TT * 132 / 60 * Math.PI * (f.bass ? 2 : 4)) * 0.05);
          ik(f, 'R', strum, F.chest.clone().addScaledVector(F.right, 0.6).addScaledVector(F.up, -0.4).addScaledVector(F.fwd, -0.2), 1);
        } else if (f.drummer && C.kit) {
          const kd = C.kit.userData, k = C.kit, bt = TT * 132 / 60, hit = s => Math.pow(Math.max(0, Math.sin(bt * Math.PI * 2 + s)), .6) * 0.17; RW.Tanz.pose(f, Object.assign({}, RW.Tanz.D0, { y: 0, nod: .12 + Math.sin(bt * Math.PI) * .16, lean: .06, tw: Math.sin(bt * Math.PI / 4) * .14, look: Math.sin(bt * Math.PI / 8) * .3 }), 1, { sitz: 1, noL: 1, noR: 1 });
          const sn = k.localToWorld(kd.snare.clone()), ht = k.localToWorld(kd.hat.clone());
          ik(f, 'L', sn.addScaledVector(F.up, 0.05 + hit(0)), F.chest.clone().addScaledVector(F.right, -0.6).addScaledVector(F.up, -0.4), 1);
          ik(f, 'R', ht.addScaledVector(F.up, 0.05 + hit(Math.PI)), F.chest.clone().addScaledVector(F.right, 0.6).addScaledVector(F.up, -0.4), 1);
          kd.cym.forEach((c, i) => { c.rotation.z = Math.sin(TT * 14 + i) * 0.07 * Math.exp(-((bt + i * 1.3) % 4));  });
        } else if (f.dj) {
          const hp = f.root.localToWorld(V().set(0, 1.12, 0.55));
          ik(f, 'L', hp.clone().addScaledVector(F.right, -0.22).addScaledVector(F.up, Math.sin(t * 4) * 0.02), F.chest.clone().addScaledVector(F.right, -0.6).addScaledVector(F.up, -0.5), 0.9);
          ik(f, 'R', hp.clone().addScaledVector(F.right, 0.22 + Math.sin(t * 2.5) * 0.04), F.chest.clone().addScaledVector(F.right, 0.6).addScaledVector(F.up, -0.5), 0.9);
        }
      }
      if (C.haze) C.haze.children.forEach(s => { s.position.x += Math.sin(t * 0.3 + s.userData.ph) * dt * 0.15; s.material.opacity = 0.16 + Math.sin(t * 0.5 + s.userData.ph) * 0.06; });
    };
    C.dispose = () => { C.busy++; clear(); par.remove(C.props); const i = crews.indexOf(C); if (i >= 0) crews.splice(i, 1); };
    return C;
  }
  RW.Show = { mikro, crews, STYLES, ESC, classify, voice, costume, ik, frame, crew, micHand, micStand, guitar, drums, hash };
})(typeof window !== 'undefined' ? window : globalThis);
