// Rooftop Harvest: everything the player sees. One job: draw the garden,
// the panels and the HUD on one canvas, from the state in state.js.
// Nothing here changes the game — it only reads it.

import {
  BED_COLS,
  BED_ROWS,
  CROPS,
  CROP_ORDER,
  GOAL_COINS,
  LAYOUT,
  SEASONS,
  SEASON_COLORS,
  TANK_MAX,
  TOTAL_DAYS,
  bedRect,
  bonusCropOf,
  seasonOf,
} from './config.js';
import { growthStage, isRipe, season, seasonDay, sellPrice } from './state.js';

const SKY = { sunny: '#bfe3f2', cloudy: '#c3ccd4', rainy: '#9fb2c4' };
const GRASS = '#7fae5a';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, rect, title) {
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#d8c9a3';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#5b4636';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(title, rect.x + 12, rect.y + 22);
}

function text(ctx, str, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 'normal'} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

// ---- the crop itself, drawn at (cx, groundY) with the bed's width ----

function drawCrop(ctx, cropKey, stage, cx, groundY, w, t) {
  const crop = CROPS[cropKey];
  const s = w / 190; // scale against the bed width the art was tuned for
  ctx.save();
  ctx.translate(cx, groundY);
  ctx.scale(s, s);
  if (stage === 0) {
    // Seeds: three dots in a row on the soil.
    ctx.fillStyle = crop.color;
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(dx, -4, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 1) {
    // Sprout: two small leaves.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -18);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    leaf(ctx, -12, -16, -30);
    leaf(ctx, 12, -16, 30);
  } else {
    // Growing, mature and ripe share the plant; the fruit grows with the stage.
    const tall = cropKey === 'sunflower';
    const stemH = tall ? 74 : 34;
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -stemH);
    ctx.stroke();
    leaf(ctx, -16, -stemH * 0.45, -35);
    leaf(ctx, 16, -stemH * 0.6, 35);
    if (stage === 2) {
      // A small fruit just forming.
      drawFruit(ctx, cropKey, 0, -stemH - 4, 9);
    } else if (stage === 3) {
      drawFruit(ctx, cropKey, 0, -stemH - 6, 15);
    } else {
      // Ripe: full fruit, with a soft glow so it reads at a glance.
      const pulse = 0.5 + 0.5 * Math.sin(t / 350);
      ctx.fillStyle = `rgba(255, 215, 90, ${0.25 + 0.2 * pulse})`;
      ctx.beginPath();
      ctx.arc(0, -stemH - 8, 34, 0, Math.PI * 2);
      ctx.fill();
      drawFruit(ctx, cropKey, 0, -stemH - 8, 22);
    }
  }
  ctx.restore();
}

function leaf(ctx, x, y, angleDeg) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((angleDeg * Math.PI) / 180);
  ctx.beginPath();
  ctx.ellipse(0, 0, 13, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFruit(ctx, cropKey, x, y, r) {
  const crop = CROPS[cropKey];
  ctx.fillStyle = crop.color;
  if (cropKey === 'radish') {
    ctx.beginPath();
    ctx.arc(x, y + r * 0.4, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    for (const dx of [-6, 0, 6]) {
      ctx.beginPath();
      ctx.moveTo(x + dx, y - r * 0.3);
      ctx.lineTo(x + dx * 1.4, y - r * 1.1);
      ctx.stroke();
    }
  } else if (cropKey === 'lettuce') {
    for (const [dx, dy, rr] of [[-r * 0.4, 0, r * 0.7], [r * 0.4, 0, r * 0.7], [0, -r * 0.4, r * 0.75]]) {
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, rr, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cropKey === 'carrot') {
    ctx.beginPath();
    ctx.moveTo(x - r * 0.6, y - r * 0.4);
    ctx.lineTo(x + r * 0.6, y - r * 0.4);
    ctx.lineTo(x, y + r * 1.1);
    ctx.closePath();
    ctx.fill();
  } else if (cropKey === 'tomato') {
    for (const [dx, dy] of [[-r * 0.6, 0], [r * 0.6, -r * 0.2], [0, r * 0.5]]) {
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, r * 0.62, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cropKey === 'sunflower') {
    ctx.fillStyle = '#5b3a1a';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.color;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85, r * 0.42, r * 0.2, a, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cropKey === 'pumpkin') {
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.15, r * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120, 50, 0, 0.45)';
    ctx.lineWidth = 2;
    for (const dx of [-r * 0.5, 0, r * 0.5]) {
      ctx.beginPath();
      ctx.ellipse(x + dx, y, r * 0.28, r * 0.8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

function drawBee(ctx, x, y, t) {
  const bob = Math.sin(t / 180 + x) * 4;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.ellipse(-3, -7, 5, 3, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(4, -7, 5, 3, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2b705';
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b2b2b';
  ctx.fillRect(-2, -5, 3, 10);
  ctx.restore();
}

function drawCan(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3f7fb8';
  roundRect(ctx, -16, -12, 30, 22, 5);
  ctx.fill();
  ctx.fillStyle = '#2f6a9e';
  ctx.beginPath();
  ctx.moveTo(14, -6);
  ctx.lineTo(30, -16);
  ctx.lineTo(30, 2);
  ctx.lineTo(14, 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2f6a9e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-20, 0, 9, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#7db8dd';
  ctx.fillRect(30, -18, 4, 4);
  ctx.restore();
}

// ---- the whole screen ----

export function drawGame(ctx, game, mouse, t) {
  const { w, h } = { w: 1280, h: 720 };
  // Sky and rooftop floor.
  ctx.fillStyle = SKY[game.weather];
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#8a6f52';
  ctx.fillRect(0, 62, w, 12);
  ctx.fillStyle = GRASS;
  ctx.fillRect(0, 74, w, h - 74);
  drawTopBar(ctx, game);
  drawSeedPanel(ctx, game);
  drawToolPanel(ctx, game);
  drawBeds(ctx, game, t);
  drawOrderPanel(ctx, game);
  drawCalendarPanel(ctx, game);
  drawBottomBar(ctx, game);
  if (game.weather === 'rainy') drawRain(ctx, t);
  if (game.selectedTool === 'water' && mouse.inside) {
    drawCan(ctx, mouse.x + 14, mouse.y - 6, 1.1);
  }
  if (game.over) drawGameOver(ctx, game);
}

function drawTopBar(ctx, game) {
  const bar = LAYOUT.topBar;
  ctx.fillStyle = '#2f5233';
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  text(ctx, 'ROOFTOP HARVEST', 16, 40, 26, '#fff3d6', 'bold');
  text(ctx, 'a market garden above the city', 268, 40, 14, '#cfe3b8');
  const seasonName = season(game);
  text(ctx, `Day ${Math.min(game.day, TOTAL_DAYS)} / ${TOTAL_DAYS}`, 560, 40, 20, '#ffffff', 'bold');
  ctx.fillStyle = SEASON_COLORS[seasonName];
  roundRect(ctx, 668, 18, 96, 28, 14);
  ctx.fill();
  text(ctx, `${seasonName} ${seasonDay(game)}`, 716, 38, 15, '#2b2b2b', 'bold', 'center');
  const weatherLabel = { sunny: '☀ Sunny', cloudy: '☁ Cloudy', rainy: '☂ Rainy' }[game.weather];
  text(ctx, weatherLabel, 790, 40, 17, '#ffffff');
  text(ctx, `🪙 $${game.coins}`, 920, 40, 20, '#ffd76a', 'bold');
  // Water tank.
  text(ctx, 'Tank', 1010, 28, 12, '#cfe3b8');
  ctx.fillStyle = '#1d3a24';
  roundRect(ctx, 1010, 32, 110, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#5db7e8';
  const tankW = (game.tank / TANK_MAX) * 106;
  if (tankW > 0) {
    roundRect(ctx, 1012, 34, tankW, 10, 5);
    ctx.fill();
  }
  text(ctx, `${game.tank}/${TANK_MAX}`, 1126, 44, 13, '#ffffff');
  if (game.bees > 0) text(ctx, `🐝 ${game.bees}`, 1190, 40, 17, '#ffe08a', 'bold');
}

function drawSeedPanel(ctx, game) {
  const p = LAYOUT.seedPanel;
  panel(ctx, p, 'SEEDS');
  CROP_ORDER.forEach((key, i) => {
    const y = p.y + 34 + i * 42;
    const crop = CROPS[key];
    const selected = game.selectedSeed === key;
    if (selected) {
      ctx.fillStyle = '#ffe9a8';
      roundRect(ctx, p.x + 6, y - 4, p.w - 12, 38, 8);
      ctx.fill();
    }
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(p.x + 24, y + 14, 9, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, p.x + 40, y + 19, 15, '#3a2e22', 'bold');
    text(ctx, `${crop.days}d  $${crop.sell}`, p.x + 122, y + 19, 13, '#6b5a44');
    text(ctx, `×${game.seeds[key]}`, p.x + 170, y + 19, 14, '#3a2e22', 'bold');
    ctx.fillStyle = '#2f7d32';
    roundRect(ctx, p.x + 190, y, 20, 22, 5);
    ctx.fill();
    text(ctx, '+', p.x + 200, y + 17, 15, '#ffffff', 'bold', 'center');
  });
  text(ctx, 'Seeds cost $1–$6. Ripe crops sell', p.x + 12, p.y + p.h - 10, 12, '#8a7a63');
}

function drawToolPanel(ctx, game) {
  const p = LAYOUT.toolPanel;
  panel(ctx, p, 'TOOLS');
  const tools = [
    { id: 'plant', label: 'Plant', hint: 'seed', key: '1' },
    { id: 'water', label: 'Water can', hint: 'tank −1', key: '2' },
    { id: 'harvest', label: 'Harvest', hint: 'ripe', key: '3' },
    { id: 'compost', label: 'Compost', hint: '$2', key: '4' },
  ];
  tools.forEach((tool, i) => {
    const y = p.y + 34 + i * 28;
    const selected = game.selectedTool === tool.id;
    if (selected) {
      ctx.fillStyle = '#cfe3b8';
      roundRect(ctx, p.x + 6, y - 4, p.w - 12, 25, 7);
      ctx.fill();
    }
    if (tool.id === 'water') drawCan(ctx, p.x + 32, y + 8, 0.65);
    text(ctx, tool.label, p.x + 58, y + 15, 15, '#3a2e22', selected ? 'bold' : 'normal');
    text(ctx, tool.hint, p.x + 140, y + 15, 12, '#8a7a63');
    text(ctx, `[${tool.key}]`, p.x + p.w - 30, y + 15, 12, '#8a7a63');
  });
}

function drawBeds(ctx, game, t) {
  for (let i = 0; i < game.beds.length; i++) {
    const bed = game.beds[i];
    const r = bedRect(i);
    // Soil: darker and richer the wetter it is.
    const wet = bed.moisture / 3;
    ctx.fillStyle = wet > 0.66 ? '#5b3a22' : wet > 0.33 ? '#6f4a2c' : '#8a6242';
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.strokeStyle = '#4a2f1a';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 3;
    for (const fy of [r.y + r.h * 0.33, r.y + r.h * 0.66]) {
      ctx.beginPath();
      ctx.moveTo(r.x + 12, fy);
      ctx.lineTo(r.x + r.w - 12, fy);
      ctx.stroke();
    }
    if (bed.crop !== null) {
      drawCrop(ctx, bed.crop, growthStage(bed), r.x + r.w / 2, r.y + r.h - 26, r.w, t);
      // Growth bar.
      const frac = bed.growth / CROPS[bed.crop].days;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      roundRect(ctx, r.x + 12, r.y + r.h - 16, r.w - 24, 8, 4);
      ctx.fill();
      ctx.fillStyle = isRipe(bed) ? '#ffd76a' : '#7bc950';
      if (frac > 0) {
        roundRect(ctx, r.x + 13, r.y + r.h - 15, (r.w - 26) * frac, 6, 3);
        ctx.fill();
      }
      if (isRipe(bed)) {
        ctx.fillStyle = '#2f5233';
        roundRect(ctx, r.x + r.w / 2 - 34, r.y + 8, 68, 20, 10);
        ctx.fill();
        text(ctx, 'READY!', r.x + r.w / 2, r.y + 23, 12, '#ffd76a', 'bold', 'center');
      } else {
        text(ctx, `${CROPS[bed.crop].name} · ${bed.growth}/${CROPS[bed.crop].days}d`, r.x + 12, r.y + 20, 12, '#fff3d6', 'bold');
      }
    } else {
      text(ctx, 'empty bed', r.x + r.w / 2, r.y + r.h / 2 - 4, 14, 'rgba(255,243,214,0.65)', 'normal', 'center');
      text(ctx, 'click to plant', r.x + r.w / 2, r.y + r.h / 2 + 16, 12, 'rgba(255,243,214,0.5)', 'normal', 'center');
    }
    // Moisture drops (top right) and fertility (top left dots).
    for (let d = 0; d < 3; d++) {
      ctx.fillStyle = d < bed.moisture ? '#5db7e8' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(r.x + r.w - 16 - d * 14, r.y + 14, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (bed.fertility < 100) {
      text(ctx, `soil ${bed.fertility}%`, r.x + 12, r.y + r.h - 24, 11, bed.fertility < 50 ? '#ffb08a' : '#e8dcc0');
    }
    // Bees hover over blooming sunflowers.
    if (bed.crop === 'sunflower' && bed.growth >= 2) {
      drawBee(ctx, r.x + r.w - 30, r.y + 44, t);
    }
  }
}

function drawOrderPanel(ctx, game) {
  const p = LAYOUT.orderPanel;
  panel(ctx, p, 'MARKET ORDERS');
  game.orders.forEach((order, i) => {
    const y = p.y + 34 + i * 84;
    const crop = CROPS[order.crop];
    const have = game.harvest[order.crop];
    const done = have >= order.qty;
    ctx.fillStyle = done ? '#e6f4d7' : '#fdf3d8';
    roundRect(ctx, p.x + 8, y, p.w - 16, 76, 8);
    ctx.fill();
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(p.x + 26, y + 20, 10, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${order.qty}× ${crop.name}`, p.x + 44, y + 25, 15, '#3a2e22', 'bold');
    text(ctx, `by Day ${order.deadline}`, p.x + 44, y + 43, 12, order.deadline - game.day <= 1 ? '#c0392b' : '#6b5a44');
    text(ctx, `$${order.reward}`, p.x + p.w - 20, y + 25, 16, '#2f7d32', 'bold', 'right');
    // Progress bar: harvested vs wanted.
    ctx.fillStyle = '#d8c9a3';
    roundRect(ctx, p.x + 16, y + 52, p.w - 32, 8, 4);
    ctx.fill();
    ctx.fillStyle = done ? '#2f7d32' : '#e8a33d';
    const pw = ((p.w - 32) * Math.min(1, have / order.qty));
    if (pw > 0) {
      roundRect(ctx, p.x + 16, y + 52, pw, 8, 4);
      ctx.fill();
    }
    text(ctx, `${have}/${order.qty} in basket`, p.x + 16, y + 72, 11, '#6b5a44');
    if (done) text(ctx, 'CLICK TO DELIVER', p.x + p.w - 16, y + 72, 11, '#2f7d32', 'bold', 'right');
  });
}

function drawCalendarPanel(ctx, game) {
  const p = LAYOUT.calendarPanel;
  panel(ctx, p, 'SEASON CALENDAR');
  const cell = 20;
  const gap = 2;
  SEASONS.forEach((name, s) => {
    const y = p.y + 30 + s * 26;
    ctx.fillStyle = SEASON_COLORS[name];
    roundRect(ctx, p.x + 10, y, 8, 20, 4);
    ctx.fill();
    text(ctx, name.slice(0, 3), p.x + 24, y + 15, 12, '#3a2e22', 'bold');
    for (let d = 0; d < 7; d++) {
      const dayNum = s * 7 + d + 1;
      const x = p.x + 62 + d * (cell + gap);
      const isToday = dayNum === Math.min(game.day, TOTAL_DAYS);
      const isPast = dayNum < game.day;
      ctx.fillStyle = isToday ? '#2f5233' : isPast ? '#d8c9a3' : '#fff8e7';
      roundRect(ctx, x, y, cell, 20, 4);
      ctx.fill();
      ctx.strokeStyle = '#d8c9a3';
      ctx.lineWidth = 1;
      ctx.stroke();
      text(ctx, String(dayNum), x + cell / 2, y + 15, 11, isToday ? '#ffd76a' : '#3a2e22', isToday ? 'bold' : 'normal', 'center');
    }
  });
  const bonus = bonusCropOf(season(game));
  text(ctx, `2× this season: ${CROPS[bonus].name}`, p.x + 12, p.y + p.h - 8, 12, '#2f7d32', 'bold');
}

function drawBottomBar(ctx, game) {
  const bar = LAYOUT.bottomBar;
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, bar.x, bar.y, bar.w, bar.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#d8c9a3';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'HARVEST BASKET', bar.x + 14, bar.y + 24, 14, '#5b4636', 'bold');
  let hx = bar.x + 14;
  let anyHarvest = false;
  for (const key of CROP_ORDER) {
    const n = game.harvest[key];
    if (n > 0) anyHarvest = true;
    ctx.fillStyle = CROPS[key].color;
    ctx.beginPath();
    ctx.arc(hx + 10, bar.y + 44, 8, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${CROPS[key].name} ×${n}`, hx + 22, bar.y + 48, 13, n > 0 ? '#3a2e22' : '#b0a48c', n > 0 ? 'bold' : 'normal');
    hx += 132;
  }
  if (!anyHarvest) text(ctx, 'Nothing picked yet — ripe crops sell the moment you harvest them.', bar.x + 14, bar.y + 72, 13, '#8a7a63');
  // Goal progress.
  const goalFrac = Math.min(1, game.earned / GOAL_COINS);
  text(ctx, `Season goal: earn $${GOAL_COINS}  —  $${game.earned} so far`, bar.x + 14, bar.y + 82, 14, '#3a2e22', 'bold');
  ctx.fillStyle = '#e8dcc0';
  roundRect(ctx, bar.x + 14, bar.y + 90, 620, 12, 6);
  ctx.fill();
  ctx.fillStyle = goalFrac >= 1 ? '#2f7d32' : '#e8a33d';
  if (goalFrac > 0) {
    roundRect(ctx, bar.x + 14, bar.y + 90, 620 * goalFrac, 12, 6);
    ctx.fill();
  }
  text(ctx, `${game.ordersDone} orders filled · ${game.harvestedCount} crops picked`, bar.x + 14, bar.y + 124, 13, '#6b5a44');
  // Message toast.
  text(ctx, game.message, bar.x + 14, bar.y + 146, 14, '#5b4636');
  // End Day button.
  const b = LAYOUT.endDayButton;
  ctx.fillStyle = '#c0392b';
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  text(ctx, 'END DAY →', b.x + b.w / 2, b.y + 26, 17, '#ffffff', 'bold', 'center');
  text(ctx, '[Space]', b.x + b.w / 2, b.y + 44, 11, '#f5c6c0', 'normal', 'center');
}

function drawRain(ctx, t) {
  ctx.strokeStyle = 'rgba(180, 210, 235, 0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const x = (i * 137 + t * 0.35) % 1300;
    const y = (i * 89 + t * 0.9) % 720;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 16);
    ctx.stroke();
  }
}

function drawGameOver(ctx, game) {
  ctx.fillStyle = 'rgba(30, 40, 25, 0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#fff8e7';
  roundRect(ctx, 340, 150, 600, 400, 16);
  ctx.fill();
  text(ctx, game.won ? 'A ROOFTOP THAT PAID OFF' : 'THE SEASON IS OVER', 640, 210, 30, '#2f5233', 'bold', 'center');
  text(ctx, game.won
    ? `You earned $${game.earned} — past the $${GOAL_COINS} goal. The stalls will be back in spring.`
    : `You earned $${game.earned} of the $${GOAL_COINS} goal. The soil remembers; try another season.`,
  640, 250, 16, '#5b4636', 'normal', 'center');
  const rows = [
    ['Crops picked', String(game.harvestedCount)],
    ['Orders filled', String(game.ordersDone)],
    ['Bees at the peak', String(game.bees)],
    ['Coins earned', `$${game.earned}`],
  ];
  rows.forEach(([label, value], i) => {
    const y = 310 + i * 40;
    text(ctx, label, 420, y, 18, '#5b4636');
    text(ctx, value, 860, y, 18, '#2f5233', 'bold', 'right');
  });
  text(ctx, 'Press R to plant a new season.', 640, 500, 15, '#8a7a63', 'normal', 'center');
}
