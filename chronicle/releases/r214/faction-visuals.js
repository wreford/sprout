// Presentation-only, stable slot identities; not civilization definitions.
// Slot 0 (the player) keeps its existing teal. The first three CPU colors
// retain the established palette. Shapes distinguish nearby hues on small maps.
export const FACTION_VISUALS = Object.freeze([
  ['#d6a66a', 'sun'],
  ['#c99ccd', 'tower'],
  ['#ec826b', 'spear'],
  ['#85b6f2', 'wave'],
  ['#c4d57c', 'leaf'],
  ['#d1a5ef', 'crown'],
  ['#f3d66d', 'diamond'],
  ['#a7aeb9', 'mountain'],
  ['#ed9ab6', 'moon'],
  ['#83cfa7', 'sheaf'],
  ['#e9ad88', 'spiral'],
  ['#87d5e4', 'crossroads'],
].map(([color, emblem]) => Object.freeze({color, emblem})));

export const factionVisual = slot => FACTION_VISUALS[slot - 1] || null;
