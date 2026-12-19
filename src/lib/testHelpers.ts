import type { DealRequest, Factory, Listing, MatchResult } from "../types";
import { MATERIALS, TRANSPORT } from "../data/materials";

// Factories sit on the equator, so road distance between lng 0 and lng X
// is exactly X * (km per degree) * roadFactor. This lets us place a partner
// at a chosen road distance.
export const KM_PER_LNG_DEGREE =
  ((6371 * Math.PI) / 180) * TRANSPORT.roadFactor;

export const factory = (id: string, roadKm = 0) =>
  ({
    id,
    name: id,
    lat: 0,
    lng: roadKm / KM_PER_LNG_DEGREE,
  }) as unknown as Factory;

export const listing = (
  o: Record<string, unknown> & { id: string; factoryId: string },
) =>
  ({
    side: "offering",
    material: "wood",
    tonnesPerMonth: 6,
    condition: "clean",
    status: "open",
    ...o,
  }) as unknown as Listing;

let reqCount = 0;
export const request = (o: Record<string, unknown>) =>
  ({
    id: `r${++reqCount}`,
    status: "accepted",
    ...o,
  }) as unknown as DealRequest;

export const factorOf = (
  m: MatchResult["matches"][number],
  key: "quantity" | "distance" | "condition" | "savings",
) => m.factors.find((f) => f.key === key)!;

/* Worked example (wood, 6 t/month, 40 km road distance) */
export const WOOD = MATERIALS.wood;
export const A = factory("A", 0); // seller
export const B = factory("B", 40); // buyer, 40 km away
export const offer = listing({ id: "o1", factoryId: "A", side: "offering" });
export const need = listing({ id: "n1", factoryId: "B", side: "needing" });
