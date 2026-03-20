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
}

function getRandomPair() {
  const shuffled = [...COUNTRIES].sort(() => Math.random() - 0.5);
  return { origin: shuffled[0], destination: shuffled[1] };
}

function pickFlyoverCountries(originName: string, destName: string, count = 3): string[] {
  const others = COUNTRIES.filter(c => c.name !== originName && c.name !== destName);
  const shuffled = others.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count).map(c => c.name);
}

function getFlightTime(tripNumber: number): number {
  return 35 + tripNumber * 5;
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

  // Q4: Fact-based question about destination
  const destInfo = getCountryInfo(destName);
  if (destInfo.funFact) {
    const factQ = `What is a fun fact about ${destName}?`;
    const correctFact = destInfo.funFact;
    // Get wrong facts from other countries
    const wrongFacts = allCountries
      .filter(c => c !== destName)
      .map(c => getCountryInfo(c).funFact)
      .filter(Boolean)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const factOptions = [correctFact, ...wrongFacts].sort(() => Math.random() - 0.5);
    questions.push({
      question: factQ,
      options: factOptions,
      correctIndex: factOptions.indexOf(correctFact),
    });
  }

  // Q5: Weather question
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

  // Q6: Famous attraction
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

  // Q7: Origin history question  
  if (log.originHistory) {
    const originInfo = getCountryInfo(originName);
    const correctHistory = originInfo.history;
    const wrongHistories = allCountries
      .filter(c => c !== originName)
      .map(c => getCountryInfo(c).history)
      .filter(h => h !== correctHistory)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const histOptions = [correctHistory, ...wrongHistories].sort(() => Math.random() - 0.5);
    questions.push({
      question: `Which of these describes ${originName}?`,
      options: histOptions,
      correctIndex: histOptions.indexOf(correctHistory),
    });
  }

  // Shuffle and pick 5
  return questions.sort(() => Math.random() - 0.5).slice(0, 5);
}

function buildFlightLog(originName: string, destName: string, flyoverCountries: string[]): FlightLog {
  const originInfo = getCountryInfo(originName);
  const destInfo = getCountryInfo(destName);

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
  };
}

export function useFlightState() {
  const [state, setState] = useState<FlightState>(() => {
    const { origin, destination } = getRandomPair();
    const flyovers = pickFlyoverCountries(origin.name, destination.name);
    return {
      origin,
      destination,
      flightTimeSeconds: getFlightTime(1),
      flightStarted: false,
      flightComplete: false,
      tripNumber: 1,
      score: 0,
      flightLog: buildFlightLog(origin.name, destination.name, flyovers),
      quizQuestions: [],
      showQuiz: false,
    };
  });

  const [timeRemaining, setTimeRemaining] = useState(state.flightTimeSeconds);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const flyoverCountriesRef = useRef<string[]>([]);

  // Initialize flyover countries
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

  // Current flyover country based on progress
  const currentFlyoverCountry = useMemo(() => {
    const countries = state.flightLog.countriesPassed;
    if (countries.length === 0) return null;
    const idx = Math.min(Math.floor((progress / 100) * countries.length), countries.length - 1);
    return countries[idx];
  }, [progress, state.flightLog.countriesPassed]);

  const submitQuizAnswers = useCallback((correctCount: number) => {
    setState(prev => ({
      ...prev,
      score: prev.score + correctCount * 100,
      showQuiz: false,
    }));
  }, []);

  const startNewJourney = useCallback(() => {
    const { origin, destination } = getRandomPair();
    setState(prev => {
      const nextTrip = prev.tripNumber + 1;
      const flyovers = pickFlyoverCountries(origin.name, destination.name);
      return {
        origin,
        destination,
        flightTimeSeconds: getFlightTime(nextTrip),
        flightStarted: false,
        flightComplete: false,
        tripNumber: nextTrip,
        score: prev.score,
        flightLog: buildFlightLog(origin.name, destination.name, flyovers),
        quizQuestions: [],
        showQuiz: false,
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
  };
}
