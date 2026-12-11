import { useState } from "react";
import { HERO_IMAGE } from "../data/locations";

/** <img> that falls back to the plant photo if a file is missing or a remote URL fails. */
export default function SafeImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <img
      className={className}
      src={failed ? HERO_IMAGE : src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
