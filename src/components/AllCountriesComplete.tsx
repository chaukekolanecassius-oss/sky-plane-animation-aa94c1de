import { useState } from "react";
import { Star, Award, Sparkles, Trophy, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AllCountriesCompleteProps {
  onDismiss: () => void;
}

const COMPLIMENTS = [
  {
    title: "🌟 World-Class Mathematician!",
    message: "You've conquered every country with the power of math. Your brain is truly global!",
    icon: Star,
  },
  {
    title: "🏅 Certified Math Explorer!",
    message: "From South Africa to Japan — no equation could stop you. You've earned the Explorer Certificate!",
    icon: Award,
  },
  {
    title: "✨ Genius Navigator!",
    message: "You solved your way across every continent. Einstein would be proud!",
    icon: Sparkles,
  },
  {
    title: "🏆 Ultimate Math Champion!",
    message: "12 countries, countless equations, one champion — YOU! The world's math trophy is yours!",
    icon: Trophy,
  },
  {
    title: "🌍 Master of the Math Universe!",
    message: "Every corner of the globe has felt your brilliance. You are the true Master of Math!",
    icon: Globe,
  },
];

export function AllCountriesComplete({ onDismiss }: AllCountriesCompleteProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const compliment = COMPLIMENTS[currentIndex];
  const Icon = compliment.icon;
  const isLast = currentIndex === COMPLIMENTS.length - 1;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-background/85 backdrop-blur-lg animate-fade-in"
      style={{ zIndex: 9999 }}
    >
      <div className="surface-elevated rounded-2xl p-8 md:p-10 max-w-md w-full mx-4 text-center space-y-6 animate-scale-in">
        {/* Stars decoration */}
        <div className="flex justify-center gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className="w-6 h-6 text-gold fill-gold animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>

        {/* Icon */}
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gold/15 border-2 border-gold/30">
          <Icon className="w-10 h-10 text-gold" />
        </div>

        {/* Title */}
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-gold to-accent bg-clip-text text-transparent">
          {compliment.title}
        </h2>

        {/* Message */}
        <p className="text-sm text-muted-foreground leading-relaxed">
          {compliment.message}
        </p>

        {/* Certificate badge */}
        <div className="surface rounded-xl p-4 border border-gold/20 space-y-2">
          <div className="flex items-center justify-center gap-2">
            <Award className="w-5 h-5 text-gold" />
            <span className="text-xs font-mono-game uppercase tracking-widest text-gold">
              Certificate of Excellence
            </span>
            <Award className="w-5 h-5 text-gold" />
          </div>
          <p className="text-xs text-muted-foreground">
            Awarded for visiting all 12 countries through mathematical mastery
          </p>
          <div className="flex justify-center gap-1 pt-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="w-3.5 h-3.5 text-gold fill-gold" />
            ))}
          </div>
        </div>

        {/* Compliment counter */}
        <p className="text-xs text-muted-foreground">
          {currentIndex + 1} / {COMPLIMENTS.length}
        </p>

        {/* Navigation */}
        <div className="flex gap-3">
          {!isLast ? (
            <Button
              onClick={() => setCurrentIndex((i) => i + 1)}
              size="lg"
              className="w-full rounded-xl text-sm font-semibold"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Next Compliment
            </Button>
          ) : (
            <Button
              onClick={onDismiss}
              size="lg"
              className="w-full rounded-xl text-sm font-semibold"
            >
              <Trophy className="w-4 h-4 mr-2" />
              Continue Playing
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
