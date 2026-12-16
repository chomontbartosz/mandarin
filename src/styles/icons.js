// Icon library — the only place icons are drawn (SVG, 24×24 grid, 1.75 stroke, round caps).
// Style: thin, calm line icons with soft geometry; no emoji anywhere in the UI.
// Use via <Icon name="speaker" />. Add new icons here, keep the same grid and stroke.

export const ICONS = {
  // ── Navigation & actions
  settings: '<path d="M4 8h8.5M17.5 8H20M4 16h2.5M11.5 16H20"/><circle cx="15" cy="8" r="2.4"/><circle cx="9" cy="16" r="2.4"/>',
  custom: '<path d="M6.5 4v6.5M6.5 14.5V20M12 4v1.5M12 9.5V20M17.5 4v9M17.5 17v3"/><circle cx="6.5" cy="12.5" r="2"/><circle cx="12" cy="7.5" r="2"/><circle cx="17.5" cy="15" r="2"/>',
  close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  back: '<path d="M19 12H5.5M11 6l-6 6 6 6"/>',
  plus: '<path d="M12 5.5v13M5.5 12h13"/>',
  more: '<circle cx="6" cy="12" r="1.1" fill="currentColor"/><circle cx="12" cy="12" r="1.1" fill="currentColor"/><circle cx="18" cy="12" r="1.1" fill="currentColor"/>',
  check: '<path d="M5.5 12.5l4.2 4.2L18.5 7.8"/>',
  chevron: '<path d="M8 10l4 4 4-4"/>',
  grip: '<path d="M5 8.5h14M5 12h14M5 15.5h14"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l4.5 4.5"/>',
  star: '<path d="M12 4.2l2.3 4.9 5.3.6-3.9 3.6 1.1 5.2L12 15.9l-4.8 2.6 1.1-5.2-3.9-3.6 5.3-.6z"/>',
  'star-on': '<path fill="currentColor" d="M12 4.2l2.3 4.9 5.3.6-3.9 3.6 1.1 5.2L12 15.9l-4.8 2.6 1.1-5.2-3.9-3.6 5.3-.6z"/>',
  erase: '<path d="M9 5h10.5A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5H9l-6-7z"/><path d="M12 9.5l5 5M17 9.5l-5 5"/>',
  flame: '<path d="M12 21c-3.6 0-6-2.4-6-5.6 0-2.7 1.7-4.6 3.2-6.2.3 1.6 1.1 2.6 2.1 3.1C11 9 12.2 5.6 14.6 3c.2 3 1.6 4.9 2.6 6.4.9 1.3 1.8 2.6 1.8 4.6C19 18.1 16 21 12 21z"/>',
  flag: '<path d="M6 21V4.5"/><path d="M6 5h11.5l-2.5 4 2.5 4H6"/>',
  file: '<path d="M14 3.5H7.5A1.5 1.5 0 0 0 6 5v14a1.5 1.5 0 0 0 1.5 1.5h9A1.5 1.5 0 0 0 18 19V7.5z"/><path d="M14 3.5v4h4M9.5 12.5h5M9.5 16h5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',

  // ── Sound
  speaker: '<path d="M4.5 9.6h3L12 6v12l-4.5-3.6h-3a1 1 0 0 1-1-1V10.6a1 1 0 0 1 1-1z"/><path d="M15.6 9.4a3.6 3.6 0 0 1 0 5.2M18.2 7a7 7 0 0 1 0 10"/>',
  // Slow = a calm little turtle seen from the side (shell, head, legs)
  slow: '<g transform="translate(0 -1.4)"><path d="M2.8 15.5a6.6 6.6 0 0 1 13.2 0z"/><path d="M4.4 12.3q5 1.6 10 0"/><path d="M15.3 12.4c.8-.9 1.8-1.4 3-1.4a2.25 2.25 0 0 1 0 4.5h-2.3"/><path d="M5.6 15.5v2.7M13.2 15.5v2.7"/><circle cx="18.6" cy="12.9" r=".45" fill="currentColor"/></g>',

  // ── Learning
  hint: '<path d="M9.5 18h5M10.5 21h3"/><path d="M12 3.5a5.5 5.5 0 0 0-3.3 9.9c.6.5 1 1.2 1 2V16h4.6v-.6c0-.8.4-1.5 1-2A5.5 5.5 0 0 0 12 3.5z"/>',
  eye: '<path d="M2.8 12S6.2 5.8 12 5.8 21.2 12 21.2 12 17.8 18.2 12 18.2 2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.6"/>',
  mix: '<path d="M4 7.5h3.2c4.3 0 5.3 9 9.6 9H20M4 16.5h3.2c1.5 0 2.5-1.1 3.3-2.6M13.5 10.1c.8-1.5 1.8-2.6 3.3-2.6H20"/><path d="M17.6 5l2.4 2.5-2.4 2.5M17.6 14l2.4 2.5-2.4 2.5"/>',
  recognize: '<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><circle cx="12" cy="12" r="3"/>',
  listen: '<path d="M4.5 15.5V12a7.5 7.5 0 0 1 15 0v3.5"/><path d="M4.5 14.5h2.2a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H5.5a1 1 0 0 1-1-1zM19.5 14.5h-2.2a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h1.2a1 1 0 0 0 1-1z"/>',
  recall: '<rect x="3.5" y="6.5" width="17" height="11" rx="2"/><path d="M7 10h.01M10.3 10h.01M13.7 10h.01M17 10h.01M8 14h8"/>',
  fix: '<path d="M12 3.5l1.9 4.6 4.6 1.9-4.6 1.9-1.9 4.6-1.9-4.6L5.5 10l4.6-1.9z"/><path d="M18.5 15.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z"/>',
  // ── Drills (Custom session)
  match: '<rect x="3.5" y="4.5" width="7" height="6" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="6" rx="1.5"/><path d="M10.5 7.5h3a2 2 0 0 1 2 2v4M13.5 16.5h-3a2 2 0 0 1-2-2v-4"/>',
  tones: '<path d="M3.5 7h4M9 17l4-8M14.5 9c1 4 2 6 3 6s1.5-2 3-6"/>',
  gap: '<path d="M3.5 12h4M16.5 12h4"/><rect x="9" y="8.5" width="6" height="7" rx="1.5" stroke-dasharray="2 2"/>',
  order: '<rect x="3.5" y="5" width="6" height="5" rx="1.2"/><rect x="14.5" y="5" width="6" height="5" rx="1.2"/><rect x="9" y="14" width="6" height="5" rx="1.2"/><path d="M6.5 10v2.5h11V10M12 12.5V14"/>',
  speed: '<circle cx="12" cy="13" r="7.5"/><path d="M12 13l3-3M10 3.5h4M12 3.5v2"/>',
  write: '<path d="M14.5 4.5l5 5L9 20H4v-5z"/><path d="M12.5 6.5l5 5"/>',
  dictation: '<path d="M4.5 10.5h2.5l3.5-3v9l-3.5-3H4.5zM14 9.5a3.5 3.5 0 0 1 0 5"/><path d="M13 19.5h7M17.5 5.5l2 2-3.5 3.5h-2v-2z"/>',
  passive: '<path d="M4.5 14v-2a7.5 7.5 0 0 1 15 0v2"/><rect x="3.5" y="13.5" width="4" height="6" rx="1.5"/><rect x="16.5" y="13.5" width="4" height="6" rx="1.5"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
  pause: '<path d="M8.5 5.5v13M15.5 5.5v13" stroke-width="2.6"/>',
  skip: '<path d="M6 6.5v11l8-5.5zM17.5 6.5v11"/>',
  // Tone contours (Chao pitch: 55, 35, 214, 51, neutral)
  // Tone contours on the 5-line Chao pitch staff (y 4 = pitch 5 … y 20 = pitch 1); draw over `staff`.
  staff: '<path d="M2 4h20M2 8h20M2 12h20M2 16h20M2 20h20"/>',
  tone1: '<path d="M3 4h18"/>',
  tone2: '<path d="M3 12L21 4"/>',
  tone3: '<path d="M3 15.5C6 19 8 20 10.5 20S17 15.5 21 8"/>',
  tone4: '<path d="M3 4l18 16"/>',
  tone5: '<circle cx="12" cy="16" r="1.3" fill="currentColor"/>',
  book: '<path d="M12 6.5c-1.8-1.4-4.6-2-7.5-1.8v12.8c2.9-.2 5.7.4 7.5 1.8 1.8-1.4 4.6-2 7.5-1.8V4.7c-2.9-.2-5.7.4-7.5 1.8zM12 6.5v12.8"/>',

  // ── Effects
  crack: '<path d="M14.5 2.5l-2.6 5.2 3.1 3-3.8 4.1 1.9 3.4-2 3.3M11.9 7.7l-2.6-.9M15 10.7l2.4.6"/>',
  // ── Account & data
  cloud: '<path d="M7.2 18.5h9.6a4 4 0 0 0 .5-7.97A5.6 5.6 0 0 0 6.6 11a3.75 3.75 0 0 0 .6 7.5z"/>',
  download: '<path d="M12 4.5v10M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>',
  upload: '<path d="M12 15V5M7.5 9.5 12 5l4.5 4.5M5 19.5h14"/>',
};

// ── Daily badges (home screen, DailyBadges.svelte): smooth vector gems on the 24×24 grid.
// 木 leaf · 金 Chinese coin · 水 drop · 火 flame · 土 hexagonal badge (+ a spare emerald). Each has a silhouette (pale body and
// outline when not earned yet) and facets in tones g-s/d/m/l/h/c/w, coloured in CSS from the element colour,
// so one drawing serves both themes and both states. Glints are four-point sparkles.
const poly = (...p) => 'M' + p.join('L') + 'Z';
const spark = (x, y, r) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;
const BADGES = {
  wood: { // leaf, its vein a light split from the stem
    shape: 'M5.6 20.9C3.3 15.5 4.6 11 9 8C12 6 15.5 5 18.5 2C21.5 5 22.2 10 20.8 14.2C19 19.5 13.5 22.3 7.8 21.6C6.9 21.5 6.2 21.3 5.6 20.9Z',
    facets: [
      ['l', 'M5.6 20.9C3.3 15.5 4.6 11 9 8C12 6 15.5 5 18.5 2C17.6 5.5 16.6 8 15.2 9.6C13.3 15.6 9.5 19.5 5.6 20.9Z'],
      ['d', 'M5.6 20.9C9.5 19.5 13.3 15.6 15.2 9.6C16.6 8 17.6 5.5 18.5 2C21.5 5 22.2 10 20.8 14.2C19 19.5 13.5 22.3 7.8 21.6C6.9 21.5 6.2 21.3 5.6 20.9Z'],
      ['s', 'M18.5 2C21.5 5 22.2 10 20.8 14.2C19 19.5 13.5 22.3 7.8 21.6C13 20.4 17.6 17 19.2 12.6C20.3 9.4 20 5.4 18.5 2Z'],
      ['h', 'M7 12.8C8 10.8 9.7 9.4 11.6 8.4C10.1 9.8 8.7 11.3 7.7 13.4Z'],
      ['c', 'M5.2 20.7C9.4 19.2 13.2 15.4 15.5 8.9C15.1 15.9 11.5 20.4 6.8 21.7Z'],
    ],
    glints: [[16.6, 6.4, 1.6], [9.4, 16.2, 0.9]],
  },
  metal: { // Chinese cash coin: raised rim, square hole with its own rim, four marks for the characters
    shape: 'M12 2.5a9.5 9.5 0 1 1 0 19a9.5 9.5 0 1 1 0-19ZM9.8 9.8v4.4h4.4V9.8Z',
    facets: [
      ['h', 'M5.28 18.72A9.5 9.5 0 0 1 18.72 5.28L17.73 6.27A8.1 8.1 0 0 0 6.27 17.73Z'],
      ['s', 'M18.72 5.28A9.5 9.5 0 0 1 5.28 18.72L6.27 17.73A8.1 8.1 0 0 0 17.73 6.27Z'],
      ['l', 'M8.6 8.6h6.8v6.8H8.6ZM9.8 9.8v4.4h4.4V9.8Z'],
      ['d', poly('15.4 8.6', '15.4 15.4', '8.6 15.4', '9.8 14.2', '14.2 14.2', '14.2 9.8')],
      ['d', 'M10.9 5.4h2.2v1.3h-2.2ZM10.9 17.3h2.2v1.3h-2.2ZM5.4 10.9h1.3v2.2H5.4ZM17.3 10.9h1.3v2.2h-1.3Z'],
    ],
    glints: [[7.9, 7.9, 1.4], [16.2, 16.3, 0.8]],
  },
  water: {
    shape: 'M12 2.2C12 2.2 5 10 5 14.6a7 7 0 0 0 14 0C19 10 12 2.2 12 2.2Z',
    facets: [
      ['d', 'M12 2.2C12 2.2 19 10 19 14.6A7 7 0 0 1 12 21.6Z'],
      ['l', 'M12 8.6C12 8.6 8.4 12.4 8.4 15a3.6 3.6 0 0 0 7.2 0C15.6 12.4 12 8.6 12 8.6Z'],
      ['m', 'M12 8.6C12 8.6 15.6 12.4 15.6 15A3.6 3.6 0 0 1 12 18.6Z'],
      ['h', 'M7.4 12.6C6.6 14.2 6.5 16 7.3 17.5C7.6 16 8 14.6 8.6 13.4C8.9 12.6 8 11.6 7.4 12.6Z'],
    ],
    glints: [[14.6, 10.6, 1.7], [9.9, 16.8, 0.9]],
  },
  fire: {
    shape: 'M12.5 2C13 5 16 7 17.5 9.5C18.2 8.6 18.4 7.5 18.3 6.5C20.2 8.5 21 11.2 21 13.8C21 18.6 17 22 12 22C7 22 3 18.6 3 14C3 11 4.6 8.6 6.6 7C6.5 8.5 7 9.8 8 10.6C8.2 6.8 10 3.8 12.5 2Z',
    facets: [
      ['s', 'M12.5 2C13 5 16 7 17.5 9.5C15.6 8.4 13.6 7.8 11.9 8.1C11.6 5.8 11.9 3.6 12.5 2Z'],
      ['d', 'M18.3 6.5C20.2 8.5 21 11.2 21 13.8C21 18.6 17 22 12 22C15.6 20.6 18 17.6 18.2 13.8C18.3 11.8 17.9 10.6 17.5 9.5C18.2 8.6 18.4 7.5 18.3 6.5Z'],
      ['h', 'M12.6 9C13 11.5 15.8 12.8 16.3 15.6C16.8 18.6 14.6 21 12 21C9.4 21 7.4 19 7.6 16.4C7.8 14.2 9.2 13.2 9.8 11.8C10.3 13 11 13.6 11.6 13.8C11.4 12 11.8 10.3 12.6 9Z'],
      ['c', 'M12.3 14C12.6 15.6 14.4 16.4 14.4 18.2C14.4 19.6 13.3 20.6 12 20.6C10.6 20.6 9.6 19.6 9.7 18.3C9.8 17.1 10.7 16.5 11.2 15.6C11.5 16.1 11.9 16.4 12.2 16.5C12.1 15.6 12.1 14.8 12.3 14Z'],
    ],
    glints: [[7.6, 13.2, 1.3]],
  },
  earth: { // hexagonal badge: bevelled frame, recessed ring, light core
    shape: poly('12 2', '20.66 7', '20.66 17', '12 22', '3.34 17', '3.34 7'),
    facets: [
      ['l', poly('12 2', '20.66 7', '17.72 8.7', '12 5.4')],
      ['d', poly('20.66 7', '20.66 17', '17.72 15.3', '17.72 8.7')],
      ['s', poly('20.66 17', '12 22', '12 18.6', '17.72 15.3')],
      ['m', poly('12 22', '3.34 17', '6.28 15.3', '12 18.6')],
      ['l', poly('3.34 17', '3.34 7', '6.28 8.7', '6.28 15.3')],
      ['h', poly('3.34 7', '12 2', '12 5.4', '6.28 8.7')],
      ['s', poly('6.28 15.3', '6.28 8.7', '12 5.4', '17.72 8.7', '15.81 9.8', '12 7.6', '8.19 9.8', '8.19 14.2')],
      ['m', poly('17.72 8.7', '17.72 15.3', '12 18.6', '6.28 15.3', '8.19 14.2', '12 16.4', '15.81 14.2', '15.81 9.8')],
      ['l', poly('12 7.6', '15.81 9.8', '15.81 14.2', '12 16.4', '8.19 14.2', '8.19 9.8')],
      ['h', poly('8.19 9.8', '12 7.6', '12 12')],
    ],
    glints: [[15.2, 9.6, 1.3]],
  },
};

// Spare badge, not used on screen yet: the emerald (kept for later rewards). Draw with badge('emerald').
BADGES.emerald = {
  shape: poly('8.5 2', '15.5 2', '18.5 5', '18.5 19', '15.5 22', '8.5 22', '5.5 19', '5.5 5'),
  facets: [
    ['h', poly('5.5 5', '8.5 2', '15.5 2', '18.5 5', '15 7', '14 6', '10 6', '9 7')],
    ['m', poly('5.5 5', '9 7', '9 17', '5.5 19')],
    ['d', poly('18.5 5', '18.5 19', '15 17', '15 7')],
    ['s', poly('18.5 19', '15.5 22', '8.5 22', '5.5 19', '9 17', '10 18', '14 18', '15 17')],
    ['l', poly('10 6', '14 6', '15 7', '15 17', '14 18', '10 18', '9 17', '9 7')],
    ['h', poly('10 6', '12.4 6', '9 13.5', '9 7')],
  ],
  glints: [[15.6, 4.6, 1.9], [10.6, 16.2, 1.1]],
};

/** Shared gradients of the badges (rendered once by DailyBadges): soft light top-left, shade bottom-right. */
export const BADGE_DEFS = '<defs>'
  + '<radialGradient id="gem-shine" cx="0.3" cy="0.2" r="0.8"><stop offset="0" class="g-stop-glint" stop-opacity="0.7"/><stop offset="0.6" class="g-stop-glint" stop-opacity="0"/></radialGradient>'
  + '<linearGradient id="gem-shade" x1="0.15" y1="0" x2="0.75" y2="1"><stop offset="0.4" class="g-stop-ink" stop-opacity="0"/><stop offset="1" class="g-stop-ink" stop-opacity="0.38"/></linearGradient>'
  + '</defs>';

/** SVG markup (24×24 viewBox) of one element badge: body, facets, shading, glints, outline on top. */
export function badge(el) {
  const b = BADGES[el];
  return `<g fill-rule="evenodd"><path class="g-body" d="${b.shape}"/>` + b.facets.map(([t, d]) => `<path class="g-${t}" d="${d}"/>`).join('')
    + `<path class="g-shade" d="${b.shape}"/><path class="g-shine" d="${b.shape}"/>`
    + b.glints.map(([x, y, r]) => `<path class="g-w g-glint" d="${spark(x, y, r)}"/>`).join('') + `<path class="g-line" d="${b.shape}"/></g>`;
}
