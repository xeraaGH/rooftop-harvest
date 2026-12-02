// Rooftop Harvest: mouse and keyboard. One job: turn clicks and keys into
// calls on state.js, using the same layout rects render.js draws.

import { BED_COLS, BED_ROWS, CROP_ORDER, CROPS, LAYOUT, bedRect } from './config.js';
import {
  applyTool,
  buySeed,
  deliverOrder,
  endDay,
} from './state.js';

export const mouse = { x: 0, y: 0, inside: false };

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function bedAt(x, y) {
  for (let i = 0; i < BED_ROWS * BED_COLS; i++) {
    if (inside(bedRect(i), x, y)) return i;
  }
  return -1;
}

function seedRowAt(x, y) {
  const p = LAYOUT.seedPanel;
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const row = { x: p.x + 6, y: p.y + 30 + i * 42, w: p.w - 12, h: 38 };
    if (inside(row, x, y)) return i;
  }
  return -1;
}

function toolRowAt(x, y) {
  const p = LAYOUT.toolPanel;
  const ids = ['plant', 'water', 'harvest', 'compost'];
  for (let i = 0; i < ids.length; i++) {
    const row = { x: p.x + 6, y: p.y + 30 + i * 28, w: p.w - 12, h: 25 };
    if (inside(row, x, y)) return ids[i];
  }
  return null;
}

function orderAt(x, y, game) {
  const p = LAYOUT.orderPanel;
  for (let i = 0; i < game.orders.length; i++) {
    const row = { x: p.x + 8, y: p.y + 34 + i * 84, w: p.w - 16, h: 76 };
    if (inside(row, x, y)) return game.orders[i];
  }
  return null;
}

export function attachInput(canvas, game, sfx) {
  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const pos = toGameCoords(event);
    mouse.x = pos.x;
    mouse.y = pos.y;
    mouse.inside = true;
  });
  canvas.addEventListener('mouseleave', () => {
    mouse.inside = false;
  });

  canvas.addEventListener('click', (event) => {
    if (game.over) return;
    sfx.unlock();
    const { x, y } = toGameCoords(event);
    // End Day button first — it sits on top of everything else.
    if (inside(LAYOUT.endDayButton, x, y)) {
      endDay(game);
      sfx.day();
      return;
    }
    // Seed panel: the + button buys, the row itself selects.
    const seedRow = seedRowAt(x, y);
    if (seedRow >= 0) {
      const key = CROP_ORDER[seedRow];
      const p = LAYOUT.seedPanel;
      const buyBox = { x: p.x + 190, y: p.y + 30 + seedRow * 42, w: 20, h: 22 };
      if (inside(buyBox, x, y)) {
        if (buySeed(game, key)) sfx.coin();
      } else {
        game.selectedSeed = key;
        game.selectedTool = 'plant';
        sfx.click();
      }
      return;
    }
    const tool = toolRowAt(x, y);
    if (tool) {
      game.selectedTool = tool;
      sfx.click();
      return;
    }
    const order = orderAt(x, y, game);
    if (order) {
      if (deliverOrder(game, order.id)) sfx.coin();
      return;
    }
    const bed = bedAt(x, y);
    if (bed >= 0) {
      const ok = applyTool(game, bed);
      if (ok) {
        if (game.selectedTool === 'water') sfx.water();
        else if (game.selectedTool === 'harvest') sfx.harvest();
        else sfx.plant();
      }
      return;
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === ' ') {
      event.preventDefault();
      if (!game.over) {
        endDay(game);
        sfx.day();
      }
    } else if (event.key === '1') game.selectedTool = 'plant';
    else if (event.key === '2') game.selectedTool = 'water';
    else if (event.key === '3') game.selectedTool = 'harvest';
    else if (event.key === '4') game.selectedTool = 'compost';
    else if (event.key === 'r' || event.key === 'R') {
      if (game.over) window.location.reload();
    }
  });
}
