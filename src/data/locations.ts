/**
 * Centralised location data for the NTPC Simhadri navigation portal.
 * Every page (search, cards, header, footer, navigation) reads from here.
 * To add a place, add one object to `locations` – nothing else needs editing.
 *
 * NOTE: a few places in the original project shared identical coordinates
 * (marked "TODO: verify"). They are preserved as-is; replace them with
 * surveyed GPS points for accurate routing.
 */

export type Zone = "Main Plant" | "Administrative Block" | "Township";

export interface Location {
  id: string; // used in the URL: /navigate/:id
  name: string;
  shortName: string; // compact label for the navigation bar
  aliases: string[]; // extra search terms (old names, abbreviations)
  zone: Zone;
  eyebrow: string;
  description: string;
  image: string;
  lat: number;
  lng: number;
  featured?: boolean; // shown in the top navigation bar
}

export const HERO_IMAGE = "/images/ntpc-vizag-hero.png";
export const LOGO_IMAGE = "/images/ntpc-logo.webp";

export const zones: Zone[] = ["Main Plant", "Administrative Block", "Township"];

export const siteInfo = {
  name: "NTPC Simhadri",
  address: "NTPC Simhadri, Visakhapatnam, Andhra Pradesh, India",
  about:
    "NTPC Simhadri is a landmark 2,000 MW coal-based power station near Visakhapatnam, operating since 2002 and powering the nation around the clock.",
};

export const locations: Location[] = [
  // ───────────── Main Plant ─────────────
  {
    id: "main-plant-gate",
    name: "Main Plant Gate",
    shortName: "Main Plant Gate",
    aliases: ["entrance", "gate", "security"],
    zone: "Main Plant",
    eyebrow: "NTPC Simhadri welcomes you",
    description:
      "High-security entry to the main plant. Restricted to authorised personnel only.",
    image: "/images/NTPC_main_plant/Gate.jpg",
    lat: 17.5908,
    lng: 83.0927,
  },
  {
    id: "material-store",
    name: "Material Store",
    shortName: "Material Store",
    aliases: ["IN Material Store", "store", "stores", "spares"],
    zone: "Main Plant",
    eyebrow: "Store zone",
    description:
      "Receives, stores, manages and issues materials, spare parts and equipment needed for plant operation and maintenance, with proper inventory control and safe storage.",
    image: "/images/NTPC_main_plant/Items_out_Gate.jpg",
    lat: 17.596035,
    lng: 83.09139,
    featured: true,
  },
  {
    id: "ash-handling-department",
    name: "Ash Handling Department",
    shortName: "Ash Handling",
    aliases: ["Hash Handling Department", "hash handling", "AHP", "ash", "fly ash"],
    zone: "Main Plant",
    eyebrow: "Ash handling operations",
    description:
      "Manages collection, transport and disposal of ash from coal combustion, handling fly ash and bottom ash efficiently while protecting the environment.",
    image: "/images/NTPC_main_plant/Hash_handling.jpg",
    lat: 17.594532,
    lng: 83.089636,
    featured: true,
  },
  {
    id: "ahp-ht-switchgear-stage-1",
    name: "AHP HT Switchgear Control Room Stage-1",
    shortName: "AHP Switchgear",
    aliases: ["AHP HT Switchgear", "H.T switchgear", "control room", "switchgear"],
    zone: "Main Plant",
    eyebrow: "AHP operations",
    description:
      "Monitors and controls the high-tension switchgear of the Ash Handling Plant, ensuring safe and reliable power distribution to plant equipment.",
    image: "/images/NTPC_main_plant/Switch_Gare_st-1.jpg",
    lat: 17.591978,
    lng: 83.092228,
  },
  {
    id: "switchyard-400kv",
    name: "400 KV Switchyard Bhavan",
    shortName: "400 KV Switchyard",
    aliases: ["400 KV Switchyard", "switchyard", "400kv", "grid"],
    zone: "Main Plant",
    eyebrow: "Switchyard operations",
    description:
      "Houses the high-voltage control and protection systems that monitor, switch and transmit generated power to the grid safely and reliably.",
    image: "/images/NTPC_main_plant/Switchyard_bavan.jpg",
    // TODO: verify – same coordinates as AHP HT Switchgear in the original data
    lat: 17.591978,
    lng: 83.092228,
    featured: true,
  },
  {
    id: "cw-pump-house",
    name: "CW Pump House",
    shortName: "CW Pump House",
    aliases: ["CW_PUMP_HOUSE", "cooling water", "pump house", "pumps"],
    zone: "Main Plant",
    eyebrow: "CW pump operations",
    description:
      "Houses the large cooling-water pumps that circulate water through the condenser cooling system for efficient, reliable power generation.",
    image: "/images/NTPC_main_plant/CW_PUMP_HOUSE.jpg",
    // TODO: verify – same coordinates as Ash Handling Department in the original data
    lat: 17.594532,
    lng: 83.089636,
    featured: true,
  },

  // ───────────── Administrative Block ─────────────
  {
    id: "administrative-block-gate",
    name: "Administrative Block Gate",
    shortName: "Admin Gate",
    aliases: ["admin gate", "administrative building gate", "entrance"],
    zone: "Administrative Block",
    eyebrow: "Entrance of Admin Block",
    description:
      "High-security entry to the Administrative Block. Restricted to authorised personnel only.",
    image: "/images/Administative-Block.jpg",
    lat: 17.601941,
    lng: 83.084188,
  },
  {
    id: "administrative-block",
    name: "Administrative Block",
    shortName: "Administrative Block",
    aliases: ["admin block", "HR block", "office", "HR"],
    zone: "Administrative Block",
    eyebrow: "Heart of NTPC",
    description:
      "The central hub for administration, employee services, official documentation and day-to-day management, coordinating all departments of the power station.",
    image: "/images/Aministative-Block-Images/hr_block.jpg",
    lat: 17.601941,
    lng: 83.084188,
    featured: true,
  },
  {
    id: "it-block",
    name: "IT Block",
    shortName: "IT Block",
    aliases: ["information technology", "hardware", "software", "telephone", "IT"],
    zone: "Administrative Block",
    eyebrow: "Hardware, software and telephone support",
    description:
      "Provides technical assistance, system maintenance, software troubleshooting and telephone support for smooth day-to-day operations.",
    image: "/images/Aministative-Block-Images/IT_Building.jpg",
    lat: 17.601462,
    lng: 83.084048,
  },
  {
    id: "cm-unit",
    name: "C&M Unit (SSC Block)",
    shortName: "C&M Unit",
    aliases: ["C and M", "C & M Unit", "SSC Block", "SSC", "contracts", "materials", "procurement"],
    zone: "Administrative Block",
    eyebrow: "C&M Unit",
    description:
      "Handles procurement, tendering, contract management, vendor coordination and material supply for efficient operation of NTPC Simhadri.",
    image: "/images/Aministative-Block-Images/SSC_Block.jpg",
    lat: 17.602347,
    lng: 83.084728,
    featured: true,
  },
  {
    id: "fqa-fes",
    name: "FQA & FES (Documentation Block)",
    shortName: "FQA & FES",
    aliases: ["FQA and FES", "Documentation Block", "fire", "safety", "fire services"],
    zone: "Administrative Block",
    eyebrow: "FQA & FES",
    description:
      "Responsible for fire prevention, safety inspections, quality assurance, firefighting, emergency response and rescue, maintaining safety standards across the station.",
    image: "/images/Aministative-Block-Images/Documentation_Building.jpg",
    // TODO: verify – same coordinates as C&M Unit in the original data
    lat: 17.602347,
    lng: 83.084728,
    featured: true,
  },

  // ───────────── Township ─────────────
  {
    id: "reservoir-view-point",
    name: "Reservoir View Point",
    shortName: "Reservoir View",
    aliases: ["reservoir", "lake", "waterfront", "view point"],
    zone: "Township",
    eyebrow: "Waterfront",
    description:
      "A calm vantage point overlooking the blue reservoir, the green campus edge and the distant Eastern Ghats.",
    image: "/images/Township_NTPC/Town_ship_logo.jpg",
    lat: 17.5794,
    lng: 83.1102,
  },
  {
    id: "eco-park",
    name: "Eco Park",
    shortName: "Eco Park",
    aliases: ["park", "garden", "nature", "walking"],
    zone: "Township",
    eyebrow: "Nature retreat",
    description:
      "A shaded green escape with walking paths and native planting, designed for quiet moments outdoors.",
    image:
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=900&q=80",
    lat: 17.5969,
    lng: 83.1121,
  },
  {
    id: "butterfly-garden",
    name: "Butterfly Garden",
    shortName: "Butterfly Garden",
    aliases: ["butterfly", "garden", "biodiversity", "flowers"],
    zone: "Township",
    eyebrow: "Biodiversity",
    description:
      "A colourful habitat celebrating local flora, pollinators and the biodiversity around Simhadri.",
    image:
      "https://images.unsplash.com/photo-1473445361085-b9a07f55608b?auto=format&fit=crop&w=900&q=80",
    lat: 17.5981,
    lng: 83.1143,
  },
];

export const getLocation = (id?: string) => locations.find((l) => l.id === id);
export const featuredLocations = locations.filter((l) => l.featured);
export const locationsByZone = (zone: Zone) => locations.filter((l) => l.zone === zone);
