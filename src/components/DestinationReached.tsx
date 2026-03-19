import { Plane, Trophy, RotateCcw, Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DestinationReachedProps {
  destination: string;
  score: number;
  totalCorrect: number;
  currentLevel: number;
  onNewJourney: () => void;
}

const MAX_LEVEL = 5;

export function DestinationReached({
  destination,
  score,
  totalCorrect,
  currentLevel,
  onNewJourney,
}: DestinationReachedProps) {
  const nextLevel = Math.min(currentLevel + 1, MAX_LEVEL);
  const isMaxLevel = currentLevel >= MAX_LEVEL;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-background/80 backdrop-blur-md animate-fade-in" style={{ zIndex: 9999 }}>
      <div className="glass rounded-3xl p-8 md:p-12 max-w-md w-full mx-4 text-center space-y-6 animate-scale-in">
        <div className="relative inline-flex items-center justify-center">
          <div className="w-20 h-20 rounded-full bg-success/20 flex items-center justify-center glow-success">
            <Plane className="w-10 h-10 text-success" />
          </div>
          <Sparkles className="absolute -top-2 -right-2 w-6 h-6 text-gold animate-pulse-glow" />
        </div>

        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground">
            Destination Reached!
          </h2>
          <p className="text-muted-foreground mt-1">
            You've arrived in <span className="text-accent font-semibold">{destination}</span>
          </p>
        </div>

        <div className="flex justify-center gap-6">
          <div className="text-center">
            <div className="flex items-center gap-1 text-gold">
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
          <div className="glass rounded-xl p-3">
            <p className="text-sm font-mono-game text-accent">
              <ArrowRight className="w-4 h-4 inline mr-1" />
              Moving to Level {nextLevel} — harder questions ahead!
            </p>
          </div>
        )}

        <Button onClick={onNewJourney} size="lg" className="w-full glow-primary text-base">
          <RotateCcw className="w-4 h-4 mr-2" />
          {isMaxLevel ? "New Journey" : `Start Level ${nextLevel} Journey`}
        </Button>
      </div>
    </div>
  );
}