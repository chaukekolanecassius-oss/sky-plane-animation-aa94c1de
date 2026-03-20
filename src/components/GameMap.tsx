import { useEffect, useRef, useMemo, useState, useCallback } from "react";
import GlobeGL from "react-globe.gl";
import { startEngineSound, stopEngineSound, playPilotAnnouncement, stopPilotAnnouncements } from "@/lib/plane-audio";
import type { TripRecord } from "@/lib/trip-history";

interface GameMapProps {
  progress: number;
  originName: string;
  destName: string;
  originLat: number;
  originLng: number;
  destLat: number;
  destLng: number;
  tripHistory?: TripRecord[];
  feedback?: { type: "correct" | "wrong"; message: string } | null;
  level?: number;
}

const LEVEL_COLORS: { arc: string; glow: string; origin: string; dest: string }[] = [
  { arc: "#3b82f6", glow: "#60a5fa", origin: "#22c55e", dest: "#ef4444" },
  { arc: "#14b8a6", glow: "#2dd4bf", origin: "#22c55e", dest: "#f97316" },
  { arc: "#8b5cf6", glow: "#a78bfa", origin: "#22c55e", dest: "#ef4444" },
  { arc: "#eab308", glow: "#facc15", origin: "#14b8a6", dest: "#8b5cf6" },
  { arc: "#ec4899", glow: "#f472b6", origin: "#84cc16", dest: "#3b82f6" },
];

interface ArcData {
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  color: string | string[];
  stroke?: number;
  dashLength?: number;
  dashGap?: number;
  dashAnimateTime?: number;
  label?: string;
}

interface PointData {
  lat: number;
  lng: number;
  size: number;
  color: string;
  label?: string;
}

interface LabelData {
  lat: number;
  lng: number;
  text: string;
  color: string;
  size: number;
}

function interpolateGreatCircle(
  lat1: number, lng1: number,
  lat2: number, lng2: number,
  t: number
): { lat: number; lng: number } {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const toDeg = (r: number) => (r * 180) / Math.PI;

  const phi1 = toRad(lat1), lam1 = toRad(lng1);
  const phi2 = toRad(lat2), lam2 = toRad(lng2);

  const d = 2 * Math.asin(Math.sqrt(
    Math.sin((phi2 - phi1) / 2) ** 2 +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin((lam2 - lam1) / 2) ** 2
  ));

  if (d < 1e-10) return { lat: lat1, lng: lng1 };

  const A = Math.sin((1 - t) * d) / Math.sin(d);
  const B = Math.sin(t * d) / Math.sin(d);

  const x = A * Math.cos(phi1) * Math.cos(lam1) + B * Math.cos(phi2) * Math.cos(lam2);
  const y = A * Math.cos(phi1) * Math.sin(lam1) + B * Math.cos(phi2) * Math.sin(lam2);
  const z = A * Math.sin(phi1) + B * Math.sin(phi2);

  return { lat: toDeg(Math.atan2(z, Math.sqrt(x * x + y * y))), lng: toDeg(Math.atan2(y, x)) };
}

export function GameMap({
  progress,
  originName,
  destName,
  originLat,
  originLng,
  destLat,
  destLng,
  tripHistory = [],
  feedback,
  level = 1,
}: GameMapProps) {
  const globeRef = useRef<any>(null);
  const [floatingText, setFloatingText] = useState<{ text: string; type: "correct" | "wrong" } | null>(null);
  const hasPilotedRef = useRef(false);
  const halfwayAnnouncedRef = useRef(false);
  const questionCountRef = useRef(0);
  const [globeReady, setGlobeReady] = useState(false);
  const [containerWidth, setContainerWidth] = useState(900);
  const containerRef = useRef<HTMLDivElement>(null);

  const colors = LEVEL_COLORS[Math.min(level - 1, LEVEL_COLORS.length - 1)];

  // Plane position based on progress
  const planePos = useMemo(() => {
    const t = Math.min(progress / 100, 1);
    return interpolateGreatCircle(originLat, originLng, destLat, destLng, t);
  }, [progress, originLat, originLng, destLat, destLng]);

  // Measure container width for responsive globe
  useEffect(() => {
    const measure = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.clientWidth);
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Engine sound lifecycle
  useEffect(() => {
    startEngineSound();
    return () => {
      stopEngineSound();
      stopPilotAnnouncements();
    };
  }, []);

  // Pilot takeoff
  useEffect(() => {
    if (!hasPilotedRef.current) {
      hasPilotedRef.current = true;
      setTimeout(() => playPilotAnnouncement("takeoff", { origin: originName, destination: destName }), 1500);
    }
  }, []);

  // Pilot on feedback
  useEffect(() => {
    if (!feedback) return;
    if (feedback.type === "correct") {
      questionCountRef.current += 1;
      if (questionCountRef.current > 0 && progress < 90) {
        const country = progress < 50 ? originName : destName;
        setTimeout(() => playPilotAnnouncement("newQuestion", { country }), 2000);
      }
      playPilotAnnouncement("correct");
    } else {
      playPilotAnnouncement("wrong");
    }
  }, [feedback]);

  // Halfway & landing
  useEffect(() => {
    if (progress >= 45 && progress < 60 && !halfwayAnnouncedRef.current) {
      halfwayAnnouncedRef.current = true;
      playPilotAnnouncement("halfway");
    }
    if (progress >= 95) {
      playPilotAnnouncement("landing", { destination: destName });
    }
  }, [progress, destName]);

  useEffect(() => {
    halfwayAnnouncedRef.current = false;
  }, [originLat, originLng, destLat, destLng]);

  // Floating feedback
  useEffect(() => {
    if (!feedback) return;
    if (feedback.type === "correct") {
      const km = Math.round(Math.random() * 300 + 100);
      setFloatingText({ text: `+${km} km ✈️`, type: "correct" });
    } else {
      setFloatingText({ text: "-200 km", type: "wrong" });
    }
    const timer = setTimeout(() => setFloatingText(null), 1500);
    return () => clearTimeout(timer);
  }, [feedback]);

  // Auto-rotate to view flight path when route changes
  useEffect(() => {
    if (!globeRef.current) return;
    const midLat = (originLat + destLat) / 2;
    const midLng = (originLng + destLng) / 2;
    globeRef.current.pointOfView({ lat: midLat, lng: midLng, altitude: 2.2 }, 1500);
  }, [originLat, originLng, destLat, destLng, globeReady]);

  // Follow the plane as it moves
  useEffect(() => {
    if (!globeRef.current || progress <= 0) return;
    globeRef.current.pointOfView({ lat: planePos.lat, lng: planePos.lng, altitude: 1.8 }, 1200);
  }, [planePos]);

  // Build arcs data
  const arcsData = useMemo(() => {
    const arcs: ArcData[] = [];

    // Trip history arcs
    tripHistory.forEach((trip) => {
      arcs.push({
        startLat: trip.start[0],
        startLng: trip.start[1],
        endLat: trip.end[0],
        endLng: trip.end[1],
        color: ["rgba(239, 68, 68, 0.6)", "rgba(239, 68, 68, 0.6)"],
        stroke: 1.2,
        dashLength: 0.4,
        dashGap: 0.2,
        dashAnimateTime: 0,
      });
    });

    // Current route arc
    arcs.push({
      startLat: originLat,
      startLng: originLng,
      endLat: destLat,
      endLng: destLng,
      color: [colors.arc, colors.glow],
      stroke: 2.5,
      dashLength: 0.6,
      dashGap: 0.15,
      dashAnimateTime: 4000,
    });

    return arcs;
  }, [originLat, originLng, destLat, destLng, tripHistory, colors]);

  // Points data (origin, destination, plane)
  const pointsData = useMemo(() => {
    const pts: PointData[] = [
      { lat: originLat, lng: originLng, size: 0.6, color: colors.origin, label: originName },
      { lat: destLat, lng: destLng, size: 0.6, color: colors.dest, label: destName },
    ];
    return pts;
  }, [originLat, originLng, destLat, destLng, colors, originName, destName]);

  // Labels
  const labelsData = useMemo(() => {
    const labels: LabelData[] = [
      { lat: originLat, lng: originLng, text: `✈ ${originName}`, color: colors.origin, size: 1.2 },
      { lat: destLat, lng: destLng, text: `🏁 ${destName}`, color: colors.dest, size: 1.2 },
    ];
    return labels;
  }, [originLat, originLng, destLat, destLng, colors, originName, destName]);

  // Plane HTML element data
  const planeHtmlData = useMemo(() => [
    { lat: planePos.lat, lng: planePos.lng }
  ], [planePos]);

  const planeHtmlElement = useCallback(() => {
    const el = document.createElement("div");
    el.innerHTML = `
      <div class="globe-plane-wrapper">
        <div class="globe-plane-glow"></div>
        <div class="globe-plane-icon">✈</div>
        <div class="globe-plane-pulse"></div>
      </div>
    `;
    return el;
  }, []);

  // Ring data for plane position
  const ringsData = useMemo(() => {
    if (progress <= 0 || progress >= 100) return [];
    return [{ lat: planePos.lat, lng: planePos.lng }];
  }, [planePos, progress]);

  return (
    <>
      <style>{`
        .globe-container {
          position: relative;
          width: 100%;
          height: 480px;
          border-radius: 1rem;
          overflow: hidden;
          border: 1px solid hsl(var(--border));
          box-shadow: 0 4px 24px rgba(0,0,0,0.3);
          background: #050510;
        }
        .globe-container canvas {
          outline: none;
          cursor: grab;
        }
        .globe-container canvas:active {
          cursor: grabbing;
        }

        .globe-plane-wrapper {
          position: relative;
          pointer-events: none;
          transform: translate(-50%, -50%);
        }
        .globe-plane-icon {
          font-size: 32px;
          filter: drop-shadow(0 0 8px rgba(59, 130, 246, 0.8)) drop-shadow(0 2px 4px rgba(0,0,0,0.5));
          animation: globe-plane-bob 2s ease-in-out infinite;
          line-height: 1;
        }
        .globe-plane-glow {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 50px;
          height: 50px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(59,130,246,0.4) 0%, transparent 70%);
          animation: globe-plane-glow-pulse 2s ease-in-out infinite alternate;
        }
        .globe-plane-pulse {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 20px;
          height: 20px;
          border-radius: 50%;
          border: 2px solid rgba(59,130,246,0.6);
          animation: globe-plane-ring 1.5s ease-out infinite;
        }

        @keyframes globe-plane-bob {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
        @keyframes globe-plane-glow-pulse {
          0% { opacity: 0.5; transform: translate(-50%, -50%) scale(0.8); }
          100% { opacity: 1; transform: translate(-50%, -50%) scale(1.3); }
        }
        @keyframes globe-plane-ring {
          0% { transform: translate(-50%, -50%) scale(0.5); opacity: 1; }
          100% { transform: translate(-50%, -50%) scale(3); opacity: 0; }
        }

        /* Floating text */
        .globe-floating-text {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          z-index: 1000;
          pointer-events: none;
          animation: globe-float-up 1.5s ease-out forwards;
        }
        @keyframes globe-float-up {
          0% { opacity: 1; transform: translate(-50%, -50%) scale(0.8); }
          30% { opacity: 1; transform: translate(-50%, -80%) scale(1.1); }
          100% { opacity: 0; transform: translate(-50%, -140%) scale(0.9); }
        }

        /* Burst */
        .globe-burst {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 120px;
          height: 120px;
          transform: translate(-50%, -50%);
          border-radius: 50%;
          z-index: 999;
          pointer-events: none;
          animation: globe-burst-anim 0.8s ease-out forwards;
        }
        @keyframes globe-burst-anim {
          0% { transform: translate(-50%, -50%) scale(0); opacity: 0.8; }
          100% { transform: translate(-50%, -50%) scale(3); opacity: 0; }
        }

        /* Instructions overlay */
        .globe-instructions {
          position: absolute;
          bottom: 12px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 100;
          font-family: var(--font-mono);
          font-size: 11px;
          color: hsl(var(--muted-foreground));
          background: hsl(var(--background) / 0.7);
          backdrop-filter: blur(8px);
          padding: 4px 12px;
          border-radius: 8px;
          border: 1px solid hsl(var(--border));
          pointer-events: none;
        }
      `}</style>

      <div className="relative">
        <div className="globe-container">
          <GlobeGL
            ref={globeRef}
            globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
            bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
            backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
            width={typeof window !== "undefined" ? Math.min(window.innerWidth - 32, 1100) : 900}
            height={480}
            animateIn={true}
            atmosphereColor="#3a82f7"
            atmosphereAltitude={0.2}
            onGlobeReady={() => setGlobeReady(true)}

            // Arcs — flight paths
            arcsData={arcsData}
            arcStartLat={(d: any) => d.startLat}
            arcStartLng={(d: any) => d.startLng}
            arcEndLat={(d: any) => d.endLat}
            arcEndLng={(d: any) => d.endLng}
            arcColor={(d: any) => d.color}
            arcStroke={(d: any) => d.stroke ?? 2}
            arcDashLength={(d: any) => d.dashLength ?? 0.5}
            arcDashGap={(d: any) => d.dashGap ?? 0.2}
            arcDashAnimateTime={(d: any) => d.dashAnimateTime ?? 3000}
            arcAltitudeAutoScale={0.4}

            // Points — origin & destination
            pointsData={pointsData}
            pointLat={(d: any) => d.lat}
            pointLng={(d: any) => d.lng}
            pointColor={(d: any) => d.color}
            pointAltitude={0.01}
            pointRadius={(d: any) => d.size}

            // Labels
            labelsData={labelsData}
            labelLat={(d: any) => d.lat}
            labelLng={(d: any) => d.lng}
            labelText={(d: any) => d.text}
            labelColor={(d: any) => d.color}
            labelSize={(d: any) => d.size}
            labelDotRadius={0.4}
            labelAltitude={0.015}
            labelResolution={3}

            // Rings — plane position indicator
            ringsData={ringsData}
            ringLat={(d: any) => d.lat}
            ringLng={(d: any) => d.lng}
            ringColor={() => () => colors.glow}
            ringMaxRadius={3}
            ringPropagationSpeed={2}
            ringRepeatPeriod={800}

            // HTML elements — plane
            htmlElementsData={planeHtmlData}
            htmlLat={(d: any) => d.lat}
            htmlLng={(d: any) => d.lng}
            htmlAltitude={0.05}
            htmlElement={planeHtmlElement}
          />
        </div>

        {/* Instructions */}
        <div className="globe-instructions">
          🌐 Drag to rotate · Scroll to zoom · 360° globe
        </div>

        {/* Floating feedback text */}
        {floatingText && (
          <div className="globe-floating-text">
            <span
              className="font-mono-game font-bold text-2xl px-4 py-2 rounded-full backdrop-blur-sm"
              style={{
                color: floatingText.type === "correct" ? "hsl(152, 65%, 55%)" : "hsl(0, 65%, 60%)",
                background: floatingText.type === "correct" ? "hsla(152, 65%, 55%, 0.15)" : "hsla(0, 65%, 60%, 0.15)",
                textShadow: floatingText.type === "correct"
                  ? "0 0 20px hsla(152, 65%, 55%, 0.5)"
                  : "0 0 20px hsla(0, 65%, 60%, 0.3)",
              }}
            >
              {floatingText.text}
            </span>
          </div>
        )}

        {/* Burst effect */}
        {feedback?.type === "correct" && (
          <div
            className="globe-burst"
            style={{ background: "radial-gradient(circle, hsla(152, 65%, 55%, 0.3) 0%, transparent 70%)" }}
          />
        )}
      </div>
    </>
  );
}
