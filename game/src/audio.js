// WebAudio synth blips only — no audio files, no network. Lazily created on first input
// so browsers never block an autoplay attempt; every call is a no-op without a context.

let ctx = null;

export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch {
    ctx = null;
  }
}

function tone(freq, dur, type = 'square', gain = 0.05, slide = 0) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur);
}

export function sfx(name) {
  if (!ctx) return;
  if (name === 'card') tone(520, 0.07, 'triangle', 0.04);
  else if (name === 'hit') tone(180, 0.12, 'sawtooth', 0.06, -110);
  else if (name === 'block') tone(320, 0.09, 'square', 0.04);
  else if (name === 'heal') { tone(440, 0.1, 'sine', 0.05); tone(660, 0.14, 'sine', 0.04); }
  else if (name === 'turn') tone(260, 0.08, 'triangle', 0.04);
  else if (name === 'win') { tone(523, 0.12, 'triangle', 0.06); tone(659, 0.12, 'triangle', 0.06); tone(784, 0.2, 'triangle', 0.06); }
  else if (name === 'lose') tone(220, 0.4, 'sawtooth', 0.05, -140);
}
