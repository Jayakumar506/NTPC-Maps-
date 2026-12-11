import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Logo from "./Logo";
import Icon from "./Icon";
import InstallButton from "./InstallButton";
import { locationsByZone, zones } from "../data/locations";

interface HeaderProps {
  transparent?: boolean; // transparent over the hero image
  stuck?: boolean; // solid + fixed (user has scrolled past the hero)
  search?: React.ReactNode; // search bar shown inside the bar while stuck
}

export default function Header({ transparent = false, stuck = false, search }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [allOpen, setAllOpen] = useState(false);
  const allRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    setMenuOpen(false);
    setAllOpen(false);
  }, [pathname]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (allRef.current && !allRef.current.contains(e.target as Node)) setAllOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <header className={`site-header ${transparent && !stuck ? "on-hero" : ""} ${stuck ? "stuck" : ""}`}>
      <div className="header-inner">
        <Logo />
        {search && <div className="header-search">{search}</div>}

        <nav className="main-nav" aria-label="Main navigation">
          <InstallButton />
          <div className="all-menu" ref={allRef}>
            <button className="all-btn" onClick={() => setAllOpen((o) => !o)} aria-expanded={allOpen}>
              All locations <Icon name="chevron" size={16} />
            </button>
            {allOpen && (
              <div className="all-dropdown">
                {zones.map((z) => (
                  <div key={z}>
                    <h4>{z}</h4>
                    {locationsByZone(z).map((l) => (
                      <Link key={l.id} to={`/navigate/${l.id}`}>{l.shortName}</Link>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </nav>

        <button className="menu-toggle" onClick={() => setMenuOpen((o) => !o)}
          aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}>
          <Icon name={menuOpen ? "close" : "menu"} size={24} />
        </button>
      </div>

      {menuOpen && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          <InstallButton className="install-block" />
          {zones.map((z) => (
            <div key={z}>
              <h4>{z}</h4>
              {locationsByZone(z).map((l) => (
                <Link key={l.id} to={`/navigate/${l.id}`}>{l.name}</Link>
              ))}
            </div>
          ))}
        </nav>
      )}
    </header>
  );
}
