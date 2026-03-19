import { useState, useEffect, useRef } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface MathQuestionProps {
  questionText: string;
  onSubmit: (answer: number) => void;
  feedback: { type: "correct" | "wrong"; message: string } | null;
  onClearFeedback: () => void;
  currentLevel: number;
}

export function MathQuestion({
  questionText,
  onSubmit,
  feedback,
  onClearFeedback,
  currentLevel,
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
      <div className="text-center">
        <span className="text-xs font-mono-game text-muted-foreground uppercase tracking-widest">
          Level {currentLevel}
        </span>
      </div>

      <div className="glass rounded-2xl p-6 md:p-8 text-center relative overflow-hidden">
        {feedback && (
          <div
            className={`absolute inset-0 z-10 ${
              feedback.type === "correct" ? "bg-success/15" : "bg-destructive/15"
            }`}
            style={{ animation: "success-pop 0.4s ease-out" }}
          />
        )}

        <p className="text-4xl md:text-5xl font-bold font-mono-game text-foreground tracking-wider text-glow-primary">
          {questionText} = ?
        </p>

        {feedback?.type === "wrong" && feedback.message && (
          <p className="mt-3 text-sm font-mono-game text-destructive animate-fade-in">
            💡 {feedback.message}
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-3">
        <Input
          ref={inputRef}
          type="number"
          step="any"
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