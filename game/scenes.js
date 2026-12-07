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

function seedTrail(ball, points) {
  ball.trail = points.map(([x, y]) => ({ x, y, a: 0.3 }));
}

export function applyDemoScene(state, name) {
  resetFormation(state.teams);
  state.goalTeam = null;
  state.goalScorer = null;
  state.result = null;
  state.message = '';
  state.phase = PHASE.LIVE;
  state.demoFrozen = true;

  if (name === 'cover') {
    state.clock = 47;
    state.score.home = 1;
    state.score.away = 0;
    state.shots.home = 4;
    state.shots.away = 2;
    state.possession = 'home';
    placeBall(state.ball, 651, 459);
    seedTrail(state.ball, [[632, 462], [616, 464]]);
    put(state, 'home', 'gk', 1, 120, 470, 1, 0);
    put(state, 'home', 'def', 4, 318, 350, 1, 0.2);
    put(state, 'home', 'def', 5, 296, 588, 1, -0.2);
    put(state, 'home', 'mid', 8, 492, 452, 1, 0.1);
    const striker = put(state, 'home', 'fwd', 9, 596, 450, 1, 0.3);
    put(state, 'away', 'gk', 1, 1162, 470, -1, 0);
    put(state, 'away', 'def', 4, 966, 344, -1, 0.3);
    put(state, 'away', 'def', 5, 986, 596, -1, -0.3);
    put(state, 'away', 'mid', 8, 792, 394, -1, 0.2);
    put(state, 'away', 'fwd', 9, 682, 506, -1, -0.4);
    state.controlledId = striker.id;
    state.kickoffTeam = 'home';
    return;
  }

  if (name === 'attack') {
    state.clock = 71;
    state.score.home = 1;
    state.score.away = 1;
    state.shots.home = 6;
    state.shots.away = 4;
    state.possession = 'home';
    placeBall(state.ball, 1038, 436);
    state.ball.vx = 180;
    state.ball.vy = -16;
    seedTrail(state.ball, [[1008, 444], [980, 452], [954, 458], [930, 462]]);
    put(state, 'home', 'gk', 1, 122, 470, 1, 0);
    put(state, 'home', 'def', 4, 770, 330, 1, 0);
    put(state, 'home', 'def', 5, 706, 604, 1, 0);
    put(state, 'home', 'mid', 8, 916, 512, 1, 0.4);
    const striker = put(state, 'home', 'fwd', 9, 1000, 414, 1, 0.2);
    put(state, 'away', 'gk', 1, 1166, 454, -1, 0.2);
    put(state, 'away', 'def', 4, 1084, 378, -1, 0.3);
    put(state, 'away', 'def', 5, 1088, 536, -1, -0.3);
    put(state, 'away', 'mid', 8, 966, 300, -1, 0.4);
    put(state, 'away', 'fwd', 9, 842, 262, -1, 0.2);
    state.controlledId = striker.id;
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
    seedTrail(state.ball, [[1192, 474], [1174, 480], [1152, 486], [1128, 490]]);
    put(state, 'home', 'gk', 1, 132, 470, 1, 0);
    put(state, 'home', 'def', 4, 720, 344, 1, 0);
    put(state, 'home', 'def', 5, 680, 604, 1, 0);
    put(state, 'home', 'mid', 8, 996, 548, 1, -0.4);
    put(state, 'home', 'fwd', 9, 1074, 460, 1, -0.2);
    put(state, 'away', 'gk', 1, 1178, 452, -1, 0.4);
    put(state, 'away', 'def', 4, 1106, 372, -1, -0.2);
    put(state, 'away', 'def', 5, 1122, 560, -1, 0.2);
    put(state, 'away', 'mid', 8, 982, 300, -1, 0.2);
    put(state, 'away', 'fwd', 9, 848, 262, -1, 0.2);
    state.controlledId = state.teams.home[4].id;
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
    put(state, 'home', 'gk', 1, 136, 470, 1, 0);
    put(state, 'home', 'def', 4, 340, 360, 1, 0);
    put(state, 'home', 'def', 5, 322, 586, 1, 0);
    put(state, 'home', 'mid', 8, 540, 430, 1, 0);
    put(state, 'home', 'fwd', 9, 700, 498, 1, 0);
    put(state, 'away', 'gk', 1, 1152, 470, -1, 0);
    put(state, 'away', 'def', 4, 940, 372, -1, 0);
    put(state, 'away', 'def', 5, 956, 582, -1, 0);
    put(state, 'away', 'mid', 8, 760, 500, -1, 0);
    put(state, 'away', 'fwd', 9, 610, 430, -1, 0);
    return;
  }
}
