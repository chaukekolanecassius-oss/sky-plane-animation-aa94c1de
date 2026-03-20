// Plane engine sound + pilot announcements using Web Audio API

let audioCtx: AudioContext | null = null;
let engineNodes: { oscillators: OscillatorNode[]; gainNode: GainNode } | null = null;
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

export function startEngineSound() {
  if (isPlaying) return;
  const ctx = getAudioContext();

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0, ctx.currentTime);
  masterGain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 1.5);
  masterGain.connect(ctx.destination);

  // Low rumble
  const osc1 = ctx.createOscillator();
  osc1.type = "sawtooth";
  osc1.frequency.setValueAtTime(80, ctx.currentTime);
  const g1 = ctx.createGain();
  g1.gain.setValueAtTime(0.5, ctx.currentTime);
  osc1.connect(g1).connect(masterGain);

  // Mid drone
  const osc2 = ctx.createOscillator();
  osc2.type = "triangle";
  osc2.frequency.setValueAtTime(160, ctx.currentTime);
  const g2 = ctx.createGain();
  g2.gain.setValueAtTime(0.3, ctx.currentTime);
  osc2.connect(g2).connect(masterGain);

  // High whine (turbine)
  const osc3 = ctx.createOscillator();
  osc3.type = "sine";
  osc3.frequency.setValueAtTime(440, ctx.currentTime);
  const g3 = ctx.createGain();
  g3.gain.setValueAtTime(0.08, ctx.currentTime);
  osc3.connect(g3).connect(masterGain);

  // Noise for wind effect
  const bufferSize = ctx.sampleRate * 2;
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;
  noise.loop = true;
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.15, ctx.currentTime);

  // Low-pass filter for wind
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(600, ctx.currentTime);
  noise.connect(filter).connect(noiseGain).connect(masterGain);

  // Subtle frequency modulation for realism
  const lfo = ctx.createOscillator();
  lfo.frequency.setValueAtTime(0.3, ctx.currentTime);
  const lfoGain = ctx.createGain();
  lfoGain.gain.setValueAtTime(3, ctx.currentTime);
  lfo.connect(lfoGain).connect(osc1.frequency);
  lfo.start();

  osc1.start();
  osc2.start();
  osc3.start();
  noise.start();

  engineNodes = { oscillators: [osc1, osc2, osc3, lfo], gainNode: masterGain };
  // Store noise source for cleanup
  (engineNodes as any).noise = noise;
  isPlaying = true;
}

export function stopEngineSound() {
  if (!engineNodes || !audioCtx) return;
  const ctx = audioCtx;
  const { gainNode, oscillators } = engineNodes;

  gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + 2);

  setTimeout(() => {
    oscillators.forEach((o) => { try { o.stop(); } catch {} });
    try { (engineNodes as any).noise?.stop(); } catch {}
    engineNodes = null;
    isPlaying = false;
  }, 2500);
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
const PILOT_COOLDOWN = 8000; // ms between pilot messages

export function playPilotAnnouncement(type: keyof typeof PILOT_MESSAGES) {
  const now = Date.now();
  if (type !== "takeoff" && type !== "landing" && now - lastPilotTime < PILOT_COOLDOWN) return;

  if (!("speechSynthesis" in window)) return;

  const messages = PILOT_MESSAGES[type];
  const msg = messages[Math.floor(Math.random() * messages.length)];

  // Cancel any current speech
  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(msg);
  utterance.rate = 0.9;
  utterance.pitch = 0.85;
  utterance.volume = 0.7;

  // Try to get a male voice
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
