// "Listen" buttons: a few key presses synthesised with the Web Audio API.
// No audio files needed. These are approximations of each switch family, not recordings -
// tweak the numbers in PROFILES to taste (freq = pitch in Hz, dur = length in seconds, gain = loudness).

let context = null;
let master = null;
const noiseCache = new WeakMap();

function getContext() {
  if (!context) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    context = new AudioCtx();
  }
  return context;
}

// The final volume stage: a gentle compressor so several key presses never clip.
function getMaster(ac) {
  if (!master) {
    const compressor = ac.createDynamicsCompressor();
    const gain = ac.createGain();
    gain.gain.value = 0.9;
    gain.connect(compressor);
    compressor.connect(ac.destination);
    master = gain;
  }
  return master;
}

// Half a second of white noise, made once per audio context and reused.
function noiseBuffer(ac) {
  let buffer = noiseCache.get(ac);
  if (!buffer) {
    buffer = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.6), ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noiseCache.set(ac, buffer);
  }
  return buffer;
}

// A short filtered burst of noise = the "click" / "clack" part of a key press.
function burst(ac, dest, time, { type, freq, q = 1, dur, gain }) {
  const source = ac.createBufferSource();
  source.buffer = noiseBuffer(ac);
  const filter = ac.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const env = ac.createGain();
  env.gain.setValueAtTime(gain, time);
  env.gain.exponentialRampToValueAtTime(0.0001, time + dur);
  source.connect(filter).connect(env).connect(dest);
  source.start(time, Math.random() * 0.5, dur + 0.02); // random spot in the noise so no two presses are identical
}

// A quickly falling sine wave = the low "thock" of the case and plate.
function thump(ac, dest, time, { freq, endFreq, dur, gain }) {
  const osc = ac.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, time);
  osc.frequency.exponentialRampToValueAtTime(endFreq, time + dur);
  const env = ac.createGain();
  env.gain.setValueAtTime(gain, time);
  env.gain.exponentialRampToValueAtTime(0.0001, time + dur);
  osc.connect(env).connect(dest);
  osc.start(time);
  osc.stop(time + dur + 0.02);
}

// v = small random variation so repeated presses don't sound like a loop: { pitch, gain }
const PROFILES = {
  // Smooth and deep: no bump, no click.
  linear(ac, dest, t, v) {
    thump(ac, dest, t, { freq: 170 * v.pitch, endFreq: 70, dur: 0.11, gain: 0.55 * v.gain });
    burst(ac, dest, t, { type: 'lowpass', freq: 1400, q: 0.7, dur: 0.05, gain: 0.5 * v.gain });
    burst(ac, dest, t + 0.09, { type: 'lowpass', freq: 900, q: 0.7, dur: 0.035, gain: 0.18 * v.gain });
  },
  // A soft bump on the way down, then a slightly firmer bottom-out.
  tactile(ac, dest, t, v) {
    burst(ac, dest, t, { type: 'bandpass', freq: 1100 * v.pitch, q: 1.2, dur: 0.018, gain: 0.28 * v.gain });
    thump(ac, dest, t + 0.03, { freq: 210 * v.pitch, endFreq: 85, dur: 0.1, gain: 0.5 * v.gain });
    burst(ac, dest, t + 0.03, { type: 'lowpass', freq: 2200, q: 0.8, dur: 0.045, gain: 0.45 * v.gain });
    burst(ac, dest, t + 0.1, { type: 'lowpass', freq: 1200, q: 0.7, dur: 0.035, gain: 0.2 * v.gain });
  },
  // Sharp, bright click on the way down and another one on release.
  clicky(ac, dest, t, v) {
    burst(ac, dest, t, { type: 'bandpass', freq: 3600 * v.pitch, q: 3.5, dur: 0.012, gain: 0.7 * v.gain });
    burst(ac, dest, t, { type: 'highpass', freq: 5000, q: 0.7, dur: 0.006, gain: 0.35 * v.gain });
    thump(ac, dest, t + 0.025, { freq: 240 * v.pitch, endFreq: 110, dur: 0.08, gain: 0.35 * v.gain });
    burst(ac, dest, t + 0.025, { type: 'lowpass', freq: 2500, q: 0.8, dur: 0.04, gain: 0.35 * v.gain });
    burst(ac, dest, t + 0.09, { type: 'bandpass', freq: 3000 * v.pitch, q: 3, dur: 0.01, gain: 0.45 * v.gain });
  },
};

// When each key press happens, in seconds - uneven, like real typing.
const RHYTHM = [0, 0.17, 0.33, 0.47, 0.66, 0.79, 0.95];

/**
 * Schedule a short burst of typing on any audio context (live or offline).
 * Returns how many seconds the sound lasts.
 */
export function scheduleSound(ac, dest, type, startTime = 0) {
  const press = PROFILES[type] || PROFILES.linear;
  const begin = startTime + 0.05;
  for (const offset of RHYTHM) {
    const variation = { pitch: 0.94 + Math.random() * 0.12, gain: 0.85 + Math.random() * 0.3 };
    press(ac, dest, begin + offset + (Math.random() - 0.5) * 0.02, variation);
  }
  return 0.05 + RHYTHM[RHYTHM.length - 1] + 0.25;
}

// Play the sound of a switch type. Resolves when it has finished.
// Must be called from a click/tap: browsers block audio that starts on its own.
export async function playSwitch(type = 'linear') {
  const ac = getContext();
  if (!ac) throw new Error('Web Audio is not supported in this browser');
  if (ac.state === 'suspended') await ac.resume();
  const seconds = scheduleSound(ac, getMaster(ac), type, ac.currentTime);
  await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
}
