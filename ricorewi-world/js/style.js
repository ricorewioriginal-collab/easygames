/* RicoReWi World – Mode: Merch-Aufdrucke (Senderlogos), Tattoos und Frisuren-Farben.
   RW.Style.kit(look) macht aus dem gespeicherten Aussehen (print = Sender, tattoos = [{ d, p }]) die Aufkleber für ../figuren (decals). */
(function (root) {
  'use strict';
  const RW = root.RW, St = RW.Style = {};
  const cache = {};

  // Tattoo-Motive: schwarze Linienkunst mit leichten Farbakzenten, wie gestochen (transparenter Hintergrund)
  St.TATTOOS = [
    { id: 'note', name: 'Notenschlüssel', price: 40 }, { id: 'wave', name: 'Radiowelle', price: 40 }, { id: 'heart', name: 'Herz mit Banner', price: 50 },
    { id: 'star', name: 'Sterne', price: 30 }, { id: 'mic', name: 'Mikrofon', price: 50 }, { id: 'rose', name: 'Rose', price: 60 },
    { id: 'tribal', name: 'Tribal', price: 60 }, { id: 'logo', name: 'RicoReWi-Logo', price: 80 }, { id: 'anchor', name: 'Anker', price: 40 }, { id: 'skull', name: 'Totenkopf mit Kopfhörern', price: 70 }
  ];
  St.PLACES = [
    { id: 'ul', name: 'Oberarm links', bone: 'upperarm_l', along: 0.13, ang: Math.PI / 2 }, { id: 'ur', name: 'Oberarm rechts', bone: 'upperarm_r', along: 0.13, ang: Math.PI / 2 },
    { id: 'll', name: 'Unterarm links', bone: 'lowerarm_l', along: 0.12, ang: 0 }, { id: 'lr', name: 'Unterarm rechts', bone: 'lowerarm_r', along: 0.12, ang: 0 }
  ];
  St.tattoo = function (id) {
    if (cache['t:' + id]) return cache['t:' + id];
    const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
    const ink = '#15161c', line = (w) => { g.strokeStyle = ink; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; };
    g.translate(128, 128);
    if (id === 'note') { line(14); g.beginPath(); g.moveTo(10, -90); g.bezierCurveTo(70, -60, -60, 0, -20, 50); g.bezierCurveTo(10, 90, 70, 40, 20, 10); g.bezierCurveTo(-40, -20, -50, 60, 10, 70); g.stroke(); g.beginPath(); g.moveTo(10, -90); g.lineTo(-10, 100); g.stroke(); g.fillStyle = ink; g.beginPath(); g.arc(-18, 98, 14, 0, 7); g.fill(); }
    else if (id === 'wave') { line(10); for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(-60, 0, 40 + k * 32, -0.7, 0.7); g.stroke(); } g.fillStyle = ink; g.beginPath(); g.arc(-60, 0, 16, 0, 7); g.fill(); g.fillStyle = '#e0503a'; g.font = '900 30px sans-serif'; g.fillText('ON AIR', -40, 100); }
    else if (id === 'heart') { g.fillStyle = '#c62828'; line(10); g.beginPath(); g.moveTo(0, 60); g.bezierCurveTo(-110, -10, -60, -100, 0, -45); g.bezierCurveTo(60, -100, 110, -10, 0, 60); g.fill(); g.stroke(); g.fillStyle = '#f5ecd7'; g.fillRect(-100, -12, 200, 40); g.strokeRect(-100, -12, 200, 40); g.fillStyle = ink; g.font = '900 26px serif'; g.textAlign = 'center'; g.fillText('RADIO', 0, 17); }
    else if (id === 'star') { g.fillStyle = ink; const star = (x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }; star(-30, -40, 50); star(50, 20, 34); star(-10, 70, 24); }
    else if (id === 'mic') { line(10); g.fillStyle = '#9aa0ad'; g.beginPath(); g.ellipse(0, -50, 38, 52, 0, 0, 7); g.fill(); g.stroke(); for (let y = -90; y < -10; y += 14) { g.beginPath(); g.moveTo(-34, y); g.lineTo(34, y); g.stroke(); } g.beginPath(); g.moveTo(0, 2); g.lineTo(0, 80); g.moveTo(-40, 80); g.lineTo(40, 80); g.stroke(); g.beginPath(); g.arc(0, -40, 60, 0.2, Math.PI - 0.2); g.stroke(); }
    else if (id === 'rose') { line(8); g.fillStyle = '#c62828'; g.beginPath(); g.arc(0, -40, 46, 0, 7); g.fill(); g.stroke(); for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(-6 + k * 4, -44 + k * 2, 32 - k * 8, k, k + 4); g.stroke(); } g.strokeStyle = '#2e7d32'; g.lineWidth = 10; g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(10, 50, -10, 80, 0, 110); g.stroke(); g.fillStyle = '#2e7d32'; g.beginPath(); g.ellipse(-26, 56, 26, 12, -0.6, 0, 7); g.fill(); }
    else if (id === 'tribal') { g.fillStyle = ink; g.beginPath(); g.moveTo(-110, 0); g.bezierCurveTo(-60, -80, 0, -20, 20, -90); g.bezierCurveTo(30, -30, 90, -60, 110, 0); g.bezierCurveTo(70, -20, 40, 20, 30, 80); g.bezierCurveTo(10, 20, -40, 50, -110, 0); g.fill(); g.fillStyle = 'rgba(0,0,0,0)'; g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.ellipse(10, -6, 28, 12, 0.3, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; }
    else if (id === 'logo') { line(9); g.fillStyle = '#ff3d8b'; g.beginPath(); g.arc(0, 0, 92, 0, 7); g.stroke(); g.fillStyle = ink; g.font = '900 64px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RRW', 0, -8); g.font = '700 22px sans-serif'; g.fillText('RICOREWI', 0, 50); g.fillStyle = '#ff3d8b'; g.font = '900 40px sans-serif'; g.fillText('✳', 0, -66); }
    else if (id === 'anchor') { line(12); g.beginPath(); g.arc(0, -78, 18, 0, 7); g.moveTo(0, -60); g.lineTo(0, 90); g.moveTo(-50, -40); g.lineTo(50, -40); g.moveTo(-80, 40); g.quadraticCurveTo(-60, 100, 0, 90); g.quadraticCurveTo(60, 100, 80, 40); g.stroke(); }
    else if (id === 'skull') { line(8); g.fillStyle = '#f2ede2'; g.beginPath(); g.ellipse(0, -10, 62, 70, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = ink; g.beginPath(); g.ellipse(-24, -8, 16, 20, 0, 0, 7); g.ellipse(24, -8, 16, 20, 0, 0, 7); g.fill(); g.fillRect(-26, 46, 52, 30); g.strokeStyle = ink; g.lineWidth = 16; g.beginPath(); g.arc(0, -20, 84, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); g.fillStyle = '#ff3d8b'; g.fillRect(-100, -40, 30, 60); g.fillRect(70, -40, 30, 60); }
    return (cache['t:' + id] = c);
  };
  // Merch-Aufdruck: Senderlogo mit abgerundeten Ecken und dünnem Rand
  const logos = {};
  St.preload = () => Promise.all(RW.Data.STATIONS.map(st => new Promise(res => { const img = new Image(); img.onload = () => { logos[st.slug] = img; res(); }; img.onerror = res; img.src = 'assets/logos/' + st.slug + '.jpg'; })));
  St.print = function (slug) {
    if (cache['p:' + slug]) return cache['p:' + slug];
    const img = logos[slug]; if (!img) return null;
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    g.save(); g.beginPath(); const r = 40; g.moveTo(r, 8); g.arcTo(248, 8, 248, 248, r); g.arcTo(248, 248, 8, 248, r); g.arcTo(8, 248, 8, 8, r); g.arcTo(8, 8, 248, 8, r); g.closePath(); g.clip(); g.drawImage(img, 8, 8, 240, 240); g.restore();
    return (cache['p:' + slug] = c);
  };
  /** Aussehen fürs Figuren-Set: Aufdruck und Tattoos als decals. Ärmel verdecken die Oberarm-Tattoos (Langarm), Tanktop zeigt alle. */
  St.kit = function (look) {
    const L = Object.assign({}, look), dec = [];
    if (look.print && St.print(look.print)) dec.push({ bone: 'spine_03', img: St.print(look.print), h: 0.16, arc: 1.1, along: -0.08, ang: 0 });
    for (const t of (look.tattoos || [])) {
      const pl = St.PLACES.find(p => p.id === t.p); if (!pl) continue;
      if (look.topStyle === 'long') continue;   // unter langen Ärmeln nicht sichtbar
      if (look.topStyle === 'tee' && pl.bone.startsWith('upperarm') ) dec.push({ bone: pl.bone, img: St.tattoo(t.d), h: 0.11, arc: 2.0, along: 0.2, ang: pl.ang });
      else dec.push({ bone: pl.bone, img: St.tattoo(t.d), h: 0.14, arc: 2.1, along: pl.along, ang: pl.ang });
    }
    if (dec.length) L.decals = dec;
    return L;
  };
  // Merch-Kollektion: je Sender T-Shirt und Hoodie (Langarm) in Senderfarbe mit Logo
  St.MERCH = RW.Data.STATIONS.flatMap(st => [
    { id: 'm-tee-' + st.slug, slug: st.slug, style: 'tee', name: st.name + ' T-Shirt', price: 60, color: st.color },
    { id: 'm-hood-' + st.slug, slug: st.slug, style: 'long', name: st.name + ' Hoodie', price: 90, color: '#1d1d22' }
  ]);
  // Friseur: Spezialfarben zusätzlich zu den normalen Haarfarben
  St.SALON_COLORS = ['#1d1612', '#3a2a1a', '#6b4423', '#a8743a', '#d9b26a', '#f2e6c8', '#e8e0d0', '#b8312f', '#ff6fb0', '#c9a2ff', '#5fb8ff', '#22d3ee', '#6cff8a', '#ffd45a', '#ff8a1e', '#7b3cff'];
})(typeof window !== 'undefined' ? window : globalThis);
