let ctx = null;
let master = null;
let enabled = true;

function ensureContext() {
  if (!enabled) return null;
  try {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      master = ctx.createGain();
      master.gain.value = 0.16;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  } catch {
    enabled = false;
    return null;
  }
}

function tone(freq, duration, type = 'sine', volume = 0.5, slideTo = null, delay = 0) {
  const audio = ensureContext();
  if (!audio) return;
  const t0 = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + duration);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + duration + 0.03);
}

export function playKick(power = 1) {
  tone(150 + power * 60, 0.075, 'square', 0.35, 70);
}

export function playWhistle() {
  tone(1750, 0.18, 'triangle', 0.32, 1500);
  tone(2200, 0.14, 'sine', 0.2, 1950, 0.03);
}

export function playGoal() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => tone(freq, 0.22, 'square', 0.24, freq * 1.01, i * 0.11));
  tone(130.8, 0.5, 'sawtooth', 0.12, 98, 0.05);
}

export function playFullTime() {
  playWhistle();
  tone(880, 0.22, 'sine', 0.2, 880, 0.25);
  playWhistle();
}

export function playUi() {
  tone(660, 0.06, 'sine', 0.18, 880);
}

export function unlockAudio() {
  ensureContext();
}

export function toggleSound() {
  enabled = !enabled;
  if (!enabled && master && ctx) master.gain.value = 0;
  else if (master && ctx) master.gain.value = 0.16;
  return enabled;
}

export function soundEnabled() {
  return enabled;
}
