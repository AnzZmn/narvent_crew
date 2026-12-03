import type { LatLng } from "../../discover/types";
import { distanceKm, formatKm } from "../../discover/utils/geo";

/** Start work and the sign-off selfie both need the worker within this distance of the site. */
export const SITE_RADIUS_M = 300;

export const metersBetween = (a: LatLng, b: LatLng) => distanceKm(a, b) * 1000;

/** "240 m" / "1.2 km" */
export const formatAway = (m: number) =>
  m < 1000 ? `${Math.round(m)} m` : formatKm(m / 1000);

/** Whether an action that needs the site can go ahead, and the line to show under it. */
export type SiteCheck = { ok: boolean; text: string };
