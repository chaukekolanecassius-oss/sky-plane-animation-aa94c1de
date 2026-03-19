import { Plane, Trophy, RotateCcw, ArrowRight, Star, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DestinationReachedProps {
  destination: string;
  score: number;
  totalCorrect: number;
  currentLevel: number;
  onNewJourney: () => void;
}

const MAX_LEVEL = 5;

const MOTIVATIONAL_MESSAGES = [
  "You're unstoppable! Keep flying high! ✈️",
  "Amazing work! The sky is your limit! 🌟",
  "Brilliant mind! Ready for the next adventure? 🧠",
  "Math champion! Every answer brings you closer to greatness! 💪",
  "You crushed it! The world awaits your next journey! 🌍",
];

export function DestinationReached({
  destination,
  score,
  totalCorrect,
  currentLevel,
  onNewJourney,
}: DestinationReachedProps) {
  const nextLevel = Math.min(currentLevel + 1, MAX_LEVEL);
  const isMaxLevel = currentLevel >= MAX_LEVEL;
  const motivationalMsg = MOTIVATIONAL_MESSAGES[Math.floor(Math.random() * MOTIVATIONAL_MESSAGES.length)];

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-background/80 backdrop-blur-md animate-fade-in"
      style={{ zIndex: 9999 }}
    >
      <div className="surface-elevated rounded-2xl p-8 md:p-10 max-w-sm w-full mx-4 text-center space-y-5 animate-scale-in">
        {/* Celebration header */}
        <div className="relative inline-flex items-center justify-center">
          <div className="absolute -top-2 -left-2 animate-bounce" style={{ animationDelay: "0.1s" }}>
            <Star className="w-5 h-5 text-gold fill-gold" />
          </div>
          <div className="absolute -top-3 right-0 animate-bounce" style={{ animationDelay: "0.3s" }}>
            <Sparkles className="w-5 h-5 text-gold" />
          </div>
          <div className="absolute -bottom-1 -right-3 animate-bounce" style={{ animationDelay: "0.5s" }}>
            <Star className="w-4 h-4 text-gold fill-gold" />
          </div>
          <div className="w-20 h-20 rounded-full bg-gold/15 flex items-center justify-center border-2 border-gold/30">
            <Trophy className="w-10 h-10 text-gold" />
          </div>
        </div>

        {/* Congratulations text */}
        <div className="space-y-1">
          <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-gold to-accent bg-clip-text text-transparent">
            🏆 Congratulations! 🏆
          </h2>
          <p className="text-muted-foreground text-sm">
            You arrived in <span className="text-accent font-semibold">{destination}</span>!
          </p>
        </div>

        {/* Motivational message */}
        <div className="surface rounded-xl p-3 border border-gold/20">
          <p className="text-sm font-medium text-foreground/80 italic">
            {motivationalMsg}
          </p>
        </div>

        {/* Stats */}
        <div className="flex justify-center gap-8">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1.5 text-gold">
              <Trophy className="w-4 h-4" />
              <span className="text-xl font-bold font-mono-game">{score}</span>
            </div>
            <span className="text-xs text-muted-foreground">Points</span>
          </div>
          <div className="text-center">
            <span className="text-xl font-bold font-mono-game text-primary">{totalCorrect}</span>
            <p className="text-xs text-muted-foreground">Correct</p>
          </div>
        </div>

        {!isMaxLevel && (
          <div className="surface rounded-xl p-3 border border-accent/20">
            <p className="text-sm font-medium text-accent flex items-center justify-center gap-1.5">
              <ArrowRight className="w-3.5 h-3.5" />
              Level {nextLevel} — harder questions ahead. You can do it!
            </p>
          </div>
        )}

        <Button onClick={onNewJourney} size="lg" className="w-full rounded-xl text-sm font-semibold">
          <Plane className="w-4 h-4 mr-2" />
          {isMaxLevel ? "New Journey" : `Start Level ${nextLevel} Journey`}
        </Button>
      </div>
    </div>
  );
}