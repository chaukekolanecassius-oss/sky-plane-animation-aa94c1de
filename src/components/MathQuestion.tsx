import { useState, useEffect, useRef } from "react";
import { Send, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface MathQuestionProps {
  questionText: string;
  onSubmit: (answer: number) => void;
  feedback: { type: "correct" | "wrong"; message: string } | null;
  onClearFeedback: () => void;
  level: number;
}

const LEVEL_LABELS: Record<number, string> = {
  1: "Addition & Subtraction",
  2: "Multiplication",
  3: "Advanced",
};

export function MathQuestion({
  questionText,
  onSubmit,
  feedback,
  onClearFeedback,
  level,
}: MathQuestionProps) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (feedback) {
      const t = setTimeout(onClearFeedback, 1800);
      return () => clearTimeout(t);
    }
  }, [feedback, onClearFeedback]);

  useEffect(() => {
    setValue("");
    inputRef.current?.focus();
  }, [questionText]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(value);
    if (value.trim() === "" || isNaN(num)) return;
    onSubmit(num);
    setValue("");
  };

  return (
    <div className="w-full space-y-4 animate-fade-in">
      <div className="text-center">
        <span className="text-xs font-mono-game text-muted-foreground uppercase tracking-widest">
          {LEVEL_LABELS[level] ?? `Level ${level}`}
        </span>
      </div>

      <div className="glass rounded-2xl p-6 md:p-8 text-center relative overflow-hidden">
        {/* Feedback overlay */}
        {feedback && (
          <div
            className={`absolute inset-0 flex items-center justify-center z-10 animate-success-pop ${
              feedback.type === "correct"
                ? "bg-success/10"
                : "bg-destructive/10"
            }`}
            style={{ animation: "success-pop 0.4s ease-out" }}
          >
            <div className="flex items-center gap-2 text-lg font-semibold">
              {feedback.type === "correct" ? (
                <CheckCircle className="w-6 h-6 text-success" />
              ) : (
                <XCircle className="w-6 h-6 text-destructive" />
              )}
              <span
                className={
                  feedback.type === "correct"
                    ? "text-success"
                    : "text-destructive"
                }
              >
                {feedback.message}
              </span>
            </div>
          </div>
        )}

        <p className="text-4xl md:text-5xl font-bold font-mono-game text-foreground tracking-wider text-glow-primary">
          {questionText} = ?
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-3">
        <Input
          ref={inputRef}
          type="number"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Your answer..."
          className="flex-1 h-12 text-lg font-mono-game bg-secondary border-border focus:ring-2 focus:ring-primary text-center"
          autoFocus
        />
        <Button
          type="submit"
          size="lg"
          className="h-12 px-6 glow-primary"
          disabled={value.trim() === ""}
        >
          <Send className="w-5 h-5" />
        </Button>
      </form>
    </div>
  );
}
