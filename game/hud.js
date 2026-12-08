import { VIEW, FIELD, TEAMS, COLORS, roundedRectPath } from './field.js';
import { STAMINA_MAX, STAMINA_LOW } from './players.js';

export const START_BUTTON = { x: 490, y: 566, w: 300, h: 66 };
export const REPLAY_BUTTON = { x: 510, y: 540, w: 260, h: 62 };

const STATUS_TEXT = {
  menu: 'READY',
  kickoff: 'KICK OFF',
  live: 'LIVE',
  goal: 'GOAL!',
  restart: 'RESTART',
  paused: 'PAUSED',
  fulltime: 'FULL TIME',
};

export function pointInRect(pointer, rect) {
  return pointer.x >= rect.x && pointer.x <= rect.x + rect.w && pointer.y >= rect.y && pointer.y <= rect.y + rect.h;
}

export function formatClock(seconds) {
  const whole = Math.max(0, Math.floor(seconds));
  const mm = String(Math.floor(whole / 60)).padStart(2, '0');
  const ss = String(whole % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function drawTeamChip(ctx, team, x, width) {
  const t = TEAMS[team];
  ctx.save();
  roundedRectPath(ctx, x, 27, width, 38, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.fill();
  ctx.fillStyle = t.primary;
  roundedRectPath(ctx, x + 7, 33, 9, 26, 4);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 21px "Trebuchet MS", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(t.name, x + width / 2 + 4, 46);
  ctx.restore();
}

export function drawStaminaMeter(ctx, state) {
  if (state.phase !== 'live' && state.phase !== 'kickoff' && state.phase !== 'restart' && state.phase !== 'goal' && state.phase !== 'paused') return;
  const p = state.teams.home.find((player) => player.id === state.controlledId);
  if (!p) return;
  const x = 20;
  const y = 16;
  const w = 252;
  const h = 96;
  const pct = Math.max(0, Math.min(1, p.stamina / STAMINA_MAX));

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  roundedRectPath(ctx, x, y, w, h, 12);
  ctx.fillStyle = 'rgba(6,18,26,0.94)';
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1;
  roundedRectPath(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 12);
  ctx.stroke();

  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 30px "Trebuchet MS", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '1px';
  ctx.fillText('STAMINA', x + 16, y + 26);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = 'bold 13px "Trebuchet MS", Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`#${p.number} ${p.role.toUpperCase()}  ${Math.round(p.stamina)}%`, x + w - 16, y + 24);

  const barX = x + 16;
  const barY = y + 48;
  const barW = w - 32;
  const barH = 22;
  roundedRectPath(ctx, barX, barY, barW, barH, 6);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fill();

  const fillW = Math.max(0, barW * pct);
  if (fillW > 0) {
    ctx.save();
    roundedRectPath(ctx, barX, barY, barW, barH, 6);
    ctx.clip();
    ctx.fillStyle = p.stamina <= STAMINA_LOW ? '#ff5c5c' : p.stamina < 50 ? '#ffd166' : '#34d17a';
    ctx.fillRect(barX, barY, fillW, barH);
    ctx.restore();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1;
  roundedRectPath(ctx, barX + 0.5, barY + 0.5, barW - 1, barH - 1, 6);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillRect(barX + barW * (STAMINA_LOW / STAMINA_MAX) - 1, barY - 3, 2, barH + 6);
  ctx.fillStyle = 'rgba(255,255,255,0.62)';
  ctx.font = 'bold 11px "Trebuchet MS", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SPRINT SHIFT', x + 16, y + 84);
  ctx.textAlign = 'right';
  ctx.fillText(p.stamina <= STAMINA_LOW ? 'LOW - SLOW' : 'RECOVERS WHEN IDLE', x + w - 16, y + 84);
  ctx.restore();
}

export function drawPassTarget(ctx, state) {
  const target = state.passTarget;
  if (!target) return;
  if (state.phase !== 'live' && state.phase !== 'kickoff' && state.phase !== 'restart' && state.phase !== 'goal') return;
  const mate = state.teams.home.find((player) => player.id === target.id);
  const ball = state.ball;

  ctx.save();
  ctx.strokeStyle = 'rgba(255,209,102,0.92)';
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 8]);
  ctx.lineDashOffset = -state.time * 34;
  ctx.beginPath();
  ctx.moveTo(ball.x, ball.y);
  ctx.lineTo(target.x, target.y);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = 'rgba(8,13,8,0.85)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(target.x, target.y, 19, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#ffe066';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(target.x, target.y, 19, 0, Math.PI * 2);
  ctx.stroke();

  if (mate) {
    ctx.strokeStyle = 'rgba(8,13,8,0.85)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(mate.x, mate.y, mate.radius + 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(mate.x, mate.y, mate.radius + 14, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawScoreboard(ctx, state) {
  const x = 292;
  const y = 16;
  const w = 696;
  const h = 96;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  roundedRectPath(ctx, x, y, w, h, 14);
  ctx.fillStyle = 'rgba(6,18,26,0.94)';
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundedRectPath(ctx, x, y, w, h, 14);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,209,102,0.85)';
  ctx.fillRect(x, y, w, 3);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(x + w / 2 - 1, y + 12, 2, h - 24);
  ctx.restore();

  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1;
  roundedRectPath(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 14);
  ctx.stroke();

  drawTeamChip(ctx, 'home', x + 18, 214);
  drawTeamChip(ctx, 'away', x + w - 232, 214);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 68px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText(String(state.score.home), x + 258, y + 62);
  ctx.fillText(String(state.score.away), x + w - 258, y + 62);

  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 52px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText(formatClock(state.clock), x + w / 2, y + 47);

  const status = state.phase === 'restart' ? (state.message || 'RESTART') : STATUS_TEXT[state.phase] || '';
  ctx.fillStyle = 'rgba(209,255,225,0.8)';
  ctx.font = 'bold 12px "Trebuchet MS", Arial, sans-serif';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '2px';
  ctx.fillText(status, x + w / 2, y + 78);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(255,209,102,0.55)';
  ctx.font = 'bold 11px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText('MAKEFUN FIVE-A-SIDE CUP', FIELD.midX, 124);
  ctx.restore();
}

export function drawMatchMessage(ctx, state) {
  if (!state.message || state.phase === 'goal' || state.phase === 'fulltime' || state.phase === 'menu') return;
  if (state.phase === 'live') return;
  const text = state.message;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 34px "Trebuchet MS", Arial, sans-serif';
  const width = Math.max(220, ctx.measureText(text).width + 130);
  ctx.fillStyle = 'rgba(5,17,13,0.78)';
  roundedRectPath(ctx, FIELD.midX - width / 2, FIELD.midY - 150, width, 62, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, FIELD.midX, FIELD.midY - 119);
  if (state.phase === 'kickoff' || state.phase === 'restart') {
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 15px "Trebuchet MS", Arial, sans-serif';
    ctx.fillText('GET READY', FIELD.midX, FIELD.midY - 180);
  }
  ctx.restore();
}

function drawConfetti(ctx, state, time) {
  ctx.save();
  const colors = ['#ffd166', '#e63946', '#2f6fdf', '#ffffff', '#7bf1a8'];
  for (let i = 0; i < 42; i++) {
    const seed = i * 12.9898;
    const ox = (Math.sin(seed) * 0.5 + 0.5) * (FIELD.width - 40) + FIELD.left + 20;
    const speed = 40 + ((i * 37) % 70);
    const drift = Math.sin(time * 2 + i) * 12;
    const y = FIELD.top + 30 + ((time * speed + (i * 71) % 520) % (FIELD.height - 60));
    ctx.save();
    ctx.translate(ox + drift, y);
    ctx.rotate(time * 2 + i);
    ctx.fillStyle = colors[i % colors.length];
    ctx.globalAlpha = 0.8;
    ctx.fillRect(-3, -3, 6, 9);
    ctx.restore();
  }
  ctx.restore();
}

export function drawGoalBanner(ctx, state, time) {
  if (state.phase !== 'goal') return;
  drawConfetti(ctx, state, time);
  const t = TEAMS[state.goalTeam] || TEAMS.home;
  const progress = Math.min(1, Math.max(0, (2.8 - state.phaseTimer) / 0.35));
  const scale = 0.7 + progress * 0.3;

  ctx.save();
  ctx.translate(FIELD.midX, 348);
  ctx.scale(scale, scale);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(4,13,20,0.72)';
  roundedRectPath(ctx, -274, -74, 548, 150, 16);
  ctx.fill();
  ctx.strokeStyle = t.primary;
  ctx.lineWidth = 4;
  roundedRectPath(ctx, -274, -74, 548, 150, 16);
  ctx.stroke();

  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = COLORS.gold;
  ctx.font = '900 76px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText('GOAL!', 0, -20);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 23px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText(`${t.name}  ${state.goalScorer || ''}`, 0, 40);
  ctx.fillStyle = 'rgba(209,255,225,0.85)';
  ctx.font = 'bold 20px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText(`${state.score.home}  -  ${state.score.away}`, 0, 70);
  ctx.restore();
}

export function drawMenu(ctx, state, time, pointer) {
  if (state.phase !== 'menu') return;
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  bg.addColorStop(0, 'rgba(3,14,9,0.9)');
  bg.addColorStop(0.55, 'rgba(3,14,9,0.82)');
  bg.addColorStop(1, 'rgba(3,14,9,0.94)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 18px "Trebuchet MS", Arial, sans-serif';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '6px';
  ctx.fillText('MAKEFUN FIVE-A-SIDE CUP', VIEW.width / 2, 132);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 94px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText('STRIKER CUP II', VIEW.width / 2, 222);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.fillStyle = 'rgba(209,255,225,0.86)';
  ctx.font = 'bold 24px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText('FIVE-A-SIDE NIGHT FINAL', VIEW.width / 2, 282);

  const badges = [
    { x: VIEW.width / 2 - 250, team: 'home' },
    { x: VIEW.width / 2 + 250, team: 'away' },
  ];
  badges.forEach(({ x, team }) => {
    const t = TEAMS[team];
    ctx.beginPath();
    ctx.arc(x, 338, 25, 0, Math.PI * 2);
    ctx.fillStyle = t.primary;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px "Trebuchet MS", Arial, sans-serif';
    ctx.fillText(t.short, x, 339);
  });
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.font = 'bold 20px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText('VS', VIEW.width / 2, 339);

  const lines = [
    ['MOVE', 'WASD / ARROWS', 'SPRINT', 'SHIFT'],
    ['SHOOT', 'SPACE', 'PASS TOWARD MOUSE', 'CLICK'],
    ['SWITCH PLAYER', 'TAB / Q', 'PAUSE', 'P / ESC'],
  ];
  ctx.textAlign = 'left';
  lines.forEach((line, i) => {
    const y = 410 + i * 34;
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 17px "Trebuchet MS", Arial, sans-serif';
    ctx.fillText(line[0], VIEW.width / 2 - 312, y);
    ctx.fillStyle = 'rgba(255,255,255,0.86)';
    ctx.font = 'bold 17px "Trebuchet MS", Arial, sans-serif';
    ctx.fillText(line[1], VIEW.width / 2 - 145, y);
    ctx.fillStyle = COLORS.gold;
    ctx.fillText(line[2], VIEW.width / 2 + 30, y);
    ctx.fillStyle = 'rgba(255,255,255,0.86)';
    ctx.fillText(line[3], VIEW.width / 2 + 250, y);
  });
  ctx.textAlign = 'center';

  const hover = pointInRect(pointer, START_BUTTON);
  ctx.save();
  ctx.shadowColor = 'rgba(255,209,102,0.35)';
  ctx.shadowBlur = hover ? 26 : 12;
  roundedRectPath(ctx, START_BUTTON.x, START_BUTTON.y, START_BUTTON.w, START_BUTTON.h, 12);
  ctx.fillStyle = hover ? '#27c46d' : '#1da65b';
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2;
  roundedRectPath(ctx, START_BUTTON.x, START_BUTTON.y, START_BUTTON.w, START_BUTTON.h, 12);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText('KICK OFF', START_BUTTON.x + START_BUTTON.w / 2, START_BUTTON.y + 32);

  ctx.fillStyle = 'rgba(255,255,255,0.62)';
  ctx.font = 'bold 14px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText('PRESS ENTER OR CLICK  \u2022  2:00 MATCH  \u2022  5 V 5', VIEW.width / 2, 660);
  ctx.restore();
}

export function drawPaused(ctx, state) {
  if (state.phase !== 'paused') return;
  ctx.save();
  ctx.fillStyle = 'rgba(3,12,8,0.68)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.gold;
  ctx.font = '900 72px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText('PAUSED', VIEW.width / 2, 330);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText('P or ESC to resume  \u2022  M toggles sound', VIEW.width / 2, 405);
  ctx.fillStyle = 'rgba(209,255,225,0.8)';
  ctx.font = 'bold 17px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText(`${formatClock(state.clock)}  \u2022  ${state.score.home} - ${state.score.away}`, VIEW.width / 2, 452);
  ctx.restore();
}

export function drawFullTime(ctx, state, time, pointer) {
  if (state.phase !== 'fulltime') return;
  ctx.save();
  ctx.fillStyle = 'rgba(3,12,8,0.78)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  const panelX = 320;
  const panelY = 150;
  const panelW = 640;
  const panelH = 500;
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  roundedRectPath(ctx, panelX, panelY, panelW, panelH, 20);
  ctx.fillStyle = 'rgba(7,24,33,0.96)';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(255,209,102,0.55)';
  ctx.lineWidth = 2;
  roundedRectPath(ctx, panelX, panelY, panelW, panelH, 20);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 16px "Trebuchet MS", Arial, sans-serif';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '4px';
  ctx.fillText('MAKEFUN FIVE-A-SIDE CUP', VIEW.width / 2, panelY + 42);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 62px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText('FULL TIME', VIEW.width / 2, panelY + 104);

  const resultTeam = state.result === 'draw' ? null : TEAMS[state.result];
  ctx.fillStyle = state.result === 'home' ? TEAMS.home.primary : state.result === 'away' ? TEAMS.away.primary : COLORS.gold;
  ctx.font = '900 86px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText(`${state.score.home}  -  ${state.score.away}`, VIEW.width / 2, panelY + 200);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText(state.result === 'draw' ? 'HONOURS SHARED' : `${resultTeam.name} WIN!`, VIEW.width / 2, panelY + 258);

  ctx.fillStyle = 'rgba(209,255,225,0.72)';
  ctx.font = 'bold 17px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText(`SHOTS   ${state.shots.home}  -  ${state.shots.away}`, VIEW.width / 2, panelY + 300);
  ctx.fillStyle = '#eafff2';
  ctx.font = 'bold 22px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText(`MATCH ${formatClock(state.clock)}   •   ${TEAMS.home.name}  vs  ${TEAMS.away.name}`, VIEW.width / 2, panelY + 330);

  const hover = pointInRect(pointer, REPLAY_BUTTON);
  ctx.save();
  ctx.shadowColor = 'rgba(255,209,102,0.3)';
  ctx.shadowBlur = hover ? 24 : 10;
  roundedRectPath(ctx, REPLAY_BUTTON.x, REPLAY_BUTTON.y, REPLAY_BUTTON.w, REPLAY_BUTTON.h, 12);
  ctx.fillStyle = hover ? '#27c46d' : '#1da65b';
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2;
  roundedRectPath(ctx, REPLAY_BUTTON.x, REPLAY_BUTTON.y, REPLAY_BUTTON.w, REPLAY_BUTTON.h, 12);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText('PLAY AGAIN', REPLAY_BUTTON.x + REPLAY_BUTTON.w / 2, REPLAY_BUTTON.y + REPLAY_BUTTON.h / 2);

  ctx.fillStyle = 'rgba(255,255,255,0.62)';
  ctx.font = 'bold 14px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText('PRESS ENTER OR CLICK', VIEW.width / 2, panelY + panelH - 34);

  ctx.restore();
}

export function drawControlHint(ctx, state) {
  if (state.phase !== 'live') return;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(4,15,10,0.45)';
  roundedRectPath(ctx, VIEW.width / 2 - 264, 774, 528, 22, 8);
  ctx.fill();
  ctx.fillStyle = 'rgba(220,255,235,0.78)';
  ctx.font = 'bold 12px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText('MOVE WASD/ARROWS  \u2022  SPRINT SHIFT  \u2022  SHOOT SPACE  \u2022  PASS CLICK  \u2022  SWITCH TAB/Q', VIEW.width / 2, 785);
  ctx.restore();
}
