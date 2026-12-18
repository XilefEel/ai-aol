import type { DealRequest } from "../types";

// Pre-accepted deals so the Impact page is never empty. The wood story is left for the live demo.
export const SEED_REQUESTS: DealRequest[] = [
  {
    id: "r01",
    offerListingId: "l08",
    needListingId: "l09",
    requestedBy: "f06",
    status: "accepted",
    tonnes: 8,
    createdAt: "2026-11-22T09:00:00.000Z",
    decidedAt: "2026-11-23T09:00:00.000Z",
  },
  {
    id: "r02",
    offerListingId: "l10",
    needListingId: "l11",
    requestedBy: "f08",
    status: "accepted",
    tonnes: 3,
    createdAt: "2026-11-24T09:00:00.000Z",
    decidedAt: "2026-11-25T09:00:00.000Z",
  },
  {
    id: "r03",
    offerListingId: "l12",
    needListingId: "l13",
    requestedBy: "f10",
    status: "accepted",
    tonnes: 7,
    createdAt: "2026-11-26T09:00:00.000Z",
    decidedAt: "2026-11-27T09:00:00.000Z",
  },
];
