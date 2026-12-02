[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/xeraaGH/rooftop-harvest/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/xeraaGH/rooftop-harvest/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

# Rooftop Harvest — a market garden above the city

A complete gardening game that runs in a desktop browser from static files, no network needed. You inherit a bare rooftop, twelve beds, a watering can and twenty coins. Twenty-eight days later the stalls close for winter — what you earned is the score.

## How a season plays

- **Plant from six crops.** Radish ripens in 2 days, lettuce in 3, carrot and tomato in 4, sunflower in 5, pumpkin in 6. A crop only grows on a night its soil was wet.
- **Water is a budget.** The tank holds 12. Rain waters every bed and tops the tank up for free; a dry spell means choosing which beds stay thirsty.
- **Soil wears out.** Every harvest takes 25% fertility off a bed. Compost ($2) puts it back to 100%.
- **Bees work for sunflowers.** A blooming sunflower pulls in a bee, and bees hurry the beds beside them. Five sunflowers in bloom is a different garden.
- **The market orders.** Three stalls at a time ask for a few of one crop by a deadline day and pay about 1.6× the stall price. Filling one is the fastest money in the game.
- **Seasons pay double.** Each season has a bonus crop — lettuce in spring, tomato in summer, pumpkin in autumn, carrot in winter — worth twice the usual price while it lasts.

Win the season by earning $300 before Day 28 ends.

## Controls

Mouse for everything: click a seed to pick it, click a bed to plant, water, harvest or compost with the selected tool. Keys `1–4` switch tools, `Space` ends the day, `R` starts a new season after the last day.

## Play it

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
python3 -m http.server --directory game 8123
```

Then open http://localhost:8123. The game has no build step and loads nothing from the network; its sounds are synthesized with the Web Audio API.

Screenshots: `?shot=1` is a summer afternoon with the can in hand, `?shot=2` a market day with two orders ready, `?shot=3` a rainy morning with the bees out, `?shot=4` the season's closing books.

## Layout

- `game/src/config.js` — crops, seasons, weather and the board geometry
- `game/src/state.js` — the rules: plant, water, harvest, compost, orders, nights
- `game/src/render.js` — everything drawn on one canvas
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesized blips, no audio files
- `game/src/shots.js` — the four staged screenshot scenes
- `game/src/main.js` — boot and frame loop
- `main.ts` — the make.fun entry program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`

Built for the [make.fun bounty "Make the best gardening game"](https://make.fun/bounty/best-gardening-game-20261201-2200) (best-gardening-game-20261201-2200). MIT licensed.
