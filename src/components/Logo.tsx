import { Link } from "react-router-dom";
import { LOGO_IMAGE } from "../data/locations";

export default function Logo({ chip = false }: { chip?: boolean }) {
  return (
    <Link to="/" className={`logo ${chip ? "logo-chip" : ""}`} aria-label="NTPC Simhadri home">
      <img src={LOGO_IMAGE} alt="NTPC logo" />
      <span className="logo-text">
        <strong>NTPC</strong>
        <small>Simhadri</small>
      </span>
    </Link>
  );
}
