import { useState, useEffect, useRef } from "react";
import { Send, Clock } from "lucide-react";
import { StarDisplay } from "@/components/StarDisplay";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { speakQuestion } from "@/lib/plane-audio";
import { getRandomMotivation } from "@/lib/country-data";

interface MathQuestionProps {
  questionText: string;
  onSubmit: (answer: number) => void;
  feedback: { type: "correct" | "wrong"; message: string } | null;
  onClearFeedback: () => void;
  currentLevel: number;
  correctSinceLevel: number;
  questionsRequired: number;
  timeRemaining: number;
  totalFlightTime: number;
  starsInLevel: number;
}

const ENCOURAGING_WRONG = [
  "Not quite — you're so close! Try again! 💪",
  "Almost there! Give it another go! 🌟",
  "Keep trying — every attempt makes you stronger! 🧠",
  "Don't give up! You've got this! ⭐",
];

export function MathQuestion({
  questionText,
  onSubmit,
  feedback,
  onClearFeedback,
  currentLevel,
  correctSinceLevel,
  questionsRequired,
  timeRemaining,
  totalFlightTime,
  starsInLevel,
}: MathQuestionProps) {
  const [value, setValue] = useState("");
  const [correctMsg, setCorrectMsg] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!feedback) return;
    if (feedback.type === "correct") {
      setCorrectMsg(getRandomMotivation());
    }
    const timer = setTimeout(onClearFeedback, 2200);
    return () => clearTimeout(timer);
  }, [feedback, onClearFeedback]);

  useEffect(() => {
    setValue("");
    inputRef.current?.focus();
    speakQuestion(questionText);
  }, [questionText]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(value);
    if (value.trim() === "" || isNaN(parsed)) return;
    onSubmit(parsed);
    setValue("");
  };

  const timePercent = totalFlightTime > 0 ? (timeRemaining / totalFlightTime) * 100 : 100;
  const isUrgent = timePercent < 25;
  const isWarning = timePercent < 50 && !isUrgent;

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="w-full space-y-4 animate-fade-in">
      <div className="text-center flex items-center justify-center gap-3">
        <span className="badge-pill">Level {currentLevel}</span>
        <span className="text-xs font-mono-game text-muted-foreground tabular-nums">
          Question {Math.min(correctSinceLevel + 1, questionsRequired)} of {questionsRequired}
        </span>
      </div>

      <div className="flex gap-3 items-stretch">
        {/* Timer bar on the side */}
        <div className="flex flex-col items-center gap-1.5 min-w-[56px]">
          <Clock className={`w-4 h-4 ${isUrgent ? "text-destructive animate-pulse" : isWarning ? "text-amber-400" : "text-primary"}`} />
          <div className="relative flex-1 w-3 rounded-full bg-muted overflow-hidden min-h-[80px]">
            <div
              className={`absolute bottom-0 left-0 w-full rounded-full transition-all duration-1000 ease-linear ${
                isUrgent ? "bg-destructive" : isWarning ? "bg-amber-400" : "bg-primary"
              }`}
              style={{ height: `${timePercent}%` }}
            />
          </div>
          <span className={`text-xs font-mono-game font-bold tabular-nums ${
            isUrgent ? "text-destructive animate-pulse" : isWarning ? "text-amber-400" : "text-foreground"
          }`}>
            {formatTime(timeRemaining)}
          </span>
          <StarDisplay filledStars={starsInLevel} totalStars={3} size="md" />
        </div>

        {/* Question area */}
        <div className="flex-1 space-y-3">
          <div className="surface-elevated rounded-2xl p-6 md:p-8 text-center relative overflow-hidden">
            {feedback && (
              <div
                className={`absolute inset-0 z-10 transition-opacity ${
                  feedback.type === "correct"
                    ? "bg-success/10 border-2 border-success/20"
                    : "bg-destructive/10 border-2 border-destructive/20"
                }`}
                style={{ animation: "success-pop 0.4s ease-out", borderRadius: "inherit" }}
              />
            )}

            <p className="text-3xl md:text-4xl font-bold font-mono-game text-foreground tracking-wide">
              {questionText} = ?
            </p>

            {feedback?.type === "correct" && correctMsg && (
              <p className="mt-3 text-sm font-semibold text-success animate-fade-in">
                {correctMsg}
              </p>
            )}

            {feedback?.type === "wrong" && (
              <p className="mt-3 text-sm font-mono-game text-destructive animate-fade-in">
                {feedback.message || ENCOURAGING_WRONG[Math.floor(Math.random() * ENCOURAGING_WRONG.length)]}
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2.5">
            <Input
              ref={inputRef}
              type="number"
              step="any"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Your answer…"
              className="flex-1 h-12 text-lg font-mono-game bg-card border-border text-center rounded-xl"
              autoFocus
            />
            <Button
              type="submit"
              size="lg"
              className="h-12 px-5 rounded-xl"
              disabled={value.trim() === ""}
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
