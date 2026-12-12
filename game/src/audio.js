// Synthesized sound: no audio files, just oscillators and filtered
// noise shaped into card snaps, hits, coins and a low tower drone.
// Everything is created lazily on the first user gesture.

let ctx = null;
let master = null;
let muted = false;
let droneNodes = null;

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, dur, type, gain, slideTo, delay) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + (delay || 0);
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(gain || 0.18, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain, filterFreq, delay) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + (delay || 0);
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = filterFreq || 1200;
  const g = ac.createGain();
  g.gain.setValueAtTime(gain || 0.2, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

export const sfx = {
  cardPlay() { noiseBurst(0.09, 0.16, 2600); tone(520, 0.08, "triangle", 0.08, 760); },
  cardDraw() { noiseBurst(0.06, 0.07, 3400); },
  hit() { noiseBurst(0.14, 0.3, 700); tone(150, 0.16, "square", 0.12, 70); },
  bigHit() { noiseBurst(0.24, 0.38, 480); tone(110, 0.3, "sawtooth", 0.14, 45); },
  blocked() { tone(880, 0.1, "triangle", 0.12, 660); noiseBurst(0.05, 0.08, 4200); },
  blockGain() { tone(392, 0.14, "sine", 0.14); tone(587, 0.18, "sine", 0.12, null, 0.07); },
  hurt() { tone(220, 0.22, "sawtooth", 0.16, 110); noiseBurst(0.12, 0.18, 900); },
  heal() { tone(523, 0.2, "sine", 0.12); tone(659, 0.24, "sine", 0.12, null, 0.1); tone(784, 0.3, "sine", 0.1, null, 0.2); },
  coin() { tone(1320, 0.09, "square", 0.06); tone(1760, 0.16, "square", 0.06, null, 0.07); },
  potion() { tone(340, 0.18, "sine", 0.14, 680); noiseBurst(0.1, 0.06, 1800, 0.05); },
  buff() { tone(440, 0.16, "triangle", 0.13, 660); },
  debuff() { tone(330, 0.24, "triangle", 0.13, 196); },
  enemyDown() { tone(392, 0.3, "triangle", 0.16, 98); noiseBurst(0.3, 0.16, 500); },
  turnStart() { tone(660, 0.1, "sine", 0.07); },
  click() { tone(740, 0.05, "triangle", 0.06); },
  victory() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.34, "triangle", 0.15, null, i * 0.13));
  },
  defeat() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, 0.42, "triangle", 0.15, null, i * 0.17));
  },
  reward() { tone(988, 0.14, "sine", 0.1); tone(1319, 0.22, "sine", 0.1, null, 0.09); },
};

// A quiet two-oscillator drone under the whole run; start/stop with play.
export function startDrone() {
  const ac = ensureContext();
  if (!ac || droneNodes) return;
  const g = ac.createGain();
  g.gain.value = 0.035;
  const o1 = ac.createOscillator();
  o1.type = "sine";
  o1.frequency.value = 73.4;
  const o2 = ac.createOscillator();
  o2.type = "triangle";
  o2.frequency.value = 110;
  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ac.createGain();
  lfoGain.gain.value = 0.014;
  lfo.connect(lfoGain).connect(g.gain);
  o1.connect(g);
  o2.connect(g);
  g.connect(master);
  o1.start();
  o2.start();
  lfo.start();
  droneNodes = { g, o1, o2, lfo };
}

export function stopDrone() {
  if (!droneNodes) return;
  const { g, o1, o2, lfo } = droneNodes;
  const t = ctx.currentTime;
  g.gain.linearRampToValueAtTime(0.0001, t + 0.6);
  o1.stop(t + 0.7);
  o2.stop(t + 0.7);
  lfo.stop(t + 0.7);
  droneNodes = null;
}
