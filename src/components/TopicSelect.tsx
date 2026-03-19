import {
  Plus, Minus, X as XIcon, Divide, Shuffle, Variable, FunctionSquare,
  Triangle, TrendingUp, Percent, BarChart3, Sigma, Infinity, ArrowLeft
} from "lucide-react";
import type { Topic, EducationLevel } from "@/lib/education-levels";
import { TOPIC_LABELS, LEVEL_TOPICS, EDUCATION_LABELS } from "@/lib/education-levels";

interface Props {
  educationLevel: EducationLevel;
  onSelect: (topic: Topic) => void;
  onBack: () => void;
}

const TOPIC_ICONS: Partial<Record<Topic, React.ReactNode>> = {
  addition: <Plus className="w-5 h-5" />,
  subtraction: <Minus className="w-5 h-5" />,
  multiplication: <XIcon className="w-5 h-5" />,
  division: <Divide className="w-5 h-5" />,
  fractions: <Divide className="w-5 h-5" />,
  algebra: <Variable className="w-5 h-5" />,
  functions: <FunctionSquare className="w-5 h-5" />,
  trigonometry: <Triangle className="w-5 h-5" />,
  "linear-equations": <TrendingUp className="w-5 h-5" />,
  probability: <Percent className="w-5 h-5" />,
  statistics: <BarChart3 className="w-5 h-5" />,
  calculus: <Sigma className="w-5 h-5" />,
  "advanced-calculus": <Infinity className="w-5 h-5" />,
  mixed: <Shuffle className="w-5 h-5" />,
};

export function TopicSelect({ educationLevel, onSelect, onBack }: Props) {
  const topics = LEVEL_TOPICS[educationLevel];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10 max-w-lg mx-auto gap-6 animate-fade-in">
      <div className="w-full flex items-center gap-3">
        <button onClick={onBack} className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="text-sm font-mono-game text-muted-foreground uppercase tracking-widest">
          {EDUCATION_LABELS[educationLevel]}
        </span>
      </div>

      <h2 className="text-2xl md:text-3xl font-bold font-display text-foreground text-center">
        Choose a Topic
      </h2>

      <div className="w-full grid grid-cols-2 gap-3">
        {topics.map((topic) => (
          <button
            key={topic}
            onClick={() => onSelect(topic)}
            className="glass rounded-xl p-4 flex flex-col items-center gap-2 hover:bg-secondary/80 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] group"
          >
            <div className="w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center text-primary group-hover:bg-primary/25 transition-colors">
              {TOPIC_ICONS[topic] || <Variable className="w-5 h-5" />}
            </div>
            <p className="font-semibold text-sm text-foreground text-center">{TOPIC_LABELS[topic]}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
