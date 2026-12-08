import { FIELD, TEAMS } from './field.js';

export const PLAYER_RADIUS = 14;

/** Sprint stamina: what a full tank buys, how fast it drains and how fast a resting player refills it. */
export const STAMINA = {
  max: 100,
  drainPerSecond: 26,
  recoverPerSecond: 17,
  /** Below this the sprint button is spent: the player runs at plain pace until the tank refills. */
  sprintFloor: 18,
  /** Below this even a normal run is heavy-legged. */
  heavyLegs: 34,
  heavySpeed: 150,
  runSpeed: 196,
  sprintSpeed: 286,
};

const FORMATION = {
  home: [
    { role: 'gk', number: 1, x: 112, y: 470 },
    { role: 'def', number: 4, x: 292, y: 348 },
    { role: 'def', number: 5, x: 292, y: 592 },
    { role: 'mid', number: 8, x: 468, y: 470 },
    { role: 'fwd', number: 9, x: 608, y: 470 },
  ],
  away: [
    { role: 'gk', number: 1, x: 1168, y: 470 },
    { role: 'def', number: 4, x: 988, y: 348 },
    { role: 'def', number: 5, x: 988, y: 592 },
    { role: 'mid', number: 8, x: 812, y: 470 },
    { role: 'fwd', number: 9, x: 672, y: 470 },
  ],
};

let nextPlayerId = 1;

function createMatchPlayer(team, slot) {
  const p = {
    id: nextPlayerId++,
    team,
    role: slot.role,
    number: slot.number,
    x: slot.x,
    y: slot.y,
    homeX: slot.x,
    homeY: slot.y,
    vx: 0,
    vy: 0,
    facingX: team === 'home' ? 1 : -1,
    facingY: 0,
    radius: PLAYER_RADIUS,
    kickCooldown: 0,
    touchCooldown: 0,
    stamina: STAMINA.max,
    sprinting: false,
    celebrate: 0,
  };
  return p;
}

export function createTeams() {
  return {
    home: FORMATION.home.map((slot) => createMatchPlayer('home', slot)),
    away: FORMATION.away.map((slot) => createMatchPlayer('away', slot)),
  };
}

export function resetFormation(teams) {
  for (const team of ['home', 'away']) {
    for (const p of teams[team]) {
      p.x = p.homeX;
      p.y = p.homeY;
      p.vx = 0;
      p.vy = 0;
      p.facingX = team === 'home' ? 1 : -1;
      p.facingY = 0;
      p.kickCooldown = 0;
      p.touchCooldown = 0;
      p.stamina = STAMINA.max;
      p.sprinting = false;
      p.celebrate = 0;
    }
  }
}

/** How fast this player may move right now: sprint needs a tank above the floor, heavy legs slow a normal run. */
export function playerSpeedFor(p, wantsSprint) {
  if (wantsSprint && p.stamina > STAMINA.sprintFloor) return STAMINA.sprintSpeed;
  if (p.stamina < STAMINA.heavyLegs) return STAMINA.heavySpeed;
  return STAMINA.runSpeed;
}

/** Drain the tank while actually sprinting, refill it while resting. Never refilled by anything else. */
export function updatePlayerStamina(p, sprinting, moving, dt) {
  p.sprinting = sprinting && p.stamina > STAMINA.sprintFloor;
  if (p.sprinting && moving) {
    p.stamina = Math.max(0, p.stamina - STAMINA.drainPerSecond * dt);
  } else {
    p.stamina = Math.min(STAMINA.max, p.stamina + STAMINA.recoverPerSecond * dt);
  }
}

export function setPlayerAt(p, x, y, facingX, facingY) {
  p.x = x;
  p.y = y;
  p.vx = 0;
  p.vy = 0;
  const len = Math.hypot(facingX || 0, facingY || 0) || 1;
  p.facingX = (facingX || 0) / len;
  p.facingY = (facingY || 0) / len;
}

function approachVelocity(value, target, step) {
  if (value < target) return Math.min(target, value + step);
  if (value > target) return Math.max(target, value - step);
  return value;
}

export function steerPlayer(p, dirX, dirY, speed, dt) {
  const len = Math.hypot(dirX, dirY);
  let targetVX = 0;
  let targetVY = 0;
  if (len > 0.001) {
    targetVX = (dirX / len) * speed;
    targetVY = (dirY / len) * speed;
    p.facingX = dirX / len;
    p.facingY = dirY / len;
  }
  const acceleration = len > 0.001 ? 1900 : 1400;
  p.vx = approachVelocity(p.vx, targetVX, acceleration * dt);
  p.vy = approachVelocity(p.vy, targetVY, acceleration * dt);
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  clampPlayer(p);
}

export function clampPlayer(p) {
  const minX = FIELD.left + 20;
  const maxX = FIELD.right - 20;
  const minY = FIELD.top + 18;
  const maxY = FIELD.bottom - 18;
  if (p.x < minX) { p.x = minX; p.vx = Math.max(0, p.vx); }
  if (p.x > maxX) { p.x = maxX; p.vx = Math.min(0, p.vx); }
  if (p.y < minY) { p.y = minY; p.vy = Math.max(0, p.vy); }
  if (p.y > maxY) { p.y = maxY; p.vy = Math.min(0, p.vy); }
}

export function nearestPlayer(players, x, y, filter) {
  let best = null;
  let bestDist = Infinity;
  for (const p of players) {
    if (filter && !filter(p)) continue;
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bestDist) {
      bestDist = d;
      best = p;
    }
  }
  return best;
}

export function nearestToBall(teams, team, ball, filter) {
  return nearestPlayer(teams[team], ball.x, ball.y, filter);
}

export function drawPlayerShadow(ctx, p) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(p.x + 3, p.y + 6, p.radius * 0.95, p.radius * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawPlayer(ctx, p, selected, time) {
  const team = TEAMS[p.team];
  const isKeeper = p.role === 'gk';
  const kit = isKeeper ? team.keeper : team.primary;
  const dark = isKeeper ? team.dark : team.dark;
  const bounce = p.celebrate > 0 ? Math.max(0, Math.sin(time * 9 + p.id)) * 7 : 0;

  drawPlayerShadow(ctx, p);
  ctx.save();
  ctx.translate(0, -bounce);

  if (selected) {
    const pulse = 1 + Math.sin(time * 6) * 0.12;
    ctx.save();
    ctx.strokeStyle = 'rgba(6,18,26,0.85)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(p.x, p.y, (p.radius + 8) * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ffe066';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(p.x, p.y, (p.radius + 8) * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(6,18,26,0.8)';
    ctx.lineWidth = 4;
    ctx.fillStyle = '#ffe066';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - p.radius - 20);
    ctx.lineTo(p.x - 9, p.y - p.radius - 33);
    ctx.lineTo(p.x + 9, p.y - p.radius - 33);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = '#ffe066';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - p.radius - 20);
    ctx.lineTo(p.x - 7, p.y - p.radius - 30);
    ctx.lineTo(p.x + 7, p.y - p.radius - 30);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(p.x, p.y);

  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.arc(0, 0, p.radius + 1.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = kit;
  ctx.beginPath();
  ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
  ctx.fill();

  // The kit pattern: RED ROCKETS wear white vertical stripes, BLUE BOLTS a plain shirt.
  if (team.kit === 'stripes') {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, p.radius - 0.6, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    for (const dx of [-8.5, 0, 8.5]) {
      ctx.fillRect(dx - 2.3, -p.radius, 4.6, p.radius * 2);
    }
    ctx.restore();
  } else {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, p.radius - 0.6, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.moveTo(-p.radius, 4);
    ctx.lineTo(p.radius, -5);
    ctx.lineTo(p.radius, 3);
    ctx.lineTo(-p.radius, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, p.radius - 2.4, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();

  const fx = p.facingX * 5.4;
  const fy = p.facingY * 5.4;
  ctx.fillStyle = '#f4c48f';
  ctx.beginPath();
  ctx.arc(fx, fy, 5.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,20,10,0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.94)';
  ctx.font = 'bold 9px "Trebuchet MS", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(p.number), -p.facingX * 5.6, -p.facingY * 5.6);

  ctx.fillStyle = isKeeper ? '#22313f' : 'rgba(255,255,255,0.95)';
  ctx.beginPath();
  ctx.arc(-p.facingX * (p.radius - 1), -p.facingY * (p.radius - 1), 2.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  if (p.celebrate > 0) {
    const lift = -bounce;
    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(p.x - p.radius * 0.7, p.y + lift - p.radius * 0.4);
    ctx.lineTo(p.x - p.radius - 5, p.y + lift - p.radius - 9);
    ctx.moveTo(p.x + p.radius * 0.7, p.y + lift - p.radius * 0.4);
    ctx.lineTo(p.x + p.radius + 5, p.y + lift - p.radius - 9);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
