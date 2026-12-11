import { useMemo, useRef, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import SearchBar from "../components/SearchBar";
import LocationCard from "../components/LocationCard";
import { siteInfo, zones, type Zone } from "../data/locations";
import { searchLocations } from "../lib/search";

export default function Home() {
  const [query, setQuery] = useState("");
  const [zone, setZone] = useState<Zone | "All">("All");
  const resultsRef = useRef<HTMLElement>(null);

  const results = useMemo(
    () => searchLocations(query).filter((l) => zone === "All" || l.zone === zone),
    [query, zone],
  );

  const showResults = () =>
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <>
      <Header
        stuck
        search={<SearchBar compact value={query} onChange={setQuery} onSubmit={showResults} />}
      />

      <section className="section first-section" id="locations" ref={resultsRef}>
        <div className="section-head">
          <div>
            <span className="eyebrow">{query.trim() ? "Search results" : "Explore the campus"}</span>
            <h2>
              {query.trim()
                ? `${results.length} location${results.length === 1 ? "" : "s"} for “${query.trim()}”`
                : "All locations"}
            </h2>
          </div>
          <div className="chips" role="tablist" aria-label="Filter by area">
            {(["All", ...zones] as const).map((z) => (
              <button key={z} role="tab" aria-selected={zone === z}
                className={zone === z ? "chip active" : "chip"} onClick={() => setZone(z)}>
                {z}
              </button>
            ))}
          </div>
        </div>

        {results.length > 0 ? (
          <div className="card-grid">
            {results.map((l) => <LocationCard key={l.id} location={l} />)}
          </div>
        ) : (
          <div className="empty">
            <h3>No locations found</h3>
            <p>Try a different name such as “store”, “switchyard” or “fire”.</p>
            <button className="btn-primary" onClick={() => { setQuery(""); setZone("All"); }}>Show all locations</button>
          </div>
        )}
      </section>

      <section className="section about" id="about-section">
        <div className="about-card">
          <span className="eyebrow">About</span>
          <h2>NTPC Simhadri</h2>
          <p>{siteInfo.about}</p>
          <p>
            Pick a destination and the portal opens a live map showing your GPS position, the route
            and the remaining distance – powered by OpenStreetMap, with no API keys required.
          </p>
        </div>
      </section>

      <Footer />
    </>
  );
}
