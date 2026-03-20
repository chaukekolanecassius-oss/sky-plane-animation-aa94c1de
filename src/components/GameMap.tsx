import { useEffect, useRef, useMemo, useState, useCallback } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { startEngineSound, stopEngineSound, playPilotAnnouncement, playContextAnnouncement, stopPilotAnnouncements } from "@/lib/plane-audio";
import planeTopdownImage from "@/assets/plane-topdown.png";
import { getCountryInfo } from "@/lib/country-data";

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

const PLANE_SIZE = 300;
const PLANE_IMAGE_HEADING_OFFSET = 90;

function makePlaneIcon(originCountry: string) {
  const flag = getCountryInfo(originCountry).flag;
  return L.divIcon({
    html: `<div class="game-plane-wrapper">
      <div class="game-plane-shadow"></div>
      <div class="game-plane-3d-container">
        <div class="game-plane-flag-body">${flag}</div>
        <img src="${planeTopdownImage}" class="game-plane-img" alt="plane" draggable="false" />
        <div class="game-plane-tail-light"></div>
      </div>
      <div class="game-plane-glow"></div>
    </div>`,
    className: "",
    iconSize: [PLANE_SIZE, PLANE_SIZE],
    iconAnchor: [PLANE_SIZE / 2, PLANE_SIZE / 2],
  });
}

function interpolatePointAlongCurve(
  points: L.LatLng[],
  t: number
): { lat: number; lng: number } {
  if (points.length < 2 || t <= 0) {
    return { lat: points[0].lat, lng: points[0].lng };
  }
  if (t >= 1) {
    const last = points[points.length - 1];
    return { lat: last.lat, lng: last.lng };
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
      return { lat, lng };
    }
  }
  const last = points[points.length - 1];
  return { lat: last.lat, lng: last.lng };
}

function getRenderedCurveAngle(map: L.Map | null, points: L.LatLng[], t: number): number {
  if (!map || points.length < 2) return 0;
  const from = interpolatePointAlongCurve(points, Math.max(0, t - 0.006));
  const to = interpolatePointAlongCurve(points, Math.min(1, t + 0.006));
  const p1 = map.latLngToLayerPoint(L.latLng(from.lat, from.lng));
  const p2 = map.latLngToLayerPoint(L.latLng(to.lat, to.lng));
  return (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI;
}

function getPlaneRotation(angle: number): number {
  return angle + PLANE_IMAGE_HEADING_OFFSET;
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
  const fixedHeadingRef = useRef<number>(0);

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
      minZoom: 1,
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

    // Set fixed plane heading toward destination (locked for entire flight)
    const initAngle = getRenderedCurveAngle(mapRef.current, curve, 0);
    fixedHeadingRef.current = initAngle;
    const el = planeMarker.current.getElement();
    if (el) {
      const inner = el.querySelector(".game-plane-wrapper") as HTMLElement | null;
      if (inner) inner.style.transform = `rotate(${getPlaneRotation(initAngle)}deg)`;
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
    if (!mapRef.current || !curve.length || !planeMarker.current || !progressLine.current || !trailLine.current) return;

    const targetT = progress / 100;
    const prev = currentPos.current;
    const target = { ...interpolatePointAlongCurve(curve, targetT), angle: getRenderedCurveAngle(mapRef.current, curve, targetT) };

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
        if (inner) inner.style.transform = `rotate(${getPlaneRotation(fixedHeadingRef.current)}deg)`;
      }
      return;
    }

    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);

    const startT = idleProgressRef.current / 100;
    const startAngle = getRenderedCurveAngle(mapRef.current, curve, startT);
    const duration = feedback?.type === "correct" ? 1400 : 2200;
    const startTime = performance.now();
    const isWrong = feedback?.type === "wrong";

    if (isWrong) {
      const el = planeMarker.current?.getElement();
      if (el) {
        const inner = el.querySelector(".game-plane-wrapper") as HTMLElement | null;
        if (inner) {
          inner.style.setProperty("--plane-rotate", `rotate(${getPlaneRotation(fixedHeadingRef.current)}deg)`);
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

      const currentT = startT + (targetT - startT) * ease;
      const currentPoint = interpolatePointAlongCurve(curve, currentT);
      const angle = getRenderedCurveAngle(mapRef.current, curve, currentT);

      planeMarker.current?.setLatLng([currentPoint.lat, currentPoint.lng]);
      currentPos.current = { ...currentPoint, angle };

      const el = planeMarker.current?.getElement();
      if (el) {
        const inner = el.querySelector(".game-plane-wrapper") as HTMLElement | null;
        if (inner && !inner.classList.contains("stutter")) {
          const brightness = isWrong && p < 0.5 ? 0.5 + p : 1;
          inner.style.transform = `rotate(${getPlaneRotation(fixedHeadingRef.current)}deg)`;
          inner.style.filter = `brightness(${brightness})`;
        }
      }

      const curveIndex = Math.round(currentT * (curve.length - 1));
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
    const DRIFT_SPEED = 0.8; // percent per second — steady normal pace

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
          const pos = { ...interpolatePointAlongCurve(curve, driftT), angle: getRenderedCurveAngle(mapRef.current, curve, driftT) };
          
          planeMarker.current?.setLatLng([pos.lat, pos.lng]);
          currentPos.current = pos;
          
          const el = planeMarker.current?.getElement();
          if (el) {
            const inner = el.querySelector(".game-plane-wrapper") as HTMLElement | null;
            if (inner && !inner.classList.contains("stutter")) {
              inner.style.transform = `rotate(${getPlaneRotation(fixedHeadingRef.current)}deg)`;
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
    const nextPos = interpolatePointAlongCurve(curve, targetT);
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

        /* Plane — realistic image */
        .game-plane-wrapper {
          position: relative;
          width: ${PLANE_SIZE}px;
          height: ${PLANE_SIZE}px;
          display: flex;
          align-items: center;
          justify-content: center;
          transform-origin: center center;
          transition: transform 0.15s ease-out;
        }

        .game-plane-3d-container {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .game-plane-img {
          width: 180px;
          height: 180px;
          object-fit: contain;
          filter: drop-shadow(0 6px 12px rgba(0,0,0,0.45)) drop-shadow(0 2px 4px rgba(0,0,0,0.3));
          pointer-events: none;
          user-select: none;
        }

        /* Ground shadow beneath the plane */
        .game-plane-shadow {
          position: absolute;
          bottom: -8px;
          left: 50%;
          transform: translateX(-50%) scaleY(0.3);
          width: 60px;
          height: 30px;
          background: radial-gradient(ellipse, rgba(0,0,0,0.3) 0%, transparent 70%);
          border-radius: 50%;
          z-index: 0;
          animation: shadow-pulse 3s ease-in-out infinite;
        }

        /* Flag emoji masked to the plane shape */
        .game-plane-flag-body {
          position: absolute;
          top: 0;
          left: 0;
          width: 180px;
          height: 180px;
          font-size: 150px;
          line-height: 1;
          z-index: 15;
          pointer-events: none;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0.7;
          -webkit-mask-image: url('${planeTopdownImage}');
          mask-image: url('${planeTopdownImage}');
          -webkit-mask-size: contain;
          mask-size: contain;
          -webkit-mask-repeat: no-repeat;
          mask-repeat: no-repeat;
          -webkit-mask-position: center;
          mask-position: center;
        }

        /* Red tail light — blinks behind the plane */
        .game-plane-tail-light {
          position: absolute;
          bottom: 18px;
          left: 50%;
          transform: translateX(-50%);
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #ff0000;
          box-shadow: 0 0 8px 4px rgba(255, 0, 0, 0.7), 0 0 20px 8px rgba(255, 0, 0, 0.3);
          z-index: 10;
          animation: tail-blink 1s ease-in-out infinite;
        }

        @keyframes tail-blink {
          0%, 100% { opacity: 1; box-shadow: 0 0 8px 4px rgba(255,0,0,0.8), 0 0 20px 8px rgba(255,0,0,0.4); }
          50% { opacity: 0.15; box-shadow: 0 0 3px 1px rgba(255,0,0,0.3); }
        }

        /* Engine glow underneath */
        .game-plane-glow {
          position: absolute;
          width: 50px;
          height: 50px;
          border-radius: 50%;
          background: radial-gradient(circle, hsla(210, 80%, 65%, 0.35) 0%, transparent 70%);
          animation: plane-glow 2s ease-in-out infinite alternate;
          z-index: 1;
        }

        /* Gentle bob animation */
        @keyframes plane-bob {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }

        @keyframes shadow-pulse {
          0%, 100% { opacity: 0.5; transform: translateX(-50%) scaleY(0.3) scaleX(1); }
          50% { opacity: 0.3; transform: translateX(-50%) scaleY(0.25) scaleX(0.9); }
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
          0% { transform: scale(0.8); opacity: 0.3; }
          100% { transform: scale(1.4); opacity: 0.7; }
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
            transform: `rotate(${rotation}deg) scale(${rotation % 360 !== 0 ? 1.45 : 1})`,
            transition: "transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        >
          <div
            ref={containerRef}
            className="relative isolate z-0 w-full border border-border shadow-lg"
            style={{ height: "calc(100vh - 120px)", minHeight: 400 }}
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
