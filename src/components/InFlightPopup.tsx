import { useState, useEffect, useCallback } from "react";
import { getCountryInfo } from "@/lib/country-data";
import { Globe, X } from "lucide-react";

interface InFlightPopupProps {
  progress: number;
  originName: string;
  destName: string;
}

// Geographic/educational messages triggered at various progress points
function getFlightMessages(originName: string, destName: string): { at: number; text: string }[] {
  const origin = getCountryInfo(originName);
  const dest = getCountryInfo(destName);

  return [
    { at: 15, text: origin.flyoverFacts[0] || `Leaving ${origin.region} airspace...` },
    { at: 35, text: `Crossing into ${dest.region} — what a view from up here!` },
    { at: 55, text: dest.flyoverFacts[1] || dest.flyoverFacts[0] || `Approaching ${destName}!` },
    { at: 75, text: dest.flyoverFacts[2] || `Almost at ${destName} — prepare for landing!` },
  ];
}

export function InFlightPopup({ progress, originName, destName }: InFlightPopupProps) {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState("");
  const [shownIndices, setShownIndices] = useState<Set<number>>(new Set());

  const messages = getFlightMessages(originName, destName);

  useEffect(() => {
    for (let i = 0; i < messages.length; i++) {
      const m = messages[i];
      if (progress >= m.at && progress < m.at + 10 && !shownIndices.has(i)) {
        setMessage(m.text);
        setVisible(true);
        setShownIndices((prev) => new Set(prev).add(i));

        // Auto-hide after 5s
        const timer = setTimeout(() => setVisible(false), 5000);
        return () => clearTimeout(timer);
      }
    }
  }, [progress, shownIndices]);

  // Reset on new journey
  useEffect(() => {
    setShownIndices(new Set());
    setVisible(false);
  }, [originName, destName]);

  const dismiss = useCallback(() => setVisible(false), []);

  if (!visible) return null;

  return (
    <div
      className="fixed top-20 left-1/2 -translate-x-1/2 z-[9000] max-w-sm w-full mx-4"
      style={{ animation: "inflight-slide-in 0.4s ease-out forwards" }}
    >
      <style>{`
        @keyframes inflight-slide-in {
          0% { opacity: 0; transform: translateX(-50%) translateY(-20px); }
          100% { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
      `}</style>

      <div className="surface-elevated rounded-xl px-4 py-3 flex items-start gap-3 border-l-2 border-accent">
        <Globe className="w-4 h-4 text-accent mt-0.5 shrink-0" />
        <p className="text-sm text-foreground/90 leading-relaxed flex-1">{message}</p>
        <button onClick={dismiss} className="text-muted-foreground hover:text-foreground shrink-0">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
