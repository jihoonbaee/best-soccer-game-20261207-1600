import { FIELD, GOAL, TEAMS } from './field.js';
import { kickBall } from './ball.js';
import { nearestPlayer, steerPlayer } from './players.js';

const clampToPitch = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function ownGoalX(team) {
  return team === 'home' ? FIELD.left : FIELD.right;
}

function targetGoalX(team) {
  return team === 'home' ? FIELD.right : FIELD.left;
}

function attackDirection(team) {
  return TEAMS[team].attack;
}

function kickToward(state, player, tx, ty, power, isShot) {
  const dx = tx - player.x;
  const dy = ty - player.y;
  kickBall(state.ball, dx, dy, power, player);
  player.kickCooldown = isShot ? 1.25 : 0.8 + Math.random() * 0.5;
  if (state.onKick) state.onKick({ team: player.team, shot: isShot, power });
}

function pickPassTarget(state, player) {
  const dir = attackDirection(player.team);
  let best = null;
  let bestScore = -Infinity;
  for (const mate of state.teams[player.team]) {
    if (mate === player || mate.role === 'gk') continue;
    const ahead = (mate.x - player.x) * dir;
    const dist = Math.hypot(mate.x - player.x, mate.y - player.y);
    if (dist < 70 || dist > 470) continue;
    const score = ahead * 0.8 - dist * 0.25 - Math.abs(mate.y - player.y) * 0.15;
    if (score > bestScore) {
      bestScore = score;
      best = mate;
    }
  }
  return best;
}

export function aiFindSpace(player, state) {
  const ball = state.ball;
  const dir = attackDirection(player.team);
  const possession = state.possession;
  let tx;
  let ty;

  if (player.role === 'fwd') {
    tx = ball.x + dir * 105;
    ty = ball.y + (player.homeY - FIELD.midY) * 0.55;
    if (possession !== player.team) {
      tx = ball.x + dir * 58;
      ty = ball.y + (player.homeY - FIELD.midY) * 0.35;
    }
  } else if (player.role === 'mid') {
    tx = ball.x + dir * 40;
    ty = ball.y + (player.homeY - FIELD.midY) * 0.5;
    if (possession === player.team) {
      tx = ball.x + dir * 120;
      ty = ball.y + (player.homeY - FIELD.midY) * 0.72;
    }
  } else {
    const guardX = ownGoalX(player.team) + dir * 250;
    tx = guardX + (ball.x - FIELD.midX) * 0.22;
    ty = ball.y * 0.45 + player.homeY * 0.55;
  }

  const minX = FIELD.left + (player.team === 'home' ? 90 : 230);
  const maxX = FIELD.right - (player.team === 'home' ? 230 : 90);
  return {
    x: clampToPitch(tx, minX, maxX),
    y: clampToPitch(ty, FIELD.top + 60, FIELD.bottom - 60),
  };
}

export function aiGoalkeeper(player, state, dt) {
  const ball = state.ball;
  const team = player.team;
  const lineX = team === 'home' ? FIELD.left + 42 : FIELD.right - 42;
  const ballNear = Math.abs(ball.x - ownGoalX(team)) < 205;

  let tx = lineX;
  let ty = clampToPitch(ball.y, FIELD.midY - GOAL.halfMouth + 20, FIELD.midY + GOAL.halfMouth - 20);

  if (ballNear) {
    const rush = team === 'home'
      ? clampToPitch(ball.x - 28, FIELD.left + 26, FIELD.left + 138)
      : clampToPitch(ball.x + 28, FIELD.right - 138, FIELD.right - 26);
    tx = rush;
    ty = clampToPitch(ball.y, FIELD.midY - GOAL.halfMouth - 6, FIELD.midY + GOAL.halfMouth + 6);
  }

  const dx = tx - player.x;
  const dy = ty - player.y;
  const dist = Math.hypot(dx, dy);
  const speed = ballNear ? 150 : 118;
  if (dist > 5) steerPlayer(player, dx, dy, Math.min(speed, dist * 5 + 40), dt);
  else steerPlayer(player, 0, 0, 0, dt);

  if (player.kickCooldown <= 0) {
    const d = Math.hypot(ball.x - player.x, ball.y - player.y);
    if (d < player.radius + ball.radius + 8) {
      const mate = pickPassTarget(state, player);
      if (mate && Math.random() < 0.6) {
        kickToward(state, player, mate.x + attackDirection(team) * 45, mate.y, 540, false);
      } else {
        const aimX = FIELD.midX + attackDirection(team) * 260;
        kickToward(state, player, aimX, clampToPitch(ball.y, FIELD.top + 80, FIELD.bottom - 80), 690, false);
      }
    }
  }
}

function chooseShotY(state, team) {
  const opponent = team === 'home' ? 'away' : 'home';
  const keeper = state.teams[opponent].find((p) => p.role === 'gk');
  const spread = GOAL.halfMouth * 0.78;
  if (!keeper) return FIELD.midY + (Math.random() - 0.5) * spread;
  if (Math.abs(keeper.y - FIELD.midY) < 16) {
    return FIELD.midY + (Math.random() < 0.5 ? -spread : spread);
  }
  return FIELD.midY + (keeper.y > FIELD.midY ? -spread : spread) * (0.75 + Math.random() * 0.35);
}

export function aiChaseBall(player, state, dt) {
  const ball = state.ball;
  const dir = attackDirection(player.team);
  const distToBall = Math.hypot(ball.x - player.x, ball.y - player.y);
  const goalX = targetGoalX(player.team);
  const aheadOfBall = (player.x - ball.x) * dir > 2;
  let tx;
  let ty;

  if (aheadOfBall && distToBall < 130) {
    tx = ball.x - dir * 42;
    ty = ball.y;
  } else {
    tx = ball.x + dir * 16;
    ty = ball.y + (player.homeY - FIELD.midY) * 0.04;
  }

  const speed = player.role === 'fwd' ? 208 : 198;
  steerPlayer(player, tx - player.x, ty - player.y, speed, dt);

  if (player.kickCooldown <= 0 && distToBall < player.radius + ball.radius + 10) {
    const distGoal = Math.abs(targetGoalX(player.team) - ball.x);
    const canShoot = player.role !== 'def' || distGoal < 260;
    if (distGoal < 430 && canShoot && Math.random() < 0.82) {
      const aimY = chooseShotY(state, player.team);
      kickToward(state, player, targetGoalX(player.team), aimY, 900, true);
    } else if (Math.random() < 0.7) {
      const mate = pickPassTarget(state, player);
      if (mate) {
        const lead = 35;
        kickToward(state, player, mate.x + dir * lead, mate.y, clampToPitch(260 + Math.hypot(mate.x - player.x, mate.y - player.y) * 0.5, 430, 610), false);
      } else {
        kickToward(state, player, goalX, FIELD.midY + (Math.random() - 0.5) * 90, 640, false);
      }
    } else {
      kickToward(state, player, goalX, FIELD.midY + (Math.random() - 0.5) * 70, 620, false);
    }
  }
}

export function updateAI(state, dt) {
  if (state.freezeAI) return;
  for (const team of ['home', 'away']) {
    const players = state.teams[team];
    const chaser = nearestPlayer(players, state.ball.x, state.ball.y, (p) => p.role !== 'gk' && p.id !== state.controlledId);

    for (const player of players) {
      if (player.id === state.controlledId) continue;
      player.kickCooldown = Math.max(0, player.kickCooldown - dt);
      player.touchCooldown = Math.max(0, player.touchCooldown - dt);

      if (player.role === 'gk') {
        aiGoalkeeper(player, state, dt);
        continue;
      }

      if (player === chaser) {
        aiChaseBall(player, state, dt);
      } else {
        const target = aiFindSpace(player, state);
        steerPlayer(player, target.x - player.x, target.y - player.y, 165, dt);
      }
    }
  }
}
