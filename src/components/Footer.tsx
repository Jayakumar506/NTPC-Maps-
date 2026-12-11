import { Link } from "react-router-dom";
import Logo from "./Logo";
import { locationsByZone, siteInfo, zones } from "../data/locations";

export default function Footer() {
  return (
    <footer className="site-footer" id="contact">
      <div className="footer-grid">
        <div className="footer-about" id="about">
          <Logo chip />
          <p className="footer-address">{siteInfo.address}</p>
        </div>
        <div>
          <h4>Quick links</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><a href="/#locations">All locations</a></li>
            <li><a href="/#about">About NTPC Simhadri</a></li>
            <li><a href="https://www.ntpc.co.in" target="_blank" rel="noreferrer">NTPC official website</a></li>
          </ul>
        </div>

        {zones.map((zone) => (
          <div key={zone}>
            <h4>{zone}</h4>
            <ul>
              {locationsByZone(zone).map((l) => (
                <li key={l.id}><Link to={`/navigate/${l.id}`}>{l.name}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="footer-bottom">
        © {new Date().getFullYear()} NTPC Simhadri · Campus Location Navigation Portal · Map data © OpenStreetMap contributors
      </div>
    </footer>
  );
}
