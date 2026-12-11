import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import L, { type LatLngTuple, type Map as LeafletMap } from "leaflet";
import {
  Circle, MapContainer, Marker, Polyline, Popup, TileLayer, useMap, useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import Icon from "./Icon";
import type { Location } from "../data/locations";
import {
  buildRouteIndex, formatDistance, formatDuration, haversine, snapToRoute,
  type GeoPoint, type RouteIndex,
} from "../lib/geo";
import { routingProvider } from "../services/routing";

type GpsStatus = "requesting" | "tracking" | "searching" | "denied" | "unsupported" | "stopped";
type RouteStatus = "idle" | "loading" | "ready" | "error";

const ARRIVAL_RADIUS_M = 25; // "reached destination" threshold
const OFF_ROUTE_MIN_M = 40; // deviation that triggers re-routing
const REROUTE_COOLDOWN_MS = 6000; // minimum gap between routing requests
const WALK_SPEED_MPS = 5.5; // fallback ETA when routing is unavailable

/* ---------- Map helper that lives inside <MapContainer> ---------- */
function MapBehaviour({
  location, destination, autoFollow, onUserDrag, onReady,
}: {
  location: GeoPoint | null;
  destination: GeoPoint;
  autoFollow: boolean;
  onUserDrag: () => void;
  onReady: (map: LeafletMap) => void;
}) {
  const map = useMap();
  const fitted = useRef(false);

  useEffect(() => {
    onReady(map);
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(map.getContainer());
    return () => ro.disconnect();
  }, [map, onReady]);

  useMapEvents({ dragstart: onUserDrag }); // user panned → stop auto-follow, like Google Maps

  useEffect(() => {
    if (!location) return;
    const here: LatLngTuple = [location.lat, location.lng];
    if (!fitted.current) {
      fitted.current = true; // first fix: frame both points
      map.fitBounds(L.latLngBounds([here, [destination.lat, destination.lng]]), {
        padding: [80, 80], maxZoom: 18,
      });
      return;
    }
    if (autoFollow) map.panTo(here, { animate: true });
  }, [location, autoFollow, destination, map]);

  return null;
}

/* ---------- Main live navigation map ---------- */
export default function LiveMap({ destination }: { destination: Location }) {
  const dest = useMemo<GeoPoint>(() => ({ lat: destination.lat, lng: destination.lng }), [destination]);

  const [current, setCurrent] = useState<GeoPoint | null>(null);
  const [gps, setGps] = useState<GpsStatus>("requesting");
  const [routeStatus, setRouteStatus] = useState<RouteStatus>("idle");
  const [route, setRoute] = useState<LatLngTuple[]>([]);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [eta, setEta] = useState<number | null>(null);
  const [tripTotal, setTripTotal] = useState(0);
  const [active, setActive] = useState(false);
  const [autoFollow, setAutoFollow] = useState(true);
  const [reached, setReached] = useState(false);
  const [showArrival, setShowArrival] = useState(false);
  const [notice, setNotice] = useState("");
  const [online, setOnline] = useState(typeof navigator === "undefined" ? true : navigator.onLine);
  const [tileErrors, setTileErrors] = useState(0);
  const [map, setMap] = useState<LeafletMap | null>(null);

  const watchId = useRef<number | null>(null);
  const routeIndex = useRef<RouteIndex | null>(null);
  const routeDuration = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const busy = useRef(false);
  const lastAttempt = useRef(0);
  const arrived = useRef(false);

  const insecure = typeof window !== "undefined" && !window.isSecureContext;

  /* ----- routing ----- */
  const requestRoute = useCallback(async (from: GeoPoint) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    busy.current = true;
    lastAttempt.current = Date.now();
    setRouteStatus("loading");
    try {
      const r = await routingProvider.getRoute(from, dest, controller.signal);
      if (controller.signal.aborted) return;
      const idx = buildRouteIndex(r.coords);
      routeIndex.current = idx;
      routeDuration.current = r.duration;
      setRoute(r.coords);
      setRemaining(r.distance);
      setEta(r.duration);
      setTripTotal((t) => Math.max(t, r.distance));
      setRouteStatus("ready");
      setNotice("");
    } catch (err) {
      if (controller.signal.aborted) return;
      routeIndex.current = null;
      setRoute([]);
      setRouteStatus("error");
      setNotice(
        `Route could not be calculated (${(err as Error).message}). Showing straight-line distance; GPS tracking continues and the route will retry automatically.`,
      );
    } finally {
      if (abortRef.current === controller) busy.current = false;
    }
  }, [dest]);

  /* ----- every GPS fix ----- */
  const handlePosition = useCallback((pos: GeolocationPosition) => {
    const here: GeoPoint = { lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy };
    setCurrent(here);
    setGps("tracking");

    const direct = haversine(here, dest);

    if (direct <= ARRIVAL_RADIUS_M && !arrived.current) {
      arrived.current = true;
      if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
      abortRef.current?.abort();
      setActive(false);
      setReached(true);
      setRemaining(0);
      setEta(0);
      setGps("stopped");
      setShowArrival(true);
      return;
    }

    const idx = routeIndex.current;
    let offRoute = Infinity;
    if (idx) {
      const snap = snapToRoute(idx, here);
      offRoute = snap.offRoute;
      if (offRoute <= Math.max(OFF_ROUTE_MIN_M, here.accuracy ?? 0)) {
        // still on the route → progress along it
        setRemaining(snap.remaining);
        setEta(idx.total > 0 ? (snap.remaining / idx.total) * routeDuration.current : null);
        return;
      }
    }

    // no route yet, or the user left it → (re)calculate, throttled
    if (!busy.current && Date.now() - lastAttempt.current >= REROUTE_COOLDOWN_MS) {
      if (idx) setNotice("You left the route – recalculating…");
      void requestRoute(here);
    }
    if (!idx) {
      setRemaining(direct);
      setEta(direct / WALK_SPEED_MPS);
    }
  }, [dest, requestRoute]);

  const stopWatch = useCallback(() => {
    if (watchId.current !== null) navigator.geolocation?.clearWatch(watchId.current);
    watchId.current = null;
    abortRef.current?.abort();
    busy.current = false;
  }, []);

  const startNavigation = useCallback(() => {
    stopWatch();
    arrived.current = false;
    lastAttempt.current = 0;
    routeIndex.current = null;
    setReached(false);
    setShowArrival(false);
    setRoute([]);
    setTripTotal(0);
    setNotice("");
    setAutoFollow(true);

    if (!("geolocation" in navigator)) {
      setGps("unsupported");
      setNotice("This browser does not support GPS location.");
      return;
    }
    setGps("requesting");
    setActive(true);
    watchId.current = navigator.geolocation.watchPosition(
      handlePosition,
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          stopWatch();
          setActive(false);
          setGps("denied");
          setNotice("Location permission was denied. Allow location access in your browser settings, then press Retry.");
        } else {
          setGps("searching"); // watch keeps running and recovers by itself
          setNotice(
            err.code === err.TIMEOUT
              ? "GPS is taking longer than usual. Move to an open area."
              : "Your position is currently unavailable. Waiting for a GPS signal…",
          );
        }
      },
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 },
    );
  }, [handlePosition, stopWatch]);

  const stopNavigation = useCallback(() => {
    stopWatch();
    setActive(false);
    setGps("stopped");
  }, [stopWatch]);

  useEffect(() => {
    startNavigation(); // ask for permission and start tracking on page load
    return stopWatch;
  }, [startNavigation, stopWatch]);

  /* ----- connectivity ----- */
  useEffect(() => {
    const up = () => { setOnline(true); setTileErrors(0); };
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => { window.removeEventListener("online", up); window.removeEventListener("offline", down); };
  }, []);

  useEffect(() => {
    if (online && active && current && routeStatus === "error" && !busy.current) void requestRoute(current);
  }, [online]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ----- map actions ----- */
  const locateMe = () => {
    if (!current || !map) return;
    setAutoFollow(true);
    map.setView([current.lat, current.lng], Math.max(map.getZoom(), 17), { animate: true });
  };
  const overview = () => {
    if (!map) return;
    setAutoFollow(false);
    const pts: LatLngTuple[] = route.length ? route : [[dest.lat, dest.lng]];
    if (current) pts.push([current.lat, current.lng]);
    map.fitBounds(L.latLngBounds(pts), { padding: [90, 90], maxZoom: 18, animate: true });
  };

  /* ----- icons ----- */
  const userIcon = useMemo(() => L.divIcon({
    className: "live-user-marker",
    html: '<span class="user-marker-dot"><i></i></span>',
    iconSize: [34, 34], iconAnchor: [17, 17],
  }), []);
  const destIcon = useMemo(() => L.divIcon({
    className: "live-destination-marker",
    html: '<span class="destination-pin"><i></i></span>',
    iconSize: [36, 44], iconAnchor: [18, 42],
  }), []);

  const progress = tripTotal > 0 && remaining !== null ? Math.min(1, Math.max(0, 1 - remaining / tripTotal)) : 0;
  const gpsLabel: Record<GpsStatus, string> = {
    requesting: "Waiting for location permission…",
    tracking: "Live GPS tracking",
    searching: "Searching for GPS signal…",
    denied: "Location permission denied",
    unsupported: "GPS not supported",
    stopped: reached ? "Destination reached" : "Tracking stopped",
  };
  const showOverlay = !current && (gps === "denied" || gps === "unsupported" || gps === "requesting" || gps === "searching");
  const mapProblem = !online ? "You are offline – map tiles and routing need an internet connection."
    : tileErrors > 5 ? "Map tiles are failing to load. Check your connection." : "";
  const banner = mapProblem || notice;

  return (
    <div className="live-map">
      <MapContainer center={[dest.lat, dest.lng]} zoom={16} scrollWheelZoom zoomControl maxZoom={19} className="leaflet-root">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
          eventHandlers={{ tileerror: () => setTileErrors((n) => n + 1), tileload: () => setTileErrors(0) }}
        />
        <MapBehaviour location={current} destination={dest} autoFollow={autoFollow}
          onUserDrag={() => setAutoFollow(false)} onReady={setMap} />

        {route.length > 0 && (
          <>
            <Polyline positions={route} pathOptions={{ color: "#ffffff", weight: 10, opacity: 0.9 }} />
            <Polyline positions={route} pathOptions={{ color: "#0a7cc1", weight: 6, opacity: 0.95 }} />
          </>
        )}
        {current && route.length === 0 && (
          <Polyline positions={[[current.lat, current.lng], [dest.lat, dest.lng]]}
            pathOptions={{ color: "#0a7cc1", weight: 4, dashArray: "8 10", opacity: 0.7 }} />
        )}
        {current && (
          <>
            <Circle center={[current.lat, current.lng]} radius={Math.max(current.accuracy ?? 0, 8)}
              pathOptions={{ color: "#0a7cc1", fillColor: "#4cb5e8", fillOpacity: 0.14, weight: 1 }} />
            <Marker position={[current.lat, current.lng]} icon={userIcon}>
              <Popup>Your live location</Popup>
            </Marker>
          </>
        )}
        <Marker position={[dest.lat, dest.lng]} icon={destIcon}>
          <Popup>{destination.name}</Popup>
        </Marker>
      </MapContainer>

      {/* status chip */}
      <div className="map-chip">
        <span className={`dot ${gps === "tracking" ? "on" : ""}`} />
        {gpsLabel[gps]}
      </div>

      {/* map tool buttons */}
      <div className="map-tools">
        <button onClick={locateMe} disabled={!current} aria-label="Go to my current location" title="My location">
          <Icon name="locate" size={22} />
        </button>
        <button onClick={overview} aria-label="Route overview" title="Route overview">
          <Icon name="overview" size={22} />
        </button>
      </div>

      {banner && <div className="map-banner" role="status">{banner}</div>}

      {/* permission / GPS overlay */}
      {showOverlay && (
        <div className="map-overlay">
          {gps === "requesting" || gps === "searching" ? <span className="spinner" /> : <Icon name="pin" size={34} />}
          <strong>
            {gps === "denied" ? "Location access needed"
              : gps === "unsupported" ? "GPS unavailable"
              : "Finding your live location…"}
          </strong>
          <p>
            {insecure
              ? "Live GPS only works on HTTPS or localhost. Open this site over HTTPS."
              : gps === "denied"
                ? "Allow location access in your browser, then press Retry. The destination is still shown on the map."
                : "Please allow the location permission prompt for live navigation."}
          </p>
          {(gps === "denied" || gps === "unsupported") && (
            <button className="btn-primary" onClick={startNavigation}>Retry</button>
          )}
        </div>
      )}

      {/* bottom navigation HUD */}
      <div className="map-hud">
        <div className="hud-metrics">
          <div><small>Distance</small><strong>{formatDistance(remaining)}</strong></div>
          <div><small>ETA</small><strong>{formatDuration(eta)}</strong></div>
          <div className="hud-route">
            <small>Route</small>
            <strong>
              {routeStatus === "loading" ? "Updating…" : routeStatus === "ready" ? "Connected"
                : routeStatus === "error" ? "Unavailable" : "Waiting"}
            </strong>
          </div>
        </div>
        <div className="hud-progress" aria-label="Route progress">
          <i style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
        <div className="hud-actions">
          {active ? (
            <button className="btn-stop" onClick={stopNavigation}>Stop</button>
          ) : (
            <button className="btn-primary" onClick={startNavigation}>
              <Icon name="navigation" size={18} /> {reached ? "Navigate again" : "Start navigation"}
            </button>
          )}
        </div>
      </div>

      {showArrival && (
        <div className="arrival-backdrop" role="presentation">
          <div className="arrival-modal" role="dialog" aria-modal="true" aria-labelledby="arrival-title">
            <div className="arrival-icon" aria-hidden="true"><Icon name="pin" size={34} /></div>
            <h3 id="arrival-title">You have reached your destination!</h3>
            <p>{destination.name}</p>
            <button className="btn-primary" onClick={() => setShowArrival(false)}>Done</button>
          </div>
        </div>
      )}
    </div>
  );
}
