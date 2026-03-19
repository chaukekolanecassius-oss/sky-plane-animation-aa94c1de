import {
  Plus, Minus, X as XIcon, Divide, Shuffle, Variable, FunctionSquare,
  Triangle, TrendingUp, Percent, BarChart3, Sigma, Infinity, ArrowLeft
} from "lucide-react";
import type { Topic, EducationLevel } from "@/lib/education-levels";
import { TOPIC_LABELS, LEVEL_TOPICS, EDUCATION_LABELS } from "@/lib/education-levels";
import mathBg from "@/assets/math-chalkboard-bg.jpg";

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
    <div className="min-h-screen w-full fixed inset-0 overflow-auto" style={{ backgroundImage: `url(${mathBg})`, backgroundSize: "cover", backgroundPosition: "center" }}>
      <div className="absolute inset-0 bg-background/75 backdrop-blur-sm" />
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-5 py-12 max-w-md mx-auto gap-6 animate-fade-in">

      <div className="w-full relative z-10">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{EDUCATION_LABELS[educationLevel]}</span>
        </button>

        <h2 className="text-2xl font-bold tracking-tight">
          Pick a topic
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          What do you want to practice?
        </p>
      </div>

      <div className="w-full grid grid-cols-2 gap-2.5 relative z-10">
        {topics.map((topic) => (
          <button
            key={topic}
            onClick={() => onSelect(topic)}
            className="surface-interactive rounded-xl p-4 flex flex-col items-center gap-2.5 group"
          >
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary/20 transition-colors">
              {TOPIC_ICONS[topic] || <Variable className="w-5 h-5" />}
            </div>
            <p className="font-medium text-sm text-foreground text-center leading-tight">{TOPIC_LABELS[topic]}</p>
          </button>
        ))}
      </div>
      </div>
    </div>
  );
}
