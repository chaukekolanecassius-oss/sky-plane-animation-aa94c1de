import { useEffect, useRef, useMemo } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface GameMapProps {
  progress: number;
  originName: string;
  destName: string;
  originLat: number;
  originLng: number;
  destLat: number;
  destLng: number;
}

const PLANE_SIZE = 128;

const PLANE_ICON = L.divIcon({
  html: `<div style="position:relative;width:${PLANE_SIZE}px;height:${PLANE_SIZE}px;display:flex;align-items:center;justify-content:center;transform-origin:center center;">
    <div style="width:10px;height:10px;background:hsl(0,60%,50%);border-radius:50%;position:absolute;top:10px;left:${PLANE_SIZE / 2 - 5}px;z-index:10;animation:blink 800ms ease-in-out infinite alternate;"></div>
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

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    locationMarkers.current.forEach((m) => m.remove());
    locationMarkers.current = [];
    routeLine.current?.remove();
    progressLine.current?.remove();
    planeMarker.current?.remove();

    const curve = buildFlightCurve(start, end);
    flightCurve.current = curve;

    routeLine.current = L.polyline(curve, {
      color: "hsl(230, 40%, 45%)",
      weight: 2,
      dashArray: "6 5",
      opacity: 0.4,
    }).addTo(map);

    progressLine.current = L.polyline([], {
      color: "hsl(175, 55%, 50%)",
      weight: 3,
      opacity: 0.8,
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
    map.fitBounds(L.latLngBounds(start, end).pad(0.3));
  }, [start, end, originName, destName]);

  useEffect(() => {
    const curve = flightCurve.current;
    if (!curve.length || !planeMarker.current || !progressLine.current) return;

    const t = progress / 100;
    const position = interpolateAlongCurve(curve, t);

    planeMarker.current.setLatLng([position.lat, position.lng]);

    const el = planeMarker.current.getElement();
    if (el) {
      const inner = el.querySelector("div") as HTMLElement | null;
      if (inner) {
        inner.style.transformOrigin = "center center";
        inner.style.transform = `rotate(${-position.angle}deg)`;
        inner.style.transition = "transform 0.7s ease-out";
      }
    }

    const curveIndex = Math.round(t * (curve.length - 1));
    progressLine.current.setLatLngs(curve.slice(0, curveIndex + 1));
  }, [progress]);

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
      `}</style>
      <div
        ref={containerRef}
        className="relative isolate z-0 w-full rounded-2xl overflow-hidden border border-border"
        style={{ height: 480 }}
      />
    </>
  );
}
