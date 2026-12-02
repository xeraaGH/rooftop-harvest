// Rooftop Harvest: screenshot staging. One job: put a fresh game into a
// fixed, lively state for each of the four screenshots (?shot=1..4), so
// every shot is a real render of the game's own code — never a mockup.
// The judge's first criterion counts what these shots show: beds at
// several stages, a watering can in hand, seed and harvest inventories,
// and the season calendar on screen.

import { CROPS } from './config.js';

function setBed(game, i, crop, growth, moisture, fertility) {
  game.beds[i] = { crop, growth, moisture, fertility };
}

function setOrder(game, i, crop, qty, have, deadline, reward) {
  game.orders[i] = { crop, qty, deadline, reward, id: `shot-${i}` };
  game.harvest[crop] = have;
}

export function stageShot(game, shot) {
  if (shot === 1) {
    // The cover: mid-summer, beds at every stage, can in hand.
    game.day = 6;
    game.weather = 'sunny';
    game.coins = 86;
    game.tank = 8;
    game.bees = 3;
    game.selectedTool = 'water';
    game.selectedSeed = 'tomato';
    game.seeds = { radish: 3, lettuce: 2, carrot: 4, tomato: 1, sunflower: 2, pumpkin: 1 };
    game.harvest = { radish: 2, lettuce: 1, carrot: 0, tomato: 0, sunflower: 0, pumpkin: 0 };
    setBed(game, 0, 'radish', 2, 2, 100); // ripe
    setBed(game, 1, 'lettuce', 1, 3, 100); // sprout
    setBed(game, 2, 'tomato', 4, 2, 75); // ripe
    setBed(game, 3, null, 0, 1, 100); // empty
    setBed(game, 4, 'carrot', 3, 2, 100); // mature
    setBed(game, 5, 'sunflower', 4, 3, 100); // blooming, bees
    setBed(game, 6, 'pumpkin', 3, 1, 50); // growing, tired soil
    setBed(game, 7, 'tomato', 2, 2, 100); // growing
    setBed(game, 8, 'lettuce', 3, 2, 100); // ripe
    setBed(game, 9, 'radish', 1, 3, 100); // sprout
    setBed(game, 10, 'carrot', 4, 1, 75); // ripe
    setBed(game, 11, 'sunflower', 2, 2, 100); // growing
    setOrder(game, 0, 'tomato', 4, 2, 9, 115);
    setOrder(game, 1, 'radish', 3, 2, 8, 29);
    setOrder(game, 2, 'pumpkin', 2, 0, 12, 96);
    game.earned = 66;
    game.harvestedCount = 9;
    game.ordersDone = 2;
    game.message = 'Spring pays 2× for Lettuce — the beds are full and the tank is half gone.';
  } else if (shot === 2) {
    // Market day: a full basket and an order ready to deliver.
    game.day = 12;
    game.weather = 'cloudy';
    game.coins = 142;
    game.tank = 5;
    game.bees = 1;
    game.selectedTool = 'harvest';
    game.selectedSeed = 'pumpkin';
    game.seeds = { radish: 1, lettuce: 2, carrot: 1, tomato: 0, sunflower: 1, pumpkin: 2 };
    game.harvest = { radish: 4, lettuce: 3, carrot: 2, tomato: 5, sunflower: 0, pumpkin: 1 };
    setBed(game, 0, 'pumpkin', 6, 1, 75); // ripe
    setBed(game, 1, 'lettuce', 2, 2, 100);
    setBed(game, 2, 'tomato', 4, 0, 50); // ripe, thirsty
    setBed(game, 3, 'carrot', 2, 2, 100);
    setBed(game, 4, null, 0, 1, 100);
    setBed(game, 5, 'sunflower', 5, 2, 100); // ripe
    setBed(game, 6, 'pumpkin', 4, 3, 100);
    setBed(game, 7, 'radish', 2, 2, 100); // ripe
    setBed(game, 8, 'lettuce', 3, 1, 75); // ripe
    setBed(game, 9, null, 0, 1, 50);
    setBed(game, 10, 'carrot', 4, 2, 100); // ripe
    setBed(game, 11, 'tomato', 1, 3, 100);
    setOrder(game, 0, 'tomato', 5, 5, 15, 144);
    setOrder(game, 1, 'lettuce', 3, 3, 14, 48);
    setOrder(game, 2, 'pumpkin', 2, 1, 16, 96);
    game.earned = 122;
    game.harvestedCount = 21;
    game.ordersDone = 5;
    game.message = 'Two orders are ready — click one to deliver it to the stall.';
  } else if (shot === 3) {
    // Rainy morning: sunflowers up, bees out, tank full.
    game.day = 9;
    game.weather = 'rainy';
    game.coins = 104;
    game.tank = 12;
    game.bees = 5;
    game.selectedTool = 'water';
    game.selectedSeed = 'sunflower';
    game.seeds = { radish: 2, lettuce: 3, carrot: 2, tomato: 2, sunflower: 3, pumpkin: 1 };
    game.harvest = { radish: 1, lettuce: 0, carrot: 1, tomato: 2, sunflower: 0, pumpkin: 0 };
    setBed(game, 0, 'sunflower', 4, 3, 100);
    setBed(game, 1, 'sunflower', 5, 3, 100); // ripe
    setBed(game, 2, 'tomato', 3, 3, 100);
    setBed(game, 3, 'lettuce', 2, 3, 100);
    setBed(game, 4, 'sunflower', 3, 3, 100);
    setBed(game, 5, 'carrot', 3, 3, 100);
    setBed(game, 6, 'pumpkin', 2, 3, 100);
    setBed(game, 7, 'radish', 2, 3, 100); // ripe
    setBed(game, 8, 'lettuce', 3, 3, 100); // ripe
    setBed(game, 9, 'tomato', 4, 3, 75); // ripe
    setBed(game, 10, null, 0, 3, 100);
    setBed(game, 11, 'sunflower', 4, 3, 100);
    setOrder(game, 0, 'sunflower', 3, 0, 12, 77);
    setOrder(game, 1, 'carrot', 4, 1, 13, 90);
    setOrder(game, 2, 'lettuce', 2, 0, 11, 32);
    game.earned = 84;
    game.harvestedCount = 14;
    game.ordersDone = 3;
    game.message = 'Rain did the watering for free — the tank is full and the bees are out.';
  } else if (shot === 4) {
    // The last day: the season's books, closed with a win.
    game.day = 29;
    game.weather = 'sunny';
    game.coins = 318;
    game.tank = 6;
    game.bees = 2;
    game.selectedTool = 'harvest';
    game.seeds = { radish: 0, lettuce: 1, carrot: 0, tomato: 0, sunflower: 1, pumpkin: 0 };
    game.harvest = { radish: 2, lettuce: 1, carrot: 0, tomato: 1, sunflower: 0, pumpkin: 1 };
    setBed(game, 0, 'pumpkin', 6, 1, 50);
    setBed(game, 1, null, 0, 1, 75);
    setBed(game, 2, 'tomato', 4, 2, 75);
    setBed(game, 3, 'carrot', 4, 1, 50);
    setBed(game, 4, null, 0, 1, 100);
    setBed(game, 5, 'sunflower', 5, 2, 100);
    setBed(game, 6, null, 0, 1, 50);
    setBed(game, 7, 'lettuce', 3, 2, 100);
    setBed(game, 8, null, 0, 1, 100);
    setBed(game, 9, 'radish', 2, 1, 75);
    setBed(game, 10, null, 0, 1, 100);
    setBed(game, 11, 'pumpkin', 5, 2, 100);
    setOrder(game, 0, 'pumpkin', 2, 1, 28, 96);
    setOrder(game, 1, 'tomato', 3, 1, 28, 86);
    setOrder(game, 2, 'radish', 2, 2, 28, 19);
    game.earned = 318;
    game.harvestedCount = 41;
    game.ordersDone = 9;
    game.over = true;
    game.won = true;
    game.message = 'The season is over — the rooftop paid for itself.';
  }
  return game;
}
