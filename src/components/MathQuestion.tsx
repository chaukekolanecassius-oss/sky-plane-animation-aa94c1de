import { useState, useEffect, useRef } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { speakQuestion } from "@/lib/plane-audio";
import { Input } from "@/components/ui/input";

interface MathQuestionProps {
  questionText: string;
  onSubmit: (answer: number) => void;
  feedback: { type: "correct" | "wrong"; message: string } | null;
  onClearFeedback: () => void;
  currentLevel: number;
  correctSinceLevel: number;
  questionsRequired: number;
}

export function MathQuestion({
  questionText,
  onSubmit,
  feedback,
  onClearFeedback,
  currentLevel,
  correctSinceLevel,
  questionsRequired,
}: MathQuestionProps) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(onClearFeedback, 1800);
    return () => clearTimeout(timer);
  }, [feedback, onClearFeedback]);

  useEffect(() => {
    setValue("");
    inputRef.current?.focus();
  }, [questionText]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(value);
    if (value.trim() === "" || isNaN(parsed)) return;
    onSubmit(parsed);
    setValue("");
  };

  return (
    <div className="w-full space-y-4 animate-fade-in">
      <div className="text-center flex items-center justify-center gap-3">
        <span className="badge-pill">Level {currentLevel}</span>
        <span className="text-xs font-mono-game text-muted-foreground tabular-nums">
          Question {Math.min(correctSinceLevel + 1, questionsRequired)} of {questionsRequired}
        </span>
      </div>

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

        {feedback?.type === "wrong" && feedback.message && (
          <p className="mt-3 text-sm font-mono-game text-destructive animate-fade-in">
            {feedback.message}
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
  );
}
