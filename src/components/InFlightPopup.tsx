import { useState, useEffect, useCallback, useRef } from "react";
import { getCountryInfo, getRandomSafetyTip, SAFETY_TIPS } from "@/lib/country-data";
import { Globe, X, Shield, Thermometer, Landmark, Plane } from "lucide-react";

interface InFlightPopupProps {
  progress: number;
  originName: string;
  destName: string;
}

type TipCategory = "geography" | "safety" | "weather" | "history";

interface TipItem {
  at: number;
  category: TipCategory;
  text: string;
  icon: string;
}

function buildFlightTips(originName: string, destName: string): TipItem[] {
  const origin = getCountryInfo(originName);
  const dest = getCountryInfo(destName);
  const safety1 = SAFETY_TIPS[Math.floor(Math.random() * SAFETY_TIPS.length)];
  const safety2 = SAFETY_TIPS[Math.floor(Math.random() * SAFETY_TIPS.length)];

  return [
    { at: 10, category: "safety", icon: safety1.icon, text: `Safety Tip: ${safety1.tip}` },
    { at: 20, category: "geography", icon: "🌍", text: origin.flyoverFacts[0] || `Leaving ${origin.region} airspace...` },
    { at: 35, category: "weather", icon: "🌡️", text: `Weather at ${destName}: ${dest.weather.temp}, ${dest.weather.climate}` },
    { at: 50, category: "history", icon: "🏛️", text: `Did you know? ${dest.history}` },
    { at: 65, category: "geography", icon: "🌍", text: dest.flyoverFacts[1] || `Approaching ${dest.region}...` },
    { at: 78, category: "safety", icon: safety2.icon, text: `Safety Tip: ${safety2.tip}` },
    { at: 88, category: "geography", icon: "✈️", text: `Prepare for landing — ${destName} is just ahead!` },
  ];
}

const CATEGORY_STYLES: Record<TipCategory, { border: string; iconColor: string }> = {
  geography: { border: "border-accent", iconColor: "text-accent" },
  safety: { border: "border-warning", iconColor: "text-warning" },
  weather: { border: "border-primary", iconColor: "text-primary" },
  history: { border: "border-gold", iconColor: "text-gold" },
};

const CATEGORY_LABELS: Record<TipCategory, string> = {
  geography: "Geography",
  safety: "Flight Safety",
  weather: "Weather",
  history: "History",
};

export function InFlightPopup({ progress, originName, destName }: InFlightPopupProps) {
  const [visible, setVisible] = useState(false);
  const [currentTip, setCurrentTip] = useState<TipItem | null>(null);
  const shownRef = useRef<Set<number>>(new Set());
  const tipsRef = useRef<TipItem[]>([]);

  // Build tips on route change
  useEffect(() => {
    tipsRef.current = buildFlightTips(originName, destName);
    shownRef.current = new Set();
    setVisible(false);
  }, [originName, destName]);

  useEffect(() => {
    const tips = tipsRef.current;
    for (let i = 0; i < tips.length; i++) {
      const tip = tips[i];
      if (progress >= tip.at && progress < tip.at + 8 && !shownRef.current.has(i)) {
        setCurrentTip(tip);
        setVisible(true);
        shownRef.current.add(i);

        // TTS narration
        if ("speechSynthesis" in window) {
          const utterance = new SpeechSynthesisUtterance(tip.text);
          utterance.rate = 0.95;
          utterance.pitch = 0.9;
          utterance.volume = 0.6;
          const voices = speechSynthesis.getVoices();
          const eng = voices.find((v) => v.lang.startsWith("en"));
          if (eng) utterance.voice = eng;
          setTimeout(() => speechSynthesis.speak(utterance), 300);
        }

        const timer = setTimeout(() => setVisible(false), 6000);
        return () => clearTimeout(timer);
      }
    }
  }, [progress]);

  const dismiss = useCallback(() => {
    setVisible(false);
    speechSynthesis?.cancel();
  }, []);

  if (!visible || !currentTip) return null;

  const style = CATEGORY_STYLES[currentTip.category];

  return (
    <div
      className="fixed top-20 left-1/2 z-[9000] max-w-sm w-full mx-4"
      style={{ animation: "inflight-slide-in 0.4s ease-out forwards" }}
    >
      <style>{`
        @keyframes inflight-slide-in {
          0% { opacity: 0; transform: translateX(-50%) translateY(-20px); }
          100% { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
      `}</style>

      <div className={`surface-elevated rounded-xl px-4 py-3 border-l-2 ${style.border}`}>
        {/* Category badge */}
        <div className="flex items-center justify-between mb-1.5">
          <span className={`text-[10px] font-semibold uppercase tracking-wider ${style.iconColor}`}>
            {currentTip.icon} {CATEGORY_LABELS[currentTip.category]}
          </span>
          <button onClick={dismiss} className="text-muted-foreground hover:text-foreground">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
        <p className="text-sm text-foreground/90 leading-relaxed">{currentTip.text}</p>
      </div>
    </div>
  );
}
