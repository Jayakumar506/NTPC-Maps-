import { locations, type Location } from "../data/locations";

/** Lower-case, treat "&" as "and", strip punctuation so "C&M", "H.T", "Stage-1" match naturally. */
const normalise = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[_\-.]+/g, " ")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Ranked search over name, aliases, zone, caption and description. Empty query returns everything. */
export function searchLocations(query: string, list: Location[] = locations): Location[] {
  const q = normalise(query);
  if (!q) return list;
  const tokens = q.split(" ");

  return list
    .map((loc) => {
      const name = normalise(loc.name);
      const aliases = normalise(loc.aliases.join(" "));
      const rest = normalise(`${loc.eyebrow} ${loc.zone} ${loc.description}`);
      const all = `${name} ${aliases} ${rest}`;
      if (!tokens.every((t) => all.includes(t))) return { loc, score: -1 };

      let score = 1;
      if (name.startsWith(q)) score += 100;
      else if (name.includes(q)) score += 60;
      else if (aliases.includes(q)) score += 40;
      for (const t of tokens) {
        if (name.split(" ").some((w) => w.startsWith(t))) score += 15;
        else if (name.includes(t)) score += 8;
        else if (aliases.includes(t)) score += 5;
      }
      return { loc, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.loc);
}
