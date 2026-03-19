import { useState, useEffect } from "react";
import { Sigma, Variable, Pi } from "lucide-react";

const MATH_MESSAGES = [
  "Initializing mathematical trajectory…",
  "Solving path variables to determine optimal route…",
  "Your solution vector is about to take off…",
  "Calculating distance using your answers…",
  "Prepare to integrate your knowledge across this journey…",
  "Let x = your progress. Solve to advance.",
  "Computing flight path via quadratic interpolation…",
  "Deriving the shortest path to your destination…",
  "Setting initial conditions for takeoff…",
  "Mapping coordinates onto the solution plane…",
];

const ICONS = [Sigma, Variable, Pi];

export function JourneyStartOverlay({ onComplete }: { onComplete: () => void }) {
  const [phase, setPhase] = useState<"in" | "out">("in");
  const [message] = useState(
    () => MATH_MESSAGES[Math.floor(Math.random() * MATH_MESSAGES.length)]
  );
  const Icon = ICONS[Math.floor(Math.random() * ICONS.length)];

  useEffect(() => {
    const fadeOutTimer = setTimeout(() => setPhase("out"), 2200);
    const doneTimer = setTimeout(onComplete, 2800);
    return () => {
      clearTimeout(fadeOutTimer);
      clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-background/85 backdrop-blur-md"
      style={{
        zIndex: 9999,
        animation: phase === "in"
          ? "journey-fade-in 0.5s ease-out forwards"
          : "journey-fade-out 0.6s ease-in forwards",
      }}
    >
      <style>{`
        @keyframes journey-fade-in {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes journey-fade-out {
          from { opacity: 1; }
          to   { opacity: 0; }
        }
        @keyframes journey-dots {
          0%, 20% { content: '.'; }
          40%     { content: '..'; }
          60%, 100% { content: '...'; }
        }
        .journey-pulse {
          animation: journey-icon-pulse 1.6s ease-in-out infinite;
        }
        @keyframes journey-icon-pulse {
          0%, 100% { transform: scale(1); opacity: 0.7; }
          50%      { transform: scale(1.15); opacity: 1; }
        }
      `}</style>

      <div className="text-center space-y-5 max-w-md mx-4 animate-scale-in">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/15 border border-primary/20 journey-pulse">
          <Icon className="w-8 h-8 text-primary" />
        </div>

        <p className="text-lg md:text-xl font-semibold font-mono-game text-foreground/90 leading-relaxed">
          {message}
        </p>

        <div className="flex items-center justify-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full bg-primary"
              style={{
                animation: `journey-icon-pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
