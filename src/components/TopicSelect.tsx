import {
  Plus, Minus, X as XIcon, Divide, Shuffle, Variable, FunctionSquare,
  Triangle, TrendingUp, Percent, BarChart3, Sigma, Infinity, ArrowLeft
} from "lucide-react";
import type { Topic, EducationLevel } from "@/lib/education-levels";
import { TOPIC_LABELS, LEVEL_TOPICS, EDUCATION_LABELS } from "@/lib/education-levels";
import { BackgroundSlideshow } from "./BackgroundSlideshow";

interface Props {
  educationLevel: EducationLevel;
  onSelect: (topic: Topic) => void;
  onBack: () => void;
}

const TOPIC_ICONS: Partial<Record<Topic, React.ReactNode>> = {
  addition: <Plus className="w-6 h-6" />,
  subtraction: <Minus className="w-6 h-6" />,
  multiplication: <XIcon className="w-6 h-6" />,
  division: <Divide className="w-6 h-6" />,
  fractions: <Divide className="w-6 h-6" />,
  algebra: <Variable className="w-6 h-6" />,
  functions: <FunctionSquare className="w-6 h-6" />,
  trigonometry: <Triangle className="w-6 h-6" />,
  "linear-equations": <TrendingUp className="w-6 h-6" />,
  probability: <Percent className="w-6 h-6" />,
  statistics: <BarChart3 className="w-6 h-6" />,
  calculus: <Sigma className="w-6 h-6" />,
  "advanced-calculus": <Infinity className="w-6 h-6" />,
  mixed: <Shuffle className="w-6 h-6" />,
};

export function TopicSelect({ educationLevel, onSelect, onBack }: Props) {
  const topics = LEVEL_TOPICS[educationLevel];

  return (
    <div className="min-h-screen w-full fixed inset-0 overflow-auto" style={{ backgroundImage: `url(${mathBg})`, backgroundSize: "cover", backgroundPosition: "center" }}>
      <div className="absolute inset-0 bg-background/30" />
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-5 py-12 max-w-md mx-auto gap-6 animate-fade-in">

      <div className="w-full">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-base text-white/70 hover:text-white transition-colors mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>{EDUCATION_LABELS[educationLevel]}</span>
        </button>

        <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
          Pick a topic
        </h2>
        <p className="text-base text-white/70 mt-1">
          What do you want to practice?
        </p>
      </div>

      <div className="w-full grid grid-cols-2 gap-3">
        {topics.map((topic) => (
          <button
            key={topic}
            onClick={() => onSelect(topic)}
            className="surface-interactive rounded-xl p-5 flex flex-col items-center gap-3 group"
          >
            <div className="w-12 h-12 rounded-lg bg-primary/15 flex items-center justify-center text-primary group-hover:bg-primary/25 transition-colors">
              {TOPIC_ICONS[topic] || <Variable className="w-6 h-6" />}
            </div>
            <p className="font-semibold text-base text-white text-center leading-tight">{TOPIC_LABELS[topic]}</p>
          </button>
        ))}
      </div>
      </div>
    </div>
  );
}
