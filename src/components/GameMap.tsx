import { useMemo } from "react";
import { Plane, MapPin } from "lucide-react";

interface MapProps {
  originX: number;
  originY: number;
  destX: number;
  destY: number;
  progress: number;
  originName: string;
  destName: string;
}

const CONTINENTS = [
  // Africa
  "M 48 42 L 52 38 L 58 38 L 62 42 L 63 50 L 60 58 L 58 65 L 55 72 L 52 80 L 54 84 L 56 80 L 58 75 L 60 70 L 58 62 L 55 55 L 53 48 L 50 44 Z",
  // Europe
  "M 44 22 L 48 20 L 52 18 L 56 20 L 58 24 L 56 28 L 52 32 L 48 34 L 44 32 L 42 28 L 44 24 Z",
  // Asia
  "M 58 18 L 65 15 L 75 14 L 85 18 L 90 22 L 92 30 L 88 38 L 82 42 L 78 48 L 72 45 L 68 40 L 62 35 L 58 30 L 56 24 Z",
  // North America
  "M 8 14 L 15 12 L 22 14 L 28 18 L 32 25 L 30 32 L 25 38 L 20 42 L 15 40 L 10 35 L 8 28 L 6 22 Z",
  // South America
  "M 22 50 L 28 48 L 32 52 L 34 58 L 32 65 L 30 72 L 28 78 L 24 82 L 20 78 L 18 70 L 20 62 L 22 55 Z",
  // Australia
  "M 78 65 L 85 62 L 92 65 L 94 72 L 90 78 L 84 80 L 78 76 L 76 70 Z",
];

export function GameMap({ originX, originY, destX, destY, progress, originName, destName }: MapProps) {
  const planePos = useMemo(() => {
    const t = progress / 100;
    const midX = (originX + destX) / 2;
    const midY = Math.min(originY, destY) - 10;

    const x = (1 - t) * (1 - t) * originX + 2 * (1 - t) * t * midX + t * t * destX;
    const y = (1 - t) * (1 - t) * originY + 2 * (1 - t) * t * midY + t * t * destY;
    return { x, y };
  }, [originX, originY, destX, destY, progress]);

  const pathD = useMemo(() => {
    const midX = (originX + destX) / 2;
    const midY = Math.min(originY, destY) - 10;
    return `M ${originX} ${originY} Q ${midX} ${midY} ${destX} ${destY}`;
  }, [originX, originY, destX, destY]);

  const planeAngle = useMemo(() => {
    const t = progress / 100;
    const midX = (originX + destX) / 2;
    const midY = Math.min(originY, destY) - 10;

    const dx = 2 * (1 - t) * (midX - originX) + 2 * t * (destX - midX);
    const dy = 2 * (1 - t) * (midY - originY) + 2 * t * (destY - midY);
    return (Math.atan2(dy, dx) * 180) / Math.PI;
  }, [originX, originY, destX, destY, progress]);

  return (
    <div className="relative w-full glass rounded-2xl overflow-hidden">
      <style>{`
        .plane-cloud {
          position: absolute;
          opacity: 0.8;
          z-index: 99;
        }
        .plane-light {
          width: 10px;
          height: 10px;
          background: red;
          border-radius: 50%;
          bottom: 295px;
          position: absolute;
          z-index: 10;
          left: 20px;
          animation: light 800ms ease-in-out 0s infinite alternate;
        }
        @keyframes light {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }
      `}</style>
      <svg viewBox="0 0 100 100" className="w-full h-auto" style={{ minHeight: 280 }}>
        <defs>
          <radialGradient id="mapBg" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor="hsl(230, 25%, 12%)" />
            <stop offset="100%" stopColor="hsl(230, 25%, 7%)" />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="0.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="hsl(245, 80%, 65%)" />
            <stop offset="100%" stopColor="hsl(200, 90%, 55%)" />
          </linearGradient>
        </defs>

        <rect width="100" height="100" fill="url(#mapBg)" />

        {Array.from({ length: 9 }, (_, i) => (
          <line key={`h${i}`} x1="0" y1={(i + 1) * 10} x2="100" y2={(i + 1) * 10}
            stroke="hsl(230, 15%, 15%)" strokeWidth="0.15" />
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <line key={`v${i}`} x1={(i + 1) * 10} y1="0" x2={(i + 1) * 10} y2="100"
            stroke="hsl(230, 15%, 15%)" strokeWidth="0.15" />
        ))}

        {CONTINENTS.map((d, i) => (
          <path key={i} d={d} fill="hsl(230, 18%, 18%)" stroke="hsl(230, 15%, 25%)" strokeWidth="0.3" />
        ))}

        <path d={pathD} fill="none" stroke="url(#routeGrad)" strokeWidth="0.4" strokeDasharray="1.5 1" opacity="0.6" />
        <path d={pathD} fill="none" stroke="url(#routeGrad)" strokeWidth="0.3"
          strokeDasharray={`${progress} 100`} opacity="0.9" filter="url(#glow)" />

        <circle cx={originX} cy={originY} r="1.5" fill="hsl(150, 70%, 45%)" opacity="0.8" />
        <circle cx={originX} cy={originY} r="0.7" fill="hsl(150, 70%, 65%)" />
        <text x={originX} y={originY + 4} textAnchor="middle"
          fill="hsl(150, 70%, 55%)" fontSize="2.2" fontFamily="var(--font-display)">
          {originName}
        </text>

        <circle cx={destX} cy={destY} r="1.5" fill="hsl(0, 72%, 55%)" opacity="0.8">
          <animate attributeName="r" values="1.5;2;1.5" dur="2s" repeatCount="indefinite" />
        </circle>
        <circle cx={destX} cy={destY} r="0.7" fill="hsl(0, 72%, 75%)" />
        <text x={destX} y={destY + 4} textAnchor="middle"
          fill="hsl(0, 72%, 65%)" fontSize="2.2" fontFamily="var(--font-display)">
          {destName}
        </text>

        <foreignObject
          x={planePos.x - 4}
          y={planePos.y - 3}
          width="8"
          height="6"
          style={{ transition: "x 0.7s ease-out, y 0.7s ease-out" }}
        >
          <div className="plane-cloud" style={{ position: 'relative', width: '100%', height: '100%' }}>
            <div className="plane-light" style={{
              width: '3px',
              height: '3px',
              bottom: 'auto',
              top: '0px',
              left: '8px',
            }} />
            <img
              src="https://images.vexels.com/media/users/3/145795/isolated/preview/05cd33059a006bf49006097af4ccba98-plane-in-flight-by-vexels.png"
              alt="Plane"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                filter: "drop-shadow(0 0 3px hsl(200, 90%, 55%))",
                transform: `rotate(${planeAngle}deg)`,
                transition: "transform 0.7s ease-out",
              }}
            />
          </div>
        </foreignObject>
      </svg>
    </div>
  );
}
