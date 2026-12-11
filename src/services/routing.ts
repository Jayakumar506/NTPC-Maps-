import type { GeoPoint } from "../lib/geo";

/**
 * Pluggable routing layer. To switch provider (self-hosted OSRM, Valhalla,
 * GraphHopper, ORS…) implement `RoutingProvider` and change `routingProvider`
 * at the bottom – nothing else in the app needs to change.
 */
export interface RouteResult {
  coords: [number, number][]; // [lat, lng]
  distance: number; // metres
  duration: number; // seconds
}

export interface RoutingProvider {
  id: string;
  label: string;
  getRoute(from: GeoPoint, to: GeoPoint, signal?: AbortSignal): Promise<RouteResult>;
}

const TIMEOUT_MS = 10000;

/** Public OSRM demo server – no API key. Subject to its fair-use policy; use your own server for heavy traffic. */
const OSRM_BASE_URL =
  (import.meta.env.VITE_OSRM_URL as string | undefined) ?? "https://router.project-osrm.org";
const OSRM_PROFILE = (import.meta.env.VITE_OSRM_PROFILE as string | undefined) ?? "driving";

export const osrmProvider: RoutingProvider = {
  id: "osrm",
  label: "OSRM",
  async getRoute(from, to, signal) {
    const url =
      `${OSRM_BASE_URL}/route/v1/${OSRM_PROFILE}/` +
      `${from.lng},${from.lat};${to.lng},${to.lat}` +
      `?overview=full&geometries=geojson&steps=false`;

    const timeout = new AbortController();
    const timer = window.setTimeout(() => timeout.abort(), TIMEOUT_MS);
    const onAbort = () => timeout.abort();
    signal?.addEventListener("abort", onAbort);

    try {
      const res = await fetch(url, { signal: timeout.signal });
      if (!res.ok) throw new Error(`Routing service returned ${res.status}`);
      const data = await res.json();
      const route = data.routes?.[0];
      if (data.code !== "Ok" || !route) throw new Error("No drivable route found to this destination");
      return {
        coords: route.geometry.coordinates.map(([lng, lat]: [number, number]) => [lat, lng]),
        distance: route.distance,
        duration: route.duration,
      };
    } catch (err) {
      if (signal?.aborted) throw err; // caller cancelled – let it handle quietly
      if ((err as Error).name === "AbortError") throw new Error("Routing service timed out");
      throw err;
    } finally {
      window.clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
    }
  },
};

/** The provider the app uses. */
export const routingProvider: RoutingProvider = osrmProvider;
