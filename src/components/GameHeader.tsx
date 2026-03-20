import { Plane, MapPin, Trophy, ArrowLeft, Clock } from "lucide-react";

interface GameHeaderProps {
  score: number;
  origin: string;
  destination: string;
  progress: number;
  tripNumber: number;
  timeRemaining: number;
  totalFlightTime: number;
  currentFlyover?: string;
  onBack?: () => void;
}

const LEVEL_GRADIENTS = [
  "from-sky-400 to-emerald-400",
  "from-teal-400 to-cyan-400",
  "from-violet-400 to-fuchsia-400",
  "from-amber-400 to-orange-400",
  "from-rose-400 to-pink-400",
];

export function GameHeader({
  score,
  origin,
  destination,
  progress,
  tripNumber,
  timeRemaining,
  totalFlightTime,
  currentFlyover,
  onBack,
}: GameHeaderProps) {
  const gradient = LEVEL_GRADIENTS[Math.min(tripNumber - 1, LEVEL_GRADIENTS.length - 1) % LEVEL_GRADIENTS.length];

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const timePercent = totalFlightTime > 0 ? (timeRemaining / totalFlightTime) * 100 : 100;
  const isUrgent = timePercent < 25;

  return (
    <div className="w-full space-y-4 animate-fade-in">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Plane className="w-5 h-5 text-primary" />
            <h1 className="text-lg font-bold tracking-tight">Sky Explorer</h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="badge-pill flex items-center gap-1.5 hover:scale-105 transition-transform">
            <Trophy className="w-3.5 h-3.5 text-gold" />
            <span>{score}</span>
          </div>
          <div className="badge-pill hover:scale-105 transition-transform">
            Trip <span className="text-primary font-semibold">#{tripNumber}</span>
          </div>
          <div className={`badge-pill flex items-center gap-1.5 ${isUrgent ? "text-destructive" : ""}`}>
            <Clock className="w-3.5 h-3.5" />
            <span className="font-mono-game tabular-nums">{formatTime(timeRemaining)}</span>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="surface rounded-xl p-3 space-y-2">
        <div className="flex items-center justify-between text-xs font-medium">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
            <span className="text-secondary-foreground">{origin}</span>
          </div>
          {currentFlyover && (
            <div className="flex items-center gap-1 text-muted-foreground">
              <MapPin className="w-3 h-3" />
              <span className="text-xs">{currentFlyover}</span>
            </div>
          )}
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
          ✈️ Sit back, enjoy the flight — quiz at landing!
        </p>
      </div>
    </div>
  );
}
