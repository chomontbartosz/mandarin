// Icon library — the only place icons are drawn (SVG, 24×24 grid, 1.75 stroke, round caps).
// Style: thin, calm line icons with soft geometry; no emoji anywhere in the UI.
// Use via <Icon name="speaker" />. Add new icons here, keep the same grid and stroke.

export const ICONS = {
  // ── Navigation & actions
  settings: '<path d="M4 8h8.5M17.5 8H20M4 16h2.5M11.5 16H20"/><circle cx="15" cy="8" r="2.4"/><circle cx="9" cy="16" r="2.4"/>',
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

  // ── Account & data
  cloud: '<path d="M7.2 18.5h9.6a4 4 0 0 0 .5-7.97A5.6 5.6 0 0 0 6.6 11a3.75 3.75 0 0 0 .6 7.5z"/>',
  download: '<path d="M12 4.5v10M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>',
  upload: '<path d="M12 15V5M7.5 9.5 12 5l4.5 4.5M5 19.5h14"/>',
};
