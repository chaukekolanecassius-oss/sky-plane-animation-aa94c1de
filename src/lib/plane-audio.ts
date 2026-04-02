// Plane engine sound (MP3) + pilot announcements using SpeechSynthesis

let engineAudio: HTMLAudioElement | null = null;
let isPlaying = false;

export function startEngineSound() {
  if (isPlaying) return;
  
  try {
    engineAudio = new Audio("/sounds/plane-engine.mp3");
    engineAudio.loop = true;
    engineAudio.volume = 0.3;
    
    const playPromise = engineAudio.play();
    if (playPromise) {
      playPromise
        .then(() => {
          isPlaying = true;
        })
        .catch(() => {
          // Autoplay blocked — retry on next user interaction
          const resumeAudio = () => {
            if (engineAudio && !isPlaying) {
              engineAudio.play().then(() => {
                isPlaying = true;
              }).catch(() => {});
            }
            document.removeEventListener("click", resumeAudio);
            document.removeEventListener("touchstart", resumeAudio);
          };
          document.addEventListener("click", resumeAudio, { once: true });
          document.addEventListener("touchstart", resumeAudio, { once: true });
        });
    }
  } catch {
    // Browser doesn't support Audio
  }
}

export function stopEngineSound() {
  if (!engineAudio) return;
  const audio = engineAudio;
  const fade = setInterval(() => {
    if (audio.volume > 0.05) {
      audio.volume = Math.max(0, audio.volume - 0.02);
    } else {
      clearInterval(fade);
      audio.pause();
      audio.currentTime = 0;
      engineAudio = null;
      isPlaying = false;
    }
  }, 100);
}

// ── Pilot messages: SHORT and focused ──
const PILOT_MESSAGES = {
  takeoff: [
    "Welcome aboard! Departing {origin}, heading to {destination}. Distance: {distanceKm} kilometres. Flight time: {flightDuration}. We'll pass over {flyoverCount} countries. Quiz at landing!",
  ],
  halfway: [
    "Halfway there! About {halfDistanceKm} kilometres to {destination}. Stay sharp for the quiz!",
  ],
  landing: [
    "We've arrived at {destination}! That was {distanceKm} kilometres from {origin}. Quiz time!",
  ],
  flyover: [
    "Now entering {country} airspace. Weather: {countryWeather}. Country {flyoverNumber} of {flyoverCount}.",
  ],
  destFacts: [
    "Approaching {destination}. Temperature: {temp}, {climate}. Must-see: {attractions}. Landing at {landingTime}.",
  ],
};

// ── Speech engine with strict single-speaker guarantee ──
let isSpeaking = false;
let speechQueue: string[] = [];
let lastSpokenText = ""; // prevent exact duplicates

function getFemalVoice(): SpeechSynthesisVoice | null {
  const voices = speechSynthesis.getVoices();
  const femaleNames = ["samantha", "victoria", "karen", "fiona", "zira", "hazel", "susan", "female"];
  return (
    voices.find(v => v.lang.startsWith("en") && femaleNames.some(n => v.name.toLowerCase().includes(n))) ||
    voices.find(v => v.lang.startsWith("en")) ||
    null
  );
}

function speakNext() {
  if (isSpeaking || speechQueue.length === 0) return;
  if (!("speechSynthesis" in window)) return;

  // Cancel any lingering speech
  speechSynthesis.cancel();

  const msg = speechQueue.shift()!;
  
  // Skip exact duplicate of last message
  if (msg === lastSpokenText) {
    speakNext();
    return;
  }
  lastSpokenText = msg;
  isSpeaking = true;

  const utterance = new SpeechSynthesisUtterance(msg);
  utterance.rate = 0.92;
  utterance.pitch = 1.1;
  utterance.volume = 1.0;
  const voice = getFemalVoice();
  if (voice) utterance.voice = voice;

  utterance.onend = () => {
    isSpeaking = false;
    // Small gap between messages
    setTimeout(speakNext, 800);
  };
  utterance.onerror = () => {
    isSpeaking = false;
    setTimeout(speakNext, 800);
  };

  speechSynthesis.speak(utterance);
}

/** Primary way to speak — queues message, never interrupts */
function queueSpeak(msg: string) {
  speechQueue.push(msg);
  if (!isSpeaking) speakNext();
}

/** High-priority: cancels everything and speaks immediately */
function speakNow(msg: string) {
  speechQueue = [];
  speechSynthesis.cancel();
  isSpeaking = false;
  lastSpokenText = "";
  queueSpeak(msg);
}

// ── Deduplication: track which announcement types have been spoken ──
const spokenTypes = new Set<string>();

export function playPilotAnnouncement(
  type: keyof typeof PILOT_MESSAGES,
  context?: Record<string, string | undefined>
) {
  // Build a unique key to prevent re-triggering
  const dedupeKey = type === "flyover" ? `flyover-${context?.country}` : type;
  if (spokenTypes.has(dedupeKey)) return;
  spokenTypes.add(dedupeKey);

  const messages = PILOT_MESSAGES[type];
  let msg = messages[Math.floor(Math.random() * messages.length)];

  if (context) {
    for (const [key, value] of Object.entries(context)) {
      if (value) {
        msg = msg.replace(new RegExp(`\\{${key}\\}`, "g"), value);
      }
    }
  }

  // Takeoff and landing are high-priority (interrupt)
  if (type === "takeoff" || type === "landing") {
    speakNow(msg);
  } else {
    queueSpeak(msg);
  }
}

export function playContextAnnouncement(
  _originName: string,
  _destName: string,
  _timeRemaining: number,
  _progress: number,
  _currentCountry: string
) {
  // Disabled — context announcements caused repetitive chatter
}

export function queuePilotMessage(msg: string) {
  queueSpeak(msg);
}

export function stopPilotAnnouncements() {
  speechQueue = [];
  isSpeaking = false;
  lastSpokenText = "";
  spokenTypes.clear();
  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
  }
}
