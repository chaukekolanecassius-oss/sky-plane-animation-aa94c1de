import { Plane, GraduationCap, School, BookOpen } from "lucide-react";
import type { EducationLevel } from "@/lib/education-levels";
import { EDUCATION_LABELS, EDUCATION_DESCRIPTIONS } from "@/lib/education-levels";

interface Props {
  onSelect: (level: EducationLevel) => void;
}

const LEVEL_CONFIG: { level: EducationLevel; icon: React.ReactNode }[] = [
  { level: "primary", icon: <School className="w-7 h-7" /> },
  { level: "highschool", icon: <BookOpen className="w-7 h-7" /> },
  { level: "university", icon: <GraduationCap className="w-7 h-7" /> },
];

export function LevelSelect({ onSelect }: Props) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10 max-w-lg mx-auto gap-8 animate-fade-in">
      <div className="text-center space-y-3">
        <div className="flex items-center justify-center gap-3">
          <Plane className="w-10 h-10 text-accent" />
          <h1 className="text-4xl md:text-5xl font-bold font-display text-glow-accent">
            Math Journey
          </h1>
        </div>
        <p className="text-muted-foreground text-lg">
          Solve math problems to fly around the world
        </p>
      </div>

      <div className="w-full space-y-3">
        <h2 className="text-sm font-mono-game text-muted-foreground uppercase tracking-widest text-center">
          Select Your Level
        </h2>
        {LEVEL_CONFIG.map(({ level, icon }) => (
          <button
            key={level}
            onClick={() => onSelect(level)}
            className="w-full glass rounded-xl p-5 flex items-center gap-4 hover:bg-secondary/80 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] group text-left"
          >
            <div className="w-14 h-14 rounded-lg bg-primary/15 flex items-center justify-center text-primary group-hover:bg-primary/25 transition-colors">
              {icon}
            </div>
            <div>
              <p className="font-semibold text-lg text-foreground">{EDUCATION_LABELS[level]}</p>
              <p className="text-sm text-muted-foreground">{EDUCATION_DESCRIPTIONS[level]}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
