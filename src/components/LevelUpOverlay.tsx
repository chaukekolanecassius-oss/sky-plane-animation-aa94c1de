import { Zap } from "lucide-react";
import { useEffect, useState } from "react";

interface LevelUpOverlayProps {
  level: number;
  onDismiss: () => void;
}

export function LevelUpOverlay({ level, onDismiss }: LevelUpOverlayProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      onDismiss();
    }, 2000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/70 backdrop-blur-sm animate-fade-in">
      <div className="text-center space-y-4 animate-scale-in">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gold/15">
          <Zap className="w-10 h-10 text-gold animate-pulse-soft" />
        </div>
        <h2 className="text-3xl font-bold text-gold tracking-tight">
          Level Up!
        </h2>
        <p className="text-lg font-mono-game text-foreground">Level {level}</p>
      </div>
    </div>
  );
}
