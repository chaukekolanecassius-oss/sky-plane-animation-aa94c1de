import { useEffect, useRef, useMemo } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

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
}

const PLANE_SIZE = 128;

const PLANE_ICON = L.divIcon({
  html: `<div style="position:relative;width:${PLANE_SIZE}px;height:${PLANE_SIZE}px;display:flex;align-items:center;justify-content:center;transform-origin:center center;">
    <div style="width:8px;height:8px;background:hsl(0,60%,50%);border-radius:50%;position:absolute;top:50%;left:50%;transform:translate(-50%,-180%);z-index:10;animation:blink 800ms ease-in-out infinite alternate;"></div>
    <img src="https://images.vexels.com/media/users/3/145795/isolated/preview/05cd33059a006bf49006097af4ccba98-plane-in-flight-by-vexels.png" style="width:110px;height:110px;display:block;object-fit:contain;filter:drop-shadow(0 0 12px hsl(230,65%,60%));" />
  </div>
  <style>@keyframes blink{0%{opacity:0}100%{opacity:1}}</style>`,
  className: "",
  iconSize: [PLANE_SIZE, PLANE_SIZE],
  iconAnchor: [PLANE_SIZE / 2, PLANE_SIZE / 2],
});

function interpolateAlongCurve(
  points: L.LatLng[],
  t: number
): { lat: number; lng: number; angle: number } {
  if (points.length < 2 || t <= 0) {
    return { lat: points[0].lat, lng: points[0].lng, angle: 0 };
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
      const angle = (Math.atan2(
        points[i].lat - points[i - 1].lat,
        points[i].lng - points[i - 1].lng
      ) * 180) / Math.PI;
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

export function GameMap({
  progress,
  originName,
  destName,
  originLat,
  originLng,
  destLat,
  destLng,
  tripHistory = [],
}: GameMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const planeMarker = useRef<L.Marker | null>(null);
  const routeLine = useRef<L.Polyline | null>(null);
  const progressLine = useRef<L.Polyline | null>(null);
  const flightCurve = useRef<L.LatLng[]>([]);
  const locationMarkers = useRef<L.Marker[]>([]);
  const nextPointMarker = useRef<L.Marker | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const currentPos = useRef<{ lat: number; lng: number; angle: number } | null>(null);
  const historyLines = useRef<L.Polyline[]>([]);

  const start = useMemo(() => L.latLng(originLat, originLng), [originLat, originLng]);
  const end = useMemo(() => L.latLng(destLat, destLng), [destLat, destLng]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [10, 20],
      zoom: 2,
      minZoom: 2,
      maxZoom: 8,
      zoomControl: true,
      attributionControl: false,
    });

    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      subdomains: "abcd",
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Draw previous trip history as red lines
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    historyLines.current.forEach((l) => l.remove());
    historyLines.current = [];

    tripHistory.forEach((trip) => {
      const path = trip.path.map(([lat, lng]) => L.latLng(lat, lng));
      const line = L.polyline(path, {
        color: "hsl(0, 70%, 55%)",
        weight: 3,
        opacity: 0,
        dashArray: "5 10",
      }).addTo(map);

      // Fade-in animation
      let opacity = 0;
      const fadeIn = () => {
        opacity = Math.min(opacity + 0.05, 0.7);
        line.setStyle({ opacity });
        if (opacity < 0.7) requestAnimationFrame(fadeIn);
      };
      requestAnimationFrame(fadeIn);

      historyLines.current.push(line);
    });
  }, [tripHistory, start, end]);

  // Set up current route
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    locationMarkers.current.forEach((m) => m.remove());
    locationMarkers.current = [];
    routeLine.current?.remove();
    progressLine.current?.remove();
    planeMarker.current?.remove();
    nextPointMarker.current?.remove();
    currentPos.current = null;

    const curve = buildFlightCurve(start, end);
    flightCurve.current = curve;

    routeLine.current = L.polyline(curve, {
      color: "hsl(210, 70%, 55%)",
      weight: 2,
      dashArray: "6 5",
      opacity: 0.4,
    }).addTo(map);

    progressLine.current = L.polyline([], {
      color: "hsl(210, 80%, 60%)",
      weight: 3,
      opacity: 0.9,
    }).addTo(map);

    const originMarker = L.circleMarker(start, {
      radius: 6,
      fillColor: "hsl(155, 55%, 42%)",
      color: "hsl(155, 55%, 55%)",
      weight: 2,
      fillOpacity: 0.9,
    })
      .bindTooltip(originName, { permanent: true, direction: "bottom", className: "map-label" })
      .addTo(map);

    const destMarker = L.circleMarker(end, {
      radius: 6,
      fillColor: "hsl(0, 60%, 50%)",
      color: "hsl(0, 60%, 65%)",
      weight: 2,
      fillOpacity: 0.9,
    })
      .bindTooltip(destName, { permanent: true, direction: "bottom", className: "map-label" })
      .addTo(map);

    locationMarkers.current = [originMarker as any, destMarker as any];
    planeMarker.current = L.marker(start, { icon: PLANE_ICON, zIndexOffset: 1000 }).addTo(map);
    map.fitBounds(L.latLngBounds(start, end).pad(0.15), { maxZoom: 6 });
  }, [start, end, originName, destName]);

  useEffect(() => {
    const curve = flightCurve.current;
    if (!curve.length || !planeMarker.current || !progressLine.current) return;

    const targetT = progress / 100;
    const prev = currentPos.current;
    const target = interpolateAlongCurve(curve, targetT);

    // Place the beating dot at the target position FIRST so the plane flies toward it
    updateNextPoint(curve, targetT);

    if (!prev) {
      currentPos.current = target;
      planeMarker.current.setLatLng([target.lat, target.lng]);
      const curveIndex = Math.round(targetT * (curve.length - 1));
      progressLine.current.setLatLngs(curve.slice(0, curveIndex + 1));
      return;
    }

    // Animate smoothly from current to target (the beating dot)
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);

    const startLat = prev.lat;
    const startLng = prev.lng;
    const startAngle = prev.angle;
    const duration = 700;
    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const p = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);

      const lat = startLat + (target.lat - startLat) * ease;
      const lng = startLng + (target.lng - startLng) * ease;
      const angle = startAngle + (target.angle - startAngle) * ease;

      planeMarker.current?.setLatLng([lat, lng]);

      const el = planeMarker.current?.getElement();
      if (el) {
        const inner = el.querySelector("div") as HTMLElement | null;
        if (inner) {
          inner.style.transformOrigin = "center center";
          inner.style.transform = `rotate(${-angle}deg)`;
        }
      }

      const curveIndex = Math.round(targetT * (curve.length - 1));
      progressLine.current?.setLatLngs(curve.slice(0, curveIndex + 1));

      if (p < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        currentPos.current = target;
        // Hide the dot once the plane lands on it
        nextPointMarker.current?.remove();
      }
    };

    animFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [progress]);

  function updateNextPoint(curve: L.LatLng[], targetT: number) {
    const map = mapRef.current;
    if (!map) return;

    nextPointMarker.current?.remove();

    if (targetT >= 1) return; // no next point at destination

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
          background: hsl(225, 14%, 10%) !important;
          color: hsl(210, 20%, 95%) !important;
          border: 1px solid hsl(225, 10%, 20%) !important;
          border-radius: 8px !important;
          padding: 3px 10px !important;
          font-family: var(--font-mono) !important;
          font-size: 11px !important;
          font-weight: 500 !important;
          box-shadow: 0 2px 8px rgba(0,0,0,0.35) !important;
        }
        .map-label::before {
          border-bottom-color: hsl(225, 10%, 20%) !important;
        }
        .leaflet-container {
          background: hsl(225, 15%, 6%) !important;
        }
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
      `}</style>
      <div
        ref={containerRef}
        className="relative isolate z-0 w-full rounded-2xl overflow-hidden border border-border"
        style={{ height: 480 }}
      />
    </>
  );
}
