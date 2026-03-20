import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { generateQuestion, type MathQuestion } from "@/lib/generators";
import type { Topic, EducationLevel } from "@/lib/education-levels";
import { LEVEL_TOPICS } from "@/lib/education-levels";

interface Country {
  name: string;
  x: number;
  y: number;
  lat: number;
  lng: number;
}

interface GameState {
  score: number;
  level: number;
  tripNumber: number;
  origin: Country;
  destination: Country;
  question: MathQuestion;
  feedback: { type: "correct" | "wrong"; message: string } | null;
  journeyComplete: boolean;
  journeyWon: boolean;
  totalCorrect: number;
  streak: number;
  answeredThisTrip: number;
  showLevelUp: boolean;
  showLevelComplete: boolean;
  starsInLevel: number;
  topic: Topic;
  educationLevel: EducationLevel;
  flightTimeSeconds: number;
  flightStarted: boolean;
}

export const COUNTRIES: Country[] = [
  { name: "South Africa", x: 55, y: 82, lat: -30.56, lng: 22.94 },
  { name: "Egypt", x: 57, y: 38, lat: 26.82, lng: 30.80 },
  { name: "France", x: 47, y: 30, lat: 46.60, lng: 1.89 },
  { name: "Japan", x: 87, y: 38, lat: 36.20, lng: 138.25 },
  { name: "Brazil", x: 28, y: 68, lat: -14.24, lng: -51.93 },
  { name: "India", x: 72, y: 42, lat: 20.59, lng: 78.96 },
  { name: "Australia", x: 85, y: 75, lat: -25.27, lng: 133.78 },
  { name: "Canada", x: 22, y: 22, lat: 56.13, lng: -106.35 },
  { name: "Kenya", x: 60, y: 58, lat: -0.02, lng: 37.91 },
  { name: "Germany", x: 49, y: 28, lat: 51.17, lng: 10.45 },
  { name: "Mexico", x: 17, y: 42, lat: 23.63, lng: -102.55 },
  { name: "Thailand", x: 78, y: 48, lat: 15.87, lng: 100.99 },
];

const QUESTIONS_PER_TRIP = 3;
const TRIPS_PER_LEVEL = 3;
const MAX_LEVEL = 5;

/** Flight time increases by 5s each trip — rewarding progress */
function getFlightTime(tripNumber: number): number {
  return 30 + tripNumber * 5;
}

function getRandomPair(): { origin: Country; destination: Country } {
  const shuffled = [...COUNTRIES].sort(() => Math.random() - 0.5);
  return { origin: shuffled[0], destination: shuffled[1] };
}

export function useGameState(topic: Topic, educationLevel: EducationLevel) {
  const usedKeys = useRef(new Set<string>());
  const availableTopics = LEVEL_TOPICS[educationLevel];

  const [state, setState] = useState<GameState>(() => {
    const { origin, destination } = getRandomPair();
    const tripNumber = 1;
    const level = 1;
    return {
      score: 0,
      level,
      tripNumber,
      origin,
      destination,
      question: generateQuestion(topic, Math.min(tripNumber, 5), usedKeys.current, availableTopics),
      feedback: null,
      journeyComplete: false,
      journeyWon: false,
      totalCorrect: 0,
      streak: 0,
      answeredThisTrip: 0,
      showLevelUp: false,
      showLevelComplete: false,
      starsInLevel: 0,
      topic,
      educationLevel,
      flightTimeSeconds: getFlightTime(tripNumber),
      flightStarted: false,
    };
  });

  // Timer state
  const [timeRemaining, setTimeRemaining] = useState(state.flightTimeSeconds);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Start flight timer
  const startFlight = useCallback(() => {
    setState(prev => ({ ...prev, flightStarted: true }));
  }, []);

  // Run countdown when flight is started
  useEffect(() => {
    if (!state.flightStarted || state.journeyComplete) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    setTimeRemaining(state.flightTimeSeconds);

    timerRef.current = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          // Time's up — plane landed, player lost this trip
          clearInterval(timerRef.current!);
          setState(s => ({
            ...s,
            journeyComplete: true,
            journeyWon: false,
          }));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [state.flightStarted, state.journeyComplete, state.flightTimeSeconds, state.tripNumber]);

  // Landing animation: smoothly fly to 100% after winning
  const [landingProgress, setLandingProgress] = useState(0);
  const [landingComplete, setLandingComplete] = useState(false);

  useEffect(() => {
    if (!state.journeyComplete || !state.journeyWon) {
      setLandingProgress(0);
      setLandingComplete(false);
      return;
    }
    // Continue at the same pace: 1 tick per second, same % per tick as during flight
    const elapsed = state.flightTimeSeconds - timeRemaining;
    const currentPct = Math.min((elapsed / state.flightTimeSeconds) * 100, 99);
    setLandingProgress(currentPct);

    const pctPerSecond = 100 / state.flightTimeSeconds;
    const tickMs = 1000; // same 1-second ticks
    let current = currentPct;

    const interval = setInterval(() => {
      current += pctPerSecond;
      if (current >= 100) {
        setLandingProgress(100);
        clearInterval(interval);
        setLandingComplete(true);
      } else {
        setLandingProgress(current);
      }
    }, tickMs);

    return () => clearInterval(interval);
  }, [state.journeyComplete, state.journeyWon, state.flightTimeSeconds, timeRemaining]);

  // Auto-progress: plane flies based on time elapsed
  const progress = useMemo(() => {
    if (!state.flightStarted) return 0;
    if (state.journeyComplete && state.journeyWon) return landingProgress;
    const elapsed = state.flightTimeSeconds - timeRemaining;
    return Math.min((elapsed / state.flightTimeSeconds) * 100, 100);
  }, [state.flightStarted, state.flightTimeSeconds, timeRemaining, state.journeyComplete, state.journeyWon, landingProgress]);

  const submitAnswer = useCallback((userAnswer: number) => {
    setState((prev) => {
      if (prev.journeyComplete) return prev;

      const correct = Math.abs(userAnswer - prev.question.answer) < 0.001;

      if (correct) {
        const newAnswered = prev.answeredThisTrip + 1;
        const newScore = prev.score + Math.round(Math.abs(prev.question.answer) * 10);
        const newStreak = prev.streak + 1;
        const won = newAnswered >= QUESTIONS_PER_TRIP;

        const topics = LEVEL_TOPICS[prev.educationLevel];

        // Star logic: win a trip → +1 star
        const newStars = won ? Math.min(prev.starsInLevel + 1, TRIPS_PER_LEVEL) : prev.starsInLevel;
        const levelComplete = won && newStars >= TRIPS_PER_LEVEL;

        return {
          ...prev,
          score: newScore,
          streak: newStreak,
          totalCorrect: prev.totalCorrect + 1,
          answeredThisTrip: newAnswered,
          starsInLevel: newStars,
          showLevelUp: false,
          showLevelComplete: levelComplete,
          feedback: { type: "correct", message: "" },
          journeyComplete: won,
          journeyWon: won,
          question: won ? prev.question : generateQuestion(prev.topic, Math.min(prev.tripNumber, 5), usedKeys.current, topics),
        };
      } else {
        const answer = prev.question.answer;
        let hint = "";
        if (userAnswer < answer) {
          hint = "Try a bigger number — you're close! 📈";
        } else if (userAnswer > answer) {
          hint = "Try a smaller number — almost there! 📉";
        } else {
          hint = "So close! Check your decimals 🔍";
        }
        return {
          ...prev,
          streak: 0,
          showLevelUp: false,
          feedback: { type: "wrong", message: hint },
        };
      }
    });
  }, []);

  const clearFeedback = useCallback(() => {
    setState((prev) => ({ ...prev, feedback: null }));
  }, []);

  const clearLevelComplete = useCallback(() => {
    setState((prev) => ({
      ...prev,
      showLevelComplete: false,
      level: Math.min(prev.level + 1, MAX_LEVEL),
      starsInLevel: 0,
    }));
  }, []);

  const startNewJourney = useCallback(() => {
    usedKeys.current.clear();
    const { origin, destination } = getRandomPair();
    setState((prev) => {
      const nextTrip = prev.tripNumber + 1;
      // On loss: lose a star (min 0)
      const newStars = prev.journeyWon ? prev.starsInLevel : Math.max(prev.starsInLevel - 1, 0);
      const topics = LEVEL_TOPICS[prev.educationLevel];
      const flightTime = getFlightTime(nextTrip);
      return {
        score: prev.score,
        level: prev.level,
        tripNumber: nextTrip,
        origin,
        destination,
        question: generateQuestion(prev.topic, Math.min(nextTrip, 5), usedKeys.current, topics),
        feedback: null,
        journeyComplete: false,
        journeyWon: false,
        totalCorrect: prev.totalCorrect,
        streak: 0,
        answeredThisTrip: 0,
        showLevelUp: false,
        showLevelComplete: false,
        starsInLevel: newStars,
        topic: prev.topic,
        educationLevel: prev.educationLevel,
        flightTimeSeconds: flightTime,
        flightStarted: false,
      };
    });
  }, []);

  const questionsRequired = QUESTIONS_PER_TRIP;

  return {
    ...state,
    progress,
    questionsRequired,
    timeRemaining,
    landingComplete,
    submitAnswer,
    clearFeedback,
    clearLevelComplete,
    startNewJourney,
    startFlight,
    correctSinceLevel: state.answeredThisTrip,
  };
}
