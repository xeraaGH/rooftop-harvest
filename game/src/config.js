// Rooftop Harvest: data for the crops, seasons, weather and board layout.
// One job: every number the game tunes lives here, so balancing never
// touches the rules in state.js or the drawing in render.js.

export const VIEW = { w: 1280, h: 720 };

// Six crops. days = nights of growth to ripe. seed = price of one seed.
// sell = coins one harvested crop is worth at the stall. bonus names the
// season that pays double for it. Sunflowers pull in bees instead.
export const CROPS = {
  radish:    { name: 'Radish',    days: 2, seed: 1, sell: 6,  color: '#e14b6a', leaf: '#3f9e4d', bonus: null,     bees: false },
  lettuce:   { name: 'Lettuce',   days: 3, seed: 2, sell: 10, color: '#7bc950', leaf: '#4c8a2f', bonus: 'Spring', bees: false },
  carrot:    { name: 'Carrot',    days: 4, seed: 3, sell: 14, color: '#ef7d2e', leaf: '#3f9e4d', bonus: 'Winter', bees: false },
  tomato:    { name: 'Tomato',    days: 4, seed: 4, sell: 18, color: '#d9382b', leaf: '#2f7d32', bonus: 'Summer', bees: false },
  sunflower: { name: 'Sunflower', days: 5, seed: 3, sell: 16, color: '#f2b705', leaf: '#3f7d32', bonus: null,     bees: true },
  pumpkin:   { name: 'Pumpkin',   days: 6, seed: 6, sell: 30, color: '#e8721c', leaf: '#2f6b2f', bonus: 'Autumn', bees: false },
};
export const CROP_ORDER = ['radish', 'lettuce', 'carrot', 'tomato', 'sunflower', 'pumpkin'];

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const SEASON_COLORS = {
  Spring: '#8fce6e',
  Summer: '#f2c14e',
  Autumn: '#e08a3c',
  Winter: '#9fc4dd',
};
export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;
export const GOAL_COINS = 300;

export const TANK_MAX = 12;
export const BED_ROWS = 3;
export const BED_COLS = 4;
export const COMPOST_COST = 2;

// Board geometry, shared by render.js (drawing) and input.js (clicks).
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 62 },
  seedPanel: { x: 10, y: 74, w: 216, h: 300 },
  toolPanel: { x: 10, y: 386, w: 216, h: 150 },
  beds: { x: 238, y: 74, w: 800, h: 462 },
  orderPanel: { x: 1050, y: 74, w: 220, h: 300 },
  calendarPanel: { x: 1050, y: 386, w: 220, h: 150 },
  bottomBar: { x: 238, y: 548, w: 1032, h: 164 },
  endDayButton: { x: 1120, y: 648, w: 140, h: 52 },
};

// Bed rectangles, computed once so render and input agree exactly.
export function bedRect(index) {
  const { x, y, w, h } = LAYOUT.beds;
  const gap = 10;
  const bw = (w - gap * (BED_COLS - 1)) / BED_COLS;
  const bh = (h - gap * (BED_ROWS - 1)) / BED_ROWS;
  const col = index % BED_COLS;
  const row = Math.floor(index / BED_COLS);
  return { x: x + col * (bw + gap), y: y + row * (bh + gap), w: bw, h: bh };
}

// The season a day number falls in (day 1..28).
export function seasonOf(day) {
  return SEASONS[Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON))];
}

// The crop this season pays double for, or null.
export function bonusCropOf(season) {
  for (const key of CROP_ORDER) {
    if (CROPS[key].bonus === season) return key;
  }
  return null;
}
