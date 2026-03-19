import { useState, useCallback, useMemo, useRef } from "react";
import { generateQuestion, type Topic, type MathQuestion } from "@/lib/questions";

interface Country {
  name: string;
  x: number;
  y: number;
}

interface GameState {
  score: number;
  level: number;
  distanceTraveled: number;
  totalDistance: number;
  origin: Country;
  destination: Country;
  question: MathQuestion;
  feedback: { type: "correct" | "wrong"; message: string } | null;
  journeyComplete: boolean;
  totalCorrect: number;
  streak: number;
  correctSinceLevel: number;
  showLevelUp: boolean;
  topic: Topic;
}

const COUNTRIES: Country[] = [
  { name: "South Africa", x: 55, y: 82 },
  { name: "Egypt", x: 57, y: 38 },
  { name: "France", x: 47, y: 30 },
  { name: "Japan", x: 87, y: 38 },
  { name: "Brazil", x: 28, y: 68 },
  { name: "India", x: 72, y: 42 },
  { name: "Australia", x: 85, y: 75 },
  { name: "Canada", x: 22, y: 22 },
  { name: "Kenya", x: 60, y: 58 },
  { name: "Germany", x: 49, y: 28 },
  { name: "Mexico", x: 17, y: 42 },
  { name: "Thailand", x: 78, y: 48 },
];

const ORIGIN: Country = { name: "South Africa", x: 55, y: 82 };
const TOTAL_DISTANCE = 5000;
const LEVEL_UP_EVERY = 4;
const MAX_LEVEL = 5;

function getRandomDestination(): Country {
  const destinations = COUNTRIES.filter((c) => c.name !== ORIGIN.name);
  return destinations[Math.floor(Math.random() * destinations.length)];
}

export function useGameState(topic: Topic) {
  const usedKeys = useRef(new Set<string>());

  const [state, setState] = useState<GameState>(() => {
    const dest = getRandomDestination();
    return {
      score: 0,
      level: 1,
      distanceTraveled: 0,
      totalDistance: TOTAL_DISTANCE,
      origin: ORIGIN,
      destination: dest,
      question: generateQuestion(topic, 1, usedKeys.current),
      feedback: null,
      journeyComplete: false,
      totalCorrect: 0,
      streak: 0,
      correctSinceLevel: 0,
      showLevelUp: false,
      topic,
    };
  });

  const submitAnswer = useCallback((userAnswer: number) => {
    setState((prev) => {
      if (prev.journeyComplete) return prev;

      const correct = Math.abs(userAnswer - prev.question.answer) < 0.01;

      if (correct) {
        const kmGained = Math.max(prev.question.answer * 50, 100);
        const newDistance = Math.min(prev.distanceTraveled + kmGained, prev.totalDistance);
        const newScore = prev.score + Math.round(prev.question.answer * 10);
        const newStreak = prev.streak + 1;
        const complete = newDistance >= prev.totalDistance;
        const newCorrectSince = prev.correctSinceLevel + 1;
        let newLevel = prev.level;
        let showLevelUp = false;

        if (newCorrectSince >= LEVEL_UP_EVERY && prev.level < MAX_LEVEL) {
          newLevel = prev.level + 1;
          showLevelUp = true;
        }

        return {
          ...prev,
          distanceTraveled: newDistance,
          score: newScore,
          level: newLevel,
          streak: newStreak,
          totalCorrect: prev.totalCorrect + 1,
          correctSinceLevel: showLevelUp ? 0 : newCorrectSince,
          showLevelUp,
          feedback: { type: "correct", message: `+${Math.round(kmGained)} km!` },
          journeyComplete: complete,
          question: complete ? prev.question : generateQuestion(prev.topic, newLevel, usedKeys.current),
        };
      } else {
        return {
          ...prev,
          streak: 0,
          showLevelUp: false,
          feedback: { type: "wrong", message: `Answer: ${prev.question.answer}` },
          question: generateQuestion(prev.topic, prev.level, usedKeys.current),
        };
      }
    });
  }, []);

  const clearFeedback = useCallback(() => {
    setState((prev) => ({ ...prev, feedback: null }));
  }, []);

  const clearLevelUp = useCallback(() => {
    setState((prev) => ({ ...prev, showLevelUp: false }));
  }, []);

  const startNewJourney = useCallback(() => {
    usedKeys.current.clear();
    const dest = getRandomDestination();
    setState((prev) => ({
      score: prev.score,
      level: prev.level,
      distanceTraveled: 0,
      totalDistance: TOTAL_DISTANCE,
      origin: ORIGIN,
      destination: dest,
      question: generateQuestion(prev.topic, prev.level, usedKeys.current),
      feedback: null,
      journeyComplete: false,
      totalCorrect: prev.totalCorrect,
      streak: 0,
      correctSinceLevel: 0,
      showLevelUp: false,
      topic: prev.topic,
    }));
  }, []);

  const progress = useMemo(
    () => (state.distanceTraveled / state.totalDistance) * 100,
    [state.distanceTraveled, state.totalDistance]
  );

  return { ...state, progress, submitAnswer, clearFeedback, clearLevelUp, startNewJourney };
}
