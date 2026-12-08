import { FIELD, GOAL } from './field.js';

export const BALL_RADIUS = 11;

export function createBall() {
  return {
    x: FIELD.midX,
    y: FIELD.midY,
    vx: 0,
    vy: 0,
    radius: BALL_RADIUS,
    angle: 0,
    lastTouch: null,
    lastToucher: null,
  };
}

export function placeBall(ball, x, y) {
  ball.x = x;
  ball.y = y;
  ball.vx = 0;
  ball.vy = 0;
}

export function kickBall(ball, dirX, dirY, power, player) {
  const len = Math.hypot(dirX, dirY) || 1;
  ball.vx = (dirX / len) * power;
  ball.vy = (dirY / len) * power;
  ball.lastTouch = player ? player.team : ball.lastTouch;
  ball.lastToucher = player || ball.lastToucher;
}

export function ballSpeed(ball) {
  return Math.hypot(ball.vx, ball.vy);
}

function bounceOffPosts(ball) {
  const posts = [
    { x: FIELD.left, y: FIELD.midY - GOAL.halfMouth },
    { x: FIELD.left, y: FIELD.midY + GOAL.halfMouth },
    { x: FIELD.right, y: FIELD.midY - GOAL.halfMouth },
    { x: FIELD.right, y: FIELD.midY + GOAL.halfMouth },
  ];
  for (const post of posts) {
    const dx = ball.x - post.x;
    const dy = ball.y - post.y;
    const dist = Math.hypot(dx, dy);
    const min = ball.radius + 4;
    if (dist < min && dist > 0.001) {
      const nx = dx / dist;
      const ny = dy / dist;
      ball.x = post.x + nx * min;
      ball.y = post.y + ny * min;
      const dot = ball.vx * nx + ball.vy * ny;
      if (dot < 0) {
        ball.vx -= 1.7 * dot * nx;
        ball.vy -= 1.7 * dot * ny;
      }
    }
  }
}

export function updateBall(ball, dt) {
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.angle += (ball.vx + ball.vy) * dt * 0.02;

  const drag = Math.exp(-1.05 * dt);
  ball.vx *= drag;
  ball.vy *= drag;
  if (Math.abs(ball.vx) < 2.5) ball.vx = 0;
  if (Math.abs(ball.vy) < 2.5) ball.vy = 0;

  bounceOffPosts(ball);
}

export function collideBallWithPlayers(ball, players) {
  for (const p of players) {
    const dx = ball.x - p.x;
    const dy = ball.y - p.y;
    const dist = Math.hypot(dx, dy);
    const min = p.radius + ball.radius;
    if (dist >= min) continue;

    const nx = dist > 0.01 ? dx / dist : p.facingX;
    const ny = dist > 0.01 ? dy / dist : p.facingY;
    ball.x = p.x + nx * min;
    ball.y = p.y + ny * min;

    const closing = p.vx * nx + p.vy * ny;
    const push = Math.max(78, closing * 1.3);
    ball.vx = nx * push + p.vx * 0.22;
    ball.vy = ny * push + p.vy * 0.22;
    ball.lastTouch = p.team;
    ball.lastToucher = p;
  }
}

export function clampBallInside(ball) {
  const pad = ball.radius + 1;
  ball.x = Math.max(FIELD.left + pad, Math.min(FIELD.right - pad, ball.x));
  ball.y = Math.max(FIELD.top + pad, Math.min(FIELD.bottom - pad, ball.y));
}

export function drawBall(ctx, ball) {
  ctx.save();
  // A hard shadow, so the ball reads as a solid object on grass and on the white lines.
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(ball.x + 4, ball.y + 5.5, ball.radius * 1.0, ball.radius * 0.7, 0, 0, Math.PI * 2);
  ctx.fill();

  // A dark outer rim then a light halo: at four pixels across on a shrunk sheet the ball still
  // reads as a white disc with a hard edge, on grass, on the net and on a white line alike.
  ctx.strokeStyle = 'rgba(6,14,20,0.92)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius + 3.2, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius + 1.4, 0, Math.PI * 2);
  ctx.stroke();

  ctx.translate(ball.x, ball.y);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#05090d';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, ball.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, ball.radius - 1.2, 0, Math.PI * 2);
  ctx.clip();
  ctx.rotate(ball.angle);
  ctx.fillStyle = '#0b1118';
  ctx.beginPath();
  ctx.arc(0, 0, 3.1, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    const a = i * (Math.PI / 2) + 0.4;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 6.1, Math.sin(a) * 6.1, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(-1.9, -2.1, ball.radius * 0.62, Math.PI * 1.05, Math.PI * 1.6);
  ctx.stroke();
  ctx.restore();
}
