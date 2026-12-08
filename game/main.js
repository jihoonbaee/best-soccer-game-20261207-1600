import { createInput } from './input.js';
import { drawPitch, drawGoals, VIEW, FIELD } from './field.js';
import { drawPlayer } from './players.js';
import { drawBall } from './ball.js';
import {
  drawScoreboard,
  drawStaminaMeter,
  drawMatchMessage,
  drawGoalBanner,
  drawControlHint,
  drawMenu,
  drawPaused,
  drawFullTime,
  pointInRect,
  START_BUTTON,
  REPLAY_BUTTON,
} from './hud.js';
import { createGame, startMatch, updateMatch, togglePause, PHASE } from './match.js';
import { applyDemoScene } from './scenes.js';
import { drawPassIndicator } from './passing.js';
import { unlockAudio, toggleSound } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d', { alpha: false });
const input = createInput(canvas);
const state = createGame();

canvas.width = VIEW.width;
canvas.height = VIEW.height;
ctx.imageSmoothingEnabled = true;

const params = new URLSearchParams(window.location.search);
const scene = params.get('scene');
if (scene) {
  startMatch(state);
  applyDemoScene(state, scene);
} else if (params.get('autostart') === '1') {
  startMatch(state);
}

function beginFromMenu() {
  unlockAudio();
  startMatch(state);
}

function replay() {
  unlockAudio();
  startMatch(state);
}

function handleOverlayInput() {
  const pressed = input.pressed;

  if (pressed.has('KeyM')) {
    toggleSound();
  }

  if (state.phase === PHASE.MENU) {
    const start = pressed.has('Enter') || pressed.has('Space') || (input.pointer.clicked && pointInRect(input.pointer, START_BUTTON));
    if (start) beginFromMenu();
    return;
  }

  if (state.phase === PHASE.FULLTIME) {
    const again = pressed.has('Enter') || pressed.has('Space') || (input.pointer.clicked && pointInRect(input.pointer, REPLAY_BUTTON));
    if (again) replay();
    return;
  }

  if (pressed.has('KeyP') || pressed.has('Escape')) {
    togglePause(state);
  }
}

const STEP = 1 / 60;
const MAX_FRAME = 0.25;
const idleInput = {
  axis: () => input.axis(),
  sprinting: () => input.sprinting(),
  wasPressed: () => false,
  pointer: { x: 0, y: 0, inside: false, down: false, clicked: false },
};

let last = performance.now();
let accumulator = 0;

function frame(now) {
  const elapsed = Math.min(MAX_FRAME, Math.max(0, (now - last) / 1000));
  last = now;
  accumulator += elapsed;

  handleOverlayInput();
  let firstStep = true;
  while (accumulator >= STEP) {
    updateMatch(state, firstStep ? input : idleInput, STEP);
    accumulator -= STEP;
    firstStep = false;
  }
  render(now / 1000);
  input.endFrame();

  requestAnimationFrame(frame);
}

function render(time) {
  drawPitch(ctx);
  drawGoals(ctx);

  const players = [...state.teams.home, ...state.teams.away].sort((a, b) => a.y - b.y);
  for (const p of players) drawPlayer(ctx, p, p.id === state.controlledId, time);

  drawPassIndicator(ctx, state, time);
  // At full time the result scrim dims the pitch; the ball is still on it, so it is drawn after
  // that scrim to stay a crisp white disc. Everywhere else it sits under the HUD as usual.
  if (state.phase !== 'fulltime') drawBall(ctx, state.ball);

  drawScoreboard(ctx, state);
  drawStaminaMeter(ctx, state);
  drawMatchMessage(ctx, state);
  drawGoalBanner(ctx, state, time);
  drawControlHint(ctx, state);
  drawPaused(ctx, state);
  drawMenu(ctx, state, time, input.pointer);
  drawFullTime(ctx, state, time, input.pointer);
  if (state.phase === 'fulltime') drawBall(ctx, state.ball);
}

window.__striker = {
  state,
  input,
  startMatch: () => startMatch(state),
  applyDemoScene: (name) => applyDemoScene(state, name),
  goalFor: (team) => {
    const ball = state.ball;
    ball.x = team === 'home' ? VIEW.width - 76 : 76;
    ball.y = 470;
    ball.vx = team === 'home' ? 900 : -900;
    ball.vy = 0;
    ball.lastTouch = team;
    state.phase = PHASE.LIVE;
  },
  endMatchNow: () => {
    state.clock = 119.99;
  },
  simulate: (seconds) => {
    const dummy = {
      axis: () => ({ x: 0, y: 0 }),
      sprinting: () => false,
      wasPressed: () => false,
      pointer: { x: FIELD.midX, y: FIELD.midY, clicked: false, inside: false },
    };
    let elapsed = 0;
    const step = 1 / 60;
    while (elapsed < seconds && state.phase !== PHASE.FULLTIME) {
      updateMatch(state, dummy, step);
      elapsed += step;
    }
    return { phase: state.phase, clock: state.clock, score: { ...state.score }, shots: { ...state.shots } };
  },
};

requestAnimationFrame(frame);
