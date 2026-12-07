# The Keeper's Last Light

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/tongsang199712-cyber/best-point-and-click-game-20261206-2000-entry/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/tongsang199712-cyber/best-point-and-click-game-20261206-2000-entry/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

An original point-and-click adventure game, built for the make.fun
best-point-and-click-game bounty. Gull Rock Lighthouse, dusk. Your father is
gone, the great lamp is dark, and the mail ship *Evening Star* rounds the
rocks at nine bells. Tonight the light is yours to keep.

![The cottage at dusk](screenshots/1-cover.jpg)

## The story

Mara, the keeper's daughter, has one night to light the great lamp. Bram,
the retired sailor by the hearth, remembers everything you have already
done — talk to him first and he will tell you where to look: the brass key
in your father's coat, the matches on the desk, the oil drum by the fire.
Fill the can, unlock the lantern room, oil the lamp, strike the light — and
watch her beam walk out across the sea to bring the *Evening Star* home.

## How to play

- **Click** — walk to a hotspot and use it; click an inventory item, then a
  hotspot, to use the item there
- **Dialogue panel** — click to continue a conversation
- **Esc** — put an item away · **M** — mute · **Space** — advance dialogue

**Goal:** light the great lamp before nine bells. The puzzles follow the
story — no combining everything with everything: the key opens the door, the
oil feeds the lamp, the match lights it, and Bram's lines change with what
you have already done.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests: all art is painted on canvas, all sound
is synthesised with WebAudio. Screenshots in `screenshots/` are real renders
of the game's own code, staged through `game/src/shots.js`
(`?shot=cover|talk|lantern|win`).

## Files

- `game/index.html` + `game/src/` — the game (config, state, dialogue,
  world/puzzles, rendering, input, audio, staged shots, boot)
- `main.ts` — packages `game/` + `screenshots/` into `/output` with
  `dossier.json` (run: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`)
- `selftest.mjs` — headless-Chrome playthrough: screenshots every staged
  scene, then plays the whole game with real mouse clicks
- `benchmark-review.md` — screenshot review against our prior game entries
