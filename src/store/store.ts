import { create } from "zustand";
import { persist } from "zustand/middleware";

import { SEED_REQUESTS } from "../data/deals";
import { FACTORIES } from "../data/factories";
import { SEED_LISTINGS } from "../data/listings";
import type {
  Side,
  MaterialId,
  Condition,
  Listing,
  DealRequest,
} from "../types";

export interface NewListing {
  side: Side;
  material: MaterialId;
  tonnesPerMonth: number;
  condition: Condition;
}

interface Store {
  listings: Listing[];
  requests: DealRequest[];
  currentFactoryId: string | null;
  signIn: (factoryId: string) => void;
  signOut: () => void;
  postListing: (input: NewListing) => Listing;
  closeListing: (id: string) => void;
  requestContact: (sourceListingId: string, partnerListingId: string) => void;
  respond: (requestId: string, status: "accepted" | "declined") => void;
  reset: () => void;
}

const uid = (p: string) =>
  `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      listings: SEED_LISTINGS,
      requests: SEED_REQUESTS,
      currentFactoryId: null,

      signIn: (factoryId) => set({ currentFactoryId: factoryId }),
      signOut: () => set({ currentFactoryId: null }),

      postListing: (input) => {
        const listing: Listing = {
          id: uid("l"),
          factoryId: get().currentFactoryId ?? "",
          status: "open",
          createdAt: new Date().toISOString(),
          ...input,
        };
        set((s) => ({ listings: [listing, ...s.listings] }));
        return listing;
      },

      closeListing: (id) =>
        set((s) => ({
          listings: s.listings.map((l) =>
            l.id === id ? { ...l, status: "closed" } : l,
          ),
        })),

      requestContact: (sourceId, partnerId) => {
        const { listings, requests, currentFactoryId } = get();
        const a = listings.find((l) => l.id === sourceId);
        const b = listings.find((l) => l.id === partnerId);

        if (!a || !b || !currentFactoryId) return;
        const [offer, need] = a.side === "offering" ? [a, b] : [b, a];

        if (findRequest(requests, offer.id, need.id)) return; // already requested or accepted

        const request: DealRequest = {
          id: uid("r"),
          offerListingId: offer.id,
          needListingId: need.id,
          requestedBy: currentFactoryId,
          status: "requested",
          createdAt: new Date().toISOString(),
        };
        set({ requests: [request, ...requests] });
      },

      respond: (id, status) =>
        set((s) => ({
          requests: s.requests.map((r) =>
            r.id === id
              ? { ...r, status, decidedAt: new Date().toISOString() }
              : r,
          ),
        })),

      // Back to the seed data; stays signed in so a demo can restart in place.
      reset: () => set({ listings: SEED_LISTINGS, requests: SEED_REQUESTS }),
    }),
    { name: "ouro" },
  ),
);

// Small helpers for screens
export const getFactory = (id: string | null) =>
  FACTORIES.find((f) => f.id === id) ?? null;

/** The live (not declined) request between two listings, if any. */
export const findRequest = (
  requests: DealRequest[],
  aListingId: string,
  bListingId: string,
) =>
  requests.find(
    (r) =>
      r.status !== "declined" &&
      ((r.offerListingId === aListingId && r.needListingId === bListingId) ||
        (r.offerListingId === bListingId && r.needListingId === aListingId)),
  );

/** Pending requests from other factories, waiting on this factory to accept or decline. */
export function getIncoming(
  listings: Listing[],
  requests: DealRequest[],
  factoryId: string | null,
) {
  const mine = new Set(
    listings.filter((l) => l.factoryId === factoryId).map((l) => l.id),
  );
  return requests.filter(
    (r) =>
      r.status === "requested" &&
      r.requestedBy !== factoryId &&
      (mine.has(r.offerListingId) || mine.has(r.needListingId)),
  );
}
