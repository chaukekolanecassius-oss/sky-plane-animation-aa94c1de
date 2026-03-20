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
  masterGain.gain.linearRampToValueAtTime(0.02, ctx.currentTime + 0.5);
  masterGain.gain.linearRampToValueAtTime(0.055, ctx.currentTime + 3);
  masterGain.connect(ctx.destination);

  const oscillators: OscillatorNode[] = [];
  const noiseSources: AudioBufferSourceNode[] = [];

  // === LAYER 1: Deep engine rumble ===
  const rumble = ctx.createOscillator();
  rumble.type = "sawtooth";
  rumble.frequency.setValueAtTime(55, ctx.currentTime);
  const rumbleLfo = ctx.createOscillator();
  rumbleLfo.frequency.setValueAtTime(0.15, ctx.currentTime);
  const rumbleLfoGain = ctx.createGain();
  rumbleLfoGain.gain.setValueAtTime(2, ctx.currentTime);
  rumbleLfo.connect(rumbleLfoGain).connect(rumble.frequency);
  rumbleLfo.start();
  oscillators.push(rumbleLfo);

  const rumbleGain = ctx.createGain();
  rumbleGain.gain.setValueAtTime(0.35, ctx.currentTime);
  const rumbleLP = ctx.createBiquadFilter();
  rumbleLP.type = "lowpass";
  rumbleLP.frequency.setValueAtTime(120, ctx.currentTime);
  rumbleLP.Q.setValueAtTime(1.5, ctx.currentTime);
  rumble.connect(rumbleLP).connect(rumbleGain).connect(masterGain);
  rumble.start();
  oscillators.push(rumble);

  // === LAYER 2: Turbine whine ===
  const turbine = ctx.createOscillator();
  turbine.type = "sine";
  turbine.frequency.setValueAtTime(320, ctx.currentTime);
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
  const brownBP = ctx.createBiquadFilter();
  brownBP.type = "bandpass";
  brownBP.frequency.setValueAtTime(200, ctx.currentTime);
  brownBP.Q.setValueAtTime(0.7, ctx.currentTime);
  brownNoise.connect(brownBP).connect(brownGain).connect(masterGain);
  brownNoise.start();
  noiseSources.push(brownNoise);

  // === LAYER 5: Pink noise for wind ===
  const pinkBuffer = createPinkNoise(ctx, 4);
  const pinkNoise = ctx.createBufferSource();
  pinkNoise.buffer = pinkBuffer;
  pinkNoise.loop = true;
  const pinkGain = ctx.createGain();
  pinkGain.gain.setValueAtTime(0.25, ctx.currentTime);
  const pinkHP = ctx.createBiquadFilter();
  pinkHP.type = "highpass";
  pinkHP.frequency.setValueAtTime(800, ctx.currentTime);
  pinkHP.Q.setValueAtTime(0.5, ctx.currentTime);
  const pinkLP = ctx.createBiquadFilter();
  pinkLP.type = "lowpass";
  pinkLP.frequency.setValueAtTime(4000, ctx.currentTime);
  pinkNoise.connect(pinkHP).connect(pinkLP).connect(pinkGain).connect(masterGain);
  pinkNoise.start();
  noiseSources.push(pinkNoise);

  // === LAYER 6: Sub-bass vibration ===
  const sub = ctx.createOscillator();
  sub.type = "sine";
  sub.frequency.setValueAtTime(30, ctx.currentTime);
  const subGain = ctx.createGain();
  subGain.gain.setValueAtTime(0.15, ctx.currentTime);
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

  // === Master compressor ===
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
    "Ladies and gentlemen, this is your captain speaking. We are now departing from {origin}. Cabin crew, prepare for takeoff. I'll need you to solve some math questions on our journey — here's your first one!",
    "Good day passengers. Welcome aboard Math Journey Airlines. We are leaving {origin} now. Engines are at full thrust — wheels up! Let's start with a question.",
    "Welcome aboard! We're taking off from {origin}. Our destination is {destination}. I'm going to ask you some questions along the way. Let's begin!",
  ],
  correct: [
    "Excellent calculation! Climbing to a higher altitude.",
    "Well done, navigator! Increasing speed.",
    "Outstanding answer! Boosting our engines.",
    "Perfect! That puts us ahead of schedule.",
  ],
  wrong: [
    "Minor turbulence ahead. Let's recalculate and try again.",
    "We hit a crosswind. Stay focused, navigator!",
  ],
  halfway: [
    "Attention passengers, we have reached cruising altitude. We are now halfway to our destination.",
    "This is your captain. We are at the midpoint of our journey. Sit back and relax.",
  ],
  landing: [
    "Attention passengers, we have arrived at {destination}! Welcome to {destination}. Thank you for flying with Math Journey Airlines. We hope you enjoyed the flight!",
    "Ladies and gentlemen, we've touched down in {destination}! Another successful journey. Well done on all your answers!",
    "This is your captain. We have landed safely at {destination}. Thank you for being a brilliant navigator!",
  ],
  newQuestion: [
    "We are now flying over {country}. {funFact} Anyway, I have another question for you, navigator!",
    "Attention passengers, we are passing through {country} airspace. {funFact} Time for the next question!",
    "This is your captain. We've entered {country}. {funFact} Now, let me ask you another math question.",
    "We're cruising over {country} now. {funFact} Here comes your next challenge!",
  ],
};

let lastPilotTime = 0;
const PILOT_COOLDOWN = 5000;

function speakMessage(msg: string) {
  if (!("speechSynthesis" in window)) return;

  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(msg);
  utterance.rate = 0.88;
  utterance.pitch = 0.82;
  utterance.volume = 0.75;

  const voices = speechSynthesis.getVoices();
  const preferred = voices.find((v) => v.lang.startsWith("en") && v.name.toLowerCase().includes("male"));
  const english = voices.find((v) => v.lang.startsWith("en"));
  if (preferred) utterance.voice = preferred;
  else if (english) utterance.voice = english;

  speechSynthesis.speak(utterance);
}

export function playPilotAnnouncement(
  type: keyof typeof PILOT_MESSAGES,
  context?: { origin?: string; destination?: string; country?: string }
) {
  const now = Date.now();
  if (type !== "takeoff" && type !== "landing" && type !== "newQuestion" && now - lastPilotTime < PILOT_COOLDOWN) return;

  const messages = PILOT_MESSAGES[type];
  let msg = messages[Math.floor(Math.random() * messages.length)];
  
  // Replace placeholders
  if (context?.origin) msg = msg.replace(/\{origin\}/g, context.origin);
  if (context?.destination) msg = msg.replace(/\{destination\}/g, context.destination);
  if (context?.country) msg = msg.replace(/\{country\}/g, context.country);

  speakMessage(msg);
  lastPilotTime = now;
}

// Context-aware announcements: country info & distance remaining
let lastContextTime = 0;
const CONTEXT_COOLDOWN = 20000;

export function playContextAnnouncement(
  originName: string,
  destName: string,
  kmLeft: number,
  progress: number
) {
  const now = Date.now();
  if (now - lastContextTime < CONTEXT_COOLDOWN) return;
  lastContextTime = now;

  const originCountry = originName.includes(",") ? originName.split(",").pop()?.trim() : originName;
  const destCountry = destName.includes(",") ? destName.split(",").pop()?.trim() : destName;

  const kmFormatted = kmLeft.toLocaleString();

  let msg: string;
  if (progress < 40) {
    const options = [
      `We are currently flying over the skies near ${originCountry}. We have approximately ${kmFormatted} kilometres remaining to ${destCountry}.`,
    ];
    msg = options[0];
  } else {
    const options = [
      `Passengers, we are now approaching ${destCountry} airspace. Only ${kmFormatted} kilometres to go.`,
    ];
    msg = options[0];
  }

  speakMessage(msg);
}

export function stopPilotAnnouncements() {
  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
  }
}
