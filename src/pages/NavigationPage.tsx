import { Link, Navigate, useParams } from "react-router-dom";
import LiveMap from "../components/LiveMap";
import SafeImage from "../components/SafeImage";
import Icon from "../components/Icon";
import { LOGO_IMAGE, getLocation } from "../data/locations";

/** ~10% compact info strip + ~90% live map. */
export default function NavigationPage() {
  const { id } = useParams();
  const location = getLocation(id);
  if (!location) return <Navigate to="/" replace />;

  return (
    <main className="nav-page">
      <section className="nav-info">
        <Link to="/" className="nav-back" aria-label="Back to home">
          <Icon name="back" size={20} /> <span>Back</span>
        </Link>
        <Link to="/" className="nav-logo" aria-label="NTPC Simhadri home">
          <img src={LOGO_IMAGE} alt="NTPC" />
        </Link>
        <SafeImage className="nav-thumb" src={location.image} alt={location.name} />
        <div className="nav-text">
          <small>{location.zone}</small>
          <h1>{location.name}</h1>
          <p>{location.description}</p>
        </div>
      </section>
      {/* key → fresh GPS watch + route whenever the destination changes */}
      <section className="nav-map">
        <LiveMap key={location.id} destination={location} />
      </section>
    </main>
  );
}
