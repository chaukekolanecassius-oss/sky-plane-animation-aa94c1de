import { Plane, Trophy, RotateCcw, ArrowRight } from "lucide-react";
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
    <div
      className="fixed inset-0 flex items-center justify-center bg-background/80 backdrop-blur-md animate-fade-in"
      style={{ zIndex: 9999 }}
    >
      <div className="surface-elevated rounded-2xl p-8 md:p-10 max-w-sm w-full mx-4 text-center space-y-6 animate-scale-in">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-success/15">
          <Plane className="w-8 h-8 text-success" />
        </div>

        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">
            Destination Reached
          </h2>
          <p className="text-muted-foreground">
            You arrived in <span className="text-accent font-semibold">{destination}</span>
          </p>
        </div>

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
          <div className="surface rounded-xl p-3">
            <p className="text-sm font-medium text-accent flex items-center justify-center gap-1.5">
              <ArrowRight className="w-3.5 h-3.5" />
              Level {nextLevel} — harder questions ahead
            </p>
          </div>
        )}

        <Button onClick={onNewJourney} size="lg" className="w-full rounded-xl text-sm font-semibold">
          <RotateCcw className="w-4 h-4 mr-2" />
          {isMaxLevel ? "New Journey" : `Start Level ${nextLevel} Journey`}
        </Button>
      </div>
    </div>
  );
}
