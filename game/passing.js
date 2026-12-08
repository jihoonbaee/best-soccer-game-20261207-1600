// Passing is a click toward the pointer: this module picks which team-mate that click means, and draws
// the receiver marker, the aimed pass lane and the space the ball is being played into.
import { FIELD } from './field.js';

/** The team-mate a pass aimed at (aimX, aimY) is meant for: the outfield player nearest the aim. */
export function pickPassReceiver(state, passer, aimX, aimY) {
  let receiver = null;
  let bestDistance = Infinity;
  for (const mate of state.teams[passer.team]) {
    if (mate.id === passer.id || mate.role === 'gk') continue;
    const d = Math.hypot(mate.x - aimX, mate.y - aimY);
    if (d < bestDistance) {
      bestDistance = d;
      receiver = mate;
    }
  }
  return receiver;
}

/** The point ahead of the receiver the ball is aimed at, so the pass meets the run instead of the boots. */
export function passLeadPoint(receiver) {
  return {
    x: receiver.x + receiver.vx * 0.18,
    y: receiver.y + receiver.vy * 0.18,
  };
}

/** The visible intent: a ringed receiver, a dashed lane to the lead point, and a target ring in the space. */
export function drawPassIndicator(ctx, state, time) {
  if (!state.passTargetId || state.phase !== 'live') return;
  const receiver = state.teams.home.find((p) => p.id === state.passTargetId);
  if (!receiver) return;
  const carrier = state.teams.home.find((p) => p.id === state.controlledId);
  const lead = passLeadPoint(receiver);

  ctx.save();
  ctx.lineCap = 'round';

  // The lane: from the ball to the space the pass is played into.
  if (carrier) {
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(state.ball.x, state.ball.y);
    ctx.lineTo(lead.x, lead.y);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,224,102,0.95)';
    ctx.lineWidth = 3;
    ctx.setLineDash([11, 8]);
    ctx.lineDashOffset = -time * 34;
    ctx.beginPath();
    ctx.moveTo(state.ball.x, state.ball.y);
    ctx.lineTo(lead.x, lead.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // The receiver: a green ring and an arrowhead, clear of the yellow active-player marker.
  const pulse = 1 + Math.sin(time * 7) * 0.1;
  ctx.strokeStyle = 'rgba(6,18,26,0.8)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(receiver.x, receiver.y, (receiver.radius + 10) * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#7bf1a8';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(receiver.x, receiver.y, (receiver.radius + 10) * pulse, 0, Math.PI * 2);
  ctx.stroke();

  // The space: a target ring where the ball is being sent.
  ctx.strokeStyle = 'rgba(6,18,26,0.7)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(lead.x, lead.y, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,224,102,0.95)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(lead.x, lead.y, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(lead.x - 20, lead.y);
  ctx.lineTo(lead.x - 9, lead.y);
  ctx.moveTo(lead.x + 9, lead.y);
  ctx.lineTo(lead.x + 20, lead.y);
  ctx.stroke();

  ctx.restore();
}

/** The receiver is inside the pitch and ahead of the carrier: what the demo scenes use to frame a pass. */
export function receiverIsDownfield(carrier, receiver) {
  return receiver.x > carrier.x && receiver.x < FIELD.right && receiver.y > FIELD.top && receiver.y < FIELD.bottom;
}
