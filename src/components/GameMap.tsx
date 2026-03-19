import { useEffect, useRef, useMemo } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface MapProps {
  originX: number;
  originY: number;
  destX: number;
  destY: number;
  progress: number;
  originName: string;
  destName: string;
  originLat: number;
  originLng: number;
  destLat: number;
  destLng: number;
}

const PLANE_ICON = L.divIcon({
  html: `<div style="position:relative;width:64px;height:64px;">
    <div style="width:8px;height:8px;background:red;border-radius:50%;position:absolute;top:2px;left:26px;z-index:10;animation:blink 800ms ease-in-out infinite alternate;"></div>
    <img src="https://images.vexels.com/media/users/3/145795/isolated/preview/05cd33059a006bf49006097af4ccba98-plane-in-flight-by-vexels.png" style="width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 0 8px hsl(200,90%,55%));" />
  </div>
  <style>@keyframes blink{0%{opacity:0}100%{opacity:1}}</style>`,
  className: "",
  iconSize: [64, 64],
  iconAnchor: [32, 32],
});

function interpolate(
  points: L.LatLng[],
  t: number
): { lat: number; lng: number; angle: number } {
  if (points.length < 2 || t <= 0) return { lat: points[0].lat, lng: points[0].lng, angle: 0 };
  if (t >= 1) {
    const last = points[points.length - 1];
    const prev = points[points.length - 2];
    const angle = (Math.atan2(last.lng - prev.lng, last.lat - prev.lat) * 180) / Math.PI;
    return { lat: last.lat, lng: last.lng, angle };
  }

  const totalDist: number[] = [0];
  for (let i = 1; i < points.length; i++) {
    totalDist.push(totalDist[i - 1] + points[i].distanceTo(points[i - 1]));
  }
  const target = t * totalDist[totalDist.length - 1];

  for (let i = 1; i < totalDist.length; i++) {
    if (target <= totalDist[i]) {
      const segLen = totalDist[i] - totalDist[i - 1];
      const segT = segLen > 0 ? (target - totalDist[i - 1]) / segLen : 0;
      const lat = points[i - 1].lat + segT * (points[i].lat - points[i - 1].lat);
      const lng = points[i - 1].lng + segT * (points[i].lng - points[i - 1].lng);
      const angle = (Math.atan2(
        points[i].lng - points[i - 1].lng,
        points[i].lat - points[i - 1].lat
      ) * 180) / Math.PI;
      return { lat, lng, angle };
    }
  }

  const last = points[points.length - 1];
  return { lat: last.lat, lng: last.lng, angle: 0 };
}

function buildCurve(start: L.LatLng, end: L.LatLng, steps = 60): L.LatLng[] {
  const midLat = (start.lat + end.lat) / 2;
  const midLng = (start.lng + end.lng) / 2;
  const offset = Math.abs(end.lng - start.lng) * 0.15 + 5;
  const ctrlLat = midLat + offset;
  const ctrlLng = midLng;

  const pts: L.LatLng[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const lat =
      (1 - t) * (1 - t) * start.lat + 2 * (1 - t) * t * ctrlLat + t * t * end.lat;
    const lng =
      (1 - t) * (1 - t) * start.lng + 2 * (1 - t) * t * ctrlLng + t * t * end.lng;
    pts.push(L.latLng(lat, lng));
  }
  return pts;
}

export function GameMap({
  progress,
  originName,
  destName,
  originLat,
  originLng,
  destLat,
  destLng,
}: MapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const planeRef = useRef<L.Marker | null>(null);
  const routeRef = useRef<L.Polyline | null>(null);
  const progressLineRef = useRef<L.Polyline | null>(null);
  const curveRef = useRef<L.LatLng[]>([]);
  const markersRef = useRef<L.Marker[]>([]);

  const start = useMemo(() => L.latLng(originLat, originLng), [originLat, originLng]);
  const end = useMemo(() => L.latLng(destLat, destLng), [destLat, destLng]);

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

  // Update route when origin/dest changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clean up old layers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];
    routeRef.current?.remove();
    progressLineRef.current?.remove();
    planeRef.current?.remove();

    const curve = buildCurve(start, end);
    curveRef.current = curve;

    routeRef.current = L.polyline(curve, {
      color: "hsl(245, 80%, 65%)",
      weight: 2,
      dashArray: "8 6",
      opacity: 0.5,
    }).addTo(map);

    progressLineRef.current = L.polyline([], {
      color: "hsl(200, 90%, 55%)",
      weight: 3,
      opacity: 0.9,
    }).addTo(map);

    const startMarker = L.circleMarker(start, {
      radius: 7,
      fillColor: "hsl(150, 70%, 45%)",
      color: "hsl(150, 70%, 65%)",
      weight: 2,
      fillOpacity: 0.9,
    })
      .bindTooltip(originName, { permanent: true, direction: "bottom", className: "map-label" })
      .addTo(map);

    const endMarker = L.circleMarker(end, {
      radius: 7,
      fillColor: "hsl(0, 72%, 55%)",
      color: "hsl(0, 72%, 75%)",
      weight: 2,
      fillOpacity: 0.9,
    })
      .bindTooltip(destName, { permanent: true, direction: "bottom", className: "map-label" })
      .addTo(map);

    markersRef.current = [startMarker as any, endMarker as any];

    planeRef.current = L.marker(start, { icon: PLANE_ICON, zIndexOffset: 1000 }).addTo(map);

    map.fitBounds(L.latLngBounds(start, end).pad(0.3));
  }, [start, end, originName, destName]);

  // Update plane position on progress change
  useEffect(() => {
    const curve = curveRef.current;
    if (!curve.length || !planeRef.current || !progressLineRef.current) return;

    const t = progress / 100;
    const pos = interpolate(curve, t);

    planeRef.current.setLatLng([pos.lat, pos.lng]);

    const el = planeRef.current.getElement();
    if (el) {
      // The plane image points right (east). atan2 gives 0° for north, 90° for east.
      // So we rotate by (90 - angle) to align the nose toward the destination.
      const rotation = 90 - pos.angle;
      el.style.transformOrigin = "center center";
      el.style.transform = `translate3d(${-32}px, ${-32}px, 0) rotate(${rotation}deg)`;
      el.style.transition = "transform 0.7s ease-out";
    }

    // Update progress polyline
    const idx = Math.round(t * (curve.length - 1));
    progressLineRef.current.setLatLngs(curve.slice(0, idx + 1));
  }, [progress]);

  return (
    <>
      <style>{`
        .map-label {
          background: hsl(230, 22%, 11%) !important;
          color: hsl(220, 20%, 92%) !important;
          border: 1px solid hsl(230, 15%, 25%) !important;
          border-radius: 6px !important;
          padding: 2px 8px !important;
          font-family: var(--font-mono) !important;
          font-size: 11px !important;
          box-shadow: 0 2px 8px rgba(0,0,0,0.4) !important;
        }
        .map-label::before {
          border-bottom-color: hsl(230, 15%, 25%) !important;
        }
        .leaflet-container {
          background: hsl(230, 25%, 7%) !important;
        }
      `}</style>
      <div
        ref={containerRef}
        className="w-full rounded-2xl overflow-hidden border border-border"
        style={{ height: 380 }}
      />
    </>
  );
}
