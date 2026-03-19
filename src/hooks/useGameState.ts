import { useState, useCallback, useMemo } from "react";

interface Country {
  name: string;
  x: number;
  y: number;
}

interface MathQuestion {
  text: string;
  answer: number;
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

function generateQuestion(level: number): MathQuestion {
  let a: number, b: number, text: string, answer: number;

  if (level === 1) {
    a = Math.floor(Math.random() * 20) + 1;
    b = Math.floor(Math.random() * 15) + 1;
    if (Math.random() > 0.5) {
      text = `${a} + ${b}`;
      answer = a + b;
    } else {
      if (a < b) [a, b] = [b, a];
      text = `${a} − ${b}`;
      answer = a - b;
    }
  } else if (level === 2) {
    a = Math.floor(Math.random() * 12) + 2;
    b = Math.floor(Math.random() * 12) + 2;
    text = `${a} × ${b}`;
    answer = a * b;
  } else {
    const type = Math.floor(Math.random() * 3);
    if (type === 0) {
      b = Math.floor(Math.random() * 12) + 2;
      answer = Math.floor(Math.random() * 12) + 2;
      a = b * answer;
      text = `${a} ÷ ${b}`;
    } else if (type === 1) {
      a = Math.floor(Math.random() * 15) + 5;
      b = Math.floor(Math.random() * 15) + 5;
      const c = Math.floor(Math.random() * 10) + 1;
      text = `${a} + ${b} − ${c}`;
      answer = a + b - c;
    } else {
      a = Math.floor(Math.random() * 10) + 2;
      b = Math.floor(Math.random() * 10) + 2;
      const c = Math.floor(Math.random() * 5) + 1;
      text = `${a} × ${b} + ${c}`;
      answer = a * b + c;
    }
  }

  return { text: text!, answer: answer! };
}

function getRandomDestination(): Country {
  const destinations = COUNTRIES.filter((c) => c.name !== ORIGIN.name);
  return destinations[Math.floor(Math.random() * destinations.length)];
}

function getLevel(score: number): number {
  if (score >= 500) return 3;
  if (score >= 200) return 2;
  return 1;
}

const TOTAL_DISTANCE = 5000;

export function useGameState() {
  const [state, setState] = useState<GameState>(() => {
    const dest = getRandomDestination();
    return {
      score: 0,
      level: 1,
      distanceTraveled: 0,
      totalDistance: TOTAL_DISTANCE,
      origin: ORIGIN,
      destination: dest,
      question: generateQuestion(1),
      feedback: null,
      journeyComplete: false,
      totalCorrect: 0,
      streak: 0,
    };
  });

  const submitAnswer = useCallback((userAnswer: number) => {
    setState((prev) => {
      if (prev.journeyComplete) return prev;

      if (userAnswer === prev.question.answer) {
        const kmGained = Math.max(prev.question.answer * 50, 100);
        const newDistance = Math.min(prev.distanceTraveled + kmGained, prev.totalDistance);
        const newScore = prev.score + prev.question.answer * 10;
        const newLevel = getLevel(newScore);
        const newStreak = prev.streak + 1;
        const complete = newDistance >= prev.totalDistance;

        return {
          ...prev,
          distanceTraveled: newDistance,
          score: newScore,
          level: newLevel,
          streak: newStreak,
          totalCorrect: prev.totalCorrect + 1,
          feedback: {
            type: "correct",
            message: `+${kmGained} km!`,
          },
          journeyComplete: complete,
          question: complete ? prev.question : generateQuestion(newLevel),
        };
      } else {
        return {
          ...prev,
          streak: 0,
          feedback: {
            type: "wrong",
            message: `The answer was ${prev.question.answer}`,
          },
          question: generateQuestion(prev.level),
        };
      }
    });
  }, []);

  const clearFeedback = useCallback(() => {
    setState((prev) => ({ ...prev, feedback: null }));
  }, []);

  const startNewJourney = useCallback(() => {
    const dest = getRandomDestination();
    setState((prev) => ({
      score: prev.score,
      level: prev.level,
      distanceTraveled: 0,
      totalDistance: TOTAL_DISTANCE,
      origin: ORIGIN,
      destination: dest,
      question: generateQuestion(prev.level),
      feedback: null,
      journeyComplete: false,
      totalCorrect: prev.totalCorrect,
      streak: 0,
    }));
  }, []);

  const progress = useMemo(
    () => (state.distanceTraveled / state.totalDistance) * 100,
    [state.distanceTraveled, state.totalDistance]
  );

  return { ...state, progress, submitAnswer, clearFeedback, startNewJourney };
}
