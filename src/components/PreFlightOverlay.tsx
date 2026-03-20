import { useState, useEffect, useRef, useCallback } from "react";
import { getCountryInfo } from "@/lib/country-data";
import { SAFETY_TIPS } from "@/lib/country-data";
import { MapPin, Lightbulb, SkipForward, ArrowRight, Shield, Thermometer, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PreFlightOverlayProps {
  originName: string;
  destinationName: string;
  onComplete: () => void;
  distanceKm?: number;
  takeoffTime?: string;
  landingTime?: string;
  flightDuration?: string;
  flyoverCountries?: string[];
}

export function PreFlightOverlay({ originName, destinationName, onComplete, distanceKm, takeoffTime, landingTime, flightDuration, flyoverCountries }: PreFlightOverlayProps) {
  const [phase, setPhase] = useState<"origin" | "destination" | "safety" | "out">("origin");
  const dest = getCountryInfo(destinationName);
  const origin = getCountryInfo(originName);
  const userSkippedRef = useRef(false);
  const [safetyTip] = useState(() => SAFETY_TIPS[Math.floor(Math.random() * SAFETY_TIPS.length)]);

  const info = phase === "origin" ? origin : dest;

  // TTS narration per phase
  useEffect(() => {
    if (phase === "out" || !("speechSynthesis" in window)) return;
    speechSynthesis.cancel();

    let text = "";
    if (phase === "origin") {
      text = `Departing from ${origin.name} at ${takeoffTime || "scheduled time"}. ${origin.history}. Fun fact: ${origin.funFact}. ${distanceKm ? `Our flight will cover ${distanceKm.toLocaleString()} kilometres to ${dest.name}, taking approximately ${flightDuration || "a few hours"}.` : ""} ${flyoverCountries?.length ? `We'll fly over ${flyoverCountries.length} countries: ${flyoverCountries.join(", ")}.` : ""} Remember these details — they'll appear in the travel quiz when we land!`;
    } else if (phase === "destination") {
      text = `Our destination is ${dest.name}. ${dest.history}. The temperature there is ${dest.weather.temp}, with ${dest.weather.climate} weather. Best time to visit: ${dest.weather.bestTime}. Must-see attractions include ${dest.attractions.slice(0, 3).join(", ")}. ${landingTime ? `Estimated landing time: ${landingTime}.` : ""} Pay attention — you'll be quizzed on all of this!`;
    } else if (phase === "safety") {
      text = `Safety reminder: ${safetyTip.tip}. Have a safe and enjoyable flight! Listen carefully to everything the pilot says during the flight — there's a quiz at landing!`;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 0.85;
    utterance.volume = 0.75;
    const voices = speechSynthesis.getVoices();
    const eng = voices.find((v) => v.lang.startsWith("en"));
    if (eng) utterance.voice = eng;
    speechSynthesis.speak(utterance);

    return () => {
      if (userSkippedRef.current) speechSynthesis.cancel();
    };
  }, [phase, origin, dest, safetyTip]);

  const handleSkip = useCallback(() => {
    userSkippedRef.current = true;
    speechSynthesis?.cancel();
    setPhase("out");
    setTimeout(onComplete, 300);
  }, [onComplete]);

  const handleNext = useCallback(() => {
    speechSynthesis?.cancel();
    if (phase === "origin") setPhase("destination");
    else if (phase === "destination") setPhase("safety");
    else if (phase === "safety") {
      setPhase("out");
      setTimeout(onComplete, 300);
    }
  }, [phase, onComplete]);

  if (phase === "out") return null;

  const phaseIndex = phase === "origin" ? 0 : phase === "destination" ? 1 : 2;

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-background/90 backdrop-blur-lg"
      style={{ zIndex: 10000, animation: "preflight-fade-in 0.5s ease-out forwards" }}
    >
      <style>{`
        @keyframes preflight-fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes preflight-card-in { 0% { opacity: 0; transform: translateY(30px) scale(0.95); } 100% { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes preflight-flag-pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); } }
      `}</style>

      <div
        className="max-w-md w-full mx-4 space-y-4"
        style={{ animation: "preflight-card-in 0.6s ease-out forwards" }}
        key={phase}
      >
        {/* Phase indicator */}
        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
          {[
            { label: "Departure", active: phase === "origin" },
            { label: "Destination", active: phase === "destination" },
            { label: "Safety", active: phase === "safety" },
          ].map((step, i) => (
            <div key={step.label} className="flex items-center gap-2">
              {i > 0 && <div className="w-6 h-px bg-border" />}
              <div className={`px-2.5 py-1 rounded-full border text-[10px] font-medium ${
                step.active ? "bg-primary/20 border-primary text-primary" : phaseIndex > i ? "bg-muted border-muted text-muted-foreground" : "border-border"
              }`}>
                {step.label}
              </div>
            </div>
          ))}
        </div>

        {/* Main card */}
        <div className="surface-elevated rounded-2xl p-6 space-y-4">
          {/* ORIGIN or DESTINATION phase */}
          {(phase === "origin" || phase === "destination") && (
            <>
              <div className="flex items-center gap-4">
                <div className="text-5xl" style={{ animation: "preflight-flag-pulse 2s ease-in-out infinite" }}>
                  {info.flag}
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    {phase === "origin" ? "✈ Departing from" : "🎯 Flying to"}
                  </p>
                  <h2 className="text-2xl font-bold text-foreground">{info.name}</h2>
                  <p className="text-xs text-muted-foreground">{info.region} · {info.continent}</p>
                </div>
              </div>

              {/* History */}
              <div className="surface rounded-xl p-3 flex items-start gap-3">
                <span className="text-sm mt-0.5">🏛️</span>
                <p className="text-sm text-foreground/85 leading-relaxed">{info.history}</p>
              </div>

              {/* Flight stats (origin phase) */}
              {phase === "origin" && distanceKm && (
                <div className="surface rounded-xl p-3 flex flex-wrap gap-3 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span>🛫</span>
                    <span className="text-muted-foreground">Takeoff:</span>
                    <span className="font-semibold text-foreground">{takeoffTime}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span>📏</span>
                    <span className="text-muted-foreground">Distance:</span>
                    <span className="font-semibold text-foreground">{distanceKm.toLocaleString()} km</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span>⏱️</span>
                    <span className="text-muted-foreground">Duration:</span>
                    <span className="font-semibold text-foreground">{flightDuration}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span>🛬</span>
                    <span className="text-muted-foreground">Landing:</span>
                    <span className="font-semibold text-foreground">{landingTime}</span>
                  </div>
                  {flyoverCountries && flyoverCountries.length > 0 && (
                    <div className="flex items-center gap-1.5 basis-full">
                      <span>🌍</span>
                      <span className="text-muted-foreground">Countries we'll pass:</span>
                      <span className="font-semibold text-foreground">{flyoverCountries.join(", ")}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Fun fact */}
              <div className="surface rounded-xl p-3 flex items-start gap-3 border-l-2 border-gold">
                <Lightbulb className="w-4 h-4 text-gold mt-0.5 shrink-0" />
                <p className="text-sm text-foreground/85 leading-relaxed">{info.funFact}</p>
              </div>

              {/* Weather (destination only) */}
              {phase === "destination" && (
                <div className="surface rounded-xl p-3 flex items-start gap-3 border-l-2 border-primary">
                  <Thermometer className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                  <div className="text-sm text-foreground/85">
                    <span className="font-semibold">{dest.weather.temp}</span> · {dest.weather.climate}
                    <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      Best time to visit: {dest.weather.bestTime}
                    </div>
                  </div>
                </div>
              )}

              {/* Attractions teaser (destination only) */}
              {phase === "destination" && (
                <div className="surface rounded-xl p-3 flex items-start gap-3 border-l-2 border-accent">
                  <MapPin className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                  <p className="text-sm text-foreground/85">
                    Must see: <span className="font-semibold text-accent">{dest.attractions[0]}</span>
                    {dest.attractions[1] && <>, <span className="font-semibold text-accent">{dest.attractions[1]}</span></>}
                  </p>
                </div>
              )}
            </>
          )}

          {/* SAFETY phase */}
          {phase === "safety" && (
            <>
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-warning/15 flex items-center justify-center border border-warning/30">
                  <Shield className="w-7 h-7 text-warning" />
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">✈ Flight Safety</p>
                  <h2 className="text-xl font-bold text-foreground">Safety Briefing</h2>
                </div>
              </div>

              <div className="surface rounded-xl p-4 flex items-start gap-3 border-l-2 border-warning">
                <span className="text-2xl">{safetyTip.icon}</span>
                <p className="text-base text-foreground/90 leading-relaxed font-medium">{safetyTip.tip}</p>
              </div>

              <div className="surface rounded-xl p-3">
                <p className="text-sm text-muted-foreground text-center italic">
                  "Your safety is our priority. Have a wonderful flight!" ✈️
                </p>
              </div>
            </>
          )}
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-3">
          <Button variant="ghost" size="sm" onClick={handleSkip} className="text-muted-foreground hover:text-foreground">
            <SkipForward className="w-3.5 h-3.5 mr-1.5" />
            Skip All
          </Button>
          <Button size="sm" onClick={handleNext} className="px-5">
            {phase === "safety" ? "Start Flight" : "Next"}
            <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
          </Button>
        </div>

        {/* Progress dots */}
        <div className="flex items-center justify-center gap-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`w-2 h-2 rounded-full transition-colors duration-300 ${phaseIndex === i ? "bg-primary" : phaseIndex > i ? "bg-primary/40" : "bg-muted"}`} />
          ))}
        </div>
      </div>
    </div>
  );
}
