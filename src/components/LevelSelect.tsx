import { useState, useEffect } from "react";
import { Plane, GraduationCap, School, BookOpen, ChevronRight } from "lucide-react";
import type { EducationLevel } from "@/lib/education-levels";
import { EDUCATION_LABELS, EDUCATION_DESCRIPTIONS } from "@/lib/education-levels";
import { BackgroundSlideshow } from "./BackgroundSlideshow";

interface Props {
  onSelect: (level: EducationLevel) => void;
}

const LEVEL_CONFIG: { level: EducationLevel; icon: React.ReactNode; accent: string }[] = [
  { level: "primary", icon: <School className="w-7 h-7" />, accent: "bg-success/15 text-success" },
  { level: "highschool", icon: <BookOpen className="w-7 h-7" />, accent: "bg-primary/15 text-primary" },
  { level: "university", icon: <GraduationCap className="w-7 h-7" />, accent: "bg-accent/15 text-accent" },
];

const PHRASES = [
  "Math Journey",
  "Solve & Fly",
  "Think Big",
  "Numbers Rule",
  "Brain Power",
  "Level Up",
  "Go Global",
  "Math Hero",
  "Explore More",
  "Stay Curious",
  "Be Brilliant",
  "Keep Going",
];

const COLORS = [
  "hsl(262, 70%, 58%)",
  "hsl(170, 70%, 46%)",
  "hsl(42, 90%, 55%)",
  "hsl(152, 60%, 40%)",
  "hsl(0, 65%, 52%)",
  "hsl(200, 70%, 55%)",
];

function TypewriterTitle() {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const phrase = PHRASES[phraseIndex];

  useEffect(() => {
    const speed = isDeleting ? 50 : 100;

    if (!isDeleting && visibleCount < phrase.length) {
      const timer = setTimeout(() => setVisibleCount((c) => c + 1), speed);
      return () => clearTimeout(timer);
    }

    if (!isDeleting && visibleCount === phrase.length) {
      const pause = setTimeout(() => setIsDeleting(true), 1800);
      return () => clearTimeout(pause);
    }

    if (isDeleting && visibleCount > 0) {
      const timer = setTimeout(() => setVisibleCount((c) => c - 1), speed);
      return () => clearTimeout(timer);
    }

    if (isDeleting && visibleCount === 0) {
      setIsDeleting(false);
      setPhraseIndex((i) => (i + 1) % PHRASES.length);
    }
  }, [visibleCount, isDeleting, phrase.length]);

  return (
    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight min-h-[1.2em]">
      {phrase.split("").map((char, i) => (
        <span
          key={`${phraseIndex}-${i}`}
          style={{
            color: i < visibleCount ? COLORS[i % COLORS.length] : "transparent",
            transition: "color 0.15s ease",
          }}
        >
          {char}
        </span>
      ))}
      <span
        className="inline-block w-[3px] h-[1em] ml-1 align-middle bg-white"
        style={{ animation: "pulse-soft 0.8s ease-in-out infinite" }}
      />
    </h1>
  );
}

export function LevelSelect({ onSelect }: Props) {
  return (
    <div className="min-h-screen w-full fixed inset-0 overflow-auto" style={{ backgroundImage: `url(${mathBg})`, backgroundSize: "cover", backgroundPosition: "center" }}>
      <div className="absolute inset-0 bg-background/30" />
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-5 py-12 max-w-md mx-auto gap-10 animate-fade-in">

      <div className="text-center space-y-4">
        <div className="inline-flex items-center justify-center w-18 h-18 rounded-2xl bg-primary/15 mb-2">
          <Plane className="w-10 h-10 text-primary" />
        </div>
        <TypewriterTitle />
        <p className="text-white text-lg md:text-xl leading-relaxed max-w-xs mx-auto font-medium">
          Solve problems. Earn distance. Fly the world.
        </p>
      </div>

      <div className="w-full space-y-3">
        <p className="text-lg font-mono-game text-white uppercase tracking-widest px-1">
          Choose your level
        </p>
        <div className="space-y-2.5">
          {LEVEL_CONFIG.map(({ level, icon, accent }) => (
            <button
              key={level}
              onClick={() => onSelect(level)}
              className="w-full surface-interactive rounded-xl p-5 flex items-center gap-4 text-left group"
            >
              <div className={`w-13 h-13 rounded-xl flex items-center justify-center shrink-0 ${accent} transition-colors`}>
                {icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-white text-base">{EDUCATION_LABELS[level]}</p>
                <p className="text-sm text-white/70 mt-0.5">{EDUCATION_DESCRIPTIONS[level]}</p>
              </div>
              <ChevronRight className="w-5 h-5 text-white/50 group-hover:text-white transition-colors shrink-0" />
            </button>
          ))}
        </div>
      </div>
      </div>
    </div>
  );
}
