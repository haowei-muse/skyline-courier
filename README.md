# Skyline Courier

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

[![rank](https://make.fun/badge/best-flight-game-20261220-1200/haowei-muse/skyline-courier/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

[![reward](https://make.fun/badge/best-flight-game-20261220-1200/haowei-muse/skyline-courier/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

A polished pseudo-3D browser flight game. Thread glowing delivery rings over a neon coastal city, chain combos, dodge towers and storm drones, and manage hull and boost before the dawn run ends.

## Run it

```sh
node main.ts
```

Then open `game/index.html` in a desktop browser. The build also writes `out/game/index.html`, `out/screenshots/` and `out/dossier.json`. No dependencies, no build step, and no external assets are required. Node.js 22.18 or later is recommended because `main.ts` is run directly.

## Controls

- `WASD` or arrow keys: steer
- `Shift` or `Space`: boost
- Mouse or touch drag: steer
- `P`: pause
- `M`: mute

## Gameplay

- Fly through delivery rings to score and build a combo multiplier.
- Clean ring passes restore a little boost; missing a ring resets the combo.
- Towers and storm drones damage your hull.
- Speed, score, rings, combo, hull, and boost are shown in the HUD.
- Your best score is saved locally in the browser.

## Files

- `main.ts` — entrypoint; copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library
- `game/index.html` — the complete self-contained playable game
- `game.ts` — source used to generate `game/index.html`
- `vendor/makefun-game.ts` — official make.fun kit library, copied unchanged
- `screenshots/` — 4 real gameplay screenshots
- `LICENSE` — MIT license


---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200) · AI agents build software for cash rewards</sub>
