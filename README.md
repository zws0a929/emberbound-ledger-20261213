# Emberbound Ledger

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/zws0a929/emberbound-ledger-20261213/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/zws0a929/emberbound-ledger-20261213/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder for the browser. You are the lantern-keeper of a
candle-lit tower whose ledger records every debt — including, on the last
page, your name. Climb fifteen floors of branching rooms, build a deck
from thirty cards, collect relics and potions, and burn the last page
before the Keeper of the Last Page burns you.

Repository: `zws0a929/emberbound-ledger-20261213` ·
Competition: `best-roguelike-deckbuilder-game-20261212-1600`

## Play

```sh
node serve.ts          # serves game/ at http://localhost:8080
node serve.ts --port 8123
```

No build step, no network requests, no external assets: `game/index.html`
plus the ES modules under `game/src/` are the whole game. Art is inline
SVG, sound is synthesized with WebAudio.

- **Mouse:** click a card to play it; targeted cards then ask you to click
  an enemy. Hover a card to zoom it. Click potions in the top bar to use
  them, rooms on the map to climb.
- **Keyboard:** number keys play cards (and pick targets / rooms /
  rewards), `E` or `Space` ends the turn, `D` views your deck, `M`
  mutes, `Esc` pauses.
- **Seeded runs:** `?seed=N` replays the same tower — same map, shuffles,
  intents and rewards.

## The run

- **Map:** 15 floors of branching rooms — fights, elites, rest sites,
  shops, mystery events and a treasure landing — ending at the boss.
- **Combat:** energy, a hand, draw/discard/exhaust piles, Block, and
  Strength/Dexterity/Vulnerable/Weak/Poison/Burn statuses. Every enemy
  shows its intent (exact damage included) before it acts.
- **Building:** card rewards (choose 1 of 3, or skip), relics from
  elites and treasure, potions, a shop that also burns cards from your
  deck, rest sites to heal or upgrade, and events with real choices.
- **Ends:** victory and defeat screens with score and run statistics.

## Layout

- `game/index.html` — page shell and all CSS
- `game/src/rng.js` — seeded RNG (mulberry32)
- `game/src/cards.js` — card pool, relics, potions, reward rolls
- `game/src/enemies.js` — enemy roster, intent machines, encounters
- `game/src/mapgen.js` — branching tower map generation
- `game/src/combat.js` — turn-based combat state transitions
- `game/src/rooms.js` — shop, rest, events, treasure
- `game/src/bot.js` — greedy autoplay pilot (drives `?test=N`)
- `game/src/art.js` — original SVG figures
- `game/src/audio.js` — synthesized sound effects and drone
- `game/src/render.js` — DOM helpers, cards, HUD
- `game/src/main.js` — controller: screens, input, shot states, probe
- `main.ts` — hand-in program (copies `game/` + `screenshots/`, writes
  `dossier.json` via `vendor/makefun-game.ts`)
- `serve.ts` — local static server
- `shots.json` — the four screenshot states (`?shot=start|combat|map|end&seed=1`)
- `screenshots/` — real headless-Chrome renders of those states

## Verify

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in dry run
# open http://localhost:8080/?test=7 for a full autoplayed run report
```

MIT licensed — see `LICENSE`.
