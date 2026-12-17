import type { Factory } from "../types";
import { TRANSPORT } from "../data/materials";

const R = 6371;

/** Road distance estimate: haversine straight-line km x road factor. */
export function distanceKm(
  a: Pick<Factory, "lat" | "lng">,
  b: Pick<Factory, "lat" | "lng">,
): number {
  const rad = (d: number) => (d * Math.PI) / 180;

  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;

  return 2 * R * Math.asin(Math.sqrt(h)) * TRANSPORT.roadFactor;
}
