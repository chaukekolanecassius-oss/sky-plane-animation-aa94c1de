import { Plane, MapPin, Trophy, Zap, ArrowLeft } from "lucide-react";
import { StarDisplay } from "@/components/StarDisplay";

interface GameHeaderProps {
  score: number;
  level: number;
  streak: number;
  origin: string;
  destination: string;
  progress: number;
  topicLabel: string;
  tripNumber: number;
  starsInLevel: number;
  onBack: () => void;
}

// Level-based gradient colors for progress bar
const LEVEL_GRADIENTS = [
  "from-sky-400 to-emerald-400",
  "from-teal-400 to-cyan-400",
  "from-violet-400 to-fuchsia-400",
  "from-amber-400 to-orange-400",
  "from-rose-400 to-pink-400",
];

export function GameHeader({
  score,
  level,
  streak,
  origin,
  destination,
  progress,
  topicLabel,
  tripNumber,
  starsInLevel,
  onBack,
}: GameHeaderProps) {
  const gradient = LEVEL_GRADIENTS[Math.min(level - 1, LEVEL_GRADIENTS.length - 1)];

  return (
    <div className="w-full space-y-4 animate-fade-in">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-all duration-200 hover:scale-105"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <Plane className="w-5 h-5 text-primary" />
            <h1 className="text-lg font-bold tracking-tight">Math Journey</h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="badge-pill flex items-center gap-1.5 hover:scale-105 transition-transform">
            <Trophy className="w-3.5 h-3.5 text-gold" />
            <span>{score}</span>
          </div>
          <div className="badge-pill hover:scale-105 transition-transform">
            LVL <span className="text-primary font-semibold">{level}</span>
          </div>
          <div className="badge-pill hover:scale-105 transition-transform flex items-center gap-1.5">
            <StarDisplay filledStars={starsInLevel} totalStars={3} size="sm" />
          </div>
          {streak > 1 && (
            <div className="badge-pill flex items-center gap-1 animate-scale-in border-gold/30 hover:scale-105 transition-transform">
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

      {/* Progress bar — shows plane flight progress */}
      <div className="surface rounded-xl p-3 space-y-2">
        <div className="flex items-center justify-between text-xs font-medium">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
            <span className="text-secondary-foreground">{origin}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-secondary-foreground">{destination}</span>
            <div className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
          </div>
        </div>

        <div className="h-3 rounded-full bg-secondary overflow-hidden relative">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${gradient} transition-all duration-700 ease-out relative`}
            style={{ width: `${Math.max(progress, 2)}%` }}
          >
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)",
                backgroundSize: "200% 100%",
                animation: "shimmer 2s linear infinite",
              }}
            />
          </div>
        </div>

        <p className="text-[11px] text-muted-foreground text-center font-mono-game tabular-nums">
          ✈️ Plane is flying — answer 3 questions before it lands!
        </p>
      </div>
    </div>
  );
}
