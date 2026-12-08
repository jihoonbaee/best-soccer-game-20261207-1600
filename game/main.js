import { createInput } from './input.js';
import { drawPitch, drawGoals, VIEW, FIELD } from './field.js';
import { drawPlayer } from './players.js';
import { drawBall } from './ball.js';
import {
  drawScoreboard,
  drawStaminaMeter,
  drawPassTarget,
  drawMatchMessage,
  drawGoalBanner,
  drawMenu,
  drawPaused,
  drawFullTime,
  pointInRect,
  START_BUTTON,
  REPLAY_BUTTON,
} from './hud.js';
import { createGame, startMatch, updateMatch, togglePause, PHASE } from './match.js';
import { applyDemoScene } from './scenes.js';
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
  if (state.demoFrozen) time = state.demoTime ?? 0;
  drawPitch(ctx);
  drawGoals(ctx);

  const players = [...state.teams.home, ...state.teams.away].sort((a, b) => a.y - b.y);
  for (const p of players) drawPlayer(ctx, p, p.id === state.controlledId, time);

  drawPassTarget(ctx, state);
  drawBall(ctx, state.ball);

  drawScoreboard(ctx, state);
  drawStaminaMeter(ctx, state);
  drawMatchMessage(ctx, state);
  drawGoalBanner(ctx, state, time);
  drawPaused(ctx, state);
  drawMenu(ctx, state, time, input.pointer);
  drawFullTime(ctx, state, time, input.pointer);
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
  simulateInput: (seconds, spec = {}) => {
    const pointer = {
      x: spec.pointerX ?? FIELD.midX,
      y: spec.pointerY ?? FIELD.midY,
      inside: true,
      down: false,
      clicked: false,
    };
    const dummy = {
      axis: () => spec.axis || { x: 0, y: 0 },
      sprinting: () => Boolean(spec.sprint),
      wasPressed: () => false,
      pointer,
    };
    let elapsed = 0;
    let first = true;
    const step = 1 / 60;
    while (elapsed < seconds && state.phase !== PHASE.FULLTIME) {
      pointer.clicked = Boolean(spec.click && first);
      updateMatch(state, dummy, step);
      first = false;
      elapsed += step;
    }
    return { phase: state.phase, clock: state.clock, stamina: state.teams.home.map((p) => Math.round(p.stamina)), passTarget: state.passTarget };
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
