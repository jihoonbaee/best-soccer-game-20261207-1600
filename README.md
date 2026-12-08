# Striker Cup II — Five-a-Side Football

A no-build, offline five-a-side football game for the browser: full pitch and goals, 5 v 5 AI,
passing with a visible receiver target, and per-player sprint stamina shown in a live STAMINA
meter.

[![make.fun](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/jihoonbaee/best-soccer-game-20261207-1600/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/jihoonbaee/best-soccer-game-20261207-1600/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

## How to play

- **Move** — `WASD` or the arrow keys.
- **Sprint** — hold `Shift`. Every player has their own stamina: sprinting drains it, standing off
  drains nothing and recovers it, and an empty bar removes the sprint. The controlled player's
  `STAMINA` meter sits top-left and warns `LOW - SLOW` below the threshold.
- **Shoot** — `Space` toward the mouse.
- **Pass** — left click. The intended receiver and the space the pass will travel to are marked in
  gold while you carry the ball.
- **Switch player** — `Tab` or `Q` (switching never refills the player you leave).
- **Pause** — `P` or `Escape`; `M` toggles sound.
- **Start / play again** — `Enter`, `Space`, or click the button.

The match is two minutes; the scoreboard shows the running clock, score and status. Full time
shows the final score and a Play Again button.

## Screenshots

![Live attack — ball carrier, visible pass target, STAMINA meter](screenshots/01-live.png)

![Goal — score already changed behind a compact GOAL banner](screenshots/02-goal.png)

![Full time — final score and Play Again](screenshots/03-fulltime.png)

![Low-stamina sprint — red STAMINA meter and sprint streaks](screenshots/04-sprint.png)

## Run it locally

Everything is static files in `game/`; no library, no build, no network request:

```sh
node serve.ts            # game/ on http://localhost:8080
```

Open <http://localhost:8080> in a desktop browser. Deterministic capture scenes are available with
`?scene=live`, `?scene=goal`, `?scene=fulltime` and `?scene=sprint`.

## Develop and verify

```sh
node test/verify-final.mjs       # full headless match + stamina/pass checks
node test/capture-scenes.mjs     # recapture the four 1280x800 PNGs
MAKEFUN_OUTPUT_DIR=out node main.ts
```

The entrypoint resolves paths from its own location, so it also runs from a foreign cwd. All 22
headless checks pass: the seventeen original entry-1 checks plus per-player stamina drain and
recovery, the low-stamina slowdown, switch-does-not-refill, and visible pass-target/receiver checks.

## License

MIT — see [LICENSE](LICENSE).
