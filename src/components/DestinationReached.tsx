import { useState, useEffect } from "react";
import { Plane, Trophy, ArrowRight, Star, Sparkles, MapPin, Hotel, TreePine, ChevronRight, Thermometer, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCountryInfo, getRandomMotivation } from "@/lib/country-data";

interface DestinationReachedProps {
  destination: string;
  score: number;
  totalCorrect: number;
  currentLevel: number;
  onNewJourney: () => void;
}

const MAX_LEVEL = 5;

export function DestinationReached({
  destination,
  score,
  totalCorrect,
  currentLevel,
  onNewJourney,
}: DestinationReachedProps) {
  const nextLevel = Math.min(currentLevel + 1, MAX_LEVEL);
  const isMaxLevel = currentLevel >= MAX_LEVEL;
  const info = getCountryInfo(destination);
  const [activeTab, setActiveTab] = useState<"attractions" | "stay" | "nature">("attractions");
  const [motivation] = useState(getRandomMotivation);

  // TTS welcome announcement
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const text = `Welcome to ${destination}! ${info.shortDescription}. ${motivation}`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.92;
    utterance.pitch = 0.9;
    utterance.volume = 0.7;
    const voices = speechSynthesis.getVoices();
    const eng = voices.find((v) => v.lang.startsWith("en"));
    if (eng) utterance.voice = eng;
    speechSynthesis.speak(utterance);
    return () => speechSynthesis.cancel();
  }, []);

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-background/85 backdrop-blur-lg animate-fade-in overflow-y-auto py-6"
      style={{ zIndex: 9999 }}
    >
      <div className="surface-elevated rounded-2xl p-6 md:p-8 max-w-md w-full mx-4 space-y-4 animate-scale-in">
        {/* Celebration header */}
        <div className="text-center space-y-2">
          <div className="relative inline-flex items-center justify-center">
            <div className="absolute -top-2 -left-2 animate-bounce" style={{ animationDelay: "0.1s" }}>
              <Star className="w-5 h-5 text-gold fill-gold" />
            </div>
            <div className="absolute -top-3 right-0 animate-bounce" style={{ animationDelay: "0.3s" }}>
              <Sparkles className="w-5 h-5 text-gold" />
            </div>
            <div className="w-16 h-16 rounded-full bg-gold/15 flex items-center justify-center border-2 border-gold/30">
              <Trophy className="w-8 h-8 text-gold" />
            </div>
          </div>

          <h2 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-gold to-accent bg-clip-text text-transparent">
            Welcome to {destination}! {info.flag}
          </h2>
          <p className="text-sm text-muted-foreground">{info.shortDescription}</p>
        </div>

        {/* Motivational math message */}
        <div className="surface rounded-xl p-4 border border-gold/20 text-center space-y-2">
          <p className="text-base font-bold text-primary">🎉 Math Champion!</p>
          <p className="text-sm font-medium text-foreground/80 italic">{motivation}</p>
          <p className="text-xs text-muted-foreground">
            Keep enjoying math — every problem you solve makes you smarter! 🧠✨
          </p>
        </div>

        {/* Weather card */}
        <div className="surface rounded-xl p-3 flex items-center gap-3">
          <Thermometer className="w-4 h-4 text-primary shrink-0" />
          <div className="text-sm">
            <span className="font-semibold text-foreground">{info.weather.temp}</span>
            <span className="text-muted-foreground"> · {info.weather.climate}</span>
          </div>
          <div className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="w-3 h-3" />
            {info.weather.bestTime}
          </div>
        </div>

        {/* Stats row */}
        <div className="flex justify-center gap-6">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-gold">
              <Trophy className="w-3.5 h-3.5" />
              <span className="text-lg font-bold font-mono-game">{score}</span>
            </div>
            <span className="text-[11px] text-muted-foreground">Points</span>
          </div>
          <div className="text-center">
            <span className="text-lg font-bold font-mono-game text-primary">{totalCorrect}</span>
            <p className="text-[11px] text-muted-foreground">Correct</p>
          </div>
        </div>

        {/* Explore tabs */}
        <div className="space-y-2">
          <div className="flex gap-1 p-1 surface rounded-xl">
            {[
              { key: "attractions" as const, icon: MapPin, label: "Visit" },
              { key: "stay" as const, icon: Hotel, label: "Stay" },
              { key: "nature" as const, icon: TreePine, label: "Nature" },
            ].map(({ key, icon: Icon, label }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  activeTab === key
                    ? "bg-primary/20 text-primary border border-primary/30"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>

          <div className="surface rounded-xl p-3 space-y-2 min-h-[72px]">
            {activeTab === "attractions" && info.attractions.map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <ChevronRight className="w-3 h-3 text-accent shrink-0" />
                <span className="text-foreground/90">{item}</span>
              </div>
            ))}
            {activeTab === "stay" && info.accommodation.map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <ChevronRight className="w-3 h-3 text-primary shrink-0" />
                <span className="text-foreground/90">{item}</span>
              </div>
            ))}
            {activeTab === "nature" && info.nature.map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <ChevronRight className="w-3 h-3 text-success shrink-0" />
                <span className="text-foreground/90">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {!isMaxLevel && (
          <div className="surface rounded-xl p-2.5 border border-accent/20">
            <p className="text-xs font-medium text-accent flex items-center justify-center gap-1.5">
              <ArrowRight className="w-3 h-3" />
              Level {nextLevel} — new challenges ahead! You've got this!
            </p>
          </div>
        )}

        <Button onClick={onNewJourney} size="lg" className="w-full rounded-xl text-sm font-semibold">
          <Plane className="w-4 h-4 mr-2" />
          {isMaxLevel ? "New Journey" : `Start Level ${nextLevel} Journey`}
        </Button>
      </div>
    </div>
  );
}
