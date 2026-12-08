import { VIEW, FIELD, TEAMS, COLORS, traceRoundedRect, fillRoundedRect } from './field.js';
import { STAMINA } from './players.js';

export const START_BUTTON = { x: 490, y: 566, w: 300, h: 66 };
export const REPLAY_BUTTON = { x: 500, y: 532, w: 280, h: 70 };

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
  traceRoundedRect(ctx, x, 27, width, 38, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.fill();
  ctx.fillStyle = t.primary;
  traceRoundedRect(ctx, x + 7, 33, 9, 26, 4);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 21px "Trebuchet MS", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(t.name, x + width / 2 + 4, 46);
  ctx.restore();
}

export function drawScoreboard(ctx, state) {
  const x = 292;
  const y = 16;
  const w = 696;
  const h = 104;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  fillRoundedRect(ctx, x, y, w, h, 14, 'rgba(6,18,26,0.94)');
  ctx.restore();

  ctx.save();
  traceRoundedRect(ctx, x, y, w, h, 14);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,209,102,0.85)';
  ctx.fillRect(x, y, w, 3);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(x + w / 2 - 1, y + 12, 2, h - 24);
  ctx.restore();

  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1;
  traceRoundedRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 14);
  ctx.stroke();

  drawTeamChip(ctx, 'home', x + 18, 214);
  drawTeamChip(ctx, 'away', x + w - 232, 214);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 72px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText(String(state.score.home), x + 258, y + 55);
  ctx.fillText(String(state.score.away), x + w - 258, y + 55);

  fillRoundedRect(ctx, x + w / 2 - 74, y + 14, 148, 48, 8, 'rgba(255,255,255,0.08)');
  ctx.fillStyle = COLORS.gold;
  ctx.font = '900 50px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText(formatClock(state.clock), x + w / 2, y + 39);

  const status = state.phase === 'restart' ? (state.message || 'RESTART') : STATUS_TEXT[state.phase] || '';
  ctx.fillStyle = 'rgba(209,255,225,0.8)';
  ctx.font = 'bold 13px "Trebuchet MS", Arial, sans-serif';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '3px';
  ctx.fillText(status, x + w / 2, y + 84);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  ctx.restore();
}

/** The controlled player's sprint tank, labelled STAMINA, in the strip of stand above the pitch. */
export function drawStaminaMeter(ctx, state) {
  const p = state.teams.home.find((player) => player.id === state.controlledId);
  if (!p) return;
  const x = 400;
  const y = 130;
  const w = 480;
  const h = 40;
  const ratio = Math.max(0, Math.min(1, p.stamina / STAMINA.max));
  const low = p.stamina < STAMINA.sprintFloor;
  const heavy = p.stamina < STAMINA.heavyLegs;

  ctx.save();
  fillRoundedRect(ctx, x, y, w, h, 10, 'rgba(6,18,26,0.88)');
  traceRoundedRect(ctx, x, y, w, h, 10);
  ctx.strokeStyle = low ? 'rgba(255,107,107,0.8)' : 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = low ? '#ff8f8f' : COLORS.gold;
  ctx.font = '900 24px "Trebuchet MS", Arial, sans-serif';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '2px';
  ctx.fillText('STAMINA', x + 14, y + h / 2 + 1);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

  const barX = x + 152;
  const barW = w - 152 - 58;
  const barY = y + 9;
  const barH = h - 18;
  fillRoundedRect(ctx, barX, barY, barW, barH, 6, 'rgba(255,255,255,0.12)');
  const fill = low ? '#ff6b6b' : heavy ? '#ffb347' : '#7bf1a8';
  if (ratio > 0.02) fillRoundedRect(ctx, barX, barY, Math.max(8, barW * ratio), barH, 6, fill);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 21px "Trebuchet MS", Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(String(Math.round(p.stamina)), x + w - 14, y + h / 2 + 1);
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
    traceRoundedRect(ctx, FIELD.midX - width / 2, FIELD.midY - 150, width, 62, 12);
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
  for (let i = 0; i < 26; i++) {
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
  const scale = 0.82 + progress * 0.18;

  ctx.save();
  // Compact, in the open midfield band: the goal it went into and the scoreboard both stay uncovered.
  ctx.translate(FIELD.midX, 268);
  ctx.scale(scale, scale);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(4,13,20,0.72)';
  traceRoundedRect(ctx, -224, -62, 448, 124, 14);
  ctx.fill();
  ctx.strokeStyle = t.primary;
  ctx.lineWidth = 3.5;
  traceRoundedRect(ctx, -224, -62, 448, 124, 14);
  ctx.stroke();

  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = COLORS.gold;
  ctx.font = '900 66px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText('GOAL!', 0, -20);
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 21px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText(`${t.name}  ${state.goalScorer || ''}`, 0, 27);
  ctx.fillStyle = 'rgba(209,255,225,0.85)';
  ctx.font = 'bold 19px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText(`${state.score.home}  -  ${state.score.away}`, 0, 50);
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
  ctx.fillText('STRIKER CUP', VIEW.width / 2, 222);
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
  traceRoundedRect(ctx, START_BUTTON.x, START_BUTTON.y, START_BUTTON.w, START_BUTTON.h, 12);
  ctx.fillStyle = hover ? '#27c46d' : '#1da65b';
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2;
  traceRoundedRect(ctx, START_BUTTON.x, START_BUTTON.y, START_BUTTON.w, START_BUTTON.h, 12);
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
  // A light scrim, not a blackout: the final kits and the pitch stay readable behind the result
  // panel, while the panel itself carries the score in full contrast.
  ctx.fillStyle = 'rgba(3,12,8,0.32)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const shade = ctx.createRadialGradient(VIEW.width / 2, VIEW.height / 2, 300, VIEW.width / 2, VIEW.height / 2, 760);
  shade.addColorStop(0, 'rgba(3,12,8,0)');
  shade.addColorStop(1, 'rgba(3,12,8,0.45)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  const panelX = 320;
  const panelY = 150;
  const panelW = 640;
  const panelH = 500;
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  traceRoundedRect(ctx, panelX, panelY, panelW, panelH, 20);
  ctx.fillStyle = 'rgba(7,24,33,0.96)';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(255,209,102,0.55)';
  ctx.lineWidth = 2;
  traceRoundedRect(ctx, panelX, panelY, panelW, panelH, 20);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 16px "Trebuchet MS", Arial, sans-serif';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '4px';
  ctx.fillText('MAKEFUN FIVE-A-SIDE CUP', VIEW.width / 2, panelY + 42);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 70px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText('FULL TIME', VIEW.width / 2, panelY + 100);

  const resultTeam = state.result === 'draw' ? null : TEAMS[state.result];
  ctx.fillStyle = state.result === 'home' ? TEAMS.home.primary : state.result === 'away' ? TEAMS.away.primary : COLORS.gold;
  ctx.font = '900 104px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText(`${state.score.home}  -  ${state.score.away}`, VIEW.width / 2, panelY + 196);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText(state.result === 'draw' ? 'HONOURS SHARED' : `${resultTeam.name} WIN!`, VIEW.width / 2, panelY + 262);

  ctx.fillStyle = 'rgba(209,255,225,0.72)';
  ctx.font = 'bold 19px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText(`SHOTS   ${state.shots.home}  -  ${state.shots.away}`, VIEW.width / 2, panelY + 308);
  ctx.fillText(`${TEAMS.home.name}  vs  ${TEAMS.away.name}`, VIEW.width / 2, panelY + 338);

  const hover = pointInRect(pointer, REPLAY_BUTTON);
  ctx.save();
  ctx.shadowColor = 'rgba(255,209,102,0.3)';
  ctx.shadowBlur = hover ? 24 : 10;
  traceRoundedRect(ctx, REPLAY_BUTTON.x, REPLAY_BUTTON.y, REPLAY_BUTTON.w, REPLAY_BUTTON.h, 12);
  ctx.fillStyle = hover ? '#27c46d' : '#1da65b';
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2;
  traceRoundedRect(ctx, REPLAY_BUTTON.x, REPLAY_BUTTON.y, REPLAY_BUTTON.w, REPLAY_BUTTON.h, 12);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px "Trebuchet MS", Arial, sans-serif';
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
  ctx.fillStyle = 'rgba(4,15,10,0.62)';
  traceRoundedRect(ctx, VIEW.width / 2 - 250, 771, 500, 24, 8);
  ctx.fill();
  ctx.fillStyle = 'rgba(220,255,235,0.86)';
  ctx.font = 'bold 13px "Trebuchet MS", Arial, sans-serif';
  ctx.fillText('WASD MOVE  \u2022  SHIFT SPRINT  \u2022  SPACE SHOOT  \u2022  CLICK PASS  \u2022  TAB SWITCH', VIEW.width / 2, 783);
  ctx.restore();
}
