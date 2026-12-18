import type { Listing, Condition, MaterialId, Side } from "../types";

const mk = (
  n: number,
  factoryId: string,
  side: Side,
  material: MaterialId,
  tonnesPerMonth: number,
  condition: Condition,
): Listing => ({
  id: `l${String(n).padStart(2, "0")}`,
  factoryId,
  side,
  material,
  tonnesPerMonth,
  condition,
  status: "open",
  createdAt: "2026-11-20T08:00:00.000Z",
});

const RAW: Listing[] = [
  // Wood: l01 has 3 strong matches and 1 candidate blocked by condition (l05)
  mk(1, "f01", "offering", "wood", 10, "sorted"),
  mk(2, "f02", "needing", "wood", 10, "sorted"),
  mk(3, "f09", "needing", "wood", 12, "mixed"),
  mk(4, "f05", "needing", "wood", 5, "mixed"),
  mk(5, "f06", "needing", "wood", 4, "clean"),
  // Plastic: l06 has one weak match (l07: big volume gap, farther away)
  mk(6, "f03", "offering", "plastic", 5, "sorted"),
  mk(7, "f04", "needing", "plastic", 20, "mixed"),
  // Pre-accepted deals (see deals.ts)
  mk(8, "f05", "offering", "metal", 8, "sorted"),
  mk(9, "f06", "needing", "metal", 10, "sorted"),
  mk(10, "f07", "offering", "textile", 3, "mixed"),
  mk(11, "f08", "needing", "textile", 4, "mixed"),
  mk(12, "f09", "offering", "paper", 7, "sorted"),
  mk(13, "f10", "needing", "paper", 10, "sorted"),
  // Oil: l14 has no match (partner is >100 km away)
  mk(14, "f11", "offering", "oil", 3, "clean"),
  mk(15, "f12", "needing", "oil", 6, "clean"),
];

// Listings fully used by the pre-accepted deals (see deals.ts) start as filled.
const FILLED = new Set(["l08", "l10", "l12"]);
export const SEED_LISTINGS: Listing[] = RAW.map((l) =>
  FILLED.has(l.id) ? { ...l, status: "filled" as const } : l,
);
