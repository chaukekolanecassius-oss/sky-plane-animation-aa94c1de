import { useEffect, useRef, useMemo, useState, useCallback } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { startEngineSound, stopEngineSound, playPilotAnnouncement, playContextAnnouncement, stopPilotAnnouncements, queuePilotMessage } from "@/lib/plane-audio";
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
  level?: number;
  timeRemaining?: number;
  flightContext?: Record<string, string>;
}

const PLANE_SIZE = 200;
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
  // Use a wider sampling window for smoother angle calculation
  const from = interpolatePointAlongCurve(points, Math.max(0, t - 0.03));
  const to = interpolatePointAlongCurve(points, Math.min(1, t + 0.03));
  const p1 = map.latLngToLayerPoint(L.latLng(from.lat, from.lng));
  const p2 = map.latLngToLayerPoint(L.latLng(to.lat, to.lng));
  return (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI;
}

function getPlaneRotation(angle: number): number {
  return angle + PLANE_IMAGE_HEADING_OFFSET;
}

/** Smooth angle interpolation to prevent spinning */
function lerpAngle(from: number, to: number, factor: number): number {
  let diff = to - from;
  // Normalize to [-180, 180]
  while (diff > 180) diff -= 360;
  while (diff < -180) diff += 360;
  return from + diff * factor;
}

function buildFlightCurve(start: L.LatLng, end: L.LatLng, steps = 300): L.LatLng[] {
  // Straight line with a very subtle great-circle-like arc
  const points: L.LatLng[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const lat = start.lat + t * (end.lat - start.lat);
    const lng = start.lng + t * (end.lng - start.lng);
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
  level = 1,
  timeRemaining = 0,
  flightContext,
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
  const smoothAngle = useRef<number>(0);
  const historyLines = useRef<L.Polyline[]>([]);
  const dashAnimRef = useRef<number | null>(null);
  const [rotation, setRotation] = useState(0);
  const hasPilotedRef = useRef(false);
  const halfwayAnnouncedRef = useRef(false);
  const landingAnnouncedRef = useRef(false);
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

  // Pilot takeoff announcement with full flight details
  useEffect(() => {
    if (!hasPilotedRef.current) {
      hasPilotedRef.current = true;
      setTimeout(() => playPilotAnnouncement("takeoff", {
        origin: originName,
        destination: destName,
        ...flightContext,
      }), 1500);
    }
  }, []);

  // Halfway & landing announcements — each fires ONCE
  useEffect(() => {
    if (progress >= 45 && progress < 60 && !halfwayAnnouncedRef.current) {
      halfwayAnnouncedRef.current = true;
      playPilotAnnouncement("halfway", {
        destination: destName,
        ...flightContext,
      });
    }
    if (progress >= 95 && !landingAnnouncedRef.current) {
      landingAnnouncedRef.current = true;
      playPilotAnnouncement("landing", {
        origin: originName,
        destination: destName,
        ...flightContext,
      });
    }
  }, [progress, originName, destName, flightContext]);

  // Reset refs on new route
  useEffect(() => {
    halfwayAnnouncedRef.current = false;
    landingAnnouncedRef.current = false;
  }, [start, end]);

  const lastNarrationProgress = useRef(0);

  // Init map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [10, 20],
      zoom: 2,
      minZoom: 1,
      maxZoom: 12,
      zoomControl: true,
      attributionControl: false,
      worldCopyJump: true,
      preferCanvas: true,
      zoomAnimation: true,
      markerZoomAnimation: true,
      fadeAnimation: true,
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
    let frameCount = 0;
    const animateDashes = () => {
      frameCount++;
      // Only update every 3rd frame to save performance
      if (frameCount % 3 === 0) {
        offset = (offset + 1) % 28;
        const el = (line as any)._path as SVGPathElement | undefined;
        if (el) {
          el.style.strokeDashoffset = `${offset}`;
        }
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

    // Set initial plane heading toward destination
    const initAngle = getRenderedCurveAngle(mapRef.current, curve, 0);
    fixedHeadingRef.current = initAngle;
    smoothAngle.current = initAngle;
    const el = planeMarker.current.getElement();
    if (el) {
      const inner = el.querySelector(".game-plane-wrapper") as HTMLElement | null;
      if (inner) inner.style.transform = `rotate(${getPlaneRotation(initAngle)}deg)`;
    }

    map.fitBounds(L.latLngBounds(start, end).pad(0.35), { maxZoom: 5 });
  }, [start, end, originName, destName, colors]);

  // Smooth plane movement with requestAnimationFrame interpolation
  const animatedT = useRef(0);
  const targetT = useRef(0);
  const hasZoomedIn = useRef(false);

  // Reset zoom flag on new route
  useEffect(() => {
    hasZoomedIn.current = false;
    animatedT.current = 0;
    targetT.current = 0;
  }, [start, end]);

  useEffect(() => {
    targetT.current = progress / 100;

    // Auto zoom in when flight starts — zoom level 4 to see countries clearly
    if (progress > 0 && !hasZoomedIn.current && mapRef.current) {
      hasZoomedIn.current = true;
      const curve = flightCurve.current;
      if (curve.length > 0) {
        const startPoint = curve[0];
        mapRef.current.flyTo([startPoint.lat, startPoint.lng], 10, {
          animate: true,
          duration: 3,
        });
      }
    }
  }, [progress]);

  useEffect(() => {
    const curve = flightCurve.current;
    if (!mapRef.current || !curve.length || !planeMarker.current || !progressLine.current || !trailLine.current) return;

    let running = true;
    let lastMapPanTime = 0;
    let hasZoomedOut = false;
    let lastTrailIndex = -1;
    let prevTime = 0;

    // Cache the plane inner element to avoid querySelector every frame
    const planeEl = planeMarker.current.getElement();
    const planeInner = planeEl?.querySelector(".game-plane-wrapper") as HTMLElement | null;

    const animate = (timestamp: number) => {
      if (!running) return;

      // Frame-rate independent lerp
      const dt = prevTime ? Math.min((timestamp - prevTime) / 16.67, 3) : 1;
      prevTime = timestamp;

      const diff = targetT.current - animatedT.current;
      if (Math.abs(diff) > 0.00005) {
        animatedT.current += diff * 0.06 * dt;
      } else {
        animatedT.current = targetT.current;
      }

      const t = animatedT.current;
      const point = interpolatePointAlongCurve(curve, t);
      const rawAngle = getRenderedCurveAngle(mapRef.current!, curve, t);

      smoothAngle.current = lerpAngle(smoothAngle.current, rawAngle, 0.15 * dt);
      const angle = smoothAngle.current;

      // Move plane
      planeMarker.current!.setLatLng([point.lat, point.lng]);
      currentPos.current = { ...point, angle };

      // Rotate via cached element
      if (planeInner) {
        planeInner.style.transform = `rotate(${getPlaneRotation(angle)}deg)`;
      }

      // Only update trail lines when the index actually changes (not every frame)
      const curveIndex = Math.round(t * (curve.length - 1));
      if (curveIndex !== lastTrailIndex) {
        lastTrailIndex = curveIndex;
        const slice = curve.slice(0, curveIndex + 1);
        progressLine.current!.setLatLngs(slice);
        trailLine.current!.setLatLngs(slice);
      }

      // Smoothly pan map to follow the plane
      if (mapRef.current && t > 0.01 && t < 0.98) {
        if (timestamp - lastMapPanTime > 150) {
          lastMapPanTime = timestamp;
          mapRef.current.panTo([point.lat, point.lng], {
            animate: true,
            duration: 0.25,
            easeLinearity: 1,
            noMoveStart: true,
          });
        }
      }

      // Zoom out near destination — once
      if (mapRef.current && t >= 0.85 && !hasZoomedOut) {
        hasZoomedOut = true;
        const currentZoom = mapRef.current.getZoom();
        if (currentZoom > 5) {
          mapRef.current.flyTo([point.lat, point.lng], 5, {
            animate: true,
            duration: 4,
          });
        }
      }

      animFrameRef.current = requestAnimationFrame(animate);
    };

    animFrameRef.current = requestAnimationFrame(animate);
    return () => {
      running = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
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
          /* no CSS transition — rotation handled by JS lerp */
        }

        .game-plane-3d-container {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .game-plane-img {
          width: 200px;
          height: 200px;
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
          width: 200px;
          height: 200px;
          font-size: 160px;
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

        /* Stutter removed — plane flies smoothly */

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
      <div className="fixed inset-0 z-0 overflow-hidden">
        <div
          style={{
            width: "100%",
            height: "100%",
            transform: `rotate(${rotation}deg) scale(${rotation % 360 !== 0 ? 1.45 : 1})`,
            transition: "transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        >
          <div
            ref={containerRef}
            className="w-full h-full"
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

      </div>
    </>
  );
}
