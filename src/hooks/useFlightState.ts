import { useState, useCallback, useRef, useEffect, useMemo } from "react";
import { getCountryInfo } from "@/lib/country-data";
import { COUNTRIES } from "@/hooks/useGameState";

export interface FlightLog {
  originFacts: string[];
  destFacts: string[];
  countriesPassed: { name: string; fact: string; time: string }[];
  destWeather: { temp: string; climate: string; bestTime: string };
  destAttractions: string[];
  originHistory: string;
  destHistory: string;
  distanceKm: number;
  takeoffTime: string;
  estimatedLandingTime: string;
  flightDurationMinutes: number;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
}

interface FlightState {
  origin: { name: string; x: number; y: number; lat: number; lng: number };
  destination: { name: string; x: number; y: number; lat: number; lng: number };
  flightTimeSeconds: number;
  flightStarted: boolean;
  flightComplete: boolean;
  tripNumber: number;
  score: number;
  flightLog: FlightLog;
  quizQuestions: QuizQuestion[];
  showQuiz: boolean;
  quizPassed: boolean | null;
}

function getRandomPair() {
  const shuffled = [...COUNTRIES].sort(() => Math.random() - 0.5);
  return { origin: shuffled[0], destination: shuffled[1] };
}

/** Pick flyover countries that are geographically near the flight path */
function pickFlyoverCountries(originName: string, destName: string, originLat: number, originLng: number, destLat: number, destLng: number): string[] {
  const others = COUNTRIES.filter(c => c.name !== originName && c.name !== destName);
  
  // Calculate distance from each country to the midpoint of the flight path
  const midLat = (originLat + destLat) / 2;
  const midLng = (originLng + destLng) / 2;
  
  // Score countries by proximity to the flight path (midpoint + line distance)
  const scored = others.map(c => {
    // Distance to midpoint
    const dMid = calcDistanceKm(c.lat, c.lng, midLat, midLng);
    // Distance to line between origin and dest (approximate using closest point)
    const t = Math.max(0, Math.min(1, 
      ((c.lat - originLat) * (destLat - originLat) + (c.lng - originLng) * (destLng - originLng)) /
      ((destLat - originLat) ** 2 + (destLng - originLng) ** 2 + 0.0001)
    ));
    const closestLat = originLat + t * (destLat - originLat);
    const closestLng = originLng + t * (destLng - originLng);
    const dLine = calcDistanceKm(c.lat, c.lng, closestLat, closestLng);
    return { name: c.name, score: dLine + dMid * 0.3 };
  });
  
  // Sort by proximity and take the closest 3
  scored.sort((a, b) => a.score - b.score);
  return scored.slice(0, 3).map(c => c.name);
}

function getFlightTime(tripNumber: number): number {
  return 60 + tripNumber * 10;
}

/** Calculate distance between two lat/lng points in km (Haversine) */
function calcDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

/** Generate a realistic takeoff time */
function generateTakeoffTime(): string {
  const hours = Math.floor(Math.random() * 14) + 6; // 06:00 - 20:00
  const minutes = [0, 15, 30, 45][Math.floor(Math.random() * 4)];
  const ampm = hours >= 12 ? "PM" : "AM";
  const h12 = hours > 12 ? hours - 12 : hours;
  return `${h12}:${minutes.toString().padStart(2, "0")} ${ampm}`;
}

/** Calculate landing time from takeoff + duration */
function calcLandingTime(takeoffTime: string, durationMinutes: number): string {
  const match = takeoffTime.match(/(\d+):(\d+)\s*(AM|PM)/);
  if (!match) return "Unknown";
  let hours = parseInt(match[1]);
  const mins = parseInt(match[2]);
  const ampm = match[3];
  if (ampm === "PM" && hours !== 12) hours += 12;
  if (ampm === "AM" && hours === 12) hours = 0;
  const totalMins = hours * 60 + mins + durationMinutes;
  const landH = Math.floor(totalMins / 60) % 24;
  const landM = totalMins % 60;
  const landAmpm = landH >= 12 ? "PM" : "AM";
  const landH12 = landH > 12 ? landH - 12 : landH === 0 ? 12 : landH;
  return `${landH12}:${landM.toString().padStart(2, "0")} ${landAmpm}`;
}

/** Estimate realistic flight duration based on distance */
function estimateFlightDuration(distanceKm: number): number {
  // Average commercial speed ~850 km/h
  return Math.round((distanceKm / 850) * 60);
}

function generateQuizQuestions(log: FlightLog, originName: string, destName: string): QuizQuestion[] {
  const questions: QuizQuestion[] = [];
  const allCountries = COUNTRIES.map(c => c.name);

  // Q1: Where did we depart from?
  const wrongOrigins = allCountries.filter(c => c !== originName).sort(() => Math.random() - 0.5).slice(0, 3);
  const originOptions = [originName, ...wrongOrigins].sort(() => Math.random() - 0.5);
  questions.push({
    question: "Which country did we depart from?",
    options: originOptions,
    correctIndex: originOptions.indexOf(originName),
  });

  // Q2: Where did we land?
  const wrongDests = allCountries.filter(c => c !== destName).sort(() => Math.random() - 0.5).slice(0, 3);
  const destOptions = [destName, ...wrongDests].sort(() => Math.random() - 0.5);
  questions.push({
    question: "Which country did we just land in?",
    options: destOptions,
    correctIndex: destOptions.indexOf(destName),
  });

  // Q3: Which country did we fly over?
  if (log.countriesPassed.length > 0) {
    const correct = log.countriesPassed[Math.floor(Math.random() * log.countriesPassed.length)].name;
    const wrongFlyovers = allCountries.filter(c => c !== correct && !log.countriesPassed.find(p => p.name === c)).sort(() => Math.random() - 0.5).slice(0, 3);
    const flyoverOptions = [correct, ...wrongFlyovers].sort(() => Math.random() - 0.5);
    questions.push({
      question: "Which of these countries did we fly over?",
      options: flyoverOptions,
      correctIndex: flyoverOptions.indexOf(correct),
    });
  }

  // Q4: Distance question
  {
    const correctDist = `${log.distanceKm.toLocaleString()} km`;
    const wrongDists = [
      `${(log.distanceKm + Math.round(Math.random() * 3000 + 1000)).toLocaleString()} km`,
      `${Math.max(500, log.distanceKm - Math.round(Math.random() * 3000 + 1000)).toLocaleString()} km`,
      `${(log.distanceKm + Math.round(Math.random() * 5000 + 2000)).toLocaleString()} km`,
    ];
    const distOptions = [correctDist, ...wrongDists].sort(() => Math.random() - 0.5);
    questions.push({
      question: `How far did we fly from ${originName} to ${destName}?`,
      options: distOptions,
      correctIndex: distOptions.indexOf(correctDist),
    });
  }

  // Q5: Takeoff time question
  {
    const correctTime = log.takeoffTime;
    const wrongTimes = ["7:30 AM", "10:15 AM", "2:45 PM", "6:00 PM", "8:30 AM", "11:00 AM", "4:15 PM"]
      .filter(t => t !== correctTime)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const timeOptions = [correctTime, ...wrongTimes].sort(() => Math.random() - 0.5);
    questions.push({
      question: "What time did we take off?",
      options: timeOptions,
      correctIndex: timeOptions.indexOf(correctTime),
    });
  }

  // Q6: Landing time question
  {
    const correctLanding = log.estimatedLandingTime;
    const wrongLandings = ["9:45 AM", "1:30 PM", "5:15 PM", "8:00 PM", "3:00 PM", "12:30 PM", "7:45 PM"]
      .filter(t => t !== correctLanding)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const landOptions = [correctLanding, ...wrongLandings].sort(() => Math.random() - 0.5);
    questions.push({
      question: "What time did we land?",
      options: landOptions,
      correctIndex: landOptions.indexOf(correctLanding),
    });
  }

  // Q7: Flight duration question
  {
    const correctDuration = `${Math.floor(log.flightDurationMinutes / 60)} hours ${log.flightDurationMinutes % 60} minutes`;
    const wrongDurations = [
      `${Math.floor(log.flightDurationMinutes / 60) + 2} hours ${(log.flightDurationMinutes + 30) % 60} minutes`,
      `${Math.max(1, Math.floor(log.flightDurationMinutes / 60) - 1)} hours ${(log.flightDurationMinutes + 15) % 60} minutes`,
      `${Math.floor(log.flightDurationMinutes / 60) + 1} hours ${(log.flightDurationMinutes + 45) % 60} minutes`,
    ];
    const durOptions = [correctDuration, ...wrongDurations].sort(() => Math.random() - 0.5);
    questions.push({
      question: `How long was our flight from ${originName} to ${destName}?`,
      options: durOptions,
      correctIndex: durOptions.indexOf(correctDuration),
    });
  }

  // Q8: Fact-based question about destination
  const destInfo = getCountryInfo(destName);
  if (destInfo.funFact) {
    const correctFact = destInfo.funFact;
    const wrongFacts = allCountries
      .filter(c => c !== destName)
      .map(c => getCountryInfo(c).funFact)
      .filter(Boolean)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const factOptions = [correctFact, ...wrongFacts].sort(() => Math.random() - 0.5);
    questions.push({
      question: `What is a fun fact about ${destName}?`,
      options: factOptions,
      correctIndex: factOptions.indexOf(correctFact),
    });
  }

  // Q9: Weather question
  if (log.destWeather.temp) {
    const correctTemp = log.destWeather.temp;
    const wrongTemps = allCountries
      .filter(c => c !== destName)
      .map(c => getCountryInfo(c).weather.temp)
      .filter(t => t !== correctTemp)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const tempOptions = [correctTemp, ...wrongTemps].sort(() => Math.random() - 0.5);
    questions.push({
      question: `What is the temperature range in ${destName}?`,
      options: tempOptions,
      correctIndex: tempOptions.indexOf(correctTemp),
    });
  }

  // Q10: Famous attraction
  if (destInfo.attractions.length > 0) {
    const correctAttraction = destInfo.attractions[0];
    const wrongAttractions = allCountries
      .filter(c => c !== destName)
      .map(c => getCountryInfo(c).attractions[0])
      .filter(a => a && a !== correctAttraction)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const attrOptions = [correctAttraction, ...wrongAttractions].sort(() => Math.random() - 0.5);
    questions.push({
      question: `Which of these is a famous attraction in ${destName}?`,
      options: attrOptions,
      correctIndex: attrOptions.indexOf(correctAttraction),
    });
  }

  // Q11: How many countries did we fly over?
  {
    const correctCount = `${log.countriesPassed.length} countries`;
    const wrongCounts = [
      `${log.countriesPassed.length + 2} countries`,
      `${Math.max(1, log.countriesPassed.length - 1)} countries`,
      `${log.countriesPassed.length + 1} countries`,
    ].filter(c => c !== correctCount);
    const countOptions = [correctCount, ...wrongCounts.slice(0, 3)].sort(() => Math.random() - 0.5);
    questions.push({
      question: "How many countries did we fly over during this trip?",
      options: countOptions,
      correctIndex: countOptions.indexOf(correctCount),
    });
  }

  // Shuffle and pick 6
  return questions.sort(() => Math.random() - 0.5).slice(0, 6);
}

function buildFlightLog(
  originName: string, destName: string, flyoverCountries: string[],
  originLat: number, originLng: number, destLat: number, destLng: number
): FlightLog {
  const originInfo = getCountryInfo(originName);
  const destInfo = getCountryInfo(destName);
  const distanceKm = calcDistanceKm(originLat, originLng, destLat, destLng);
  const flightDurationMinutes = estimateFlightDuration(distanceKm);
  const takeoffTime = generateTakeoffTime();
  const estimatedLandingTime = calcLandingTime(takeoffTime, flightDurationMinutes);

  return {
    originFacts: [originInfo.funFact],
    destFacts: [destInfo.funFact],
    countriesPassed: flyoverCountries.map((name, i) => {
      const info = getCountryInfo(name);
      return {
        name,
        fact: info.funFact || `${name} is a beautiful country!`,
        time: `${(i + 1) * 10} seconds into the flight`,
      };
    }),
    destWeather: destInfo.weather,
    destAttractions: destInfo.attractions,
    originHistory: originInfo.history,
    destHistory: destInfo.history,
    distanceKm,
    takeoffTime,
    estimatedLandingTime,
    flightDurationMinutes,
  };
}

export function useFlightState() {
  const [state, setState] = useState<FlightState>(() => {
    const { origin, destination } = getRandomPair();
    const flyovers = pickFlyoverCountries(origin.name, destination.name, origin.lat, origin.lng, destination.lat, destination.lng);
    return {
      origin,
      destination,
      flightTimeSeconds: getFlightTime(1),
      flightStarted: false,
      flightComplete: false,
      tripNumber: 1,
      score: 0,
      flightLog: buildFlightLog(origin.name, destination.name, flyovers, origin.lat, origin.lng, destination.lat, destination.lng),
      quizQuestions: [],
      showQuiz: false,
      quizPassed: null,
    };
  });

  const [timeRemaining, setTimeRemaining] = useState(state.flightTimeSeconds);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const flyoverCountriesRef = useRef<string[]>([]);

  useEffect(() => {
    flyoverCountriesRef.current = state.flightLog.countriesPassed.map(c => c.name);
  }, [state.flightLog]);

  const startFlight = useCallback(() => {
    setState(prev => ({ ...prev, flightStarted: true }));
  }, []);

  // Countdown timer
  useEffect(() => {
    if (!state.flightStarted || state.flightComplete) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    setTimeRemaining(state.flightTimeSeconds);
    timerRef.current = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          setState(s => ({
            ...s,
            flightComplete: true,
            quizQuestions: generateQuizQuestions(s.flightLog, s.origin.name, s.destination.name),
            showQuiz: true,
          }));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [state.flightStarted, state.flightComplete, state.flightTimeSeconds, state.tripNumber]);

  const progress = useMemo(() => {
    if (!state.flightStarted) return 0;
    if (state.flightComplete) return 100;
    const elapsed = state.flightTimeSeconds - timeRemaining;
    return Math.min((elapsed / state.flightTimeSeconds) * 100, 100);
  }, [state.flightStarted, state.flightTimeSeconds, timeRemaining, state.flightComplete]);

  const currentFlyoverCountry = useMemo(() => {
    const countries = state.flightLog.countriesPassed;
    if (countries.length === 0) return null;
    const idx = Math.min(Math.floor((progress / 100) * countries.length), countries.length - 1);
    return countries[idx];
  }, [progress, state.flightLog.countriesPassed]);

  const submitQuizAnswers = useCallback((correctCount: number, totalQuestions: number) => {
    const allCorrect = correctCount === totalQuestions;
    setState(prev => ({
      ...prev,
      score: prev.score + correctCount * 100,
      quizPassed: allCorrect,
    }));
  }, []);

  const startNewJourney = useCallback(() => {
    const { origin, destination } = getRandomPair();
    setState(prev => {
      const nextTrip = prev.tripNumber + 1;
      const flyovers = pickFlyoverCountries(origin.name, destination.name, origin.lat, origin.lng, destination.lat, destination.lng);
      return {
        origin,
        destination,
        flightTimeSeconds: getFlightTime(nextTrip),
        flightStarted: false,
        flightComplete: false,
        tripNumber: nextTrip,
        score: prev.score,
        flightLog: buildFlightLog(origin.name, destination.name, flyovers, origin.lat, origin.lng, destination.lat, destination.lng),
        quizQuestions: [],
        showQuiz: false,
        quizPassed: null,
      };
    });
  }, []);

  const restartLevel = useCallback(() => {
    setState(prev => {
      const flyovers = pickFlyoverCountries(prev.origin.name, prev.destination.name, prev.origin.lat, prev.origin.lng, prev.destination.lat, prev.destination.lng);
      return {
        ...prev,
        flightStarted: false,
        flightComplete: false,
        flightLog: buildFlightLog(prev.origin.name, prev.destination.name, flyovers, prev.origin.lat, prev.origin.lng, prev.destination.lat, prev.destination.lng),
        quizQuestions: [],
        showQuiz: false,
        quizPassed: null,
      };
    });
  }, []);

  return {
    ...state,
    progress,
    timeRemaining,
    currentFlyoverCountry,
    startFlight,
    submitQuizAnswers,
    startNewJourney,
    restartLevel,
  };
}
