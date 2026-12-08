# Striker Cup II — Five-a-Side Football

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/jihoonbaee/best-soccer-game-20261207-1600/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/jihoonbaee/best-soccer-game-20261207-1600/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

A five-a-side night final in the browser: 5v5, 120 seconds, sprint stamina, aimed passing and a
scoreboard that keeps the clock honest. Plain ES modules and canvas, no libraries and no network
requests.

## Play

```bash
node serve.ts        # http://localhost:8080
```

Open the page, press Enter or click KICK OFF. `?autostart=1` skips the menu, `?scene=cover` (or
`goal`, `fulltime`, `buildup`) stages a frozen scene for captures.

## Controls

| Action | Keys |
| --- | --- |
| Move | WASD or arrow keys |
| Sprint | Shift (drains STAMINA; a spent tank forces heavy legs at 150 px/s until it refills) |
| Shoot | Space (aim with the mouse) |
| Pass | Click a team-mate (the green ring shows the receiver; the pass is weighted into their run) |
| Switch player | Tab or Q |
| Pause | P or Esc |
| Sound | M |

Stamina is per player: sprinting drains the tank at 26/s, resting refills it at 17/s, and switching
players hands over the tank exactly as it stands. Below 18 the sprint button is spent; below 34 even
a normal run slows. The HUD strip above the pitch shows the controlled player's tank.

## Screenshots

![Live home attack](screenshots/01-cover.png)
![Goal](screenshots/02-goal.png)
![Full time](screenshots/03-fulltime.png)

## Package

```bash
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json` with the vendored
make.fun dossier builder. The same command writes the same bytes from any working directory.

## Layout

- `game/` the playable static site (`index.html`, ES modules, one stylesheet)
- `screenshots/` the three dossier captures, 1280x800
- `test/` the browser verification, scene capture, readability sheet and their evidence
- `main.ts` the entry packager; `serve.ts` the local static server

## Verification

```bash
node test/verify-final.mjs        # 27 browser checks (17 original + 10 stamina/pass)
node test/capture-scenes.mjs      # recaptures screenshots/ and test/scene-state.json
python3 test/readability-sheet.py # 768x480 judge sheet, 300px strip, 256x160 cell bars
```

MIT licensed. See `LICENSE`.
