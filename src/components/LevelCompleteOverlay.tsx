import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { StarDisplay } from "@/components/StarDisplay";

interface LevelCompleteOverlayProps {
  level: number;
  onContinue: () => void;
}

export function LevelCompleteOverlay({ level, onContinue }: LevelCompleteOverlayProps) {
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowContent(true), 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fixed inset-0 z-[2000] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="surface-elevated rounded-2xl p-8 max-w-md w-full text-center space-y-6 animate-scale-in">
        {/* Dancing stars */}
        <div className="flex justify-center">
          <StarDisplay filledStars={3} totalStars={3} allFilled={true} size="lg" />
        </div>

        {/* Confetti emojis */}
        <div className="text-4xl animate-bounce">🎉</div>

        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-gold tracking-tight">
            Congratulations!
          </h2>
          <p className="text-lg text-foreground font-semibold">
            You passed Level {level}!
          </p>
          <p className="text-sm text-muted-foreground">
            All 3 stars earned — you're moving to Level {level + 1}!
          </p>
        </div>

        {showContent && (
          <Button onClick={onContinue} size="lg" className="w-full rounded-xl animate-fade-in">
            Continue to Level {level + 1} 🚀
          </Button>
        )}
      </div>
    </div>
  );
}
