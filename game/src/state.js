// Rooftop Harvest: the rules. One job: the state of one garden and every
// move a player can make in it — plant, water, harvest, compost, deliver
// an order, buy seed, end the day. No drawing and no input here.

import {
  BED_COLS,
  BED_ROWS,
  COMPOST_COST,
  CROP_ORDER,
  CROPS,
  DAYS_PER_SEASON,
  GOAL_COINS,
  SEASONS,
  TANK_MAX,
  TOTAL_DAYS,
  bonusCropOf,
  seasonOf,
} from './config.js';

export function emptyBed() {
  return { crop: null, growth: 0, moisture: 1, fertility: 100 };
}

export function createGame() {
  const game = {
    day: 1,
    coins: 20,
    tank: 8,
    weather: 'sunny',
    beds: [],
    seeds: { radish: 4, lettuce: 3, carrot: 2, tomato: 2, sunflower: 2, pumpkin: 1 },
    harvest: { radish: 0, lettuce: 0, carrot: 0, tomato: 0, sunflower: 0, pumpkin: 0 },
    orders: [],
    selectedTool: 'water',
    selectedSeed: 'radish',
    bees: 0,
    earned: 0,
    harvestedCount: 0,
    ordersDone: 0,
    message: 'Pick a seed on the left, then click a bed to plant it.',
    messageAge: 0,
    over: false,
    won: false,
    rainDrops: [],
  };
  for (let i = 0; i < BED_ROWS * BED_COLS; i++) game.beds.push(emptyBed());
  for (let i = 0; i < 3; i++) game.orders.push(makeOrder(game.day));
  return game;
}

function randomOrderCrop() {
  return CROP_ORDER[Math.floor(Math.random() * CROP_ORDER.length)];
}

// A market order: a stall wants a few of one crop by a deadline day.
export function makeOrder(day) {
  const crop = randomOrderCrop();
  const qty = 2 + Math.floor(Math.random() * 4);
  const deadline = Math.min(TOTAL_DAYS, day + 3 + Math.floor(Math.random() * 4));
  const reward = Math.round(qty * CROPS[crop].sell * 1.6);
  return { crop, qty, deadline, reward, id: Math.random().toString(36).slice(2, 8) };
}

export function season(game) {
  return seasonOf(game.day);
}

export function seasonDay(game) {
  return ((game.day - 1) % DAYS_PER_SEASON) + 1;
}

export function isRipe(bed) {
  return bed.crop !== null && bed.growth >= CROPS[bed.crop].days;
}

// A ripe crop's stage for drawing: 0 seed, 1 sprout, 2 growing, 3 mature, 4 ripe.
export function growthStage(bed) {
  if (bed.crop === null) return -1;
  if (isRipe(bed)) return 4;
  const f = bed.growth / CROPS[bed.crop].days;
  if (f < 0.25) return 0;
  if (f < 0.5) return 1;
  if (f < 0.8) return 2;
  return 3;
}

// Coins one harvested crop sells for, with the season bonus applied.
export function sellPrice(game, cropKey) {
  const base = CROPS[cropKey].sell;
  return CROPS[cropKey].bonus === season(game) ? base * 2 : base;
}

function say(game, text) {
  game.message = text;
  game.messageAge = 0;
}

export function plantSeed(game, bedIndex) {
  const bed = game.beds[bedIndex];
  const key = game.selectedSeed;
  if (bed.crop !== null) { say(game, 'That bed is already planted. Harvest it first.'); return false; }
  if (game.seeds[key] <= 0) { say(game, `Out of ${CROPS[key].name} seeds — buy more on the left.`); return false; }
  game.seeds[key] -= 1;
  bed.crop = key;
  bed.growth = 0;
  say(game, `${CROPS[key].name} planted. Keep it watered and it ripens in ${CROPS[key].days} days.`);
  return true;
}

export function waterBed(game, bedIndex) {
  const bed = game.beds[bedIndex];
  if (bed.crop === null) { say(game, 'Nothing planted there yet. Plant a seed first.'); return false; }
  if (game.tank <= 0) { say(game, 'The tank is empty — wait for rain or end the day.'); return false; }
  if (bed.moisture >= 3) { say(game, 'That bed is soaked already.'); return false; }
  game.tank -= 1;
  bed.moisture = Math.min(3, bed.moisture + 2);
  say(game, `Watered the ${CROPS[bed.crop].name}. Moist soil grows overnight.`);
  return true;
}

export function harvestBed(game, bedIndex) {
  const bed = game.beds[bedIndex];
  if (bed.crop === null) { say(game, 'Nothing to pick in that bed.'); return false; }
  if (!isRipe(bed)) {
    say(game, `The ${CROPS[bed.crop].name} is not ripe yet — ${CROPS[bed.crop].days - bed.growth} more day(s).`);
    return false;
  }
  const key = bed.crop;
  game.harvest[key] += 1;
  game.harvestedCount += 1;
  const price = sellPrice(game, key);
  game.coins += price;
  game.earned += price;
  bed.crop = null;
  bed.growth = 0;
  bed.fertility = Math.max(0, bed.fertility - 25);
  say(game, `Picked a ${CROPS[key].name} — sold at the stall for $${price}.`);
  return true;
}

export function compostBed(game, bedIndex) {
  const bed = game.beds[bedIndex];
  if (game.coins < COMPOST_COST) { say(game, `Compost costs $${COMPOST_COST} — not enough coins.`); return false; }
  if (bed.fertility >= 100) { say(game, 'That soil is already rich.'); return false; }
  game.coins -= COMPOST_COST;
  bed.fertility = 100;
  say(game, 'Compost worked in — the soil is rich again.');
  return true;
}

export function buySeed(game, cropKey) {
  const cost = CROPS[cropKey].seed;
  if (game.coins < cost) { say(game, `A ${CROPS[cropKey].name} seed costs $${cost} — not enough coins.`); return false; }
  game.coins -= cost;
  game.seeds[cropKey] += 1;
  game.selectedSeed = cropKey;
  say(game, `Bought a ${CROPS[cropKey].name} seed for $${cost}.`);
  return true;
}

export function deliverOrder(game, orderId) {
  const order = game.orders.find((o) => o.id === orderId);
  if (!order) return false;
  if (game.harvest[order.crop] < order.qty) {
    say(game, `Need ${order.qty} ${CROPS[order.crop].name} — you have ${game.harvest[order.crop]}.`);
    return false;
  }
  game.harvest[order.crop] -= order.qty;
  game.coins += order.reward;
  game.earned += order.reward;
  game.ordersDone += 1;
  game.orders = game.orders.filter((o) => o.id !== orderId);
  game.orders.push(makeOrder(game.day));
  say(game, `Order filled! ${order.qty} ${CROPS[order.crop].name} for $${order.reward}.`);
  return true;
}

function rollWeather() {
  const r = Math.random();
  if (r < 0.55) return 'sunny';
  if (r < 0.8) return 'cloudy';
  return 'rainy';
}

function countBees(game) {
  let bees = 0;
  for (const bed of game.beds) {
    if (bed.crop === 'sunflower' && bed.growth >= 2) bees += 1;
  }
  return bees;
}

// One night passes: watered crops grow, bees hurry the beds beside them,
// rain soaks everything and tops up the tank.
export function endDay(game) {
  if (game.over) return;
  game.bees = countBees(game);
  for (let i = 0; i < game.beds.length; i++) {
    const bed = game.beds[i];
    if (bed.crop === null) continue;
    if (bed.moisture > 0) {
      let gain = 1;
      if (game.bees > 0 && hasBeeNeighbour(game, i)) gain += 1;
      if (bed.fertility < 50) gain = Math.max(0, gain - 0);
      bed.growth = Math.min(CROPS[bed.crop].days, bed.growth + gain);
      bed.moisture = Math.max(0, bed.moisture - 1);
    }
  }
  game.weather = rollWeather();
  if (game.weather === 'rainy') {
    for (const bed of game.beds) bed.moisture = Math.min(3, bed.moisture + 2);
    game.tank = Math.min(TANK_MAX, game.tank + 6);
    say(game, `Day ${game.day} done — rain overnight watered every bed and filled the tank.`);
  } else {
    say(game, `Day ${game.day} done. ${game.weather === 'sunny' ? 'A sunny morning — water what is thirsty.' : 'Cloudy skies. A steady day for growing.'}`);
  }
  game.day += 1;
  if (game.day > TOTAL_DAYS) {
    game.over = true;
    game.won = game.earned >= GOAL_COINS;
  }
  game.orders = game.orders.filter((o) => o.deadline >= game.day);
  while (game.orders.length < 3) game.orders.push(makeOrder(game.day));
}

function hasBeeNeighbour(game, index) {
  const col = index % BED_COLS;
  const row = Math.floor(index / BED_COLS);
  const neighbours = [
    [col - 1, row], [col + 1, row], [col, row - 1], [col, row + 1],
  ];
  for (const [c, r] of neighbours) {
    if (c < 0 || c >= BED_COLS || r < 0 || r >= BED_ROWS) continue;
    const bed = game.beds[r * BED_COLS + c];
    if (bed.crop === 'sunflower' && bed.growth >= 2) return true;
  }
  return false;
}

export function applyTool(game, bedIndex) {
  if (game.selectedTool === 'water') return waterBed(game, bedIndex);
  if (game.selectedTool === 'harvest') return harvestBed(game, bedIndex);
  if (game.selectedTool === 'compost') return compostBed(game, bedIndex);
  if (game.selectedTool === 'plant') return plantSeed(game, bedIndex);
  return false;
}
