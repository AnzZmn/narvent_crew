import type { AuditStore, LatLng } from "./types";

const BRANDS = [
  "FreshMart",
  "DailyBasket",
  "Kerala Stores",
  "Green Valley",
  "CityMart",
  "Star Hyper",
  "QuickPick",
  "Value Plus",
  "Spice Market",
  "HomeNeeds",
];
const AREAS = [
  "Kakkanad",
  "Thrikkakara",
  "Vazhakkala",
  "Palarivattom",
  "Edappally",
  "Chembumukku",
  "Kalamassery",
  "Thuthiyoor",
  "Kangarappady",
  "Padamugal",
];

/**
 * Mockup store list for an audit route: `count` stores spread around `center`.
 * Replace with the stores the API assigns to the worker.
 */
export function sampleAuditStores(count: number, center: LatLng): AuditStore[] {
  return Array.from({ length: count }, (_, i) => {
    const area = AREAS[Math.floor(i / BRANDS.length) % AREAS.length];
    return {
      id: `st${i + 1}`,
      name: `${BRANDS[i % BRANDS.length]} · ${area}`,
      address: `${12 + ((i * 7) % 80)}, Main Road, ${area}`,
      coordinate: {
        latitude: center.latitude + (((i * 37) % 41) - 20) * 0.0011,
        longitude: center.longitude + (((i * 53) % 43) - 21) * 0.0011,
      },
    };
  });
}
