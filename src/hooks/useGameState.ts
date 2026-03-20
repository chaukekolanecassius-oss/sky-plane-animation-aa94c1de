import { useState, useCallback, useMemo, useRef } from "react";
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
  educationLevel: EducationLevel;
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

const TOTAL_DISTANCE = 8000;
const MAX_LEVEL = 5;

/** Questions required to complete each level: 3, 6, 9, 12, 15, … */
function questionsForLevel(level: number): number {
  return level * 3;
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
    return {
      score: 0,
      level: 1,
      distanceTraveled: 0,
      totalDistance: TOTAL_DISTANCE,
      origin,
      destination,
      question: generateQuestion(topic, 1, usedKeys.current, availableTopics),
      feedback: null,
      journeyComplete: false,
      totalCorrect: 0,
      streak: 0,
      correctSinceLevel: 0,
      showLevelUp: false,
      topic,
      educationLevel,
    };
  });

  const submitAnswer = useCallback((userAnswer: number) => {
    setState((prev) => {
      if (prev.journeyComplete) return prev;

      const correct = Math.abs(userAnswer - prev.question.answer) < 0.001;

      if (correct) {
        // Each correct answer covers an equal fraction of the total journey
        const questionsNeeded = questionsForLevel(prev.level);
        const kmPerAnswer = prev.totalDistance / questionsNeeded;
        const kmGained = kmPerAnswer;
        const newDistance = Math.min(prev.distanceTraveled + kmGained, prev.totalDistance);
        const newScore = prev.score + Math.round(Math.abs(prev.question.answer) * 10);
        const newStreak = prev.streak + 1;
        const newCorrectSince = prev.correctSinceLevel + 1;
        let newLevel = prev.level;
        let showLevelUp = false;
        let complete = newDistance >= prev.totalDistance;

        // Completing the required questions for a level also completes the journey
        if (newCorrectSince >= questionsForLevel(prev.level)) {
          complete = true;
          if (prev.level < MAX_LEVEL) {
            newLevel = prev.level + 1;
            showLevelUp = true;
          }
        }

        const topics = LEVEL_TOPICS[prev.educationLevel];

        return {
          ...prev,
          distanceTraveled: complete ? prev.totalDistance : newDistance,
          score: newScore,
          level: newLevel,
          streak: newStreak,
          totalCorrect: prev.totalCorrect + 1,
          correctSinceLevel: showLevelUp ? 0 : newCorrectSince,
          showLevelUp,
          feedback: { type: "correct", message: "" },
          journeyComplete: complete,
          question: complete ? prev.question : generateQuestion(prev.topic, newLevel, usedKeys.current, topics),
        };
      } else {
        const penalty = Math.min(prev.distanceTraveled, 200);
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
          distanceTraveled: prev.distanceTraveled - penalty,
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

  const clearLevelUp = useCallback(() => {
    setState((prev) => ({ ...prev, showLevelUp: false }));
  }, []);

  const startNewJourney = useCallback(() => {
    usedKeys.current.clear();
    const { origin, destination } = getRandomPair();
    setState((prev) => {
      const nextLevel = Math.min(prev.level + 1, MAX_LEVEL);
      const topics = LEVEL_TOPICS[prev.educationLevel];
      return {
        score: prev.score,
        level: nextLevel,
        distanceTraveled: 0,
        totalDistance: TOTAL_DISTANCE,
        origin,
        destination,
        question: generateQuestion(prev.topic, nextLevel, usedKeys.current, topics),
        feedback: null,
        journeyComplete: false,
        totalCorrect: prev.totalCorrect,
        streak: 0,
        correctSinceLevel: 0,
        showLevelUp: false,
        topic: prev.topic,
        educationLevel: prev.educationLevel,
      };
    });
  }, []);

  const progress = useMemo(
    () => (state.distanceTraveled / state.totalDistance) * 100,
    [state.distanceTraveled, state.totalDistance]
  );

  const questionsRequired = questionsForLevel(state.level);

  return { ...state, progress, questionsRequired, submitAnswer, clearFeedback, clearLevelUp, startNewJourney };
}
