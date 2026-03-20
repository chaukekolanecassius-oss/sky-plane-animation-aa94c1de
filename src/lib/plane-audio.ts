// Realistic plane engine sound + pilot announcements using Web Audio API

let audioCtx: AudioContext | null = null;
let engineNodes: {
  oscillators: OscillatorNode[];
  gainNode: GainNode;
  noiseSources: AudioBufferSourceNode[];
} | null = null;
let isPlaying = false;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

// Create shaped noise (brown noise is more realistic for engines than white noise)
function createBrownNoise(ctx: AudioContext, duration: number): AudioBuffer {
  const bufferSize = ctx.sampleRate * duration;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let lastOut = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    // Brown noise: integrate white noise
    lastOut = (lastOut + 0.02 * white) / 1.02;
    data[i] = lastOut * 3.5;
  }
  return buffer;
}

function createPinkNoise(ctx: AudioContext, duration: number): AudioBuffer {
  const bufferSize = ctx.sampleRate * duration;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    data[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
    data[i] *= 0.11;
    b6 = white * 0.115926;
  }
  return buffer;
}

export function startEngineSound() {
  if (isPlaying) return;
  const ctx = getAudioContext();

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0, ctx.currentTime);
  // Slow fade-in like a real engine spooling up
  masterGain.gain.linearRampToValueAtTime(0.02, ctx.currentTime + 0.5);
  masterGain.gain.linearRampToValueAtTime(0.055, ctx.currentTime + 3);
  masterGain.connect(ctx.destination);

  const oscillators: OscillatorNode[] = [];
  const noiseSources: AudioBufferSourceNode[] = [];

  // === LAYER 1: Deep engine rumble (low frequency) ===
  const rumble = ctx.createOscillator();
  rumble.type = "sawtooth";
  rumble.frequency.setValueAtTime(55, ctx.currentTime);
  // Subtle frequency drift for realism
  const rumbleLfo = ctx.createOscillator();
  rumbleLfo.frequency.setValueAtTime(0.15, ctx.currentTime);
  const rumbleLfoGain = ctx.createGain();
  rumbleLfoGain.gain.setValueAtTime(2, ctx.currentTime);
  rumbleLfo.connect(rumbleLfoGain).connect(rumble.frequency);
  rumbleLfo.start();
  oscillators.push(rumbleLfo);

  const rumbleGain = ctx.createGain();
  rumbleGain.gain.setValueAtTime(0.35, ctx.currentTime);
  // Low-pass to keep it rumbly
  const rumbleLP = ctx.createBiquadFilter();
  rumbleLP.type = "lowpass";
  rumbleLP.frequency.setValueAtTime(120, ctx.currentTime);
  rumbleLP.Q.setValueAtTime(1.5, ctx.currentTime);
  rumble.connect(rumbleLP).connect(rumbleGain).connect(masterGain);
  rumble.start();
  oscillators.push(rumble);

  // === LAYER 2: Turbine whine (mid-high frequency) ===
  const turbine = ctx.createOscillator();
  turbine.type = "sine";
  turbine.frequency.setValueAtTime(320, ctx.currentTime);
  // Slow spool-up effect
  turbine.frequency.linearRampToValueAtTime(380, ctx.currentTime + 4);
  const turbineLfo = ctx.createOscillator();
  turbineLfo.frequency.setValueAtTime(0.5, ctx.currentTime);
  const turbineLfoGain = ctx.createGain();
  turbineLfoGain.gain.setValueAtTime(8, ctx.currentTime);
  turbineLfo.connect(turbineLfoGain).connect(turbine.frequency);
  turbineLfo.start();
  oscillators.push(turbineLfo);

  const turbineGain = ctx.createGain();
  turbineGain.gain.setValueAtTime(0.06, ctx.currentTime);
  // Band-pass for that characteristic turbine tone
  const turbineBP = ctx.createBiquadFilter();
  turbineBP.type = "bandpass";
  turbineBP.frequency.setValueAtTime(350, ctx.currentTime);
  turbineBP.Q.setValueAtTime(3, ctx.currentTime);
  turbine.connect(turbineBP).connect(turbineGain).connect(masterGain);
  turbine.start();
  oscillators.push(turbine);

  // === LAYER 3: Second harmonic turbine ===
  const turbine2 = ctx.createOscillator();
  turbine2.type = "sine";
  turbine2.frequency.setValueAtTime(640, ctx.currentTime);
  turbine2.frequency.linearRampToValueAtTime(760, ctx.currentTime + 4);
  const t2Gain = ctx.createGain();
  t2Gain.gain.setValueAtTime(0.02, ctx.currentTime);
  turbine2.connect(t2Gain).connect(masterGain);
  turbine2.start();
  oscillators.push(turbine2);

  // === LAYER 4: Brown noise for engine body ===
  const brownBuffer = createBrownNoise(ctx, 4);
  const brownNoise = ctx.createBufferSource();
  brownNoise.buffer = brownBuffer;
  brownNoise.loop = true;
  const brownGain = ctx.createGain();
  brownGain.gain.setValueAtTime(0.6, ctx.currentTime);
  // Shape with band-pass to sound like cabin vibration
  const brownBP = ctx.createBiquadFilter();
  brownBP.type = "bandpass";
  brownBP.frequency.setValueAtTime(200, ctx.currentTime);
  brownBP.Q.setValueAtTime(0.7, ctx.currentTime);
  brownNoise.connect(brownBP).connect(brownGain).connect(masterGain);
  brownNoise.start();
  noiseSources.push(brownNoise);

  // === LAYER 5: Pink noise for high-frequency cabin air/wind ===
  const pinkBuffer = createPinkNoise(ctx, 4);
  const pinkNoise = ctx.createBufferSource();
  pinkNoise.buffer = pinkBuffer;
  pinkNoise.loop = true;
  const pinkGain = ctx.createGain();
  pinkGain.gain.setValueAtTime(0.25, ctx.currentTime);
  // High-pass to simulate air rushing
  const pinkHP = ctx.createBiquadFilter();
  pinkHP.type = "highpass";
  pinkHP.frequency.setValueAtTime(800, ctx.currentTime);
  pinkHP.Q.setValueAtTime(0.5, ctx.currentTime);
  // Slight low-pass to avoid harshness
  const pinkLP = ctx.createBiquadFilter();
  pinkLP.type = "lowpass";
  pinkLP.frequency.setValueAtTime(4000, ctx.currentTime);
  pinkNoise.connect(pinkHP).connect(pinkLP).connect(pinkGain).connect(masterGain);
  pinkNoise.start();
  noiseSources.push(pinkNoise);

  // === LAYER 6: Very low sub-bass vibration ===
  const sub = ctx.createOscillator();
  sub.type = "sine";
  sub.frequency.setValueAtTime(30, ctx.currentTime);
  const subGain = ctx.createGain();
  subGain.gain.setValueAtTime(0.15, ctx.currentTime);
  // Slow amplitude modulation for that seat-vibration feel
  const subLfo = ctx.createOscillator();
  subLfo.frequency.setValueAtTime(0.08, ctx.currentTime);
  const subLfoGain = ctx.createGain();
  subLfoGain.gain.setValueAtTime(0.06, ctx.currentTime);
  subLfo.connect(subLfoGain).connect(subGain.gain);
  subLfo.start();
  oscillators.push(subLfo);
  sub.connect(subGain).connect(masterGain);
  sub.start();
  oscillators.push(sub);

  // === Master compressor for cohesion ===
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-24, ctx.currentTime);
  compressor.knee.setValueAtTime(12, ctx.currentTime);
  compressor.ratio.setValueAtTime(4, ctx.currentTime);
  compressor.attack.setValueAtTime(0.003, ctx.currentTime);
  compressor.release.setValueAtTime(0.25, ctx.currentTime);
  masterGain.disconnect();
  masterGain.connect(compressor).connect(ctx.destination);

  engineNodes = { oscillators, gainNode: masterGain, noiseSources };
  isPlaying = true;
}

export function stopEngineSound() {
  if (!engineNodes || !audioCtx) return;
  const ctx = audioCtx;
  const { gainNode, oscillators, noiseSources } = engineNodes;

  // Realistic engine wind-down
  gainNode.gain.linearRampToValueAtTime(0.03, ctx.currentTime + 1);
  gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 3);

  setTimeout(() => {
    oscillators.forEach((o) => { try { o.stop(); } catch {} });
    noiseSources.forEach((n) => { try { n.stop(); } catch {} });
    engineNodes = null;
    isPlaying = false;
  }, 3500);
}

// Pilot announcements using SpeechSynthesis
const PILOT_MESSAGES = {
  takeoff: [
    "Ladies and gentlemen, welcome aboard Math Journey Airlines. Please fasten your seatbelts.",
    "This is your captain speaking. We are cleared for takeoff. Enjoy the flight!",
    "Good day passengers. Our math adventure begins now!",
  ],
  correct: [
    "Excellent work! We're making great progress.",
    "Well done! Increasing altitude.",
    "Outstanding! Full speed ahead!",
    "Perfect calculation! Smooth sailing!",
  ],
  wrong: [
    "Minor turbulence. Let's try again.",
    "We hit a bump. Stay focused!",
  ],
  halfway: [
    "We've reached cruising altitude. Halfway to our destination!",
  ],
  landing: [
    "Prepare for landing. We're approaching our destination!",
    "Ladies and gentlemen, we will be landing shortly. Thank you for flying with us!",
  ],
};

let lastPilotTime = 0;
const PILOT_COOLDOWN = 8000;

export function playPilotAnnouncement(type: keyof typeof PILOT_MESSAGES) {
  const now = Date.now();
  if (type !== "takeoff" && type !== "landing" && now - lastPilotTime < PILOT_COOLDOWN) return;

  if (!("speechSynthesis" in window)) return;

  const messages = PILOT_MESSAGES[type];
  const msg = messages[Math.floor(Math.random() * messages.length)];

  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(msg);
  utterance.rate = 0.9;
  utterance.pitch = 0.85;
  utterance.volume = 0.7;

  const voices = speechSynthesis.getVoices();
  const preferred = voices.find((v) => v.lang.startsWith("en") && v.name.toLowerCase().includes("male"));
  const english = voices.find((v) => v.lang.startsWith("en"));
  if (preferred) utterance.voice = preferred;
  else if (english) utterance.voice = english;

  speechSynthesis.speak(utterance);
  lastPilotTime = now;
}

export function stopPilotAnnouncements() {
  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
  }
}
