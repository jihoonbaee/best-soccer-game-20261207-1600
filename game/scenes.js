// The demo scenes behind the screenshots: each one stages a real game state (scores, clock, ball,
// formation and stamina) and freezes the simulation, so a capture is the same frame every run.
import { FIELD } from './field.js';
import { PHASE } from './match.js';
import { placeBall } from './ball.js';
import { setPlayerAt, resetFormation } from './players.js';

function playerOf(state, team, role, number) {
  return state.teams[team].find((p) => p.role === role && p.number === number);
}

function put(state, team, role, number, x, y, fx, fy) {
  const p = playerOf(state, team, role, number);
  if (p) setPlayerAt(p, x, y, fx, fy);
  return p;
}

function resetScene(state) {
  resetFormation(state.teams);
  state.goalTeam = null;
  state.goalScorer = null;
  state.result = null;
  state.message = '';
  state.phase = PHASE.LIVE;
  state.demoFrozen = true;
  state.passTargetId = null;
  state.passPointer = null;
  state.passTimer = 0;
}

export function applyDemoScene(state, name) {
  resetScene(state);

  // The cover: a live home attack on the right goal, with the pass already picked out. Both goals,
  // both kits, the ball, score, clock and the sprint tank are all inside the frame.
  if (name === 'live' || name === 'cover') {
    state.clock = 64;
    state.score.home = 2;
    state.score.away = 1;
    state.shots.home = 7;
    state.shots.away = 4;
    state.possession = 'home';
    placeBall(state.ball, 846, 462);
    state.ball.vx = 120;
    state.ball.vy = -10;
    put(state, 'home', 'gk', 1, 128, 470, 1, 0);
    put(state, 'home', 'def', 4, 620, 322, 1, 0.2);
    put(state, 'home', 'def', 5, 568, 616, 1, -0.2);
    const carrier = put(state, 'home', 'mid', 8, 828, 466, 1, 0.05);
    const striker = put(state, 'home', 'fwd', 9, 1012, 402, 1, 0.25);
    put(state, 'away', 'gk', 1, 1160, 470, -1, 0);
    put(state, 'away', 'def', 4, 1094, 350, -1, 0.3);
    put(state, 'away', 'def', 5, 1112, 598, -1, -0.3);
    put(state, 'away', 'mid', 8, 958, 512, -1, 0.25);
    put(state, 'away', 'fwd', 9, 716, 330, -1, 0.2);
    state.controlledId = carrier.id;
    carrier.stamina = 64;
    striker.stamina = 88;
    state.passTargetId = striker.id;
    state.passPointer = { x: 1024, y: 404 };
    state.passTimer = 0.9;
    state.kickoffTeam = 'home';
    return;
  }

  // The goal: the ball is over the line, the score has already changed, the scoring side reacts,
  // and the compact banner sits in midfield so the goalmouth and scoreboard stay visible.
  if (name === 'goal') {
    state.clock = 67;
    state.score.home = 3;
    state.score.away = 1;
    state.shots.home = 8;
    state.shots.away = 4;
    state.phase = PHASE.GOAL;
    state.phaseTimer = 2.1;
    state.goalTeam = 'home';
    state.goalScorer = '#9 FORWARD';
    state.message = 'GOAL!';
    state.possession = 'home';
    state.demoFrozen = true;
    placeBall(state.ball, 1198, 468);
    state.ball.vx = -20;
    state.ball.vy = -3;
    put(state, 'home', 'gk', 1, 136, 470, 1, 0);
    put(state, 'home', 'def', 4, 742, 348, 1, 0.2);
    put(state, 'home', 'def', 5, 700, 612, 1, -0.2);
    put(state, 'home', 'mid', 8, 986, 540, 1, -0.3);
    const scorer = put(state, 'home', 'fwd', 9, 1078, 468, 1, -0.1);
    put(state, 'away', 'gk', 1, 1186, 448, -1, 0.3);
    put(state, 'away', 'def', 4, 1112, 372, -1, -0.2);
    put(state, 'away', 'def', 5, 1128, 566, -1, 0.2);
    put(state, 'away', 'mid', 8, 968, 300, -1, 0.2);
    put(state, 'away', 'fwd', 9, 822, 268, -1, 0.2);
    for (const p of state.teams.home) p.celebrate = 2.2;
    scorer.celebrate = 2.2;
    state.controlledId = scorer.id;
    scorer.stamina = 71;
    return;
  }

  // The optional build-up frame: the carrier has just released the through-ball and the receiver is
  // running into the space, so the pass target and the lane are both in shot at full size.
  if (name === 'buildup') {
    state.clock = 58;
    state.score.home = 1;
    state.score.away = 1;
    state.shots.home = 5;
    state.shots.away = 4;
    state.possession = 'home';
    placeBall(state.ball, 902, 392);
    state.ball.vx = 300;
    state.ball.vy = 38;
    put(state, 'home', 'gk', 1, 130, 470, 1, 0);
    put(state, 'home', 'def', 4, 596, 316, 1, 0.2);
    put(state, 'home', 'def', 5, 556, 612, 1, -0.2);
    const carrier = put(state, 'home', 'mid', 8, 874, 386, 1, 0.1);
    const runner = put(state, 'home', 'fwd', 9, 1028, 430, 1, 0.4);
    put(state, 'away', 'gk', 1, 1170, 470, -1, 0);
    put(state, 'away', 'def', 4, 1120, 356, -1, 0.2);
    put(state, 'away', 'def', 5, 1136, 592, -1, -0.2);
    put(state, 'away', 'mid', 8, 986, 344, -1, 0.2);
    put(state, 'away', 'fwd', 9, 742, 332, -1, 0.2);
    state.controlledId = carrier.id;
    carrier.stamina = 41;
    runner.stamina = 79;
    state.passTargetId = runner.id;
    state.passPointer = { x: 1072, y: 452 };
    state.passTimer = 0.9;
    return;
  }

  if (name === 'fulltime') {
    state.clock = 120;
    state.score.home = 3;
    state.score.away = 2;
    state.shots.home = 11;
    state.shots.away = 8;
    state.phase = PHASE.FULLTIME;
    state.result = 'home';
    state.message = 'FULL TIME';
    placeBall(state.ball, 258, 540);
    // The teams stand off either side of the result panel, so both kits and the ball stay at full
    // strength beside it: the panel covers x 320..960 and nothing readable sits under it.
    put(state, 'home', 'gk', 1, 118, 470, 1, 0);
    put(state, 'home', 'def', 4, 214, 322, 1, 0);
    put(state, 'home', 'def', 5, 196, 618, 1, 0);
    put(state, 'home', 'mid', 8, 286, 470, 1, 0);
    put(state, 'home', 'fwd', 9, 250, 716, 1, 0);
    put(state, 'away', 'gk', 1, 1172, 470, -1, 0);
    put(state, 'away', 'def', 4, 1070, 336, -1, 0);
    put(state, 'away', 'def', 5, 1090, 610, -1, 0);
    put(state, 'away', 'mid', 8, 1006, 470, -1, 0);
    put(state, 'away', 'fwd', 9, 1042, 716, -1, 0);
    return;
  }
}
