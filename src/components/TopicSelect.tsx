import { Plane, Plus, X as XIcon, Variable, Divide, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Topic } from "@/lib/questions";
import { TOPIC_LABELS } from "@/lib/questions";

interface Props {
  onSelect: (topic: Topic) => void;
}

const TOPIC_CONFIG: { topic: Topic; icon: React.ReactNode; desc: string }[] = [
  { topic: "addition", icon: <Plus className="w-6 h-6" />, desc: "Add and subtract numbers" },
  { topic: "multiplication", icon: <XIcon className="w-6 h-6" />, desc: "Multiply and divide" },
  { topic: "algebra", icon: <Variable className="w-6 h-6" />, desc: "Solve for x" },
  { topic: "fractions", icon: <Divide className="w-6 h-6" />, desc: "Work with fractions" },
  { topic: "mixed", icon: <Shuffle className="w-6 h-6" />, desc: "All topics combined" },
];

export function TopicSelect({ onSelect }: Props) {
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
          Choose a Topic
        </h2>
        {TOPIC_CONFIG.map(({ topic, icon, desc }) => (
          <button
            key={topic}
            onClick={() => onSelect(topic)}
            className="w-full glass rounded-xl p-4 flex items-center gap-4 hover:bg-secondary/80 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] group text-left"
          >
            <div className="w-12 h-12 rounded-lg bg-primary/15 flex items-center justify-center text-primary group-hover:bg-primary/25 transition-colors">
              {icon}
            </div>
            <div>
              <p className="font-semibold text-foreground">{TOPIC_LABELS[topic]}</p>
              <p className="text-xs text-muted-foreground">{desc}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
