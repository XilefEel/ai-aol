import type { DealRequest, Listing } from "../types";

export function remainingTonnes(
  listing: Listing,
  requests: DealRequest[],
): number {
  const used = requests
    .filter(
      (r) =>
        r.status === "accepted" &&
        (r.offerListingId === listing.id || r.needListingId === listing.id),
    )
    .reduce((sum, r) => sum + (r.tonnes ?? 0), 0);
  return Math.max(0, Math.round((listing.tonnesPerMonth - used) * 100) / 100);
}

export const commitTonnes = (
  offer: Listing,
  need: Listing,
  requests: DealRequest[],
): number =>
  Math.min(remainingTonnes(offer, requests), remainingTonnes(need, requests));
