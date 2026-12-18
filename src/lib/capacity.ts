import type { DealRequest, Listing } from "../types";

/** Tonnes per month still available on a listing after accepted deals. */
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

/** Tonnes a new deal between two listings can commit: the smaller of what each side has left. */
export const commitTonnes = (
  offer: Listing,
  need: Listing,
  requests: DealRequest[],
): number =>
  Math.min(remainingTonnes(offer, requests), remainingTonnes(need, requests));
