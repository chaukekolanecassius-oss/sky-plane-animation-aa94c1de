import { Plane, Trophy, RotateCcw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  destination: string;
  score: number;
  totalCorrect: number;
  onNewJourney: () => void;
}

export function DestinationReached({ destination, score, totalCorrect, onNewJourney }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md animate-fade-in">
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

        <Button
          onClick={onNewJourney}
          size="lg"
          className="w-full glow-primary text-base"
        >
          <RotateCcw className="w-4 h-4 mr-2" />
          New Journey
        </Button>
      </div>
    </div>
  );
}
