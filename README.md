# Double Take: Lantern Harbor

[![Competition](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![Rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Xcryptoid/best-spot-the-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![Reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Xcryptoid/best-spot-the-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A spot-the-difference hunt across four hand-painted scenes: a lantern-lit
harbor at dusk, a morning glasshouse, a night market, and a snowy mountain
observatory. Every scene is drawn procedurally on canvas from a single scene
description; the right-hand "double" applies a set of real, countable
mutations — a sign that changes a letter, a cat that vanishes, a constellation
star that goes missing — so the two pictures match everywhere except exactly
where they should not.

## How to play

- Two near-identical pictures sit side by side. Click a difference in
  **either** picture; glowing rings mark the spot on both sides at once, with
  a sparkle burst and floating score.
- The HUD counts found vs. total, how many are still hiding, your score,
  streak, hearts, and the clock. The timer bar drains and heats from green
  to amber to red as time runs out.
- Wrong clicks cost a heart and 10 seconds, and break your streak. Quick
  consecutive finds build a streak multiplier (🔥).
- **Hint** (H) spends one of three charges and pulses dashed rings around
  the neighbourhood of a hidden difference — close, but not exact.
- **Lens** (L) toggles a 2× magnifier that follows your cursor.
- Levels rise in difficulty: 7, 8, 9, then 10 differences with less time.
  Clearing all four scenes unlocks remix laps with deeper, subtler
  difference sets. Solving a scene earns time and heart bonuses and a
  one-to-three star rating.
- Keys: `H` hint · `L` lens · `P` pause · `R` restart · `M` mute ·
  `Enter` confirm. Sound effects are synthesized with WebAudio; no audio
  files, no network requests, no external assets.

## Run it locally

The game is plain static files. Serve the `game/` folder with any static
server and open it in a desktop browser:

```sh
cd game && python3 -m http.server 8080
# then open http://localhost:8080
```

To produce the competition hand-in (copies `game/` and `screenshots/` to the
output directory and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Requires Node 22 or later for `main.ts`; the game itself needs only a browser.

## Source layout

- `game/index.html` + `game/style.css` — page shell and HUD styling
- `game/src/scenes.js` — scene registry and the difference catalogue
- `game/src/paint-kit.js` — shared drawing primitives (lanterns, houses, pines…)
- `game/src/paint-harbor.js`, `paint-greenhouse.js`, `paint-market.js`,
  `paint-observatory.js` — one painter per scene, mutations included
- `game/src/state.js` — rounds, scoring, streaks, hints, clock
- `game/src/effects.js` — found rings, sparkles, hint pulse, magnifier lens
- `game/src/hud.js`, `game/src/input.js`, `game/src/audio.js` — HUD sync,
  pointer/keyboard input, synthesized sound
- `game/src/shot-mode.js` — deterministic screenshot staging (`?shot=cover` etc.)
- `main.ts` + `vendor/makefun-game.ts` — the hand-in program and the vendored
  make.fun dossier library (copied unchanged from the competition kit)

## License

MIT — see [LICENSE](LICENSE).
