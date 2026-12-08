import { FIELD } from './field.js';
import { PHASE } from './match.js';
import { placeBall } from './ball.js';
import { setPlayerAt, resetFormation } from './players.js';

function findScenePlayer(state, team, role, number) {
  return state.teams[team].find((p) => p.role === role && p.number === number);
}

function placeScenePlayer(state, team, role, number, x, y, fx, fy) {
  const p = findScenePlayer(state, team, role, number);
  if (p) setPlayerAt(p, x, y, fx, fy);
  return p;
}

function setSceneStamina(state, team, number, value) {
  const p = state.teams[team].find((player) => player.number === number);
  if (p) p.stamina = value;
  return p;
}

function seedBallTrail(ball, points) {
  ball.trail = points.map(([x, y]) => ({ x, y, a: 0.3 }));
}

export function applyDemoScene(state, name) {
  resetFormation(state.teams, true);
  state.goalTeam = null;
  state.goalScorer = null;
  state.result = null;
  state.message = '';
  state.phase = PHASE.LIVE;
  state.demoFrozen = true;
  state.demoTime = 2;
  state.passTarget = null;

  if (name === 'live') {
    state.clock = 71;
    state.score.home = 1;
    state.score.away = 0;
    state.shots.home = 6;
    state.shots.away = 3;
    state.possession = 'home';
    placeBall(state.ball, 786, 452);
    state.ball.vx = 34;
    state.ball.vy = -6;
    seedBallTrail(state.ball, [[768, 456], [750, 460], [730, 462]]);
    placeScenePlayer(state, 'home', 'gk', 1, 120, 470, 1, 0);
    placeScenePlayer(state, 'home', 'def', 4, 520, 336, 1, 0.1);
    placeScenePlayer(state, 'home', 'def', 5, 470, 604, 1, -0.1);
    placeScenePlayer(state, 'away', 'gk', 1, 1162, 470, -1, 0);
    placeScenePlayer(state, 'away', 'def', 4, 1038, 524, -1, 0.2);
    placeScenePlayer(state, 'away', 'def', 5, 1064, 348, -1, -0.2);
    placeScenePlayer(state, 'away', 'mid', 8, 862, 300, -1, 0.2);
    placeScenePlayer(state, 'away', 'fwd', 9, 962, 560, -1, -0.3);
    const carrier = placeScenePlayer(state, 'home', 'mid', 8, 748, 468, 1, 0.2);
    const receiver = placeScenePlayer(state, 'home', 'fwd', 9, 918, 404, 1, -0.1);
    setSceneStamina(state, 'home', 8, 67);
    setSceneStamina(state, 'home', 9, 88);
    state.passTarget = { id: receiver.id, x: 992, y: 386 };
    state.controlledId = carrier.id;
    state.kickoffTeam = 'home';
    return;
  }

  if (name === 'goal') {
    state.clock = 74;
    state.score.home = 2;
    state.score.away = 1;
    state.shots.home = 8;
    state.shots.away = 4;
    state.phase = PHASE.GOAL;
    state.phaseTimer = 2.1;
    state.goalTeam = 'home';
    state.goalScorer = '#9 FORWARD';
    state.message = 'GOAL!';
    state.possession = 'home';
    placeBall(state.ball, 1204, 468);
    state.ball.vx = -26;
    state.ball.vy = -4;
    seedBallTrail(state.ball, [[1192, 474], [1174, 480], [1152, 486], [1128, 490]]);
    placeScenePlayer(state, 'home', 'gk', 1, 132, 470, 1, 0);
    placeScenePlayer(state, 'home', 'def', 4, 720, 344, 1, 0);
    placeScenePlayer(state, 'home', 'def', 5, 680, 604, 1, 0);
    placeScenePlayer(state, 'home', 'mid', 8, 996, 548, 1, -0.4);
    placeScenePlayer(state, 'away', 'gk', 1, 1178, 452, -1, 0.4);
    placeScenePlayer(state, 'away', 'def', 4, 1106, 372, -1, -0.2);
    placeScenePlayer(state, 'away', 'def', 5, 1122, 560, -1, 0.2);
    placeScenePlayer(state, 'away', 'mid', 8, 982, 300, -1, 0.2);
    placeScenePlayer(state, 'away', 'fwd', 9, 848, 262, -1, 0.2);
    const scorer = placeScenePlayer(state, 'home', 'fwd', 9, 1074, 460, 1, -0.2);
    setSceneStamina(state, 'home', 9, 46);
    state.controlledId = scorer.id;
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
    placeBall(state.ball, FIELD.midX, FIELD.midY);
    placeScenePlayer(state, 'home', 'gk', 1, 136, 470, 1, 0);
    placeScenePlayer(state, 'home', 'def', 4, 340, 360, 1, 0);
    placeScenePlayer(state, 'home', 'def', 5, 322, 586, 1, 0);
    placeScenePlayer(state, 'home', 'mid', 8, 540, 430, 1, 0);
    placeScenePlayer(state, 'home', 'fwd', 9, 700, 498, 1, 0);
    placeScenePlayer(state, 'away', 'gk', 1, 1152, 470, -1, 0);
    placeScenePlayer(state, 'away', 'def', 4, 940, 372, -1, 0);
    placeScenePlayer(state, 'away', 'def', 5, 956, 582, -1, 0);
    placeScenePlayer(state, 'away', 'mid', 8, 760, 500, -1, 0);
    placeScenePlayer(state, 'away', 'fwd', 9, 610, 430, -1, 0);
    return;
  }

  if (name === 'sprint') {
    state.clock = 93;
    state.score.home = 2;
    state.score.away = 1;
    state.shots.home = 9;
    state.shots.away = 6;
    state.possession = 'home';
    placeBall(state.ball, 638, 470);
    state.ball.vx = 120;
    state.ball.vy = 0;
    seedBallTrail(state.ball, [[604, 472], [574, 476], [544, 480], [514, 482]]);
    placeScenePlayer(state, 'home', 'gk', 1, 128, 470, 1, 0);
    placeScenePlayer(state, 'home', 'def', 4, 420, 336, 1, 0.1);
    placeScenePlayer(state, 'home', 'def', 5, 372, 600, 1, -0.1);
    placeScenePlayer(state, 'away', 'gk', 1, 1160, 470, -1, 0);
    placeScenePlayer(state, 'away', 'def', 4, 872, 344, -1, 0.2);
    placeScenePlayer(state, 'away', 'def', 5, 900, 590, -1, -0.2);
    placeScenePlayer(state, 'away', 'mid', 8, 760, 404, -1, 0.2);
    placeScenePlayer(state, 'away', 'fwd', 9, 806, 536, -1, -0.2);
    const sprinter = placeScenePlayer(state, 'home', 'mid', 8, 572, 472, 1, 0);
    const support = placeScenePlayer(state, 'home', 'fwd', 9, 650, 392, 1, 0);
    setSceneStamina(state, 'home', 8, 12);
    setSceneStamina(state, 'home', 9, 74);
    sprinter.sprinting = true;
    state.passTarget = { id: support.id, x: 726, y: 376 };
    state.controlledId = sprinter.id;
    state.kickoffTeam = 'home';
    return;
  }
}
