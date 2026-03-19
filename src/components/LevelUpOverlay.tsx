import { Zap } from "lucide-react";
import { useEffect, useState } from "react";

interface Props {
  level: number;
  onDone: () => void;
}

export function LevelUpOverlay({ level, onDone }: Props) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => {
      setVisible(false);
      onDone();
    }, 2000);
    return () => clearTimeout(t);
  }, [onDone]);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/60 backdrop-blur-sm animate-fade-in">
      <div className="text-center space-y-3 animate-scale-in">
        <Zap className="w-16 h-16 text-gold mx-auto animate-pulse-glow" />
        <h2 className="text-3xl md:text-4xl font-bold font-display text-gold text-glow-accent">
          Level Up!
        </h2>
        <p className="text-xl font-mono-game text-foreground">Level {level}</p>
      </div>
    </div>
  );
}
