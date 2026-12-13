# IRON ROAD — a roguelike deckbuilder

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/WuYuanJie-211/iron-road-20261213/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/WuYuanJie-211/iron-road-20261213/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

Fight room to room along the last train line. Each turn you draw five cards and spend
3 energy; enemies telegraph their next move, so every point of Block is a decision.
Clear a room to draft a stronger card and win embers; spend embers at the shop on
healing, deck thinning, or a blind draft, rest at sidings, and beat the Furnace King
in the final room to finish the run.

## Play

Open `game/index.html` in a desktop browser, or serve it locally:

```
node serve.ts
```

Then visit http://localhost:8080.

- Click a card, then click an enemy to attack. Keys 1–9 play cards.
- `E` ends the turn, `M` peeks at the road map, `R` rides again after a run.
- At the shop, keys 1–3 buy (heal ◆2, remove a card ◆3, buy a card ◆3), `L` leaves.
- Block resets at the start of your turn. Strength powers last the whole fight.
- Add `?seed=N` to replay a different run; the same seed always deals the same road.

## Build

`main.ts` (Node 22, standard library only) hands the game in: it copies `game/` and
`screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json`.

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/` — the static game (canvas, ES modules, no network, no assets to load)
- `game/src/` — config, seeded RNG, rules (`world.js`), rendering, input, synth audio, screenshot staging
- `screenshots/` — four real renders staged by an autopilot playing the actual rules
- `vendor/makefun-game.ts` — the make.fun hand-in library, copied unchanged from the kit

MIT licensed. Built for the make.fun bounty
[Make the best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).
