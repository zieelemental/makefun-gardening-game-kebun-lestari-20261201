// Kebun Lestari — original sounds and music, synthesized live with WebAudio.
// No audio files, no borrowed loops: every blip and note is generated here.
let audioCtx = null;
let musicTimer = null;
let musicOn = false;

function ensureCtx() {
  if (!audioCtx) {
    const AC = window.AudioContext ?? window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  const ctx = ensureCtx();
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// Short watery noise burst for watering.
function waterNoise() {
  const ctx = ensureCtx();
  if (!ctx) return;
  const len = ctx.sampleRate * 0.35;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) * 0.25;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(2400, ctx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(500, ctx.currentTime + 0.35);
  const g = ctx.createGain();
  g.gain.value = 0.5;
  src.connect(filter);
  filter.connect(g);
  g.connect(ctx.destination);
  src.start();
}

export const sfx = {
  plant() { tone(220, 0.12, 'triangle', 0.15); tone(330, 0.1, 'triangle', 0.1, 0.05); },
  water() { waterNoise(); tone(520, 0.2, 'sine', 0.06, 0, 300); },
  harvest() { [523, 659, 784].forEach((f, i) => tone(f, 0.16, 'triangle', 0.14, i * 0.07)); },
  coin() { tone(988, 0.1, 'sine', 0.12); tone(1319, 0.22, 'sine', 0.12, 0.08); },
  error() { tone(160, 0.18, 'square', 0.06, 0, 120); },
  day() { [392, 523, 659].forEach((f, i) => tone(f, 0.3, 'sine', 0.08, i * 0.12)); },
  click() { tone(660, 0.05, 'triangle', 0.08); },
};

// Gentle pentatonic garden melody, one bar at a time on a timer.
const MELODY = [523, 587, 659, 784, 880, 784, 659, 587, 523, 659, 784, 880, 1047, 880, 784, 659];
const BASS = [131, 131, 165, 196, 131, 165, 196, 220];
let step = 0;

function playStep() {
  if (!musicOn) return;
  const note = MELODY[step % MELODY.length];
  tone(note, 0.5, 'sine', 0.05);
  if (step % 4 === 0) tone(BASS[(step / 4) % BASS.length], 0.9, 'triangle', 0.05);
  step += 1;
}

export function setMusic(on) {
  musicOn = on;
  if (on) {
    ensureCtx();
    if (!musicTimer) musicTimer = setInterval(playStep, 320);
  } else if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
  return musicOn;
}

export function isMusicOn() {
  return musicOn;
}

export function unlockAudio() {
  ensureCtx();
}
