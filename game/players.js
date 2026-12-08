import { FIELD, TEAMS } from './field.js';

export const PLAYER_RADIUS = 14;
export const STAMINA_MAX = 100;
export const STAMINA_LOW = 25;
const SPRINT_DRAIN = 32;
const STAMINA_RECOVER = 21;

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

let nextId = 1;

function makePlayer(team, slot) {
  const p = {
    id: nextId++,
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
    stamina: STAMINA_MAX,
    sprinting: false,
    exhausted: false,
  };
  return p;
}

export function createTeams() {
  return {
    home: FORMATION.home.map((slot) => makePlayer('home', slot)),
    away: FORMATION.away.map((slot) => makePlayer('away', slot)),
  };
}

export function resetFormation(teams, refillStamina = false) {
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
      p.sprinting = false;
      if (refillStamina) {
        p.stamina = STAMINA_MAX;
        p.exhausted = false;
      }
    }
  }
}

export function updateStamina(p, sprinting, moving, dt) {
  p.sprinting = Boolean(sprinting && moving && !p.exhausted && p.stamina > 0);
  if (p.sprinting) p.stamina = Math.max(0, p.stamina - SPRINT_DRAIN * dt);
  else p.stamina = Math.min(STAMINA_MAX, p.stamina + STAMINA_RECOVER * dt);
  if (p.stamina <= 0) p.exhausted = true;
  else if (p.exhausted && p.stamina >= STAMINA_LOW) p.exhausted = false;
}

export function sprintSpeed(p) {
  if (p.exhausted || p.stamina <= 0) return 196;
  if (p.stamina < STAMINA_LOW) return 232;
  return 286;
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

function approach(value, target, step) {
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
  p.vx = approach(p.vx, targetVX, acceleration * dt);
  p.vy = approach(p.vy, targetVY, acceleration * dt);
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

  drawPlayerShadow(ctx, p);

  if (p.sprinting) {
    const angle = Math.atan2(p.facingY, p.facingX) + Math.PI;
    const px = Math.cos(angle + Math.PI / 2);
    const py = Math.sin(angle + Math.PI / 2);
    ctx.save();
    ctx.strokeStyle = 'rgba(235,255,240,0.62)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      const ox = p.x + px * i * 6;
      const oy = p.y + py * i * 6;
      ctx.beginPath();
      ctx.moveTo(ox + Math.cos(angle) * (p.radius + 4), oy + Math.sin(angle) * (p.radius + 4));
      ctx.lineTo(ox + Math.cos(angle) * (p.radius + 14 + Math.abs(i) * 3), oy + Math.sin(angle) * (p.radius + 14 + Math.abs(i) * 3));
      ctx.stroke();
    }
    ctx.restore();
  }

  if (selected) {
    const pulse = 1 + Math.sin(time * 6) * 0.12;
    const ring = (p.radius + 8) * pulse;
    ctx.save();
    ctx.strokeStyle = 'rgba(8,13,8,0.85)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(p.x, p.y, ring, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ffe066';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([8, 5]);
    ctx.lineDashOffset = -time * 28;
    ctx.beginPath();
    ctx.arc(p.x, p.y, ring, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#12180a';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - p.radius - 29);
    ctx.lineTo(p.x - 11, p.y - p.radius - 43);
    ctx.lineTo(p.x + 11, p.y - p.radius - 43);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe066';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - p.radius - 22);
    ctx.lineTo(p.x - 8, p.y - p.radius - 34);
    ctx.lineTo(p.x + 8, p.y - p.radius - 34);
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

  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, p.radius - 0.7, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = dark;
  if (p.team === 'home') {
    for (const sx of [-6.2, 0, 6.2]) ctx.fillRect(sx - 1.7, -p.radius, 3.4, p.radius * 2);
  } else {
    ctx.fillRect(-p.radius, -2.6, p.radius * 2, 5.2);
  }
  ctx.restore();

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
}
