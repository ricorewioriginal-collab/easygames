// Eigene Zeichnungen für Leisten und Knöpfe (Vektor, zweifarbig), damit die Oberfläche auf jedem Gerät gleich aussieht.
const P: Record<string, string> = {
  build: '<path class="a" d="M4 11 12 4l8 7v9H4z"/><path d="M4 11 12 4l8 7M6 9.5V20h12V9.5M10 20v-5h4v5"/>',
  road: '<path class="a" d="M8 3h8l4 18H4z"/><path d="M8 3 4 21M16 3l4 18M12 4v3M12 10v3M12 16v4"/>',
  board: '<rect class="a" x="4" y="4" width="16" height="15" rx="2"/><path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM8 9h8M8 13h5M12 2v3"/>',
  friends: '<circle class="a" cx="9" cy="8" r="3.5"/><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.4-4 3-6 6.500-6s6.100 2 6.500 6M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.500c2 .8 3.200 2.700 3.500 5.500"/>',
  menu: '<rect class="a" x="4" y="4" width="7" height="7" rx="2"/><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect class="a" x="13" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  edit: '<path class="a" d="m4 16 11-11 4 4L8 20H4z"/><path d="m4 16 11-11 4 4L8 20H4zM13 7l4 4"/>',
  storage: '<path class="a" d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="m3 8 9-5 9 5-9 5zM3 8v8l9 5 9-5V8M12 13v8M7.500 5.500l9 5"/>',
  shops: '<path class="a" d="M4 9h16v11H4z"/><path d="M3 9l2-5h14l2 5M3 9a2.500 2.500 0 0 0 4.500 1.500A2.500 2.500 0 0 0 12 10.500a2.500 2.500 0 0 0 4.500 0A2.500 2.500 0 0 0 21 9M5 12v8h14v-8M10 20v-5h4v5"/>',
  transport: '<rect class="a" x="5" y="3" width="14" height="13" rx="3"/><path d="M8 3h8a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zM5 10h14M8.500 13h.01M15.500 13h.01M8 16l-2.500 5M16 16l2.500 5M7 19h10"/>',
  album: '<path class="a" d="M5 4h14v16H5z"/><path d="M7 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM5 18a2 2 0 0 1 2-2h12M12 6.500l1.100 2.200 2.400.3-1.700 1.700.4 2.400-2.200-1.100"/>',
  expand: '<path class="a" d="m9 4-6 2v14l6-2 6 2 6-2V4l-6 2z"/><path d="m9 4-6 2v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/>',
  light: '<path class="a" d="M9 9h6l1.500 12h-9z"/><path d="M9 9h6l1.500 12h-9zM8 9h8M9.500 5h5V9h-5zM12 2.500V5M4 5l3 1M4 9l3-1M20 5l-3 1M20 9l-3-1M8.200 15h7.600"/>',
  branch: '<path class="a" d="M4 8h9v12H4z"/><path d="M4 21V9l9-4v16M13 10l7 3v8M2 21h20M7 11h.01M10 11h.01M7 15h.01M10 15h.01M16.500 16h.01"/>',
  trophy: '<path class="a" d="M7 4h10v6a5 5 0 0 1-10 0z"/><path d="M7 4h10v6a5 5 0 0 1-10 0zM7 5H3.500C3.500 9 5 10.500 7.300 11M17 5h3.500c0 4-1.500 5.500-3.800 6M12 15v3M8 21h8M9.500 18h5"/>',
  film: '<rect class="a" x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM7 6l2 4M12 6l2 4M17 6l2 4"/>',
  user: '<circle class="a" cx="12" cy="8" r="4"/><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20.500c.5-4 3.500-6 7.500-6s7 2 7.500 6"/>',
  gear: '<circle class="a" cx="12" cy="12" r="6"/><path d="M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100"/>',
  help: '<circle class="a" cx="12" cy="12" r="9"/><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.300-1 .8-1 1.700M12 17h.01"/>',
  home: '<path class="a" d="M5 11v9h14v-9l-7-7z"/><path d="M3 12l9-8 9 8M5 10.500V20h14v-9.500M10 20v-6h4v6"/>',
  quests: '<path class="a" d="M6 3h11v18l-5.500-3L6 21z"/><path d="M6 3h11v18l-5.500-3L6 21zM9 8h5M9 12h5"/>',
  full: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  game: '<path class="a" d="M7 7h10a5 5 0 0 1 5 5.500c0 3-1 5.500-3 5.500-1.500 0-2-2-3-2H8c-1 0-1.500 2-3 2-2 0-3-2.500-3-5.500A5 5 0 0 1 7 7z"/><path d="M7 7h10a5 5 0 0 1 5 5.500c0 3-1 5.500-3 5.500-1.500 0-2-2-3-2H8c-1 0-1.500 2-3 2-2 0-3-2.500-3-5.500A5 5 0 0 1 7 7zM8 10v3M6.500 11.500h3M16 10.500h.01M17.500 12.500h.01"/>',
  tap: '<path class="a" d="M9 11V5a1.500 1.500 0 0 1 3 0v5l5 1.500c1 .3 1.500 1 1.300 2L17.500 21h-7L6 15c-.8-1 .5-2.500 1.700-1.700z"/><path d="M9 14V5a1.500 1.500 0 0 1 3 0v5l5 1.500c1 .3 1.500 1 1.300 2L17.500 21h-7L6 15c-.8-1 .5-2.500 1.700-1.700z"/>',
  move: '<path d="M12 3v18M3 12h18M12 3 9 6M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>',
  rotate: '<path d="M20 11a8 8 0 1 0-2.300 6.200M20 4v7h-7"/>',
  demolish: '<path class="a" d="M6 8h12l-1 13H7z"/><path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
  info: '<circle class="a" cx="12" cy="12" r="9"/><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.500h.01"/>',
  chat: '<path class="a" d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5"/>',
  gift: '<path class="a" d="M4 12h16v9H4z"/><path d="M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C9 8 7 7 7 5s3-2 5 3c2-5 5-5 5-3s-2 3-5 3z"/>',
  lantern: '<path class="a" d="M8 6h8c2 4 2 8 0 12H8c-2-4-2-8 0-12z"/><path d="M8 6h8c2 4 2 8 0 12H8c-2-4-2-8 0-12zM9 3h6v3H9zM9 18h6v2H9zM12 20v2M12 6v12"/>',
};
export function icon(name: string, cls = ''): HTMLElement {
  const s = document.createElement('span');
  s.className = `ic ${cls}`;
  s.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${P[name] ?? P.info}</svg>`;
  return s;
}
