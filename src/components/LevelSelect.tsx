import { Plane, GraduationCap, School, BookOpen, ChevronRight } from "lucide-react";
import type { EducationLevel } from "@/lib/education-levels";
import { EDUCATION_LABELS, EDUCATION_DESCRIPTIONS } from "@/lib/education-levels";
import mathBg from "@/assets/math-chalkboard-bg.jpg";

interface Props {
  onSelect: (level: EducationLevel) => void;
}

const LEVEL_CONFIG: { level: EducationLevel; icon: React.ReactNode; accent: string }[] = [
  { level: "primary", icon: <School className="w-6 h-6" />, accent: "bg-success/15 text-success" },
  { level: "highschool", icon: <BookOpen className="w-6 h-6" />, accent: "bg-primary/15 text-primary" },
  { level: "university", icon: <GraduationCap className="w-6 h-6" />, accent: "bg-accent/15 text-accent" },
];

export function LevelSelect({ onSelect }: Props) {
  return (
    <div className="min-h-screen w-full fixed inset-0 overflow-auto" style={{ backgroundImage: `url(${mathBg})`, backgroundSize: "cover", backgroundPosition: "center" }}>
      <div className="absolute inset-0 bg-background/75 backdrop-blur-sm" />
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-5 py-12 max-w-md mx-auto gap-10 animate-fade-in">

      <div className="text-center space-y-4 relative z-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-2">
          <Plane className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
          Math Journey
        </h1>
        <p className="text-muted-foreground text-base leading-relaxed max-w-xs mx-auto">
          Solve problems. Earn distance. Fly the world.
        </p>
      </div>

      <div className="w-full space-y-3 relative z-10">
        <p className="text-xs font-mono-game text-muted-foreground uppercase tracking-widest px-1">
          Choose your level
        </p>
        <div className="space-y-2">
          {LEVEL_CONFIG.map(({ level, icon, accent }) => (
            <button
              key={level}
              onClick={() => onSelect(level)}
              className="w-full surface-interactive rounded-xl p-4 flex items-center gap-4 text-left group"
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${accent} transition-colors`}>
                {icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-foreground">{EDUCATION_LABELS[level]}</p>
                <p className="text-sm text-muted-foreground mt-0.5">{EDUCATION_DESCRIPTIONS[level]}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
            </button>
          ))}
        </div>
      </div>
      </div>
    </div>
  );
}
