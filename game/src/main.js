// Rooftop Harvest: boot and loop. One job: build the game, stage a
// screenshot scene when ?shot=N is given, and repaint every frame.

import { createGame } from './state.js';
import { drawGame } from './render.js';
import { attachInput, mouse } from './input.js';
import { createSfx } from './audio.js';
import { stageShot } from './shots.js';
import { bedRect } from './config.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const game = createGame();
const sfx = createSfx();
attachInput(canvas, game, sfx);

const params = new URLSearchParams(window.location.search);
const shot = Number.parseInt(params.get('shot') || '0', 10);
if (shot >= 1 && shot <= 4) {
  stageShot(game, shot);
  // A staged shot should not keep rain falling over the frame it freezes on.
  if (shot !== 3) game.weather = game.weather === 'rainy' ? 'cloudy' : game.weather;
  // With the can in hand, rest the cursor over a ripe bed so the shot
  // shows the watering can where the player holds it.
  if (game.selectedTool === 'water') {
    const bed = bedRect(2);
    mouse.x = bed.x + bed.w / 2;
    mouse.y = bed.y + bed.h / 2;
    mouse.inside = true;
  }
}

function frame(t) {
  drawGame(ctx, game, mouse, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
