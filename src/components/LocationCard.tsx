import { Link } from "react-router-dom";
import Icon from "./Icon";
import SafeImage from "./SafeImage";
import type { Location } from "../data/locations";

export default function LocationCard({ location }: { location: Location }) {
  const to = `/navigate/${location.id}`;
  return (
    <article className="loc-card">
      <Link to={to} className="loc-card-image" aria-label={`Navigate to ${location.name}`}>
        <SafeImage src={location.image} alt={location.name} />
        <span className="zone-badge">{location.zone}</span>
      </Link>
      <div className="loc-card-body">
        <small>{location.eyebrow}</small>
        <h3><Link to={to}>{location.name}</Link></h3>
        <p>{location.description}</p>
        <Link to={to} className="loc-card-cta">
          <Icon name="navigation" size={16} /> Start navigation <Icon name="arrow" size={16} />
        </Link>
      </div>
    </article>
  );
}
