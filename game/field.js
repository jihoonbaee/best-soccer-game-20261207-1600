export const VIEW = { width: 1280, height: 800 };

export const FIELD = {
  left: 70,
  top: 180,
  right: 1210,
  bottom: 760,
  midX: 640,
  midY: 470,
};

FIELD.width = FIELD.right - FIELD.left;
FIELD.height = FIELD.bottom - FIELD.top;

export const GOAL = { halfMouth: 84, depth: 34 };

export const COLORS = {
  grass: '#1d7c3f',
  grassLight: '#238b47',
  grassDark: '#196f37',
  line: 'rgba(245,255,248,0.92)',
  ball: '#ffffff',
  ballLine: '#17202a',
  home: '#e63946',
  homeDark: '#8f1d28',
  homeKeeper: '#ffd166',
  away: '#2f6fdf',
  awayDark: '#173f8f',
  awayKeeper: '#8fe3ff',
  ink: '#08131c',
  panel: '#0b1a24',
  gold: '#ffd166',
};

export const TEAMS = {
  home: { name: 'RED ROCKETS', short: 'RED', primary: COLORS.home, dark: COLORS.homeDark, keeper: COLORS.homeKeeper, attack: 1, kit: 'stripes' },
  away: { name: 'BLUE BOLTS', short: 'BLUE', primary: COLORS.away, dark: COLORS.awayDark, keeper: COLORS.awayKeeper, attack: -1, kit: 'plain' },
};

export function traceRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/** The same rounded rectangle, filled: the HUD's one panel shape. */
export function fillRoundedRect(ctx, x, y, w, h, r, fill) {
  traceRoundedRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function drawStadiumBackdrop(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, '#0a1d15');
  sky.addColorStop(0.55, '#07140e');
  sky.addColorStop(1, '#040c08');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  ctx.fillStyle = '#10261b';
  ctx.fillRect(18, 118, VIEW.width - 36, 56);
  ctx.fillStyle = '#0c2117';
  ctx.fillRect(18, 174, 44, FIELD.bottom - 168);
  ctx.fillRect(VIEW.width - 62, 174, 44, FIELD.bottom - 168);

  ctx.save();
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < 68; i++) {
      const x = 36 + i * 18;
      const y = 130 + row * 20 + (i % 3);
      const warm = (i * 7 + row * 3) % 5 === 0;
      ctx.fillStyle = warm ? 'rgba(255,209,102,0.42)' : 'rgba(160,214,190,0.24)';
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  ctx.fillStyle = '#0e2a1c';
  ctx.fillRect(18, 118, VIEW.width - 36, 4);
  ctx.fillStyle = '#173e29';
  ctx.fillRect(18, 170, VIEW.width - 36, 4);

  ctx.fillStyle = '#081b12';
  ctx.fillRect(0, 764, VIEW.width, VIEW.height - 764);
  const boards = [
    { text: 'MAKEFUN CUP', color: '#123b27' },
    { text: 'FIVE-A-SIDE', color: '#1f4a33' },
    { text: 'PLAY BOLD', color: '#123b27' },
    { text: 'STRIKER 26', color: '#1f4a33' },
    { text: 'MAKEFUN CUP', color: '#123b27' },
  ];
  ctx.save();
  ctx.font = 'bold 14px "Trebuchet MS", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  boards.forEach((board, i) => {
    const x = 34 + i * 244;
    ctx.fillStyle = board.color;
    traceRoundedRect(ctx, x, 769, 228, 26, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(209,255,225,0.55)';
    ctx.fillText(board.text, x + 114, 783);
  });
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(209,255,225,0.34)';
  ctx.font = 'bold 13px "Trebuchet MS", Arial, sans-serif';
  ctx.restore();
}

function pitchGradient(ctx) {
  const g = ctx.createLinearGradient(0, FIELD.top, 0, FIELD.bottom);
  g.addColorStop(0, COLORS.grassLight);
  g.addColorStop(0.5, COLORS.grass);
  g.addColorStop(1, COLORS.grassDark);
  return g;
}

function mowStripes(ctx) {
  const bands = 10;
  const width = FIELD.width / bands;
  for (let i = 0; i < bands; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.045)';
    ctx.fillRect(FIELD.left + i * width, FIELD.top, width, FIELD.height);
  }
}

function drawCornerArc(ctx, x, y, start, end) {
  ctx.beginPath();
  ctx.arc(x, y, 18, start, end);
  ctx.stroke();
}

function drawPenaltyArc(ctx, spotX, boxEdgeX, dir) {
  ctx.save();
  ctx.beginPath();
  if (dir > 0) ctx.rect(boxEdgeX, FIELD.midY - 120, 120, 240);
  else ctx.rect(boxEdgeX - 120, FIELD.midY - 120, 120, 240);
  ctx.clip();
  ctx.beginPath();
  ctx.arc(spotX, FIELD.midY, 78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawPitch(ctx) {
  drawStadiumBackdrop(ctx);

  ctx.save();
  ctx.fillStyle = pitchGradient(ctx);
  ctx.fillRect(FIELD.left, FIELD.top, FIELD.width, FIELD.height);
  mowStripes(ctx);

  ctx.strokeStyle = COLORS.line;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';

  ctx.strokeRect(FIELD.left, FIELD.top, FIELD.width, FIELD.height);

  ctx.beginPath();
  ctx.moveTo(FIELD.midX, FIELD.top);
  ctx.lineTo(FIELD.midX, FIELD.bottom);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(FIELD.midX, FIELD.midY, 84, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = COLORS.line;
  ctx.beginPath();
  ctx.arc(FIELD.midX, FIELD.midY, 4.5, 0, Math.PI * 2);
  ctx.fill();

  const boxDepth = 172;
  const boxHalf = 160;
  const areaDepth = 62;
  const areaHalf = 88;
  ctx.strokeRect(FIELD.left, FIELD.midY - boxHalf, boxDepth, boxHalf * 2);
  ctx.strokeRect(FIELD.right - boxDepth, FIELD.midY - boxHalf, boxDepth, boxHalf * 2);
  ctx.strokeRect(FIELD.left, FIELD.midY - areaHalf, areaDepth, areaHalf * 2);
  ctx.strokeRect(FIELD.right - areaDepth, FIELD.midY - areaHalf, areaDepth, areaHalf * 2);

  ctx.fillStyle = COLORS.line;
  for (const spotX of [FIELD.left + 120, FIELD.right - 120]) {
    ctx.beginPath();
    ctx.arc(spotX, FIELD.midY, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  drawPenaltyArc(ctx, FIELD.left + 120, FIELD.left + boxDepth, 1);
  drawPenaltyArc(ctx, FIELD.right - 120, FIELD.right - boxDepth, -1);

  drawCornerArc(ctx, FIELD.left, FIELD.top, 0, Math.PI / 2);
  drawCornerArc(ctx, FIELD.right, FIELD.top, Math.PI / 2, Math.PI);
  drawCornerArc(ctx, FIELD.right, FIELD.bottom, Math.PI, Math.PI * 1.5);
  drawCornerArc(ctx, FIELD.left, FIELD.bottom, Math.PI * 1.5, Math.PI * 2);

  ctx.save();
  ctx.globalAlpha = 0.09;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 58px "Trebuchet MS", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('MF', FIELD.midX, FIELD.midY + 2);
  ctx.restore();

  ctx.restore();

  drawCornerFlags(ctx);
}

function drawCornerFlags(ctx) {
  const corners = [
    [FIELD.left, FIELD.top, 1, 1],
    [FIELD.right, FIELD.top, -1, 1],
    [FIELD.left, FIELD.bottom, 1, -1],
    [FIELD.right, FIELD.bottom, -1, -1],
  ];
  ctx.save();
  ctx.lineWidth = 2;
  for (const [x, y, sx, sy] of corners) {
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - sx * 5, y - sy * 15);
    ctx.stroke();
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath();
    ctx.moveTo(x - sx * 5, y - sy * 15);
    ctx.lineTo(x - sx * 20, y - sy * 19);
    ctx.lineTo(x - sx * 5, y - sy * 7);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawOneGoal(ctx, side) {
  const left = side === 'left';
  const lineX = left ? FIELD.left : FIELD.right;
  const backX = left ? FIELD.left - GOAL.depth : FIELD.right + GOAL.depth;
  const top = FIELD.midY - GOAL.halfMouth;
  const bottom = FIELD.midY + GOAL.halfMouth;
  const x0 = Math.min(lineX, backX);
  const w = GOAL.depth;

  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(x0 + 3, top + 5, w, bottom - top);

  ctx.fillStyle = 'rgba(14,38,28,0.92)';
  ctx.fillRect(x0, top, w, bottom - top);

  ctx.beginPath();
  ctx.rect(x0, top, w, bottom - top);
  ctx.clip();
  ctx.strokeStyle = 'rgba(230,255,242,0.56)';
  ctx.lineWidth = 1.2;
  for (let x = x0; x <= x0 + w; x += 8) {
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x, bottom);
    ctx.stroke();
  }
  for (let y = top; y <= bottom; y += 8) {
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(x0 + w, y);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = '#f4fff8';
  ctx.lineWidth = 3.5;
  ctx.strokeRect(x0, top, w, bottom - top);
  ctx.fillStyle = '#ffffff';
  for (const py of [top, bottom]) {
    ctx.beginPath();
    ctx.arc(lineX, py, 4.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillRect(left ? FIELD.left - 2 : FIELD.right - 1, top, 3, bottom - top);
  ctx.restore();
}

export function drawGoals(ctx) {
  drawOneGoal(ctx, 'left');
  drawOneGoal(ctx, 'right');
}

export function inGoalMouth(y) {
  return y > FIELD.midY - GOAL.halfMouth + 4 && y < FIELD.midY + GOAL.halfMouth - 4;
}
