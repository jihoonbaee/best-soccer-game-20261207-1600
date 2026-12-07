# Striker Cup — Five-a-Side Football

A complete five-a-side soccer game in a plain canvas: a striped pitch with two
netted goals, Red Rockets vs Blue Bolts, a live scoreboard and match clock,
and a two-minute match that ends with a full-time result screen.

[![make.fun](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/jihoonbaee/best-soccer-game-20261207-1600/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/jihoonbaee/best-soccer-game-20261207-1600/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

## How to play

- **Move** — `WASD` or arrow keys. **Sprint** — hold `Shift`.
- **Shoot** — `Space`. **Pass** — click toward a teammate.
- **Switch player** — `Tab` or `Q`. **Pause** — `P` or `Escape`.
- **Start / play again** — `Enter` or click the button.

You control one red player (yellow ring); teammates find space, opponents
chase the ball and mark, and both keepers track the ball. Goals trigger a
celebration and a kickoff reset; throw-ins and goal kicks restart play when
the ball leaves the pitch. The match lasts two minutes — at full time the
result, score and shot count are shown with a Play Again button.

## Screenshots

![Cover — live match at 1-0, ball at the centre spot](screenshots/01-cover.png)

![Attack — red forward shooting at the blue goal at 1-1](screenshots/02-attack.png)

![Goal — celebration banner after the 2-1 goal](screenshots/03-goal.png)

![Full time — Red Rockets win 3-2](screenshots/04-fulltime.png)

## Run it

Open `game/index.html` in a desktop browser, or serve the folder with
`node serve.ts` and open http://localhost:8080. No build step, no network
requests, no external assets — the game is plain HTML, CSS and JavaScript
modules under `game/` (pitch, players, ball, AI, match flow, HUD, input and
sound, one file per job).
