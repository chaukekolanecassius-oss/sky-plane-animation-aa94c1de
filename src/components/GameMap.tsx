import { useEffect, useRef, useMemo, useState, useCallback } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { startEngineSound, stopEngineSound, playPilotAnnouncement, playContextAnnouncement, stopPilotAnnouncements } from "@/lib/plane-audio";
import planeImage from "@/assets/plane.png";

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

const PLANE_SIZE = 160;

// Country flag color bands for plane fill
const COUNTRY_FLAG_BANDS: Record<string, { colors: string[]; layout: "horizontal" | "vertical" }> = {
  "South Africa": { colors: ["#DE3831", "#FFFFFF", "#007A4D", "#FFFFFF", "#002395"], layout: "horizontal" },
  "Egypt": { colors: ["#CE1126", "#FFFFFF", "#000000"], layout: "horizontal" },
  "France": { colors: ["#002395", "#FFFFFF", "#ED2939"], layout: "vertical" },
  "Japan": { colors: ["#FFFFFF", "#BC002D", "#FFFFFF"], layout: "horizontal" },
  "Brazil": { colors: ["#009C3B", "#FFDF00", "#002776"], layout: "horizontal" },
  "India": { colors: ["#FF9933", "#FFFFFF", "#138808"], layout: "horizontal" },
  "Australia": { colors: ["#00008B", "#FFFFFF", "#FF0000"], layout: "horizontal" },
  "Canada": { colors: ["#FF0000", "#FFFFFF", "#FF0000"], layout: "vertical" },
  "Kenya": { colors: ["#000000", "#BB0000", "#006600"], layout: "horizontal" },
  "Germany": { colors: ["#000000", "#DD0000", "#FFCC00"], layout: "horizontal" },
  "Mexico": { colors: ["#006847", "#FFFFFF", "#CE1126"], layout: "vertical" },
  "Thailand": { colors: ["#A51931", "#F4F5F8", "#2D2A4A", "#F4F5F8", "#A51931"], layout: "horizontal" },
};

function buildFlagSVG(country: string): string {
  const flag = COUNTRY_FLAG_BANDS[country];
  if (!flag) {
    // Default: white fill
    return `<rect x="0" y="0" width="512" height="512" fill="white"/>`;
  }
  const n = flag.colors.length;
  if (flag.layout === "vertical") {
    const w = 512 / n;
    return flag.colors.map((c, i) => `<rect x="${i * w}" y="0" width="${w + 1}" height="512" fill="${c}"/>`).join("");
  }
  const h = 512 / n;
  return flag.colors.map((c, i) => `<rect x="0" y="${i * h}" width="512" height="${h + 1}" fill="${c}"/>`).join("");
}

const PLANE_PATH = "M505.4 308.3L296 212.2V54.5c0-30.2-24.5-54.5-40-54.5S216 24.3 216 54.5v157.7L6.6 308.3c-4.2 2-6.6 6.3-6.6 10.9v31.7c0 6.4 5.8 11.2 12 9.9L216 320v96l-48 36v28c0 4.8 3.7 8.9 8.4 9.8l79.6 17.8 79.6-17.8c4.7-.9 8.4-5 8.4-9.8v-28l-48-36v-96l204 40.8c6.2 1.2 12-3.5 12-9.9v-31.7c0-4.6-2.4-8.9-6.6-10.9z";

function makePlaneIcon(originCountry: string) {
  const flagBands = buildFlagSVG(originCountry);
  return L.divIcon({
    html: `<div class="game-plane-wrapper">
      <div class="game-plane-shadow"></div>
      <div class="game-plane-3d-container">
        <div class="game-plane-body">
          <svg class="game-plane-svg" viewBox="0 0 512 512" width="80" height="80">
            <defs>
              <clipPath id="plane-clip">
                <path d="${PLANE_PATH}"/>
              </clipPath>
              <linearGradient id="plane-sheen" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="rgba(255,255,255,0.35)"/>
                <stop offset="40%" stop-color="rgba(255,255,255,0)"/>
                <stop offset="60%" stop-color="rgba(255,255,255,0.1)"/>
                <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
              </linearGradient>
            </defs>
            <g clip-path="url(#plane-clip)">
              ${flagBands}
            </g>
            <path d="${PLANE_PATH}" fill="url(#plane-sheen)"/>
            <path d="${PLANE_PATH}" fill="none" stroke="rgba(255,255,255,0.7)" stroke-width="5"/>
          </svg>
        </div>
        <div class="game-plane-wing-shadow"></div>
        <div class="game-plane-red-light"></div>
        <div class="game-plane-white-light-left"></div>
        <div class="game-plane-white-light-right"></div>
      </div>
      <div class="game-plane-glow"></div>
    </div>`,
    className: "",
    iconSize: [PLANE_SIZE, PLANE_SIZE],
    iconAnchor: [PLANE_SIZE / 2, PLANE_SIZE / 2],
  });
}

function interpolateAlongCurve(
  points: L.LatLng[],
  t: number
): { lat: number; lng: number; angle: number } {
  if (points.length < 2 || t <= 0) {
    const next = points.length > 1 ? points[1] : points[0];
    const angle = points.length > 1
      ? (Math.atan2(next.lat - points[0].lat, next.lng - points[0].lng) * 180) / Math.PI
      : 0;
    return { lat: points[0].lat, lng: points[0].lng, angle };
  }
  if (t >= 1) {
    const last = points[points.length - 1];
    const prev = points[points.length - 2];
    const angle = (Math.atan2(last.lat - prev.lat, last.lng - prev.lng) * 180) / Math.PI;
    return { lat: last.lat, lng: last.lng, angle };
  }
  const distances: number[] = [0];
  for (let i = 1; i < points.length; i++) {
    distances.push(distances[i - 1] + points[i].distanceTo(points[i - 1]));
  }
  const target = t * distances[distances.length - 1];
  for (let i = 1; i < distances.length; i++) {
    if (target <= distances[i]) {
      const segmentLength = distances[i] - distances[i - 1];
      const segmentProgress = segmentLength > 0 ? (target - distances[i - 1]) / segmentLength : 0;
      const lat = points[i - 1].lat + segmentProgress * (points[i].lat - points[i - 1].lat);
      const lng = points[i - 1].lng + segmentProgress * (points[i].lng - points[i - 1].lng);
      const angle = (Math.atan2(points[i].lat - points[i - 1].lat, points[i].lng - points[i - 1].lng) * 180) / Math.PI;
      return { lat, lng, angle };
    }
  }
  const last = points[points.length - 1];
  return { lat: last.lat, lng: last.lng, angle: 0 };
}

function buildFlightCurve(start: L.LatLng, end: L.LatLng, steps = 60): L.LatLng[] {
  const midLat = (start.lat + end.lat) / 2;
  const midLng = (start.lng + end.lng) / 2;
  const arcHeight = Math.abs(end.lng - start.lng) * 0.15 + 5;
  const controlLat = midLat + arcHeight;
  const points: L.LatLng[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const lat = (1 - t) ** 2 * start.lat + 2 * (1 - t) * t * controlLat + t ** 2 * end.lat;
    const lng = (1 - t) ** 2 * start.lng + 2 * (1 - t) * t * midLng + t ** 2 * end.lng;
    points.push(L.latLng(lat, lng));
  }
  return points;
}

// Level-based color themes
const LEVEL_COLORS = [
  { trail: "hsl(200, 70%, 55%)", glow: "hsla(200, 70%, 55%, 0.4)", origin: "hsl(155, 55%, 50%)", dest: "hsl(340, 60%, 55%)" },
  { trail: "hsl(170, 65%, 50%)", glow: "hsla(170, 65%, 50%, 0.4)", origin: "hsl(140, 60%, 50%)", dest: "hsl(30, 80%, 55%)" },
  { trail: "hsl(260, 65%, 60%)", glow: "hsla(260, 65%, 60%, 0.4)", origin: "hsl(120, 55%, 50%)", dest: "hsl(350, 70%, 55%)" },
  { trail: "hsl(45, 85%, 55%)", glow: "hsla(45, 85%, 55%, 0.4)", origin: "hsl(170, 60%, 45%)", dest: "hsl(280, 65%, 55%)" },
  { trail: "hsl(330, 75%, 58%)", glow: "hsla(330, 75%, 58%, 0.4)", origin: "hsl(80, 60%, 50%)", dest: "hsl(200, 70%, 55%)" },
];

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
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const planeMarker = useRef<L.Marker | null>(null);
  const routeLine = useRef<L.Polyline | null>(null);
  const progressLine = useRef<L.Polyline | null>(null);
  const trailLine = useRef<L.Polyline | null>(null);
  const flightCurve = useRef<L.LatLng[]>([]);
  const locationMarkers = useRef<L.Marker[]>([]);
  const nextPointMarker = useRef<L.Marker | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const currentPos = useRef<{ lat: number; lng: number; angle: number } | null>(null);
  const historyLines = useRef<L.Polyline[]>([]);
  const dashAnimRef = useRef<number | null>(null);
  const [floatingText, setFloatingText] = useState<{ text: string; type: "correct" | "wrong" } | null>(null);
  const [rotation, setRotation] = useState(0);
  const hasPilotedRef = useRef(false);
  const halfwayAnnouncedRef = useRef(false);

  const handleRotateLeft = useCallback(() => setRotation(r => r - 45), []);
  const handleRotateRight = useCallback(() => setRotation(r => r + 45), []);
  const handleResetRotation = useCallback(() => setRotation(0), []);

  const colors = LEVEL_COLORS[Math.min(level - 1, LEVEL_COLORS.length - 1)];
  const start = useMemo(() => L.latLng(originLat, originLng), [originLat, originLng]);
  const end = useMemo(() => L.latLng(destLat, destLng), [destLat, destLng]);

  // Engine sound lifecycle
  useEffect(() => {
    startEngineSound();
    return () => {
      stopEngineSound();
      stopPilotAnnouncements();
    };
  }, []);

  // Pilot takeoff announcement
  useEffect(() => {
    if (!hasPilotedRef.current) {
      hasPilotedRef.current = true;
      setTimeout(() => playPilotAnnouncement("takeoff", { origin: originName, destination: destName }), 1500);
    }
  }, []);

  // Track question count for "new question" announcements
  const questionCountRef = useRef(0);
  const lastNarrationProgress = useRef(0);

  // Pilot announcements on feedback — asks next question after each answer
  useEffect(() => {
    if (!feedback) return;
    if (feedback.type === "correct") {
      questionCountRef.current += 1;
      playPilotAnnouncement("correct");

      // After brief celebration, narrate country info then ask next question
      if (progress < 90) {
        const country = progress < 50 ? originName : destName;
        setTimeout(() => {
          playPilotAnnouncement("newQuestion", { country });
        }, 2500);
      }
    } else {
      playPilotAnnouncement("wrong");
    }
  }, [feedback]);

  // Periodic context narration as the plane drifts — every ~20% progress
  useEffect(() => {
    const step = Math.floor(progress / 20) * 20;
    if (step > lastNarrationProgress.current && step > 0 && step < 100) {
      lastNarrationProgress.current = step;
      const kmLeft = Math.round(((100 - progress) / 100) * 8000);
      playContextAnnouncement(originName, destName, kmLeft, progress);
    }
  }, [progress, originName, destName]);

  // Halfway, landing & context announcements
  useEffect(() => {
    if (progress >= 45 && progress < 60 && !halfwayAnnouncedRef.current) {
      halfwayAnnouncedRef.current = true;
      playPilotAnnouncement("halfway");
    }
    if (progress >= 95) {
      playPilotAnnouncement("landing", { destination: destName });
    }
  }, [progress, originName, destName, start, end]);

  // Reset halfway ref on new route
  useEffect(() => {
    halfwayAnnouncedRef.current = false;
  }, [start, end]);

  // Show floating feedback text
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

  // Init map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [10, 20],
      zoom: 2,
      minZoom: 2,
      maxZoom: 8,
      zoomControl: true,
      attributionControl: false,
      worldCopyJump: true,
    });

    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 19,
      attribution: "Tiles &copy; Esri",
    }).addTo(map);

    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 19,
      attribution: "Labels &copy; Esri",
    }).addTo(map);

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Draw previous trip history
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    historyLines.current.forEach((l) => l.remove());
    historyLines.current = [];
    tripHistory.forEach((trip) => {
      const path = trip.path.map(([lat, lng]) => L.latLng(lat, lng));
      const line = L.polyline(path, {
        color: "hsl(0, 85%, 60%)",
        weight: 3.5,
        opacity: 0,
        dashArray: "8 6",
      }).addTo(map);
      let opacity = 0;
      const fadeIn = () => {
        opacity = Math.min(opacity + 0.05, 1);
        line.setStyle({ opacity });
        if (opacity < 1) requestAnimationFrame(fadeIn);
      };
      requestAnimationFrame(fadeIn);
      historyLines.current.push(line);
    });
  }, [tripHistory, start, end]);

  // Animate dashed route line (moving dots)
  useEffect(() => {
    const line = routeLine.current;
    if (!line) return;

    let offset = 0;
    const animateDashes = () => {
      offset = (offset + 0.5) % 28; // 8+6+8+6 = 28 total dash pattern
      const el = (line as any)._path as SVGPathElement | undefined;
      if (el) {
        el.style.strokeDashoffset = `${offset}`;
      }
      dashAnimRef.current = requestAnimationFrame(animateDashes);
    };
    dashAnimRef.current = requestAnimationFrame(animateDashes);

    return () => {
      if (dashAnimRef.current) cancelAnimationFrame(dashAnimRef.current);
    };
  }, [start, end, colors]);

  // Set up current route
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    locationMarkers.current.forEach((m) => m.remove());
    locationMarkers.current = [];
    routeLine.current?.remove();
    progressLine.current?.remove();
    trailLine.current?.remove();
    planeMarker.current?.remove();
    nextPointMarker.current?.remove();
    currentPos.current = null;

    const curve = buildFlightCurve(start, end);
    flightCurve.current = curve;

    // Dashed route preview (animated via dashAnimRef)
    routeLine.current = L.polyline(curve, {
      color: colors.trail,
      weight: 2.5,
      dashArray: "8 6",
      opacity: 0.5,
    }).addTo(map);

    // Glowing progress line
    progressLine.current = L.polyline([], {
      color: colors.trail,
      weight: 4,
      opacity: 0.9,
    }).addTo(map);

    // Trail glow (wider, transparent)
    trailLine.current = L.polyline([], {
      color: colors.glow,
      weight: 10,
      opacity: 0.3,
    }).addTo(map);

    // Origin marker
    const originIcon = L.divIcon({
      html: `<div class="map-origin-marker">
        <div class="map-marker-pulse" style="background:${colors.origin}"></div>
        <div class="map-marker-dot" style="background:${colors.origin}"></div>
      </div>`,
      className: "",
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });

    const destIcon = L.divIcon({
      html: `<div class="map-dest-marker">
        <div class="map-marker-pulse" style="background:${colors.dest}"></div>
        <div class="map-marker-dot" style="background:${colors.dest}"></div>
        <div class="map-marker-flag">🏁</div>
      </div>`,
      className: "",
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });

    const originM = L.marker(start, { icon: originIcon, zIndexOffset: 500 })
      .bindTooltip(originName, { permanent: true, direction: "bottom", className: "map-label map-label-origin" })
      .addTo(map);

    const destM = L.marker(end, { icon: destIcon, zIndexOffset: 500 })
      .bindTooltip(destName, { permanent: true, direction: "bottom", className: "map-label map-label-dest" })
      .addTo(map);

    locationMarkers.current = [originM, destM];
    planeMarker.current = L.marker(start, { icon: makePlaneIcon(originName), zIndexOffset: 1000 }).addTo(map);

    // Set initial plane rotation toward destination
    const initAngle = interpolateAlongCurve(curve, 0).angle;
    const el = planeMarker.current.getElement();
    if (el) {
      const inner = el.querySelector(".game-plane-wrapper") as HTMLElement | null;
      if (inner) inner.style.transform = `rotate(${90 - initAngle}deg)`;
    }

    map.fitBounds(L.latLngBounds(start, end).pad(0.15), { maxZoom: 6 });
  }, [start, end, originName, destName, colors]);

  // Continuous idle drift — the plane always moves slowly forward
  const idleProgressRef = useRef(0);
  const lastProgressRef = useRef(0);
  const idleFrameRef = useRef<number | null>(null);

  // When actual progress changes (answer submitted), animate a jump
  useEffect(() => {
    const curve = flightCurve.current;
    if (!curve.length || !planeMarker.current || !progressLine.current || !trailLine.current) return;

    const targetT = progress / 100;
    const prev = currentPos.current;
    const target = interpolateAlongCurve(curve, targetT);

    updateNextPoint(curve, targetT);

    if (!prev) {
      currentPos.current = target;
      idleProgressRef.current = progress;
      lastProgressRef.current = progress;
      planeMarker.current.setLatLng([target.lat, target.lng]);
      const curveIndex = Math.round(targetT * (curve.length - 1));
      const slice = curve.slice(0, curveIndex + 1);
      progressLine.current.setLatLngs(slice);
      trailLine.current.setLatLngs(slice);

      const el = planeMarker.current.getElement();
      if (el) {
        const inner = el.querySelector(".game-plane-wrapper") as HTMLElement | null;
        if (inner) inner.style.transform = `rotate(${90 - target.angle}deg)`;
      }
      return;
    }

    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);

    const startLat = prev.lat;
    const startLng = prev.lng;
    const startAngle = prev.angle;
    const duration = feedback?.type === "correct" ? 1400 : 2200;
    const startTime = performance.now();
    const isWrong = feedback?.type === "wrong";

    if (isWrong) {
      const el = planeMarker.current?.getElement();
      if (el) {
        const inner = el.querySelector(".game-plane-wrapper") as HTMLElement | null;
        if (inner) {
          inner.style.setProperty("--plane-rotate", `rotate(${90 - startAngle}deg)`);
          inner.classList.add("stutter");
          setTimeout(() => inner.classList.remove("stutter"), 1200);
        }
      }
    }

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const p = Math.min(elapsed / duration, 1);

      let ease: number;
      if (isWrong) {
        if (p < 0.15) { ease = p * 0.05; }
        else if (p < 0.35) { ease = 0.0075 + (p - 0.15) * 0.02; }
        else if (p < 0.7) {
          const recovery = (p - 0.35) / 0.35;
          ease = 0.0115 + recovery * recovery * 0.4;
        } else {
          const finalP = (p - 0.7) / 0.3;
          ease = 0.4115 + (1 - Math.pow(1 - finalP, 2)) * 0.5885;
        }
      } else {
        ease = p * p * p * (p * (p * 6 - 15) + 10);
      }

      const lat = startLat + (target.lat - startLat) * ease;
      const lng = startLng + (target.lng - startLng) * ease;
      const angle = startAngle + (target.angle - startAngle) * ease;

      planeMarker.current?.setLatLng([lat, lng]);

      const el = planeMarker.current?.getElement();
      if (el) {
        const inner = el.querySelector(".game-plane-wrapper") as HTMLElement | null;
        if (inner && !inner.classList.contains("stutter")) {
          const tilt = feedback?.type === "correct" ? Math.sin(p * Math.PI) * 6 : 0;
          const brightness = isWrong && p < 0.5 ? 0.5 + p : 1;
          inner.style.transform = `rotate(${90 - angle}deg) skewY(${tilt}deg)`;
          inner.style.filter = `brightness(${brightness})`;
        }
      }

      const curveIndex = Math.round(targetT * (curve.length - 1));
      const slice = curve.slice(0, curveIndex + 1);
      progressLine.current?.setLatLngs(slice);
      trailLine.current?.setLatLngs(slice);

      if (p < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        currentPos.current = target;
        idleProgressRef.current = progress;
        lastProgressRef.current = progress;
        nextPointMarker.current?.remove();
      }
    };

    animFrameRef.current = requestAnimationFrame(animate);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [progress, feedback]);

  // Continuous idle drift — plane slowly creeps forward between answers
  useEffect(() => {
    const curve = flightCurve.current;
    if (!curve.length || !planeMarker.current) return;

    let lastTime = performance.now();
    const DRIFT_SPEED = 0.35; // percent per second — slow, gentle drift

    const idleDrift = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      // Only drift when no answer-triggered animation is running
      if (animFrameRef.current == null || idleProgressRef.current >= lastProgressRef.current) {
        const maxDrift = Math.min(lastProgressRef.current + 4, 99); // don't drift past target + small buffer
        const actualMax = Math.max(maxDrift, progress);
        
        if (idleProgressRef.current < actualMax && idleProgressRef.current < 99) {
          idleProgressRef.current = Math.min(idleProgressRef.current + DRIFT_SPEED * dt, actualMax);
          
          const driftT = idleProgressRef.current / 100;
          const pos = interpolateAlongCurve(curve, driftT);
          
          planeMarker.current?.setLatLng([pos.lat, pos.lng]);
          currentPos.current = pos;
          
          const el = planeMarker.current?.getElement();
          if (el) {
            const inner = el.querySelector(".game-plane-wrapper") as HTMLElement | null;
            if (inner && !inner.classList.contains("stutter")) {
              inner.style.transform = `rotate(${90 - pos.angle}deg)`;
              inner.style.filter = `brightness(1)`;
            }
          }

          // Update trail lines
          const curveIndex = Math.round(driftT * (curve.length - 1));
          const slice = curve.slice(0, curveIndex + 1);
          progressLine.current?.setLatLngs(slice);
          trailLine.current?.setLatLngs(slice);
        }
      }

      idleFrameRef.current = requestAnimationFrame(idleDrift);
    };

    idleFrameRef.current = requestAnimationFrame(idleDrift);
    return () => {
      if (idleFrameRef.current) cancelAnimationFrame(idleFrameRef.current);
    };
  }, [start, end]);

  function updateNextPoint(curve: L.LatLng[], targetT: number) {
    const map = mapRef.current;
    if (!map) return;
    nextPointMarker.current?.remove();
    if (targetT >= 1) return;
    const nextPos = interpolateAlongCurve(curve, targetT);
    const beatingIcon = L.divIcon({
      html: `<div class="map-next-point"></div>`,
      className: "",
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });
    nextPointMarker.current = L.marker([nextPos.lat, nextPos.lng], {
      icon: beatingIcon,
      zIndexOffset: 900,
    }).addTo(map);
  }

  return (
    <>
      <style>{`
        .map-label {
          background: hsl(220, 20%, 98%) !important;
          color: hsl(220, 25%, 15%) !important;
          border: 1px solid hsl(220, 15%, 88%) !important;
          border-radius: 10px !important;
          padding: 4px 12px !important;
          font-family: var(--font-mono) !important;
          font-size: 11px !important;
          font-weight: 600 !important;
          box-shadow: 0 2px 12px rgba(0,0,0,0.12) !important;
          letter-spacing: 0.02em;
        }
        .map-label-origin::before {
          border-bottom-color: hsl(220, 15%, 88%) !important;
        }
        .map-label-dest::before {
          border-bottom-color: hsl(220, 15%, 88%) !important;
        }
        .leaflet-container {
          background: hsl(205, 55%, 82%) !important;
        }

        /* Origin/Dest markers */
        .map-origin-marker, .map-dest-marker {
          position: relative;
          width: 24px;
          height: 24px;
        }
        .map-marker-dot {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 10px;
          height: 10px;
          border-radius: 50%;
          border: 2px solid white;
          box-shadow: 0 0 8px rgba(0,0,0,0.2);
          z-index: 2;
        }
        .map-marker-pulse {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 24px;
          height: 24px;
          border-radius: 50%;
          opacity: 0.4;
          animation: marker-pulse 2s ease-out infinite;
        }
        .map-marker-flag {
          position: absolute;
          top: -18px;
          left: 50%;
          transform: translateX(-50%);
          font-size: 16px;
          filter: drop-shadow(0 1px 2px rgba(0,0,0,0.3));
        }
        @keyframes marker-pulse {
          0% { transform: translate(-50%, -50%) scale(1); opacity: 0.5; }
          100% { transform: translate(-50%, -50%) scale(2.5); opacity: 0; }
        }

        /* Plane - TRUE 3D effect */
        .game-plane-wrapper {
          position: relative;
          width: ${PLANE_SIZE}px;
          height: ${PLANE_SIZE}px;
          display: flex;
          align-items: center;
          justify-content: center;
          transform-origin: center center;
          transition: transform 0.15s ease-out;
          perspective: 600px;
        }

        .game-plane-3d-container {
          position: relative;
          transform-style: preserve-3d;
          animation: plane-fly-3d 2.5s ease-in-out infinite;
        }

        /* Main plane body with 3D depth */
        .game-plane-body {
          position: relative;
          transform-style: preserve-3d;
          z-index: 3;
        }

        .game-plane-svg {
          filter: drop-shadow(0 2px 1px rgba(0,0,0,0.3));
          transform: translateZ(8px);
        }

        /* Fake underside darkened layer for 3D depth */
        .game-plane-wing-shadow {
          position: absolute;
          top: 2px;
          left: 2px;
          right: -2px;
          bottom: -2px;
          background: rgba(0,0,0,0.35);
          clip-path: polygon(
            45% 0%, 55% 0%,
            55% 38%, 100% 55%,
            100% 65%, 55% 60%,
            55% 78%, 65% 88%,
            65% 95%, 50% 100%,
            35% 95%, 35% 88%,
            45% 78%, 45% 60%,
            0% 65%, 0% 55%,
            45% 38%
          );
          transform: translateZ(-2px);
          z-index: 1;
        }

        /* Ground shadow beneath the plane */
        .game-plane-shadow {
          position: absolute;
          bottom: -12px;
          left: 50%;
          transform: translateX(-50%) scaleY(0.3) translateZ(-20px);
          width: 70px;
          height: 40px;
          background: radial-gradient(ellipse, rgba(0,0,0,0.35) 0%, transparent 70%);
          border-radius: 50%;
          z-index: 0;
          animation: shadow-pulse 2.5s ease-in-out infinite;
        }

        /* Engine glow underneath */
        .game-plane-glow {
          position: absolute;
          width: 55px;
          height: 55px;
          border-radius: 50%;
          background: radial-gradient(circle, hsla(210, 80%, 65%, 0.45) 0%, transparent 70%);
          animation: plane-glow 2s ease-in-out infinite alternate;
          z-index: 1;
        }

        /* Red blinking tail light */
        .game-plane-red-light {
          position: absolute;
          bottom: 8px;
          left: 50%;
          transform: translateX(-50%) translateZ(10px);
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #ff0000;
          box-shadow: 0 0 6px 3px rgba(255, 0, 0, 0.7), 0 0 14px 6px rgba(255, 0, 0, 0.3);
          z-index: 10;
          animation: red-blink 1s ease-in-out infinite;
        }

        /* Wing tip lights */
        .game-plane-white-light-left,
        .game-plane-white-light-right {
          position: absolute;
          top: 52%;
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: #ffffff;
          z-index: 10;
          animation: wing-blink 1.5s ease-in-out infinite;
        }
        .game-plane-white-light-left {
          left: 2px;
          box-shadow: 0 0 4px 2px rgba(255, 255, 255, 0.6), 0 0 10px 4px rgba(0, 255, 0, 0.3);
        }
        .game-plane-white-light-right {
          right: 2px;
          box-shadow: 0 0 4px 2px rgba(255, 255, 255, 0.6), 0 0 10px 4px rgba(255, 0, 0, 0.3);
        }

        @keyframes wing-blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }

        @keyframes red-blink {
          0%, 100% { opacity: 1; box-shadow: 0 0 6px 3px rgba(255,0,0,0.8), 0 0 16px 8px rgba(255,0,0,0.4); }
          50% { opacity: 0.15; box-shadow: 0 0 2px 1px rgba(255,0,0,0.3); }
        }

        /* 3D flying animation — tilt, bob, and subtle banking */
        @keyframes plane-fly-3d {
          0%   { transform: rotateX(25deg) rotateZ(0deg) translateY(0px) translateZ(0px); }
          25%  { transform: rotateX(30deg) rotateZ(-2deg) translateY(-4px) translateZ(3px); }
          50%  { transform: rotateX(22deg) rotateZ(1deg) translateY(0px) translateZ(0px); }
          75%  { transform: rotateX(28deg) rotateZ(-1deg) translateY(-3px) translateZ(2px); }
          100% { transform: rotateX(25deg) rotateZ(0deg) translateY(0px) translateZ(0px); }
        }

        @keyframes shadow-pulse {
          0%, 100% { opacity: 0.5; transform: translateX(-50%) scaleY(0.3) scaleX(1) translateZ(-20px); }
          50% { opacity: 0.3; transform: translateX(-50%) scaleY(0.25) scaleX(0.9) translateZ(-20px); }
        }

        /* Speed decrease stutter on wrong answer */
        .game-plane-wrapper.stutter {
          animation: plane-stutter 0.8s ease-out forwards;
        }
        @keyframes plane-stutter {
          0% { filter: brightness(1); }
          10% { transform: var(--plane-rotate) translateX(-3px); filter: brightness(0.7); }
          20% { transform: var(--plane-rotate) translateX(2px); filter: brightness(0.85); }
          35% { transform: var(--plane-rotate) translateX(-2px); filter: brightness(0.75); }
          50% { transform: var(--plane-rotate) translateX(1px); filter: brightness(0.9); }
          70% { transform: var(--plane-rotate); filter: brightness(0.95); }
          100% { filter: brightness(1); }
        }

        @keyframes plane-glow {
          0% { transform: scale(0.8); opacity: 0.4; }
          100% { transform: scale(1.5); opacity: 0.8; }
        }

        /* Next point */
        .map-next-point {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: hsl(175, 55%, 50%);
          box-shadow: 0 0 0 0 hsla(175, 55%, 50%, 0.6);
          animation: map-beat 1.2s ease-in-out infinite;
        }
        @keyframes map-beat {
          0%, 100% { transform: scale(0.7); box-shadow: 0 0 0 0 hsla(175, 55%, 50%, 0.6); }
          50% { transform: scale(1.2); box-shadow: 0 0 0 8px hsla(175, 55%, 50%, 0); }
        }

        /* Floating text */
        .map-floating-text {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          z-index: 1000;
          pointer-events: none;
          animation: float-up 1.5s ease-out forwards;
        }
        @keyframes float-up {
          0% { opacity: 1; transform: translate(-50%, -50%) scale(0.8); }
          30% { opacity: 1; transform: translate(-50%, -80%) scale(1.1); }
          100% { opacity: 0; transform: translate(-50%, -140%) scale(0.9); }
        }

        /* Correct answer burst on map */
        .map-burst {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 120px;
          height: 120px;
          transform: translate(-50%, -50%);
          border-radius: 50%;
          z-index: 999;
          pointer-events: none;
          animation: burst 0.8s ease-out forwards;
        }
        /* Rotation controls */
        .map-rotate-controls {
          position: absolute;
          bottom: 12px;
          right: 12px;
          z-index: 1000;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .map-rotate-btn {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          background: hsl(var(--background) / 0.85);
          backdrop-filter: blur(8px);
          border: 1px solid hsl(var(--border));
          color: hsl(var(--foreground));
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 14px;
          font-weight: 600;
          transition: all 0.15s ease;
          user-select: none;
        }
        .map-rotate-btn:hover {
          background: hsl(var(--primary) / 0.2);
          border-color: hsl(var(--primary) / 0.4);
          color: hsl(var(--primary));
        }
        .map-rotate-btn:active {
          transform: scale(0.92);
        }
        .map-rotate-indicator {
          font-size: 10px;
          text-align: center;
          color: hsl(var(--muted-foreground));
          font-family: var(--font-mono);
        }
      `}</style>
      <div className="relative rounded-2xl overflow-hidden">
        <div
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: "transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        >
          <div
            ref={containerRef}
            className="relative isolate z-0 w-full border border-border shadow-lg"
            style={{ height: 480 }}
          />
        </div>

        {/* Rotation controls */}
        <div className="map-rotate-controls">
          <button className="map-rotate-btn" onClick={handleRotateLeft} title="Rotate left 45°">↶</button>
          <button className="map-rotate-btn" onClick={handleResetRotation} title="Reset rotation">⊙</button>
          <button className="map-rotate-btn" onClick={handleRotateRight} title="Rotate right 45°">↷</button>
          {rotation !== 0 && (
            <div className="map-rotate-indicator">{((rotation % 360) + 360) % 360}°</div>
          )}
        </div>

        {/* Floating feedback text */}
        {floatingText && (
          <div className="map-floating-text">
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

        {/* Burst effect on correct */}
        {feedback?.type === "correct" && (
          <div
            className="map-burst"
            style={{ background: `radial-gradient(circle, hsla(152, 65%, 55%, 0.3) 0%, transparent 70%)` }}
          />
        )}
      </div>
    </>
  );
}
