import { Star } from "lucide-react";

interface StarDisplayProps {
  filledStars: number;
  totalStars?: number;
  allFilled?: boolean;
  size?: "sm" | "md" | "lg";
}

export function StarDisplay({ filledStars, totalStars = 3, allFilled = false, size = "sm" }: StarDisplayProps) {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-6 h-6",
    lg: "w-10 h-10",
  };

  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: totalStars }).map((_, i) => {
        const filled = i < filledStars;
        return (
          <Star
            key={i}
            className={`${sizeClasses[size]} transition-all duration-300 ${
              filled
                ? allFilled
                  ? "text-gold fill-gold animate-star-dance"
                  : "text-gold fill-gold"
                : "text-muted-foreground/30"
            }`}
            style={allFilled && filled ? { animationDelay: `${i * 0.15}s` } : undefined}
          />
        );
      })}
    </div>
  );
}
