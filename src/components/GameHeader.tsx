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
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <Plane className="w-6 h-6 text-accent" />
          <h1 className="text-2xl md:text-3xl font-bold font-display text-glow-accent">
            Math Journey
          </h1>
        </div>

        <div className="flex items-center gap-4 text-sm font-mono-game">
          <div className="flex items-center gap-1.5 glass rounded-lg px-3 py-1.5">
            <Trophy className="w-4 h-4 text-gold" />
            <span className="text-foreground">{score}</span>
          </div>
          <div className="flex items-center gap-1.5 glass rounded-lg px-3 py-1.5">
            <span className="text-muted-foreground">LVL</span>
            <span className="text-primary font-semibold">{level}</span>
          </div>
          {streak > 1 && (
            <div className="flex items-center gap-1.5 glass rounded-lg px-3 py-1.5 animate-scale-in">
              <Zap className="w-4 h-4 text-gold" />
              <span className="text-gold font-semibold">{streak}×</span>
            </div>
          )}
        </div>
      </div>

      <div className="text-center">
        <span className="text-xs font-mono-game text-muted-foreground uppercase tracking-widest">
          {topicLabel}
        </span>
      </div>

      <div className="flex items-center gap-2 text-sm">
        <div className="flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-success" />
          <span className="text-secondary-foreground">{origin}</span>
        </div>
        <div className="flex-1 mx-2">
          <div className="h-2.5 rounded-full bg-secondary overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-700 ease-out relative"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute inset-0 rounded-full animate-pulse-glow bg-accent/30" />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-destructive" />
          <span className="text-secondary-foreground">{destination}</span>
        </div>
      </div>

      <p className="text-xs text-muted-foreground text-center font-mono-game">
        {distanceTravelled.toLocaleString()} / {totalDistance.toLocaleString()} km
      </p>
    </div>
  );
}