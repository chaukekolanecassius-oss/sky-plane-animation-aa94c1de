// Plane engine sound (MP3) + pilot announcements using SpeechSynthesis

let engineAudio: HTMLAudioElement | null = null;
let isPlaying = false;

export function startEngineSound() {
  if (isPlaying) return;
  engineAudio = new Audio("/sounds/plane-engine.mp3");
  engineAudio.loop = true;
  engineAudio.volume = 0.3;
  engineAudio.play().catch(() => {});
  isPlaying = true;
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

// Pilot announcements using SpeechSynthesis
const PILOT_MESSAGES = {
  takeoff: [
    "Ladies and gentlemen, this is your captain speaking. We are now departing from {origin} at {takeoffTime}. Our destination today is {destination}, approximately {distanceKm} kilometres away. The flight will take about {flightDuration}. We'll be flying over {flyoverCount} countries along the way. Pay close attention — there will be a quiz when we land!",
    "Good day passengers. Welcome aboard Sky Explorer Airlines. Takeoff time: {takeoffTime}, departing {origin}. We're heading to {destination}, a distance of {distanceKm} kilometres, with an estimated flight time of {flightDuration}. We'll pass over {flyoverCount} countries. Listen carefully — you'll be quizzed at landing!",
    "Welcome aboard! Departing {origin} at {takeoffTime}. Our destination is {destination}, {distanceKm} kilometres away. Expected landing at {landingTime} after a {flightDuration} flight. We'll cross {flyoverCount} countries. Remember everything I tell you — quiz at landing!",
  ],
  halfway: [
    "Attention passengers, we are now halfway to {destination}. We've covered about {halfDistanceKm} kilometres so far. Keep listening — more facts coming your way.",
    "This is your captain. We are at the midpoint of our {distanceKm} kilometre journey to {destination}. Estimated landing at {landingTime}. Stay alert — everything I mention could appear in the quiz!",
  ],
  landing: [
    "Attention passengers, we have arrived at {destination} at {landingTime}! That was a {distanceKm} kilometre journey from {origin}, and we flew over {flyoverList}. Thank you for flying with Sky Explorer Airlines. Now let's see how much you remember!",
    "Ladies and gentlemen, we've touched down in {destination}! Landing time: {landingTime}. We covered {distanceKm} kilometres and passed over {flyoverCount} countries. Time for the travel quiz!",
    "This is your captain. We have landed safely at {destination} at {landingTime} after flying {distanceKm} kilometres from {origin}. Countries we flew over: {flyoverList}. Quiz time!",
  ],
  flyover: [
    "Attention all passengers! We are now entering the airspace of {country}! Look out your windows — that's {country} below us! The weather down in {country} is {countryWeather}. That's country number {flyoverNumber} of {flyoverCount} on our route. Remember the name: {country}!",
    "Ladies and gentlemen, look below! We are flying over {country} right now! {country} — remember that name! Current weather in {country}: {countryWeather}. We've now passed {flyoverNumber} of {flyoverCount} countries. Pay attention!",
    "This is your captain. We have just entered {country} airspace! {country} is right beneath us. Weather conditions in {country}: {countryWeather}. That's {flyoverNumber} of {flyoverCount} countries on today's journey. Keep {country} in your memory!",
    "Passengers, we're now cruising over {country}! Take a good look at {country}. The weather in {country} right now is {countryWeather}. Country number {flyoverNumber} of {flyoverCount}. Don't forget: {country}!",
  ],
  destFacts: [
    "As we approach {destination}, here's what you should know: The temperature there is {temp}, with {climate} weather. The best time to visit is {bestTime}. Must-see attractions include {attractions}. Our estimated landing time is {landingTime}.",
    "Getting closer to {destination}! Quick briefing: expect {temp} temperatures and {climate} conditions. Don't miss {attractions}! We should land at {landingTime}. Best visiting season: {bestTime}.",
  ],
};

let lastPilotTime = 0;
const PILOT_COOLDOWN = 3000;

/** Track whether the pilot (high-priority) is currently speaking */
let pilotSpeaking = false;

/** Queue of messages waiting to be spoken */
let messageQueue: string[] = [];
let processingQueue = false;

function speakMessage(msg: string, isPilot = true) {
  if (!("speechSynthesis" in window)) return;

  if (isPilot) {
    speechSynthesis.cancel();
    pilotSpeaking = true;
  } else if (pilotSpeaking || speechSynthesis.speaking) {
    return;
  }

  const utterance = new SpeechSynthesisUtterance(msg);
  utterance.rate = 0.88;
  utterance.pitch = 1.1;
  utterance.volume = 1.0;

  const voices = speechSynthesis.getVoices();
  const preferredFemale = voices.find((v) => v.lang.startsWith("en") && v.name.toLowerCase().includes("female"));
  const anyFemale = voices.find((v) => v.lang.startsWith("en") && (v.name.toLowerCase().includes("samantha") || v.name.toLowerCase().includes("victoria") || v.name.toLowerCase().includes("karen") || v.name.toLowerCase().includes("fiona") || v.name.toLowerCase().includes("zira") || v.name.toLowerCase().includes("hazel") || v.name.toLowerCase().includes("susan") || v.name.toLowerCase().includes("female")));
  const english = voices.find((v) => v.lang.startsWith("en"));
  if (preferredFemale) utterance.voice = preferredFemale;
  else if (anyFemale) utterance.voice = anyFemale;
  else if (english) utterance.voice = english;

  if (isPilot) {
    utterance.onend = () => {
      pilotSpeaking = false;
      processNextInQueue();
    };
    utterance.onerror = () => {
      pilotSpeaking = false;
      processNextInQueue();
    };
  }

  speechSynthesis.speak(utterance);
}

function processNextInQueue() {
  if (messageQueue.length === 0) {
    processingQueue = false;
    return;
  }
  const next = messageQueue.shift()!;
  setTimeout(() => speakMessage(next), 1500);
}

/** Queue a message to be spoken after the current one finishes */
export function queuePilotMessage(msg: string) {
  messageQueue.push(msg);
  if (!processingQueue && !pilotSpeaking) {
    processingQueue = true;
    processNextInQueue();
  }
}

// Fun facts about each country
const COUNTRY_FACTS: Record<string, string[]> = {
  "South Africa": [
    "Did you know South Africa has three capital cities? Pretoria, Cape Town, and Bloemfontein!",
    "South Africa is home to the oldest meteor scar in the world, the Vredefort Crater, which is over 2 billion years old.",
    "The world's first heart transplant was performed in Cape Town in 1967 by Dr. Christiaan Barnard.",
    "South Africa is called the Rainbow Nation because of its diverse cultures and 11 official languages.",
  ],
  "Egypt": [
    "The Great Pyramid of Giza was the tallest structure in the world for over 3,800 years!",
    "Ancient Egyptians invented toothpaste, paper, and even the 365-day calendar we still use today.",
    "Cleopatra, the famous Egyptian queen, actually lived closer in time to the Moon landing than to the building of the pyramids.",
    "The Nile River is the longest river in the world, stretching over 6,600 kilometres.",
  ],
  "France": [
    "The Eiffel Tower was originally meant to be temporary and was almost torn down in 1909!",
    "France is the most visited country in the world, welcoming nearly 90 million tourists every year.",
    "The French invented hot air balloons in 1783. The first passengers were a sheep, a duck, and a rooster!",
    "The Louvre Museum in Paris has over 380,000 artworks, and it would take 100 days to see them all.",
  ],
  "Japan": [
    "Japan has over 6,800 islands, but most people live on just four of them.",
    "Japan's bullet trains are so punctual that the average delay is just 18 seconds per year!",
    "Vending machines in Japan sell everything from hot soup to umbrellas. There are over 5 million of them!",
    "The Japanese art of folding paper, called origami, dates back over 1,000 years.",
  ],
  "Brazil": [
    "Brazil is home to the Amazon Rainforest, which produces about 20 percent of the world's oxygen.",
    "Football is almost a religion in Brazil. They've won the FIFA World Cup a record five times!",
    "The Amazon River carries more water than the next seven largest rivers combined.",
    "Brazil is so large that it borders every South American country except Chile and Ecuador.",
  ],
  "India": [
    "India invented the number zero, which changed mathematics forever!",
    "The game of chess was invented in India over 1,500 years ago. It was called Chaturanga.",
    "India has the largest postal system in the world, with over 155,000 post offices.",
    "The Taj Mahal took 22 years and 20,000 workers to build. It changes color throughout the day!",
  ],
  "Australia": [
    "Australia is both a country and a continent — the only nation to hold that title!",
    "The Great Barrier Reef is so big it can be seen from space. It stretches over 2,300 kilometres.",
    "Kangaroos can't walk backwards, which is why they appear on the Australian coat of arms — always moving forward!",
    "Australia has more than 10,000 beaches. You could visit a new one every day for 27 years!",
  ],
  "Canada": [
    "Canada has more lakes than all other countries combined — over 3 million lakes!",
    "The Trans-Canada Highway is one of the longest highways in the world at nearly 8,000 kilometres.",
    "Canada produces about 71 percent of the world's maple syrup, mostly from Quebec.",
    "The sport of ice hockey was invented in Canada in the 1800s and is now the national winter sport.",
  ],
  "Kenya": [
    "Kenya is named after Mount Kenya, Africa's second-highest mountain at 5,199 metres.",
    "The Great Wildebeest Migration in Kenya's Masai Mara involves over 1.5 million animals every year!",
    "Kenya is famous for its long-distance runners, who have won more Olympic marathon medals than any other country.",
    "Lake Nakuru in Kenya is home to millions of flamingos, turning the lake pink!",
  ],
  "Germany": [
    "Germany has over 1,500 different types of beer and more than 300 varieties of bread!",
    "The printing press was invented by Johannes Gutenberg in Germany around 1440, changing the world forever.",
    "Germany's Autobahn highway has sections with no speed limit at all!",
    "The first magazine ever published was launched in Germany in 1663.",
  ],
  "Mexico": [
    "Mexico gave the world chocolate! The ancient Aztecs drank it as a bitter, spicy beverage.",
    "Mexico City was built on top of the ancient Aztec capital of Tenochtitlán, which was on an island in a lake.",
    "Mexico is home to the world's smallest volcano, Cuexcomate, which is only 13 metres tall.",
    "The ancient Maya of Mexico invented the concept of zero independently, just like India!",
  ],
  "Thailand": [
    "Thailand is the only Southeast Asian country that was never colonised by a European power.",
    "Bangkok's full ceremonial name is 168 letters long, making it the longest city name in the world!",
    "Thailand was known as Siam until 1939. The name Thailand means Land of the Free.",
    "Thai cuisine is famous worldwide. The balance of sweet, sour, salty, and spicy flavours is considered an art form.",
  ],
};

function getCountryFact(country: string): string {
  const facts = COUNTRY_FACTS[country];
  if (!facts || facts.length === 0) {
    return `It's a beautiful view from up here over ${country}.`;
  }
  return facts[Math.floor(Math.random() * facts.length)];
}

export function playPilotAnnouncement(
  type: keyof typeof PILOT_MESSAGES,
  context?: Record<string, string | undefined>
) {
  const now = Date.now();
  if (type !== "takeoff" && type !== "landing" && type !== "flyover" && type !== "destFacts" && now - lastPilotTime < PILOT_COOLDOWN) return;

  const messages = PILOT_MESSAGES[type];
  let msg = messages[Math.floor(Math.random() * messages.length)];
  
  // Replace all {placeholder} tokens with context values
  if (context) {
    for (const [key, value] of Object.entries(context)) {
      if (value) {
        msg = msg.replace(new RegExp(`\\{${key}\\}`, "g"), value);
      }
    }
  }
  
  // Replace {funFact} with a country-specific fact if country is provided
  if (context?.country) {
    msg = msg.replace(/\{funFact\}/g, getCountryFact(context.country));
  }

  speakMessage(msg);
  lastPilotTime = now;
}

// Context-aware announcements
let lastContextTime = 0;
const CONTEXT_COOLDOWN = 20000;

export function playContextAnnouncement(
  originName: string,
  destName: string,
  timeRemaining: number,
  progress: number,
  currentCountry: string
) {
  const now = Date.now();
  if (now - lastContextTime < CONTEXT_COOLDOWN) return;
  lastContextTime = now;

  const destCountry = destName.includes(",") ? destName.split(",").pop()?.trim() : destName;

  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;
  const timeStr = minutes > 0
    ? `${minutes} minute${minutes !== 1 ? "s" : ""} and ${seconds} second${seconds !== 1 ? "s" : ""}`
    : `${seconds} second${seconds !== 1 ? "s" : ""}`;

  let msg: string;
  if (progress < 40) {
    msg = `Attention passengers, we are currently passing over ${currentCountry}. We have approximately ${timeStr} before landing in ${destCountry}. Enjoy the view!`;
  } else if (progress < 75) {
    msg = `We are now flying over ${currentCountry}, making good progress. About ${timeStr} until we land in ${destCountry}. What a journey!`;
  } else {
    msg = `Passengers, we are approaching ${destCountry}. Only ${timeStr} remaining. Almost there!`;
  }

  speakMessage(msg);
}

export function stopPilotAnnouncements() {
  messageQueue = [];
  processingQueue = false;
  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
  }
}
