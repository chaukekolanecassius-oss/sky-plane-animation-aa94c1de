import { useState, useEffect, useRef, useCallback } from "react";
import { getCountryInfo } from "@/lib/country-data";
import { MapPin, Lightbulb, SkipForward, History, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PreFlightOverlayProps {
  originName: string;
  destinationName: string;
  onComplete: () => void;
}

export function PreFlightOverlay({ originName, destinationName, onComplete }: PreFlightOverlayProps) {
  const [phase, setPhase] = useState<"origin" | "destination" | "out">("origin");
  const dest = getCountryInfo(destinationName);
  const origin = getCountryInfo(originName);
  const info = phase === "origin" ? origin : dest;
  const ttsFinishedRef = useRef(false);
  const userSkippedRef = useRef(false);

  // Speak and wait for TTS to finish before allowing auto-advance
  useEffect(() => {
    if (phase === "out") return;
    ttsFinishedRef.current = false;

    if (!("speechSynthesis" in window)) {
      // No TTS — use a fallback timer (8s reading time)
      const timer = setTimeout(() => { ttsFinishedRef.current = true; }, 8000);
      return () => clearTimeout(timer);
    }

    speechSynthesis.cancel();
    const label = phase === "origin" ? "Departing from" : "Heading to";
    const text = `${label} ${info.name}. ${info.history}. ${info.funFact}`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 0.85;
    utterance.volume = 0.75;

    const voices = speechSynthesis.getVoices();
    const eng = voices.find((v) => v.lang.startsWith("en"));
    if (eng) utterance.voice = eng;

    utterance.onend = () => {
      ttsFinishedRef.current = true;
    };

    speechSynthesis.speak(utterance);

    return () => {
      if (userSkippedRef.current) {
        speechSynthesis.cancel();
      }
    };
  }, [phase, info]);

  const handleSkip = useCallback(() => {
    userSkippedRef.current = true;
    speechSynthesis?.cancel();
    setPhase("out");
    setTimeout(onComplete, 300);
  }, [onComplete]);

  const handleNext = useCallback(() => {
    if (phase === "origin") {
      speechSynthesis?.cancel();
      setPhase("destination");
    } else if (phase === "destination") {
      speechSynthesis?.cancel();
      setPhase("out");
      setTimeout(onComplete, 300);
    }
  }, [phase, onComplete]);

  if (phase === "out") return null;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-background/90 backdrop-blur-lg"
      style={{
        zIndex: 10000,
        animation: "preflight-fade-in 0.5s ease-out forwards",
      }}
    >
      <style>{`
        @keyframes preflight-fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes preflight-card-in {
          0% { opacity: 0; transform: translateY(30px) scale(0.95); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes preflight-flag-pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
      `}</style>

      <div
        className="max-w-md w-full mx-4 space-y-4"
        style={{ animation: "preflight-card-in 0.6s ease-out forwards" }}
        key={phase}
      >
        {/* Phase indicator */}
        <div className="flex items-center justify-center gap-3 text-xs text-muted-foreground">
          <div className={`px-3 py-1 rounded-full border ${phase === "origin" ? "bg-primary/20 border-primary text-primary" : "border-border"}`}>
            Departure
          </div>
          <div className="w-8 h-px bg-border" />
          <div className={`px-3 py-1 rounded-full border ${phase === "destination" ? "bg-accent/20 border-accent text-accent" : "border-border"}`}>
            Destination
          </div>
        </div>

        {/* Main card */}
        <div className="surface-elevated rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-4">
            <div
              className="text-5xl"
              style={{ animation: "preflight-flag-pulse 2s ease-in-out infinite" }}
            >
              {info.flag}
            </div>
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                {phase === "origin" ? "✈ Departing from" : "🎯 Flying to"}
              </p>
              <h2 className="text-2xl font-bold text-foreground">{info.name}</h2>
              <p className="text-xs text-muted-foreground">{info.region}</p>
            </div>
          </div>

          <div className="surface rounded-xl p-3 flex items-start gap-3">
            <History className="w-4 h-4 text-primary mt-0.5 shrink-0" />
            <p className="text-sm text-foreground/85 leading-relaxed">{info.history}</p>
          </div>

          <div className="surface rounded-xl p-3 flex items-start gap-3 border-l-2 border-gold">
            <Lightbulb className="w-4 h-4 text-gold mt-0.5 shrink-0" />
            <p className="text-sm text-foreground/85 leading-relaxed">{info.funFact}</p>
          </div>

          {phase === "destination" && (
            <div className="surface rounded-xl p-3 flex items-start gap-3 border-l-2 border-accent">
              <MapPin className="w-4 h-4 text-accent mt-0.5 shrink-0" />
              <p className="text-sm text-foreground/85">
                Must see: <span className="font-semibold text-accent">{dest.attractions[0]}</span>
                {dest.attractions[1] && <>, <span className="font-semibold text-accent">{dest.attractions[1]}</span></>}
              </p>
            </div>
          )}
        </div>

        {/* Controls — user must manually advance */}
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSkip}
            className="text-muted-foreground hover:text-foreground"
          >
            <SkipForward className="w-3.5 h-3.5 mr-1.5" />
            Skip All
          </Button>

          <Button
            size="sm"
            onClick={handleNext}
            className="px-5"
          >
            {phase === "origin" ? "Next" : "Start Flight"}
            <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
          </Button>
        </div>

        {/* Progress dots */}
        <div className="flex items-center justify-center gap-2">
          <div className={`w-2 h-2 rounded-full transition-colors duration-300 ${phase === "origin" ? "bg-primary" : "bg-muted"}`} />
          <div className={`w-2 h-2 rounded-full transition-colors duration-300 ${phase === "destination" ? "bg-accent" : "bg-muted"}`} />
        </div>
      </div>
    </div>
  );
}
