export interface GeoPoint {
  lat: number;
  lng: number;
  accuracy?: number;
}

const rad = (v: number) => (v * Math.PI) / 180;

/** Great-circle distance in metres. */
export function haversine(a: GeoPoint, b: GeoPoint) {
  const R = 6371000;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export const formatDistance = (m: number | null) => {
  if (m === null) return "—";
  if (m < 1000) return `${Math.max(0, Math.round(m))} m`;
  return `${(m / 1000).toFixed(m < 10000 ? 1 : 0)} km`;
};

export const formatDuration = (s: number | null) => {
  if (s === null) return "—";
  const min = Math.max(1, Math.round(s / 60));
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const r = min % 60;
  return r ? `${h} h ${r} min` : `${h} h`;
};

/** Pre-computed cumulative lengths so progress along a route is O(n) per GPS fix. */
export interface RouteIndex {
  coords: [number, number][]; // [lat, lng]
  cum: number[]; // cumulative metres at each vertex
  total: number;
}

export function buildRouteIndex(coords: [number, number][]): RouteIndex {
  const cum = [0];
  for (let i = 1; i < coords.length; i++) {
    cum.push(
      cum[i - 1] +
        haversine(
          { lat: coords[i - 1][0], lng: coords[i - 1][1] },
          { lat: coords[i][0], lng: coords[i][1] },
        ),
    );
  }
  return { coords, cum, total: cum[cum.length - 1] ?? 0 };
}

/** Snap a GPS point onto the route: how far off it is, and how much route remains. */
export function snapToRoute(route: RouteIndex, p: GeoPoint) {
  const { coords, cum, total } = route;
  if (coords.length < 2) return { offRoute: Infinity, remaining: total };

  const kx = 111320 * Math.cos(rad(p.lat));
  const ky = 110540;
  let best = Infinity;
  let along = 0;

  for (let i = 0; i < coords.length - 1; i++) {
    const ax = (coords[i][1] - p.lng) * kx;
    const ay = (coords[i][0] - p.lat) * ky;
    const bx = (coords[i + 1][1] - p.lng) * kx;
    const by = (coords[i + 1][0] - p.lat) * ky;
    const dx = bx - ax;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2));
    const d = Math.hypot(ax + t * dx, ay + t * dy);
    if (d < best) {
      best = d;
      along = cum[i] + t * (cum[i + 1] - cum[i]);
    }
  }
  return { offRoute: best, remaining: Math.max(0, total - along) };
}
