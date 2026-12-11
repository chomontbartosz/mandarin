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
  book: '<path d="M12 6.5c-1.8-1.4-4.6-2-7.5-1.8v12.8c2.9-.2 5.7.4 7.5 1.8 1.8-1.4 4.6-2 7.5-1.8V4.7c-2.9-.2-5.7.4-7.5 1.8zM12 6.5v12.8"/>',

  // ── Account & data
  cloud: '<path d="M7.2 18.5h9.6a4 4 0 0 0 .5-7.97A5.6 5.6 0 0 0 6.6 11a3.75 3.75 0 0 0 .6 7.5z"/>',
  download: '<path d="M12 4.5v10M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>',
  upload: '<path d="M12 15V5M7.5 9.5 12 5l4.5 4.5M5 19.5h14"/>',
};
