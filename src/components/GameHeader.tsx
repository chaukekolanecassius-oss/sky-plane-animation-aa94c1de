import { Plane, MapPin, Trophy, Zap, ArrowLeft } from "lucide-react";

interface GameHeaderProps {
  score: number;
  level: number;
  streak: number;
  origin: string;
  destination: string;
  distanceTravelled: number;
  totalDistance: number;
  progress: number;
  topicLabel: string;
  onBack: () => void;
}

export function GameHeader({
  score,
  level,
  streak,
  origin,
  destination,
  distanceTravelled,
  totalDistance,
  progress,
  topicLabel,
  onBack,
}: GameHeaderProps) {
  return (
    <div className="w-full space-y-4 animate-fade-in">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <Plane className="w-5 h-5 text-primary" />
            <h1 className="text-lg font-bold tracking-tight">Math Journey</h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="badge-pill flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-gold" />
            <span>{score}</span>
          </div>
          <div className="badge-pill">
            LVL <span className="text-primary font-semibold">{level}</span>
          </div>
          {streak > 1 && (
            <div className="badge-pill flex items-center gap-1 animate-scale-in border-gold/30">
              <Zap className="w-3.5 h-3.5 text-gold" />
              <span className="text-gold font-semibold">{streak}×</span>
            </div>
          )}
        </div>
      </div>

      {/* Topic label */}
      <div className="text-center">
        <span className="text-xs font-mono-game text-muted-foreground uppercase tracking-[0.15em]">
          {topicLabel}
        </span>
      </div>

      {/* Progress bar */}
      <div className="surface rounded-xl p-3 space-y-2">
        <div className="flex items-center justify-between text-xs font-medium">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-success" />
            <span className="text-secondary-foreground">{origin}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-secondary-foreground">{destination}</span>
            <div className="w-2 h-2 rounded-full bg-destructive" />
          </div>
        </div>

        <div className="h-2 rounded-full bg-secondary overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-700 ease-out relative"
            style={{ width: `${Math.max(progress, 2)}%` }}
          />
        </div>

        <p className="text-[11px] text-muted-foreground text-center font-mono-game tabular-nums">
          {distanceTravelled.toLocaleString()} / {totalDistance.toLocaleString()} km
        </p>
      </div>
    </div>
  );
}
