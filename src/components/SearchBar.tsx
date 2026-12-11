import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "./Icon";
import SafeImage from "./SafeImage";
import { featuredLocations, type Location } from "../data/locations";
import { searchLocations } from "../lib/search";

interface Props {
  value: string;
  onChange: (value: string) => void;
  /** Called on Enter with no highlighted suggestion – show full results. */
  onSubmit?: () => void;
  compact?: boolean; // slim version used inside the sticky header
}

export default function SearchBar({ value, onChange, onSubmit, compact = false }: Props) {
  const listId = useId();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrapRef = useRef<HTMLDivElement>(null);

  const suggestions: Location[] = useMemo(
    () => (value.trim() ? searchLocations(value).slice(0, 6) : featuredLocations.slice(0, 6)),
    [value],
  );

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const go = (loc: Location) => {
    setOpen(false);
    navigate(`/navigate/${loc.id}`);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (active >= 0 && suggestions[active]) go(suggestions[active]);
      else {
        setOpen(false);
        onSubmit?.();
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div className={`search-wrap ${compact ? "compact" : ""}`} ref={wrapRef}>
      <div className="search-box">
        <Icon name="search" size={22} />
        <input
          type="search"
          value={value}
          placeholder={compact ? "Search locations…" : "Search a location – e.g. Material Store, 400 KV, C&M…"}
          aria-label="Search locations"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          autoComplete="off"
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setActive(-1);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
        />
        {value && (
          <button className="clear-btn" onClick={() => onChange("")} aria-label="Clear search">
            <Icon name="close" size={18} />
          </button>
        )}
        <button className="search-go" onClick={() => { setOpen(false); onSubmit?.(); }}>Search</button>
      </div>

      {open && (
        <ul className="suggestions" id={listId} role="listbox">
          <li className="suggestions-title" aria-hidden="true">
            {value.trim() ? `Matching locations` : "Popular locations"}
          </li>
          {suggestions.length === 0 && (
            <li className="suggestions-empty">No location matches “{value}”.</li>
          )}
          {suggestions.map((loc, i) => (
            <li key={loc.id} role="option" aria-selected={i === active}
              className={i === active ? "active" : ""}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => { e.preventDefault(); go(loc); }}>
              <SafeImage src={loc.image} alt="" />
              <div>
                <strong>{loc.name}</strong>
                <span>{loc.description}</span>
              </div>
              <Icon name="arrow" size={18} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
