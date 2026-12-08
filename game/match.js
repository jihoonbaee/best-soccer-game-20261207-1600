import { FIELD, GOAL } from './field.js';
import {
  createTeams,
  resetFormation,
  nearestPlayer,
  steerPlayer,
  setPlayerAt,
  playerSpeedFor,
  updatePlayerStamina,
} from './players.js';
import { createBall, placeBall, updateBall, collideBallWithPlayers, kickBall, ballSpeed } from './ball.js';
import { updateAI } from './ai.js';
import { playKick, playWhistle, playGoal, playFullTime } from './audio.js';
import { pickPassReceiver, passLeadPoint } from './passing.js';

export const MATCH_SECONDS = 120;

export const PHASE = {
  MENU: 'menu',
  KICKOFF: 'kickoff',
  LIVE: 'live',
  GOAL: 'goal',
  RESTART: 'restart',
  PAUSED: 'paused',
  FULLTIME: 'fulltime',
};

export function createGame() {
  const teams = createTeams();
  const state = {
    phase: PHASE.MENU,
    clock: 0,
    score: { home: 0, away: 0 },
    shots: { home: 0, away: 0 },
    teams,
    ball: createBall(),
    controlledId: teams.home[4].id,
    phaseTimer: 0,
    message: '',
    goalTeam: null,
    goalScorer: null,
    result: null,
    possession: 'home',
    possessionTimer: 0,
    kickoffTeam: 'home',
    time: 0,
    demoFrozen: false,
    lastRestart: null,
    passTargetId: null,
    passPointer: null,
    passTimer: 0,
    onKick(info) {
      if (info.shot) state.shots[info.team] += 1;
      playKick(info.power / 700);
    },
  };
  return state;
}

export function startMatch(state) {
  state.clock = 0;
  state.score.home = 0;
  state.score.away = 0;
  state.shots.home = 0;
  state.shots.away = 0;
  state.phase = PHASE.KICKOFF;
  state.phaseTimer = 1.5;
  state.message = 'KICK OFF';
  state.goalTeam = null;
  state.goalScorer = null;
  state.result = null;
  state.possession = 'home';
  state.possessionTimer = 0;
  state.kickoffTeam = 'home';
  state.lastRestart = null;
  state.passTargetId = null;
  state.passPointer = null;
  state.passTimer = 0;
  state.time = 0;
  resetFormation(state.teams);
  placeBall(state.ball, FIELD.midX, FIELD.midY);
  state.controlledId = state.teams.home[4].id;
  playWhistle();
}

export function beginKickoff(state, kickoffTeam, delay = 1.3) {
  resetFormation(state.teams);
  placeBall(state.ball, FIELD.midX, FIELD.midY);
  state.phase = PHASE.KICKOFF;
  state.phaseTimer = delay;
  state.message = 'KICK OFF';
  state.kickoffTeam = kickoffTeam || 'home';
  state.possession = state.kickoffTeam;
  state.possessionTimer = 0;
  state.controlledId = state.teams.home[4].id;
}

export function togglePause(state) {
  if (state.phase === PHASE.PAUSED) {
    state.phase = state.pausedFrom || PHASE.LIVE;
    state.pausedFrom = null;
  } else if (state.phase === PHASE.LIVE || state.phase === PHASE.KICKOFF || state.phase === PHASE.RESTART || state.phase === PHASE.GOAL) {
    state.pausedFrom = state.phase;
    state.phase = PHASE.PAUSED;
  }
}

export function switchControlledPlayer(state) {
  if (state.phase !== PHASE.LIVE && state.phase !== PHASE.KICKOFF) return null;
  const candidates = state.teams.home
    .filter((p) => p.role !== 'gk')
    .sort((a, b) => Math.hypot(a.x - state.ball.x, a.y - state.ball.y) - Math.hypot(b.x - state.ball.x, b.y - state.ball.y));
  const currentIndex = candidates.findIndex((p) => p.id === state.controlledId);
  const next = candidates[(currentIndex + 1) % candidates.length];
  if (next) {
    state.controlledId = next.id;
    if (state.onSwitch) state.onSwitch(next);
  }
  return next;
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function updatePossession(state, dt) {
  const home = nearestPlayer(state.teams.home, state.ball.x, state.ball.y);
  const away = nearestPlayer(state.teams.away, state.ball.x, state.ball.y);
  const dh = home ? distance(home, state.ball) : Infinity;
  const da = away ? distance(away, state.ball) : Infinity;
  if (Math.min(dh, da) < 78) {
    state.possession = dh < da ? 'home' : 'away';
    state.possessionTimer = 0;
  } else {
    state.possessionTimer += dt;
  }
}

function updateControlledPlayer(state, input, dt) {
  const p = state.teams.home.find((player) => player.id === state.controlledId);
  if (!p) return;

  const axis = input.axis();
  const wantsSprint = input.sprinting();
  const moving = Math.hypot(axis.x, axis.y) > 0.01;
  updatePlayerStamina(p, wantsSprint, moving, dt);
  const speed = playerSpeedFor(p, wantsSprint);
  steerPlayer(p, axis.x, axis.y, speed, dt);
  p.kickCooldown = Math.max(0, p.kickCooldown - dt);

  // The pass target lives for a short beat after the kick, so its lane stays on screen while
  // the ball travels; then it clears itself. Holding the target only while the ball is under
  // the passer's boots would blink it off the moment the pass left.
  state.passTimer = Math.max(0, state.passTimer - dt);
  if (state.passTimer <= 0) {
    state.passTargetId = null;
    state.passPointer = null;
  }

  const nearBall = distance(p, state.ball) < p.radius + state.ball.radius + 15;
  if (!nearBall || p.kickCooldown > 0) return;

  const wantsShot = input.wasPressed('Space');
  const wantsPass = input.pointer.clicked;

  let aimX = input.pointer.x;
  let aimY = input.pointer.y;
  if (!input.pointer.inside) {
    aimX = FIELD.right;
    aimY = FIELD.midY + (Math.random() - 0.5) * 60;
  }

  if (!wantsShot && !wantsPass) return;

  const power = wantsShot ? 760 : 540;
  const aimingAtGoal = aimX > state.ball.x + 120 && aimY > FIELD.midY - GOAL.halfMouth - 50 && aimY < FIELD.midY + GOAL.halfMouth + 50;

  if (wantsPass) {
    const target = pickPassReceiver(state, p, aimX, aimY);
    state.passTargetId = target ? target.id : null;
    state.passPointer = { x: aimX, y: aimY };
    if (target) {
      // Pass to where the receiver will be, not to where they stand: the ball leads the run.
      const lead = passLeadPoint(target);
      aimX = lead.x;
      aimY = lead.y;
      state.passTimer = 0.9;
    }
  }
  kickBall(state.ball, aimX - p.x, aimY - p.y, power, p);
  p.kickCooldown = wantsShot ? 0.5 : 0.3;
  if (state.onKick) state.onKick({ team: 'home', shot: wantsShot && aimingAtGoal, power });
}

/** The ball has reached the intended receiver: the pass indicator clears. */
export function completePassIfReceived(state) {
  if (!state.passTargetId) return;
  const target = state.teams.home.find((p) => p.id === state.passTargetId);
  if (!target) {
    state.passTargetId = null;
    return;
  }
  if (state.ball.lastToucher && state.ball.lastToucher.id === target.id) {
    state.passTargetId = null;
    state.passPointer = null;
    state.passTimer = 0;
  }
}

function scoreGoal(state, team) {
  state.score[team] += 1;
  state.phase = PHASE.GOAL;
  state.phaseTimer = 2.8;
  state.goalTeam = team;
  const scorer = state.ball.lastToucher && state.ball.lastToucher.team === team
    ? state.ball.lastToucher
    : nearestPlayer(state.teams[team], state.ball.x, state.ball.y);
  state.goalScorer = scorer ? `#${scorer.number} ${scorer.role === 'gk' ? 'KEEPER' : scorer.role.toUpperCase()}` : '';
  state.message = 'GOAL!';
  state.ball.vx *= 0.2;
  state.ball.vy *= 0.2;
  // The one-frame reaction: the scoring side throws its arms up and bounces together.
  for (const p of state.teams[team]) p.celebrate = 2.4;
  state.passTargetId = null;
  playGoal();
}

export function endMatch(state) {
  state.phase = PHASE.FULLTIME;
  state.clock = MATCH_SECONDS;
  state.message = 'FULL TIME';
  state.result = state.score.home > state.score.away ? 'home' : state.score.home < state.score.away ? 'away' : 'draw';
  playFullTime();
}

function awardRestart(state, type, team, x, y) {
  placeBall(state.ball, x, y);
  state.ball.lastTouch = team;
  state.phase = PHASE.RESTART;
  state.phaseTimer = 1.0;
  state.message = type;
  state.lastRestart = { type, team };
  state.possession = team;
  state.possessionTimer = 0;

  const taker = nearestPlayer(state.teams[team], x, y, (p) => p.role !== 'gk') || nearestPlayer(state.teams[team], x, y);
  const intoFieldX = x < FIELD.midX ? 1 : -1;
  if (taker) {
    if (type === 'GOAL KICK') {
      const keeper = state.teams[team].find((p) => p.role === 'gk');
      if (keeper) setPlayerAt(keeper, x - intoFieldX * 24, y, intoFieldX, 0);
      setPlayerAt(taker, x + intoFieldX * 34, y + 24, intoFieldX, 0);
    } else {
      const intoFieldY = y < FIELD.midY ? 1 : -1;
      setPlayerAt(taker, x, y - intoFieldY * 20, 0, intoFieldY);
    }
  }
  playWhistle();
}

function checkGoalAndOut(state) {
  const b = state.ball;
  const mouth = Math.abs(b.y - FIELD.midY) < GOAL.halfMouth - 2;

  if (b.x < FIELD.left - b.radius && mouth) {
    scoreGoal(state, 'away');
    return true;
  }
  if (b.x > FIELD.right + b.radius && mouth) {
    scoreGoal(state, 'home');
    return true;
  }

  if (b.y < FIELD.top + b.radius || b.y > FIELD.bottom - b.radius) {
    const team = b.lastTouch === 'home' ? 'away' : 'home';
    const y = b.y < FIELD.top ? FIELD.top + 28 : FIELD.bottom - 28;
    const x = Math.max(FIELD.left + 80, Math.min(FIELD.right - 80, b.x));
    awardRestart(state, 'THROW-IN', team, x, y);
    return true;
  }

  if (b.x < FIELD.left - b.radius || b.x > FIELD.right + b.radius) {
    const team = b.x < FIELD.left - b.radius ? 'home' : 'away';
    const x = b.x < FIELD.left - b.radius ? FIELD.left + areaSpot() : FIELD.right - areaSpot();
    const y = FIELD.midY + (b.y < FIELD.midY ? -46 : 46);
    awardRestart(state, 'GOAL KICK', team, x, y);
    return true;
  }
  return false;
}

function areaSpot() {
  return 64;
}

function nudgeFromRestart(state) {
  const b = state.ball;
  const dx = FIELD.midX - b.x;
  const dy = FIELD.midY - b.y;
  const len = Math.hypot(dx, dy) || 1;
  b.vx = (dx / len) * 130;
  b.vy = (dy / len) * 130;
}

export function updateMatch(state, input, dt) {
  state.time += dt;
  if (state.demoFrozen) return;

  switch (state.phase) {
    case PHASE.MENU:
    case PHASE.FULLTIME:
    case PHASE.PAUSED:
      return;

    case PHASE.KICKOFF: {
      state.phaseTimer -= dt;
      if (state.phaseTimer <= 0) {
        state.phase = PHASE.LIVE;
        state.message = '';
      }
      return;
    }

    case PHASE.RESTART: {
      state.phaseTimer -= dt;
      if (state.phaseTimer <= 0) {
        state.phase = PHASE.LIVE;
        state.message = '';
        nudgeFromRestart(state);
      }
      return;
    }

    case PHASE.GOAL: {
      state.phaseTimer -= dt;
      if (state.phaseTimer <= 0) {
        const conceding = state.goalTeam === 'home' ? 'away' : 'home';
        beginKickoff(state, conceding, 1.35);
      }
      return;
    }

    case PHASE.LIVE: {
      state.clock = Math.min(MATCH_SECONDS, state.clock + dt);

      if (input.wasPressed('Tab') || input.wasPressed('KeyQ')) switchControlledPlayer(state);
      if (input.wasPressed('KeyM')) {
        if (state.onToggleSound) state.onToggleSound();
      }

      updateControlledPlayer(state, input, dt);
      updateAI(state, dt);
      updatePossession(state, dt);

      const everyone = [...state.teams.home, ...state.teams.away];
      collideBallWithPlayers(state.ball, everyone);
      updateBall(state.ball, dt);
      completePassIfReceived(state);

      if (state.onAfterPhysics) state.onAfterPhysics();

      if (checkGoalAndOut(state)) return;
      if (state.clock >= MATCH_SECONDS) endMatch(state);
      return;
    }

    default:
      return;
  }
}

export function kickoffNudge(state) {
  if (state.phase !== PHASE.LIVE) return;
  const team = state.kickoffTeam;
  const forward = state.teams[team].find((p) => p.role === 'fwd');
  if (forward && ballSpeed(state.ball) < 10) {
    const dir = team === 'home' ? 1 : -1;
    kickBall(state.ball, dir, (Math.random() - 0.5) * 0.2, 260, forward);
  }
}
