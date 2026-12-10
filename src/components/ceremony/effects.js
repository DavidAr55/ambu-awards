// Confetti and synthesized sounds for the ceremony. No audio files: everything is made with Web Audio.
const GOLD = ["#b38f45", "#d9bd77", "#f1e8d6", "#8c7024", "#e2c987"];

// Gold rain from both sides of the screen, for the winner of the case.
export async function cannons() {
  const confetti = (await import("canvas-confetti")).default;
  const fire = (x, angle) =>
    confetti({ particleCount: 90, angle, spread: 60, startVelocity: 62, origin: { x, y: 0.75 }, colors: GOLD });
  fire(0, 60);
  fire(1, 120);
  setTimeout(() => confetti({ particleCount: 160, spread: 160, startVelocity: 35, origin: { y: 0.35 }, colors: GOLD, scalar: 1.2 }), 350);
}

let context;
const audio = () => {
  try {
    context ??= new (window.AudioContext || window.webkitAudioContext)();
    if (context.state === "suspended") context.resume();
    return context;
  } catch {
    return null;
  }
};

const tone = (ctx, { frequency, type = "sine", start = 0, duration = 0.2, volume = 0.1 }) => {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  const at = ctx.currentTime + start;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, at);
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(at);
  oscillator.stop(at + duration);
};

// Filtered white noise: the raw material for drums, cracks and whooshes.
const noise = (ctx, { start = 0, duration = 0.2, volume = 0.1, filter = "lowpass", frequency = 800, sweepTo }) => {
  const length = Math.ceil(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  const biquad = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  const at = ctx.currentTime + start;
  source.buffer = buffer;
  biquad.type = filter;
  biquad.frequency.setValueAtTime(frequency, at);
  if (sweepTo) biquad.frequency.exponentialRampToValueAtTime(sweepTo, at + duration);
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  source.connect(biquad).connect(gain).connect(ctx.destination);
  source.start(at);
};

// A drumroll that speeds up and swells while the seal is about to give way.
export function drumroll(duration = 1.8) {
  const ctx = audio();
  if (!ctx) return;
  let at = 0;
  let gap = 0.11;
  while (at < duration) {
    const swell = 0.05 + (at / duration) * 0.12;
    noise(ctx, { start: at, duration: 0.09, volume: swell, frequency: 380 });
    tone(ctx, { frequency: 95, start: at, duration: 0.08, volume: swell * 0.6 });
    at += gap;
    gap = Math.max(0.035, gap * 0.93);
  }
}

// The wax seal cracking.
export function crack() {
  const ctx = audio();
  if (!ctx) return;
  noise(ctx, { duration: 0.18, volume: 0.35, filter: "highpass", frequency: 1800 });
  noise(ctx, { start: 0.03, duration: 0.3, volume: 0.2, frequency: 600 });
  tone(ctx, { frequency: 60, type: "sine", duration: 0.4, volume: 0.25 });
}

// The flap swinging open.
export function whoosh() {
  const ctx = audio();
  if (ctx) noise(ctx, { duration: 0.7, volume: 0.18, filter: "bandpass", frequency: 300, sweepTo: 2600 });
}

// Sparkles while the card rises out of the envelope.
export function shimmer() {
  const ctx = audio();
  if (!ctx) return;
  for (let i = 0; i < 14; i++) {
    tone(ctx, { frequency: 1800 + Math.random() * 2200, start: i * 0.08, duration: 0.35, volume: 0.025 });
  }
}

// A rising gold fanfare when the winner lands.
export function fanfare() {
  const ctx = audio();
  if (!ctx) return;
  [523.25, 659.25, 783.99, 1046.5].forEach((frequency, i) =>
    tone(ctx, { frequency, type: "triangle", start: i * 0.11, duration: 0.5, volume: 0.09 }),
  );
  [1046.5, 1318.5, 1568].forEach((frequency) => tone(ctx, { frequency, start: 0.5, duration: 1.6, volume: 0.05 }));
}
